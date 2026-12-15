import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { LadderFigure } from '../../renderers/ladder'
import type { ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const beforeAfter: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Antes: una sola vista con todo adentro.', en: 'Before: a single view with everything inside.' },
    { es: 'Después: la página solo nombra sus partes.', en: 'After: the page only names its parts.' },
    { es: 'El script y los estilos viven en sus propios archivos.', en: 'The script and the styles live in their own files.' },
  ],
  panes: [
    {
      title: { es: 'Antes: un archivo', en: 'Before: one file' },
      nodes: [
        {
          name: 'orders/index',
          tone: 'accent',
          step: 1,
          children: [
            { name: '<style>', note: { es: 'estilos de la página', en: 'page styles' }, step: 1 },
            { name: 'filters', note: { es: 'HTML', en: 'HTML' }, step: 1 },
            { name: 'table', note: { es: 'HTML', en: 'HTML' }, step: 1 },
            { name: 'cancel dialog', note: { es: 'HTML escondido', en: 'hidden HTML' }, step: 1 },
            { name: '<script>', note: { es: 'mezclado con Blade', en: 'mixed with Blade' }, step: 1 },
          ],
        },
      ],
    },
    {
      title: { es: 'Después: un índice y sus piezas', en: 'After: a table of contents and its pieces' },
      nodes: [
        {
          name: 'orders/index',
          note: { es: 'la página', en: 'the page' },
          tone: 'accent',
          step: 2,
          children: [
            { name: 'partials/filters', step: 2 },
            { name: 'partials/table', step: 2 },
            { name: 'partials/cancel-dialog', step: 2 },
          ],
        },
        { name: 'js/pages/orders/index.js', note: { es: 'el script', en: 'the script' }, step: 3 },
        { name: 'css/components/orders.css', note: { es: 'los estilos', en: 'the styles' }, step: 3 },
      ],
    },
  ],
}

const order: LadderFigure = {
  type: 'ladder',
  direction: 'down',
  axis: { label: { es: 'en este orden', en: 'in this order' }, step: 1 },
  steps: [
    { es: 'Los dos primeros pasos no mueven código.', en: 'The first two steps move no code.' },
    { es: 'El script y los estilos salen sin tocar la estructura.', en: 'The script and the styles come out without touching the structure.' },
    { es: 'Lo que solo pinta sale antes que lo que guarda algo.', en: 'What only displays comes out before what keeps something.' },
    { es: 'Al final la página nombra sus partes y poco más.', en: 'In the end the page names its parts and little else.' },
  ],
  rungs: [
    { number: 1, title: { es: 'Anotar lo que hace hoy', en: 'Write down what it does today' }, text: { es: 'Una lista y una prueba.', en: 'A list and a test.' }, step: 1 },
    { number: 2, title: { es: 'Nombrar las secciones', en: 'Name the sections' }, text: { es: 'Solo comentarios.', en: 'Comments only.' }, step: 1 },
    { number: 3, title: { es: 'Sacar script y estilos', en: 'Move script and styles out' }, text: { es: 'A sus propios archivos.', en: 'To their own files.' }, step: 2 },
    { number: 4, title: { es: 'Sacar lo que solo pinta', en: 'Move out what only displays' }, text: { es: 'La tabla, las etiquetas.', en: 'The table, the badges.' }, step: 3 },
    { number: 5, title: { es: 'Sacar lo que tiene estado', en: 'Move out what holds state' }, text: { es: 'Los filtros, los diálogos.', en: 'The filters, the dialogs.' }, step: 3 },
    { number: 6, title: { es: 'Dejar la página como índice', en: 'Leave the page as a table of contents' }, text: { es: 'Se lee de una vez.', en: 'It reads in one go.' }, style: 'accent', step: 4 },
  ],
}

