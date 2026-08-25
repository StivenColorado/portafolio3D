import * as THREE from 'three'
import { EXPERIENCE, PROFILE, PROJECTS, SKILL_TOTEMS, thumb } from './data'
import { BOOK_MATS, MAT, ROOM, World, boxMesh, floorLamp, framedArt, panel, plant, wallWash } from './room'
import { loadImageTexture, radialGlow, rugTexture, textPanel } from './textures'

const INK = 'rgba(11,14,20,0.94)'
const GOLD = 'rgba(224,178,106,0.85)'

function signBoard(title: string, subtitle: string, width = 2.6) {
  const tex = textPanel({
    width: 768,
    height: 220,
    vcenter: true,
    padding: 46,
    radius: 22,
    bg: INK,
    border: GOLD,
    lines: [
      { text: title, size: 74, color: '#f2f4f8', align: 'center', gap: 6 },
      { text: subtitle, size: 30, color: '#e0b26a', align: 'center', font: '500 30px ui-monospace, monospace' },
    ],
  })
  return panel(width, width * (220 / 768), tex, 0, 0, 0)
}

/* ------------------------------------------------------------------ */
/* 1 · EXPERIENCIA — línea de tiempo sobre el muro norte                */
/* ------------------------------------------------------------------ */
export function buildExperience(world: World) {
  const z = -ROOM.halfZ + 0.14
  const fromX = -9.1
  const toX = -1.7
  const railY = 2.3

  world.add(wallWash(11, 5.5, (fromX + toX) / 2, 2.5, z + 0.01, 0))

  const rail = boxMesh(toX - fromX, 0.045, 0.045, MAT.goldGlow, (fromX + toX) / 2, railY, z)
  world.add(rail)

  const step = (toX - fromX) / (EXPERIENCE.length - 1)
  EXPERIENCE.forEach((item, i) => {
    const x = fromX + i * step
    const up = i % 2 === 0
    const y = railY + (up ? 0.75 : -0.75)

    const tex = textPanel({
      width: 512,
      height: 300,
      vcenter: true,
      padding: 30,
      radius: 16,
      bg: 'rgba(16,20,28,0.94)',
      border: 'rgba(224,178,106,0.55)',
      lines: [
        { text: item.date, size: 27, color: '#e0b26a', font: '600 27px ui-monospace, monospace', gap: 12 },
        { text: item.company, size: 40, color: '#f2f4f8', gap: 8 },
        { text: item.role, size: 26, color: '#9aa1b1', font: '500 26px "Segoe UI", sans-serif' },
      ],
    })
    world.add(panel(1.34, 0.79, tex, x, y, z + 0.02))
    world.add(boxMesh(0.028, 0.36, 0.028, MAT.goldGlow, x, railY + (up ? 0.2 : -0.2), z))
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), MAT.goldGlow)
    dot.position.set(x, railY, z + 0.03)
    world.add(dot)
  })

  const title = signBoard('EXPERIENCIA', `${EXPERIENCE.length} etapas · 2021 → hoy`, 2.7)
  title.position.set(-5.4, 3.62, z)
  world.add(title)

  const credenza = new THREE.Group()
  credenza.position.set(-5.4, 0, -ROOM.halfZ + 0.5)
  credenza.add(boxMesh(7.4, 0.66, 0.75, MAT.woodDark, 0, 0.35, 0, 0.05))
  credenza.add(boxMesh(7.6, 0.07, 0.85, MAT.wood, 0, 0.72, 0, 0.02))
  for (let i = -2; i <= 2; i++) credenza.add(boxMesh(0.44, 0.03, 0.03, MAT.gold, i * 1.4, 0.38, 0.39))
  // pila de libros y objetos: la superficie vacía es lo que hace que un cuarto parezca muerto
  let bx = -3.3
  for (let i = 0; i < 6; i++) {
    const w = 0.08 + Math.random() * 0.06
    const h = 0.3 + Math.random() * 0.14
    credenza.add(boxMesh(w, h, 0.24, BOOK_MATS[i % BOOK_MATS.length], bx, 0.76 + h / 2, 0, 0.01))
    bx += w + 0.012
  }
  credenza.add(boxMesh(0.34, 0.22, 0.34, MAT.metal, 2.6, 0.86, 0, 0.06))
  world.add(credenza)
  world.block(-5.4, -ROOM.halfZ + 0.5, 7.6, 0.9)

  for (const x of [-9.4, -1.3]) {
    const lamp = floorLamp()
    lamp.position.set(x, 0, -ROOM.halfZ + 0.95)
    world.add(lamp)
    world.fadeables.push(lamp)
    world.block(x, -ROOM.halfZ + 0.95, 0.6, 0.6)
  }

  const hs = world.hotspot('experiencia', 'Experiencia', 'Trayectoria laboral', -5.4, -4.9, 2.5)
  const current = EXPERIENCE[0]
  const plaque = new THREE.Group()
  plaque.add(boxMesh(1.7, 1.1, 0.07, MAT.gold, 0, 0, 0, 0.04))
  plaque.add(panel(1.56, 0.96, textPanel({
    width: 700,
    height: 430,
    vcenter: true,
    padding: 44,
    radius: 10,
    bg: 'rgba(16,20,28,0.98)',
    lines: [
      { text: current.date, size: 30, color: '#e0b26a', font: '600 30px ui-monospace, monospace', gap: 16 },
      { text: current.company, size: 50, color: '#f2f4f8', gap: 10 },
      { text: current.role, size: 30, color: '#9aa1b1', font: '500 30px "Segoe UI", sans-serif', gap: 20 },
      { text: `${EXPERIENCE.length} etapas desde 2021`, size: 26, color: '#c3c9d5', font: '400 26px "Segoe UI", sans-serif' },
    ],
  }), 0, 0, 0.037))
  plaque.add(boxMesh(1.56, 0.96, 0.03, MAT.dark, 0, 0, 0.02))
  hs.item = plaque
}

