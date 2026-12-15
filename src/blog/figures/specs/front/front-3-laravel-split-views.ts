import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const pieces: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El encabezado se parece al de todas las páginas: será un componente general.', en: 'The header looks like the one on every page: it will be a general component.' },
    { es: 'Los datos del cliente solo salen así en esta página: serán un parcial.', en: 'The customer data only looks like this on this page: it will be a partial.' },
    { es: 'La tabla de líneas sabe de pedidos y sirve en otras pantallas: será un componente de pedidos.', en: 'The lines table knows about orders and works on other screens: it will be an orders component.' },
    { es: 'El historial es otro trozo de esta página.', en: 'The history is another chunk of this page.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        {
          kind: 'row',
          align: 'between',
          mark: 1,
          blocks: [
            { kind: 'heading', text: 'Order 1042', size: 'lg' },
            { kind: 'row', align: 'end', blocks: [{ kind: 'button', text: 'Confirm', look: 'primary' }, { kind: 'button', text: 'Cancel order', look: 'danger' }] },
          ],
        },
        { kind: 'region', mark: 2, step: 2, label: 'Customer', blocks: [{ kind: 'text', text: 'Ana Ruiz', strong: true }, { kind: 'text', text: 'ana@example.com', tone: 'muted' }] },
        {
          kind: 'region',
          mark: 3,
          step: 3,
          label: 'Lines',
          blocks: [{ kind: 'table', head: ['Product', 'Quantity', 'Price'], rows: [['Desk lamp', '2', '30.00'], ['Notebook', '5', '4.00']], right: [1, 2] }],
        },
        { kind: 'region', mark: 4, step: 4, label: 'History', blocks: [{ kind: 'lines', count: 2 }] },
      ],
    },
  ],
  legend: [
    { text: { es: 'ui.page-header, con los botones en un slot', en: 'ui.page-header, with the buttons in a slot' }, step: 1 },
    { text: { es: 'orders/partials/customer', en: 'orders/partials/customer' }, step: 2 },
    { text: { es: 'orders.lines-table', en: 'orders.lines-table' }, step: 3 },
    { text: { es: 'orders/partials/history', en: 'orders/partials/history' }, step: 4 },
  ],
}

const include: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Pregunta', en: 'Question' },
  steps: [
    { es: 'El parcial ve todo lo de la página. El componente, lo que le pasas.', en: 'The partial sees everything in the page. The component sees what you pass it.' },
    { es: 'Solo el componente puede envolver contenido.', en: 'Only the component can wrap content.' },
    { es: 'Un componente que no existe falla antes, al compilar.', en: 'A component that does not exist fails earlier, at compile time.' },
    { es: 'La cantidad de lugares que lo usan decide por dónde empezar.', en: 'How many places use it decides where to start.' },
  ],
  columns: [
    { heading: { es: '@include', en: '@include' } },
    { heading: { es: 'Componente', en: 'Component' }, emphasis: true },
  ],
  rows: [
    {
      title: { es: 'Qué variables ve', en: 'Which variables it sees' },
      step: 1,
      cells: [
        { text: { es: 'Todas las de la página', en: 'All of the page’s variables' }, note: { es: 'también las que no necesita', en: 'including the ones it does not need' } },
        { text: { es: 'Las que declara en @props', en: 'The ones it declares in @props' } },
      ],
    },
    {
      title: { es: 'Acepta contenido adentro', en: 'Accepts content inside' },
      step: 2,
      cells: [{ text: { es: 'No', en: 'No' } }, { text: { es: 'Sí, con slots', en: 'Yes, through slots' } }],
    },
    {
      title: { es: 'Si el archivo no existe', en: 'If the file does not exist' },
      step: 3,
      cells: [
        { text: { es: 'Falla al llegar a esa línea', en: 'Fails on reaching that line' } },
        { text: { es: 'Falla al compilar la vista', en: 'Fails when the view is compiled' }, note: { es: 'php artisan view:cache lo detecta', en: 'php artisan view:cache catches it' } },
      ],
    },
    {
      title: { es: 'Úsalo para', en: 'Use it for' },
      step: 4,
      cells: [
        { text: { es: 'Un trozo de una sola página', en: 'A chunk of a single page' } },
        { text: { es: 'Una pieza que aparece en dos lugares o más', en: 'A piece that appears in two places or more' } },
      ],
    },
  ],
}