const sections: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'La tabla lee los pedidos y no cambia nada. Sale primero.', en: 'The table reads the orders and changes nothing. It comes out first.' },
    { es: 'Los filtros cambian un valor que la tabla también usa.', en: 'The filters change a value that the table uses too.' },
    { es: 'El diálogo cambia un pedido y depende de un botón de la tabla. Sale al final.', en: 'The dialog changes an order and depends on a button in the table. It comes out last.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'heading', text: 'Orders', size: 'lg' },
        {
          kind: 'region',
          label: 'section: filters',
          mark: 2,
          step: 2,
          blocks: [{ kind: 'field', label: 'Status', value: 'Confirmed', select: true }],
        },
        {
          kind: 'region',
          label: 'section: table',
          tone: 'accent',
          mark: 1,
          blocks: [
            {
              kind: 'table',
              head: ['Order', 'Customer', 'Status'],
              rows: [['1042', 'Ana Ruiz', 'Confirmed'], ['1043', 'Luis Paz', 'Confirmed']],
            },
          ],
        },
        {
          kind: 'region',
          label: 'section: cancel dialog',
          mark: 3,
          step: 3,
          blocks: [
            { kind: 'text', text: 'Cancel order 1042?', strong: true },
            {
              kind: 'row',
              align: 'end',
              blocks: [{ kind: 'button', text: 'Keep order' }, { kind: 'button', text: 'Cancel order', look: 'danger' }],
            },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Lee: los pedidos. Cambia: nada.', en: 'Reads: the orders. Changes: nothing.' }, step: 1 },
    { text: { es: 'Lee y cambia: el estado elegido.', en: 'Reads and changes: the chosen status.' }, step: 2 },
    { text: { es: 'Lee: el pedido elegido. Cambia: su estado.', en: 'Reads: the chosen order. Changes: its status.' }, step: 3 },
  ],
}

const loop: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'Mueve una sola pieza, sin corregir nada.', en: 'Move a single piece, fixing nothing.' },
    { es: 'Lee el diff: casi todo debería ser código movido.', en: 'Read the diff: almost all of it should be moved code.' },
    { es: 'Corre la prueba y repasa la lista a mano.', en: 'Run the test and go through the list by hand.' },
    { es: 'Si todo pasa, haz el commit y vuelve por otra pieza.', en: 'If everything passes, commit and come back for another piece.' },
  ],
  lanes: [
    {
      nodes: [
        { label: { es: 'Mover una pieza', en: 'Move one piece' }, strong: true, step: 1 },
        { label: { es: 'Leer el diff', en: 'Read the diff' }, step: 2 },
        { label: { es: 'Correr la prueba', en: 'Run the test' }, step: 3 },
        { label: { es: 'Repasar la lista', en: 'Go through the list' }, step: 3 },
        { label: { es: 'Commit', en: 'Commit' }, emphasis: 'invert', step: 4 },
      ],
      loop: { to: 1, label: { es: 'otra pieza', en: 'another piece' }, step: 4 },
    },
  ],
}

const when: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Una pantalla que se va a retirar no devuelve el esfuerzo.', en: 'A screen about to be retired does not pay the effort back.' },
    { es: 'Lo urgente va primero, en su propio commit.', en: 'The urgent fix goes first, in its own commit.' },
    { es: 'Una vista fea que nadie toca no le cuesta nada a nadie.', en: 'An ugly view nobody touches costs nobody anything.' },
    { es: 'Sin saber qué hace, no puedes saber si la rompiste.', en: 'If you do not know what it does, you cannot know whether you broke it.' },
    { es: 'En los demás casos, empieza por donde vas a trabajar.', en: 'In every other case, start where you are going to work.' },
  ],
  questions: [
    {
      question: { es: '¿La pantalla se va a retirar pronto?', en: 'Is the screen going to be retired soon?' },
      yes: { title: { es: 'Déjala como está', en: 'Leave it as it is' } },
      step: 1,
    },
    {
      question: { es: '¿Hay un arreglo urgente esperando?', en: 'Is there an urgent fix waiting?' },
      yes: { title: { es: 'Arregla primero, aparte', en: 'Fix first, separately' }, text: { es: 'Parte la vista después.', en: 'Split the view afterwards.' } },
      step: 2,
    },
    {
      question: { es: '¿Nadie la ha tocado en mucho tiempo, y nadie piensa hacerlo?', en: 'Has nobody touched it in a long time, with no plans to?' },
      yes: { title: { es: 'Déjala como está', en: 'Leave it as it is' }, text: { es: 'Vuelve cuando haya un cambio que hacer.', en: 'Come back when there is a change to make.' } },
      step: 3,
    },
    {
      question: { es: '¿Todavía no sabes qué hace hoy?', en: 'Do you still not know what it does today?' },
      yes: { title: { es: 'Haz solo el paso 1', en: 'Do only step 1' }, text: { es: 'La lista y la prueba ya sirven.', en: 'The list and the test are useful already.' } },
      step: 4,
    },
  ],
  otherwise: {
    title: { es: 'Pártela', en: 'Split it' },
    text: { es: 'Empieza por la zona que vas a cambiar.', en: 'Start with the area you are about to change.' },
    step: 5,
  },
}

export default {
  'front-8-giant-view-before-after': beforeAfter,
  'front-8-giant-view-order': order,
  'front-8-giant-view-sections': sections,
  'front-8-giant-view-loop': loop,
  'front-8-giant-view-when': when,
} satisfies FigureSet
