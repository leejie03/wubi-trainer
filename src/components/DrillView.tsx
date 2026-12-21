import type { DrillItem, Phase } from "../useDrill"
import { BY_KEY } from "../data/roots"
import { Keyboard } from "./Keyboard"
import { Button } from "@ui-sdk/react/button"
import { Toggle } from "@ui-sdk/react/toggle"
import { useState } from "react"

export interface DrillViewProps {
  current: DrillItem | null
  typed: number
  phase: Phase
  hint: boolean
  streak: number
  done: number
  glyphClass: string
  // One 拆字 piece per code letter, when the drill has them (chars only).
  decomp?: string[]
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
  decomp,
  onHint,
  skip: onSkip,
}: DrillViewProps) {
  const [hover, setHover] = useState<number | undefined>(undefined)
  if (!item) return null
  const expected = item.code[typed]
  const showCode = phase !== "ask"
  const showPieces = !!decomp && (hint || showCode)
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
            onMouseEnter={() => showPieces && setHover(i)}
            onMouseLeave={() => showPieces && setHover(undefined)}
          >
            {i < typed || showCode ? letter : ""}
          </span>
        ))}
      </div>
      {showPieces && (
        <div className="decomp">
          {decomp!.map((piece, i) => (
            <span
              key={i}
              className="piece"
              data-active={hover === i || undefined}
              title={`${item.code[i]?.toUpperCase()}（${keyName(item.code[i] ?? "")}）`}
            >
              <span className="piece-glyph">{piece}</span>
              <span className="piece-key">{item.code[i]?.toUpperCase()}</span>
            </span>
          ))}
        </div>
      )}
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
