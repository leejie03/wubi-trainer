import { useCallback, useState } from "react"
import { useDrill, type DrillItem } from "../useDrill"
import { KEY_ROWS } from "../data/roots"
import { loadStats, saveStats, recordKey, recordItem, weakItemIds, type Stats } from "../stats"
import { DrillView } from "./DrillView"

const items: DrillItem[] = KEY_ROWS.flatMap((row) =>
  row.roots.map((root) => ({ text: root, code: row.key })),
)

export function RootDrill() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [hint, setHint] = useState(false)

  const onAnswer = useCallback((item: DrillItem, letter: string, ok: boolean) => {
    setStats((s) => {
      const next: Stats = { ...s, keys: { ...s.keys }, items: { ...s.items } }
      recordKey(next, letter, ok)
      if (!ok) recordItem(next, `root:${item.text}`, true)
      saveStats(next)
      return next
    })
  }, [])

  const drill = useDrill(
    items,
    (it) => `root:${it.text}`,
    weakItemIds(stats).filter((id) => id.startsWith("root:")),
    onAnswer,
  )

  return (
    <DrillView
      {...drill}
      hint={hint}
      onHint={() => setHint((h) => !h)}
      glyphClass="glyph-root"
    />
  )
}
