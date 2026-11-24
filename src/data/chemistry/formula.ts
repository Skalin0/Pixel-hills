/** Number of atoms of each element in a formula, in the order the elements first appear. */
export type AtomCounts = Record<string, number>

const STATE_SUFFIX = /\((s|l|g|aq)\)$/

/**
 * Reads formulas such as H2O, C2H5OH, Ca(OH)2, Al2(SO4)3 or CuSO4·5H2O.
 * A state symbol at the end, such as AgCl(s), is ignored. Throws on anything else.
 */
export function parseFormula(formula: string): AtomCounts {
  const text = formula.trim().replace(STATE_SUFFIX, '')
  if (!text) throw new Error('Empty formula')
  const counts: AtomCounts = {}
  for (const part of text.split(/[·.*]/)) {
    const lead = /^(\d+)/.exec(part)
    const factor = lead ? Number(lead[1]) : 1
    const body = lead ? part.slice(lead[1].length) : part
    if (!body) throw new Error(`Missing formula after a dot in ${formula}`)
    const parsed = parseGroup(body, formula)
    for (const [symbol, n] of Object.entries(parsed)) counts[symbol] = (counts[symbol] ?? 0) + n * factor
  }
  return counts
}

function parseGroup(text: string, original: string): AtomCounts {
  const stack: AtomCounts[] = [{}]
  const closers: string[] = []
  let i = 0
  const readNumber = () => {
    const match = /^\d+/.exec(text.slice(i))
    if (!match) return 1
    i += match[0].length
    const value = Number(match[0])
    if (value < 1) throw new Error(`Bad count in ${original}`)
    return value
  }
  while (i < text.length) {
    const ch = text[i]
    if (ch === '(' || ch === '[') {
      stack.push({})
      closers.push(ch === '(' ? ')' : ']')
      i += 1
    } else if (ch === ')' || ch === ']') {
      if (closers.pop() !== ch) throw new Error(`Unbalanced brackets in ${original}`)
      i += 1
      const inner = stack.pop()!
      const n = readNumber()
      const top = stack[stack.length - 1]
      for (const [symbol, count] of Object.entries(inner)) top[symbol] = (top[symbol] ?? 0) + count * n
    } else if (/[A-Z]/.test(ch)) {
      const match = /^[A-Z][a-z]?/.exec(text.slice(i))!
      i += match[0].length
      const n = readNumber()
      const top = stack[stack.length - 1]
      top[match[0]] = (top[match[0]] ?? 0) + n
    } else {
      throw new Error(`Unexpected "${ch}" in ${original}`)
    }
  }
  if (closers.length > 0) throw new Error(`Unclosed bracket in ${original}`)
  return stack[0]
}

/** Multiplies every count, as a coefficient in front of a formula does. */
export function scaleCounts(counts: AtomCounts, factor: number): AtomCounts {
  const out: AtomCounts = {}
  for (const [symbol, n] of Object.entries(counts)) out[symbol] = n * factor
  return out
}

export function addCounts(target: AtomCounts, more: AtomCounts): AtomCounts {
  const out: AtomCounts = { ...target }
  for (const [symbol, n] of Object.entries(more)) out[symbol] = (out[symbol] ?? 0) + n
  return out
}

/** Hill order: carbon first, then hydrogen, then the rest alphabetically. Without carbon, all alphabetical. */
export function hillOrder(counts: AtomCounts): string[] {
  const symbols = Object.keys(counts)
  const hasCarbon = symbols.includes('C')
  const rest = symbols.filter((s) => !(hasCarbon && (s === 'C' || s === 'H'))).sort()
  if (!hasCarbon) return rest
  return ['C', ...(symbols.includes('H') ? ['H'] : []), ...rest]
}

export interface FormulaPart {
  text: string
  sub: boolean
}

/** Splits a formula for display, so the counts after a symbol or bracket can be drawn as subscripts. */
export function formulaParts(formula: string): FormulaPart[] {
  const parts: FormulaPart[] = []
  const push = (text: string, sub: boolean) => {
    const last = parts[parts.length - 1]
    if (last && last.sub === sub) last.text += text
    else parts.push({ text, sub })
  }
  const state = STATE_SUFFIX.exec(formula)
  const body = state ? formula.slice(0, state.index) : formula
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]
    const prev = i > 0 ? body[i - 1] : ''
    const isDigit = ch >= '0' && ch <= '9'
    const afterSymbol = /[A-Za-z)\]]/.test(prev) || (parts.length > 0 && parts[parts.length - 1].sub && prev >= '0' && prev <= '9')
    push(ch, isDigit && afterSymbol)
  }
  if (state) push(state[0], false)
  return parts
}
