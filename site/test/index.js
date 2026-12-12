import { readdirSync } from 'node:fs'

const files = readdirSync(import.meta.dirname).filter((file) => file.endsWith('.test.mjs')).sort()
for (const file of files) await import(`./${file}`)
