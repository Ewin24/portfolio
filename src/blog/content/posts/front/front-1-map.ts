import type { BlogPost } from '../../../types'

export const front1Map: Omit<BlogPost, 'readingTime'> = {
  id: 'front-1-map',
  slug: 'curso-front-1-piezas',
  series: 'Front-End in Large Apps',
  seriesOrder: 1,
  title: 'Front, lección 1: de qué piezas está hecha una pantalla y cómo se llama cada una en Laravel y en Blazor',
  titleEn: 'Front End, Lesson 1: What a Screen Is Made Of, and What Each Piece Is Called in Laravel and in Blazor',
  date: '2026-12-15',
  tags: ['frontend', 'Laravel', 'blazor', 'componentes'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Primera lección de un curso sobre cómo ordenar el front de una aplicación grande. Aprendes a mirar una pantalla y decir qué es layout, qué es página, qué es componente y en qué archivo va cada cosa, en Laravel y en Blazor. Con diagramas, código y un ejercicio resuelto.',
  excerptEn:
    'First lesson of a course on keeping the front end of a large application in order. You learn to look at a screen and say what is layout, what is page, what is component, and which file each one goes in, in Laravel and in Blazor. With diagrams, code and a solved exercise.',
  content: `Esta es la primera de ocho lecciones sobre cómo ordenar el front de una aplicación grande, en Laravel y en Blazor. Al terminarla vas a poder mirar cualquier pantalla de tu proyecto y decir de qué piezas está hecha, cómo se llama cada una y en qué archivo debería vivir.

El curso es para ti si ya escribes código y tus vistas crecieron más de lo que te gustaría. Doy por hecho que sabes hacer una página que muestra datos en uno de los dos. Del otro no necesitas saber nada: los ejemplos van separados, y puedes saltarte los que no uses.

**Las ocho lecciones**

1. Las piezas de una pantalla y sus nombres. Es esta.
2. [Dónde vive cada vista en Laravel](#blog/article/curso-front-2-laravel-carpetas).
3. [Cómo partir una vista de Blade](#blog/article/curso-front-3-laravel-partir-vistas).
4. [Dónde vive cada componente en Blazor](#blog/article/curso-front-4-blazor-carpetas).
5. [Cómo partir un componente de Blazor](#blog/article/curso-front-5-blazor-partir-componentes).
6. [Qué importar, dónde y en qué orden](#blog/article/curso-front-6-importar).
7. [Dónde va cada estilo](#blog/article/curso-front-7-estilos).
8. [Cómo partir una vista gigante sin romperla](#blog/article/curso-front-8-vista-gigante).

Si solo usas Laravel, puedes saltarte la 4 y la 5. Si solo usas Blazor, la 2 y la 3. El ejemplo es siempre el mismo: una aplicación inventada de pedidos, con clientes, productos y pedidos que pasan por los estados \`Draft\`, \`Confirmed\`, \`Shipped\` y \`Cancelled\`.

**El problema: toda la pantalla en un archivo**

La pantalla de pedidos suele empezar así:

\`\`\`blade
<html lang="en">
<head>
    <title>Orders</title>
    <style>.cancelled { color: #b91c1c; font-weight: 600; }</style>
</head>
<body>
    <nav><a href="/orders">Orders</a> <a href="/customers">Customers</a></nav>
    <h1>Orders</h1>
    <form><input name="search" aria-label="Search"> <button>Apply</button></form>
    <table>
        @foreach ($orders as $order)
            <tr class="{{ $order->status === 'Cancelled' ? 'cancelled' : '' }}">
                <td>{{ $order->id }}</td><td>{{ $order->customer->name }}</td><td>{{ $order->status }}</td>
            </tr>
        @endforeach
    </table>
    <script>document.querySelector('[name="search"]').focus();</script>
</body>
</html>
\`\`\`

Funciona, y para una aplicación de una sola pantalla está bien. Léelo otra vez y cuenta cuántas cosas distintas hay: el menú, que es de toda la aplicación, el buscador, la tabla, la regla de que un pedido cancelado se pinta de rojo, un estilo y un script.

Cuando llega la segunda pantalla, alguien copia este archivo y cambia la tabla. Desde ese día el menú está en dos sitios. Más adelante, cambiar una palabra del menú obliga a abrir todas las pantallas, y alguna se queda sin cambiar.

El otro costo está dentro del archivo. Quien viene a cambiar una columna tiene que leer también el buscador, el estilo y el script para saber que no los rompe.

Los dos costos se evitan dándole un nombre a cada parte y un solo sitio a cada nombre. Empecemos por los nombres.

**Paso 1. Siete palabras para hablar de una pantalla**

Olvida el código por un momento y mira la pantalla como la ve quien la usa.

![La pantalla de pedidos dividida en zonas: el layout con el menú rodea a la página, la página contiene la sección de filtros y la de la tabla, y dentro de los filtros hay un botón que es un componente.](figure/front-1-map-anatomy "La pantalla de pedidos con el nombre de cada zona. Esquema conceptual.")

Estas son las palabras que usa el resto del curso:

- **Layout.** El marco que se repite en todas las pantallas: el menú, la cabecera y el hueco donde va lo que cambia. No sabe qué pantalla tiene dentro.
- **Página.** Lo que responde a una dirección, como \`/orders\`. Reúne los datos y decide qué partes se muestran y en qué orden.
- **Sección.** Una zona de la página que puedes señalar y nombrar, como los filtros o la tabla. Puede no tener archivo propio.
- **Parcial.** Una sección que sacaste a su propio archivo para que la página se lea mejor. Sigue siendo de esa página.
- **Componente.** Una pieza que declara qué recibe, y que por eso sirve en varios sitios. Un botón, por ejemplo.
- **Estilo.** Cómo se ve una pieza: colores, tamaños, espacios.
- **Script.** Lo que pasa en el navegador sin pedir otra página.

Dos de esas palabras significan otra cosa dentro de los frameworks. Blade tiene una directiva \`@section\` y Blazor tiene un componente \`SectionContent\`, y los dos mandan contenido a un hueco del layout. En C#, una clase \`partial\` es una clase repartida en varios archivos. Este curso usa las palabras como las define la lista.

**Paso 2. La misma pantalla en Laravel y en Blazor**

Las piezas son las mismas en los dos. Cambia el archivo donde cae cada una.

![Dos árboles de piezas de la pantalla de pedidos. En Laravel, layouts.app contiene orders/index, que contiene ui.page-header, partials/filters con ui.button, y la tabla con orders.status-badge. En Blazor, MainLayout contiene OrdersPage, que contiene PageHeader, OrderFilters con MudSelect, y OrdersTable con OrderStatusBadge.](figure/front-1-map-trees "La pantalla de pedidos como árbol de piezas, en Laravel y en Blazor.")

En Laravel, la página es una vista de Blade que el controlador devuelve con los datos ya cargados. El layout es un componente que la envuelve:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders" />

    @include('orders.partials.filters')

    <table>
        <tr><th>Order</th><th>Customer</th><th>Status</th></tr>
        @foreach ($orders as $order)
            <tr>
                <td><a href="{{ route('orders.show', $order) }}">{{ $order->id }}</a></td>
                <td>{{ $order->customer->name }}</td>
                <td><x-orders.status-badge :status="$order->status" /></td>
            </tr>
        @endforeach
    </table>
</x-layouts.app>
\`\`\`

Lo que va entre \`<x-layouts.app>\` y su cierre llega al layout en una variable llamada \`$slot\`, y el layout decide dónde ponerlo. Es la primera de las dos formas de hacer layouts que explica [la documentación de Blade](https://laravel.com/docs/13.x/blade#building-layouts). La línea de \`@include\` trae el parcial de los filtros.

En Blazor, la página es un componente con una directiva \`@page\`:

\`\`\`razor
@* Components/Pages/Orders/OrdersPage.razor *@
@page "/orders"

<PageTitle>Orders</PageTitle>

<PageHeader Title="Orders" />

<OrderFilters @bind-Filter="_filter" @bind-Filter:after="LoadAsync" />

<OrdersTable Orders="_orders" Loading="_loading" />
\`\`\`

El layout no aparece porque la aplicación tiene uno por defecto, definido en \`Routes.razor\`. Es el sitio que [recomienda Microsoft](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0). El código C# que carga los pedidos está en un archivo hermano, \`OrdersPage.razor.cs\`. \`@bind-Filter\` recibe el filtro que elige el usuario y vuelve a cargar los pedidos, y la lección 5 explica cómo.

En Laravel la tabla se quedó dentro de la página, y en Blazor tiene su propio componente. La de Blazor va a tener botones que responden sin recargar, así que trae código suyo. La de Laravel tiene tres columnas y un enlace, y se lee bien donde está. Si crece, tendrá su archivo.

Guarda esta tabla, porque las demás lecciones la dan por sabida. Las rutas de Laravel salen de \`resources/\` y las de Blazor de \`Components/\`, salvo \`wwwroot/\`, que está en la raíz del proyecto.

| Pieza | Laravel | Blazor |
|---|---|---|
| Layout | \`views/components/layouts/app.blade.php\` | \`Layout/MainLayout.razor\` |
| Página | \`views/orders/index.blade.php\` | \`Pages/Orders/OrdersPage.razor\` |
| Quién trae los datos | \`OrderController\` | \`OrdersPage.razor.cs\`, con \`IOrderService\` |
| Parte de una página | Parcial: \`views/orders/partials/filters.blade.php\` | Componente: \`Pages/Orders/OrderFilters.razor\` |
| Componente de pedidos | \`views/components/orders/status-badge.blade.php\` | \`Pages/Orders/OrderStatusBadge.razor\` |
| Componente general | \`views/components/ui/button.blade.php\` | \`MudButton\` de MudBlazor, o \`Shared/PageHeader.razor\` |
| Estilos | Clases de Tailwind y \`css/app.css\` | Tema de MudBlazor, \`.razor.css\` y \`wwwroot/app.css\` |
| Script | \`js/pages/orders/index.js\` | Casi siempre C#. Si hace falta JavaScript, un \`.razor.js\` junto al componente |

Blazor no tiene una pieza aparte para los parciales. Ahí, toda parte que sale a su archivo es un componente.

**Paso 3. Decide qué es cada trozo**

Con los nombres claros, la duda de todos los días es qué hacer con un trozo concreto. Hazte estas preguntas en orden y quédate con el primer sí.

![Cuatro preguntas en orden. Si se repite igual en todas las pantallas es layout. Si tiene su propia dirección es página. Si se usa en más de un sitio es componente. Si tiene nombre propio y estorba al leer la página es una parte con su archivo. Si nada de eso se cumple, se queda donde está.](figure/front-1-map-decision "Qué pieza es un trozo de pantalla: la primera respuesta afirmativa decide.")

El orden importa. Si empezaras por la tercera, el menú saldría como componente, porque se usa en muchos sitios. Cada página tendría que acordarse de ponerlo, y una se olvidaría.

La última salida se olvida con facilidad. Tres líneas que se usan una vez se leen mejor en su sitio que en otro archivo.

Para los componentes falta saber la carpeta. Pregúntate si el archivo nombra algo del negocio. \`status-badge\` sabe qué estados tiene un pedido, así que vive con los pedidos. \`button\` no sabe de pedidos ni de clientes, así que vive en \`ui\`. En Blazor, lo que es de una parte de la aplicación vive junto a su página, y pasa a \`Shared/\` cuando una segunda parte lo usa.

**Paso 4. Decide quién sabe de quién**

En este curso, una pieza sabe de otra cuando su código la nombra. La página nombra a la tabla, así que sabe de ella. La regla es que ese conocimiento va en una sola dirección, de la pieza más concreta a la más general.

![Tres cajas unidas por flechas hacia abajo. La página sabe qué pedidos mostrar y de dónde salen. El componente de pedidos sabe qué es un estado de pedido, pero no de dónde salió. El componente general sabe de tonos y tamaños, y no sabe que existen los pedidos.](figure/front-1-map-direction "Cada flecha se lee como: sabe de. Ninguna va hacia arriba.")

En código se ve así. La etiqueta del estado son dos componentes, y uno usa al otro:

\`\`\`blade
{{-- components/orders/status-badge.blade.php: knows what an order status is --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'brand',
        'Cancelled' => 'danger',
        default => 'neutral',
    };
@endphp

<x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge>

{{-- components/ui/badge.blade.php: knows tones, and nothing about orders --}}
@props(['tone' => 'neutral'])

<span {{ $attributes->class(['border px-2', 'text-danger' => $tone === 'danger', 'text-brand' => $tone === 'brand']) }}>
    {{ $slot }}
</span>
\`\`\`

\`status-badge\` traduce un estado de pedido a un tono. \`badge\` pinta el tono que le den. Cuando los productos necesiten una etiqueta de agotado, usarán \`badge\` sin tocarlo.

El error que vas a querer cometer es el atajo: que \`badge\` reciba el pedido entero, con \`<x-ui.badge :order="$order">\`. Hoy funciona. El día que la quieras para un producto tendrás que agregarle un \`if\`, y la etiqueta general empezará a llenarse de casos de cada parte de la aplicación.

En Blazor el reparto es igual. MudBlazor ya trae la pieza general, \`MudChip\`, y tú escribes solo la que sabe de pedidos:

\`\`\`razor
@* Components/Pages/Orders/OrderStatusBadge.razor *@
<MudChip T="string" Color="Tone">@Status</MudChip>

@code {
    [Parameter, EditorRequired] public OrderStatus Status { get; set; }

    private Color Tone => Status switch
    {
        OrderStatus.Confirmed => Color.Primary,
        OrderStatus.Cancelled => Color.Error,
        _ => Color.Default
    };
}
\`\`\`

De la regla sale una consecuencia. Si un componente no sabe de dónde vienen los datos, alguien se los tiene que dar, y ese alguien es la página. Los datos bajan por atributos en Blade y por parámetros en Blazor. Lo que hace el usuario sube. En Laravel sube con un enlace o un formulario que vuelve al controlador. En Blazor, con un [EventCallback](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/event-handling?view=aspnetcore-10.0#eventcallback), que es un aviso que la página escucha.

La separación en dos etiquetas no siempre vale la pena. Si hoy solo los pedidos tienen etiqueta, escribe \`status-badge\` completa en un archivo. Saca \`badge\` cuando aparezca la segunda.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Ponerle nombre a la zona antes de crear el archivo | Crear \`partial2\` porque la vista ya era larga |
| Dejar en el layout lo que es igual en todas las pantallas | Llenar el layout de \`if\` según la página que tiene dentro |
| Pasarle los datos al componente desde la página | Consultar la base de datos dentro del componente |
| Darle a la pieza general un texto y un tono | Darle a la pieza general un pedido entero |
| Guardar lo de pedidos junto a los pedidos | Mandar todo a la carpeta compartida por si acaso |
| Dejar en la página lo corto que se usa una vez | Sacar tres líneas a un archivo que nadie más va a usar |

**Ejercicio**

Reserva unos 15 minutos. Esta es la pantalla de un cliente, con seis partes numeradas.

![La pantalla de un cliente con seis partes numeradas: el menú, el título con el nombre, el panel con los datos del cliente, la tabla de sus pedidos, la etiqueta con el estado del último pedido y el botón para crear un pedido.](figure/front-1-map-exercise "La pantalla del ejercicio. Los números son las partes que tienes que nombrar.")

1. Para cada número, di qué pieza es y en qué archivo iría en el framework que usas.
2. Alguien escribió este componente para el panel de la parte 3. Di qué regla del paso 4 rompe y escríbelo de nuevo.

\`\`\`blade
{{-- resources/views/components/ui/panel.blade.php --}}
@props(['customer'])

<section class="panel">
    <h2>{{ $customer->name }}</h2>
    <p>{{ $customer->email }}</p>
    <p>{{ $customer->orders()->count() }} orders</p>
</section>
\`\`\`

**Una solución posible**

| Parte | Pieza | Laravel | Blazor |
|---|---|---|---|
| 1. Menú | Layout | \`components/layouts/app\` | \`Layout/NavMenu\` |
| 2. Título | Componente general | \`components/ui/page-header\` | \`Shared/PageHeader\` |
| 3. Datos | Sección dentro de un panel general | \`customers/show\` con \`ui/panel\` | \`CustomerDetailPage\` con \`MudPaper\` |
| 4. Sus pedidos | Sección | \`customers/show\` | \`Pages/Customers/CustomerOrdersTable\` |
| 5. Estado | Componente de pedidos | \`components/orders/status-badge\` | \`OrderStatusBadge\`, que pasa a \`Shared/\` |
| 6. Botón | Componente general | \`components/ui/button\` | \`MudButton\` |

En la parte 5, la etiqueta ya existe, así que se usa la misma. En Laravel no se mueve, porque \`components/orders\` ya dice de quién es y cualquier vista puede usarla. En Blazor vivía junto a la página de pedidos. Ahora la usan dos partes de la aplicación, y ese es el momento de pasarla a \`Shared/\`.

El panel dice ser general, porque está en \`ui\`, y sabe de clientes. También hace una consulta con \`orders()->count()\`. Así quedan las dos cosas en su sitio:

\`\`\`blade
{{-- resources/views/components/ui/panel.blade.php --}}
@props(['title'])

<section {{ $attributes->class('panel') }}>
    <h2>{{ $title }}</h2>
    {{ $slot }}
</section>

{{-- resources/views/customers/show.blade.php --}}
<x-ui.panel :title="$customer->name">
    <p>{{ $customer->email }}</p>
    <p>{{ $customer->orders_count }} orders</p>
</x-ui.panel>
\`\`\`

Lo que sabe de clientes volvió a la página. El número de pedidos lo prepara el controlador con \`$customer->loadCount('orders')\`, que deja el resultado en \`orders_count\`.

**Repaso**

Abre una pantalla de tu proyecto y responde:

- ¿Puedo decir qué parte es layout y qué parte es página sin dudar?
- ¿Tiene nombre cada zona, o tengo que decir "lo de la mitad"?
- ¿Hay algo copiado en otra pantalla que debería ser un componente?
- ¿Alguna pieza general nombra un pedido, un cliente o un producto?
- ¿Algún componente busca sus propios datos?

En [la lección 2](#blog/article/curso-front-2-laravel-carpetas) le damos una carpeta a cada vista de Laravel. Si trabajas con Blazor, sigue en [la lección 4](#blog/article/curso-front-4-blazor-carpetas).`,
  contentEn: `This is the first of eight lessons on keeping the front end of a large application in order, in Laravel and in Blazor. By the end of it you will be able to look at any screen in your project and say what pieces it is made of, what each one is called, and which file it should live in.

The course is for you if you already write code and your views have grown more than you would like. I assume you can build a page that shows data in one of the two. You need to know nothing about the other: the examples are kept apart, and you can skip the ones you do not use.

**The eight lessons**

1. The pieces of a screen and their names. This one.
2. [Where each view lives in Laravel](#blog/article/curso-front-2-laravel-carpetas).
3. [How to split a Blade view](#blog/article/curso-front-3-laravel-partir-vistas).
4. [Where each component lives in Blazor](#blog/article/curso-front-4-blazor-carpetas).
5. [How to split a Blazor component](#blog/article/curso-front-5-blazor-partir-componentes).
6. [What to import, where and in what order](#blog/article/curso-front-6-importar).
7. [Where each style goes](#blog/article/curso-front-7-estilos).
8. [How to take a giant view apart without breaking it](#blog/article/curso-front-8-vista-gigante).

If you only use Laravel, you can skip 4 and 5. If you only use Blazor, skip 2 and 3. The example never changes: an invented orders application, with customers, products, and orders that move through the statuses \`Draft\`, \`Confirmed\`, \`Shipped\` and \`Cancelled\`.

**The problem: the whole screen in one file**

The orders screen usually starts like this:

\`\`\`blade
<html lang="en">
<head>
    <title>Orders</title>
    <style>.cancelled { color: #b91c1c; font-weight: 600; }</style>
</head>
<body>
    <nav><a href="/orders">Orders</a> <a href="/customers">Customers</a></nav>
    <h1>Orders</h1>
    <form><input name="search" aria-label="Search"> <button>Apply</button></form>
    <table>
        @foreach ($orders as $order)
            <tr class="{{ $order->status === 'Cancelled' ? 'cancelled' : '' }}">
                <td>{{ $order->id }}</td><td>{{ $order->customer->name }}</td><td>{{ $order->status }}</td>
            </tr>
        @endforeach
    </table>
    <script>document.querySelector('[name="search"]').focus();</script>
</body>
</html>
\`\`\`

It works, and for an application with a single screen it is fine. Read it again and count how many different things are in there: the menu, which belongs to the whole application, the search box, the table, the rule that a cancelled order is painted red, a style and a script.

When the second screen arrives, somebody copies this file and changes the table. From that day on, the menu lives in two places. Later, changing one word in the menu means opening every screen, and one of them gets missed.

The other cost is inside the file. Whoever comes to change a column has to read the search box, the style and the script too, just to be sure they are not breaking them.

You avoid both costs by giving each part a name, and each name a single place. Let's start with the names.

**Step 1. Seven words for talking about a screen**

Forget the code for a moment and look at the screen the way its user sees it.

![The orders screen divided into areas: the layout with the menu surrounds the page, the page contains the filters section and the table section, and inside the filters there is a button that is a component.](figure/front-1-map-anatomy "The orders screen with the name of each area. Conceptual sketch.")

These are the words the rest of the course uses:

- **Layout.** The frame that repeats on every screen: the menu, the header, and the gap where the changing part goes. It does not know which screen is inside it.
- **Page.** What answers at an address, such as \`/orders\`. It gathers the data and decides which parts are shown and in what order.
- **Section.** An area of the page you can point at and name, such as the filters or the table. It may not have a file of its own.
- **Partial.** A section you moved to its own file so the page reads better. It still belongs to that page.
- **Component.** A piece that declares what it receives, which is why it can be used in several places. A button, for example.
- **Style.** How a piece looks: colors, sizes, spacing.
- **Script.** What happens in the browser without asking for another page.

Two of those words mean something else inside the frameworks. Blade has a \`@section\` directive and Blazor has a \`SectionContent\` component, and both send content to a gap in the layout. In C#, a \`partial\` class is a class spread over several files. This course uses the words as the list defines them.

**Step 2. The same screen in Laravel and in Blazor**

The pieces are the same in both. What changes is the file each one lands in.

![Two trees of pieces for the orders screen. In Laravel, layouts.app contains orders/index, which contains ui.page-header, partials/filters with ui.button, and the table with orders.status-badge. In Blazor, MainLayout contains OrdersPage, which contains PageHeader, OrderFilters with MudSelect, and OrdersTable with OrderStatusBadge.](figure/front-1-map-trees "The orders screen as a tree of pieces, in Laravel and in Blazor.")

In Laravel, the page is a Blade view that the controller returns with the data already loaded. The layout is a component that wraps it:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders" />

    @include('orders.partials.filters')

    <table>
        <tr><th>Order</th><th>Customer</th><th>Status</th></tr>
        @foreach ($orders as $order)
            <tr>
                <td><a href="{{ route('orders.show', $order) }}">{{ $order->id }}</a></td>
                <td>{{ $order->customer->name }}</td>
                <td><x-orders.status-badge :status="$order->status" /></td>
            </tr>
        @endforeach
    </table>
</x-layouts.app>
\`\`\`

Whatever goes between \`<x-layouts.app>\` and its closing tag reaches the layout in a variable called \`$slot\`, and the layout decides where to put it. It is the first of the two ways to build layouts in [the Blade documentation](https://laravel.com/docs/13.x/blade#building-layouts). The \`@include\` line brings in the filters partial.

In Blazor, the page is a component with a \`@page\` directive:

\`\`\`razor
@* Components/Pages/Orders/OrdersPage.razor *@
@page "/orders"

<PageTitle>Orders</PageTitle>

<PageHeader Title="Orders" />

<OrderFilters @bind-Filter="_filter" @bind-Filter:after="LoadAsync" />

<OrdersTable Orders="_orders" Loading="_loading" />
\`\`\`

The layout is not mentioned because the application has a default one, set in \`Routes.razor\`. That is the place [Microsoft recommends](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0). The C# code that loads the orders is in a sibling file, \`OrdersPage.razor.cs\`. \`@bind-Filter\` receives the filter the user picks and loads the orders again, and lesson 5 explains how.

In Laravel the table stayed inside the page, and in Blazor it has its own component. The Blazor one will have buttons that respond without reloading, so it brings code of its own. The Laravel one has three columns and a link, and it reads well where it is. If it grows, it will get its file.

Keep this table, because the other lessons take it as known. Laravel paths start at \`resources/\` and Blazor paths at \`Components/\`, except \`wwwroot/\`, which sits at the root of the project.

| Piece | Laravel | Blazor |
|---|---|---|
| Layout | \`views/components/layouts/app.blade.php\` | \`Layout/MainLayout.razor\` |
| Page | \`views/orders/index.blade.php\` | \`Pages/Orders/OrdersPage.razor\` |
| Who brings the data | \`OrderController\` | \`OrdersPage.razor.cs\`, with \`IOrderService\` |
| Part of a page | Partial: \`views/orders/partials/filters.blade.php\` | Component: \`Pages/Orders/OrderFilters.razor\` |
| Orders component | \`views/components/orders/status-badge.blade.php\` | \`Pages/Orders/OrderStatusBadge.razor\` |
| General component | \`views/components/ui/button.blade.php\` | \`MudButton\` from MudBlazor, or \`Shared/PageHeader.razor\` |
| Styles | Tailwind classes and \`css/app.css\` | MudBlazor theme, \`.razor.css\` and \`wwwroot/app.css\` |
| Script | \`js/pages/orders/index.js\` | Almost always C#. If JavaScript is needed, a \`.razor.js\` next to the component |

Blazor has no separate piece for partials. There, every part that moves to its own file is a component.

**Step 3. Decide what each chunk is**

With the names settled, the everyday question is what to do with one particular chunk. Ask these questions in order and stop at the first yes.

![Four questions in order. If it repeats unchanged on every screen it is layout. If it has its own address it is a page. If it is used in more than one place it is a component. If it has a name of its own and gets in the way of reading the page it is a part with its own file. If none of that holds, it stays where it is.](figure/front-1-map-decision "Which piece a chunk of screen is: the first yes decides.")

The order matters. If you started with the third one, the menu would come out as a component, because it is used in many places. Every page would have to remember to include it, and one would forget.

The last exit is easy to forget. Three lines used once read better in place than in another file.

For components you still need the folder. Ask whether the file names anything from the business. \`status-badge\` knows which statuses an order has, so it lives with the orders. \`button\` knows nothing about orders or customers, so it lives in \`ui\`. In Blazor, whatever belongs to one part of the application lives next to its page, and it moves to \`Shared/\` when a second part uses it.

**Step 4. Decide who knows about whom**

In this course, a piece knows about another one when its code names it. The page names the table, so it knows about the table. The rule is that this knowledge runs in one direction, from the most specific piece to the most general.

![Three boxes joined by arrows pointing down. The page knows which orders to show and where they come from. The orders component knows what an order status is, but not where it came from. The general component knows about tones and sizes, and does not know that orders exist.](figure/front-1-map-direction "Read each arrow as: knows about. None of them points up.")

In code it looks like this. The status badge is two components, and one uses the other:

\`\`\`blade
{{-- components/orders/status-badge.blade.php: knows what an order status is --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'brand',
        'Cancelled' => 'danger',
        default => 'neutral',
    };
@endphp

<x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge>

{{-- components/ui/badge.blade.php: knows tones, and nothing about orders --}}
@props(['tone' => 'neutral'])

<span {{ $attributes->class(['border px-2', 'text-danger' => $tone === 'danger', 'text-brand' => $tone === 'brand']) }}>
    {{ $slot }}
</span>
\`\`\`

\`status-badge\` translates an order status into a tone. \`badge\` paints whatever tone it is given. When products need an out of stock badge, they will use \`badge\` without touching it.

The mistake you will be tempted to make is the shortcut: letting \`badge\` receive the whole order, with \`<x-ui.badge :order="$order">\`. It works today. The day you want it for a product you will have to add an \`if\`, and the general badge will start filling up with cases from every part of the application.

Blazor splits it the same way. MudBlazor already brings the general piece, \`MudChip\`, and you write only the one that knows about orders:

\`\`\`razor
@* Components/Pages/Orders/OrderStatusBadge.razor *@
<MudChip T="string" Color="Tone">@Status</MudChip>

@code {
    [Parameter, EditorRequired] public OrderStatus Status { get; set; }

    private Color Tone => Status switch
    {
        OrderStatus.Confirmed => Color.Primary,
        OrderStatus.Cancelled => Color.Error,
        _ => Color.Default
    };
}
\`\`\`

The rule has a consequence. If a component does not know where the data comes from, somebody has to hand it over, and that somebody is the page. Data goes down through attributes in Blade and through parameters in Blazor. What the user does goes up. In Laravel it goes up with a link or a form that returns to the controller. In Blazor, with an [EventCallback](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/event-handling?view=aspnetcore-10.0#eventcallback), a notice the page listens for.

Splitting the badge in two is not always worth it. If only orders have a badge today, write the whole \`status-badge\` in one file. Pull \`badge\` out when the second one shows up.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Name the area before creating the file | Create \`partial2\` because the view was getting long |
| Keep in the layout what is the same on every screen | Fill the layout with an \`if\` for each page it may hold |
| Pass the data to the component from the page | Query the database inside the component |
| Give the general piece a text and a tone | Give the general piece a whole order |
| Keep orders things next to the orders | Send everything to the shared folder just in case |
| Leave in the page what is short and used once | Move three lines to a file nobody else will use |

**Exercise**

Set aside about 15 minutes. This is a customer's screen, with six numbered parts.

![A customer screen with six numbered parts: the menu, the title with the name, the panel with the customer data, the table of their orders, the badge with the status of the last order, and the button to create an order.](figure/front-1-map-exercise "The exercise screen. The numbers are the parts you have to name.")

1. For each number, say which piece it is and which file it would go in, in the framework you use.
2. Somebody wrote this component for the panel in part 3. Say which rule from step 4 it breaks, and write it again.

\`\`\`blade
{{-- resources/views/components/ui/panel.blade.php --}}
@props(['customer'])

<section class="panel">
    <h2>{{ $customer->name }}</h2>
    <p>{{ $customer->email }}</p>
    <p>{{ $customer->orders()->count() }} orders</p>
</section>
\`\`\`

**One possible solution**

| Part | Piece | Laravel | Blazor |
|---|---|---|---|
| 1. Menu | Layout | \`components/layouts/app\` | \`Layout/NavMenu\` |
| 2. Title | General component | \`components/ui/page-header\` | \`Shared/PageHeader\` |
| 3. Data | Section inside a general panel | \`customers/show\` with \`ui/panel\` | \`CustomerDetailPage\` with \`MudPaper\` |
| 4. Their orders | Section | \`customers/show\` | \`Pages/Customers/CustomerOrdersTable\` |
| 5. Status | Orders component | \`components/orders/status-badge\` | \`OrderStatusBadge\`, which moves to \`Shared/\` |
| 6. Button | General component | \`components/ui/button\` | \`MudButton\` |

In part 5, the badge already exists, so you use the same one. In Laravel it does not move, because \`components/orders\` already says who owns it and any view can use it. In Blazor it lived next to the orders page. Now two parts of the application use it, and that is the moment to move it to \`Shared/\`.

The panel claims to be general, because it sits in \`ui\`, and yet it knows about customers. It also runs a query with \`orders()->count()\`. This puts both things where they belong:

\`\`\`blade
{{-- resources/views/components/ui/panel.blade.php --}}
@props(['title'])

<section {{ $attributes->class('panel') }}>
    <h2>{{ $title }}</h2>
    {{ $slot }}
</section>

{{-- resources/views/customers/show.blade.php --}}
<x-ui.panel :title="$customer->name">
    <p>{{ $customer->email }}</p>
    <p>{{ $customer->orders_count }} orders</p>
</x-ui.panel>
\`\`\`

What it knew about customers went back to the page. The controller prepares the number of orders with \`$customer->loadCount('orders')\`, which leaves the result in \`orders_count\`.

**Review**

Open a screen from your own project and answer:

- Can I say which part is layout and which part is page without hesitating?
- Does every area have a name, or do I have to say "the bit in the middle"?
- Is anything copied on another screen that should be a component?
- Does any general piece name an order, a customer or a product?
- Does any component fetch its own data?

In [lesson 2](#blog/article/curso-front-2-laravel-carpetas) every Laravel view gets a folder. If you work with Blazor, go on to [lesson 4](#blog/article/curso-front-4-blazor-carpetas).`,
}
