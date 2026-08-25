import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeStatic } from './optimize'
import { labelSprite, plasterWall, radialGlow, rugTexture, shaftTexture, woodFloor, woodRoughness } from './textures'

export const ROOM = { halfX: 10, halfZ: 7.5, wallH: 4.2 }

export interface Blocker {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface Hotspot {
  id: string
  title: string
  subtitle: string
  x: number
  z: number
  radius: number
  labelY: number
  /** Pieza que se muestra en el modo examinar antes de abrir el panel. */
  item?: THREE.Object3D
  ring: THREE.Mesh
  label: THREE.Sprite
}

export type Ticker = (elapsed: number, dt: number) => void

export const MAT = {
  wood: new THREE.MeshStandardMaterial({ color: 0x4a3628, roughness: 0.55, metalness: 0.02 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x2c1f16, roughness: 0.6 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x2b2f38, roughness: 0.35, metalness: 0.85 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe0b26a, roughness: 0.24, metalness: 0.9 }),
  goldGlow: new THREE.MeshStandardMaterial({ color: 0xe0b26a, emissive: 0xe0b26a, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.4 }),
  fabric: new THREE.MeshStandardMaterial({ color: 0x2a303c, roughness: 0.92 }),
  fabricLight: new THREE.MeshStandardMaterial({ color: 0x3c4454, roughness: 0.95 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.7 }),
  plant: new THREE.MeshStandardMaterial({ color: 0x2f6a4a, roughness: 0.85 }),
  plantDark: new THREE.MeshStandardMaterial({ color: 0x214d36, roughness: 0.9 }),
}

export class World {
  readonly group = new THREE.Group()
  readonly blockers: Blocker[] = []
  readonly hotspots: Hotspot[] = []
  readonly tickers: Ticker[] = []
  readonly walls: { meshes: THREE.Mesh[]; nx: number; nz: number }[] = []
  /** Objetos que pueden quedar entre la cámara y el personaje y se desvanecen. */
  readonly fadeables: THREE.Object3D[] = []
  /** Plantas que se mecen muy despacio. */
  readonly sway: THREE.Object3D[] = []

  add(obj: THREE.Object3D) {
    this.group.add(obj)
    return obj
  }

  block(x: number, z: number, w: number, d: number) {
    this.blockers.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 })
  }

  hotspot(id: string, title: string, subtitle: string, x: number, z: number, radius = 2.6, labelY = 2.5) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.62, radius * 0.72, 48),
      new THREE.MeshBasicMaterial({ color: 0xe0b26a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.set(x, 0.03, z)
    ring.renderOrder = 2
    this.add(ring)

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 1.9, radius * 1.9),
      new THREE.MeshBasicMaterial({ map: radialGlow('rgba(224,178,106,0.26)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    glow.rotation.x = -Math.PI / 2
    glow.position.set(x, 0.02, z)
    glow.renderOrder = 1
    this.add(glow)

    const label = labelSprite(title, subtitle)
    label.position.set(x, labelY, z)
    this.add(label)

    const hs: Hotspot = { id, title, subtitle, x, z, radius, labelY, ring, label }
    this.hotspots.push(hs)
    return hs
  }
}

function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

export function boxMesh(w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0, radius = 0) {
  const geo = radius > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d)
  return mesh(geo, material, x, y, z)
}

export function panel(width: number, height: number, map: THREE.Texture, x: number, y: number, z: number, rotY = 0) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
  )
  m.position.set(x, y, z)
  m.rotation.y = rotY
  return m
}

/** Marco de cuadro: moldura dorada + lienzo. El lienzo puede ser textura o color. */
export function framedArt(width: number, height: number, map: THREE.Texture | null, opts: { depth?: number; frame?: THREE.Material } = {}) {
  const g = new THREE.Group()
  const d = opts.depth ?? 0.08
  const frameMat = opts.frame ?? MAT.gold
  const t = 0.07
  const bars: [number, number, number, number][] = [
    [width + t * 2, t, 0, height / 2 + t / 2],
    [width + t * 2, t, 0, -height / 2 - t / 2],
    [t, height, -width / 2 - t / 2, 0],
    [t, height, width / 2 + t / 2, 0],
  ]
  for (const [w, h, x, y] of bars) g.add(boxMesh(w, h, d, frameMat, x, y, 0))

  const canvasMat = map
    ? new THREE.MeshBasicMaterial({ map, toneMapped: false })
    : new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.9 })
  const art = new THREE.Mesh(new THREE.PlaneGeometry(width, height), canvasMat)
  art.position.z = d / 2 - 0.005
  g.add(art)

  const back = boxMesh(width + t, height + t, d * 0.6, MAT.dark, 0, 0, -d * 0.25)
  g.add(back)
  return g
}

