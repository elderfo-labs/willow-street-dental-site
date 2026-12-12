import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { after, beforeEach, describe, it } from 'node:test'

const SCRIPT = path.join(import.meta.dirname, 'reset-demo.mjs')

const GIT_ENV = {
  GIT_AUTHOR_NAME: 'Reset Test',
  GIT_AUTHOR_EMAIL: 'test@willowstreetdental.example',
  GIT_COMMITTER_NAME: 'Reset Test',
  GIT_COMMITTER_EMAIL: 'test@willowstreetdental.example',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
}

const roots = []
after(() => {
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true })
})

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...GIT_ENV } }).trim()
}

function commit(clone, file, text) {
  fs.writeFileSync(path.join(clone, file), text)
  git(['add', file], clone)
  git(['commit', '--quiet', '--no-verify', '-m', `${file}: ${text}`], clone)
  return git(['rev-parse', 'HEAD'], clone)
}

function refsOf(remote) {
  const out = git(['for-each-ref', '--format=%(refname) %(objectname)'], remote)
  return Object.fromEntries(out ? out.split('\n').map((line) => line.split(' ')) : [])
}

function makeFixture({ withDemo = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reset-demo-test-'))
  roots.push(root)
  const remote = path.join(root, 'remote.git')
  const clone = path.join(root, 'clone')
  const cwd = path.join(root, 'cwd')
  const tmp = path.join(root, 'tmp')
  const work = path.join(root, 'work')
  for (const dir of [cwd, tmp, work, clone]) fs.mkdirSync(dir)

  git(['init', '--bare', '--quiet', remote])
  git(['init', '--quiet', '--initial-branch=main'], clone)
  const main = commit(clone, 'index.html', 'starting site')
  git(['push', '--quiet', remote, 'HEAD:refs/heads/main'], clone)
  if (withDemo) {
    commit(clone, 'index.html', 'published by Toofi')
    git(['push', '--quiet', remote, 'HEAD:refs/heads/demo'], clone)
  }
  git(['checkout', '--quiet', '-b', 'toofi/a', main], clone)
  commit(clone, 'a.txt', 'request a')
  git(['push', '--quiet', remote, 'HEAD:refs/heads/toofi/a'], clone)
  git(['checkout', '--quiet', '-b', 'toofi/b', main], clone)
  commit(clone, 'b.txt', 'request b')
  git(['push', '--quiet', remote, 'HEAD:refs/heads/toofi/b'], clone)
  fs.rmSync(clone, { recursive: true, force: true })

  for (const dir of ['access', 'prototype-archive-1', 'git', 'sessions']) fs.mkdirSync(path.join(work, dir))
  fs.writeFileSync(path.join(work, 'access', 'team.json'), '[]')
  fs.writeFileSync(path.join(work, 'sessions', 'one.json'), '{}')
  fs.writeFileSync(path.join(work, 'state.json'), '{}')

  return { root, remote, cwd, tmp, work, main }
}

function run(fixture, args, extraEnv = {}) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [SCRIPT, '--remote', fixture.remote, ...args],
      { cwd: fixture.cwd, env: { ...process.env, ...GIT_ENV, TMPDIR: fixture.tmp, ...extraEnv }, encoding: 'utf8' },
      (error, stdout, stderr) => {
        assert.deepEqual(fs.readdirSync(fixture.tmp), [], 'TMPDIR is empty after the run')
        resolve({ code: error ? error.code : 0, stdout, stderr, output: stdout + stderr })
      },
    )
  })
}

function gitSpy(fixture) {
  const bin = path.join(fixture.root, 'bin')
  const log = path.join(fixture.root, 'git.log')
  fs.mkdirSync(bin)
  const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()
  fs.writeFileSync(log, '')
  fs.writeFileSync(path.join(bin, 'git'), `#!/bin/sh\nprintf '%s\\t%s\\n' "$1" "$2" >> '${log}'\nexec '${realGit}' "$@"\n`, { mode: 0o755 })
  return {
    env: { PATH: `${bin}${path.delimiter}${process.env.PATH}` },
    calls: () => fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => line.split('\t')),
  }
}