/* ------------------------------------------------------------------ */
/* 2 · PROYECTOS — galería en el muro oeste                             */
/* ------------------------------------------------------------------ */
export function buildProjects(world: World) {
  const x = -ROOM.halfX + 0.16
  const featured = PROJECTS.slice(0, 4)
  const fromZ = -4.5
  const step = 2.65

  world.add(wallWash(11, 5.5, x + 0.01, 2.5, -0.5, Math.PI / 2))

  featured.forEach((project, i) => {
    const z = fromZ + i * step
    const art = framedArt(2.05, 1.3, loadImageTexture(thumb(project.images[0])))
    art.position.set(x + 0.06, 2.2, z)
    art.rotation.y = Math.PI / 2
    world.add(art)

    const capTex = textPanel({
      width: 512,
      height: 110,
      vcenter: true,
      padding: 20,
      lines: [{ text: project.title, size: 44, color: '#e0b26a', align: 'center', font: '600 44px "Segoe UI", sans-serif' }],
    })
    world.add(panel(2.05, 0.45, capTex, x + 0.09, 1.3, z, Math.PI / 2))
  })

  const title = signBoard('PROYECTOS', `${PROJECTS.length} trabajos seleccionados`, 2.7)
  title.position.set(x + 0.06, 3.62, -0.5)
  title.rotation.y = Math.PI / 2
  world.add(title)

  const bench = new THREE.Group()
  bench.position.set(-8.4, 0, -0.5)
  bench.add(boxMesh(0.8, 0.15, 2.6, MAT.fabricLight, 0, 0.45, 0, 0.06))
  for (const sz of [-1.05, 1.05]) bench.add(boxMesh(0.62, 0.36, 0.11, MAT.metal, 0, 0.18, sz))
  world.add(bench)
  world.block(-8.4, -0.5, 0.9, 2.8)

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7.2), new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }))
  rug.rotation.x = -Math.PI / 2
  rug.position.set(-8.5, 0.014, -0.5)
  rug.receiveShadow = true
  world.add(rug)

  const p = plant(1.05)
  p.position.set(-9.2, 0, -6.3)
  world.add(p)
  world.block(-9.2, -6.3, 0.7, 0.7)
  world.sway.push(p)

  const hs = world.hotspot('proyectos', 'Proyectos', 'Galería de trabajos', -7.2, -0.5, 2.5)
  hs.item = framedArt(2.05, 1.3, loadImageTexture(thumb(PROJECTS[0].images[0])))
}

