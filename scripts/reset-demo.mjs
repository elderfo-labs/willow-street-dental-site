import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import os from 'node:os'
import path from 'node:path'
import { parseArgs } from 'node:util'

const USAGE = `usage: node scripts/reset-demo.mjs [--remote <git url>] [--from <ref>] [--branch <name>]
                                  (--work-dir <dir> | --toofi-url <url> --dev-user <operator id>)`

const DEFAULTS = {
  remote: 'git@github.com:elderfo-labs/willow-street-dental-site.git',
  from: 'main',
  branch: 'demo',
}

class Refusal extends Error {}

function readOptions(argv) {
  let parsed
  try {
    parsed = parseArgs({
      args: argv,
      strict: true,
      allowPositionals: false,
      options: {
        remote: { type: 'string' },
        from: { type: 'string' },
        branch: { type: 'string' },
        'work-dir': { type: 'string' },
        'toofi-url': { type: 'string' },
        'dev-user': { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    }).values
  } catch (error) {
    throw new Refusal(`${error.message}\n${USAGE}`)
  }
  if (parsed.help) return { help: true }
  const options = {
    remote: parsed.remote ?? DEFAULTS.remote,
    from: parsed.from ?? DEFAULTS.from,
    branch: parsed.branch ?? DEFAULTS.branch,
    workDir: parsed['work-dir'],
    toofiUrl: parsed['toofi-url'],
    devUser: parsed['dev-user'],
  }
  checkOptions(options)
  return options
}

function validBranchName(name) {
  if (!name || name.startsWith('-') || name === '@') return false
  if (/[\x00-\x20\x7f~^:?*[\\]/.test(name)) return false
  if (name.includes('..') || name.includes('@{') || name.endsWith('.')) return false
  return name.split('/').every((part) => part !== '' && !part.startsWith('.') && !part.endsWith('.lock'))
}

function checkOptions(options) {
  const { remote, from, branch, workDir, toofiUrl, devUser } = options
  if (!remote || remote.startsWith('-')) throw new Refusal(`remote: "${remote}" is not a git URL`)
  if (!validBranchName(from)) throw new Refusal(`from: "${from}" is not a branch name`)
  if (!validBranchName(branch)) throw new Refusal(`branch: "${branch}" is not a branch name`)
  if (branch === from) throw new Refusal(`branch: refusing --branch ${branch}, the same as --from`)
  if (branch === 'main') throw new Refusal('branch: refusing --branch main, the starting site')
  if (branch.startsWith('toofi')) throw new Refusal(`branch: refusing --branch ${branch}, which starts with toofi`)

  const viaUrl = toofiUrl !== undefined || devUser !== undefined
  if (workDir !== undefined && viaUrl) {
    throw new Refusal('toofi: give either --work-dir or --toofi-url with --dev-user, not both')
  }
  if (workDir === undefined && !viaUrl) {
    throw new Refusal(`toofi: give --work-dir or --toofi-url with --dev-user\n${USAGE}`)
  }
  if (viaUrl) {
    if (!toofiUrl || !devUser) throw new Refusal('toofi: --toofi-url and --dev-user go together')
    let url
    try {
      url = new URL(toofiUrl)
    } catch {
      throw new Refusal(`toofi: --toofi-url "${toofiUrl}" is not a URL`)
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Refusal(`toofi: --toofi-url "${toofiUrl}" is not an http or https URL`)
    }
    return
  }
  let stat
  try {
    stat = fs.statSync(workDir)
  } catch {
    throw new Refusal(`toofi: --work-dir ${workDir} does not exist`)
  }
  if (!stat.isDirectory()) throw new Refusal(`toofi: --work-dir ${workDir} is not a directory`)
  let access
  try {
    access = fs.statSync(path.join(workDir, 'access'))
  } catch {
    access = null
  }
  if (!access?.isDirectory()) {
    throw new Refusal(`toofi: --work-dir ${workDir} has no access/; is it Toofi's SITE_AGENT_WORK?`)
  }
}

function git(repo, args) {
  const result = spawnSync('git', ['-C', repo, ...args], {
    encoding: 'utf8',
    stdio: ['inherit', 'pipe', 'pipe'],
  })
  if (result.error) return { ok: false, out: '', err: result.error.message }
  return { ok: result.status === 0, out: result.stdout, err: result.stderr.trim() }
}

function stepFailure(step, what, result) {
  return new Error(`${step}: ${what} failed${result.err ? ` (${result.err})` : ''}`)
}

function postReset(toofiUrl, devUser) {
  const base = new URL(toofiUrl)
  const target = new URL(`${base.pathname.replace(/\/+$/, '')}/api/reset`, base)
  const body = '{}'
  const client = target.protocol === 'https:' ? https : http
  return new Promise((resolve) => {
    const request = client.request(
      target,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: base.origin,
          'x-toofi-dev-user': devUser,
          'content-length': Buffer.byteLength(body),
        },
      },
      (response) => {
        let text = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => {
          if (text.length < 2000) text += chunk
        })
        response.on('end', () => {
          if (response.statusCode === 200) resolve({ ok: true })
          else resolve({ ok: false, reason: `${response.statusCode} ${text.trim().slice(0, 500)}`.trim() })
        })
        response.on('error', (error) => resolve({ ok: false, reason: error.message }))
      },
    )
    request.on('error', (error) => resolve({ ok: false, reason: error.message }))
    request.end(body)
  })
}

