import type { BlogPost } from '../../../types'

export const blazor5Growing: Omit<BlogPost, 'readingTime'> = {
  id: 'blazor-5-growing',
  slug: 'guia-blazor-5-crecer',
  series: 'Building with Blazor',
  seriesOrder: 5,
  title: 'Blazor, parte 5: qué cambia cuando crece el número de módulos',
  titleEn: 'Blazor, Part 5: What Changes as the Number of Modules Grows',
  date: '2026-12-04',
  tags: ['.NET', 'blazor', 'Blazor Server', 'MudBlazor', 'arquitectura'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'La lista fija de pasos que sigo para agregar un módulo de negocio a una aplicación Blazor Server: qué archivos nuevos lleva en cada proyecto, dónde se registra la página (menú, pestaña y permisos), qué archivos compartidos crecen una línea por módulo y cuáles no se tocan. Y los tres puntos donde Blazor Server deja de aguantar primero, con lo que el código hace hoy y lo que todavía no hace. Nada de eso está medido bajo carga, y lo digo en cada punto.',
  excerptEn:
    'The fixed list of steps I follow to add a business module to a Blazor Server app: which new files it needs in each project, where the page gets registered (menu, tab and permissions), which shared files grow by one line per module and which are never touched. Plus the three places where Blazor Server gives out first, with what the code does today and what it does not do yet. None of that was measured under load, and I say so at each point.',
  content: `Al terminar esta parte vas a tener la lista de pasos que sigo para agregar un módulo de negocio a Orders, vas a saber qué archivos compartidos crecen con cada módulo y cuáles no se tocan, y vas a tener ubicados los tres puntos donde Blazor Server deja de aguantar primero. Viene después de [la autenticación](#blog/article/guia-blazor-4-autenticacion) y es la última parte de la serie.

Una advertencia antes de empezar, porque cambia cómo conviene leer lo que sigue. El ERP del que salen estas prácticas es pequeño: un puñado de páginas de negocio. La lista de pasos y las convenciones sí están en el código y en la guía interna del proyecto. Lo que digo sobre memoria y renderizado es lo que se deduce de leer ese código; no lo medí bajo carga, y lo marco cada vez. Es la misma regla de [publicar lo que mediste](#blog/article/publica-lo-que-mediste): cuando no hay medición, se dice.

**El problema: cada módulo se arma distinto**

El primer módulo de una aplicación casi nunca cuesta. El costo aparece más adelante, cuando cada módulo quedó armado a su manera: uno registra sus servicios en el Program.cs de la web, otro en el de la API, otro tiene sus tipos en una carpeta que nadie más usa. Lo que se suele escribir es esto:

\`\`\`csharp
// Orders.Web/Program.cs
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IProductService, ProductService>();
// IProductRepository is missing here, and registered in Orders.Api/Program.cs
\`\`\`

Ese archivo crece con cada módulo y hay dos iguales, uno por anfitrión. Cuando falta una línea en uno de los dos, la API responde y la web falla al abrir la página, o al revés.

**Paso 1: la misma lista de archivos, en el mismo orden**

Tomo como ejemplo un módulo nuevo de catálogo, Products, sobre la aplicación que ya tiene pedidos. Estos son sus archivos, de adentro hacia afuera:

\`\`\`
Orders.Contracts/Products/ProductDto.cs
Orders.Domain/Entities/Products/Product.cs
Orders.Domain/Interfaces/Products/IProductRepository.cs
Orders.Application/Interfaces/IProductService.cs
Orders.Application/Services/ProductService.cs
Orders.Infrastructure/Persistence/Repositories/Products/ProductRepository.cs
Orders.Api/Controllers/Products/ProductsController.cs
Orders.Web/Components/Pages/Products/ProductList.razor
Orders.Web/Components/Pages/Products/ProductList.razor.cs
\`\`\`

El orden es contratos, dominio, aplicación, infraestructura, API y web. Sigue la dirección de las dependencias que vimos en [la estructura de la API](#blog/article/guia-dotnet-api-1-estructura), así que cada archivo compila con lo que ya escribiste antes de él.

Dos convenciones sostienen esa lista. La primera es de carpetas: contratos, dominio, repositorios, controladores y páginas tienen una subcarpeta por módulo. Aplicación no: sus interfaces y sus servicios van planos, en dos carpetas. La segunda es de nombres: IProductService y ProductService, IProductRepository y ProductRepository, ProductDto, ProductsController.

Una nota sobre el origen: en el ERP los contratos todavía viven en una carpeta dentro del proyecto de aplicación, no en un proyecto aparte. La subcarpeta por módulo es la misma, y esa es la parte que importa aquí.

La lista tiene orden fijo, pero no largo fijo. Un módulo que solo usa la web no lleva controlador: la página llama al servicio de aplicación directamente, que es lo que montamos en [la parte 1](#blog/article/guia-blazor-1-estructura). Un módulo que solo se expone hacia afuera no lleva página.

**Paso 2: el registro vive en la capa dueña**

\`\`\`csharp
// Orders.Application/DependencyInjection.cs
services.AddScoped<IProductService, ProductService>();

// Orders.Infrastructure/DependencyInjection.cs
// --- Products repositories ---
services.AddScoped<IProductRepository, ProductRepository>();
\`\`\`

Cada capa tiene un método de extensión que registra lo suyo. Un módulo nuevo agrega una línea por servicio en aplicación y una por repositorio en infraestructura, bajo un comentario con el nombre del módulo. Los dos anfitriones llaman a esos dos métodos y nada más:

\`\`\`csharp
// Orders.Web/Program.cs and Orders.Api/Program.cs
builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);
\`\`\`

El Program.cs de Orders.Web no se entera de que existe Products, y el de Orders.Api tampoco. Eso elimina el fallo del principio: no se puede registrar un módulo en un anfitrión y olvidarlo en el otro, porque ninguno de los dos registra módulos.

**Paso 3: la página, en la carpeta de su módulo**

\`\`\`razor
@page "/products"
@attribute [Authorize(Roles = "products.read,orders.admin")]

<MudTable Items="_items" Loading="_loading" Dense="true"
          RowsPerPage="50" Virtualize="true"
          FixedHeader="true" Height="calc(100vh - 250px)">
    <HeaderContent><MudTh>Name</MudTh><MudTh>Price</MudTh></HeaderContent>
    <RowTemplate>
        <MudTd>@context.Name</MudTd>
        <MudTd>@context.Price</MudTd>
    </RowTemplate>
    <PagerContent><MudTablePager /></PagerContent>
</MudTable>
\`\`\`

La página va en Pages/Products, partida en dos archivos: el marcado en el .razor y la lógica en una clase parcial al lado, con los servicios inyectados por atributo.

Si el módulo necesita diálogos, hay dos tamaños. Un formulario pequeño puede ir en línea, dentro de la misma página. Uno complejo va en su propio componente, con sus parámetros y su resultado, en una subcarpeta Dialogs dentro de la carpeta del módulo. No va a la carpeta compartida. Esa carpeta guarda lo que usa el armazón de la aplicación, que en el ERP es muy poco.

La directiva @page está, pero el usuario no llega a la página por la URL. Llega por una pestaña, y eso es el paso siguiente.

**Paso 4: registrar la página en el menú**

\`\`\`razor
<MudNavLink OnClick="OpenProducts" Icon="@Icons.Material.Filled.Inventory"
            BadgeContent="@(Workspace.CountOf("products") > 0 ? Workspace.CountOf("products") : null)">
    Products
</MudNavLink>

@code {
    private void OpenProducts()
    {
        Workspace.Open("products", "Products", false,
            @<Orders.Web.Components.Pages.Products.ProductList />);
    }
}
\`\`\`

No hay un registro de pestañas aparte: el menú es el registro. Una página nueva agrega un enlace y un método que abre la pestaña con cuatro datos: un identificador, el título, si admite varias instancias y el componente. El identificador tiene que ser único en todo el menú, porque el servicio de pestañas de [la parte 3](#blog/article/guia-blazor-3-estado-pestanas) lo usa para decidir si la página ya está abierta y para contar cuántas hay, que es lo que muestra la insignia del enlace.

Este es el paso más frágil de la lista. El identificador es una cadena escrita tres veces por página, y el archivo del menú crece con el enlace y el método que ves arriba por cada una. Con las páginas que tiene hoy la aplicación, ese archivo se lee de arriba abajo sin problema, y no lo he cambiado. Si llegara a estorbar, el cambio sería describir cada página como un dato (identificador, título, icono, componente) y generar los enlaces con un bucle. Es una intención; no está en el código.

**Paso 5: permisos en dos niveles**

El permiso para abrir la página se declara en la página, con el atributo de la segunda línea del paso 3. Los permisos del usuario llegan como roles al estado de autenticación que armamos en [la parte 4](#blog/article/guia-blazor-4-autenticacion), así que el atributo no necesita nada más.

Dentro de la página hay un segundo nivel: qué acciones puede hacer este usuario. Eso se carga una vez, al iniciar, y queda en banderas:

\`\`\`csharp
protected override async Task OnInitializedAsync()
{
    var codes = Permissions.GetForUserAsync(Session.Account!.UserName);
    var items = Products.GetAllAsync();
    await Task.WhenAll(codes, items);

    var granted = (await codes).ToHashSet();
    _canEditPrices = granted.Contains("products.edit-prices");
    _canArchive = granted.Contains("products.archive");
    _items = await items;
    _loading = false;
}
\`\`\`

Los códigos siguen una convención: el del módulo y, colgando de él, uno por acción. La página pregunta una vez y el marcado solo mira banderas para mostrar u ocultar un botón; no hay una consulta de permisos por cada elemento.

Los permisos y los datos se piden en paralelo. Se puede porque los repositorios abren y cierran su conexión dentro de cada método, sin guardarla en un campo, así que dos consultas simultáneas del mismo usuario no comparten nada.

**Qué crece con cada módulo y qué no**

| Archivo compartido | Qué le agrega un módulo nuevo |
|---|---|
| Registro de aplicación | Una línea por servicio |
| Registro de infraestructura | Una línea por repositorio |
| Menú | Un enlace y un método por página |
| _Imports.razor | Un using por carpeta de módulo |
| Archivo de excepciones de dominio | Una clase, solo si el módulo trae un error de negocio nuevo |
| Program.cs de la web y de la API | Nada |
| Layout, servicio de pestañas, autenticación | Nada |

Todo lo demás que escribe un módulo es suyo y vive en sus carpetas. Por eso el costo de agregar uno se mantiene parejo: el trabajo está en el módulo, y lo compartido crece de a una línea.

Hay una convención que espero que sea la primera en cambiar: las carpetas planas de aplicación. Con una decena de interfaces en una carpeta se encuentra todo. Con muchas más, esa carpeta va a ser una lista larga ordenada por alfabeto y no por módulo. No ha pasado todavía, y por eso sigue plana.

**Dónde deja de aguantar Blazor Server primero**

Aquí empieza lo que no medí. Son tres puntos que se ven leyendo el código.

**Memoria por circuito.** Cada usuario conectado tiene un circuito en el servidor, y todo lo registrado con alcance vive lo que vive ese circuito. Eso incluye los servicios de aplicación y los repositorios: en la API nacen y mueren con cada petición, en Blazor Server duran toda la sesión. Por eso no guardan estado ni conexiones. El estado que sí vive en el circuito es el de las pestañas:

\`\`\`razor
<MudTabs KeepPanelsAlive="true" @bind-ActivePanelIndex="CurrentIndex">
    @foreach (var tab in Workspace.Tabs)
    {
        <MudTabPanel ID="@tab.Uid" Text="@tab.Caption">
            @tab.View
        </MudTabPanel>
    }
</MudTabs>
\`\`\`

KeepPanelsAlive mantiene vivo el componente de cada pestaña aunque no se vea. Es lo que permite cambiar de pestaña sin perder un filtro a medio escribir, y también es lo que cuesta: cada pestaña abierta conserva en el servidor su árbol de componentes y las listas que cargó, por cada usuario. El código hace dos cosas para contenerlo. Las páginas se abren con una sola instancia salvo que se pida lo contrario, así que desde el menú no se pueden abrir diez copias de la misma. Y cerrar una pestaña la saca de la lista, con lo que su componente deja de renderizarse y se descarta. No hay un tope de pestañas abiertas. Con más módulos habrá más páginas distintas que tener abiertas a la vez, y ese tope es lo primero que consideraría agregar.

**Árboles grandes.** El layout y el menú se suscriben al evento de cambio del servicio de pestañas y se vuelven a renderizar cada vez que una pestaña se abre, se cierra o se activa. Los dos se desuscriben al descartarse, que es lo que evita que un circuito cerrado quede referenciado. El menú además recalcula la insignia de cada enlace recorriendo las pestañas abiertas.

**Listas largas.** La tabla del paso 3 pagina de a 50 filas y virtualiza. Eso limita lo que se renderiza y lo que viaja al navegador. No limita lo que hay en memoria: la página pide la lista completa al servicio, la guarda en un campo, y la búsqueda rápida de la tabla corre sobre esa lista en el servidor. Lo que el código hace hoy es achicar la lista antes de traerla: la consulta recibe filtros, y solo se vuelve a ejecutar cuando el usuario pulsa Buscar, no con cada tecla. El paso que falta es paginar en la base de datos y pedir cada página a medida que el usuario avanza. No está hecho.

**Lo que no hago**

No registro servicios de un módulo en el Program.cs de ningún anfitrión.

No navego entre módulos con NavigationManager. Las páginas se abren como pestañas desde el menú. Una navegación directa se salta el servicio de pestañas: la página queda fuera del conteo y sin pestaña propia.

No guardo estado en los servicios de aplicación. Como duran todo el circuito, es tentador usarlos de caché. El único estado por circuito es el de la interfaz, es decir pestañas, tema y sesión, y vive en el proyecto web.

No doy cifras de usuarios simultáneos ni de memoria por circuito. No las medí en esta aplicación, y una cifra prestada de otra no te sirve para decidir.

**Cierre de la serie**

Lo que queda montado con esta parte:

- Una lista fija de archivos por módulo, con el mismo orden y los mismos nombres.
- Dos líneas de registro, en las capas dueñas, y ningún cambio en los anfitriones.
- La página y sus diálogos en la carpeta del módulo.
- Un enlace y un método en el menú, con un identificador único por página.
- Permisos en dos niveles: el atributo para abrir la página y banderas para las acciones.
- Tres puntos vigilados, memoria por circuito, árboles grandes y listas largas, con lo que ya está hecho y lo que falta en cada uno.

Y el recorrido completo de las cinco partes:

1. [La estructura](#blog/article/guia-blazor-1-estructura): Orders.Web montado sobre la misma capa de aplicación que usa la API.
2. [Menos código](#blog/article/guia-blazor-2-menos-codigo): componentes base y páginas que se repiten.
3. [Estado y pestañas](#blog/article/guia-blazor-3-estado-pestanas): navegación por pestañas y estado por circuito.
4. [Autenticación](#blog/article/guia-blazor-4-autenticacion): la sesión de Blazor Server frente a la API.
5. Esta parte: qué cuesta un módulo más y qué mantiene ese costo parejo.

Si vienes de la serie de la API, su parte equivalente es [crecer: versionado, trabajo en segundo plano y cuotas](#blog/article/guia-dotnet-api-5-crecer).`,
  contentEn: `By the end of this part you will have the list of steps I follow to add a business module to Orders, you will know which shared files grow with every module and which are never touched, and you will know the three places where Blazor Server gives out first. It follows [authentication](#blog/article/guia-blazor-4-autenticacion) and it is the last part of the series.

One warning first, because it changes how you should read the rest. The ERP these practices come from is small: a handful of business pages. The step list and the conventions are in the code and in the project's internal guide. What I say about memory and rendering is what follows from reading that code; I did not measure it under load, and I flag it every time. It is the same rule as [publish what you measured](#blog/article/publica-lo-que-mediste): when there is no measurement, say so.

**The problem: every module gets built differently**

The first module of an application rarely costs much. The cost shows up later, once each module has been put together its own way: one registers its services in the web project's Program.cs, another in the API's, another keeps its types in a folder nobody else uses. This is what usually gets written:

\`\`\`csharp
// Orders.Web/Program.cs
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IProductService, ProductService>();
// IProductRepository is missing here, and registered in Orders.Api/Program.cs
\`\`\`

That file grows with every module, and there are two of them, one per host. When a line is missing from one, the API answers and the web app fails when the page opens, or the other way around.

**Step 1: the same list of files, in the same order**

My example is a new catalog module, Products, added to the app that already has orders. These are its files, from the inside out:

\`\`\`
Orders.Contracts/Products/ProductDto.cs
Orders.Domain/Entities/Products/Product.cs
Orders.Domain/Interfaces/Products/IProductRepository.cs
Orders.Application/Interfaces/IProductService.cs
Orders.Application/Services/ProductService.cs
Orders.Infrastructure/Persistence/Repositories/Products/ProductRepository.cs
Orders.Api/Controllers/Products/ProductsController.cs
Orders.Web/Components/Pages/Products/ProductList.razor
Orders.Web/Components/Pages/Products/ProductList.razor.cs
\`\`\`

The order is contracts, domain, application, infrastructure, API, web. It follows the dependency direction from [the API structure](#blog/article/guia-dotnet-api-1-estructura), so every file compiles against what you already wrote before it.

Two conventions hold that list up. The first is about folders: contracts, domain, repositories, controllers and pages each get one subfolder per module. Application does not: its interfaces and its services sit flat, in two folders. The second is about names: IProductService and ProductService, IProductRepository and ProductRepository, ProductDto, ProductsController.

A note on where this comes from: in the ERP the contracts still live in a folder inside the application project, not in a project of their own. The per-module subfolder is the same, and that is the part that matters here.

The list has a fixed order, not a fixed length. A module only the web app uses gets no controller: the page calls the application service directly, which is what we set up in [part 1](#blog/article/guia-blazor-1-estructura). A module that is only exposed to the outside gets no page.

**Step 2: registration lives in the layer that owns it**

\`\`\`csharp
// Orders.Application/DependencyInjection.cs
services.AddScoped<IProductService, ProductService>();

// Orders.Infrastructure/DependencyInjection.cs
// --- Products repositories ---
services.AddScoped<IProductRepository, ProductRepository>();
\`\`\`

Each layer has an extension method that registers its own things. A new module adds one line per service in application and one per repository in infrastructure, under a comment with the module's name. Both hosts call those two methods and nothing else:

\`\`\`csharp
// Orders.Web/Program.cs and Orders.Api/Program.cs
builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);
\`\`\`

The Program.cs in Orders.Web never learns that Products exists, and neither does the one in Orders.Api. That removes the failure from the opening: you cannot register a module in one host and forget it in the other, because neither host registers modules.

**Step 3: the page, in its module's folder**

\`\`\`razor
@page "/products"
@attribute [Authorize(Roles = "products.read,orders.admin")]

<MudTable Items="_items" Loading="_loading" Dense="true"
          RowsPerPage="50" Virtualize="true"
          FixedHeader="true" Height="calc(100vh - 250px)">
    <HeaderContent><MudTh>Name</MudTh><MudTh>Price</MudTh></HeaderContent>
    <RowTemplate>
        <MudTd>@context.Name</MudTd>
        <MudTd>@context.Price</MudTd>
    </RowTemplate>
    <PagerContent><MudTablePager /></PagerContent>
</MudTable>
\`\`\`

The page goes in Pages/Products, split into two files: the markup in the .razor and the logic in a partial class next to it, with services injected by attribute.

If the module needs dialogs, there are two sizes. A small form can sit inline, inside the page itself. A complex one becomes its own component, with its parameters and its result, in a Dialogs subfolder inside the module's folder. It does not go to the shared folder. That folder holds what the application shell uses, which in the ERP is very little.

The @page directive is there, but the user does not reach the page through the URL. They reach it through a tab, and that is the next step.

**Step 4: register the page in the menu**

\`\`\`razor
<MudNavLink OnClick="OpenProducts" Icon="@Icons.Material.Filled.Inventory"
            BadgeContent="@(Workspace.CountOf("products") > 0 ? Workspace.CountOf("products") : null)">
    Products
</MudNavLink>

@code {
    private void OpenProducts()
    {
        Workspace.Open("products", "Products", false,
            @<Orders.Web.Components.Pages.Products.ProductList />);
    }
}
\`\`\`

There is no separate tab registry: the menu is the registry. A new page adds one link and one method that opens the tab with four pieces of data: an identifier, the title, whether it allows several instances, and the component. The identifier has to be unique across the whole menu, because the tab service from [part 3](#blog/article/guia-blazor-3-estado-pestanas) uses it to decide whether the page is already open and to count how many are, which is what the badge on the link shows.

This is the most fragile step on the list. The identifier is a string typed three times per page, and the menu file grows by the link and the method you see above for each one. With the pages the application has today, that file reads top to bottom without trouble, and I have not changed it. If it started getting in the way, the change would be to describe each page as data (identifier, title, icon, component) and generate the links in a loop. That is an intention; it is not in the code.

**Step 5: permissions at two levels**

Permission to open the page is declared on the page, with the attribute on the second line of step 3. The user's permissions reach the authentication state we built in [part 4](#blog/article/guia-blazor-4-autenticacion) as roles, so the attribute needs nothing else.

Inside the page there is a second level: which actions this user may take. That is loaded once, on init, and kept in flags:

\`\`\`csharp
protected override async Task OnInitializedAsync()
{
    var codes = Permissions.GetForUserAsync(Session.Account!.UserName);
    var items = Products.GetAllAsync();
    await Task.WhenAll(codes, items);

    var granted = (await codes).ToHashSet();
    _canEditPrices = granted.Contains("products.edit-prices");
    _canArchive = granted.Contains("products.archive");
    _items = await items;
    _loading = false;
}
\`\`\`

The codes follow a convention: one for the module and, hanging off it, one per action. The page asks once, and the markup only looks at flags to show or hide a button; there is no permission query per element.

Permissions and data are requested in parallel. That works because repositories open and close their connection inside each method, never keeping it in a field, so two simultaneous queries from the same user share nothing.

**What grows with each module and what does not**

| Shared file | What a new module adds to it |
|---|---|
| Application registration | One line per service |
| Infrastructure registration | One line per repository |
| Menu | One link and one method per page |
| _Imports.razor | One using per module folder |
| Domain exceptions file | One class, only if the module brings a new business error |
| Program.cs in web and API | Nothing |
| Layout, tab service, authentication | Nothing |

Everything else a module writes is its own and lives in its folders. That is why the cost of adding one stays flat: the work is inside the module, and the shared parts grow one line at a time.

There is one convention I expect to be the first to change: the flat application folders. With ten or so interfaces in a folder, everything is easy to find. With many more, that folder becomes a long list sorted by alphabet instead of by module. It has not happened yet, which is why it is still flat.

**Where Blazor Server gives out first**

This is where the unmeasured part starts. These are three points you can see by reading the code.

**Per-circuit memory.** Every connected user has a circuit on the server, and everything registered as scoped lives as long as that circuit does. That includes application services and repositories: in the API they are born and die with each request, in Blazor Server they last the whole session. That is why they hold no state and no connections. The state that does live in the circuit is the tabs:

\`\`\`razor
<MudTabs KeepPanelsAlive="true" @bind-ActivePanelIndex="CurrentIndex">
    @foreach (var tab in Workspace.Tabs)
    {
        <MudTabPanel ID="@tab.Uid" Text="@tab.Caption">
            @tab.View
        </MudTabPanel>
    }
</MudTabs>
\`\`\`

KeepPanelsAlive keeps each tab's component alive even when it is not visible. It is what lets you switch tabs without losing a half-typed filter, and it is also what costs: every open tab keeps its component tree and the lists it loaded on the server, for every user. The code does two things to contain it. Pages open as a single instance unless asked otherwise, so the menu cannot open ten copies of the same one. And closing a tab removes it from the list, so its component stops being rendered and is disposed. There is no cap on open tabs. More modules means more different pages open at once, and that cap is the first thing I would consider adding.

**Large trees.** The layout and the menu subscribe to the tab service's change event and re-render every time a tab is opened, closed or activated. Both unsubscribe when they are disposed, which is what keeps a closed circuit from staying referenced. The menu also recomputes the badge of every link by walking the open tabs.

**Long lists.** The table in step 3 pages 50 rows at a time and virtualizes. That limits what gets rendered and what travels to the browser. It does not limit what sits in memory: the page asks the service for the full list, keeps it in a field, and the table's quick search runs over that list on the server. What the code does today is shrink the list before fetching it: the query takes filters, and it only runs again when the user presses Search, not on every keystroke. The missing step is paging in the database and asking for each page as the user moves forward. It is not done.

**What I do not do**

I do not register a module's services in any host's Program.cs.

I do not navigate between modules with NavigationManager. Pages open as tabs from the menu. A direct navigation skips the tab service: the page is left out of the count and without a tab of its own.

I do not keep state in application services. Since they last the whole circuit, it is tempting to use them as a cache. The only per-circuit state is the interface's, meaning tabs, theme and session, and it lives in the web project.

I do not give figures for concurrent users or memory per circuit. I did not measure them in this application, and a figure borrowed from another one will not help you decide.

**Closing the series**

What is in place after this part:

- A fixed list of files per module, in the same order and with the same names.
- Two registration lines, in the layers that own them, and no change in the hosts.
- The page and its dialogs in the module's folder.
- One link and one method in the menu, with a unique identifier per page.
- Permissions at two levels: the attribute to open the page and flags for the actions.
- Three points to watch, per-circuit memory, large trees and long lists, with what is already done and what is missing in each.

And the full path through the five parts:

1. [The structure](#blog/article/guia-blazor-1-estructura): Orders.Web built on the same application layer the API uses.
2. [Less code](#blog/article/guia-blazor-2-menos-codigo): base components and pages that repeat.
3. [State and tabs](#blog/article/guia-blazor-3-estado-pestanas): tab navigation and per-circuit state.
4. [Authentication](#blog/article/guia-blazor-4-autenticacion): the Blazor Server session next to the API.
5. This part: what one more module costs and what keeps that cost flat.

If you are coming from the API series, its matching part is [growing: versioning, background work and quotas](#blog/article/guia-dotnet-api-5-crecer).`,
  relatedIds: ['blazor-4-auth', 'blazor-1-structure', 'dotnet-api-5-growing'],
}
