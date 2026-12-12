import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const lockfile = readFileSync(new URL('../pnpm-lock.yaml', import.meta.url), 'utf8').replace(/\r\n?/g, '\n')
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

export function lockedVersion(text, name) {
  const importer = text.match(/^importers:\n+ {2}\.:\n([\s\S]*?)(?=^\S)/m)?.[1] ?? ''
  const entry = importer.match(new RegExp(`^ {6}'?${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'?:\\n {8}specifier: .*\\n {8}version: ([^\\s(]+)`, 'm'))
  return entry?.[1]
}

const parts = (version) => version.split('.').map(Number)
const below = (version, limit) => {
  const [a, b] = [parts(version), parts(limit)]
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i]
  return false
}

export function lockProblems(text) {
  const problems = []
  const oxlint = lockedVersion(text, 'oxlint')
  const playwright = lockedVersion(text, 'playwright-core')
  if (!oxlint || !below(oxlint, '1.95.0')) {
    problems.push(`oxlint is locked at ${oxlint ?? 'nothing'}: oxlint 1.95.0 and later crash (Illegal instruction) on fleet hosts without AVX2, such as t3-01; lock 1.94.0 or earlier`)
  }
  if (playwright !== '1.63.0') {
    problems.push(`playwright-core is locked at ${playwright ?? 'nothing'}: Toofi's image ships the browser for playwright-core 1.63.0, so the lock must match it until that image changes in step`)
  }
  return problems
}

describe('site/pnpm-lock.yaml', () => {
  it('locks oxlint before 1.95.0 and playwright-core 1.63.0', () => {
    assert.deepEqual(lockProblems(lockfile), [])
    assert.equal(lockedVersion(lockfile, 'oxlint'), '1.86.0')
  })

  it('keeps the package.json ranges', () => {
    assert.equal(manifest.devDependencies.oxlint, '^1.81.0')
    assert.equal(manifest.devDependencies['playwright-core'], '^1.63.0')
  })

  it('names the reason when a version drifts', () => {
    const drifted = lockfile
      .replace(/(^ {6}oxlint:\n {8}specifier: .*\n {8}version: )\S+/m, '$11.95.0')
      .replace(/(^ {6}playwright-core:\n {8}specifier: .*\n {8}version: )\S+/m, '$11.66.0')
    const problems = lockProblems(drifted)
    assert.equal(problems.length, 2)
    assert.match(problems[0], /oxlint is locked at 1\.95\.0: .*without AVX2/)
    assert.match(problems[1], /playwright-core is locked at 1\.66\.0: Toofi's image ships the browser for playwright-core 1\.63\.0/)
    assert.deepEqual(lockProblems(lockfile.replace(/(^ {6}oxlint:\n {8}specifier: .*\n {8}version: )\S+/m, '$11.94.0')), [])
  })
})