export const BOOK_MATS = [0x8f4a4a, 0x4a6a8f, 0xd0a05a, 0x4f8f6a, 0x8f7a4a, 0x6a4a8f].map(
  (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
)

export function plant(scale = 1) {
  const g = new THREE.Group()
  const pot = boxMesh(0.55, 0.5, 0.55, MAT.woodDark, 0, 0.25, 0, 0.08)
  g.add(pot)
  g.add(boxMesh(0.5, 0.06, 0.5, MAT.dark, 0, 0.5, 0))
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.random()
    const h = 0.7 + Math.random() * 0.75
    const leaf = boxMesh(0.1, h, 0.32, i % 2 ? MAT.plant : MAT.plantDark, Math.cos(a) * 0.16, 0.5 + h / 2, Math.sin(a) * 0.16, 0.05)
    leaf.rotation.set(Math.cos(a) * 0.35, -a, Math.sin(a) * 0.4)
    g.add(leaf)
  }
  // se fusiona en sí misma antes de marcarse dinámica: 11 mallas -> 2 draw calls
  mergeStatic(g)
  g.userData.dynamic = true
  g.scale.setScalar(scale)
  return g
}

export function floorLamp() {
  const g = new THREE.Group()
  g.userData.dynamic = true
  g.add(boxMesh(0.44, 0.06, 0.44, MAT.metal, 0, 0.03, 0, 0.02))
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.85, 10), MAT.metal)
  pole.position.y = 0.95
  pole.castShadow = true
  g.add(pole)
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.22, 0.38, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf0e3cb, emissive: 0xffd79a, emissiveIntensity: 0.75, roughness: 0.8, side: THREE.DoubleSide }),
  )
  shade.position.y = 1.95
  g.add(shade)
  const bulb = new THREE.PointLight(0xffc98a, 6, 8, 2)
  bulb.position.y = 1.9
  g.add(bulb)
  return g
}

export function wallWash(width: number, height: number, x: number, y: number, z: number, rotY: number, color = 'rgba(255,214,160,0.22)') {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: radialGlow(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  m.position.set(x, y, z)
  m.rotation.y = rotY
  return m
}

export function glowDecal(x: number, z: number, size: number, color = 'rgba(255,201,138,0.42)') {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: radialGlow(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 0.02, z)
  m.renderOrder = 1
  return m
}

export function dustMotes(count: number) {
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * ROOM.halfX * 2
    pos[i * 3 + 1] = Math.random() * (ROOM.wallH - 0.4) + 0.2
    pos[i * 3 + 2] = (Math.random() - 0.5) * ROOM.halfZ * 2
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 3.2,
      map: radialGlow('rgba(255,230,190,1)'),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    }),
  )
  points.userData.dynamic = true
  return points
}

