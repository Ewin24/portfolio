import type { BlogPost } from '../../../types'

export const blazor3StateTabs: Omit<BlogPost, 'readingTime'> = {
  id: 'blazor-3-state-tabs',
  slug: 'guia-blazor-3-estado-pestanas',
  series: 'Building with Blazor',
  seriesOrder: 3,
  title: 'Blazor, parte 3: estado y navegación por pestañas',
  titleEn: 'Blazor, Part 3: State and Tab Navigation',
  date: '2026-12-04',
  tags: ['.NET', 'blazor', 'Blazor Server', 'MudBlazor', 'estado'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Tercera parte de la guía de Blazor. Convierto Orders.Web en un espacio de trabajo con pestañas dentro de una sola página: un servicio con alcance por circuito es dueño de la lista de pestañas abiertas, el menú abre pantallas con plantillas de Razor en lugar de navegar, el layout las mantiene vivas y el estado de cada pantalla se queda en los campos de su componente. Incluye la tabla de lo que se pierde y lo que queda al reconectar o refrescar.',
  excerptEn:
    'Third part of the Blazor guide. I turn Orders.Web into a tabbed workspace inside a single page: a service scoped to the circuit owns the list of open tabs, the menu opens screens with Razor templates instead of navigating, the layout keeps them alive, and each screen keeps its state in the fields of its own component. It includes the table of what is lost and what is kept on reconnect or refresh.',
  content: `Al terminar esta parte, Orders.Web deja de ser un sitio donde cada clic reemplaza la pantalla anterior y pasa a ser un espacio de trabajo: el usuario abre Pedidos, abre Clientes, vuelve a Pedidos y encuentra el filtro y la búsqueda como los dejó. Lo que hace falta para eso es un registro, una clase pequeña que guarda la lista de pestañas, un cambio en el menú y otro en el layout. En la [parte 2](#blog/article/guia-blazor-2-menos-codigo) quedaron los componentes compartidos para listas y formularios; aquí decido dónde vive lo que esas pantallas recuerdan.

**El problema: cada navegación destruye la pantalla**

El punto de partida es la plantilla de Blazor tal como viene. El menú tiene enlaces y el layout tiene un único hueco donde el enrutador pone la página de la ruta actual:

\`\`\`razor
<MudNavLink Href="/orders">Orders</MudNavLink>
<MudNavLink Href="/customers">Customers</MudNavLink>

<MudMainContent>
    @Body
</MudMainContent>
\`\`\`

Ese hueco tiene sitio para una sola página. Cuando el usuario pasa de /orders a /customers, el componente de pedidos se destruye, y con él sus campos: la lista cargada, el filtro por estado, la búsqueda, el formulario a medio llenar. Al volver, el componente nace de nuevo, consulta otra vez y aparece en blanco.

En una aplicación de gestión eso choca con la forma en que la gente trabaja. Quien está armando un pedido necesita mirar los datos de un cliente y regresar al pedido sin haberlo perdido. Las salidas habituales son dos: mover los campos de cada pantalla a un servicio de estado que sobreviva a la navegación, o serializar filtros y búsquedas en la URL. Las dos funcionan, y las dos obligan a escribir código por cada pantalla solo para que la pantalla recuerde lo que ya sabía.

Lo que construyo es distinto: la pantalla no se destruye. Si el componente sigue vivo mientras su pestaña está abierta, no hay nada que guardar ni que restaurar.

**Paso 1: una pestaña es un dato**

Lo primero es decidir qué es una pestaña abierta. Es un registro con lo mínimo para dibujarla y distinguirla:

\`\`\`csharp
public record WorkTab(
    string Screen, string Caption, bool Repeatable, int Copy, RenderFragment View)
{
    public Guid Uid { get; } = Guid.NewGuid();
}
\`\`\`

Screen es la clave de la pantalla, la misma que usa el menú. Caption es el texto de la pestaña. Repeatable dice si esa pantalla admite varias copias abiertas a la vez, y Copy es el número de la copia. Uid identifica esta pestaña concreta y se genera al crearla. View es un RenderFragment: un trozo de interfaz que todavía no se ha dibujado. La pestaña no guarda el nombre de un componente ni un tipo; guarda la interfaz misma, lista para que alguien la pinte.

**Paso 2: un servicio es dueño de la lista**

La lista de pestañas abiertas necesita un único dueño. Si el menú y el layout llevaran cada uno su copia, tarde o temprano dirían cosas distintas. El dueño es una clase normal, que no hereda de nada:

\`\`\`csharp
public class Workspace
{
    private readonly Dictionary<string, int> _copies = new();
    public List<WorkTab> Tabs { get; } = new();
    public Guid? Current { get; private set; }
    public event Action? Changed;

    public void Open(string screen, string caption, bool repeatable, RenderFragment view)
    {
        var tab = repeatable ? null : Tabs.FirstOrDefault(t => t.Screen == screen);
        if (tab is null) Tabs.Add(tab = Create(screen, caption, repeatable, view));
        Current = tab.Uid;
        Changed?.Invoke();
    }
\`\`\`

Open contiene la regla que más se nota al usar la aplicación. Si la pantalla no es repetible y ya está abierta, no se crea otra: se activa la que existe. Por eso hacer clic dos veces en Pedidos no deja dos pestañas de pedidos, y el usuario vuelve a la suya con todo lo que tenía. El resto de la clase:

\`\`\`csharp
    private WorkTab Create(string screen, string caption, bool repeatable, RenderFragment view)
    {
        var copy = _copies[screen] = _copies.GetValueOrDefault(screen) + 1; // only grows
        return new WorkTab(screen, caption, repeatable, copy, view);
    }

    public void Close(Guid uid)
    {
        Tabs.RemoveAll(t => t.Uid == uid);
        if (Current == uid) Current = Tabs.LastOrDefault()?.Uid;
        Changed?.Invoke();
    }
    public void Select(Guid uid) { if (Current != uid) { Current = uid; Changed?.Invoke(); } }
    public int CountOf(string screen) => Tabs.Count(t => t.Screen == screen);
}
\`\`\`

Hay tres decisiones pequeñas ahí. El contador de copias solo crece: con tres copias abiertas, cerrar la segunda deja a la tercera llamándose tres. El número es una etiqueta para no confundirse de pestaña, y una etiqueta que cambia sola confunde más. Al cerrar la pestaña activa, pasa a serlo la última de la lista. Y Select solo avisa cuando la pestaña activa cambió de verdad, porque cada aviso es un redibujado.

El evento Changed es todo el mecanismo de notificación. El servicio no conoce a nadie: quien quiera enterarse se suscribe.

**Paso 3: el tiempo de vida es el circuito**

El registro es una línea en Program.cs: builder.Services.AddScoped<Workspace>(). La palabra que importa es Scoped, y en Blazor Server no significa lo mismo que en la API. En la API un servicio con alcance vive lo que dura una petición HTTP. En Blazor Server vive lo que dura el circuito: la conexión que una pestaña del navegador mantiene abierta con el servidor.

\`\`\`
browser tab ── SignalR ── circuit (one DI scope)
                           ├─ Workspace        Tabs, Current, Changed
                           ├─ MainLayout  listens to Changed, draws the strip
                           ├─ NavMenu         listens to Changed, draws the badges
                           └─ one component per open tab (alive while the tab is open)
                                ├─ OrdersPage     _orders, _statusFilter, _search
                                └─ CustomersPage  its own fields

refresh / new browser tab ──> new circuit ──> new Workspace, no tabs
\`\`\`

Las otras dos opciones se descartan solas. Como singleton habría una sola lista para todo el servidor, y todos los usuarios verían las pestañas de todos. Como transitorio, el menú y el layout recibirían instancias distintas y el layout nunca se enteraría de lo que el menú abrió. Con alcance, cada circuito tiene su Workspace y todos los componentes de ese circuito comparten el mismo. Sobre por qué un tiempo de vida mal elegido captura cosas que no debía escribí en [el artículo del trabajo en segundo plano](#blog/article/trabajo-en-segundo-plano-channel-sin-broker); aquí el riesgo es el inverso, compartir de más.

**Paso 4: el menú abre pestañas, no navega**

El menú deja de tener enlaces. Cada entrada llama al servicio:

\`\`\`razor
@inject Workspace Workspace

<MudNavLink OnClick="OpenOrders"
            BadgeContent="@(Workspace.CountOf("orders") > 0 ? Workspace.CountOf("orders") : null)">
    Orders
</MudNavLink>

@code {
    private void OpenOrders() =>
        Workspace.Open("orders", "Orders", false, @<OrdersPage />);
}
\`\`\`

El último argumento es una plantilla de Razor: el compilador convierte esa etiqueta en un RenderFragment. Aquí es donde el diseño ahorra más código. No hay diccionario de claves a tipos ni registro de pantallas que mantener: el componente se nombra una vez, como etiqueta, y el compilador lo verifica. Si renombro OrdersPage y olvido el menú, el proyecto no compila. Si la pantalla necesita un parámetro, se escribe como atributo de la etiqueta, con su tipo.

El distintivo junto a la entrada muestra cuántas pestañas de esa pantalla hay abiertas. Para que se actualice, el menú se suscribe a Changed igual que el layout, como se ve en el paso siguiente.

En el código del que sale este patrón, el menú es el único que abre pestañas. Nada lo limita a eso: cualquier componente puede inyectar el mismo Workspace y llamar a Open, y esa llamada sería idéntica a la del menú.

**Paso 5: el layout dibuja la tira y mantiene vivas las pantallas**

El layout recorre la lista del servicio y dibuja un panel por pestaña:

\`\`\`razor
<MudTabs @bind-ActivePanelIndex="CurrentIndex" KeepPanelsAlive="true">
    @foreach (var tab in Workspace.Tabs)
    {
        <MudTabPanel ID="@tab.Uid">
            <TabContent>
                @tab.Caption
                <MudIconButton Icon="@Icons.Material.Filled.Close"
                               OnClick="@(() => Workspace.Close(tab.Uid))" />
            </TabContent>
            <ChildContent>@tab.View</ChildContent>
        </MudTabPanel>
    }
</MudTabs>
\`\`\`

KeepPanelsAlive es el parámetro que sostiene todo lo demás. Sin él, el componente de pestañas solo dibuja el panel activo, y cambiar de pestaña destruye la pantalla anterior: el problema del principio, con otra apariencia. Con él, todos los paneles siguen dibujados y los inactivos quedan ocultos, así que cada pantalla conserva su componente y sus campos mientras su pestaña exista.

Cuando no hay ninguna pestaña abierta, el layout muestra @Body, la página que corresponde a la ruta. Por eso las pantallas conservan su directiva @page: la ruta sigue existiendo, pero el usuario se mueve con pestañas.

El código del layout hace dos cosas, traducir y escuchar:

\`\`\`csharp
public partial class MainLayout : LayoutComponentBase, IDisposable
{
    [Inject] private Workspace Workspace { get; set; } = default!;

    private int CurrentIndex
    {
        get => Workspace.Tabs.FindIndex(t => t.Uid == Workspace.Current);
        set { if (value >= 0 && value < Workspace.Tabs.Count) Workspace.Select(Workspace.Tabs[value].Uid); }
    }

    protected override void OnInitialized() => Workspace.Changed += StateHasChanged;
    public void Dispose() => Workspace.Changed -= StateHasChanged;
}
\`\`\`

El componente de pestañas habla en posiciones y el servicio en identificadores; la propiedad CurrentIndex convierte en los dos sentidos, y la pestaña activa sigue teniendo un solo dueño. La suscripción es la respuesta a cómo se le dice a un componente que se redibuje: el servicio dispara Changed y cada suscriptor llama a su propio StateHasChanged. Dispose retira la suscripción. El servicio puede vivir más que el layout, y una suscripción olvidada mantendría en memoria un componente ya descartado y seguiría pidiéndole que se dibuje.

Uso la misma forma, un servicio con alcance y un evento, para el cambio entre tema claro y oscuro. Es un patrón que se aprende una vez.

**Paso 6: el estado de cada pantalla vive en la pantalla**

Con el componente vivo, la respuesta a dónde está el estado de cada pestaña es la más simple posible: en sus campos privados.

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService Orders { get; set; } = default!;

    private List<OrderDto> _orders = new();
    private OrderStatus? _statusFilter;
    private string _search = "";

    protected override async Task OnInitializedAsync() =>
        _orders = (await Orders.ListAsync(_statusFilter)).ToList();
}
\`\`\`

No hay almacén global ni una clase de estado por pantalla. Workspace sabe qué pestañas hay abiertas y no sabe nada de pedidos. La pantalla sabe de pedidos y no sabe que está dentro de una pestaña. Agregar una pantalla nueva es escribir su componente y añadir una entrada al menú; ni el servicio ni el layout cambian. Y dos copias de una pantalla repetible son dos instancias del componente, cada una con sus campos, sin diccionarios indexados por pestaña.

El costo también hay que decirlo. OnInitializedAsync corre una vez, cuando la pestaña se abre, y no cada vez que el usuario vuelve a ella. Una pestaña que lleva un rato abierta muestra los datos de cuando se cargó, así que la pantalla necesita su propia acción para recargar. Y cada pestaña abierta mantiene sus listas en la memoria del servidor mientras el circuito viva.

**Qué se pierde y qué queda**

Todo lo anterior vive en la memoria del circuito, y eso define qué sobrevive a cada cosa que puede pasar:

| Qué pasa | Lista de pestañas | Filtros y formularios sin guardar | Lo guardado en la base de datos |
|---|---|---|---|
| Cambiar de pestaña | Queda | Queda | Queda |
| Corte breve de red y reconexión al mismo circuito | Queda | Queda | Queda |
| Refrescar la página o abrirla en otra pestaña del navegador | Se pierde | Se pierde | Queda |
| Reinicio o despliegue del servidor | Se pierde | Se pierde | Queda |

Mientras el servidor conserve el circuito, una reconexión devuelve al usuario al mismo Workspace, con sus pestañas y sus filtros. Un refresco es otra cosa: crea un circuito nuevo, con un Workspace nuevo y vacío. El usuario ve la tira sin pestañas y la página de la ruta en su lugar. No escribo nada en el almacenamiento del navegador, así que no hay de dónde reconstruir la lista.

Lo que sí queda es lo que pasó por la capa de aplicación y llegó a la base de datos. De ahí sale la regla de diseño de las pantallas: lo que importa se guarda con una acción explícita, y nada valioso depende de que una pestaña siga abierta.

**Lo que no hago**

**No navego entre pantallas con NavigationManager.** Cambiar la ruta para pasar de una pantalla a otra saca al usuario del modelo de pestañas y vuelve a destruir lo que tenía abierto. Las pantallas se abren con Workspace.Open.

**No uso DynamicComponent ni un registro de tipos.** Guardar un tipo y un diccionario de parámetros convierte errores de compilación en errores en ejecución: un parámetro mal escrito se descubre al abrir la pestaña. La plantilla de Razor me da lo mismo, verificado. Tiene un límite que conviene conocer: un RenderFragment no se puede serializar. Si algún día necesito restaurar las pestañas tras un refresco, tendré que guardar la clave de cada pantalla y reconstruir su interfaz desde un registro. Ese es el momento en que el registro se justifica, y no antes.

**No guardo las pestañas en el navegador por si acaso.** Restaurar la lista sin restaurar lo que cada pantalla tenía a medias da una falsa sensación de continuidad, y restaurar también eso es otro proyecto. Prefiero que la pérdida sea clara y que el guardado sea explícito.

**No disparo Changed desde fuera de la interfaz.** Los suscriptores llaman a StateHasChanged directamente, y eso es correcto porque todas las llamadas a Workspace vienen de un clic, dentro del contexto del circuito. Si un temporizador o una tarea en segundo plano cambiara las pestañas, cada suscriptor tendría que pasar por InvokeAsync.

**No doy por probado lo que no he usado.** Hasta hoy todas mis pantallas se abren con repeatable en false. El modo repetible, su contador y su etiqueta están escritos, pero ninguna pantalla los usa todavía, y lo trato como código sin estrenar.

**Lo que queda en pie**

- Una pestaña es un registro con su clave, su título y su interfaz como RenderFragment.
- Workspace es el único dueño de la lista y de la pestaña activa, registrado con alcance: uno por circuito.
- El menú abre pantallas con plantillas de Razor verificadas por el compilador y muestra cuántas hay abiertas.
- El layout dibuja la tira con KeepPanelsAlive, se suscribe a Changed y se da de baja en Dispose.
- El estado de cada pantalla está en los campos de su componente; una pantalla nueva no toca el servicio ni el layout.
- Está escrito qué se pierde al refrescar y qué queda.

La [parte 4](#blog/article/guia-blazor-4-autenticacion) agrega lo que falta en ese circuito: quién es el usuario y cómo se autentica Orders.Web.`,
  contentEn: `By the end of this part, Orders.Web stops being a site where every click replaces the previous screen and becomes a workspace: the user opens Orders, opens Customers, goes back to Orders and finds the filter and the search box the way they left them. It takes one record, one small class that holds the list of tabs, a change in the menu and another in the layout. [Part 2](#blog/article/guia-blazor-2-menos-codigo) left us with shared components for lists and forms; here I decide where the things those screens remember actually live.

**The problem: every navigation destroys the screen**

The starting point is the Blazor template as it ships. The menu has links and the layout has a single slot where the router puts the page for the current route:

\`\`\`razor
<MudNavLink Href="/orders">Orders</MudNavLink>
<MudNavLink Href="/customers">Customers</MudNavLink>

<MudMainContent>
    @Body
</MudMainContent>
\`\`\`

That slot has room for one page. When the user goes from /orders to /customers, the orders component is destroyed, and its fields go with it: the list it had loaded, the status filter, the search text, the half-filled form. On the way back the component is born again, queries again and shows up blank.

In a back-office application that clashes with how people work. Someone putting an order together needs to look at a customer and come back to the order without having lost it. There are two usual ways out: move each screen's fields into a state service that survives navigation, or serialize filters and searches into the URL. Both work, and both make me write code for every screen just so the screen remembers what it already knew.

What I build is different: the screen is not destroyed. If the component stays alive while its tab is open, there is nothing to save and nothing to restore.

**Step 1: a tab is data**

The first decision is what an open tab is. It is a record with the minimum needed to draw it and tell it apart:

\`\`\`csharp
public record WorkTab(
    string Screen, string Caption, bool Repeatable, int Copy, RenderFragment View)
{
    public Guid Uid { get; } = Guid.NewGuid();
}
\`\`\`

Screen is the key of the screen, the same one the menu uses. Caption is the tab's text. Repeatable says whether that screen allows several copies open at once, and Copy is the number of the copy. Uid identifies this particular tab and is generated when the tab is created. View is a RenderFragment: a piece of UI that has not been drawn yet. The tab does not store a component name or a type; it stores the UI itself, ready for someone to paint it.

**Step 2: one service owns the list**

The list of open tabs needs exactly one owner. If the menu and the layout each kept their own copy, sooner or later they would disagree. The owner is a plain class that inherits from nothing:

\`\`\`csharp
public class Workspace
{
    private readonly Dictionary<string, int> _copies = new();
    public List<WorkTab> Tabs { get; } = new();
    public Guid? Current { get; private set; }
    public event Action? Changed;

    public void Open(string screen, string caption, bool repeatable, RenderFragment view)
    {
        var tab = repeatable ? null : Tabs.FirstOrDefault(t => t.Screen == screen);
        if (tab is null) Tabs.Add(tab = Create(screen, caption, repeatable, view));
        Current = tab.Uid;
        Changed?.Invoke();
    }
\`\`\`

Open holds the rule people notice most when they use the application. If the screen is not repeatable and it is already open, no new tab is created: the existing one becomes active. That is why clicking Orders twice does not leave two orders tabs, and the user lands back on theirs with everything it had. The rest of the class:

\`\`\`csharp
    private WorkTab Create(string screen, string caption, bool repeatable, RenderFragment view)
    {
        var copy = _copies[screen] = _copies.GetValueOrDefault(screen) + 1; // only grows
        return new WorkTab(screen, caption, repeatable, copy, view);
    }

    public void Close(Guid uid)
    {
        Tabs.RemoveAll(t => t.Uid == uid);
        if (Current == uid) Current = Tabs.LastOrDefault()?.Uid;
        Changed?.Invoke();
    }
    public void Select(Guid uid) { if (Current != uid) { Current = uid; Changed?.Invoke(); } }
    public int CountOf(string screen) => Tabs.Count(t => t.Screen == screen);
}
\`\`\`

There are three small decisions in there. The copy counter only grows: with three copies of a screen open, closing the second one leaves the third still called three. The number is a label that keeps the user from picking the wrong tab, and a label that changes by itself confuses more than it helps. When the active tab is closed, the last tab in the list becomes the active one. And Select only notifies when the active tab really changed, because every notification is a re-render.

The Changed event is the whole notification mechanism. The service knows nobody: whoever wants to hear about changes subscribes.

**Step 3: the lifetime is the circuit**

The registration is one line in Program.cs: builder.Services.AddScoped<Workspace>(). The word that matters is Scoped, and in Blazor Server it does not mean what it means in the API. In the API a scoped service lives for one HTTP request. In Blazor Server it lives for the circuit: the connection one browser tab keeps open with the server.

\`\`\`
browser tab ── SignalR ── circuit (one DI scope)
                           ├─ Workspace        Tabs, Current, Changed
                           ├─ MainLayout  listens to Changed, draws the strip
                           ├─ NavMenu         listens to Changed, draws the badges
                           └─ one component per open tab (alive while the tab is open)
                                ├─ OrdersPage     _orders, _statusFilter, _search
                                └─ CustomersPage  its own fields

refresh / new browser tab ──> new circuit ──> new Workspace, no tabs
\`\`\`

The other two options rule themselves out. As a singleton there would be one list for the whole server, and every user would see everyone's tabs. As a transient, the menu and the layout would get different instances and the layout would never find out what the menu opened. Scoped gives each circuit its own Workspace, shared by every component in that circuit. I wrote about a badly chosen lifetime capturing things it should not in [the background work article](#blog/article/trabajo-en-segundo-plano-channel-sin-broker); here the risk runs the other way, sharing too much.

**Step 4: the menu opens tabs, it does not navigate**

The menu no longer has links. Each entry calls the service:

\`\`\`razor
@inject Workspace Workspace

<MudNavLink OnClick="OpenOrders"
            BadgeContent="@(Workspace.CountOf("orders") > 0 ? Workspace.CountOf("orders") : null)">
    Orders
</MudNavLink>

@code {
    private void OpenOrders() =>
        Workspace.Open("orders", "Orders", false, @<OrdersPage />);
}
\`\`\`

The last argument is a Razor template: the compiler turns that tag into a RenderFragment. This is where the design saves the most code. There is no dictionary translating keys into types and no screen registry to maintain: the component is named once, as a tag, and the compiler checks it. If I rename OrdersPage and forget the menu, the project does not build. If the screen needs a parameter, it is written as an attribute on the tag, with its type.

The badge next to the entry shows how many tabs of that screen are open. To keep it current, the menu subscribes to Changed the same way the layout does, as the next step shows.

In the code this pattern comes from, the menu is the only thing that opens tabs. Nothing restricts it to that: any component can inject the same Workspace and call Open, and that call would be identical to the menu's.

**Step 5: the layout draws the strip and keeps the screens alive**

The layout walks the service's list and draws one panel per tab:

\`\`\`razor
<MudTabs @bind-ActivePanelIndex="CurrentIndex" KeepPanelsAlive="true">
    @foreach (var tab in Workspace.Tabs)
    {
        <MudTabPanel ID="@tab.Uid">
            <TabContent>
                @tab.Caption
                <MudIconButton Icon="@Icons.Material.Filled.Close"
                               OnClick="@(() => Workspace.Close(tab.Uid))" />
            </TabContent>
            <ChildContent>@tab.View</ChildContent>
        </MudTabPanel>
    }
</MudTabs>
\`\`\`

KeepPanelsAlive is the parameter everything else rests on. Without it, the tabs component only renders the active panel, and switching tabs destroys the previous screen: the original problem in a different outfit. With it, every panel stays rendered and the inactive ones are hidden, so each screen keeps its component and its fields for as long as its tab exists.

When no tab is open, the layout shows @Body, the page that matches the route. That is why the screens keep their @page directive: the route still exists, but the user moves around with tabs.

The layout's code does two things, translate and listen:

\`\`\`csharp
public partial class MainLayout : LayoutComponentBase, IDisposable
{
    [Inject] private Workspace Workspace { get; set; } = default!;

    private int CurrentIndex
    {
        get => Workspace.Tabs.FindIndex(t => t.Uid == Workspace.Current);
        set { if (value >= 0 && value < Workspace.Tabs.Count) Workspace.Select(Workspace.Tabs[value].Uid); }
    }

    protected override void OnInitialized() => Workspace.Changed += StateHasChanged;
    public void Dispose() => Workspace.Changed -= StateHasChanged;
}
\`\`\`

The tabs component speaks in positions and the service speaks in identifiers; the CurrentIndex property converts both ways, and the active tab still has a single owner. The subscription answers the question of how a component is told to re-render: the service raises Changed and each subscriber calls its own StateHasChanged. Dispose removes the subscription. The service can outlive the layout, and a forgotten subscription would keep a discarded component in memory and keep asking it to draw.

I use the same shape, a scoped service plus an event, for switching between the light and dark theme. It is a pattern you learn once.

**Step 6: each screen's state lives in the screen**

With the component alive, the answer to where each tab's state lives is the simplest one available: in its private fields.

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService Orders { get; set; } = default!;

    private List<OrderDto> _orders = new();
    private OrderStatus? _statusFilter;
    private string _search = "";

    protected override async Task OnInitializedAsync() =>
        _orders = (await Orders.ListAsync(_statusFilter)).ToList();
}
\`\`\`

There is no global store and no state class per screen. Workspace knows which tabs are open and knows nothing about orders. The screen knows about orders and does not know it sits inside a tab. Adding a new screen means writing its component and adding one menu entry; neither the service nor the layout changes. And two copies of a repeatable screen are two instances of the component, each with its own fields, with no dictionaries keyed by tab.

The cost has to be said too. OnInitializedAsync runs once, when the tab opens, and not every time the user comes back to it. A tab that has been open for a while shows the data from when it loaded, so the screen needs its own reload action. And every open tab keeps its lists in server memory for as long as the circuit lives.

**What is lost and what is kept**

Everything above lives in the circuit's memory, and that decides what survives each thing that can happen:

| What happens | List of tabs | Filters and unsaved forms | What was saved to the database |
|---|---|---|---|
| Switching tabs | Kept | Kept | Kept |
| Short network drop and reconnect to the same circuit | Kept | Kept | Kept |
| Refreshing the page or opening it in another browser tab | Lost | Lost | Kept |
| Server restart or deploy | Lost | Lost | Kept |

As long as the server still holds the circuit, a reconnect puts the user back in the same Workspace, with their tabs and their filters. A refresh is a different thing: it creates a new circuit, with a new, empty Workspace. The user sees the strip with no tabs and the routed page in its place. I write nothing to browser storage, so there is nowhere to rebuild the list from.

What does stay is whatever went through the application layer and reached the database. The design rule for the screens follows from that: what matters is saved with an explicit action, and nothing valuable depends on a tab staying open.

**What I do not do**

**I do not move between screens with NavigationManager.** Changing the route to get from one screen to another takes the user out of the tab model and destroys what they had open all over again. Screens are opened with Workspace.Open.

**I do not use DynamicComponent or a type registry.** Storing a type and a dictionary of parameters turns compile errors into runtime errors: a misspelled parameter is found when the tab opens. The Razor template gives me the same thing, checked. It has a limit worth knowing: a RenderFragment cannot be serialized. If I ever need to restore the tabs after a refresh, I will have to store each screen's key and rebuild its UI from a registry. That is the moment the registry earns its place, and not before.

**I do not keep the tabs in the browser just in case.** Restoring the list without restoring what each screen had in progress gives a false sense of continuity, and restoring that as well is a separate project. I would rather have the loss be obvious and the saving be explicit.

**I do not raise Changed from outside the UI.** Subscribers call StateHasChanged directly, and that is correct because every call to Workspace comes from a click, inside the circuit's context. If a timer or a background task changed the tabs, each subscriber would have to go through InvokeAsync.

**I do not treat what I have not used as proven.** To this day every screen of mine opens with repeatable set to false. The repeatable mode, its counter and its label are written, but no screen uses them yet, and I treat that as code that has never run for a user.

**What is now in place**

- A tab is a record with its key, its caption and its UI as a RenderFragment.
- Workspace is the only owner of the list and of the active tab, registered as scoped: one per circuit.
- The menu opens screens with Razor templates the compiler checks, and shows how many are open.
- The layout draws the strip with KeepPanelsAlive, subscribes to Changed and unsubscribes in Dispose.
- Each screen's state is in the fields of its component; a new screen touches neither the service nor the layout.
- It is written down what a refresh loses and what it keeps.

[Part 4](#blog/article/guia-blazor-4-autenticacion) adds what that circuit is still missing: who the user is and how Orders.Web authenticates.`,
  relatedIds: ['blazor-2-less-code', 'blazor-4-auth', 'channel-background-worker-without-broker'],
}
