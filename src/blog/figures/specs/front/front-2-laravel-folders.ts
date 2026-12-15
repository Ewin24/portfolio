import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const beforeAfter: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Antes, todo vive en layouts y los nombres cuentan quién llegó y cuándo.', en: 'Before, everything lives in layouts and the names tell who arrived and when.' },
    { es: 'Después, las piezas que se repiten van en components.', en: 'After, the pieces that repeat go in components.' },
    { es: 'Cada funcionalidad tiene su carpeta, y cada archivo se llama como su acción.', en: 'Each feature has its folder, and each file is named after its action.' },
    { es: 'Lo que solo sirve a esas páginas queda al lado, en partials.', en: 'What only serves those pages stays beside them, in partials.' },
  ],
  panes: [
    {
      title: { es: 'Antes', en: 'Before' },
      nodes: [
        {
          name: 'layouts/',
          step: 1,
          children: [
            { name: 'app', note: { es: 'el layout', en: 'the layout' }, step: 1 },
            { name: 'orders', note: { es: 'la lista', en: 'the list' }, step: 1 },
            { name: 'new_orders_v2', note: { es: '¿la lista, otra vez?', en: 'the list, again?' }, tone: 'bad', step: 1 },
            { name: 'ana/', tone: 'bad', step: 1, children: [{ name: 'order_detail', note: { es: 'el detalle', en: 'the detail page' }, step: 1 }] },
            { name: 'order_search', note: { es: 'los filtros', en: 'the filters' }, step: 1 },
            { name: 'button', step: 1 },
            { name: 'order_status', step: 1 },
          ],
        },
      ],
    },
    {
      title: { es: 'Después', en: 'After' },
      nodes: [
        {
          name: 'components/',
          step: 2,
          children: [
            { name: 'layouts/', step: 2, children: [{ name: 'app', step: 2 }] },
            { name: 'ui/', note: { es: 'no conoce el negocio', en: 'does not know the business' }, step: 2, children: [{ name: 'button', step: 2 }] },
            { name: 'orders/', note: { es: 'sabe qué es un pedido', en: 'knows what an order is' }, step: 2, children: [{ name: 'status-badge', step: 2 }] },
          ],
        },
        {
          name: 'orders/',
          tone: 'accent',
          step: 3,
          children: [
            { name: 'index', note: { es: 'la lista', en: 'the list' }, step: 3 },
            { name: 'show', note: { es: 'el detalle', en: 'the detail page' }, step: 3 },
            { name: 'partials/', step: 4, children: [{ name: 'filters', step: 4 }] },
          ],
        },
      ],
    },
  ],
}

const request: FlowFigure = {
  type: 'flow',
  layout: 'columns',
  steps: [
    { es: 'El navegador pide una dirección.', en: 'The browser asks for an address.' },
    { es: 'La ruta lleva el nombre de la funcionalidad y el de la acción.', en: 'The route carries the name of the feature and the name of the action.' },
    { es: 'El controlador busca el pedido con todo lo que la página muestra.', en: 'The controller fetches the order with everything the page shows.' },
    { es: 'El nombre de la vista es la carpeta, un punto y el archivo.', en: 'The view name is the folder, a dot and the file.' },
  ],
  lanes: [
    {
      nodes: [
        { label: { es: 'GET /orders/1042', en: 'GET /orders/1042' }, aside: [{ text: { es: 'la URL que ves en el reporte del error', en: 'the URL you see in the bug report' } }], step: 1 },
        { label: { es: 'orders.show', en: 'orders.show' }, sub: { es: 'nombre de la ruta', en: 'route name' }, aside: [{ text: { es: 'funcionalidad y acción', en: 'feature and action' } }], step: 2 },
        { label: { es: 'OrderController', en: 'OrderController' }, sub: { es: 'método show', en: 'show method' }, aside: [{ text: { es: 'carga el pedido, el cliente y las líneas', en: 'loads the order, the customer and the lines' } }], step: 3 },
        { label: { es: 'orders.show', en: 'orders.show' }, sub: { es: 'nombre de la vista', en: 'view name' }, aside: [{ text: { es: 'el punto es la barra de la carpeta', en: 'the dot is the folder slash' } }], step: 4 },
        { label: { es: 'orders/show', en: 'orders/show' }, sub: { es: '.blade.php', en: '.blade.php' }, emphasis: 'accent', aside: [{ text: { es: 'el archivo que tienes que abrir', en: 'the file you have to open' }, strong: true }], step: 4 },
      ],
    },
  ],
}