const which: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Partir tiene un costo, así que primero pregunta si hace falta.', en: 'Splitting has a cost, so first ask whether you need it.' },
    { es: 'Un trozo de una sola página es un parcial.', en: 'A chunk of a single page is a partial.' },
    { es: 'Si hay algo que calcular para mostrarlo, el componente lleva clase.', en: 'If something must be worked out to show it, the component gets a class.' },
    { es: 'En los demás casos basta un componente anónimo.', en: 'In every other case an anonymous component is enough.' },
  ],
  questions: [
    { question: { es: '¿Se usa solo aquí y la página se lee bien con él adentro?', en: 'Is it only used here, and does the page read well with it inside?' }, yes: { title: { es: 'Déjalo donde está', en: 'Leave it where it is' } }, step: 1 },
    { question: { es: '¿Lo usa una sola página?', en: 'Does a single page use it?' }, yes: { title: { es: 'Parcial con @include', en: 'Partial with @include' }, text: { es: 'Junto a su página, en partials.', en: 'Next to its page, in partials.' } }, step: 2 },
    { question: { es: '¿Tiene que calcular algo para mostrarse?', en: 'Does it have to work something out to be shown?' }, yes: { title: { es: 'Componente con clase', en: 'Component with a class' }, text: { es: 'El cálculo va en PHP y se puede probar.', en: 'The calculation lives in PHP and can be tested.' } }, step: 3 },
  ],
  otherwise: { title: { es: 'Componente anónimo', en: 'Anonymous component' }, text: { es: 'Un archivo con @props arriba.', en: 'One file with @props at the top.' }, step: 4 },
}

const stack: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'Primero corre la página, con todo lo que tiene entre las etiquetas del layout.', en: 'The page runs first, with everything between the layout tags.' },
    { es: 'Sus componentes agregan scripts a la pila.', en: 'Its components add scripts to the stack.' },
    { es: 'Después corre el layout, de arriba hacia abajo, y coloca la página en el slot.', en: 'Then the layout runs, from top to bottom, and puts the page in the slot.' },
    { es: 'Al final, el stack imprime lo que se agregó hasta ese momento.', en: 'Last, the stack prints what was added up to that moment.' },
  ],
  lanes: [
    {
      nodes: [
        { label: { es: 'orders/show', en: 'orders/show' }, sub: { es: 'la página', en: 'the page' }, step: 1 },
        { label: { es: '@push', en: '@push' }, sub: { es: 'en un componente', en: 'in a component' }, step: 2 },
        { label: { es: 'layouts.app', en: 'layouts.app' }, sub: { es: 'imprime $slot', en: 'prints $slot' }, step: 3 },
        { label: { es: '@stack', en: '@stack' }, sub: { es: 'imprime los scripts', en: 'prints the scripts' }, emphasis: 'accent', step: 4 },
      ],
    },
  ],
}

const cut: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Antes, un archivo contiene todo y hay que recorrerlo entero.', en: 'Before, one file holds everything and you have to go through all of it.' },
    { es: 'Después, la página nombra el layout y el encabezado.', en: 'After, the page names the layout and the header.' },
    { es: 'Cada bloque grande es una línea con su nombre.', en: 'Each large block is one line with its name.' },
  ],
  panes: [
    {
      title: { es: 'Un archivo', en: 'One file' },
      nodes: [
        {
          name: 'orders/show',
          step: 1,
          children: [
            { name: 'div', note: { es: 'título y botones', en: 'title and buttons' }, step: 1 },
            { name: 'h2 + p', note: { es: 'cliente', en: 'customer' }, step: 1 },
            { name: 'table', note: { es: 'líneas del pedido', en: 'order lines' }, step: 1 },
            { name: 'ul', note: { es: 'historial', en: 'history' }, step: 1 },
            { name: 'dialog', note: { es: 'cancelar el pedido', en: 'cancel the order' }, step: 1 },
            { name: 'script', note: { es: 'abre el diálogo', en: 'opens the dialog' }, step: 1 },
          ],
        },
      ],
    },
    {
      title: { es: 'En piezas', en: 'In pieces' },
      nodes: [
        {
          name: 'orders/show',
          tone: 'accent',
          step: 2,
          children: [
            {
              name: 'x-layouts.app',
              step: 2,
              children: [
                { name: 'x-ui.page-header', step: 2, children: [{ name: 'partials/actions', step: 2 }] },
                { name: 'partials/customer', step: 3 },
                { name: 'x-orders.lines-table', step: 3 },
                { name: 'partials/history', step: 3 },
                { name: 'partials/cancel-dialog', note: { es: 'con su script', en: 'with its script' }, step: 3 },
              ],
            },
          ],
        },
      ],
    },
  ],
}

export default {
  'front-3-laravel-split-views-screen': pieces,
  'front-3-laravel-split-views-include': include,
  'front-3-laravel-split-views-which': which,
  'front-3-laravel-split-views-stack': stack,
  'front-3-laravel-split-views-cut': cut,
} satisfies FigureSet
