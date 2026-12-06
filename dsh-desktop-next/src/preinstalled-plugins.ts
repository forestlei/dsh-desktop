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
  'dsh-builtin-browser',
  'dsh-client-auto-continue',
  'dsh-context',
  'dsh-continual-evolve',
  'dsh-cost-meter',
  'dsh-image-gen',
  'dsh-market-gist-autosync',
  'dsh-mcp-connector',
  'dsh-session-manager',
  'dsh-tiddlywiki',
  'dsh-video-lens',
  'dsh-web-search-free',
] as const
