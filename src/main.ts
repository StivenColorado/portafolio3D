import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import './style.css'

import { Character } from './character'
import { Controls } from './controls'
import { Inspector } from './inspect'
import { ROOM, World, buildShell } from './room'
import { buildAbout, buildContact, buildExperience, buildProjects, buildSkills } from './zones'
import { mergeStatic } from './optimize'
import { gradientBackground, setTextureAnisotropy } from './textures'
import * as ui from './ui'

const canvas = document.getElementById('scene') as HTMLCanvasElement
const touch = window.matchMedia('(pointer: coarse)').matches
if (touch) document.body.classList.add('touch')

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.5 : 1.75))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const highEnd = !touch && renderer.capabilities.maxTextureSize >= 4096
setTextureAnisotropy(Math.min(8, renderer.capabilities.getMaxAnisotropy()))

const scene = new THREE.Scene()
scene.background = gradientBackground()

const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.32
pmrem.dispose()

const tBuild = performance.now()
ui.setProgress(0.25)

const world = new World()
scene.add(world.group)
buildShell(world, { shadowSize: highEnd ? 2048 : 1024, highEnd })

buildExperience(world)
buildProjects(world)
buildSkills(world)
buildAbout(world)
buildContact(world)
ui.setProgress(0.7)

const mergeReport = mergeStatic(world.group)
const buildMs = Math.round(performance.now() - tBuild)

const player = new Character()
player.root.position.set(0, 0, 1.4)
scene.add(player.root)

const controls = new Controls(canvas, touch)
const inspector = new Inspector(canvas, scene.environment)
controls.bounds = { x: 3.0, z: 2.2 }
controls.target.copy(player.root.position)
if (touch) controls.bindStick(document.getElementById('stick')!)

/* --------------------------- movimiento --------------------------- */
const MAX_SPEED = 4.4
const velocity = new THREE.Vector3()
const desired = new THREE.Vector3()
const fwd = new THREE.Vector3()
const rgt = new THREE.Vector3()
let facing = Math.PI
let pendingZone: string | null = null

function collide(pos: THREE.Vector3, radius: number) {
  for (const b of world.blockers) {
    const cx = THREE.MathUtils.clamp(pos.x, b.minX, b.maxX)
    const cz = THREE.MathUtils.clamp(pos.z, b.minZ, b.maxZ)
    let dx = pos.x - cx
    let dz = pos.z - cz
    const dist = Math.hypot(dx, dz)
    if (dist >= radius) continue
    if (dist > 1e-4) {
      pos.x = cx + (dx / dist) * radius
      pos.z = cz + (dz / dist) * radius
    } else {
      // centro dentro de la caja: se expulsa por la cara más cercana
      const toLeft = pos.x - b.minX
      const toRight = b.maxX - pos.x
      const toBack = pos.z - b.minZ
      const toFront = b.maxZ - pos.z
      const min = Math.min(toLeft, toRight, toBack, toFront)
      if (min === toLeft) pos.x = b.minX - radius
      else if (min === toRight) pos.x = b.maxX + radius
      else if (min === toBack) pos.z = b.minZ - radius
      else pos.z = b.maxZ + radius
    }
  }
  pos.x = THREE.MathUtils.clamp(pos.x, -ROOM.halfX + 0.6, ROOM.halfX - 0.6)
  pos.z = THREE.MathUtils.clamp(pos.z, -ROOM.halfZ + 0.6, ROOM.halfZ - 0.6)
}

