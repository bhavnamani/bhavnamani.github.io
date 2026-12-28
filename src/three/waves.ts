/**
 * One wave model shared by the ocean shader (GPU) and the surfer (CPU), so the
 * surfer rides the same surface that is drawn.
 *
 * Waves are Gerstner waves travelling toward the shore (+z). Wave 0 is the
 * surfable swell: it only builds inside the surf zone (see `swellEnvelope`),
 * and each crest "peels" — it breaks progressively from left to right, just
 * behind the surfer riding it.
 */

export type Wave = { dir: [number, number]; length: number; amp: number; speed: number; steep: number }

const G = 9.8
const k = (length: number) => (2 * Math.PI) / length

export const SWELL = { length: 20, amp: 1.4, omega: 0.9, steep: 0.9 }
export const SWELL_K = k(SWELL.length)

/** A ride: the crest the surfer is on goes from Z_START to Z_START + length, while x goes X_START → X_END. */
export const RIDE = { zStart: -33, xStart: -6, xEnd: 24, faceOffset: 2.4 }

const chop: Wave[] = [
  { dir: [0.25, 1], length: 9, amp: 0.16, speed: 0.6, steep: 0.5 },
  { dir: [-0.55, 1], length: 6.5, amp: 0.1, speed: 0.6, steep: 0.5 },
  { dir: [0.9, 0.45], length: 4.2, amp: 0.05, speed: 0.6, steep: 0.4 },
  { dir: [-0.3, 1], length: 2.6, amp: 0.025, speed: 0.6, steep: 0.3 },
]

type Resolved = { dx: number; dz: number; k: number; w: number; a: number; q: number; swell: boolean }

const resolved: Resolved[] = [
  { dx: 0, dz: 1, k: SWELL_K, w: SWELL.omega, a: SWELL.amp, q: SWELL.steep, swell: true },
  ...chop.map((c) => {
    const len = Math.hypot(c.dir[0], c.dir[1])
    const kk = k(c.length)
    return { dx: c.dir[0] / len, dz: c.dir[1] / len, k: kk, w: Math.sqrt(G * kk) * c.speed, a: c.amp, q: c.steep, swell: false }
  }),
]

const f = (n: number) => n.toFixed(5)

// ---- Shared shape functions --------------------------------------------------

export const shoreZ = (x: number) => 2 + 3 * Math.sin(x * 0.045) + 1.2 * Math.sin(x * 0.13 + 1.7)
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}
/** Waves calm down right at the shore. */
const calm = (x: number, z: number) => 0.35 + 0.65 * smooth(-1, -14, z - shoreZ(x))
/** The swell builds out at sea and fades before the beach. */
export const swellEnvelope = (z: number) => smooth(-80, -40, z) * (1 - smooth(-10, -2, z))

export const WAVES_GLSL = /* glsl */ `
float shoreZ(float x) { return 2.0 + 3.0 * sin(x * 0.045) + 1.2 * sin(x * 0.13 + 1.7); }
float swellEnvelope(float z) { return smoothstep(-80.0, -40.0, z) * (1.0 - smoothstep(-10.0, -2.0, z)); }
const float SW_K = ${f(SWELL_K)};
const float SW_W = ${f(SWELL.omega)};
const float SW_L = ${f(SWELL.length)};
const float RIDE_Z0 = ${f(RIDE.zStart)};
const float RIDE_X0 = ${f(RIDE.xStart)};
const float RIDE_X1 = ${f(RIDE.xEnd)};

// Gerstner displacement and normal at rest position p (xz).
void gerstner(vec2 p, float t, out vec3 offset, out vec3 normal) {
  offset = vec3(0.0);
  normal = vec3(0.0, 1.0, 0.0);
  float c = 0.35 + 0.65 * smoothstep(-1.0, -14.0, p.y - shoreZ(p.x));
  ${resolved
    .map((r) => {
      const amp = r.swell ? `(${f(r.a)} * swellEnvelope(p.y))` : f(r.a)
      return `{
    vec2 d = vec2(${f(r.dx)}, ${f(r.dz)});
    float a = ${amp} * c;
    float ph = ${f(r.k)} * dot(d, p) - ${f(r.w)} * t;
    float s = sin(ph), co = cos(ph);
    float q = ${f(r.q)} / max(${f(r.k)} * ${f(r.a)} * ${resolved.length}.0, 1.0);
    offset += vec3(q * a * d.x * co, a * s, q * a * d.y * co);
    float wa = ${f(r.k)} * a;
    normal -= vec3(d.x * wa * co, q * wa * s, d.y * wa * co);
  }`
    })
    .join('\n  ')}
  normal = normalize(normal);
}
`

/** Water height at rest position (x, z) and time t (horizontal Gerstner shift ignored). */
export function heightAt(x: number, z: number, t: number) {
  const c = calm(x, z)
  let h = 0
  for (const r of resolved) {
    const a = (r.swell ? r.a * swellEnvelope(z) : r.a) * c
    h += a * Math.sin(r.k * (r.dx * x + r.dz * z) - r.w * t)
  }
  return h
}

/** Where the surfer is at time t: on the face of the current crest, carving up and down it. */
export function ridePosition(t: number) {
  // Crest positions: k z - w t = π/2 + 2πn.
  const base = (Math.PI / 2 + SWELL.omega * t) / SWELL_K
  const span = SWELL.length
  let zc = base
  zc -= Math.floor((zc - RIDE.zStart) / span) * span
  const u = (zc - RIDE.zStart) / span // 0 → 1 over one ride
  const carve = Math.sin(u * Math.PI * 2 * 2.5)
  const x = RIDE.xStart + (RIDE.xEnd - RIDE.xStart) * u
  const z = zc + RIDE.faceOffset + carve * 1.1
  return { x, z, u, carve }
}

/** A time at which the surfer is mid-ride (used for the still frame under reduced motion). */
export function midRideTime(u = 0.45) {
  const span = SWELL.length
  let t = ((RIDE.zStart + u * span) * SWELL_K - Math.PI / 2) / SWELL.omega
  const period = (2 * Math.PI) / SWELL.omega
  while (t < 0) t += period
  return t
}
