/**
 * Third-party bundles the installation ships switched on for a new Profile.
 *
 * They are production dependencies of the Desktop package, so the packaged payload already
 * carries them; this list only seeds `dsh.profile.bundles`. An existing Profile keeps the
 * selection the user made, and the plugin manager can still disable any entry.
 *
 * The pins in package.json follow the running DSH release; a bundle whose declared
 * `engines.dsh`/peerDependencies exclude it is skipped by the compatibility preflight.
 * dsh-builtin-browser stays at 1.2.1 because 1.2.2 probes the process tree for an
 * Electron binary synchronously while it loads, blocking Host startup for over a minute.
 * @changfenhuang/dsh-genui and billion-context are not shipped: genui's client entry
 * throws on the official React runtime, and billion-context's archived proxy cannot be
 * spawned by a system Node.
 */
export const PREINSTALLED_PLUGIN_BUNDLES = [
  '@ebony-vinyl/dsh-our-free-model',
  '@furongjun1999/dsh-memory',
  '@goodandready/dsh-cron',
  '@linxin666/dsh-client-ui-git-graph',
  '@linxin666/dsh-client-ui-skill-explorer',
  '@linxin666/dsh-client-ui-task-board',
  '@linxin666/dsh-remote-web-ui',
  '@liustack/modlens',
  '@tt-a1i/archify-dsh',
  'cc-safety-net',
  'dsh-api-dashboard',
  'dsh-better-sidebar',
  'dsh-builtin-browser',
  'dsh-client-auto-continue',
  'dsh-context',
  'dsh-continual-evolve',
  'dsh-cost-meter',
  'dsh-deep-ptc-mode',
  'dsh-image-gen',
  'dsh-market-gist-autosync',
  'dsh-mcp-connector',
  'dsh-plugin-dock',
  'dsh-purge-community',
  'dsh-session-manager',
  'dsh-tiddlywiki',
  'dsh-video-lens',
  'dsh-web-search-free',
] as const

/** Version of the shipped preinstalled selection, recorded in each Beta-owned Profile. */
export const PREINSTALLED_PLUGIN_SET_VERSION = 6
/** Bundles an earlier preinstalled selection shipped and this one no longer carries. */
export const RETIRED_PREINSTALLED_PLUGIN_BUNDLES = [
  '@anysearch/anysearch-dsh',
  '@changfenhuang/dsh-genui',
  'billion-context',
  'dsh-panel-pins',
  'dsh-sidebar-organizer',
] as const
const PROFILE_TEMPLATE_BUNDLES = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'] as const

/**
 * Merge this release's preinstalled selection into an existing Beta Profile: remove the bundles
 * this release no longer carries, and add the ones it now ships. A Profile that already holds
 * the version marker is not reconciled again, so a plugin the user removes stays removed.
 * @param bundles - The Profile's current bundle selection.
 * @returns The reconciled selection, or undefined when it already matches.
 */
export function reconcilePreinstalledBundles(bundles: readonly string[]): string[] | undefined {
  const retired: readonly string[] = RETIRED_PREINSTALLED_PLUGIN_BUNDLES
  const preinstalled: readonly string[] = PREINSTALLED_PLUGIN_BUNDLES
  const kept = bundles.filter(bundle => !retired.includes(bundle))
  const missing = preinstalled.filter(bundle => !kept.includes(bundle))
  if (kept.length === bundles.length && missing.length === 0) return undefined
  const template: readonly string[] = PROFILE_TEMPLATE_BUNDLES
  const boundary = kept.findIndex(bundle => !template.includes(bundle) && !preinstalled.includes(bundle))
  const merged = [...kept]
  merged.splice(boundary === -1 ? merged.length : boundary, 0, ...missing)
  return merged
}
