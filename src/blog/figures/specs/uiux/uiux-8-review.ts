import type { CompareFigure } from '../../renderers/compare'
import type { FlowFigure } from '../../renderers/flow'
import type { MatrixFigure } from '../../renderers/matrix'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const orderForm = (focus: boolean): ScreenBlock[] => [
  { kind: 'heading', text: { es: 'Pedido 1042', en: 'Order 1042' }, size: 'lg' },
  { kind: 'field', label: { es: 'Cliente', en: 'Customer' }, value: 'Ana Ruiz' },
  { kind: 'row', align: 'start', blocks: [
    { kind: 'button', text: { es: 'Guardar', en: 'Save' }, look: 'primary' },
    { kind: 'button', text: { es: 'Imprimir', en: 'Print' }, look: 'secondary', focus },
    { kind: 'button', text: { es: 'Volver', en: 'Back' }, look: 'secondary' },
  ] },
]

const focus: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Alguien llegó con Tab hasta un botón. Aquí no puede saber cuál.', en: 'Someone reached a button with Tab. Here they cannot tell which one.' },
    { es: 'El anillo dice que Enter va a pulsar Imprimir.', en: 'The ring says that Enter will press Print.' },
  ],
  frames: [
    { title: { es: 'No se sabe dónde está el foco', en: 'You cannot tell where focus is' }, verdict: 'bad', step: 1, blocks: orderForm(false) },
    { title: { es: 'El foco se ve', en: 'You can see the focus' }, verdict: 'good', step: 2, blocks: orderForm(true) },
  ],
}

const icons: ScreenBlock = {
  kind: 'region',
  label: { es: 'Se ve', en: 'You see' },
  tone: 'muted',
  blocks: [
    { kind: 'row', align: 'start', blocks: [
      { kind: 'button', text: '✎', look: 'secondary' },
      { kind: 'button', text: '✕', look: 'secondary' },
    ] },
  ],
}

const names: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Dos iconos sin nombre. El lector solo puede decir de qué tipo son.', en: 'Two icons without a name. The screen reader can only say what type they are.' },
    { es: 'Los mismos iconos con nombre. Se ven igual.', en: 'The same icons with a name. They look the same.' },
    { es: 'Ahora se oye qué hace cada uno y sobre qué pedido.', en: 'Now you hear what each one does and to which order.' },
  ],
  frames: [
    {
      title: { es: 'Iconos sin nombre', en: 'Icons without a name' },
      verdict: 'bad',
      step: 1,
      blocks: [
        icons,
        { kind: 'region', label: { es: 'Se oye', en: 'You hear' }, blocks: [
          { kind: 'text', text: { es: 'Botón', en: 'Button' } },
          { kind: 'text', text: { es: 'Botón', en: 'Button' } },
        ] },
      ],
    },
    {
      title: { es: 'Iconos con nombre', en: 'Icons with a name' },
      verdict: 'good',
      step: 2,
      blocks: [
        icons,
        { kind: 'region', label: { es: 'Se oye', en: 'You hear' }, step: 3, blocks: [
          { kind: 'text', text: { es: 'Editar el pedido 1042, enlace', en: 'Edit order 1042, link' } },
          { kind: 'text', text: { es: 'Cancelar el pedido 1042, botón', en: 'Cancel order 1042, button' } },
        ] },
      ],
    },
  ],
}

const map: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Arriba, el encabezado del sitio y el menú.', en: 'At the top, the site header and the menu.' },
    { es: 'El contenido principal es una sola zona, con un solo título principal.', en: 'The main content is a single region, with a single main heading.' },
    { es: 'Cada sección empieza con un subtítulo al que se puede saltar.', en: 'Each section starts with a subheading people can jump to.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'region', label: '<header>', mark: 1, blocks: [
          { kind: 'text', text: 'Orders', strong: true },
          { kind: 'region', label: '<nav>', mark: 2, blocks: [
            { kind: 'tabs', items: [{ es: 'Pedidos', en: 'Orders' }, { es: 'Clientes', en: 'Customers' }, { es: 'Productos', en: 'Products' }], active: 0 },
          ] },
        ] },
        { kind: 'region', label: '<main>', tone: 'accent', mark: 3, step: 2, blocks: [
          { kind: 'heading', text: { es: 'h1: Pedido 1042', en: 'h1: Order 1042' }, size: 'lg' },
          { kind: 'heading', text: { es: 'h2: Líneas', en: 'h2: Lines' }, mark: 4, step: 3 },
          { kind: 'lines', count: 2, step: 3 },
          { kind: 'heading', text: { es: 'h2: Entrega', en: 'h2: Delivery' }, step: 3 },
          { kind: 'lines', count: 2, step: 3 },
        ] },
      ],
    },
  ],
  legend: [
    { text: { es: 'Encabezado del sitio, igual en todas las páginas', en: 'Site header, the same on every page' }, step: 1 },
    { text: { es: 'Menú. Si hay dos, cada uno lleva su nombre', en: 'Menu. If there are two, each one gets a name' }, step: 1 },
    { text: { es: 'Contenido principal, uno por página', en: 'Main content, one per page' }, step: 2 },
    { text: { es: 'Subtítulos: el índice de quien escucha la página', en: 'Subheadings: the index for people who listen to the page' }, step: 3 },
  ],
}

