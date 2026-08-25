import * as THREE from 'three'

/**
 * Todas las texturas de la escena se generan por código con Canvas 2D: cero assets
 * externos, cero problemas de licencia y peso de descarga nulo.
 */

let anisotropy = 4
export function setTextureAnisotropy(value: number) {
  anisotropy = value
}

function canvas(size: number, height = size) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = height
  return { c, ctx: c.getContext('2d')! }
}

function finish(c: HTMLCanvasElement, repeat: number, srgb = true) {
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = anisotropy
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, alpha: number) {
  for (let i = 0; i < amount; i++) {
    const x = Math.random() * w
    const y = Math.random() * h
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * alpha})`
    ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 1.5 + 0.5)
  }
}

export function woodFloor(repeat = 7) {
  const S = 768
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#3b2a1e'
  ctx.fillRect(0, 0, S, S)

  const rows = 8
  const rowH = S / rows
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (S / 6)
    for (let p = -1; p < 4; p++) {
      const x = offset + p * (S / 3)
      const w = S / 3 - 3
      const tone = 34 + Math.random() * 22
      ctx.fillStyle = `hsl(${26 + Math.random() * 8}, ${28 + Math.random() * 10}%, ${tone}%)`
      ctx.fillRect(x, r * rowH, w, rowH - 3)

      ctx.save()
      ctx.beginPath()
      ctx.rect(x, r * rowH, w, rowH - 3)
      ctx.clip()
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'
      ctx.lineWidth = 1
      for (let g = 0; g < 8; g++) {
        const gy = r * rowH + Math.random() * rowH
        ctx.beginPath()
        ctx.moveTo(x, gy)
        ctx.bezierCurveTo(x + w * 0.3, gy + Math.random() * 5 - 2.5, x + w * 0.6, gy + Math.random() * 5 - 2.5, x + w, gy + Math.random() * 4 - 2)
        ctx.stroke()
      }
      ctx.restore()
    }
  }
  grain(ctx, S, S, 2400, 0.09)
  return finish(c, repeat)
}

export function woodRoughness(repeat = 7) {
  const S = 256
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#8a8a8a'
  ctx.fillRect(0, 0, S, S)
  for (let i = 0; i < 2600; i++) {
    const v = 110 + Math.random() * 90
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(Math.random() * S, Math.random() * S, Math.random() * 4 + 1, 1)
  }
  return finish(c, repeat, false)
}

export function plasterWall(repeat = 4) {
  const S = 256
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#25272e'
  ctx.fillRect(0, 0, S, S)
  for (let i = 0; i < 4200; i++) {
    const v = Math.random() * 0.06
    ctx.fillStyle = `rgba(255,255,255,${v})`
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2)
  }
  return finish(c, repeat)
}

export function rugTexture() {
  const S = 512
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#20242e'
  ctx.fillRect(0, 0, S, S)
  ctx.strokeStyle = 'rgba(224,178,106,0.30)'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, S - 48, S - 48)
  ctx.lineWidth = 1.4
  ctx.strokeRect(42, 42, S - 84, S - 84)
  ctx.strokeStyle = 'rgba(224,178,106,0.14)'
  for (let i = 0; i < 40; i++) {
    const t = 70 + i * 9
    if (t > S - 70) break
    ctx.beginPath()
    ctx.moveTo(70, t)
    ctx.lineTo(S - 70, t)
    ctx.stroke()
  }
  grain(ctx, S, S, 3500, 0.12)
  const tex = finish(c, 1)
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

/** Panel de texto para carteles, placas y monitores. Devuelve textura con alpha. */
export function textPanel(opts: {
  width: number
  height: number
  lines: { text: string; size: number; color?: string; font?: string; gap?: number; align?: CanvasTextAlign }[]
  bg?: string
  border?: string
  padding?: number
  radius?: number
  vcenter?: boolean
}) {
  const { c, ctx } = canvas(opts.width, opts.height)
  const pad = opts.padding ?? 40
  const radius = opts.radius ?? 0

  if (opts.bg) {
    ctx.fillStyle = opts.bg
    roundRect(ctx, 0, 0, opts.width, opts.height, radius)
    ctx.fill()
  }
  if (opts.border) {
    ctx.strokeStyle = opts.border
    ctx.lineWidth = 4
    roundRect(ctx, 2, 2, opts.width - 4, opts.height - 4, radius)
    ctx.stroke()
  }

  const measured = opts.lines.map((line) => {
    ctx.font = line.font ?? `600 ${line.size}px "Segoe UI", system-ui, sans-serif`
    return wrap(ctx, line.text, opts.width - pad * 2)
  })
  let y = pad
  if (opts.vcenter) {
    const total = opts.lines.reduce((acc, line, i) => acc + measured[i].length * line.size * 1.25 + (line.gap ?? 10), 0)
    y = Math.max(pad * 0.4, (opts.height - total) / 2)
  }

  for (const [i, line] of opts.lines.entries()) {
    ctx.font = line.font ?? `600 ${line.size}px "Segoe UI", system-ui, sans-serif`
    ctx.fillStyle = line.color ?? '#eceef3'
    ctx.textBaseline = 'top'
    const align = line.align ?? 'left'
    ctx.textAlign = align
    const x = align === 'center' ? opts.width / 2 : align === 'right' ? opts.width - pad : pad
    for (const w of measured[i]) {
      ctx.fillText(w, x, y)
      y += line.size * 1.25
    }
    y += line.gap ?? 10
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines
}

/** Etiqueta flotante que se dibuja sobre un Sprite (siempre mira a cámara). */
export function labelSprite(title: string, subtitle: string) {
  const W = 512
  const H = 160
  const { c, ctx } = canvas(W, H)

  ctx.fillStyle = 'rgba(10,12,17,0.82)'
  roundRect(ctx, 4, 4, W - 8, H - 8, 26)
  ctx.fill()
  ctx.strokeStyle = 'rgba(224,178,106,0.9)'
  ctx.lineWidth = 3
  roundRect(ctx, 4, 4, W - 8, H - 8, 26)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 46px "Segoe UI", system-ui, sans-serif'
  ctx.fillStyle = '#f2f4f8'
  ctx.fillText(title, W / 2, H / 2 - 14)
  ctx.font = '500 24px ui-monospace, monospace'
  ctx.fillStyle = '#e0b26a'
  ctx.fillText(subtitle, W / 2, H / 2 + 30)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(2.4, 0.75, 1)
  sprite.renderOrder = 5
  return sprite
}

/** Halo radial suave usado para sombras de contacto y luz en el suelo. */
export function radialGlow(color = 'rgba(224,178,106,1)') {
  const S = 256
  const { c, ctx } = canvas(S)
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  g.addColorStop(0, color)
  g.addColorStop(0.45, color.replace(/[\d.]+\)$/, '0.35)'))
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function loadImageTexture(url: string) {
  const tex = new THREE.TextureLoader().load(url)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

/** Fondo degradado dibujado dentro de la escena: no depende de canvas transparente. */
export function gradientBackground() {
  const S = 512
  const { c, ctx } = canvas(S)
  const g = ctx.createRadialGradient(S / 2, S * 0.2, 0, S / 2, S * 0.2, S)
  g.addColorStop(0, '#1c2131')
  g.addColorStop(0.45, '#0d1017')
  g.addColorStop(1, '#05070b')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Camisa de cuadros (tartán) al estilo de la foto del retrato. */
export function plaidShirt() {
  const S = 256
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#cfcabd'
  ctx.fillRect(0, 0, S, S)

  const bands: [number, number, string, number][] = [
    [0, 30, '#26355c', 0.85],
    [34, 6, '#a8463f', 0.8],
    [52, 14, '#3d4a35', 0.55],
    [76, 30, '#26355c', 0.5],
    [116, 8, '#a8463f', 0.75],
    [132, 26, '#26355c', 0.8],
    [176, 10, '#3d4a35', 0.6],
    [198, 22, '#26355c', 0.45],
    [232, 6, '#a8463f', 0.7],
  ]
  for (const axis of [0, 1]) {
    for (const [pos, width, color, alpha] of bands) {
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      if (axis === 0) ctx.fillRect(pos, 0, width, S)
      else ctx.fillRect(0, pos, S, width)
    }
  }
  ctx.globalAlpha = 1
  grain(ctx, S, S, 2000, 0.06)
  const tex = finish(c, 1)
  tex.repeat.set(2.4, 2.4)
  return tex
}

/** Haz de luz suave: degradado vertical usado para los rayos de los ventanales. */
export function shaftTexture() {
  const W = 64
  const H = 256
  const { c, ctx } = canvas(W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, 'rgba(180,205,255,0.5)')
  g.addColorStop(0.55, 'rgba(160,190,250,0.16)')
  g.addColorStop(1, 'rgba(150,180,245,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const side = ctx.createLinearGradient(0, 0, W, 0)
  side.addColorStop(0, 'rgba(0,0,0,1)')
  side.addColorStop(0.5, 'rgba(0,0,0,0)')
  side.addColorStop(1, 'rgba(0,0,0,1)')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = side
  ctx.fillRect(0, 0, W, H)
  ctx.globalCompositeOperation = 'source-over'
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
