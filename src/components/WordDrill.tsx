import { useCallback, useState } from "react"
import { useDrill, type DrillItem } from "../useDrill"
import { WORDS } from "../data/words"
import { loadStats, saveStats, recordKey, recordItem, weakItemIds, type Stats } from "../stats"
import { DrillView } from "./DrillView"

export function WordDrill() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [hint, setHint] = useState(false)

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

  return (
    <DrillView
      {...drill}
      hint={hint}
      onHint={() => setHint((h) => !h)}
      glyphClass="glyph-word"
    />
  )
}
