import { useEffect, useState } from "react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Keyboard } from "./components/Keyboard"
import { RootDrill } from "./components/RootDrill"
import { CharDrill } from "./components/CharDrill"
import { WordDrill } from "./components/WordDrill"
import { StatsView } from "./components/StatsView"

const MODES = ["map", "roots", "chars", "words", "stats"] as const
const MODE_LABELS: Record<(typeof MODES)[number], string> = {
  map: "键盘图",
  roots: "字根",
  chars: "单字",
  words: "词组",
  stats: "统计",
}

export function App() {
  const [mode, setMode] = useState<(typeof MODES)[number]>("map")
  useEffect(() => {
    // digits never appear in wubi codes, so 1–5 are free as mode shortcuts
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const i = "12345".indexOf(e.key)
      if (i >= 0) setMode(MODES[i])
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="app">
      <h1>五笔 86 练习</h1>
      <Tabs
        value={mode}
        onValueChange={(v) => v && setMode(v as (typeof MODES)[number])}
        aria-label="练习导航"
      >
        <TabsList aria-label="练习导航">
          {MODES.map((m, i) => (
            <TabsTab key={m} value={m}>
              {MODE_LABELS[m]}
              <kbd>{i + 1}</kbd>
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value="map">
          <p className="hint-text">
            25 个键各有字根，按「横竖撇捺折」分五个区。Z 是万能键（学习查询用，打字不用）。
          </p>
          <Keyboard />
        </TabsPanel>
        <TabsPanel value="roots">
          <p className="hint-text">看字根，按它所在的键。</p>
          <RootDrill />
        </TabsPanel>
        <TabsPanel value="chars">
          <p className="hint-text">看单字，按顺序输入它的 86 全码。</p>
          <CharDrill />
        </TabsPanel>
        <TabsPanel value="words">
          <p className="hint-text">看词组，输入词组编码（两字词取每字前两码，依此类推）。</p>
          <WordDrill />
        </TabsPanel>
        <TabsPanel value="stats">
          <StatsView />
        </TabsPanel>
      </Tabs>
      <footer>
        数据：rime-wubi 86 码表（频率排序）+ 已校验字根表。练习进度存在本浏览器。
      </footer>
    </div>
  )
}
