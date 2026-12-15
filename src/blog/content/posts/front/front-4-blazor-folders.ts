import type { BlogPost } from '../../../types'

export const front4BlazorFolders: Omit<BlogPost, 'readingTime'> = {
  id: 'front-4-blazor-folders',
  slug: 'curso-front-4-blazor-carpetas',
  series: 'Front-End in Large Apps',
  seriesOrder: 4,
  title: 'Front, lección 4: en qué carpeta va cada componente de Blazor y cuándo pasa a Shared',
  titleEn: 'Front End, Lesson 4: Which Folder Each Blazor Component Goes In, and When It Moves to Shared',
  date: '2026-12-15',
  tags: ['frontend', '.NET', 'blazor', 'Blazor Server', 'componentes'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Aprende a ubicar cualquier componente de una aplicación Blazor: qué va en Layout, qué va junto a su página y en qué momento algo pasa a Shared. También cuántos archivos lleva cada uno, de dónde sale su espacio de nombres y cuándo conviene una biblioteca de clases. Con un ejercicio para ordenar una carpeta mezclada.',
  excerptEn:
    'Learn to place any component of a Blazor app: what goes in Layout, what sits next to its page, and when something moves to Shared. You also learn how many files each one needs, where its namespace comes from and when a class library pays off. It ends with an exercise where you sort out a mixed-up folder.',
  content: `Al terminar esta lección vas a poder tomar cualquier componente de una aplicación Blazor y decir en qué carpeta va, cuántos archivos lleva y qué espacio de nombres le toca. También vas a saber cuándo se muda a la carpeta compartida, una decisión que casi siempre se toma antes de tiempo.

La [lección 1](#blog/article/curso-front-1-piezas) puso nombre a las piezas de una pantalla y la [lección 3](#blog/article/curso-front-3-laravel-partir-vistas) cerró la parte de Laravel. Esta y la siguiente son las de Blazor. Uso la aplicación de pedidos de la guía de Blazor, que en [su primera parte](#blog/article/guia-blazor-1-estructura) explica por qué las carpetas van por tipo arriba y por módulo abajo. Parto de ahí y me ocupo de lo que viene después, cuando cada módulo junta diez componentes. Un módulo es lo que la lección 2 llama funcionalidad: pedidos, clientes o productos.

**El problema: la carpeta dice qué es cada archivo y no dice quién lo usa**

Nadie desordena a propósito. La primera pantalla necesita un diálogo y alguien crea una carpeta \`Dialogs\`. La segunda deja una tabla, que va a \`Shared\` por si otra pantalla la necesita. La tercera hace lo mismo. Unos meses después el proyecto se ve como el lado izquierdo del dibujo.

![A la izquierda, los componentes de pedidos repartidos entre las carpetas Dialogs, Pages y Shared. A la derecha, todos juntos en Pages/Orders y solo el encabezado en Shared.](figure/front-4-blazor-folders-before-after "Los mismos archivos, agrupados por lo que son y por quién los usa.")

Con el orden de la izquierda, agregar un filtro a la lista de pedidos te hace abrir tres carpetas. Además, nadie sabe quién usa \`OrderFilters\`. Como está en \`Shared\`, hay que suponer que lo usan varias pantallas. Entonces nadie se atreve a cambiarlo y cada necesidad nueva le agrega un parámetro.

**Dónde va cada componente**

**1. Tres carpetas, y cada una responde quién lo usa**

\`Layout\` guarda lo que rodea a todas las páginas: el marco principal y el menú. \`Pages\` tiene una carpeta por módulo, con lo que usa ese módulo y ningún otro. \`Shared\` guarda lo que ya usan dos módulos.

Por eso arriba no hay una carpeta de diálogos ni una de tablas. Esas responden qué es el archivo, y eso ya lo dice su nombre.

**2. Lo de un módulo vive al lado de su página**

\`OrderFilters\`, \`OrdersTable\` y \`OrderStatusBadge\` nacen en \`Pages/Orders\`, junto a \`OrdersPage\`. Los archivos que cambian juntos quedan a la vista juntos. Y si algo vive ahí, puedes cambiarle un parámetro sin revisar el resto de la aplicación.

Para que la mezcla de páginas y componentes no confunda, usa dos reglas de nombres. Lo que tiene ruta termina en \`Page\`. Lo demás empieza por aquello de lo que trata: \`OrdersTable\`, no \`Table\`. Cuando leas el marcado de una página vas a ver la etiqueta sin su carpeta, así que el nombre tiene que bastar.

No agregues una subcarpeta \`Components\` dentro del módulo mientras la lista se lea de un vistazo. En una aplicación de tres o cuatro páginas tampoco necesitas carpetas por módulo. Empieza con \`Pages\` plana y crea la primera carpeta cuando una página tenga componentes propios.

**3. A Shared sube lo que ya usan dos módulos**

El error que vas a querer cometer es subir algo por si acaso. Un componente que se comparte antes de tener un segundo uso adivina qué va a cambiar entre los dos, y suele adivinar mal. Espera al segundo módulo. Ese día ves la diferencia real.

Un ejemplo. La lista de pedidos tenía un aviso con el texto fijo "No orders found". Cuando la lista de clientes necesitó el suyo, el aviso subió a \`Shared\` y lo que cambiaba pasó a ser un parámetro y un hueco para el contenido:

\`\`\`razor
@* Components/Shared/EmptyState.razor *@
<MudPaper Class="pa-6" Elevation="0">
    <MudText Typo="Typo.h6">@Title</MudText>
    @ChildContent
</MudPaper>

@code {
    [Parameter, EditorRequired] public string Title { get; set; } = "";
    [Parameter] public RenderFragment? ChildContent { get; set; }
}
\`\`\`

Subir no obliga a borrar todo rastro del negocio. Si la ficha del cliente también muestra el estado de sus pedidos, \`OrderStatusBadge\` sube tal como está. Sigue hablando de pedidos, pero ya lo usan dos módulos.

Hay un caso en que la regla no aplica: dos componentes que se parecen hoy y van a cambiar por motivos distintos. Los filtros de pedidos y los de clientes tienen una caja y un botón cada uno, y aun así son dos componentes. Si los unes, el mes que viene vas a estar agregando opciones para apagar lo que el otro no quiere.

Y el camino también va de vuelta. Busca la etiqueta en el proyecto, por ejemplo \`<EmptyState\`. Si solo la usa un módulo, devuélvela a su carpeta.

![Tres preguntas en orden para ubicar un componente: si rodea a todas las páginas va en Layout, si lo usan dos módulos va en Shared, si es un diálogo con archivo propio va en Dialogs dentro del módulo, y si no, junto a la página.](figure/front-4-blazor-folders-where "Dónde va un componente nuevo. La primera respuesta afirmativa decide.")

**4. Los diálogos, dentro de su módulo**

La [parte 2 de la guía](#blog/article/guia-blazor-2-menos-codigo) explica cuándo un diálogo se escribe dentro de la página y cuándo merece su propio componente. Aquí solo falta el lugar. El que tiene archivo propio va en \`Pages/Orders/Dialogs\`, porque se abre desde ese módulo. \`ConfirmDialog\` es la excepción: recibe la pregunta como texto, la usan varios módulos y por eso vive en \`Shared\`.

**Cómo queda cada archivo**

**5. El espacio de nombres sale de la carpeta**

Blazor arma el espacio de nombres de un componente con el del proyecto y la ruta de su carpeta, según [la documentación de componentes](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/?view=aspnetcore-10.0#component-name-class-name-and-namespace). Esto tiene tres consecuencias.

La primera te favorece. Dos componentes de la misma carpeta se ven sin importar nada. \`OrdersPage\` escribe \`<OrderFilters />\` y funciona.

La segunda aparece al mover archivos. El \`.razor\` cambia de espacio de nombres solo, pero el \`.razor.cs\` tiene el suyo escrito. Si olvidas cambiarlo, quedan dos clases distintas con el mismo nombre. El compilador dice que no encuentra un método que sobrescribir (CS0115) y no menciona la carpeta.

La tercera es más silenciosa. Si usas un componente cuya carpeta no importaste, la compilación solo da una advertencia, RZ10012, y el componente no aparece en la pantalla. Conviértela en error con \`<WarningsAsErrors>RZ10012</WarningsAsErrors>\` en el archivo del proyecto.

Queda un tropiezo propio de este ejemplo, y te va a pasar si tu producto y un módulo se llaman igual. Dentro de \`Orders.Web.Components.Pages.Orders\`, la palabra \`Orders\` ya significa la carpeta del módulo. El \`@using Orders.Contracts\` de siempre deja de compilar. Se arregla diciendo que el nombre empieza desde la raíz:

\`\`\`razor
@* Components/_Imports.razor *@
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared
\`\`\`

Qué más conviene poner en ese archivo, y qué no, es tema de la [lección 6](#blog/article/curso-front-6-importar).

**6. Uno, dos o tres archivos**

Un componente puede ser un solo \`.razor\`, o repartirse en marcado, código y estilos con el mismo nombre. Empieza así: las páginas y los diálogos, siempre con su \`.razor.cs\`. Los componentes chicos, en un solo archivo, como \`EmptyState\` arriba.

![Comparación de las tres formas: un archivo para componentes con parámetros y poco código, dos para páginas y diálogos, y un tercero solo cuando hay estilos propios.](figure/front-4-blazor-folders-files "Cuántos archivos lleva un componente y qué lo hace crecer.")

Separa el código cuando el componente pide un servicio o cuando ya no ves el marcado y sus métodos en la misma pantalla. Si el bloque \`@code\` tiene dos parámetros y una propiedad calculada, un segundo archivo solo te hace saltar entre los dos. El \`.razor.css\` aparece cuando hay estilos que son de ese componente y de nadie más, y de eso se ocupa la [lección 7](#blog/article/curso-front-7-estilos).

En el archivo de código, los \`using\` van escritos. Los de \`_Imports.razor\` solo llegan a los archivos \`.razor\`:

\`\`\`csharp
// Components/Pages/Orders/OrderDetailPage.razor.cs
using Microsoft.AspNetCore.Components;
using Orders.Application.Interfaces;
using Orders.Contracts;

namespace Orders.Web.Components.Pages.Orders;

public partial class OrderDetailPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    [Parameter] public int OrderId { get; set; }

    private OrderDto? _order;

    protected override async Task OnParametersSetAsync() =>
        _order = await OrderService.GetByIdAsync(OrderId);
}
\`\`\`

**7. El mismo orden dentro de todos los archivos**

El orden sirve para que sepas dónde mirar en un archivo que no escribiste. Usa el que sigue la documentación: \`@page\`, después los \`@using\`, después las demás directivas en orden alfabético. Una línea en blanco, el marcado y, si lo hay, \`@code\` al final.

\`\`\`razor
@* Components/Pages/Orders/OrderDetailPage.razor *@
@page "/orders/{OrderId:int}"
@using Microsoft.AspNetCore.Authorization
@attribute [Authorize]

@if (_order is null)
{
    <MudProgressLinear Indeterminate="true" />
}
else
{
    <PageHeader Title="@($"Order {_order.Id}")" />
    <OrderStatusBadge Status="_order.Status" />
}
\`\`\`

En la clase sirve una secuencia parecida: servicios inyectados, parámetros, estado privado, métodos del ciclo de vida y, al final, lo que responde a los clics.

**Cuando la aplicación crece**

**8. Más de un layout**

La página de inicio de sesión no lleva menú. No lo escondas con una condición dentro de \`MainLayout\`, porque cada excepción nueva va a sumar otra. Crea otro layout en la misma carpeta y aplícalo a la carpeta de páginas que lo necesita:

\`\`\`razor
@* Components/Layout/PlainLayout.razor *@
@inherits LayoutComponentBase

<MudContainer MaxWidth="MaxWidth.ExtraSmall" Class="pt-16">
    @Body
</MudContainer>

@* Components/Pages/Account/_Imports.razor *@
@layout PlainLayout
\`\`\`

![A la izquierda, una página con el menú y la barra que pone MainLayout. A la derecha, la página de inicio de sesión sola dentro de PlainLayout.](figure/front-4-blazor-folders-layouts "Dos layouts. Cada página solo escribe lo que va en el centro.")

Esa línea alcanza a todas las páginas de la carpeta. No la pongas en el \`_Imports.razor\` de la raíz: también se aplicaría a los propios layouts, y [la documentación](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#apply-a-layout-to-a-folder-of-components) advierte que eso produce un ciclo infinito. El layout por defecto se declara en \`Routes.razor\`.

**9. La biblioteca de clases, cuando haya una segunda aplicación**

Una biblioteca de clases de Razor es un proyecto aparte con componentes que varias aplicaciones pueden usar. Sigue la misma idea, un nivel más arriba. A \`Shared\` se sube con el segundo módulo, y a la biblioteca con la segunda aplicación.

![Tres escalones: la carpeta de la página, la carpeta Shared y la biblioteca de clases. Cada uno pide un usuario más lejano que el anterior.](figure/front-4-blazor-folders-ladder "Hasta dónde sube un componente, según quién lo usa.")

Si solo hay una aplicación, es pronto. Cada cambio pasa a tocar dos proyectos, los archivos estáticos se piden por una ruta que empieza en \`_content/\`, y si la biblioteca trae páginas con ruta tienes que [declararla en el enrutador](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/class-libraries?view=aspnetcore-10.0#make-routable-components-available-from-the-rcl).

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Pon los componentes de un módulo junto a su página | Repartirlos en carpetas por tipo, como \`Dialogs\` o \`Tables\` |
| Sube algo a \`Shared\` cuando el segundo módulo lo use | Subirlo por si alguien lo necesita |
| Termina en \`Page\` lo que tiene ruta | Llamar \`Customers\` a la página y también a su carpeta |
| Cambia el espacio de nombres del \`.razor.cs\` al mover el par | Mover los archivos y buscar el error en otro lado |
| Convierte RZ10012 en error | Dejar pasar la advertencia y buscar por qué no se ve nada |
| Crea otro layout para las páginas sin menú | Llenar \`MainLayout\` de condiciones |
| Espera a la segunda aplicación para crear una biblioteca | Empezar el proyecto con una |

**Ejercicio**

Este es el módulo de clientes de la misma aplicación. Reparte los archivos en sus carpetas, cambia los nombres que haga falta y anota qué espacio de nombres tendría el \`.razor.cs\`.

\`\`\`text
Components/
├── PlainLayout.razor
├── Dialogs/
│   ├── ConfirmDialog.razor
│   └── CustomerDialog.razor
├── Pages/
│   ├── Customers.razor
│   └── Customers.razor.cs
└── Shared/
    ├── CustomerForm.razor
    ├── CustomerOrdersTable.razor
    ├── OrderStatusBadge.razor
    └── PageHeader.razor
\`\`\`

Lo que se sabe de ellos: \`ConfirmDialog\` se abre desde pedidos y desde clientes. \`CustomerForm\` solo aparece dentro de \`CustomerDialog\`. \`CustomerOrdersTable\` muestra los pedidos en la página de clientes y usa \`OrderStatusBadge\`, igual que la lista de pedidos. \`PageHeader\` está en todas las páginas y \`PlainLayout\`, en el inicio de sesión.

**Una solución posible**

\`\`\`text
Components/
├── Layout/
│   └── PlainLayout.razor
├── Shared/
│   ├── ConfirmDialog.razor
│   ├── OrderStatusBadge.razor
│   └── PageHeader.razor
└── Pages/
    └── Customers/
        ├── CustomersPage.razor
        ├── CustomersPage.razor.cs
        ├── CustomerForm.razor
        ├── CustomerOrdersTable.razor
        └── Dialogs/
            └── CustomerDialog.razor
\`\`\`

\`ConfirmDialog\` y \`OrderStatusBadge\` quedan en \`Shared\` porque los usan dos módulos. El segundo habla de pedidos, y eso no lo saca de ahí.

\`CustomerForm\` y \`CustomerOrdersTable\` bajan, porque solo los usa clientes. Que la tabla muestre pedidos no la lleva a la carpeta de pedidos: cuando cambie, va a ser porque cambió la página de clientes. \`CustomerForm\` también estaría bien dentro de \`Dialogs\`, junto al único que lo usa.

La página pasó a llamarse \`CustomersPage\`, para que la clase no tenga el mismo nombre que su carpeta. Su archivo de código lleva ahora \`Orders.Web.Components.Pages.Customers\`, con la línea cambiada a mano.

**Repaso**

- ¿Puedo decir quién usa cada componente con solo mirar su carpeta?
- ¿Hay algo en \`Shared\` que hoy use un solo módulo?
- ¿Para cambiar una pantalla me alcanza con abrir una carpeta?
- ¿El espacio de nombres de cada \`.razor.cs\` coincide con su carpeta?
- ¿Los componentes de un solo archivo se leen completos sin desplazarse?

Ya sabes dónde va cada pieza. En la [lección 5](#blog/article/curso-front-5-blazor-partir-componentes) vas a tomar una página que creció demasiado y a partirla en piezas como estas.`,
  contentEn: `By the end of this lesson you will be able to take any component of a Blazor app and say which folder it goes in, how many files it needs and what its namespace is. You will also know when it moves to the shared folder, a decision people almost always make too early.

[Lesson 1](#blog/article/curso-front-1-piezas) named the pieces of a screen, and [lesson 3](#blog/article/curso-front-3-laravel-partir-vistas) closed the Laravel half. This one and the next are about Blazor. I use the orders app from the Blazor guide, whose [first part](#blog/article/guia-blazor-1-estructura) explains why folders go by type at the top and by feature below. I start from there and deal with what comes next, when each feature has gathered ten components. A feature is the same thing as in lesson 2: orders, customers or products.

**The problem: the folder says what each file is and hides who uses it**

Nobody makes a mess on purpose. The first screen needs a dialog and someone creates a \`Dialogs\` folder. The second one leaves a table behind, and it goes to \`Shared\` in case another screen needs it. The third does the same. A few months later the project looks like the left side of the drawing.

![On the left, the order components spread over the Dialogs, Pages and Shared folders. On the right, all of them together in Pages/Orders and only the header in Shared.](figure/front-4-blazor-folders-before-after "The same files, grouped by what they are and by who uses them.")

With the layout on the left, adding one filter to the order list makes you open three folders. On top of that, nobody knows who uses \`OrderFilters\`. It sits in \`Shared\`, so you have to assume several screens do. Nobody dares to change it, and every new need adds one more parameter.

**Where each component goes**

**1. Three folders, and each one answers who uses it**

\`Layout\` holds what surrounds every page: the main frame and the menu. \`Pages\` has one folder per feature, with what that feature uses and no other does. \`Shared\` holds what two features already use.

That is why there is no folder for dialogs or for tables at the top. Those answer what the file is, and its name already says that.

**2. A feature's components live next to its page**

\`OrderFilters\`, \`OrdersTable\` and \`OrderStatusBadge\` are born in \`Pages/Orders\`, beside \`OrdersPage\`. Files that change together stay in sight together. And when something lives there, you can change one of its parameters without checking the rest of the app.

Two naming rules keep pages and components from blurring. Anything with a route ends in \`Page\`. Everything else starts with what it is about: \`OrdersTable\`, not \`Table\`. When you read a page's markup you see the tag without its folder, so the name has to be enough.

Do not add a \`Components\` subfolder inside the feature while you can still take in the list at a glance. In an app with three or four pages you do not need feature folders either. Start with a flat \`Pages\` and create the first folder when a page gets components of its own.

**3. Shared is for what two features already use**

The mistake you will want to make is moving something up just in case. A component shared before it has a second use is guessing what will differ between the two, and it usually guesses wrong. Wait for the second feature. That day you can see the real difference.

Here is an example. The order list had a notice with the fixed text "No orders found". When the customer list needed its own, the notice moved to \`Shared\`, and what differed became a parameter and a slot for content:

\`\`\`razor
@* Components/Shared/EmptyState.razor *@
<MudPaper Class="pa-6" Elevation="0">
    <MudText Typo="Typo.h6">@Title</MudText>
    @ChildContent
</MudPaper>

@code {
    [Parameter, EditorRequired] public string Title { get; set; } = "";
    [Parameter] public RenderFragment? ChildContent { get; set; }
}
\`\`\`

Moving up does not mean erasing every trace of the business. If the customer's page also shows the status of their orders, \`OrderStatusBadge\` moves exactly as it is. It still talks about orders, but two features use it now.

There is one case where the rule does not apply: two components that look alike today and will change for different reasons. The order filters and the customer filters have one box and one button each, and they are still two components. Merge them, and next month you will be adding options to switch off what the other one does not want.

The road also runs the other way. Search the project for the tag, for example \`<EmptyState\`. If only one feature uses it, send it back to that feature's folder.

![Three questions in order to place a component: if it surrounds every page it goes in Layout, if two features use it it goes in Shared, if it is a dialog with its own file it goes in Dialogs inside the feature, and otherwise it goes next to the page.](figure/front-4-blazor-folders-where "Where a new component goes. The first yes decides.")

**4. Dialogs, inside their feature**

[Part 2 of the guide](#blog/article/guia-blazor-2-menos-codigo) explains when a dialog is written inside the page and when it deserves its own component. All that is missing here is the place. A dialog with its own file goes in \`Pages/Orders/Dialogs\`, because that feature is what opens it. \`ConfirmDialog\` is the exception: it receives the question as text, several features use it, and so it lives in \`Shared\`.

**What each file looks like**

**5. The namespace comes from the folder**

Blazor builds a component's namespace from the project's namespace and the path of its folder, as [the components documentation](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/?view=aspnetcore-10.0#component-name-class-name-and-namespace) explains. Three things follow.

The first one works for you. Two components in the same folder see each other with nothing to import. \`OrdersPage\` writes \`<OrderFilters />\` and it works.

The second one shows up when you move files. The \`.razor\` changes namespace on its own, but the \`.razor.cs\` has its namespace written down. Forget to change it and you get two different classes with the same name. The compiler says it cannot find a method to override (CS0115) and never mentions the folder.

The third one is quieter. If you use a component whose folder you did not import, the build only gives a warning, RZ10012, and the component does not show up on the screen. Turn it into an error with \`<WarningsAsErrors>RZ10012</WarningsAsErrors>\` in the project file.

There is one more trap in this very example, and you will hit it if your product and one of its features share a name. Inside \`Orders.Web.Components.Pages.Orders\`, the word \`Orders\` already means the feature's folder. The usual \`@using Orders.Contracts\` stops compiling. The fix is to say that the name starts from the root:

\`\`\`razor
@* Components/_Imports.razor *@
@using MudBlazor
@using global::Orders.Application.Interfaces
@using global::Orders.Contracts
@using global::Orders.Web.Components.Layout
@using global::Orders.Web.Components.Shared
\`\`\`

What else belongs in that file, and what does not, is the subject of [lesson 6](#blog/article/curso-front-6-importar).

**6. One, two or three files**

A component can be a single \`.razor\`, or it can be split into markup, code and styles that share a name. Start like this: pages and dialogs always get their \`.razor.cs\`. Small components stay in one file, like \`EmptyState\` above.

![Comparison of the three shapes: one file for components with parameters and little code, two for pages and dialogs, and a third one only when there are styles of its own.](figure/front-4-blazor-folders-files "How many files a component has and what makes it grow.")

Move the code out when the component asks for a service, or when you can no longer see the markup and its methods on the same screen. If the \`@code\` block has two parameters and one computed property, a second file only makes you jump between the two. The \`.razor.css\` appears when some styles belong to that component and to nothing else, and [lesson 7](#blog/article/curso-front-7-estilos) takes care of that.

In the code file you write the \`using\` lines yourself. The ones in \`_Imports.razor\` only reach \`.razor\` files:

\`\`\`csharp
// Components/Pages/Orders/OrderDetailPage.razor.cs
using Microsoft.AspNetCore.Components;
using Orders.Application.Interfaces;
using Orders.Contracts;

namespace Orders.Web.Components.Pages.Orders;

public partial class OrderDetailPage
{
    [Inject] private IOrderService OrderService { get; set; } = default!;
    [Parameter] public int OrderId { get; set; }

    private OrderDto? _order;

    protected override async Task OnParametersSetAsync() =>
        _order = await OrderService.GetByIdAsync(OrderId);
}
\`\`\`

**7. The same order inside every file**

A fixed order tells you where to look in a file you did not write. Use the one the documentation follows: \`@page\`, then the \`@using\` lines, then the other directives in alphabetical order. A blank line, the markup and, if there is any, \`@code\` at the end.

\`\`\`razor
@* Components/Pages/Orders/OrderDetailPage.razor *@
@page "/orders/{OrderId:int}"
@using Microsoft.AspNetCore.Authorization
@attribute [Authorize]

@if (_order is null)
{
    <MudProgressLinear Indeterminate="true" />
}
else
{
    <PageHeader Title="@($"Order {_order.Id}")" />
    <OrderStatusBadge Status="_order.Status" />
}
\`\`\`

In the class a similar sequence works: injected services, parameters, private state, lifecycle methods and, last, whatever answers to clicks.

**When the app grows**

**8. More than one layout**

The sign-in page has no menu. Do not hide it with a condition inside \`MainLayout\`, because every new exception will add another one. Create a second layout in the same folder and apply it to the folder of pages that needs it:

\`\`\`razor
@* Components/Layout/PlainLayout.razor *@
@inherits LayoutComponentBase

<MudContainer MaxWidth="MaxWidth.ExtraSmall" Class="pt-16">
    @Body
</MudContainer>

@* Components/Pages/Account/_Imports.razor *@
@layout PlainLayout
\`\`\`

![On the left, a page with the menu and the bar that MainLayout adds. On the right, the sign-in page alone inside PlainLayout.](figure/front-4-blazor-folders-layouts "Two layouts. Each page only writes what goes in the middle.")

That line reaches every page in the folder. Do not put it in the root \`_Imports.razor\`: it would also apply to the layouts themselves, and [the documentation](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#apply-a-layout-to-a-folder-of-components) warns that this causes an infinite loop. The default layout is declared in \`Routes.razor\`.

**9. The class library, once there is a second app**

A Razor class library is a separate project with components that several apps can use. It follows the same idea, one level up. The second feature moves something to \`Shared\`, and the second app moves it to the library.

![Three steps: the page's folder, the Shared folder and the class library. Each one asks for a user further away than the one before.](figure/front-4-blazor-folders-ladder "How far up a component goes, depending on who uses it.")

With a single app it is too early. Every change now touches two projects, static files are requested through a path that starts with \`_content/\`, and if the library brings pages with routes you have to [declare it in the router](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/class-libraries?view=aspnetcore-10.0#make-routable-components-available-from-the-rcl).

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Put a feature's components next to its page | Spreading them over folders by type, such as \`Dialogs\` or \`Tables\` |
| Move something to \`Shared\` when the second feature uses it | Moving it in case somebody needs it |
| End the name in \`Page\` when it has a route | Calling both the page and its folder \`Customers\` |
| Change the namespace in the \`.razor.cs\` when you move the pair | Moving the files and looking for the error somewhere else |
| Turn RZ10012 into an error | Letting the warning through and wondering why nothing shows |
| Create another layout for pages without a menu | Filling \`MainLayout\` with conditions |
| Wait for the second app before creating a library | Starting the project with one |

**Exercise**

This is the customers feature of the same app. Sort the files into their folders, rename what needs it, and write down the namespace the \`.razor.cs\` would have.

\`\`\`text
Components/
├── PlainLayout.razor
├── Dialogs/
│   ├── ConfirmDialog.razor
│   └── CustomerDialog.razor
├── Pages/
│   ├── Customers.razor
│   └── Customers.razor.cs
└── Shared/
    ├── CustomerForm.razor
    ├── CustomerOrdersTable.razor
    ├── OrderStatusBadge.razor
    └── PageHeader.razor
\`\`\`

What we know about them: \`ConfirmDialog\` is opened from orders and from customers. \`CustomerForm\` only appears inside \`CustomerDialog\`. \`CustomerOrdersTable\` shows orders on the customers page and uses \`OrderStatusBadge\`, as the order list does. \`PageHeader\` is on every page, and \`PlainLayout\` is used by sign-in.

**One possible solution**

\`\`\`text
Components/
├── Layout/
│   └── PlainLayout.razor
├── Shared/
│   ├── ConfirmDialog.razor
│   ├── OrderStatusBadge.razor
│   └── PageHeader.razor
└── Pages/
    └── Customers/
        ├── CustomersPage.razor
        ├── CustomersPage.razor.cs
        ├── CustomerForm.razor
        ├── CustomerOrdersTable.razor
        └── Dialogs/
            └── CustomerDialog.razor
\`\`\`

\`ConfirmDialog\` and \`OrderStatusBadge\` end up in \`Shared\` because two features use them. The second one talks about orders, and that does not push it out.

\`CustomerForm\` and \`CustomerOrdersTable\` move down, because only customers uses them. Showing orders does not send the table to the orders folder: when it changes, it will be because the customers page changed. \`CustomerForm\` would also be fine inside \`Dialogs\`, next to the only one that uses it.

The page is now called \`CustomersPage\`, so the class does not share a name with its folder. Its code file now says \`Orders.Web.Components.Pages.Customers\`, a line you change by hand.

**Review**

- Can I tell who uses each component just by looking at its folder?
- Is there anything in \`Shared\` that only one feature uses today?
- Can I change a screen by opening a single folder?
- Does the namespace of every \`.razor.cs\` match its folder?
- Can I read each single-file component without scrolling?

You now know where each piece goes. In [lesson 5](#blog/article/curso-front-5-blazor-partir-componentes) you will take a page that grew too much and split it into pieces like these.`,
}
