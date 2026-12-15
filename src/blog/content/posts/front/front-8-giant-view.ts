import type { BlogPost } from '../../../types'

export const front8GiantView: Omit<BlogPost, 'readingTime'> = {
  id: 'front-8-giant-view',
  slug: 'curso-front-8-vista-gigante',
  series: 'Front-End in Large Apps',
  seriesOrder: 8,
  title: 'Front, lección 8: cómo partir una vista gigante sin romperla y qué revisar en el código de una pantalla',
  titleEn: 'Front End, Lesson 8: How to Take a Giant View Apart Without Breaking It, and What to Check in a Screen\'s Code',
  date: '2026-12-15',
  tags: ['frontend', 'Laravel', 'blazor', 'legacy-code', 'testing'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Última lección del curso. Tomas una vista de miles de líneas y la partes en un orden seguro: primero anotas lo que hace hoy, después sacas el script y los estilos, y al final las piezas con estado. Un commit por paso, en Laravel y en Blazor, con una lista para revisar el código de cualquier pantalla.',
  excerptEn:
    'Last lesson of the course. You take a view thousands of lines long and split it in a safe order: first you write down what it does today, then you move the script and the styles out, and the pieces with state go last. One commit per step, in Laravel and in Blazor, with a checklist for reviewing the code of any screen.',
  content: `Al terminar esta lección vas a poder tomar una vista de miles de líneas y partirla en piezas sin que quien la usa note el cambio. También vas a poder parar a la mitad sin dejar nada roto.

Es la última del curso y junta las anteriores: los nombres de la [lección 1](#blog/article/curso-front-1-piezas), las carpetas, los cortes, las importaciones y los estilos de la [lección 7](#blog/article/curso-front-7-estilos). Al final hay una lista para revisar el código de cualquier pantalla.

**El problema: el archivo que nadie quiere abrir**

Casi toda aplicación con años encima tiene uno. Empieza con un bloque de estilos, sigue con la tabla y sus filtros, tiene varios diálogos escondidos y termina con un script más largo que todo lo demás. Cada cambio da miedo, porque nadie sabe qué más toca.

![Dos árboles. Antes, orders/index tiene dentro un bloque style, los filtros, la tabla, el diálogo de cancelar y un bloque script. Después, orders/index solo nombra a filters, table y cancel-dialog, y el script y los estilos están en sus propios archivos.](figure/front-8-giant-view-before-after "La misma pantalla antes y después. No cambia nada de lo que ve el usuario.")

La primera idea suele ser escribirla de nuevo. El riesgo es que la vista vieja hace cosas que nadie anotó: un campo oculto, una clase que el script busca, una condición para un solo estado. Al reescribir, eso se pierde, y te enteras cuando alguien llama.

Lo seguro es mover sin cambiar. Esta es la regla de toda la lección: **en un commit mueves código o lo cambias, nunca las dos cosas**. Si algo falla después de un commit que solo movía, la causa es que algo no llegó igual. Buscarla es fácil. Si además cambiaste un nombre y arreglaste un detalle, tienes tres sospechosos.

**El orden: primero lo que menos puede romper**

![Seis pasos en orden: anotar lo que hace hoy, nombrar las secciones, sacar script y estilos, sacar lo que solo pinta, sacar lo que tiene estado y dejar la página como índice.](figure/front-8-giant-view-order "Los seis pasos. Cada uno termina en un commit y deja la pantalla funcionando.")

**1. Anota lo que la pantalla hace hoy**

Abre la pantalla y úsala. Escribe una lista corta: qué muestra, qué se puede hacer y qué pasa con cada acción. Incluye lo raro, como un botón que solo aparece en \`Draft\`. Anota lo que hace, aunque te parezca un error. Los errores se corrigen después, en su propio commit.

Luego convierte en prueba lo que puedas. En Laravel, pide la página y revisa lo que llega:

\`\`\`php
public function test_the_orders_screen_keeps_what_it_shows(): void
{
    $this->withoutVite();
    $this->actingAs(User::factory()->create());
    $ana = Customer::factory()->create(['name' => 'Ana Ruiz']);
    Order::factory()->for($ana)->create(['id' => 1042, 'status' => 'Confirmed']);
    Order::factory()->for($ana)->create(['id' => 1043, 'status' => 'Cancelled']);

    $response = $this->get(route('orders.index', ['status' => 'Confirmed']));

    $response->assertOk();
    $response->assertSeeTextInOrder(['Orders', '1042', 'Ana Ruiz', 'Confirmed']);
    $response->assertDontSeeText('1043');
    $response->assertSee('name="status"', false);
}
\`\`\`

Con \`withoutVite()\` la prueba no necesita los archivos compilados. La última línea parece un detalle y es la que más protege. El script busca el filtro por ese atributo, así que si alguien lo pierde al mover, la prueba avisa.

En Blazor se hace igual con bUnit, una librería que no es de Microsoft pero que [su documentación propone](https://learn.microsoft.com/en-us/aspnet/core/blazor/test?view=aspnetcore-10.0) para probar componentes:

\`\`\`csharp
[Fact]
public async Task The_orders_screen_shows_and_confirms()
{
    await using var ctx = new BunitContext();
    ctx.JSInterop.Mode = JSRuntimeMode.Loose;
    ctx.Services.AddMudServices();
    ctx.Services.AddSingleton<IOrderService>(new FakeOrderService());
    ctx.Render<MudPopoverProvider>();

    var page = ctx.Render<OrdersPage>();
    page.WaitForAssertion(() => Assert.Contains("Ana Ruiz", page.Markup));

    page.Find("[data-confirm='1042']").Click();
    page.WaitForAssertion(() => Assert.Contains("Confirmed", page.Markup));
}
\`\`\`

Las primeras líneas preparan lo que MudBlazor necesita. \`FakeOrderService\` es una clase tuya que devuelve un pedido de Ana Ruiz en \`Draft\` y lo confirma cuando se lo piden. La prueba encuentra el botón por su atributo \`data-confirm\`. Si el tuyo no tiene uno, agrégalo ahora, antes de mover nada.

Estas pruebas no ven los estilos ni ejecutan el JavaScript. Lo que depende de ellos se queda en la lista, y lo repasas a mano en cada paso.

**2. Ponle nombre a cada sección**

En este paso no se mueve nada. Recorre el archivo y pon un comentario donde empieza cada zona: \`{{-- section: filters --}}\` en Blade, \`@* section: filters *@\` en Razor. Al lado de cada nombre escribe qué lee y qué cambia.

![La pantalla de pedidos con tres zonas marcadas. La tabla solo lee los pedidos y sale primero. Los filtros leen y cambian el estado elegido. El diálogo de cancelar lee el pedido elegido y lo cambia.](figure/front-8-giant-view-sections "Lo que cada sección lee y cambia decide el orden para sacarla.")

Ese comentario decide el orden. Lo que no cambia nada sale primero. Si dos zonas cambian el mismo valor, anótalo, porque van a salir juntas.

**3. Saca el script y los estilos**

Salen antes que el HTML porque están en los extremos y no alteran la estructura. En Laravel hay tres tropiezos.

El primero es Blade dentro del script. \`const url = "{{ route('orders.index') }}"\` funciona en la vista y deja de funcionar en un archivo \`.js\`, porque ahí Blade no pasa. Deja el valor en un atributo y léelo desde el script:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<div data-orders-page data-list-url="{{ route('orders.index') }}">
    <select name="status" aria-label="Status">
        <option value="">All</option>
        @foreach ($statuses as $status)
            <option @selected(request('status') === $status)>{{ $status }}</option>
        @endforeach
    </select>
</div>

// resources/js/pages/orders/index.js
const page = document.querySelector('[data-orders-page]');

page.querySelector('[name="status"]').addEventListener('change', (event) => {
    const url = new URL(page.dataset.listUrl);
    url.searchParams.set('status', event.target.value);
    window.location.assign(url);
});
\`\`\`

Agrega el archivo a las entradas de Vite y cárgalo con \`@push\`, como en la [lección 6](#blog/article/curso-front-6-importar).

El segundo son los \`onclick="cancelOrder()"\`. Vite carga tu archivo como módulo, y lo que se declara en un módulo [no se ve desde afuera](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules). El botón deja de encontrar la función. Cambia cada uno por un \`addEventListener\`.

El tercero son los estilos. Una regla como \`.title\`, que solo vivía en esta página, llega a todas cuando pasa a una hoja común. Ponle delante una clase de la página, como \`.orders-page .title\`. Y muévela sin meterla en un \`@layer\`, porque eso cambia qué regla gana. La capa de la lección 7 va en otro commit.

En Blazor, el C# pasa a \`OrdersPage.razor.cs\` y los estilos a \`OrdersPage.razor.css\`. Aquí los tropiezos son dos. Los \`@using\` de \`_Imports.razor\` [no llegan a los archivos .cs](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/?view=aspnetcore-10.0#partial-class-support), así que tienes que escribirlos. Y un estilo aislado [solo alcanza el HTML de su componente](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/css-isolation?view=aspnetcore-10.0). Cuando saques la tabla en el paso siguiente, sus reglas se van con ella.

**4. Saca lo que solo pinta**

La tabla recibe pedidos y los muestra. En Laravel, corta el bloque, pégalo en \`orders/partials/table.blade.php\` y deja un \`@include\` en su lugar. El primer corte conviene hacerlo con \`@include\` porque la vista incluida [ve todas las variables de la página](https://laravel.com/docs/13.x/blade#including-subviews). Puedes mover el bloque sin tocar una letra.

Al revés no funciona: una variable que el bloque calcula no vuelve a la página. Si algo de más abajo la usa, calcúlala antes, en el controlador.

Conviértelo en componente después, en otro commit, y solo si otra pantalla lo necesita. Un componente ve únicamente lo que le pasas, así que cada variable que falte te dirá qué tiene que recibir.

En Blazor el corte es directo a un componente, \`OrdersTable\`, con \`Orders\` como parámetro. El compilador señala todo lo que quedó sin dueño.

**5. Saca lo que tiene estado**

Antes de mover los filtros, decide quién guarda cada valor. El filtro aplicado se queda en la página, porque la tabla también depende de él. Lo que se está escribiendo es del componente, que avisa cuando alguien pulsa Search. Es la pieza de la [lección 5](#blog/article/curso-front-5-blazor-partir-componentes):

\`\`\`razor
@* Components/Pages/Orders/OrderFilters.razor *@
<MudTextField @bind-Value="_customer" Label="Customer" />
<MudSelect T="OrderStatus?" @bind-Value="_status" Label="Status" Clearable="true">
    @foreach (var status in Enum.GetValues<OrderStatus>())
    {
        <MudSelectItem T="OrderStatus?" Value="status">@status</MudSelectItem>
    }
</MudSelect>
<MudButton OnClick="SearchAsync">Search</MudButton>

@code {
    [Parameter, EditorRequired] public OrderFilter Filter { get; set; } = default!;
    [Parameter] public EventCallback<OrderFilter> FilterChanged { get; set; }
    private string _customer = "";
    private OrderStatus? _status;

    protected override void OnInitialized() => (_customer, _status) = Filter;

    private Task SearchAsync() => FilterChanged.InvokeAsync(new(_customer, _status));
}
\`\`\`

El error aquí es que el hijo escriba en su propio parámetro. Cuando la página se vuelve a pintar, [el valor del hijo se pierde](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/overwriting-parameters?view=aspnetcore-10.0). Por eso \`OrderFilters\` trabaja con sus propios campos.

En Laravel el estado de los filtros vive en la dirección, como \`?status=Confirmed\`. El parcial lo lee con \`request('status')\` y la página no tiene que guardar nada. El diálogo sale al final, con el botón que lo abre y el script que los une, todo en el mismo commit.

**6. Deja la página como un índice**

Cuando terminas, la página dice qué hay y en qué orden:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders" />

    <div data-orders-page data-list-url="{{ route('orders.index') }}">
        @include('orders.partials.filters')
        @include('orders.partials.table')
        @include('orders.partials.cancel-dialog')
    </div>

    @push('scripts')
        @vite('resources/js/pages/orders/index.js')
    @endpush
</x-layouts.app>
\`\`\`

En Blazor, la página queda como la del paso 6 de la lección 5. El marcado nombra las piezas, y \`OrdersPage.razor.cs\` conserva los pedidos, el filtro aplicado y las acciones.

**Cómo notar que rompiste algo**

Repite esta vuelta en cada paso:

![Una vuelta de cinco pasos: mover una pieza, leer el diff, correr la prueba, repasar la lista a mano y hacer el commit. Del commit se vuelve a mover otra pieza.](figure/front-8-giant-view-loop "La vuelta de cada paso. Si una revisión falla, deshaces y cortas algo más pequeño.")

Para leer el diff, agrega los archivos y usa \`git diff --staged --color-moved=dimmed-zebra --color-moved-ws=allow-indentation-change\`. Git [pinta distinto lo que solo cambió de sitio](https://git-scm.com/docs/git-diff), aunque tenga otra sangría. Lo que queda resaltado es lo que cambió de verdad, y debería ser casi nada.

En el repaso a mano, mira la consola del navegador y prueba la pantalla angosta. Si algo falla, deshaz el paso y corta una pieza más pequeña. Arreglar encima mezcla mover con cambiar.

**Cuándo no empezar y cuándo parar**

![Cuatro preguntas en orden. Si la pantalla se va a retirar, déjala. Si hay un arreglo urgente, hazlo primero y aparte. Si nadie la ha tocado en mucho tiempo, déjala. Si no puedes decir qué hace, haz solo el paso 1. Si no, pártela empezando por la zona que vas a cambiar.](figure/front-8-giant-view-when "Antes de partir una vista, responde en orden.")

Para cuando la página se lea de una vez. Para también cuando la siguiente pieza no tenga un nombre claro, o cuando haya que pasarle casi todo lo que tiene la página. Esa pieza no estaba separada en la realidad. Puedes parar en cualquier paso, porque cada commit deja la pantalla funcionando.

**La lista para revisar una pantalla**

Úsala en tu próxima revisión de código. Cada fila viene de una lección.

| Lección | Qué preguntar |
|---|---|
| [1. Piezas](#blog/article/curso-front-1-piezas) | ¿Las piezas generales evitan nombrar pedidos o clientes? |
| [2. Carpetas en Laravel](#blog/article/curso-front-2-laravel-carpetas) | ¿La ruta del archivo dice de quién es? |
| [3. Partir en Blade](#blog/article/curso-front-3-laravel-partir-vistas) | ¿Cada componente declara en \`@props\` lo que recibe? |
| [4. Carpetas en Blazor](#blog/article/curso-front-4-blazor-carpetas) | ¿\`Shared/\` solo tiene lo que usan dos partes? |
| [5. Partir en Blazor](#blog/article/curso-front-5-blazor-partir-componentes) | ¿Cada dato tiene un solo dueño? |
| [6. Importar](#blog/article/curso-front-6-importar) | ¿Esta pantalla carga solo los scripts que usa? |
| [7. Estilos](#blog/article/curso-front-7-estilos) | ¿Los colores salen de los tokens, sin \`style=""\` sueltos? |

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Anotar lo que hace hoy antes de mover | Confiar en lo que recuerda el equipo |
| Mover en un commit y corregir en otro | Arreglar un error mientras mueves |
| Sacar primero lo que solo pinta | Empezar por el diálogo con más lógica |
| Cortar por secciones con nombre | Cortar cada 300 líneas en \`part1\` y \`part2\` |
| Deshacer el paso que falló | Seguir encima para no perder el avance |
| Parar cuando la página se lee bien | Seguir hasta que cada etiqueta tenga su archivo |

**Ejercicio**

Reserva 20 minutos. Esta vista es corta, pero tiene los mismos tropiezos que una larga:

\`\`\`blade
{{-- resources/views/products/index.blade.php --}}
<x-layouts.app title="Products">
    <style>.low { color: #b91c1c; }</style>
    <form><input name="search" value="{{ request('search') }}"><button>Search</button></form>

    @foreach ($products as $product)
        <div class="{{ $product->stock < 5 ? 'low' : '' }}">
            {{ $product->name }}
            <form method="POST" action="{{ route('products.archive', $product) }}" onsubmit="return ask()">
                @csrf
                <button>Archive</button>
            </form>
        </div>
    @endforeach

    <script>
        function ask() { return confirm("{{ __('Archive this product?') }}"); }
    </script>
</x-layouts.app>
\`\`\`

1. Escribe la lista de lo que hace hoy.
2. Escribe los commits, en orden, con un mensaje para cada uno.
3. Haz el commit que saca el script.

**Una solución posible**

La pantalla muestra los productos, pinta de rojo los que tienen menos de 5 unidades, tiene un buscador que conserva lo escrito y pide confirmación antes de archivar. Si respondes que no, el producto se queda.

1. \`test: pin down what the products screen does\`
2. \`refactor: move the products script to its own file\`
3. \`refactor: move the low stock style to the stylesheet\`
4. \`refactor: move the product row to a partial\`
5. \`refactor: move the search form to a partial\`

El script tenía dos tropiezos, el texto que escribe Blade y el \`onsubmit\` que llama a una función global:

\`\`\`blade
{{-- resources/views/products/index.blade.php --}}
<form method="POST" action="{{ route('products.archive', $product) }}"
      data-confirm="{{ __('Archive this product?') }}">

// resources/js/pages/products/index.js
for (const form of document.querySelectorAll('form[data-confirm]')) {
    form.addEventListener('submit', (event) => {
        if (!confirm(form.dataset.confirm)) event.preventDefault();
    });
}
\`\`\`

El texto viaja en el atributo y el módulo escucha el envío. El archivo nuevo también va en las entradas de Vite. Cuando otra pantalla pida confirmación, ese código pasa a \`app.js\`, como en la lección 6. La fila sale antes que el buscador porque solo pinta. Con una vista de este tamaño también es válido parar en el tercer commit.

**Repaso y cierre**

Antes de dar por terminada una vista, pregúntate:

- ¿Tengo escrito lo que hacía antes de empezar?
- ¿Hay algún commit que mueva y cambie a la vez?
- ¿Probé a mano lo que la prueba no ve?
- ¿Puedo decir qué tiene la pantalla leyendo solo la página?
- ¿Paré por una razón, o por cansancio?

Con esto cierra el curso de front. Ya puedes decir dónde va cada pieza, cómo partirla, qué importa y de dónde saca sus estilos. Eso ordena el código, y el usuario no lo ve. Lo que sí ve es si la pantalla le ayuda a terminar su trabajo, y de eso trata el curso siguiente. Empieza en [UI/UX, lección 1](#blog/article/curso-uiux-1-tarea).`,
  contentEn: `By the end of this lesson you will be able to take a view thousands of lines long and split it into pieces without its users noticing. You will also be able to stop halfway and leave nothing broken.

It is the last lesson of the course and it brings the others together: the names from [lesson 1](#blog/article/curso-front-1-piezas), the folders, the cuts, the imports, and the styles from [lesson 7](#blog/article/curso-front-7-estilos). At the end there is a checklist for reviewing the code of any screen.

**The problem: the file nobody wants to open**

Almost every application that has been around for years has one. It opens with a block of styles, goes on with the table and its filters, has several hidden dialogs, and ends with a script longer than everything else. Every change is scary, because nobody knows what else it touches.

![Two trees. Before, orders/index holds a style block, the filters, the table, the cancel dialog and a script block. After, orders/index only names filters, table and cancel-dialog, and the script and the styles are in their own files.](figure/front-8-giant-view-before-after "The same screen before and after. Nothing the user sees has changed.")

The first idea is usually to write it again. The risk is that the old view does things nobody wrote down: a hidden field, a class the script looks for, a condition for one single status. A rewrite loses them, and you find out when somebody calls.

The safe way is to move without changing. This is the rule for the whole lesson: **in one commit you move code or you change it, never both**. If something fails after a commit that only moved code, the cause is that something did not arrive intact. That is easy to look for. If you also renamed something and fixed a detail, you have three suspects.

**The order: first what can break the least**

![Six steps in order: write down what it does today, name the sections, move script and styles out, move out what only displays, move out what holds state, and leave the page as a table of contents.](figure/front-8-giant-view-order "The six steps. Each one ends in a commit and leaves the screen working.")

**1. Write down what the screen does today**

Open the screen and use it. Write a short list: what it shows, what can be done, and what happens with each action. Include the odd things, such as a button that only appears in \`Draft\`. Write down what it does, even when it looks like a bug. Bugs get fixed later, in their own commit.

Then turn what you can into a test. In Laravel, request the page and check what arrives:

\`\`\`php
public function test_the_orders_screen_keeps_what_it_shows(): void
{
    $this->withoutVite();
    $this->actingAs(User::factory()->create());
    $ana = Customer::factory()->create(['name' => 'Ana Ruiz']);
    Order::factory()->for($ana)->create(['id' => 1042, 'status' => 'Confirmed']);
    Order::factory()->for($ana)->create(['id' => 1043, 'status' => 'Cancelled']);

    $response = $this->get(route('orders.index', ['status' => 'Confirmed']));

    $response->assertOk();
    $response->assertSeeTextInOrder(['Orders', '1042', 'Ana Ruiz', 'Confirmed']);
    $response->assertDontSeeText('1043');
    $response->assertSee('name="status"', false);
}
\`\`\`

With \`withoutVite()\` the test does not need the built files. The last line looks like a detail and it protects you the most. The script finds the filter by that attribute, so if somebody loses it while moving code, the test says so.

In Blazor you do the same with bUnit, a library that does not come from Microsoft but that [its documentation suggests](https://learn.microsoft.com/en-us/aspnet/core/blazor/test?view=aspnetcore-10.0) for testing components:

\`\`\`csharp
[Fact]
public async Task The_orders_screen_shows_and_confirms()
{
    await using var ctx = new BunitContext();
    ctx.JSInterop.Mode = JSRuntimeMode.Loose;
    ctx.Services.AddMudServices();
    ctx.Services.AddSingleton<IOrderService>(new FakeOrderService());
    ctx.Render<MudPopoverProvider>();

    var page = ctx.Render<OrdersPage>();
    page.WaitForAssertion(() => Assert.Contains("Ana Ruiz", page.Markup));

    page.Find("[data-confirm='1042']").Click();
    page.WaitForAssertion(() => Assert.Contains("Confirmed", page.Markup));
}
\`\`\`

The first lines set up what MudBlazor needs. \`FakeOrderService\` is a class of yours that returns one order from Ana Ruiz in \`Draft\` and confirms it when asked. The test finds the button by its \`data-confirm\` attribute. If yours has none, add it now, before moving anything.

These tests do not see the styles and do not run the JavaScript. Whatever depends on those stays on the list, and you go through it by hand at each step.

**2. Give every section a name**

Nothing moves in this step. Go through the file and put a comment where each area starts: \`{{-- section: filters --}}\` in Blade, \`@* section: filters *@\` in Razor. Next to each name write what it reads and what it changes.

![The orders screen with three areas marked. The table only reads the orders and comes out first. The filters read and change the chosen status. The cancel dialog reads the chosen order and changes it.](figure/front-8-giant-view-sections "What each section reads and changes decides when it comes out.")

That comment decides the order. What changes nothing comes out first. If two areas change the same value, write it down, because they will come out together.

**3. Move the script and the styles out**

They go before the HTML because they sit at the ends and do not alter the structure. In Laravel there are three traps.

The first is Blade inside the script. \`const url = "{{ route('orders.index') }}"\` works in the view and stops working in a \`.js\` file, because Blade never goes through it. Leave the value in an attribute and read it from the script:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<div data-orders-page data-list-url="{{ route('orders.index') }}">
    <select name="status" aria-label="Status">
        <option value="">All</option>
        @foreach ($statuses as $status)
            <option @selected(request('status') === $status)>{{ $status }}</option>
        @endforeach
    </select>
</div>

// resources/js/pages/orders/index.js
const page = document.querySelector('[data-orders-page]');

page.querySelector('[name="status"]').addEventListener('change', (event) => {
    const url = new URL(page.dataset.listUrl);
    url.searchParams.set('status', event.target.value);
    window.location.assign(url);
});
\`\`\`

Add the file to the Vite entries and load it with \`@push\`, as in [lesson 6](#blog/article/curso-front-6-importar).

The second is every \`onclick="cancelOrder()"\`. Vite loads your file as a module, and what you declare in a module [is not visible from outside](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules). The button can no longer find the function. Replace each one with an \`addEventListener\`.

The third is the styles. A rule such as \`.title\`, which only lived on this page, reaches every page once it moves to a shared stylesheet. Put a class from the page in front of it, such as \`.orders-page .title\`. And move it without placing it in a \`@layer\`, because that changes which rule wins. The layer from lesson 7 goes in another commit.

In Blazor, the C# goes to \`OrdersPage.razor.cs\` and the styles to \`OrdersPage.razor.css\`. Here there are two traps. The \`@using\` lines in \`_Imports.razor\` [do not reach .cs files](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/?view=aspnetcore-10.0#partial-class-support), so you have to write them. And an isolated style [only reaches the HTML of its own component](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/css-isolation?view=aspnetcore-10.0). When you move the table out in the next step, its rules go with it.

**4. Move out what only displays**

The table receives orders and shows them. In Laravel, cut the block, paste it into \`orders/partials/table.blade.php\` and leave an \`@include\` in its place. Make the first cut with \`@include\` because the included view [sees all the variables of the page](https://laravel.com/docs/13.x/blade#including-subviews). You can move the block without touching a letter.

It does not work the other way round: a variable the block computes does not come back to the page. If something further down uses it, compute it earlier, in the controller.

Turn it into a component later, in another commit, and only if another screen needs it. A component sees only what you pass to it, so every missing variable tells you what it has to receive.

In Blazor you cut straight to a component, \`OrdersTable\`, with \`Orders\` as a parameter. The compiler points at everything left without an owner.

**5. Move out what holds state**

Before moving the filters, decide who keeps each value. The applied filter stays in the page, because the table depends on it too. What is being typed belongs to the component, which reports when someone presses Search. It is the piece from [lesson 5](#blog/article/curso-front-5-blazor-partir-componentes):

\`\`\`razor
@* Components/Pages/Orders/OrderFilters.razor *@
<MudTextField @bind-Value="_customer" Label="Customer" />
<MudSelect T="OrderStatus?" @bind-Value="_status" Label="Status" Clearable="true">
    @foreach (var status in Enum.GetValues<OrderStatus>())
    {
        <MudSelectItem T="OrderStatus?" Value="status">@status</MudSelectItem>
    }
</MudSelect>
<MudButton OnClick="SearchAsync">Search</MudButton>

@code {
    [Parameter, EditorRequired] public OrderFilter Filter { get; set; } = default!;
    [Parameter] public EventCallback<OrderFilter> FilterChanged { get; set; }
    private string _customer = "";
    private OrderStatus? _status;

    protected override void OnInitialized() => (_customer, _status) = Filter;

    private Task SearchAsync() => FilterChanged.InvokeAsync(new(_customer, _status));
}
\`\`\`

The mistake here is letting the child write to its own parameter. When the page renders again, [the child's value is lost](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/overwriting-parameters?view=aspnetcore-10.0). That is why \`OrderFilters\` works on its own fields.

In Laravel the state of the filters lives in the address, as in \`?status=Confirmed\`. The partial reads it with \`request('status')\` and the page has nothing to keep. The dialog comes out last, with the button that opens it and the script that joins them, all in the same commit.

**6. Leave the page as a table of contents**

When you finish, the page says what is there and in what order:

\`\`\`blade
{{-- resources/views/orders/index.blade.php --}}
<x-layouts.app title="Orders">
    <x-ui.page-header title="Orders" />

    <div data-orders-page data-list-url="{{ route('orders.index') }}">
        @include('orders.partials.filters')
        @include('orders.partials.table')
        @include('orders.partials.cancel-dialog')
    </div>

    @push('scripts')
        @vite('resources/js/pages/orders/index.js')
    @endpush
</x-layouts.app>
\`\`\`

In Blazor, the page ends up like the one in step 6 of lesson 5. The markup names the pieces, and \`OrdersPage.razor.cs\` keeps the orders, the applied filter and the actions.

**How to notice you broke something**

Repeat this round at every step:

![A round of five steps: move one piece, read the diff, run the test, go through the list by hand, and commit. From the commit you go back to move another piece.](figure/front-8-giant-view-loop "The round for each step. If a check fails, you undo and cut something smaller.")

To read the diff, stage the files and use \`git diff --staged --color-moved=dimmed-zebra --color-moved-ws=allow-indentation-change\`. Git [colors what only changed place differently](https://git-scm.com/docs/git-diff), even when its indentation is new. What still stands out is what really changed, and it should be next to nothing.

When you go through the list by hand, watch the browser console and try the narrow screen. If something fails, undo the step and cut a smaller piece. Fixing on top mixes moving with changing.

**When not to start, and when to stop**

![Four questions in order. If the screen is going to be retired, leave it. If there is an urgent fix, do it first and separately. If nobody has touched it in a long time, leave it. If you cannot say what it does, do only step 1. Otherwise, split it starting with the area you are about to change.](figure/front-8-giant-view-when "Before splitting a view, answer in order.")

Stop when the page can be read in one go. Stop too when the next piece has no clear name, or when you would have to pass it almost everything the page has. That piece was never separate to begin with. You can stop at any step, because every commit leaves the screen working.

**The checklist for reviewing a screen**

Use it in your next code review. Each row comes from one lesson.

| Lesson | What to ask |
|---|---|
| [1. Pieces](#blog/article/curso-front-1-piezas) | Do the general pieces avoid naming orders or customers? |
| [2. Folders in Laravel](#blog/article/curso-front-2-laravel-carpetas) | Does the file's path say who it belongs to? |
| [3. Splitting in Blade](#blog/article/curso-front-3-laravel-partir-vistas) | Does every component declare what it receives in \`@props\`? |
| [4. Folders in Blazor](#blog/article/curso-front-4-blazor-carpetas) | Does \`Shared/\` hold only what two parts use? |
| [5. Splitting in Blazor](#blog/article/curso-front-5-blazor-partir-componentes) | Does every piece of data have a single owner? |
| [6. Imports](#blog/article/curso-front-6-importar) | Does this screen load only the scripts it uses? |
| [7. Styles](#blog/article/curso-front-7-estilos) | Do colors come from the tokens, with no stray \`style=""\`? |

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Write down what it does today before moving anything | Trust what the team remembers |
| Move in one commit and fix in another | Fix a bug while you move |
| Take out first what only displays | Start with the dialog that has the most logic |
| Cut by sections that have a name | Cut every 300 lines into \`part1\` and \`part2\` |
| Undo the step that failed | Keep going on top so as not to lose progress |
| Stop when the page reads well | Go on until every tag has its own file |

**Exercise**

Set aside 20 minutes. This view is short, but it has the same traps as a long one:

\`\`\`blade
{{-- resources/views/products/index.blade.php --}}
<x-layouts.app title="Products">
    <style>.low { color: #b91c1c; }</style>
    <form><input name="search" value="{{ request('search') }}"><button>Search</button></form>

    @foreach ($products as $product)
        <div class="{{ $product->stock < 5 ? 'low' : '' }}">
            {{ $product->name }}
            <form method="POST" action="{{ route('products.archive', $product) }}" onsubmit="return ask()">
                @csrf
                <button>Archive</button>
            </form>
        </div>
    @endforeach

    <script>
        function ask() { return confirm("{{ __('Archive this product?') }}"); }
    </script>
</x-layouts.app>
\`\`\`

1. Write the list of what it does today.
2. Write the commits, in order, with a message for each.
3. Do the commit that moves the script out.

**One possible solution**

The screen shows the products, paints in red the ones with fewer than 5 units, has a search box that keeps what was typed, and asks for confirmation before archiving. If you answer no, the product stays.

1. \`test: pin down what the products screen does\`
2. \`refactor: move the products script to its own file\`
3. \`refactor: move the low stock style to the stylesheet\`
4. \`refactor: move the product row to a partial\`
5. \`refactor: move the search form to a partial\`

The script had two traps, the text Blade writes and the \`onsubmit\` that calls a global function:

\`\`\`blade
{{-- resources/views/products/index.blade.php --}}
<form method="POST" action="{{ route('products.archive', $product) }}"
      data-confirm="{{ __('Archive this product?') }}">

// resources/js/pages/products/index.js
for (const form of document.querySelectorAll('form[data-confirm]')) {
    form.addEventListener('submit', (event) => {
        if (!confirm(form.dataset.confirm)) event.preventDefault();
    });
}
\`\`\`

The text travels in the attribute and the module listens for the submit. The new file goes in the Vite entries too. When another screen asks for confirmation, that code moves to \`app.js\`, as in lesson 6. The row comes out before the search form because it only displays. With a view this size, stopping at the third commit is also a valid answer.

**Review and wrap-up**

Before you call a view finished, ask yourself:

- Do I have in writing what it did before I started?
- Is there a commit that moves and changes at the same time?
- Did I try by hand what the test cannot see?
- Can I say what the screen has by reading only the page?
- Did I stop for a reason, or because I was tired?

That closes the front-end course. You can now say where each piece goes, how to split it, what it imports and where its styles come from. That puts the code in order, and the user never sees it. What they do see is whether the screen helps them finish their work, and that is what the next course is about. Start at [UI/UX, lesson 1](#blog/article/curso-uiux-1-tarea).`,
}
