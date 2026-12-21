import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test } from "vitest"
import { App } from "../App"

test("an agent can find and drive the interface", async () => {
  let approve = false
  const agent = createAgent({ allow: (step) => !step.confirm || approve })
  render(<App />)

  const components = agent
    .snapshot()
    .filter(
      (entry) =>
        !entry.offPage && entry.component !== "more" && entry.component !== "closed",
    )
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
  const labels = components.map((entry) => entry.label)
  expect(labels, "练习导航 is missing from the snapshot").toContain("练习导航")

  const clear = { steps: [{ ref: "清空统计", action: "press" }] }
  // 清空统计 is marked data-agent-confirm: refused until the person agrees
  expect((await agent.act(clear)).ok).toBe(false)
  approve = true
  const result = await agent.act({
    steps: [
      { ref: "练习导航", action: "setValue", args: ["stats"] },
      { ref: "清空统计", action: "press" },
    ],
  })
  expect(result.ok, result.error?.message).toBe(true)
  expect(screen.getByText(/还没有练习记录/)).toBeTruthy()
})
