import * as THREE from 'three'

const PITCH = THREE.MathUtils.degToRad(36)
const clamped = new THREE.Vector3()
const DIST = 48

export interface InputState {
  /** Dirección deseada en espacio de pantalla, ya normalizada. */
  x: number
  y: number
  /** Punto del suelo al que ir tras un clic/tap, o null. */
  goal: THREE.Vector3 | null
  interact: boolean
}

/**
 * Cámara isométrica (ortográfica) que sigue al personaje, con rotación en pasos
 * de 90°, zoom y tres esquemas de entrada: teclado, joystick táctil y clic al suelo.
 */
export class Controls {
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 160)
  readonly target = new THREE.Vector3()
  readonly input: InputState = { x: 0, y: 0, goal: null, interact: false }

  private yaw = Math.PI / 4
  private yawTarget = Math.PI / 4
  private view = 20
  private viewTarget = 20
  private keys = new Set<string>()
  private stickVec = { x: 0, y: 0 }
  private plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  private raycaster = new THREE.Raycaster()
  private width = 1
  private height = 1
  private dragging = false
  private dragId = -1
  private dragMoved = false
  private dragStart = { x: 0, y: 0, yaw: 0 }
  private pinch = 0
  /** Margen que la cámara no rebasa, para no encuadrar el vacío tras los muros. */
  bounds = { x: Infinity, z: Infinity }
  /** Mientras se examina una pieza los controles del mundo no responden. */
  locked = false

  constructor(private canvas: HTMLCanvasElement, touch: boolean) {
    this.viewTarget = this.view = touch ? 14 : 16
    this.camera.position.set(0, 10, 10)
    this.bindKeyboard()
    this.bindPointer()
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.applyFrustum()
  }

  private applyFrustum() {
    const aspect = this.width / this.height
    // El encuadre se ajusta a la forma de la ventana: en vertical se ensancha
    // (si no sólo se ve la columna del personaje) y en pantallas muy anchas se
    // limita el ancho (si no el personaje queda diminuto y sobra fondo).
    let halfH = (this.view / 2) * Math.max(1, 0.75 / aspect)
    let halfW = halfH * aspect
    const maxHalfW = (this.view / 2) * 2.0
    if (halfW > maxHalfW) {
      halfW = maxHalfW
      halfH = halfW / aspect
    }
    this.camera.left = -halfW
    this.camera.right = halfW
    this.camera.top = halfH
    this.camera.bottom = -halfH
    this.camera.updateProjectionMatrix()
  }

  rotate(step: number) {
    this.yawTarget += step * (Math.PI / 2)
  }

  zoom(delta: number) {
    this.viewTarget = THREE.MathUtils.clamp(this.viewTarget + delta, 9, 30)
  }

  /** Vector unitario en el plano del suelo hacia donde "adelante" apunta en pantalla. */
  forward(out = new THREE.Vector3()) {
    return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw))
  }

  right(out = new THREE.Vector3()) {
    return out.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw))
  }

  update(dt: number, follow: THREE.Vector3) {
    if (this.locked) {
      this.keys.clear()
      this.stickVec.x = 0
      this.stickVec.y = 0
    }
    const kx = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0)
    const ky = (this.keys.has('w') ? 1 : 0) - (this.keys.has('s') ? 1 : 0)
    let x = kx + this.stickVec.x
    let y = ky + this.stickVec.y
    const len = Math.hypot(x, y)
    if (len > 1) {
      x /= len
      y /= len
    }
    this.input.x = x
    this.input.y = y
    if (len > 0.05) this.input.goal = null

    this.yaw += (this.yawTarget - this.yaw) * Math.min(1, dt * 7)
    if (Math.abs(this.viewTarget - this.view) > 0.001) {
      this.view += (this.viewTarget - this.view) * Math.min(1, dt * 8)
      this.applyFrustum()
    }

    clamped.set(
      THREE.MathUtils.clamp(follow.x, -this.bounds.x, this.bounds.x),
      follow.y,
      THREE.MathUtils.clamp(follow.z, -this.bounds.z, this.bounds.z),
    )
    // El encuadre manda, pero nunca por encima de mantener al personaje a la
    // vista: en pantallas estrechas los límites lo dejarían fuera de cuadro.
    const halfW = this.camera.right
    const halfGround = Math.min(halfW, this.camera.top / Math.sin(PITCH)) * 0.5
    clamped.x = THREE.MathUtils.clamp(clamped.x, follow.x - halfGround, follow.x + halfGround)
    clamped.z = THREE.MathUtils.clamp(clamped.z, follow.z - halfGround, follow.z + halfGround)
    this.target.lerp(clamped, Math.min(1, dt * 5))
    const cos = Math.cos(PITCH)
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * cos * DIST,
      this.target.y + Math.sin(PITCH) * DIST,
      this.target.z + Math.cos(this.yaw) * cos * DIST,
    )
    this.camera.lookAt(this.target)
  }

  private bindKeyboard() {
    const map: Record<string, string> = {
      arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd',
      w: 'w', a: 'a', s: 's', d: 'd',
    }
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase()
      if (map[k]) {
        this.keys.add(map[k])
        e.preventDefault()
      }
      if (k === 'e' || k === ' ' || k === 'enter') this.input.interact = true
      if (k === 'q') this.rotate(1)
      if (k === 'r') this.rotate(-1)
      if (k === '+' || k === '=') this.zoom(-3)
      if (k === '-') this.zoom(3)
    })
    window.addEventListener('keyup', (e) => {
      const k = map[e.key.toLowerCase()]
      if (k) this.keys.delete(k)
    })
    window.addEventListener('blur', () => this.keys.clear())
  }

  private bindPointer() {
    const active = new Map<number, { x: number; y: number }>()

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.locked) return
      active.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (active.size === 1) {
        this.dragging = true
        this.dragId = e.pointerId
        this.dragMoved = false
        this.dragStart = { x: e.clientX, y: e.clientY, yaw: this.yawTarget }
        this.canvas.setPointerCapture(e.pointerId)
      } else if (active.size === 2) {
        this.dragging = false
        const [a, b] = [...active.values()]
        this.pinch = Math.hypot(a.x - b.x, a.y - b.y)
      }
    })

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.locked || !active.has(e.pointerId)) return
      active.set(e.pointerId, { x: e.clientX, y: e.clientY })

      if (active.size === 2) {
        const [a, b] = [...active.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (this.pinch > 0) this.zoom((this.pinch - d) * 0.05)
        this.pinch = d
        return
      }
      if (!this.dragging || e.pointerId !== this.dragId) return
      const dx = e.clientX - this.dragStart.x
      if (!this.dragMoved && Math.hypot(dx, e.clientY - this.dragStart.y) > 14) this.dragMoved = true
      if (this.dragMoved) this.yawTarget = this.dragStart.yaw + dx * 0.006
    })

    const end = (e: PointerEvent) => {
      const wasDrag = this.dragMoved
      active.delete(e.pointerId)
      if (active.size < 2) this.pinch = 0
      if (e.pointerId !== this.dragId) return
      this.dragging = false
      if (!wasDrag) this.pickGoal(e.clientX, e.clientY)
    }
    this.canvas.addEventListener('pointerup', end)
    this.canvas.addEventListener('pointercancel', (e) => {
      active.delete(e.pointerId)
      this.dragging = false
    })

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.zoom(Math.sign(e.deltaY) * 1.6)
    }, { passive: false })
  }

  private pickGoal(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(ndc, this.camera)
    const hit = new THREE.Vector3()
    if (this.raycaster.ray.intersectPlane(this.plane, hit)) this.input.goal = hit
  }

  /** Conecta el joystick virtual del HUD. */
  bindStick(el: HTMLElement) {
    const knob = el.querySelector('i') as HTMLElement
    const radius = 42
    let id = -1

    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const rect = el.getBoundingClientRect()
      let dx = e.clientX - (rect.left + rect.width / 2)
      let dy = e.clientY - (rect.top + rect.height / 2)
      const len = Math.hypot(dx, dy)
      if (len > radius) {
        dx = (dx / len) * radius
        dy = (dy / len) * radius
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`
      this.stickVec.x = dx / radius
      this.stickVec.y = -dy / radius
    }

    el.addEventListener('pointerdown', (e) => {
      id = e.pointerId
      el.setPointerCapture(e.pointerId)
      move(e)
      e.stopPropagation()
    })
    el.addEventListener('pointermove', move)
    const release = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      knob.style.transform = ''
      this.stickVec.x = 0
      this.stickVec.y = 0
    }
    el.addEventListener('pointerup', release)
    el.addEventListener('pointercancel', release)
  }
}
