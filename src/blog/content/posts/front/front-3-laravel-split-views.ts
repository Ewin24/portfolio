import type { BlogPost } from '../../../types'

export const front3LaravelSplitViews: Omit<BlogPost, 'readingTime'> = {
  id: 'front-3-laravel-split-views',
  slug: 'curso-front-3-laravel-partir-vistas',
  series: 'Front-End in Large Apps',
  seriesOrder: 3,
  title: 'Front, lección 3: cómo partir una vista Blade que se volvió demasiado larga',
  titleEn: 'Front End, Lesson 3: How to Split a Blade View That Has Grown Too Long',
  date: '2026-12-15',
  tags: ['frontend', 'Laravel', 'Blade', 'PHP'],
  category: 'frontend',
  featured: false,
  excerpt:
    'Tomamos el detalle de un pedido escrito en un solo archivo y lo convertimos en una página que se lee como un índice. Por el camino ves cuándo usar un layout con slots, un include, un componente anónimo o uno con clase, y cuándo conviene no partir.',
  excerptEn:
    'We take an order detail page written as a single file and turn it into a page that reads like a table of contents. Along the way you see when to use a layout with slots, an include, an anonymous component or one with a class, and when it is better not to split.',
  content: `Al terminar esta lección vas a poder tomar una vista Blade larga y convertirla en una página que se lee como un índice. Vas a saber qué herramienta usar para cada pedazo, y también cuándo dejarlo donde está.

En [la lección 2](#blog/article/curso-front-2-laravel-carpetas) decidimos en qué carpeta va cada archivo. Ahora los escribimos, con el detalle de un pedido, la vista \`orders/show\`.

**El problema: una página que hay que leer entera**

Así empieza una página de detalle que creció sin que nadie la partiera:

\`\`\`blade
{{-- resources/views/orders/show.blade.php, the first lines --}}
@extends('layouts.app')

@section('content')
    <div class="flex items-center justify-between border-b border-border pb-4">
        <h1 class="text-xl font-bold text-text">Order {{ $order->id }}</h1>
        @if ($order->canBeConfirmed())
            <form method="POST" action="{{ route('orders.confirm', $order) }}">
                @csrf
                <button class="rounded bg-brand px-4 py-2 font-bold text-white">Confirm</button>
            </form>
        @endif
        <button type="button" class="rounded bg-danger px-4 py-2 text-white">Cancel order</button>
    </div>

    <h2 class="mt-6 font-bold text-text">Customer</h2>
    <p>{{ $order->customer->name }}</p>
    <p class="text-text-muted">{{ $order->customer->email }}</p>
\`\`\`

Después vienen la tabla de líneas, el historial, el diálogo para cancelar y un script. Nada está mal escrito. El problema aparece al cambiar algo. Para mover el historial tienes que encontrar dónde empieza y dónde termina, entre etiquetas \`div\` que cierran otras cosas. El botón de confirmar repite las mismas clases que todos los botones de la aplicación, así que cambiar el estilo de los botones significa tocar cada página.

Antes de escribir código, marca los pedazos sobre la pantalla. Cada número es un candidato a archivo:

![Maqueta del detalle del pedido 1042 con cuatro números: el encabezado con los botones, los datos del cliente, la tabla de líneas y el historial.](figure/front-3-laravel-split-views-screen "Los pedazos se ven en la pantalla antes que en el código. Esquema conceptual.")

**Paso 1. Escribe el layout como un componente**

El layout es lo que rodea a todas las páginas. Vive en \`components/layouts/app.blade.php\`:

\`\`\`blade
{{-- resources/views/components/layouts/app.blade.php --}}
@props(['title'])

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title }}</title>
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <main>{{ $slot }}</main>

        @stack('scripts')
    </body>
</html>
\`\`\`

Lo que la página escriba entre \`<x-layouts.app>\` y \`</x-layouts.app>\` llega en \`$slot\`. El título llega como un atributo. La línea de \`@vite\` carga los estilos y el JavaScript, y es tema de [la lección 6](#blog/article/curso-front-6-importar).

Vas a encontrar la otra forma en muchos proyectos: \`@extends('layouts.app')\` con \`@section\` y \`@yield\`. Existen las dos porque la herencia de plantillas era [la manera principal de hacerlo antes de que hubiera componentes](https://laravel.com/docs/13.x/blade#layouts-using-template-inheritance), y sigue funcionando. Para algo nuevo, empieza con el componente. Es el mismo mecanismo que vas a usar para un botón, y las páginas declaran en una etiqueta lo que le pasan al layout.

Si tu aplicación ya usa \`@extends\`, no la conviertas entera para empezar a partir vistas. Dentro de una \`@section\` puedes usar todos los componentes de esta lección. Lo que conviene evitar es tener dos layouts que deben verse igual, uno de cada tipo. Cada cambio del menú se hace dos veces, y un día se olvida uno.

**Paso 2. Elige entre incluir y crear un componente**

\`@include\` trae otro archivo y [le deja ver todas las variables](https://laravel.com/docs/13.x/blade#including-subviews) de la vista que lo llama. Un componente solo ve lo que le pasas en la etiqueta. De esa diferencia salen casi todas las demás:

![Tabla que compara @include con un componente: qué variables ve, si acepta contenido adentro, qué pasa si el archivo no existe y con cuál empezar.](figure/front-3-laravel-split-views-include "Lo que cambia entre incluir un archivo y usar un componente.")

Ver todo es cómodo el primer día. El costo llega cuando alguien cambia el nombre de \`$order\` en la página y se rompe un parcial que nadie abrió, o cuando el parcial usa la variable de un \`@foreach\` que estaba dos archivos más arriba. Si lo incluye una sola página, eso se controla. Si lo incluyen cinco, cada una tiene que tener las mismas variables con los mismos nombres.

La regla por defecto es esta. Si el pedazo pertenece a una sola página, usa \`@include\`. En cuanto lo necesita un segundo lugar, conviértelo en componente y declara lo que recibe. La excepción es el formulario que comparten \`create\` y \`edit\`, porque las dos páginas cambian juntas. Cuando quieras un parcial que no herede nada, existe \`@includeIsolated\`, aunque en ese punto un componente suele quedar más claro.

**Paso 3. Declara lo que el componente recibe**

Estos son los dos componentes que necesita el encabezado de la página:

\`\`\`blade
{{-- resources/views/components/ui/button.blade.php --}}
@props(['variant' => 'secondary'])

<button {{ $attributes->class([
    'rounded px-4 py-2 font-bold',
    'bg-brand text-white' => $variant === 'primary',
    'border border-border text-text' => $variant === 'secondary',
    'bg-danger text-white' => $variant === 'danger',
])->merge(['type' => 'button']) }}>{{ $slot }}</button>

{{-- resources/views/components/ui/page-header.blade.php --}}
@props(['title'])

<header {{ $attributes->class('flex items-center justify-between') }}>
    <h1 class="text-xl font-bold text-text">{{ $title }}</h1>
    @isset($actions)
        <div class="flex gap-2">{{ $actions }}</div>
    @endisset
</header>
\`\`\`

\`@props\` es la lista de lo que el componente entiende. \`'variant' => 'secondary'\` tiene un valor por defecto. \`'title'\` no lo tiene, así que es obligatorio: si lo olvidas, PHP avisa de una variable que no existe. Eso te conviene, porque te enteras apenas abres la página que se equivocó.

Todo lo que no está en \`@props\` queda en \`$attributes\`, y ahí viajan \`id\`, \`type\`, \`disabled\` o un \`data-\`. Si no imprimes \`$attributes\`, esos atributos se pierden sin aviso. Es un error fácil de cometer en el primer componente.

Los dos métodos que ves [tratan las clases y los demás atributos de forma distinta](https://laravel.com/docs/13.x/blade#default-merged-attributes). Las clases se suman: \`<x-ui.button class="mt-4">\` conserva las suyas y agrega \`mt-4\`. El resto se reemplaza: \`merge(['type' => 'button'])\` es un valor por defecto, y \`<x-ui.button type="submit">\` gana. Ese valor importa, porque un \`<button>\` sin tipo dentro de un formulario lo envía.

Sumar clases no resuelve choques. Si pasas \`class="bg-danger"\` a un botón que ya tiene \`bg-brand\`, quedan las dos, y cuál se ve depende del orden en la hoja de estilos. Desde afuera pasa solo lo que tiene que ver con el lugar, como márgenes y ancho. Para los colores están las variantes, y la [lección 7](#blog/article/curso-front-7-estilos) vuelve sobre eso.

Por último, \`$actions\` es un slot con nombre. La página lo llena con \`<x-slot:actions>\`, y el \`@isset\` permite que otra página no lo mande.

**Paso 4. Deja la clase para cuando haya algo que calcular**

Los componentes anteriores son anónimos: un archivo y nada más. Un componente también puede tener una clase de PHP, que se crea con \`php artisan make:component Orders/LinesTable\`. La tabla de líneas la aprovecha, porque muestra la columna de descuento solo si alguna línea tiene uno:

\`\`\`php
namespace App\\View\\Components\\Orders;

use Illuminate\\Support\\Collection;
use Illuminate\\View\\Component;
use Illuminate\\View\\View;

class LinesTable extends Component
{
    public bool $showsDiscount;

    public function __construct(public Collection $lines)
    {
        $this->showsDiscount = $lines->contains(fn ($line) => $line->discount > 0);
    }

    public function render(): View
    {
        return view('components.orders.lines-table');
    }
}
\`\`\`

Con clase ya no usas \`@props\`. Los parámetros del constructor hacen ese trabajo, y las propiedades públicas llegan a la plantilla como variables. Puedes probar esa decisión sin dibujar HTML, y el archivo Blade queda solo con marcado.

Empieza siempre con un componente anónimo. Si un día necesitas la clase, la agregas y las páginas que ya usan \`<x-orders.lines-table>\` no cambian. Cuida lo que pones ahí: la clase prepara cómo se muestra un dato. El total del pedido es una regla del negocio y va en el modelo.

![Preguntas en orden. Si se lee bien dentro de la página y solo se usa ahí, se queda. Si lo usa una sola página, parcial con include. Si calcula algo para mostrarse, componente con clase. Si no, componente anónimo.](figure/front-3-laravel-split-views-which "Qué hacer con cada pedazo.")

**Paso 5. Scripts que viajan con su componente**

A veces una pieza necesita un poco de JavaScript. \`@push\` lo manda a una pila con nombre, y el \`@stack('scripts')\` del layout la imprime. Si la pieza se repite, \`@once\` evita que el script salga una vez por cada copia:

\`\`\`blade
{{-- resources/views/components/ui/copy-button.blade.php --}}
@props(['text'])

<x-ui.button :data-copy="$text">Copy</x-ui.button>

@once
    @push('scripts')
        <script>
            document.addEventListener('click', (event) => {
                const button = event.target.closest('[data-copy]');
                if (button) navigator.clipboard.writeText(button.dataset.copy);
            });
        </script>
    @endpush
@endonce
\`\`\`

Sin \`@once\`, una página con diez botones de copiar registraría el mismo evento diez veces. \`@pushOnce\` hace las dos cosas en una sola directiva. Esto sirve para unas pocas líneas. Un script más largo va en su propio archivo, como explica la lección 6.

El lugar del \`@stack\` importa. [La pila imprime lo que ya se agregó en ese momento](https://laravel.com/docs/13.x/blade#stacks), y lo que llegue después se pierde sin error. Este es el orden en que se ejecuta todo:

![Orden de ejecución: primero la página y sus componentes, que agregan scripts a la pila, luego el layout de arriba hacia abajo, y al final el stack que imprime lo agregado.](figure/front-3-laravel-split-views-stack "La página se ejecuta antes que el layout que la rodea.")

La página va primero, así que lo que agregan sus componentes siempre llega. El riesgo está en los componentes del propio layout. Un aviso dibujado debajo del \`@stack\` pierde su script. Por eso la pila va al final de \`body\`.

**Paso 6. El resultado: una página que se lee como un índice**

Con las piezas listas, \`orders/show\` queda así:

\`\`\`blade
{{-- resources/views/orders/show.blade.php --}}
{{-- Receives: $order, with customer, lines.product and history --}}
<x-layouts.app :title="'Order '.$order->id">
    <x-ui.page-header :title="'Order '.$order->id">
        <x-slot:actions>
            @include('orders.partials.actions')
        </x-slot>
    </x-ui.page-header>

    @include('orders.partials.customer')

    <x-orders.lines-table :lines="$order->lines" class="mt-6" />

    @include('orders.partials.history')

    @include('orders.partials.cancel-dialog')
</x-layouts.app>
\`\`\`

Cada línea dice qué hay en la pantalla, en el mismo orden. Para cambiar el historial abres el historial. El formulario de confirmar vive en \`actions\`, junto al botón para cancelar, y los dos usan \`<x-ui.button>\`.

![Dos árboles. A la izquierda, orders/show con encabezado, cliente, líneas, historial, diálogo y script en un archivo. A la derecha, orders/show con el layout y, dentro, page-header con actions, customer, lines-table, history y cancel-dialog.](figure/front-3-laravel-split-views-cut "La misma página, en un archivo y en piezas.")

Haz el corte en este orden: primero los botones y etiquetas que ya se repiten, después los bloques grandes, y el layout cuando la página ya sea corta. Mueve un pedazo, recarga, compara y guarda el cambio en Git. Si mueves y mejoras a la vez, no vas a saber cuál de las dos cosas rompió la página.

**Paso 7. Componentes dentro de un bucle**

Cada uso de un componente dibuja una vista. Una tabla de cincuenta filas con dos componentes por fila dibuja cien. Antes de preocuparte por eso, revisa si alguna fila hace una consulta, porque cada consulta es un viaje a la base de datos. Carga las relaciones en el controlador, como en la lección 2.

Si mediste y el dibujo pesa, pasa la lista completa a un solo componente y deja el \`@foreach\` adentro. \`lines-table\` ya funciona así. Otra opción es mostrar menos filas por página.

**Paso 8. Cuándo dejar de partir**

Una página hecha de treinta archivos también es difícil de leer. Un pedazo es demasiado pequeño cuando no le encuentras un nombre mejor que su etiqueta, como \`title-text\`. También cuando recibe casi tantos datos como líneas tiene, o cuando siempre terminas abriéndolo para entender la página. En esos casos devuélvelo a su lugar.

La cantidad de líneas sirve solo de aviso. Una tabla larga con doce columnas simples se lee bien en un solo archivo.

**Qué hacer y qué no hacer**

| Qué hacer | Qué no hacer |
|---|---|
| Escribir los layouts nuevos como componente | Mantener dos layouts iguales, uno de cada tipo |
| Incluir un parcial desde su propia página | Incluirlo desde cinco y confiar en sus variables |
| Declarar en \`@props\` todo lo que se usa | Usar \`$order\` en un componente sin declararlo |
| Imprimir \`$attributes\` en el elemento principal | Agregar una prop para cada \`id\` o \`data-\` |
| Pasar márgenes desde afuera | Pasar colores que chocan con los del componente |
| Empezar anónimo y agregar la clase después | Crear una clase vacía para cada componente |
| Poner \`@stack\` al final de \`body\` | Ponerlo antes de componentes que le agregan scripts |

**Ejercicio**

Este es un pedazo del formulario de clientes. Los dos campos son iguales salvo por unos pocos datos. Escribe un componente \`ui.field\` que los reemplace. Decide qué va en \`@props\` y qué dejas pasar por \`$attributes\`.

\`\`\`blade
<label for="name">Name</label>
<input id="name" name="name" type="text" value="{{ old('name', $customer->name) }}"
    class="w-full rounded border border-border px-3 py-2">
@error('name')
    <p class="text-sm text-danger">{{ $message }}</p>
@enderror

<label for="email">Email</label>
<input id="email" name="email" type="email" value="{{ old('email', $customer->email) }}"
    class="w-full rounded border border-border px-3 py-2" autocomplete="email">
@error('email')
    <p class="text-sm text-danger">{{ $message }}</p>
@enderror
\`\`\`

**Una solución posible**

\`\`\`blade
{{-- resources/views/components/ui/field.blade.php --}}
@props(['name', 'label', 'value' => ''])

<div>
    <label for="{{ $name }}">{{ $label }}</label>
    <input id="{{ $name }}" name="{{ $name }}" value="{{ old($name, $value) }}"
        {{ $attributes->class('w-full rounded border border-border px-3 py-2')->merge(['type' => 'text']) }}>
    @error($name)
        <p class="text-sm text-danger">{{ $message }}</p>
    @enderror
</div>

{{-- In the view --}}
<x-ui.field name="name" label="Name" :value="$customer->name" />
<x-ui.field name="email" label="Email" type="email" autocomplete="email" :value="$customer->email" />
\`\`\`

\`name\`, \`label\` y \`value\` son props porque el componente los usa en más de un lugar o los pone fuera del \`input\`. \`autocomplete\` no aparece en el componente: pasa por \`$attributes\`, y mañana \`required\` o \`maxlength\` pasan igual. \`type\` también viaja por ahí, con \`text\` como valor por defecto.

Puede sorprenderte que \`@error\` funcione, si dijimos que un componente solo ve lo que le pasas. La variable \`$errors\` es una excepción, porque [Laravel la comparte con todas las vistas](https://laravel.com/docs/13.x/validation#quick-displaying-the-validation-errors). \`$customer\` no está compartida, y por eso la página pasa el valor.

**Repaso**

- ¿La página se entiende leyendo solo los nombres de sus piezas?
- ¿Algún parcial se incluye desde páginas que no cambian juntas?
- ¿Cada componente declara lo que usa e imprime \`$attributes\`?
- ¿Alguna clase de componente decide una regla del negocio?
- ¿Los scripts de una pieza repetida salen una sola vez?
- ¿Hay alguna pieza que siempre abres para entender la página?

Ya tienes las carpetas y las piezas en Laravel. En [la lección 4](#blog/article/curso-front-4-blazor-carpetas) hacemos las mismas preguntas en Blazor.`,
  contentEn: `By the end of this lesson you will be able to take a long Blade view and turn it into a page that reads like a table of contents. You will know which tool to use for each piece, and also when to leave it where it is.

In [lesson 2](#blog/article/curso-front-2-laravel-carpetas) we decided which folder each file goes in. Now we write them, using the order detail page, the \`orders/show\` view.

**The problem: a page you have to read from top to bottom**

This is how a detail page starts when it grew and nobody split it:

\`\`\`blade
{{-- resources/views/orders/show.blade.php, the first lines --}}
@extends('layouts.app')

@section('content')
    <div class="flex items-center justify-between border-b border-border pb-4">
        <h1 class="text-xl font-bold text-text">Order {{ $order->id }}</h1>
        @if ($order->canBeConfirmed())
            <form method="POST" action="{{ route('orders.confirm', $order) }}">
                @csrf
                <button class="rounded bg-brand px-4 py-2 font-bold text-white">Confirm</button>
            </form>
        @endif
        <button type="button" class="rounded bg-danger px-4 py-2 text-white">Cancel order</button>
    </div>

    <h2 class="mt-6 font-bold text-text">Customer</h2>
    <p>{{ $order->customer->name }}</p>
    <p class="text-text-muted">{{ $order->customer->email }}</p>
\`\`\`

After that come the lines table, the history, the dialog for cancelling and a script. Nothing here is badly written. The trouble starts when you change something. To move the history you have to find where it begins and where it ends, among \`div\` tags that close other things. The confirm button repeats the same classes as every button in the application, so changing the style of the buttons means touching every page.

Before you write code, mark the pieces on the screen. Each number is a candidate for its own file:

![A mock-up of the detail page of order 1042 with four numbers: the header with the buttons, the customer data, the lines table and the history.](figure/front-3-laravel-split-views-screen "You can see the pieces on the screen before you see them in the code. Conceptual sketch.")

**Step 1. Write the layout as a component**

The layout is what surrounds every page. It lives in \`components/layouts/app.blade.php\`:

\`\`\`blade
{{-- resources/views/components/layouts/app.blade.php --}}
@props(['title'])

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title }}</title>
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <main>{{ $slot }}</main>

        @stack('scripts')
    </body>
</html>
\`\`\`

Whatever the page writes between \`<x-layouts.app>\` and \`</x-layouts.app>\` arrives in \`$slot\`. The title arrives as an attribute. The \`@vite\` line loads the styles and the JavaScript, and it is the subject of [lesson 6](#blog/article/curso-front-6-importar).

You will find the other form in many projects: \`@extends('layouts.app')\` with \`@section\` and \`@yield\`. Both exist because template inheritance was [the main way to do this before there were components](https://laravel.com/docs/13.x/blade#layouts-using-template-inheritance), and it still works. For something new, start with the component. It is the same mechanism you will use for a button, and pages declare in a tag what they pass to the layout.

If your application already uses \`@extends\`, do not convert all of it before you start splitting views. Every component in this lesson works inside a \`@section\`. What you should avoid is keeping two layouts that must look the same, one of each kind. Every change to the menu is made twice, and one day somebody forgets the second.

**Step 2. Choose between including and creating a component**

\`@include\` brings in another file and [lets it see every variable](https://laravel.com/docs/13.x/blade#including-subviews) of the view that calls it. A component only sees what you pass in the tag. Nearly all the other differences follow from that one:

![A table comparing @include with a component: which variables it sees, whether it accepts content inside, what happens when the file does not exist and which to start with.](figure/front-3-laravel-split-views-include "What changes between including a file and using a component.")

Seeing everything is comfortable on the first day. The cost arrives when someone renames \`$order\` in the page and breaks a partial nobody opened, or when the partial uses the variable of a \`@foreach\` that sits two files above. If a single page includes it, you can keep that under control. If five do, each of them must have the same variables under the same names.

The default rule is this. If the piece belongs to a single page, use \`@include\`. As soon as a second place needs it, turn it into a component and declare what it receives. The exception is the form shared by \`create\` and \`edit\`, because those two pages change together. When you want a partial that inherits nothing there is \`@includeIsolated\`, although by then a component is usually clearer.

**Step 3. Declare what the component receives**

These are the two components the page header needs:

\`\`\`blade
{{-- resources/views/components/ui/button.blade.php --}}
@props(['variant' => 'secondary'])

<button {{ $attributes->class([
    'rounded px-4 py-2 font-bold',
    'bg-brand text-white' => $variant === 'primary',
    'border border-border text-text' => $variant === 'secondary',
    'bg-danger text-white' => $variant === 'danger',
])->merge(['type' => 'button']) }}>{{ $slot }}</button>

{{-- resources/views/components/ui/page-header.blade.php --}}
@props(['title'])

<header {{ $attributes->class('flex items-center justify-between') }}>
    <h1 class="text-xl font-bold text-text">{{ $title }}</h1>
    @isset($actions)
        <div class="flex gap-2">{{ $actions }}</div>
    @endisset
</header>
\`\`\`

\`@props\` is the list of what the component understands. \`'variant' => 'secondary'\` has a default value. \`'title'\` has none, so it is required: if you forget it, PHP complains about a variable that does not exist. That works in your favor, because you find out as soon as you open the page that made the mistake.

Everything that is not in \`@props\` stays in \`$attributes\`, and that is how \`id\`, \`type\`, \`disabled\` or a \`data-\` attribute travel. If you do not print \`$attributes\`, they are lost without warning. It is an easy mistake to make in your first component.

The two methods you see [treat classes and other attributes differently](https://laravel.com/docs/13.x/blade#default-merged-attributes). Classes add up: \`<x-ui.button class="mt-4">\` keeps its own and adds \`mt-4\`. The rest are replaced: \`merge(['type' => 'button'])\` is a default value, and \`<x-ui.button type="submit">\` wins. That default matters, because a \`<button>\` with no type inside a form submits it.

Adding classes does not settle conflicts. If you pass \`class="bg-danger"\` to a button that already has \`bg-brand\`, both stay, and which one you see depends on their order in the stylesheet. From outside, pass only what has to do with the place, such as margins and width. Colors are what the variants are for, and [lesson 7](#blog/article/curso-front-7-estilos) comes back to that.

Finally, \`$actions\` is a named slot. The page fills it with \`<x-slot:actions>\`, and the \`@isset\` lets another page leave it out.

**Step 4. Save the class for when there is something to work out**

The components so far are anonymous: one file and nothing else. A component can also have a PHP class, which you create with \`php artisan make:component Orders/LinesTable\`. The lines table makes good use of it, because it shows the discount column only if some line has one:

\`\`\`php
namespace App\\View\\Components\\Orders;

use Illuminate\\Support\\Collection;
use Illuminate\\View\\Component;
use Illuminate\\View\\View;

class LinesTable extends Component
{
    public bool $showsDiscount;

    public function __construct(public Collection $lines)
    {
        $this->showsDiscount = $lines->contains(fn ($line) => $line->discount > 0);
    }

    public function render(): View
    {
        return view('components.orders.lines-table');
    }
}
\`\`\`

With a class you no longer use \`@props\`. The constructor parameters do that job, and public properties reach the template as variables. You can test that decision without drawing any HTML, and the Blade file is left with just markup.

Always start with an anonymous component. If one day you need the class, you add it, and the pages that already use \`<x-orders.lines-table>\` do not change. Be careful with what you put there: the class prepares how a value is shown. The order total is a business rule and belongs in the model.

![Questions in order. If it reads well inside the page and is only used there, it stays. If a single page uses it, a partial with include. If it works something out in order to be shown, a component with a class. Otherwise, an anonymous component.](figure/front-3-laravel-split-views-which "What to do with each piece.")

**Step 5. Scripts that travel with their component**

Sometimes a piece needs a bit of JavaScript. \`@push\` sends it to a named stack, and the \`@stack('scripts')\` in the layout prints it. If the piece repeats, \`@once\` keeps the script from coming out once per copy:

\`\`\`blade
{{-- resources/views/components/ui/copy-button.blade.php --}}
@props(['text'])

<x-ui.button :data-copy="$text">Copy</x-ui.button>

@once
    @push('scripts')
        <script>
            document.addEventListener('click', (event) => {
                const button = event.target.closest('[data-copy]');
                if (button) navigator.clipboard.writeText(button.dataset.copy);
            });
        </script>
    @endpush
@endonce
\`\`\`

Without \`@once\`, a page with ten copy buttons would register the same event ten times. \`@pushOnce\` does both things in a single directive. This is fine for a few lines. A longer script goes in a file of its own, as lesson 6 explains.

Where you put \`@stack\` matters. [The stack prints what has been added up to that moment](https://laravel.com/docs/13.x/blade#stacks), and whatever arrives later is lost with no error. This is the order in which everything runs:

![Order of execution: first the page and its components, which add scripts to the stack, then the layout from top to bottom, and last the stack that prints what was added.](figure/front-3-laravel-split-views-stack "The page runs before the layout that surrounds it.")

The page goes first, so what its components add always arrives. The risk is in the components of the layout itself. A notice drawn below the \`@stack\` loses its script. That is why the stack goes at the end of \`body\`.

**Step 6. The result: a page that reads like a table of contents**

With the pieces ready, \`orders/show\` looks like this:

\`\`\`blade
{{-- resources/views/orders/show.blade.php --}}
{{-- Receives: $order, with customer, lines.product and history --}}
<x-layouts.app :title="'Order '.$order->id">
    <x-ui.page-header :title="'Order '.$order->id">
        <x-slot:actions>
            @include('orders.partials.actions')
        </x-slot>
    </x-ui.page-header>

    @include('orders.partials.customer')

    <x-orders.lines-table :lines="$order->lines" class="mt-6" />

    @include('orders.partials.history')

    @include('orders.partials.cancel-dialog')
</x-layouts.app>
\`\`\`

Each line says what is on the screen, in the same order. To change the history you open the history. The confirm form lives in \`actions\`, next to the button for cancelling, and both use \`<x-ui.button>\`.

![Two trees. On the left, orders/show with header, customer, lines, history, dialog and script in one file. On the right, orders/show with the layout and, inside it, page-header with actions, customer, lines-table, history and cancel-dialog.](figure/front-3-laravel-split-views-cut "The same page, in one file and in pieces.")

Make the cut in this order: first the buttons and badges that already repeat, then the large blocks, and the layout once the page is short. Move one piece, reload, compare and commit. If you move and improve at the same time, you will not know which of the two broke the page.

**Step 7. Components inside a loop**

Each use of a component draws a view. A table of fifty rows with two components per row draws a hundred. Before you worry about that, check whether any row runs a query, because each query is a trip to the database. Load the relationships in the controller, as in lesson 2.

If you have measured and the drawing is heavy, pass the whole list to a single component and keep the \`@foreach\` inside. \`lines-table\` already works that way. Another option is to show fewer rows per page.

**Step 8. When to stop splitting**

A page made of thirty files is hard to read too. A piece is too small when you cannot find a better name for it than its tag, such as \`title-text\`. The same goes when it receives almost as many values as it has lines, or when you always end up opening it to understand the page. In those cases put it back where it was.

The number of lines is only a warning. A long table with twelve simple columns reads well in a single file.

**What to do and what not to do**

| What to do | What not to do |
|---|---|
| Write new layouts as a component | Maintain two identical layouts, one of each kind |
| Include a partial from its own page | Include it from five and trust their variables |
| Declare in \`@props\` everything you use | Use \`$order\` in a component without declaring it |
| Print \`$attributes\` on the main element | Add a prop for every \`id\` or \`data-\` |
| Pass margins from outside | Pass colors that clash with the component's own |
| Start anonymous and add the class later | Create an empty class for every component |
| Put \`@stack\` at the end of \`body\` | Put it before components that add scripts to it |

**Exercise**

This is part of the customer form. The two fields are the same except for a few values. Write a \`ui.field\` component that replaces them. Decide what goes in \`@props\` and what you let through \`$attributes\`.

\`\`\`blade
<label for="name">Name</label>
<input id="name" name="name" type="text" value="{{ old('name', $customer->name) }}"
    class="w-full rounded border border-border px-3 py-2">
@error('name')
    <p class="text-sm text-danger">{{ $message }}</p>
@enderror

<label for="email">Email</label>
<input id="email" name="email" type="email" value="{{ old('email', $customer->email) }}"
    class="w-full rounded border border-border px-3 py-2" autocomplete="email">
@error('email')
    <p class="text-sm text-danger">{{ $message }}</p>
@enderror
\`\`\`

**One possible solution**

\`\`\`blade
{{-- resources/views/components/ui/field.blade.php --}}
@props(['name', 'label', 'value' => ''])

<div>
    <label for="{{ $name }}">{{ $label }}</label>
    <input id="{{ $name }}" name="{{ $name }}" value="{{ old($name, $value) }}"
        {{ $attributes->class('w-full rounded border border-border px-3 py-2')->merge(['type' => 'text']) }}>
    @error($name)
        <p class="text-sm text-danger">{{ $message }}</p>
    @enderror
</div>

{{-- In the view --}}
<x-ui.field name="name" label="Name" :value="$customer->name" />
<x-ui.field name="email" label="Email" type="email" autocomplete="email" :value="$customer->email" />
\`\`\`

\`name\`, \`label\` and \`value\` are props because the component uses them in more than one place or puts them outside the \`input\`. \`autocomplete\` does not appear in the component: it goes through \`$attributes\`, and tomorrow \`required\` or \`maxlength\` will do the same. \`type\` travels that way too, with \`text\` as its default.

You may be surprised that \`@error\` works, since we said a component only sees what you pass it. The \`$errors\` variable is an exception, because [Laravel shares it with every view](https://laravel.com/docs/13.x/validation#quick-displaying-the-validation-errors). \`$customer\` is not shared, which is why the page passes the value.

**Review**

- Can you understand the page by reading only the names of its pieces?
- Is any partial included from pages that do not change together?
- Does each component declare what it uses and print \`$attributes\`?
- Does any component class decide a business rule?
- Do the scripts of a repeated piece come out only once?
- Is there a piece you always open in order to understand the page?

You now have the folders and the pieces in Laravel. In [lesson 4](#blog/article/curso-front-4-blazor-carpetas) we ask the same questions in Blazor.`,
  relatedIds: ['front-2-laravel-folders', 'front-7-styles', 'front-8-giant-view'],
}
