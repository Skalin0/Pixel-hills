export type Vec3 = [number, number, number]
/** Column-major 4 × 4 matrix, the layout WebGL expects. */
export type Mat4 = Float32Array

export function perspective(fovy: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovy / 2)
  const out = new Float32Array(16)
  out[0] = f / aspect
  out[5] = f
  out[10] = (far + near) / (near - far)
  out[11] = -1
  out[14] = (2 * far * near) / (near - far)
  return out
}

function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function lookAt(eye: Vec3, target: Vec3, up: Vec3 = [0, 1, 0]): Mat4 {
  const z = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]])
  const x = normalize(cross(up, z))
  const y = cross(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1])
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16)
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k]
      out[col * 4 + row] = sum
    }
  }
  return out
}

export function invert(m: Mat4): Mat4 | null {
  const inv = new Float64Array(16)
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10]
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10]
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9]
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9]
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10]
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10]
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9]
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9]
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6]
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6]
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5]
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5]
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6]
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6]
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5]
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5]
  const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12]
  if (Math.abs(det) < 1e-12) return null
  return new Float32Array(inv.map((value) => value / det))
}

export function transform(m: Mat4, [x, y, z]: Vec3): [number, number, number, number] {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
    m[3] * x + m[7] * y + m[11] * z + m[15],
  ]
}

export interface OrbitView {
  /** Turn around the vertical axis in radians. 0 looks north from the south. */
  yaw: number
  /** Height of the eye above the horizon in radians. */
  pitch: number
  /** Kilometres from the eye to the centre of the model. */
  distance: number
}

export const FOV = (38 * Math.PI) / 180

export function orbitEye(view: OrbitView, target: Vec3): Vec3 {
  const flat = Math.cos(view.pitch) * view.distance
  return [target[0] - Math.sin(view.yaw) * flat, target[1] + Math.sin(view.pitch) * view.distance, target[2] + Math.cos(view.yaw) * flat]
}

export function viewProjection(view: OrbitView, target: Vec3, aspect: number): Mat4 {
  const projection = perspective(FOV, aspect, Math.max(1, view.distance * 0.05), view.distance * 4)
  return multiply(projection, lookAt(orbitEye(view, target), target))
}

export interface ScreenPoint {
  x: number
  y: number
  /** False when the point is behind the eye or outside the depth range. */
  visible: boolean
}

export function toScreen(matrix: Mat4, point: Vec3, width: number, height: number): ScreenPoint {
  const [x, y, z, w] = transform(matrix, point)
  if (w <= 0) return { x: 0, y: 0, visible: false }
  const nz = z / w
  return { x: ((x / w + 1) / 2) * width, y: ((1 - y / w) / 2) * height, visible: nz > -1 && nz < 1 }
}

export function screenRay(inverse: Mat4, sx: number, sy: number, width: number, height: number): { origin: Vec3; direction: Vec3 } {
  const nx = (sx / width) * 2 - 1
  const ny = 1 - (sy / height) * 2
  const near = transform(inverse, [nx, ny, -1])
  const far = transform(inverse, [nx, ny, 1])
  const a: Vec3 = [near[0] / near[3], near[1] / near[3], near[2] / near[3]]
  const b: Vec3 = [far[0] / far[3], far[1] / far[3], far[2] / far[3]]
  return { origin: a, direction: normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) }
}

/**
 * First point where a ray meets a height field. `surface` gives the ground height at (x, z), or null off the model.
 * The ray is stepped, then the crossing is narrowed by halving.
 */
export function raycastSurface(
  origin: Vec3,
  direction: Vec3,
  surface: (x: number, z: number) => number | null,
  maxDistance: number,
  step: number,
): Vec3 | null {
  const at = (t: number): Vec3 => [origin[0] + direction[0] * t, origin[1] + direction[1] * t, origin[2] + direction[2] * t]
  let previous = 0
  for (let t = 0; t <= maxDistance; t += step) {
    const p = at(t)
    const ground = surface(p[0], p[2])
    if (ground !== null && p[1] <= ground) {
      let lo = previous
      let hi = t
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2
        const q = at(mid)
        const h = surface(q[0], q[2])
        if (h !== null && q[1] <= h) hi = mid
        else lo = mid
      }
      return at(hi)
    }
    previous = t
  }
  return null
}
