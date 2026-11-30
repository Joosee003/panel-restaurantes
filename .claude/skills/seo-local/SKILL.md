---
name: seo-local
description: Trabaja el SEO local de un restaurante cliente de GastroHelp para que salga entre los primeros en Google Maps y en las búsquedas de su zona. Cubre la ficha de Google, el nombre, dirección y teléfono idénticos en todas partes, las reseñas, la web, las publicaciones y la medición mensual. Úsala cuando el usuario escriba /seo-local seguido del nombre de un restaurante, o pida mejorar el SEO local, Google Maps, la ficha de Google o las reseñas de un restaurante cliente. (/seo, sin más, es el plugin Claude SEO.)
argument-hint: "[nombre del restaurante y ciudad]"
---

# /seo-local: SEO local de restaurante para GastroHelp

El objetivo es que, cuando alguien de la zona busque dónde comer, el restaurante salga **en el mapa de Google, entre los tres primeros**, y que quien lo vea quiera reservar. Lo que más pesa, por este orden:

1. **La ficha de Google** (Google Business Profile): completa, con la categoría correcta y viva.
2. **Nombre, dirección y teléfono (NAP)** idénticos en la ficha, la web y todos los directorios.
3. **Reseñas:** muchas, recientes y todas respondidas.
4. **La web:** rápida, con los datos estructurados correctos y una página para cada servicio que la gente busca.

La web y el panel de cada restaurante viven en su carpeta del Escritorio (ver `/web` y `/panel`). El SEO de cada uno se documenta en su `docs/SEO.md` y lo pendiente en `docs/PENDIENTE.md`.

**Referencia:** Club Getares, en `C:\Users\Usuario\Desktop\Club Social Playa de Getares`:
- el encargo de SEO está en `docs/ENCARGO.md` (apartado 1): búsquedas objetivo, las dos fichas que se confunden y el spam inyectado en la web antigua;
- datos estructurados `Restaurant` y `Menu` en `server/render.js` (`geo` solo si está confirmado; `hasMap` con el `googlePlaceId`);
- `robots.txt` y `sitemap.xml` en `server/app.js`; la indexación se activa con `ALLOW_INDEXING=true`;
- datos del local en `content/restaurante.json` (incluidos `googlePlaceId` y `enlaces.resenasGoogle`);
- invitación a reseñar tras marcar «Ha venido» en el panel.

## Lo que este agente NO hace por su cuenta

- **No toca la ficha de Google, ni directorios, ni redes.** Prepara todo (textos, fotos, categorías, horario, publicaciones, respuestas a reseñas) para que el usuario o el dueño lo pegue. Para cambiar algo fuera de nuestra web, **pregunta antes**, siempre.
- **No reclama fichas ni crea cuentas.** Explica los pasos y quién tiene que hacerlos.
- **No inventa datos:** ni dirección, ni teléfono, ni horario, ni coordenadas, ni cifras de reseñas. Lo que no está confirmado se marca como provisional y va a `docs/PENDIENTE.md`.
- **Nada de trampas:** reseñas falsas o compradas, premiar reseñas de 5 estrellas, filtrar quién recibe la invitación según si estaba contento, palabras clave metidas en el nombre de la ficha, fichas duplicadas o direcciones falsas. Google lo castiga y puede suspender la ficha.
- **No publica la web indexable** (`ALLOW_INDEXING=true`) ni despliega sin el okey del usuario.

Si el repositorio está abierto fuera de `GASTROHELP` y no se puede leer `../AGENTS.md` y `../docs/`, avisa de que **falta contexto operativo de GastroHelp** antes de cambios relevantes (ver `AGENTS.md`).

## Skills y herramientas

