export interface Experience {
  date: string
  role: string
  company: string
  summary: string
  stack: string[]
  description: string
  link: string
  contact?: string
}

export interface Project {
  title: string
  short: string
  description: string
  link: string
  github: string
  gist?: string
  images: string[]
  tags: string[]
}

/** Versión ligera (640px) de cualquier imagen de /projects, generada en build. */
export const thumb = (src: string) => src.replace('./projects/', './thumbs/').replace(/\.\w+$/, '.jpg')

export const PROFILE = {
  name: 'Stiven Colorado',
  role: 'Desarrollador Full Stack',
  photo: './pic.jpg',
  photoThumb: './thumbs/pic.jpg',
  email: 'stivenchoo@gmail.com',
  github: 'https://github.com/StivenColorado',
  linkedin: 'https://www.linkedin.com/in/stiven-colorado-370028220/',
  bio: [
    'Soy analista y desarrollador de software con sólida experiencia en desarrollo Full Stack, usando Python, PHP, JavaScript, TypeScript, TailwindCSS y Node.js.',
    'He trabajado implementando arquitecturas limpias como Domain-Driven Design (DDD) y Hexagonal, organizando proyectos por dominios, controladores, repositorios, servicios y adaptadores, lo que garantiza mantenibilidad y escalabilidad.',
    'Tengo experiencia desarrollando APIs RESTful, integración con JWT, CORS y configuraciones avanzadas en Django con MySQL y almacenamiento de archivos en local y en la nube (S3).',
    'En frontend manejo React y React Native, integrando Redux/MobX para gestión de estado, creando hooks personalizados para centralizar peticiones HTTP y optimizando la experiencia de usuario.',
  ],
}

export const SKILLS: { group: string; items: string[] }[] = [
  {
    group: 'Backend',
    items: ['Python', 'PHP', 'Node.js', 'Django', 'MySQL', 'MongoDB', 'DynamoDB', 'RESTful APIs', 'JWT', 'OAuth', 'AWS', 'API Gateway', 'S3', 'EC2 - EBS', 'Redis', 'Docker', 'Git', 'VPS'],
  },
  {
    group: 'Frontend',
    items: ['JavaScript', 'TypeScript', 'React', 'React Native', 'TailwindCSS', 'MobX', 'Redux', 'HTML5', 'CSS3'],
  },
  {
    group: 'Arquitectura y patrones',
    items: ['Patrones de Diseño', 'Principios SOLID', 'Domain-Driven Design', 'Arquitectura Hexagonal', 'Backend for Frontend', 'Análisis de Requerimientos', 'IaC'],
  },
  {
    group: 'Habilidades blandas',
    items: ['Trabajo en Equipo', 'Comunicación Efectiva', 'Resolución de Problemas', 'Pensamiento Analítico', 'Adaptabilidad', 'Liderazgo', 'Gestión del Tiempo', 'Aprendizaje Continuo'],
  },
]

/** Skills destacadas: se materializan como monolitos flotantes en la zona de skills. */
export const SKILL_TOTEMS = ['Python', 'React', 'TypeScript', 'Node.js', 'Django', 'AWS', 'PostgreSQL', 'Docker']

