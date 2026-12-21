import { useCallback, useEffect, useState } from "react"
import { useDrill, type DrillItem } from "../useDrill"
import { CHARS } from "../data/chars"
import { DECOMP } from "../data/decomp"
import type { Strokes } from "./DrillView"
import { loadStats, saveStats, recordKey, recordItem, weakItemIds, type Stats } from "../stats"
import { DrillView } from "./DrillView"

export function CharDrill() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [hint, setHint] = useState(false)
  const [strokes, setStrokes] = useState<Strokes | null>(null)

  const onAnswer = useCallback((item: DrillItem, letter: string, ok: boolean) => {
    setStats((s) => {
      const next: Stats = { ...s, keys: { ...s.keys }, items: { ...s.items } }
      recordKey(next, letter, ok)
      if (!ok) recordItem(next, `char:${item.text}`, true)
      saveStats(next)
      return next
    })
  }, [])

  const drill = useDrill(
    CHARS,
    (it) => `char:${it.text}`,
    weakItemIds(stats).filter((id) => id.startsWith("char:")),
    onAnswer,
  )

  const text = drill.current?.text
  useEffect(() => {
    let live = true
    setStrokes(null)
    if (!text) return
    fetch(`${import.meta.env.BASE_URL}strokes/${encodeURIComponent(text)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live) setStrokes(d)
      })
      .catch(() => {
        // no vendored strokes for this char: fall back to the text glyph
      })
    return () => {
      live = false
    }
  }, [text])

  return (
    <DrillView
      {...drill}
      hint={hint}
      decomp={text ? DECOMP[text] : undefined}
      strokes={strokes}
      onHint={() => setHint((h) => !h)}
      glyphClass="glyph-char"
    />
  )
}
