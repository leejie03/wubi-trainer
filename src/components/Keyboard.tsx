import { KEY_ROWS } from "../data/roots"
import { ZONE_ORDER } from "../zone"

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
]

const BY_KEY = Object.fromEntries(KEY_ROWS.map((r) => [r.key, r]))

export interface KeyboardProps {
  // Key to highlight: the drill's target (blue) or a wrong answer (red).
  mark?: string
  tone?: "target" | "wrong"
}

// Reference map of the 25 wubi keys (z is the wildcard key, no roots).
export function Keyboard({ mark, tone = "target" }: KeyboardProps) {
  return (
    <div data-name="字根键盘">
      {ROWS.map((row) => (
        <div className="key-row" key={row[0]}>
          {row.map((key) => {
            const info = BY_KEY[key]
            return info ? (
              <div
                key={key}
                data-name={`键位 ${info.name}`}
                className="key"
                data-zone={ZONE_ORDER.indexOf(key)}
                data-mark={mark === key ? tone : undefined}
              >
                <span className="k-letter">{key.toUpperCase()}</span>
                <span className="k-name">{info.name}</span>
                <span className="k-roots">{info.roots.join(" ")}</span>
              </div>
            ) : (
              <div key={key} data-name="万能键" className="key key-z">
                <span className="k-letter">Z</span>
                <span className="k-roots">万能</span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
