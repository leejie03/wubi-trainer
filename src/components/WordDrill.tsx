import { useCallback, useEffect, useState } from "react"
import { useDrill, type DrillItem } from "../useDrill"
import { WORDS } from "../data/words"
import { CHARS } from "../data/chars"
import type { GlyphData } from "./DrillView"
import { loadStats, saveStats, recordKey, recordItem, weakItemIds, type Stats } from "../stats"
import { DrillView } from "./DrillView"

const CHAR_CODES = new Map(CHARS.map((c) => [c.text, c.code]))

// Which character and which of its roots each word-code letter stands for:
// 2-char words take 2 letters per char, 3-char words take 1/1/2, 4+ take 1/1/1/first.
function letterSpans(word: string): [number, number][] {
  const n = [...word].length
  if (n === 2) return [[0, 0], [0, 1], [1, 0], [1, 1]]
  if (n === 3) return [[0, 0], [1, 0], [2, 0], [2, 1]]
  return [[0, 0], [1, 0], [2, 0], [n - 1, 0]]
}

const strokeCache = new Map<string, Promise<GlyphData | null>>()
const fetchGlyph = (ch: string) => {
  let p = strokeCache.get(ch)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}strokes/${encodeURIComponent(ch)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d ? { strokes: d, code: CHAR_CODES.get(ch) ?? "" } : null))
      .catch(() => null)
    strokeCache.set(ch, p)
  }
  return p
}

export function WordDrill() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [hint, setHint] = useState(false)
  const [loaded, setLoaded] = useState<{ text: string; glyphs: (GlyphData | null)[] } | null>(null)

  const onAnswer = useCallback((item: DrillItem, letter: string, ok: boolean) => {
    setStats((s) => {
      const next: Stats = { ...s, keys: { ...s.keys }, items: { ...s.items } }
      recordKey(next, letter, ok)
      if (!ok) recordItem(next, `word:${item.text}`, true)
      saveStats(next)
      return next
    })
  }, [])

  const drill = useDrill(
    WORDS,
    (it) => `word:${it.text}`,
    weakItemIds(stats).filter((id) => id.startsWith("word:")),
    onAnswer,
  )

  const text = drill.current?.text
  useEffect(() => {
    let live = true
    if (!text) return
    Promise.all([...text].map(fetchGlyph)).then((list) => {
      if (live) setLoaded({ text, glyphs: list })
    })
    return () => {
      live = false
    }
  }, [text])

  return (
    <DrillView
      {...drill}
      hint={hint}
      glyphs={loaded && loaded.text === text ? loaded.glyphs : undefined}
      letterSpans={text ? letterSpans(text) : undefined}
      onHint={() => setHint((h) => !h)}
      glyphClass="glyph-word"
    />
  )
}
