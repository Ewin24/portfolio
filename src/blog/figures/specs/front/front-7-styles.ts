import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { LadderFigure } from '../../renderers/ladder'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const sharedCard = (label: { es: string; en: string }): ScreenBlock => ({
  kind: 'region',
  label,
  blocks: [
    { kind: 'heading', text: 'Ana Ruiz', size: 'md' },
    { kind: 'text', text: 'Order 1042', tone: 'muted' },
    { kind: 'button', text: 'Open order', look: 'secondary' },
  ],
})

const DASHBOARD = { es: 'Tarjeta en el tablero', en: 'Card on the dashboard' }
const LIST = { es: 'Tarjeta en la lista', en: 'Card on the list' }

const card: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Alguien copió la tarjeta a otra pantalla y ajustó unos números. El título, el espacio y el botón ya no coinciden.', en: 'Someone copied the card to another screen and adjusted a few numbers. The title, the spacing and the button no longer match.' },
    { es: 'Con un componente hay una sola tarjeta, y las dos pantallas muestran la misma.', en: 'With a component there is a single card, and both screens show the same one.' },
  ],
  frames: [
    {
      title: { es: 'Copiada: dos tarjetas distintas', en: 'Copied: two different cards' },
      verdict: 'bad',
      step: 1,
      blocks: [
        {
          kind: 'region',
          label: DASHBOARD,
          blocks: [
            { kind: 'heading', text: 'Ana Ruiz', size: 'lg' },
            { kind: 'space', size: 2 },
            { kind: 'text', text: 'Order 1042', strong: true },
            { kind: 'space', size: 2 },
            { kind: 'button', text: 'Open order', look: 'primary' },
          ],
        },
        {
          kind: 'region',
          label: LIST,
          blocks: [
            { kind: 'heading', text: 'Ana Ruiz', size: 'md' },
            { kind: 'text', text: 'Order 1042', tone: 'muted' },
            { kind: 'button', text: 'Open order', look: 'link' },
          ],
        },
      ],
    },
    {
      title: { es: 'Compartida: la misma tarjeta', en: 'Shared: the same card' },
      verdict: 'good',
      step: 2,
      blocks: [sharedCard(DASHBOARD), sharedCard(LIST)],
    },
  ],
}

const decide: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Un valor que solo se conoce al leer los datos va en style.', en: 'A value known only when the data is read goes in style.' },
    { es: 'Si se repite en otra pantalla, lo que se comparte es el componente.', en: 'If it repeats on another screen, what you share is the component.' },
    { es: 'Si una clase del framework lo dice, va en la etiqueta. Aquí termina la mayoría.', en: 'If a framework class says it, it goes in the tag. Most styles end here.' },
    { es: 'Lo que queda va en una hoja de estilos.', en: 'What is left goes in a stylesheet.' },
  ],
  questions: [
    {
      question: { es: '¿El valor viene de los datos?', en: 'Does the value come from data?' },
      yes: { title: 'style=""', text: { es: 'Un porcentaje, un color que eligió el usuario', en: 'A percentage, a color the user picked' } },
      step: 1,
    },
    {
      question: { es: '¿Se repite, con su HTML, en otra pantalla?', en: 'Does it repeat, with its HTML, on another screen?' },
      yes: { title: { es: 'Un componente', en: 'A component' }, text: { es: 'Con las clases escritas adentro', en: 'With the classes written inside' } },
      step: 2,
    },
    {
      question: { es: '¿Lo dice una clase del framework?', en: 'Does a framework class say it?' },
      yes: { title: { es: 'La clase, en la etiqueta', en: 'The class, in the tag' }, text: { es: 'Distribución, espacios, tamaños, estados simples', en: 'Layout, spacing, sizes, simple states' } },
      step: 3,
    },
  ],
  otherwise: {
    title: { es: 'Una hoja de estilos', en: 'A stylesheet' },
    text: { es: 'HTML de una librería, contenido ajeno, impresión', en: 'A library’s HTML, outside content, print' },
    step: 4,
  },
}