/* ------------------------------------------------------------------ */
/* 3 · SKILLS — isla con monolitos flotantes                            */
/* ------------------------------------------------------------------ */
export function buildSkills(world: World) {
  const cx = 6.3
  const cz = 2.6

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2.75, 44),
    new THREE.MeshStandardMaterial({ color: 0x232a36, roughness: 0.4, metalness: 0.3 }),
  )
  disc.rotation.x = -Math.PI / 2
  disc.position.set(cx, 0.018, cz)
  disc.receiveShadow = true
  world.add(disc)

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 2.75, 56),
    new THREE.MeshBasicMaterial({ color: 0xe0b26a, transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.set(cx, 0.024, cz)
  world.add(ring)

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.32, 1.3, 18),
    new THREE.MeshStandardMaterial({ color: 0x1b212c, roughness: 0.3, metalness: 0.6, emissive: 0x2a3550, emissiveIntensity: 0.8 }),
  )
  pillar.position.set(cx, 0.65, cz)
  pillar.castShadow = true
  world.add(pillar)
  world.block(cx, cz, 0.8, 0.8)

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({ color: 0xe0b26a, emissive: 0xe0b26a, emissiveIntensity: 2.2, roughness: 0.2, metalness: 0.6 }),
  )
  core.position.set(cx, 2.0, cz)
  core.userData.dynamic = true
  core.castShadow = false
  world.add(core)
  const coreLight = new THREE.PointLight(0xe0b26a, 9, 9, 2)
  coreLight.position.copy(core.position)
  world.add(coreLight)

  const orbit = new THREE.Group()
  orbit.userData.dynamic = true
  orbit.position.set(cx, 0, cz)
  world.add(orbit)

  const totems: THREE.Object3D[] = []
  SKILL_TOTEMS.forEach((skill, i) => {
    const a = (i / SKILL_TOTEMS.length) * Math.PI * 2
    const holder = new THREE.Group()
    holder.position.set(Math.cos(a) * 2.05, 1.75, Math.sin(a) * 2.05)

    const tex = textPanel({
      width: 420,
      height: 170,
      vcenter: true,
      padding: 26,
      radius: 18,
      bg: 'rgba(13,17,24,0.95)',
      border: GOLD,
      lines: [{ text: skill, size: 52, color: '#f2f4f8', align: 'center' }],
    })
    for (const side of [0, Math.PI]) holder.add(panel(0.95, 0.39, tex, 0, 0, side === 0 ? 0.032 : -0.032, side))
    holder.add(boxMesh(0.95, 0.39, 0.055, new THREE.MeshStandardMaterial({ color: 0x0e1118, roughness: 0.4, metalness: 0.4 }), 0, 0, 0, 0.03))
    holder.traverse((o) => { o.castShadow = false })
    orbit.add(holder)
    totems.push(holder)
  })

  world.tickers.push((t, dt) => {
    orbit.rotation.y += dt * 0.2
    core.rotation.y += dt * 0.5
    core.rotation.x += dt * 0.22
    core.position.y = 2.0 + Math.sin(t * 1.3) * 0.08
    coreLight.position.y = core.position.y
    coreLight.intensity = 9 + Math.sin(t * 2.1) * 1.6
    totems.forEach((totem, i) => {
      totem.position.y = 1.75 + Math.sin(t * 1.1 + i) * 0.14
      totem.rotation.y = -orbit.rotation.y
    })
  })

  const hs = world.hotspot('skills', 'Skills', 'Stack tecnológico', cx, cz, 2.7, 2.85)
  const gem = new THREE.Group()
  const gemCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 1),
    new THREE.MeshStandardMaterial({ color: 0xe0b26a, emissive: 0xe0b26a, emissiveIntensity: 1.4, roughness: 0.18, metalness: 0.7 }),
  )
  gem.add(gemCore)
  for (const [ax, ay, az] of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]] as [number, number, number][]) {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.022, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0x8fb0e8, emissive: 0x4a6ea8, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.6 }),
    )
    halo.rotation.set(ax, ay, az)
    gem.add(halo)
  }
  hs.item = gem
}

