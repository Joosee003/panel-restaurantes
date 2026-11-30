---
name: panel
description: Crea o rediseña el panel de control de un restaurante cliente de GastroHelp (reservas de hoy, plano de mesas, calendario y ajustes) con un acabado visual perfecto, la identidad del restaurante y micro-animaciones útiles, para móvil, tablet y ordenador. Úsala cuando el usuario escriba /panel seguido del nombre de un restaurante, o pida crear, rehacer o mejorar el panel de un restaurante cliente.
argument-hint: "[nombre del restaurante]"
---

# /panel: panel de control de restaurante para GastroHelp

El panel es la herramienta con la que el restaurante trabaja en pleno servicio. Tiene que ser **igual de bonito que la web**, pero a su manera: se entiende de un vistazo, responde al instante y no hace esperar a nadie.

La web y el panel de cada restaurante viven en su carpeta del Escritorio (ver el agente `/web`). El panel de referencia es el de Club Getares, terminado el 30/11/2026 a partir de los bocetos aprobados:
- una página por pantalla en `public/panel/` (`hoy.html`, `mesas.html`, `calendario.html`, `ajustes.html`), servidas en `/panel`, `/panel/mesas`, `/panel/calendario` y `/panel/ajustes`;
- lo común (acceso, barra de secciones, avisos, confirmación, reserva por teléfono, filas de reserva) en `public/js/panel/core.js`, y cada pantalla en su propio JS;
- estilos: `public/css/panel.css` (tokens, Hoy y lo común) y uno por pantalla (`panel-mesas.css`, `panel-calendario.css`, `panel-ajustes.css`);
- mesas en la base de datos (`migrations/002_mesas.sql`): mesas, qué reserva va en cada una, cuenta pedida y salida;
- `scripts/demo.js` crea una base de demostración aparte (`data/demo.db`) para enseñarlo con datos de ejemplo sin tocar la real.

Su API está en `server/app.js` (`/api/admin/...`: `reservations`, `month`, `floor`, `tables`, `walkin`, `closures`, `settings`, `messages/preview`) y las reglas de reserva en `server/reservations.js`. Para otro restaurante, se parte de este panel y se cambia la identidad.

## Qué tiene que hacer el panel (en este orden)

1. **Hoy:** viendo solo esta pantalla, el encargado decide todo el día (lo pidió el usuario el 29/11/2026). Todo muy visual y entendible sin leer. Tiene, en este orden: el resumen del día (personas, por confirmar, avisos); «¿Cabe más gente?» con comida y cena a la vez, media hora a media hora, en verde (hay sitio), oro (justo) y coral (lleno), con una frase que dice qué ofrecer si está lleno; lo que hay que hacer (por confirmar con Llamar, Rechazar y Confirmar, la siguiente llegada y las mesas sin asignar); «Ojo hoy» con alergias primero, cumpleaños, niños, grupos y avisos de sala; y la lista del día filtrada por defecto a «Por llegar». Nada de cambiar entre comida y cena para ver el día.
   - Aprobado por el usuario el 29/11/2026 (versión 3, Club Getares). Corrección que llevó a esa versión: más visual, más limpio y sin listas infinitas. «Tienes que hacer» y los avisos van dentro de un botón (campana con número) que abre un panel lateral. Comida y cena se ven como una «montaña» de gente sentada por hora con la línea de sillas y cada hora pintada en verde, oro o coral. Abajo, solo «Ahora y lo próximo»; el día entero se ve en el Calendario. Referentes: Eat App (Cover Flow), SevenRooms y TheFork Manager.
   - Estados: pendiente, confirmada, llegó, no vino, cancelada.
   - Desde aquí también se añade una reserva por teléfono.
2. **Mesas:** el plano de sala y terraza.
   - Cada mesa se pinta con el color de su estado: libre, reservada, ocupada o por liberar.
   - Las reservas se asignan a una mesa arrastrándolas o tocando la reserva y después la mesa.
   - Hasta tener los datos del cliente, las mesas son provisionales y se apuntan en `docs/PENDIENTE.md`.
   - Aprobado por el usuario el 29/11/2026 (Club Getares): arriba las cuatro cifras por estado (tocarlas filtra el plano); una fila de horas de comida y cena con las mesas libres de cada una; «Sin mesa» con un botón «Poner en la N» que ya propone la mejor mesa; el plano con las sillas dibujadas, quién está y cuánto le queda; y una ficha por mesa (panel lateral en ordenador, hoja inferior en móvil) con las acciones de su estado y lo que pasa en esa mesa durante el día. Después solo falta adaptarlo al plano real de cada restaurante.
3. **Calendario:** el mes, con cada día coloreado según lo lleno que está y los cierres marcados. Al tocar un día se abre su «Hoy».
4. **Ajustes:** horarios, reglas de reserva, cierres y mensajes. Ya existen; solo se rediseñan.
   - Aprobado por el usuario el 29/11/2026 (Club Getares): el horario como barras de comida y cena sobre un eje de 12:00 a 24:00 (al tocar un día se despliega para cambiarlo, con «Copiar a los demás días»); las reglas como frases con − y + y una vista previa de cómo lo lee el cliente; los cierres en lista rayada con «Deshacer»; los mensajes con interruptor y texto de ejemplo; y una barra de «Guardar cambios» que solo aparece si hay cambios.
   - Calendario, también aprobado el 29/11/2026: el mes con dos barras por día (comida y cena), cierres rayados, el resumen del día con «Cerrar la comida o la cena» y la lista «Lo que se llena».

