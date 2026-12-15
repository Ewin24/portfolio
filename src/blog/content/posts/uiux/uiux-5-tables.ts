import type { BlogPost } from '../../../types'

export const uiux5Tables: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-5-tables',
  slug: 'curso-uiux-5-tablas',
  series: 'UI/UX for Developers',
  seriesOrder: 5,
  title: 'UI/UX, lección 5: cómo hacer que la gente encuentre lo que busca en una tabla con muchos datos',
  titleEn: 'UI/UX, Lesson 5: How to Help People Find What They Need in a Table With a Lot of Data',
  date: '2026-12-15',
  tags: ['UI/UX', 'tablas', 'paginación', 'Laravel', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Tomas una tabla con todas las columnas de la base de datos y la conviertes en una herramienta de trabajo. Decides qué columnas se quedan, cómo se alinean los números, dónde vive el filtro y qué pasa en un teléfono, con el código en Laravel y en MudBlazor.',
  excerptEn:
    'You take a table with every column in the database and turn it into a work tool. You decide which columns stay, how numbers line up, where the filter lives and what happens on a phone, with the code in Laravel and in MudBlazor.',
  content: `Al terminar esta lección vas a poder tomar una tabla con cientos de filas y dejarla lista para trabajar: qué columnas lleva, cómo se alinean, cómo se filtra y qué pasa con ella en un teléfono.

En la [lección 4](#blog/article/curso-uiux-4-formularios) viste cómo entran los datos. Aquí ves cómo se vuelven a encontrar, que es lo que más se hace en una aplicación de trabajo.

**El problema: la tabla de la base de datos en la pantalla**

La primera versión de un listado suele ser un \`select *\` con bordes. Salen los nombres de las columnas tal como están en la base, los códigos internos y una fecha que nadie pidió. Quien despacha pedidos la abre para saber cuáles puede enviar hoy, y la respuesta no está.

![Dos tablas con los mismos tres pedidos. La primera muestra id, código del cliente, fecha de actualización y total. La segunda muestra pedido, cliente, estado y total.](figure/uiux-5-tables-columns "Los mismos pedidos con otras columnas. Esquema conceptual.")

Nielsen Norman Group observa que la gente hace [cuatro cosas con una tabla](https://www.nngroup.com/articles/data-tables/): buscar registros que cumplen algo, comparar, ver o editar una fila y actuar sobre varias. Escribe cuáles de las cuatro hace tu usuario. Cada decisión que sigue sale de ahí.

**Paso 1. Cada columna contesta una pregunta**

Escribe al lado de cada columna la pregunta que contesta. "Cliente" contesta de quién es. "Estado" contesta si ya se puede enviar. Si una columna no tiene pregunta, sale de la tabla y queda en el detalle, donde sí hay espacio.

Después ordénalas. Primero lo que identifica la fila, luego lo que más se mira, y juntas las que se leen juntas. Cuida la primera: tiene que ser algo que la persona reconozca. El número de pedido sirve porque el cliente lo dice por teléfono. Un código que nadie usa fuera de la base de datos no sirve.

**Paso 2. El texto a la izquierda, los números a la derecha**

El texto se alinea a la izquierda porque se lee desde ahí. Los números que se comparan van a la derecha, con los mismos decimales. Así las unidades quedan debajo de las unidades y el número más grande se nota por su largo.

![Dos tablas con los mismos cuatro totales. En la primera están a la izquierda y con distintos decimales. En la segunda están a la derecha y todos con dos decimales.](figure/uiux-5-tables-align "Solo cambia cómo se escriben y se alinean los totales. Esquema conceptual.")

Agrega las cifras tabulares de la lección 3, \`tabular-nums\` en Tailwind. Sin ellas, la columna se puede torcer aunque esté a la derecha.

La excepción son los números que no se comparan. Un número de pedido o un teléfono funcionan como un nombre, y van a la izquierda. El encabezado se alinea igual que su columna.

**La tabla en Laravel**

\`\`\`blade
<table class="w-full">
    <caption class="sr-only">Orders, newest first</caption>
    <thead class="sticky top-0 bg-surface text-left">
        <tr>
            <th scope="col">Order</th>
            <th scope="col">Customer</th>
            <th scope="col">Status</th>
            <th scope="col" class="text-right">Total</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($orders as $order)
            <tr class="border-b border-border">
                <td><a href="{{ route('orders.show', $order) }}" class="underline">{{ $order->id }}</a></td>
                <td>{{ $order->customer->name }}</td>
                <td><x-orders.status-badge :status="$order->status" /></td>
                <td class="text-right tabular-nums">{{ number_format($order->total, 2) }}</td>
            </tr>
        @endforeach
    </tbody>
</table>
\`\`\`

El enlace está en el número del pedido. Es un \`<a>\` normal, así que funciona con el teclado y se puede abrir en otra pestaña. El error que viene es poner un \`onclick\` en el \`<tr>\`. Con el ratón parece lo mismo, pero el teclado no llega y el clic con la rueda no hace nada. Si quieres que toda la fila responda, deja el enlace y agrega el clic encima.

\`sticky top-0\` mantiene el encabezado a la vista al bajar. Deja de funcionar como esperas si metes la tabla en un contenedor con \`overflow-x-auto\`, porque entonces se pega a ese contenedor y no a la ventana. \`caption\` le da nombre a la tabla y \`scope="col"\` dice a qué celdas pertenece cada encabezado. Los dos los usa un lector de pantalla.

**Paso 3. Filtros a la vista, y que se note cuáles están puestos**

Pon visibles los dos o tres filtros que se usan todos los días y guarda el resto detrás de "Más filtros". Para saber cuáles son, pregunta o mira qué busca la gente.

Un filtro olvidado hace que la persona crea que los pedidos desaparecieron. Muestra los que están puestos, con una forma de quitar cada uno y otra de quitarlos todos.

![Pantalla de pedidos con cinco marcas: filtros visibles, filtros puestos con su botón para quitarlos, barra con dos pedidos marcados, columna ordenada con una flecha y el conteo de filas al final.](figure/uiux-5-tables-anatomy "Las partes de un listado de trabajo. Esquema conceptual.")

El filtro tiene que quedar en la dirección de la página. Así se puede volver atrás, guardar en favoritos o mandar a otra persona por chat.

![La persona elige Confirmado, la dirección cambia y el servidor devuelve una página. Después abre el pedido 1042, pulsa Atrás y encuentra la misma lista.](figure/uiux-5-tables-url "El filtro viaja en la dirección. Esquema conceptual.")

En Laravel sale casi gratis con un formulario \`GET\` y este controlador:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $sort = $request->query('sort') === 'total' ? 'total' : 'created_at';
    $direction = $request->query('direction') === 'asc' ? 'asc' : 'desc';

    $orders = Order::with('customer')
        ->when($request->query('status'), fn ($query, $status) => $query->where('status', $status))
        ->when($request->query('q'), fn ($query, $q) => $query->whereRelation('customer', 'name', 'like', "%{$q}%"))
        ->orderBy($sort, $direction)
        ->orderBy('id', 'desc')
        ->paginate(25)
        ->withQueryString();

    return view('orders.index', ['orders' => $orders, 'sort' => $sort, 'direction' => $direction]);
}
\`\`\`

Sin [\`withQueryString()\`](https://laravel.com/docs/13.x/pagination#appending-query-string-values), los enlaces de las páginas pierden los filtros y la página 2 muestra otra lista. El orden solo acepta columnas que tú escribiste, porque ese texto viene de la dirección y cualquiera puede cambiarlo.

El segundo \`orderBy\` también tiene un motivo. Si veinte pedidos tienen el mismo total, la base no promete en qué orden los entrega, y uno puede salir en dos páginas. Con \`id\` al final, el orden es siempre el mismo.

**Paso 4. Un orden inicial que sirva**

Nadie debería ordenar la tabla cada mañana para empezar. Elige el orden que ayuda en la tarea: lo más nuevo primero si se revisa lo que entró, la fecha de entrega más cercana si se despacha. Marca con una flecha la columna que manda. En el \`<th>\` de esa columna agrega \`aria-sort="descending"\` para quien no ve la flecha.

**Paso 5. Páginas, y un número que diga dónde estás**

El desplazamiento infinito va bien para mirar sin buscar nada. En una pantalla de trabajo estorba. Nielsen Norman Group [no lo recomienda](https://www.nngroup.com/articles/infinite-scrolling-tips/) cuando la gente busca algo concreto o compara, porque cuesta volver a un punto de la lista.

![Tres preguntas en orden. Si alguien busca un registro o compara varios, páginas. Si solo mira lo último, un botón Cargar más. Para el resto, páginas.](figure/uiux-5-tables-paging "Cómo repartir una lista larga.")

Acompaña las páginas con el total. "1-25 de 312 pedidos" dice cuánto hay. Si esperabas 10 y ves 312, también te avisa que falta filtrar:

\`\`\`blade
<p>{{ $orders->firstItem() }}-{{ $orders->lastItem() }} of {{ number_format($orders->total()) }} orders</p>
{{ $orders->links() }}
\`\`\`

Contar tiene un costo. Si la tabla tiene millones de filas y nadie usa el total, \`simplePaginate()\` evita esa consulta y deja solo Anterior y Siguiente.

**Paso 6. Acciones: una en la fila, el resto en otro lado**

Cuatro botones por 25 filas son cien botones. Deja en la fila el enlace al detalle y, como mucho, la acción que se hace todo el día. Las demás van dentro del detalle.

Cuando la misma acción se repite sobre muchas filas, usa casillas y una barra que aparece al marcar alguna. La barra dice cuántas hay y el botón dice qué hará: "Marcar como enviados". Aclara si "todas" son las 25 que se ven o las 312 del filtro, porque quien se equivoque ahí va a cambiar cientos de pedidos.

**Paso 7. Densidad: cuántas filas caben**

Vale lo que viste en la lección 2: quien pasa el día en la tabla quiere ver muchas filas, y quien entra una vez al mes necesita aire. Empieza con filas de altura media y redúcelas solo si la tabla es la herramienta principal de alguien. Si achicas, baja el espacio y deja el tamaño de la letra como está.

**La misma tabla en Blazor**

\`ServerData\` es una función que la tabla llama cada vez que necesita una página. Recibe el orden y la página, y [devuelve las filas y el total](https://mudblazor.com/components/table). Aquí van tres columnas, y las demás se escriben igual:

\`\`\`razor
<MudTable @ref="_table" T="OrderDto" ServerData="LoadAsync" Dense="true"
          FixedHeader="true" Height="70vh" RowsPerPage="25" Breakpoint="Breakpoint.Sm">
    <HeaderContent>
        <MudTh>Order</MudTh>
        <MudTh><MudTableSortLabel T="OrderDto" SortLabel="date"
            InitialDirection="SortDirection.Descending">Date</MudTableSortLabel></MudTh>
        <MudTh Style="text-align: right">Total</MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd DataLabel="Order"><MudLink Href="@($"orders/{context.Id}")">@context.Id</MudLink></MudTd>
        <MudTd DataLabel="Date">@context.Date.ToString("yyyy-MM-dd")</MudTd>
        <MudTd DataLabel="Total" Style="text-align: right" Class="amount">@context.Total.ToString("N2")</MudTd>
    </RowTemplate>
    <PagerContent>
        <MudTablePager PageSizeOptions="[25, 50, 100]"
                       InfoFormat="{first_item}-{last_item} of {all_items} orders" />
    </PagerContent>
</MudTable>
\`\`\`

\`\`\`csharp
private async Task<TableData<OrderDto>> LoadAsync(TableState state, CancellationToken token)
{
    var page = await OrderService.SearchAsync(new OrderQuery(
        _search, _status, state.SortLabel, state.SortDirection == SortDirection.Descending,
        state.Page, state.PageSize), token);

    return new TableData<OrderDto> { Items = page.Items, TotalItems = page.TotalItems };
}

private Task ApplyFiltersAsync()
{
    _table.NavigateTo(Page.First);
    return _table.ReloadServerData();
}
\`\`\`

\`NavigateTo(Page.First)\` está ahí por un error fácil de cometer. \`ReloadServerData\` conserva la página actual. Si la persona va por la 3 y cambia el filtro, sin esa línea vería la página 3 del resultado nuevo, si la hay. \`FixedHeader\` necesita \`Height\` para funcionar, y la clase \`amount\` es tuya: lleva \`font-variant-numeric: tabular-nums\`.

Los filtros de este ejemplo viven en el componente y no en la dirección. Para tener lo mismo que en Laravel, recíbelos con \`[SupplyParameterFromQuery]\` y navega al cambiarlos.

**Paso 8. En 375 píxeles**

Una tabla de cinco columnas no cabe en un teléfono. Tienes tres salidas, en este orden:

1. **Quitar columnas.** Si con dos o tres alcanza, esconde las otras con \`hidden sm:table-cell\` en el \`<th>\` y en el \`<td>\`.
2. **Pasar a tarjetas.** Cada fila se vuelve un bloque. Sirve para buscar un pedido y abrirlo.
3. **Desplazar de lado**, con la primera columna fija. Úsalo cuando hay que comparar entre columnas, porque en tarjetas cuesta mucho.

![Dos teléfonos. En el primero la tabla está cortada y dos columnas quedan fuera. En el segundo cada pedido es una tarjeta con cliente, total y estado.](figure/uiux-5-tables-phone "Los mismos pedidos en un teléfono. Esquema conceptual.")

MudBlazor pasa a tarjetas solo, según el ancho que pongas en \`Breakpoint\`, y usa \`DataLabel\` como nombre de cada dato. Si lo olvidas, en el teléfono queda un valor sin nombre.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Columnas que contestan una pregunta de la tarea | Todas las columnas de la base de datos |
| Números a la derecha, con los mismos decimales | Números a la izquierda o centrados |
| Un enlace de verdad en la primera columna | Un \`onclick\` en la fila como único camino |
| Mostrar los filtros puestos y cómo quitarlos | Un filtro activo que solo se ve al abrir un panel |
| Guardar filtro, orden y página en la dirección | Perder el filtro al volver del detalle |
| "1-25 de 312 pedidos" | Páginas sin decir cuántas filas hay |
| Una barra de acciones al marcar filas | Cuatro botones en cada fila |

**Ejercicio**

Esta es la tabla de productos. La usa Ana Ruiz cada mañana para decidir qué hay que volver a comprar. A veces también busca un producto por su nombre para decirle el precio a un cliente.

\`\`\`text
id   name            category_id  created_at           price  stock  active  actions
12   Desk lamp       4            2026-03-02 10:11:54  35.5   8      1       View Edit Copy Delete
57   Office chair    2            2026-03-02 10:14:20  240    0      1       View Edit Copy Delete
103  A4 paper, box   9            2026-07-19 16:40:03  18.25  1240   1       View Edit Copy Delete
118  Desk lamp, old  4            2024-01-09 09:00:00  29.9   0      0       View Edit Copy Delete
\`\`\`

Escribe qué columnas quedan y en qué orden, cómo se alinea cada una, con qué orden abre la tabla, qué filtros lleva y cómo se ve en un teléfono.

**Una solución posible**

Las columnas son producto, categoría, existencias y precio. \`id\` y \`created_at\` no contestan nada de lo que Ana pregunta. \`category_id\` se queda, pero con el nombre de la categoría. \`active\` sale y se convierte en un filtro, que viene puesto y se ve encima de la tabla. Así aparecen solo los activos, porque no se compra lo que ya no se vende.

Producto y categoría van a la izquierda. Existencias va a la derecha sin decimales, y precio a la derecha con dos: 35.50, 240.00, 18.25. El nombre del producto es el enlace al detalle, y ahí dentro quedan editar, copiar y borrar.

La tabla abre con las existencias de menor a mayor, porque lo agotado es lo primero que hay que comprar. La silla sale arriba sin que nadie ordene nada. Los filtros visibles son el nombre y la categoría. En el teléfono quedan tres datos por tarjeta: nombre, existencias y precio.

Si tu respuesta tiene otra columna, también puede estar bien. Comprueba que puedes decir qué pregunta de Ana contesta.

**Repaso**

- ¿Qué pregunta contesta cada columna de tu tabla?
- ¿Se puede comparar una columna de números sin leerla cifra por cifra?
- Si abres un registro y vuelves atrás, ¿sigue el filtro?
- ¿Alguien que llega a la tabla con un filtro puesto se da cuenta?
- ¿Se puede abrir una fila sin ratón?
- ¿Qué columnas quedan en 375 píxeles?

Hasta aquí la tabla siempre tuvo filas. En la [lección 6](#blog/article/curso-uiux-6-estados) ves qué mostrar cuando carga, cuando está vacía y cuando algo falla.`,
  contentEn: `By the end of this lesson you will be able to take a table with hundreds of rows and get it ready for work: which columns it has, how they line up, how people filter it and what happens to it on a phone.

In [lesson 4](#blog/article/curso-uiux-4-formularios) you saw how data gets in. Here you see how people find it again, which is what they do most in a work application.

**The problem: the database table on the screen**

The first version of a listing is usually a \`select *\` with borders. Out come the column names exactly as the database has them, the internal codes and a date nobody asked for. The person who ships orders opens it to find out which ones can go out today, and the answer is not there.

![Two tables with the same three orders. The first shows id, customer code, update date and total. The second shows order, customer, status and total.](figure/uiux-5-tables-columns "The same orders with different columns. Conceptual sketch.")

Nielsen Norman Group observes that people do [four things with a table](https://www.nngroup.com/articles/data-tables/): find records that match something, compare, view or edit one row, and act on several. Write down which of the four your user does. Every decision below comes from there.

**Step 1. Each column answers a question**

Next to each column, write the question it answers. "Customer" answers whose it is. "Status" answers whether it can ship yet. If a column has no question, it leaves the table and stays in the detail page, where there is room for it.

Then put them in order. First what identifies the row, then what people look at most, with the columns that are read together side by side. Take care with the first one: it has to be something the person recognizes. The order number works because the customer says it on the phone. A code that nobody uses outside the database does not.

**Step 2. Text on the left, numbers on the right**

Text lines up on the left because that is where reading starts. Numbers that get compared go on the right, with the same decimals. That way units sit under units, and the largest number shows by its length.

![Two tables with the same four totals. In the first they are on the left with uneven decimals. In the second they are on the right, all with two decimals.](figure/uiux-5-tables-align "Only the way the totals are written and aligned changes. Conceptual sketch.")

Add the tabular figures from lesson 3, \`tabular-nums\` in Tailwind. Without them, the column can go crooked even when it is on the right.

The exception is numbers nobody compares. An order number or a phone number works as a name, and goes on the left. The header lines up the same way as its column.

**The table in Laravel**

\`\`\`blade
<table class="w-full">
    <caption class="sr-only">Orders, newest first</caption>
    <thead class="sticky top-0 bg-surface text-left">
        <tr>
            <th scope="col">Order</th>
            <th scope="col">Customer</th>
            <th scope="col">Status</th>
            <th scope="col" class="text-right">Total</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($orders as $order)
            <tr class="border-b border-border">
                <td><a href="{{ route('orders.show', $order) }}" class="underline">{{ $order->id }}</a></td>
                <td>{{ $order->customer->name }}</td>
                <td><x-orders.status-badge :status="$order->status" /></td>
                <td class="text-right tabular-nums">{{ number_format($order->total, 2) }}</td>
            </tr>
        @endforeach
    </tbody>
</table>
\`\`\`

The link is on the order number. It is a normal \`<a>\`, so it works with the keyboard and can be opened in another tab. The mistake waiting here is an \`onclick\` on the \`<tr>\`. With a mouse it looks the same, but the keyboard cannot reach it and a middle click does nothing. If you want the whole row to respond, keep the link and add the click on top.

\`sticky top-0\` keeps the header in view as you scroll down. It stops doing what you expect if you put the table in a container with \`overflow-x-auto\`, because it then sticks to that container and not to the window. \`caption\` gives the table a name and \`scope="col"\` says which cells each header belongs to. A screen reader uses both.

**Step 3. Filters in view, and clear signs of which ones are on**

Show the two or three filters that get used every day and keep the rest behind "More filters". To find out which ones those are, ask, or look at what people search for.

A forgotten filter makes people believe the orders are gone. Show the ones that are on, with a way to clear each one and a way to clear them all.

![An orders screen with five marks: visible filters, active filters with their clear button, a bar with two selected orders, a sorted column with an arrow and the row count at the end.](figure/uiux-5-tables-anatomy "The parts of a work listing. Conceptual sketch.")

The filter has to end up in the page address. That way people can go back to it, bookmark it or send it to someone over chat.

![The person picks Confirmed, the address changes and the server returns one page. Then they open order 1042, press Back and find the same list.](figure/uiux-5-tables-url "The filter travels in the address. Conceptual sketch.")

In Laravel you get it almost for free with a \`GET\` form and this controller:

\`\`\`php
// app/Http/Controllers/OrderController.php
public function index(Request $request): View
{
    $sort = $request->query('sort') === 'total' ? 'total' : 'created_at';
    $direction = $request->query('direction') === 'asc' ? 'asc' : 'desc';

    $orders = Order::with('customer')
        ->when($request->query('status'), fn ($query, $status) => $query->where('status', $status))
        ->when($request->query('q'), fn ($query, $q) => $query->whereRelation('customer', 'name', 'like', "%{$q}%"))
        ->orderBy($sort, $direction)
        ->orderBy('id', 'desc')
        ->paginate(25)
        ->withQueryString();

    return view('orders.index', ['orders' => $orders, 'sort' => $sort, 'direction' => $direction]);
}
\`\`\`

Without [\`withQueryString()\`](https://laravel.com/docs/13.x/pagination#appending-query-string-values), the page links lose the filters and page 2 shows a different list. The sort only accepts columns you wrote yourself, because that text comes from the address and anyone can change it.

The second \`orderBy\` has a reason too. If twenty orders have the same total, the database does not promise in which order it returns them, and one can turn up on two pages. With \`id\` at the end, the order is always the same.

**Step 4. A starting sort that helps**

Nobody should have to sort the table every morning before they can begin. Choose the sort that helps the task: newest first when people review what came in, closest delivery date first when they ship. Mark the column in charge with an arrow. On that column's \`<th>\`, add \`aria-sort="descending"\` for people who cannot see the arrow.

**Step 5. Pages, and a number that says where you are**

Infinite scrolling is fine for browsing without looking for anything. On a work screen it gets in the way. Nielsen Norman Group [does not recommend it](https://www.nngroup.com/articles/infinite-scrolling-tips/) when people look for something specific or compare, because it is hard to get back to a point in the list.

![Three questions in order. If someone looks for a record or compares several, pages. If they only look at the latest, a Load more button. For everything else, pages.](figure/uiux-5-tables-paging "How to divide a long list.")

Put the total next to the pages. "1-25 of 312 orders" says how much there is. If you expected 10 and you see 312, it also tells you to filter some more:

\`\`\`blade
<p>{{ $orders->firstItem() }}-{{ $orders->lastItem() }} of {{ number_format($orders->total()) }} orders</p>
{{ $orders->links() }}
\`\`\`

Counting has a cost. If the table has millions of rows and nobody uses the total, \`simplePaginate()\` avoids that query and leaves only Previous and Next.

**Step 6. Actions: one in the row, the rest somewhere else**

Four buttons times 25 rows is a hundred buttons. Keep the link to the detail in the row and, at most, the one action people do all day. The others go inside the detail page.

When the same action is repeated over many rows, use checkboxes and a bar that appears when one is ticked. The bar says how many there are and the button says what it will do: "Mark as shipped". Make it clear whether "all" means the 25 on screen or the 312 in the filter, because whoever gets that wrong will change hundreds of orders.

**Step 7. Density: how many rows fit**

What you saw in lesson 2 applies here: someone who spends the day in the table wants to see many rows, and someone who comes in once a month needs some air. Start with rows of medium height and tighten them only if the table is somebody's main tool. If you tighten, cut the space and leave the type size alone.

**The same table in Blazor**

\`ServerData\` is a function the table calls every time it needs a page. It receives the sort and the page, and [returns the rows and the total](https://mudblazor.com/components/table). Three columns are shown here, and the others are written the same way:

\`\`\`razor
<MudTable @ref="_table" T="OrderDto" ServerData="LoadAsync" Dense="true"
          FixedHeader="true" Height="70vh" RowsPerPage="25" Breakpoint="Breakpoint.Sm">
    <HeaderContent>
        <MudTh>Order</MudTh>
        <MudTh><MudTableSortLabel T="OrderDto" SortLabel="date"
            InitialDirection="SortDirection.Descending">Date</MudTableSortLabel></MudTh>
        <MudTh Style="text-align: right">Total</MudTh>
    </HeaderContent>
    <RowTemplate>
        <MudTd DataLabel="Order"><MudLink Href="@($"orders/{context.Id}")">@context.Id</MudLink></MudTd>
        <MudTd DataLabel="Date">@context.Date.ToString("yyyy-MM-dd")</MudTd>
        <MudTd DataLabel="Total" Style="text-align: right" Class="amount">@context.Total.ToString("N2")</MudTd>
    </RowTemplate>
    <PagerContent>
        <MudTablePager PageSizeOptions="[25, 50, 100]"
                       InfoFormat="{first_item}-{last_item} of {all_items} orders" />
    </PagerContent>
</MudTable>
\`\`\`

\`\`\`csharp
private async Task<TableData<OrderDto>> LoadAsync(TableState state, CancellationToken token)
{
    var page = await OrderService.SearchAsync(new OrderQuery(
        _search, _status, state.SortLabel, state.SortDirection == SortDirection.Descending,
        state.Page, state.PageSize), token);

    return new TableData<OrderDto> { Items = page.Items, TotalItems = page.TotalItems };
}

private Task ApplyFiltersAsync()
{
    _table.NavigateTo(Page.First);
    return _table.ReloadServerData();
}
\`\`\`

\`NavigateTo(Page.First)\` is there because of an easy mistake. \`ReloadServerData\` keeps the current page. If the person is on page 3 and changes the filter, without that line they would see page 3 of the new result, if there is one. \`FixedHeader\` needs \`Height\` to work, and the \`amount\` class is yours: it holds \`font-variant-numeric: tabular-nums\`.

The filters in this example live in the component and not in the address. To get the same as in Laravel, receive them with \`[SupplyParameterFromQuery]\` and navigate when they change.

**Step 8. At 375 pixels**

A five-column table does not fit on a phone. You have three ways out, in this order:

1. **Drop columns.** If two or three are enough, hide the others with \`hidden sm:table-cell\` on both the \`<th>\` and the \`<td>\`.
2. **Switch to cards.** Each row becomes a block. It works for finding an order and opening it.
3. **Scroll sideways**, with the first column fixed. Use it when people have to compare across columns, because cards make that hard.

![Two phones. In the first the table is cut off and two columns are out of view. In the second each order is a card with customer, total and status.](figure/uiux-5-tables-phone "The same orders on a phone. Conceptual sketch.")

MudBlazor switches to cards by itself, based on the width you set in \`Breakpoint\`, and uses \`DataLabel\` as the name of each value. If you forget it, the phone shows a value with no name.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Columns that answer a question from the task | Every column in the database |
| Numbers on the right, with the same decimals | Numbers on the left or centered |
| A real link in the first column | An \`onclick\` on the row as the only way in |
| Show the filters that are on and how to clear them | An active filter you only see by opening a panel |
| Keep filter, sort and page in the address | Lose the filter on the way back from the detail |
| "1-25 of 312 orders" | Pages that never say how many rows there are |
| An action bar when rows are selected | Four buttons in every row |

**Exercise**

This is the products table. Ana Ruiz uses it every morning to decide what needs to be bought again. Sometimes she also looks up a product by name to give a customer the price.

\`\`\`text
id   name            category_id  created_at           price  stock  active  actions
12   Desk lamp       4            2026-03-02 10:11:54  35.5   8      1       View Edit Copy Delete
57   Office chair    2            2026-03-02 10:14:20  240    0      1       View Edit Copy Delete
103  A4 paper, box   9            2026-07-19 16:40:03  18.25  1240   1       View Edit Copy Delete
118  Desk lamp, old  4            2024-01-09 09:00:00  29.9   0      0       View Edit Copy Delete
\`\`\`

Write down which columns stay and in what order, how each one lines up, how the table is sorted when it opens, which filters it has and what it looks like on a phone.

**One possible solution**

The columns are product, category, stock and price. \`id\` and \`created_at\` answer nothing Ana asks. \`category_id\` stays, but with the name of the category. \`active\` leaves and becomes a filter, which is on from the start and shows above the table. That leaves only active products, because nobody buys more of what is no longer sold.

Product and category go on the left. Stock goes on the right with no decimals, and price on the right with two: 35.50, 240.00, 18.25. The product name is the link to the detail page, and edit, copy and delete live in there.

The table opens with stock from lowest to highest, because what has run out is the first thing to buy. The chair comes up at the top without anyone sorting anything. The visible filters are name and category. On the phone each card keeps three values: name, stock and price.

If your answer has another column, it can also be right. Check that you can say which of Ana's questions it answers.

**Review**

- Which question does each column of your table answer?
- Can you compare a column of numbers without reading it digit by digit?
- If you open a record and go back, is the filter still there?
- Does someone who lands on the table with a filter on notice it?
- Can a row be opened without a mouse?
- Which columns are left at 375 pixels?

So far the table has always had rows. In [lesson 6](#blog/article/curso-uiux-6-estados) you will see what to show while it loads, when it is empty and when something fails.`,
}
