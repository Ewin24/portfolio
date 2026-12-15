import type { BlogPost } from '../../../types'

export const uiux3TypeColor: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-3-type-color',
  slug: 'curso-uiux-3-letra-color',
  series: 'UI/UX for Developers',
  seriesOrder: 3,
  title: 'UI/UX, lección 3: cómo elegir la letra y los colores para que se puedan leer',
  titleEn: 'UI/UX, Lesson 3: How to Choose Type and Colors People Can Read',
  date: '2026-12-15',
  tags: ['UI/UX', 'tipografía', 'color', 'accesibilidad', 'Tailwind CSS', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Cinco tamaños de letra, seis colores con un nombre que dice para qué sirven y una forma de medir si el texto se lee. Con los valores listos para Tailwind CSS 4 y MudBlazor, en modo claro y oscuro, y una etiqueta de estado que se entiende sin ver el color.',
  excerptEn:
    'Five text sizes, six colors with names that say what they are for, and a way to measure whether the text can be read. With values ready for Tailwind CSS 4 and MudBlazor, in light and dark mode, and a status badge that makes sense without seeing its color.',
  content: `Al terminar esta lección vas a tener cinco tamaños de letra, seis colores con nombre y una forma de comprobar que el texto se puede leer. Son pocas piezas, y con ellas se arma casi cualquier pantalla de trabajo.

En la [lección 2](#blog/article/curso-uiux-2-jerarquia) decidiste qué se ve primero con tamaño, peso, posición y espacio. Ahí dijiste "grande" y "más suave". Aquí les pones valores.

**El problema: cada pantalla eligió los suyos**

Busca en un proyecto con un par de años cuántos tamaños de letra y cuántos grises hay. Es común encontrar 13, 14 y 15 píxeles haciendo el mismo trabajo, y varios grises que nadie distingue. Cada uno se eligió mirando una sola pantalla, en un buen monitor y con buena vista.

De ahí salen dos problemas. La aplicación se ve como si la hubieran hecho varias personas sin hablarse. Y hay texto que parte de tus usuarios no puede leer, aunque a ti te parezca bien. Lo primero se arregla con una lista cerrada y lo segundo, midiendo.

**Paso 1. Cinco tamaños, cada uno con su trabajo**

Parte de 16 píxeles para el texto que se lee y arma el resto alrededor. Estos cinco ya existen en Tailwind CSS 4 y en los valores de fábrica de MudBlazor, así que no tienes que configurar nada:

![Lista de cinco tamaños de letra, de mayor a menor. 24 píxeles para el título de la página, 20 para el título de una sección o un total, 16 para el texto que se lee, 14 para tablas y etiquetas y 12 para datos de apoyo, con su nombre en Tailwind y en MudBlazor.](figure/uiux-3-type-color-scale "Los cinco tamaños y para qué sirve cada uno.")

Cinco es la lista de toda la aplicación. En una misma pantalla procura que se noten tres, como viste en la lección anterior. El de 12 resérvalo para lo que se puede ignorar. Si un dato hace falta para decidir, ponlo en 14 o más.

Cuidado con los nombres de MudBlazor: \`Typo.h1\` mide 6rem, unos 96 píxeles. Para el título de una página usa \`Typo.h5\` con \`HtmlTag="h1"\`. Así se ve del tamaño correcto y un lector de pantalla lo sigue anunciando como título principal.

**Paso 2. Largo de línea y altura de línea**

Cuando un renglón es muy largo, al terminarlo cuesta encontrar el siguiente. GOV.UK pone el tope en [75 caracteres por línea](https://design-system.service.gov.uk/styles/layout/). En Tailwind, \`max-w-prose\` limita el ancho a \`65ch\`, es decir, 65 veces el ancho del cero, y queda cerca de esa medida. Tómalo como regla para notas, descripciones y mensajes. Una tabla no lo necesita, porque nadie la lee de corrido.

La altura de línea depende del tamaño. Un párrafo necesita cerca de 1.5 para que los renglones no se peguen. Un título de 24 píxeles con 1.5 se ve partido en dos, y le va mejor algo entre 1.2 y 1.35. \`text-base\` y \`text-2xl\` ya traen 1.5 y 1.33.

**Paso 3. Números que se comparan**

En muchas letras el 1 es más angosto que el 8. En una frase se ve bien. En una columna de importes las cifras dejan de coincidir, y 1,111.00 ocupa menos que 8,888.00.

![Dos tablas con los mismos tres importes. En la primera están alineados a la izquierda y las unidades no coinciden. En la segunda están alineados a la derecha con cifras del mismo ancho y cada unidad queda bajo la anterior.](figure/uiux-3-type-color-numbers "Los mismos importes con dos alineaciones. Esquema conceptual.")

Son dos ajustes: alinear a la derecha y pedir cifras tabulares, que ocupan todas lo mismo. En Tailwind son \`text-right tabular-nums\`. En un CSS propio, \`font-variant-numeric: tabular-nums\`. Funciona si la letra que usas trae esas cifras, así que compruébalo con una columna real. Un número de pedido o un teléfono no se suma ni se compara, y puede quedarse a la izquierda.

**Paso 4. Seis colores, con nombre de trabajo**

Elige cada color por el papel que cumple y ponle ese nombre. Si lo llamas \`blue-600\`, el día que la marca cambie a verde tendrás que buscar en toda la aplicación cuáles azules eran la marca. Estos seis papeles alcanzan para empezar:

- \`surface\`: el fondo.
- \`text\`: lo que se lee.
- \`text-muted\`: etiquetas y datos de apoyo.
- \`border\`: el contorno de los campos y las líneas.
- \`brand\`: la acción principal y los enlaces.
- \`danger\`: errores y acciones que destruyen algo.

En Tailwind CSS 4 van dentro de \`@theme\`, que además crea las clases \`bg-brand\`, \`text-danger\` y las demás:

\`\`\`css
/* resources/css/tokens.css */
@theme {
  --color-surface: #ffffff;
  --color-text: #1c1b1f;
  --color-text-muted: #5b5b66;
  --color-border: #7b8794;
  --color-brand: #0b5cad;
  --color-danger: #b3261e;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-surface: #16191d;
    --color-text: #e6e9ec;
    --color-text-muted: #a3adb8;
    --color-border: #6b7785;
    --color-brand: #8ab4f8;
    --color-danger: #ff9b8f;
  }
}
\`\`\`

En MudBlazor los mismos valores van en un \`MudTheme\`:

\`\`\`csharp
public static class OrdersTheme
{
    public static readonly MudTheme Default = new()
    {
        PaletteLight = new PaletteLight
        {
            Surface = "#ffffff", Background = "#ffffff",
            TextPrimary = "#1c1b1f", TextSecondary = "#5b5b66",
            LinesInputs = "#7b8794", Primary = "#0b5cad", Error = "#b3261e",
        },
        PaletteDark = new PaletteDark
        {
            Surface = "#16191d", Background = "#16191d",
            TextPrimary = "#e6e9ec", TextSecondary = "#a3adb8",
            LinesInputs = "#6b7785", Primary = "#8ab4f8", Error = "#ff9b8f",
            PrimaryContrastText = "#16191d", ErrorContrastText = "#16191d",
        },
    };
}
\`\`\`

Dónde vive cada archivo y cómo evitar que las dos listas se separen está en [la lección 7 del curso de front](#blog/article/curso-front-7-estilos). La paleta de MudBlazor tiene más campos, como \`AppbarBackground\`, que conservan su valor de fábrica hasta que los cambies.

**Paso 5. Usa poco color**

Un color fuerte llama la atención porque casi todo lo demás es neutro. Si el total va en rojo, "Cancelar" en rojo y cada estado en un color vivo, el error que de verdad importa ya no se distingue.

![Dos versiones de una lista de pedidos. En la primera, todos los estados, el aviso y el botón Exportar van en rojo. En la segunda solo va en rojo el pedido con el pago rechazado.](figure/uiux-3-type-color-sparing "El mismo rojo, usado en todo y usado una vez. Esquema conceptual.")

Antes de pintar algo, di en voz alta qué significa ese color. "Rojo es que algo falló o se va a borrar" es una regla. "Para que resalte" no lo es, y para eso tienes el tamaño y el peso.

**Paso 6. El color nunca va solo**

Hay personas que no distinguen el rojo del verde, pantallas al sol e impresiones en blanco y negro. WCAG 2.2 lo exige en su nivel más básico, en el [criterio 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): el color no puede ser la única forma de dar una información.

![Dos listas de pedidos. En la primera, el estado es un punto y solo cambia su color. En la segunda, cada estado está escrito con su palabra dentro de una etiqueta.](figure/uiux-3-type-color-alone "Si quitas el color, la segunda lista dice lo mismo. Esquema conceptual.")

La etiqueta de estado bien hecha lleva siempre la palabra, y el color la acompaña. En Blade:

\`\`\`blade
{{-- resources/views/components/orders/status-badge.blade.php --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'border-brand text-brand',
        'Cancelled' => 'border-danger text-danger',
        default => 'border-border text-text-muted',
    };
@endphp

<span {{ $attributes->class(['inline-block border px-2 text-sm', $tone]) }}>
    {{ $status }}
</span>
\`\`\`

Fíjate en que solo dos estados tienen color. \`Confirmed\` está esperando que alguien lo envíe y \`Cancelled\` avisa que no se toque. \`Draft\` y \`Shipped\` no piden nada, y se quedan en un tono neutro. Las clases están escritas completas porque Tailwind las busca como texto en tus archivos. Si armas \`'text-'.$color\`, no las encuentra. En el curso de front esas clases viven en \`ui/badge\` y este archivo solo le pasa el tono. Aquí están juntas para que las veas de una vez.

En Blazor, con los colores que ya definiste en el tema:

\`\`\`razor
@* Components/Pages/Orders/OrderStatusBadge.razor *@
<MudChip T="string" Variant="Variant.Outlined" Color="Tone">
    @Status
</MudChip>

@code {
    [Parameter, EditorRequired] public OrderStatus Status { get; set; }

    private Color Tone => Status switch
    {
        OrderStatus.Confirmed => Color.Primary,
        OrderStatus.Cancelled => Color.Error,
        _ => Color.Default,
    };
}
\`\`\`

\`MudChip\` mide 14 píxeles de letra en su tamaño normal. Con \`Size.Small\` baja a 12, y el estado es un dato que sí hace falta para decidir.

**Paso 7. Mide el contraste**

El contraste es una razón entre la luz de dos colores. Va de 1:1, sin diferencia, a 21:1, que es negro sobre blanco. Cuánto necesitas depende de qué sea:

![Tres preguntas en orden. Decorativo o deshabilitado no tiene mínimo. Texto de 24 píxeles, o de 18.5 en negrita, pide 3 a 1. Cualquier otro texto pide 4.5 a 1. Lo que queda, como el borde de un campo o un icono necesario, pide 3 a 1.](figure/uiux-3-type-color-contrast "Mínimos de WCAG 2.2, nivel AA, criterios 1.4.3 y 1.4.11.")

Los números del texto vienen del [criterio 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) y el de los controles, del [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). No se redondea: 4.499 no pasa.

![Dos versiones de un formulario corto. En la primera, la ayuda y la fecha están en un gris tan claro que cuesta leerlas. En la segunda, el mismo texto está en un gris más oscuro que sigue siendo secundario.](figure/uiux-3-type-color-faint "Un gris que no se lee y otro que sí. Esquema conceptual.")

Para medir, abre las herramientas de Chrome, pulsa Inspeccionar y pasa el cursor sobre el texto. El recuadro muestra la razón y avisa si es baja. Eso sirve para texto. Para un borde, copia los dos colores en un comprobador de contraste, como el de WebAIM. Estos son los valores de la paleta de arriba, calculados con la fórmula de WCAG contra \`surface\` y cortados a dos decimales sin redondear:

| Token | Claro | Oscuro | Mínimo |
|---|---|---|---|
| \`text\` | 17.12 | 14.46 | 4.5 |
| \`text-muted\` | 6.70 | 7.74 | 4.5 |
| \`brand\` | 6.66 | 8.36 | 4.5 |
| \`danger\` | 6.53 | 8.68 | 4.5 |
| \`border\` | 3.66 | 3.86 | 3 |

El borde está elegido para el uso más exigente, que es el contorno de un campo. El contorno de una tarjeta puede ser más claro, porque no hace falta para entender nada. Un \`#d5d7de\`, por ejemplo, da 1.43. Ese gris no sirve para un campo que solo se reconoce por su borde.

**Paso 8. El modo oscuro es un segundo valor**

Como los componentes piden \`brand\` y no un azul concreto, el modo oscuro se resuelve en la lista de colores. Los componentes no cambian. Eso es lo que hace el bloque \`prefers-color-scheme\` del primer ejemplo.

Lo que no funciona es reutilizar los mismos valores. El azul \`#0b5cad\` tiene 6.66 sobre blanco y solo 2.64 sobre el fondo oscuro. Por eso ahí la marca es un azul claro. Eso arrastra otro cambio que se suele olvidar: el texto de un botón relleno ya no puede ser blanco. En Tailwind usa \`bg-brand text-surface\`, que da 6.66 en claro y 8.36 en oscuro. Haz ese cambio en \`ui/button\`, que en el curso de front lleva \`text-white\`: sobre el azul claro, el blanco da 2.10. La variante \`danger\` necesita lo mismo. En MudBlazor es lo que hace \`PrimaryContrastText\`.

Si nadie te pidió modo oscuro, no lo hagas todavía. Con los nombres puestos, agregarlo después es escribir seis valores más y volver a medir.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Usa cinco tamaños en toda la aplicación | Inventar un tamaño para cada pantalla |
| Limita los párrafos a unos 75 caracteres | Dejar que una nota ocupe todo el monitor |
| Alinea los importes a la derecha con cifras tabulares | Alinear los importes como si fueran texto |
| Nombra el color por su papel | Escribir el hexadecimal en cada vista |
| Guarda el rojo para errores y borrados | Usar rojo para que algo resalte |
| Escribe el estado y acompáñalo con color | Mostrar el estado solo con un punto de color |
| Mide cada par en claro y en oscuro | Confiar en que en tu monitor se ve bien |

**Ejercicio**

Estos estilos son de una lista de pedidos con fondo blanco. La clase \`late\` marca los pedidos atrasados.

\`\`\`css
.order-date    { color: #999999; font-size: 12px; }
.save-button   { background: #f59e0b; color: #ffffff; font-size: 14px; }
.note-input    { border: 1px solid #d0d5dd; }
.amount        { text-align: left; color: #b3261e; }
.late::before  { content: "●"; color: #b3261e; }
.order-notes   { max-width: none; line-height: 1.2; }
\`\`\`

En 15 minutos: mide los tres primeros, los dos de texto con las herramientas del navegador y el borde con un comprobador. Di qué mínimo le toca a cada uno y corrige las seis reglas con los tokens de la lección.

**Una solución posible**

Los tres primeros fallan. La fecha tiene 2.84 y necesita 4.5, porque 12 píxeles no es texto grande. Pasa a \`text-muted\`, con 6.70. El botón blanco sobre naranja tiene 2.14 y también necesita 4.5. Queda con \`brand\` de fondo y \`surface\` en el texto. El borde del campo tiene 1.47 y necesita 3, así que usa \`border\`.

El importe se alinea a la derecha con cifras tabulares y pasa a \`text\`. Estaba en rojo sin que nada hubiera fallado. El punto rojo del atraso se cambia por la palabra "Late" en \`danger\`, y la escribes en el HTML para que se pueda buscar y traducir. Las notas reciben \`max-w-prose\` y una altura de línea de 1.5.

Si preferiste conservar el naranja como marca, se puede. Necesita texto oscuro encima, y para usarlo en enlaces sobre blanco tendrías que oscurecerlo hasta llegar a 4.5.

**Repaso**

- ¿Puedo nombrar para qué sirve cada tamaño de letra que uso?
- ¿Hay algún hexadecimal escrito fuera de la lista de colores?
- ¿Qué significa el rojo en esta aplicación, y lo uso para algo más?
- ¿La pantalla se entiende impresa en blanco y negro?
- ¿Medí el texto suave y los bordes de los campos, en claro y en oscuro?

Ya tienes orden, letra y color. En la [lección 4](#blog/article/curso-uiux-4-formularios) los usas donde más se equivoca la gente, que son los formularios.`,
  contentEn: `By the end of this lesson you will have five text sizes, six named colors and a way to check that the text can be read. They are few pieces, and almost any work screen can be built with them.

In [lesson 2](#blog/article/curso-uiux-2-jerarquia) you decided what gets seen first with size, weight, position and space. There you said "large" and "softer". Here you give those words values.

**The problem: every screen picked its own**

Take a project that is a couple of years old and count the text sizes and the grays. It is common to find 13, 14 and 15 pixels doing the same job, and several grays nobody can tell apart. Each one was picked while looking at a single screen, on a good monitor, with good eyesight.

Two problems come out of that. The application looks as if several people had built it without talking to each other. And there is text that some of your users cannot read, even though it looks fine to you. You fix the first with a closed list and the second by measuring.

**Step 1. Five sizes, each with its job**

Start from 16 pixels for the text people read and build the rest around it. These five already exist in Tailwind CSS 4 and in MudBlazor's defaults, so there is nothing to configure:

![List of five text sizes, from largest to smallest. 24 pixels for the page title, 20 for a section title or a total, 16 for text people read, 14 for tables and labels and 12 for supporting data, with its name in Tailwind and in MudBlazor.](figure/uiux-3-type-color-scale "The five sizes and what each one is for.")

Five is the list for the whole application. On any one screen, aim for three that stand out, as you saw in the previous lesson. Keep 12 for things people can ignore. If a piece of data is needed to decide, set it at 14 or more.

Watch out for the names in MudBlazor: \`Typo.h1\` is 6rem, about 96 pixels. For a page title use \`Typo.h5\` with \`HtmlTag="h1"\`. It looks the right size and a screen reader still announces it as the main heading.

**Step 2. Line length and line height**

When a line is very long, it is hard to find the next one after you finish it. GOV.UK sets the limit at [75 characters per line](https://design-system.service.gov.uk/styles/layout/). In Tailwind, \`max-w-prose\` caps the width at \`65ch\`, meaning 65 times the width of the zero, which lands close to that. Make it a rule for notes, descriptions and messages. A table does not need it, because nobody reads one straight through.

Line height depends on the size. A paragraph needs about 1.5 so the lines do not crowd each other. A 24 pixel title at 1.5 looks split in two, and something between 1.2 and 1.35 suits it better. \`text-base\` and \`text-2xl\` already come with 1.5 and 1.33.

**Step 3. Numbers people compare**

In many typefaces the 1 is narrower than the 8. In a sentence that looks right. In a column of amounts the digits stop lining up, and 1,111.00 takes up less room than 8,888.00.

![Two tables with the same three amounts. In the first they are aligned to the left and the units do not line up. In the second they are aligned to the right with digits of equal width, and each unit sits under the one above.](figure/uiux-3-type-color-numbers "The same amounts with two alignments. Conceptual sketch.")

It takes two settings: align to the right and ask for tabular figures, which all take up the same width. In Tailwind they are \`text-right tabular-nums\`. In your own CSS, \`font-variant-numeric: tabular-nums\`. It works if your typeface includes those figures, so check it with a real column. An order number or a phone number is never added up or compared, and it can stay on the left.

**Step 4. Six colors, named after their job**

Choose each color for the role it plays and give it that name. If you call it \`blue-600\`, the day the brand turns green you will have to search the whole application for which blues were the brand. These six roles are enough to start:

- \`surface\`: the background.
- \`text\`: what people read.
- \`text-muted\`: labels and supporting data.
- \`border\`: the outline of fields, and lines.
- \`brand\`: the main action and links.
- \`danger\`: errors and actions that destroy something.

In Tailwind CSS 4 they go inside \`@theme\`, which also creates the classes \`bg-brand\`, \`text-danger\` and the rest:

\`\`\`css
/* resources/css/tokens.css */
@theme {
  --color-surface: #ffffff;
  --color-text: #1c1b1f;
  --color-text-muted: #5b5b66;
  --color-border: #7b8794;
  --color-brand: #0b5cad;
  --color-danger: #b3261e;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-surface: #16191d;
    --color-text: #e6e9ec;
    --color-text-muted: #a3adb8;
    --color-border: #6b7785;
    --color-brand: #8ab4f8;
    --color-danger: #ff9b8f;
  }
}
\`\`\`

In MudBlazor the same values go in a \`MudTheme\`:

\`\`\`csharp
public static class OrdersTheme
{
    public static readonly MudTheme Default = new()
    {
        PaletteLight = new PaletteLight
        {
            Surface = "#ffffff", Background = "#ffffff",
            TextPrimary = "#1c1b1f", TextSecondary = "#5b5b66",
            LinesInputs = "#7b8794", Primary = "#0b5cad", Error = "#b3261e",
        },
        PaletteDark = new PaletteDark
        {
            Surface = "#16191d", Background = "#16191d",
            TextPrimary = "#e6e9ec", TextSecondary = "#a3adb8",
            LinesInputs = "#6b7785", Primary = "#8ab4f8", Error = "#ff9b8f",
            PrimaryContrastText = "#16191d", ErrorContrastText = "#16191d",
        },
    };
}
\`\`\`

Where each file lives, and how to keep the two lists from drifting apart, is in [lesson 7 of the front-end course](#blog/article/curso-front-7-estilos). The MudBlazor palette has more fields, such as \`AppbarBackground\`, which keep their default value until you change them.

**Step 5. Use little color**

A strong color gets attention because almost everything else is neutral. If the total is red, "Cancel" is red and every status has a bright color, the error that really matters no longer stands out.

![Two versions of an order list. In the first, every status, the notice and the Export button are red. In the second, only the order with the rejected payment is red.](figure/uiux-3-type-color-sparing "The same red, used everywhere and used once. Conceptual sketch.")

Before you color something, say out loud what that color means. "Red means something failed or is about to be deleted" is a rule. "So it stands out" is not, and you have size and weight for that.

**Step 6. Color never goes alone**

Some people cannot tell red from green, some screens are in the sun and some pages get printed in black and white. WCAG 2.2 requires this at its most basic level, in [criterion 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): color cannot be the only way to convey a piece of information.

![Two order lists. In the first, the status is a dot and only its color changes. In the second, each status is written out as a word inside a badge.](figure/uiux-3-type-color-alone "Take the color away and the second list says the same. Conceptual sketch.")

A status badge done right always carries the word, and the color goes along with it. In Blade:

\`\`\`blade
{{-- resources/views/components/orders/status-badge.blade.php --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'border-brand text-brand',
        'Cancelled' => 'border-danger text-danger',
        default => 'border-border text-text-muted',
    };
@endphp

<span {{ $attributes->class(['inline-block border px-2 text-sm', $tone]) }}>
    {{ $status }}
</span>
\`\`\`

Notice that only two statuses have a color. \`Confirmed\` is waiting for someone to ship it and \`Cancelled\` warns people to leave it alone. \`Draft\` and \`Shipped\` ask for nothing, and they stay neutral. The classes are written out in full because Tailwind looks for them as text in your files. If you build \`'text-'.$color\`, it will not find them. In the front-end course those classes live in \`ui/badge\` and this file only passes it the tone. They are together here so you can see them at once.

In Blazor, with the colors you already defined in the theme:

\`\`\`razor
@* Components/Pages/Orders/OrderStatusBadge.razor *@
<MudChip T="string" Variant="Variant.Outlined" Color="Tone">
    @Status
</MudChip>

@code {
    [Parameter, EditorRequired] public OrderStatus Status { get; set; }

    private Color Tone => Status switch
    {
        OrderStatus.Confirmed => Color.Primary,
        OrderStatus.Cancelled => Color.Error,
        _ => Color.Default,
    };
}
\`\`\`

\`MudChip\` text is 14 pixels at its normal size. With \`Size.Small\` it drops to 12, and the status is a piece of data people do need in order to decide.

**Step 7. Measure the contrast**

Contrast is a ratio between the light of two colors. It goes from 1:1, no difference, to 21:1, which is black on white. How much you need depends on what it is:

![Three questions in order. Decorative or disabled has no minimum. Text at 24 pixels, or at 18.5 in bold, asks for 3 to 1. Any other text asks for 4.5 to 1. What is left, such as the border of a field or a necessary icon, asks for 3 to 1.](figure/uiux-3-type-color-contrast "WCAG 2.2 minimums, level AA, criteria 1.4.3 and 1.4.11.")

The numbers for text come from [criterion 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and the one for controls from [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). There is no rounding: 4.499 does not pass.

![Two versions of a short form. In the first, the hint and the date are in a gray so light that they are hard to read. In the second, the same text is in a darker gray that still looks secondary.](figure/uiux-3-type-color-faint "A gray nobody can read and one people can. Conceptual sketch.")

To measure it, open Chrome DevTools, click Inspect and hover over the text. The tooltip shows the ratio and warns you when it is low. That covers text. For a border, copy both colors into a contrast checker, such as the one from WebAIM. These are the values for the palette above, computed with the WCAG formula against \`surface\` and cut to two decimals without rounding:

| Token | Light | Dark | Minimum |
|---|---|---|---|
| \`text\` | 17.12 | 14.46 | 4.5 |
| \`text-muted\` | 6.70 | 7.74 | 4.5 |
| \`brand\` | 6.66 | 8.36 | 4.5 |
| \`danger\` | 6.53 | 8.68 | 4.5 |
| \`border\` | 3.66 | 3.86 | 3 |

The border is chosen for its most demanding use, which is the outline of a field. The outline of a card can be lighter, because nobody needs it in order to understand anything. \`#d5d7de\`, for example, gives 1.43. That gray does not work for a field people only recognize by its border.

**Step 8. Dark mode is a second value**

Since components ask for \`brand\` and not for a particular blue, dark mode is solved in the list of colors. The components do not change. That is what the \`prefers-color-scheme\` block in the first example does.

What does not work is reusing the same values. The blue \`#0b5cad\` has 6.66 on white and only 2.64 on the dark background. That is why the brand is a light blue there. It brings along another change people tend to forget: the text of a filled button can no longer be white. In Tailwind use \`bg-brand text-surface\`, which gives 6.66 in light and 8.36 in dark. Make that change in \`ui/button\`, which has \`text-white\` in the front-end course: on the light blue, white gives 2.10. The \`danger\` variant needs the same. In MudBlazor, \`PrimaryContrastText\` does that job.

If nobody asked you for dark mode, leave it for later. With the names in place, adding it means writing six more values and measuring again.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Use five sizes across the whole application | Inventing a size for each screen |
| Cap paragraphs at about 75 characters | Letting a note fill the whole monitor |
| Align amounts to the right with tabular figures | Aligning amounts as if they were text |
| Name the color after its role | Writing the hex value in each view |
| Keep red for errors and deletions | Using red to make something stand out |
| Write the status and let color go with it | Showing the status with a colored dot alone |
| Measure each pair in light and in dark | Trusting that it looks fine on your monitor |

**Exercise**

These styles belong to an order list on a white background. The \`late\` class marks delayed orders.

\`\`\`css
.order-date    { color: #999999; font-size: 12px; }
.save-button   { background: #f59e0b; color: #ffffff; font-size: 14px; }
.note-input    { border: 1px solid #d0d5dd; }
.amount        { text-align: left; color: #b3261e; }
.late::before  { content: "●"; color: #b3261e; }
.order-notes   { max-width: none; line-height: 1.2; }
\`\`\`

In 15 minutes: measure the first three, the two with text in the browser tools and the border in a contrast checker. Say which minimum applies to each, and fix all six rules with the tokens from the lesson.

**One possible solution**

The first three fail. The date has 2.84 and needs 4.5, because 12 pixels is not large text. It becomes \`text-muted\`, with 6.70. The white on orange button has 2.14 and also needs 4.5. It ends up with \`brand\` as the background and \`surface\` for the text. The border of the field has 1.47 and needs 3, so it uses \`border\`.

The amount goes to the right with tabular figures and becomes \`text\`. It was red although nothing had failed. The red dot for delays is replaced by the word "Late" in \`danger\`, and you write it in the HTML so it can be searched and translated. The notes get \`max-w-prose\` and a line height of 1.5.

If you would rather keep orange as the brand, you can. It needs dark text on top, and to use it for links on white you would have to darken it until it reaches 4.5.

**Review**

- Can I say what each text size I use is for?
- Is there any hex value written outside the list of colors?
- What does red mean in this application, and do I use it for anything else?
- Does the screen make sense printed in black and white?
- Did I measure the muted text and the field borders, in light and in dark?

You now have order, type and color. In [lesson 4](#blog/article/curso-uiux-4-formularios) you use them where people make the most mistakes, which is in forms.`,
  relatedIds: ['uiux-2-hierarchy', 'uiux-4-forms', 'front-7-styles'],
}
