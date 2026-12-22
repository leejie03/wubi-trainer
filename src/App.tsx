import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Keyboard } from "./components/Keyboard"
import { RootDrill } from "./components/RootDrill"
import { CharDrill } from "./components/CharDrill"
import { WordDrill } from "./components/WordDrill"
import { StatsView } from "./components/StatsView"

export function App() {
  return (
    <div className="app">
      <h1>五笔 86 练习</h1>
      <Tabs defaultValue="map" aria-label="练习导航">
        <TabsList aria-label="练习导航">
          <TabsTab value="map">键盘图</TabsTab>
          <TabsTab value="roots">字根</TabsTab>
          <TabsTab value="chars">单字</TabsTab>
          <TabsTab value="words">词组</TabsTab>
          <TabsTab value="stats">统计</TabsTab>
        </TabsList>
        <TabsPanel value="map">
          <p className="hint-text">
            25 个键各有字根，按「横竖撇捺折」分五个区。Z 是万能键（学习查询用，打字不用）。
          </p>
          <Keyboard />
        </TabsPanel>
        <TabsPanel value="roots">
          <p className="hint-text">看字根，按它所在的键；打错时照提示重试。空格/回车下一题，Esc 跳过。</p>
          <RootDrill />
        </TabsPanel>
        <TabsPanel value="chars">
          <p className="hint-text">
            看单字，按顺序输入它的 86 全码。打错时照提示重试；答对按空格/回车继续，Esc
            跳过。Tab 移到编码格，可查看每码对应的字根。
          </p>
          <CharDrill />
        </TabsPanel>
        <TabsPanel value="words">
          <p className="hint-text">
            看词组，输入词组编码（两字词取每字前两码，依此类推）。Tab 移到编码格可查看每码对应
            的字根。
          </p>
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