export const EXPERIENCE: Experience[] = [
  {
    date: 'Abril 2026 — Actualmente',
    role: 'Desarrollador FullStack',
    company: 'Fuldei · Corprevenir',
    summary: 'Apps web fullstack y módulos analíticos con reportes en Excel y APIs seguras con JWT.',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Prisma'],
    description:
      'Diseño y desarrollo de aplicaciones web fullstack con React, TypeScript y TailwindCSS. Servicios backend en Node.js y Express, con modelado de bases de datos PostgreSQL usando Prisma ORM. Gestión de estados complejos mediante Context API y hooks personalizados. Módulos analíticos con generación dinámica de reportes en Excel (ExcelJS) y visualización de datos. Integración de APIs REST seguras con autenticación JWT y validación de esquemas con Joi. Arquitectura limpia, manejo centralizado de errores y optimización de consultas SQL. Metodologías ágiles (SCRUM) y control de versiones con Git/Bitbucket.',
    link: 'https://www.corprevenir.com/',
  },
  {
    date: 'Julio 2025 — Marzo 2026',
    role: 'Desarrollador FullStack',
    company: 'Unlimitech Cloud',
    summary: 'Frontend con React/MobX y backend en Node.js, PHP y WordPress (plugins y APIs).',
    stack: ['React', 'MobX', 'Node.js', 'PHP', 'WordPress'],
    description:
      'Desarrollo y mantenimiento de funcionalidades frontend con React y MobX. Servicios backend en Node.js, PHP y WordPress (temas, plugins, APIs). Integración de APIs REST, manejo de estados complejos, trabajo con MySQL, PostgreSQL y MongoDB, y apoyo en infraestructura y despliegue. Git y metodologías ágiles SCRUM.',
    link: 'https://unlimitech.cloud/',
  },
  {
    date: 'Marzo 2025 — Junio 2025',
    role: 'Desarrollador FullStack',
    company: 'GS Pro Master Moving',
    summary: 'APIs RESTful con Django y DDD, autenticación JWT y despliegue en DigitalOcean.',
    stack: ['Python', 'Django', 'MySQL', 'Tailwind'],
    description:
      'Full Stack con Python/Django en backend y JavaScript/Tailwind CSS en frontend. APIs RESTful aplicando Domain-Driven Design (DDD), autenticación con JWT y persistencia en MySQL. Despliegue en DigitalOcean usando Spaces (compatible con S3) para almacenamiento de archivos. Interfaces responsivas y documentación automatizada con DRF Spectacular.',
    link: 'https://www.gs-pro-master-moving.com/',
  },
  {
    date: 'Noviembre 2024 — Diciembre 2025',
    role: 'Desarrollador · Automatización',
    company: 'Comercializadora La Rocka SAS',
    summary: 'Automatización de procesos manuales con Python, OCR y generación de informes en Excel.',
    stack: ['Python', 'OpenCV', 'OCR', 'Pandas'],
    description:
      'Automatización de procesos manuales mediante Python, OpenCV, OCR (Tesseract), OpenPyXL y Pandas. Generación de informes desde archivos Excel. GUI con Tkinter para mejor usabilidad.',
    link: '',
    contact: '+57 324 2818821',
  },
  {
    date: 'Agosto 2024 — Enero 2025',
    role: 'Practicante Desarrollador',
    company: 'SENA · Sennova',
    summary: 'Sistema de agendamiento (React/Node) y asistencia por QR desplegado en VPS.',
    stack: ['React', 'Node.js', 'Python', 'Django'],
    description:
      'Sistema de agendamiento desarrollado con React.js y Node.js para CámaraStudio. Automatización de asistencias mediante Python, códigos QR, Django y Pandas. Desplegado en un VPS con Debian, Nginx para archivos estáticos y Gunicorn como servidor de aplicaciones.',
    link: '',
  },
  {
    date: 'Abril 2024 — Junio 2024',
    role: 'Practicante Desarrollador',
    company: 'Accedo Technologies',
    summary: 'Tienda simulada con autenticación, migraciones en Laravel y DataTables con Vue.js.',
    stack: ['PHP', 'Laravel', 'Vue.js'],
    description: 'PHP, Laravel, migraciones, entidades y DataTables con Vue.js. Simulación de tienda con autenticación y base de datos.',
    link: 'https://www.linkedin.com/company/accedo-technologies/',
  },
  {
    date: 'Noviembre 2023 — Marzo 2024',
    role: 'Desarrollador FullStack',
    company: 'Proyecto Eye Tracking',
    summary: 'App de seguimiento ocular con visualización en tiempo real y carga masiva desde Excel.',
    stack: ['Django', 'React', 'Python', 'JWT'],
    description:
      'Aplicación web de seguimiento ocular interactivo desarrollada con Django y React.js. Visualización de datos en gráficos y videos en tiempo real, gestión de grandes volúmenes de datos importados desde Excel hacia la base de datos, y autenticación JWT con encriptación.',
    link: '',
  },
  {
    date: 'Diciembre 2023',
    role: 'Desarrollador Backend',
    company: 'Contratista ICA',
    summary: 'Registro de asistencia a eventos, agregación de contactos y lectura de QR.',
    stack: ['Backend', 'QR'],
    description: 'Colaboración en registro de asistencia de eventos, agregación de contactos y lectura de QR.',
    link: '',
    contact: '+57 317 5404432',
  },
  {
    date: 'Abril 2021',
    role: 'Desarrollador',
    company: 'Isilab Foundation',
    summary: 'Juegos lógico-matemáticos para niños con discapacidades cognitivas.',
    stack: ['Game Dev'],
    description: 'Desarrollo de juegos lógico-matemáticos para niños con discapacidades cognitivas.',
    link: '',
  },
]