/* ------------------------------------------------------------------ */
/* 4 · SOBRE MÍ — escritorio bajo los ventanales                        */
/* ------------------------------------------------------------------ */
export function buildAbout(world: World) {
  const z = -ROOM.halfZ + 0.95
  const cx = 6.3

  const desk = new THREE.Group()
  desk.position.set(cx, 0, z)
  desk.add(boxMesh(3.4, 0.09, 1.3, MAT.wood, 0, 0.74, 0, 0.02))
  for (const [sx, sz] of [[-1.55, -0.5], [-1.55, 0.5], [1.55, -0.5], [1.55, 0.5]] as [number, number][]) {
    desk.add(boxMesh(0.07, 0.74, 0.07, MAT.metal, sx, 0.37, sz))
  }
  desk.add(boxMesh(0.95, 0.52, 1.05, MAT.woodDark, -1.05, 0.4, 0, 0.03))
  world.add(desk)
  world.block(cx, z, 3.6, 1.5)

  const screenTex = textPanel({
    width: 1024,
    height: 620,
    padding: 60,
    radius: 10,
    bg: 'rgba(10,13,19,1)',
    lines: [
      { text: '// sobre mí', size: 34, color: '#e0b26a', font: '600 34px ui-monospace, monospace', gap: 20 },
      { text: PROFILE.name, size: 72, color: '#f2f4f8', gap: 8 },
      { text: PROFILE.role, size: 36, color: '#9aa1b1', font: '500 36px "Segoe UI", sans-serif', gap: 30 },
      { text: 'Arquitectura limpia · DDD · Hexagonal · APIs REST seguras · React · Python · Node.js', size: 29, color: '#c3c9d5', font: '400 29px "Segoe UI", sans-serif' },
    ],
  })
  const monitor = new THREE.Group()
  monitor.position.set(cx - 0.35, 1.26, z - 0.32)
  monitor.add(boxMesh(1.85, 1.12, 0.07, MAT.dark, 0, 0, 0, 0.03))
  monitor.add(panel(1.72, 1.0, screenTex, 0, 0, 0.041))
  monitor.add(boxMesh(0.13, 0.44, 0.13, MAT.metal, 0, -0.78, 0))
  monitor.add(boxMesh(0.62, 0.05, 0.28, MAT.metal, 0, -0.99, 0, 0.02))
  monitor.rotation.y = 0.1
  world.add(monitor)

  world.add(boxMesh(1.0, 0.04, 0.36, MAT.dark, cx - 0.35, 0.8, z + 0.3, 0.015))
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xe0b26a, roughness: 0.35 }))
  mug.position.set(cx + 0.9, 0.87, z + 0.35)
  mug.castShadow = true
  world.add(mug)

  const chair = new THREE.Group()
  chair.position.set(cx - 0.25, 0, z + 1.25)
  chair.add(boxMesh(0.58, 0.12, 0.56, MAT.fabric, 0, 0.48, 0, 0.06))
  chair.add(boxMesh(0.56, 0.72, 0.11, MAT.fabric, 0, 0.87, -0.26, 0.07))
  chair.add(boxMesh(0.1, 0.42, 0.1, MAT.metal, 0, 0.23, 0))
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    chair.add(boxMesh(0.36, 0.06, 0.08, MAT.metal, Math.cos(a) * 0.17, 0.05, Math.sin(a) * 0.17).rotateY(-a) as THREE.Mesh)
  }
  chair.rotation.y = Math.PI
  world.add(chair)
  world.block(cx - 0.25, z + 1.25, 0.85, 0.85)

  const portrait = framedArt(1.15, 1.5, loadImageTexture(PROFILE.photoThumb))
  portrait.position.set(1.5, 2.45, -ROOM.halfZ + 0.14)
  world.add(portrait)

  const bioTex = textPanel({
    width: 560,
    height: 260,
    vcenter: true,
    padding: 30,
    radius: 14,
    bg: 'rgba(16,20,28,0.9)',
    border: 'rgba(224,178,106,0.4)',
    lines: [
      { text: 'Full Stack · Colombia', size: 30, color: '#e0b26a', font: '600 30px ui-monospace, monospace', gap: 12 },
      { text: 'Arquitecturas limpias, APIs seguras y frontends rápidos.', size: 29, color: '#c3c9d5', font: '400 29px "Segoe UI", sans-serif' },
    ],
  })
  world.add(panel(1.3, 0.6, bioTex, 1.5, 1.3, -ROOM.halfZ + 0.15))

  const shelf = new THREE.Group()
  shelf.position.set(ROOM.halfX - 0.35, 0, -3.0)
  shelf.rotation.y = -Math.PI / 2
  shelf.add(boxMesh(2.6, 0.08, 0.55, MAT.wood, 0, 1.4, 0))
  shelf.add(boxMesh(2.6, 0.08, 0.55, MAT.wood, 0, 2.15, 0))
  shelf.add(boxMesh(0.08, 2.2, 0.55, MAT.woodDark, -1.3, 1.3, 0))
  shelf.add(boxMesh(0.08, 2.2, 0.55, MAT.woodDark, 1.3, 1.3, 0))
  for (let s = 0; s < 2; s++) {
    let bx = -1.15
    while (bx < 1.05) {
      const w = 0.09 + Math.random() * 0.07
      const h = 0.36 + Math.random() * 0.2
      shelf.add(boxMesh(w, h, 0.3, BOOK_MATS[Math.floor(Math.random() * BOOK_MATS.length)], bx + w / 2, 1.44 + s * 0.75 + h / 2, 0, 0.01))
      bx += w + 0.015
    }
  }
  world.add(shelf)
  world.block(ROOM.halfX - 0.35, -3.0, 0.7, 2.8)

  const p = plant(1.1)
  p.position.set(ROOM.halfX - 0.9, 0, -6.4)
  world.add(p)
  world.block(ROOM.halfX - 0.9, -6.4, 0.7, 0.7)
  world.sway.push(p)

  const title = signBoard('SOBRE MÍ', 'Perfil y stack', 2.4)
  title.position.set(cx, 3.62, -ROOM.halfZ + 0.16)
  world.add(title)

  const hs = world.hotspot('sobre-mi', 'Sobre mí', 'Perfil profesional', cx, z + 3.0, 2.5, 2.15)
  const held = new THREE.Group()
  held.add(framedArt(1.15, 1.5, loadImageTexture(PROFILE.photoThumb)))
  const nameplate = new THREE.Group()
  nameplate.position.set(0, -0.9, 0.04)
  nameplate.add(boxMesh(1.1, 0.3, 0.05, MAT.gold, 0, 0, 0, 0.03))
  nameplate.add(panel(1.0, 0.24, textPanel({
    width: 640,
    height: 150,
    vcenter: true,
    padding: 20,
    bg: 'rgba(16,20,28,0.98)',
    lines: [{ text: `${PROFILE.name} · ${PROFILE.role}`, size: 34, color: '#e0b26a', align: 'center', font: '600 34px "Segoe UI", sans-serif' }],
  }), 0, 0, 0.027))
  held.add(nameplate)
  hs.item = held
}

