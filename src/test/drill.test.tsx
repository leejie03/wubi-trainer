import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { RootDrill } from "../components/RootDrill"
import { KEY_ROWS } from "../data/roots"

const labelOf = () => {
  const el = screen.getByLabelText(/请输入/)
  return /请输入 (.+) 的编码/.exec(el.getAttribute("aria-label")!)![1]
}
const keyOf = (root: string) => KEY_ROWS.find((r) => r.roots.includes(root))!.key

test("root drill: wrong key hints and stays, right key completes, 下一个 advances", () => {
  render(<RootDrill />)

  const first = labelOf()
  fireEvent.keyDown(window, { key: keyOf(first) })
  expect(screen.getByText("✓ 正确")).toBeTruthy()

  // Space advances without touching the mouse
  fireEvent.keyDown(window, { key: " " })
  const second = labelOf()
  expect(second).not.toBe(first)

  // a wrong key shows the expected key but does not advance
  const right = keyOf(second)
  const wrong = KEY_ROWS.map((r) => r.key).find((k) => k !== right)!
  fireEvent.keyDown(window, { key: wrong })
  const status = screen.getByRole("status")
  expect(status.textContent).toContain("✗ 再试")
  expect(status.textContent).toContain(right.toUpperCase())
  expect(/请输入 (.+) 的编码/.exec(screen.getByLabelText(/请输入/).getAttribute("aria-label")!)![1]).toBe(second)

  // the correct key recovers and completes the item; Enter advances
  fireEvent.keyDown(window, { key: right })
  expect(screen.getByText("✓ 正确")).toBeTruthy()
  fireEvent.keyDown(window, { key: "Enter" })
  expect(labelOf()).not.toBe(second)

  // Esc skips the current item
  const before = labelOf()
  fireEvent.keyDown(window, { key: "Escape" })
  expect(labelOf()).not.toBe(before)
})

test("root drill: tapping on-screen keys answers like physical keys", () => {
  render(<RootDrill />)
  const target = labelOf()
  const right = keyOf(target)
  const wrong = KEY_ROWS.map((r) => r.key).find((k) => k !== right)!
  const tap = (key: string) =>
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${key.toUpperCase()} `) }))

  tap(wrong)
  expect(screen.getByRole("status").textContent).toContain("✗ 再试")
  tap(right)
  expect(screen.getByText("✓ 正确")).toBeTruthy()
  // key buttons stay out of the tab order so Space/Enter can't re-trigger them
  expect(screen.getByRole("button", { name: new RegExp(`^${right.toUpperCase()} `) }).tabIndex).toBe(-1)
})
