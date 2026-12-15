import type { BlogPost } from '../../../types'

export const front5BlazorSplitComponents: Omit<BlogPost, 'readingTime'> = {
  id: 'front-5-blazor-split-components',
  slug: 'curso-front-5-blazor-partir-componentes',
  series: 'Front-End in Large Apps',
  seriesOrder: 5,
  title: 'Front, lección 5: cómo partir un componente de Blazor que creció demasiado',
  titleEn: 'Front End, Lesson 5: How to Split a Blazor Component That Has Grown Too Much',
  date: '2026-12-15',
  tags: ['frontend', '.NET', 'blazor', 'Blazor Server', 'componentes', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Toma una página de pedidos que lo hace todo y pártela en cuatro piezas: la página, los filtros, la tabla y la etiqueta de estado. Aprendes quién guarda cada dato, cómo baja y cómo vuelve el aviso, y qué se vuelve a dibujar en Blazor Server cuando alguien toca un botón.',
  excerptEn:
    'Take an orders page that does everything and split it into four pieces: the page, the filters, the table and the status badge. You learn who keeps each piece of data, how it goes down and how the news comes back up, and what Blazor Server draws again when someone presses a button.',
  content: `Al terminar esta lección vas a poder tomar una página de Blazor que lo hace todo y partirla en piezas que se leen por separado. Vas a saber quién guarda cada dato, cómo llega a las piezas, cómo vuelve el aviso cuando alguien toca algo y qué se dibuja de nuevo cada vez.

La [lección 4](#blog/article/curso-front-4-blazor-carpetas) dijo en qué carpeta va cada componente. Aquí los creamos. El ejemplo es la lista de pedidos, con MudBlazor, y todo el código de la lección compila en .NET 10.

**El problema: una página que hace cuatro trabajos**

Este es el marcado de \`OrdersPage\` antes del corte. Filtra, muestra una tabla, decide el color de cada estado y confirma pedidos:

\`\`\`razor
@page "/orders"

<MudTextField @bind-Value="_customer" Label="Customer" />
<MudSelect T="OrderStatus?" @bind-Value="_status" Label="Status" Clearable="true">
    @foreach (var status in Enum.GetValues<OrderStatus>())
    {
        <MudSelectItem T="OrderStatus?" Value="status">@status</MudSelectItem>
    }
</MudSelect>
<MudButton OnClick="LoadAsync">Search</MudButton>

<MudTable Items="_orders" Loading="_loading">
    <RowTemplate>
        <MudTd>@context.Id</MudTd>
        <MudTd>@context.CustomerName</MudTd>
        <MudTd><MudChip T="string" Color="ColorFor(context.Status)">@context.Status</MudChip></MudTd>
        <MudTd><MudButton OnClick="() => ConfirmAsync(context)">Confirm</MudButton></MudTd>
    </RowTemplate>
</MudTable>
\`\`\`

Recortada para la lección, todavía cabe en una pantalla. Ahora súmale el rango de fechas, la paginación, el diálogo de líneas y los métodos de cada cosa. Para cambiar el color de un estado vas a recorrer cientos de líneas. Y cada vez que alguien cambie una caja del filtro, Blazor va a revisar la página completa, tabla incluida.

**Antes de cortar**

**1. Las señales de que ya toca**

No cuentes líneas. Mira si alguna parte cumple una de estas condiciones: el mismo marcado se repite en otro sitio, tiene datos que el resto de la página nunca mira, o puedes nombrarla en dos palabras y la página se entiende mejor sin su detalle. En el ejemplo, la etiqueta de estado cumple la primera, los filtros la segunda y la tabla la tercera.

![Tres preguntas en orden: si el marcado se repite, si la parte tiene datos que nadie más mira y si se puede nombrar en dos palabras. Un sí a cualquiera la convierte en componente, y tres no la dejan donde está.](figure/front-5-blazor-split-components-when "Cuándo una parte de la página merece su propio componente.")

**2. Primero decide quién guarda cada dato**

Este paso se suele saltar, y es el que más cuesta corregir después. La regla es corta: cada dato tiene un solo dueño, el componente más bajo que contiene a todos los que lo usan.

Los pedidos los trae la página y los muestra la tabla. El filtro aplicado lo usa la página para pedir datos. Los dos se quedan en \`OrdersPage\`. En cambio, el texto a medio escribir solo le importa a la caja donde se escribe, así que es de \`OrderFilters\`. Si lo subes a la página, cada cambio en una caja la redibuja entera.

![La página de pedidos dividida en tres zonas marcadas: los filtros arriba, la tabla debajo y la etiqueta de estado dentro de la tabla.](figure/front-5-blazor-split-components-pieces "Los cortes sobre la pantalla, y qué guarda cada pieza.")

**Los cortes, del más fácil al más difícil**

**3. La etiqueta de estado: solo recibe**

Empieza por la pieza que no avisa nada. \`OrderStatusBadge\` recibe un estado y lo pinta:

\`\`\`razor
@* OrderStatusBadge.razor *@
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

\`[Parameter]\` marca lo que el padre puede pasar, y la propiedad tiene que ser pública. \`[EditorRequired]\` hace que la compilación avise (RZ2012) si alguien olvida el dato. Es una advertencia y no detiene el programa, así que no la uses como validación.

**4. La tabla: recibe datos y deja un hueco**

\`OrdersTable\` muestra pedidos. No los busca, porque la página ya los tiene. La dificultad está en la última columna: en esta pantalla lleva un botón de confirmar, y en la de despachos llevará uno de enviar.

\`\`\`razor
@* OrdersTable.razor *@
<MudTable Items="Orders" Loading="Loading" Dense="true" Hover="true">
    <HeaderContent>
        <MudTh>Order</MudTh><MudTh>Customer</MudTh><MudTh>Status</MudTh><MudTh>Actions</MudTh>
    </HeaderContent>
    <RowTemplate Context="order">
        <MudTd>@order.Id</MudTd>
        <MudTd>@order.CustomerName</MudTd>
        <MudTd><OrderStatusBadge Status="order.Status" /></MudTd>
        <MudTd>@RowActions?.Invoke(order)</MudTd>
    </RowTemplate>
</MudTable>

@code {
    [Parameter, EditorRequired] public IReadOnlyList<OrderDto> Orders { get; set; } = [];
    [Parameter] public bool Loading { get; set; }
    [Parameter] public RenderFragment<OrderDto>? RowActions { get; set; }
}
\`\`\`

\`RowActions\` es un hueco. Un \`RenderFragment\` es un trozo de marcado que escribe el padre y dibuja el hijo, como el \`ChildContent\` de \`EmptyState\` en la lección anterior. \`RenderFragment<OrderDto>\` es lo mismo, pero el hijo le entrega un pedido cada vez que lo dibuja. Así la tabla pone la fila y la página decide qué botones lleva.

No empieces por el hueco. Si la acción va a ser siempre la misma, un aviso \`OnConfirm\` es más simple. El hueco se justifica cuando dos pantallas quieren poner marcado distinto en el mismo lugar.

**5. Los filtros: reciben y avisan**

\`OrderFilters\` guarda lo que se escribe y avisa una sola vez, cuando el usuario pulsa Search. \`OrderFilter\` es un \`record\` de los contratos, con el nombre del cliente y el estado:

\`\`\`razor
@* OrderFilters.razor *@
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

Fíjate en el par \`Filter\` y \`FilterChanged\`. Con un parámetro y un \`EventCallback\` que se llama igual más \`Changed\`, el padre puede escribir \`@bind-Filter\` y recibir el valor nuevo sin un método propio. Es una [convención de Blazor](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/data-binding?view=aspnetcore-10.0#binding-with-component-parameters), y el nombre tiene que ser exacto.

Usa \`EventCallback\` y no \`Action\`. El primero vuelve a dibujar al padre cuando su método corre. Con un \`Action\`, el dato del padre cambia y su pantalla puede quedarse igual.

El error que estás por cometer aquí es enlazar las cajas a \`Filter\`, sin copia. Un parámetro es del padre. Cuando el padre se redibuja, vuelve a asignarlo y [lo que escribiste encima se pierde](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/overwriting-parameters?view=aspnetcore-10.0). Por eso el componente copia el valor en \`OnInitialized\`, que corre una vez, y trabaja con sus campos. Tiene un límite: si la página cambia el filtro por su cuenta, las cajas no se enteran. Si necesitas eso, compara en \`OnParametersSet\` el valor recibido con el anterior y copia solo cuando sea distinto.

**6. La página: decide y reparte**

\`\`\`razor
@* OrdersPage.razor *@
@page "/orders"

<PageHeader Title="Orders" />
<OrderFilters @bind-Filter="_filter" @bind-Filter:after="LoadAsync" />

<OrdersTable Orders="_orders" Loading="_loading">
    <RowActions Context="order">
        @if (order.Status == OrderStatus.Draft)
        {
            <MudButton OnClick="() => ConfirmAsync(order)">Confirm</MudButton>
        }
    </RowActions>
</OrdersTable>
\`\`\`

Ya no hay colores ni cajas de texto. \`@bind-Filter:after\` llama a \`LoadAsync\` cuando el filtro nuevo ya está guardado. El estado y los métodos quedan en su \`.razor.cs\`. Encima van los \`using\` y el espacio de nombres de la lección 4, y el manejo de errores es el de la [parte 1 de la guía](#blog/article/guia-blazor-1-estructura):

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    private OrderFilter _filter = new("", null);
    private IReadOnlyList<OrderDto> _orders = [];
    private bool _loading = true;

    protected override Task OnInitializedAsync() => LoadAsync();

    private async Task LoadAsync()
    {
        try { _loading = true; _orders = await OrderService.ListAsync(_filter); }
        finally { _loading = false; }
    }
    private async Task ConfirmAsync(OrderDto order)
    {
        await OrderService.ConfirmAsync(order.Id);
        await LoadAsync();
    }
}
\`\`\`

Mira hacia dónde va cada cosa. Los datos bajan como parámetros y los avisos suben como \`EventCallback\`. Ninguna pieza le habla a su hermana: \`OrderFilters\` no sabe que existe una tabla.

![Dos recorridos. Hacia abajo, OrdersPage entrega los pedidos a OrdersTable, que entrega el estado a OrderStatusBadge. Hacia arriba, el clic en Search sale de OrderFilters como FilterChanged, llega a OrdersPage y termina en una consulta al servicio.](figure/front-5-blazor-split-components-flow "Los datos bajan y los avisos suben.")

**Lo que cuesta dibujar**

**7. Qué se vuelve a dibujar**

En Blazor Server los componentes corren en el servidor. Cada vez que uno se dibuja, el servidor calcula su marcado para ese usuario, lo compara con el anterior y manda las diferencias por la conexión. Dibujar de más gasta procesador del servidor, aunque al navegador no le llegue ningún cambio.

La regla tiene [dos partes](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/rendering?view=aspnetcore-10.0#rendering-conventions-for-componentbase). El componente que atiende un evento se dibuja de nuevo. Después se dibujan sus hijos, salvo los que solo reciben tipos simples, como \`int\`, \`string\` o un \`enum\`, y con el mismo valor de antes. Una lista, un \`record\` o un \`RenderFragment\` no cuentan como simples. Blazor no puede saber si cambiaron por dentro y dibuja por si acaso.

Esto es lo que pasa en el ejemplo si cuentas cuántas veces se dibuja cada pieza:

![Tabla de tres acciones. Escribir en el filtro dibuja solo OrderFilters. Pulsar Search dibuja la página, los filtros y la tabla. Confirmar un pedido dibuja además la etiqueta de ese pedido y no las demás.](figure/front-5-blazor-split-components-render "Qué se dibuja de nuevo con cada acción, comprobado en .NET 10 con dos pedidos.")

De ahí sale un consejo práctico: si una pieza se repite muchas veces, pásale el dato simple. \`OrderStatusBadge\` recibe \`order.Status\` y no el pedido entero, y por eso se salta casi todos los dibujos. No escribas \`ShouldRender\` para ahorrar más hasta que una pantalla lenta te lo pida.

**8. Una clave en las listas que dibujas tú**

Cuando un \`@foreach\` dibuja componentes y la lista cambia, Blazor empareja los de antes y los de ahora por posición. Si borras el primero, el segundo hereda su lugar, con el foco y lo que tuviera a medias. Con \`@key="line.Id"\` los empareja por su dato. Usa el identificador, nunca el índice, que es otra vez la posición. \`MudTable\` ya les pone una clave a sus filas, así que la clave solo te toca en tus propios bucles.

**9. Valores en cascada, pocos**

Un valor en cascada llega a todos los descendientes sin pasarlo de uno en uno. Los diálogos de MudBlazor lo usan para entregarte su instancia. El riesgo es que, mirando la etiqueta, ya no ves de qué depende el componente. Déjalo para lo que necesita casi todo el árbol, como el usuario o el tema, y márcalo con \`IsFixed="true"\` si no cambia. Sin esa marca, [cada receptor queda suscrito](https://learn.microsoft.com/en-us/aspnet/core/blazor/performance/rendering?view=aspnetcore-10.0#ensure-cascading-parameters-are-fixed) a los cambios.

**10. Cuándo una pieza es demasiado chica**

Cada componente cuesta algo de memoria y de proceso, y ese costo se repite. Uno que envuelve un solo \`MudText\` y le pasa el texto te obliga a abrir otro archivo y no te dice nada nuevo. Si para entender una pieza siempre tienes que abrir la de al lado, júntalas otra vez.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Decide quién guarda cada dato antes de cortar | Cortar el marcado y repartir el estado después |
| Copia el parámetro a un campo si el usuario lo edita | Escribir sobre un \`[Parameter]\` |
| Avisa al padre con \`EventCallback\` | Usar \`Action\`, o llamar al servicio desde la tabla |
| Pasa \`order.Status\` a una pieza que se repite | Pasarle el pedido entero si solo usa el estado |
| Usa \`@key\` con el identificador | Usar el índice del bucle como clave |
| Abre un hueco cuando dos pantallas ponen marcado distinto | Sumar parámetros como \`ShowConfirm\` y \`ShowCancel\` |
| Deja la cascada para el usuario o el tema | Pasar en cascada los pedidos para ahorrar un parámetro |

**Ejercicio**

Estas son las líneas de un pedido en \`OrderDetailPage\`. \`OrderLineDto\` es un \`record\` con \`Id\`, \`ProductName\`, \`Quantity\` y \`UnitPrice\`. Saca la fila a un componente \`OrderLineRow\`. Antes de escribir, responde quién guarda la lista, qué recibe la fila, qué avisa y si necesita una clave.

\`\`\`razor
@foreach (var line in _lines)
{
    <MudStack Row="true" AlignItems="AlignItems.Center">
        <MudText>@line.ProductName</MudText>
        <MudNumericField T="int" Value="line.Quantity" Min="1" Label="Quantity"
                         ValueChanged="quantity => ChangeQuantity(line, quantity)" />
        <MudText>@((line.Quantity * line.UnitPrice).ToString("N2"))</MudText>
        <MudButton OnClick="() => _lines.Remove(line)">Remove</MudButton>
    </MudStack>
}

@code {
    private List<OrderLineDto> _lines = [new(1, "Desk lamp", 2, 30m), new(2, "Chair", 1, 85m)];

    private void ChangeQuantity(OrderLineDto line, int quantity) =>
        _lines[_lines.IndexOf(line)] = line with { Quantity = quantity };
}
\`\`\`

**Una solución posible**

El bloque \`@code\` de la página no cambia. Cambian la fila, que ahora es un archivo, y el bucle:

\`\`\`razor
@* OrderLineRow.razor *@
<MudStack Row="true" AlignItems="AlignItems.Center">
    <MudText>@Line.ProductName</MudText>
    <MudNumericField T="int" Value="Line.Quantity" ValueChanged="QuantityChanged" Min="1" Label="Quantity" />
    <MudText>@((Line.Quantity * Line.UnitPrice).ToString("N2"))</MudText>
    <MudButton OnClick="OnRemove">Remove</MudButton>
</MudStack>

@code {
    [Parameter, EditorRequired] public OrderLineDto Line { get; set; } = default!;
    [Parameter] public EventCallback<int> QuantityChanged { get; set; }
    [Parameter] public EventCallback OnRemove { get; set; }
}

@* OrderDetailPage.razor, in place of the old loop *@
@foreach (var line in _lines)
{
    <OrderLineRow @key="line.Id" Line="line" OnRemove="() => _lines.Remove(line)"
                  QuantityChanged="quantity => ChangeQuantity(line, quantity)" />
}
\`\`\`

La lista sigue en la página, que es quien la va a guardar. Borrar también es suyo: la fila avisa con \`OnRemove\` y no sabe que existe una lista. La cantidad llega como \`Value\` y sale por \`ValueChanged\`, conectado directo con el aviso de la fila. Así ella nunca escribe sobre \`Line\`.

La clave hace falta porque se pueden borrar filas, y cada una tiene una caja donde alguien puede estar escribiendo. Cambiar una cantidad dibuja todas las filas, porque \`Line\` es un objeto. Con diez líneas no importa. Con cientos, pasarías los datos por separado.

**Repaso**

- ¿Puedo decir quién es el dueño de cada dato de la página?
- ¿Algún componente escribe sobre uno de sus parámetros?
- ¿Las piezas repetidas reciben datos simples u objetos completos?
- ¿Todos mis bucles con componentes tienen una clave que no es el índice?
- ¿Hay alguna pieza que no se entiende sin abrir la de al lado?

La página ya está partida. En la [lección 6](#blog/article/curso-front-6-importar) vas a ver qué importa cada archivo, dónde y en qué orden.`,
  contentEn: `By the end of this lesson you will be able to take a Blazor page that does everything and split it into pieces you can read one at a time. You will know who keeps each piece of data, how it reaches the pieces, how the news travels back when someone touches something, and what gets drawn again each time.

[Lesson 4](#blog/article/curso-front-4-blazor-carpetas) said which folder each component goes in. Here we create them. The example is the order list, with MudBlazor, and all the code in the lesson compiles on .NET 10.

**The problem: one page doing four jobs**

This is the markup of \`OrdersPage\` before the cut. It filters, shows a table, picks the color of each status and confirms orders:

\`\`\`razor
@page "/orders"

<MudTextField @bind-Value="_customer" Label="Customer" />
<MudSelect T="OrderStatus?" @bind-Value="_status" Label="Status" Clearable="true">
    @foreach (var status in Enum.GetValues<OrderStatus>())
    {
        <MudSelectItem T="OrderStatus?" Value="status">@status</MudSelectItem>
    }
</MudSelect>
<MudButton OnClick="LoadAsync">Search</MudButton>

<MudTable Items="_orders" Loading="_loading">
    <RowTemplate>
        <MudTd>@context.Id</MudTd>
        <MudTd>@context.CustomerName</MudTd>
        <MudTd><MudChip T="string" Color="ColorFor(context.Status)">@context.Status</MudChip></MudTd>
        <MudTd><MudButton OnClick="() => ConfirmAsync(context)">Confirm</MudButton></MudTd>
    </RowTemplate>
</MudTable>
\`\`\`

Trimmed for the lesson, it still fits on one screen. Now add the date range, the paging, the order line dialog and the methods behind each of them. To change the color of one status you will scroll through hundreds of lines. And every time someone changes a filter box, Blazor will go over the whole page, table included.

**Before you cut**

**1. The signs that it is time**

Do not count lines. Check whether some part meets one of these conditions: the same markup repeats somewhere else, it holds data the rest of the page never looks at, or you can name it in two words and the page is easier to follow without its detail. In the example, the status badge meets the first, the filters the second and the table the third.

![Three questions in order: whether the markup repeats, whether the part holds data nobody else looks at, and whether it can be named in two words. A yes to any of them makes it a component, and three noes leave it where it is.](figure/front-5-blazor-split-components-when "When a part of the page deserves its own component.")

**2. First decide who keeps each piece of data**

People tend to skip this step, and it is the hardest one to fix later. The rule is short: each piece of data has a single owner, the lowest component that contains everyone who uses it.

The page loads the orders and the table shows them. The page uses the applied filter to ask for data. Both stay in \`OrdersPage\`. The half-typed text, on the other hand, only matters to the box it is typed in, so it belongs to \`OrderFilters\`. Move it up to the page, and every change in a box redraws all of it.

![The orders page divided into three marked areas: the filters at the top, the table below and the status badge inside the table.](figure/front-5-blazor-split-components-pieces "The cuts on the screen, and what each piece keeps.")

**The cuts, from easiest to hardest**

**3. The status badge: it only receives**

Start with the piece that has nothing to report. \`OrderStatusBadge\` receives a status and paints it:

\`\`\`razor
@* OrderStatusBadge.razor *@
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

\`[Parameter]\` marks what the parent may pass, and the property has to be public. \`[EditorRequired]\` makes the build warn (RZ2012) when someone forgets the value. It is a warning and it does not stop the program, so do not use it as validation.

**4. The table: it receives data and leaves a slot**

\`OrdersTable\` shows orders. It does not look for them, because the page already has them. The hard part is the last column: on this screen it holds a confirm button, and on the shipping screen it will hold a ship button.

\`\`\`razor
@* OrdersTable.razor *@
<MudTable Items="Orders" Loading="Loading" Dense="true" Hover="true">
    <HeaderContent>
        <MudTh>Order</MudTh><MudTh>Customer</MudTh><MudTh>Status</MudTh><MudTh>Actions</MudTh>
    </HeaderContent>
    <RowTemplate Context="order">
        <MudTd>@order.Id</MudTd>
        <MudTd>@order.CustomerName</MudTd>
        <MudTd><OrderStatusBadge Status="order.Status" /></MudTd>
        <MudTd>@RowActions?.Invoke(order)</MudTd>
    </RowTemplate>
</MudTable>

@code {
    [Parameter, EditorRequired] public IReadOnlyList<OrderDto> Orders { get; set; } = [];
    [Parameter] public bool Loading { get; set; }
    [Parameter] public RenderFragment<OrderDto>? RowActions { get; set; }
}
\`\`\`

\`RowActions\` is a slot. A \`RenderFragment\` is a bit of markup that the parent writes and the child draws, like the \`ChildContent\` of \`EmptyState\` in the previous lesson. \`RenderFragment<OrderDto>\` is the same thing, except that the child hands it an order each time it draws it. The table supplies the row and the page decides which buttons go in it.

Do not start with the slot. If the action will always be the same, an \`OnConfirm\` callback is simpler. The slot is worth it when two screens want to put different markup in the same place.

**5. The filters: they receive and report**

\`OrderFilters\` keeps what is being typed and reports once, when the user presses Search. \`OrderFilter\` is a \`record\` from the contracts, with the customer's name and the status:

\`\`\`razor
@* OrderFilters.razor *@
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

Look at the pair \`Filter\` and \`FilterChanged\`. Given a parameter and an \`EventCallback\` with the same name plus \`Changed\`, the parent can write \`@bind-Filter\` and receive the new value without a method of its own. It is a [Blazor convention](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/data-binding?view=aspnetcore-10.0#binding-with-component-parameters), and the name has to match exactly.

Use \`EventCallback\`, not \`Action\`. The first one draws the parent again when its method runs. With an \`Action\`, the parent's data changes and its screen may stay the same.

The mistake you are about to make here is binding the boxes to \`Filter\` with no copy. A parameter belongs to the parent. When the parent redraws, it assigns the parameter again and [whatever you wrote over it is lost](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/overwriting-parameters?view=aspnetcore-10.0). That is why the component copies the value in \`OnInitialized\`, which runs once, and works on its own fields. This has a limit: if the page changes the filter by itself, the boxes do not find out. When you need that, compare the value you received with the previous one in \`OnParametersSet\`, and copy it only when it is different.

**6. The page: it decides and hands out**

\`\`\`razor
@* OrdersPage.razor *@
@page "/orders"

<PageHeader Title="Orders" />
<OrderFilters @bind-Filter="_filter" @bind-Filter:after="LoadAsync" />

<OrdersTable Orders="_orders" Loading="_loading">
    <RowActions Context="order">
        @if (order.Status == OrderStatus.Draft)
        {
            <MudButton OnClick="() => ConfirmAsync(order)">Confirm</MudButton>
        }
    </RowActions>
</OrdersTable>
\`\`\`

The colors and the text boxes are gone. \`@bind-Filter:after\` calls \`LoadAsync\` once the new filter is stored. The state and the methods stay in its \`.razor.cs\`. The \`using\` lines and the namespace from lesson 4 go above it, and error handling is the one from [part 1 of the guide](#blog/article/guia-blazor-1-estructura):

\`\`\`csharp
public partial class OrdersPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    private OrderFilter _filter = new("", null);
    private IReadOnlyList<OrderDto> _orders = [];
    private bool _loading = true;

    protected override Task OnInitializedAsync() => LoadAsync();

    private async Task LoadAsync()
    {
        try { _loading = true; _orders = await OrderService.ListAsync(_filter); }
        finally { _loading = false; }
    }
    private async Task ConfirmAsync(OrderDto order)
    {
        await OrderService.ConfirmAsync(order.Id);
        await LoadAsync();
    }
}
\`\`\`

Look at which way each thing travels. Data goes down as parameters and news comes up as an \`EventCallback\`. No piece talks to its sibling: \`OrderFilters\` does not know there is a table.

![Two paths. Going down, OrdersPage hands the orders to OrdersTable, which hands the status to OrderStatusBadge. Going up, the click on Search leaves OrderFilters as FilterChanged, reaches OrdersPage and ends in a query to the service.](figure/front-5-blazor-split-components-flow "Data goes down and news comes up.")

**What drawing costs**

**7. What gets drawn again**

In Blazor Server, components run on the server. Every time one is drawn, the server works out its markup for that user, compares it with the previous one and sends the differences over the connection. Drawing too much spends the server's processor, even when no change reaches the browser.

The rule has [two parts](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/rendering?view=aspnetcore-10.0#rendering-conventions-for-componentbase). The component that handles an event is drawn again. Then its children are drawn, except the ones that only receive simple types, such as \`int\`, \`string\` or an \`enum\`, with the same value as before. A list, a \`record\` or a \`RenderFragment\` does not count as simple. Blazor cannot tell whether it changed inside, so it draws just in case.

This is what happens in the example if you count how many times each piece is drawn:

![Table with three actions. Typing in the filter draws only OrderFilters. Pressing Search draws the page, the filters and the table. Confirming an order also draws the badge of that order and not the others.](figure/front-5-blazor-split-components-render "What is drawn again after each action, checked on .NET 10 with two orders.")

One practical piece of advice comes out of this: when a piece repeats many times, pass it the simple value. \`OrderStatusBadge\` receives \`order.Status\` and not the whole order, and that is why it skips almost every redraw. Do not write \`ShouldRender\` to save more until a slow screen asks for it.

**8. A key in the lists you draw yourself**

When a \`@foreach\` draws components and the list changes, Blazor matches the old ones and the new ones by position. Delete the first one, and the second inherits its place, along with the focus and anything half done. With \`@key="line.Id"\` it matches them by their data. Use the identifier, never the index, which is the position all over again. \`MudTable\` already gives its rows a key, so the key is only your job in your own loops.

**9. Cascading values, only a few**

A cascading value reaches every descendant without being passed along one by one. MudBlazor dialogs use one to hand you their instance. The risk is that looking at the tag no longer tells you what the component depends on. Keep it for what nearly the whole tree needs, such as the user or the theme, and mark it with \`IsFixed="true"\` if it does not change. Without that mark, [every receiver is subscribed](https://learn.microsoft.com/en-us/aspnet/core/blazor/performance/rendering?view=aspnetcore-10.0#ensure-cascading-parameters-are-fixed) to changes.

**10. When a piece is too small**

Every component costs some memory and some processing, and that cost repeats. One that wraps a single \`MudText\` and passes it the text makes you open another file and tells you nothing new. If you always need to open the piece next door to understand this one, put them back together.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Decide who keeps each piece of data before cutting | Cutting the markup and sorting out the state later |
| Copy the parameter to a field if the user edits it | Writing over a \`[Parameter]\` |
| Tell the parent with an \`EventCallback\` | Using an \`Action\`, or calling the service from the table |
| Pass \`order.Status\` to a piece that repeats | Passing the whole order when it only uses the status |
| Use \`@key\` with the identifier | Using the loop index as the key |
| Open a slot when two screens need different markup | Adding parameters such as \`ShowConfirm\` and \`ShowCancel\` |
| Keep cascading values for the user or the theme | Cascading the orders to save one parameter |

**Exercise**

These are the lines of an order in \`OrderDetailPage\`. \`OrderLineDto\` is a \`record\` with \`Id\`, \`ProductName\`, \`Quantity\` and \`UnitPrice\`. Move the row to a component called \`OrderLineRow\`. Before you write anything, answer who keeps the list, what the row receives, what it reports and whether it needs a key.

\`\`\`razor
@foreach (var line in _lines)
{
    <MudStack Row="true" AlignItems="AlignItems.Center">
        <MudText>@line.ProductName</MudText>
        <MudNumericField T="int" Value="line.Quantity" Min="1" Label="Quantity"
                         ValueChanged="quantity => ChangeQuantity(line, quantity)" />
        <MudText>@((line.Quantity * line.UnitPrice).ToString("N2"))</MudText>
        <MudButton OnClick="() => _lines.Remove(line)">Remove</MudButton>
    </MudStack>
}

@code {
    private List<OrderLineDto> _lines = [new(1, "Desk lamp", 2, 30m), new(2, "Chair", 1, 85m)];

    private void ChangeQuantity(OrderLineDto line, int quantity) =>
        _lines[_lines.IndexOf(line)] = line with { Quantity = quantity };
}
\`\`\`

**One possible solution**

The page's \`@code\` block does not change. What changes is the row, which is now a file, and the loop:

\`\`\`razor
@* OrderLineRow.razor *@
<MudStack Row="true" AlignItems="AlignItems.Center">
    <MudText>@Line.ProductName</MudText>
    <MudNumericField T="int" Value="Line.Quantity" ValueChanged="QuantityChanged" Min="1" Label="Quantity" />
    <MudText>@((Line.Quantity * Line.UnitPrice).ToString("N2"))</MudText>
    <MudButton OnClick="OnRemove">Remove</MudButton>
</MudStack>

@code {
    [Parameter, EditorRequired] public OrderLineDto Line { get; set; } = default!;
    [Parameter] public EventCallback<int> QuantityChanged { get; set; }
    [Parameter] public EventCallback OnRemove { get; set; }
}

@* OrderDetailPage.razor, in place of the old loop *@
@foreach (var line in _lines)
{
    <OrderLineRow @key="line.Id" Line="line" OnRemove="() => _lines.Remove(line)"
                  QuantityChanged="quantity => ChangeQuantity(line, quantity)" />
}
\`\`\`

The list stays in the page, which is the one that will save it. Deleting is its job too: the row reports with \`OnRemove\` and does not know there is a list. The quantity arrives as \`Value\` and leaves through \`ValueChanged\`, plugged straight into the row's own callback. That way the row never writes over \`Line\`.

The key is needed because rows can be deleted, and each one has a box where someone may be typing. Changing one quantity draws every row, because \`Line\` is an object. With ten lines it does not matter. With hundreds, you would pass the values separately.

**Review**

- Can I say who owns each piece of data on the page?
- Does any component write over one of its parameters?
- Do the pieces that repeat receive simple values or whole objects?
- Do all my loops with components have a key that is not the index?
- Is there a piece I cannot understand without opening the one next to it?

The page is split. In [lesson 6](#blog/article/curso-front-6-importar) you will see what each file imports, where, and in what order.`,
}
