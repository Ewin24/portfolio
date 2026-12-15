import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const anatomy: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El layout es el marco: se repite igual en todas las pantallas.', en: 'The layout is the frame: it repeats unchanged on every screen.' },
    { es: 'La página ocupa el hueco del layout. Esta responde a la dirección /orders.', en: 'The page fills the gap in the layout. This one answers at the address /orders.' },
    { es: 'La página tiene dos secciones con nombre: los filtros y la tabla.', en: 'The page has two named sections: the filters and the table.' },
    { es: 'El botón es un componente: sirve aquí y en cualquier otra pantalla.', en: 'The button is a component: it works here and on any other screen.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        {
          kind: 'region',
          label: 'Layout',
          mark: 1,
          blocks: [
            { kind: 'tabs', items: ['Orders', 'Customers', 'Products'], active: 0 },
            {
              kind: 'region',
              label: { es: 'Página', en: 'Page' },
              tone: 'accent',
              mark: 2,
              step: 2,
              blocks: [
                { kind: 'heading', text: 'Orders', size: 'lg' },
                {
                  kind: 'region',
                  label: { es: 'Sección: filtros', en: 'Section: filters' },
                  tone: 'muted',
                  mark: 3,
                  step: 3,
                  blocks: [
                    { kind: 'field', label: 'Status', value: 'All', select: true },
                    { kind: 'row', align: 'end', blocks: [{ kind: 'button', text: 'Apply\u00a0\u00a0', look: 'primary', mark: 4, step: 4 }] },
                  ],
                },
                {
                  kind: 'region',
                  label: { es: 'Sección: tabla', en: 'Section: table' },
                  tone: 'muted',
                  mark: 3,
                  step: 3,
                  blocks: [
                    {
                      kind: 'table',
                      head: ['Order', 'Customer', 'Status'],
                      rows: [['1042', 'Ana Ruiz', 'Confirmed'], ['1043', 'Luis Paz', 'Draft']],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Layout: el menú y el hueco para la página.', en: 'Layout: the menu and the gap for the page.' }, step: 1 },
    { text: { es: 'Página: decide qué secciones hay y en qué orden.', en: 'Page: decides which sections there are and in what order.' }, step: 2 },
    { text: { es: 'Sección: una zona que puedes nombrar.', en: 'Section: an area you can name.' }, step: 3 },
    { text: { es: 'Componente: una pieza que se usa en varios sitios.', en: 'Component: a piece used in several places.' }, step: 4 },
  ],
}

const GENERAL = { es: 'componente general', en: 'general component' }
const OF_ORDERS = { es: 'componente de pedidos', en: 'orders component' }

const trees: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Arriba está el layout, y dentro va la página.', en: 'The layout is on top, and the page goes inside it.' },
    { es: 'El título es un componente general en los dos lados.', en: 'The title is a general component on both sides.' },
    { es: 'Los filtros son un parcial en Laravel y un componente en Blazor.', en: 'The filters are a partial in Laravel and a component in Blazor.' },
    { es: 'La tabla sigue en la página en Laravel y tiene su archivo en Blazor. Las dos usan la etiqueta de estado.', en: 'The table stays in the page in Laravel and has its own file in Blazor. Both use the status badge.' },
  ],
  panes: [
    {
      title: { es: 'Laravel', en: 'Laravel' },
      nodes: [
        {
          name: 'layouts.app',
          note: { es: 'layout', en: 'layout' },
          step: 1,
          children: [
            {
              name: 'orders/index',
              note: { es: 'página', en: 'page' },
              tone: 'accent',
              step: 1,
              children: [
                { name: 'ui.page-header', note: GENERAL, step: 2 },
                {
                  name: 'partials/filters',
                  note: { es: 'parcial', en: 'partial' },
                  step: 3,
                  children: [{ name: 'ui.button', note: GENERAL, step: 3 }],
                },
                {
                  name: 'table',
                  note: { es: 'dentro de la página', en: 'inside the page' },
                  tone: 'muted',
                  step: 4,
                  children: [{ name: 'orders.status-badge', note: OF_ORDERS, step: 4 }],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: { es: 'Blazor', en: 'Blazor' },
      nodes: [
        {
          name: 'MainLayout',
          note: { es: 'layout', en: 'layout' },
          step: 1,
          children: [
            {
              name: 'OrdersPage',
              note: { es: 'página', en: 'page' },
              tone: 'accent',
              step: 1,
              children: [
                { name: 'PageHeader', note: GENERAL, step: 2 },
                {
                  name: 'OrderFilters',
                  note: OF_ORDERS,
                  step: 3,
                  children: [{ name: 'MudSelect', note: GENERAL, step: 3 }],
                },
                {
                  name: 'OrdersTable',
                  note: OF_ORDERS,
                  step: 4,
                  children: [{ name: 'OrderStatusBadge', note: OF_ORDERS, step: 4 }],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

const decision: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Primero, lo que es igual en toda la aplicación.', en: 'First, what is the same across the whole application.' },
    { es: 'Después, lo que tiene una dirección propia.', en: 'Then, what has an address of its own.' },
    { es: 'Luego, lo que se repite en más de un sitio.', en: 'Next, what repeats in more than one place.' },
    { es: 'Y lo que se usa una vez pero estorba al leer.', en: 'And what is used once but gets in the way of reading.' },
    { es: 'Si todo fue que no, déjalo donde está.', en: 'If every answer was no, leave it where it is.' },
  ],
  questions: [
    {
      question: { es: '¿Sale igual en todas las pantallas?', en: 'Does it look the same on every screen?' },
      yes: { title: 'Layout', text: { es: 'El menú, la cabecera.', en: 'The menu, the header.' } },
      step: 1,
    },
    {
      question: { es: '¿Tiene su propia dirección?', en: 'Does it have its own address?' },
      yes: { title: { es: 'Página', en: 'Page' }, text: { es: 'Lo que abre /orders.', en: 'What opens at /orders.' } },
      step: 2,
    },
    {
      question: { es: '¿Se usa, o se repite, en más de un sitio?', en: 'Is it used, or repeated, in more than one place?' },
      yes: { title: { es: 'Componente', en: 'Component' }, text: { es: 'Un botón, la etiqueta de estado.', en: 'A button, the status badge.' } },
      step: 3,
    },
    {
      question: { es: '¿Tiene nombre propio y estorba al leer la página?', en: 'Does it have its own name and get in the way of reading the page?' },
      yes: {
        title: { es: 'Una parte con su archivo', en: 'A part with its own file' },
        text: { es: 'Parcial en Laravel. Componente junto a la página en Blazor.', en: 'A partial in Laravel. A component next to the page in Blazor.' },
      },
      step: 4,
    },
  ],
  otherwise: {
    title: { es: 'Se queda en la página', en: 'It stays in the page' },
    text: { es: 'Corto y usado una sola vez.', en: 'Short, and used only once.' },
    step: 5,
  },
}

const direction: FlowFigure = {
  type: 'flow',
  layout: 'columns',
  steps: [
    { es: 'La página conoce los datos y las piezas que va a usar.', en: 'The page knows the data and the pieces it will use.' },
    { es: 'El componente de pedidos recibe el estado ya cargado.', en: 'The orders component receives the status already loaded.' },
    { es: 'El componente general recibe un texto y un tono.', en: 'The general component receives a text and a tone.' },
    { es: 'Si una flecha tuviera que subir, la pieza general dejaría de ser general.', en: 'If an arrow had to point up, the general piece would stop being general.' },
  ],
  lanes: [
    {
      nodes: [
        {
          label: { es: 'Página', en: 'Page' },
          sub: { es: 'orders/index, OrdersPage', en: 'orders/index, OrdersPage' },
          aside: [
            { text: { es: 'Sabe qué pedidos mostrar y de dónde salen.', en: 'Knows which orders to show and where they come from.' } },
          ],
          step: 1,
        },
        {
          label: { es: 'De pedidos', en: 'Orders piece' },
          sub: { es: 'status-badge, OrderStatusBadge', en: 'status-badge, OrderStatusBadge' },
          aside: [
            { text: { es: 'Sabe qué estados tiene un pedido.', en: 'Knows which statuses an order has.' } },
            { text: { es: 'No sabe de dónde salió este.', en: 'Does not know where this one came from.' }, strong: true },
          ],
          step: 2,
        },
        {
          label: { es: 'General', en: 'General piece' },
          sub: { es: 'badge, MudChip', en: 'badge, MudChip' },
          emphasis: 'accent',
          aside: [
            { text: { es: 'Sabe de tonos y tamaños.', en: 'Knows about tones and sizes.' } },
            { text: { es: 'No sabe que existen los pedidos.', en: 'Does not know that orders exist.' }, strong: true },
          ],
          step: 3,
        },
      ],
      note: { text: { es: 'Ninguna pieza nombra a la que está encima.', en: 'No piece names the one above it.' }, step: 4, strong: true },
    },
  ],
}

const exercise: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'La pantalla de un cliente: el menú y el título con su nombre.', en: 'A customer screen: the menu and the title with their name.' },
    { es: 'Un panel con sus datos.', en: 'A panel with their data.' },
    { es: 'Sus pedidos, el estado del último y un botón para crear otro.', en: 'Their orders, the status of the last one and a button to create another.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'tabs', items: ['Orders', 'Customers', 'Products'], active: 1, mark: 1 },
        { kind: 'heading', text: 'Ana Ruiz', size: 'lg', mark: 2 },
        {
          kind: 'region',
          label: 'Details',
          mark: 3,
          step: 2,
          blocks: [
            { kind: 'text', text: 'ana@example.com' },
            { kind: 'text', text: '2 orders', tone: 'muted' },
          ],
        },
        {
          kind: 'table',
          head: ['Order', 'Total', 'Date'],
          rows: [['1042', '120.00', '2026-12-01'], ['1043', '80.00', '2026-12-09']],
          right: [1],
          mark: 4,
          step: 3,
        },
        {
          kind: 'row',
          align: 'between',
          step: 3,
          blocks: [
            {
              kind: 'row',
              align: 'start',
              blocks: [{ kind: 'text', text: 'Last order:' }, { kind: 'badge', text: 'Confirmed\u00a0\u00a0\u00a0', tone: 'accent', mark: 5 }],
            },
            { kind: 'button', text: 'New order\u00a0\u00a0', look: 'primary', mark: 6 },
          ],
        },
      ],
    },
  ],
}

export default {
  'front-1-map-anatomy': anatomy,
  'front-1-map-trees': trees,
  'front-1-map-decision': decision,
  'front-1-map-direction': direction,
  'front-1-map-exercise': exercise,
} satisfies FigureSet