/* ------------------------------------------------------------------ */
/* 5 · CONTACTO — escritorio de correspondencia                         */
/* ------------------------------------------------------------------ */

/** Carta manuscrita: es también la pieza que se examina al interactuar. */
export function letterItem() {
  const g = new THREE.Group()

  const envelope = boxMesh(1.0, 0.68, 0.012, new THREE.MeshStandardMaterial({ color: 0xd9cdb4, roughness: 0.92 }), 0, 0, -0.012, 0.01)
  const flap = boxMesh(1.0, 0.3, 0.01, new THREE.MeshStandardMaterial({ color: 0xcbbea3, roughness: 0.92 }), 0, 0.19, -0.006, 0.01)
  g.add(envelope, flap)

  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.018, 16),
    new THREE.MeshStandardMaterial({ color: 0x8f2f2c, roughness: 0.45 }),
  )
  seal.rotation.x = Math.PI / 2
  seal.position.set(0, 0.04, 0.002)
  g.add(seal)

  const paperTex = textPanel({
    width: 620,
    height: 800,
    padding: 58,
    bg: '#efe7d4',
    lines: [
      { text: 'Hablemos', size: 62, color: '#26355c', font: '600 62px "Segoe UI", sans-serif', gap: 26 },
      { text: 'Cuéntame qué quieres construir y te respondo directo a tu bandeja.', size: 30, color: '#3a3730', font: '400 30px "Segoe UI", sans-serif', gap: 30 },
      { text: PROFILE.email, size: 30, color: '#8f2f2c', font: '600 30px ui-monospace, monospace', gap: 18 },
      { text: 'github.com/StivenColorado', size: 24, color: '#4a5568', font: '400 24px ui-monospace, monospace', gap: 8 },
      { text: 'linkedin.com/in/stiven-colorado', size: 24, color: '#4a5568', font: '400 24px ui-monospace, monospace', gap: 40 },
      { text: '— Stiven', size: 34, color: '#26355c', font: '600 34px "Segoe UI", sans-serif' },
    ],
  })
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 1.0),
    new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.95 }),
  )
  paper.position.set(0.16, 0.3, 0.02)
  paper.rotation.z = -0.09
  paper.castShadow = true
  g.add(paper)
  const paperBack = boxMesh(0.78, 1.0, 0.006, new THREE.MeshStandardMaterial({ color: 0xe7dfcc, roughness: 0.95 }), 0.16, 0.3, 0.016, 0)
  paperBack.rotation.z = -0.09
  g.add(paperBack)

  return g
}

