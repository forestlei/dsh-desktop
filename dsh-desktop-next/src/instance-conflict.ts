/** Which DSH instance holds this data directory: read from a failed Host's diagnostic. A probe that reads the locks themselves lives in data-directory-owner.ts, because this module is shared with the renderer. */

/**
 * DSH keeps the sessions, settings and plugin state of one installation in one home, and bundles in
 * the shared Profile take process-lifetime locks there: the task board owns `task-board/ledger-v2.lock`,
 * and the Profile manifest serialises writers through `profiles/<name>/package.json.lock`. A second
 * Host that loads those bundles dies on the lock instead of starting, so the recovery assistant names
 * the instance that holds the directory and the ways to start anyway.
 */

/** The instance a Host failure named, or a launch read before starting one. */
export interface DesktopInstanceConflict {
  /** The live processes named as owning data-directory locks, at most {@link MAX_CONFLICT_PIDS}. */
  readonly pids: readonly number[]
  /** How many processes the failure named, which can exceed the kept pids. */
  readonly owners: number
}

/** Locks are owned for a process's lifetime, so a named pid that is still alive is the owner. */
const OWNER_SOURCE = 'is already owned by process (\\d+)'
/** One failure repeats the same owner from the fatal line through its stack. */
const MAX_CONFLICT_PIDS = 8

/**
 * Find the instance a Host failure proved is using this data directory.
 * A lock names its owner only while that process runs, so the named pids are live owners. A writer
 * timeout on the Profile manifest names no process and cannot be attributed, so it is not read here.
 * @param text - The failure text and its frozen context.
 * @returns The named live owners, or `undefined` when the failure named none.
 */
export function instanceConflict(text: string): DesktopInstanceConflict | undefined {
  const pids: number[] = []
  const seen = new Set<number>()
  for (const match of text.matchAll(new RegExp(OWNER_SOURCE, 'gu'))) {
    const pid = Number(match[1])
    // PID 0 addresses a process group, and the lock records only positive int32 pids.
    if (!Number.isSafeInteger(pid) || pid <= 0 || pid > 0x7fffffff || seen.has(pid)) continue
    seen.add(pid)
    if (pids.length < MAX_CONFLICT_PIDS) pids.push(pid)
  }
  return pids.length === 0 ? undefined : { pids, owners: seen.size }
}

/**
 * @param conflict - The instance using this data directory.
 * @param zh - Whether the interface is Chinese.
 * @returns The owners as one phrase for the recovery card, such as `process 2076`.
 */
export function instanceConflictOwners(conflict: DesktopInstanceConflict, zh: boolean): string {
  const shown = conflict.pids.map(pid => String(pid)).join(zh ? '、' : ', ')
  const rest = conflict.owners - conflict.pids.length
  if (zh) {
    const more = rest > 0 ? ` 等 ${String(conflict.owners)} 个进程` : ''
    return `进程 ${shown}${more}`
  }
  return `process${conflict.pids.length === 1 ? '' : 'es'} ${shown}${rest > 0 ? ` and ${String(rest)} more` : ''}`
}
