/** Reads the data directory's exclusive plugin locks before a Host starts. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type DesktopInstanceConflict } from './instance-conflict.ts'

/** The task board's ledger lock, which the Desktop seeds into a new Profile and which ends a second Host. */
const EXCLUSIVE_LOCKS = [join('task-board', 'ledger-v2.lock')] as const

/**
 * @param pid - A process id a lock records.
 * @returns Whether that process still runs. An unreadable probe (Windows reports EPERM for some live
 * processes) counts as running, and only a probe that proves the process is gone counts as gone.
 */
export function processRuns(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'ESRCH'
  }
}

/**
 * Read the data directory's exclusive locks before a Host starts, so a launch can say which instance
 * holds the directory instead of dying inside the bundle that takes the lock.
 *
 * The lock records its holder while that process runs, so the pid it names is a live owner. The
 * bundle also reclaims a lock whose pid was reused after a crash; that check needs the process's own
 * start time, which this probe does not read, so a launch may still offer to start anyway.
 * @param home - The data directory.
 * @param runs - Liveness probe, injectable for tests.
 * @returns The owner, or `undefined` when no lock names a running process.
 */
export function dataDirectoryOwner(home: string, runs: (pid: number) => boolean = processRuns): DesktopInstanceConflict | undefined {
  for (const relative of EXCLUSIVE_LOCKS) {
    let record: unknown
    try { record = JSON.parse(readFileSync(join(home, relative), 'utf8')) } catch { continue }
    if (typeof record !== 'object' || record === null) continue
    const pid: unknown = (record as { pid?: unknown }).pid
    if (!Number.isSafeInteger(pid) || (pid as number) <= 0 || (pid as number) > 0x7fffffff) continue
    if (runs(pid as number)) return { pids: [pid as number], owners: 1 }
  }
  return undefined
}
