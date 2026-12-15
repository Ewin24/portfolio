import type { DecisionFigure } from '../../renderers/decision'
import type { LadderFigure } from '../../renderers/ladder'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { FigureSet, L } from '../../types'

const scale: LadderFigure = {
  type: 'ladder',
  direction: 'down',
  steps: [
    { es: 'Se empieza por el texto que se lee: 16 píxeles.', en: 'Start with the text people read: 16 pixels.' },
    { es: 'Dos tamaños hacia arriba, para los títulos.', en: 'Two sizes up, for the titles.' },
    { es: 'Dos hacia abajo, para tablas y datos de apoyo.', en: 'Two down, for tables and supporting data.' },
  ],
  rungs: [
    { title: { es: '24 px: título de la página', en: '24 px: page title' }, detail: { es: 'text-2xl · Typo.h5', en: 'text-2xl · Typo.h5' }, step: 2 },
    { title: { es: '20 px: título de sección, total', en: '20 px: section title, total' }, detail: { es: 'text-xl · Typo.h6', en: 'text-xl · Typo.h6' }, step: 2 },
    { title: { es: '16 px: texto que se lee', en: '16 px: text people read' }, detail: { es: 'text-base · Typo.body1', en: 'text-base · Typo.body1' }, style: 'accent', step: 1 },
    { title: { es: '14 px: tablas y etiquetas', en: '14 px: tables and labels' }, detail: { es: 'text-sm · Typo.body2', en: 'text-sm · Typo.body2' }, step: 3 },
    { title: { es: '12 px: datos de apoyo', en: '12 px: supporting data' }, detail: { es: 'text-xs · Typo.caption', en: 'text-xs · Typo.caption' }, step: 3 },
  ],
}

const amounts = (right?: number[]): ScreenBlock => ({
  kind: 'table',
  head: [{ es: 'Pedido', en: 'Order' }, { es: 'Total', en: 'Total' }],
  rows: [['1042', '$184.00'], ['1043', '$1,111.00'], ['1044', '$88.50']],
  right,
})

const numbers: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'A la izquierda, para saber cuál es mayor hay que leer cada importe.', en: 'On the left, people have to read each amount to know which is larger.' },
    { es: 'A la derecha y con cifras iguales de anchas, el largo ya lo dice.', en: 'On the right, with digits of equal width, the length already tells them.' },
  ],
  frames: [
    { title: { es: 'Importes como texto', en: 'Amounts as text' }, verdict: 'bad', step: 1, blocks: [amounts()] },
    { title: { es: 'Importes como números', en: 'Amounts as numbers' }, verdict: 'good', step: 2, blocks: [amounts([1])] },
  ],
}

const line = (id: string, state: ScreenBlock): ScreenBlock => ({ kind: 'row', align: 'between', blocks: [{ kind: 'text', text: id }, state] })
const ana = '1042 · Ana Ruiz'
const luis = '1043 · Luis Paz'
const ana2 = '1044 · Ana Ruiz'
const confirmed: L = { es: 'Confirmado', en: 'Confirmed' }
const shipped: L = { es: 'Enviado', en: 'Shipped' }
const draft: L = { es: 'Borrador', en: 'Draft' }
const cancelled: L = { es: 'Cancelado', en: 'Cancelled' }
const rejected: L = { es: 'Pago rechazado', en: 'Payment rejected' }
const news: L = { es: 'Hay pedidos nuevos', en: 'There are new orders' }
const exportIt: L = { es: 'Exportar', en: 'Export' }

const sparing: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Con todo en rojo, el pago rechazado parece un estado más.', en: 'With everything in red, the rejected payment looks like one more status.' },
    { es: 'Con un solo rojo, se ve qué pedido necesita atención.', en: 'With a single red, people can see which order needs attention.' },
  ],
  frames: [
    {
      title: { es: 'Rojo para que resalte', en: 'Red to make things stand out' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'alert', tone: 'error', text: news },
        line(ana, { kind: 'badge', tone: 'accent', text: shipped }),
        line(luis, { kind: 'badge', tone: 'accent', text: rejected }),
        line(ana2, { kind: 'badge', tone: 'accent', text: draft }),
        { kind: 'row', align: 'start', blocks: [{ kind: 'button', look: 'danger', text: exportIt }] },
      ],
    },
    {
      title: { es: 'Rojo porque algo falló', en: 'Red because something failed' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'alert', text: news },
        line(ana, { kind: 'badge', text: shipped }),
        line(luis, { kind: 'badge', tone: 'accent', text: rejected }),
        line(ana2, { kind: 'badge', text: draft }),
        { kind: 'row', align: 'start', blocks: [{ kind: 'button', text: exportIt }] },
      ],
    },
  ],
}