export function buildShell(world: World, quality: { shadowSize: number; highEnd: boolean }) {
  // ---- suelo
  const floorMat = new THREE.MeshStandardMaterial({
    map: woodFloor(8),
    roughnessMap: woodRoughness(8),
    roughness: 0.62,
    metalness: 0.06,
    color: 0xbfae9d,
  })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.halfX * 2, ROOM.halfZ * 2), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  world.add(floor)

  // Losa con canto visible: la sala es un diorama flotante, así el borde del
  // suelo se lee como una maqueta y no como un recorte contra el vacío.
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x1d222c, roughness: 0.85 })
  world.add(boxMesh(ROOM.halfX * 2 + 0.6, 0.8, ROOM.halfZ * 2 + 0.6, slabMat, 0, -0.42, 0, 0.06))
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 0.7 })
  world.add(boxMesh(ROOM.halfX * 2 + 0.7, 0.12, ROOM.halfZ * 2 + 0.7, trimMat, 0, -0.14, 0, 0.02))

  // Pretil perimetral: los muros cercanos se atenúan para no tapar la escena, y
  // este antepecho evita que el suelo termine en un corte seco contra el vacío.
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0x1f242e, roughness: 0.72 })
  const H = 1.05
  for (const sz of [-1, 1]) {
    world.add(boxMesh(ROOM.halfX * 2, H, 0.24, parapetMat, 0, H / 2, sz * (ROOM.halfZ - 0.12)))
    world.add(boxMesh(ROOM.halfX * 2, 0.05, 0.32, MAT.woodDark, 0, H, sz * (ROOM.halfZ - 0.12)))
  }
  for (const sx of [-1, 1]) {
    world.add(boxMesh(0.24, H, ROOM.halfZ * 2, parapetMat, sx * (ROOM.halfX - 0.12), H / 2, 0))
    world.add(boxMesh(0.32, 0.05, ROOM.halfZ * 2, MAT.woodDark, sx * (ROOM.halfX - 0.12), H, 0))
  }

  // ---- muros (se atenúan los que quedan entre cámara y escena)
  const wallTex = plasterWall(5)
  const wallDefs: { w: number; nx: number; nz: number; x: number; z: number; rotY: number }[] = [
    { w: ROOM.halfX * 2, nx: 0, nz: 1, x: 0, z: -ROOM.halfZ, rotY: 0 },
    { w: ROOM.halfX * 2, nx: 0, nz: -1, x: 0, z: ROOM.halfZ, rotY: Math.PI },
    { w: ROOM.halfZ * 2, nx: 1, nz: 0, x: -ROOM.halfX, z: 0, rotY: Math.PI / 2 },
    { w: ROOM.halfZ * 2, nx: -1, nz: 0, x: ROOM.halfX, z: 0, rotY: -Math.PI / 2 },
  ]
  for (const def of wallDefs) {
    const material = new THREE.MeshStandardMaterial({ map: wallTex.clone(), color: 0x9aa0ad, roughness: 0.95, transparent: true, opacity: 1 })
    material.map!.repeat.set(def.w / 6, ROOM.wallH / 6)
    material.map!.needsUpdate = true
    const m = new THREE.Mesh(new THREE.PlaneGeometry(def.w, ROOM.wallH), material)
    m.position.set(def.x, ROOM.wallH / 2, def.z)
    m.rotation.y = def.rotY
    m.receiveShadow = true
    world.add(m)

    const corniceMat = new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 0.75, transparent: true })
    const cornice = boxMesh(def.w, 0.3, 0.34, corniceMat, 0, 0, 0.17)
    cornice.position.set(def.x, ROOM.wallH - 0.2, def.z)
    cornice.rotation.y = def.rotY
    cornice.translateZ(0.17)
    world.add(cornice)

    world.walls.push({ meshes: [m, cornice], nx: def.nx, nz: def.nz })
  }

  // ---- ventanales en el muro norte (lado derecho)
  const windowGlass = new THREE.MeshBasicMaterial({ color: 0x3d5c86, toneMapped: false })
  for (const x of [4.6, 8.0]) {
    const frame = new THREE.Group()
    frame.position.set(x, 2.3, -ROOM.halfZ + 0.08)
    frame.add(boxMesh(2.2, 2.9, 0.14, MAT.dark, 0, 0, 0))
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 2.66), windowGlass)
    pane.position.z = 0.08
    frame.add(pane)
    frame.add(boxMesh(0.07, 2.7, 0.18, MAT.dark, 0, 0, 0.03))
    frame.add(boxMesh(2.0, 0.07, 0.18, MAT.dark, 0, 0, 0.03))
    world.add(frame)
    world.add(glowDecal(x, -ROOM.halfZ + 1.9, 5.5, 'rgba(140,175,235,0.16)'))
  }

  // ---- haces de luz desde los ventanales
  const shaft = shaftTexture()
  const dir = new THREE.Vector3(-0.34, -0.78, 0.53).normalize()
  for (const x of [4.6, 8.0]) {
    const len = 4.4
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.75, len, 14, 1, true),
      new THREE.MeshBasicMaterial({
        map: shaft, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.4,
      }),
    )
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    beam.position.set(x, 2.4, -ROOM.halfZ + 0.25).addScaledVector(dir, len / 2)
    beam.renderOrder = 3
    beam.userData.dynamic = true
    world.add(beam)
    world.tickers.push((t) => {
      ;(beam.material as THREE.MeshBasicMaterial).opacity = 0.34 + Math.sin(t * 0.5 + x) * 0.07
    })
  }

  // ---- reloj de pared: la aguja en movimiento es lo que delata que la sala está viva
  const clock = new THREE.Group()
  clock.position.set(-ROOM.halfX + 0.2, 3.15, 4.6)
  clock.rotation.y = Math.PI / 2
  clock.add(boxMesh(0.62, 0.62, 0.09, MAT.woodDark, 0, 0, 0, 0.28))
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), new THREE.MeshStandardMaterial({ color: 0xe9e6dd, roughness: 0.9 }))
  face.position.z = 0.05
  clock.add(face)
  const hourHand = boxMesh(0.03, 0.13, 0.012, MAT.dark, 0, 0.06, 0.06)
  const minHand = boxMesh(0.022, 0.19, 0.012, MAT.dark, 0, 0.09, 0.065)
  const secHand = boxMesh(0.012, 0.21, 0.012, new THREE.MeshStandardMaterial({ color: 0xa8463f, roughness: 0.5 }), 0, 0.1, 0.07)
  for (const h of [hourHand, minHand, secHand]) {
    const pivot = new THREE.Group()
    pivot.userData.dynamic = true
    pivot.add(h)
    clock.add(pivot)
  }
  clock.userData.dynamic = true
  world.add(clock)
  const [hp, mp, sp] = clock.children.filter((c) => c.type === 'Group') as THREE.Group[]
  world.tickers.push((t) => {
    sp.rotation.z = -t * (Math.PI / 30)
    mp.rotation.z = -t * (Math.PI / 1800)
    hp.rotation.z = -t * (Math.PI / 21600) - 1.1
  })

  const dust = dustMotes(quality.highEnd ? 220 : 110)
  world.add(dust)
  world.tickers.push((t) => {
    dust.rotation.y = t * 0.02
    dust.position.y = Math.sin(t * 0.25) * 0.18
  })

  // ---- iluminación base
  const hemi = new THREE.HemisphereLight(0x54658c, 0x201710, 0.78)
  world.add(hemi)

  const key = new THREE.DirectionalLight(0xfff0d8, 2.4)
  key.position.set(8, 13, -10)
  key.target.position.set(-1, 0, 1)
  key.castShadow = true
  key.shadow.mapSize.set(quality.shadowSize, quality.shadowSize)
  key.shadow.camera.left = -16
  key.shadow.camera.right = 16
  key.shadow.camera.top = 15
  key.shadow.camera.bottom = -15
  key.shadow.camera.near = 1
  key.shadow.camera.far = 60
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.028
  world.add(key)
  world.add(key.target)

  const fill = new THREE.DirectionalLight(0x8fb0e8, 0.55)
  fill.position.set(-10, 8, 9)
  world.add(fill)

  for (const [x, z] of [[-5, -2.5], [5.5, -1.5], [-3.5, 4.5], [6, 5]] as [number, number][]) {
    world.add(glowDecal(x, z, 7, 'rgba(255,201,138,0.13)'))
  }

  // ---- alfombra central del lobby
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.8),
    new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }),
  )
  rug.rotation.x = -Math.PI / 2
  rug.position.set(1.2, 0.015, 4.6)
  rug.receiveShadow = true
  world.add(rug)

  // sofá + mesa de centro del lobby
  const sofa = new THREE.Group()
  sofa.position.set(1.2, 0, 5.9)
  sofa.add(boxMesh(2.5, 0.42, 1.1, MAT.fabric, 0, 0.35, 0, 0.12))
  sofa.add(boxMesh(2.5, 0.7, 0.3, MAT.fabricLight, 0, 0.7, -0.45, 0.12))
  for (const sx of [-1.1, 1.1]) sofa.add(boxMesh(0.28, 0.48, 1.1, MAT.fabricLight, sx, 0.58, 0, 0.1))
  world.add(sofa)
  world.block(1.2, 5.9, 2.7, 1.3)

  const table = new THREE.Group()
  table.position.set(1.2, 0, 4.0)
  table.add(boxMesh(1.5, 0.09, 0.85, MAT.wood, 0, 0.44, 0, 0.03))
  for (const sx of [-0.6, 0.6]) for (const sz of [-0.3, 0.3]) table.add(boxMesh(0.07, 0.44, 0.07, MAT.metal, sx, 0.22, sz))
  table.add(boxMesh(0.42, 0.1, 0.3, MAT.goldGlow, 0.28, 0.53, 0, 0.02))
  world.add(table)
  world.block(1.2, 4.0, 1.6, 0.95)

  return { key }
}
