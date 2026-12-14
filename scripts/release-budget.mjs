import { readdirSync, readFileSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

// Initial HTML and the static assets linked by its script and link elements.
// Byte estimates are gzip, not browser timings or field measurements.
const root = '.next/server/app/'
const sizes = new Map()
const errors = []
const report = []
const limits = { js: 320, css: 32, html: 160, model: 1600 }
const peak = {}
function check(file, key, bytes) {
  if (!peak[key] || peak[key].bytes < bytes) peak[key] = { file, bytes }
  if (bytes > limits[key] * 1024) errors.push({ file, key, bytes })
}
for (const file of readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html')).sort()) {
  const body = readFileSync(root + file, 'utf8')
  const row = { file, js: 0, css: 0, html: gzipSync(body).length }
  // Inline CSS also contributes to HTML. CSS is a separate cap, not an additive total.
  const styles = Array.from(body.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi), m => m[1]).join('')
  if (styles) row.css = gzipSync(styles).length
  const assets = new Set()
  for (const match of body.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="\/_next\/(static\/[^"\s?]+\.(?:js|css))(?:\?[^"]*)?"/gi)) {
    assets.add(decodeURIComponent(match[1]))
  }
  for (const path of assets) {
    assert(!path.includes('..'))
    if (!sizes.has(path)) sizes.set(path, gzipSync(readFileSync('.next/' + path)).length)
    row[path.endsWith('.js') ? 'js' : 'css'] += sizes.get(path)
  }
  for (const key of ['js','css','html']) check(file, key, row[key])
  report.push(row)
}
for (const name of ['index.html','fleet.html','inquire.html','fleet/bell-407.html']) {
  assert(report.some(row => row.file === name && row.js && row.css), 'Missing build or assets for ' + name)
}
for (const f of readdirSync('public/models',{recursive:true}).filter(f=>f.endsWith('.glb'))) {
  check(f,'model',statSync('public/models/' + f).size)
}
assert(peak.model)
console.log(JSON.stringify({limitsKiB:limits, peak, errors, report},null,2))
if (errors.length) process.exitCode = 1
