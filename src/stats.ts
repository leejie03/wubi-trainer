// Practice progress, persisted in localStorage. Key stats record every letter
// press (which keys you fumble); item stats record misses for the weak list.
export interface Stats {
  keys: Record<string, { n: number; ok: number }>
  items: Record<string, { n: number; wrong: number }>
  answers: number
}

const STORAGE_KEY = "wubi-trainer-v1"

const empty = (): Stats => ({ keys: {}, items: {}, answers: 0 })

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...empty(), ...JSON.parse(raw) }
  } catch {
    // private mode or corrupted data: start fresh
  }
  return empty()
}

export function saveStats(stats: Stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // nothing we can do without storage
  }
}

export function clearStats() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function recordKey(stats: Stats, key: string, ok: boolean) {
  const k = (stats.keys[key] ??= { n: 0, ok: 0 })
  k.n++
  if (ok) k.ok++
  stats.answers++
}

export function recordItem(stats: Stats, id: string, wrong: boolean) {
  const it = (stats.items[id] ??= { n: 0, wrong: 0 })
  it.n++
  if (wrong) it.wrong++
}

export function weakItemIds(stats: Stats): string[] {
  return Object.entries(stats.items)
    .filter(([, v]) => v.wrong > 0)
    .map(([id]) => id)
}
