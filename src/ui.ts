import { EXPERIENCE, PROFILE, PROJECTS, SKILLS, thumb } from './data'

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T

const el = {
  loader: $('#loader'),
  bar: $<HTMLElement>('#loader .bar i'),
  pct: $<HTMLElement>('#loader .pct span'),
  enter: $<HTMLButtonElement>('#enter'),
  hud: $('#hud'),
  zones: $('#zonelist'),
  prompt: $('#prompt'),
  promptTxt: $<HTMLElement>('#prompt .txt'),
  panel: $('#panel'),
  panelTitle: $('#panel-title'),
  panelEyebrow: $('#panel-eyebrow'),
  panelBody: $('#panel-body'),
  action: $<HTMLButtonElement>('#btn-action'),
  hint: $('#hint'),
  lightbox: $('#lightbox'),
  inspect: $('#inspect'),
  inspectTitle: $<HTMLElement>('#inspect .ins-title'),
  lightboxImg: $<HTMLImageElement>('#lightbox img'),
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const isOpen = () => !el.panel.hasAttribute('hidden')
export const isInspecting = () => !el.inspect.hasAttribute('hidden')

export function showInspect(title: string | null) {
  el.hint.classList.toggle('fade', !!title)
  if (!title) {
    el.inspect.setAttribute('hidden', '')
    return
  }
  el.inspectTitle.textContent = title
  el.inspect.removeAttribute('hidden')
}

export function bindInspect(onRead: () => void, onClose: () => void) {
  $('#ins-read').addEventListener('click', onRead)
  $('#ins-close').addEventListener('click', onClose)
}

export function setProgress(value: number) {
  const pct = Math.round(Math.min(1, value) * 100)
  el.bar.style.width = `${pct}%`
  el.pct.textContent = String(pct)
}

export function onEnter(cb: () => void) {
  el.enter.disabled = false
  el.enter.addEventListener('click', () => {
    el.loader.classList.add('gone')
    el.hud.removeAttribute('hidden')
    setTimeout(() => el.loader.setAttribute('hidden', ''), 800)
    setTimeout(() => el.hint.classList.add('fade'), 9000)
    cb()
  }, { once: true })
}

export function buildZoneList(zones: { id: string; title: string }[], onPick: (id: string) => void) {
  el.zones.innerHTML = ''
  for (const zone of zones) {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.zone = zone.id
    b.textContent = zone.title
    b.addEventListener('click', () => onPick(zone.id))
    el.zones.appendChild(b)
  }
}

export function markNearZone(id: string | null) {
  for (const b of el.zones.querySelectorAll('button')) {
    b.classList.toggle('near', (b as HTMLElement).dataset.zone === id)
  }
}

export function showPrompt(text: string | null) {
  if (!text) {
    el.prompt.setAttribute('hidden', '')
    el.action.style.removeProperty('opacity')
    return
  }
  el.promptTxt.textContent = text
  el.prompt.removeAttribute('hidden')
}

export function onAction(cb: () => void) {
  el.action.addEventListener('click', cb)
}

export function openPanel(id: string) {
  const view = VIEWS[id]
  if (!view) return
  el.panelEyebrow.textContent = view.eyebrow
  el.panelTitle.textContent = view.title
  el.panelBody.innerHTML = view.html()
  el.panel.removeAttribute('hidden')
  view.after?.()
  el.panelBody.scrollTop = 0
  $('#panel-close').focus()
}

export function closePanel() {
  el.panel.setAttribute('hidden', '')
}

function openLightbox(src: string) {
  el.lightboxImg.src = src
  el.lightbox.removeAttribute('hidden')
}

function bindGallery() {
  for (const img of el.panelBody.querySelectorAll('img[data-full]')) {
    img.addEventListener('click', () => openLightbox((img as HTMLElement).dataset.full!))
  }
}

const VIEWS: Record<string, { eyebrow: string; title: string; html: () => string; after?: () => void }> = {
  experiencia: {
    eyebrow: '// trayectoria',
    title: 'Experiencia laboral',
    html: () => `<ul class="tl">${EXPERIENCE.map((e) => `
      <li>
        <span class="date">${esc(e.date)}</span>
        <h3>${esc(e.role)}</h3>
        <p class="co">${esc(e.company)}</p>
        <p class="sum">${esc(e.summary)}</p>
        <div class="chips">${e.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        <details><summary>Ver detalle</summary><p>${esc(e.description)}</p>
        ${e.link ? `<p><a href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">${esc(e.link)} ↗</a></p>` : ''}
        ${e.contact ? `<p>Referencia: ${esc(e.contact)}</p>` : ''}
        </details>
      </li>`).join('')}</ul>`,
  },

  proyectos: {
    eyebrow: '// portafolio',
    title: `Proyectos (${PROJECTS.length})`,
    html: () => `<div class="grid">${PROJECTS.map((p) => `
      <article class="card">
        ${p.images[0] ? `<img src="${esc(thumb(p.images[0]))}" data-full="${esc(p.images[0])}" alt="${esc(p.title)}" loading="lazy" />` : ''}
        <div class="body">
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.short)}</p>
          <div class="chips">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <details><summary style="cursor:pointer;color:#e0b26a;font-size:12.5px;list-style:none">Descripción</summary><p style="margin-top:8px">${esc(p.description)}</p></details>
          <div class="links">
            ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">demo ↗</a>` : ''}
            ${p.github ? `<a href="${esc(p.github)}" target="_blank" rel="noopener noreferrer">código ↗</a>` : ''}
            ${p.gist ? `<a href="${esc(p.gist)}" target="_blank" rel="noopener noreferrer">gist ↗</a>` : ''}
          </div>
        </div>
      </article>`).join('')}</div>`,
    after: bindGallery,
  },

  skills: {
    eyebrow: '// stack',
    title: 'Skills y arquitectura',
    html: () => SKILLS.map((g) => `
      <div class="stack-group">
        <h3>${esc(g.group)}</h3>
        <div class="chips">${g.items.map((s) => `<span${g.group === 'Backend' || g.group === 'Frontend' ? ' class="hot"' : ''}>${esc(s)}</span>`).join('')}</div>
      </div>`).join(''),
  },

  'sobre-mi': {
    eyebrow: '// perfil',
    title: 'Sobre mí',
    html: () => `
      <div class="about-head">
        <img src="${esc(PROFILE.photoThumb)}" alt="${esc(PROFILE.name)}" />
        <div>
          <h3 style="margin:0 0 4px;font-size:18px">${esc(PROFILE.name)}</h3>
          <p style="margin:0;color:#e0b26a;font-family:ui-monospace,monospace;font-size:12px">${esc(PROFILE.role)}</p>
        </div>
      </div>
      ${PROFILE.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="social">
        <a href="${esc(PROFILE.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        <a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>
      </div>`,
  },

  contacto: {
    eyebrow: '// hablemos',
    title: 'Contacto',
    html: () => `
      <p>Escríbeme y te respondo directo a tu bandeja. El formulario abre tu cliente de correo con el mensaje listo.</p>
      <form class="form" id="contact-form" novalidate>
        <label>Tu nombre<input name="name" type="text" autocomplete="name" required maxlength="80" /></label>
        <label>Tu correo<input name="email" type="email" autocomplete="email" required maxlength="120" /></label>
        <label>Mensaje<textarea name="message" required maxlength="2000"></textarea></label>
        <button type="submit">Enviar mensaje</button>
        <p id="form-msg" style="margin:0;font-size:12.5px;color:#9aa1b1"></p>
      </form>
      <div class="social">
        <a href="${esc(PROFILE.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        <a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>
      </div>`,
    after: bindContactForm,
  },

  ayuda: {
    eyebrow: '// controles',
    title: 'Cómo moverse',
    html: () => `
      <div class="stack-group"><h3>Escritorio</h3><div class="chips">
        <span class="hot">W A S D / flechas — caminar</span><span class="hot">Clic en el suelo — ir a ese punto</span>
        <span class="hot">E / Espacio — interactuar</span><span>Arrastrar — girar la cámara</span>
        <span>Rueda — zoom</span><span>Q / R — girar 90°</span><span>Esc — cerrar</span>
      </div></div>
      <div class="stack-group"><h3>Móvil</h3><div class="chips">
        <span class="hot">Joystick — caminar</span><span class="hot">Tocar el suelo — ir a ese punto</span>
        <span class="hot">Botón Interactuar</span><span>Arrastrar — girar</span><span>Pellizcar — zoom</span>
      </div></div>
      <p>Acércate a cualquier círculo dorado del estudio para abrir su sección. Los botones de arriba te llevan directo a cada zona.</p>`,
  },
}

