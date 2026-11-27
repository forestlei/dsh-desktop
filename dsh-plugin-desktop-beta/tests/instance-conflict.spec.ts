import { expect, it } from 'vitest'
import { instanceConflict, instanceConflictOwners } from '../src/instance-conflict.ts'

const FATAL = 'dsh: fatal uncaught exception: Error: task-board ledger is already owned by process 2076\n'
  + '    at HostTaskLedger.acquireLock (file:///profiles/desktop/node_modules/@linxin666/dsh-client-ui-task-board/lib/index.js:5631:12)\n'
  + '    at new HostTaskLedger (file:///profiles/desktop/node_modules/@linxin666/dsh-client-ui-task-board/lib/index.js:4431:22)\n'
  + 'dsh: fatal uncaught exception: Error: task-board ledger is already owned by process 2076\n'

it('names the live process a bundle lock reports as its owner, once', () => {
  expect(instanceConflict(FATAL)).toEqual({ pids: [2076], owners: 1 })
  expect(instanceConflict('ledger is already owned by process 6444')).toEqual({ pids: [6444], owners: 1 })
  expect(instanceConflict(FATAL + 'lock is already owned by process 2076, and lock is already owned by process 6444')).toEqual({ pids: [2076, 6444], owners: 2 })
})

it('ignores failures that name no lock owner, including a plain writer timeout', () => {
  expect(instanceConflict('dsh-plugin-desktop-beta: startup failed')).toBeUndefined()
  expect(instanceConflict('atomic-write: timed out waiting for the writer lock at /profiles/desktop/package.json.lock')).toBeUndefined()
  expect(instanceConflict('plugin-a (dsh-a): failed: Error: listen EADDRINUSE: address already in use 127.0.0.1:3000')).toBeUndefined()
  expect(instanceConflict('ledger is already owned by process 0')).toBeUndefined()
  expect(instanceConflict('ledger is already owned by process -1')).toBeUndefined()
  expect(instanceConflict('ledger is already owned by process 99999999999')).toBeUndefined()
  expect(instanceConflict('')).toBeUndefined()
})

it('keeps the first eight owners and still counts the rest', () => {
  const pids = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
  const text = pids.map(pid => `lock is already owned by process ${String(pid)}`).join('\n')
  expect(instanceConflict(text)).toEqual({ pids: pids.slice(0, 8), owners: pids.length })
})

it('describes the owners in the interface language', () => {
  expect(instanceConflictOwners({ pids: [2076], owners: 1 }, true)).toBe('进程 2076')
  expect(instanceConflictOwners({ pids: [2076], owners: 1 }, false)).toBe('process 2076')
  expect(instanceConflictOwners({ pids: [2076, 6444], owners: 2 }, false)).toBe('processes 2076, 6444')
  expect(instanceConflictOwners({ pids: [11, 12, 13], owners: 4 }, true)).toBe('进程 11、12、13 等 4 个进程')
  expect(instanceConflictOwners({ pids: [11, 12, 13], owners: 4 }, false)).toBe('processes 11, 12, 13 and 1 more')
})
