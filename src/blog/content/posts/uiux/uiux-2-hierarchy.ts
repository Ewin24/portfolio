import type { BlogPost } from '../../../types'

export const uiux2Hierarchy: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-2-hierarchy',
  slug: 'curso-uiux-2-jerarquia',
  series: 'UI/UX for Developers',
  seriesOrder: 2,
  title: 'UI/UX, lección 2: cómo lograr que lo importante se vea primero',
  titleEn: 'UI/UX, Lesson 2: How to Make the Important Things Show First',
  date: '2026-12-15',
  tags: ['UI/UX', 'jerarquía visual', 'espaciado', 'Tailwind CSS', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Tomas la pantalla de detalle de un pedido donde todo pesa lo mismo y la ordenas con una decisión a la vez: tamaño, peso, posición y espacio. Al final tienes una escala de espacios corta, una sola acción principal y una prueba que se hace entrecerrando los ojos.',
  excerptEn:
    'You take an order detail screen where everything weighs the same and put it in order one decision at a time: size, weight, position and space. You end up with a short spacing scale, a single main action and a test you do by squinting.',
  content: `Al terminar esta lección vas a poder tomar una pantalla donde todo se ve igual de importante y hacer que se entienda de un vistazo. Lo vas a lograr con cuatro decisiones: qué tamaño tiene cada cosa, cuánto pesa, dónde va y cuánto espacio la separa de lo demás.

En la [lección 1](#blog/article/curso-uiux-1-tarea) partiste de la tarea de una persona para saber qué necesita la pantalla. Aquí tomas ese material y lo ordenas para el ojo. No hace falta saber dibujar.

**El problema: todo pesa lo mismo**

Vas a trabajar con el detalle de un pedido. La tarea es esta: alguien del equipo de pedidos abre el 1042, comprueba que está confirmado, mira qué lleva y lo marca como enviado. Esta es la pantalla que suele salir primero:

\`\`\`blade
<x-layouts.app :title="'Order '.$order->id">
  <div class="grid gap-3 font-bold">
    <div class="border p-3">Order: {{ $order->id }}</div>
    <div class="border p-3">Customer: {{ $order->customer->name }}</div>
    <div class="border p-3">Created: {{ $order->created_at->format('Y-m-d') }}</div>
    <div class="border p-3">Notes: {{ $order->notes }}</div>
    <x-orders.lines-table :lines="$order->lines" />
    <div class="border p-3">Total: {{ number_format($order->total, 2) }}</div>
    <div class="border p-3">Status: {{ $order->status }}</div>
  </div>
  <x-ui.button variant="primary">Print</x-ui.button>
  <x-ui.button variant="primary">Duplicate</x-ui.button>
  <x-ui.button variant="primary">Cancel order</x-ui.button>
  <x-ui.button variant="primary">Mark as shipped</x-ui.button>
</x-layouts.app>
\`\`\`

El código funciona y los datos están todos. Van en el orden en que aparecieron en el modelo, cada uno en su caja, todos en negrita y con cuatro botones iguales al final. Quien la abre tiene que leerla entera para encontrar dos datos y un botón.

**Primero, escribe el orden de lectura**

Antes de tocar una clase, anota qué debe ver la persona primero, segundo y tercero. Sale de la tarea, así que no es cuestión de gusto. Para este pedido:

1. Qué pedido es y en qué estado está, junto con el botón para enviarlo.
2. Qué lleva y cuánto suma.
3. Lo demás: notas, fecha de creación, imprimir, duplicar, cancelar.

A ese orden se le llama jerarquía visual. Tienes tres herramientas para construirlo: tamaño, peso y posición. Aplícalas de una en una, porque si cambias las tres a la vez no sabrás cuál resolvió el problema.

**Paso 1. Tamaño: lo primero es lo más grande**

Lo grande se ve antes. Sube el número del pedido y deja lo demás como estaba.

![Dos versiones del detalle del pedido 1042. En la primera, los cinco datos tienen el mismo tamaño. En la segunda, el número del pedido es claramente mayor que el resto.](figure/uiux-2-hierarchy-size "Solo cambia el tamaño. Esquema conceptual.")

El error que viene ahora es agrandar también el cliente, el estado y el total, porque todos importan. Con cuatro cosas grandes vuelves al principio. Nielsen Norman Group recomienda [no pasar de tres tamaños](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/): pequeño, mediano y grande. Empieza con uno grande por pantalla.

**Paso 2. Peso: resalta el dato y baja la etiqueta**

El peso es cuánta tinta tiene algo: negrita contra normal, texto oscuro contra gris, botón relleno contra botón con borde. La negrita solo se nota si lo de al lado no la lleva.

La persona busca "Ana Ruiz". La palabra "Cliente" solo le dice qué está leyendo, y después de unos días ya ni la mira. Por eso la etiqueta va más suave que el dato. Hay una excepción: en un formulario vacío la etiqueta es lo único que hay para leer, y ahí sí debe verse bien.

![Dos versiones del mismo pedido con el título ya grande. En la primera, etiquetas y datos van en negrita y los cuatro botones están rellenos. En la segunda, las etiquetas son grises y solo el botón Marcar como enviado está relleno.](figure/uiux-2-hierarchy-weight "Solo cambia el peso, en los datos y en los botones. Esquema conceptual.")

**Paso 3. Una acción principal por pantalla**

Los botones siguen la misma regla. Uno relleno dice "esto es lo que viniste a hacer". Cuatro rellenos obligan a leer los cuatro. La guía del [sistema de diseño de GOV.UK](https://design-system.service.gov.uk/components/button/) lo explica así: más de una acción principal le quita fuerza a cada una y hace más difícil saber qué sigue.

Deja relleno el botón de la tarea y pasa los otros a \`secondary\`. "Cancelar pedido" también va ahí, aunque sea delicado. El rojo se lo pones al botón del diálogo que pide confirmar, donde la persona ya está decidiendo.

¿Y si dos acciones parecen igual de importantes? Mira el estado del pedido. Un borrador pide "Confirmar" y uno confirmado pide "Marcar como enviado". Casi siempre la acción principal cambia con el estado, y cada momento tiene una sola. Hay pantallas sin ninguna, como un reporte de solo lectura, y no necesitan que les inventes una. Y hay listas de trabajo, como la de envíos de la lección 1, donde la misma acción se repite en cada pedido. Ahí cada pedido es un bloque aparte, con su único botón relleno.

**Paso 4. Posición: lo que decide va arriba**

En un idioma que se lee de izquierda a derecha, la vista suele empezar arriba a la izquierda. Ahí va lo que identifica la pantalla. El estado va pegado al número porque los dos se leen juntos, y la acción va en la misma franja, para que nadie tenga que desplazarse hasta encontrarla.

![Dos versiones del pedido con los mismos elementos y tamaños. En la primera, el estado y el botón están al final, después de las notas y las líneas. En la segunda, el estado está bajo el título, el botón al lado y las notas al final.](figure/uiux-2-hierarchy-position "Solo cambia el lugar de cada cosa. Esquema conceptual.")

En un formulario cambia: la persona llena de arriba abajo y termina abajo, así que el botón va después del último campo.

**Paso 5. Espacio: pocas medidas y siempre las mismas**

Si cada margen se decide a ojo, terminas con 13, 15 y 18 píxeles en la misma pantalla. Nadie sabría decir qué está mal, pero se ve desordenado. Elige una escala corta y no uses nada que esté fuera de ella. Cuatro pasos alcanzan para empezar:

![Cuatro barras, de la más corta a la más larga. 4 píxeles entre una etiqueta y su dato, 8 entre elementos de una lista, 16 entre bloques de un mismo grupo y 32 entre grupos distintos.](figure/uiux-2-hierarchy-scale "Una escala de partida. Los valores son una elección de esta lección.")

Cada paso es el doble del anterior, y por eso la diferencia se nota. En Tailwind CSS 4 y en MudBlazor la unidad de espacio mide 4 píxeles, de modo que son \`1\`, \`2\`, \`4\` y \`8\` en los dos. Otros sistemas usan más pasos: [el de GOV.UK](https://design-system.service.gov.uk/styles/spacing/) tiene diez. Importa más que la lista sea cerrada que los números exactos.

La regla para elegir el paso es una: lo que va junto queda más cerca que lo que no. La distancia entre "Notas" y su texto tiene que ser menor que la distancia entre ese texto y lo siguiente. Si las dos son iguales, la etiqueta queda flotando y puede ser de cualquiera.

Con las cuatro decisiones, la pantalla queda así:

\`\`\`blade
<header class="flex flex-wrap items-start justify-between gap-4">
  <div>
    <h1 class="text-2xl font-bold">Order {{ $order->id }}</h1>
    <p class="mt-1 mb-2">{{ $order->customer->name }}</p>
    <x-orders.status-badge :status="$order->status" />
  </div>
  <x-ui.button variant="primary">Mark as shipped</x-ui.button>
</header>
<section class="mt-8">
  <x-orders.lines-table :lines="$order->lines" />
  <p class="mt-2 text-right text-xl font-bold">Total {{ number_format($order->total, 2) }}</p>
</section>
<dl class="mt-8 grid gap-4">
  <div>
    <dt class="text-sm text-text-muted">Notes</dt>
    <dd class="mt-1">{{ $order->notes }}</dd>
  </div>
</dl>
\`\`\`

Para acortar el código faltan la fecha de creación y los otros tres botones. Van al final: la fecha junto a las notas, y los botones en \`secondary\`.

**Paso 6. Agrupa con espacio antes que con cajas**

Cuando algo se ve revuelto, el impulso es ponerle un borde a cada grupo. Cada borde es otra línea que el ojo tiene que procesar. Prueba primero quitando las cajas y separando más los grupos.

![Dos versiones de los datos del pedido. En la primera, cliente, envío y notas están cada uno en una caja con borde y a la misma distancia. En la segunda no hay cajas y los tres grupos se separan con espacio en blanco.](figure/uiux-2-hierarchy-space "Los mismos tres grupos, con cajas y con espacio. Esquema conceptual.")

Un borde agrupa con mucha fuerza, incluso más que la cercanía. Por eso [conviene guardarlo](https://www.nngroup.com/articles/common-region/) para cuando el espacio no alcanza. Estas preguntas te dicen cuándo:

![Tres preguntas en orden. Si basta con separar más, solo espacio. Si son filas parecidas y juntas, una línea fina. Si el bloque se abre, se mueve o se elige entero, una caja. Si nada aplica, se revisa el grupo.](figure/uiux-2-hierarchy-decision "Qué usar para separar dos cosas, de menos a más.")

**Paso 7. Alinea todo a pocos bordes**

Traza con la mente una línea vertical en cada punto donde empieza un texto. En una pantalla ordenada salen dos o tres. Si salen siete, el ojo salta en cada renglón. Haz que título, tabla y notas arranquen en la misma línea, y que los importes terminen en la misma línea a la derecha. El centrado déjalo para mensajes cortos y solos, como una lista vacía. En una columna de datos, cada renglón centrado empieza en un sitio distinto.

**Paso 8. Densidad: cuánto cabe para quien la usa todo el día**

Quien entra una vez al mes agradece el aire. Quien compara pedidos toda la jornada prefiere ver más filas sin desplazarse. Para esa persona baja el relleno de las filas y deja igual el tamaño del texto y la separación entre grupos.

En MudBlazor es un parámetro, \`Dense\`. En la versión 8 el relleno vertical de cada celda pasa de 16 a 6 píxeles, y una fila de un renglón baja de unos 52 a unos 32:

\`\`\`razor
<MudStack Spacing="8">
    <MudStack Row="true" Wrap="Wrap.Wrap" Justify="Justify.SpaceBetween" Spacing="4">
        <MudText Typo="Typo.h5" HtmlTag="h1">Order @Order.Id</MudText>
        <MudButton Variant="Variant.Filled" Color="Color.Primary" OnClick="MarkAsShippedAsync">
            Mark as shipped
        </MudButton>
    </MudStack>
    <MudTable Items="Order.Lines" Dense="true" Elevation="0">
        <HeaderContent>
            <MudTh>Product</MudTh>
            <MudTh Style="text-align: right">Quantity</MudTh>
        </HeaderContent>
        <RowTemplate>
            <MudTd>@context.ProductName</MudTd>
            <MudTd Style="text-align: right">@context.Quantity</MudTd>
        </RowTemplate>
    </MudTable>
</MudStack>
\`\`\`

El límite está en lo que se pulsa. WCAG 2.2 pide, en el nivel AA, que cada objetivo mida [al menos 24 por 24 píxeles](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) o tenga suficiente espacio alrededor. Si tu tabla compacta lleva iconos de acción en cada fila, revisa eso primero.

**Paso 9. La prueba de entrecerrar los ojos**

Aléjate de la pantalla y entrecierra los ojos hasta que no puedas leer. Lo que todavía distingues es tu jerarquía real. En el pedido deberías ver una mancha grande arriba a la izquierda, un botón oscuro a la derecha y un bloque de líneas debajo. Compáralo con la lista que escribiste al principio. Si lo primero que resalta es el logo o un aviso viejo, baja su peso antes de subir el de lo demás.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Escribe el orden de lectura a partir de la tarea | Seguir el orden de las columnas de la base de datos |
| Deja un solo elemento grande | Agrandar todo lo que alguien pidió destacar |
| Baja el peso de las etiquetas | Poner en negrita la etiqueta y también el dato |
| Rellena solo el botón de la tarea | Rellenar todos los botones para que se vean |
| Usa los pasos de una escala corta | Ajustar cada margen a ojo |
| Separa grupos con espacio | Encerrar cada grupo en su caja |
| Compacta las filas y conserva el tamaño del texto | Achicar la letra para que quepan más filas |

**Ejercicio**

Esta es la ficha de un cliente. Quien la usa contesta el teléfono, confirma que habla con la persona correcta y casi siempre toma un pedido nuevo.

\`\`\`html
<div class="grid gap-3 font-bold">
  <div class="border p-3">Customer number: 381</div>
  <div class="border p-3">Created: 2024-03-02</div>
  <div class="border p-3">Name: Luis Paz</div>
  <div class="border p-3">Phone: 555 0142</div>
  <div class="border p-3">Last order: 1043, Shipped</div>
  <div class="border p-3">Address: 12 Harbor Street</div>
</div>
<button class="bg-brand text-surface">Delete</button>
<button class="bg-brand text-surface">Export</button>
<button class="bg-brand text-surface">Edit</button>
<button class="bg-brand text-surface">New order</button>
\`\`\`

En unos 15 minutos: escribe el orden de lectura, elige la acción principal, y reescribe el marcado con un solo texto grande y los cuatro pasos de la escala. Después haz la prueba de entrecerrar los ojos.

**Una solución posible**

El orden sale de la llamada. Primero el nombre y el teléfono, porque con ellos se confirma quién habla. Después el último pedido, que es lo que el cliente suele mencionar. Al final la dirección, la fecha y el número de cliente.

"Luis Paz" queda como \`h1\` con \`text-2xl font-bold\`, y el teléfono a 4 píxeles debajo, en texto normal. "New order" es el único botón relleno y va en la misma franja. "Edit" y "Export" pasan a \`secondary\`, al final. "Delete" también, separado de los otros dos, y con una confirmación que sí lleva rojo.

Las seis cajas desaparecen. Quedan tres grupos a 32 píxeles: identidad, último pedido y datos de la ficha. Dentro del último, cada etiqueta está a 4 píxeles de su dato y cada par a 16 del siguiente. Si pusiste el último pedido antes que el teléfono, también sirve, siempre que puedas explicarlo con la tarea.

**Repaso**

- ¿Puedo decir qué se lee primero, segundo y tercero, y por qué?
- ¿Hay un solo elemento grande y un solo botón relleno?
- ¿Cada etiqueta está más cerca de su dato que de lo siguiente?
- ¿Todos los espacios salen de la misma escala?
- ¿Qué bordes puedo quitar sin que se mezclen los grupos?
- ¿Qué sigo viendo cuando entrecierro los ojos?

Ya sabes qué va primero. En la [lección 3](#blog/article/curso-uiux-3-letra-color) eliges los tamaños de letra exactos y los colores, y mides que se puedan leer.`,
  contentEn: `By the end of this lesson you will be able to take a screen where everything looks equally important and make it readable at a glance. You will do it with four decisions: how big each thing is, how heavy it is, where it goes, and how much space separates it from the rest.

In [lesson 1](#blog/article/curso-uiux-1-tarea) you started from a person's task to find out what the screen needs. Here you take that material and put it in order for the eye. You do not need to know how to draw.

**The problem: everything weighs the same**

You will work on an order detail screen. The task is this: someone on the orders team opens order 1042, checks that it is confirmed, looks at what is in it and marks it as shipped. This is the screen that usually comes out first:

\`\`\`blade
<x-layouts.app :title="'Order '.$order->id">
  <div class="grid gap-3 font-bold">
    <div class="border p-3">Order: {{ $order->id }}</div>
    <div class="border p-3">Customer: {{ $order->customer->name }}</div>
    <div class="border p-3">Created: {{ $order->created_at->format('Y-m-d') }}</div>
    <div class="border p-3">Notes: {{ $order->notes }}</div>
    <x-orders.lines-table :lines="$order->lines" />
    <div class="border p-3">Total: {{ number_format($order->total, 2) }}</div>
    <div class="border p-3">Status: {{ $order->status }}</div>
  </div>
  <x-ui.button variant="primary">Print</x-ui.button>
  <x-ui.button variant="primary">Duplicate</x-ui.button>
  <x-ui.button variant="primary">Cancel order</x-ui.button>
  <x-ui.button variant="primary">Mark as shipped</x-ui.button>
</x-layouts.app>
\`\`\`

The code works and all the data is there. It follows the order of the model, each value sits in its own box, everything is bold, and four identical buttons close the page. Whoever opens it has to read all of it to find two values and one button.

**First, write down the reading order**

Before you touch a class, note what the person should see first, second and third. The answer comes from the task, so it is not a matter of taste. For this order:

1. Which order it is and what status it is in, along with the button to ship it.
2. What is in it and what it adds up to.
3. Everything else: notes, creation date, print, duplicate, cancel.

That order is called visual hierarchy. You have three tools to build it: size, weight and position. Apply them one at a time, because if you change all three at once you will not know which one fixed the problem.

**Step 1. Size: the first thing is the biggest**

Big things get seen sooner. Make the order number bigger and leave the rest alone.

![Two versions of the detail of order 1042. In the first, all five values have the same size. In the second, the order number is clearly larger than the rest.](figure/uiux-2-hierarchy-size "Only the size changes. Conceptual sketch.")

The mistake waiting for you here is to enlarge the customer, the status and the total too, because they all matter. With four big things you are back where you started. Nielsen Norman Group recommends [no more than three sizes](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/): small, medium and large. Start with one large element per screen.

**Step 2. Weight: bring up the value, tone down the label**

Weight is how much ink something has: bold against regular, dark text against gray, a filled button against an outlined one. Bold only shows when the thing next to it is not bold.

The person is looking for "Ana Ruiz". The word "Customer" only says what they are reading, and after a few days they stop looking at it. That is why the label is softer than the value. There is one exception: in an empty form the label is all there is to read, so there it has to be easy to see.

![Two versions of the same order with the title already large. In the first, labels and values are bold and all four buttons are filled. In the second, the labels are gray and only the Mark as shipped button is filled.](figure/uiux-2-hierarchy-weight "Only the weight changes, in the data and in the buttons. Conceptual sketch.")

**Step 3. One main action per screen**

Buttons follow the same rule. One filled button says "this is what you came to do". Four filled buttons force people to read all four. The [GOV.UK Design System](https://design-system.service.gov.uk/components/button/) puts it this way: having more than one main action reduces the impact of each and makes it harder to know what to do next.

Keep the button for the task filled and turn the others into \`secondary\`. "Cancel order" goes there too, even though it is a delicate action. Save the red for the button in the dialog that asks for confirmation, where the person is already deciding.

What if two actions look equally important? Check the status of the order. A draft asks for "Confirm" and a confirmed order asks for "Mark as shipped". The main action almost always changes with the status, and each moment has only one. Some screens have none, such as a read-only report, and you do not need to invent one for them. And there are work lists, such as the shipping one in lesson 1, where the same action repeats for every order. There, each order is a separate block with its only filled button.

**Step 4. Position: what decides goes at the top**

In a language that reads left to right, the eye tends to start at the top left. That is the place for whatever identifies the screen. The status sits right by the number because the two are read together, and the action goes in the same strip, so nobody has to scroll to find it.

![Two versions of the order with the same elements and sizes. In the first, the status and the button are at the end, after the notes and the lines. In the second, the status is under the title, the button is beside it and the notes are at the end.](figure/uiux-2-hierarchy-position "Only the place of each thing changes. Conceptual sketch.")

Forms are different: people fill them in from top to bottom and finish at the bottom, so the button goes after the last field.

**Step 5. Space: a few measures, always the same ones**

When every margin is decided by eye, you end up with 13, 15 and 18 pixels on the same screen. Nobody could tell you what is wrong, but it looks untidy. Pick a short scale and use nothing outside it. Four steps are enough to start:

![Four bars, from shortest to longest. 4 pixels between a label and its value, 8 between items in a list, 16 between blocks of one group and 32 between different groups.](figure/uiux-2-hierarchy-scale "A scale to start from. The values are a choice made for this lesson.")

Each step doubles the one before, which is why you can see the difference. In both Tailwind CSS 4 and MudBlazor the spacing unit is 4 pixels, so these are \`1\`, \`2\`, \`4\` and \`8\` in either one. Other systems use more steps: [the GOV.UK one](https://design-system.service.gov.uk/styles/spacing/) has ten. Having a closed list matters more than the exact numbers.

There is one rule for choosing the step: things that belong together sit closer than things that do not. The distance between "Notes" and its text has to be smaller than the distance between that text and whatever follows. If both are equal, the label floats and could belong to either.

With the four decisions made, the screen looks like this:

\`\`\`blade
<header class="flex flex-wrap items-start justify-between gap-4">
  <div>
    <h1 class="text-2xl font-bold">Order {{ $order->id }}</h1>
    <p class="mt-1 mb-2">{{ $order->customer->name }}</p>
    <x-orders.status-badge :status="$order->status" />
  </div>
  <x-ui.button variant="primary">Mark as shipped</x-ui.button>
</header>
<section class="mt-8">
  <x-orders.lines-table :lines="$order->lines" />
  <p class="mt-2 text-right text-xl font-bold">Total {{ number_format($order->total, 2) }}</p>
</section>
<dl class="mt-8 grid gap-4">
  <div>
    <dt class="text-sm text-text-muted">Notes</dt>
    <dd class="mt-1">{{ $order->notes }}</dd>
  </div>
</dl>
\`\`\`

To keep the code short, the creation date and the other three buttons are missing. They go at the end: the date beside the notes, and the buttons as \`secondary\`.

**Step 6. Group with space before you group with boxes**

When something looks jumbled, the impulse is to put a border around every group. Each border is one more line for the eye to process. Try removing the boxes first and moving the groups further apart.

![Two versions of the order data. In the first, customer, shipping and notes each sit in a bordered box, all at the same distance. In the second there are no boxes and white space separates the three groups.](figure/uiux-2-hierarchy-space "The same three groups, with boxes and with space. Conceptual sketch.")

A border groups very strongly, even more than closeness does. That is a reason to [save it](https://www.nngroup.com/articles/common-region/) for when space is not enough. These questions tell you when:

![Three questions in order. If moving things apart is enough, only space. If they are similar rows close together, a thin line. If the block opens, moves or is selected as a whole, a box. If none applies, the group is reviewed.](figure/uiux-2-hierarchy-decision "What to use to separate two things, from least to most.")

**Step 7. Align everything to a few edges**

In your mind, draw a vertical line at every point where a piece of text starts. A tidy screen gives you two or three. If you get seven, the eye jumps on every row. Make the title, the table and the notes start on the same line, and make the amounts end on the same line on the right. Keep centering for short messages that stand alone, like an empty list. In a column of data, each centered row starts in a different place.

**Step 8. Density: how much fits for someone who uses it all day**

Someone who comes in once a month appreciates the room. Someone who compares orders all day would rather see more rows without scrolling. For that person, reduce the padding of the rows and leave the text size and the gap between groups as they are.

In MudBlazor it is one parameter, \`Dense\`. In version 8 the vertical padding of each cell goes from 16 to 6 pixels, and a one-line row drops from about 52 to about 32:

\`\`\`razor
<MudStack Spacing="8">
    <MudStack Row="true" Wrap="Wrap.Wrap" Justify="Justify.SpaceBetween" Spacing="4">
        <MudText Typo="Typo.h5" HtmlTag="h1">Order @Order.Id</MudText>
        <MudButton Variant="Variant.Filled" Color="Color.Primary" OnClick="MarkAsShippedAsync">
            Mark as shipped
        </MudButton>
    </MudStack>
    <MudTable Items="Order.Lines" Dense="true" Elevation="0">
        <HeaderContent>
            <MudTh>Product</MudTh>
            <MudTh Style="text-align: right">Quantity</MudTh>
        </HeaderContent>
        <RowTemplate>
            <MudTd>@context.ProductName</MudTd>
            <MudTd Style="text-align: right">@context.Quantity</MudTd>
        </RowTemplate>
    </MudTable>
</MudStack>
\`\`\`

The limit is in what people click. At level AA, WCAG 2.2 asks for every target to measure [at least 24 by 24 pixels](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or to have enough space around it. If your compact table has action icons on each row, check those first.

**Step 9. The squint test**

Step back from the screen and squint until you can no longer read. Whatever you can still make out is your real hierarchy. On the order you should see one large shape at the top left, a dark button on the right and a block of lines below. Compare that with the list you wrote at the start. If the first thing that stands out is the logo or an old notice, reduce its weight before you raise anything else's.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Write the reading order from the task | Following the order of the database columns |
| Keep a single large element | Enlarging everything someone asked to highlight |
| Tone down the labels | Setting both the label and the value in bold |
| Fill only the button for the task | Filling every button so they all get noticed |
| Use the steps of a short scale | Adjusting each margin by eye |
| Separate groups with space | Putting every group in its own box |
| Tighten the rows and keep the text size | Shrinking the text to fit more rows |

**Exercise**

This is a customer record. The person using it answers the phone, confirms they are talking to the right person and almost always takes a new order.

\`\`\`html
<div class="grid gap-3 font-bold">
  <div class="border p-3">Customer number: 381</div>
  <div class="border p-3">Created: 2024-03-02</div>
  <div class="border p-3">Name: Luis Paz</div>
  <div class="border p-3">Phone: 555 0142</div>
  <div class="border p-3">Last order: 1043, Shipped</div>
  <div class="border p-3">Address: 12 Harbor Street</div>
</div>
<button class="bg-brand text-surface">Delete</button>
<button class="bg-brand text-surface">Export</button>
<button class="bg-brand text-surface">Edit</button>
<button class="bg-brand text-surface">New order</button>
\`\`\`

In about 15 minutes: write the reading order, choose the main action, and rewrite the markup with a single large text and the four steps of the scale. Then do the squint test.

**One possible solution**

The order comes from the phone call. First the name and the phone number, because they confirm who is talking. Then the last order, which is what the customer tends to bring up. At the end, the address, the date and the customer number.

"Luis Paz" becomes the \`h1\` with \`text-2xl font-bold\`, and the phone number goes 4 pixels below it in regular text. "New order" is the only filled button and shares that strip. "Edit" and "Export" become \`secondary\`, at the end. So does "Delete", set apart from the other two, with a confirmation that does use red.

The six boxes disappear. Three groups remain, 32 pixels apart: identity, last order and record details. Inside the last one, each label is 4 pixels from its value and each pair is 16 from the next. If you put the last order before the phone number, that works too, as long as you can explain it with the task.

**Review**

- Can I say what gets read first, second and third, and why?
- Is there a single large element and a single filled button?
- Is each label closer to its value than to whatever comes next?
- Does every gap come from the same scale?
- Which borders can I remove without the groups running together?
- What can I still see when I squint?

You now know what comes first. In [lesson 3](#blog/article/curso-uiux-3-letra-color) you choose the exact text sizes and the colors, and measure that people can read them.`,
  relatedIds: ['uiux-1-task', 'uiux-3-type-color', 'front-7-styles'],
}
