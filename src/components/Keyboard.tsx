import { Button } from "@ui-sdk/react/button"
import { KEY_ROWS } from "../data/roots"
import { zoneIndex } from "../zone"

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
  // When set, keys are tappable and type their letter (touch input).
  onPress?: (letter: string) => void
}

// Map of the 25 wubi keys (z is the wildcard key, no roots).
export function Keyboard({ mark, tone = "target", onPress }: KeyboardProps) {
  return (
    <div data-name="字根键盘" className={onPress ? "keyboard keyboard-input" : "keyboard"}>
      {ROWS.map((row) => (
        <div className="key-row" key={row[0]}>
          {row.map((key) => {
            const info = BY_KEY[key]
            if (!info)
              return (
                <div key={key} data-name="万能键" className="key key-z">
                  <span className="k-letter">Z</span>
                  <span className="k-roots">万能</span>
                </div>
              )
            const face = (
              <>
                <span className="k-letter">{key.toUpperCase()}</span>
                <span className="k-name">{info.name}</span>
                <span className="k-roots">{info.roots.join(" ")}</span>
              </>
            )
            const attrs = {
              className: "key",
              "data-zone": zoneIndex(key),
              "data-mark": mark === key ? tone : undefined,
            }
            return onPress ? (
              <Button
                key={key}
                {...attrs}
                aria-label={`${key.toUpperCase()} ${info.name}`}
                // physical keys already type; a focused key button would also
                // fire on Space/Enter, so keep key buttons out of focus
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onPress(key)}
              >
                {face}
              </Button>
            ) : (
              <div key={key} data-name={`键位 ${info.name}`} {...attrs}>
                {face}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
