import type { BlogPost } from '../../../types'

export const front6Imports: Omit<BlogPost, 'readingTime'> = {
  id: 'front-6-imports',
  slug: 'curso-front-6-importar',
  series: 'Front-End in Large Apps',
  seriesOrder: 6,
  title: 'Front, lección 6: qué importar, en qué archivo y cuándo lo descarga el navegador',
  titleEn: 'Front End, Lesson 6: What to Import, in Which File, and When the Browser Downloads It',
  date: '2026-12-15',
  tags: ['frontend', 'Laravel', 'blazor', 'Vite', 'JavaScript', 'CSS'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Cada hoja, script y librería tiene un lugar donde se importa y un momento en que se descarga. En esta lección aprendes a decidir los dos, en Laravel con Vite y en Blazor con App.razor, _Imports.razor y módulos de JavaScript.',
  excerptEn:
    'Every stylesheet, script and library has a place where it is imported and a moment when it downloads. In this lesson you learn to decide both, in Laravel with Vite and in Blazor with App.razor, _Imports.razor and JavaScript modules.',
  content: `Al terminar esta lección vas a poder tomar cualquier hoja de estilos, script o librería de tu aplicación y decir en qué archivo se importa y en qué momento la descarga el navegador. Lo vemos en Laravel y en Blazor, porque las preguntas son las mismas y cambian los archivos donde se responden.

En la [lección anterior](#blog/article/curso-front-5-blazor-partir-componentes) partimos un componente de Blazor en piezas. Ahora toca conectar esas piezas con lo que necesitan.

**El problema: un layout que lo carga todo**

Así suele terminar el \`<head>\` de una aplicación que creció sin una regla para importar:

\`\`\`blade
<head>
    <link rel="stylesheet" href="/css/app.css?v=12">
    @stack('styles')
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="/js/moment.js"></script>
    <script src="/js/orders.js?v=7"></script>
    <script src="/js/customers.js"></script>
    <style>.card { padding: 10px !important; }</style>
</head>
\`\`\`

Cada línea entró por una buena razón, casi siempre porque una pantalla la necesitaba. El resultado es que todas las pantallas descargan todo. Quien abre la lista de clientes recibe también la librería de gráficas.

Hay tres problemas más escondidos ahí. La dirección de Chart.js no dice versión, así que mañana puede llegar una distinta sin que nadie haya desplegado nada. Los \`?v=7\` los cambia una persona, y el día que se le olvide, los usuarios verán el archivo viejo. El \`!important\` del final está puesto para ganarle a una hoja que se carga en otro orden.

**Paso 1. Antes de importar, mira si el navegador ya lo hace**

La importación más barata es la que no existe. Un calendario sencillo es \`<input type="date">\`. Una ventana modal es \`<dialog>\`. Dar formato a una fecha o a un precio es \`Intl.DateTimeFormat\` e \`Intl.NumberFormat\`. Ninguno necesita una librería.

La regla deja de servir cuando el control del navegador no hace lo que pide la tarea, por ejemplo elegir un rango de fechas en un solo calendario. Ahí una librería se justifica. Lo que no se justifica es tener dos que hacen lo mismo porque cada equipo trajo la suya.

Si después de eso todavía necesitas importar algo, hazte estas preguntas en orden:

![Preguntas para decidir dónde va una importación. Si el navegador ya lo hace, no se importa. Si se usa en todas las páginas, va en la entrada común. Si la página lo necesita al abrirse, va en el archivo de esa página. Si no, se carga con el clic.](figure/front-6-where "Dónde va una importación. La primera respuesta afirmativa decide.")

**Paso 2. Laravel: una entrada común y otra para la página pesada**

En Laravel el que arma los archivos es Vite. Una *entrada* es un archivo desde el que Vite empieza a seguir importaciones. Todo lo que la entrada importa termina en lo que descarga el navegador. Las entradas se declaran en un solo sitio:

\`\`\`js
// vite.config.js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel([
            'resources/css/app.css',             // every page
            'resources/js/app.js',               // every page
            'resources/js/pages/orders/index.js', // the orders page only
        ]),
        tailwindcss(),
    ],
});
\`\`\`

Después, la directiva \`@vite\` las pone en la página. El layout carga las dos comunes. Cada vista pesada agrega la suya con \`@push\`, y la recibe el \`@stack\` que el layout tiene al final de \`body\`, como en la lección 3:

\`\`\`blade
{{-- components/layouts/app.blade.php --}}
<head>
    <title>{{ $title }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <main>{{ $slot }}</main>
    @stack('scripts')
</body>

{{-- orders/index.blade.php --}}
<x-layouts.app title="Orders">
    @push('scripts')
        @vite('resources/js/pages/orders/index.js')
    @endpush

    <button type="button" id="show-totals">Show totals</button>
    <canvas id="order-totals" data-totals="{{ json_encode($totals) }}" hidden></canvas>
</x-layouts.app>
\`\`\`

En \`app.js\` va lo que usan todas las páginas, como el menú o los avisos. Una página merece su propia entrada cuando tiene comportamiento que nadie más usa. Si son tres líneas, déjalas en \`app.js\`, porque un archivo más también cuesta una petición.

Fíjate en lo que desapareció. Ya no hay \`?v=\`, porque al compilar cada archivo recibe un nombre que depende de su contenido, y \`@vite\` [escribe ese nombre por ti](https://laravel.com/docs/13.x/vite#loading-your-scripts-and-styles). Si dos entradas importan lo mismo, Vite puede sacarlo a un archivo compartido.

La vista también le pasa datos al script. Para un valor o una lista corta, usa un atributo \`data-*\` con \`{{ }}\`, que ya escapa el contenido para HTML. Si un script dentro de la vista necesita un objeto, escribe \`const totals = {{ Js::from($totals) }}\`. Lo que no debes hacer es \`"{{ $order->note }}"\` dentro de JavaScript. Ese escape es para HTML, y un salto de línea en la nota rompe el script.

**Paso 3. Las librerías entran por npm, y solo la parte que usas**

Instala con \`npm install chart.js\` e importa desde tu código. La versión queda escrita en el repositorio, la librería sale de tu servidor y Vite puede dejar fuera lo que no usas.

![Comparación entre instalar con npm y enlazar un CDN. Con npm la versión queda en el repositorio, se descarga solo lo importado y depende de tu servidor. Con un CDN la versión va en la dirección, se descarga el archivo completo y depende de otro servidor.](figure/front-6-npm-cdn "Qué cambia entre npm y un CDN. Esquema conceptual, no datos medidos.")

El CDN queda para cuando no hay compilación, o cuando el proveedor solo publica así su script. En ese caso fija la versión exacta y agrega \`integrity\`:

\`\`\`html
<script
    src="https://cdn.jsdelivr.net/npm/chart.js@4.6.3/dist/chart.umd.min.js"
    integrity="sha384-15+MaZPOQzB6LgzespevqKOM2SRE6r5627BhWsFOtm0OQQS0adbw35Gsmt3mxPVE"
    crossorigin="anonymous"
    defer></script>
\`\`\`

Con [\`integrity\`](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity) el navegador calcula la huella del archivo y se niega a ejecutarlo si no coincide con la que escribiste. Si actualizas la versión, tienes que cambiar también la huella.

**Paso 4. Lo que se abre con un clic se descarga con el clic**

La gráfica de totales solo aparece cuando alguien la pide. Entonces su código puede esperar:

\`\`\`js
// resources/js/pages/orders/totals-chart.js
import { Chart, BarController, BarElement, CategoryScale, LinearScale } from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale);

export function drawTotals(canvas, totals) {
    const labels = totals.map((row) => row.month);
    const data = totals.map((row) => row.amount);
    return new Chart(canvas, { type: 'bar', data: { labels, datasets: [{ label: 'Total', data }] } });
}

// resources/js/pages/orders/index.js
const canvas = document.querySelector('#order-totals');

document.querySelector('#show-totals').addEventListener('click', async () => {
    const { drawTotals } = await import('./totals-chart.js');
    canvas.hidden = false;
    drawTotals(canvas, JSON.parse(canvas.dataset.totals));
}, { once: true });
\`\`\`

Hay dos decisiones en esos archivos. La primera es importar cinco piezas de Chart.js y no \`chart.js/auto\`, que las trae todas. Con Chart.js 4.6.3 y Vite 8, el archivo compilado pasa de 216 kB a 143 kB, sin contar la compresión del servidor.

La segunda es el \`import()\` con paréntesis. Vite [separa ese archivo](https://vite.dev/guide/features.html#dynamic-import) y el navegador lo pide cuando se ejecuta la línea. Quien nunca abre la gráfica nunca la descarga.

![Qué descarga el navegador en la página de pedidos. Primero el HTML, después la entrada común y la entrada de pedidos. La gráfica llega solo cuando la persona hace clic en Show totals.](figure/front-6-downloads "Lo que descarga la página de pedidos, en orden. Esquema conceptual, no datos medidos.")

No lleves esto al extremo. Si la gráfica se ve apenas abre la página, un \`import\` normal en la entrada es mejor. Con \`import()\` la persona esperaría una descarga más para ver lo que vino a ver.

**Paso 5. Blazor: _Imports.razor es para el compilador**

En Blazor la palabra "importar" nombra dos cosas. \`_Imports.razor\` le dice al compilador qué espacios de nombres conoce cada componente, y al navegador no le llega nada de eso. Lo que el navegador descarga se declara en \`App.razor\`.

Puede haber un \`_Imports.razor\` en cada carpeta, y [vale para esa carpeta y las que tiene dentro](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#apply-a-layout-to-a-folder-of-components):

\`\`\`razor
@* Components/_Imports.razor: every component *@
@using Microsoft.AspNetCore.Components.Forms
@using Microsoft.AspNetCore.Components.Routing
@using Microsoft.AspNetCore.Components.Web
@using static Microsoft.AspNetCore.Components.Web.RenderMode
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared

@* Components/Pages/Orders/_Imports.razor: the orders folder only *@
@using global::Orders.Web.Components.Pages.Orders.Dialogs
\`\`\`

En el de la raíz pon lo que usa casi cualquier componente. Lo que solo usa pedidos va en la carpeta de pedidos. Si subes todo a la raíz, los diálogos de cada módulo aparecen sugeridos en todos los demás, y dos componentes con el mismo nombre empiezan a chocar.

![Alcance de los archivos de importaciones. El de Components llega a todos los componentes. El de la carpeta Orders llega solo a esa carpeta. El archivo razor.cs no recibe ninguno de los dos.](figure/front-6-imports-scope "Hasta dónde llega cada _Imports.razor.")

Hay dos tropiezos comunes. El primero es que estos archivos no alcanzan a los \`.razor.cs\`, que necesitan sus propios \`using\`. El segundo es el \`global::\` del ejemplo. La carpeta \`Pages/Orders\` crea un espacio de nombres que termina en \`Orders\`, igual que la raíz de la solución. Sin \`global::\`, el compilador busca \`Contracts\` dentro de la carpeta y falla. Si tus carpetas no repiten el nombre de la solución, no lo necesitas.

**Paso 6. Blazor: el orden de las hojas y los scripts**

\`\`\`razor
@* Components/App.razor *@
<head>
    <meta charset="utf-8" />
    <base href="/" />
    <link rel="stylesheet" href="@Assets["_content/MudBlazor/MudBlazor.min.css"]" />
    <link rel="stylesheet" href="@Assets["tokens.css"]" />
    <link rel="stylesheet" href="@Assets["app.css"]" />
    <link rel="stylesheet" href="@Assets["Orders.Web.styles.css"]" />
    <ImportMap />
    <HeadOutlet @rendermode="InteractiveServer" />
</head>
<body>
    <Routes @rendermode="InteractiveServer" />
    <script src="@Assets["_framework/blazor.web.js"]"></script>
    <script src="@Assets["_content/MudBlazor/MudBlazor.min.js"]"></script>
</body>
\`\`\`

\`@Assets\` cumple el papel de \`@vite\`: escribe el nombre del archivo con la huella de su contenido. El orden de las hojas importa porque, cuando dos reglas tienen la misma fuerza, gana la que se carga después. Por eso la librería va primero y lo tuyo va detrás.

![Orden de las hojas de estilo en App.razor. Primero la librería, después los tokens, luego app.css y al final la hoja con los estilos de cada componente, que gana en caso de empate.](figure/front-6-css-order "Orden de carga en App.razor. En un empate gana la que se carga después.")

En Laravel ese orden vive en \`app.css\`: primero Tailwind, después las hojas de terceros, los tokens y tus componentes. Por eso conviene que las vistas no agreguen hojas sueltas.

Para JavaScript, el equivalente del \`import()\` es un módulo al lado del componente. \`OrderDetailPage.razor.js\` exporta una función, \`showLine(elementId)\`, que desplaza la página hasta una línea del pedido. La clase del componente lo carga la primera vez que lo necesita:

\`\`\`csharp
public partial class OrderDetailPage : IAsyncDisposable
{
    [Inject] private IJSRuntime JS { get; set; } = default!;
    private IJSObjectReference? _module;

    private async Task ShowLineAsync(int lineId)
    {
        _module ??= await JS.InvokeAsync<IJSObjectReference>(
            "import", "./Components/Pages/Orders/OrderDetailPage.razor.js");
        await _module.InvokeVoidAsync("showLine", $"line-{lineId}");
    }

    public async ValueTask DisposeAsync()
    {
        try { if (_module is not null) await _module.DisposeAsync(); }
        catch (JSDisconnectedException) { } // the tab is already closed
    }
}
\`\`\`

El módulo se suelta en \`DisposeAsync\`, y la excepción se captura porque la conexión puede haberse cerrado antes. No pongas una etiqueta \`<script>\` dentro de un componente. La [documentación lo desaconseja](https://learn.microsoft.com/en-us/aspnet/core/blazor/javascript-interoperability/location-of-javascript?view=aspnetcore-10.0) en componentes interactivos, porque el script puede no cargarse cuando esperas.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Una entrada común y otra por página pesada | Todos los scripts en el layout |
| Importar las piezas que usas de una librería | Importar el paquete completo por comodidad |
| npm, con la versión en el repositorio | Un CDN sin versión ni \`integrity\` |
| \`import()\` para lo que se abre con un clic | \`import()\` para lo que se ve al abrir la página |
| \`data-*\` o \`Js::from\` para pasar datos | \`{{ }}\` entre comillas dentro de JavaScript |
| Un \`_Imports.razor\` por carpeta de módulo | Todos los espacios de nombres en la raíz |
| Librería primero y tus hojas después | \`!important\` para corregir el orden |

**Ejercicio**

Vuelve al \`<head>\` del principio y decide qué pasa con cada línea. Esto es lo que se sabe de la aplicación:

- \`moment.js\` da formato a dos columnas de fechas en la tabla de pedidos.
- Chart.js dibuja una gráfica en la página de reportes, visible desde que abre.
- \`orders.js\` solo se usa en la lista de pedidos.
- \`customers.js\` tiene doce líneas que piden confirmación antes de borrar un cliente.
- La regla \`.card\` existe porque una hoja que entra por \`@stack('styles')\` le cambia el espacio a las tarjetas.

Escribe la lista de entradas de Vite y el \`<head>\` nuevo. Si trabajas en Blazor, responde lo mismo con \`App.razor\` y los módulos.

**Una solución posible**

\`moment.js\` se va. El servidor ya puede mandar la fecha con formato, y si tiene que ser en el navegador está \`Intl.DateTimeFormat\`.

Chart.js entra por npm en \`resources/js/pages/reports/index.js\`, con un \`import\` normal. La gráfica se ve al abrir, así que esperar a un clic no tiene sentido. \`orders.js\` pasa a ser la entrada \`pages/orders/index.js\`.

\`customers.js\` admite dos respuestas. Yo lo llevaría a \`app.js\`, escrito para cualquier formulario con \`data-confirm\`, porque confirmar antes de borrar se va a repetir en otras pantallas. Si fuera algo propio de clientes, tendría su entrada.

La regla \`.card\` pasa a \`app.css\` sin \`!important\`, y la hoja que la pisaba se importa antes, en el mismo archivo. El \`<head>\` queda solo con el \`@vite\` de las dos entradas comunes, y el \`@stack('scripts')\` va al final de \`body\`. En Blazor serían las hojas en orden dentro de \`App.razor\` y dos módulos, uno por página.

**Repaso**

- ¿Qué descarga alguien que solo abre la página más sencilla?
- ¿Hay dos librerías que hacen lo mismo?
- ¿Cada dirección externa tiene versión exacta e \`integrity\`?
- ¿Qué se podría descargar con el clic y hoy se descarga al abrir?
- ¿El orden de las hojas está escrito en un solo archivo?

Ya sabes por dónde entra una hoja de estilos. Falta decidir qué estilos merecen estar en una, y de eso trata la [lección 7](#blog/article/curso-front-7-estilos).`,
  contentEn: `By the end of this lesson you will be able to take any stylesheet, script or library in your application and say which file imports it and when the browser downloads it. We look at Laravel and Blazor together, because the questions are the same and only the files that answer them change.

In the [previous lesson](#blog/article/curso-front-5-blazor-partir-componentes) we split a Blazor component into pieces. Now those pieces need to be connected to what they depend on.

**The problem: a layout that loads everything**

This is how the \`<head>\` usually ends up in an application that grew without a rule for imports:

\`\`\`blade
<head>
    <link rel="stylesheet" href="/css/app.css?v=12">
    @stack('styles')
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="/js/moment.js"></script>
    <script src="/js/orders.js?v=7"></script>
    <script src="/js/customers.js"></script>
    <style>.card { padding: 10px !important; }</style>
</head>
\`\`\`

Every line got in for a good reason, usually because one screen needed it. The result is that every screen downloads all of it. Someone opening the customer list also gets the charting library.

Three more problems are hiding in there. The Chart.js address has no version, so a different one can arrive tomorrow without anybody deploying anything. The \`?v=7\` is changed by a person, and the day they forget, users will see the old file. The \`!important\` at the end is there to beat a stylesheet that loads in a different order.

**Step 1. Before importing, check whether the browser already does it**

The cheapest import is the one that does not exist. A simple calendar is \`<input type="date">\`. A modal window is \`<dialog>\`. Formatting a date or a price is \`Intl.DateTimeFormat\` and \`Intl.NumberFormat\`. None of them needs a library.

The rule stops working when the browser's control does not do what the task asks for, such as picking a date range in a single calendar. A library is justified there. Having two that do the same job because each team brought its own is not.

If you still need to import something after that, ask these questions in order:

![Questions to decide where an import goes. If the browser already does it, do not import. If every page uses it, it goes in the common entry. If the page needs it on opening, it goes in that page's file. Otherwise it loads on the click.](figure/front-6-where "Where an import goes. The first yes decides.")

**Step 2. Laravel: one common entry and another for the heavy page**

In Laravel, Vite is what builds the files. An *entry* is a file where Vite starts following imports. Everything the entry imports ends up in what the browser downloads. Entries are declared in one place:

\`\`\`js
// vite.config.js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel([
            'resources/css/app.css',             // every page
            'resources/js/app.js',               // every page
            'resources/js/pages/orders/index.js', // the orders page only
        ]),
        tailwindcss(),
    ],
});
\`\`\`

The \`@vite\` directive then puts them on the page. The layout loads the two common ones. Each heavy view adds its own with \`@push\`, and it lands in the \`@stack\` the layout keeps at the end of \`body\`, as in lesson 3:

\`\`\`blade
{{-- components/layouts/app.blade.php --}}
<head>
    <title>{{ $title }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <main>{{ $slot }}</main>
    @stack('scripts')
</body>

{{-- orders/index.blade.php --}}
<x-layouts.app title="Orders">
    @push('scripts')
        @vite('resources/js/pages/orders/index.js')
    @endpush

    <button type="button" id="show-totals">Show totals</button>
    <canvas id="order-totals" data-totals="{{ json_encode($totals) }}" hidden></canvas>
</x-layouts.app>
\`\`\`

\`app.js\` holds what every page uses, such as the menu or the notifications. A page deserves its own entry when it has behavior nobody else uses. If that is three lines, leave them in \`app.js\`, because one more file also costs one more request.

Notice what disappeared. There is no \`?v=\` anymore, because the build gives each file a name that depends on its content, and \`@vite\` [writes that name for you](https://laravel.com/docs/13.x/vite#loading-your-scripts-and-styles). If two entries import the same thing, Vite can move it to a shared file.

The view also hands data to the script. For one value or a short list, use a \`data-*\` attribute with \`{{ }}\`, which already escapes the content for HTML. If a script inside the view needs an object, write \`const totals = {{ Js::from($totals) }}\`. What you should not do is write \`"{{ $order->note }}"\` inside JavaScript. That escaping is meant for HTML, and a line break in the note breaks the script.

**Step 3. Libraries come in through npm, and only the part you use**

Install with \`npm install chart.js\` and import it from your code. The version is written down in the repository, the library is served from your own server, and Vite can leave out what you do not use.

![Comparison between installing with npm and linking a CDN. With npm the version is in the repository, only what you import is downloaded and it depends on your server. With a CDN the version is in the address, the whole file is downloaded and it depends on another server.](figure/front-6-npm-cdn "What changes between npm and a CDN. Conceptual sketch, not measured data.")

A CDN is for when there is no build step, or when a provider only publishes its script that way. In that case pin the exact version and add \`integrity\`:

\`\`\`html
<script
    src="https://cdn.jsdelivr.net/npm/chart.js@4.6.3/dist/chart.umd.min.js"
    integrity="sha384-15+MaZPOQzB6LgzespevqKOM2SRE6r5627BhWsFOtm0OQQS0adbw35Gsmt3mxPVE"
    crossorigin="anonymous"
    defer></script>
\`\`\`

With [\`integrity\`](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity) the browser computes the file's hash and refuses to run it if it does not match the one you wrote. When you update the version, you have to change the hash too.

**Step 4. What opens on a click downloads on the click**

The totals chart only appears when someone asks for it, so its code can wait:

\`\`\`js
// resources/js/pages/orders/totals-chart.js
import { Chart, BarController, BarElement, CategoryScale, LinearScale } from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale);

export function drawTotals(canvas, totals) {
    const labels = totals.map((row) => row.month);
    const data = totals.map((row) => row.amount);
    return new Chart(canvas, { type: 'bar', data: { labels, datasets: [{ label: 'Total', data }] } });
}

// resources/js/pages/orders/index.js
const canvas = document.querySelector('#order-totals');

document.querySelector('#show-totals').addEventListener('click', async () => {
    const { drawTotals } = await import('./totals-chart.js');
    canvas.hidden = false;
    drawTotals(canvas, JSON.parse(canvas.dataset.totals));
}, { once: true });
\`\`\`

There are two decisions in those files. The first is importing five pieces of Chart.js instead of \`chart.js/auto\`, which brings all of them. With Chart.js 4.6.3 and Vite 8, the built file goes from 216 kB to 143 kB, before the server compresses it.

The second is \`import()\` with parentheses. Vite [splits that file off](https://vite.dev/guide/features.html#dynamic-import) and the browser asks for it when the line runs. Someone who never opens the chart never downloads it.

![What the browser downloads on the orders page. First the HTML, then the common entry and the orders entry. The chart arrives only when the person clicks Show totals.](figure/front-6-downloads "What the orders page downloads, in order. Conceptual sketch, not measured data.")

Do not push this too far. If the chart is visible as soon as the page opens, a normal \`import\` in the entry is better. With \`import()\` people would wait for one more download to see what they came to see.

**Step 5. Blazor: _Imports.razor is for the compiler**

In Blazor the word "import" names two different things. \`_Imports.razor\` tells the compiler which namespaces each component knows about, and none of that reaches the browser. What the browser downloads is declared in \`App.razor\`.

Every folder can have an \`_Imports.razor\`, and it [applies to that folder and the ones inside it](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#apply-a-layout-to-a-folder-of-components):

\`\`\`razor
@* Components/_Imports.razor: every component *@
@using Microsoft.AspNetCore.Components.Forms
@using Microsoft.AspNetCore.Components.Routing
@using Microsoft.AspNetCore.Components.Web
@using static Microsoft.AspNetCore.Components.Web.RenderMode
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared

@* Components/Pages/Orders/_Imports.razor: the orders folder only *@
@using global::Orders.Web.Components.Pages.Orders.Dialogs
\`\`\`

The root one holds what almost any component uses. What only orders uses goes in the orders folder. If you move everything to the root, every feature's dialogs show up as suggestions in all the others, and two components with the same name start to clash.

![Reach of the import files. The one in Components reaches every component. The one in the Orders folder reaches only that folder. The razor.cs file gets neither of them.](figure/front-6-imports-scope "How far each _Imports.razor reaches.")

Two things trip people up. The first is that these files do not reach the \`.razor.cs\` files, which need their own \`using\` lines. The second is the \`global::\` in the example. The \`Pages/Orders\` folder creates a namespace that ends in \`Orders\`, the same name as the root of the solution. Without \`global::\`, the compiler looks for \`Contracts\` inside the folder and fails. If your folders do not repeat the solution's name, you do not need it.

**Step 6. Blazor: the order of stylesheets and scripts**

\`\`\`razor
@* Components/App.razor *@
<head>
    <meta charset="utf-8" />
    <base href="/" />
    <link rel="stylesheet" href="@Assets["_content/MudBlazor/MudBlazor.min.css"]" />
    <link rel="stylesheet" href="@Assets["tokens.css"]" />
    <link rel="stylesheet" href="@Assets["app.css"]" />
    <link rel="stylesheet" href="@Assets["Orders.Web.styles.css"]" />
    <ImportMap />
    <HeadOutlet @rendermode="InteractiveServer" />
</head>
<body>
    <Routes @rendermode="InteractiveServer" />
    <script src="@Assets["_framework/blazor.web.js"]"></script>
    <script src="@Assets["_content/MudBlazor/MudBlazor.min.js"]"></script>
</body>
\`\`\`

\`@Assets\` plays the part of \`@vite\`: it writes the file name with a hash of its content. The order of the stylesheets matters because, when two rules are equally strong, the one loaded later wins. That is why the library goes first and your own styles follow.

![Order of the stylesheets in App.razor. First the library, then the tokens, then app.css and last the sheet with each component's styles, which wins a tie.](figure/front-6-css-order "Loading order in App.razor. On a tie, the one loaded later wins.")

In Laravel that order lives in \`app.css\`: Tailwind first, then third-party sheets, the tokens and your components. This is a good reason for views not to add stylesheets of their own.

For JavaScript, the equivalent of \`import()\` is a module next to the component. \`OrderDetailPage.razor.js\` exports one function, \`showLine(elementId)\`, which scrolls the page to a line of the order. The component's class loads it the first time it needs it:

\`\`\`csharp
public partial class OrderDetailPage : IAsyncDisposable
{
    [Inject] private IJSRuntime JS { get; set; } = default!;
    private IJSObjectReference? _module;

    private async Task ShowLineAsync(int lineId)
    {
        _module ??= await JS.InvokeAsync<IJSObjectReference>(
            "import", "./Components/Pages/Orders/OrderDetailPage.razor.js");
        await _module.InvokeVoidAsync("showLine", $"line-{lineId}");
    }

    public async ValueTask DisposeAsync()
    {
        try { if (_module is not null) await _module.DisposeAsync(); }
        catch (JSDisconnectedException) { } // the tab is already closed
    }
}
\`\`\`

The module is released in \`DisposeAsync\`, and the exception is caught because the connection may have closed first. Do not put a \`<script>\` tag inside a component. The [documentation advises against it](https://learn.microsoft.com/en-us/aspnet/core/blazor/javascript-interoperability/location-of-javascript?view=aspnetcore-10.0) in interactive components, because the script may not load when you expect it to.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| One common entry and another per heavy page | Every script in the layout |
| Import the pieces of a library you use | Import the whole package for convenience |
| npm, with the version in the repository | A CDN without a version or \`integrity\` |
| \`import()\` for what opens on a click | \`import()\` for what is visible when the page opens |
| \`data-*\` or \`Js::from\` to hand over data | \`{{ }}\` between quotes inside JavaScript |
| One \`_Imports.razor\` per feature folder | Every namespace at the root |
| Library first, your stylesheets after | \`!important\` to fix the order |

**Exercise**

Go back to the \`<head>\` at the start and decide what happens to each line. This is what we know about the application:

- \`moment.js\` formats two date columns in the orders table.
- Chart.js draws a chart on the reports page, visible from the moment it opens.
- \`orders.js\` is only used on the orders list.
- \`customers.js\` has twelve lines that ask for confirmation before deleting a customer.
- The \`.card\` rule exists because a stylesheet coming in through \`@stack('styles')\` changes the spacing of the cards.

Write the list of Vite entries and the new \`<head>\`. If you work in Blazor, answer the same with \`App.razor\` and modules.

**One possible solution**

\`moment.js\` goes away. The server can already send the formatted date, and if it has to happen in the browser there is \`Intl.DateTimeFormat\`.

Chart.js comes in through npm in \`resources/js/pages/reports/index.js\`, with a normal \`import\`. The chart is visible on opening, so waiting for a click makes no sense. \`orders.js\` becomes the entry \`pages/orders/index.js\`.

\`customers.js\` has two valid answers. I would move it to \`app.js\`, written for any form with \`data-confirm\`, because confirming before a delete will come up again on other screens. If it were specific to customers, it would get its own entry.

The \`.card\` rule moves to \`app.css\` without \`!important\`, and the sheet that was overriding it is imported before it, in the same file. The \`<head>\` is left with only the \`@vite\` for the two common entries, and \`@stack('scripts')\` goes at the end of \`body\`. In Blazor it would be the stylesheets in order inside \`App.razor\` and two modules, one per page.

**Review**

- What does someone download if they only open the simplest page?
- Are there two libraries doing the same job?
- Does every external address have an exact version and \`integrity\`?
- What could download on the click and downloads on opening today?
- Is the order of the stylesheets written in a single file?

You now know how a stylesheet gets in. What is left is deciding which styles deserve to be in one, and that is the subject of [lesson 7](#blog/article/curso-front-7-estilos).`,
  relatedIds: ['front-5-blazor-split-components', 'front-7-styles', 'front-3-laravel-split-views'],
}
