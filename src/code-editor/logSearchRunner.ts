import { searchLines, type LogSearchResult } from './logSearch'

/** A longer search is ended. The page stays free meanwhile, so the limit leaves room for a log of many megabytes. */
const SEARCH_LIMIT_MS = 2000

/**
 * The script of the worker, made at the first search and kept. It is the source of the function itself:
 * no second copy in the bundle and no extra file for the application to serve.
 */
let script: string | undefined

/**
 * Runs `searchLines` in a worker and calls `done` later, once: with the result, or with null when the time is over.
 * Returns a function that ends the search without a call. Where a worker cannot start (no `Worker`, a page policy
 * without `worker-src blob:`), the search runs on the page and has no time limit.
 */
export function runSearch(args: Parameters<typeof searchLines>, done: (res: LogSearchResult | null) => void): () => void {
  let worker: Worker | undefined
  let timer: ReturnType<typeof setTimeout>
  const stop = () => {
    clearTimeout(timer)
    worker?.terminate()
  }
  const finish = (res: LogSearchResult | null) => {
    stop()
    done(res)
  }
  const searchHere = () => finish(searchLines(...args))
  try {
    script ??= URL.createObjectURL(new Blob([`onmessage=e=>postMessage((${searchLines})(...e.data))`], { type: 'text/javascript' }))
    worker = new Worker(script)
    worker.onmessage = (e: MessageEvent<LogSearchResult>) => finish(e.data)
    worker.onerror = searchHere
    worker.postMessage(args)
    timer = setTimeout(finish, SEARCH_LIMIT_MS, null)
  } catch {
    timer = setTimeout(searchHere)
  }
  return stop
}
