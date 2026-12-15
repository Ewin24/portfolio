import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const when: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Lo que se repite se escribe una vez.', en: 'What repeats is written once.' },
    { es: 'Lo que tiene datos propios se los lleva consigo.', en: 'What has data of its own takes it along.' },
    { es: 'Lo que tiene un nombre claro se puede leer aparte.', en: 'What has a clear name can be read on its own.' },
    { es: 'Si nada de eso se cumple, cortar solo agrega un archivo.', en: 'If none of that holds, cutting only adds a file.' },
  ],
  questions: [
    { question: { es: '¿El mismo marcado se repite en otro sitio?', en: 'Does the same markup repeat somewhere else?' }, yes: { title: { es: 'Componente', en: 'Component' }, text: { es: 'Como OrderStatusBadge.', en: 'Like OrderStatusBadge.' } }, step: 1 },
    { question: { es: '¿Guarda datos que el resto de la página no mira?', en: 'Does it hold data the rest of the page never looks at?' }, yes: { title: { es: 'Componente', en: 'Component' }, text: { es: 'Como OrderFilters, con el texto a medio escribir.', en: 'Like OrderFilters, with the half-typed text.' } }, step: 2 },
    { question: { es: '¿La nombras en dos palabras y la página se lee mejor sin su detalle?', en: 'Can you name it in two words, and does the page read better without its detail?' }, yes: { title: { es: 'Componente', en: 'Component' }, text: { es: 'Como OrdersTable.', en: 'Like OrdersTable.' } }, step: 3 },
  ],
  otherwise: { title: { es: 'Déjala en la página', en: 'Leave it in the page' }, step: 4 },
}

const pieces: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'La página contiene todo y guarda lo que usan sus piezas.', en: 'The page contains everything and keeps what its pieces use.' },
    { es: 'Los filtros guardan lo que se está escribiendo.', en: 'The filters keep what is being typed.' },
    { es: 'La tabla no guarda nada: muestra los pedidos que recibe.', en: 'The table keeps nothing: it shows the orders it receives.' },
    { es: 'La etiqueta recibe un estado y lo pinta.', en: 'The badge receives a status and paints it.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        {
          kind: 'region',
          label: 'OrdersPage',
          tone: 'muted',
          mark: 1,
          blocks: [
            { kind: 'heading', text: 'Orders', size: 'lg' },
            {
              kind: 'region',
              label: 'OrderFilters',
              tone: 'accent',
              mark: 2,
              step: 2,
              blocks: [
                { kind: 'row', blocks: [{ kind: 'field', label: 'Customer', value: 'Ana' }, { kind: 'field', label: 'Status', value: 'Draft', select: true }] },
                { kind: 'button', text: 'Search', look: 'primary' },
              ],
            },
            {
              kind: 'region',
              label: 'OrdersTable',
              tone: 'accent',
              mark: 3,
              step: 3,
              blocks: [
                { kind: 'table', head: ['Order', 'Customer'], rows: [['1042', 'Ana Ruiz']] },
                { kind: 'region', label: 'OrderStatusBadge', tone: 'accent', mark: 4, step: 4, blocks: [{ kind: 'row', align: 'between', blocks: [{ kind: 'text', text: 'Status' }, { kind: 'badge', text: 'Draft' }] }] },
                { kind: 'region', label: 'RowActions', tone: 'muted', blocks: [{ kind: 'row', align: 'between', blocks: [{ kind: 'text', text: 'Actions' }, { kind: 'button', text: 'Confirm' }] }] },
              ],
            },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Guarda los pedidos, el filtro aplicado y si está cargando.', en: 'Keeps the orders, the applied filter and whether it is loading.' }, step: 1 },
    { text: { es: 'Guarda lo que se escribe hasta que alguien pulsa Search.', en: 'Keeps what is typed until someone presses Search.' }, step: 2 },
    { text: { es: 'No guarda nada. Dibuja una fila por pedido.', en: 'Keeps nothing. Draws one row per order.' }, step: 3 },
    { text: { es: 'No guarda nada. Elige el color.', en: 'Keeps nothing. Picks the color.' }, step: 4 },
  ],
}

