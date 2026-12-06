/** Boot the real Host from one packaged Next archive and stop it; no window, no user data. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const BADGE_BUNDLE = '@deepseek-ai/dsh-experimental-badge-skill-bundle'
const root = process.argv[2]
if (!root) throw new Error('packaged-host-smoke: expected the packaged application root')
const { NextDesktopRuntime } = await import(pathToFileURL(join(root, 'lib', 'desktop-runtime.js')).href)
const home = mkdtempSync(join(tmpdir(), 'dsh-next-packaged-smoke-'))
let failures = 0
// The payload of this CPU sits beside the archive, where the packaged shell selects it.
const runtime = new NextDesktopRuntime({ root, home, primaryRuntime: join(dirname(root), 'runtime', process.arch, 'primary-runtime'), executable: process.execPath, addresses: () => [],
  certificate: async () => { throw new Error('The packaged smoke must not request system key storage or expose a LAN listener') },
  onFailure: () => { failures += 1 }, onChange() {}, onRestart() {}, onTerminal() {}, onNotification() {},
})
try {
  runtime.initialize()
  runtime.profiles.ensure('desktop')
  const initialPath = join(runtime.profiles.directory('desktop'), 'package.json')
  const initial = JSON.parse(readFileSync(initialPath, 'utf8'))
  const shippedBundles = initial.dsh.profile.bundles
  const dependencies = initial.dependencies ?? {}
  const profileModules = join(runtime.profiles.directory('desktop'), 'node_modules')
  const payloadMissing = shippedBundles.filter(name => !existsSync(join(root, 'node_modules', ...name.split('/'), 'package.json')))
  const profileInstalled = shippedBundles.filter(name => Object.hasOwn(dependencies, name)
    || existsSync(join(profileModules, ...name.split('/'), 'package.json')))
  if (payloadMissing.length > 0) throw new Error(`Packaged preinstalled bundles missing from the payload: ${payloadMissing.join(', ')}`)
  if (profileInstalled.length > 0) throw new Error(`Fresh Profile unexpectedly installed bundles itself: ${profileInstalled.join(', ')}`)
  // The Community Market bundle loads from the archive; remote control stays off because the
  // bridge shares its state directory with the user's other editions; the native computer-use
  // provider loads its library from the unpacked platform package when the Host activates it.
  runtime.profiles.finishOnboarding('desktop', { features: { market: true, remoteControl: false }, computerUse: true })
  if (!runtime.profiles.computerUseEnabled('desktop')) throw new Error('The smoke profile did not enable the native computer-use provider')
  // The badge skill bundle is off by default; enabled, the Host loads its provider from the unpacked copy through the resolver.
  // Official packages the installation offers among its optional bundles (Beta's OAR subagents) load from the archive.
  const installation = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const officialOptional = installation.dsh.optionalBundles.filter(name => name.startsWith('@deepseek-ai/'))
  const manifestPath = join(runtime.profiles.directory('desktop'), 'package.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  for (const name of [BADGE_BUNDLE, ...officialOptional]) if (!manifest.dsh.profile.bundles.includes(name)) manifest.dsh.profile.bundles.push(name)
  writeFileSync(manifestPath, `${JSON.stringify(manifest, undefined, 2)}\n`)
  const hostOutput = []
  let capture = true
  const writeStdout = process.stdout.write.bind(process.stdout)
  process.stdout.write = (chunk, ...args) => {
    if (capture) hostOutput.push(String(chunk))
    return writeStdout(chunk, ...args)
  }
  await runtime.start()
  const state = runtime.state()
  if (state.phase !== 'ready' || failures !== 0) throw new Error(`Packaged Host did not reach ready: phase=${state.phase} failure=${state.failure}`)
  const auth = runtime.auth
  if (!auth) throw new Error('Packaged Host reported ready without native credentials')
  // Only the native capability passes the request gate; a bare loopback browser request is refused.
  const response = await fetch(new URL(auth.url).origin)
  if (response.status !== 403) throw new Error(`Packaged Host exposed the application to ordinary browsers: HTTP ${String(response.status)}`)
  await response.body?.cancel()
  // Diagnostics export runs a worker thread from the archive.
  const report = join(home, 'diagnostics.json')
  await runtime.diagnostics.exportTo(report, { ...state, platform: process.platform, version: 'smoke', updates: null, trayAvailable: false, notificationsAvailable: false, onboarding: false })
  if (!existsSync(report)) throw new Error('Packaged diagnostics export produced no file')
  // The loader reports optional plugins it could not activate on stderr, which the shell records.
  const snapshot = runtime.diagnostics.snapshot(true)
  const hostText = () => hostOutput.join('')
  const inactive = `${snapshot}\n${hostText()}`.split('\n').filter(line => line.includes('did not activate'))
  if (inactive.length > 0) throw new Error(`Packaged Host left plugins inactive:\n${inactive.join('\n')}`)
  const conflicts = `${snapshot}\n${hostText()}`.split('\n').filter(line => /EADDRINUSE|already registered|duplicate (?:service|plugin)|service conflict|entry conflict/iu.test(line))
  if (conflicts.length > 0) throw new Error(`Packaged Host reported plugin conflicts:\n${conflicts.join('\n')}`)
  let summaryLine
  for (let attempt = 0; attempt < 20 && summaryLine === undefined; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 250))
    summaryLine = hostText().split('\n').find(line => line.includes('"event":"plugins.summary"'))
  }
  capture = false
  if (summaryLine === undefined) throw new Error('Packaged Host did not report plugins.summary')
  const summary = JSON.parse(summaryLine.slice(summaryLine.indexOf('{')))
  const fields = summary.fields ?? summary
  if (fields.failed !== 0 || fields.notLoaded !== 0 || fields.pending !== 0) {
    throw new Error(`Packaged Host left plugin entries unresolved: ${JSON.stringify(summary)}`)
  }
  if (fields.enabled < shippedBundles.length) throw new Error(`Packaged Host activated fewer entries than the preinstalled bundles: ${JSON.stringify(summary)}`)
  console.log(`Preinstalled origin verified: ${String(shippedBundles.length)} bundles came from the payload, none from the Profile; ${String(fields.enabled)} entries active, 0 failed`)
  console.log(`Packaged Next Host booted from ${root}: profile ${state.selected}, loopback ${new URL(auth.url).origin}, diagnostics export ok`)
} finally {
  await runtime.close()
  // A plugin may still hold a handle in the smoke's private home when this process ends, which
  // Windows reports as EPERM; the application already passed its checks, and the OS owns the
  // temporary directory, so a leftover must not fail the package.
  try { rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
  catch (error) { console.warn(`packaged-host-smoke: left ${home} for the OS to clean: ${error.message}`) }
}