const places: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Pregunta', en: 'Question' },
  steps: [
    { es: 'Lo primero que los separa es cuánto saben del negocio.', en: 'The first thing that sets them apart is how much they know about the business.' },
    { es: 'Los componentes reciben sus datos. El parcial usa los de la página.', en: 'Components receive their data. The partial uses the data of the page.' },
    { es: 'Cuanto menos sabe una pieza, más pantallas la pueden usar.', en: 'The less a piece knows, the more screens can use it.' },
  ],
  columns: [
    { heading: { es: 'components/ui', en: 'components/ui' } },
    // The zero-width space lets the path break after the slash.
    { heading: { es: 'components/\u200borders', en: 'components/\u200borders' } },
    { heading: { es: 'orders/partials', en: 'orders/partials' } },
  ],
  rows: [
    {
      title: { es: 'Qué sabe del negocio', en: 'What it knows about the business' },
      step: 1,
      cells: [
        { text: { es: 'Nada', en: 'Nothing' } },
        { text: { es: 'Qué es un pedido', en: 'What an order is' } },
        { text: { es: 'Cómo es esa página', en: 'What that page is like' } },
      ],
    },
    {
      title: { es: 'De dónde saca sus datos', en: 'Where its data comes from' },
      step: 2,
      cells: [
        { text: { es: 'Textos y variantes que le pasan', en: 'Texts and variants passed to it' } },
        { text: { es: 'Un pedido, sus líneas o su estado', en: 'An order, its lines or its status' } },
        { text: { es: 'Las variables de la página', en: 'The variables of the page' } },
      ],
    },
    {
      title: { es: 'Quién la usa', en: 'Who uses it' },
      step: 3,
      cells: [
        { text: { es: 'Cualquier pantalla', en: 'Any screen' } },
        { text: { es: 'Cualquiera que muestre pedidos', en: 'Any screen that shows orders' } },
        { text: { es: 'Las páginas de esa carpeta', en: 'The pages in that folder' } },
      ],
    },
    {
      title: { es: 'Ejemplos', en: 'Examples' },
      step: 3,
      cells: [{ text: 'button, field, badge' }, { text: 'status-badge, lines-table' }, { text: 'filters, form' }],
    },
  ],
}

const where: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Si una ruta lo devuelve, es una página.', en: 'If a route returns it, it is a page.' },
    { es: 'Si envuelve páginas completas, es un layout.', en: 'If it wraps whole pages, it is a layout.' },
    { es: 'Si serviría sin pedidos, es una pieza general.', en: 'If it would work without orders, it is a general piece.' },
    { es: 'Si se repite y sabe de pedidos, es un componente de pedidos.', en: 'If it repeats and knows about orders, it is an orders component.' },
    { es: 'Lo que queda es un trozo de una página y se queda junto a ella.', en: 'What is left is a chunk of a page and stays next to it.' },
  ],
  questions: [
    { question: { es: '¿Lo devuelve una ruta?', en: 'Does a route return it?' }, yes: { title: 'orders/', text: { es: 'Con el nombre de la acción: index, show.', en: 'Named after the action: index, show.' } }, step: 1 },
    { question: { es: '¿Envuelve páginas completas?', en: 'Does it wrap whole pages?' }, yes: { title: 'components/layouts/', text: { es: 'Menú, encabezado y pie del sitio.', en: 'The menu, header and footer of the site.' } }, step: 2 },
    { question: { es: '¿Serviría en una aplicación sin pedidos?', en: 'Would it work in an application without orders?' }, yes: { title: 'components/ui/', text: { es: 'Botón, campo, estado vacío.', en: 'Button, field, empty state.' } }, step: 3 },
    { question: { es: '¿Lo usan varias carpetas, o se repite en una misma página?', en: 'Do several folders use it, or does it repeat within a page?' }, yes: { title: 'components/orders/', text: { es: 'La etiqueta de estado, en cada fila.', en: 'The status badge, on every row.' } }, step: 4 },
  ],
  otherwise: { title: 'orders/partials/', text: { es: 'Los filtros, el formulario.', en: 'The filters, the form.' }, step: 5 },
}

const order: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Primero el título y la acción principal.', en: 'First the title and the main action.' },
    { es: 'Después los filtros, en su parcial.', en: 'Then the filters, in their partial.' },
    { es: 'Luego el contenido y la paginación.', en: 'Next the content and the pagination.' },
    { es: 'Al final, lo que no se ve al abrir la página.', en: 'Last, what is not visible when the page opens.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'row', align: 'between', mark: 1, blocks: [{ kind: 'heading', text: 'Orders', size: 'lg' }, { kind: 'button', text: 'New order', look: 'primary' }] },
        { kind: 'row', align: 'start', mark: 2, step: 2, blocks: [{ kind: 'field', label: 'Status', value: 'Draft', select: true }, { kind: 'button', text: 'Apply' }] },
        { kind: 'table', mark: 3, step: 3, head: ['Order', 'Customer', 'Status'], rows: [['1042', 'Ana Ruiz', 'Draft'], ['1043', 'Luis Paz', 'Draft']] },
        { kind: 'row', align: 'end', mark: 4, step: 3, blocks: [{ kind: 'button', text: 'Previous', disabled: true }, { kind: 'button', text: 'Next' }] },
        { kind: 'region', mark: 5, step: 4, tone: 'muted', label: { es: 'diálogos y scripts de la página', en: 'dialogs and scripts of the page' } },
      ],
    },
  ],
  legend: [
    { text: { es: 'ui.page-header, dentro del layout', en: 'ui.page-header, inside the layout' }, step: 1 },
    { text: { es: "@include('orders.partials.filters')", en: "@include('orders.partials.filters')" }, step: 2 },
    { text: { es: 'la tabla, con orders.status-badge en cada fila', en: 'the table, with orders.status-badge on every row' }, step: 3 },
    { text: { es: '$orders->links()', en: '$orders->links()' }, step: 3 },
    { text: { es: 'lo invisible, al final del archivo', en: 'the invisible parts, at the end of the file' }, step: 4 },
  ],
}

export default {
  'front-2-laravel-folders-before-after': beforeAfter,
  'front-2-laravel-folders-request': request,
  'front-2-laravel-folders-places': places,
  'front-2-laravel-folders-where': where,
  'front-2-laravel-folders-order': order,
} satisfies FigureSet
