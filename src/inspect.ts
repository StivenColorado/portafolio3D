import * as THREE from 'three'

/**
 * Modo "examinar objeto": el mundo se oscurece y la pieza flota delante de la
 * cámara para girarla con el ratón o el dedo, como al mirar una carta en un
 * survival horror. Se dibuja en una escena aparte, encima de la principal.
 */
export class Inspector {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30)
  private pivot = new THREE.Group()
  private holder: THREE.Object3D | null = null
  private maxSize = 1
  private backdrop: THREE.Mesh
  active = false

  private dragging = false
  private dragId = -1
  private last = { x: 0, y: 0 }
  private spin = { x: 0, y: 0 }
  private appear = 0
  private clock = 0

  constructor(canvas: HTMLCanvasElement, environment: THREE.Texture | null) {
    this.camera.position.set(0, 0, 3.4)
    this.scene.environment = environment
    this.scene.environmentIntensity = 0.5

    const key = new THREE.DirectionalLight(0xfff2e0, 3.2)
    key.position.set(2.5, 3, 4)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight(0x9db8ff, 1.4)
    rim.position.set(-3, 1, -2.5)
    this.scene.add(rim)
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.35))

    // telón oscuro dentro de la escena: el HUD en DOM taparía la pieza
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: 0x080b12, transparent: true, depthWrite: false, opacity: 0 }),
    )
    this.backdrop.position.z = -4
    this.backdrop.renderOrder = -1
    this.scene.add(this.backdrop)
    this.scene.add(this.pivot)

    this.bind(canvas)
  }

  resize(width: number, height: number) {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    const dist = this.camera.position.z - this.backdrop.position.z
    const h = 2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    this.backdrop.scale.set(h * this.camera.aspect * 1.6, h * 1.6, 1)
    this.fit()
  }

  /** Encaja la pieza en el lado corto del encuadre, con sitio para el HUD. */
  private fit() {
    if (!this.holder) return
    const visibleH = 2 * this.camera.position.z * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const target = Math.min(visibleH * 0.55, visibleH * this.camera.aspect * 0.72)
    this.holder.scale.setScalar(target / this.maxSize)
  }

  open(source: THREE.Object3D) {
    this.close()
    const holder = new THREE.Group()
    const obj = source.clone(true)
    holder.add(obj)

    const box = new THREE.Box3().setFromObject(holder)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    obj.position.sub(center)

    this.pivot.add(holder)
    this.maxSize = Math.max(size.x, size.y, size.z) || 1
    this.holder = holder
    this.fit()
    this.pivot.rotation.set(0, 0, 0)
    this.spin = { x: 0, y: 0 }
    this.appear = 0
    this.clock = 0
    this.active = true
  }

  close() {
    this.pivot.clear()
    this.holder = null
    this.active = false
    this.dragging = false
  }

  update(dt: number) {
    if (!this.active || !this.holder) return
    this.clock += dt
    this.appear = Math.min(1, this.appear + dt * 3.4)
    const ease = 1 - Math.pow(1 - this.appear, 3)
    this.pivot.position.z = -2.2 * (1 - ease)
    this.pivot.position.y = 0.16 + Math.sin(this.clock * 1.1) * 0.012 - 0.5 * (1 - ease)
    ;(this.backdrop.material as THREE.MeshBasicMaterial).opacity = 0.9 * ease

    // Se queda de frente como un recuadro: nada de giro continuo. Sólo se mueve
    // mientras se arrastra, y al soltar vuelve suavemente a mirar al frente.
    if (!this.dragging) {
      const decay = 1 - Math.min(1, dt * 4)
      this.spin.x *= decay
      this.spin.y *= decay
      const back = Math.min(1, dt * 2.4)
      this.pivot.rotation.y += (0 - this.pivot.rotation.y) * back
      this.pivot.rotation.x += (0 - this.pivot.rotation.x) * back
    }
    this.pivot.rotation.y += this.spin.y * dt
    this.pivot.rotation.x = THREE.MathUtils.clamp(this.pivot.rotation.x + this.spin.x * dt, -0.9, 0.9)
  }

  render(renderer: THREE.WebGLRenderer) {
    if (!this.active) return
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(this.scene, this.camera)
    renderer.autoClear = true
  }

  private bind(canvas: HTMLCanvasElement) {
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.active) return
      this.dragging = true
      this.dragId = e.pointerId
      this.last = { x: e.clientX, y: e.clientY }
      this.spin = { x: 0, y: 0 }
    }, true)

    canvas.addEventListener('pointermove', (e) => {
      if (!this.active || !this.dragging || e.pointerId !== this.dragId) return
      const dx = e.clientX - this.last.x
      const dy = e.clientY - this.last.y
      this.last = { x: e.clientX, y: e.clientY }
      this.pivot.rotation.y += dx * 0.008
      this.pivot.rotation.x = THREE.MathUtils.clamp(this.pivot.rotation.x + dy * 0.008, -0.9, 0.9)
      this.spin = { x: dy * 0.05, y: dx * 0.05 }
    }, true)

    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.dragId) return
      this.dragging = false
    }
    canvas.addEventListener('pointerup', end, true)
    canvas.addEventListener('pointercancel', end, true)
  }
}
