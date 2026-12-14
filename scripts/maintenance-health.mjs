// No request body, customer data, credentials or external redirects.
const url = new URL('https://jayant-charter.netlify.app/api/health')
const started = performance.now()
const response = await fetch(url,{ redirect:'error', cache:'no-store', signal:AbortSignal.timeout(10000) })
if (!response.ok || !response.headers.get('cache-control')?.includes('no-store')) {
  throw new Error('Review health status and cache configuration. HTTP '+response.status)
}
const body = await response.json()
if (body.status !== 'ok' || body.intakeEnabled !== true) {
  throw new Error('Intake paused or database unavailable. Check maintenance window.')
}
console.log(JSON.stringify({ at: new Date().toISOString(), status: 'ok', ms: Math.round(performance.now()-started) }))
