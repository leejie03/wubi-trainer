import { expect, test } from "vitest"
import { CHARS } from "../data/chars"
import { WORDS } from "../data/words"
import { KEY_ROWS } from "../data/roots"
import { DECOMP } from "../data/decomp"
import { zoneColor, zoneIndex, ZONE_COLORS, ZONE_ORDER } from "../zone"

test("zone helpers: 25 keys in 5 zones, every zone index in range", () => {
  const keys = ZONE_ORDER.match(/.{5}/g)!
  expect(keys.map((z) => [...z]).flat()).toHaveLength(25)
  for (const key of keys.flat()) {
    expect(zoneIndex(key), key).toBe(keys.findIndex((z) => z.includes(key)))
    expect(ZONE_COLORS, key).toContain(zoneColor(key))
  }
})

test("every generated code is 1–4 letters a–y", () => {
  for (const { text, code } of [...CHARS, ...WORDS]) {
    expect(code, text).toMatch(/^[a-y]{1,4}$/)
  }
})

test("no duplicate characters or words", () => {
  expect(new Set(CHARS.map((c) => c.text)).size).toBe(CHARS.length)
  expect(new Set(WORDS.map((w) => w.text)).size).toBe(WORDS.length)
})

test("root table: 25 keys, 键名字根 belongs to its own key", () => {
  expect(KEY_ROWS).toHaveLength(25)
  const keys = new Set(KEY_ROWS.map((r) => r.key))
  expect(keys.size).toBe(25)
  for (const row of KEY_ROWS) {
    expect(row.roots.length, row.key).toBeGreaterThan(0)
    expect(row.roots, `${row.key} 键名 ${row.name}`).toContain(row.name)
    for (const root of row.roots) {
      // no tofu boxes: private-use glyphs were filtered at generation time
      expect([...root].some((c) => c.codePointAt(0)! >= 0xe000), `${root} on ${row.key}`).toBe(false)
    }
  }
})

test("every code letter maps to a real key", () => {
  const keys = new Set(KEY_ROWS.map((r) => r.key))
  for (const { text, code } of [...CHARS, ...WORDS]) {
    for (const letter of code) {
      expect(keys.has(letter), `${text} -> ${code}`).toBe(true)
    }
  }
})

test("decomposition covers every character, one piece per code letter", () => {
  for (const { text, code } of CHARS) {
    const pieces = DECOMP[text]
    expect(pieces, text).toBeTruthy()
    expect(pieces!.length, `${text} ${code}`).toBe(code.length)
  }
})
