import type { BlogPost } from '../../../types'

export const blazor1Structure: Omit<BlogPost, 'readingTime'> = {
  id: 'blazor-1-structure',
  slug: 'guia-blazor-1-estructura',
  series: 'Building with Blazor',
  seriesOrder: 1,
  title: 'Blazor, parte 1: la estructura, con componentes sobre la misma capa de aplicación que la API',
  titleEn: 'Blazor, Part 1: The Structure, With Components on the Same Application Layer as the API',
  date: '2026-12-04',
  tags: ['.NET', 'blazor', 'Blazor Server', 'clean architecture', 'MudBlazor'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Primera parte de la guía de Blazor Server. Dónde va el proyecto web cuando ya existe una API, por qué no la llamo por HTTP, cómo se conecta a la misma capa de aplicación con dos líneas en Program.cs, cómo ordeno las carpetas y una página completa, del componente al servicio, sobre un sistema de pedidos de ejemplo.',
  excerptEn:
    'First part of the Blazor Server guide. Where the web project goes when an API already exists, why I do not call it over HTTP, how it plugs into the same application layer with two lines in Program.cs, how I lay out the folders, and one complete page, from component to service, on a sample orders system.',
  content: `Esta es la primera de cinco partes sobre cómo construyo aplicaciones con Blazor Server. Al terminarla vas a tener un proyecto web dentro de la misma solución que la API, conectado a la misma capa de aplicación, con una distribución de carpetas que aguanta crecer y una página completa funcionando, desde el componente hasta el servicio que le trae los datos.

La guía se apoya en otra serie, la de APIs en .NET, que construye las capas sobre las que esta se sienta. Si todavía no tienes claro qué va en el dominio, en la aplicación y en la infraestructura, empieza por [su primera parte](#blog/article/guia-dotnet-api-1-estructura). Aquí doy esas capas por hechas y me ocupo de una sola pregunta: por dónde entra la interfaz.

El ejemplo es el mismo en las dos series: un sistema pequeño de pedidos, con clientes, productos y pedidos que cambian de estado. Las prácticas salen de un ERP que construí con esta estructura. El código que vas a leer está escrito sobre el dominio de ejemplo.

**El problema: la web como cliente de su propia API**

Cuando ya existe una API, lo que casi todo el mundo escribe para la web es un cliente HTTP hacia ella. Parece lo ordenado: la API es el backend y la web es el frontend. En Blazor Server ese cliente termina viéndose así:

\`\`\`csharp
public class OrdersApiClient(HttpClient http)
{
    public async Task<List<OrderDto>> GetPendingAsync(string token)
    {
        var req = new HttpRequestMessage(HttpMethod.Get, "api/orders/pending");
        req.Headers.Authorization = new("Bearer", token);
        var res = await http.SendAsync(req);
        res.EnsureSuccessStatusCode();
        return await res.Content.ReadFromJsonAsync<List<OrderDto>>() ?? [];
    }
}
\`\`\`

Ese archivo no viene solo. Hay uno por cada grupo de endpoints, y cada operación nueva obliga a tocar tres sitios: el servicio, el controlador y el cliente. Además aparecen tres problemas que antes no existían.

El primero es el token. La web tiene que conseguir uno, guardarlo, renovarlo y adjuntarlo en cada llamada, aunque el usuario ya haya iniciado sesión en la web. El segundo son los errores: lo que dentro del servicio era una excepción con tipo llega convertido en un código de estado y un JSON que hay que volver a interpretar. El tercero es el viaje: los datos se serializan, cruzan la red y se deserializan para ir de un proceso .NET a otro proceso .NET.

Lo que hace que todo eso sobre es cómo funciona Blazor Server. Los componentes se ejecutan en el servidor, y el navegador solo recibe los cambios de la pantalla por una conexión que se mantiene abierta. El código de la página ya está del lado donde vive la lógica de negocio. Ponerle una llamada HTTP en medio es salir del servidor para volver a entrar.

El porqué de esa decisión, con el contexto del proyecto, está en [este artículo sobre el ERP con dos entradas](#blog/article/dual-frontend-clean-architecture-dotnet-10). Aquí no lo repito: lo construyo paso a paso.

**Paso 1: la web es una segunda entrada, no un consumidor**

La primera decisión es de ubicación. El proyecto web vive en la misma solución y se para al lado de la API, no delante de ella. Los dos referencian los mismos dos proyectos:

\`\`\`
Orders.Api  (controllers) ──┐
                            ├──> Orders.Application ──> Orders.Domain
Orders.Web  (components)  ──┘            ^
                                         │
Orders.Infrastructure ───────────────────┘
  ^ referenced by Api and Web only to register it at startup
\`\`\`

La razón es que un controlador y una página hacen el mismo trabajo: reciben algo de afuera, llaman a un servicio de aplicación y muestran el resultado. Uno responde JSON y la otra pinta una tabla. Si los dos hacen lo mismo, los dos se conectan en el mismo punto.

La referencia a la infraestructura merece una aclaración. La web la necesita para registrar los repositorios al arrancar, igual que la API. Ningún componente usa un repositorio: las páginas piden interfaces de servicios de aplicación y nada más. El dominio y los contratos llegan por arrastre a través de la capa de aplicación, así que el proyecto web no los referencia de forma directa.

Hay un matiz que vi en el código real y que conviene decir. Compartir la capa no significa que cada servicio tenga dos entradas. En el ERP hay servicios que consumen tanto los controladores como las páginas, y otros que hoy solo consumen las páginas, porque ese módulo todavía no tiene un consumidor externo. No pasa nada. El día que haga falta el endpoint, el controlador es una clase delgada sobre un servicio que ya existe.

**Paso 2: cada capa registra lo suyo**

La segunda decisión es quién conoce la lista de servicios. La respuesta es la capa que los contiene, con un método de extensión:

\`\`\`csharp
public static class DependencyInjection
{
    public static IServiceCollection AddOrdersApplication(this IServiceCollection services)
    {
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<IProductService, ProductService>();
        return services;
    }
}
\`\`\`

La infraestructura tiene el suyo, con los repositorios y la conexión a la base de datos. La razón es que así la lista vive junto a las clases, y ningún proyecto de entrada la repite. Agregar un servicio es una línea en un solo sitio, y las dos entradas lo reciben. Si cada proyecto registrara a mano, tarde o temprano uno de los dos se quedaría sin una línea, y el error no aparecería al compilar sino al abrir la página.

Aquí hay un detalle de Blazor Server que cambia cómo se lee ese registro. En la API, un servicio con alcance vive lo que dura una petición. En Blazor Server vive lo que dura el circuito, es decir, mientras la pestaña del usuario siga conectada. Eso puede ser mucho tiempo. Un servicio con alcance no puede quedarse con algo que debería durar poco, como una conexión abierta.

En el ERP eso está resuelto una capa más abajo. Los repositorios reciben una fábrica de conexiones y, dentro de cada método, piden una conexión y la sueltan al salir. Los objetos viven lo que vive el circuito, pero no retienen nada abierto. El detalle de ese acceso a datos está en [la parte 3 de la serie de APIs](#blog/article/guia-dotnet-api-3-datos).

**Paso 3: Program.cs solo compone**

Con eso, el arranque de la web no tiene nada que decidir sobre el negocio:

\`\`\`csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();
builder.Services.AddMudServices();

builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);

var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();
app.Run();
\`\`\`

Son tres bloques. El primero activa los componentes con interactividad de servidor. El segundo registra la librería de componentes visuales, que en mi caso es MudBlazor. El tercero son las dos líneas que conectan la web con todo lo demás.

Esas dos líneas son las mismas que tiene el arranque de la API. Lo que cambia es lo que las rodea: allá hay controladores, tokens y documentación de endpoints; aquí hay componentes, una cookie y la librería visual. Dejé fuera del fragmento la autenticación, que es el tema de la parte 4, y los servicios propios de la web.

**Paso 4: carpetas por tipo arriba, por módulo abajo**

La distribución del proyecto web queda así:

\`\`\`
Orders.Web/
├── Program.cs
├── Auth/                  authentication state (part 4)
├── Services/              UI state only: theme, open tabs
├── Models/                UI models, not business data
├── Components/
│   ├── App.razor          HTML shell, render mode
│   ├── Routes.razor       router and providers
│   ├── _Imports.razor     usings shared by every component
│   ├── Layout/            MainLayout, NavMenu
│   ├── Shared/            components used by more than one page
│   └── Pages/
│       └── Orders/        OrdersPage.razor + OrdersPage.razor.cs
└── wwwroot/
\`\`\`

Arriba las carpetas dicen qué tipo de cosa hay dentro. Dentro de las páginas, la carpeta dice a qué módulo pertenece. Cada módulo tiene la suya, con sus páginas y, cuando los tiene, una subcarpeta con sus diálogos. Así un módulo nuevo es una carpeta nueva y no toca las de los demás.

La carpeta de servicios confunde a quien llega de las otras capas, porque allá un servicio es lógica de negocio. En el proyecto web solo guarda estado de la interfaz. Lo mismo pasa con los modelos: son modelos de la pantalla, no datos del negocio. Si en esa carpeta aparece una clase que calcula un total o decide un estado, está en el proyecto equivocado.

Dos archivos de esa lista ahorran repetición en todas las páginas:

\`\`\`razor
@* Components/App.razor *@
<body>
    <Routes @rendermode="InteractiveServer" />
    <script src="@Assets["_framework/blazor.web.js"]"></script>
</body>

@* Components/_Imports.razor *@
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared
\`\`\`

En el primero, el modo de renderizado se declara una vez, en la raíz. Todas las páginas quedan interactivas sin declararlo una por una. En el segundo van los espacios de nombres que usa casi cualquier componente: la librería visual, las interfaces de los servicios y los contratos. Una página nueva no empieza con una lista de importaciones.

**Paso 5: una página completa, del componente al servicio**

La página empieza por lo que ya existe. Esta es la interfaz del servicio de aplicación:

\`\`\`csharp
public interface IOrderService
{
    Task<IReadOnlyList<OrderDto>> GetPendingAsync();
    Task ConfirmAsync(int orderId);
}
\`\`\`

No es una interfaz pensada para la web. Es la misma que recibe el controlador de pedidos en la API. La página no necesita nada más para empezar.

El componente va en dos archivos. El primero solo tiene lo que se ve:

\`\`\`razor
@page "/orders"

<MudText Typo="Typo.h5" Class="mb-2">Pending orders</MudText>

<MudTable Items="@_orders" Loading="@_loading" Dense="true" Hover="true">
    <HeaderContent>
        <MudTh>Customer</MudTh><MudTh>Total</MudTh><MudTh></MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd>@context.CustomerName</MudTd>
        <MudTd>@context.Total.ToString("N2")</MudTd>
        <MudTd><MudButton OnClick="@(() => ConfirmAsync(context))">Confirm</MudButton></MudTd>
    </RowTemplate>
</MudTable>
\`\`\`

El segundo es una clase parcial con el mismo nombre, y tiene el estado y la carga:

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    [Inject] private ISnackbar Snackbar { get; set; } = default!;
    private List<OrderDto> _orders = [];
    private bool _loading = true;

    protected override Task OnInitializedAsync() => LoadAsync();

    private async Task LoadAsync()
    {
        try { _loading = true; _orders = [.. await OrderService.GetPendingAsync()]; }
        finally { _loading = false; }
    }
}
\`\`\`

Separo en dos archivos porque crecen por razones distintas. El marcado crece con columnas, filtros y diálogos. La lógica crece con acciones. Juntos en un solo archivo, ninguno de los dos se puede leer de corrido. En el ERP las páginas de los módulos están partidas así.

Las dependencias entran por propiedades con el atributo de inyección, no por constructor, porque a los componentes los crea el framework.

Falta la acción del botón, en la misma clase:

\`\`\`csharp
private async Task ConfirmAsync(OrderDto order)
{
    try
    {
        await OrderService.ConfirmAsync(order.Id);
        Snackbar.Add("Order confirmed", Severity.Success);
        await LoadAsync();
    }
    catch (Exception ex)
    {
        Snackbar.Add($"Could not confirm: {ex.Message}", Severity.Error);
    }
}
\`\`\`

El orden es siempre el mismo: llamar al servicio, avisar al usuario y recargar los datos. Recargo en vez de modificar la lista a mano porque así la tabla muestra lo que quedó guardado, no lo que la página supone.

El bloque de captura es la diferencia más grande con la API. Allá una excepción atraviesa un middleware que la convierte en una respuesta HTTP con formato. Un componente no tiene ese camino. Si la página no captura la excepción, el circuito se rompe y el usuario ve un error genérico. Por eso cada acción que escribe datos captura y muestra un mensaje.

**Lo que no hago, y por qué**

**No llamo a mi propia API por HTTP desde la web.** El proyecto web no tiene un cliente HTTP hacia ella. El atajo parece ordenado al principio y después cobra en cada operación nueva, con tres archivos por tocar en vez de uno.

**No inyecto repositorios en los componentes.** La referencia a la infraestructura lo hace posible, y por eso hay que decirlo. Si una página se salta el servicio, se salta la regla que vive en él, y la web y la API dejan de comportarse igual.

**No pongo reglas de negocio en la página.** La página sí revisa lo obvio del formulario, como un campo obligatorio vacío, para responder sin esperar. Una regla como que no se confirma un pedido sin líneas vive en el servicio, porque la API también tiene que aplicarla.

**No vuelvo a transformar en la web lo que el servicio devuelve.** La tabla se enlaza al tipo que entrega el servicio. Una capa más de modelos en la web sería código que mantener sin que la pantalla gane nada.

Esta estructura también tiene un costo, y prefiero decirlo. El proceso de la web necesita acceso a la base de datos y su propia configuración, igual que la API. Un arreglo en un servicio obliga a publicar las dos entradas. Y lo que protege a la API dentro de su canal HTTP, como el middleware de errores o la validación del token, no protege a la web, que necesita sus equivalentes. Todo esto vale porque los componentes corren en el servidor. Si corrieran en el navegador, con WebAssembly, el cliente HTTP dejaría de ser un atajo y pasaría a ser obligatorio.

**Lo que ya está en pie**

- Un proyecto web en la misma solución, con las mismas dos referencias que la API.
- Un método de registro por capa, llamado desde los dos arranques.
- Un arranque de la web que solo compone.
- Carpetas por tipo arriba y por módulo dentro de las páginas.
- El modo de renderizado y las importaciones declarados una sola vez.
- Una página en dos archivos, que inyecta el servicio de aplicación y captura sus propios errores.

Con eso se cumplen las tres metas de la guía. Hay menos código porque no existe el cliente HTTP, ni el manejo del token entre los dos proyectos, ni una segunda copia de los modelos. Es fácil de construir porque una página nueva son dos archivos sobre una interfaz que ya existe. Y puede crecer porque un módulo nuevo es una carpeta en las páginas y unas líneas en el registro de su capa.

La página de este ejemplo tiene una carga, una tabla y un bloque de captura que se van a repetir casi iguales en la siguiente página, y en la que venga después. [La parte 2](#blog/article/guia-blazor-2-menos-codigo) se ocupa de eso: componentes base y páginas que se repiten.`,
  contentEn: `This is the first of five parts on how I build applications with Blazor Server. By the end of it you will have a web project inside the same solution as the API, plugged into the same application layer, with a folder layout that can take growth and one complete working page, from the component down to the service that brings it data.

The guide leans on another series, the one on .NET APIs, which builds the layers this one sits on. If you are not yet sure what goes in the domain, the application and the infrastructure, start with [its first part](#blog/article/guia-dotnet-api-1-estructura). Here I take those layers as given and deal with a single question: where the UI comes in.

The example is the same in both series: a small orders system, with customers, products and orders that move through statuses. The practices come from an ERP I built with this structure. The code you are about to read is written on the sample domain.

**The problem: the web as a client of its own API**

When an API already exists, what almost everybody writes for the web is an HTTP client pointed at it. It looks tidy: the API is the backend and the web is the frontend. In Blazor Server that client ends up looking like this:

\`\`\`csharp
public class OrdersApiClient(HttpClient http)
{
    public async Task<List<OrderDto>> GetPendingAsync(string token)
    {
        var req = new HttpRequestMessage(HttpMethod.Get, "api/orders/pending");
        req.Headers.Authorization = new("Bearer", token);
        var res = await http.SendAsync(req);
        res.EnsureSuccessStatusCode();
        return await res.Content.ReadFromJsonAsync<List<OrderDto>>() ?? [];
    }
}
\`\`\`

That file does not come alone. There is one per group of endpoints, and every new operation means touching three places: the service, the controller and the client. On top of that, three problems show up that were not there before.

The first is the token. The web has to get one, store it, renew it and attach it to every call, even though the user already signed in to the web. The second is errors: what was a typed exception inside the service arrives as a status code and a JSON body that has to be interpreted all over again. The third is the trip: data gets serialized, crosses the network and gets deserialized to go from one .NET process to another .NET process.

What makes all of that unnecessary is how Blazor Server works. Components run on the server, and the browser only receives screen updates over a connection that stays open. The page code is already on the side where the business logic lives. Putting an HTTP call in the middle means leaving the server just to come back in.

The reasoning behind that decision, with the project context, is in [this article about the ERP with two entry points](#blog/article/dual-frontend-clean-architecture-dotnet-10). I am not repeating it here: I am building it step by step.

**Step 1: the web is a second entry point, not a consumer**

The first decision is about placement. The web project lives in the same solution and stands next to the API, not in front of it. Both reference the same two projects:

\`\`\`
Orders.Api  (controllers) ──┐
                            ├──> Orders.Application ──> Orders.Domain
Orders.Web  (components)  ──┘            ^
                                         │
Orders.Infrastructure ───────────────────┘
  ^ referenced by Api and Web only to register it at startup
\`\`\`

The reason is that a controller and a page do the same job: they take something from outside, call an application service and show the result. One answers with JSON and the other draws a table. If both do the same thing, both plug in at the same point.

The reference to the infrastructure needs a word. The web needs it to register the repositories at startup, exactly like the API. No component uses a repository: pages ask for application service interfaces and nothing else. The domain and the contracts come along through the application layer, so the web project does not reference them directly.

There is a nuance I saw in the real code that is worth saying out loud. Sharing the layer does not mean every service has two entry points. In the ERP some services are used by both controllers and pages, and others are used only by pages today, because that module has no external consumer yet. That is fine. The day the endpoint is needed, the controller is a thin class over a service that already exists.

**Step 2: each layer registers its own services**

The second decision is who knows the list of services. The answer is the layer that contains them, through an extension method:

\`\`\`csharp
public static class DependencyInjection
{
    public static IServiceCollection AddOrdersApplication(this IServiceCollection services)
    {
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<IProductService, ProductService>();
        return services;
    }
}
\`\`\`

The infrastructure has its own, with the repositories and the database connection. The reason is that the list then lives next to the classes, and no entry project repeats it. Adding a service is one line in one place, and both entry points get it. If each project registered things by hand, sooner or later one of the two would be missing a line, and the error would not show up at compile time but when someone opens the page.

There is a Blazor Server detail here that changes how that registration reads. In the API, a scoped service lives for one request. In Blazor Server it lives for the circuit, which means for as long as the user's tab stays connected. That can be a long time. A scoped service cannot hold on to something that should be short-lived, such as an open connection.

In the ERP that is solved one layer down. Repositories take a connection factory and, inside each method, ask for a connection and release it on the way out. The objects live as long as the circuit does, but they keep nothing open. The details of that data access are in [part 3 of the API series](#blog/article/guia-dotnet-api-3-datos).

**Step 3: Program.cs only composes**

With that in place, the web startup has nothing to decide about the business:

\`\`\`csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();
builder.Services.AddMudServices();

builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);

var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();
app.Run();
\`\`\`

There are three blocks. The first turns on components with server interactivity. The second registers the UI component library, which in my case is MudBlazor. The third is the two lines that connect the web to everything else.

Those two lines are the same ones the API startup has. What changes is what surrounds them: over there, controllers, tokens and endpoint documentation; over here, components, a cookie and the UI library. I left authentication out of the snippet, since it is the subject of part 4, along with the web's own services.

**Step 4: folders by kind at the top, by module underneath**

The layout of the web project ends up like this:

\`\`\`
Orders.Web/
├── Program.cs
├── Auth/                  authentication state (part 4)
├── Services/              UI state only: theme, open tabs
├── Models/                UI models, not business data
├── Components/
│   ├── App.razor          HTML shell, render mode
│   ├── Routes.razor       router and providers
│   ├── _Imports.razor     usings shared by every component
│   ├── Layout/            MainLayout, NavMenu
│   ├── Shared/            components used by more than one page
│   └── Pages/
│       └── Orders/        OrdersPage.razor + OrdersPage.razor.cs
└── wwwroot/
\`\`\`

At the top, folders say what kind of thing is inside. Inside the pages, the folder says which module it belongs to. Each module has its own, with its pages and, when it has them, a subfolder with its dialogs. That way a new module is a new folder and does not touch anyone else's.

The services folder confuses people coming from the other layers, because over there a service is business logic. In the web project it only holds UI state. The same goes for models: they are models of the screen, not business data. If a class that computes a total or decides a status shows up in that folder, it is in the wrong project.

Two files from that list save repetition in every page:

\`\`\`razor
@* Components/App.razor *@
<body>
    <Routes @rendermode="InteractiveServer" />
    <script src="@Assets["_framework/blazor.web.js"]"></script>
</body>

@* Components/_Imports.razor *@
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared
\`\`\`

In the first one, the render mode is declared once, at the root. Every page is interactive without declaring it one by one. The second one holds the namespaces nearly every component uses: the UI library, the service interfaces and the contracts. A new page does not open with a list of imports.

**Step 5: one complete page, from component to service**

The page starts from what already exists. This is the application service interface:

\`\`\`csharp
public interface IOrderService
{
    Task<IReadOnlyList<OrderDto>> GetPendingAsync();
    Task ConfirmAsync(int orderId);
}
\`\`\`

It is not an interface designed for the web. It is the same one the orders controller receives in the API. The page needs nothing else to get started.

The component goes in two files. The first one holds only what is seen:

\`\`\`razor
@page "/orders"

<MudText Typo="Typo.h5" Class="mb-2">Pending orders</MudText>

<MudTable Items="@_orders" Loading="@_loading" Dense="true" Hover="true">
    <HeaderContent>
        <MudTh>Customer</MudTh><MudTh>Total</MudTh><MudTh></MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd>@context.CustomerName</MudTd>
        <MudTd>@context.Total.ToString("N2")</MudTd>
        <MudTd><MudButton OnClick="@(() => ConfirmAsync(context))">Confirm</MudButton></MudTd>
    </RowTemplate>
</MudTable>
\`\`\`

The second one is a partial class with the same name, and it holds the state and the loading:

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    [Inject] private ISnackbar Snackbar { get; set; } = default!;
    private List<OrderDto> _orders = [];
    private bool _loading = true;

    protected override Task OnInitializedAsync() => LoadAsync();

    private async Task LoadAsync()
    {
        try { _loading = true; _orders = [.. await OrderService.GetPendingAsync()]; }
        finally { _loading = false; }
    }
}
\`\`\`

I split it into two files because they grow for different reasons. Markup grows with columns, filters and dialogs. Logic grows with actions. Together in one file, neither can be read straight through. In the ERP the module pages are split this way.

Dependencies come in through properties with the inject attribute, not through a constructor, because the framework is the one that creates components.

What is missing is the button action, in the same class:

\`\`\`csharp
private async Task ConfirmAsync(OrderDto order)
{
    try
    {
        await OrderService.ConfirmAsync(order.Id);
        Snackbar.Add("Order confirmed", Severity.Success);
        await LoadAsync();
    }
    catch (Exception ex)
    {
        Snackbar.Add($"Could not confirm: {ex.Message}", Severity.Error);
    }
}
\`\`\`

The order is always the same: call the service, tell the user and reload the data. I reload instead of editing the list by hand because that way the table shows what was actually saved, not what the page assumes.

The catch block is the biggest difference from the API. Over there an exception goes through a middleware that turns it into a formatted HTTP response. A component has no such path. If the page does not catch the exception, the circuit breaks and the user sees a generic error. That is why every action that writes data catches and shows a message.

**What I do not do, and why**

**I do not call my own API over HTTP from the web.** The web project has no HTTP client pointed at it. The shortcut looks tidy at first and then charges for every new operation, with three files to touch instead of one.

**I do not inject repositories into components.** The reference to the infrastructure makes it possible, which is exactly why it needs saying. If a page skips the service, it skips the rule that lives in it, and the web and the API stop behaving the same.

**I do not put business rules in the page.** The page does check the obvious parts of the form, such as an empty required field, so it can answer without waiting. A rule like not confirming an order with no lines lives in the service, because the API has to apply it too.

**I do not transform again in the web what the service returns.** The table binds to the type the service hands back. One more layer of models in the web would be code to maintain with nothing gained on screen.

This structure also has a cost, and I would rather say it. The web process needs database access and its own configuration, just like the API. A fix in a service means publishing both entry points. And what protects the API inside its HTTP pipeline, such as the error middleware or token validation, does not protect the web, which needs its own equivalents. All of this holds because components run on the server. If they ran in the browser, with WebAssembly, the HTTP client would stop being a shortcut and become mandatory.

**What is now in place**

- A web project in the same solution, with the same two references as the API.
- One registration method per layer, called from both startups.
- A web startup that only composes.
- Folders by kind at the top and by module inside the pages.
- The render mode and the imports declared once.
- A page in two files that injects the application service and catches its own errors.

That covers the three aims of the guide. There is less code because the HTTP client does not exist, nor the token handling between the two projects, nor a second copy of the models. It is easy to build because a new page is two files on top of an interface that already exists. And it can grow because a new module is a folder in the pages and a few lines in its layer's registration.

The page in this example has a load, a table and a catch block that will be repeated almost unchanged in the next page, and in the one after that. [Part 2](#blog/article/guia-blazor-2-menos-codigo) deals with exactly that: base components and pages that repeat.`,
  relatedIds: ['dual-frontend-clean-architecture-dotnet-10', 'dotnet-api-1-structure', 'blazor-2-less-code'],
}
