import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { RootDrill } from "../components/RootDrill"
import { KEY_ROWS } from "../data/roots"

afterEach(() => {
  vi.useRealTimers()
})

test("root drill accepts the right key and flags a wrong one", async () => {
  vi.useFakeTimers()
  render(<RootDrill />)

  const labelOf = () => {
    const el = screen.getByLabelText(/请输入/)
    return /请输入 (.+) 的编码/.exec(el.getAttribute("aria-label")!)![1]
  }
  const keyOf = (root: string) => KEY_ROWS.find((r) => r.roots.includes(root))!.key

  // correct key completes the item and advances
  const first = labelOf()
  fireEvent.keyDown(window, { key: keyOf(first) })
  expect(screen.getByText("✓ 正确")).toBeTruthy()
  act(() => {
    vi.advanceTimersByTime(400)
  })

  // a wrong key shows the expected key and the full decomposition
  const second = labelOf()
  const right = keyOf(second)
  const wrong = KEY_ROWS.map((r) => r.key).find((k) => k !== right)!
  fireEvent.keyDown(window, { key: wrong })
  const status = screen.getByRole("status")
  expect(status.textContent).toContain("✗ 应按")
  expect(status.textContent).toContain(right.toUpperCase())
})
