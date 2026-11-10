import { describe, expect, it } from 'vitest'
import { imageDistanceCm, magnification, signedFocalLength, type OpticKind } from './formulas'
import { buildRays, sceneBounds } from './OpticsSim'

function near(points: { x: number; y: number }[], target: { x: number; y: number }): boolean {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = dx * dx + dy * dy
    if (length < 1e-9) continue
    const t = Math.max(0, Math.min(1, ((target.x - a.x) * dx + (target.y - a.y) * dy) / length))
    const x = a.x + t * dx
    const y = a.y + t * dy
    if (Math.hypot(x - target.x, y - target.y) < 0.2) return true
  }
  return false
}

function raysFor(kind: OpticKind, objectCm: number, focalCm: number) {
  const imageCm = imageDistanceCm(signedFocalLength(kind, focalCm), objectCm)
  const { minX, maxX } = sceneBounds(kind, objectCm, focalCm)
  const image =
    imageCm === null
      ? null
      : { x: kind === 'concave-mirror' ? -imageCm : imageCm, y: magnification(imageCm, objectCm) }
  const rays = buildRays(kind, objectCm, focalCm, image, minX, maxX)
  return { image, rays, minX, maxX }
}

describe('optics rays', () => {
  it('meets at a real image for a convex lens and a concave mirror', () => {
    for (const kind of ['convex-lens', 'concave-mirror'] as const) {
      const { image, rays } = raysFor(kind, 40, 15)
      expect(image).not.toBeNull()
      expect(rays).toHaveLength(3)
      for (const ray of rays) {
        const points = [...ray.solid, ...ray.dashed]
        expect(near(points, image!), `${kind} ${ray.name}`).toBe(true)
      }
    }
  })

  it('meets at a virtual image inside the focus, for a concave lens, and behind a mirror', () => {
    const cases: { kind: OpticKind; objectCm: number; focalCm: number }[] = [
      { kind: 'convex-lens', objectCm: 12, focalCm: 30 },
      { kind: 'concave-lens', objectCm: 20, focalCm: 10 },
      { kind: 'concave-mirror', objectCm: 12, focalCm: 30 },
    ]
    for (const item of cases) {
      const { image, rays } = raysFor(item.kind, item.objectCm, item.focalCm)
      expect(image, item.kind).not.toBeNull()
      expect(rays.length).toBeGreaterThanOrEqual(3)
      for (const ray of rays) {
        const points = [...ray.solid, ...ray.dashed]
        expect(near(points, image!), `${item.kind} ${ray.name}`).toBe(true)
      }
    }
  })

  it('stays finite when a converging object sits at the focus', () => {
    for (const kind of ['convex-lens', 'concave-mirror'] as const) {
      const { image, rays } = raysFor(kind, 15, 15)
      expect(image).toBeNull()
      expect(rays.length).toBeGreaterThan(0)
      for (const ray of rays) {
        for (const point of [...ray.solid, ...ray.dashed]) {
          expect(Number.isFinite(point.x)).toBe(true)
          expect(Number.isFinite(point.y)).toBe(true)
        }
      }
    }
    const diverging = raysFor('concave-lens', 15, 15)
    expect(diverging.image).not.toBeNull()
    for (const ray of diverging.rays) {
      expect(near([...ray.solid, ...ray.dashed], diverging.image!)).toBe(true)
    }
  })
})
