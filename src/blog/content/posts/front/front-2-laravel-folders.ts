import type { BlogPost } from '../../../types'

export const front2LaravelFolders: Omit<BlogPost, 'readingTime'> = {
  id: 'front-2-laravel-folders',
  slug: 'curso-front-2-laravel-carpetas',
  series: 'Front-End in Large Apps',
  seriesOrder: 2,
  title: 'Front, lección 2: en qué carpeta va cada vista de una aplicación Laravel grande',
  titleEn: 'Front End, Lesson 2: Which Folder Each View Goes In, in a Large Laravel App',
  date: '2026-12-15',
  tags: ['frontend', 'Laravel', 'Blade', 'PHP'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Cómo ordenar las vistas de Laravel para que la URL te diga qué archivo abrir. Una carpeta por funcionalidad, los componentes generales separados de los que conocen el negocio, y qué debe entregar el controlador para que la vista no haga consultas.',
  excerptEn:
    'How to lay out Laravel views so the URL tells you which file to open. One folder per feature, general components kept apart from the ones that know the business, and what the controller should hand over so the view runs no queries.',
  content: `Al terminar esta lección vas a poder decir en qué carpeta va un archivo Blade nuevo sin preguntarle a nadie. También vas a tener una regla para lo que el controlador le entrega a la vista. Las dos cosas van juntas, porque una vista bien ubicada que hace sus propias consultas sigue siendo difícil de cambiar.

En [la lección 1](#blog/article/curso-front-1-piezas) separamos una pantalla en piezas. Ahora le damos a cada pieza un lugar en el disco, con la aplicación de pedidos que usa todo el curso. Las reglas de Blade que cito son las de Laravel 13, la versión actual de la documentación.

**El problema: carpetas que cuentan la historia del equipo**

La primera vista de un proyecto suele nacer al lado del layout. La segunda se copia de la primera y se queda en la misma carpeta. Con los meses, esa carpeta termina guardando casi todo, y los nombres dicen quién hizo el archivo o en qué orden llegó:

\`\`\`php
// Three screens about orders, three ways of naming a view
return view('layouts.orders', compact('orders'));
return view('layouts.new_orders_v2', compact('data'));
return view('layouts.ana.order_detail', compact('order'));
\`\`\`

Las tres líneas abren pantallas de pedidos y cada una sigue una regla distinta. Esto te cuesta tiempo en momentos muy concretos. Alguien reporta un error en \`/orders/1042\` y la URL no te dice qué archivo abrir. Encuentras dos archivos parecidos y arreglas el que ya no se usa. Quieres borrar uno y no te atreves, porque el nombre no dice si todavía hay una ruta que lo abre.

Este es el cambio que vamos a hacer. El dibujo omite la extensión \`.blade.php\`.

![Dos árboles de carpetas. A la izquierda, todo dentro de layouts con nombres como new_orders_v2 y una carpeta con el nombre de una persona. A la derecha, components con layouts, ui y orders, y una carpeta orders con index, show y partials.](figure/front-2-laravel-folders-before-after "Los mismos archivos, antes y después de ordenarlos.")

**Paso 1. Una carpeta por funcionalidad, con la misma palabra que la ruta**

Una funcionalidad es algo que el negocio nombra: pedidos, clientes, productos. Cada una tiene su carpeta dentro de \`resources/views\`, y la carpeta se llama igual que el primer tramo de la URL. Si la ruta es \`/orders\`, la carpeta es \`orders/\`.

Los archivos de adentro se llaman como la acción del controlador. Laravel ya trae esos nombres en sus [controladores de recursos](https://laravel.com/docs/13.x/controllers#resource-controllers): \`index\` para la lista, \`create\` y \`edit\` para los formularios, \`show\` para el detalle. Las acciones \`store\`, \`update\` y \`destroy\` no tienen archivo, porque guardan y redirigen. Una acción propia sigue la misma idea: la ruta \`orders.print\` abre \`orders/print.blade.php\`.

Con esto, ruta, controlador y vista repiten la misma palabra, y puedes ir de la URL al archivo sin buscar.

![Camino de una petición: la URL /orders/1042, la ruta orders.show, el método show de OrderController, la vista orders.show y el archivo orders/show.blade.php.](figure/front-2-laravel-folders-request "De la URL al archivo, siempre con la palabra orders.")

El punto en \`view('orders.show')\` es la barra de la carpeta. Por eso [la documentación](https://laravel.com/docs/13.x/views#nested-view-directories) pide que ningún directorio de vistas lleve un punto en el nombre.

Cuando hay una zona de administración, decide por la URL. Si existe \`/admin/orders\` con su propio controlador, sus vistas van en \`admin/orders/\`. Si la URL es la misma y solo cambian los permisos, es la misma vista con algunos botones ocultos.

**Paso 2. Separa lo que conoce el negocio de lo que no**

Las piezas que se repiten van en \`components/\`, y ahí la primera división es la más importante. En \`components/ui\` está lo que serviría igual en una aplicación de hospitales: un botón, un campo, una etiqueta de color. En \`components/orders\` está lo que sabe qué es un pedido.

La prueba es leer lo que recibe. Si recibe un texto y un color, es \`ui\`. Si recibe el estado de un pedido, es \`orders\`. Mira cómo el segundo se apoya en el primero:

\`\`\`blade
{{-- resources/views/components/orders/status-badge.blade.php --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'brand',
        'Cancelled' => 'danger',
        default => 'neutral',
    };
@endphp

<x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge>
\`\`\`

La decisión de que un pedido cancelado se vea en rojo está en este archivo y en ningún otro. \`ui.badge\` solo sabe pintar un tono. La dependencia va en un solo sentido: \`orders\` usa \`ui\`, y \`ui\` nunca menciona pedidos. El error típico es agregarle a \`ui/badge\` un \`@if\` para un estado de pedido, porque estaba a mano. Con unos cuantos de esos ya no puedes cambiar la etiqueta sin revisar todas las pantallas.

Una pieza que usan varias funcionalidades va con el concepto que muestra, sin importar quién la use más. Una tarjeta de cliente que aparece dentro de un pedido vive en \`components/customers\`.

**Paso 3. Deja los pedazos de una página junto a la página**

Un parcial es un trozo de una página que se sacó a otro archivo para poder leerla. Los filtros de la lista de pedidos no le sirven a nadie más, así que viven en \`orders/partials/filters.blade.php\`. El formulario que comparten \`create\` y \`edit\` también va ahí, en \`orders/partials/form.blade.php\`, porque son dos páginas de la misma carpeta y cambian juntas.

![Tabla que compara components/ui, components/orders y orders/partials según qué saben del negocio, de dónde sacan sus datos, quién los usa y un ejemplo.](figure/front-2-laravel-folders-places "Tres lugares para una pieza y lo que cambia entre ellos.")

Si un día otra funcionalidad necesita el parcial, muévelo a \`components/\`. Evita escribir \`@include('orders.partials.filters')\` desde una vista de clientes: quien edite los filtros va a creer que solo afecta a pedidos. La [lección 3](#blog/article/curso-front-3-laravel-partir-vistas) explica las diferencias entre un parcial y un componente al escribirlos. Aquí solo nos importa dónde van.

Estas son las preguntas, en orden, para un archivo nuevo:

![Preguntas en orden. Si lo devuelve una ruta, va en la carpeta de la funcionalidad. Si envuelve páginas completas, en components/layouts. Si serviría en una aplicación sin pedidos, en components/ui. Si lo usan pantallas de varias carpetas o se repite en una página, en components/orders. Si no, en orders/partials.](figure/front-2-laravel-folders-where "Dónde va un archivo nuevo.")

**Paso 4. Nombra por lo que es**

Un buen nombre sobrevive a un cambio de diseño. \`filters\` sigue siendo cierto si mañana los filtros pasan a la izquierda, y \`top-bar\` deja de serlo. Deja fuera las versiones, las fechas y las personas, porque de eso se encarga Git. Usa minúsculas con guiones en todos los archivos: las etiquetas de los componentes ya se escriben así, y \`status-badge.blade.php\` se convierte en \`<x-orders.status-badge>\` sin traducir nada.

**Paso 5. Anida poco**

Para las páginas alcanza con dos niveles: la funcionalidad y \`partials/\`. Agrega un nivel cuando la URL también lo tiene. Las notas de un pedido, con rutas \`/orders/{order}/notes\`, pueden vivir en \`orders/notes/\`. No crees carpetas para ordenar tres archivos, porque cada nivel alarga todos los nombres que escribes en \`view()\` y en \`@include\`.

La señal para dividir es otra: abres \`partials/\` y no sabes a qué página pertenece cada archivo. Muchas veces eso indica que hay una funcionalidad escondida que merece su propia carpeta.

**Paso 6. El mismo orden dentro de cada página**

Cuando todas las páginas siguen el mismo orden, encuentras las cosas sin leer. Empieza con un comentario que dice qué recibe la vista. Después va el layout con el título, el encabezado con la acción principal, los filtros, el contenido y la paginación. Al final quedan los diálogos y los scripts de esa página. Es el orden en que se ve la pantalla, con lo invisible al final.

![Maqueta de la lista de pedidos con cinco números: el título y el botón New order, los filtros, la tabla, la paginación y los diálogos y scripts al final.](figure/front-2-laravel-folders-order "El archivo sigue el orden de la pantalla. Esquema conceptual.")

Así queda \`orders/index.blade.php\`, sin estilos para que se vea la estructura. \`<x-slot:actions>\` es el hueco que el encabezado deja para los botones, y la lección 3 muestra cómo se hace:

\`\`\`blade
{{-- Receives: $orders (paginated, with customer), $statuses --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders">
        <x-slot:actions><a href="{{ route('orders.create') }}">New order</a></x-slot>
    </x-ui.page-header>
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

    {{ $orders->links() }}
</x-layouts.app>
\`\`\`

El comentario de la primera línea es barato y evita un viaje al controlador. Mantenlo al día como parte del cambio, porque uno viejo engaña. De los estilos se ocupa la [lección 7](#blog/article/curso-front-7-estilos), y de cómo cargar el script de una página, la [lección 6](#blog/article/curso-front-6-importar).

**Paso 7. El controlador entrega todo listo**

La vista recibe datos ya buscados, ya filtrados y con un nombre claro. Ese es el trabajo del controlador:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $status = $request->query('status');

    $orders = Order::with('customer')
        ->when($status, fn ($query) => $query->where('status', $status))
        ->latest()
        ->paginate(20)
        ->withQueryString();

    return view('orders.index', [
        'orders' => $orders,
        'statuses' => Order::STATUSES,
    ]);
}
\`\`\`

Fíjate en \`with('customer')\`. La vista escribe \`$order->customer->name\` en cada fila. Si el cliente no viene cargado, Eloquent hace una consulta por fila, y el archivo que la provoca no tiene ninguna consulta a la vista. Puedes hacer que eso falle en desarrollo con [\`Model::preventLazyLoading\`](https://laravel.com/docs/13.x/eloquent-relationships#preventing-lazy-loading), que lanza una excepción cuando recorres una lista y pides una relación que nadie cargó.

Hay dos cosas que una vista no debe hacer. La primera es consultar, ni siquiera un \`Order::count()\` dentro de \`@php\`. Nadie busca consultas ahí cuando la página va lenta. La segunda es decidir reglas del negocio. Un \`@if ($order->status === 'Draft' && $order->lines->isNotEmpty())\` parece inofensivo hasta que otra pantalla lo copia y la regla cambia. Dale un nombre y ponla en el modelo:

\`\`\`php
// app/Models/Order.php
public function canBeConfirmed(): bool
{
    return $this->status === 'Draft' && $this->lines->isNotEmpty();
}
\`\`\`

La vista escribe \`@if ($order->canBeConfirmed())\`, y la acción que confirma llama al mismo método antes de guardar. Esa segunda llamada es obligatoria, porque ocultar un botón no impide que alguien envíe la petición. Lo que sí le toca a la vista es recorrer listas, dar formato a fechas y decidir si muestra un bloque vacío.

**Paso 8. Datos que necesitan todas las páginas**

El menú muestra cuántos pedidos están en borrador. Ningún controlador debería acordarse de eso. Para ese caso existe el [view composer](https://laravel.com/docs/13.x/views#view-composers), una clase que Laravel ejecuta cada vez que va a dibujar una vista determinada:

\`\`\`php
// app/View/Composers/PendingOrdersComposer.php
class PendingOrdersComposer
{
    public function compose(View $view): void
    {
        $view->with('pendingOrders', Order::where('status', 'Draft')->count());
    }
}

// app/Providers/AppServiceProvider.php, inside boot()
Facades\\View::composer('components.layouts.app', PendingOrdersComposer::class);
\`\`\`

Tiene dos costos. El primero es que la variable aparece sin que el controlador la mencione, así que anótala en el comentario inicial del layout. El segundo es que corre en cada dibujo de esa vista. Aquí es una consulta por página. Con el comodín \`'*'\`, que aplica a todas las vistas, correría también por cada parcial y cada componente. Una lista con veinte etiquetas de estado haría la consulta más de veinte veces.

Empieza siempre por el controlador. Pasa a un composer cuando el dato pertenece al layout, y regístralo para esa única vista.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Nombrar la carpeta como la ruta: \`orders/\` | Juntar todas las pantallas en \`layouts/\` |
| Llamar al archivo como la acción: \`show\` | Usar versiones o personas: \`show_v2\`, \`ana/\` |
| Dejar \`components/ui\` sin palabras del negocio | Poner un \`@if\` de pedidos dentro de \`ui/badge\` |
| Incluir parciales solo desde su propia carpeta | Incluir un parcial de pedidos desde clientes |
| Cargar las relaciones en el controlador con \`with\` | Descubrir en producción una consulta por fila |
| Preguntar \`$order->canBeConfirmed()\` | Copiar la condición en cada vista |
| Registrar un composer para una vista concreta | Registrarlo con \`'*'\` para ir más rápido |

**Ejercicio**

Esta carpeta existe y todo funciona. Decide la ruta nueva de cada archivo y qué archivo desaparece. Escríbelo antes de mirar la solución.

\`\`\`text
resources/views/layouts/
├── main.blade.php             wraps every screen
├── customers_new.blade.php    GET /customers
├── customer_luis.blade.php    GET /customers/{customer}
├── search_box.blade.php       filters of the customer list, used only there
├── btn_red.blade.php          a red button
├── confirm_box.blade.php      "Are you sure?", a text and two buttons
├── customer_type.blade.php    customer type label, in the list and in orders
└── products_table2.blade.php  GET /products
\`\`\`

**Una solución posible**

\`\`\`text
resources/views/
├── components/
│   ├── layouts/app.blade.php
│   ├── ui/button.blade.php            variant="danger" replaces btn_red
│   ├── ui/confirm-dialog.blade.php
│   └── customers/type-badge.blade.php
├── customers/
│   ├── index.blade.php
│   ├── show.blade.php
│   └── partials/filters.blade.php
└── products/
    └── index.blade.php
\`\`\`

\`main\` envuelve páginas, así que es un layout. \`customers_new\`, \`customer_luis\` y \`products_table2\` los devuelve una ruta, y toman el nombre de su acción. \`search_box\` solo sirve a una página, por eso es un parcial.

\`btn_red\` desaparece. El color es una variante del botón que ya existe, y un archivo por color te obliga a repetir cada cambio. \`confirm_box\` no sabe nada de clientes y va a \`ui\`. \`customer_type\` es el que más dudas da. Se usa en dos funcionalidades, pero lo que muestra es un dato del cliente, así que va en \`components/customers\`.

Para hacerlo en un proyecto real, mueve una funcionalidad por vez. Antes de mover un archivo busca su nombre con puntos en todo el proyecto, porque puede estar en un \`view()\`, un \`@include\`, un \`@extends\` o un correo.

**Repaso**

- ¿Puedes ir de una URL a su archivo sin usar el buscador?
- ¿Alguna vista se llama como una persona, una versión o una posición en la pantalla?
- ¿Hay palabras del negocio dentro de \`components/ui\`?
- ¿Alguna vista incluye un parcial de otra carpeta?
- ¿Qué consultas se harían si borras el \`with\` del controlador, y cómo te enterarías?
- ¿Hay algún composer registrado con \`'*'\`?

Ya sabes dónde va cada archivo. En [la lección 3](#blog/article/curso-front-3-laravel-partir-vistas) abrimos uno demasiado largo y lo partimos.`,
  contentEn: `By the end of this lesson you will be able to say which folder a new Blade file goes in without asking anyone. You will also have a rule for what the controller hands to the view. The two belong together, because a view in the right place that runs its own queries is still hard to change.

In [lesson 1](#blog/article/curso-front-1-piezas) we took a screen apart into pieces. Now we give each piece a place on disk, using the orders application that runs through the whole course. The Blade rules I quote are those of Laravel 13, the current version of the documentation.

**The problem: folders that tell the team's history**

The first view of a project is often born next to the layout. The second one is copied from the first and stays in the same folder. Over the months that folder ends up holding almost everything, and the names tell you who made the file or in what order it arrived:

\`\`\`php
// Three screens about orders, three ways of naming a view
return view('layouts.orders', compact('orders'));
return view('layouts.new_orders_v2', compact('data'));
return view('layouts.ana.order_detail', compact('order'));
\`\`\`

All three lines open screens about orders, and each follows a different rule. This costs you time at very specific moments. Someone reports an error on \`/orders/1042\` and the URL does not tell you which file to open. You find two similar files and fix the one nobody uses anymore. You want to delete one and do not dare, because the name does not say whether a route still opens it.

This is the change we are going to make. The drawing leaves out the \`.blade.php\` extension.

![Two folder trees. On the left, everything inside layouts with names like new_orders_v2 and a folder named after a person. On the right, components with layouts, ui and orders, and an orders folder with index, show and partials.](figure/front-2-laravel-folders-before-after "The same files, before and after sorting them out.")

**Step 1. One folder per feature, with the same word as the route**

A feature is something the business has a name for: orders, customers, products. Each one gets a folder inside \`resources/views\`, and the folder is named like the first segment of the URL. If the route is \`/orders\`, the folder is \`orders/\`.

The files inside are named after the controller action. Laravel already ships those names with its [resource controllers](https://laravel.com/docs/13.x/controllers#resource-controllers): \`index\` for the list, \`create\` and \`edit\` for the forms, \`show\` for the detail page. The \`store\`, \`update\` and \`destroy\` actions have no file, because they save and redirect. An action of your own follows the same idea: the \`orders.print\` route opens \`orders/print.blade.php\`.

Now route, controller and view all repeat the same word, and you can go from the URL to the file without searching.

![The path of a request: the URL /orders/1042, the route orders.show, the show method of OrderController, the view orders.show and the file orders/show.blade.php.](figure/front-2-laravel-folders-request "From the URL to the file, with the word orders all the way.")

The dot in \`view('orders.show')\` is the folder slash. That is why [the documentation](https://laravel.com/docs/13.x/views#nested-view-directories) asks you not to put a dot in the name of any view directory.

When there is an admin area, let the URL decide. If \`/admin/orders\` exists with its own controller, its views go in \`admin/orders/\`. If the URL is the same and only the permissions change, it is the same view with a few buttons hidden.

**Step 2. Separate what knows the business from what does not**

Pieces that repeat go in \`components/\`, and the first split in there is the one that matters most. \`components/ui\` holds what would work just as well in a hospital application: a button, a field, a colored label. \`components/orders\` holds what knows what an order is.

The test is to read what it receives. If it receives a text and a color, it is \`ui\`. If it receives the status of an order, it is \`orders\`. Look at how the second leans on the first:

\`\`\`blade
{{-- resources/views/components/orders/status-badge.blade.php --}}
@props(['status'])

@php
    $tone = match ($status) {
        'Confirmed' => 'brand',
        'Cancelled' => 'danger',
        default => 'neutral',
    };
@endphp

<x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge>
\`\`\`

The decision to show a cancelled order in red lives in this file and nowhere else. \`ui.badge\` only knows how to paint a tone. The dependency runs one way: \`orders\` uses \`ui\`, and \`ui\` never mentions orders. The usual mistake is to add an \`@if\` for an order status to \`ui/badge\`, because it was close at hand. After a few of those you can no longer change the badge without checking every screen.

A piece used by several features goes with the concept it shows, no matter who uses it most. A customer card that appears inside an order lives in \`components/customers\`.

**Step 3. Keep the parts of a page next to the page**

A partial is a chunk of a page that was moved to another file so the page could be read. The filters of the order list are of no use to anyone else, so they live in \`orders/partials/filters.blade.php\`. The form that \`create\` and \`edit\` share goes there too, in \`orders/partials/form.blade.php\`, because they are two pages of the same folder and they change together.

![A table comparing components/ui, components/orders and orders/partials by what they know about the business, where their data comes from, who uses them and an example.](figure/front-2-laravel-folders-places "Three places for a piece and what changes between them.")

If one day another feature needs the partial, move it to \`components/\`. Avoid writing \`@include('orders.partials.filters')\` from a customers view: whoever edits the filters will believe they only affect orders. [Lesson 3](#blog/article/curso-front-3-laravel-partir-vistas) explains how a partial and a component differ when you write them. Here we only care about where they go.

These are the questions to ask, in order, for a new file:

![Questions in order. If a route returns it, it goes in the feature folder. If it wraps whole pages, in components/layouts. If it would work in an application without orders, in components/ui. If screens from several folders use it or it repeats within a page, in components/orders. Otherwise, in orders/partials.](figure/front-2-laravel-folders-where "Where a new file goes.")

**Step 4. Name it for what it is**

A good name survives a redesign. \`filters\` is still true if the filters move to the left tomorrow, and \`top-bar\` is not. Leave out versions, dates and people, because Git keeps track of those. Use lowercase with hyphens for every file: component tags are already written that way, and \`status-badge.blade.php\` becomes \`<x-orders.status-badge>\` with nothing to translate.

**Step 5. Keep nesting shallow**

Two levels are enough for pages: the feature and \`partials/\`. Add a level when the URL has it too. The notes of an order, with routes under \`/orders/{order}/notes\`, can live in \`orders/notes/\`. Do not create folders to tidy up three files, because every level makes all the names you type in \`view()\` and \`@include\` longer.

The signal to split is a different one: you open \`partials/\` and cannot tell which page each file belongs to. Often that means there is a hidden feature that deserves its own folder.

**Step 6. The same order inside every page**

When every page follows the same order, you find things without reading. Start with a comment that says what the view receives. Then comes the layout with the title, the header with the main action, the filters, the content and the pagination. Dialogs and the scripts of that page go at the end. It is the order in which the screen is seen, with the invisible parts last.

![A mock-up of the order list with five numbers: the title and the New order button, the filters, the table, the pagination, and the dialogs and scripts at the end.](figure/front-2-laravel-folders-order "The file follows the order of the screen. Conceptual sketch.")

This is \`orders/index.blade.php\`, with the styles left out so the structure shows. \`<x-slot:actions>\` is the gap the header leaves for buttons, and lesson 3 shows how to make one:

\`\`\`blade
{{-- Receives: $orders (paginated, with customer), $statuses --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders">
        <x-slot:actions><a href="{{ route('orders.create') }}">New order</a></x-slot>
    </x-ui.page-header>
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

    {{ $orders->links() }}
</x-layouts.app>
\`\`\`

The comment on the first line is cheap and saves a trip to the controller. Keep it up to date as part of the change, because an old one misleads. [Lesson 7](#blog/article/curso-front-7-estilos) deals with styles, and [lesson 6](#blog/article/curso-front-6-importar) with how to load the script of a page.

**Step 7. The controller hands over everything ready**

The view receives data that has already been fetched and filtered, under a clear name. That is the controller's job:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $status = $request->query('status');

    $orders = Order::with('customer')
        ->when($status, fn ($query) => $query->where('status', $status))
        ->latest()
        ->paginate(20)
        ->withQueryString();

    return view('orders.index', [
        'orders' => $orders,
        'statuses' => Order::STATUSES,
    ]);
}
\`\`\`

Notice \`with('customer')\`. The view writes \`$order->customer->name\` on every row. If the customer was not loaded, Eloquent runs one query per row, and the file that causes it has no query in sight. You can make that fail during development with [\`Model::preventLazyLoading\`](https://laravel.com/docs/13.x/eloquent-relationships#preventing-lazy-loading), which throws an exception when you loop over a list and ask for a relationship nobody loaded.

There are two things a view should not do. The first is run queries, not even an \`Order::count()\` inside \`@php\`. Nobody looks for queries there when the page is slow. The second is decide business rules. An \`@if ($order->status === 'Draft' && $order->lines->isNotEmpty())\` looks harmless until another screen copies it and the rule changes. Give it a name and put it in the model:

\`\`\`php
// app/Models/Order.php
public function canBeConfirmed(): bool
{
    return $this->status === 'Draft' && $this->lines->isNotEmpty();
}
\`\`\`

The view writes \`@if ($order->canBeConfirmed())\`, and the action that confirms the order calls the same method before saving. That second call is mandatory, because hiding a button does not stop anyone from sending the request. What does belong in the view is looping over lists, formatting dates and deciding whether to show an empty block.

**Step 8. Data that every page needs**

The menu shows how many orders are still drafts. No controller should have to remember that. This is what a [view composer](https://laravel.com/docs/13.x/views#view-composers) is for, a class that Laravel runs every time it is about to draw a given view:

\`\`\`php
// app/View/Composers/PendingOrdersComposer.php
class PendingOrdersComposer
{
    public function compose(View $view): void
    {
        $view->with('pendingOrders', Order::where('status', 'Draft')->count());
    }
}

// app/Providers/AppServiceProvider.php, inside boot()
Facades\\View::composer('components.layouts.app', PendingOrdersComposer::class);
\`\`\`

It has two costs. The first is that the variable appears without the controller mentioning it, so write it down in the opening comment of the layout. The second is that it runs every time that view is drawn. Here that is one query per page. With the \`'*'\` wildcard, which applies to all views, it would also run for every partial and every component. A list with twenty status badges would run the query more than twenty times.

Always start with the controller. Move to a composer when the data belongs to the layout, and register it for that one view.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Name the folder like the route: \`orders/\` | Pile every screen into \`layouts/\` |
| Name the file like the action: \`show\` | Use versions or people: \`show_v2\`, \`ana/\` |
| Keep business words out of \`components/ui\` | Put an \`@if\` about orders inside \`ui/badge\` |
| Include partials only from their own folder | Include an orders partial from customers |
| Load relationships in the controller using \`with\` | Find out in production about a query per row |
| Ask \`$order->canBeConfirmed()\` | Copy the condition into every view |
| Register a composer for one specific view | Register it for \`'*'\` to save time |

**Exercise**

This folder exists and everything in it works. Decide the new path of each file and which file disappears. Write it down before you look at the solution.

\`\`\`text
resources/views/layouts/
├── main.blade.php             wraps every screen
├── customers_new.blade.php    GET /customers
├── customer_luis.blade.php    GET /customers/{customer}
├── search_box.blade.php       filters of the customer list, used only there
├── btn_red.blade.php          a red button
├── confirm_box.blade.php      "Are you sure?", a text and two buttons
├── customer_type.blade.php    customer type label, in the list and in orders
└── products_table2.blade.php  GET /products
\`\`\`

**One possible solution**

\`\`\`text
resources/views/
├── components/
│   ├── layouts/app.blade.php
│   ├── ui/button.blade.php            variant="danger" replaces btn_red
│   ├── ui/confirm-dialog.blade.php
│   └── customers/type-badge.blade.php
├── customers/
│   ├── index.blade.php
│   ├── show.blade.php
│   └── partials/filters.blade.php
└── products/
    └── index.blade.php
\`\`\`

\`main\` wraps pages, so it is a layout. \`customers_new\`, \`customer_luis\` and \`products_table2\` are returned by a route, and they take the name of their action. \`search_box\` serves a single page, which makes it a partial.

\`btn_red\` disappears. The color is a variant of the button that already exists, and one file per color makes you repeat every change. \`confirm_box\` knows nothing about customers and goes to \`ui\`. \`customer_type\` is the one that raises the most doubts. Two features use it, but what it shows is a fact about the customer, so it goes in \`components/customers\`.

To do this in a real project, move one feature at a time. Before you move a file, search the whole project for its dotted name, because it may be in a \`view()\`, an \`@include\`, an \`@extends\` or an email.

**Review**

- Can you go from a URL to its file without using search?
- Is any view named after a person, a version or a position on the screen?
- Are there business words inside \`components/ui\`?
- Does any view include a partial from another folder?
- Which queries would run if you deleted the \`with\` in the controller, and how would you find out?
- Is any composer registered for \`'*'\`?

You now know where each file goes. In [lesson 3](#blog/article/curso-front-3-laravel-partir-vistas) we open one that is too long and take it apart.`,
  relatedIds: ['front-1-map', 'front-3-laravel-split-views', 'front-6-imports'],
}