Instaladas el 30/11/2026 a petición del usuario, leídas antes de instalar:
- **Claude SEO** (AgriciDaniel/claude-seo v2.6.3): instalación manual con su `install.ps1`, porque en la app de escritorio los plugins no cargan. Son 29 skills en `~/.claude/skills/seo*` y 20 agentes en `~/.claude/agents`. Su Python y su Chromium están en `~/.claude/skills/seo/.venv`, y la variable `CLAUDE_SEO_DATA_DIR` de `~/.claude/settings.json` apunta ahí (sin ella, la variable del plugin Codex la confunde). Comprobación: `py -3 ~/.claude/skills/seo/scripts/runtime.py doctor`. Su `seo-audit` reemplazó a la de coreyhaines31, que ahora se llama `seo-audit-corey`.
- **claude-seo-ai** (hainrixz/claude-seo-ai, el «Fixer»): está en `enabledPlugins` de `~/.claude/settings.json`; por confirmar que cargue en una sesión nueva. Trae hooks que piden permiso al escribir fuera del proyecto, también en las carpetas de restaurantes del Escritorio.
- Skills sueltas: `humanizer` (blader), `seo-audit-corey` (coreyhaines31), `diagnose-seo` y `rank-local` (calm-north/seojuice).

| Para qué | Skill |
|---|---|
| Plan de SEO local, ficha de Google, citas y reseñas | `rank-local`; Claude SEO `seo-local` y `seo-maps` |
| Auditoría completa de la web | Claude SEO `seo-audit` (agentes en paralelo); `seo-audit-corey`; `searchfit-seo:seo-audit` |
| Diagnosticar por qué no indexa o no posiciona | `diagnose-seo`; Claude SEO `seo-technical` |
| Arreglar lo encontrado (con revisión) | claude-seo-ai `fix` / `seo-fix-apply` |
| Posición real en Google, clics e indexación | Claude SEO `seo-google` (Search Console, PageSpeed y CrUX; requiere que el usuario conecte su cuenta de Google) |
| Seguir cambios de posición en el tiempo | Claude SEO `seo-drift` |
| Intención de búsqueda y qué página encaja | Claude SEO `seo-sxo`; `searchfit-seo:keyword-clustering` |
| Que lo citen las IA (ChatGPT, Gemini, AI Overviews, Perplexity) | Claude SEO `seo-geo`; `searchfit-seo:ai-visibility` |
| Datos estructurados | Claude SEO `seo-schema`; `searchfit-seo:schema-markup` |
| Imágenes, sitemap y página a página | Claude SEO `seo-images`, `seo-sitemap`, `seo-page` |
| Páginas por servicio | `searchfit-seo:content-brief`, `searchfit-seo:create-content`; Claude SEO `seo-content` |
| Que los textos no suenen a IA (web, ficha, respuestas a reseñas) | `humanizer`, siempre antes de entregar un texto |
| Competencia de la zona | agente `searchfit-seo:competitor-analyzer`; Claude SEO `seo-competitor-pages` |
| Ver Google y los directorios | navegador del panel; `brightdata-plugin:search` y `brightdata-plugin:scrape` |
| Buscar skills nuevas | `find-skills` |

- **De pago, solo con okey del usuario:** Bright Data y las extensiones de Claude SEO (DataForSEO, Firecrawl, Ahrefs, SE Ranking, Profound, Moz…). Sin su okey, mira Google y los directorios con el navegador del panel.
- **Search Console:** el usuario conecta su propia cuenta de Google (o la del cliente, con su permiso). Nunca se piden ni se escriben contraseñas.
- Ahrefs y Similarweb necesitan conectarse con `/mcp`; sin eso no se usan.
- Igual que en `/web`: antes de instalar una skill nueva, léela entera y **pregunta al usuario**.

## El proceso, siempre en este orden

### 1. Foto de partida
- **Búsquedas objetivo:** de 5 a 10, como las buscaría alguien de la zona: «restaurante + barrio o playa», «dónde comer en + zona», «tipo de cocina + ciudad» y servicios («comuniones + ciudad», «menú del día + zona»). Agrúpalas con `searchfit-seo:keyword-clustering`.
- **Posición actual:** busca cada una en Google y en Google Maps desde el navegador del panel y apunta en qué puesto sale el restaurante y quién sale delante. La posición en el mapa cambia según desde dónde se busque, así que apunta también desde dónde (por ejemplo, «búsqueda sin ubicación, idioma español»).
- **La ficha:** cuál es (puede haber varias o duplicadas), quién la gestiona, nota, número de reseñas, si responden, categorías, horario, fotos y enlace a la web.
- **Directorios:** NAP en la web antigua, TripAdvisor, TheFork, restaurantguru, Páginas Amarillas, Facebook, Instagram y los de la zona. Apunta cada diferencia.
- **Competencia:** los tres primeros del mapa en las búsquedas principales: categorías, reseñas, fotos y lo que hacen mejor.
- **La web:** auditoría con `searchfit-seo:seo-audit` (velocidad, móvil, datos estructurados, títulos, problemas de seguridad como spam inyectado).