function stub(answer) {
  const seen = []
  const server = http.createServer((request, response) => {
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      body += chunk
    })
    request.on('end', () => {
      const { remote } = server.fixture
      const demo = git(['rev-parse', 'refs/heads/demo'], remote)
      git(['push', '--quiet', remote, 'refs/heads/main:refs/heads/toofi/c'], remote)
      seen.push({ method: request.method, url: request.url, headers: request.headers, body, demo })
      response.writeHead(answer.status, { 'content-type': 'application/json' })
      response.end(answer.body)
    })
  })
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      server.url = `http://127.0.0.1:${server.address().port}`
      server.seen = seen
      resolve(server)
    })
  })
}

describe('reset-demo.mjs', () => {
  let fixture
  beforeEach(() => {
    fixture = makeFixture()
    assert.equal(fs.existsSync(path.join(fixture.cwd, '.git')), false)
  })

  it('points demo at main, clears the work directory and deletes toofi/ branches', async () => {
    const before = refsOf(fixture.remote)
    assert.notEqual(before['refs/heads/demo'], fixture.main)

    const result = await run(fixture, ['--work-dir', fixture.work])

    assert.equal(result.code, 0, result.output)
    const refs = refsOf(fixture.remote)
    assert.equal(refs['refs/heads/demo'], fixture.main)
    assert.equal(refs['refs/heads/main'], before['refs/heads/main'])
    assert.equal(refs['refs/heads/toofi/a'], undefined)
    assert.equal(refs['refs/heads/toofi/b'], undefined)
    assert.deepEqual(Object.keys(refs).sort(), ['refs/heads/demo', 'refs/heads/main'])
    assert.match(result.stdout, new RegExp(`^demo -> ${fixture.main} \\(main\\)$`, 'm'))
    assert.match(result.stdout, /^toofi: reset$/m)
    assert.match(result.stdout, /^deleted 2 toofi\/ branches$/m)
  })

  it('keeps access/ and prototype-archive-* in the work directory and removes the rest', async () => {
    const result = await run(fixture, ['--work-dir', fixture.work])

    assert.equal(result.code, 0, result.output)
    assert.deepEqual(fs.readdirSync(fixture.work).sort(), ['access', 'prototype-archive-1'])
    assert.equal(fs.readFileSync(path.join(fixture.work, 'access', 'team.json'), 'utf8'), '[]')
  })

  it('creates demo the first time and gives the same result run twice', async () => {
    fixture = makeFixture({ withDemo: false })
    assert.equal(refsOf(fixture.remote)['refs/heads/demo'], undefined)

    const first = await run(fixture, ['--work-dir', fixture.work])
    assert.equal(first.code, 0, first.output)
    assert.equal(refsOf(fixture.remote)['refs/heads/demo'], fixture.main)

    const second = await run(fixture, ['--work-dir', fixture.work])
    assert.equal(second.code, 0, second.output)
    assert.match(second.stdout, /^deleted 0 toofi\/ branches$/m)
    assert.deepEqual(Object.keys(refsOf(fixture.remote)).sort(), ['refs/heads/demo', 'refs/heads/main'])
  })

  const refusals = [
    ['a work directory without access/', (f) => (fs.rmSync(path.join(f.work, 'access'), { recursive: true }), ['--work-dir', f.work]), /has no access\//],
    ['a work directory that does not exist', (f) => ['--work-dir', path.join(f.root, 'nowhere')], /does not exist/],
    ['--branch main', (f) => ['--branch', 'main', '--from', 'demo', '--work-dir', f.work], /--branch main/],
    ['--branch toofi-x', (f) => ['--branch', 'toofi-x', '--work-dir', f.work], /starts with toofi/],
    ['--branch equal to --from', (f) => ['--branch', 'demo', '--from', 'demo', '--work-dir', f.work], /same as --from/],
    ['--from no-such-branch', (f) => ['--from', 'no-such-branch', '--work-dir', f.work], /from: no-such-branch not found on /],
    ['no Toofi choice', () => [], /give --work-dir or --toofi-url/],
    ['both Toofi choices', (f) => ['--work-dir', f.work, '--toofi-url', 'http://127.0.0.1:9', '--dev-user', 'op'], /not both/],
    ['--toofi-url without --dev-user', () => ['--toofi-url', 'http://127.0.0.1:9'], /go together/],
    ['--branch a..b, not a branch name', (f) => ['--branch', 'a..b', '--work-dir', f.work], /not a branch name/],
  ]
  for (const [name, argsFor, message] of refusals) {
    it(`refuses ${name} with exit 1 and changes nothing`, async () => {
      const before = refsOf(fixture.remote)
      const args = argsFor(fixture)
      const workBefore = fs.readdirSync(fixture.work).sort()

      const result = await run(fixture, args)

      assert.equal(result.code, 1, result.output)
      assert.match(result.output, message)
      assert.doesNotMatch(result.output, /toofi: reset/)
      assert.deepEqual(refsOf(fixture.remote), before)
      assert.deepEqual(fs.readdirSync(fixture.work).sort(), workBefore)
    })
  }

  it('runs every git command inside a bare repository under TMPDIR', async () => {
    const spy = gitSpy(fixture)

    const result = await run(fixture, ['--work-dir', fixture.work], spy.env)

    assert.equal(result.code, 0, result.output)
    const calls = spy.calls()
    assert.ok(calls.length >= 4, `git ran ${calls.length} times`)
    for (const [flag, dir] of calls) {
      assert.equal(flag, '-C')
      assert.ok(dir.startsWith(fixture.tmp + path.sep), `git ran in ${dir}, outside TMPDIR`)
    }
  })

  it('runs no git at all when it refuses an option', async () => {
    const spy = gitSpy(fixture)

    for (const args of [['--branch', 'a..b', '--work-dir', fixture.work], ['--from', 'x y', '--work-dir', fixture.work], ['--branch', 'main', '--from', 'demo', '--work-dir', fixture.work]]) {
      const result = await run(fixture, args, spy.env)
      assert.equal(result.code, 1, result.output)
    }
    assert.deepEqual(spy.calls(), [])
  })

  it('resets demo before calling Toofi and deletes toofi/ branches after it', async () => {
    const server = await stub({ status: 200, body: '{"ok":true}' })
    server.fixture = fixture
    try {
      const result = await run(fixture, ['--toofi-url', server.url, '--dev-user', 'operator-1'])

      assert.equal(result.code, 0, result.output)
      assert.equal(server.seen.length, 1)
      const [call] = server.seen
      assert.equal(call.method, 'POST')
      assert.equal(call.url, '/api/reset')
      assert.equal(call.headers['content-type'], 'application/json')
      assert.equal(call.headers.origin, server.url)
      assert.equal(call.headers['x-toofi-dev-user'], 'operator-1')
      assert.equal(call.body, '{}')
      assert.equal(call.demo, fixture.main, 'demo was at main when Toofi reset')

      const refs = refsOf(fixture.remote)
      assert.equal(refs['refs/heads/toofi/a'], undefined)
      assert.equal(refs['refs/heads/toofi/b'], undefined)
      assert.equal(refs['refs/heads/toofi/c'], undefined)
      assert.equal(refs['refs/heads/demo'], fixture.main)
      assert.match(result.stdout, /^deleted 3 toofi\/ branches$/m)
      assert.deepEqual(fs.readdirSync(fixture.work).sort(), ['access', 'git', 'prototype-archive-1', 'sessions', 'state.json'])
    } finally {
      server.close()
    }
  })

  it('stops with toofi: NOT reset and keeps toofi/ branches when Toofi answers 409', async () => {
    const server = await stub({ status: 409, body: '{"error":"a reset is already running"}' })
    server.fixture = fixture
    try {
      const result = await run(fixture, ['--toofi-url', server.url, '--dev-user', 'operator-1'])

      assert.equal(result.code, 1, result.output)
      assert.match(result.output, /toofi: NOT reset \(409 \{"error":"a reset is already running"\}\); demo was reset, toofi\/ branches kept; run it again/)
      assert.doesNotMatch(result.output, /deleted \d+ toofi\//)
      const refs = refsOf(fixture.remote)
      assert.equal(refs['refs/heads/demo'], fixture.main)
      assert.ok(refs['refs/heads/toofi/a'])
      assert.ok(refs['refs/heads/toofi/b'])
    } finally {
      server.close()
    }
  })

  it('stops with toofi: NOT reset when Toofi cannot be reached', async () => {
    const server = await stub({ status: 200, body: '' })
    const url = server.url
    await new Promise((resolve) => server.close(resolve))

    const result = await run(fixture, ['--toofi-url', url, '--dev-user', 'operator-1'])

    assert.equal(result.code, 1, result.output)
    assert.match(result.output, /toofi: NOT reset \(.*ECONNREFUSED.*\)/)
    const refs = refsOf(fixture.remote)
    assert.equal(refs['refs/heads/demo'], fixture.main)
    assert.ok(refs['refs/heads/toofi/a'])
    assert.ok(refs['refs/heads/toofi/b'])
  })
})
