/**
 * Third-party bundles the Stable installation ships switched on for a new Profile.
 *
 * They are production dependencies of the Stable package, so the packaged payload already
 * carries them; this list only seeds `dsh.profile.bundles`. An existing Profile keeps the
 * selection the user made, and the plugin manager can still disable any entry.
 *
 * Pins follow the newest release whose `engines.dsh`/peerDependencies accept the Stable
 * runtime. @linxin666/dsh-client-ui-skill-explorer, task-board and remote-web-ui stay at
 * 0.4.14 because 0.4.22 requires dsh >=0.2.3-alpha.2; dsh-builtin-browser stays at 1.0.1
 * and dsh-web-search-free at 1.10.0 because their newer releases require dsh >=0.2.2-rc.2.
 * @changfenhuang/dsh-genui and billion-context are not shipped: genui's client entry
 * throws on the official React runtime, and billion-context's archived proxy cannot be
 * spawned by a system Node. Keep this list in step with
 * dsh-plugin-desktop-beta/src/preinstalled-plugins.ts.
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