function step(dt: number) {
  const pos = player.root.position
  desired.set(0, 0, 0)

  if (!ui.isOpen() && !inspector.active) {
    const { x, y, goal } = controls.input
    if (Math.abs(x) + Math.abs(y) > 0.02) {
      controls.forward(fwd)
      controls.right(rgt)
      desired.copy(fwd).multiplyScalar(y).addScaledVector(rgt, x)
    } else if (goal) {
      desired.set(goal.x - pos.x, 0, goal.z - pos.z)
      const d = desired.length()
      if (d < 0.35) {
        controls.input.goal = null
        desired.set(0, 0, 0)
      } else {
        desired.multiplyScalar(Math.min(1, d / 1.6) / d)
      }
    }
  }

  const len = desired.length()
  if (len > 1) desired.multiplyScalar(1 / len)
  desired.multiplyScalar(MAX_SPEED)
  velocity.lerp(desired, Math.min(1, dt * (len > 0.01 ? 11 : 15)))
  if (velocity.lengthSq() < 0.0004) velocity.set(0, 0, 0)

  pos.addScaledVector(velocity, dt)
  collide(pos, player.radius)

  const speed = velocity.length()
  if (speed > 0.12) {
    const want = Math.atan2(velocity.x, velocity.z)
    let diff = ((want - facing + Math.PI) % (Math.PI * 2)) - Math.PI
    if (diff < -Math.PI) diff += Math.PI * 2
    facing += diff * Math.min(1, dt * 12)
  }
  player.root.rotation.y = facing
  player.update(dt, THREE.MathUtils.clamp(speed / MAX_SPEED, 0, 1))
}

/* --------------------------- hotspots ----------------------------- */
let nearId: string | null = null

function updateHotspots(elapsed: number, dtHotspots: number) {
  const pos = player.root.position
  let best: (typeof world.hotspots)[number] | null = null
  let bestDist = Infinity

  for (const hs of world.hotspots) {
    const d = Math.hypot(pos.x - hs.x, pos.z - hs.z)
    const inside = d < hs.radius
    const mat = hs.ring.material as THREE.MeshBasicMaterial
    mat.opacity = inside ? 0.55 + Math.sin(elapsed * 4) * 0.25 : 0.28
    hs.ring.scale.setScalar(inside ? 1 + Math.sin(elapsed * 4) * 0.03 : 1)
    hs.label.position.y = hs.labelY + Math.sin(elapsed * 1.5 + hs.x) * 0.07
    // La etiqueta sirve para orientarse de lejos; de cerca estorba y el aviso
    // "E Ver ..." ya dice lo mismo, así que se desvanece al entrar en la zona.
    const labelMat = hs.label.material as THREE.SpriteMaterial
    labelMat.opacity += ((inside ? 0 : 0.7) - labelMat.opacity) * Math.min(1, dtHotspots * 6)
    hs.label.visible = labelMat.opacity > 0.02
    if (inside && d < bestDist) {
      bestDist = d
      best = hs
    }
  }

  const id = best?.id ?? null
  if (id !== nearId) {
    nearId = id
    ui.markNearZone(id)
    ui.showPrompt(best ? `Ver ${best.title}` : null)
  }

  if (pendingZone && pendingZone === id) {
    ui.openPanel(pendingZone)
    pendingZone = null
  }
}

/** Cerca de una zona: E abre el modo examinar; una segunda E abre el panel. */
function interact() {
  if (ui.isOpen()) return
  if (inspector.active) {
    closeInspect()
    if (nearId) ui.openPanel(nearId)
    return
  }
  if (!nearId) return
  const hs = world.hotspots.find((h) => h.id === nearId)
  if (hs?.item) {
    inspector.open(hs.item)
    ui.showInspect(`${hs.title} · ${hs.subtitle}`)
    controls.locked = true
    ui.showPrompt(null)
  } else {
    ui.openPanel(nearId)
  }
}

function closeInspect() {
  inspector.close()
  ui.showInspect(null)
  controls.locked = false
}

/* ------------------------- oclusión y muros ------------------------ */
const camDir = new THREE.Vector3()
const rayDir = new THREE.Vector3()
const headPos = new THREE.Vector3()
const occluder = new THREE.Raycaster()

function updateVisibility(dt: number) {
  camDir.subVectors(controls.camera.position, controls.target).setY(0).normalize()
  for (const wall of world.walls) {
    const occludes = camDir.x * wall.nx + camDir.z * wall.nz < -0.15
    for (const m of wall.meshes) {
      const mat = m.material as THREE.MeshStandardMaterial
      mat.transparent = true
      mat.opacity += ((occludes ? 0.05 : 1) - mat.opacity) * Math.min(1, dt * 6)
      mat.depthWrite = mat.opacity > 0.6
    }
  }

  // ponytail: raycast sólo contra las lámparas colgantes (4 objetos), no toda la escena
  headPos.copy(player.root.position).setY(1.5)
  rayDir.subVectors(headPos, controls.camera.position).normalize()
  occluder.set(controls.camera.position, rayDir)
  const hits = new Set(occluder.intersectObjects(world.fadeables, true).map((h) => h.object))
  for (const lamp of world.fadeables) {
    let blocked = false
    lamp.traverse((o) => {
      if (hits.has(o)) blocked = true
    })
    lamp.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.Material | undefined
      if (!mat || !('opacity' in mat)) return
      mat.transparent = true
      const m = mat as THREE.Material & { opacity: number }
      m.opacity += ((blocked ? 0.18 : 1) - m.opacity) * Math.min(1, dt * 7)
      m.depthWrite = m.opacity > 0.6
    })
  }
}