const alone: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Tres puntos: hay que distinguir los colores y además saber qué significan.', en: 'Three dots: people have to tell the colors apart and also know what they mean.' },
    { es: 'Con la palabra escrita, el color solo ayuda a encontrarla antes.', en: 'With the word written out, color only helps people find it sooner.' },
  ],
  frames: [
    {
      title: { es: 'Solo color', en: 'Color alone' },
      verdict: 'bad',
      step: 1,
      blocks: [
        line(ana, { kind: 'text', text: '●' }),
        line(luis, { kind: 'text', tone: 'error', text: '●' }),
        line(ana2, { kind: 'text', tone: 'muted', text: '●' }),
      ],
    },
    {
      title: { es: 'Palabra y color', en: 'Word and color' },
      verdict: 'good',
      step: 2,
      blocks: [
        line(ana, { kind: 'badge', tone: 'strong', text: confirmed }),
        line(luis, { kind: 'badge', tone: 'accent', text: cancelled }),
        line(ana2, { kind: 'badge', text: draft }),
      ],
    },
  ],
}

const form = (tone: 'faint' | 'muted'): ScreenBlock[] => [
  { kind: 'heading', text: { es: 'Enviar el pedido 1042', en: 'Ship order 1042' } },
  { kind: 'field', label: { es: 'Número de guía', en: 'Tracking number' }, value: 'AB-2291' },
  { kind: 'text', tone, text: { es: 'El cliente lo recibe por correo.', en: 'The customer gets it by email.' } },
  { kind: 'text', tone, text: { es: 'Editado el 12/12/2026', en: 'Edited on 2026-12-12' } },
  { kind: 'row', align: 'start', blocks: [{ kind: 'button', look: 'primary', text: { es: 'Enviar pedido', en: 'Ship order' } }] },
]

const faint: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El texto de ayuda está ahí, pero casi no se distingue del fondo.', en: 'The hint is there, but it barely stands apart from the background.' },
    { es: 'Un gris más oscuro sigue siendo secundario y ya se lee.', en: 'A darker gray still looks secondary, and now people can read it.' },
  ],
  frames: [
    { title: { es: 'Gris demasiado claro', en: 'Gray that is too light' }, verdict: 'bad', step: 1, blocks: form('faint') },
    { title: { es: 'Gris que se puede leer', en: 'Gray people can read' }, verdict: 'good', step: 2, blocks: form('muted') },
  ],
}

const contrast: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Lo decorativo y lo deshabilitado quedan fuera de la regla.', en: 'Decoration and disabled controls are outside the rule.' },
    { es: 'El texto grande se lee con menos contraste.', en: 'Large text can be read with less contrast.' },
    { es: 'Casi todo lo que escribes en una pantalla cae aquí.', en: 'Almost everything you write on a screen falls here.' },
    { es: 'Queda lo que no es texto y hace falta para usar la pantalla.', en: 'What remains is not text and is needed to use the screen.' },
  ],
  questions: [
    {
      question: { es: '¿Es decoración o un control deshabilitado?', en: 'Is it decoration or a disabled control?' },
      yes: { title: { es: 'Sin mínimo', en: 'No minimum' } },
      step: 1,
    },
    {
      question: { es: '¿Es texto de 24 px o más, o de 18.5 px o más en negrita?', en: 'Is it text at 24 px or more, or at 18.5 px or more in bold?' },
      yes: { title: '3:1', text: { es: 'Títulos y totales grandes.', en: 'Titles and large totals.' } },
      step: 2,
    },
    {
      question: { es: '¿Es cualquier otro texto?', en: 'Is it any other text?' },
      yes: { title: '4.5:1', text: { es: 'Párrafos, etiquetas, botones, tablas.', en: 'Paragraphs, labels, buttons, tables.' } },
      step: 3,
    },
  ],
  otherwise: {
    title: '3:1',
    text: { es: 'El borde de un campo, el foco, un icono necesario.', en: 'The border of a field, the focus, a necessary icon.' },
    step: 4,
  },
}

export default {
  'uiux-3-type-color-scale': scale,
  'uiux-3-type-color-numbers': numbers,
  'uiux-3-type-color-sparing': sparing,
  'uiux-3-type-color-alone': alone,
  'uiux-3-type-color-contrast': contrast,
  'uiux-3-type-color-faint': faint,
} satisfies FigureSet
