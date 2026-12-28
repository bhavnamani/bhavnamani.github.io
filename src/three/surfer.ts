import * as THREE from 'three'
import { heightAt, ridePosition } from './waves'

/**
 * A surfer built from simple shapes (no downloaded model): board, wetsuit,
 * skin, hair, in a crouched riding stance. It follows the swell's face, leans
 * into its turns and throws spray off the tail.
 */
export function createSurfer(scene: THREE.Scene) {
  const root = new THREE.Group()
  const carver = new THREE.Group() // rolls into turns
  root.add(carver)

  const suit = new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.45, metalness: 0.05 })
  const skin = new THREE.MeshStandardMaterial({ color: '#b57a55', roughness: 0.6 })
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.8 })
  const boardMat = new THREE.MeshStandardMaterial({ color: '#f5f1e8', roughness: 0.35 })
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#f07a52', roughness: 0.4 })

  // Board: a long flattened ellipsoid along local +x, nose slightly raised.
  const board = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12), boardMat)
  board.scale.set(1.15, 0.055, 0.3)
  board.rotation.z = 0.04
  carver.add(board)
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.01, 0.05), stripeMat)
  stripe.position.y = 0.052
  carver.add(stripe)

  // Rider. Faces local +z (toward the shore), board runs along x.
  const rider = new THREE.Group()
  rider.position.y = 0.05
  carver.add(rider)

  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
    const len = a.distanceTo(b)
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(len - r * 2, 0.01), 4, 10), mat)
    m.position.copy(a).add(b).multiplyScalar(0.5)
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    rider.add(m)
    return m
  }
  const ball = (p: THREE.Vector3, r: number, mat: THREE.Material, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat)
    m.position.copy(p)
    m.scale.set(sx, sy, sz)
    rider.add(m)
    return m
  }

  // Joints for a low, open stance (front foot toward the nose).
  const footF = v(0.44, 0.02, 0.02), footB = v(-0.42, 0.02, -0.02)
  const kneeF = v(0.4, 0.38, 0.26), kneeB = v(-0.26, 0.32, 0.24)
  const hipF = v(0.1, 0.66, 0.0), hipB = v(-0.12, 0.66, -0.02)
  const pelvis = v(0, 0.68, -0.01)
  const chest = v(0.16, 1.1, 0.2)
  const neck = v(0.2, 1.24, 0.25)
  const head = v(0.23, 1.37, 0.29)
  const shF = v(0.3, 1.15, 0.2), shB = v(0.02, 1.15, 0.16)
  const elF = v(0.62, 1.02, 0.3), elB = v(-0.28, 0.98, 0.1)
  const haF = v(0.9, 0.86, 0.34), haB = v(-0.58, 0.84, 0.02)

  limb(footF, kneeF, 0.055, suit)
  limb(footB, kneeB, 0.055, suit)
  limb(kneeF, hipF, 0.075, suit)
  limb(kneeB, hipB, 0.075, suit)
  limb(pelvis, chest, 0.135, suit)
  limb(chest, neck, 0.06, skin)
  limb(shF, elF, 0.045, suit)
  limb(elF, haF, 0.038, skin)
  limb(shB, elB, 0.045, suit)
  limb(elB, haB, 0.038, skin)
  ball(shF.clone().add(shB).multiplyScalar(0.5), 0.15, suit, 1.35, 0.7, 0.8)
  ball(head, 0.105, skin, 0.92, 1.05, 1)
  ball(head.clone().add(v(-0.02, 0.04, -0.03)), 0.108, hairMat, 0.95, 0.9, 1)
  ball(footF, 0.05, skin, 1.9, 0.6, 1)
  ball(footB, 0.05, skin, 1.9, 0.6, 1)

  const S = 1.35 // a touch larger than life so it reads at this distance
  root.scale.setScalar(S)
  scene.add(root)

  // ---- Spray -----------------------------------------------------------------
  const MAX = 260
  const pos = new Float32Array(MAX * 3)
  const vel = new Float32Array(MAX * 3)
  const life = new Float32Array(MAX)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1))
  const sprayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: { value: 100 } },
    vertexShader: /* glsl */ `
      attribute float aLife;
      uniform float uSize;
      varying float vLife;
      void main() {
        vLife = aLife;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (0.6 + 0.9 * (1.0 - aLife)) / -mv.z * step(0.001, aLife);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.15, d) * vLife * 0.85;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vec3(0.97, 0.98, 1.0), a);
      }`,
  })
  const spray = new THREE.Points(geo, sprayMat)
  spray.frustumCulled = false
  scene.add(spray)
  let next = 0
  let carry = 0

  // ---- Update ----------------------------------------------------------------
  const basis = new THREE.Matrix4()
  const fwd = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3()
  const tail = new THREE.Vector3()
  let prevHeading: number | null = null
  const dir = new THREE.Vector2(1, 0)

  function update(t: number, dt: number) {
    const p = ridePosition(t)
    const a = ridePosition(t - 0.05), b = ridePosition(t + 0.05)
    // Fade in after the take-off and out on the kick-out.
    const vis = smoothstepJS(0, 0.06, p.u) * (1 - smoothstepJS(0.9, 0.99, p.u))
    root.visible = vis > 0.02
    root.scale.setScalar(S * (0.6 + 0.4 * vis))

    const y = heightAt(p.x, p.z, t)
    const e = 0.35
    const gx = (heightAt(p.x + e, p.z, t) - heightAt(p.x - e, p.z, t)) / (2 * e)
    const gz = (heightAt(p.x, p.z + e, t) - heightAt(p.x, p.z - e, t)) / (2 * e)
    up.set(-gx, 1, -gz).normalize()
    fwd.set(b.x - a.x, heightAt(b.x, b.z, t + 0.05) - heightAt(a.x, a.z, t - 0.05), b.z - a.z).normalize()
    fwd.addScaledVector(up, -fwd.dot(up)).normalize()
    side.crossVectors(fwd, up).normalize()
    basis.makeBasis(fwd, up, side)
    root.quaternion.setFromRotationMatrix(basis)
    // Sink in slightly: the board sits in the water, not on it.
    root.position.set(p.x, y - 0.06 - (1 - vis) * 0.8, p.z)
    dir.set(fwd.x, fwd.z).normalize()

    // Lean into turns, crouch through the bottom turn.
    const heading = Math.atan2(fwd.z, fwd.x)
    const turn = prevHeading === null || dt === 0 ? 0 : (heading - prevHeading) / Math.max(dt, 1e-3)
    prevHeading = heading
    carver.rotation.x = THREE.MathUtils.lerp(carver.rotation.x, THREE.MathUtils.clamp(-turn * 0.45, -0.45, 0.45), 0.12)
    rider.position.y = 0.05 - Math.max(0, -p.carve) * 0.07
    rider.rotation.y = p.carve * 0.12

    // Spray from the tail rail, strongest in turns.
    if (dt > 0 && vis > 0.5) {
      carry += dt * (60 + Math.abs(turn) * 220)
      root.updateMatrixWorld()
      tail.set(-0.95, 0.02, 0).applyMatrix4(root.matrixWorld)
      while (carry >= 1) {
        carry -= 1
        const i = next
        next = (next + 1) % MAX
        pos[i * 3] = tail.x; pos[i * 3 + 1] = tail.y; pos[i * 3 + 2] = tail.z
        const spread = (Math.random() - 0.5) * 1.6
        const kick = Math.sign(turn || 1) * (0.8 + Math.random() * 1.6)
        vel[i * 3] = -fwd.x * 1.4 + side.x * (kick + spread)
        vel[i * 3 + 1] = 1.6 + Math.random() * 2.2
        vel[i * 3 + 2] = -fwd.z * 1.4 + side.z * (kick + spread)
        life[i] = 1
      }
    }
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue
      life[i] = Math.max(0, life[i] - dt * 1.3)
      vel[i * 3 + 1] -= 9.8 * dt
      pos[i * 3] += vel[i * 3] * dt
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt
    }
    geo.attributes.position.needsUpdate = true
    geo.attributes.aLife.needsUpdate = true

    return { x: p.x, z: p.z, visible: vis, dir }
  }

  return {
    update,
    /** s = drawing-buffer height / (2·tan(fov/2)): converts world size to pixels. */
    setPixelScale(s: number) { sprayMat.uniforms.uSize.value = 0.13 * s },
  }
}

function smoothstepJS(a: number, b: number, x: number) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}