function clearWorkDir(workDir) {
  try {
    for (const entry of fs.readdirSync(workDir)) {
      if (entry === 'access' || entry.startsWith('prototype-archive-')) continue
      fs.rmSync(path.join(workDir, entry), { recursive: true, force: true })
    }
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: error.message }
  }
}

async function reset(options, tmp) {
  const { remote, from, branch } = options

  const init = git(tmp, ['init', '--bare', '--quiet', tmp])
  if (!init.ok) throw stepFailure('setup', 'git init', init)
  const fetched = git(tmp, ['fetch', '--no-tags', '--quiet', remote, `+refs/heads/${from}:refs/heads/reset-from`])
  if (!fetched.ok) throw new Refusal(`from: ${from} not found on ${remote}${fetched.err ? ` (${fetched.err})` : ''}`)
  const parsed = git(tmp, ['rev-parse', '--verify', 'refs/heads/reset-from'])
  if (!parsed.ok) throw new Refusal(`from: ${from} not found on ${remote}`)
  const sha = parsed.out.trim()

  const pushed = git(tmp, ['push', '--force', '--quiet', remote, `${sha}:refs/heads/${branch}`])
  if (!pushed.ok) throw stepFailure(branch, `pushing ${sha} to ${branch}`, pushed)
  console.log(`${branch} -> ${sha} (${from})`)

  const toofi = options.workDir !== undefined ? clearWorkDir(options.workDir) : await postReset(options.toofiUrl, options.devUser)
  if (!toofi.ok) {
    console.log(`toofi: NOT reset (${toofi.reason}); ${branch} was reset, toofi/ branches kept; run it again`)
    return 1
  }
  console.log('toofi: reset')

  const listed = git(tmp, ['ls-remote', '--heads', remote, 'refs/heads/toofi/*'])
  if (!listed.ok) throw stepFailure('branches', 'listing toofi/ branches', listed)
  const refs = listed.out
    .split('\n')
    .map((line) => line.split('\t')[1]?.trim())
    .filter((ref) => ref?.startsWith('refs/heads/toofi/'))
  if (refs.length > 0) {
    const deleted = git(tmp, ['push', '--quiet', remote, '--delete', ...refs])
    if (!deleted.ok) throw stepFailure('branches', 'deleting toofi/ branches', deleted)
  }
  console.log(`deleted ${refs.length} toofi/ branches`)
  return 0
}

async function main(argv) {
  let options
  try {
    options = readOptions(argv)
  } catch (error) {
    console.error(error.message)
    return 1
  }
  if (options.help) {
    console.log(USAGE)
    return 0
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reset-demo-'))
  try {
    return await reset(options, tmp)
  } catch (error) {
    console.error(error.message)
    return 1
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}

process.exitCode = await main(process.argv.slice(2))
