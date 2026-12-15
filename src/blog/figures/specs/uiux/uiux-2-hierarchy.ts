import type { DecisionFigure } from '../../renderers/decision'
import type { LadderFigure } from '../../renderers/ladder'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const order = { es: 'Pedido 1042', en: 'Order 1042' }
const shipIt = { es: 'Marcar como enviado', en: 'Mark as shipped' }
const confirmed = { es: 'Confirmado', en: 'Confirmed' }

const facts: ScreenBlock[] = [
  { kind: 'text', strong: true, text: { es: 'Cliente: Ana Ruiz', en: 'Customer: Ana Ruiz' } },
  { kind: 'text', strong: true, text: { es: 'Creado: 12/12/2026', en: 'Created: 2026-12-12' } },
  { kind: 'text', strong: true, text: { es: 'Estado: Confirmado', en: 'Status: Confirmed' } },
  { kind: 'text', strong: true, text: 'Total: $184.00' },
]

const size: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Cinco datos del mismo tamaño: el ojo no sabe por dónde empezar.', en: 'Five values of the same size: the eye does not know where to start.' },
    { es: 'Con el número más grande, la primera pregunta se contesta sola: qué pedido es.', en: 'With a bigger number, the first question answers itself: which order this is.' },
  ],
  frames: [
    {
      title: { es: 'Todo del mismo tamaño', en: 'Everything the same size' },
      verdict: 'bad',
      step: 1,
      blocks: [{ kind: 'text', strong: true, text: { es: 'Pedido: 1042', en: 'Order: 1042' } }, ...facts],
    },
    {
      title: { es: 'Un solo texto grande', en: 'A single large text' },
      verdict: 'good',
      step: 2,
      blocks: [{ kind: 'heading', size: 'lg', text: order }, ...facts],
    },
  ],
}

const pair = (loud: boolean, label: { es: string; en: string }, value: { es: string; en: string } | string, mark?: number): ScreenBlock => ({
  kind: 'row',
  widths: [1, 2],
  blocks: [
    { kind: 'text', ...(loud ? { strong: true } : { tone: 'muted' }), text: label, mark },
    { kind: 'text', strong: true, text: value },
  ],
})

/** The same rows in both versions: only the weight of the label changes. */
const data = (loud: boolean): ScreenBlock[] => [
  pair(loud, { es: 'Cliente', en: 'Customer' }, 'Ana Ruiz', loud ? undefined : 1),
  pair(loud, { es: 'Creado', en: 'Created' }, { es: '12/12/2026', en: '2026-12-12' }),
  pair(loud, { es: 'Estado', en: 'Status' }, confirmed),
  pair(loud, { es: 'Total', en: 'Total' }, '$184.00'),
]

const actions = (main: 'primary' | 'secondary', step: number, mark?: number): ScreenBlock[] => [
  {
    kind: 'row',
    align: 'start',
    step,
    blocks: [
      { kind: 'button', look: main, text: { es: 'Imprimir', en: 'Print' } },
      { kind: 'button', look: main, text: { es: 'Duplicar', en: 'Duplicate' } },
      { kind: 'button', look: main, text: { es: 'Cancelar pedido', en: 'Cancel order' } },
      { kind: 'button', look: 'primary', text: shipIt, mark },
    ],
  },
]

const weight: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Etiquetas, datos y botones tienen el mismo peso, así que nada resalta.', en: 'Labels, values and buttons all carry the same weight, so nothing stands out.' },
    { es: 'La etiqueta baja a gris y el dato queda en negrita.', en: 'The label drops to gray and the value stays bold.' },
    { es: 'Un solo botón relleno: el de la tarea.', en: 'A single filled button: the one for the task.' },
  ],
  frames: [
    {
      title: { es: 'Todo en negrita y relleno', en: 'Everything bold and filled' },
      verdict: 'bad',
      step: 1,
      blocks: [{ kind: 'heading', size: 'lg', text: order }, ...data(true), ...actions('primary', 1)],
    },
    {
      title: { es: 'Pesa el dato y pesa una acción', en: 'The value and one action carry weight' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', size: 'lg', text: order },
        ...data(false),
        ...actions('secondary', 3, 2),
      ],
    },
  ],
  legend: [
    { text: { es: 'La etiqueta acompaña y el dato se lee.', en: 'The label supports and the value gets read.' }, step: 2 },
    { text: { es: 'El relleno queda solo en la acción principal.', en: 'Only the main action keeps the fill.' }, step: 3 },
  ],
}

const title: ScreenBlock = { kind: 'heading', size: 'lg', text: order }
const status: ScreenBlock = { kind: 'badge', text: confirmed }
const ship: ScreenBlock = { kind: 'button', look: 'primary', text: shipIt }
const notes: ScreenBlock[] = [
  { kind: 'text', tone: 'muted', text: { es: 'Notas', en: 'Notes' } },
  { kind: 'lines', count: 3 },
]
const lines: ScreenBlock = {
  kind: 'table',
  head: [{ es: 'Producto', en: 'Product' }, { es: 'Cant.', en: 'Qty' }],
  rows: [
    [{ es: 'Lámpara', en: 'Desk lamp' }, '2'],
    [{ es: 'Cuaderno', en: 'Notebook' }, '10'],
    [{ es: 'Silla', en: 'Office chair' }, '1'],
  ],
  right: [1],
}

