import type { BlogPost } from '../../../types'

export const front7Styles: Omit<BlogPost, 'readingTime'> = {
  id: 'front-7-styles',
  slug: 'curso-front-7-estilos',
  series: 'Front-End in Large Apps',
  seriesOrder: 7,
  title: 'Front, lección 7: dónde va cada estilo, en la etiqueta, en un componente o en una hoja',
  titleEn: 'Front End, Lesson 7: Where Each Style Goes, in the Tag, in a Component or in a Stylesheet',
  date: '2026-12-15',
  tags: ['frontend', 'CSS', 'Tailwind CSS', 'Laravel', 'blazor', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    '¿Es mejor usar las clases del framework en la etiqueta o crear una hoja de estilos? Empieza por las clases, pasa a un componente cuando se repiten y deja la hoja para lo que las clases no alcanzan. Aquí está el porqué de cada paso, en Laravel y en Blazor.',
  excerptEn:
    'Is it better to use the framework’s classes in the tag or to write a stylesheet? Start with the classes, move to a component when they repeat, and keep the stylesheet for what classes cannot reach. Here is the reason for each step, in Laravel and in Blazor.',
  content: `Al terminar esta lección vas a poder mirar cualquier estilo de una pantalla y decir dónde debería estar: en la etiqueta, en un componente, en una hoja o en un token. Son pocas preguntas, siempre en el mismo orden.

En la [lección anterior](#blog/article/curso-front-6-importar) vimos por dónde entra cada hoja. Ahora decidimos qué merece estar dentro de una. La duda más común es si conviene usar las clases del framework en la etiqueta o crear hojas de estilos. La respuesta corta es empezar por las clases, y en un momento vemos hasta dónde llegan.

**El problema: una tarjeta con sus estilos en tres sitios**

Esta es la tarjeta de un pedido, escrita con prisa:

\`\`\`blade
{{-- orders/index.blade.php --}}
<div class="order-card" style="padding: 22px; border: 1px solid #d8d8d8;">
    <h3 style="font-size: 17px; color: #1c1b1f;">{{ $order->customer->name }}</h3>
    <p class="text-{{ $order->isCancelled() ? 'red' : 'gray' }}-600">Order {{ $order->id }}</p>
    <div style="height: 8px; background: #0b5cad; width: {{ $order->shipped_percent }}%"></div>
</div>

<style>
    .order-card { padding: 16px !important; }
    .order-card p { margin-bottom: 14px !important; }
</style>
\`\`\`

¿Cuánto espacio interior tiene? La etiqueta dice 22 píxeles y el navegador pinta 16, porque el \`!important\` de abajo le gana al \`style\`. Para cambiarlo hay que encontrar las dos reglas y saber cuál manda. Los colores están escritos a mano, así que nadie sabe si \`#d8d8d8\` es el borde de toda la aplicación o solo el de aquí.

Lo peor llega cuando otra pantalla necesita la misma tarjeta. Alguien copia el bloque, ajusta un número, y desde ese día hay dos.

![Dos versiones de la misma pantalla. A la izquierda, la tarjeta del tablero y la de la lista tienen títulos, espacios y botones distintos. A la derecha las dos son iguales.](figure/front-7-card "La misma tarjeta copiada y la misma tarjeta compartida.")

**Paso 1. Las preguntas, en orden**

![Preguntas para decidir dónde va un estilo. Si el valor viene de los datos, va en style. Si se repite con su HTML en otra pantalla, es un componente. Si una clase del framework lo dice, va en la etiqueta. Si no, va en una hoja de estilos.](figure/front-7-decide "Dónde va un estilo. La primera respuesta afirmativa decide.")

Cada sitio sirve para algo y tiene un punto en el que deja de servir:

![Comparación de cuatro sitios para un estilo. El atributo style sirve para un valor que viene de los datos. Las clases sirven para la distribución de un sitio. El componente sirve para lo que se repite. La hoja sirve para lo que las clases no alcanzan.](figure/front-7-places "Para qué sirve cada sitio y cuándo conviene pasar a otro.")

Los colores y las medidas con nombre quedan fuera de esas preguntas, porque los usan los cuatro sitios. Son los tokens, y los vemos en el paso 4.

**Paso 2. Las clases del framework, en la etiqueta**

Para la distribución y los espacios de un sitio concreto, escribe las clases en la etiqueta. Sí, se parece a un \`style\`, pero hay [tres diferencias](https://tailwindcss.com/docs/styling-with-utility-classes#why-not-just-use-inline-styles). Una clase sale de una escala, así que \`p-6\` mide lo mismo en todas partes. Puede responder al puntero o al foco, como \`hover:bg-surface\`. Y puede cambiar con el ancho de la pantalla, como \`md:flex\`. Un \`style\` no hace ninguna de las tres.

También ganas al borrar. Si quitas la etiqueta, se va su estilo. Con una clase propia en una hoja, nadie se atreve a borrarla porque no sabe quién más la usa.

Con Bootstrap es igual: \`d-flex\`, \`gap-2\` y \`mb-3\` van en la etiqueta. En MudBlazor son \`pa-6\` o \`mb-4\`, donde cada número vale 4 píxeles, y se pasan por el parámetro \`Class\`.

**Paso 3. La misma lista repetida pide un componente**

Cuando la misma lista larga aparece en otra pantalla, la reacción natural es crear una clase \`.order-card\` y mover todo ahí. Eso comparte el aspecto, pero el HTML sigue copiado. Lo que se repite es la tarjeta entera, así que comparte la tarjeta:

\`\`\`blade
{{-- components/orders/card.blade.php --}}
@props(['order'])

<article {{ $attributes->class('rounded-sm border border-border bg-surface p-6') }}>
    <h3 class="text-lg font-semibold text-text">{{ $order->customer->name }}</h3>
    <p class="mb-4 text-sm {{ $order->isCancelled() ? 'text-danger' : 'text-text-muted' }}">
        Order {{ $order->id }}
    </p>
    <div class="h-2 w-(--shipped) bg-brand" style="--shipped: {{ $order->shipped_percent }}%"></div>
</article>

{{-- orders/index.blade.php --}}
<x-orders.card :order="$order" class="mb-4" />
\`\`\`

El espacio interior está adentro, porque es parte de la tarjeta. El margen lo pone quien la usa, con \`class="mb-4"\`, porque depende de lo que tenga alrededor.

No pases \`class="p-2"\` para achicarla. La etiqueta tendría \`p-6\` y \`p-2\`, y gana la que esté después en la hoja compilada, sin importar el orden en que las escribiste. Si necesitas una tarjeta compacta, dale una propiedad al componente.

La barra de avance conserva un \`style\`, y solo con el porcentaje, que viene de los datos. La clase \`w-(--shipped)\` usa esa variable como ancho.

La regla no aplica cuando la repetición viene de un \`@foreach\`. Ahí la lista está escrita una sola vez.

Mira también el cambio en el color del texto. La primera versión armaba el nombre juntando \`text-\`, un color y \`-600\`. Tailwind lee tus archivos [como texto plano](https://tailwindcss.com/docs/detecting-classes-in-source-files#dynamic-class-names) y busca nombres completos. \`text-red-600\` no aparece escrito en ninguna parte, así que esa clase no se genera y el texto se queda con el color que tenía. Escribe siempre los nombres enteros y elige entre ellos.

**Paso 4. Un nombre para cada color y cada medida**

\`bg-brand\` y \`border-border\` existen porque alguien los declaró:

\`\`\`css
/* resources/css/tokens.css */
@theme {
    --color-brand: #0b5cad;
    --color-danger: #b3261e;
    --color-surface: #ffffff;
    --color-text: #1c1b1f;
    --color-text-muted: #5b5b66;
    --color-border: #7b8794;
}
\`\`\`

Lo que pones en [\`@theme\`](https://tailwindcss.com/docs/theme) hace dos cosas. Crea la variable CSS, que puedes usar en cualquier hoja, y crea las clases que la usan. Si una variable no necesita clases, declárala en \`:root\`.

El nombre dice para qué sirve el color, no cuál es. \`--color-danger\` sigue siendo correcto si mañana cambia el tono de rojo. \`--color-red\` no diría cuándo usarlo.

En Bootstrap el equivalente son sus variables de Sass. Antes de escribir una regla para cambiar \`.btn-primary\`, define \`$primary\` [antes de importar las variables](https://getbootstrap.com/docs/5.3/customize/sass/#variable-defaults) y todos los componentes salen con tu color.

**Paso 5. La hoja de estilos, para lo que las clases no alcanzan**

Quedan casos en los que no hay etiqueta donde escribir la clase, o la regla es demasiado larga para leerla ahí:

- El HTML que genera una librería, como los días de un calendario.
- El contenido que no controlas, como el texto que alguien escribió en un editor.
- Estados que dependen de varios elementos a la vez.
- Las reglas de impresión de una página completa.

Cada pieza tiene su archivo, importado desde \`app.css\`. Este adapta flatpickr, una librería de calendario:

\`\`\`css
/* resources/css/app.css */
@import "tailwindcss";
@import "flatpickr/dist/flatpickr.css" layer(components);
@import "./tokens.css";
@import "./components/date-picker.css";

/* resources/css/components/date-picker.css */
@layer components {
    .flatpickr-day.selected {
        background: var(--color-brand);
        border-color: var(--color-brand);
        @apply rounded-sm font-semibold;
    }
}
\`\`\`

\`@apply\` copia clases dentro de una regla tuya. Aquí tiene sentido, porque no puedes tocar el HTML del calendario. Si el HTML es tuyo, no lo uses para esconder una lista larga. Volverías a tener una clase con nombre propio que hay que buscar en otro archivo.

Los dos \`components\` del ejemplo son importantes. Tailwind ordena sus estilos en capas, y la capa decide antes que la fuerza del selector. Una regla que escribas fuera de toda capa [le gana a cualquier clase](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), y entonces \`p-6\` deja de funcionar sin que se vea por qué.

![Quién gana cuando dos reglas normales chocan, de menos a más. Los estilos base, la capa de componentes, las clases del framework, el CSS fuera de capas y el atributo style.](figure/front-7-cascade "Quién gana en un proyecto con Tailwind CSS 4, de menos a más.")

Esto explica de dónde sale casi todo \`!important\`. Quien lo escribe está perdiendo contra otra regla y no sabe cuál es. Busca esa regla y corrige su capa o su orden. Si lo dejas, la próxima persona necesitará otro para ganarle al tuyo. La excepción son las clases de espacio de Bootstrap y MudBlazor, que lo traen a propósito para ganarle al componente donde las pones.

**Paso 6. Lo mismo en Blazor**

En Blazor con MudBlazor los colores se declaran en el tema, porque los componentes de la librería los leen de ahí:

\`\`\`csharp
public static class OrdersTheme
{
    public static readonly MudTheme Default = new()
    {
        PaletteLight = new PaletteLight
        {
            Primary = "#0b5cad",
            Error = "#b3261e",
            Surface = "#ffffff",
            TextPrimary = "#1c1b1f",
            TextSecondary = "#5b5b66",
            LinesDefault = "#7b8794",
            LinesInputs = "#7b8794",
        },
    };
}
\`\`\`

\`MudThemeProvider\` recibe ese tema y publica variables como \`--mud-palette-primary\`. Tu \`tokens.css\` les pone los nombres del curso, por ejemplo \`--color-brand: var(--mud-palette-primary)\`. El valor queda escrito una sola vez, y si cambia el tema cambian los dos.

La tarjeta sigue las mismas preguntas:

\`\`\`razor
@* Components/Pages/Orders/OrderCard.razor *@
<MudPaper Class="@($"pa-6 {Class}")" Elevation="0" Outlined="true">
    <MudText Typo="Typo.h6">@Order.CustomerName</MudText>
    <MudText Typo="Typo.body2" Class="mud-text-secondary mb-4">Order @Order.Id</MudText>
    <div class="shipped-bar" style="--shipped: @(Order.ShippedPercent)%"></div>
</MudPaper>

@code {
    [Parameter, EditorRequired] public OrderDto Order { get; set; } = default!;
    [Parameter] public string? Class { get; set; }
}
\`\`\`

\`Class\` lleva los espacios. \`style\` lleva solo el porcentaje, que viene de los datos. El resto de la barra no lo dice ninguna clase de MudBlazor, así que va en la hoja del componente:

\`\`\`css
/* Components/Pages/Orders/OrderCard.razor.css */
.shipped-bar {
    width: var(--shipped);
    height: 0.5rem;
    background: var(--color-brand);
}

/* Components/Pages/Orders/OrdersTable.razor.css */
.orders-table ::deep .mud-table-cell {
    vertical-align: top;
}
\`\`\`

Un archivo \`.razor.css\` [solo afecta a su componente](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/css-isolation?view=aspnetcore-10.0). Al compilar, Blazor agrega un atributo al HTML que escribiste en ese archivo y lo exige en cada regla. Por eso puedes llamar \`.shipped-bar\` a la barra sin pensar en el resto de la aplicación.

Ese atributo no llega al HTML que genera otro componente, como una celda de \`MudTable\`. Para alcanzarlo está \`::deep\`, que necesita un elemento HTML tuyo alrededor. En \`OrdersTable.razor\`, envuelve el \`MudTable\` de la lección 5 en un \`div\` con la clase \`orders-table\`:

![Dos árboles del HTML generado. Sin envoltorio, la tabla de MudBlazor no tiene ningún elemento marcado encima y la regla no la alcanza. Con un div propio alrededor, el div lleva la marca y la regla llega hasta la celda.](figure/front-7-deep "Por qué ::deep necesita un elemento tuyo alrededor. La marca real la genera Blazor.")

Usa \`::deep\` poco. Depende de clases internas de la librería, que pueden cambiar cuando la actualices. Si lo que quieres es un color o un radio, cámbialo en el tema.

\`app.css\` queda para las pocas reglas globales: la letra del \`body\`, los enlaces, el aviso de error. Si una regla nombra una pantalla, ese no es su archivo.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Clases del framework para distribuir un sitio | Una clase nueva para cada \`div\` |
| Un componente cuando la tarjeta se repite | Copiar la lista de clases a otra pantalla |
| Nombres de clase completos | Armar el nombre juntando textos |
| Colores y medidas con nombre | Un color escrito a mano en cada archivo |
| \`style\` para un valor que viene de los datos | \`style\` para un espacio o un color fijo |
| Una hoja por pieza, dentro de su capa | Un bloque \`<style>\` al final de la vista |
| Buscar la regla que te está ganando | Agregar \`!important\` |

**Ejercicio**

Esta es otra forma de filtrar la lista de pedidos, con un enlace por estado:

\`\`\`blade
<div style="display: flex; gap: 10px; margin-bottom: 20px;">
    <a href="/orders?status=Draft" class="filter"
       style="background: {{ $status === 'Draft' ? '#0b5cad' : '#eeeeee' }}">Draft</a>
    <a href="/orders?status=Shipped" class="filter"
       style="background: {{ $status === 'Shipped' ? '#0b5cad' : '#eeeeee' }}">Shipped</a>
</div>

<style>
    .filter { padding: 7px 13px !important; color: #1c1b1f; }
    @media print { .filter { display: none; } }
</style>
\`\`\`

Para cada estilo responde dónde va y por qué. Después escribe el componente del filtro. Fíjate en qué cosas de esos \`style\` vienen de los datos y cuáles solo lo parecen.

**Una solución posible**

El contenedor es distribución de un solo sitio: \`class="mb-6 flex gap-2 print:hidden"\`. Los 10 y 20 píxeles pasan al paso más cercano de la escala. Con \`print:hidden\` sobra el bloque de impresión, porque es una sola regla sobre una etiqueta tuya.

El enlace se repite con su HTML, así que es un componente, \`<x-orders.filter-link :active="$status === 'Draft'">\`. Adentro elige entre dos listas completas: \`bg-brand text-white\` si está activo y \`bg-border text-text\` si no lo está. Agrega \`aria-current="true"\` al activo, para que no dependa solo del color.

El fondo parecía venir de los datos, pero solo hay dos valores posibles y los conoces de antemano. Eso es un estado, y un estado se resuelve con clases. El porcentaje de la tarjeta era distinto, porque podía ser cualquier número.

El \`!important\` desaparece junto con la clase \`.filter\`. El espacio interior queda en el componente, con \`px-3 py-2\`. No quedó nada en una hoja, y está bien. En Blazor sería un \`MudStack\` con \`Row\` y \`Spacing="2"\`, y dentro un componente propio sobre \`MudButton\`.

**Repaso**

- ¿Cada \`style\` de la vista tiene un valor que viene de los datos?
- ¿Hay una lista de clases copiada en dos archivos?
- ¿Algún nombre de clase se arma juntando textos?
- ¿Qué colores están escritos a mano fuera de los tokens?
- ¿Qué regla le estaba ganando a cada \`!important\`?

Ya tienes las piezas: carpetas, vistas partidas, importaciones y estilos. En la [lección 8](#blog/article/curso-front-8-vista-gigante) las usamos todas para desarmar una vista gigante sin romperla.`,
  contentEn: `By the end of this lesson you will be able to look at any style on a screen and say where it belongs: in the tag, in a component, in a stylesheet or in a token. It takes a few questions, always in the same order.

In the [previous lesson](#blog/article/curso-front-6-importar) we saw how each stylesheet gets in. Now we decide what deserves to be inside one. The most common doubt is whether to use the framework's classes in the tag or write stylesheets. The short answer is to start with the classes, and in a moment we will see how far they go.

**The problem: one card with its styles in three places**

This is an order card, written in a hurry:

\`\`\`blade
{{-- orders/index.blade.php --}}
<div class="order-card" style="padding: 22px; border: 1px solid #d8d8d8;">
    <h3 style="font-size: 17px; color: #1c1b1f;">{{ $order->customer->name }}</h3>
    <p class="text-{{ $order->isCancelled() ? 'red' : 'gray' }}-600">Order {{ $order->id }}</p>
    <div style="height: 8px; background: #0b5cad; width: {{ $order->shipped_percent }}%"></div>
</div>

<style>
    .order-card { padding: 16px !important; }
    .order-card p { margin-bottom: 14px !important; }
</style>
\`\`\`

How much inner space does it have? The tag says 22 pixels and the browser paints 16, because the \`!important\` below beats the \`style\`. To change it you have to find both rules and know which one is in charge. The colors are typed by hand, so nobody knows whether \`#d8d8d8\` is the border of the whole application or only of this card.

The worst part comes when another screen needs the same card. Someone copies the block, adjusts a number, and from that day on there are two.

![Two versions of the same screen. On the left, the dashboard card and the list card have different titles, spacing and buttons. On the right both are the same.](figure/front-7-card "The same card copied, and the same card shared.")

**Step 1. The questions, in order**

![Questions to decide where a style goes. If the value comes from data, it goes in style. If it repeats with its HTML on another screen, it is a component. If a framework class says it, it goes in the tag. Otherwise it goes in a stylesheet.](figure/front-7-decide "Where a style goes. The first yes decides.")

Each place is good for something and has a point where it stops being good:

![Comparison of four places for a style. The style attribute is for a value that comes from data. Classes are for the layout of one place. A component is for what repeats. A stylesheet is for what classes cannot reach.](figure/front-7-places "What each place is for and when to move to another.")

Named colors and measures stay out of those questions, because all four places use them. They are the tokens, and we get to them in step 4.

**Step 2. The framework's classes, in the tag**

For the layout and spacing of one particular place, write the classes in the tag. Yes, it looks like a \`style\`, but there are [three differences](https://tailwindcss.com/docs/styling-with-utility-classes#why-not-just-use-inline-styles). A class comes from a scale, so \`p-6\` measures the same everywhere. It can respond to the pointer or to focus, as in \`hover:bg-surface\`. And it can change with the width of the screen, as in \`md:flex\`. A \`style\` does none of the three.

You also gain when deleting. Remove the tag and its styling goes with it. With a class of your own in a stylesheet, nobody dares to delete it because they cannot tell who else uses it.

Bootstrap works the same way: \`d-flex\`, \`gap-2\` and \`mb-3\` go in the tag. In MudBlazor they are \`pa-6\` or \`mb-4\`, where each number is worth 4 pixels, and you pass them through the \`Class\` parameter.

**Step 3. The same list repeated calls for a component**

When the same long list shows up on another screen, the natural reaction is to create an \`.order-card\` class and move everything there. That shares the look, but the HTML is still copied. What repeats is the whole card, so share the card:

\`\`\`blade
{{-- components/orders/card.blade.php --}}
@props(['order'])

<article {{ $attributes->class('rounded-sm border border-border bg-surface p-6') }}>
    <h3 class="text-lg font-semibold text-text">{{ $order->customer->name }}</h3>
    <p class="mb-4 text-sm {{ $order->isCancelled() ? 'text-danger' : 'text-text-muted' }}">
        Order {{ $order->id }}
    </p>
    <div class="h-2 w-(--shipped) bg-brand" style="--shipped: {{ $order->shipped_percent }}%"></div>
</article>

{{-- orders/index.blade.php --}}
<x-orders.card :order="$order" class="mb-4" />
\`\`\`

The inner space lives inside, because it is part of the card. The margin is set by whoever uses it, with \`class="mb-4"\`, because it depends on what is around it.

Do not pass \`class="p-2"\` to make it smaller. The tag would have both \`p-6\` and \`p-2\`, and the winner is whichever comes later in the compiled stylesheet, regardless of the order you wrote them in. If you need a compact card, give the component a property.

The progress bar keeps a \`style\`, holding only the percentage, which comes from the data. The class \`w-(--shipped)\` uses that variable as its width.

The rule does not apply when the repetition comes from a \`@foreach\`. There the list is written only once.

Look at what changed in the text color too. The first version built the name by joining \`text-\`, a color and \`-600\`. Tailwind reads your files [as plain text](https://tailwindcss.com/docs/detecting-classes-in-source-files#dynamic-class-names) and looks for complete names. \`text-red-600\` is not written anywhere, so that class is never generated and the text keeps the color it had. Always write the full names and choose between them.

**Step 4. A name for every color and every measure**

\`bg-brand\` and \`border-border\` exist because someone declared them:

\`\`\`css
/* resources/css/tokens.css */
@theme {
    --color-brand: #0b5cad;
    --color-danger: #b3261e;
    --color-surface: #ffffff;
    --color-text: #1c1b1f;
    --color-text-muted: #5b5b66;
    --color-border: #7b8794;
}
\`\`\`

What you put in [\`@theme\`](https://tailwindcss.com/docs/theme) does two things. It creates the CSS variable, which you can use in any stylesheet, and it creates the classes that use it. If a variable does not need classes, declare it in \`:root\`.

The name says what the color is for, not which color it is. \`--color-danger\` is still right if the shade of red changes tomorrow. \`--color-red\` would not tell you when to use it.

In Bootstrap the equivalent is its Sass variables. Before writing a rule to change \`.btn-primary\`, set \`$primary\` [before importing the variables](https://getbootstrap.com/docs/5.3/customize/sass/#variable-defaults) and every component comes out in your color.

**Step 5. The stylesheet, for what classes cannot reach**

Some cases remain where there is no tag to write the class in, or the rule is too long to read there:

- The HTML a library generates, such as the days of a calendar.
- Content you do not control, such as text someone typed in an editor.
- States that depend on several elements at once.
- The print rules of a whole page.

Each piece has its own file, imported from \`app.css\`. This one adapts flatpickr, a calendar library:

\`\`\`css
/* resources/css/app.css */
@import "tailwindcss";
@import "flatpickr/dist/flatpickr.css" layer(components);
@import "./tokens.css";
@import "./components/date-picker.css";

/* resources/css/components/date-picker.css */
@layer components {
    .flatpickr-day.selected {
        background: var(--color-brand);
        border-color: var(--color-brand);
        @apply rounded-sm font-semibold;
    }
}
\`\`\`

\`@apply\` copies classes into a rule of yours. It makes sense here, because you cannot touch the calendar's HTML. If the HTML is yours, do not use it to hide a long list. You would be back to a class with its own name that has to be looked up in another file.

Both mentions of \`components\` in the example matter. Tailwind arranges its styles in layers, and the layer decides before the strength of the selector does. A rule you write outside every layer [beats any class](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), and then \`p-6\` stops working with no visible reason.

![Who wins when two normal rules clash, from least to most. Base styles, the components layer, the framework's classes, CSS outside layers and the style attribute.](figure/front-7-cascade "Who wins in a project with Tailwind CSS 4, from least to most.")

This explains where almost every \`!important\` comes from. Whoever writes it is losing to another rule and does not know which one. Find that rule and fix its layer or its order. If you leave it, the next person will need another one to beat yours. The exception is the spacing classes in Bootstrap and MudBlazor, which carry it on purpose so they can beat the component you put them on.

**Step 6. The same thing in Blazor**

In Blazor with MudBlazor, colors are declared in the theme, because that is where the library's components read them from:

\`\`\`csharp
public static class OrdersTheme
{
    public static readonly MudTheme Default = new()
    {
        PaletteLight = new PaletteLight
        {
            Primary = "#0b5cad",
            Error = "#b3261e",
            Surface = "#ffffff",
            TextPrimary = "#1c1b1f",
            TextSecondary = "#5b5b66",
            LinesDefault = "#7b8794",
            LinesInputs = "#7b8794",
        },
    };
}
\`\`\`

\`MudThemeProvider\` takes that theme and publishes variables such as \`--mud-palette-primary\`. Your \`tokens.css\` gives them the course's names, for example \`--color-brand: var(--mud-palette-primary)\`. The value is written only once, and when the theme changes both change.

The card follows the same questions:

\`\`\`razor
@* Components/Pages/Orders/OrderCard.razor *@
<MudPaper Class="@($"pa-6 {Class}")" Elevation="0" Outlined="true">
    <MudText Typo="Typo.h6">@Order.CustomerName</MudText>
    <MudText Typo="Typo.body2" Class="mud-text-secondary mb-4">Order @Order.Id</MudText>
    <div class="shipped-bar" style="--shipped: @(Order.ShippedPercent)%"></div>
</MudPaper>

@code {
    [Parameter, EditorRequired] public OrderDto Order { get; set; } = default!;
    [Parameter] public string? Class { get; set; }
}
\`\`\`

\`Class\` carries the spacing. \`style\` carries only the percentage, which comes from the data. No MudBlazor class describes the rest of the bar, so it goes in the component's stylesheet:

\`\`\`css
/* Components/Pages/Orders/OrderCard.razor.css */
.shipped-bar {
    width: var(--shipped);
    height: 0.5rem;
    background: var(--color-brand);
}

/* Components/Pages/Orders/OrdersTable.razor.css */
.orders-table ::deep .mud-table-cell {
    vertical-align: top;
}
\`\`\`

A \`.razor.css\` file [only affects its own component](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/css-isolation?view=aspnetcore-10.0). At build time, Blazor adds an attribute to the HTML you wrote in that file and requires it in every rule. That is why you can call the bar \`.shipped-bar\` without thinking about the rest of the application.

That attribute does not reach the HTML another component generates, such as a \`MudTable\` cell. \`::deep\` is there to reach it, and it needs an HTML element of yours around it. In \`OrdersTable.razor\`, wrap the \`MudTable\` from lesson 5 in a \`div\` with the class \`orders-table\`:

![Two trees of the generated HTML. Without a wrapper, the MudBlazor table has no marked element above it and the rule does not reach it. With your own div around it, the div carries the mark and the rule reaches the cell.](figure/front-7-deep "Why ::deep needs an element of yours around it. Blazor generates the real mark.")

Use \`::deep\` sparingly. It depends on the library's internal classes, which may change when you update it. If what you want is a color or a radius, change it in the theme.

\`app.css\` is left for the few global rules: the \`body\` font, the links, the error notice. If a rule names a screen, that is not its file.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Framework classes to lay out one place | A new class for every \`div\` |
| A component when the card repeats | Copying the list of classes to another screen |
| Complete class names | Building the name by joining strings |
| Colors and measures with a name | A color typed by hand in every file |
| \`style\` for a value that comes from data | \`style\` for a fixed space or color |
| One stylesheet per piece, inside its layer | A \`<style>\` block at the end of the view |
| Finding the rule that is beating yours | Adding \`!important\` |

**Exercise**

This is another way to filter the orders list, with one link per status:

\`\`\`blade
<div style="display: flex; gap: 10px; margin-bottom: 20px;">
    <a href="/orders?status=Draft" class="filter"
       style="background: {{ $status === 'Draft' ? '#0b5cad' : '#eeeeee' }}">Draft</a>
    <a href="/orders?status=Shipped" class="filter"
       style="background: {{ $status === 'Shipped' ? '#0b5cad' : '#eeeeee' }}">Shipped</a>
</div>

<style>
    .filter { padding: 7px 13px !important; color: #1c1b1f; }
    @media print { .filter { display: none; } }
</style>
\`\`\`

For each style, say where it goes and why. Then write the filter component. Look closely at which parts of those \`style\` attributes come from data and which only seem to.

**One possible solution**

The container is the layout of a single place: \`class="mb-6 flex gap-2 print:hidden"\`. The 10 and 20 pixels move to the nearest step of the scale. With \`print:hidden\` the print block is no longer needed, because it is one rule on a tag of yours.

The link repeats along with its HTML, so it is a component, \`<x-orders.filter-link :active="$status === 'Draft'">\`. Inside, it chooses between two complete lists: \`bg-brand text-white\` when active and \`bg-border text-text\` when not. Add \`aria-current="true"\` to the active one, so it does not depend on color alone.

The background seemed to come from data, but there are only two possible values and you know them beforehand. That is a state, and states are handled with classes. The percentage on the card was different, because it could be any number.

The \`!important\` disappears along with the \`.filter\` class. The inner space stays in the component, as \`px-3 py-2\`. Nothing ended up in a stylesheet, and that is fine. In Blazor it would be a \`MudStack\` with \`Row\` and \`Spacing="2"\`, holding a component of your own built on \`MudButton\`.

**Review**

- Does every \`style\` in the view hold a value that comes from data?
- Is there a list of classes copied in two files?
- Is any class name built by joining strings?
- Which colors are typed by hand outside the tokens?
- Which rule was beating each \`!important\`?

You now have the pieces: folders, split views, imports and styles. In [lesson 8](#blog/article/curso-front-8-vista-gigante) we use all of them to take a giant view apart without breaking it.`,
  relatedIds: ['front-6-imports', 'front-8-giant-view', 'uiux-3-type-color'],
}
