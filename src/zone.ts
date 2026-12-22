// The five wubi stroke zones (横竖撇捺折), their keys in order, and a color each.
export const ZONE_ORDER = "gfdsahjklmtrewqyuiopnbvcx"
export const ZONE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#9333ea", "#dc2626"]
export const zoneColor = (letter: string) =>
  ZONE_COLORS[Math.floor(ZONE_ORDER.indexOf(letter) / 5)]
export const zoneIndex = (letter: string) => Math.floor(ZONE_ORDER.indexOf(letter) / 5)
