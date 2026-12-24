import type { DrillItem, Phase } from "../useDrill"
import { BY_KEY } from "../data/roots"
import { zoneColor } from "../zone"
import { Keyboard } from "./Keyboard"
import { Button } from "@ui-sdk/react/button"
import { Toggle } from "@ui-sdk/react/toggle"
import { useEffect, useState } from "react"

export interface Strokes {
  s: string[]
  // stroke indices per code letter; null = 识别码 (no strokes of its own)
  seg: (number[] | null)[]
}

export interface GlyphData {
  strokes: Strokes
  // the character's own full code — colors its strokes by zone
  code: string
}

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
  // Single-character strokes (char drill).
  strokes?: Strokes | null
  // One entry per character of a word (word drill); null = no data, text fallback.
  glyphs?: (GlyphData | null)[]
  // For words: which character and root each code letter stands for, e.g. [1, 0].
  letterSpans?: [number, number][]
  onHint: () => void
  skip: () => void
  press: (letter: string) => void
}

const keyName = (letter: string) => BY_KEY[letter]?.name ?? letter

// Filled stroke paths in hanzi-writer coordinates (y-up). Strokes of roots you
// already typed fade out; the active root (hovered, or the expected one after a
// wrong key) stays at full opacity so it stands out.
function StrokeGroup({
  data,
  typedRoots,
  activeRoot,
}: {
  data: GlyphData
  typedRoots: Set<number>
  activeRoot?: number
}) {
  const { strokes, code } = data
  return (
    <g transform="translate(0, 900) scale(1, -1)">
      {strokes.s.map((d, i) => {
        const gi = strokes.seg.findIndex((g) => g?.includes(i))
        const opacity =
          gi >= 0 && gi === activeRoot
            ? 1
            : activeRoot !== undefined
              ? typedRoots.has(gi)
                ? 0.3
                : 0.5
              : typedRoots.has(gi)
                ? 0.3
                : 1
        return <path key={i} d={d} fill={gi >= 0 ? zoneColor(code[gi] ?? "") : "#9ca3af"} opacity={opacity} />
      })}
    </g>
  )
}
export function DrillView({
  current: item,
  typed,
  phase,
  hint,
  streak,
  done,
  glyphClass,
  decomp,
  strokes,
  glyphs,
  letterSpans,
  onHint,
  skip: onSkip,
  press,
}: DrillViewProps) {
  // hover is stamped with the item text, so it can't leak into the next item
  const [hover, setHover] = useState<{ text: string; i: number } | null>(null)
  useEffect(() => {
    // ? is free in wubi (only a–y are codes); it toggles the hint
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "?") {
        e.preventDefault()
        onHint()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onHint])
  if (!item) return null
  const hoverIdx = hover?.text === item.text ? hover.i : undefined
  const expected = item.code[typed]
  const showCode = phase !== "ask"
  const showPieces = !!decomp && (hint || phase === "right")
  const mark = hint || showCode ? expected : undefined
  // which letter is emphasized: the hovered one, or the expected one on a wrong answer
  const li = hoverIdx ?? (phase === "wrong" ? typed : undefined)
  const span = li !== undefined ? letterSpans?.[li] : undefined
  const activeRoot = glyphs ? span?.[1] : li
  const activeChar = glyphs ? span?.[0] : undefined
  const charData: (GlyphData | null)[] | undefined =
    glyphs ?? (strokes ? [{ strokes, code: item.code }] : undefined)
  // roots whose letters are already typed, per character — they fade out
  const typedSets: Set<number>[] = [...item.text].map(() => new Set<number>())
  if (glyphs && letterSpans) {
    for (let l = 0; l < typed && l < letterSpans.length; l++) {
      const [ci, ri] = letterSpans[l]
      typedSets[ci]?.add(ri)
    }
  } else {
    for (let l = 0; l < typed; l++) typedSets[0]?.add(l)
  }
  return (
    <div className="drill">
      <div className="drill-head">
        <span>
          完成 {done} · 连对 {streak}
        </span>
        <span className="drill-controls">
          {phase === "right" && (
            <Button onClick={onSkip}>
              下一个<kbd>空格</kbd>
            </Button>
          )}
          <Toggle aria-pressed={hint} onPressedChange={onHint} data-name="hint">
            提示<kbd>?</kbd>
          </Toggle>
          <Button onClick={onSkip}>
            跳过<kbd>Esc</kbd>
          </Button>
        </span>
      </div>
      {charData ? (
        <div
          className={glyphs ? "drill-word" : undefined}
          role="img"
          aria-label={`请输入 ${item.text} 的编码`}
        >
          {[...item.text].map((ch, ci) => {
            const d = charData[ci]
            const dim = activeChar !== undefined && activeChar !== ci
            if (!d)
              return (
                <span key={ci} className={`drill-glyph-fallback ${dim ? "drill-dim" : ""}`}>
                  {ch}
                </span>
              )
            return (
              <svg
                key={ci}
                viewBox="0 0 1024 1024"
                className={`drill-svg ${glyphs ? "drill-svg-word" : ""} ${dim ? "drill-dim" : ""}`}
              >
                <StrokeGroup
                  data={d}
                  typedRoots={typedSets[ci] ?? new Set()}
                  activeRoot={glyphs ? (activeChar === ci ? activeRoot : undefined) : activeRoot}
                />
              </svg>
            )
          })}
        </div>
      ) : (
        <div className={`drill-glyph ${glyphClass}`} aria-label={`请输入 ${item.text} 的编码`}>
          {item.text}
        </div>
      )}
      <div className="drill-slots" aria-label="已输入编码">
        {[...item.code].map((letter, i) => {
          const ghost = phase === "wrong" && i === typed
          return (
            <span
              key={i}
              tabIndex={0}
              aria-label={`第${i + 1}码`}
              className={
                "slot" +
                (i < typed || phase === "right" ? " slot-done" : "") +
                (ghost ? " slot-hint" : "")
              }
              onMouseEnter={() => setHover({ text: item.text, i })}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover({ text: item.text, i })}
              onBlur={() => setHover(null)}
            >
              {i < typed || phase === "right" || ghost ? letter : ""}
            </span>
          )
        })}
      </div>
      {showPieces && (
        <div className="decomp">
          {decomp!.map((piece, i) => (
            <span
              key={i}
              className="piece"
              data-active={hoverIdx === i || undefined}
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
          <>✗ 再试：按 {expected.toUpperCase()}（{keyName(expected)}）</>
        )}
        {phase === "ask" && hint && (
          <span className="drill-answer">{[...item.code].map(keyName).join(" ")}</span>
        )}
      </p>
      <Keyboard mark={mark} onPress={press} />
    </div>
  )
}
