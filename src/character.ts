import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { plaidShirt, radialGlow } from './textures'

const PLAID = new THREE.MeshStandardMaterial({ map: plaidShirt(), roughness: 0.8 })
const JEANS = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.85 })
const JEANS_DARK = new THREE.MeshStandardMaterial({ color: 0x222c44, roughness: 0.88 })
const SKIN = new THREE.MeshStandardMaterial({ color: 0xb87c52, roughness: 0.6 })
const HAIR = new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.82 })
const SHOE = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.55 })
const GOLD = new THREE.MeshStandardMaterial({ color: 0xdcae63, roughness: 0.28, metalness: 0.8 })

function box(w: number, h: number, d: number, mat: THREE.Material, r = 0.03) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat)
  mesh.castShadow = true
  return mesh
}

function limb(parent: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material) {
  const joint = new THREE.Group()
  const mesh = box(w, h, d, mat, 0.045)
  mesh.position.y = -h / 2
  joint.add(mesh)
  parent.add(joint)
  return joint
}

/**
 * Humanoide construido íntegramente con primitivas y animado por procedimiento
 * (sin GLTF ni mocap): el ciclo de caminata se deriva de la distancia recorrida,
 * por eso los pies nunca patinan sobre el suelo.
 */
export class Character {
  readonly root = new THREE.Group()
  readonly radius = 0.34
  readonly height = 1.78

  private pelvis = new THREE.Group()
  private torso = new THREE.Group()
  private head = new THREE.Group()
  private shoulderL = new THREE.Group()
  private shoulderR = new THREE.Group()
  private elbowL!: THREE.Group
  private elbowR!: THREE.Group
  private hipL = new THREE.Group()
  private hipR = new THREE.Group()
  private kneeL!: THREE.Group
  private kneeR!: THREE.Group
  private footL!: THREE.Group
  private footR!: THREE.Group
  private shadow: THREE.Mesh

  private phase = 0
  private clock = 0
  private blend = 0

