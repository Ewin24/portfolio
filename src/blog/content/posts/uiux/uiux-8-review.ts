import type { BlogPost } from '../../../types'

export const uiux8Review: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-8-review',
  slug: 'curso-uiux-8-revisar',
  series: 'UI/UX for Developers',
  seriesOrder: 8,
  title: 'UI/UX, lección 8: cómo revisar una pantalla, primero con el teclado y después con una persona',
  titleEn: 'UI/UX, Lesson 8: How to Review a Screen, First With the Keyboard and Then With a Person',
  date: '2026-12-15',
  tags: ['UI/UX', 'accesibilidad', 'HTML', 'WCAG'],
  category: 'frontend',
  featured: false,
  excerpt:
    'La última lección del curso. Vas a usar una pantalla sin tocar el ratón, a darle nombre a cada control y a revisarla dos veces: solo, con una lista ordenada, y durante cinco minutos con alguien que intenta hacer una tarea. Al final eliges qué arreglar primero.',
  excerptEn:
    'The last lesson of the course. You will use a screen without touching the mouse, give every control a name and review it twice: alone, with a checklist in order, and for five minutes with someone trying to do one task. At the end you choose what to fix first.',
  content: `Al terminar esta lección vas a poder revisar una pantalla tuya de dos maneras: solo, con una lista que reúne todo el curso, y con una persona, en cinco minutos. También vas a saber elegir qué arreglas primero cuando la lista de problemas es más larga que tu semana.

Antes de las revisiones falta un tema. En la [lección 7](#blog/article/curso-uiux-7-navegacion) vimos cómo se llega a una pantalla. Aquí la usamos sin ratón y sin verla, porque hay personas que trabajan así todos los días, y porque esa prueba encuentra errores de HTML que a simple vista no aparecen.

**El problema: botones que solo existen para el ratón**

Esta barra de acciones de un pedido se ve bien y funciona al hacer clic:

\`\`\`html
<div class="actions">
  <div class="icon" onclick="location.href = '/orders/1042/edit'">
    <svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
  </div>
  <div class="icon" onclick="askCancel(1042)">
    <svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" /></svg>
  </div>
  <input class="search" type="search" placeholder="Search products">
</div>

<style>
  .search:focus { outline: none; }
</style>
\`\`\`

Ahora suelta el ratón y pulsa Tab. Los dos iconos no reciben el foco, porque un \`div\` no es un control. Nadie puede editar ni cancelar el pedido con el teclado. El buscador sí lo recibe, pero el estilo borró el borde que lo indicaba. Y quien usa un lector de pantalla no se entera de que hay un lápiz y una equis.

**Paso 1. Recorre la pantalla solo con el teclado**

No necesitas instalar nada. Aparta el ratón y haz la tarea principal de la pantalla con estas teclas:

- **Tab** y **Shift + Tab** para avanzar y retroceder.
- **Enter** para seguir un enlace, **Enter** o **Espacio** para pulsar un botón.
- **Flechas** para moverte dentro de una lista desplegable o un grupo de opciones.
- **Esc** para cerrar lo que se abrió encima.

Mientras avanzas, mira si llegas a todo lo que se puede pulsar, si en cada momento sabes dónde estás y si el orden sigue el de lectura.

![La misma barra de botones dos veces. En la primera nada indica dónde está el foco. En la segunda el botón Imprimir tiene un anillo alrededor.](figure/uiux-8-review-focus "El foco está en Imprimir en las dos pantallas. Solo en una se nota.")

El anillo lo dibuja el navegador sin que hagas nada. Desaparece cuando alguien escribe \`outline: none\` porque no le gustó al hacer clic. Para darle otro aspecto, usa \`:focus-visible\`, que en un botón aparece al llegar con el teclado y no al hacer clic. Las pautas de accesibilidad WCAG piden que el foco [se vea](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) y que un encabezado fijo [no lo tape por completo](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), las dos en nivel AA.

El orden sale del HTML. Si el foco salta de un lado a otro, mueve las etiquetas en el archivo. No lo arregles con \`tabindex\` mayores que cero: cada control nuevo te obligaría a renumerar los demás.

**Paso 2. Un enlace lleva a otro lugar, un botón hace algo aquí**

Con esa frase eliges casi siempre bien. Editar abre otra página, así que es un enlace. Cancelar abre una pregunta aquí mismo, así que es un botón. Con las etiquetas correctas, el teclado, el foco y el lector de pantalla funcionan sin escribir JavaScript:

\`\`\`html
<div class="actions">
  <a class="icon" href="/orders/1042/edit" aria-label="Edit order 1042">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
  </a>
  <button class="icon" type="button" aria-label="Cancel order 1042">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" /></svg>
  </button>

  <label for="product-search">Search products</label>
  <input id="product-search" type="search">
</div>
\`\`\`

**Paso 3. Cada control tiene un nombre**

Un lector de pantalla anuncia cada control con su nombre y su tipo. Si el botón solo tiene un dibujo, queda el tipo y nada más.

![La misma fila de iconos vista y oída. Sin nombres se oye botón y botón. Con nombres se oye Editar el pedido 1042, enlace, y Cancelar el pedido 1042, botón.](figure/uiux-8-review-names "Lo que se ve es igual. Lo que se oye cambia. La frase exacta depende del lector de pantalla.")

Empieza por el texto visible, que sirve a todos: un botón que dice "Editar" no necesita nada más. Deja el icono solo para cuando de verdad no cabe, y entonces ponle \`aria-label\`. En una tabla incluye el número de pedido, porque veinte botones llamados "Editar" no se distinguen al oírlos.

Los campos toman el nombre de su \`label\`. Como viste en la lección 4, el texto de ejemplo no lo reemplaza: se borra al escribir, y la [guía de nombres del W3C](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) lo trata como último recurso. Las imágenes lo toman de \`alt\`. Si la imagen es un adorno o repite el texto de al lado, déjalo vacío, \`alt=""\`, para que el lector la salte.

**Paso 4. Los títulos y las zonas son el mapa**

Tú recorres la pantalla con los ojos y saltas a lo que buscas. Quien la oye también salta, pero de título en título o de zona en zona. Para eso tienen que existir en el HTML.

![La pantalla de un pedido dividida en zonas con números: el encabezado, el menú, el contenido principal con su título y dos secciones con sus subtítulos.](figure/uiux-8-review-map "Las zonas y los títulos de la página de un pedido.")

Las zonas salen de \`header\`, \`nav\` y \`main\`. Los títulos van de \`h1\` a \`h2\` y \`h3\` según lo que contiene a qué, aunque el tamaño de letra te tiente a elegir otro. Si necesitas un \`h2\` pequeño, hazlo pequeño con CSS.

**Paso 5. El foco entra al diálogo y vuelve**

Un diálogo se abre encima de la página. Si el foco se queda atrás, la persona sigue pulsando Tab por botones que no ve. Y si al cerrar el foco se pierde, vuelve a empezar desde arriba. El [patrón de diálogo del W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) describe el recorrido completo:

![Cuatro pasos. El foco está en Cancelar pedido, entra al diálogo en Conservar el pedido, Tab se mueve solo dentro del diálogo, y al cerrar vuelve a Cancelar pedido.](figure/uiux-8-review-dialog "El recorrido del foco al abrir y cerrar un diálogo.")

El elemento \`dialog\` del navegador ya hace casi todo. Al abrirlo con \`showModal()\`, la página de atrás queda fuera de alcance, Esc lo cierra y el foco regresa al botón que lo abrió:

\`\`\`html
<button type="button" id="open-cancel">Cancel order</button>

<dialog id="cancel-dialog" aria-labelledby="cancel-title">
  <h2 id="cancel-title">Cancel order 1042?</h2>
  <p>Ana Ruiz will get an email. This cannot be undone.</p>
  <form method="post" action="/orders/1042/cancel">
    <button formmethod="dialog" autofocus>Keep the order</button>
    <button>Cancel the order</button>
  </form>
</dialog>

<script type="module">
  const dialog = document.querySelector('#cancel-dialog')
  document.querySelector('#open-cancel').addEventListener('click', () => dialog.showModal())
</script>
\`\`\`

El primer botón cierra sin enviar, gracias a \`formmethod="dialog"\`. Lleva \`autofocus\` porque el mismo patrón aconseja empezar en la opción menos destructiva cuando la acción no se puede deshacer. En Laravel agrega \`@csrf\` al formulario. En Blazor, \`MudDialog\` ya encierra el foco y lo devuelve. Aun así, pruébalo con el teclado.

**Paso 6. Tamaño y movimiento**

El criterio [2.5.8 de WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), nivel AA, pide que lo que se pulsa mida al menos 24 por 24 píxeles CSS. Hay excepciones, por ejemplo los enlaces dentro de una frase o los controles pequeños con suficiente espacio alrededor. Toma 24 como el piso y haz más grandes los botones que se usan mucho.

También hay personas a las que el movimiento en pantalla las marea. Lo dicen en la configuración de su sistema, y tu CSS puede leerlo:

\`\`\`css
:focus-visible {
  outline: 3px solid var(--color-brand);
  outline-offset: 2px;
}

/* Leaves room for the sticky header when focus scrolls the page */
html { scroll-padding-top: 5rem; }

.icon {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  min-height: 2rem;
}

@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation: none !important; transition: none !important; }
}
\`\`\`

**Paso 7. Tres revisiones que encuentran cosas distintas**

Una herramienta automática como axe o Lighthouse se ejecuta en segundos. Pásala primero, porque lo que encuentra se arregla rápido. El equipo de accesibilidad del gobierno británico hizo una página con 143 barreras a propósito y le pasó diez herramientas. [La mejor encontró el 41 %, contando lo que pedía revisar a mano, y un 29 % no lo vio ninguna](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/). La prueba es de 2017 y las herramientas han cambiado, pero el límite sigue: una máquina sabe si un botón tiene nombre, y no sabe si ese nombre se entiende.

![Tabla con tres revisiones. La herramienta encuentra nombres que faltan y contraste bajo. Tú, con la lista, encuentras el orden, los estados y el foco. Una persona encuentra lo que no se entiende.](figure/uiux-8-review-kinds "Qué encuentra cada revisión y qué se le escapa.")

**La revisión a solas, en orden.** Va de lo más caro de cambiar a lo más barato. Si falla uno de los primeros, lo que anotes después puede cambiar cuando lo arregles.

1. **Tarea.** Di en una frase quién llega y a qué. Haz esa tarea y cuenta los pasos. [Lección 1](#blog/article/curso-uiux-1-tarea).
2. **Jerarquía.** Aléjate un metro de la pantalla. Lo que más se nota tiene que ser lo más importante. [Lección 2](#blog/article/curso-uiux-2-jerarquia).
3. **Letra y color.** Ponla en escala de grises. Se tiene que entender igual. [Lección 3](#blog/article/curso-uiux-3-letra-color).
4. **Formularios.** Envíalos mal a propósito. El error aparece junto al campo y nada se borra. [Lección 4](#blog/article/curso-uiux-4-formularios).
5. **Tablas.** Busca un dato concreto con muchas filas cargadas. [Lección 5](#blog/article/curso-uiux-5-tablas).
6. **Estados.** Provoca la carga lenta, el error y el vacío. [Lección 6](#blog/article/curso-uiux-6-estados).
7. **Navegación.** Ábrela desde un enlace directo, en un teléfono. Se tiene que saber dónde estás. [Lección 7](#blog/article/curso-uiux-7-navegacion).
8. **Teclado y nombres.** Repite la tarea sin ratón.

**La revisión con una persona, en cinco minutos.** Busca a alguien que haga ese trabajo, o que se le parezca, y que no haya visto cómo construiste la pantalla.

- **Antes.** Escribe una sola tarea, con una situación y sin las palabras de la pantalla. "Ana Ruiz llamó, ya no quiere lo que pidió ayer" funciona. "Usa el botón Cancelar pedido" le da la respuesta.
- **Al empezar.** Dile que pruebas la pantalla y que todo lo que le cueste es información útil. Pídele que piense en voz alta.
- **Durante.** Quédate en silencio. Jakob Nielsen lo resume en [cállate y deja que hablen ellos](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/). Si te pregunta dónde está algo, responde "¿dónde lo buscarías?". En cuanto ayudas, ya no estás probando la pantalla.
- **Qué anotas.** Dónde se detuvo, qué pulsó antes de acertar y qué dijo, con sus palabras. "Pulsó Editar dos veces buscando cancelar" sirve. "No entendió el menú" ya es tu interpretación.

Una persona no lo encuentra todo. En los proyectos que midió Nielsen, la primera mostraba en promedio [cerca de un tercio](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) de los problemas. Es mucho para cinco minutos, y ya conté [lo que me pasó a mí](#blog/article/once-rondas-de-revision-no-son-un-usuario).

**Paso 8. Elige qué arreglas primero**

Vas a salir con más problemas que tiempo. Haz dos preguntas sobre cada uno: si impide terminar la tarea y a cuántas personas les pasa.

![Cuadrícula con la gravedad y la frecuencia. Impide terminar y les pasa a casi todos: primero. Impide terminar y les pasa a pocos: segundo. Estorba a casi todos: tercero. Estorba a pocos: se anota.](figure/uiux-8-review-priority "Esquema conceptual para ordenar los arreglos.")

Con una sola persona no puedes medir la frecuencia, pero sí estimarla: fíjate si el problema está en el camino que todos recorren o en un rincón. Cuidado con una trampa: "les pasa a pocos" no sirve para descartar lo que deja fuera a quien usa teclado. Para esa persona la tarea no se puede hacer, y por eso va segundo y no al final.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Usar \`button\` y \`a\` para lo que se pulsa | Ponerle un clic a un \`div\` |
| Cambiar el aspecto del foco con \`:focus-visible\` | Borrarlo con \`outline: none\` |
| Escribir el nombre visible, o \`aria-label\` si solo hay icono | Confiar en que el dibujo se entiende |
| Elegir el nivel del título por lo que contiene | Elegirlo por el tamaño de letra |
| Pasar la herramienta y después revisar tú | Dar la pantalla por buena porque salió en verde |
| Dar una situación: "ya no quiere lo que pidió" | Decir qué botón hay que pulsar |
| Anotar lo que hizo y lo que dijo | Anotar lo que crees que pensó |

**Ejercicio**

Este es un producto de la lista. Encuentra los seis problemas y corrígelos. Después ordena con la cuadrícula estas tres notas imaginarias de una sesión: no llegó a Desactivar con el teclado, leyó dos veces el título, no supo que el producto estaba agotado. Te tomará unos quince minutos.

\`\`\`html
<h1>Products</h1>

<h4>Keyboard K2</h4>
<img src="/img/k2.jpg">
<span class="dot dot-red"></span>
<input type="number" placeholder="Stock">
<a onclick="deactivate(17)">x</a>

<style>
  input:focus { outline: 0; }
</style>
\`\`\`

**Una solución posible**

1. El título salta de \`h1\` a \`h4\`. Es un \`h2\`, porque cuelga directamente de Products.
2. La imagen no tiene \`alt\`. Como el nombre está al lado, basta con \`alt=""\`.
3. El punto rojo es la única señal de que está agotado. Escribe "Out of stock" junto al punto.
4. El campo solo tiene texto de ejemplo. Necesita un \`label\` que diga "Stock".
5. La equis es un enlace sin destino, así que no recibe el foco. Desactivar hace algo aquí: es un \`button\` con el texto "Deactivate".
6. El estilo borra el foco del campo. Quita esa regla.

De las tres notas, la primera en arreglarse es no saber que estaba agotado: está a la vista de todos y puede acabar en un pedido que no se entrega. Sigue el botón al que no se llega con el teclado, que impide terminar a menos personas. Leer dos veces el título solo se anota.

**Repaso**

- ¿Puedo hacer la tarea principal sin tocar el ratón?
- ¿Veo en todo momento dónde está el foco, también al cerrar un diálogo?
- ¿Cada icono, campo e imagen tiene un nombre que se entiende sin verlo?
- ¿Los títulos, leídos solos, cuentan qué hay en la página?
- ¿Alguien que no soy yo hizo la tarea mientras yo callaba?

**Qué hacer la próxima semana**

Elige una sola pantalla real, la que más se usa de las que mantienes. El primer día haz la revisión a solas y anota sin arreglar nada. El segundo, corrige lo que impide terminar la tarea. El tercero, siéntate cinco minutos con una persona. Con lo que anotes, elige un arreglo más y repite con ella o con alguien distinto.

Aquí termina el curso. Te quedas con una lista que puedes volver a usar en cada pantalla. Si llegaste directo a esta parte, el otro curso explica cómo ordenar el código que hay debajo, en Laravel y en Blazor: empieza por [las piezas de una pantalla](#blog/article/curso-front-1-piezas).`,
  contentEn: `By the end of this lesson you will be able to review one of your screens in two ways: alone, with a checklist that gathers the whole course, and with a person, in five minutes. You will also know how to choose what to fix first when the list of problems is longer than your week.

One subject is left before the reviews. In [lesson 7](#blog/article/curso-uiux-7-navegacion) we saw how people get to a screen. Here we use it without a mouse and without seeing it, because some people work that way every day, and because that test finds HTML mistakes that do not show at a glance.

**The problem: buttons that only exist for the mouse**

This action bar for an order looks fine and works when you click:

\`\`\`html
<div class="actions">
  <div class="icon" onclick="location.href = '/orders/1042/edit'">
    <svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
  </div>
  <div class="icon" onclick="askCancel(1042)">
    <svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" /></svg>
  </div>
  <input class="search" type="search" placeholder="Search products">
</div>

<style>
  .search:focus { outline: none; }
</style>
\`\`\`

Now let go of the mouse and press Tab. The two icons never get focus, because a \`div\` is not a control. Nobody can edit or cancel the order with the keyboard. The search box does get focus, but the style removed the outline that showed it. And people who use a screen reader never find out there is a pencil and a cross.

**Step 1. Go through the screen with the keyboard only**

There is nothing to install. Put the mouse aside and do the main task of the screen with these keys:

- **Tab** and **Shift + Tab** to move forward and back.
- **Enter** to follow a link, **Enter** or **Space** to press a button.
- **Arrow keys** to move inside a drop-down list or a group of options.
- **Esc** to close whatever opened on top.

As you go, check whether you can reach everything that can be pressed, whether you always know where you are and whether the order follows the reading order.

![The same row of buttons twice. In the first one nothing shows where focus is. In the second one the Print button has a ring around it.](figure/uiux-8-review-focus "Focus is on Print in both screens. Only one of them shows it.")

The browser draws that ring without any work from you. It goes away when someone writes \`outline: none\` because they disliked it on click. To give it another look, use \`:focus-visible\`, which on a button shows up when you arrive with the keyboard and not when you click. The WCAG accessibility guidelines ask for focus to [be visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and for a sticky header [not to hide it completely](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), both at level AA.

The order comes from the HTML. If focus jumps around, move the tags in the file. Do not fix it with \`tabindex\` values above zero: every new control would force you to renumber the rest.

**Step 2. A link goes somewhere else, a button does something here**

That sentence picks the right one almost every time. Edit opens another page, so it is a link. Cancel opens a question right here, so it is a button. With the right tags, the keyboard, the focus and the screen reader work without writing any JavaScript:

\`\`\`html
<div class="actions">
  <a class="icon" href="/orders/1042/edit" aria-label="Edit order 1042">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
  </a>
  <button class="icon" type="button" aria-label="Cancel order 1042">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" /></svg>
  </button>

  <label for="product-search">Search products</label>
  <input id="product-search" type="search">
</div>
\`\`\`

**Step 3. Every control has a name**

A screen reader announces each control with its name and its type. If the button only has a drawing, all that is left is the type.

![The same row of icons seen and heard. Without names you hear button and button. With names you hear Edit order 1042, link, and Cancel order 1042, button.](figure/uiux-8-review-names "What you see is the same. What you hear changes. The exact phrase depends on the screen reader.")

Start with visible text, which works for everyone: a button that says "Edit" needs nothing else. Keep the lone icon for when the text truly does not fit, and then give it an \`aria-label\`. In a table, include the order number, because twenty buttons called "Edit" cannot be told apart by ear.

Fields take their name from their \`label\`. As you saw in lesson 4, sample text does not replace it: it disappears as you type, and the [W3C naming guide](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) treats it as a last resort. Images take theirs from \`alt\`. If the image is decoration or repeats the text beside it, leave it empty, \`alt=""\`, so the screen reader skips it.

**Step 4. Headings and regions are the map**

You scan the screen with your eyes and jump to what you want. People who listen to it jump too, but from heading to heading or from region to region. For that, both have to exist in the HTML.

![The page of an order split into numbered regions: the header, the menu, the main content with its heading and two sections with their subheadings.](figure/uiux-8-review-map "The regions and headings of an order page.")

The regions come from \`header\`, \`nav\` and \`main\`. Headings go from \`h1\` to \`h2\` and \`h3\` according to what contains what, even when the font size tempts you to pick another one. If you need a small \`h2\`, make it small with CSS.

**Step 5. Focus goes into the dialog and comes back**

A dialog opens on top of the page. If focus stays behind, the person keeps pressing Tab through buttons they cannot see. And if focus is lost when it closes, they start again from the top. The [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) describes the whole trip:

![Four steps. Focus is on Cancel order, it enters the dialog on Keep the order, Tab moves only inside the dialog, and on closing it returns to Cancel order.](figure/uiux-8-review-dialog "Where focus goes when a dialog opens and closes.")

The browser's own \`dialog\` element does almost all of it. When you open it with \`showModal()\`, the page behind is out of reach, Esc closes it and focus returns to the button that opened it:

\`\`\`html
<button type="button" id="open-cancel">Cancel order</button>

<dialog id="cancel-dialog" aria-labelledby="cancel-title">
  <h2 id="cancel-title">Cancel order 1042?</h2>
  <p>Ana Ruiz will get an email. This cannot be undone.</p>
  <form method="post" action="/orders/1042/cancel">
    <button formmethod="dialog" autofocus>Keep the order</button>
    <button>Cancel the order</button>
  </form>
</dialog>

<script type="module">
  const dialog = document.querySelector('#cancel-dialog')
  document.querySelector('#open-cancel').addEventListener('click', () => dialog.showModal())
</script>
\`\`\`

The first button closes without sending, thanks to \`formmethod="dialog"\`. It has \`autofocus\` because the same pattern advises starting on the least destructive option when the action cannot be undone. In Laravel, add \`@csrf\` to the form. In Blazor, \`MudDialog\` already keeps focus inside and gives it back. Test it with the keyboard anyway.

**Step 6. Size and motion**

Criterion [2.5.8 of WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), level AA, asks for anything you press to measure at least 24 by 24 CSS pixels. There are exceptions, such as links inside a sentence or small controls with enough space around. Take 24 as the floor and make the buttons people use a lot bigger.

There are also people who get dizzy from motion on screen. They say so in their system settings, and your CSS can read it:

\`\`\`css
:focus-visible {
  outline: 3px solid var(--color-brand);
  outline-offset: 2px;
}

/* Leaves room for the sticky header when focus scrolls the page */
html { scroll-padding-top: 5rem; }

.icon {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  min-height: 2rem;
}

@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation: none !important; transition: none !important; }
}
\`\`\`

**Step 7. Three reviews that find different things**

An automatic tool such as axe or Lighthouse runs in seconds. Run it first, because what it finds is quick to fix. The British government's accessibility team built a page with 143 barriers on purpose and ran ten tools on it. [The best one found 41%, counting what it asked people to check by hand, and no tool saw 29% of them](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/). The test is from 2017 and the tools have changed, but the limit remains: a machine knows whether a button has a name, and does not know whether the name makes sense.

![A table with three reviews. The tool finds missing names and low contrast. You, with the checklist, find the order, the states and the focus. A person finds what does not make sense.](figure/uiux-8-review-kinds "What each review finds and what it misses.")

**The review on your own, in order.** It goes from the most expensive to change to the cheapest. If one of the first points fails, what you note after it may change once you fix it.

1. **Task.** Say in one sentence who comes here and what for. Do that task and count the steps. [Lesson 1](#blog/article/curso-uiux-1-tarea).
2. **Hierarchy.** Step back about three feet from the screen. What stands out most has to be what matters most. [Lesson 2](#blog/article/curso-uiux-2-jerarquia).
3. **Type and color.** Turn it to grayscale. It has to make the same sense. [Lesson 3](#blog/article/curso-uiux-3-letra-color).
4. **Forms.** Send them wrong on purpose. The error shows up beside the field and nothing is wiped. [Lesson 4](#blog/article/curso-uiux-4-formularios).
5. **Tables.** Look for one specific value with many rows loaded. [Lesson 5](#blog/article/curso-uiux-5-tablas).
6. **States.** Force the slow load, the error and the empty state. [Lesson 6](#blog/article/curso-uiux-6-estados).
7. **Navigation.** Open it from a direct link, on a phone. You have to be able to tell where you are. [Lesson 7](#blog/article/curso-uiux-7-navegacion).
8. **Keyboard and names.** Repeat the task without the mouse.

**The review with a person, in five minutes.** Find someone who does that job, or something close to it, and who has not seen how you built the screen.

- **Before.** Write a single task, with a situation and without the words on the screen. "Ana Ruiz called, she no longer wants what she ordered yesterday" works. "Use the Cancel order button" gives the answer away.
- **At the start.** Tell them you are testing the screen and that anything they find hard is useful. Ask them to think out loud.
- **During.** Stay quiet. Jakob Nielsen puts it as [shut up and let the users do the talking](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/). If they ask where something is, answer "where would you look for it?". Once you help, you are no longer testing the screen.
- **What to write down.** Where they stopped, what they pressed before getting it right and what they said, in their words. "Pressed Edit twice looking for cancel" is useful. "Did not understand the menu" is already your interpretation.

One person does not find everything. In the projects Nielsen measured, the first one showed on average [about a third](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) of the problems. That is a lot for five minutes, and I wrote about [what happened to me](#blog/article/once-rondas-de-revision-no-son-un-usuario).

**Step 8. Choose what to fix first**

You will come out with more problems than time. Ask two questions about each one: does it stop people from finishing the task, and how many people does it happen to.

![A grid of severity and frequency. Stops almost everyone from finishing: first. Stops a few from finishing: second. Gets in the way of almost everyone: third. Gets in the way of a few: write it down.](figure/uiux-8-review-priority "Conceptual sketch for putting the fixes in order.")

With a single person you cannot measure frequency, but you can estimate it: check whether the problem sits on the path everyone takes or in a corner. Watch out for one trap: "it happens to few people" is no reason to dismiss what locks out someone who uses a keyboard. For that person the task cannot be done, which is why it goes second and not last.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Use \`button\` and \`a\` for what people press | Put a click handler on a \`div\` |
| Change how focus looks with \`:focus-visible\` | Remove it with \`outline: none\` |
| Write a visible name, or \`aria-label\` if there is only an icon | Trust that the drawing is understood |
| Pick the heading level by what it contains | Pick it by font size |
| Run the tool and then review it yourself | Call the screen good because the tool came out green |
| Give a situation: "she no longer wants what she ordered" | Say which button to press |
| Write down what they did and said | Write down what you think they thought |

**Exercise**

This is one product in the list. Find the six problems and fix them. Then use the grid to put these three imaginary notes from a session in order: could not reach Deactivate with the keyboard, read the title twice, did not realize the product was out of stock. It takes about fifteen minutes.

\`\`\`html
<h1>Products</h1>

<h4>Keyboard K2</h4>
<img src="/img/k2.jpg">
<span class="dot dot-red"></span>
<input type="number" placeholder="Stock">
<a onclick="deactivate(17)">x</a>

<style>
  input:focus { outline: 0; }
</style>
\`\`\`

**One possible solution**

1. The heading jumps from \`h1\` to \`h4\`. It is an \`h2\`, because it sits directly under Products.
2. The image has no \`alt\`. Since the name is right beside it, \`alt=""\` is enough.
3. The red dot is the only sign that it is out of stock. Write "Out of stock" next to the dot.
4. The field only has sample text. It needs a \`label\` that says "Stock".
5. The x is a link with no destination, so it never gets focus. Deactivating does something here: it is a \`button\` with the text "Deactivate".
6. The style removes the focus from the field. Delete that rule.

Of the three notes, the first to fix is not realizing it was out of stock: everyone sees that part, and it can end in an order that never ships. Next is the button the keyboard cannot reach, which stops fewer people from finishing. Reading the title twice just gets written down.

**Review**

- Can I do the main task without touching the mouse?
- Can I always see where focus is, including after closing a dialog?
- Does every icon, field and image have a name that makes sense without seeing it?
- Do the headings, read on their own, tell what is on the page?
- Has someone other than me done the task while I stayed quiet?

**What to do next week**

Pick a single real screen, the most used of the ones you maintain. On the first day, do the review on your own and write things down without fixing any. On the second, fix what stops people from finishing the task. On the third, sit down for five minutes with a person. From what you write down, choose one more fix and repeat with them or with someone else.

This is the end of the course. You keep a checklist you can use again on every screen. If you came straight to this part, the other course explains how to organize the code underneath, in Laravel and in Blazor: start with [the pieces of a screen](#blog/article/curso-front-1-piezas).`,
}
