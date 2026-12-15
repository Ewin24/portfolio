import type { BlogPost } from '../../../types'

export const uiux7Navigation: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-7-navigation',
  slug: 'curso-uiux-7-navegacion',
  series: 'UI/UX for Developers',
  seriesOrder: 7,
  title: 'UI/UX, lección 7: cómo armar un menú por tareas y volver a la lista sin perder el filtro',
  titleEn: 'UI/UX, Lesson 7: How to Build a Menu Around Tasks and Go Back to the List Without Losing the Filter',
  date: '2026-12-15',
  tags: ['UI/UX', 'navegación', 'accesibilidad', 'Laravel', 'blazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Séptima lección del curso de UI/UX para quien programa. Cómo agrupar el menú por lo que la gente hace, cómo mostrar dónde está, cuándo usar una pestaña, una página o un diálogo, y cómo guardar el filtro en la dirección en Laravel y en Blazor.',
  excerptEn:
    'Seventh lesson of the UI/UX course for developers. How to group the menu by what people do, how to show them where they are, when to use a tab, a page or a dialog, and how to keep the filter in the address in Laravel and in Blazor.',
  content: `En la [lección 6](#blog/article/curso-uiux-6-estados) trabajaste lo que le pasa a una pantalla: cargando, vacía, con error. Esta trata de cómo se llega a ella y cómo se sale.

Al terminar vas a poder agrupar el menú de tu aplicación, decidir si algo nuevo va en una pestaña, en una página o en un diálogo, y hacer que quien abre un pedido vuelva a la lista tal como la dejó.

**El problema: un menú que creció con la base de datos**

El menú de una aplicación interna suele crecer solo. Cada módulo nuevo agrega su entrada, con el nombre de la tabla o del departamento que lo pidió. Nadie lo decidió así. Un día hay treinta entradas y quien llega nuevo pregunta dónde se envía un pedido, porque ninguna dice «enviar».

![Dos menús. El primero lista maestro de clientes, pedidos, líneas de pedido, productos, estados, usuarios y parámetros. El segundo tiene tres grupos. Cada día reúne enviar pedidos, tomar un pedido y pedidos. Consultar y corregir reúne clientes y productos. Administración tiene usuarios.](figure/uiux-7-navigation-menu "La misma aplicación, ordenada por tablas y por tareas. Esquema conceptual.")

**Paso 1. Agrupa por lo que la gente hace**

Recupera las tareas de la [lección 1](#blog/article/curso-uiux-1-tarea), con quién las hace y cada cuánto. Junta las que hace la misma persona en el mismo rato. Lo diario va arriba y siempre desplegado. Lo que se usa una vez al mes puede ir en un grupo cerrado.

Ordenar por departamentos es cómodo para quien mantiene el sistema, y tiene un costo conocido. En los estudios de intranets de [Nielsen Norman Group](https://www.nngroup.com/articles/intranet-information-architecture-ia/), las estructuras por tareas a menudo aguantaron mejor los cambios de la organización que las hechas por departamentos. Cuando la empresa se reorganiza, el menú por departamentos hay que rehacerlo.

Para probar tu agrupación no necesitas código. Escribe cada pantalla en una tarjeta, pide a dos personas que las junten en montones y que le pongan nombre a cada montón. Donde las dos coincidan, ya tienes un grupo.

Muestra a cada quien solo lo que puede usar, y comprueba el permiso también en el servidor, porque esconder una entrada no protege la página. Con cuatro o cinco entradas en total, sáltate los grupos.

**Paso 2. Usa las palabras de quien trabaja ahí**

- Escribe lo que la gente dice en voz alta. Si dicen «la guía», no pongas «documento de transporte».
- Usa un verbo para las tareas, «Enviar pedidos», y un sustantivo para los lugares donde se busca algo, «Clientes».
- Pon la palabra que distingue al principio. En «Gestión de clientes» y «Gestión de productos», las dos empiezan igual y hay que leerlas enteras.
- Llama a la pantalla igual en el menú, en su título y en el botón que lleva a ella. Si pulso «Enviar pedidos» y llego a «Despachos», dudo de haber acertado.
- Acompaña cada icono con su texto. Un icono solo obliga a adivinar.

**Paso 3. Que se vea dónde está**

Mucha gente no entra por el inicio. Entra por un enlace que le mandó alguien. La página tiene que decir dónde está sin que la persona recuerde cómo llegó.

![Pantalla del pedido 1042 con cuatro señales: la entrada Pedidos marcada en el menú, el título Pedido 1042, un enlace a Pedidos encima del título y el nombre de la pestaña del navegador, Pedido 1042 y Pedidos.](figure/uiux-7-navigation-where "Cuatro señales que dicen dónde está la persona. Esquema conceptual.")

La entrada activa se marca de dos formas: una que se ve, como un borde o la letra más gruesa, y otra para los lectores de pantalla, el atributo \`aria-current="page"\`, como explica [el tutorial de menús del W3C](https://www.w3.org/WAI/tutorials/menus/structure/). En Laravel cabe en un componente:

\`\`\`blade
{{-- resources/views/components/ui/nav-link.blade.php --}}
@props(['route', 'active'])

@php
    $current = request()->routeIs($active);
@endphp

<a href="{{ route($route) }}"
    @if ($current) aria-current="page" @endif
    {{ $attributes->class([
        'block border-l-4 px-3 py-2',
        'border-brand font-semibold' => $current,
        'border-transparent' => ! $current,
    ]) }}>
    {{ $slot }}
</a>
\`\`\`

Se usa así: \`<x-ui.nav-link route="orders.index" active="orders.*">Orders</x-ui.nav-link>\`. El patrón \`orders.*\` mantiene la marca cuando la persona entra al detalle. En Blazor ese trabajo lo hace \`NavLink\`, que pone la clase \`active\` y también \`aria-current\`. \`MudNavLink\` lo usa por dentro:

\`\`\`razor
@* Components/Layout/NavMenu.razor *@
<MudNavMenu aria-label="Main">
    <MudNavGroup Title="Every day" Expanded="true">
        <MudNavLink Href="/shipping">Ship orders</MudNavLink>
        <MudNavLink Href="/orders/new" Match="NavLinkMatch.All">Take an order</MudNavLink>
        <MudNavLink Href="/orders">Orders</MudNavLink>
    </MudNavGroup>

    <MudNavGroup Title="Look up and correct">
        <MudNavLink Href="/customers">Customers</MudNavLink>
        <MudNavLink Href="/products">Products and prices</MudNavLink>
    </MudNavGroup>
</MudNavMenu>
\`\`\`

Aquí hay un error escondido. \`NavLink\` [compara por prefijo](https://learn.microsoft.com/en-us/aspnet/core/blazor/fundamentals/navigation?view=aspnetcore-10.0) si no le dices otra cosa, así que en \`/orders/new\` quedan marcadas dos entradas, «Take an order» y «Orders». En Laravel pasa igual con \`orders.*\` y \`orders.create\`. La salida más simple es darle a cada entrada del menú su propio comienzo de dirección, como ya hace \`/shipping\`. Aquí bastaría con mover la página a \`/new-order\`.

El título de la página va también en la pestaña del navegador, con lo concreto delante: «Pedido 1042 · Pedidos». Quien tiene seis pestañas abiertas solo ve las primeras letras.

La miga de pan, esa ruta de enlaces encima del título, sirve cuando hay varios niveles. En una aplicación de un solo nivel ocupa sitio y no ayuda. [GOV.UK](https://design-system.service.gov.uk/components/breadcrumbs/) la termina en el nivel de arriba y deja fuera la página actual, que ya se lee en el título. Empieza por ahí.

**Paso 4. Pestaña, página o diálogo**

Cada vez que agregas algo hay que decidir dónde se abre. Hazte estas preguntas en orden:

![Preguntas en orden. Si hay que verlo junto a lo que ya está, otra sección. Si alguien querrá enviarlo o abrirlo aparte, una página. Si es una acción corta que vuelve al mismo lugar, un diálogo. Si son partes de lo mismo y casi siempre basta la primera, pestañas. Si nada de eso, una página.](figure/uiux-7-navigation-container "Dónde se abre algo nuevo. Esquema conceptual.")

Las pestañas esconden contenido. La [guía de GOV.UK](https://design-system.service.gov.uk/components/tabs/) avisa de que no todo el mundo las nota, y pide no usarlas cuando hay que comparar lo que está en dos de ellas.

El diálogo no tiene dirección. No se puede enviar por mensaje, se pierde al refrescar, y el botón de atrás del navegador saca a la persona de la página entera. Si dentro de un diálogo necesitas abrir otro, lo que tienes es una página.

**Paso 5. Que se pueda volver con el filtro puesto**

Este es el caso que más paciencia gasta. Alguien filtra los pedidos confirmados, abre uno, vuelve y encuentra la lista entera. Con veinte pedidos por revisar, filtra veinte veces.

![Dos recorridos. En el primero el filtro vive en la memoria de la pantalla y al volver del pedido 1042 la lista muestra todos. En el segundo el filtro vive en la dirección, el detalle lo lleva consigo y al volver la lista sigue en confirmados.](figure/uiux-7-navigation-back "Dónde vive el filtro decide qué se encuentra al volver. Esquema conceptual.")

La solución es la de la [lección 5](#blog/article/curso-uiux-5-tablas): escribir en la dirección lo que define la lista, que es el filtro, el orden y la página. En Laravel basta con que el formulario de filtros use \`method="GET"\` y que los enlaces de paginación conserven la consulta. Este es aquel controlador, solo con el filtro de estado:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $status = $request->query('status');

    $orders = Order::query()
        ->with('customer')
        ->when($status, fn ($query) => $query->where('status', $status))
        ->latest()
        ->paginate(25)
        ->withQueryString();

    return view('orders.index', ['orders' => $orders, 'status' => $status]);
}
\`\`\`

Con esto ya funciona el botón de atrás del navegador. Falta el enlace «Volver a pedidos» de tu página. Si apunta a \`/orders\` a secas, borra el filtro. Haz que el detalle reciba el filtro y lo devuelva:

\`\`\`blade
{{-- orders/index.blade.php: the link to the order carries the filter --}}
<a href="{{ route('orders.show', ['order' => $order, ...request()->only('status', 'page')]) }}">
    Order {{ $order->id }}
</a>

{{-- orders/show.blade.php: the way back returns it --}}
<a href="{{ route('orders.index', request()->only('status', 'page')) }}">
    Back to orders
</a>
\`\`\`

Si tu lista también busca u ordena, agrega \`q\`, \`sort\` y \`direction\` en los dos enlaces. Vas a estar tentado de usar \`url()->previous()\`. Falla en cuanto la persona edita el pedido, porque la página anterior pasa a ser el formulario.

En Blazor, \`[SupplyParameterFromQuery]\` lee el valor de la dirección y \`GetUriWithQueryParameter\` lo escribe:

\`\`\`razor
@page "/orders"
@inject NavigationManager Navigation
@inject IOrderService OrderService

<MudSelect T="string" Label="Status" Value="@Status" ValueChanged="Filter" Clearable="true">
    <MudSelectItem Value="@("Confirmed")">Confirmed</MudSelectItem>
    <MudSelectItem Value="@("Shipped")">Shipped</MudSelectItem>
</MudSelect>
<OrdersTable Orders="_orders" />

@code {
    private IReadOnlyList<OrderDto> _orders = [];

    [SupplyParameterFromQuery] private string? Status { get; set; }

    protected override async Task OnParametersSetAsync() =>
        _orders = await OrderService.ListAsync(Status);

    private void Filter(string? status) =>
        Navigation.NavigateTo(Navigation.GetUriWithQueryParameter("status", status));
}
\`\`\`

La carga va en \`OnParametersSetAsync\`. Al cambiar el filtro el componente sigue vivo y \`OnInitializedAsync\` no vuelve a correr.

Hay otro modelo, el de [la parte 3 de la guía de Blazor](#blog/article/guia-blazor-3-estado-pestanas): pantallas abiertas en pestañas propias, vivas en la memoria del servidor. Conserva incluso los formularios a medias, y a cambio pierde las direcciones y todo se borra al refrescar. Empieza con direcciones. Cambia si tu gente trabaja con varias pantallas a medio llenar a la vez.

**Paso 6. Que los enlaces sean enlaces**

Un enlace lleva a un lugar y un botón hace algo. Si lleva a un lugar, usa \`<a href>\`. El navegador le da gratis abrir en otra pestaña, copiar la dirección y llegar con el teclado. Un \`<div>\` con un clic pierde todo eso.

En MudBlazor es fácil caer sin darse cuenta. \`MudNavLink\` con \`Href\` dibuja un enlace, y con \`OnClick\` dibuja un \`<div>\`, según su código en las versiones 8 y 9. En las tablas pasa algo parecido: si toda la fila se puede pulsar, pon además un enlace de verdad en el número del pedido.

**Paso 7. Un buscador cuando el menú no alcanza**

El menú sirve a quien sabe qué quiere hacer. Quien llega con un número en la mano quiere escribirlo. Cuando tengas más de una docena de pantallas o miles de registros, pon un solo campo en la cabecera de todas las páginas:

- Acepta lo que la gente tiene: un número de pedido, un nombre, un teléfono.
- Separa los resultados por tipo: pedidos, clientes, productos.
- Si no hay nada, repite lo que se buscó y di dónde se buscó.
- Guarda el texto en la dirección, \`?q=ruiz\`, por lo mismo que el filtro.

El buscador acompaña al menú y no lo reemplaza. Quien no sabe cómo se llama algo tampoco sabe qué escribir.

**Paso 8. En el teléfono**

El menú de hamburguesa es el recurso habitual, y lo que queda dentro se usa menos. En [las pruebas de Nielsen Norman Group](https://www.nngroup.com/articles/hamburger-menus/), esconder la navegación hizo más lentas las tareas, tanto en escritorio como en móvil. Su recomendación para móvil es mostrar los enlaces cuando son cuatro o menos, y esconder una parte cuando son más.

![Dos teléfonos. En el primero todo el menú está tras un botón y la ruta completa ocupa una línea. En el segundo hay un enlace a Pedidos arriba, el título Pedido 1042 y una barra con Enviar, Pedidos y Más.](figure/uiux-7-navigation-phone "Lo de cada día fuera del menú. Esquema conceptual.")

Deja a la vista las dos o tres tareas que esa persona hace desde el teléfono, y el resto en «Más». La miga de pan se reduce a un enlace hacia arriba. En escritorio hay espacio, así que deja el menú abierto.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Agrupa las pantallas que se usan en el mismo rato | Agruparlas por tabla o por departamento |
| Pon el mismo nombre en el menú, el título y el botón | Tres nombres para la misma pantalla |
| Marca la sección también en el detalle | Marcarla solo en la lista |
| Guarda filtro, orden y página en la dirección | Guardarlos solo en la memoria de la pantalla |
| Usa un diálogo para una acción corta | Meter en un diálogo algo que se querrá compartir |
| Usa \`<a href>\` para ir a un lugar | Un \`<div>\` con un clic |

**Ejercicio**

Unos 20 minutos. Esta empresa tiene un menú de nueve entradas, por departamento:

- Comercial: Clientes, Pedidos, Devoluciones.
- Bodega: Productos, Existencias, Guías de envío.
- Sistemas: Usuarios, Roles, Parámetros.

Quien despacha envía pedidos cada mañana e imprime la guía de cada uno. Durante el día busca pedidos sueltos. Los viernes cuenta existencias. Al buscar, filtra por estado y abre cada pedido en un diálogo. Cuando lo cierra, la lista vuelve a mostrarlo todo.

Dibuja el menú de esta persona, con nombres y grupos. Decide qué pasa con el diálogo y escribe la dirección que debería tener la lista filtrada y la del pedido 1042.

**Una solución posible**

![Pantalla con un menú de tres entradas, enviar pedidos, pedidos y contar existencias los viernes. Al lado, la lista de pedidos con el filtro en confirmado y cada pedido como enlace.](figure/uiux-7-navigation-exercise "Tres entradas para quien despacha. Esquema conceptual.")

Quedan tres entradas. La guía no tiene la suya porque se imprime mientras se envía un pedido, así que es un botón dentro de «Enviar pedidos». «Contar existencias» dice la tarea, donde «Existencias» solo decía el tema. Las entradas de Sistemas no se le muestran.

El detalle del pedido pasa a ser una página, porque alguien querrá enviarlo por mensaje o abrir dos a la vez. Las direcciones serían \`/orders?status=Confirmed\` y \`/orders/1042?status=Confirmed\`. Si elegiste mantener el diálogo y guardar el filtro en la dirección, resolviste el problema de hoy. Te quedaría pendiente poder compartir el pedido.

**Repaso**

- ¿Las primeras entradas del menú son lo que más se hace?
- ¿Alguien que no programa entiende cada nombre sin ayuda?
- Si abro un enlace directo a un detalle, ¿sé en qué sección estoy?
- Si filtro, abro un registro y vuelvo, ¿encuentro la misma lista?
- ¿Puedo abrir cualquier entrada del menú en otra pestaña del navegador?
- En el teléfono, ¿cuántos toques me cuesta la tarea más frecuente?

Queda la última parte: recorrer la aplicación con el teclado y revisarla con una persona. Es la [lección 8](#blog/article/curso-uiux-8-revisar).`,
  contentEn: `In [lesson 6](#blog/article/curso-uiux-6-estados) you worked on what happens to a screen: loading, empty, with an error. This one is about how people get to it and how they leave.

By the end you will be able to group your application's menu, decide whether something new belongs in a tab, a page or a dialog, and make sure that someone who opens an order comes back to the list just as they left it.

**The problem: a menu that grew with the database**

The menu of an internal application tends to grow by itself. Every new module adds its entry, named after the table or the department that asked for it. Nobody decided it should be like that. One day there are thirty entries, and a new colleague asks where you ship an order, because none of them says "ship".

![Two menus. The first lists customer master, orders, order lines, products, statuses, users and parameters. The second has three groups. Every day holds ship orders, take an order and orders. Look up and correct holds customers and products. Administration holds users.](figure/uiux-7-navigation-menu "The same application, arranged by table and by task. Conceptual sketch.")

**Step 1. Group by what people do**

Go back to the tasks from [lesson 1](#blog/article/curso-uiux-1-tarea), with who does them and how often. Put together the ones that the same person does in the same stretch of time. Daily work goes at the top and is always expanded. Something used once a month can sit in a closed group.

Arranging by department is comfortable for whoever maintains the system, and it has a known cost. In [Nielsen Norman Group's](https://www.nngroup.com/articles/intranet-information-architecture-ia/) intranet studies, structures built around tasks often withstood organizational change better than those built around departments. When the company reorganizes, the menu by department has to be redone.

You do not need code to test your grouping. Write each screen on a card, ask two people to sort them into piles, and ask them to name each pile. Where both agree, you have a group.

Show each person only what they can use, and check the permission on the server too, because hiding an entry does not protect the page. With four or five entries in total, skip the groups.

**Step 2. Use the words of the people who work there**

- Write what people say out loud. If they say "the label", do not write "transport document".
- Use a verb for tasks, "Ship orders", and a noun for places where people look something up, "Customers".
- Put the word that makes the difference first. "Management of customers" and "Management of products" start the same way, so both have to be read to the end.
- Call the screen the same thing in the menu, in its title and on the button that leads to it. If I press "Ship orders" and land on "Dispatches", I wonder whether I went to the right place.
- Put text next to every icon. An icon alone makes people guess.

**Step 3. Show people where they are**

Many people do not come in through the home page. They come in through a link that someone sent them. The page has to say where it is without relying on the person remembering how they got there.

![Screen for order 1042 with four signals: the Orders entry marked in the menu, the title Order 1042, a link to Orders above the title and the name of the browser tab, Order 1042 and Orders.](figure/uiux-7-navigation-where "Four signals that say where the person is. Conceptual sketch.")

The active entry is marked in two ways: one that can be seen, such as a border or heavier type, and one for screen readers, the \`aria-current="page"\` attribute, as [the W3C menu tutorial](https://www.w3.org/WAI/tutorials/menus/structure/) explains. In Laravel it fits in one component:

\`\`\`blade
{{-- resources/views/components/ui/nav-link.blade.php --}}
@props(['route', 'active'])

@php
    $current = request()->routeIs($active);
@endphp

<a href="{{ route($route) }}"
    @if ($current) aria-current="page" @endif
    {{ $attributes->class([
        'block border-l-4 px-3 py-2',
        'border-brand font-semibold' => $current,
        'border-transparent' => ! $current,
    ]) }}>
    {{ $slot }}
</a>
\`\`\`

You use it like this: \`<x-ui.nav-link route="orders.index" active="orders.*">Orders</x-ui.nav-link>\`. The \`orders.*\` pattern keeps the mark when the person opens a detail page. In Blazor, \`NavLink\` does that work. It adds the \`active\` class and \`aria-current\` too. \`MudNavLink\` uses it inside:

\`\`\`razor
@* Components/Layout/NavMenu.razor *@
<MudNavMenu aria-label="Main">
    <MudNavGroup Title="Every day" Expanded="true">
        <MudNavLink Href="/shipping">Ship orders</MudNavLink>
        <MudNavLink Href="/orders/new" Match="NavLinkMatch.All">Take an order</MudNavLink>
        <MudNavLink Href="/orders">Orders</MudNavLink>
    </MudNavGroup>

    <MudNavGroup Title="Look up and correct">
        <MudNavLink Href="/customers">Customers</MudNavLink>
        <MudNavLink Href="/products">Products and prices</MudNavLink>
    </MudNavGroup>
</MudNavMenu>
\`\`\`

There is a mistake hidden in there. \`NavLink\` [matches by prefix](https://learn.microsoft.com/en-us/aspnet/core/blazor/fundamentals/navigation?view=aspnetcore-10.0) unless you tell it otherwise, so on \`/orders/new\` two entries are marked, "Take an order" and "Orders". The same happens in Laravel with \`orders.*\` and \`orders.create\`. The simplest way out is to give each menu entry its own start of the address, as \`/shipping\` already does. Here it would be enough to move the page to \`/new-order\`.

The page title also goes in the browser tab, with the specific part first: "Order 1042 · Orders". Someone with six tabs open only sees the first few letters.

The breadcrumb, that trail of links above the title, helps when there are several levels. In an application with a single level it takes up room and helps nobody. [GOV.UK](https://design-system.service.gov.uk/components/breadcrumbs/) ends it at the level above and leaves out the current page, which is already in the title. Start with that.

**Step 4. Tab, page or dialog**

Every time you add something you have to decide where it opens. Ask these questions in order:

![Questions in order. If it must be seen next to what is there, another section. If anyone will share it or open it apart, a page. If it is a short action that returns to the same place, a dialog. If they are parts of one thing and the first is usually enough, tabs. If none of those, a page.](figure/uiux-7-navigation-container "Where something new opens. Conceptual sketch.")

Tabs hide content. The [GOV.UK guidance](https://design-system.service.gov.uk/components/tabs/) warns that not everyone will notice them, and asks you not to use them when people need to compare what is in two of them.

A dialog has no address. It cannot be sent in a message, it is lost on refresh, and the browser's back button takes the person out of the whole page. If you need to open a second dialog from inside the first, what you have is a page.

**Step 5. Let people come back with the filter still on**

This is the one that wears people's patience down. Someone filters the confirmed orders, opens one, comes back and finds the whole list. With twenty orders to check, they filter twenty times.

![Two paths. In the first the filter lives in the memory of the screen, and coming back from order 1042 the list shows every order. In the second the filter lives in the address, the detail page carries it along, and on the way back the list still shows confirmed orders.](figure/uiux-7-navigation-back "Where the filter lives decides what people find when they come back. Conceptual sketch.")

The fix is the one from [lesson 5](#blog/article/curso-uiux-5-tablas): write in the address whatever defines the list, which is the filter, the sort order and the page. In Laravel it is enough for the filter form to use \`method="GET"\` and for the pagination links to keep the query. This is that controller with only the status filter:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $status = $request->query('status');

    $orders = Order::query()
        ->with('customer')
        ->when($status, fn ($query) => $query->where('status', $status))
        ->latest()
        ->paginate(25)
        ->withQueryString();

    return view('orders.index', ['orders' => $orders, 'status' => $status]);
}
\`\`\`

That already makes the browser's back button work. What is missing is the "Back to orders" link on your own page. If it points to plain \`/orders\`, it clears the filter. Have the detail page receive the filter and hand it back:

\`\`\`blade
{{-- orders/index.blade.php: the link to the order carries the filter --}}
<a href="{{ route('orders.show', ['order' => $order, ...request()->only('status', 'page')]) }}">
    Order {{ $order->id }}
</a>

{{-- orders/show.blade.php: the way back returns it --}}
<a href="{{ route('orders.index', request()->only('status', 'page')) }}">
    Back to orders
</a>
\`\`\`

If your list also searches or sorts, add \`q\`, \`sort\` and \`direction\` to both links. You will be tempted to use \`url()->previous()\`. It fails as soon as the person edits the order, because the previous page is now the form.

In Blazor, \`[SupplyParameterFromQuery]\` reads the value from the address and \`GetUriWithQueryParameter\` writes it:

\`\`\`razor
@page "/orders"
@inject NavigationManager Navigation
@inject IOrderService OrderService

<MudSelect T="string" Label="Status" Value="@Status" ValueChanged="Filter" Clearable="true">
    <MudSelectItem Value="@("Confirmed")">Confirmed</MudSelectItem>
    <MudSelectItem Value="@("Shipped")">Shipped</MudSelectItem>
</MudSelect>
<OrdersTable Orders="_orders" />

@code {
    private IReadOnlyList<OrderDto> _orders = [];

    [SupplyParameterFromQuery] private string? Status { get; set; }

    protected override async Task OnParametersSetAsync() =>
        _orders = await OrderService.ListAsync(Status);

    private void Filter(string? status) =>
        Navigation.NavigateTo(Navigation.GetUriWithQueryParameter("status", status));
}
\`\`\`

The loading goes in \`OnParametersSetAsync\`. When the filter changes the component stays alive, and \`OnInitializedAsync\` does not run again.

There is another model, the one in [part 3 of the Blazor guide](#blog/article/guia-blazor-3-estado-pestanas): screens open in the application's own tabs, alive in the server's memory. It keeps even half-filled forms, and in exchange it gives up addresses and loses everything on refresh. Start with addresses. Switch if your people work with several half-filled screens at once.

**Step 6. Make links real links**

A link takes you to a place and a button does something. If it goes to a place, use \`<a href>\`. The browser then gives you opening in another tab, copying the address and keyboard access for free. A \`<div>\` with a click handler loses all of that.

In MudBlazor it is easy to fall into this without noticing. \`MudNavLink\` with \`Href\` renders a link, and with \`OnClick\` it renders a \`<div>\`, according to its source code in versions 8 and 9. Something similar happens in tables: if the whole row can be clicked, also put a real link on the order number.

**Step 7. A search box when the menu is not enough**

The menu serves people who know what they want to do. Someone who arrives with a number in hand wants to type it. When you have more than a dozen screens or thousands of records, put a single field in the header of every page:

- Accept what people have: an order number, a name, a phone number.
- Separate the results by kind: orders, customers, products.
- If there is nothing, repeat what was searched for and say where you looked.
- Keep the text in the address, \`?q=ruiz\`, for the same reason as the filter.

Search works alongside the menu and does not replace it. A person who does not know what something is called does not know what to type either.

**Step 8. On the phone**

The hamburger menu is the usual answer, and whatever goes inside it gets used less. In [Nielsen Norman Group's tests](https://www.nngroup.com/articles/hamburger-menus/), hiding the navigation made tasks slower on both desktop and mobile. Their recommendation for mobile is to show the links when there are four or fewer, and to hide some of them when there are more.

![Two phones. In the first the whole menu is behind a button and the full trail takes up a line. In the second there is a link to Orders at the top, the title Order 1042 and a bar with Ship, Orders and More.](figure/uiux-7-navigation-phone "Daily work outside the menu. Conceptual sketch.")

Leave in sight the two or three tasks that this person does from the phone, and put the rest under "More". The breadcrumb shrinks to one link upwards. On a desktop there is room, so leave the menu open.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Group the screens that are used in the same stretch of work | Grouping them by table or by department |
| Use the same name in the menu, the title and the button | Three names for the same screen |
| Mark the section on the detail page too | Marking it only on the list |
| Keep filter, sort order and page in the address | Keeping them only in the memory of the screen |
| Use a dialog for a short action | Putting something people will want to share in a dialog |
| Use \`<a href>\` to go to a place | A \`<div>\` with a click handler |

**Exercise**

About 20 minutes. This company has a menu with nine entries, by department:

- Sales: Customers, Orders, Returns.
- Warehouse: Products, Stock, Shipping labels.
- Systems: Users, Roles, Parameters.

The person in dispatch ships orders every morning and prints the label for each one. During the day they look up single orders. On Fridays they count stock. When they look something up, they filter by status and open each order in a dialog. When they close it, the list goes back to showing everything.

Draw the menu for this person, with names and groups. Decide what happens to the dialog, and write down the address that the filtered list should have and the one for order 1042.

**One possible solution**

![Screen with a menu of three entries, ship orders, orders and count stock on Fridays. Beside it, the list of orders with the filter on confirmed and each order as a link.](figure/uiux-7-navigation-exercise "Three entries for the person in dispatch. Conceptual sketch.")

Three entries are left. The label does not get its own because it is printed while an order is being shipped, so it is a button inside "Ship orders". "Count stock" names the task, where "Stock" only named the subject. The Systems entries are not shown to this person.

The order detail becomes a page, because someone will want to send it in a message or open two at once. The addresses would be \`/orders?status=Confirmed\` and \`/orders/1042?status=Confirmed\`. If you chose to keep the dialog and put the filter in the address, you solved today's problem. Being able to share an order would still be pending.

**Review**

- Are the first entries in the menu the things people do most?
- Does someone who does not program understand every name without help?
- If I open a direct link to a detail page, do I know which section I am in?
- If I filter, open a record and come back, do I find the same list?
- Can I open any menu entry in another browser tab?
- On the phone, how many taps does the most frequent task take?

One part is left: going through the application with the keyboard and reviewing it with a person. That is [lesson 8](#blog/article/curso-uiux-8-revisar).`,
  relatedIds: ['uiux-8-review', 'uiux-1-task', 'blazor-3-state-tabs'],
}