  constructor() {
    this.pelvis.position.y = 0.92
    this.root.add(this.pelvis)

    const hips = box(0.42, 0.22, 0.28, JEANS, 0.07)
    hips.position.y = -0.04
    this.pelvis.add(hips)

    this.torso.position.y = 0.06
    this.pelvis.add(this.torso)

    const chest = box(0.5, 0.56, 0.3, PLAID, 0.1)
    chest.position.y = 0.26
    this.torso.add(chest)

    // tapeta de botones: una franja fina más oscura al frente
    const placket = box(0.055, 0.5, 0.315, JEANS_DARK, 0.01)
    placket.position.set(0, 0.27, 0.005)
    this.torso.add(placket)

    // cabeza
    this.head.position.y = 0.58
    this.torso.add(this.head)
    const neck = box(0.14, 0.1, 0.14, SKIN, 0.04)
    neck.position.y = -0.03
    this.head.add(neck)
    const skull = box(0.29, 0.33, 0.28, SKIN, 0.1)
    skull.position.y = 0.16
    this.head.add(skull)
    const hair = box(0.31, 0.19, 0.31, HAIR, 0.1)
    hair.position.set(0, 0.26, -0.012)
    this.head.add(hair)
    const fringe = box(0.31, 0.1, 0.07, HAIR, 0.03)
    fringe.position.set(0.02, 0.2, 0.13)
    fringe.rotation.z = 0.12
    this.head.add(fringe)
    const sideburn = box(0.05, 0.14, 0.2, HAIR, 0.02)
    sideburn.position.set(-0.14, 0.13, -0.01)
    this.head.add(sideburn)
    const beard = box(0.13, 0.09, 0.08, HAIR, 0.03)
    beard.position.set(0, 0.02, 0.13)
    this.head.add(beard)
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshStandardMaterial({ color: 0x11131a, roughness: 0.25 }))
      eye.position.set(sx * 0.072, 0.15, 0.14)
      this.head.add(eye)
    }

    // brazos
    for (const side of [-1, 1] as const) {
      const shoulder = side < 0 ? this.shoulderL : this.shoulderR
      shoulder.position.set(side * 0.3, 0.44, 0)
      this.torso.add(shoulder)
      const upper = limb(shoulder, 0.15, 0.32, 0.16, PLAID)
      const elbow = new THREE.Group()
      elbow.position.y = -0.32
      upper.add(elbow)
      const fore = limb(elbow, 0.13, 0.28, 0.14, PLAID)
      const hand = box(0.12, 0.13, 0.12, SKIN, 0.05)
      hand.position.y = -0.34
      fore.add(hand)
      if (side < 0) {
        const watch = box(0.14, 0.05, 0.14, GOLD, 0.02)
        watch.position.y = -0.26
        fore.add(watch)
      }
      if (side < 0) this.elbowL = elbow
      else this.elbowR = elbow
    }

    // piernas
    for (const side of [-1, 1] as const) {
      const hip = side < 0 ? this.hipL : this.hipR
      hip.position.set(side * 0.12, -0.1, 0)
      this.pelvis.add(hip)
      const thigh = limb(hip, 0.19, 0.42, 0.2, JEANS)
      const knee = new THREE.Group()
      knee.position.y = -0.42
      thigh.add(knee)
      const shin = limb(knee, 0.16, 0.4, 0.17, JEANS_DARK)
      const foot = new THREE.Group()
      foot.position.y = -0.4
      shin.add(foot)
      const shoe = box(0.17, 0.09, 0.3, SHOE, 0.04)
      shoe.position.set(0, -0.04, 0.06)
      foot.add(shoe)
      if (side < 0) {
        this.kneeL = knee
        this.footL = foot
      } else {
        this.kneeR = knee
        this.footR = foot
      }
    }

    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({
        map: radialGlow('rgba(0,0,0,0.85)'),
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        opacity: 0.5,
      }),
    )
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.position.y = 0.012
    this.shadow.renderOrder = 1
    this.root.add(this.shadow)

    // El personaje usa sombra de contacto: así el mapa de sombras del sol se
    // renderiza una sola vez y no cuesta nada por frame.
    this.root.traverse((o) => {
      o.castShadow = false
      o.receiveShadow = false
    })
  }

  /** @param speed01 0 = quieto, 1 = a máxima velocidad. */
  update(dt: number, speed01: number) {
    this.clock += dt
    this.blend += (speed01 - this.blend) * Math.min(1, dt * 9)
    const w = this.blend
    this.phase += dt * (4.2 + w * 5.4) * Math.max(w, 0.0001)

    const p = this.phase
    const swing = w * 0.55
    const t = this.clock

    // Piernas. Rotación +X en la rodilla lleva la espinilla hacia atrás, que es
    // como flexiona una rodilla real; la flexión ocurre en la fase de vuelo
    // (pierna viajando de atrás hacia delante) y el pie la compensa en parte.
    this.hipL.rotation.x = Math.sin(p) * swing
    this.hipR.rotation.x = -Math.sin(p) * swing
    const flexL = Math.max(0, Math.sin(p - 0.7)) * 1.2 * w
    const flexR = Math.max(0, Math.sin(p - 0.7 + Math.PI)) * 1.2 * w
    this.kneeL.rotation.x = flexL
    this.kneeR.rotation.x = flexR
    this.footL.rotation.x = -flexL * 0.55 + 0.06 * w
    this.footR.rotation.x = -flexR * 0.55 + 0.06 * w

    // brazos: contrabalanceo + reposo relajado
    const idleArm = Math.sin(t * 1.4) * 0.035
    this.shoulderL.rotation.x = -Math.sin(p) * swing * 0.85 + idleArm
    this.shoulderR.rotation.x = Math.sin(p) * swing * 0.85 - idleArm
    this.shoulderL.rotation.z = 0.09 + w * 0.03
    this.shoulderR.rotation.z = -0.09 - w * 0.03
    this.elbowL.rotation.x = -(0.18 + Math.max(0, Math.sin(p)) * 0.5 * w)
    this.elbowR.rotation.x = -(0.18 + Math.max(0, -Math.sin(p)) * 0.5 * w)

    // torso, cadera y cabeza
    const breathe = Math.sin(t * 1.7) * 0.012 * (1 - w)
    this.pelvis.position.y = 0.92 + Math.abs(Math.sin(p)) * 0.055 * w + breathe
    this.pelvis.rotation.z = Math.sin(p) * 0.045 * w
    this.torso.rotation.y = -Math.sin(p) * 0.14 * w
    this.torso.rotation.x = w * 0.07
    this.head.rotation.y = Math.sin(p) * 0.09 * w + Math.sin(t * 0.55) * 0.22 * (1 - w)
    this.head.rotation.x = Math.sin(t * 0.9) * 0.03 * (1 - w) - w * 0.04

    this.shadow.scale.setScalar(1 - Math.abs(Math.sin(p)) * 0.08 * w)
  }
}