const places: CompareFigure = {
  type: 'compare',
  layout: 'table',
  steps: [
    { es: 'El atributo style es para un valor que no conoces al escribir la vista.', en: 'The style attribute is for a value you do not know when writing the view.' },
    { es: 'Las clases del framework son el punto de partida.', en: 'The framework’s classes are the starting point.' },
    { es: 'El componente guarda la lista de clases junto al HTML que las usa.', en: 'The component keeps the list of classes next to the HTML that uses them.' },
    { es: 'La hoja llega a donde no hay etiqueta que puedas tocar.', en: 'The stylesheet reaches where there is no tag you can touch.' },
  ],
  corner: { es: 'Sitio', en: 'Place' },
  columns: [
    { heading: { es: 'Úsalo para', en: 'Use it for' }, emphasis: true },
    { heading: { es: 'Cámbialo cuando', en: 'Move on when' } },
  ],
  rows: [
    {
      title: { es: 'style=""', en: 'style=""' },
      cells: [
        { text: { es: 'Un valor que viene de los datos', en: 'A value that comes from data' } },
        { text: { es: 'El valor es fijo, o hay pocos posibles', en: 'The value is fixed, or only a few are possible' } },
      ],
      step: 1,
    },
    {
      title: { es: 'Clases en la etiqueta', en: 'Classes in the tag' },
      cells: [
        { text: { es: 'Distribución y espacios de un sitio', en: 'Layout and spacing of one place' } },
        { text: { es: 'La misma lista aparece en otra pantalla', en: 'The same list appears on another screen' } },
      ],
      step: 2,
    },
    {
      title: { es: 'Componente', en: 'Component' },
      cells: [
        { text: { es: 'Una pieza que se repite con su HTML', en: 'A piece that repeats with its HTML' } },
        { text: { es: 'No puedes tocar ese HTML', en: 'You cannot touch that HTML' } },
      ],
      step: 3,
    },
    {
      title: { es: 'Hoja de estilos', en: 'Stylesheet' },
      cells: [
        { text: { es: 'Librerías, contenido ajeno, impresión', en: 'Libraries, outside content, print' } },
        { text: { es: 'La regla solo coloca una etiqueta tuya', en: 'The rule only places a tag of yours' } },
      ],
      step: 4,
    },
  ],
}

const cascade: LadderFigure = {
  type: 'ladder',
  direction: 'up',
  axis: { label: { es: 'gana', en: 'wins' }, step: 1 },
  steps: [
    { es: 'Abajo están los estilos base de Tailwind.', en: 'At the bottom are Tailwind’s base styles.' },
    { es: 'La capa components es el lugar de tus hojas y de las de terceros.', en: 'The components layer is the place for your stylesheets and third-party ones.' },
    { es: 'Las clases del framework les ganan, y por eso p-6 funciona sobre una pieza.', en: 'The framework’s classes beat them, which is why p-6 works on a piece.' },
    { es: 'Una regla sin capa les gana a las clases. Suele pasar sin querer.', en: 'A rule with no layer beats the classes. It usually happens by accident.' },
    { es: 'El atributo style gana sobre todo lo anterior.', en: 'The style attribute wins over everything below it.' },
  ],
  note: { text: { es: 'Sin contar !important, que cambia este orden.', en: 'Leaving out !important, which changes this order.' }, step: 5 },
  rungs: [
    { number: 1, title: { es: 'Capa base', en: 'Base layer' }, text: { es: 'Los estilos iniciales de las etiquetas', en: 'The starting styles of the tags' }, step: 1 },
    { number: 2, title: { es: 'Capa components', en: 'Components layer' }, text: { es: 'Tus hojas y las de terceros', en: 'Your stylesheets and third-party ones' }, step: 2 },
    { number: 3, title: { es: 'Capa utilities', en: 'Utilities layer' }, text: { es: 'Las clases: p-6, bg-brand', en: 'The classes: p-6, bg-brand' }, step: 3 },
    { number: 4, title: { es: 'CSS fuera de capas', en: 'CSS outside layers' }, text: { es: 'Una regla escrita sin @layer', en: 'A rule written without @layer' }, style: 'accent', step: 4 },
    { number: 5, title: { es: 'Atributo style', en: 'The style attribute' }, text: { es: 'Solo para valores de los datos', en: 'Only for values from data' }, step: 5 },
  ],
}

const deep: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Sin envoltorio, todo el HTML lo genera MudTable y nada lleva la marca de tu componente.', en: 'Without a wrapper, MudTable generates all the HTML and nothing carries your component’s mark.' },
    { es: 'La regla busca la marca, no la encuentra y la celda queda igual.', en: 'The rule looks for the mark, does not find it, and the cell stays as it was.' },
    { es: 'Con un div tuyo alrededor, el div sí lleva la marca.', en: 'With a div of yours around it, the div does carry the mark.' },
    { es: 'Desde ese div, ::deep baja hasta la celda.', en: 'From that div, ::deep reaches down to the cell.' },
  ],
  panes: [
    {
      title: { es: 'Sin envoltorio: no llega', en: 'No wrapper: out of reach' },
      nodes: [
        {
          name: 'div.mud-table',
          note: { es: 'sin marca', en: 'no mark' },
          step: 1,
          children: [{ name: 'td.mud-table-cell', note: { es: 'la regla no llega', en: 'the rule does not reach it' }, tone: 'muted', step: 2 }],
        },
      ],
    },
    {
      title: { es: 'Con un div tuyo: llega', en: 'With your own div: reached' },
      nodes: [
        {
          name: 'div.orders-table',
          note: { es: 'lleva la marca', en: 'carries the mark' },
          tone: 'accent',
          step: 3,
          children: [
            {
              name: 'div.mud-table',
              note: { es: 'sin marca', en: 'no mark' },
              step: 3,
              children: [{ name: 'td.mud-table-cell', note: { es: 'la regla llega', en: 'the rule reaches it' }, step: 4 }],
            },
          ],
        },
      ],
    },
  ],
}

export default {
  'front-7-card': card,
  'front-7-decide': decide,
  'front-7-places': places,
  'front-7-cascade': cascade,
  'front-7-deep': deep,
} satisfies FigureSet
