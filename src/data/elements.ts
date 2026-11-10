import { ELEMENTS, type Category, type ElementRecord } from "./elements.data.ts"

export type { Category, ElementRecord }
export { ELEMENTS }

export const CATEGORY_META: Record<Category, { label: string; swatch: string }> = {
  alkali: { label: "Alkali metals", swatch: "#c4473a" },
  alkaline: { label: "Alkaline earth metals", swatch: "#d4832a" },
  transition: { label: "Transition metals", swatch: "#8a6410" },
  "post-transition": { label: "Post-transition metals", swatch: "#3e7a57" },
  metalloid: { label: "Metalloids", swatch: "#0f766e" },
  nonmetal: { label: "Reactive nonmetals", swatch: "#1d6a8a" },
  halogen: { label: "Halogens", swatch: "#5349a8" },
  noble: { label: "Noble gases", swatch: "#7a4e8a" },
  lanthanide: { label: "Lanthanides", swatch: "#a84b73" },
  actinide: { label: "Actinides", swatch: "#8f4d5c" },
}

export type TableCell = ElementRecord | "lanthanide" | "actinide" | null

const cells = new Map<string, TableCell>()

function place(z: number, row: number, col: number) {
  const element = ELEMENTS[z - 1]
  if (!element) return
  cells.set(`${row}-${col}`, element)
}

place(1, 1, 1)
place(2, 1, 18)
for (let i = 0; i < 2; i += 1) place(3 + i, 2, 1 + i)
for (let i = 0; i < 6; i += 1) place(5 + i, 2, 13 + i)
for (let i = 0; i < 2; i += 1) place(11 + i, 3, 1 + i)
for (let i = 0; i < 6; i += 1) place(13 + i, 3, 13 + i)
for (let i = 0; i < 18; i += 1) place(19 + i, 4, 1 + i)
for (let i = 0; i < 18; i += 1) place(37 + i, 5, 1 + i)
place(55, 6, 1)
place(56, 6, 2)
cells.set("6-3", "lanthanide")
for (let i = 0; i < 15; i += 1) place(72 + i, 6, 4 + i)
place(87, 7, 1)
place(88, 7, 2)
cells.set("7-3", "actinide")
for (let i = 0; i < 15; i += 1) place(104 + i, 7, 4 + i)
for (let i = 0; i < 15; i += 1) place(57 + i, 9, 3 + i)
for (let i = 0; i < 15; i += 1) place(89 + i, 10, 3 + i)

export function cellAt(row: number, col: number): TableCell {
  return cells.get(`${row}-${col}`) ?? null
}

export function elementBySymbol(symbol: string): ElementRecord | undefined {
  return ELEMENTS.find((element) => element.symbol === symbol)
}

export const MAIN_ROWS = [1, 2, 3, 4, 5, 6, 7]
export const F_BLOCK_ROWS = [9, 10]
export const COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
