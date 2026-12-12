import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { emergencyPolicy, practice, team } from '../src/content/practice.ts'

const markdown = readFileSync(new URL('../../toofi.rules.md', import.meta.url), 'utf8').replace(/\r\n?/g, '\n')
const blocks = [...markdown.matchAll(/^(`{3,}|~{3,})[ \t]*toofi-rules[ \t]*\n([\s\S]*?)\n\1[ \t]*$/gm)]
const rules = () => JSON.parse(blocks[0]?.[2] ?? '')
const digits = (phone) => phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
const sorted = (list) => [...list].sort()

describe('toofi.rules.md', () => {
  it('holds exactly one toofi-rules JSON block', () => {
    assert.equal(blocks.length, 1)
    assert.doesNotThrow(rules)
  })

  it('uses exactly the fields Toofi knows', () => {
    const data = rules()
    assert.deepEqual(sorted(Object.keys(data)), sorted(['practice', 'state', 'emergencyPolicy', 'providers', 'offLimitsTopics', 'allowedThirdParties']))
    assert.deepEqual(sorted(Object.keys(data.practice)), sorted(['name', 'aliases', 'phone', 'addresses']))
    for (const address of data.practice.addresses) assert.deepEqual(sorted(Object.keys(address)), sorted(['label', 'street', 'city', 'state', 'zip']))
    for (const provider of data.providers) assert.deepEqual(sorted(Object.keys(provider)), sorted(['name', 'credential', 'licenseNumber']))
    assert.match(data.state, /^[A-Z]{2}$/)
  })

  it('names the practice as the site does', () => {
    assert.equal(rules().practice.name, 'Willow Street Dental')
    assert.equal(rules().practice.name, practice.name)
  })

  it('gives the practice phone as the site shows it', () => {
    const { phone } = rules().practice
    assert.equal(digits(phone), '4025550167')
    assert.equal(phone, practice.phone.display)
    assert.equal(digits(practice.phone.display), '4025550167')
    assert.equal(practice.phone.tel, `tel:+1${digits(phone)}`)
    assert.equal(practice.phone.sms, `sms:+1${digits(phone)}`)
  })

  it('gives the address the site shows', () => {
    const { addresses } = rules().practice
    assert.equal(addresses.length, 1)
    const { label: _label, ...address } = addresses[0]
    assert.deepEqual(address, { ...practice.address })
    assert.equal(rules().state, practice.address.state)
  })

  it('gives the emergency policy the site shows', () => {
    assert.equal(rules().emergencyPolicy, emergencyPolicy)
  })

  it('lists every dentist and hygienist on the team as a provider, and no one else', () => {
    const licensed = team
      .filter((p) => p.credential === 'DDS' || p.credential === 'RDH')
      .map((p) => ({ name: p.name.replace(/^Dr\.\s+/, ''), credential: p.credential }))
    const providers = rules().providers.map(({ name, credential }) => ({ name, credential }))
    assert.deepEqual(sorted(providers.map((p) => JSON.stringify(p))), sorted(licensed.map((p) => JSON.stringify(p))))
    for (const provider of rules().providers) assert.equal(provider.licenseNumber, '')
  })

  it('allows no third-party hosts', () => {
    assert.deepEqual(rules().allowedThirdParties, [])
  })
})
