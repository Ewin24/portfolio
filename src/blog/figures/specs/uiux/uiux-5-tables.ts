import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const order = { es: 'Pedido', en: 'Order' }
const customer = { es: 'Cliente', en: 'Customer' }
const status = { es: 'Estado', en: 'Status' }
const date = { es: 'Fecha', en: 'Date' }
const confirmed = { es: 'Confirmado', en: 'Confirmed' }
const shipped = { es: 'Enviado', en: 'Shipped' }

const columns: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Las columnas de la base de datos: dos códigos, una fecha técnica y un total.', en: 'The database columns: two codes, a technical date and a total.' },
    { es: 'Cada columna contesta algo: cuál es, de quién, cómo va y cuánto vale.', en: 'Each column answers something: which one, whose, how it is going and how much.' },
  ],
  frames: [
    {
      title: { es: 'Las columnas de la tabla orders', en: 'The columns of the orders table' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'table', head: ['id', 'cust_id', 'updated', 'total'], right: [3], rows: [
          ['1042', '77', '12-14 09:31', '184.00'],
          ['1043', '15', '12-14 10:02', '1,250.00'],
          ['1044', '77', '12-15 08:17', '96.50'],
        ] },
      ],
    },
    {
      title: { es: 'Las preguntas de quien despacha', en: 'The questions of who ships them' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'table', head: [order, customer, status, 'Total'], right: [3], rows: [
          ['1042', 'Ana Ruiz', confirmed, '184.00'],
          ['1043', 'Luis Paz', confirmed, '1,250.00'],
          ['1044', 'Ana Ruiz', shipped, '96.50'],
        ] },
      ],
    },
  ],
}

const align: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'A la izquierda y con decimales distintos, 96.5 parece más largo que 184.', en: 'On the left and with uneven decimals, 96.5 looks longer than 184.' },
    { es: 'A la derecha y con dos decimales, el número más largo es el mayor.', en: 'On the right and with two decimals, the longest number is the largest.' },
  ],
  frames: [
    {
      title: { es: 'Números a la izquierda', en: 'Numbers on the left' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'table', head: [customer, 'Total'], rows: [['Ana Ruiz', '184'], ['Luis Paz', '1250.0'], ['Ana Ruiz', '96.5'], ['Luis Paz', '12480.75']] },
      ],
    },
    {
      title: { es: 'Números a la derecha', en: 'Numbers on the right' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'table', head: [customer, 'Total'], right: [1], rows: [['Ana Ruiz', '184.00'], ['Luis Paz', '1,250.00'], ['Ana Ruiz', '96.50'], ['Luis Paz', '12,480.75']] },
      ],
    },
  ],
}

const anatomy: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Los filtros que la gente usa están a la vista.', en: 'The filters people use are in view.' },
    { es: 'Debajo, los que están puestos y cómo quitarlos.', en: 'Below, the ones that are on and how to clear them.' },
    { es: 'Al marcar filas aparece lo que se puede hacer con todas.', en: 'Selecting rows brings up what can be done with all of them.' },
    { es: 'La flecha dice por qué columna van ordenadas las filas.', en: 'The arrow says which column the rows are sorted by.' },
    { es: 'Al final, qué filas ves y de cuántas.', en: 'At the end, which rows you see and out of how many.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'heading', size: 'lg', text: { es: 'Pedidos', en: 'Orders' } },
        { kind: 'row', mark: 1, widths: [1, 1], blocks: [
          { kind: 'field', label: customer, value: 'Ruiz' },
          { kind: 'field', label: status, select: true, value: confirmed },
        ] },
        { kind: 'row', mark: 2, step: 2, align: 'start', blocks: [
          { kind: 'badge', text: { es: 'Cliente: Ruiz ×', en: 'Customer: Ruiz ×' } },
          { kind: 'badge', text: { es: 'Estado: Confirmado ×', en: 'Status: Confirmed ×' } },
          { kind: 'button', look: 'link', text: { es: 'Quitar filtros', en: 'Clear filters' } },
        ] },
        { kind: 'row', mark: 3, step: 3, align: 'between', blocks: [
          { kind: 'text', strong: true, text: { es: '2 pedidos marcados', en: '2 orders selected' } },
          { kind: 'button', text: { es: 'Marcar como enviados', en: 'Mark as shipped' } },
        ] },
        { kind: 'table', mark: 4, head: [order, customer, { es: 'Fecha ↓', en: 'Date ↓' }, 'Total'], right: [3], rows: [
          ['☑ 1058', 'Ana Ruiz', '12-15', '320.00'],
          ['☑ 1051', 'Ana Ruiz', '12-14', '75.90'],
          ['☐ 1042', 'Ana Ruiz', '12-12', '184.00'],
        ] },
        { kind: 'row', mark: 5, step: 5, align: 'between', blocks: [
          { kind: 'text', tone: 'muted', text: { es: '1-25 de 312 pedidos', en: '1-25 of 312 orders' } },
          { kind: 'row', align: 'end', blocks: [
            { kind: 'button', disabled: true, text: { es: 'Anterior', en: 'Previous' } },
            { kind: 'button', text: { es: 'Siguiente', en: 'Next' } },
          ] },
        ] },
      ],
    },
  ],
  legend: [
    { text: { es: 'Filtros visibles, con su etiqueta.', en: 'Visible filters, each with its label.' }, step: 1 },
    { text: { es: 'Filtros puestos: se quitan uno a uno o todos juntos.', en: 'Filters that are on: cleared one by one or all together.' }, step: 2 },
    { text: { es: 'Acción sobre las filas marcadas. Solo aparece cuando hay alguna.', en: 'Action on the selected rows. It only shows when there are some.' }, step: 3 },
    { text: { es: 'Orden actual, marcado en el encabezado.', en: 'Current sort, marked in the header.' }, step: 4 },
    { text: { es: 'Qué parte de la lista se ve y el tamaño del total.', en: 'Which part of the list is showing and how big the whole is.' }, step: 5 },
  ],
}

