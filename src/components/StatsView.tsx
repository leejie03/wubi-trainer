import { useState } from "react"
import { KEY_ROWS } from "../data/roots"
import { loadStats, clearStats, type Stats } from "../stats"
import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter"
import { Button } from "@ui-sdk/react/button"
import { CHARS } from "../data/chars"
import { WORDS } from "../data/words"

const charSet = new Map(CHARS.map((c) => [c.text, c]))
const wordSet = new Map(WORDS.map((w) => [w.text, w]))
const rootSet = new Map(KEY_ROWS.flatMap((r) => r.roots.map((root) => [root, r.key])))

function weakRows(stats: Stats) {
  return Object.entries(stats.items)
    .filter(([, v]) => v.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .slice(0, 40)
    .map(([id, v]) => {
      const [kind, text] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)]
      const code =
        kind === "word"
          ? (wordSet.get(text)?.code ?? "?")
          : kind === "root"
            ? (rootSet.get(text) ?? "?")
            : (charSet.get(text)?.code ?? "?")
      return { id, kind, text, code: code ?? (kind === "root" ? "" : "?"), wrong: v.wrong, n: v.n }
    })
}

export function StatsView() {
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const keyRows = KEY_ROWS.map((r) => ({ name: r.name, ...stats.keys[r.key] })).filter(
    (r) => r.n > 0,
  )
  const weak = weakRows(stats)

  return (
    <div className="stats">
      <p>
        累计按键 {stats.answers} 次，练习过的字根/单字/词组共 {keyRows.length ? Object.keys(stats.items).length : 0} 项。
      </p>
      {keyRows.length > 0 && (
        <section aria-label="各键正确率">
          <h2>各键正确率</h2>
          <div className="stat-grid">
            {keyRows.map((r) => (
              <Meter
                key={r.name}
                aria-label={`${r.name} 键正确率`}
                value={Math.round((r.ok / r.n) * 100)}
              >
                <MeterTrack>
                  <MeterIndicator />
                </MeterTrack>
              </Meter>
            ))}
          </div>
        </section>
      )}
      {weak.length > 0 && (
        <section aria-label="易错项">
          <h2>易错项</h2>
          <table>
            <thead>
              <tr>
                <th>内容</th>
                <th>编码</th>
                <th>错误次数</th>
              </tr>
            </thead>
            <tbody>
              {weak.map((row) => (
                <tr key={row.id}>
                  <td>{row.text}</td>
                  <td className="stat-code">{row.code}</td>
                  <td>
                    {row.wrong} / {row.n}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {stats.answers === 0 && <p>还没有练习记录。先在「字根」「单字」或「词组」里练几题吧。</p>}
      <Button
        data-agent-confirm="清空所有练习统计，且无法恢复"
        onClick={() => {
          clearStats()
          setStats(loadStats())
        }}
      >
        清空统计
      </Button>
    </div>
  )
}
