import { useCallback, useState } from "react"
import { useDrill, type DrillItem } from "../useDrill"
import { CHARS } from "../data/chars"
import { DECOMP } from "../data/decomp"
import { loadStats, saveStats, recordKey, recordItem, weakItemIds, type Stats } from "../stats"
import { DrillView } from "./DrillView"

export function CharDrill() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [hint, setHint] = useState(false)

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

  return (
    <DrillView
      {...drill}
      hint={hint}
      decomp={drill.current ? DECOMP[drill.current.text] : undefined}
      onHint={() => setHint((h) => !h)}
      glyphClass="glyph-char"
    />
  )
}
