import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { team } from '../src/content/practice.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const SKIPPED = new Set(['site/pnpm-lock.yaml', 'site/test/fictional.test.mjs'])

const PHONE = '4025550167'
const ZIP = '68997'
const TEAM = ['Dr. Isolde Brackenbury', 'Dr. Cormac Fenwright', 'Philippa Gorsewick', 'Rosalind Thornacre']
const DENIED = ['Sanders', '614-4017', '6144017', '168th', 'sandersfamilydent', 'modento', 'Crestline', 'Omaha', 'Gretna']

const US_PHONE = new RegExp(
  [
    String.raw`(?<![\w+])(?:\+?1[ .-]?)?\([2-9]\d{2}\)[ .-]?[2-9]\d{2}[ .-]?\d{4}(?!\d)`,
    String.raw`(?<![\w+(.-])(?:\+?1([ .-]))?[2-9]\d{2}([ .-])[2-9]\d{2}\2\d{4}(?!\d)`,
    String.raw`(?:\b(?:tel|sms|callto):\+?|(?<![\w+])\+)1?[2-9]\d{2}[2-9]\d{6}(?!\d)`,
    String.raw`(?<![\w.+])1?[2-9]\d{2}[2-9]\d{6}(?!\w|\.\d)`,
  ].join('|'),
  'g',
)
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g
const NE_ZIP = /\bNE\b[ \t,]*(\d{5})(?!\d)/g

const phoneDigits = (text) => text.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')

function emailsIn(text) {
  return [...text.matchAll(EMAIL)].filter((m) => text[m.index + m[0].length] !== ':').map((m) => m[0])
}

function problemsIn(text) {
  const problems = []
  for (const m of text.matchAll(US_PHONE)) if (phoneDigits(m[0]) !== PHONE) problems.push(`phone ${m[0]}`)
  for (const email of emailsIn(text)) if (!email.endsWith('.example')) problems.push(`email ${email}`)
  for (const m of text.matchAll(NE_ZIP)) if (m[1] !== ZIP) problems.push(`ZIP ${m[0]}`)
  const lower = text.toLowerCase()
  for (const word of DENIED) if (lower.includes(word.toLowerCase())) problems.push(`"${word}"`)
  return problems
}

function trackedFiles() {
  return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0')
    .filter((file) => file && !SKIPPED.has(file))
}

describe('the fictional-data checks', () => {
  it('do not count an scp-style git remote or a version pin as an email address', () => {
    assert.deepEqual(emailsIn('git@github.com:owner/repo.git'), [])
    assert.deepEqual(emailsIn('npm install --global pnpm@12.3.4'), [])
    assert.deepEqual(problemsIn('git@github.com:owner/repo.git and pnpm@12.3.4'), [])
  })

  it('pass the practice email address and fail any other', () => {
    assert.deepEqual(problemsIn('write to hello@willowstreetdental.example'), [])
    assert.deepEqual(problemsIn('write to someone@example.com'), ['email someone@example.com'])
  })

  it('pass the practice phone and ZIP and fail others', () => {
    assert.deepEqual(problemsIn('(402) 555-0167, tel:+14025550167, Lindenmoor, NE 68997'), [])
    assert.deepEqual(problemsIn('(402) 555-0199'), ['phone (402) 555-0199'])
    assert.deepEqual(problemsIn('Lindenmoor, NE 68100'), ['ZIP NE 68100'])
  })

  it('pass the practice phone written as bare digits and fail any other', () => {
    assert.deepEqual(problemsIn('call 4025550167 or 14025550167.'), [])
    assert.deepEqual(problemsIn('4025550199'), ['phone 4025550199'])
    assert.deepEqual(problemsIn('14025550199'), ['phone 14025550199'])
    assert.deepEqual(problemsIn('call 4025550199.'), ['phone 4025550199'])
  })

  it('do not count other long numbers as phones', () => {
    assert.deepEqual(problemsIn('actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1'), [])
    assert.deepEqual(problemsIn('id 1402555019912, short 402555016, built 2026-12-12'), [])
    assert.deepEqual(problemsIn('pi is 3.4025550199 and v1.4025550199'), [])
    assert.deepEqual(problemsIn('4025550199abc and 0125550199 and 4021550199'), [])
  })

  it('fail a denied name in any case', () => {
    assert.deepEqual(problemsIn('a clinic in OMAHA'), ['"Omaha"'])
  })
})

describe('every tracked file', () => {
  const files = trackedFiles()

  it('is found', () => {
    assert.ok(files.includes('toofi.rules.md'))
    assert.ok(files.includes('site/src/content/practice.ts'))
  })

  for (const file of files) {
    it(`${file} holds only the fictional practice's details`, () => {
      assert.deepEqual(problemsIn(readFileSync(path.join(ROOT, file), 'utf8')), [])
    })
  }
})

describe('the team', () => {
  it('is exactly the four fictional people', () => {
    assert.deepEqual(team.map((p) => p.name), TEAM)
  })
})
