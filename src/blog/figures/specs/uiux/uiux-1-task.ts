import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { MatrixFigure } from '../../renderers/matrix'
import type { ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const fromTable: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      title: { es: 'Sale de la tabla: una columna por campo', en: 'Born from the table: one column per field' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'heading', text: 'orders', size: 'lg' },
        {
          kind: 'row',
          align: 'start',
          blocks: [
            { kind: 'button', text: { es: 'Nuevo', en: 'New' } },
            { kind: 'button', text: { es: 'Editar', en: 'Edit' } },
            { kind: 'button', text: { es: 'Borrar', en: 'Delete' } },
          ],
        },
        {
          kind: 'table',
          head: ['id', 'cust_id', 'status', 'updated'],
          rows: [
            ['1041', '88', '2', '12-14'],
            ['1042', '17', '1', '12-15'],
            ['1043', '52', '1', '12-15'],
            ['1044', '17', '0', '12-15'],
          ],
        },
      ],
    },
    {
      title: { es: 'Sale de la tarea: lo que hay que enviar hoy', en: 'Born from the task: what has to ship today' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', text: { es: 'Pedidos para enviar hoy', en: "Ship today's orders" }, size: 'lg' },
        {
          kind: 'region',
          label: { es: 'Pedido 1042, Ana Ruiz', en: 'Order 1042, Ana Ruiz' },
          mark: 1,
          blocks: [
            { kind: 'text', text: { es: 'Calle 8 # 12-40', en: '12 Mill Street' } },
            { kind: 'text', text: { es: '2 lámparas, 1 mesa', en: '2 lamps, 1 table' }, mark: 2 },
            { kind: 'button', text: { es: 'Marcar 1042 como enviado', en: 'Mark 1042 as shipped' }, look: 'primary', mark: 3 },
          ],
        },
        {
          kind: 'region',
          label: { es: 'Pedido 1043, Luis Paz', en: 'Order 1043, Luis Paz' },
          blocks: [
            { kind: 'text', text: { es: 'Carrera 5 # 3-17', en: '5 Bridge Road' } },
            { kind: 'text', text: { es: '4 sillas', en: '4 chairs' } },
            { kind: 'button', text: { es: 'Marcar 1043 como enviado', en: 'Mark 1043 as shipped' }, look: 'primary' },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Solo los confirmados que salen hoy, con el nombre del cliente.', en: 'Only the confirmed orders due today, with the customer’s name.' }, step: 3 },
    { text: { es: 'Lo que va en la caja, sin abrir otra pantalla.', en: 'What goes in the box, without opening another screen.' }, step: 4 },
    { text: { es: 'La acción, al lado de los datos que hay que revisar antes.', en: 'The action, next to the data to check first.' }, step: 5 },
  ],
  steps: [
    { es: 'La primera pantalla repite la tabla: números de cliente, códigos de estado y todos los pedidos juntos.', en: 'The first screen repeats the table: customer numbers, status codes and every order together.' },
    { es: 'La segunda muestra los mismos pedidos para una persona que tiene que enviarlos hoy.', en: 'The second shows the same orders to a person who has to ship them today.' },
    { es: 'La lista ya viene reducida a lo que sale hoy.', en: 'The list already holds only what leaves today.' },
    { es: 'Cada pedido dice qué lleva.', en: 'Each order says what it contains.' },
    { es: 'Y el botón nombra el pedido que va a cambiar.', en: 'And the button names the order it will change.' },
  ],
}

const uiUx: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Enviar un pedido', en: 'Shipping an order' },
  columns: [
    { heading: { es: 'UI', en: 'UI' } },
    { heading: { es: 'UX', en: 'UX' }, emphasis: true, step: 2 },
  ],
  rows: [
    {
      title: { es: 'Qué abarca', en: 'What it covers' },
      cells: [
        { text: { es: 'Lo que se ve y se toca', en: 'What is seen and touched' } },
        { text: { es: 'Todo lo que pasa desde que toma la caja hasta que la entrega', en: 'Everything from picking up the box to handing it over' } },
      ],
    },
    {
      title: { es: 'Qué está bien', en: 'What is fine' },
      cells: [
        { text: { es: 'El botón se lee y dice lo que hace', en: 'The button is readable and says what it does' } },
        { text: { es: 'El pedido queda marcado', en: 'The order ends up marked' } },
      ],
      step: 3,
    },
    {
      title: { es: 'Qué falla', en: 'What fails' },
      cells: [
        { text: { es: 'Nada a la vista', en: 'Nothing you can see' } },
        { text: { es: 'La dirección está en otra pantalla y se copia en un papel', en: 'The address is on another screen and gets copied onto paper' } },
      ],
      step: 4,
    },
    {
      title: { es: 'Cómo se descubre', en: 'How you find out' },
      cells: [
        { text: { es: 'Mirando la pantalla', en: 'By looking at the screen' } },
        { text: { es: 'Mirando a la persona trabajar', en: 'By watching the person work' } },
      ],
      step: 5,
    },
  ],
  steps: [
    { es: 'La UI es la parte visible de enviar un pedido.', en: 'The UI is the visible part of shipping an order.' },
    { es: 'La UX es el recorrido completo de quien lo envía.', en: 'The UX is the whole path of the person who ships it.' },
    { es: 'El botón está bien hecho y la tarea se puede completar.', en: 'The button is well made and the task can be completed.' },
    { es: 'Aun así, hay un paso en papel que la pantalla no muestra.', en: 'Even so, there is a step on paper that the screen does not show.' },
    { es: 'Ese paso solo aparece cuando miras a alguien hacerlo.', en: 'That step only shows up when you watch someone do it.' },
  ],
}

const steps: FlowFigure = {
  type: 'flow',
  layout: 'columns',
  lanes: [
    {
      nodes: [
        {
          label: { es: 'Ver qué sale hoy', en: 'See what leaves today' },
          sub: { es: 'en la pantalla', en: 'on the screen' },
          aside: [
            { text: { es: 'Necesita:', en: 'Needs:' }, strong: true },
            { text: { es: 'pedidos confirmados con entrega hoy o atrasada', en: 'confirmed orders due today or late' } },
          ],
          step: 1,
        },
        {
          label: { es: 'Buscar la caja', en: 'Find the box' },
          sub: { es: 'en la bodega', en: 'in the warehouse' },
          emphasis: 'soft',
          aside: [
            { text: { es: 'Necesita:', en: 'Needs:' }, strong: true },
            { text: { es: 'número de pedido y nombre del cliente', en: 'order number and customer name' } },
          ],
          step: 2,
        },
        {
          label: { es: 'Revisar lo que lleva', en: 'Check what is inside' },
          sub: { es: 'caja y pantalla', en: 'box and screen' },
          aside: [
            { text: { es: 'Necesita:', en: 'Needs:' }, strong: true },
            { text: { es: 'productos, cantidades y dirección', en: 'products, quantities and address' } },
          ],
          step: 3,
        },
        {
          label: { es: 'Marcar como enviado', en: 'Mark as shipped' },
          sub: { es: 'en la pantalla', en: 'on the screen' },
          emphasis: 'accent',
          aside: [
            { text: { es: 'Necesita:', en: 'Needs:' }, strong: true },
            { text: { es: 'un botón que nombre el pedido', en: 'a button that names the order' } },
          ],
          step: 4,
        },
      ],
    },
  ],
  steps: [
    { es: 'El primer paso pide una lista corta y ordenada.', en: 'The first step asks for a short, ordered list.' },
    { es: 'El segundo ocurre lejos de la pantalla, y aun así decide dos datos.', en: 'The second happens away from the screen, and still decides two pieces of data.' },
    { es: 'El tercero compara la caja con lo que dice el pedido.', en: 'The third compares the box with what the order says.' },
    { es: 'El último es la única acción de la tarea.', en: 'The last one is the only action in the task.' },
  ],
}

const data: DecisionFigure = {
  type: 'decision',
  questions: [
    {
      question: { es: '¿Algún paso lo necesita siempre?', en: 'Does a step always need it?' },
      yes: {
        title: { es: 'A la vista', en: 'In plain sight' },
        text: { es: 'Nombre del cliente, productos, dirección.', en: 'Customer name, products, address.' },
      },
      step: 1,
    },
    {
      question: { es: '¿Algún paso lo necesita a veces?', en: 'Does a step need it sometimes?' },
      yes: {
        title: { es: 'A un clic, en la misma pantalla', en: 'One click away, same screen' },
        text: { es: 'Teléfono del cliente, notas del pedido.', en: 'Customer phone, order notes.' },
      },
      step: 2,
    },
    {
      question: { es: '¿Lo usa otra tarea u otra persona?', en: 'Is it for another task or person?' },
      yes: {
        title: { es: 'En la pantalla de esa tarea', en: 'On that task’s screen' },
        text: { es: 'Total facturado, descuentos.', en: 'Invoiced total, discounts.' },
      },
      step: 3,
    },
  ],
  otherwise: {
    title: { es: 'Fuera', en: 'Left out' },
    text: { es: 'Se queda en la base de datos.', en: 'It stays in the database.' },
    step: 4,
  },
  steps: [
    { es: 'Lo que un paso pide siempre se ve sin hacer nada.', en: 'What a step always needs is visible without doing anything.' },
    { es: 'Lo que se pide a veces queda cerca y no estorba.', en: 'What is needed sometimes stays close and out of the way.' },
    { es: 'Lo de otra tarea tiene su propio lugar.', en: 'What belongs to another task has its own place.' },
    { es: 'Si nadie lo pide, la pantalla no lo muestra.', en: 'If nobody needs it, the screen does not show it.' },
  ],
}

const front: MatrixFigure = {
  type: 'matrix',
  axesStep: 1,
  x: {
    label: { es: 'Cada cuánto se hace', en: 'How often it is done' },
    ticks: [{ es: 'pocas veces', en: 'rarely' }, { es: 'todos los días', en: 'every day' }],
  },
  y: {
    label: { es: 'Qué cuesta un error', en: 'What a mistake costs' },
    ticks: [{ es: 'poco', en: 'a little' }, { es: 'mucho', en: 'a lot' }],
  },
  cells: [
    {
      title: { es: 'En un menú', en: 'In a menu' },
      text: { es: 'Exportar la lista', en: 'Export the list' },
      step: 3,
    },
    {
      title: { es: 'Delante, en un clic', en: 'In front, one click' },
      text: { es: 'Agregar una nota al pedido', en: 'Add a note to the order' },
      step: 2,
    },
    {
      title: { es: 'Apartado y con aviso', en: 'Set apart, with a warning' },
      text: { es: 'Cancelar un pedido', en: 'Cancel an order' },
      step: 4,
    },
    {
      title: { es: 'Delante, junto a los datos', en: 'In front, beside the data' },
      text: { es: 'Marcar como enviado', en: 'Mark as shipped' },
      tag: { es: 'se revisa y se pulsa en el mismo lugar', en: 'checked and pressed in the same place' },
      emphasis: true,
      step: 5,
    },
  ],
  steps: [
    { es: 'Dos preguntas por cada acción: cada cuánto se hace y qué cuesta equivocarse.', en: 'Two questions for each action: how often it is done and what a mistake costs.' },
    { es: 'Lo diario que se corrige fácil va delante, sin preguntas.', en: 'Daily actions that are easy to fix go in front, with no questions.' },
    { es: 'Lo raro y sin riesgo puede vivir en un menú.', en: 'Rare actions with no risk can live in a menu.' },
    { es: 'Lo raro y difícil de deshacer se aparta de lo demás.', en: 'Rare actions that are hard to undo are kept away from the rest.' },
    { es: 'Lo diario y delicado va delante, con lo que hay que revisar al lado.', en: 'Daily and delicate actions go in front, with what must be checked beside them.' },
  ],
}

const exercise: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      title: { es: 'Antes: la ficha completa del cliente', en: 'Before: the full customer record' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'heading', text: { es: 'Cliente', en: 'Customer' }, size: 'lg' },
        { kind: 'field', label: 'Id', value: '17' },
        { kind: 'field', label: { es: 'Nombre', en: 'Name' }, value: 'Ana Ruiz' },
        { kind: 'field', label: { es: 'Identificación fiscal', en: 'Tax id' }, value: '000-000' },
        { kind: 'field', label: { es: 'Creado', en: 'Created at' }, value: '2026-03-02 08:14' },
        { kind: 'row', align: 'start', blocks: [{ kind: 'button', text: { es: 'Guardar', en: 'Save' }, look: 'primary' }, { kind: 'button', text: { es: 'Pedidos', en: 'Orders' } }] },
      ],
    },
    {
      title: { es: 'Después: la respuesta para quien llama', en: 'After: the answer for the caller' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'field', label: { es: 'Nombre, teléfono o número de pedido', en: 'Name, phone or order number' }, value: 'ana ruiz', mark: 1 },
        { kind: 'heading', text: 'Ana Ruiz', size: 'lg' },
        {
          kind: 'region',
          label: { es: 'Último pedido: 1042', en: 'Latest order: 1042' },
          tone: 'accent',
          mark: 2,
          blocks: [
            { kind: 'text', text: { es: 'Enviado hoy a las 10:40', en: 'Shipped today at 10:40' }, strong: true },
            { kind: 'text', text: { es: '2 lámparas, 1 mesa', en: '2 lamps, 1 table' } },
          ],
        },
        { kind: 'text', text: { es: 'Pedido 1018, enviado el 2 de diciembre', en: 'Order 1018, shipped on December 2' }, tone: 'muted' },
        { kind: 'button', text: { es: 'Ver o cambiar los datos del cliente', en: 'See or change customer details' }, look: 'link', mark: 3 },
      ],
    },
  ],
  legend: [
    { text: { es: 'Se busca con lo que la persona dice al llamar.', en: 'You search with what the caller says.' }, step: 3 },
    { text: { es: 'La respuesta es lo más visible.', en: 'The answer is the most visible thing.' }, step: 4 },
    { text: { es: 'Editar es otra tarea y queda a un clic.', en: 'Editing is another task and stays one click away.' }, step: 5 },
  ],
  steps: [
    { es: 'La ficha muestra todo lo que se guarda del cliente y esconde sus pedidos detrás de un botón.', en: 'The record shows everything stored about the customer and hides the orders behind a button.' },
    { es: 'La segunda pantalla responde la pregunta de quien llama.', en: 'The second screen answers the caller’s question.' },
    { es: 'Un solo campo acepta el dato que la persona tenga.', en: 'A single field accepts whatever the caller has.' },
    { es: 'El estado del último pedido se lee en voz alta sin buscarlo.', en: 'The status of the latest order can be read aloud without hunting for it.' },
    { es: 'Los datos del cliente siguen ahí, para cuando la tarea sea cambiarlos.', en: 'The customer’s details are still there, for when the task is to change them.' },
  ],
}

export default {
  'uiux-1-task-from-table': fromTable,
  'uiux-1-task-ui-ux': uiUx,
  'uiux-1-task-steps': steps,
  'uiux-1-task-data': data,
  'uiux-1-task-front': front,
  'uiux-1-task-exercise': exercise,
} satisfies FigureSet
