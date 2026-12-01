---
name: web
description: Crea la web de un restaurante cliente de GastroHelp con nivel de web premiada, con animaciones en toda la página, scroll suave y un concepto propio del sitio, nunca genérica. Úsala cuando el usuario escriba /web seguido del nombre de un restaurante, o pida crear, rehacer o mejorar la web de un restaurante cliente.
argument-hint: "[nombre del restaurante y ciudad]"
---

# /web: web de restaurante para GastroHelp

El objetivo es que el cliente flipe al entrar: una web con una idea propia del sitio, movimiento en toda la página y acabado de web premiada. Nunca una plantilla.

La referencia de lo que le gusta al usuario es la portada del **Club Getares**, en `C:\Users\Usuario\Desktop\Club Social Playa de Getares`:
- plantillas: `server/render.js` (homePage);
- estilos: `public/css/getares.css`;
- movimiento: `public/js/getares.js`.

Úsala para saber el nivel y la técnica que se espera. No copies su aspecto: cada restaurante lleva su propio concepto.

## Lo que el usuario NO quiere

- Webs genéricas, sosas o de plantilla. Le parecieron "una mierda" las hechas con `design-taste-frontend` (taste-skill): **no uses sus sorteos de colores y tipografías ni su regla de "sin efectos en restaurantes"**.
- Texto solo sobre mucho fondo vacío.
- Fotos de platos sueltas con etiquetas tipo "Pescado del día".
- Fotos metidas entre las palabras del texto.
- Fraunces, fondos crema y paletas al azar. El detector de impeccable los marca como "hecho con IA".
- `scroll-world`: está instalada pero es de pago (Monid/Higgsfield). No se usa salvo que el usuario lo pida.

## Skills que se usan (todas instaladas)

| Para qué | Skill |
|---|---|
| Concepto, crítica y detector de diseño | `impeccable` (`shape`, `critique`, `polish`; detector: `impeccable detect`) |
| Método de web premiada | `build-awwwards-quality-sites` |
| Sistema de movimiento GSAP + Lenis | `cinematic-gsap-lenis-motion-system` |
| GSAP | `gsap-core`, `gsap-scrolltrigger`, `gsap-timeline` |
| Acabado e interacciones | `emil-design-eng`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `animation-vocabulary` |
| Buscar skills nuevas | `find-skills` |

**Skills nuevas:** si un restaurante necesita algo que estas no cubren, busca con `find-skills`. Antes de instalar nada, descarga la skill, léela entera (scripts incluidos) y **pregunta al usuario**: una skill corre con todos los permisos.

## El proceso, siempre en este orden

### 1. Preparar el restaurante
- **Carpeta:** cada restaurante va en su propia carpeta del Escritorio, como `Desktop\Club Social Playa de Getares`. Si no existe, cópiala desde la de Getares (servidor, reservas, panel y pruebas), sin `data/`, `.env`, `shots/` ni `.taste-skill/`, y renombra los identificadores. Así se hizo con Getares a partir de Salomé.
- **Datos reales:** busca y verifica nombre, dirección, teléfono, horario, carta, redes, ficha de Google y fotos. Cada dato no confirmado se marca como provisional en `content/` y se apunta en `docs/PENDIENTE.md`. **No inventes** reseñas, premios ni cifras.
- **Fotos:** las del cliente siempre primero. Si no hay, usa fotos con licencia del propio lugar (Wikimedia Commons: la playa, la calle, el barrio) y platos parecidos, como sustitutas. Acredítalas en `/creditos` y lista en `docs/PENDIENTE.md` las fotos que hay que hacer.

### 2. Proponer el concepto ANTES de construir
Con `impeccable shape` y `build-awwwards-quality-sites`, plantea una idea propia del sitio. Por ejemplo, para Getares fue «Un día en Getares»: al bajar pasa el día y el fondo va de la mañana a la noche. La propuesta incluye:
- la idea en una frase;
- la paleta, sacada del lugar;
- la tipografía (una serif con carácter para titulares y una sans legible para el texto);
- las secciones en orden, con la animación principal de cada una.

**Enséñasela al usuario y espera su visto bueno.**

### 3. Construir, empezando por la portada
El usuario trabaja **por partes**: primero la portada y lo visual. Carta completa, reservas y panel después, cuando él lo diga.

Recursos que funcionaron en Getares:
- **Entrada:** cortina breve (unos 1,2 s, solo la primera visita de la sesión), foto a pantalla completa que se acerca despacio y el nombre gigante subiendo letra a letra.
- **Foto que se abre:** una ventana pequeña que al bajar se agranda hasta llenar la pantalla, con un titular que aparece encima.
- **Sección editorial:** foto vertical a la izquierda, con otra pequeña superpuesta que flota a otra velocidad, y a la derecha titular, entradilla en cursiva, texto legible y tres datos.
- **Carta en portada:** grupos con precios, y la foto del plato siguiendo al cursor. En la cabecera, un elemento que gira con el scroll (la paellera en círculo con un anillo de texto).
- **Galería horizontal fijada:** las fotos pasan en horizontal mientras un elemento cuenta la historia (un sol recorriendo las horas y el cielo cambiando de color).
- **Detalles:**
  - años que cuentan hacia arriba;
  - banda de texto que corre y se acelera con el scroll;
  - dirección a tamaño gigante;
  - botón redondo magnético para reservar;
  - nombre enorme en el pie;
  - cursor propio con etiquetas;
  - barra que se esconde al bajar;
  - menú a pantalla completa y botón fijo de reservar en el móvil.

Reglas técnicas:
- **Librerías locales:** GSAP (con ScrollTrigger) y Lenis servidos desde `public/vendor`; la CSP solo permite el propio servidor. Lenis es el **único** motor de scroll suave, conectado a ScrollTrigger por el reloj de GSAP.
- **Fuentes:** descargadas a `public/fonts`, nunca cargadas desde Google, para no enviar datos de los visitantes.
- **Sin JavaScript o con «reducir movimiento»:** todo se ve, quieto y en su estado final.
- **Sin scripts en línea:** el arranque va en `public/js/boot.js`.
- **SEO local:** nombre, dirección y teléfono completos e idénticos a la ficha de Google, y datos estructurados `Restaurant` y `Menu`. Coordenadas solo si están confirmadas.

### 4. Revisar como un jurado y repetir
- **Navegador del panel:** a 1440×900 y en móvil (375). Busca desbordes laterales, textos cortados y elementos que se quedan pegados. Para saltar a una sección usa `__lenis.scrollTo(elemento, { immediate: true })`.
- **Detector de impeccable:** pásalo sobre el HTML renderizado. Corrige lo real y explica los falsos positivos.
- **Movimiento:** repasa con los criterios de Emil (curvas, duraciones, nada lento que haga esperar).
- **Pruebas:** `npm test` en verde.
- **Al usuario:** enséñale el resultado sección a sección y pregunta qué cambiaría. Repite hasta que diga que le gusta.

### 5. Cerrar
- Actualiza `docs/PENDIENTE.md` y `docs/WEB.md` del restaurante.
- Guarda en memoria lo que el usuario haya pedido o rechazado.
