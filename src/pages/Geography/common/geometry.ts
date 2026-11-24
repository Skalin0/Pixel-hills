export type Point = [number, number]
export type Ring = Point[]
export type Box = [number, number, number, number]

/** Reads an SVG path written with absolute M, L and Z commands into closed rings. */
export function parsePath(d: string): Ring[] {
  const tokens = d.match(/[MLZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []
  const rings: Ring[] = []
  let ring: Ring = []
  let command = ''
  const close = () => {
    if (ring.length > 2) rings.push(ring)
    ring = []
  }
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (/^[MLZ]$/i.test(token)) {
      if (token !== token.toUpperCase()) throw new Error('Relative path commands are not supported')
      command = token
      if (command === 'Z') close()
      continue
    }
    const x = Number(token)
    const y = Number(tokens[++i])
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Path has an unpaired coordinate')
    if (command === 'M') {
      close()
      ring.push([x, y])
      command = 'L'
    } else if (command === 'L') {
      ring.push([x, y])
    }
  }
  close()
  return rings
}

export function ringsBox(rings: Ring[]): Box {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < x0) x0 = x
      if (y < y0) y0 = y
      if (x > x1) x1 = x
      if (y > y1) y1 = y
    }
  }
  return [x0, y0, x1, y1]
}

export function pointInRing(x: number, y: number, ring: Ring): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Even-odd rule across all rings, the same rule the maps draw with, so a ring inside another is a hole. */
export function pointInShape(x: number, y: number, rings: Ring[]): boolean {
  let inside = false
  for (const ring of rings) if (pointInRing(x, y, ring)) inside = !inside
  return inside
}

export function ringArea(ring: Ring): number {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1])
  }
  return Math.abs(sum) / 2
}

export function shapeArea(rings: Ring[]): number {
  let total = 0
  rings.forEach((ring, index) => {
    const [x, y] = ring[0]
    const depth = rings.filter((other, j) => j !== index && pointInRing(x, y, other)).length
    total += depth % 2 === 0 ? ringArea(ring) : -ringArea(ring)
  })
  return total
}

function segmentDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax
  const dy = by - ay
  const length = dx * dx + dy * dy
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

export function distanceToEdge(x: number, y: number, rings: Ring[]): number {
  let best = Infinity
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const distance = segmentDistance(x, y, ring[j][0], ring[j][1], ring[i][0], ring[i][1])
      if (distance < best) best = distance
    }
  }
  return best
}

/** A point well inside the shape: the sampled point farthest from any edge, refined once. */
export function interiorPoint(rings: Ring[], steps = 28): Point {
  const [x0, y0, x1, y1] = ringsBox(rings)
  let best: Point = [(x0 + x1) / 2, (y0 + y1) / 2]
  let bestDistance = -1
  const search = (ax: number, ay: number, bx: number, by: number) => {
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j <= steps; j++) {
        const x = ax + ((bx - ax) * i) / steps
        const y = ay + ((by - ay) * j) / steps
        if (!pointInShape(x, y, rings)) continue
        const distance = distanceToEdge(x, y, rings)
        if (distance > bestDistance) {
          bestDistance = distance
          best = [x, y]
        }
      }
    }
  }
  search(x0, y0, x1, y1)
  const cell = Math.max(x1 - x0, y1 - y0) / steps
  search(best[0] - cell, best[1] - cell, best[0] + cell, best[1] + cell)
  return best
}

/** Rings back to a compact SVG path, rounded to one decimal place. */
export function ringsToPath(rings: Ring[]): string {
  return rings
    .map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`)
    .join('')
}