export const PROJECTS: Project[] = [
  {
    title: 'SS_RECORDER',
    short: 'Grabador de pantalla multiplataforma',
    description:
      'Grabador de pantalla de escritorio multiplataforma (Windows / macOS / Linux) en Python con interfaz moderna en CustomTkinter. Captura pantalla y audio del sistema (loopback) sin drivers extra: WASAPI en Windows, PulseAudio/PipeWire en Linux y BlackHole en macOS. Soporta Wayland y X11, control de calidad/FPS, selección de monitor y exportación a mp4, avi, mov y webm vía ffmpeg embebido.',
    link: '',
    github: 'https://github.com/StivenColorado/SS_RECORDER',
    images: ['./projects/ss-recorder/ss-recorder_1.png', './projects/ss-recorder/ss-recorder_2.png'],
    tags: ['Python'],
  },
  {
    title: 'Rick & Morty Explorer',
    short: 'React 19 + GraphQL + TanStack Query',
    description:
      'Explorador del universo de Rick & Morty con React 19, TypeScript y Vite, consumiendo la API vía GraphQL. Filtros avanzados con búsqueda en vivo (debounce), estado en la URL, modales que traen residentes/episodios anidados en una sola query (sin N+1), favoritos y comparador con Zustand, dashboard de estadísticas con Recharts, skeleton loaders y diseño responsive.',
    link: 'https://stivencolorado.github.io/rickAndMorty/',
    github: 'https://github.com/StivenColorado/rickAndMorty',
    images: ['./projects/rickandmorty/rickandmorty_p1.jpeg', './projects/rickandmorty/rickandmorty_p2.jpeg', './projects/rickandmorty/rickandmorty_p3.jpeg', './projects/rickandmorty/rickandmorty_p4.jpeg'],
    tags: ['React', 'TypeScript', 'GraphQL', 'Tailwind'],
  },
  {
    title: 'TrashGame',
    short: 'Survival 2D con mundo procedural',
    description:
      'Videojuego survival 2D top-down en Python y Pygame: mundo infinito generado proceduralmente por chunks (OpenSimplex), arquitectura ECS propia, ciclo día/noche con iluminación dinámica, tormentas, crafteo con estaciones, agricultura, jefes y multijugador LAN con servidor relay TCP propio. Pixel-art propio hecho en Pixelorama.',
    link: '',
    github: 'https://github.com/StivenColorado/TrashGame',
    images: ['./projects/trashgame/trash_cover.gif', './projects/trashgame/trash_fogata.gif', './projects/trashgame/trash_player.gif', './projects/trashgame/trash_slime.gif'],
    tags: ['Python', 'Pygame'],
  },
  {
    title: 'SAAD — Eye Tracking',
    short: 'Migración masiva de datos y dashboards',
    description:
      'Automatización de migración de millones de registros con Python y Django: procesamiento en batch de archivos Excel con Pandas, almacenamiento eficiente en MySQL y panel interactivo en JavaScript para análisis y visualización de datos de Eye Tracking.',
    link: '',
    github: 'https://github.com/StivenColorado/eyetracking',
    gist: 'https://gist.github.com/StivenColorado/ffa97ea66f19877153ee914d700ae9c3',
    images: ['./projects/eyetracking/eyetracking_mockup.webp', './projects/eyetracking/eyetracking_p2.webp', './projects/eyetracking/eyetracking_p3.webp'],
    tags: ['Python', 'Django', 'JavaScript', 'CSS'],
  },
  {
    title: 'Pokémon API Consumer',
    short: 'Pokédex con Astro y PokéAPI',
    description:
      'Pokédex frontend con Astro, JavaScript y Tailwind que consume la PokéAPI. Búsqueda en vivo, filtrado por tipo, favoritos persistentes, comparador de hasta 4 Pokémon con gráfico de estadísticas, scroll infinito con skeleton loaders y vista de detalle con habilidades, cadena de evolución, sprites animados, arte shiny y el cry de cada Pokémon.',
    link: 'https://pokemon-api-consumer.vercel.app/',
    github: 'https://github.com/StivenColorado/pokemon-api-consumer',
    images: ['./projects/pokemon/pokemon_p1.webp', './projects/pokemon/pokemon_p2.webp', './projects/pokemon/pokemon_p3.webp', './projects/pokemon/pokemon_p4.webp'],
    tags: ['Astro', 'JavaScript', 'Tailwind'],
  },
  {
    title: 'Paraty',
    short: 'Tienda de charcutería gourmet',
    description:
      'Tienda online de charcutería gourmet (cups, cajas y tablas de queso) con React, Vite y Tailwind CSS. Catálogo con búsqueda en tiempo real, filtrado por categorías, carrito de compras, valoraciones e interfaz responsive con un diseño limpio orientado a conversión.',
    link: 'https://paraty-pink.vercel.app/',
    github: '',
    images: ['./projects/paraty-pink/paraty1.jpg', './projects/paraty-pink/paraty2.jpg'],
    tags: ['React', 'Tailwind', 'JavaScript'],
  },
  {
    title: 'Cindy Fast Food',
    short: 'Landing de comida rápida',
    description:
      'Landing page para un restaurante de comida rápida a la parrilla con React, Vite y Tailwind CSS. Hero de alto impacto, menú interactivo filtrable por categorías, tarjetas de producto con precios y sección de pedidos. Responsive con tema oscuro y acentos naranja.',
    link: 'https://cindy-fast-food.vercel.app/',
    github: '',
    images: ['./projects/cindy-fast-food/cindy1.jpg', './projects/cindy-fast-food/cindy2.jpg'],
    tags: ['React', 'Tailwind', 'JavaScript'],
  },
  {
    title: 'Generador de códigos QR',
    short: 'Astro + Node.js + MySQL',
    description:
      'Generador de códigos QR ilimitados con Astro y Node.js: procesamiento en tiempo real, almacenamiento en MySQL, interfaz responsiva con Tailwind CSS, personalización de color y logo, y exportación en múltiples formatos sin anuncios.',
    link: '',
    github: '',
    images: ['./projects/qrcodegenerator/qrcode1.png', './projects/qrcodegenerator/qrcode2.png'],
    tags: ['Astro', 'NodeJs', 'MySQL', 'Tailwind'],
  },
  {
    title: 'Foro económico Palmira',
    short: 'Envíos masivos con QR y reportes',
    description:
      'Sistema en Django para envíos masivos de correos con QR para registro de asistentes, gestión de inscripciones y generación automática de reportes en Excel, con diseño responsive en Tailwind CSS y base de datos MySQL.',
    link: '',
    github: '',
    gist: 'https://gist.github.com/StivenColorado/ad53b430f65e8fbcbed1cb64283b15dc',
    images: ['./projects/foroeconomico/foro1.png', './projects/foroeconomico/foro2.png', './projects/foroeconomico/foro3.png'],
    tags: ['Python', 'Django', 'MySQL', 'Tailwind'],
  },
  {
    title: 'EmprendeAgenda',
    short: 'Agendamiento para la Cámara de Comercio',
    description:
      'Sistema de agendamiento en PHP con MySQL y Tailwind CSS para la Cámara de Comercio de Palmira: CRUD de citas, validación de disponibilidad y panel de administración intuitivo.',
    link: '',
    github: '',
    gist: 'https://gist.github.com/StivenColorado/46e56e4562cf6a694b67652b9ec8f5ee',
    images: ['./projects/emprendeagenda/agenda1.png', './projects/emprendeagenda/agenda2.png', './projects/emprendeagenda/agenda3.png'],
    tags: ['PHP', 'Tailwind', 'MySQL'],
  },
  {
    title: 'Banco de proyectos Soft-PAC',
    short: 'Plataforma SENA en Astro y PHP',
    description:
      'Plataforma en Astro y PHP para vincular proyectos del SENA Palmira: gestión de proyectos, roles de usuario, búsqueda avanzada, subida de documentos y diseño responsive con Tailwind CSS.',
    link: '',
    github: 'https://github.com/frankalessandro/Soft_PAC',
    images: ['./projects/pac/pac_2.webp', './projects/pac/pac.webp', './projects/pac/pac_3.webp'],
    tags: ['PHP', 'JavaScript', 'Tailwind', 'Astro'],
  },
  {
    title: 'Vector Randy',
    short: 'PWA mobile-first de arte vectorial',
    description:
      'PWA mobile-first en React y Node.js para mostrar obras de arte vectorial: galería interactiva, filtros dinámicos, navegación offline y estilos con SASS.',
    link: 'https://vector-randy.vercel.app',
    github: 'https://github.com/StivenColorado/vector_randy',
    images: ['./projects/vector/vector_p3.webp', './projects/vector/vector_p2.webp', './projects/vector/vector_p1.webp'],
    tags: ['NodeJs', 'React', 'JavaScript', 'SASS'],
  },
  {
    title: 'Tienda de sacos',
    short: 'E-commerce simulado en PHP',
    description:
      'Tienda online simulada en PHP y JavaScript para venta de sacos, con catálogo dinámico, carrito de compras, simulación de pasarela de pago y diseño responsive en HTML/CSS.',
    link: '',
    github: 'https://github.com/StivenColorado/jackets_online_store',
    images: ['./projects/jacket/jacket_p3.png', './projects/jacket/jacket_p1.png', './projects/jacket/jacket_p2.png'],
    tags: ['PHP', 'JavaScript', 'HTML', 'CSS'],
  },
]
