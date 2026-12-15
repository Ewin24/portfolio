import type { BlogPost } from '../../../types'

export const uiux1Task: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-1-task',
  slug: 'curso-uiux-1-tarea',
  series: 'UI/UX for Developers',
  seriesOrder: 1,
  title: 'UI/UX, lección 1: antes de dibujar la pantalla, averigua qué viene a hacer la persona',
  titleEn: 'UI/UX, Lesson 1: Before You Draw the Screen, Find Out What the Person Came to Do',
  date: '2026-12-15',
  tags: ['UI/UX', 'análisis de tareas', 'Laravel', 'Blade'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Primera lección de un curso de UI/UX para quien programa y nunca estudió diseño. Vas a ver la misma pantalla de pedidos hecha dos veces, una a partir de la tabla y otra a partir de la tarea, y el método para llegar a la segunda.',
  excerptEn:
    'First lesson of a UI/UX course for people who program and were never taught design. You will see the same orders screen made twice, once from the table and once from the task, and the method that gets you to the second one.',
  content: `Este curso es para ti si programas y nunca te enseñaron diseño. Sabes hacer que una pantalla funcione. Aquí vas a aprender a decidir qué va en ella, dónde y con qué palabras. Viene después del curso de front, que termina en [cómo partir una vista gigante](#blog/article/curso-front-8-vista-gigante), pero se puede leer solo. Los ejemplos usan una aplicación de pedidos inventada, con un poco de código en Laravel y en Blazor.

Al terminar esta lección vas a poder tomar una pantalla, decir para qué tarea existe y decidir qué se queda, qué se va y qué va primero. El curso completo son ocho lecciones:

- Lección 1: la tarea, que es esta.
- Lección 2: [la jerarquía](#blog/article/curso-uiux-2-jerarquia), o qué se ve primero.
- Lección 3: [la letra y el color](#blog/article/curso-uiux-3-letra-color).
- Lección 4: [los formularios](#blog/article/curso-uiux-4-formularios).
- Lección 5: [las tablas con muchos datos](#blog/article/curso-uiux-5-tablas).
- Lección 6: [los estados](#blog/article/curso-uiux-6-estados): cargando, vacío, error.
- Lección 7: [la navegación](#blog/article/curso-uiux-7-navegacion).
- Lección 8: [cómo revisar una pantalla](#blog/article/curso-uiux-8-revisar), por tu cuenta y con una persona.

**El problema: la pantalla que salió de la tabla**

Te piden la pantalla de pedidos. La tabla \`orders\` ya existe, así que recorres sus columnas:

\`\`\`blade
{{-- The screen that comes straight out of the table --}}
<h1>orders</h1>
<table>
    <tr>
        @foreach (array_keys($orders->first()->getAttributes()) as $column)
            <th>{{ $column }}</th>
        @endforeach
    </tr>
    @foreach ($orders as $order)
        <tr>
            @foreach ($order->getAttributes() as $value)
                <td>{{ $value }}</td>
            @endforeach
        </tr>
    @endforeach
</table>
\`\`\`

Casi nadie lo escribe tan literal, pero el resultado suele parecerse: una columna por campo, en el orden de la migración, y arriba los botones de crear, editar y borrar. Esa pantalla muestra bien lo que hay guardado. El trabajo de entenderlo le queda a quien la usa. Quien despacha tiene que convertir un número de cliente en un nombre, adivinar cuáles pedidos salen hoy y abrir cada uno para ver qué lleva.

![Dos pantallas de pedidos. La primera tiene botones de nuevo, editar y borrar y una tabla con id, número de cliente, código de estado y fecha. La segunda muestra los pedidos para enviar hoy, con nombre, dirección, productos y un botón que marca cada uno como enviado.](figure/uiux-1-task-from-table "Los mismos pedidos, dos puntos de partida. Esquema conceptual.")

La segunda pantalla usa los mismos datos. Cambió la pregunta de la que partió: qué tiene que hacer hoy esta persona. El resto de la lección es el camino para llegar a ella.

**Paso 1. Qué es la UI y qué es la UX**

La UI, la interfaz de usuario, es lo que la persona ve y toca: los textos, los botones, la tabla. La UX, la experiencia de usuario, es todo lo que le pasa mientras intenta lograr algo, también lo que ocurre fuera de la pantalla. Nielsen Norman Group [la define](https://www.nngroup.com/articles/definition-user-experience/) como todos los aspectos de la relación de una persona con la empresa, sus servicios y sus productos, y trata la interfaz como una parte de eso.

Un ejemplo. El botón «Marcar como enviado» tiene buen tamaño, se lee y dice lo que hace. Como UI está bien. Pero la dirección de entrega vive en otra pantalla, y quien despacha la copia en un papel antes de pulsarlo. La UX tiene un problema que no se arregla retocando el botón.

![Tabla que compara UI y UX al enviar un pedido. En la UI el botón se lee y nada falla a la vista. En la UX la dirección está en otra pantalla y se copia en un papel, algo que se descubre mirando a la persona trabajar.](figure/uiux-1-task-ui-ux "El mismo botón visto como UI y como UX. Esquema conceptual.")

Para encontrar ese papel hay que conocer la tarea. Por eso el curso empieza aquí, y los colores llegan en la lección 3.

**Paso 2. Quién, para qué, cada cuánto y con qué en la mano**

Antes de dibujar, contesta cuatro preguntas. Cada respuesta cambia algo de la pantalla:

- **Quién lo hace.** Piensa en una persona con un trabajo, no en un rol de la tabla de permisos. De ahí salen las palabras que entiende y lo que ya sabe.
- **Para qué.** El resultado que busca. «Ver pedidos» no le sirve a nadie por sí solo. «Que el camión salga completo» sí es un resultado.
- **Cada cuánto.** Lo que se repite muchas veces al día pide menos clics. Lo que se hace una vez al año pide más explicación, porque nadie se acuerda.
- **Con qué en la mano.** Un teléfono, una caja, una hoja impresa. Si va a copiar datos de una hoja, tus campos deberían ir en el orden de la hoja.

Escríbelo en una ficha corta y guárdala junto al código o en el ticket:

\`\`\`text
Screen:     ship today's orders
Who:        dispatch, one person per shift
What for:   the truck leaves with every order promised for today
How often:  every weekday morning, several orders in a row
In hand:    a box, and nothing to write on
Worst case: an order marked as shipped that is still on the shelf
\`\`\`

La última línea es fácil de olvidar: qué es lo peor que puede pasar si la persona se equivoca. La vas a usar en el paso 5. Y si no sabes llenar una línea, no la inventes. Escribe la duda, que en el paso 7 la resuelves.

**Paso 3. Escribe la tarea en una frase**

Junta las respuestas en una frase con el formato que usa [el manual de servicios de GOV.UK](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs), «necesito… para…»:

«Como persona de despacho, necesito saber qué pedidos salen hoy y dejarlos marcados como enviados, para que el camión no se vaya sin ninguno.»

El error típico es meter la solución en la frase: «necesito un filtro por estado». Un filtro es una forma de resolverlo, y quizá no la mejor. Si encuentras un componente en la frase, pregunta para qué y vuelve a escribirla. En este caso la respuesta es «para ver solo lo de hoy», y la pantalla puede abrir ya filtrada.

Cuando te salgan dos frases que no tienen que ver entre sí, tienes dos pantallas. Facturar y despachar usan el mismo pedido, pero las hace gente distinta, en momentos distintos.

**Paso 4. Parte la tarea en pasos y anota qué necesita cada uno**

Ahora escribe lo que la persona hace, en orden, incluidos los pasos que ocurren lejos de la pantalla. Esto tiene nombre, [análisis de tareas](https://www.nngroup.com/articles/task-analysis/), y en un equipo de diseño es un trabajo formal. Para una pantalla te basta con una lista de tres a seis pasos y, al lado de cada uno, los datos que pide.

![Cuatro pasos en columna: ver qué sale hoy, buscar la caja, revisar lo que lleva y marcar como enviado. Al lado de cada uno están los datos que necesita, por ejemplo productos, cantidades y dirección para revisar.](figure/uiux-1-task-steps "De los pasos salen los datos. Esquema conceptual.")

La dirección aparece porque un paso la pide. \`updated_at\` no la pide nadie, y por eso no está. También cambia la consulta, que ahora trae solo lo de la tarea y en el orden en que se va a trabajar:

\`\`\`php
// app/Http/Controllers/ShippingController.php
public function index(): View
{
    $orders = Order::query()
        ->with(['customer', 'lines.product'])
        ->where('status', 'Confirmed')
        ->whereDate('delivery_date', '<=', today())
        ->orderBy('delivery_date')
        ->get();

    return view('shipping.index', ['orders' => $orders]);
}
\`\`\`

El \`<=\` sale de la tarea. Si ayer quedó un pedido sin enviar, hoy tiene que ser el primero de la lista. Con \`=\` desaparecería, y nadie lo notaría hasta que llamara el cliente.

**Paso 5. Decide qué va delante y qué se queda fuera**

Tienes los datos de cada paso y unas cuantas columnas que sobran. Pasa cada dato por estas preguntas, en orden:

![Preguntas en orden para cada dato. Si un paso lo necesita siempre, a la vista. Si lo necesita a veces, a un clic. Si es de otra tarea, en la pantalla de esa tarea. Si nadie lo pide, fuera.](figure/uiux-1-task-data "Dónde va cada dato. Esquema conceptual.")

La regla de base es que lo que se usa con frecuencia esté a la vista desde el principio. También lo exige la [revelación progresiva](https://www.nngroup.com/articles/progressive-disclosure/), que es el nombre de la técnica de dejar lo secundario a un clic.

Con las acciones hace falta una segunda pregunta: qué cuesta equivocarse. Agregar una nota y marcar un pedido como enviado se hacen todos los días, pero una nota se corrige en un segundo. Un pedido marcado por error se queda en el estante y nadie lo busca.

![Cuadro con dos criterios, cada cuánto se hace y qué cuesta un error. Exportar va en un menú, agregar una nota va delante, cancelar un pedido va apartado y con aviso, y marcar como enviado va delante junto a los datos que hay que revisar.](figure/uiux-1-task-front "Frecuencia y consecuencia deciden el lugar de cada acción. Esquema conceptual.")

Fíjate en que la acción diaria y delicada no se esconde ni se llena de preguntas. Se pone junto a los datos que permiten acertar. Cuándo conviene pedir confirmación y cuándo ofrecer deshacer es tema de la [lección 6](#blog/article/curso-uiux-6-estados).

**Paso 6. Ahora sí, dibuja**

Con la lista de datos en la mano, el dibujo es corto. Hazlo en papel, en cinco minutos, y en el orden de los pasos. Después escribe la vista:

\`\`\`blade
{{-- resources/views/shipping/index.blade.php --}}
<x-layouts.app title="Ship today's orders">
    <h1>Ship today's orders</h1>
    @foreach ($orders as $order)
        <section>
            <h2>Order {{ $order->id }}, {{ $order->customer->name }}</h2>
            <p>{{ $order->delivery_address }}</p>
            <x-orders.lines-table :lines="$order->lines" />
            <form method="POST" action="{{ route('shipping.store', $order) }}">
                @csrf
                <x-ui.button type="submit" variant="primary">
                    Mark {{ $order->id }} as shipped
                </x-ui.button>
            </form>
        </section>
    @endforeach
</x-layouts.app>
\`\`\`

Compárala con la primera. El título dice la tarea. El estado no aparece porque todos los pedidos de la lista tienen el mismo. El botón lleva el número para que no haya duda de cuál cambia. La carpeta se llama \`shipping\` y no \`orders\` porque es otra tarea sobre los mismos datos.

Hay pantallas que sí deben parecerse a la tabla: las de administración que usas tú o tu equipo, donde la tarea es justamente ver y corregir registros. Ahí una lista genérica ahorra trabajo y no confunde a nadie.

**Paso 7. Averígualo sin un equipo de investigación**

Todo lo anterior depende de que la ficha diga la verdad. La forma más barata de comprobarlo es sentarte media hora al lado de una persona que haga ese trabajo y mirar:

- Pídele permiso y dile que estás revisando la pantalla, no a ella.
- Pídele que haga su trabajo de verdad, en su puesto y con los pedidos de hoy.
- Quédate en silencio. Anota dónde se detiene, qué copia en un papel, qué otra ventana abre y cómo llama a las cosas.
- Pregunta en las pausas: «¿qué estabas buscando ahí?».

Mirar da más que preguntar en una reunión. Según [la guía de Nielsen Norman Group](https://www.nngroup.com/articles/contextual-inquiry/) sobre este método, a la gente le resulta fácil explicar qué hace y por qué mientras lo está haciendo. Cuando lo cuenta de memoria, se salta pasos.

Una persona no representa a todas. Te sirve para descubrir que tu idea de la tarea estaba equivocada. Antes de una decisión cara, repítelo con alguien de otro turno. Y si no puedes llegar a nadie, lee los tickets de soporte y habla con quien enseña el sistema a los nuevos, que ha visto dónde se pierden.

**Qué hacer y qué no hacer**

| Haz esto | Evita esto |
|---|---|
| Titula la pantalla con la tarea: «Pedidos para enviar hoy» | Titularla con la tabla: «orders» |
| Muestra los datos que pide algún paso | Mostrar todas las columnas por si acaso |
| Escribe la necesidad: «saber qué sale hoy» | Escribir la solución: «un filtro por estado» |
| Abre la pantalla con lo de hoy ya filtrado | Abrirla con todo y dejar que cada uno filtre |
| Pon la acción delicada junto a los datos que hay que revisar | Ponerla en una barra lejos de esos datos |
| Escribe «no lo sé» en la ficha y ve a mirar | Llenar la ficha con lo que tú harías |

**Ejercicio**

Tienes unos 15 minutos. En la misma empresa, alguien atiende el teléfono. Muchas veces al día llama un cliente y pregunta: «¿dónde está mi pedido?». Quien atiende tiene el teléfono en una mano y al cliente esperando. Hoy usa esta pantalla:

\`\`\`razor
@* Components/Pages/Customers/CustomerPage.razor *@
<MudText Typo="Typo.h5">Customer</MudText>

<MudTextField @bind-Value="customer.Id" Label="Id" ReadOnly="true" />
<MudTextField @bind-Value="customer.Name" Label="Name" />
<MudTextField @bind-Value="customer.TaxId" Label="Tax id" />
<MudTextField @bind-Value="customer.Email" Label="Email" />
<MudTextField @bind-Value="customer.Phone" Label="Phone" />
<MudTextField @bind-Value="customer.CreatedAt" Label="Created at" ReadOnly="true" />

<MudButton OnClick="SaveAsync" Color="Color.Primary">Save</MudButton>
<MudButton Href="@($"/customers/{customer.Id}/orders")">Orders</MudButton>
\`\`\`

Llena la ficha, escribe la frase, lista los pasos con sus datos y dibuja la pantalla en papel. Decide también qué haces con los campos que sobran.

**Una solución posible**

La frase: «Como persona que atiende el teléfono, necesito decir en qué va un pedido mientras el cliente espera, para que no tenga que volver a llamar». Los pasos son tres. Encontrar al cliente con lo que él diga, que puede ser su nombre, su teléfono o un número de pedido. Ver su último pedido. Leerle el estado y la fecha.

![Dos pantallas. La primera es la ficha del cliente con id, nombre, identificación fiscal y fecha de creación, y un botón hacia los pedidos. La segunda tiene un buscador, el último pedido de Ana Ruiz con su estado y la hora de envío, y un enlace para ver o cambiar los datos del cliente.](figure/uiux-1-task-exercise "De la ficha del cliente a la respuesta para quien llama. Esquema conceptual.")

La ficha actual sirve para otra tarea, corregir los datos de un cliente. Por eso no se borra: queda detrás de un enlace. El buscador acepta los tres datos porque no sabes cuál va a tener la persona. La fecha de creación y el id salen de la pantalla porque ningún paso los pide.

Si en tu dibujo aparecen los últimos tres pedidos y no solo uno, también está bien. Para decidirlo haría falta oír unas cuantas llamadas.

**Repaso**

Toma una pantalla de tu proyecto y pregúntate:

- ¿Puedo decir en una frase quién la usa y para qué?
- ¿El título nombra esa tarea o nombra una tabla?
- ¿Qué paso pide cada dato que muestro?
- ¿Qué copia la gente en un papel o en otra ventana porque aquí no está?
- ¿Cuál es el peor error posible, y están a la vista los datos que lo evitan?
- ¿Lo he visto hacer o me lo imagino?

Ya sabes qué va en la pantalla. En la [lección 2](#blog/article/curso-uiux-2-jerarquia) decides qué se ve primero.`,
  contentEn: `This course is for you if you program and nobody ever taught you design. You know how to make a screen work. Here you will learn to decide what goes on it, where, and in which words. It comes after the front-end course, which ends with [taking a giant view apart](#blog/article/curso-front-8-vista-gigante), but you can read it on its own. The examples use an invented orders application, with a little code in Laravel and Blazor.

By the end of this lesson you will be able to take a screen, say which task it exists for, and decide what stays, what goes and what comes first. The whole course is eight lessons:

- Lesson 1: the task, which is this one.
- Lesson 2: [hierarchy](#blog/article/curso-uiux-2-jerarquia), or what people see first.
- Lesson 3: [type and color](#blog/article/curso-uiux-3-letra-color).
- Lesson 4: [forms](#blog/article/curso-uiux-4-formularios).
- Lesson 5: [tables with a lot of data](#blog/article/curso-uiux-5-tablas).
- Lesson 6: [states](#blog/article/curso-uiux-6-estados): loading, empty, error.
- Lesson 7: [navigation](#blog/article/curso-uiux-7-navegacion).
- Lesson 8: [how to review a screen](#blog/article/curso-uiux-8-revisar), on your own and with a person.

**The problem: the screen that came out of the table**

You are asked for the orders screen. The \`orders\` table already exists, so you walk through its columns:

\`\`\`blade
{{-- The screen that comes straight out of the table --}}
<h1>orders</h1>
<table>
    <tr>
        @foreach (array_keys($orders->first()->getAttributes()) as $column)
            <th>{{ $column }}</th>
        @endforeach
    </tr>
    @foreach ($orders as $order)
        <tr>
            @foreach ($order->getAttributes() as $value)
                <td>{{ $value }}</td>
            @endforeach
        </tr>
    @endforeach
</table>
\`\`\`

Hardly anyone writes it that literally, but the result often looks like it: one column per field, in the order of the migration, with the create, edit and delete buttons on top. That screen is good at showing what is stored. Making sense of it is left to whoever uses it. The person in dispatch has to turn a customer number into a name, guess which orders leave today, and open each one to see what is in it.

![Two orders screens. The first has new, edit and delete buttons and a table with id, customer number, status code and date. The second shows the orders to ship today, with name, address, products and a button that marks each one as shipped.](figure/uiux-1-task-from-table "The same orders, two starting points. Conceptual sketch.")

The second screen uses the same data. What changed is the question it started from, which is what this person has to do today. The rest of the lesson is how to get there.

**Step 1. What UI is and what UX is**

UI, the user interface, is what a person sees and touches: the text, the buttons, the table. UX, the user experience, is everything that happens to them while they try to get something done, including what happens away from the screen. Nielsen Norman Group [defines it](https://www.nngroup.com/articles/definition-user-experience/) as all aspects of a person's interaction with the company, its services and its products, and treats the interface as one part of that.

Here is an example. The "Mark as shipped" button is a good size, it is readable and it says what it does. As UI, it is fine. But the delivery address lives on another screen, and the person in dispatch copies it onto paper before pressing the button. The UX has a problem that no change to the button will fix.

![Table comparing UI and UX when shipping an order. In the UI the button is readable and nothing looks wrong. In the UX the address is on another screen and gets copied onto paper, which you find out by watching the person work.](figure/uiux-1-task-ui-ux "The same button seen as UI and as UX. Conceptual sketch.")

To find that piece of paper you have to know the task. That is why the course starts here, and colors wait until lesson 3.

**Step 2. Who, what for, how often and with what in hand**

Before you draw anything, answer four questions. Each answer changes something on the screen:

- **Who does it.** Think of a person with a job, not a role in the permissions table. That tells you which words they understand and what they already know.
- **What for.** The result they are after. "View orders" is no use to anyone by itself. "The truck leaves complete" is a result.
- **How often.** Something repeated many times a day needs fewer clicks. Something done once a year needs more explanation, because nobody remembers how it went.
- **With what in hand.** A phone, a box, a printed sheet. If they copy data from a sheet, your fields should follow the order of the sheet.

Write it on a short card and keep it next to the code or in the ticket:

\`\`\`text
Screen:     ship today's orders
Who:        dispatch, one person per shift
What for:   the truck leaves with every order promised for today
How often:  every weekday morning, several orders in a row
In hand:    a box, and nothing to write on
Worst case: an order marked as shipped that is still on the shelf
\`\`\`

The last line is easy to forget: the worst thing that can happen if the person gets it wrong. You will use it in step 5. And if you cannot fill in a line, do not make it up. Write down the doubt, and step 7 will help you settle it.

**Step 3. Write the task as one sentence**

Put the answers together in one sentence, in the format used by [the GOV.UK service manual](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs), "I need to… so that…":

"As the person in dispatch, I need to know which orders leave today and mark them as shipped, so that the truck does not leave without any of them."

The usual mistake is to put the solution in the sentence: "I need a status filter". A filter is one way to solve it, and maybe not the best one. If you find a component in your sentence, ask what it is for and write it again. Here the answer is "to see only today's orders", and the screen can open already filtered.

When you end up with two sentences that have nothing to do with each other, you have two screens. Invoicing and dispatch use the same order, but different people do them at different times.

**Step 4. Split the task into steps and note what each one needs**

Now write down what the person does, in order, including the steps that happen away from the screen. This has a name, [task analysis](https://www.nngroup.com/articles/task-analysis/), and in a design team it is formal work. For one screen, a list of three to six steps is enough, with the data each one needs beside it.

![Four steps in a column: see what leaves today, find the box, check what is inside and mark as shipped. Beside each one is the data it needs, for example products, quantities and address for the check.](figure/uiux-1-task-steps "The steps tell you the data. Conceptual sketch.")

The address is there because a step asks for it. Nobody asks for \`updated_at\`, so it is not. The query changes too. It now brings only what the task needs, in the order the work will be done:

\`\`\`php
// app/Http/Controllers/ShippingController.php
public function index(): View
{
    $orders = Order::query()
        ->with(['customer', 'lines.product'])
        ->where('status', 'Confirmed')
        ->whereDate('delivery_date', '<=', today())
        ->orderBy('delivery_date')
        ->get();

    return view('shipping.index', ['orders' => $orders]);
}
\`\`\`

The \`<=\` comes from the task. If an order was left behind yesterday, today it has to be first on the list. With \`=\` it would disappear, and nobody would notice until the customer called.

**Step 5. Decide what goes in front and what is left out**

You have the data for each step, and a few columns left over. Take each piece of data through these questions, in order:

![Questions in order for each piece of data. If a step always needs it, in plain sight. If a step needs it sometimes, one click away. If it belongs to another task, on that task's screen. If nobody needs it, left out.](figure/uiux-1-task-data "Where each piece of data goes. Conceptual sketch.")

The basic rule is that whatever people use frequently is visible from the start. That is also a condition of [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), the technique of keeping secondary things one click away.

Actions need a second question, which is what a mistake costs. Adding a note and marking an order as shipped both happen every day, but a note can be corrected in a second. An order marked by mistake stays on the shelf and nobody goes looking for it.

![Grid with two criteria, how often it is done and what a mistake costs. Export goes in a menu, adding a note goes in front, canceling an order is set apart with a warning, and marking as shipped goes in front beside the data to check.](figure/uiux-1-task-front "Frequency and consequence decide where each action goes. Conceptual sketch.")

Notice that the daily, delicate action is not hidden, and it is not wrapped in questions either. It sits beside the data that helps people get it right. When to ask for confirmation and when to offer an undo is covered in [lesson 6](#blog/article/curso-uiux-6-estados).

**Step 6. Now draw it**

With the list of data in front of you, the drawing is short work. Do it on paper, in five minutes, in the order of the steps. Then write the view:

\`\`\`blade
{{-- resources/views/shipping/index.blade.php --}}
<x-layouts.app title="Ship today's orders">
    <h1>Ship today's orders</h1>
    @foreach ($orders as $order)
        <section>
            <h2>Order {{ $order->id }}, {{ $order->customer->name }}</h2>
            <p>{{ $order->delivery_address }}</p>
            <x-orders.lines-table :lines="$order->lines" />
            <form method="POST" action="{{ route('shipping.store', $order) }}">
                @csrf
                <x-ui.button type="submit" variant="primary">
                    Mark {{ $order->id }} as shipped
                </x-ui.button>
            </form>
        </section>
    @endforeach
</x-layouts.app>
\`\`\`

Compare it with the first one. The title names the task. The status is missing because every order on the list has the same one. The button carries the number, so there is no doubt about which order will change. The folder is called \`shipping\` rather than \`orders\` because this is a different task on the same data.

Some screens should look like the table: the admin ones that you or your team use, where the task really is to look at records and correct them. A generic list saves work there and confuses nobody.

**Step 7. Find out without a research team**

All of this depends on the card telling the truth. The cheapest way to check is to sit for half an hour beside someone who does that job, and watch:

- Ask for permission, and say that you are reviewing the screen, not them.
- Ask them to do their real work, at their own desk, with today's orders.
- Stay quiet. Note where they stop, what they copy onto paper, which other window they open and what they call things.
- Ask during the pauses: "what were you looking for there?"

Watching gives you more than asking in a meeting. According to [Nielsen Norman Group's guide](https://www.nngroup.com/articles/contextual-inquiry/) to this method, people find it easy to explain what they are doing and why while they are doing it. When they tell it from memory, they skip steps.

One person does not stand for everyone. One is enough to discover that your idea of the task was wrong. Before an expensive decision, repeat it with someone from another shift. And if you cannot reach anybody, read the support tickets and talk to whoever trains the new people, who has seen where they get lost.

**What to do and what not to do**

| Do this | Avoid this |
|---|---|
| Title the screen with the task: "Ship today's orders" | Titling it with the table: "orders" |
| Show the data that some step needs | Showing every column just in case |
| Write the need: "know what leaves today" | Writing the solution: "a status filter" |
| Open the screen with today's work already filtered | Opening it with everything and letting each person filter |
| Put the delicate action beside the data to check | Putting it in a toolbar far from that data |
| Write "I don't know" on the card and go and watch | Filling in the card with what you would do |

**Exercise**

You have about 15 minutes. In the same company, someone answers the phone. Many times a day a customer calls and asks, "where is my order?" The person answering has the phone in one hand and the customer waiting. Today they use this screen:

\`\`\`razor
@* Components/Pages/Customers/CustomerPage.razor *@
<MudText Typo="Typo.h5">Customer</MudText>

<MudTextField @bind-Value="customer.Id" Label="Id" ReadOnly="true" />
<MudTextField @bind-Value="customer.Name" Label="Name" />
<MudTextField @bind-Value="customer.TaxId" Label="Tax id" />
<MudTextField @bind-Value="customer.Email" Label="Email" />
<MudTextField @bind-Value="customer.Phone" Label="Phone" />
<MudTextField @bind-Value="customer.CreatedAt" Label="Created at" ReadOnly="true" />

<MudButton OnClick="SaveAsync" Color="Color.Primary">Save</MudButton>
<MudButton Href="@($"/customers/{customer.Id}/orders")">Orders</MudButton>
\`\`\`

Fill in the card, write the sentence, list the steps with their data and draw the screen on paper. Decide as well what to do with the fields that are left over.

**One possible solution**

The sentence: "As the person who answers the phone, I need to say how an order is going while the customer waits, so that they do not have to call again." There are three steps. Find the customer with whatever they say, which may be a name, a phone number or an order number. See their latest order. Read out its status and date.

![Two screens. The first is the customer record with id, name, tax id and creation date, and a button that leads to the orders. The second has a search box, the latest order of Ana Ruiz with its status and shipping time, and a link to see or change the customer details.](figure/uiux-1-task-exercise "From the customer record to the answer for the caller. Conceptual sketch.")

The current record serves another task, correcting a customer's details. So it is not deleted: it moves behind a link. The search box accepts all three because you do not know which one the caller will have. The creation date and the id leave the screen because no step asks for them.

If your drawing shows the last three orders instead of one, that is fine too. To decide between them you would have to listen to a few calls.

**Review**

Take a screen from your own project and ask yourself:

- Can I say in one sentence who uses it and what for?
- Does the title name that task, or does it name a table?
- Which step needs each piece of data I show?
- What do people copy onto paper or into another window because it is not here?
- What is the worst possible mistake, and is the data that prevents it in sight?
- Have I seen it done, or am I imagining it?

You now know what goes on the screen. In [lesson 2](#blog/article/curso-uiux-2-jerarquia) you decide what people see first.`,
  relatedIds: ['uiux-2-hierarchy', 'uiux-8-review', 'front-8-giant-view'],
}
