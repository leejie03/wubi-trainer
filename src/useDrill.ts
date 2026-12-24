import { useCallback, useEffect, useRef, useState } from "react"

export interface DrillItem {
  text: string
  code: string
}

export type Phase = "ask" | "right" | "wrong"

const shuffle = <T,>(a: T[]): T[] => {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Shared drill engine: one item at a time, captured keystrokes. A wrong letter
// hints the correct key and waits for a retry — it never advances on its own.
// A completed item waits for the 下一个 button. Missed items go back into the
// queue; when the queue empties it reshuffles with missed items first.
export function useDrill(
  items: DrillItem[],
  idOf: (item: DrillItem) => string,
  weakIds: string[],
  onAnswer: (item: DrillItem, letter: string, ok: boolean) => void,
) {
  const queue = useRef<DrillItem[]>([])
  const [current, setCurrent] = useState<DrillItem | null>(null)
  const [typed, setTyped] = useState(0)
  const [phase, setPhase] = useState<Phase>("ask")
  const [mistaken, setMistaken] = useState(false)
  const [streak, setStreak] = useState(0)
  const [done, setDone] = useState(0)
  const weak = useRef(new Set(weakIds))
  const idRef = useRef(idOf)
  useEffect(() => {
    weak.current = new Set(weakIds)
    idRef.current = idOf
  })

  const next = useCallback(() => {
    if (queue.current.length === 0) {
      // weak items get a doubled random range: they come earlier on average,
      // but never in a fixed spot — the session must not start the same way twice
      const prio = (it: DrillItem) =>
        Math.random() * (weak.current.has(idRef.current(it)) ? 2 : 1)
      queue.current = shuffle(items).sort((a, b) => prio(a) - prio(b))
    }
    setCurrent(queue.current.shift()!)
    setTyped(0)
    setPhase("ask")
    setMistaken(false)
  }, [items])

  useEffect(() => {
    queue.current = []
    next()
  }, [next])

  // One answer path for physical keys and taps on the on-screen keyboard.
  const press = useCallback(
    (letter: string) => {
      if (!current || phase === "right") return
      const expected = current.code[typed]
      const ok = letter === expected
      onAnswer(current, letter, ok)
      if (!ok) {
        if (!mistaken) queue.current.push(current)
        setMistaken(true)
        setStreak(0)
        setPhase("wrong")
        return
      }
      const nextTyped = typed + 1
      setTyped(nextTyped)
      if (nextTyped === current.code.length) {
        setPhase("right")
        setStreak((s) => (mistaken ? s : s + 1))
        setDone((d) => d + 1)
      } else if (phase === "wrong") {
        setPhase("ask")
      }
    },
    [current, typed, phase, mistaken, onAnswer],
  )

  useEffect(() => {
    if (!current) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "Escape") {
        e.preventDefault()
        next()
        return
      }
      if (phase === "right") {
        // wait for the 下一个 action: button, Enter or Space
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          next()
        }
        return
      }
      const letter = e.key.toLowerCase()
      if (!/^[a-z]$/.test(letter)) return
      e.preventDefault()
      press(letter)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [current, phase, next, press])

  return { current, typed, phase, mistaken, streak, done, skip: next, press }
}