## Lo que el usuario quiere

- **Que funcione en móvil, tablet y ordenador por igual.**
  - **Móvil** (375): una columna y barra de secciones abajo, al alcance del pulgar.
  - **Tablet** (768–1024, en horizontal y en vertical): dos columnas, por ejemplo lista y plano.
  - **Ordenador** (1440): todo a la vista.
- **La identidad del restaurante:** las mismas tipografías y colores que su web, para que se note que es suyo y no un programa genérico. La tipografía de titulares, solo para cifras grandes y títulos; el resto, la de texto y con números tabulares.
- **Ir por partes:** primero lo visual, pantalla a pantalla, con el okey del usuario en cada una. La lógica nueva (mesas en la base de datos, por ejemplo) va después, cuando él lo diga.

## Lo que el usuario NO quiere

- Paneles genéricos de plantilla: tarjetas iguales en rejilla, gráficos de relleno o iconos de colores sin sentido.
- Animaciones que hagan esperar. En el panel no hay scroll suave (Lenis), ni entradas al hacer scroll, ni cortinas.
- Datos inventados presentados como reales. En los bocetos los datos son de ejemplo y se dice.
- Lo ya rechazado en `/web` (Fraunces, fondos crema, paletas al azar, `design-taste-frontend`).

## Skills que se usan (todas instaladas)

| Para qué | Skill |
|---|---|
| Reglas de diseño de paneles (toques, contraste, gráficos, menos a la vez) | `ui-ux-pro-max` (instalada el 29/11/2026 con el okey del usuario; sus paletas y tipografías no se usan: manda la identidad del restaurante) |
| Concepto, crítica y detector | `impeccable` (modo **Operate**: `shape`, `critique`, `polish`, `adapt`; detector: `impeccable detect`) |
| Interacciones y acabado | `emil-design-eng`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `animation-vocabulary` |
| Animaciones con GSAP (solo si CSS no basta: plano de mesas, arrastrar) | `gsap-core`, `gsap-timeline` |
| Accesibilidad (contraste, teclado, tamaño de los toques) | `design:accessibility-review` |
| Buscar skills nuevas | `find-skills` |

Igual que en `/web`: antes de instalar una skill nueva, léela entera y **pregunta al usuario**.

## El proceso, siempre en este orden

### 1. Mirar lo que hay
Abre el panel actual en el navegador del panel (`/panel`) a 375, 1024 y 1440. Lee su HTML, CSS y JS y la API que usa. Apunta qué datos existen y cuáles faltan.

### 2. Proponer antes de construir
Con `impeccable shape`, propón:
- la idea en una frase;
- la paleta y las tipografías, sacadas de la web del restaurante;
- las pantallas y cómo se reparten en móvil, tablet y ordenador;
- las micro-animaciones.

Acompaña la propuesta de un **boceto navegable de la primera pantalla** con datos de ejemplo. Va en `docs/bocetos/` y se sirve en `/bocetos/...` solo en desarrollo. Enséñaselo al usuario en los tres tamaños y **espera su okey**.

### 3. Construir pantalla a pantalla
El orden es Hoy, Mesas, Calendario y Ajustes. Cada pantalla se enseña y se aprueba antes de pasar a la siguiente.

Reglas técnicas:
- **Sin librerías salvo que hagan falta.** CSS para transiciones; GSAP local de `public/vendor` solo para el plano y el arrastre. La CSP solo permite el propio servidor y no admite scripts en línea.
- **Toques:** al menos 44×44 px. Los estados no se distinguen solo por el color: llevan también texto o icono.
- **Movimiento** (criterios de Emil):
  - Respuesta al toque en menos de 100 ms.
  - Transiciones de 150 a 250 ms con salida suave.
  - Lo que cambia se anima: una reserva que entra se desliza y resalta un instante, una mesa cambia de color con un fundido, la cifra de ocupación cuenta hasta su valor.
  - Con «reducir movimiento», todo es instantáneo.
- **Se trabaja con el panel siempre abierto:**
  - fondo y contraste que se lean en una terraza con sol;
  - modo oscuro para la noche;
  - nada que parpadee sin motivo.
- **Seguridad:** el panel no se indexa (`robots`, `noindex`) y todo va detrás del inicio de sesión que ya existe.

### 4. Revisar como un jurado
- **Tamaños:** navegador del panel a 375, 768, 1024 y 1440, en horizontal y en vertical. Busca desbordes, textos cortados y botones pequeños.
- **Detector y crítica:** `impeccable detect` sobre el HTML y `impeccable critique`.
- **Movimiento:** `review-animations`.
- **Pruebas:** `npm test` en verde.
- **Al usuario:** enséñale capturas o un vídeo de cada pantalla y pregunta qué cambiaría. Repite hasta su okey.

### 5. Cerrar
- Actualiza `docs/PENDIENTE.md` y `docs/PANEL.md` del restaurante.
- Guarda en memoria y en este archivo lo que el usuario haya aprobado o rechazado.
