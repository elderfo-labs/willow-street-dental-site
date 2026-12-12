import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { routes } from '../src/routes.ts'

const NOTICE =
  'Willow Street Dental is a fictional practice, for demonstration. It is not a real dental office, and its people, address and phone number are made up.'
const WIDTHS = [1440, 390]
const HEIGHT = 900
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

function usage(message) {
  console.error(`pages: ${message}`)
  console.error('usage: node scripts/pages.mjs [--dist <dir>] [--base <path>]')
  process.exit(2)
}

let args
try {
  args = parseArgs({ options: { dist: { type: 'string', default: 'dist' }, base: { type: 'string', default: '/' } } }).values
} catch (err) {
  usage(err.message)
}
const base = args.base
if (!base.startsWith('/') || !base.endsWith('/')) usage(`--base must start and end with "/", got "${base}"`)
const dist = path.resolve(args.dist)
if (!existsSync(path.join(dist, 'index.html'))) usage(`${dist} has no index.html; build the site first`)

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type })
  res.end(body)
}

function serve(req, res) {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    return send(res, 400, 'bad request')
  }
  if (!pathname.startsWith(base)) return send(res, 404, 'not found')
  const rest = pathname.slice(base.length)
  const last = rest.split('/').pop()
  if (!path.extname(last)) return send(res, 200, readFileSync(path.join(dist, 'index.html')), TYPES['.html'])
  const file = path.resolve(dist, rest)
  if (!file.startsWith(dist + path.sep) || !existsSync(file) || !statSync(file).isFile()) return send(res, 404, 'not found')
  send(res, 200, readFileSync(file), TYPES[path.extname(file)] ?? 'application/octet-stream')
}

function chromiumPath() {
  const candidates = [process.env.CHROMIUM_PATH, '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean)
  const found = candidates.find((p) => existsSync(p))
  if (!found) usage(`no Chromium found; set CHROMIUM_PATH (tried ${candidates.join(', ')})`)
  return found
}

const server = createServer(serve)
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch({ executablePath: chromiumPath() })

const checks = [...routes.map((r) => ({ path: r.path, expect: r.path })), { path: 'no-such-page', expect: 'not-found' }]
const failures = []

try {
  for (const width of WIDTHS) {
    for (const check of checks) {
      const label = `/${check.path}`
      const fail = (what) => failures.push(`${width} ${label}: ${what}`)
      const page = await browser.newPage({ viewport: { width, height: HEIGHT } })
      page.on('pageerror', (err) => fail(`page error: ${err.message}`))
      page.on('console', (msg) => {
        if (msg.type() === 'error') fail(`console error: ${msg.text()}`)
      })
      const offHost = (raw) => {
        const url = new URL(raw)
        if (['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol) && url.host !== new URL(origin).host) fail(`request to another host: ${raw}`)
      }
      page.on('request', (req) => offHost(req.url()))
      page.on('websocket', (ws) => offHost(ws.url()))
      page.on('requestfailed', (req) => fail(`request failed: ${req.url()} (${req.failure()?.errorText})`))

      await page.goto(`${origin}${base}${check.path}`, { waitUntil: 'networkidle' })

      const route = await page.locator('main[data-route]').evaluateAll((els) => els.map((el) => el.getAttribute('data-route')))
      if (route.length !== 1) fail(`expected one main[data-route], found ${route.length}`)
      else if (route[0] !== check.expect) fail(`main[data-route] is "${route[0]}", expected "${check.expect}"`)

      const h1 = await page.locator('h1').count()
      if (h1 !== 1) fail(`expected one h1, found ${h1}`)

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (overflow > 0) fail(`page is ${overflow}px wider than the viewport`)

      const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((el) => el.getAttribute('content') ?? ''))
      if (!robots.some((content) => content.includes('noindex'))) fail('no meta robots tag with noindex')

      const notice = page.locator('[data-fictional-notice]')
      const notices = await notice.count()
      if (notices !== 1) fail(`expected one [data-fictional-notice], found ${notices}`)
      else if (!(await notice.isVisible())) fail('the fictional notice is hidden')
      else {
        const text = (await notice.textContent())?.replace(/\s+/g, ' ').trim()
        if (text !== NOTICE) fail(`the fictional notice reads "${text}"`)
      }

      await page.close()
    }
  }
} finally {
  await browser.close()
  server.close()
}

if (failures.length) {
  for (const line of failures) console.log(line)
  process.exit(1)
}
console.log(`pages ok: ${checks.length} routes × ${WIDTHS.length} widths`)