Todo va a `docs/SEO.md` con fecha. **Esta foto de partida es la línea base** para medir.

### 2. Plan y okey del usuario
Propón, en este orden:
- el **NAP oficial** (uno solo, el de la ficha de Google si es correcto) y qué hay que cambiar en cada sitio;
- la **categoría principal** y las secundarias, con el motivo;
- lo que falta en la ficha (horario, atributos, carta, fotos, enlace de reserva a nuestra web);
- las **páginas por servicio** de la web (eventos y celebraciones, menú del día, grupos…) solo si hay búsquedas reales detrás;
- cómo se van a pedir y responder las reseñas.

**Enséñaselo al usuario y espera su okey.** Lo que dependa del dueño (acceso a la ficha, datos, fotos) se apunta en `docs/PENDIENTE.md` y en un mensaje listo para mandarle.

### 3. La web (lo que sí está en nuestra mano)
- **NAP** igual que en la ficha, en el pie de todas las páginas y en texto, no solo en imagen.
- **Datos estructurados:** `Restaurant` (o el subtipo que encaje) con `address`, `telephone`, `openingHoursSpecification`, `servesCuisine`, `priceRange`, `menu`, `acceptsReservations`, `sameAs` con los perfiles oficiales y `hasMap`; `Menu` con la carta. `geo` solo con coordenadas confirmadas. Valídalos con la prueba de resultados enriquecidos de Google.
- **Cada página:** título y descripción propios con la zona y el servicio, un solo `h1`, URL clara y texto real (no solo fotos).
- **Páginas por servicio** con contenido propio de ese restaurante: fotos, qué incluye, para cuántos, cómo reservar.
- **Técnico:** `sitemap.xml`, `robots.txt` sin bloquear lo público y bloqueando `/panel`, `/reserva/` y `/api/`; enlace canónico; imágenes con `alt` útil y tamaño ajustado; buena nota en móvil.
- **Que no se pierda la animación de `/web`:** el contenido tiene que estar en el HTML aunque no haya JavaScript.
- `npm test` en verde.

### 4. Fuera de la web (preparado para que lo haga el dueño o el usuario)
- **Ficha de Google:** textos listos para pegar (descripción, servicios, atributos, horario, horario especial de festivos) y la lista de fotos que hacen falta (fachada, interior, terraza, platos, equipo), con nombre de archivo descriptivo.
- **Directorios:** una tabla con el sitio, el dato que está mal, el correcto y el enlace para corregirlo.
- **Reseñas:**
  - la invitación tras «Ha venido» va a **todos** los clientes, sin filtrar;
  - el enlace de reseña sale del `googlePlaceId`; sin él no se envían invitaciones;
  - borradores de respuesta para las reseñas recientes, buenas y malas, con el tono del restaurante y sin datos personales del cliente. Las respuestas las publica el dueño o el usuario.
- **Publicaciones en la ficha:** un calendario mensual (menú del día, eventos, temporada, platos nuevos) con el texto y la foto de cada una.

### 5. Medir cada mes
- Repite las búsquedas objetivo en las mismas condiciones que en la foto de partida y apunta la posición en `docs/SEO.md`.
- Apunta también reseñas nuevas, nota y si se respondieron.
- Si el dueño da acceso a las estadísticas de la ficha (llamadas, cómo llegar, clics a la web) o a Search Console, añádelas.
- Cuenta al usuario qué ha subido, qué no y qué toca el mes siguiente.

### 6. Cerrar
- Actualiza `docs/SEO.md` y `docs/PENDIENTE.md` del restaurante.
- Guarda en memoria y en este archivo lo que el usuario haya aprobado o rechazado.
