// The access to `localStorage` itself can throw (site data blocked, sandboxed frame), not only `setItem` (full storage).

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* no storage */
  }
}