export function buildContact(world: World) {
  const cx = -4.0
  const cz = 4.2
  const island = new THREE.Group()
  island.position.set(cx, 0, cz)
  island.rotation.y = Math.PI / 4 // el frente mira a la esquina desde la que entra la cámara
  world.add(island)

  // escritorio de madera con patas torneadas
  const desk = new THREE.Group()
  island.add(desk)
  desk.add(boxMesh(2.4, 0.08, 1.1, MAT.wood, 0, 0.76, 0, 0.02))
  desk.add(boxMesh(2.2, 0.16, 0.9, MAT.woodDark, 0, 0.65, 0, 0.02))
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.72, 10), MAT.woodDark)
      leg.position.set(sx, 0.36, sz)
      leg.castShadow = true
      desk.add(leg)
    }
  }
  desk.add(boxMesh(2.24, 0.035, 0.035, MAT.gold, 0, 0.6, 0.46))

  // lámpara de banquero: verde y latón, la pieza que da el aire elegante
  const lamp = new THREE.Group()
  lamp.position.set(-0.82, 0.8, -0.16)
  lamp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.035, 16), MAT.gold))
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 10), MAT.gold)
  stem.position.y = 0.19
  lamp.add(stem)
  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x2f6a4a, emissive: 0x1d4f34, emissiveIntensity: 0.5, roughness: 0.35, side: THREE.DoubleSide }),
  )
  shade.position.y = 0.4
  lamp.add(shade)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe6bb, toneMapped: false }))
  bulb.position.y = 0.34
  lamp.add(bulb)
  const lampLight = new THREE.PointLight(0xffd6a0, 5.5, 5, 2)
  lampLight.position.y = 0.26
  lamp.add(lampLight)
  island.add(lamp)
  world.tickers.push((t) => {
    lampLight.intensity = 5.5 + Math.sin(t * 3.1) * 0.25
  })

  // la carta sobre la mesa
  const letter = letterItem()
  letter.scale.setScalar(0.78)
  letter.position.set(0.18, 0.805, 0.08)
  letter.rotation.set(-Math.PI / 2, 0, 0.22)
  island.add(letter)

  // pluma y tintero
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.34, 8), MAT.dark)
  pen.position.set(0.85, 0.83, 0.3)
  pen.rotation.set(Math.PI / 2, 0, 0.5)
  island.add(pen)
  island.add(boxMesh(0.03, 0.05, 0.03, MAT.gold, 0.98, 0.83, 0.38, 0.01))
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.11, 12), new THREE.MeshStandardMaterial({ color: 0x16202f, roughness: 0.25, metalness: 0.2 }))
  inkwell.position.set(0.95, 0.855, -0.05)
  inkwell.castShadow = true
  island.add(inkwell)

  // placa de latón en el faldón del escritorio: informa sin tapar la mesa
  const plateTex = textPanel({
    width: 700,
    height: 150,
    vcenter: true,
    padding: 22,
    lines: [{ text: `CONTACTO · ${PROFILE.email}`, size: 44, color: '#1c1608', align: 'center', font: '700 44px ui-monospace, monospace' }],
  })
  island.add(boxMesh(1.7, 0.22, 0.03, MAT.gold, 0, 0.66, 0.455, 0.01))
  island.add(panel(1.62, 0.18, plateTex, 0, 0.66, 0.472))

  // silla del otro lado del escritorio
  const chair = new THREE.Group()
  chair.position.set(0, 0, -1.05)
  chair.add(boxMesh(0.52, 0.1, 0.5, MAT.fabricLight, 0, 0.45, 0, 0.05))
  chair.add(boxMesh(0.5, 0.62, 0.09, MAT.woodDark, 0, 0.78, -0.22, 0.05))
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) chair.add(boxMesh(0.055, 0.45, 0.055, MAT.woodDark, sx, 0.22, sz))
  island.add(chair)

  const keyTex = textPanel({
    width: 300,
    height: 300,
    vcenter: true,
    padding: 24,
    radius: 18,
    bg: 'rgba(12,15,22,0.95)',
    border: GOLD,
    lines: [{ text: 'E', size: 150, color: '#e0b26a', align: 'center' }],
  })
  island.add(panel(0.4, 0.4, keyTex, 1.02, 1.12, 0.42))

  const p = plant(0.95)
  p.position.set(-1.65, 0, -0.35)
  island.add(p)
  world.sway.push(p)

  world.block(cx, cz, 2.9, 2.9)

  const spot = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ map: radialGlow('rgba(255,217,163,0.22)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  spot.rotation.x = -Math.PI / 2
  spot.position.set(cx, 0.016, cz)
  world.add(spot)

  const d = 2.3 / Math.SQRT2
  const hs = world.hotspot('contacto', 'Contacto', 'Escríbeme', cx + d, cz + d, 2.3, 1.75)
  hs.item = letterItem()
}