const dialog: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'La persona pulsa Cancelar pedido con el teclado.', en: 'The person presses Cancel order with the keyboard.' },
    { es: 'El foco entra al diálogo, en la opción que no rompe nada.', en: 'Focus enters the dialog, on the option that breaks nothing.' },
    { es: 'Tab no llega a la página de atrás.', en: 'Tab does not reach the page behind.' },
    { es: 'Al cerrar, el foco vuelve al botón donde empezó.', en: 'On closing, focus returns to the button where it started.' },
  ],
  lanes: [
    {
      nodes: [
        { label: { es: 'Cancelar pedido', en: 'Cancel order' }, sub: { es: 'en la página', en: 'on the page' }, step: 1 },
        { label: { es: 'Conservar el pedido', en: 'Keep the order' }, sub: { es: 'se abre el diálogo', en: 'the dialog opens' }, emphasis: 'soft', step: 2 },
        { label: { es: 'Tab entre los dos botones', en: 'Tab between the two buttons' }, sub: { es: 'dentro del diálogo', en: 'inside the dialog' }, emphasis: 'soft', step: 3 },
        { label: { es: 'Cancelar pedido', en: 'Cancel order' }, sub: { es: 'Esc o un botón lo cierra', en: 'Esc or a button closes it' }, emphasis: 'accent', step: 4 },
      ],
    },
  ],
}

const kinds: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Revisión', en: 'Review' },
  steps: [
    { es: 'La herramienta va primero: es rápida y encuentra lo que falta en el HTML.', en: 'The tool goes first: it is quick and finds what is missing in the HTML.' },
    { es: 'Después tú, con la lista en orden y el teclado.', en: 'Then you, with the checklist in order and the keyboard.' },
    { es: 'Al final una persona, que no sabe lo que tú sabes de la pantalla.', en: 'Last a person, who does not know what you know about the screen.' },
  ],
  columns: [
    { heading: { es: 'Encuentra', en: 'Finds' } },
    { heading: { es: 'Se le escapa', en: 'Misses' } },
  ],
  rows: [
    { title: { es: 'Herramienta', en: 'Tool' }, step: 1, cells: [
      { text: { es: 'Controles sin nombre, contraste bajo', en: 'Controls without a name, low contrast' } },
      { text: { es: 'Si el nombre se entiende', en: 'Whether the name makes sense' } },
    ] },
    { title: { es: 'Tú, con la lista', en: 'You, with the list' }, step: 2, cells: [
      { text: { es: 'Orden del foco, estados, jerarquía', en: 'Focus order, states, hierarchy' } },
      { text: { es: 'Lo que ya te parece obvio', en: 'What already seems obvious to you' } },
    ] },
    { title: { es: 'Una persona', en: 'A person' }, step: 3, cells: [
      { text: { es: 'Palabras y pasos que no se entienden', en: 'Words and steps that make no sense' } },
      { text: { es: 'Lo que su tarea no toca', en: 'What their task does not touch' } },
    ] },
  ],
}

const priority: MatrixFigure = {
  type: 'matrix',
  steps: [
    { es: 'Dos preguntas para cada problema: qué impide y a cuántos les pasa.', en: 'Two questions for each problem: what it blocks and how many people it happens to.' },
    { es: 'Primero, lo que deja a casi todos sin terminar.', en: 'First, what keeps almost everyone from finishing.' },
    { es: 'Segundo, lo que deja fuera a algunas personas.', en: 'Second, what locks some people out.' },
    { es: 'Tercero, lo que molesta a casi todos.', en: 'Third, what bothers almost everyone.' },
    { es: 'Lo demás se anota y se vuelve a mirar si se repite.', en: 'The rest is written down and looked at again if it repeats.' },
  ],
  axesStep: 1,
  x: { label: { es: '¿a cuántos les pasa?', en: 'how many people?' }, ticks: [{ es: 'a pocos', en: 'a few' }, { es: 'a casi todos', en: 'almost everyone' }] },
  y: { label: { es: 'qué tan grave', en: 'how serious' }, ticks: [{ es: 'impide', en: 'blocks' }, { es: 'estorba', en: 'annoys' }] },
  cells: [
    { title: { es: '2. Segundo', en: '2. Second' }, text: { es: 'No se llega a Cancelar con el teclado', en: 'The keyboard cannot reach Cancel' }, step: 3 },
    { title: { es: '1. Primero', en: '1. First' }, text: { es: 'Nadie encuentra cómo cancelar', en: 'Nobody finds how to cancel' }, emphasis: true, step: 2 },
    { title: { es: '4. Se anota', en: '4. Write it down' }, text: { es: 'Alguien lee dos veces un título', en: 'Someone reads a title twice' }, step: 5 },
    { title: { es: '3. Tercero', en: '3. Third' }, text: { es: 'Hay que bajar para ver el total', en: 'You scroll to see the total' }, step: 4 },
  ],
}

export default {
  'uiux-8-review-focus': focus,
  'uiux-8-review-names': names,
  'uiux-8-review-map': map,
  'uiux-8-review-dialog': dialog,
  'uiux-8-review-kinds': kinds,
  'uiux-8-review-priority': priority,
} satisfies FigureSet
