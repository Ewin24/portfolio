import type { BlogPost } from '../../../types'

export const uiux6States: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-6-states',
  slug: 'curso-uiux-6-estados',
  series: 'UI/UX for Developers',
  seriesOrder: 6,
  title: 'UI/UX, lección 6: qué muestra la pantalla mientras carga, cuando falla y cuando no hay nada',
  titleEn: 'UI/UX, Lesson 6: What the Screen Shows While It Loads, When It Fails and When There Is Nothing',
  date: '2026-12-15',
  tags: ['UI/UX', 'Blade', 'blazor', 'accesibilidad'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Casi siempre dibujamos la pantalla con datos y dejamos las otras cuatro al azar. En esta lección decides qué se ve al cargar, al fallar, cuando no hay filas y cuando llega solo una parte. También cuándo pedir confirmación y cuándo ofrecer deshacer.',
  excerptEn:
    'We usually draw the screen with data and leave the other four to chance. In this lesson you decide what people see while it loads, when it fails, when there are no rows and when only a part arrives. Also when to ask for confirmation and when to offer undo.',
  content: `Al terminar esta lección vas a poder tomar una pantalla cualquiera y decidir qué muestra en cada momento: mientras carga, cuando falla, cuando no hay nada, cuando llega a medias y cuando todo salió bien. También vas a saber qué hacer con el botón de guardar mientras guarda, y cuándo una pregunta de confirmación protege a alguien.

En la [lección 5](#blog/article/curso-uiux-5-tablas) ordenaste una tabla con muchos datos. Aquí vemos qué pasa con esa misma tabla cuando los datos no están.

**El problema: una tabla en blanco que significa cuatro cosas**

Cuando programas una lista, la pruebas con datos. Se ve bien y pasas a lo siguiente. Luego alguien la abre y encuentra los encabezados de la tabla sin nada debajo.

Esa persona no puede saber qué está pasando. Quizá los pedidos todavía vienen en camino. Quizá el servidor falló. Quizá no hay ningún pedido, o los hay y un filtro de ayer los esconde. Son cuatro situaciones distintas, y en cada una le conviene hacer algo diferente: esperar, reintentar, crear el primero o quitar el filtro.

Lo que suele hacer es recargar la página. Si el filtro sigue en la dirección, vuelve a ver lo mismo y cree que se perdieron los pedidos.

**Paso 1. Escribe los cinco estados antes de dibujar el bueno**

Toda pantalla que pide datos tiene cinco estados: cargando, error, vacío, parcial y con datos. Antes de maquetar, escribe una frase para cada uno. Si no sabes qué decir en alguno, todavía falta una decisión, y es mejor descubrirlo ahora que cuando llegue el primer error.

El orden en que los preguntas importa. Si miras primero si hay filas, una lista que aún no ha llegado parece vacía, y la pantalla dice "no hay pedidos" durante un momento sin que sea cierto.

![Cuatro preguntas en orden. Si todavía no hay respuesta se muestra cargando. Si falló todo, el error. Si no hay filas, el vacío. Si falta una parte, lo que llegó con un aviso. Si ninguna se cumple, la pantalla con datos.](figure/uiux-6-states-order "Las preguntas que deciden qué estado se muestra, en orden.")

El parcial es el que más se olvida. Aparece cuando la lista llegó y el total del mes no, o cuando confirmas cinco pedidos juntos y dos no se pueden confirmar. La regla es mostrar lo que sí llegó y decir qué falta en el lugar donde falta. Borrar toda la pantalla porque falló un total castiga a quien solo quería la lista.

**Paso 2. El vacío dice por qué está vacío**

Hay tres vacíos, y cada uno pide su propio texto:

- **La primera vez.** Todavía no existe ningún pedido. Di qué va a aparecer aquí y ofrece el botón para crear el primero.
- **Por un filtro.** Hay pedidos, pero ninguno cumple lo que se pidió. Repite los filtros activos y ofrece quitarlos.
- **Porque ya se hizo todo.** Es la lista de pedidos por confirmar cuando no queda ninguno. Es una buena noticia, así que dilo. Aquí no hace falta un botón grande.

El error común es escribir un solo texto para los tres. Mira lo que pasa cuando el texto de la primera vez aparece por culpa de un filtro:

![Dos pantallas con los mismos filtros y ninguna fila. La primera dice que aún no hay pedidos y ofrece crear uno. La segunda dice que ningún pedido cumple los filtros, los nombra y ofrece quitarlos.](figure/uiux-6-states-empty "El mismo resultado vacío, explicado mal y bien.")

El artículo de Nielsen Norman Group sobre [estados vacíos](https://www.nngroup.com/articles/empty-state-interface-design/) llega a lo mismo: un espacio en blanco hace dudar de si el sistema funciona, y conviene dar un camino directo a la tarea que lo llena.

En Laravel esto es una pieza pequeña que usan todas las pantallas. El título es obligatorio. La explicación y la acción son opcionales:

\`\`\`blade
{{-- resources/views/components/ui/empty-state.blade.php --}}
@props(['title'])

<div {{ $attributes->class(['border border-border bg-surface p-6 text-center']) }}>
    <h2 class="text-lg font-semibold text-text">{{ $title }}</h2>

    @if ($slot->hasActualContent())
        <p class="mt-2 text-text-muted">{{ $slot }}</p>
    @endif

    @isset($action)
        <div class="mt-4">{{ $action }}</div>
    @endisset
</div>
\`\`\`

La pieza no sabe de pedidos ni de filtros. La página sí, y es la que elige el texto:

\`\`\`blade
{{-- resources/views/orders/index.blade.php, below the filters --}}
@if ($orders->isEmpty() && request()->anyFilled(['status', 'q']))
    <x-ui.empty-state title="No orders match these filters">
        Try another status or another customer.
        <x-slot:action>
            <a href="{{ route('orders.index') }}">Clear filters</a>
        </x-slot:action>
    </x-ui.empty-state>
@elseif ($orders->isEmpty())
    <x-ui.empty-state title="No orders yet">
        Orders you create will show up here.
        <x-slot:action>
            <a href="{{ route('orders.create') }}">Create the first order</a>
        </x-slot:action>
    </x-ui.empty-state>
@endif
\`\`\`

La condición usa \`anyFilled\` porque un formulario de filtros envía todos sus campos, también los que quedaron en blanco. Preguntar solo si el parámetro existe daría por filtrada una lista que nadie filtró. Los filtros quedan fuera de la condición: tienen que seguir a la vista justo cuando no hay resultados.

**Paso 3. La carga se elige por lo que suele tardar**

Un indicador que aparece y desaparece en un parpadeo distrae sin informar. Uno que gira durante medio minuto sin decir cuánto falta hace pensar que se colgó. Por eso conviene medir primero cuánto tarda la pantalla con datos reales, y elegir después.

Los límites vienen de Nielsen Norman Group. [Hasta un segundo](https://www.nngroup.com/articles/response-times-3-important-limits/), la persona nota la espera pero no pierde el hilo. A los diez segundos se agota su atención. Su guía sobre [esqueletos](https://www.nngroup.com/articles/skeleton-screens/) reparte los indicadores con números parecidos.

![Cuatro escalones según la espera. Menos de un segundo, nada. Más de un segundo en una parte, un indicador junto a ella. Más de un segundo en la página entera, un esqueleto. Más de diez segundos, el avance y una forma de cancelar.](figure/uiux-6-states-loading "Cuanto más larga es la espera, más explica la pantalla.")

Un esqueleto son bloques grises con la forma de lo que viene. Sirve si ocupa el mismo espacio que el contenido. Si mide la mitad, todo salta hacia abajo cuando llegan los datos, y quien iba a pulsar un botón pulsa otro. Reserva el alto antes de cargar.

Esto vale para la primera carga. Cuando alguien cambia un filtro y ya hay filas en pantalla, déjalas donde están y pon el indicador junto al filtro. Cambiar una tabla llena por bloques grises le quita a la persona lo que estaba leyendo.

**Paso 4. El error conserva el trabajo y ofrece una salida**

Un buen error responde tres cosas: qué no se pudo hacer, qué pasó con lo que la persona tenía escrito y qué puede hacer ahora. El detalle de la excepción va al registro, donde lo lees tú.

![Dos versiones de un formulario que no se pudo guardar. La primera muestra un código técnico y los campos vacíos. La segunda conserva los campos, dice que el pedido no se guardó y ofrece reintentar.](figure/uiux-6-states-error "Un error que borra el trabajo y otro que lo conserva.")

En Blazor, los estados quedan escritos en el marcado, en el mismo orden de la primera figura:

\`\`\`razor
@* Components/Pages/Orders/OrdersPage.razor, below <OrderFilters> *@
@if (_state == ViewState.Loading)
{
    <MudSkeleton SkeletonType="SkeletonType.Rectangle" Height="320px" />
}
else if (_state == ViewState.Error)
{
    <MudAlert Severity="Severity.Error" role="alert">The orders could not be loaded. Your filters are still set.</MudAlert>
    <MudButton Variant="Variant.Filled" OnClick="LoadAsync">Try again</MudButton>
}
else if (_orders.Count == 0)
{
    <EmptyState Title="@(_hasFilters ? "No orders match these filters" : "No orders yet")" />
}
else
{
    <OrdersTable Orders="_orders" />
}
\`\`\`

Para acortar el ejemplo, \`EmptyState\` lleva solo el título. El botón para quitar los filtros va entre sus etiquetas. El código solo mueve la pantalla de un estado a otro:

\`\`\`csharp
private enum ViewState { Loading, Error, Ready }

private ViewState _state = ViewState.Loading;
private IReadOnlyList<OrderDto> _orders = [];

private async Task LoadAsync()
{
    // Rows already on screen stay there while they refresh
    if (_state != ViewState.Ready) _state = ViewState.Loading;
    try
    {
        _orders = await OrderService.ListAsync(_filter);
        _state = ViewState.Ready;
    }
    catch (Exception ex)
    {
        Logger.LogError(ex, "Orders could not be loaded");
        _state = ViewState.Error;
    }
}
\`\`\`

Un solo campo con tres valores evita combinaciones imposibles. Con dos variables, \`_isLoading\` y \`_hasError\`, tarde o temprano quedan las dos encendidas. La documentación de Blazor también pide [dibujar algo mientras los datos no han llegado](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/lifecycle), porque el componente se puede pintar antes de que termine la consulta.

**Paso 5. La respuesta aparece junto a la acción**

Cuando alguien pulsa Guardar está mirando el botón. Cambia ahí el texto a "Guardando…". Un aviso en la esquina opuesta se pierde, sobre todo en una pantalla grande o con zoom.

El segundo clic también se resuelve ahí. Este código cambia el texto, ignora el segundo envío y avisa a quien usa un lector de pantalla:

\`\`\`js
// resources/js/app.js: forms opt in with <form data-once>
const forms = document.querySelectorAll('form[data-once]')
const status = document.querySelector('[role=status]')

function setSending(form, sending) {
  const button = form.querySelector('[type=submit]')
  button.dataset.label ??= button.textContent
  button.textContent = sending ? 'Saving…' : button.dataset.label
  form.toggleAttribute('data-sending', sending)
  status.textContent = sending ? 'Saving, please wait' : ''
}

forms.forEach((form) => form.addEventListener('submit', (event) => {
  if (form.hasAttribute('data-sending')) return event.preventDefault()
  setSending(form, true)
}))

// The Back button can restore the page exactly as it was left
addEventListener('pageshow', () => forms.forEach((form) => setSending(form, false)))
\`\`\`

El mensaje va en un \`<div role="status"></div>\` vacío que vive en el layout. Tiene que estar en la página antes que el mensaje, como pide la [técnica ARIA22 del W3C](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22). Si creas el elemento y el texto a la vez, es posible que el lector no diga nada. En MudBlazor, el contenedor de los avisos de \`Snackbar\` trae ese rol desde la versión 9.13. En una anterior, escribe \`<MudSnackbarProvider role="status" />\`.

Ignorar el segundo clic mejora la pantalla, pero no protege los datos. La misma persona puede tener dos pestañas abiertas, o el JavaScript puede no haber cargado. La protección está en el servidor, y la expliqué en [el artículo sobre dos aprobaciones casi simultáneas](#blog/article/la-ai-propone-una-transaccion-decide).

**Paso 6. Confirmar o deshacer, según cuánto cueste revertir**

Una pregunta de confirmación funciona mientras sea rara. Si aparece a cada rato, la mano aprende a pulsar Aceptar antes de que los ojos lean, y el día que importa tampoco se lee. Nielsen Norman Group [recomienda guardarla](https://www.nngroup.com/articles/confirmation-dialog/) para acciones con consecuencias serias, y hacer todo lo posible por ofrecer deshacer.

![Cuadrícula con la frecuencia de la acción y lo difícil que es revertirla. Fácil y poco frecuente: se hace y se avisa. Fácil y frecuente: se hace y se ofrece deshacer. Difícil y poco frecuente: se confirma. Difícil y frecuente: se cambia para que se pueda revertir.](figure/uiux-6-states-undo "Esquema conceptual para elegir entre confirmar y deshacer.")

Quitar una línea de un pedido en borrador se revierte fácil: quítala y muestra "Línea quitada. Deshacer". Deja ese aviso hasta la siguiente acción, porque unos pocos segundos no alcanzan para quien lee despacio o llega con el teclado. Cancelar un pedido confirmado, que avisa al cliente, sí merece la pregunta.

Marcar un pedido como enviado, la acción de la lección 1, se hace todos los días y un error sale caro. Una pregunta no ayudaría, porque nadie la leería. Hazla reversible: deja el pedido a la vista, con "Enviado. Deshacer".

Cuando preguntes, el botón dice lo que va a pasar. Con los pedidos el problema se ve muy claro, porque "Cancelar" puede significar dos cosas opuestas:

![Dos diálogos para cancelar un pedido. El primero pregunta si está seguro, con los botones Cancelar y Aceptar. El segundo nombra el pedido y la consecuencia, con los botones Conservar el pedido y Cancelar el pedido.](figure/uiux-6-states-confirm "Los botones del segundo diálogo se entienden sin leer la pregunta.")

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Preguntar primero si ya hay respuesta y después si hay filas | Mostrar "no hay pedidos" mientras la consulta sigue en camino |
| Nombrar los filtros activos y ofrecer quitarlos | Invitar a crear el primer pedido cuando el filtro esconde los que hay |
| Reservar el espacio de lo que viene | Dejar que el contenido empuje los botones al llegar |
| Decir qué no se pudo hacer y ofrecer reintentar | Mostrar el texto de la excepción |
| Conservar lo escrito cuando falla el guardado | Volver al formulario vacío |
| Ofrecer deshacer en lo que se revierte fácil | Pedir confirmación para todo |
| Poner en el botón la acción: "Cancelar el pedido" | Usar "Sí", "No" o "Aceptar" |

**Ejercicio**

Esta es la pantalla de productos de la misma aplicación, descrita tal como se comporta hoy:

- Al abrirla queda en blanco unos tres segundos y después aparece la tabla.
- Si la búsqueda no encuentra nada, dice "Sin datos".
- Si el servidor falla, sale "Error 500" en una esquina y se borra a los tres segundos.
- El botón Desactivar pregunta "¿Está seguro?", con Sí y No. Un producto desactivado se puede volver a activar desde la misma lista.

Escribe qué muestra en cada uno de los cinco estados, con el texto exacto y el botón que lo acompaña. Después decide qué haces con la pregunta de Desactivar. Te tomará unos quince minutos.

**Una solución posible**

- **Cargando:** un esqueleto con el alto de la tabla. Son tres segundos en la página entera, así que cae entre uno y diez.
- **Vacío por búsqueda:** "Ningún producto coincide con «teclado»", con el botón Borrar la búsqueda. Repetir la palabra permite ver un error de tecleo.
- **Vacío por primera vez:** "Todavía no hay productos. Los que agregues aparecerán aquí", con el botón Agregar un producto.
- **Error:** "No pudimos cargar los productos", en el lugar de la tabla, con Reintentar. Se queda hasta que la persona actúa, y la búsqueda sigue escrita.
- **Parcial:** si llegan los productos y no las existencias, la tabla se muestra con "No disponible" en esa columna y un aviso arriba con Reintentar.
- **Con datos:** la tabla de siempre.

La pregunta de Desactivar se quita. La acción se revierte con un clic, así que el producto se desactiva y junto a la fila aparece "Desactivado. Deshacer". Si desactivar un producto cancelara los pedidos que lo incluyen, la respuesta cambiaría: habría una consecuencia difícil de revertir y la confirmación tendría que nombrarla.

**Repaso**

- ¿Puedo provocar cada uno de los cinco estados en mi máquina y verlos?
- Si la lista está vacía, ¿la pantalla dice por qué?
- ¿Algo cambia de lugar cuando llegan los datos?
- Después de un error, ¿sigue ahí lo que la persona escribió?
- ¿Qué pasa si pulso Guardar dos veces, en la pantalla y en el servidor?
- ¿Cada confirmación protege de algo difícil de revertir?

En la [lección 7](#blog/article/curso-uiux-7-navegacion) salimos de la pantalla y vemos cómo se llega a ella: el menú, las pestañas y cómo saber dónde estás.`,
  contentEn: `By the end of this lesson you will be able to take any screen and decide what it shows at each moment: while it loads, when it fails, when there is nothing, when only part of it arrives and when everything went well. You will also know what to do with the save button while it saves, and when a confirmation question protects anyone.

In [lesson 5](#blog/article/curso-uiux-5-tablas) you put a table with a lot of data in order. Here we look at what happens to that same table when the data is missing.

**The problem: a blank table that means four things**

When you build a list, you test it with data. It looks fine and you move on. Then someone opens it and finds the table headings with nothing below them.

That person cannot tell what is going on. Maybe the orders are still on their way. Maybe the server failed. Maybe there are no orders, or there are and yesterday's filter is hiding them. Those are four different situations, and each one calls for something different: wait, try again, create the first one or clear the filter.

What people usually do is reload the page. If the filter is still in the address, they see the same thing again and believe the orders are gone.

**Step 1. Write the five states before you draw the good one**

Every screen that asks for data has five states: loading, error, empty, partial and with data. Before you build the layout, write one sentence for each. If you do not know what to say in one of them, a decision is still missing, and it is better to find out now than on the day of the first error.

The order of the questions matters. If you check for rows first, a list that has not arrived yet looks empty, and for a moment the screen says "no orders" when that is not true.

![Four questions in order. If there is no answer yet, show loading. If everything failed, the error. If there are no rows, the empty state. If a part is missing, what arrived plus a notice. If none applies, the screen with data.](figure/uiux-6-states-order "The questions that decide which state to show, in order.")

Partial is the one people forget most. It happens when the list arrived and the monthly total did not, or when you confirm five orders at once and two of them cannot be confirmed. The rule is to show what did arrive and say what is missing in the place where it is missing. Wiping the whole screen because one total failed punishes the person who only wanted the list.

**Step 2. The empty state says why it is empty**

There are three kinds of empty, and each one needs its own text:

- **The first time.** No order exists yet. Say what will show up here and offer the button that creates the first one.
- **Because of a filter.** There are orders, but none of them match. Repeat the active filters and offer to clear them.
- **Because everything is done.** This is the list of orders to confirm when none are left. It is good news, so say so. You do not need a big button here.

The common mistake is to write one text for all three. Look at what happens when the first-time text shows up because of a filter:

![Two screens with the same filters and no rows. The first says there are no orders yet and offers to create one. The second says no order matches the filters, names them and offers to clear them.](figure/uiux-6-states-empty "The same empty result, explained badly and well.")

The Nielsen Norman Group article on [empty states](https://www.nngroup.com/articles/empty-state-interface-design/) lands in the same place: a blank space makes people doubt that the system works, and it helps to give a direct path to the task that fills it.

In Laravel this is one small piece that every screen uses. The title is required. The explanation and the action are optional:

\`\`\`blade
{{-- resources/views/components/ui/empty-state.blade.php --}}
@props(['title'])

<div {{ $attributes->class(['border border-border bg-surface p-6 text-center']) }}>
    <h2 class="text-lg font-semibold text-text">{{ $title }}</h2>

    @if ($slot->hasActualContent())
        <p class="mt-2 text-text-muted">{{ $slot }}</p>
    @endif

    @isset($action)
        <div class="mt-4">{{ $action }}</div>
    @endisset
</div>
\`\`\`

The piece knows nothing about orders or filters. The page does, so the page picks the text:

\`\`\`blade
{{-- resources/views/orders/index.blade.php, below the filters --}}
@if ($orders->isEmpty() && request()->anyFilled(['status', 'q']))
    <x-ui.empty-state title="No orders match these filters">
        Try another status or another customer.
        <x-slot:action>
            <a href="{{ route('orders.index') }}">Clear filters</a>
        </x-slot:action>
    </x-ui.empty-state>
@elseif ($orders->isEmpty())
    <x-ui.empty-state title="No orders yet">
        Orders you create will show up here.
        <x-slot:action>
            <a href="{{ route('orders.create') }}">Create the first order</a>
        </x-slot:action>
    </x-ui.empty-state>
@endif
\`\`\`

The condition uses \`anyFilled\` because a filter form sends all its fields, including the ones left blank. Checking only that the parameter exists would treat a list nobody filtered as filtered. The filters stay outside the condition: they have to remain visible precisely when there are no results.

**Step 3. Choose the loading state by how long it usually takes**

An indicator that flashes on and off distracts people and tells them nothing. One that spins for half a minute without saying how much is left makes them think it is stuck. So measure how long the screen takes with real data first, and choose after that.

The limits come from Nielsen Norman Group. [Up to one second](https://www.nngroup.com/articles/response-times-3-important-limits/), people notice the wait but keep their train of thought. At ten seconds their attention runs out. The same group's guide to [skeleton screens](https://www.nngroup.com/articles/skeleton-screens/) splits the indicators along similar numbers.

![Four rungs by length of the wait. Under one second, nothing. Over one second in one part, an indicator beside it. Over one second for the whole page, a skeleton. Over ten seconds, the progress and a way to cancel.](figure/uiux-6-states-loading "The longer the wait, the more the screen explains.")

A skeleton is a set of gray blocks in the shape of what is coming. It helps if it takes up the same space as the content. If it is half as tall, everything jumps down when the data arrives, and someone about to press one button presses another. Reserve the height before you load.

This is for the first load. When someone changes a filter and there are already rows on screen, leave them where they are and put the indicator next to the filter. Swapping a full table for gray blocks takes away what the person was reading.

**Step 4. The error keeps the work and offers a way out**

A good error answers three things: what could not be done, what happened to what the person had typed, and what they can do now. The details of the exception go to the log, where you are the one reading them.

![Two versions of a form that could not be saved. The first shows a technical code and empty fields. The second keeps the fields, says the order was not saved and offers to try again.](figure/uiux-6-states-error "An error that wipes the work and one that keeps it.")

In Blazor, the states are written out in the markup, in the same order as the first figure:

\`\`\`razor
@* Components/Pages/Orders/OrdersPage.razor, below <OrderFilters> *@
@if (_state == ViewState.Loading)
{
    <MudSkeleton SkeletonType="SkeletonType.Rectangle" Height="320px" />
}
else if (_state == ViewState.Error)
{
    <MudAlert Severity="Severity.Error" role="alert">The orders could not be loaded. Your filters are still set.</MudAlert>
    <MudButton Variant="Variant.Filled" OnClick="LoadAsync">Try again</MudButton>
}
else if (_orders.Count == 0)
{
    <EmptyState Title="@(_hasFilters ? "No orders match these filters" : "No orders yet")" />
}
else
{
    <OrdersTable Orders="_orders" />
}
\`\`\`

To keep the example short, \`EmptyState\` only has its title. The button that clears the filters goes between its tags. The code only moves the screen from one state to another:

\`\`\`csharp
private enum ViewState { Loading, Error, Ready }

private ViewState _state = ViewState.Loading;
private IReadOnlyList<OrderDto> _orders = [];

private async Task LoadAsync()
{
    // Rows already on screen stay there while they refresh
    if (_state != ViewState.Ready) _state = ViewState.Loading;
    try
    {
        _orders = await OrderService.ListAsync(_filter);
        _state = ViewState.Ready;
    }
    catch (Exception ex)
    {
        Logger.LogError(ex, "Orders could not be loaded");
        _state = ViewState.Error;
    }
}
\`\`\`

A single field with three values rules out impossible combinations. With two variables, \`_isLoading\` and \`_hasError\`, sooner or later both end up on. The Blazor documentation also asks you to [render something while the data has not arrived](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/lifecycle), because the component can be drawn before the query finishes.

**Step 5. The response appears next to the action**

When someone presses Save, they are looking at the button. Change its text to "Saving…" right there. A notice in the opposite corner gets missed, especially on a large screen or with zoom.

The second click is handled there too. This code changes the text, ignores the second submit and tells people who use a screen reader:

\`\`\`js
// resources/js/app.js: forms opt in with <form data-once>
const forms = document.querySelectorAll('form[data-once]')
const status = document.querySelector('[role=status]')

function setSending(form, sending) {
  const button = form.querySelector('[type=submit]')
  button.dataset.label ??= button.textContent
  button.textContent = sending ? 'Saving…' : button.dataset.label
  form.toggleAttribute('data-sending', sending)
  status.textContent = sending ? 'Saving, please wait' : ''
}

forms.forEach((form) => form.addEventListener('submit', (event) => {
  if (form.hasAttribute('data-sending')) return event.preventDefault()
  setSending(form, true)
}))

// The Back button can restore the page exactly as it was left
addEventListener('pageshow', () => forms.forEach((form) => setSending(form, false)))
\`\`\`

The message goes into an empty \`<div role="status"></div>\` that lives in the layout. It has to be on the page before the message, as [W3C technique ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22) asks. If you create the element and the text at the same time, the screen reader may say nothing. In MudBlazor, the container for \`Snackbar\` notices has that role since version 9.13. In an earlier one, write \`<MudSnackbarProvider role="status" />\`.

Ignoring the second click improves the screen, but it does not protect the data. The same person can have two tabs open, or the JavaScript may not have loaded. The protection is on the server, and I explained it in [the article about two approvals at almost the same time](#blog/article/la-ai-propone-una-transaccion-decide).

**Step 6. Confirm or undo, depending on how hard it is to reverse**

A confirmation question works as long as it is rare. If it keeps showing up, the hand learns to press OK before the eyes read, and nobody reads it on the day it matters either. Nielsen Norman Group [recommends keeping it](https://www.nngroup.com/articles/confirmation-dialog/) for actions with serious consequences, and doing your best to offer undo.

![A grid with how often the action happens and how hard it is to reverse. Easy and rare: do it and say so. Easy and frequent: do it and offer undo. Hard and rare: confirm. Hard and frequent: change it so it can be reversed.](figure/uiux-6-states-undo "Conceptual sketch for choosing between confirm and undo.")

Removing a line from a draft order is easy to reverse: remove it and show "Line removed. Undo". Leave that notice up until the next action, because a few seconds are not enough for someone who reads slowly or gets there with the keyboard. Canceling a confirmed order, which notifies the customer, does deserve the question.

Marking an order as shipped, the action from lesson 1, happens every day and a mistake is expensive. A question would not help, because nobody would read it. Make it reversible: leave the order in view, with "Shipped. Undo".

When you do ask, the button says what is going to happen. Orders make the problem very clear, because "Cancel" can mean two opposite things:

![Two dialogs for canceling an order. The first asks are you sure, with the buttons Cancel and OK. The second names the order and the consequence, with the buttons Keep the order and Cancel the order.](figure/uiux-6-states-confirm "The buttons in the second dialog make sense without reading the question.")

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Ask first whether there is an answer, then whether there are rows | Show "no orders" while the query is still on its way |
| Name the active filters and offer to clear them | Invite people to create the first order when the filter is hiding the others |
| Reserve the space for what is coming | Let the content push the buttons down when it arrives |
| Say what could not be done and offer to try again | Show the text of the exception |
| Keep what was typed when saving fails | Go back to an empty form |
| Offer undo for what is easy to reverse | Ask for confirmation on everything |
| Put the action on the button: "Cancel the order" | Use "Yes", "No" or "OK" |

**Exercise**

This is the products screen of the same application, described as it behaves today:

- When you open it, it stays blank for about three seconds and then the table appears.
- If the search finds nothing, it says "No data".
- If the server fails, "Error 500" shows up in a corner and goes away after three seconds.
- The Deactivate button asks "Are you sure?", with Yes and No. A deactivated product can be activated again from the same list.

Write what it shows in each of the five states, with the exact text and the button that goes with it. Then decide what to do with the Deactivate question. It takes about fifteen minutes.

**One possible solution**

- **Loading:** a skeleton as tall as the table. It is three seconds for the whole page, so it falls between one and ten.
- **Empty because of the search:** "No products match 'keyboard'", with a Clear search button. Repeating the word lets people spot a typo.
- **Empty the first time:** "No products yet. The ones you add will show up here", with an Add a product button.
- **Error:** "We could not load the products", where the table would be, with Try again. It stays until the person acts, and the search is still typed in.
- **Partial:** if the products arrive and the stock does not, the table shows "Not available" in that column and a notice above it with Try again.
- **With data:** the usual table.

The Deactivate question goes away. The action is reversed with one click, so the product is deactivated and "Deactivated. Undo" appears next to the row. If deactivating a product also canceled the orders that include it, the answer would change: there would be a consequence that is hard to reverse, and the confirmation would have to name it.

**Review**

- Can I trigger each of the five states on my machine and look at them?
- If the list is empty, does the screen say why?
- Does anything move when the data arrives?
- After an error, is what the person typed still there?
- What happens if I press Save twice, on the screen and on the server?
- Does every confirmation protect from something that is hard to reverse?

In [lesson 7](#blog/article/curso-uiux-7-navegacion) we step outside the screen and look at how people get to it: the menu, the tabs and how to know where you are.`,
}