const position: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El estado y la acción están al final, después de las notas y las líneas.', en: 'The status and the action are at the end, after the notes and the lines.' },
    { es: 'Los mismos elementos en otro orden: arriba, lo que sirve para decidir.', en: 'The same elements in another order: at the top, what helps people decide.' },
  ],
  frames: [
    {
      title: { es: 'Hay que bajar para decidir', en: 'You scroll down to decide' },
      verdict: 'bad',
      step: 1,
      blocks: [title, ...notes, lines, { kind: 'row', align: 'between', blocks: [status, ship] }],
    },
    {
      title: { es: 'Lo que decide, arriba', en: 'What decides, at the top' },
      verdict: 'good',
      step: 2,
      blocks: [title, { kind: 'row', align: 'between', blocks: [status, ship] }, lines, ...notes],
    },
  ],
}

const scale: LadderFigure = {
  type: 'ladder',
  layout: 'ranked',
  direction: 'down',
  steps: [
    { es: 'El paso más corto une una etiqueta con su dato.', en: 'The shortest step joins a label to its value.' },
    { es: 'El doble separa los elementos de una lista.', en: 'Twice that separates the items in a list.' },
    { es: 'El doble otra vez separa bloques del mismo grupo.', en: 'Twice again separates blocks of the same group.' },
    { es: 'El paso más largo dice que empieza otra cosa.', en: 'The longest step says that something else begins.' },
  ],
  rungs: [
    { title: { es: '4 px: de la etiqueta a su dato', en: '4 px: from a label to its value' }, rank: 0.125, step: 1 },
    { title: { es: '8 px: entre elementos de una lista', en: '8 px: between items in a list' }, rank: 0.25, step: 2 },
    { title: { es: '16 px: entre bloques de un mismo grupo', en: '16 px: between blocks of one group' }, rank: 0.5, step: 3 },
    { title: { es: '32 px: entre grupos distintos', en: '32 px: between different groups' }, rank: 1, tone: 'accent', step: 4 },
  ],
}

const customer = { es: 'Cliente', en: 'Customer' }
const shipping = { es: 'Envío', en: 'Shipping' }
const remarks = { es: 'Notas', en: 'Notes' }
const ana: ScreenBlock[] = [{ kind: 'text', text: 'Ana Ruiz' }, { kind: 'text', text: 'ana@example.com' }]
const address: ScreenBlock[] = [{ kind: 'text', text: '12 Harbor Street' }, { kind: 'text', text: { es: 'Entrega por la mañana', en: 'Morning delivery' } }]
const note: ScreenBlock[] = [{ kind: 'text', text: { es: 'Llamar antes de entregar', en: 'Call before delivery' } }]

const space: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Tres grupos y tres cajas: los bordes pesan más que los datos.', en: 'Three groups and three boxes: the borders weigh more than the data.' },
    { es: 'Sin cajas, el espacio mayor entre grupos hace el mismo trabajo.', en: 'Without boxes, the larger gap between groups does the same job.' },
  ],
  frames: [
    {
      title: { es: 'Una caja por grupo', en: 'One box per group' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'region', label: customer, blocks: ana },
        { kind: 'region', label: shipping, blocks: address },
        { kind: 'region', label: remarks, blocks: note },
      ],
    },
    {
      title: { es: 'Solo espacio entre grupos', en: 'Only space between groups' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', text: customer },
        ...ana,
        { kind: 'space', size: 2 },
        { kind: 'heading', text: shipping },
        ...address,
        { kind: 'space', size: 2 },
        { kind: 'heading', text: remarks },
        ...note,
      ],
    },
  ],
}

const decision: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Empieza siempre por el espacio, que no agrega nada a la pantalla.', en: 'Always start with space, which adds nothing to the screen.' },
    { es: 'En filas muy juntas, una línea fina ayuda a no perder el renglón.', en: 'In tightly packed rows, a thin line helps people stay on the row.' },
    { es: 'La caja queda para lo que se comporta como una sola pieza.', en: 'The box is for what behaves as a single piece.' },
    { es: 'Si nada aplica, el problema está en el grupo y no en el borde.', en: 'If none applies, the problem is the group and not the border.' },
  ],
  questions: [
    {
      question: { es: '¿Se distinguen los grupos si los separas más?', en: 'Can you tell the groups apart if you move them further away?' },
      yes: { title: { es: 'Solo espacio', en: 'Only space' }, text: { es: 'Sube un paso en la escala.', en: 'Go up one step on the scale.' } },
      step: 1,
    },
    {
      question: { es: '¿Son filas parecidas y muy juntas?', en: 'Are they similar rows, close together?' },
      yes: { title: { es: 'Una línea fina', en: 'A thin line' }, text: { es: 'Como entre las filas de una tabla.', en: 'As between the rows of a table.' } },
      step: 2,
    },
    {
      question: { es: '¿El bloque se abre, se mueve o se elige entero?', en: 'Does the block open, move or get selected as a whole?' },
      yes: { title: { es: 'Una caja', en: 'A box' }, text: { es: 'Un diálogo o una tarjeta que se pulsa.', en: 'A dialog or a card people click.' } },
      step: 3,
    },
  ],
  otherwise: {
    title: { es: 'Revisa el grupo', en: 'Review the group' },
    text: { es: 'Quizá falta un título o hay datos que van en otro sitio.', en: 'A title may be missing, or some data belongs elsewhere.' },
    step: 4,
  },
}

export default {
  'uiux-2-hierarchy-size': size,
  'uiux-2-hierarchy-weight': weight,
  'uiux-2-hierarchy-position': position,
  'uiux-2-hierarchy-scale': scale,
  'uiux-2-hierarchy-space': space,
  'uiux-2-hierarchy-decision': decision,
} satisfies FigureSet
