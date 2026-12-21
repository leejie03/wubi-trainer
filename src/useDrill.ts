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

// Shared drill engine: one item at a time, captured keystrokes, immediate
// feedback. A missed item goes back into the queue; when the queue empties it
// reshuffles with previously missed items first.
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
  const timer = useRef<number | undefined>(undefined)
  const weak = useRef(new Set(weakIds))
  const idRef = useRef(idOf)
  useEffect(() => {
    weak.current = new Set(weakIds)
    idRef.current = idOf
  })

  const next = useCallback(() => {
    if (queue.current.length === 0) {
      const missed = items.filter((it) => weak.current.has(idRef.current(it)))
      const rest = items.filter((it) => !weak.current.has(idRef.current(it)))
      queue.current = [...shuffle(missed), ...shuffle(rest)]
    }
    setCurrent(queue.current.shift()!)
    setTyped(0)
    setPhase("ask")
    setMistaken(false)
  }, [items])

  useEffect(() => {
    queue.current = []
    next()
    return () => window.clearTimeout(timer.current)
  }, [next])

  useEffect(() => {
    if (!current) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const letter = e.key.toLowerCase()
      if (!/^[a-z]$/.test(letter)) return
      e.preventDefault()
      if (phase !== "ask") return
      const expected = current.code[typed]
      const ok = letter === expected
      onAnswer(current, letter, ok)
      if (!ok) {
        setMistaken(true)
        setStreak(0)
        setPhase("wrong")
        // the missed item comes back later in this queue
        queue.current.push(current)
        timer.current = window.setTimeout(next, 900)
        return
      }
      const nextTyped = typed + 1
      if (nextTyped === current.code.length) {
        setPhase("right")
        setStreak((s) => s + (mistaken ? 0 : 1))
        setDone((d) => d + 1)
        timer.current = window.setTimeout(next, 350)
      } else {
        setTyped(nextTyped)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [current, typed, phase, mistaken, next, onAnswer])

  return { current, typed, phase, mistaken, streak, done, skip: next }
}
