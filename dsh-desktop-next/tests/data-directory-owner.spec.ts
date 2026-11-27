import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { dataDirectoryOwner, processRuns } from '../src/data-directory-owner.ts'

it('reads the task board lock before a start, for a process that still runs', () => {
  const home = mkdtempSync(join(tmpdir(), 'next-owner-'))
  try {
    mkdirSync(join(home, 'task-board'), { recursive: true })
    const lock = join(home, 'task-board', 'ledger-v2.lock')
    writeFileSync(lock, JSON.stringify({ pid: 4242, token: 'fixture', startedAt: 1 }))
    expect(dataDirectoryOwner(home, () => true)).toEqual({ pids: [4242], owners: 1 })
    // Gone, or the recorded pid was reused after a crash: the bundle reclaims such a lock, so a start proceeds.
    expect(dataDirectoryOwner(home, () => false)).toBeUndefined()
    writeFileSync(lock, '{not json')
    expect(dataDirectoryOwner(home, () => true)).toBeUndefined()
    writeFileSync(lock, JSON.stringify({ pid: 0, token: 'fixture', startedAt: 1 }))
    expect(dataDirectoryOwner(home, () => true)).toBeUndefined()
    rmSync(lock)
    expect(dataDirectoryOwner(home, () => true)).toBeUndefined()
  } finally { rmSync(home, { recursive: true, force: true }) }
})

it('proves the current process runs, so a lock it holds is not mistaken for a stale one', () => {
  expect(processRuns(process.pid)).toBe(true)
})
