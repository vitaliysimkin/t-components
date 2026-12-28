import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { runSearch } from '../code-editor/logSearchRunner'
import type { LogSearchResult } from '../code-editor/logSearch'

class FakeWorker {
  static last: FakeWorker
  onmessage?: (e: { data: LogSearchResult }) => void
  onerror?: () => void
  args?: unknown
  terminate = vi.fn()
  constructor(readonly url: string) { FakeWorker.last = this }
  postMessage(args: unknown) { this.args = args }
}

const args = (): Parameters<typeof runSearch>[0] => ['a b\nb', /b/g, false]
const result = { text: 'a b\nb', positions: Int32Array.of(2, 3, 4, 5) }

describe('logSearchRunner', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules() })

  it('the script of the worker works alone', async () => {
    let script: Blob | undefined
    vi.stubGlobal('Worker', FakeWorker)
    vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => { script = b as Blob; return 'blob:x' })
    const { runSearch: run } = await import('../code-editor/logSearchRunner?fresh' as '../code-editor/logSearchRunner')
    run(args(), vi.fn())()
    const post = vi.fn()
    // Only the names that a worker has: anything from the module would fail here.
    new Function('postMessage', 'e', `let onmessage;${await script!.text()};onmessage(e)`)(post, { data: args() })
    expect(post).toHaveBeenCalledWith(result)
  })

  it('gives the result once and ends the worker', () => {
    vi.stubGlobal('Worker', FakeWorker)
    const done = vi.fn()
    runSearch(args(), done)
    FakeWorker.last.onmessage!({ data: result })
    vi.runAllTimers()
    expect(done.mock.calls).toEqual([[result]])
    expect(FakeWorker.last.terminate).toHaveBeenCalled()
  })

  it('gives null when the time is over', () => {
    vi.stubGlobal('Worker', FakeWorker)
    const done = vi.fn()
    runSearch(args(), done)
    vi.advanceTimersByTime(1999)
    expect(done).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(done.mock.calls).toEqual([[null]])
    expect(FakeWorker.last.terminate).toHaveBeenCalled()
  })

  it('a stopped search gives nothing', () => {
    const done = vi.fn()
    vi.stubGlobal('Worker', FakeWorker)
    runSearch(args(), done)()
    vi.stubGlobal('Worker', undefined)
    runSearch(args(), done)()
    vi.runAllTimers()
    expect(done).not.toHaveBeenCalled()
  })

  it('searches on the page when a worker cannot start', () => {
    const done = vi.fn()
    vi.stubGlobal('Worker', undefined)
    runSearch(args(), done)
    expect(done).not.toHaveBeenCalled()
    vi.runAllTimers()
    vi.stubGlobal('Worker', FakeWorker)
    runSearch(args(), done)
    FakeWorker.last.onerror!()
    vi.runAllTimers()
    expect(done.mock.calls).toEqual([[result], [result]])
  })
})
