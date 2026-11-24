import { AMBIENT, DIFFUSE, LIGHT } from '../common/terrain'
import type { Mat4 } from './camera'
import type { TerrainMesh } from './mesh'

const VERTEX = `
attribute vec3 a_position;
attribute vec2 a_slope;
attribute vec3 a_color;
uniform mat4 u_matrix;
uniform float u_exaggeration;
uniform vec3 u_light;
uniform float u_ambient;
uniform float u_diffuse;
varying vec3 v_color;
void main() {
  vec3 normal = normalize(vec3(-a_slope.x * u_exaggeration, 1.0, -a_slope.y * u_exaggeration));
  v_color = a_color * (u_ambient + u_diffuse * max(dot(normal, u_light), 0.0));
  gl_Position = u_matrix * vec4(a_position.x, a_position.y * u_exaggeration, a_position.z, 1.0);
}`

const FRAGMENT = `
precision mediump float;
varying vec3 v_color;
void main() {
  gl_FragColor = vec4(min(v_color, vec3(1.0)), 1.0);
}`

export interface TerrainRenderer {
  draw(matrix: Mat4, exaggeration: number, width: number, height: number): void
  dispose(): void
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/** Returns null when the browser has no WebGL, so the lab can draw the flat shaded-relief map instead. */
export function createTerrainRenderer(canvas: HTMLCanvasElement, mesh: TerrainMesh): TerrainRenderer | null {
  let gl: WebGLRenderingContext | null = null
  try {
    gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' })
  } catch {
    gl = null
  }
  if (!gl) return null
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null

  const buffer = (target: number, data: ArrayBufferView) => {
    const handle = gl.createBuffer()
    gl.bindBuffer(target, handle)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return handle
  }
  const positions = buffer(gl.ARRAY_BUFFER, mesh.positions)
  const slopes = buffer(gl.ARRAY_BUFFER, mesh.slopes)
  const colors = buffer(gl.ARRAY_BUFFER, mesh.colors)
  const indices = buffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices)
  const attribute = (name: string) => gl.getAttribLocation(program, name)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const locations = {
    position: attribute('a_position'),
    slope: attribute('a_slope'),
    color: attribute('a_color'),
    matrix: uniform('u_matrix'),
    exaggeration: uniform('u_exaggeration'),
    light: uniform('u_light'),
    ambient: uniform('u_ambient'),
    diffuse: uniform('u_diffuse'),
  }

  return {
    draw(matrix, exaggeration, width, height) {
      if (gl.isContextLost()) return
      gl.viewport(0, 0, width, height)
      gl.clearColor(0.059, 0.075, 0.098, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, positions)
      gl.enableVertexAttribArray(locations.position)
      gl.vertexAttribPointer(locations.position, 3, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, slopes)
      gl.enableVertexAttribArray(locations.slope)
      gl.vertexAttribPointer(locations.slope, 2, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, colors)
      gl.enableVertexAttribArray(locations.color)
      gl.vertexAttribPointer(locations.color, 3, gl.UNSIGNED_BYTE, true, 4, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
      gl.uniformMatrix4fv(locations.matrix, false, matrix)
      gl.uniform1f(locations.exaggeration, exaggeration)
      // The shared light is in (east, south, up) axes; the model uses (east, up, south).
      gl.uniform3f(locations.light, LIGHT[0], LIGHT[2], LIGHT[1])
      gl.uniform1f(locations.ambient, AMBIENT)
      gl.uniform1f(locations.diffuse, DIFFUSE)
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0)
    },
    dispose() {
      gl.deleteBuffer(positions)
      gl.deleteBuffer(slopes)
      gl.deleteBuffer(colors)
      gl.deleteBuffer(indices)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
