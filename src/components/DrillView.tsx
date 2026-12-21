import type { DrillItem, Phase } from "../useDrill"
import { BY_KEY } from "../data/roots"
import { Keyboard } from "./Keyboard"
import { Button } from "@ui-sdk/react/button"
import { Toggle } from "@ui-sdk/react/toggle"

export interface DrillViewProps {
  current: DrillItem | null
  typed: number
  phase: Phase
  hint: boolean
  streak: number
  done: number
  glyphClass: string
  onHint: () => void
  skip: () => void
}

const keyName = (letter: string) => BY_KEY[letter]?.name ?? letter

// Shared drill screen: prompt, code slots, feedback, controls and the keyboard.
export function DrillView({
  current: item,
  typed,
  phase,
  hint,
  streak,
  done,
  glyphClass,
  onHint,
  skip: onSkip,
}: DrillViewProps) {
  if (!item) return null
  const expected = item.code[typed]
  const showCode = phase !== "ask"
  const mark = hint || showCode ? expected : undefined
  return (
    <div className="drill">
      <div className="drill-head">
        <span>
          完成 {done} · 连对 {streak}
        </span>
        <span className="drill-controls">
          <Toggle aria-pressed={hint} onPressedChange={onHint} data-name="hint">
            提示
          </Toggle>
          <Button onClick={onSkip}>跳过</Button>
        </span>
      </div>
      <div className={`drill-glyph ${glyphClass}`} aria-label={`请输入 ${item.text} 的编码`}>
        {item.text}
      </div>
      <div className="drill-slots" aria-label="已输入编码">
        {[...item.code].map((letter, i) => (
          <span
            key={i}
            className={
              "slot" +
              (i < typed ? " slot-done" : "") +
              (phase === "wrong" && i === typed ? " slot-bad" : "")
            }
          >
            {i < typed || showCode ? letter : ""}
          </span>
        ))}
      </div>
      <p className="drill-feedback" role="status">
        {phase === "right" && "✓ 正确"}
        {phase === "wrong" && (
          <>
            ✗ 应按 {expected.toUpperCase()}（{keyName(expected)}）{" "}
            <span className="drill-answer">
              {[...item.code].map(keyName).join(" ")}
            </span>
          </>
        )}
        {phase === "ask" && hint && (
          <span className="drill-answer">{[...item.code].map(keyName).join(" ")}</span>
        )}
      </p>
      <Keyboard mark={mark} />
    </div>
  )
}
