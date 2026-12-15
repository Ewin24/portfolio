import type { BlogPost } from '../../../types'

export const uiux4Forms: Omit<BlogPost, 'readingTime'> = {
  id: 'uiux-4-forms',
  slug: 'curso-uiux-4-formularios',
  series: 'UI/UX for Developers',
  seriesOrder: 4,
  title: 'UI/UX, lección 4: formularios que piden menos y explican mejor cuando algo falla',
  titleEn: 'UI/UX, Lesson 4: Forms That Ask for Less and Explain Better When Something Fails',
  date: '2026-12-15',
  tags: ['UI/UX', 'formularios', 'accesibilidad', 'Laravel', 'MudBlazor'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Tomas un formulario de diez campos que la gente llena con errores y lo arreglas por partes: qué preguntar, en qué orden, con qué control y cuándo avisar que algo está mal. Al final tienes un campo reutilizable en Laravel, su equivalente en Blazor y mensajes de error que dicen qué hacer.',
  excerptEn:
    'You take a ten-field form that people keep filling in wrong and repair it piece by piece: what to ask, in what order, with which control and when to say something is wrong. You end up with a reusable field in Laravel, its equivalent in Blazor and error messages that say what to do.',
  content: `Al terminar esta lección vas a poder tomar un formulario que la gente llena con errores y arreglarlo por partes: qué preguntar, en qué orden, con qué control, cuándo avisar que algo está mal y con qué palabras.

En la [lección 3](#blog/article/curso-uiux-3-letra-color) elegiste tamaños de letra y colores con significado. Aquí los usas en el lugar donde más se nota un fallo, porque un formulario le pide trabajo a la persona y, si algo sale mal, se lo pide dos veces.

**El problema: el formulario copiado de la tabla**

Luis Paz toma pedidos por teléfono, con la orden de compra del cliente sobre la mesa. Le diste esta pantalla, con un campo por cada columna de la base de datos:

![Formulario de nuevo pedido con diez campos en dos columnas, sin etiquetas, con los nombres dentro de las cajas y un botón que dice Enviar. Cuatro números señalan los problemas.](figure/uiux-4-forms-problem "El formulario que sale de copiar las columnas. Esquema conceptual.")

Funciona si lo llenas tú, que sabes qué guarda cada campo. Luis va del papel a la pantalla y de la pantalla al papel, y en cada vuelta tiene que volver a ubicarse.

**Paso 1. Pregunta menos**

Antes de mover un solo campo, recorre la lista y pregunta quién usa ese dato después y para qué. Con esa respuesta, cada campo termina en uno de estos sitios:

- **Se queda**, porque alguien decide algo con él.
- **Se va**, porque nadie lo lee. El fax suele estar aquí.
- **Lo pone el sistema**, porque ya lo sabe. "Creado por" es la persona que inició sesión.
- **Se pregunta después**, porque en este momento nadie lo tiene. El número de guía aparece cuando se despacha.

El error habitual es dejar un campo "por si acaso" y marcarlo opcional. Un campo opcional también se lee, y también hay que decidir si se llena.

**Paso 2. Una columna, en el orden del papel**

Pon los campos uno debajo del otro. En las pruebas de Baymard, los formularios de una columna tuvieron [menos campos saltados y menos errores](https://baymard.com/blog/avoid-multi-column-forms) que los de varias. La misma investigación da la excepción: dos o tres campos pueden compartir línea si forman un solo dato, como ciudad y código postal.

El orden sale de la situación real. Si la persona copia de un papel, sigue el papel de arriba abajo. Si está hablando con un cliente, sigue la conversación: primero quién es, luego qué quiere, al final cuándo y cómo paga. Pídele a alguien que te deje ver cómo lo hace antes de decidirlo tú.

**Paso 3. Cada campo con su etiqueta arriba**

El texto de ejemplo dentro de la caja (el \`placeholder\`) parece ahorrar espacio. El problema llega cuando alguien escribe, porque el texto desaparece. Luis quiere revisar lo que puso y ya no sabe qué era cada cosa.

![Dos versiones de los mismos tres campos. En la primera, los que ya tienen datos no dicen qué son. En la segunda, cada campo conserva su etiqueta encima.](figure/uiux-4-forms-label "Los mismos datos, con y sin etiqueta. Esquema conceptual.")

La guía de formularios del W3C lo dice sin rodeos: el \`placeholder\` [no reemplaza a la etiqueta](https://www.w3.org/WAI/tutorials/forms/instructions/). Además recuerda que los lectores de pantalla no lo tratan como tal.

Hay cuatro datos más que la persona necesita antes de escribir, cuando todavía puede evitar el error:

- **El formato**, en una ayuda corta junto al campo: "7 dígitos, en el documento del cliente".
- **Dónde encontrar el dato**, si no es evidente.
- **Si puede saltarlo.** Escribe "(opcional)" en la etiqueta. Un asterisco obliga a buscar qué significa.
- **Cuánto se espera que escriba.** El ancho lo sugiere. Una caja de siete dígitos tan ancha como la del correo hace dudar.

**Paso 4. El control que deja ver las opciones**

Una lista desplegable ocupa poco y esconde todo. Para elegir entre tres formas de pago hay que abrirla, leer, elegir y comprobar que quedó bien. Con botones de opción se ve todo y basta un toque.

![Cuatro preguntas en orden para elegir el control: casilla para sí o no, botones de opción para pocas opciones, campo de búsqueda para listas largas y lista desplegable para el resto.](figure/uiux-4-forms-control "Elegir el control según cuántas opciones hay. El cinco es una regla práctica, no una medida.")

Con los botones de opción no dejes una marcada de antemano, salvo que de verdad sea la respuesta de casi siempre. Si viene marcada, nadie nota que faltaba contestar.

**La pieza en Laravel**

Todo lo anterior cabe en un componente. Así la etiqueta, la ayuda y el error quedan unidos al campo en todas las pantallas y nadie tiene que acordarse:

\`\`\`blade
{{-- resources/views/components/ui/field.blade.php --}}
@props(['name', 'label', 'value' => '', 'hint' => null, 'optional' => false])

@php($describedBy = trim(($hint ? "$name-hint " : '') . ($errors->has($name) ? "$name-error" : '')))

<div class="mb-5">
    <label for="{{ $name }}" class="block font-medium">{{ $label }}{{ $optional ? ' (optional)' : '' }}</label>
    <input id="{{ $name }}" name="{{ $name }}" value="{{ old($name, $value) }}"
        @if ($describedBy) aria-describedby="{{ $describedBy }}" @endif
        @error($name) aria-invalid="true" @enderror
        {{ $attributes->class(['rounded border px-3 py-2', $errors->has($name) ? 'border-danger' : 'border-border'])->merge(['type' => 'text']) }}>
    @if ($hint)
        <p id="{{ $name }}-hint" class="text-sm text-text-muted">{{ $hint }}</p>
    @endif
    @error($name)
        <p id="{{ $name }}-error" class="text-sm font-medium text-danger">{{ $message }}</p>
    @enderror
</div>
\`\`\`

Es el \`ui/field\` de la [lección 3 del curso de front](#blog/article/curso-front-3-laravel-partir-vistas), con la ayuda, \`optional\` y los atributos \`aria\` agregados. El ancho ya no va adentro, porque ahora lo decide cada campo.

\`for\` une la etiqueta con la caja, así que tocar el texto lleva al campo. \`aria-describedby\` hace que un lector de pantalla lea la ayuda y el error después de la etiqueta. \`old()\` devuelve lo que la persona había escrito. Laravel [guarda esos datos en la sesión](https://laravel.com/docs/13.x/validation#repopulating-forms) cuando la validación falla, pero solo aparecen si los pides.

**Paso 5. Avisa a tiempo, ni antes ni tarde**

Un mensaje rojo que dice "correo no válido" cuando la persona va por la segunda letra la regaña por no haber terminado. Nielsen Norman Group recomienda [esperar a que salga del campo](https://www.nngroup.com/articles/errors-forms-design-guidelines/). El sistema de diseño de GOV.UK es más estricto y pide [validar solo al enviar](https://design-system.service.gov.uk/patterns/validation/).

Empieza por validar al guardar. En Laravel es lo que ya tienes, y el servidor debe revisar siempre, pase lo que pase en el navegador. Agrega la revisión al salir del campo cuando el formulario es largo o el formato es fácil de equivocar, y solo si la persona escribió algo.

![Tres momentos: al llenar se revisa el formato cuando la persona sale del campo, al guardar se revisa todo en el servidor y al corregir el mensaje se va.](figure/uiux-4-forms-when "Cuándo se revisa cada cosa.")

**Paso 6. El mensaje dice qué pasó y qué hacer**

"Datos inválidos" obliga a adivinar. Un buen mensaje se escribe como una instrucción, va junto al campo y usa las mismas palabras que la etiqueta. Y lo que ya estaba bien sigue escrito.

![Dos versiones del formulario después de fallar. La primera dice Datos inválidos y vació los campos. La segunda conserva los datos y explica junto a la orden de compra que lleva siete dígitos.](figure/uiux-4-forms-error "El mismo error, contado de dos maneras. Esquema conceptual.")

Los mensajes que trae Laravel sirven para cualquier formulario, y por eso no saben nada del tuyo. Escríbelos en el \`FormRequest\`:

\`\`\`php
// app/Http/Requests/StoreOrderRequest.php
public function rules(): array
{
    return [
        'customer_email' => ['required', 'email'],
        'delivery_date' => ['required', 'date', 'after_or_equal:today'],
        'purchase_order' => ['nullable', 'digits:7'],
    ];
}

public function messages(): array
{
    return [
        'customer_email.required' => 'Enter the customer email',
        'customer_email.email' => 'Enter an email with @, like ana@example.com',
        'delivery_date.required' => 'Enter the delivery date',
        'delivery_date.after_or_equal' => 'The delivery date must be today or later',
        'purchase_order.digits' => 'The purchase order number has 7 digits',
    ];
}
\`\`\`

Si el formulario no cabe en una pantalla, el error puede quedar fuera de la vista. Pon entonces un resumen arriba, con un enlace a cada campo:

\`\`\`blade
{{-- resources/views/orders/partials/form.blade.php --}}
@if ($errors->any())
    <div tabindex="-1" autofocus class="mb-6 border-2 border-danger p-4">
        <h2 class="font-bold">The order was not saved</h2>
        @foreach ($errors->keys() as $field)
            <p><a href="#{{ $field }}" class="underline">{{ $errors->first($field) }}</a></p>
        @endforeach
    </div>
@endif

<form method="POST" action="{{ route('orders.store') }}" novalidate>
    @csrf
    <x-ui.field name="customer_email" label="Customer email" type="email" class="w-full" />
    <x-ui.field name="delivery_date" label="Delivery date" type="date" />
    <x-ui.field name="purchase_order" label="Purchase order number" optional class="w-32"
        inputmode="numeric" hint="7 digits, printed on the customer's document" />
    <x-ui.button type="submit" variant="primary">Save order</x-ui.button>
</form>
\`\`\`

Con \`autofocus\` y \`tabindex="-1"\`, el foco llega al resumen cuando la página vuelve con errores. \`novalidate\` apaga los avisos del navegador para que solo hablen los tuyos. El botón dice "Save order", que es lo que va a pasar. "Enviar" o "Aceptar" no contestan nada. Y un detalle que te va a dar problemas en las líneas del pedido: un campo \`lines[0][quantity]\` tiene el error en \`lines.0.quantity\`, así que ahí el \`id\` hay que armarlo aparte.

**La misma idea en Blazor**

Con MudBlazor, la etiqueta, la ayuda y el error ya vienen unidos al campo. Tú decides los textos:

\`\`\`razor
<EditForm Model="_form" OnValidSubmit="SaveAsync">
    <DataAnnotationsValidator />
    <MudTextField @bind-Value="_form.CustomerEmail" For="() => _form.CustomerEmail"
                  Label="Customer email" InputType="InputType.Email" ShrinkLabel="true" />
    <MudDatePicker @bind-Date="_form.DeliveryDate" For="() => _form.DeliveryDate"
                   Label="Delivery date" Editable="true" ShrinkLabel="true" />
    <MudTextField @bind-Value="_form.PurchaseOrder" For="() => _form.PurchaseOrder"
                  Label="Purchase order number (optional)" ShrinkLabel="true"
                  HelperText="7 digits, printed on the customer's document" />
    <MudButton ButtonType="ButtonType.Submit" Variant="Variant.Filled"
               Color="Color.Primary">Save order</MudButton>
</EditForm>
\`\`\`

Los mensajes van en el modelo, por ejemplo \`[Required(ErrorMessage = "Enter the customer email")]\`. Con \`EditForm\`, cada campo se revisa cuando cambia su valor, y todo el formulario al guardar. Son los dos momentos del dibujo anterior.

Dos cosas que conviene saber de esta librería. Sin \`ShrinkLabel\`, la etiqueta empieza dentro de la caja vacía, como un \`placeholder\`, y sube al escribir. Y cuando hay un error, el mensaje ocupa el lugar de la ayuda. Si el formato solo estaba en la ayuda, desaparece justo cuando hace falta, así que repítelo en el mensaje.

Aquí la validación no borra lo escrito, porque vive en \`_form\`. Lo que sí lo borra es tu código, si cierra el diálogo o limpia el modelo antes de saber que se guardó.

**Paso 7. Si es largo, por pasos**

Primero vuelve al paso 1 y quita campos. Si después de eso siguen siendo muchos y tratan temas distintos, sepáralos: un tema por pantalla.

![Dos teléfonos. En el primero, los campos siguen hacia abajo sin final a la vista. En el segundo se lee Paso 2 de 3, hay dos campos de entrega, el cliente ya elegido y botones para volver y seguir.](figure/uiux-4-forms-steps "Todo seguido y por pasos. Esquema conceptual.")

Cada paso dice cuánto falta, deja volver sin perder nada y no pregunta otra vez lo que ya se contestó. No partas un formulario que se llena veinte veces al día. Quien lo conoce de memoria avanza más rápido con todo en una pantalla.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Pedir solo los datos que alguien usa después | Poner un campo por cada columna de la tabla |
| Una columna, en el orden del papel o de la llamada | Dos columnas para que quepa sin desplazarse |
| Etiqueta siempre visible encima del campo | \`placeholder\` como única etiqueta |
| Botones de opción para pocas opciones | Lista desplegable para elegir entre dos |
| Revisar al guardar, o al salir de un campo lleno | Mostrar el error con la primera letra |
| "Escribe un correo con @, como ana@example.com" | "Campo inválido" |
| Devolver el formulario con todo lo que se escribió | Vaciar los campos cuando algo falla |

**Ejercicio**

Este es el formulario para crear un cliente. Esto es lo que sabes: los clientes llaman por teléfono, y lo primero que dicen es si son persona o empresa. Luego dan su nombre y su identificación, que siempre son nueve dígitos. Todos están en el mismo país. Nadie recuerda haber usado el segundo teléfono.

\`\`\`blade
<form method="POST" action="{{ route('customers.store') }}">
    @csrf
    <div class="grid grid-cols-2 gap-4">
        <input name="name" placeholder="Name *">
        <input name="tax_id" placeholder="Tax ID *">
        <input name="phone" placeholder="Phone">
        <input name="phone_2" placeholder="Phone 2">
        <select name="type">
            <option>Person</option>
            <option>Company</option>
        </select>
        <input name="country" placeholder="Country *">
    </div>
    <button>Submit</button>
</form>
\`\`\`

Reescríbelo con \`<x-ui.field>\`. Después escribe el mensaje para una identificación con ocho dígitos.

**Una solución posible**

\`\`\`blade
<form method="POST" action="{{ route('customers.store') }}" novalidate>
    @csrf
    <fieldset class="mb-5">
        <legend class="font-medium">Customer type</legend>
        @foreach (['person' => 'Person', 'company' => 'Company'] as $type => $text)
            <label class="mr-4">
                <input type="radio" name="type" value="{{ $type }}" @checked(old('type') === $type)> {{ $text }}
            </label>
        @endforeach
        @error('type') <p class="text-sm font-medium text-danger">{{ $message }}</p> @enderror
    </fieldset>
    <x-ui.field name="name" label="Name" class="w-full" />
    <x-ui.field name="tax_id" label="Tax ID" hint="9 digits, without dashes" inputmode="numeric" class="w-36" />
    <x-ui.field name="phone" label="Phone" type="tel" optional class="w-44" />
    <x-ui.button type="submit" variant="primary">Save customer</x-ui.button>
</form>
\`\`\`

País se va, porque la respuesta siempre es la misma y la puede poner el sistema. El segundo teléfono también, porque nadie lo usa. El tipo sube al primer lugar, que es donde está en la llamada, y pasa a botones de opción porque solo hay dos. Empieza sin marcar, para que nadie guarde "Person" por descuido.

La identificación tiene ayuda y una caja corta, y el teléfono dice que es opcional. Los asteriscos ya no hacen falta. El mensaje puede ser "The tax ID has 9 digits, without dashes", que repite el formato. Si agregas el resumen de arriba, ponle \`id="type"\` al primer botón de opción para que su enlace llegue a algún lado.

**Repaso**

- ¿Puedes decir quién usa cada dato que pides?
- Con todos los campos llenos, ¿todavía se sabe qué es cada uno?
- ¿La ayuda aparece antes de que alguien se equivoque?
- Si guardas con un error a propósito, ¿qué se pierde de lo que habías escrito?
- ¿El mensaje alcanza para corregir sin preguntarle a nadie?

Lo que se guarda con un formulario termina en una lista. En la [lección 5](#blog/article/curso-uiux-5-tablas) vas a ordenar una tabla con cientos de filas.`,
  contentEn: `By the end of this lesson you will be able to take a form that people keep filling in wrong and repair it piece by piece: what to ask, in what order, with which control, when to say something is wrong and in which words.

In [lesson 3](#blog/article/curso-uiux-3-letra-color) you chose type sizes and colors that mean something. Here you use them in the place where a mistake shows the most. A form asks people to do work, and when something goes wrong it asks them to do it twice.

**The problem: a form copied from the table**

Luis Paz takes orders over the phone, with the customer's purchase order on his desk. You gave him this screen, with one field for each database column:

![A new order form with ten fields in two columns, no labels, the names inside the boxes and a button that says Submit. Four numbers point at the problems.](figure/uiux-4-forms-problem "The form you get by copying the columns. Conceptual sketch.")

It works when you fill it in, because you know what each field stores. Luis goes from the paper to the screen and back to the paper, and on every trip he has to find his place again.

**Step 1. Ask for less**

Before you move a single field, go down the list and ask who uses that value later, and what for. The answer sends each field to one of these places:

- **It stays**, because someone decides something with it.
- **It goes**, because nobody reads it. Fax is usually here.
- **The system fills it in**, because it already knows. "Created by" is whoever is signed in.
- **It gets asked later**, because nobody has it yet. The tracking number shows up when the order ships.

The usual mistake is to keep a field "just in case" and mark it optional. An optional field still has to be read, and someone still has to decide whether to fill it in.

**Step 2. One column, in the order of the paper**

Put the fields one under another. In Baymard's testing, single-column forms had [fewer skipped fields and fewer errors](https://baymard.com/blog/avoid-multi-column-forms) than forms with several columns. The same research gives the exception: two or three fields can share a line when they make up one piece of data, such as city and postal code.

The order comes from the real situation. If the person is copying from paper, follow the paper from top to bottom. If they are talking to a customer, follow the conversation: who it is, then what they want, and at the end when and how they pay. Ask someone to let you watch before you decide it yourself.

**Step 3. Every field with its label above**

Sample text inside the box (the \`placeholder\`) looks like a way to save space. The trouble starts when someone types, because the text goes away. Luis wants to check what he entered and can no longer tell what each thing was.

![Two versions of the same three fields. In the first, the ones with data do not say what they are. In the second, each field keeps its label above.](figure/uiux-4-forms-label "The same data, with and without a label. Conceptual sketch.")

The W3C forms tutorial is blunt about it: placeholder text [is not a replacement for labels](https://www.w3.org/WAI/tutorials/forms/instructions/). It also points out that screen readers do not treat it as one.

There are four more things people need before they type, while they can still avoid the mistake:

- **The format**, in a short hint next to the field: "7 digits, on the customer's document".
- **Where to find the value**, when that is not obvious.
- **Whether they can skip it.** Write "(optional)" in the label. An asterisk sends people looking for what it means.
- **How much they are expected to type.** The width suggests it. A box for seven digits that is as wide as the email box raises doubts.

**Step 4. The control that shows the options**

A drop-down list takes little room and hides everything. To pick one of three payment methods you have to open it, read, choose and check that it stuck. With radio buttons you see everything and one tap is enough.

![Four questions in order to choose the control: a checkbox for yes or no, radio buttons for a few options, a search field for long lists and a drop-down list for the rest.](figure/uiux-4-forms-control "Choosing the control by how many options there are. Five is a rule of thumb, not a measurement.")

Do not select a radio button in advance, unless it really is the answer nearly every time. When one comes selected, nobody notices there was a question to answer.

**The piece in Laravel**

Everything so far fits in one component. The label, the hint and the error stay tied to the field on every screen, and nobody has to remember to do it:

\`\`\`blade
{{-- resources/views/components/ui/field.blade.php --}}
@props(['name', 'label', 'value' => '', 'hint' => null, 'optional' => false])

@php($describedBy = trim(($hint ? "$name-hint " : '') . ($errors->has($name) ? "$name-error" : '')))

<div class="mb-5">
    <label for="{{ $name }}" class="block font-medium">{{ $label }}{{ $optional ? ' (optional)' : '' }}</label>
    <input id="{{ $name }}" name="{{ $name }}" value="{{ old($name, $value) }}"
        @if ($describedBy) aria-describedby="{{ $describedBy }}" @endif
        @error($name) aria-invalid="true" @enderror
        {{ $attributes->class(['rounded border px-3 py-2', $errors->has($name) ? 'border-danger' : 'border-border'])->merge(['type' => 'text']) }}>
    @if ($hint)
        <p id="{{ $name }}-hint" class="text-sm text-text-muted">{{ $hint }}</p>
    @endif
    @error($name)
        <p id="{{ $name }}-error" class="text-sm font-medium text-danger">{{ $message }}</p>
    @enderror
</div>
\`\`\`

It is the \`ui/field\` from [lesson 3 of the front-end course](#blog/article/curso-front-3-laravel-partir-vistas), with the hint, \`optional\` and the \`aria\` attributes added. The width is no longer inside, because each field now decides its own.

\`for\` ties the label to the box, so tapping the text takes you to the field. \`aria-describedby\` makes a screen reader read the hint and the error after the label. \`old()\` gives back what the person had typed. Laravel [keeps that input in the session](https://laravel.com/docs/13.x/validation#repopulating-forms) when validation fails, but it only shows up if you ask for it.

**Step 5. Speak up at the right moment**

A red "invalid email" when someone is on the second letter tells them off for not having finished. Nielsen Norman Group recommends [waiting until they leave the field](https://www.nngroup.com/articles/errors-forms-design-guidelines/). The GOV.UK design system is stricter and asks you to [validate only on submit](https://design-system.service.gov.uk/patterns/validation/).

Start by validating on save. In Laravel that is what you already have, and the server must always check, whatever happens in the browser. Add a check on leaving the field when the form is long or the format is easy to get wrong, and only if the person typed something.

![Three moments: while filling in, the format is checked when the person leaves the field. On saving, everything is checked on the server. On fixing, the message goes away.](figure/uiux-4-forms-when "When each thing gets checked.")

**Step 6. The message says what happened and what to do**

"Invalid data" leaves people guessing. A good message is written as an instruction, sits next to the field and uses the same words as the label. And whatever was already right is still filled in.

![Two versions of the form after it failed. The first says Invalid data and emptied the fields. The second keeps the data and explains next to the purchase order that it has seven digits.](figure/uiux-4-forms-error "The same error, told in two ways. Conceptual sketch.")

Laravel's built-in messages work for any form, which is why they know nothing about yours. Write your own in the \`FormRequest\`:

\`\`\`php
// app/Http/Requests/StoreOrderRequest.php
public function rules(): array
{
    return [
        'customer_email' => ['required', 'email'],
        'delivery_date' => ['required', 'date', 'after_or_equal:today'],
        'purchase_order' => ['nullable', 'digits:7'],
    ];
}

public function messages(): array
{
    return [
        'customer_email.required' => 'Enter the customer email',
        'customer_email.email' => 'Enter an email with @, like ana@example.com',
        'delivery_date.required' => 'Enter the delivery date',
        'delivery_date.after_or_equal' => 'The delivery date must be today or later',
        'purchase_order.digits' => 'The purchase order number has 7 digits',
    ];
}
\`\`\`

When the form does not fit on one screen, the error can end up out of view. In that case put a summary at the top, with a link to each field:

\`\`\`blade
{{-- resources/views/orders/partials/form.blade.php --}}
@if ($errors->any())
    <div tabindex="-1" autofocus class="mb-6 border-2 border-danger p-4">
        <h2 class="font-bold">The order was not saved</h2>
        @foreach ($errors->keys() as $field)
            <p><a href="#{{ $field }}" class="underline">{{ $errors->first($field) }}</a></p>
        @endforeach
    </div>
@endif

<form method="POST" action="{{ route('orders.store') }}" novalidate>
    @csrf
    <x-ui.field name="customer_email" label="Customer email" type="email" class="w-full" />
    <x-ui.field name="delivery_date" label="Delivery date" type="date" />
    <x-ui.field name="purchase_order" label="Purchase order number" optional class="w-32"
        inputmode="numeric" hint="7 digits, printed on the customer's document" />
    <x-ui.button type="submit" variant="primary">Save order</x-ui.button>
</form>
\`\`\`

With \`autofocus\` and \`tabindex="-1"\`, focus lands on the summary when the page comes back with errors. \`novalidate\` turns off the browser's own messages so that only yours speak. The button says "Save order", which is what will happen. "Submit" or "OK" answer nothing. And one detail that will bite you in the order lines: a field named \`lines[0][quantity]\` has its error under \`lines.0.quantity\`, so its \`id\` has to be built separately.

**The same idea in Blazor**

With MudBlazor, the label, the hint and the error already come tied to the field. You decide the words:

\`\`\`razor
<EditForm Model="_form" OnValidSubmit="SaveAsync">
    <DataAnnotationsValidator />
    <MudTextField @bind-Value="_form.CustomerEmail" For="() => _form.CustomerEmail"
                  Label="Customer email" InputType="InputType.Email" ShrinkLabel="true" />
    <MudDatePicker @bind-Date="_form.DeliveryDate" For="() => _form.DeliveryDate"
                   Label="Delivery date" Editable="true" ShrinkLabel="true" />
    <MudTextField @bind-Value="_form.PurchaseOrder" For="() => _form.PurchaseOrder"
                  Label="Purchase order number (optional)" ShrinkLabel="true"
                  HelperText="7 digits, printed on the customer's document" />
    <MudButton ButtonType="ButtonType.Submit" Variant="Variant.Filled"
               Color="Color.Primary">Save order</MudButton>
</EditForm>
\`\`\`

The messages go in the model, for example \`[Required(ErrorMessage = "Enter the customer email")]\`. With \`EditForm\`, each field is checked when its value changes, and the whole form on save. Those are the two moments in the drawing above.

Two things are worth knowing about this library. Without \`ShrinkLabel\`, the label starts inside the empty box, like a placeholder, and moves up when you type. And when there is an error, the message takes the place of the hint. If the format was only in the hint, it disappears just when it is needed, so repeat it in the message.

Validation does not erase what was typed here, because it lives in \`_form\`. What does erase it is your own code, if it closes the dialog or resets the model before knowing that the save worked.

**Step 7. If it is long, use steps**

Go back to step 1 first and remove fields. If there are still many after that, and they deal with different subjects, split them: one subject per screen.

![Two phones. In the first, the fields run on with no end in sight. In the second it says Step 2 of 3, with two delivery fields, the customer already chosen and buttons to go back and on.](figure/uiux-4-forms-steps "All in one go and in steps. Conceptual sketch.")

Each step says how much is left, lets people go back without losing anything and does not ask again for what they already answered. Do not split a form that gets filled in twenty times a day. Someone who knows it by heart moves faster with everything on one screen.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Ask only for the data someone uses later | Add one field per table column |
| One column, in the order of the paper or the call | Two columns so it fits without scrolling |
| A label that is always visible above the field | \`placeholder\` as the only label |
| Radio buttons for a few options | A drop-down list to choose between two |
| Check on save, or on leaving a field with something in it | Show the error on the first letter |
| "Enter an email with @, like ana@example.com" | "Invalid field" |
| Bring the form back with everything that was typed | Empty the fields when something fails |

**Exercise**

This is the form for creating a customer. Here is what you know: customers call on the phone, and the first thing they say is whether they are a person or a company. Then they give their name and their tax ID, which always has nine digits. They are all in the same country. Nobody remembers ever using the second phone.

\`\`\`blade
<form method="POST" action="{{ route('customers.store') }}">
    @csrf
    <div class="grid grid-cols-2 gap-4">
        <input name="name" placeholder="Name *">
        <input name="tax_id" placeholder="Tax ID *">
        <input name="phone" placeholder="Phone">
        <input name="phone_2" placeholder="Phone 2">
        <select name="type">
            <option>Person</option>
            <option>Company</option>
        </select>
        <input name="country" placeholder="Country *">
    </div>
    <button>Submit</button>
</form>
\`\`\`

Rewrite it with \`<x-ui.field>\`. Then write the message for a tax ID with eight digits.

**One possible solution**

\`\`\`blade
<form method="POST" action="{{ route('customers.store') }}" novalidate>
    @csrf
    <fieldset class="mb-5">
        <legend class="font-medium">Customer type</legend>
        @foreach (['person' => 'Person', 'company' => 'Company'] as $type => $text)
            <label class="mr-4">
                <input type="radio" name="type" value="{{ $type }}" @checked(old('type') === $type)> {{ $text }}
            </label>
        @endforeach
        @error('type') <p class="text-sm font-medium text-danger">{{ $message }}</p> @enderror
    </fieldset>
    <x-ui.field name="name" label="Name" class="w-full" />
    <x-ui.field name="tax_id" label="Tax ID" hint="9 digits, without dashes" inputmode="numeric" class="w-36" />
    <x-ui.field name="phone" label="Phone" type="tel" optional class="w-44" />
    <x-ui.button type="submit" variant="primary">Save customer</x-ui.button>
</form>
\`\`\`

Country goes, because the answer is always the same and the system can fill it in. The second phone goes too, because nobody uses it. The type moves to the top, which is where it comes in the call, and becomes radio buttons because there are only two. It starts with nothing selected, so nobody saves "Person" by accident.

The tax ID has a hint and a short box, and the phone says it is optional. The asterisks are no longer needed. The message could be "The tax ID has 9 digits, without dashes", which repeats the format. If you add the summary at the top, give the first radio button \`id="type"\` so that its link leads somewhere.

**Review**

- Can you say who uses each piece of data you ask for?
- With every field filled in, can you still tell what each one is?
- Does the hint show up before someone makes the mistake?
- If you save with a mistake on purpose, how much of what you typed is lost?
- Is the message enough to fix it without asking anyone?

What gets saved with a form ends up in a list. In [lesson 5](#blog/article/curso-uiux-5-tablas) you will put a table with hundreds of rows in order.`,
}