const flow: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'La página entrega la lista de pedidos a la tabla.', en: 'The page hands the list of orders to the table.' },
    { es: 'La tabla entrega un estado a cada etiqueta.', en: 'The table hands one status to each badge.' },
    { es: 'Al pulsar Search, los filtros avisan con el filtro nuevo.', en: 'When Search is pressed, the filters report the new filter.' },
    { es: 'La página lo guarda y pide los datos. Con la respuesta, todo vuelve a bajar.', en: 'The page stores it and asks for the data. With the answer, everything goes down again.' },
  ],
  lanes: [
    {
      title: { es: 'Los datos bajan', en: 'Data goes down' },
      nodes: [
        { label: { es: 'OrdersPage', en: 'OrdersPage' }, sub: { es: 'tiene los pedidos', en: 'has the orders' }, emphasis: 'accent', step: 1 },
        { label: { es: 'OrdersTable', en: 'OrdersTable' }, sub: { es: 'recibe Orders', en: 'receives Orders' }, step: 1 },
        { label: { es: 'OrderStatusBadge', en: 'OrderStatusBadge' }, sub: { es: 'recibe Status', en: 'receives Status' }, step: 2 },
      ],
    },
    {
      title: { es: 'Los avisos suben', en: 'News comes up' },
      nodes: [
        { label: { es: 'OrderFilters', en: 'OrderFilters' }, sub: { es: 'avisa con FilterChanged', en: 'reports with FilterChanged' }, step: 3 },
        { label: { es: 'OrdersPage', en: 'OrdersPage' }, sub: { es: 'guarda el filtro', en: 'stores the filter' }, emphasis: 'accent', step: 4 },
        { label: { es: 'IOrderService', en: 'IOrderService' }, sub: { es: 'busca los pedidos', en: 'looks up the orders' }, step: 4 },
      ],
    },
  ],
}

const render: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Acción', en: 'Action' },
  steps: [
    { es: 'Escribir solo toca a quien guarda el texto.', en: 'Typing only touches the piece that keeps the text.' },
    { es: 'Buscar llega a la página, y de ahí baja a sus hijos.', en: 'Searching reaches the page, and from there it goes down to its children.' },
    { es: 'Confirmar cambia un estado, y solo esa etiqueta se dibuja.', en: 'Confirming changes one status, and only that badge is drawn.' },
  ],
  columns: [{ heading: { es: 'Se dibuja de nuevo', en: 'Drawn again' } }, { heading: { es: 'Por qué', en: 'Why' } }],
  rows: [
    { title: { es: 'Escribir en el filtro', en: 'Typing in the filter' }, step: 1, cells: [{ text: 'OrderFilters' }, { text: { es: 'El evento y el texto son suyos', en: 'The event and the text are its own' } }] },
    { title: { es: 'Pulsar Search', en: 'Pressing Search' }, step: 2, cells: [{ text: 'OrdersPage, OrderFilters, OrdersTable' }, { text: { es: 'La página atiende el aviso, y sus hijos reciben objetos', en: 'The page handles the callback, and its children receive objects' } }] },
    { title: { es: 'Confirmar el 1042', en: 'Confirming 1042' }, step: 3, cells: [{ text: { es: 'Lo mismo, y la etiqueta del 1042', en: 'The same, plus the badge of 1042' } }, { text: { es: 'La del 1043 recibe el mismo estado y se salta', en: 'The one for 1043 receives the same status and is skipped' } }] },
  ],
}

export default {
  'front-5-blazor-split-components-when': when,
  'front-5-blazor-split-components-pieces': pieces,
  'front-5-blazor-split-components-flow': flow,
  'front-5-blazor-split-components-render': render,
} satisfies FigureSet
