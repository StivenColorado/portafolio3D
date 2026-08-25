# Estudio 3D — Portafolio de Stiven Colorado

**En vivo: https://stivencolorado.github.io/portafolio3D/**

Portafolio interactivo en **TypeScript + three.js** (sin React, sin frameworks 3D).
Un personaje camina en vista isométrica por un estudio y al pararse en cada zona
se abre la sección correspondiente.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # dist/
pnpm preview    # sirve dist/
pnpm deploy     # build + publica dist en la rama gh-pages
```

`vite.config.ts` usa `base: './'`, así que las rutas funcionan igual en la raíz
de un dominio que bajo el subdirectorio `/portafolio3D/` de GitHub Pages.

## Zonas

El estudio mide 20 × 15 y **cabe entero en pantalla al entrar**: las cinco zonas
quedan a 1–2 segundos de caminata del punto de aparición, para que nadie se aburra
antes de llegar a la información.

| Zona | Qué hay en la escena | Qué abre |
|---|---|---|
| Experiencia | Línea de tiempo iluminada con 9 placas | Timeline completo con stack y detalle |
| Proyectos | Galería de 4 cuadros con capturas reales | Los 13 proyectos con imágenes, demo y código |
| Skills | Isla con 8 monolitos en órbita | Stack backend, frontend, arquitectura y soft skills |
| Sobre mí | Escritorio bajo los ventanales, retrato y monitor | Perfil, bio y redes |
| Contacto | Escritorio de correspondencia con lámpara de banquero, carta y pluma | Formulario (abre el cliente de correo) y redes |

El personaje viste la misma camisa de cuadros de la foto del retrato: el tartán se
genera por código en `plaidShirt()`.

## Modo examinar

Al pulsar `E` junto a una zona la pieza no abre el panel de golpe: el mundo se
oscurece y el objeto se acerca a la cámara para mirarlo de frente, como al
examinar una carta en un survival horror. Se queda quieto de frente y sólo gira
si lo arrastras; al soltar vuelve a su posición. Una segunda `E` (o *Leer*) abre
el panel con el contenido, `Esc` cierra.

| Zona | Pieza |
|---|---|
| Experiencia | Placa de latón del puesto actual |
| Proyectos | El cuadro enmarcado del primer proyecto |
| Skills | El núcleo dorado con sus anillos |
| Sobre mí | Tu retrato enmarcado con placa de nombre |
| Contacto | La carta manuscrita con el correo y las redes |

Se dibuja en una escena propia sobre la principal (`inspect.ts`), con su telón
dentro de la escena porque un overlay de DOM taparía la pieza.

## Qué se mueve

Una sala quieta parece una foto, así que hay movimiento constante y barato:
motas de polvo (`THREE.Points`, un draw call), haces de luz cónicos desde los
ventanales, reloj de pared con segundero real, parpadeo del neón, núcleo y
monolitos de skills en órbita, plantas que se mecen y la respiración del
personaje cuando está quieto.

## Controles

- **Escritorio:** `WASD` / flechas para caminar, clic en el suelo para ir a un punto,
  `E` o `Espacio` para interactuar, arrastrar para girar la cámara, rueda para zoom,
  `Q` / `R` giran 90°, `Esc` cierra.
- **Móvil:** joystick, toque en el suelo, botón *Interactuar*, arrastrar para girar,
  pellizcar para zoom.

## Recursos

Cero assets con copyright: **toda la escena es geometría primitiva y texturas
generadas por código** (`src/textures.ts` dibuja madera, yeso, alfombra, carteles y
placas en canvas 2D). Las únicas imágenes son capturas de tus propios proyectos y
tu foto, tomadas de `stiven_portfolio`.

## Estructura

```
src/
  main.ts       arranque, bucle, movimiento, colisiones y calidad adaptativa
  inspect.ts    modo examinar: escena aparte encima de la principal
  room.ts       cascarón de la sala, mobiliario reutilizable e iluminación
  zones.ts      las cinco zonas y sus hotspots
  character.ts  humanoide procedural con ciclo de caminata
  controls.ts   cámara isométrica ortográfica + teclado / táctil / puntero
  ui.ts         HUD, paneles y formulario
  textures.ts   texturas y carteles generados en canvas
  optimize.ts   fusión de geometría estática por material
  data.ts       experiencia, proyectos, skills y perfil
```

## Decisiones de rendimiento

Objetivo: 60 fps también en móvil.

- **Geometría estática fusionada por material** (`optimize.ts`): 159 mallas → 24; cada planta se fusiona además en sí misma.
- **Sin `RectAreaLight`** y sólo 7 luces en total; los halos de luz son *decals*
  aditivos en el suelo, que no cuestan iluminación real.
- **Mapa de sombras horneado una vez**: el sol sólo proyecta geometría estática y
  `shadowMap.autoUpdate` se apaga tras el primer fotograma. El personaje usa una
  sombra de contacto.
- **Sin post-proceso**: el brillo sale de materiales emisivos, no de un bloom pass.
- **Miniaturas de 640 px** (`public/thumbs/`) para los cuadros y la rejilla; la
  imagen original sólo se descarga al ampliarla.
- La entrada **no espera a las texturas**: se habilita en el primer fotograma
  (~0,7–1,2 s) y los cuadros aparecen solos.
- Si el equipo no sostiene 45 fps, baja el `pixelRatio` automáticamente.
- **CSS crítico del cargador en línea** en `index.html`: la hoja principal llega
  con el módulo JS y sin eso la portada se pinta un instante sin estilos.

Las miniaturas se regeneran con:

```bash
cd public && for f in $(find projects -type f); do
  out="thumbs/${f#projects/}"; out="${out%.*}.jpg"; mkdir -p "$(dirname "$out")"
  ffmpeg -y -loglevel error -i "$f" -frames:v 1 -vf "scale=640:-2:flags=lanczos" -q:v 4 "$out"
done
```
