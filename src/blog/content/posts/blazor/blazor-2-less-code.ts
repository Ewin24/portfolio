import type { BlogPost } from '../../../types'

export const blazor2LessCode: Omit<BlogPost, 'readingTime'> = {
  id: 'blazor-2-less-code',
  slug: 'guia-blazor-2-menos-codigo',
  series: 'Building with Blazor',
  seriesOrder: 2,
  title: 'Blazor, parte 2: menos código en las páginas que se repiten, sin un componente base',
  titleEn: 'Blazor, Part 2: Less Code in Pages That Repeat, Without a Base Component',
  date: '2026-12-04',
  tags: ['.NET', 'blazor', 'MudBlazor', 'Blazor Server', 'componentes'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Segunda parte de la guía de Blazor. Listado con búsqueda y paginación, formulario de crear y editar, estados de carga, confirmaciones y avisos: lo que se repite en cada página de una aplicación de negocio. Busqué en mi propio código una clase base para las páginas y no existe. Lo que hay es una librería de componentes usada directamente, una forma fija de página y una plantilla escrita. Enseño esa forma paso a paso y digo lo que cuesta.',
  excerptEn:
    'Part two of the Blazor guide. A list with search and paging, a create and edit form, loading states, confirmations and notifications: what repeats on every page of a business app. I went looking in my own code for a base class for pages and it does not exist. What exists is a component library used directly, a fixed page shape and a written template. I teach that shape step by step and say what it costs.',
  content: `Al terminar esta parte vas a tener una segunda página de la aplicación de pedidos, la de clientes, con listado, búsqueda, paginación, formulario de crear y editar, confirmación y avisos, y vas a saber cuánto cuesta la tercera. En la [parte 1](#blog/article/guia-blazor-1-estructura) dejamos Orders.Web, el proyecto Blazor Server, apoyado en la misma capa de aplicación que usa la API, con una página funcionando. Aquí toca lo que pasa cuando esa página deja de ser la única.

Antes de seguir, una aclaración. Una parte sobre escribir menos código en Blazor suele empezar por los componentes base. Cuando me senté a escribir volví al ERP donde uso Blazor, que es el código del que sale esta guía, y busqué la clase base de las páginas. No existe. Ninguna página hereda de nada propio, y la carpeta de componentes compartidos tiene un solo archivo que no tiene que ver con listados. Lo que hay es otra cosa: una librería de componentes que ya resuelve casi todo lo repetido, una forma fija de escribir cada página y una plantilla escrita que la describe. Esta parte enseña eso, porque es lo que de verdad uso, y explica por qué no me ha hecho falta lo otro.

**Lo que se repite en cada página**

Una aplicación de negocio tiene pocas pantallas distintas. La mayoría son la misma con otros datos: una lista que se puede buscar, ordenar y paginar; un formulario para crear o editar un registro; un indicador mientras cargan los datos; una pregunta antes de una acción que no se puede deshacer; y un aviso de que la operación salió bien o mal.

Con Blazor sin nada más, cada una de esas piezas se escribe a mano. La primera página suele verse así:

\`\`\`razor
@page "/customers"
@inject ICustomerService CustomerService
<input @bind="search" @bind:event="oninput" placeholder="Search..." />
<table>
    @foreach (var c in Filtered.Skip(page * PageSize).Take(PageSize))
    {
        <tr><td>@c.Name</td><td>@c.Email</td></tr>
    }
</table>
<button @onclick="() => page--" disabled="@(page == 0)">Previous</button>
<button @onclick="() => page++">Next</button>

@code {
    // search, page, PageSize, Filtered, loading, error: declared again on every page
}
\`\`\`

Funciona. El problema está en las líneas que el comentario resume. El texto de búsqueda, la página actual, el tamaño de página, la lista filtrada, el indicador de carga y el mensaje de error son estado que hay que declarar, y el orden por columna ni siquiera está. Todo eso se copia a la página de productos, a la de pedidos y a la siguiente. Cuando alguien pide que la búsqueda ignore mayúsculas, hay que cambiarlo en cada copia, y siempre queda una sin cambiar.

**Paso 1: la librería de componentes se instala una vez, en la raíz**

La primera decisión es no escribir yo la tabla, el diálogo ni el aviso. Uso MudBlazor, una librería de componentes para Blazor, y la conecto en un único lugar. En el arranque del proyecto va una línea que registra sus servicios (AddMudServices), y en el componente raíz van sus proveedores:

\`\`\`razor
<MudThemeProvider />
<MudPopoverProvider />
<MudDialogProvider />
<MudSnackbarProvider />
\`\`\`

La razón es que la confirmación y el aviso dejan de ser marcado de cada página y pasan a ser servicios. El diálogo y el aviso se piden por inyección de dependencias desde cualquier página, y lo que se dibuja sale de esos proveedores que están una sola vez en la raíz. Ninguna página declara dónde aparece el aviso ni cuánto dura.

Con la misma idea, el archivo de importaciones globales del proyecto trae el espacio de nombres de la librería y los de la capa de aplicación, así que las páginas no repiten esas líneas arriba.

**Paso 2: la lista es una tabla de la librería, no un bucle**

El listado de clientes se escribe con el componente de tabla:

\`\`\`razor
<MudTable Items="@_customers" Loading="@_loading" Dense="true" Hover="true"
          Filter="new Func<CustomerDto, bool>(Matches)" RowsPerPage="50">
    <ToolBarContent>
        <MudTextField @bind-Value="_search" Placeholder="Search..." Clearable="true" />
        <MudButton OnClick="OpenCreate" Variant="Variant.Filled">New</MudButton>
    </ToolBarContent>
    <HeaderContent>
        <MudTh><MudTableSortLabel SortBy="new Func<CustomerDto, object?>(x => x.Name)">Name</MudTableSortLabel></MudTh>
        <MudTh>Email</MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd>@context.Name</MudTd><MudTd>@context.Email</MudTd>
    </RowTemplate>
    <PagerContent><MudTablePager PageSizeOptions="new int[] { 10, 25, 50, 100 }" /></PagerContent>
</MudTable>
\`\`\`

Ahí están cuatro de las cosas que antes eran estado mío. La paginación es el paginador de la tabla. El orden es una etiqueta por columna. La búsqueda es un campo de texto en la barra de la tabla más una función que decide si una fila pasa. El indicador de carga es un parámetro.

Hay un límite que conviene tener claro: esta tabla recibe la lista completa y filtra en memoria. Sirve mientras el servicio devuelva un conjunto acotado. Para un listado que no cabe en memoria, la búsqueda y la paginación tienen que viajar al servidor, y la tabla de la librería tiene un modo para eso. No lo uso hasta que la lista lo pide.

**Paso 3: el marcado en un archivo, la lógica en otro**

Cada página son dos archivos con el mismo nombre: el .razor solo tiene marcado y el .razor.cs es una clase parcial con todo el C#. Las dependencias entran como propiedades privadas con el atributo Inject. Esto es lo que hay dentro de la clase de clientes:

\`\`\`csharp
[Inject] private ICustomerService CustomerService { get; set; } = default!;
[Inject] private ISnackbar Snackbar { get; set; } = default!;

private List<CustomerDto>? _customers;
private bool _loading = true;
private string _search = "";

protected override Task OnInitializedAsync() => LoadAsync();

private async Task LoadAsync()
{
    _loading = true;
    try { _customers = (await CustomerService.GetAllAsync()).ToList(); }
    finally { _loading = false; }
}
\`\`\`

La razón de separar es práctica: el archivo de C# se lee, se busca y se refactoriza como cualquier otra clase, y el de marcado queda corto. Y la razón de que esa clase sea tan pequeña viene de la parte 1: la página llama a un servicio de la capa de aplicación y nada más. No arma consultas ni aplica reglas. Si la regla viviera en la página, la repetición entre páginas sería mucho mayor y además distinta en cada una. Sobre por qué la interfaz y la API comparten esa capa ya escribí en [este artículo](#blog/article/dual-frontend-clean-architecture-dotnet-10).

Hay dos indicadores de carga y no son lo mismo. La lista empieza en nulo: mientras sea nula, el marcado muestra una barra de progreso en lugar de la tabla. Es la primera carga. El indicador booleano se enciende en cada recarga y va al parámetro de carga de la tabla, que conserva las filas visibles mientras llegan las nuevas. El finally garantiza que se apague aunque el servicio falle.

**Paso 4: crear y editar con un diálogo dentro de la misma página**

Para un formulario de pocos campos no creo otro componente. El diálogo vive en el mismo .razor y se abre con un booleano:

\`\`\`razor
<MudDialog @bind-Visible="_dialogOpen" MaxWidth="MaxWidth.ExtraSmall" FullWidth="true">
    <TitleContent>
        <MudText Typo="Typo.h6">@(_isEditing ? "Edit customer" : "New customer")</MudText>
    </TitleContent>
    <DialogContent>
        <MudTextField @bind-Value="_editing.Name" Label="Name" />
        <MudTextField @bind-Value="_editing.Email" Label="Email" />
    </DialogContent>
    <DialogActions>
        <MudButton OnClick="@(() => _dialogOpen = false)">Cancel</MudButton>
        <MudButton Color="Color.Primary" Variant="Variant.Filled" OnClick="SaveAsync">Save</MudButton>
    </DialogActions>
</MudDialog>
\`\`\`

Un solo diálogo sirve para crear y para editar. Lo que cambia es el objeto que se le pone delante: al crear, uno nuevo; al editar, una copia de la fila. La copia importa. Si el formulario se enlazara directamente al objeto que está en la tabla, cada tecla cambiaría la fila visible, y al cancelar quedaría modificada sin haberse guardado.

El guardado es donde aparecen los avisos:

\`\`\`csharp
private async Task SaveAsync()
{
    if (string.IsNullOrWhiteSpace(_editing.Name)) { Snackbar.Add("Name is required", Severity.Warning); return; }
    try
    {
        await CustomerService.SaveAsync(_editing);
        Snackbar.Add("Customer saved", Severity.Success);
        _dialogOpen = false;
        await LoadAsync();
    }
    catch (Exception ex) { Snackbar.Add($"Could not save: {ex.Message}", Severity.Error); }
}
\`\`\`

Cada camino termina en un aviso con su severidad: advertencia si falta un dato, éxito si se guardó, error si el servicio falló. Después de guardar se cierra el diálogo y se vuelve a cargar la lista desde el servicio, en lugar de intentar parchar la fila en memoria. Así la tabla nunca muestra algo que el servidor no tiene.

Mostrar el mensaje de la excepción al usuario solo tiene sentido si las excepciones que llegan a la página traen mensajes escritos para personas. Eso es lo que deja montado la [parte 2 de la guía de API](#blog/article/guia-dotnet-api-2-menos-codigo): los errores de negocio son excepciones propias con un texto pensado para quien usa el sistema.

**Paso 5: la confirmación es un componente propio cuando la acción pesa**

Cancelar un pedido no se puede deshacer, y la pregunta necesita contexto: qué pedido es y qué va a pasar. Ahí sí creo un componente aparte, en una carpeta de diálogos junto a la página. No lleva directiva de ruta, su marcado empieza con el diálogo de la librería, y su clase recibe la instancia del diálogo como parámetro en cascada. El servicio y el aviso se inyectan igual que en una página:

\`\`\`csharp
[CascadingParameter] public IMudDialogInstance MudDialog { get; set; } = default!;
[Parameter] public int OrderId { get; set; }
private async Task ConfirmAsync()
{
    if (_busy) return;
    _busy = true;
    try
    {
        await OrderService.CancelAsync(OrderId);
        Snackbar.Add("Order cancelled", Severity.Success);
        MudDialog.Close(DialogResult.Ok(true));
    }
    catch (Exception ex) { Snackbar.Add($"Could not cancel: {ex.Message}", Severity.Error); }
    finally { _busy = false; }
}
\`\`\`

Tres detalles se repiten en todos los diálogos de este tipo. El indicador de ocupado se revisa al entrar y además deshabilita los dos botones, porque un doble clic sobre "confirmar" sería una segunda llamada al servicio. El diálogo hace el trabajo él mismo y da su propio aviso. Y se cierra con un resultado positivo solo si la operación salió bien; si falla, se queda abierto con el error a la vista.

La página que lo abre queda así:

\`\`\`csharp
private async Task OpenCancelAsync(OrderDto order)
{
    var parameters = new DialogParameters<CancelOrderDialog>
    {
        { x => x.OrderId, order.Id }
    };
    var dialog = await DialogService.ShowAsync<CancelOrderDialog>("Cancel order", parameters);
    var result = await dialog.Result;

    if (result != null && !result.Canceled)
        await LoadAsync();
}
\`\`\`

Los parámetros van tipados contra el componente, así que renombrar una propiedad del diálogo rompe la compilación en lugar de fallar en ejecución. Y la página solo recarga si el diálogo no se canceló. Esa comprobación del resultado, que primero mira que no sea nulo, es de las que se olvidan, y por eso está en la lista de errores frecuentes de la plantilla.

**Paso 6: la convención está escrita**

Nada de lo anterior es una clase base. Es una forma que se repite, y por eso está escrita: en el repositorio del ERP hay un documento con la plantilla de una página y su clase, la de un diálogo, y una tabla de dos columnas con lo que no se hace y lo que se hace en su lugar. Lo leo yo y lo leen los agentes de AI con los que trabajo, que es el motivo por el que está junto al código y no en una wiki.

Con esa plantilla, una página nueva cuesta esto:

\`\`\`
Orders.Web/Components/Pages/Customers/
├── Customers.razor          markup only
├── Customers.razor.cs       partial class: state, load, save
└── Dialogs/                 only when a dialog outgrows the page
    ├── SomeDialog.razor
    └── SomeDialog.razor.cs
\`\`\`

Más el servicio en la capa de aplicación, que es donde está el trabajo de verdad, y una entrada en el menú. Los dos archivos de la página se copian de la plantilla y se cambian el tipo, las columnas y los campos del formulario.

**Lo que no hago, y por qué**

No tengo una página base genérica, del estilo de una clase con un parámetro de tipo que ya traiga cargar, guardar y borrar. Es el atajo más tentador y el que más cuesta después. Las páginas se parecen al principio y dejan de parecerse cuando llega el negocio: una necesita filtros por fecha, otra carga varias listas a la vez, otra abre varios diálogos distintos. La clase base termina llena de métodos virtuales y de opciones para apagar lo que una página no quiere, y entender una página exige leer dos archivos más. En el ERP las páginas simples y las complejas comparten la forma, no un ancestro, y la compleja pudo crecer sin que la simple se enterara.

No envuelvo la librería en componentes propios. Una tabla mía que por dentro use la de MudBlazor tendría que volver a exponer cada parámetro que alguna página necesite, y cada actualización de la librería pasaría por mi envoltorio. Uso sus componentes directamente y fijo por convención los parámetros que siempre van iguales.

No escribo lógica en bloques de código dentro del .razor de una página, ni siquiera cuando es pequeña. La regla sin excepciones es más fácil de seguir que la regla con un umbral.

Y no oculto el costo de trabajar así. La convención no la vigila el compilador. Revisando el ERP para escribir esto encontré que el indicador de carga se llama de varias formas distintas según la página, y el bloque de try, catch y finally alrededor de cada operación está copiado en todas. La acepto porque cada copia se lee de arriba abajo sin saltar a otro archivo. El único ayudante compartido que sí existe es una función pequeña de JavaScript para descargar archivos, y la usan tres componentes que hacen exactamente lo mismo, sin variantes. Ese es el criterio que saco de ahí: extraigo cuando las copias son idénticas y no tienen por qué divergir. Lo que solo se parece, se queda como convención.

**Lo que ya está en su sitio**

- La librería de componentes registrada una vez, con sus proveedores en la raíz.
- Una página de listado con búsqueda, orden y paginación que no declara estado propio para el orden ni para la paginación.
- Marcado y lógica en archivos separados, con las dependencias inyectadas como propiedades.
- Dos indicadores de carga: lista nula para la primera vez, booleano para las recargas.
- Un diálogo en línea para formularios cortos y un componente propio para confirmaciones que pesan.
- Un aviso en cada camino de cada operación, y recarga desde el servicio después de escribir.
- Una plantilla escrita, con sus errores frecuentes, de la que sale cada página nueva.

La [parte 3](#blog/article/guia-blazor-3-estado-pestanas) se ocupa de lo que estas páginas todavía no resuelven: dónde vive el estado cuando hay varias abiertas a la vez y cómo se navega entre ellas con pestañas.`,
  contentEn: `By the end of this part you will have a second page in the orders app, the customers page, with a list, search, paging, a create and edit form, a confirmation and notifications, and you will know what the third one costs. In [part 1](#blog/article/guia-blazor-1-estructura) we left Orders.Web, the Blazor Server project, sitting on the same Application layer the API uses, with one page working. This part is about what happens when that page stops being the only one.

First, a note. A part about writing less code in Blazor usually starts with base components. When I sat down to write, I went back to the ERP where I use Blazor, which is the code this guide comes from, and looked for the base class of its pages. There is none. No page inherits from anything of mine, and the shared components folder holds a single file that has nothing to do with lists. What is there is something else: a component library that already solves most of the repetition, a fixed way of writing each page, and a written template that describes it. This part teaches that, because it is what I actually use, and explains why I have not needed the other thing.

**What repeats on every page**

A business app has few truly different screens. Most are the same one with other data: a list you can search, sort and page through; a form to create or edit a record; an indicator while data loads; a question before an action that cannot be undone; and a message saying the operation worked or did not.

With plain Blazor, each of those pieces is written by hand. The first page usually looks like this:

\`\`\`razor
@page "/customers"
@inject ICustomerService CustomerService
<input @bind="search" @bind:event="oninput" placeholder="Search..." />
<table>
    @foreach (var c in Filtered.Skip(page * PageSize).Take(PageSize))
    {
        <tr><td>@c.Name</td><td>@c.Email</td></tr>
    }
</table>
<button @onclick="() => page--" disabled="@(page == 0)">Previous</button>
<button @onclick="() => page++">Next</button>

@code {
    // search, page, PageSize, Filtered, loading, error: declared again on every page
}
\`\`\`

It works, and the problem is not in those lines but in the ones the comment sums up. The search text, the current page, the page size, the filtered list, the loading flag and the error message are all state you have to declare, and sorting by column is not even there yet. All of it gets copied to the products page, the orders page and the one after that. When someone asks for the search to ignore case, you change it in every copy, and one copy always gets missed.

**Step 1: the component library is installed once, at the root**

The first decision is not to write the table, the dialog or the notification myself. I use MudBlazor, a component library for Blazor, and I wire it in one place. Startup gets one line that registers its services (AddMudServices), and the root component gets its providers:

\`\`\`razor
<MudThemeProvider />
<MudPopoverProvider />
<MudDialogProvider />
<MudSnackbarProvider />
\`\`\`

The reason is that the confirmation and the notification stop being markup on each page and become services. A page asks for the dialog service and the notification service through dependency injection, and what gets drawn comes out of those providers, which exist once at the root. No page declares where a notification appears or how long it stays.

Along the same lines, the project's global imports file brings in the library's namespace and the Application layer's, so pages do not repeat those lines at the top.

**Step 2: the list is the library's table, not a loop**

The customers list is written with the table component:

\`\`\`razor
<MudTable Items="@_customers" Loading="@_loading" Dense="true" Hover="true"
          Filter="new Func<CustomerDto, bool>(Matches)" RowsPerPage="50">
    <ToolBarContent>
        <MudTextField @bind-Value="_search" Placeholder="Search..." Clearable="true" />
        <MudButton OnClick="OpenCreate" Variant="Variant.Filled">New</MudButton>
    </ToolBarContent>
    <HeaderContent>
        <MudTh><MudTableSortLabel SortBy="new Func<CustomerDto, object?>(x => x.Name)">Name</MudTableSortLabel></MudTh>
        <MudTh>Email</MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd>@context.Name</MudTd><MudTd>@context.Email</MudTd>
    </RowTemplate>
    <PagerContent><MudTablePager PageSizeOptions="new int[] { 10, 25, 50, 100 }" /></PagerContent>
</MudTable>
\`\`\`

Four things that used to be my state are in there. Paging is the table's pager. Sorting is one label per column. Search is a text field in the table's toolbar plus a function that decides whether a row passes. The loading indicator is a parameter.

One limit is worth being clear about: this table receives the whole list and filters in memory. It holds as long as the service returns a bounded set. For a list that does not fit in memory, search and paging have to travel to the server, and the library's table has a mode for that. I do not reach for it until the list asks for it.

**Step 3: markup in one file, logic in another**

Every page is two files with the same name: the .razor holds only markup and the .razor.cs is a partial class with all the C#. Dependencies come in as private properties with the Inject attribute. This is what sits inside the customers class:

\`\`\`csharp
[Inject] private ICustomerService CustomerService { get; set; } = default!;
[Inject] private ISnackbar Snackbar { get; set; } = default!;

private List<CustomerDto>? _customers;
private bool _loading = true;
private string _search = "";

protected override Task OnInitializedAsync() => LoadAsync();

private async Task LoadAsync()
{
    _loading = true;
    try { _customers = (await CustomerService.GetAllAsync()).ToList(); }
    finally { _loading = false; }
}
\`\`\`

The reason for the split is practical: the C# file gets read, searched and refactored like any other class, and the markup file stays short. And the reason that class is so small goes back to part 1: the page calls a service in the Application layer and that is all. It builds no queries and applies no rules. If the rule lived in the page, the repetition across pages would be far larger, and different on each one too. I wrote about why the UI and the API share that layer in [this article](#blog/article/dual-frontend-clean-architecture-dotnet-10).

There are two loading indicators and they are not the same thing. The list starts as null: while it is null, the markup shows a progress bar instead of the table. That is the first load. The boolean flag goes on at every reload and feeds the table's loading parameter, which keeps the current rows visible while the new ones arrive. The finally block guarantees it goes off even when the service fails.

**Step 4: create and edit with a dialog inside the same page**

For a form with a handful of fields I do not create another component. The dialog lives in the same .razor and opens with a boolean:

\`\`\`razor
<MudDialog @bind-Visible="_dialogOpen" MaxWidth="MaxWidth.ExtraSmall" FullWidth="true">
    <TitleContent>
        <MudText Typo="Typo.h6">@(_isEditing ? "Edit customer" : "New customer")</MudText>
    </TitleContent>
    <DialogContent>
        <MudTextField @bind-Value="_editing.Name" Label="Name" />
        <MudTextField @bind-Value="_editing.Email" Label="Email" />
    </DialogContent>
    <DialogActions>
        <MudButton OnClick="@(() => _dialogOpen = false)">Cancel</MudButton>
        <MudButton Color="Color.Primary" Variant="Variant.Filled" OnClick="SaveAsync">Save</MudButton>
    </DialogActions>
</MudDialog>
\`\`\`

One dialog serves both create and edit. What changes is the object placed in front of it: a new one when creating, a copy of the row when editing. The copy matters. If the form were bound straight to the object sitting in the table, every keystroke would change the visible row, and cancelling would leave it modified without ever being saved.

Saving is where the notifications show up:

\`\`\`csharp
private async Task SaveAsync()
{
    if (string.IsNullOrWhiteSpace(_editing.Name)) { Snackbar.Add("Name is required", Severity.Warning); return; }
    try
    {
        await CustomerService.SaveAsync(_editing);
        Snackbar.Add("Customer saved", Severity.Success);
        _dialogOpen = false;
        await LoadAsync();
    }
    catch (Exception ex) { Snackbar.Add($"Could not save: {ex.Message}", Severity.Error); }
}
\`\`\`

Every path ends in a notification with its own severity: a warning when a value is missing, success when it saved, an error when the service failed. After saving, the dialog closes and the list is loaded again from the service, instead of trying to patch the row in memory. It is one more call, and in exchange the table never shows something the server does not have.

Showing the exception message to the user only makes sense when the exceptions that reach the page carry messages written for people. That is what [part 2 of the API guide](#blog/article/guia-dotnet-api-2-menos-codigo) sets up: business errors are the app's own exceptions, with text meant for whoever uses the system.

**Step 5: the confirmation is its own component when the action is heavy**

Cancelling an order cannot be undone, and the question needs context: which order it is and what will happen. That is where I do create a separate component, in a dialogs folder next to the page. It has no route directive, its markup starts with the library's dialog, and its class receives the dialog instance as a cascading parameter. The service and the notifications are injected just as in a page:

\`\`\`csharp
[CascadingParameter] public IMudDialogInstance MudDialog { get; set; } = default!;
[Parameter] public int OrderId { get; set; }
private async Task ConfirmAsync()
{
    if (_busy) return;
    _busy = true;
    try
    {
        await OrderService.CancelAsync(OrderId);
        Snackbar.Add("Order cancelled", Severity.Success);
        MudDialog.Close(DialogResult.Ok(true));
    }
    catch (Exception ex) { Snackbar.Add($"Could not cancel: {ex.Message}", Severity.Error); }
    finally { _busy = false; }
}
\`\`\`

Three details repeat in every dialog of this kind. The busy flag is checked on entry and also disables both buttons, because a double click on "confirm" would be a second call to the service. The dialog does the work itself and reports its own outcome. And it closes with a positive result only when the operation succeeded; if it fails, it stays open with the error in view.

The page that opens it looks like this:

\`\`\`csharp
private async Task OpenCancelAsync(OrderDto order)
{
    var parameters = new DialogParameters<CancelOrderDialog>
    {
        { x => x.OrderId, order.Id }
    };
    var dialog = await DialogService.ShowAsync<CancelOrderDialog>("Cancel order", parameters);
    var result = await dialog.Result;

    if (result != null && !result.Canceled)
        await LoadAsync();
}
\`\`\`

The parameters are typed against the component, so renaming a property on the dialog breaks the build instead of failing at runtime. And the page reloads only when the dialog was not cancelled. That check on the result, which looks for null first, is one that gets forgotten, which is why it sits in the template's list of common mistakes.

**Step 6: the convention is written down**

None of the above is a base class. It is a shape that repeats, so it is written down: the ERP repository has a document with the template for a page and its class, the one for a dialog, and a two-column table of what not to do and what to do instead. I read it, and so do the AI agents I work with, which is the reason it sits next to the code and not in a wiki.

With that template, a new page costs this:

\`\`\`
Orders.Web/Components/Pages/Customers/
├── Customers.razor          markup only
├── Customers.razor.cs       partial class: state, load, save
└── Dialogs/                 only when a dialog outgrows the page
    ├── SomeDialog.razor
    └── SomeDialog.razor.cs
\`\`\`

Plus the service in the Application layer, which is where the real work is, and one menu entry. The two page files are copied from the template, and the type, the columns and the form fields get changed.

**What I do not do, and why**

I do not have a generic base page, the kind of class with a type parameter that already brings load, save and delete. It is the most tempting shortcut and the one that costs the most later. Pages look alike at the start and stop looking alike when the business shows up: one needs date filters, another loads several lists at once, another opens several different dialogs. The base class ends up full of virtual methods and switches to turn off what a page does not want, and understanding one page means reading two more files. In the ERP the simple pages and the complex ones share a shape, not an ancestor, and the complex one was able to grow without the simple one noticing.

I do not wrap the library in components of my own. A table of mine that used the MudBlazor one inside would have to re-expose every parameter some page needs, and every library upgrade would go through my wrapper. I use its components directly and fix by convention the parameters that are always the same.

I do not write logic in code blocks inside a page's .razor, not even when the page is small. A rule with no exceptions is easier to follow than a rule with a threshold.

And I do not hide what working this way costs. The compiler does not watch a convention. Going through the ERP to write this, I found the loading flag named several different ways depending on the page, and the try, catch and finally block around each operation copied into all of them. I accept it because each copy reads top to bottom without jumping to another file. The one shared helper that does exist is a small JavaScript function for downloading files, used by three components that do exactly the same thing, with no variants. That is the criterion I take from it: I extract when the copies are identical and have no reason to drift apart. What merely looks alike stays a convention.

**What is now in place**

- The component library registered once, with its providers at the root.
- A list page with search, sorting and paging that declares no state of its own for sorting or paging.
- Markup and logic in separate files, with dependencies injected as properties.
- Two loading indicators: a null list for the first load, a boolean for reloads.
- An inline dialog for short forms and a dedicated component for heavy confirmations.
- A notification on every path of every operation, and a reload from the service after a write.
- A written template, with its common mistakes, that every new page starts from.

[Part 3](#blog/article/guia-blazor-3-estado-pestanas) takes on what these pages still do not solve: where state lives when several of them are open at once, and how you move between them with tabs.`,
  relatedIds: ['blazor-1-structure', 'blazor-3-state-tabs', 'dual-frontend-clean-architecture-dotnet-10'],
}