/* ---------------------------- bucle ------------------------------- */
function resize() {
  const w = window.innerWidth
  const h = window.innerHeight
  renderer.setSize(w, h, false)
  controls.resize(w, h)
  inspector.resize(w, h)
}
window.addEventListener('resize', resize)
window.addEventListener('orientationchange', () => setTimeout(resize, 220))
resize()

const clock = new THREE.Clock()
let frames = 0
let fpsTime = 0
let started = false
let shadowFrames = 0
let downgrades = 0
let firstFrame = true
let warmup = 2.5

function loop() {
  requestAnimationFrame(loop)
  const dt = Math.min(clock.getDelta(), 0.05)
  const elapsed = clock.elapsedTime

  if (started) {
    step(dt)
    updateHotspots(elapsed, dt)
  } else {
    player.update(dt, 0)
  }

  if (controls.input.interact) {
    controls.input.interact = false
    if (started) interact()
  }

  controls.update(dt, started ? player.root.position : new THREE.Vector3(0, 0, 0))
  updateVisibility(dt)
  for (const tick of world.tickers) tick(elapsed, dt)
  for (const [i, p] of world.sway.entries()) {
    p.rotation.z = Math.sin(elapsed * 0.7 + i) * 0.02
    p.rotation.x = Math.cos(elapsed * 0.55 + i) * 0.018
  }

  inspector.update(dt)
  renderer.render(scene, controls.camera)
  inspector.render(renderer)

  // La entrada no espera a las texturas: en cuanto hay un primer fotograma
  // dibujado se habilita el botón y los cuadros van apareciendo solos.
  if (firstFrame) {
    firstFrame = false
    performance.mark('first-frame')
    ready()
  }

  // el mapa de sombras del sol sólo contiene geometría estática: se hornea una vez
  if (shadowFrames >= 0 && ++shadowFrames > 2) {
    renderer.shadowMap.autoUpdate = false
    shadowFrames = -1
  }

  // calidad adaptativa: si el equipo no sostiene 45fps se baja un escalón
  if (started) {
    if (warmup > 0) {
      warmup -= dt // los primeros segundos compilan shaders: no sirven para medir
    } else {
      frames++
      fpsTime += dt
      if (fpsTime > 2) {
        if (frames / fpsTime < 45 && downgrades < 2) {
          downgrades++
          renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.5))
          resize()
        }
        frames = 0
        fpsTime = 0
      }
    }
  }
}

if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).__three = { renderer, scene, controls, world, player, mergeReport, buildMs, redraw: () => renderer.render(scene, controls.camera) }
}

/* ----------------------------- arranque ---------------------------- */
ui.setHint(touch)
ui.bindChrome(() => {
  controls.input.goal = null
  if (inspector.active) closeInspect()
})
ui.bindInspect(
  () => {
    const id = nearId
    closeInspect()
    if (id) ui.openPanel(id)
  },
  closeInspect,
)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && inspector.active) closeInspect()
})
ui.buildZoneList(
  world.hotspots.map((h) => ({ id: h.id, title: h.title })),
  (id) => {
    const hs = world.hotspots.find((h) => h.id === id)
    if (!hs) return
    if (nearId === id) {
      ui.openPanel(id)
      return
    }
    controls.input.goal = new THREE.Vector3(hs.x, 0, hs.z)
    pendingZone = id
  },
)
ui.onAction(interact)

let readyCalled = false
function ready() {
  if (readyCalled) return
  readyCalled = true
  ui.setProgress(1)
  ui.onEnter(() => {
    started = true
  })
}

loop()