const paging: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Si alguien va a volver a un registro, la lista necesita páginas.', en: 'If someone will come back to a record, the list needs pages.' },
    { es: 'Si se trabaja sobre varias filas, también.', en: 'If people work on several rows, it does too.' },
    { es: 'Si solo se mira lo último, basta un botón para ver más.', en: 'If people only look at the latest, a button to see more is enough.' },
    { es: 'Si no estás seguro, empieza con páginas.', en: 'If you are not sure, start with pages.' },
  ],
  questions: [
    {
      question: { es: '¿Alguien busca un registro concreto o vuelve a él?', en: 'Does anyone look for a specific record or come back to it?' },
      yes: { title: { es: 'Páginas', en: 'Pages' }, text: { es: 'Pedidos, facturas, clientes. La página 3 se puede volver a abrir.', en: 'Orders, invoices, customers. Page 3 can be opened again.' } },
      step: 1,
    },
    {
      question: { es: '¿Se compara o se actúa sobre varias filas?', en: 'Are several rows compared or acted on?' },
      yes: { title: { es: 'Páginas', en: 'Pages' }, text: { es: 'El grupo de filas queda quieto mientras trabajas.', en: 'The group of rows stays still while you work.' } },
      step: 2,
    },
    {
      question: { es: '¿Se mira lo último y se sigue de largo?', en: 'Do people look at the latest and move on?' },
      yes: { title: { es: 'Botón Cargar más', en: 'Load more button' }, text: { es: 'Actividad reciente, avisos.', en: 'Recent activity, notifications.' } },
      step: 3,
    },
  ],
  otherwise: { title: { es: 'Páginas', en: 'Pages' }, text: { es: 'El valor por defecto en una pantalla de trabajo.', en: 'The default on a work screen.' }, step: 4 },
}

const url: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'La persona filtra y el filtro queda escrito en la dirección.', en: 'The person filters and the filter is written into the address.' },
    { es: 'El servidor lee la dirección y devuelve solo esa página.', en: 'The server reads the address and returns only that page.' },
    { es: 'Abre un pedido, vuelve atrás y la lista sigue como la dejó.', en: 'They open an order, go back, and the list is as they left it.' },
  ],
  lanes: [
    {
      title: { es: 'Filtrar', en: 'Filtering' },
      nodes: [
        { label: { es: 'Elige Confirmado', en: 'Picks Confirmed' }, step: 1 },
        { label: { es: 'Cambia la dirección', en: 'The address changes' }, sub: { es: '?status=Confirmed', en: '?status=Confirmed' }, emphasis: 'accent', step: 1 },
        { label: { es: 'Consulta y página', en: 'Query and page' }, sub: { es: '25 filas de 312', en: '25 rows of 312' }, step: 2 },
      ],
    },
    {
      title: { es: 'Ir y volver', en: 'There and back' },
      nodes: [
        { label: { es: 'Abre el 1042', en: 'Opens 1042' }, step: 3 },
        { label: { es: 'Pulsa Atrás', en: 'Presses Back' }, step: 3 },
        { label: { es: 'La misma lista', en: 'The same list' }, sub: { es: 'mismo filtro, misma página', en: 'same filter, same page' }, emphasis: 'soft', step: 3 },
      ],
    },
  ],
}

const card = (id: string, name: string, total: string, state: { es: string; en: string }): ScreenBlock => ({
  kind: 'region',
  label: id,
  tone: 'muted',
  blocks: [
    { kind: 'row', align: 'between', blocks: [
      { kind: 'text', strong: true, text: name },
      { kind: 'text', strong: true, text: total },
    ] },
    { kind: 'badge', text: state },
  ],
})

const phone: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Las cinco columnas en un teléfono: la tabla se corta y el total queda fuera.', en: 'Five columns on a phone: the table is cut off and the total is out of view.' },
    { es: 'Cada pedido pasa a ser una tarjeta con lo que se decide ahí.', en: 'Each order becomes a card with what gets decided there.' },
  ],
  frames: [
    {
      title: { es: 'La tabla, recortada', en: 'The table, cut off' },
      verdict: 'bad',
      phone: true,
      step: 1,
      blocks: [
        { kind: 'table', head: [order, customer, date], rows: [
          ['1042', 'Ana Ruiz', '12-12'],
          ['1043', 'Luis Paz', '12-14'],
          ['1044', 'Ana Ruiz', '12-15'],
        ] },
        { kind: 'text', tone: 'muted', text: { es: 'Estado y Total quedan fuera, a la derecha →', en: 'Status and Total are out of view, to the right →' } },
      ],
    },
    {
      title: { es: 'Una tarjeta por pedido', en: 'One card per order' },
      verdict: 'good',
      phone: true,
      step: 2,
      blocks: [
        card('1042', 'Ana Ruiz', '184.00', confirmed),
        card('1043', 'Luis Paz', '1,250.00', confirmed),
        card('1044', 'Ana Ruiz', '96.50', shipped),
      ],
    },
  ],
}

export default {
  'uiux-5-tables-columns': columns,
  'uiux-5-tables-align': align,
  'uiux-5-tables-anatomy': anatomy,
  'uiux-5-tables-url': url,
  'uiux-5-tables-paging': paging,
  'uiux-5-tables-phone': phone,
} satisfies FigureSet