function bindContactForm() {
  const form = document.getElementById('contact-form') as HTMLFormElement | null
  if (!form) return
  const msg = document.getElementById('form-msg') as HTMLElement
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const body = String(data.get('message') ?? '').trim()

    if (!name || !body) {
      msg.textContent = 'Completa tu nombre y el mensaje.'
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msg.textContent = 'Revisa el correo: no parece válido.'
      return
    }
    const subject = encodeURIComponent(`Portafolio 3D — mensaje de ${name}`)
    const content = encodeURIComponent(`${body}\n\n—\n${name}\n${email}`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${content}`
    msg.textContent = 'Abriendo tu cliente de correo…'
  })
}

/** El texto de ayuda depende del dispositivo: en móvil no existe WASD. */
export function setHint(touch: boolean) {
  el.hint.textContent = touch
    ? 'Joystick para caminar · toca el suelo para ir · botón Interactuar'
    : 'WASD / flechas para caminar · clic en el suelo para ir · E para interactuar'
}

export function bindChrome(onHelp: () => void) {
  $('#panel-close').addEventListener('click', closePanel)
  el.panel.addEventListener('click', (e) => {
    if (e.target === el.panel) closePanel()
  })
  el.lightbox.addEventListener('click', () => el.lightbox.setAttribute('hidden', ''))
  $('#btn-help').addEventListener('click', () => {
    onHelp()
    openPanel('ayuda')
  })
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (!el.lightbox.hasAttribute('hidden')) el.lightbox.setAttribute('hidden', '')
    else closePanel()
  })
}
