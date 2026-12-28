import * as THREE from 'three'

export type BeachScene = {
  /** 0 = afternoon, 1 = sunset. Driven by scroll. */
  setProgress: (p: number) => void
  setPointer: (x: number, y: number) => void
  setAnimating: (on: boolean) => void
  dispose: () => void
}

import { createSurfer } from './surfer'
import { WAVES_GLSL, midRideTime, shoreZ } from './waves'

// Where the sand meets the water, as a function of x (gives a curved bay).
const SHORE_GLSL = /* glsl */ `
float shoreZ(float x) { return 2.0 + 3.0 * sin(x * 0.045) + 1.2 * sin(x * 0.13 + 1.7); }
`

const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.1 + 3.7) + 0.15 * vnoise(p * 4.3 - 1.3); }
`

const COMMON_UNIFORMS = () => ({
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3() },
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uSunColor: { value: new THREE.Color() },
})

const FOG_GLSL = /* glsl */ `
uniform vec3 uHorizon;
vec3 applyFog(vec3 col, float dist) {
  float f = 1.0 - exp(-pow(dist * 0.0062, 1.7));
  return mix(col, uHorizon, clamp(f, 0.0, 1.0));
}
`

// Afternoon → sunset palettes.
const DAY = {
  zenith: new THREE.Color('#3a96cf'),
  horizon: new THREE.Color('#d9e9f1'),
  sun: new THREE.Color('#fff3d6'),
  sunHeight: 0.16,
}
const DUSK = {
  zenith: new THREE.Color('#3b5ea8'),
  horizon: new THREE.Color('#ffb27a'),
  sun: new THREE.Color('#ff9a5c'),
  sunHeight: 0.035,
}

export function createBeachScene(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean; lowPower: boolean }): BeachScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lowPower, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.25 : 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const fog = new THREE.Fog('#ffe8c7', 70, 420)
  scene.fog = fog
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000)
  const lookAt = new THREE.Vector3()

  const shared = COMMON_UNIFORMS()

  // ---- Sky dome --------------------------------------------------------------
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(500, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: shared,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir, uZenith, uHorizon, uSunColor;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = max(d.y, 0.0);
          vec3 col = mix(uHorizon, uZenith, pow(h, 0.38));
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSunColor * (pow(s, 900.0) * 6.0 + pow(s, 40.0) * 0.4 + pow(s, 6.0) * 0.05);
          col = mix(col, vec3(1.0, 0.9, 0.74), pow(s, 3.0) * (1.0 - h) * 0.45);
          if (d.y < 0.0) col = uHorizon;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  scene.add(sky)

  // ---- Ocean -----------------------------------------------------------------
  // Dense in x and z where the surf breaks; the far sea needs less.
  const seg = opts.lowPower ? [220, 150] : [420, 300]
  const oceanGeo = new THREE.PlaneGeometry(320, 230, seg[0], seg[1])
  oceanGeo.rotateX(-Math.PI / 2)
  oceanGeo.translate(0, 0, -95)
  const oceanUniforms = {
    ...shared,
    uSurfer: { value: new THREE.Vector3(0, 0, 0) }, // x, z, visibility
    uSurfDir: { value: new THREE.Vector2(1, 0) },
  }
  const ocean = new THREE.Mesh(
    oceanGeo,
    new THREE.ShaderMaterial({
      uniforms: oceanUniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorld;
        varying vec3 vNormal;
        varying vec2 vRest;
        varying float vHeight;
        ${WAVES_GLSL}
        void main() {
          vec3 off, nrm;
          gerstner(position.xz, uTime, off, nrm);
          vec3 p = position + off;
          vHeight = off.y;
          vNormal = nrm;
          vRest = position.xz;
          vec4 w = modelMatrix * vec4(p, 1.0);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir, uZenith, uSunColor;
        uniform vec3 uSurfer;
        uniform vec2 uSurfDir;
        varying vec3 vWorld;
        varying vec3 vNormal;
        varying vec2 vRest;
        varying float vHeight;
        ${WAVES_GLSL}
        ${FOG_GLSL}
        ${NOISE_GLSL}

        vec3 skyColor(vec3 d) {
          float h = max(d.y, 0.0);
          vec3 c = mix(uHorizon, uZenith, pow(h, 0.38));
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          return c + uSunColor * (pow(s, 40.0) * 0.4 + pow(s, 6.0) * 0.05);
        }

        void main() {
          float dist = length(cameraPosition - vWorld);
          vec3 v = normalize(cameraPosition - vWorld);
          vec3 sun = normalize(uSunDir);

          // Fine ripples on top of the mesh waves, fading with distance.
          vec2 rp = vWorld.xz;
          float near = 1.0 - smoothstep(12.0, 70.0, dist);
          vec2 rg = vec2(0.0);
          rg += 0.06 * vec2(0.6, 0.8) * cos(dot(rp, vec2(0.6, 0.8)) * 3.1 - uTime * 2.3);
          rg += 0.05 * vec2(-0.7, 0.7) * cos(dot(rp, vec2(-0.7, 0.7)) * 4.7 - uTime * 2.9);
          rg += 0.04 * vec2(0.95, 0.3) * cos(dot(rp, vec2(0.95, 0.3)) * 7.3 - uTime * 3.7);
          rg += 0.03 * vec2(-0.2, 0.98) * cos(dot(rp, vec2(-0.2, 0.98)) * 11.0 - uTime * 4.6);
          vec3 n = normalize(normalize(vNormal) + vec3(-rg.x, 0.0, -rg.y) * near);

          // Water body: deep blue out at sea, turquoise over the sandbar.
          float toShore = shoreZ(vWorld.x) - vWorld.z;
          float shallow = 1.0 - smoothstep(0.0, 18.0, toShore);
          vec3 deep = vec3(0.015, 0.17, 0.27);
          vec3 mid = vec3(0.03, 0.33, 0.42);
          vec3 lagoon = vec3(0.16, 0.66, 0.64);
          vec3 water = mix(mix(deep, mid, smoothstep(60.0, 20.0, toShore)), lagoon, shallow * 0.9);

          // Light through thin wave tops (backlit by the low sun).
          float env = swellEnvelope(vRest.y);
          float thin = smoothstep(0.1, 1.0, vHeight) * (0.4 + 0.6 * env);
          float back = pow(clamp(dot(-v, sun) * 0.5 + 0.5, 0.0, 1.0), 2.0);
          water += vec3(0.06, 0.42, 0.36) * thin * (0.35 + back);

          // Sky reflection (Fresnel) and sun glitter.
          vec3 r = reflect(-v, n); r.y = abs(r.y);
          float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
          vec3 col = mix(water, skyColor(r), clamp(fres, 0.0, 1.0));
          vec3 hlf = normalize(sun + v);
          float nh = max(dot(n, hlf), 0.0);
          col += uSunColor * (pow(nh, 600.0) * 4.0 + pow(nh, 90.0) * 0.5);

          // ---- Foam ----
          float nse = fbm(vWorld.xz * vec2(0.55, 0.9) + vec2(uTime * 0.25, -uTime * 0.6));
          float nseFine = fbm(vWorld.xz * 2.4 + vec2(-uTime * 0.4, uTime * 0.3));

          // The swell breaks behind the surfer and the whitewater rolls on.
          float ph = SW_K * vRest.y - SW_W * uTime;
          float idx = floor((ph - 1.5707963) / 6.2831853 + 0.5);
          float zc = (1.5707963 + 6.2831853 * idx + SW_W * uTime) / SW_K;
          float u = (zc - RIDE_Z0) / SW_L;
          float xs = mix(RIDE_X0, RIDE_X1, u);
          float since = max(xs - vWorld.x, 0.0);                    // how long ago this part broke (in metres of peel)
          float behind = smoothstep(xs + 0.6, xs - 2.0, vWorld.x);
          float ahead = vRest.y - zc;                                // > 0 = in front of the crest
          float width = 1.6 + min(since * 0.12, 5.0);
          float lip = smoothstep(-1.4, 0.2, ahead) * (1.0 - smoothstep(width * 0.6, width, ahead));
          float fresh = mix(0.3, 1.0, 1.0 - smoothstep(8.0, 34.0, since));     // whitewater thins out as it ages
          float white = behind * lip * env * fresh * smoothstep(0.24, 0.56, nse + 0.3 * nseFine);
          // A brighter curl right at the breaking point.
          white += env * smoothstep(3.0, 0.0, abs(vWorld.x - xs + 1.0)) * smoothstep(-1.0, 0.0, ahead) * (1.0 - smoothstep(0.4, 1.8, ahead)) * 0.95;

          // Light chop foam on the steepest crests.
          float crest = smoothstep(0.55, 0.95, vHeight) * 0.25 * nse;

          // Shore break.
          float surge = 0.6 + 0.6 * sin(uTime * 0.9 + vWorld.x * 0.08);
          float band = smoothstep(surge + 1.8, surge, toShore) * smoothstep(-0.3, 0.4, toShore);
          float shore = band * (0.45 + 0.55 * smoothstep(0.3, 0.7, nseFine));

          // Wake behind the board.
          vec2 rel = vWorld.xz - uSurfer.xy;
          float along = -dot(rel, uSurfDir);
          float across = abs(rel.x * uSurfDir.y - rel.y * uSurfDir.x);
          float trail = step(0.0, along) * (1.0 - smoothstep(0.0, 9.0, along))
                      * (1.0 - smoothstep(0.1 + along * 0.05, 0.3 + along * 0.11, across));
          float hull = 1.0 - smoothstep(0.7, 1.4, length(rel));
          float wake = uSurfer.z * (trail * (0.55 + 0.45 * nseFine) + hull * 0.35);

          float foam = clamp(white + crest + shore + wake, 0.0, 1.0);
          vec3 foamCol = mix(vec3(0.86, 0.9, 0.92), vec3(1.0), 0.5 + 0.5 * dot(n, sun));
          col = mix(col, foamCol, foam);

          col = applyFog(col, dist);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  scene.add(ocean)

  // ---- Surfer ----------------------------------------------------------------
  const surfer = createSurfer(scene)

  // ---- Sand ------------------------------------------------------------------
  const sandGeo = new THREE.PlaneGeometry(200, 50, 160, 50)
  sandGeo.rotateX(-Math.PI / 2)
  sandGeo.translate(0, 0, 16)
  const pos = sandGeo.attributes.position as THREE.BufferAttribute
  const sandHeight = (x: number, z: number) =>
    (z - shoreZ(x)) * 0.13 + Math.sin(x * 0.3 + z * 0.2) * 0.05 + Math.sin(x * 0.07 - z * 0.11) * 0.18 - 0.25
  for (let i = 0; i < pos.count; i++) pos.setY(i, sandHeight(pos.getX(i), pos.getZ(i)))
  sandGeo.computeVertexNormals()
  const sand = new THREE.Mesh(
    sandGeo,
    new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: /* glsl */ `
        varying vec3 vWorld; varying vec3 vNormal;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz; vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir, uSunColor;
        varying vec3 vWorld; varying vec3 vNormal;
        ${SHORE_GLSL}
        ${FOG_GLSL}
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          float up = vWorld.z - shoreZ(vWorld.x);           // > 0 onto the beach
          vec3 dry = vec3(0.95, 0.85, 0.66);
          vec3 wet = vec3(0.70, 0.58, 0.42);
          vec3 col = mix(wet, dry, smoothstep(0.2, 3.5, up));
          col *= 0.94 + 0.08 * hash(floor(vWorld.xz * 40.0));
          float diff = max(dot(normalize(vNormal), normalize(uSunDir)), 0.0);
          col *= 0.72 + 0.45 * diff;
          col = mix(col, col * uSunColor, 0.25);
          col = applyFog(col, length(cameraPosition - vWorld));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  scene.add(sand)

  // ---- One palm tree (low poly) --------------------------------------------
  const hemi = new THREE.HemisphereLight('#bfe6ff', '#c8a777', 1.6)
  const sunLight = new THREE.DirectionalLight('#fff1d6', 2.2)
  scene.add(hemi, sunLight)

  const palm = new THREE.Group()
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.5, 2.2, 0),
    new THREE.Vector3(1.4, 4.4, 0.2),
    new THREE.Vector3(2.7, 6.2, 0.3),
  ])
  const trunkMat = new THREE.MeshLambertMaterial({ color: '#8a6a4a', flatShading: true })
  palm.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.2, 6, false), trunkMat))
  const leafMat = new THREE.MeshLambertMaterial({ color: '#2f8a57', side: THREE.DoubleSide, flatShading: true })
  const top = trunkCurve.getPoint(1)
  const fronds = 8
  for (let i = 0; i < fronds; i++) {
    const g = new THREE.PlaneGeometry(4.2, 0.9, 10, 2)
    g.translate(2.1, 0, 0)
    const lp = g.attributes.position as THREE.BufferAttribute
    for (let j = 0; j < lp.count; j++) {
      const x = lp.getX(j)
      const t = x / 4.2
      lp.setY(j, lp.getY(j) * (1 - t * 0.85))             // taper
      lp.setZ(j, -t * t * 2.0)                               // droop
    }
    g.computeVertexNormals()
    const leaf = new THREE.Mesh(g, leafMat)
    leaf.rotation.order = 'YXZ'
    leaf.rotation.y = (i / fronds) * Math.PI * 2
    leaf.rotation.x = -Math.PI / 2 + 0.35
    leaf.position.copy(top)
    palm.add(leaf)
  }
  const palmX = -8.5, palmZ = 5.5
  palm.position.set(palmX, sandHeight(palmX, palmZ) - 0.1, palmZ)
  palm.rotation.y = 0.5
  scene.add(palm)

  // ---- State -----------------------------------------------------------------
  let progress = 0
  const pointer = new THREE.Vector2()
  const pointerEased = new THREE.Vector2()
  let animating = !opts.reducedMotion
  let raf = 0
  let elapsed = 0
  let last = performance.now()

  function applyProgress() {
    const p = progress
    shared.uZenith.value.copy(DAY.zenith).lerp(DUSK.zenith, p)
    shared.uHorizon.value.copy(DAY.horizon).lerp(DUSK.horizon, p)
    shared.uSunColor.value.copy(DAY.sun).lerp(DUSK.sun, p)
    const sh = THREE.MathUtils.lerp(DAY.sunHeight, DUSK.sunHeight, p)
    shared.uSunDir.value.set(0.18, sh, -1).normalize()
    sunLight.position.copy(shared.uSunDir.value).multiplyScalar(50)
    sunLight.color.copy(shared.uSunColor.value)
    hemi.intensity = THREE.MathUtils.lerp(1.6, 1.0, p)
    fog.color.copy(shared.uHorizon.value)
  }

  function placeCamera() {
    const narrow = camera.aspect < 1
    const p = progress
    camera.position.set(
      pointerEased.x * 0.9 + (narrow ? 5 : 0),
      THREE.MathUtils.lerp(3.4, 2.0, p) + pointerEased.y * 0.25,
      THREE.MathUtils.lerp(13, 9.5, p),
    )
    // On a phone, frame the surf zone so the surfer stays in view.
    lookAt.set(pointerEased.x * 0.4 + (narrow ? 5 : 0), THREE.MathUtils.lerp(2.3, 1.3, p), -30)
    camera.lookAt(lookAt)
  }

  function updateSurfer(dt: number) {
    const s = surfer.update(elapsed, dt)
    oceanUniforms.uSurfer.value.set(s.x, s.z, s.visible)
    oceanUniforms.uSurfDir.value.copy(s.dir)
  }

  function render() {
    placeCamera()
    renderer.render(scene, camera)
  }

  function frame() {
    raf = 0
    if (!animating) return
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    elapsed += dt
    shared.uTime.value = elapsed
    pointerEased.lerp(pointer, 0.05)
    palm.rotation.z = Math.sin(elapsed * 0.7) * 0.015
    updateSurfer(dt)
    render()
    raf = requestAnimationFrame(frame)
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = camera.aspect < 1 ? 62 : 50
    camera.updateProjectionMatrix()
    surfer.setPixelScale(renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)))
    render()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  applyProgress()
  elapsed = midRideTime()
  shared.uTime.value = elapsed
  updateSurfer(0)
  resize()
  if (animating) raf = requestAnimationFrame(frame)

  return {
    setProgress(p) {
      progress = THREE.MathUtils.clamp(p, 0, 1)
      applyProgress()
      if (!animating) render()
    },
    setPointer(x, y) { pointer.set(x, y) },
    setAnimating(on) {
      const want = on && !opts.reducedMotion
      if (want === animating) return
      animating = want
      if (animating) { last = performance.now(); if (!raf) raf = requestAnimationFrame(frame) }
      else if (raf) { cancelAnimationFrame(raf); raf = 0 }
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else mat?.dispose()
      })
      renderer.dispose()
    },
  }
}
