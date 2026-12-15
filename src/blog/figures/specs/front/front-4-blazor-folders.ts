import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { LadderFigure } from '../../renderers/ladder'
import type { ScreenFigure } from '../../renderers/screen'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const beforeAfter: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'Las carpetas dicen qué es cada archivo: un diálogo, una página, algo compartido.', en: 'The folders say what each file is: a dialog, a page, something shared.' },
    { es: 'Lo de pedidos quedó repartido en tres carpetas.', en: 'The order pieces ended up in three folders.' },
    { es: 'Ahora todo lo que usa pedidos vive junto a su página.', en: 'Now everything orders uses lives next to its page.' },
    { es: 'En Shared queda solo lo que usan varios módulos.', en: 'Only what several features use stays in Shared.' },
  ],
  panes: [
    {
      title: { es: 'Por lo que es', en: 'By what it is' },
      nodes: [
        {
          name: 'Components/',
          step: 1,
          children: [
            { name: 'Dialogs/', step: 1, children: [{ name: 'OrderLineDialog', tone: 'accent', step: 2 }, { name: 'CustomerDialog', tone: 'muted', step: 1 }] },
            { name: 'Pages/', step: 1, children: [{ name: 'OrdersPage', tone: 'accent', step: 2 }, { name: 'CustomersPage', tone: 'muted', step: 1 }] },
            {
              name: 'Shared/',
              step: 1,
              children: [
                { name: 'OrderFilters', tone: 'accent', step: 2 },
                { name: 'OrdersTable', tone: 'accent', step: 2 },
                { name: 'PageHeader', tone: 'muted', step: 1 },
              ],
            },
          ],
        },
      ],
    },
    {
      title: { es: 'Por quién lo usa', en: 'By who uses it' },
      nodes: [
        {
          name: 'Components/',
          step: 3,
          children: [
            { name: 'Shared/', step: 4, children: [{ name: 'PageHeader', tone: 'muted', step: 4 }] },
            {
              name: 'Pages/',
              step: 3,
              children: [
                {
                  name: 'Orders/',
                  step: 3,
                  children: [
                    { name: 'OrdersPage', tone: 'accent', step: 3 },
                    { name: 'OrderFilters', tone: 'accent', step: 3 },
                    { name: 'OrdersTable', tone: 'accent', step: 3 },
                    { name: 'Dialogs/', step: 3, children: [{ name: 'OrderLineDialog', tone: 'accent', step: 3 }] },
                  ],
                },
                { name: 'Customers/', step: 4, children: [{ name: 'CustomersPage', tone: 'muted', step: 4 }, { name: 'Dialogs/', step: 4, children: [{ name: 'CustomerDialog', tone: 'muted', step: 4 }] }] },
              ],
            },
          ],
        },
      ],
    },
  ],
}

const where: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Primero, si el componente es parte del marco de la aplicación.', en: 'First, whether the component is part of the frame of the app.' },
    { es: 'Después, si ya tiene dos módulos que lo usan.', en: 'Then, whether two features already use it.' },
    { es: 'Dentro de un módulo, los diálogos con archivo propio tienen su subcarpeta.', en: 'Inside a feature, dialogs with their own file get a subfolder.' },
    { es: 'Todo lo demás va al lado de la página que lo usa.', en: 'Everything else goes next to the page that uses it.' },
  ],
  questions: [
    { question: { es: '¿Rodea a todas las páginas, como el menú?', en: 'Does it surround every page, like the menu?' }, yes: { title: 'Layout/' }, step: 1 },
    { question: { es: '¿Lo usan ya dos módulos?', en: 'Do two features already use it?' }, yes: { title: 'Shared/', text: { es: 'Ya lo usan, hoy. Que podría usarlo otro no cuenta.', en: 'They use it today. That another one might does not count.' } }, step: 2 },
    { question: { es: '¿Es un diálogo con archivo propio?', en: 'Is it a dialog with its own file?' }, yes: { title: { es: 'Pages/<Módulo>/Dialogs/', en: 'Pages/<Feature>/Dialogs/' } }, step: 3 },
  ],
  otherwise: { title: { es: 'Pages/<Módulo>/', en: 'Pages/<Feature>/' }, text: { es: 'Junto a la página que lo usa. Es donde nace casi todo.', en: 'Next to the page that uses it. Almost everything starts here.' }, step: 4 },
}

const files: CompareFigure = {
  type: 'compare',
  layout: 'table',
  corner: { es: 'Archivos', en: 'Files' },
  steps: [
    { es: 'Un solo archivo alcanza cuando casi todo es marcado.', en: 'One file is enough when nearly everything is markup.' },
    { es: 'Las páginas y los diálogos llevan el código aparte desde el principio.', en: 'Pages and dialogs keep their code apart from the start.' },
    { es: 'El tercero aparece solo cuando hay estilos que son de ese componente.', en: 'The third one appears only when some styles belong to that component.' },
  ],
  columns: [{ heading: { es: 'Cuándo', en: 'When' } }, { heading: { es: 'Ejemplo', en: 'Example' } }],
  rows: [
    { title: { es: 'Solo .razor', en: 'Only .razor' }, step: 1, cells: [{ text: { es: 'Parámetros y un poco de código', en: 'Parameters and a little code' } }, { text: 'EmptyState, OrderStatusBadge' }] },
    { title: { es: '.razor y .razor.cs', en: '.razor and .razor.cs' }, step: 2, cells: [{ text: { es: 'Páginas, diálogos y lo que pide un servicio', en: 'Pages, dialogs and anything that asks for a service' } }, { text: 'OrdersPage, OrderLineDialog' }] },
    { title: { es: 'Además, .razor.css', en: 'Plus .razor.css' }, step: 3, cells: [{ text: { es: 'Estilos que nadie más usa', en: 'Styles nothing else uses' } }, { text: { es: 'MainLayout, con el ancho del menú', en: 'MainLayout, with the width of the menu' } }] },
  ],
}

const layouts: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'MainLayout pone la barra y el menú.', en: 'MainLayout adds the bar and the menu.' },
    { es: 'La página de pedidos solo escribe lo que va en el hueco de Body.', en: 'The orders page only writes what goes in the Body slot.' },
    { es: 'PlainLayout deja sola a la página de inicio de sesión.', en: 'PlainLayout leaves the sign-in page on its own.' },
  ],
  frames: [
    {
      title: { es: 'MainLayout: menú y barra', en: 'MainLayout: menu and bar' },
      step: 1,
      blocks: [
        { kind: 'region', label: 'MainLayout', tone: 'muted', blocks: [
          { kind: 'row', align: 'between', blocks: [{ kind: 'text', text: 'Orders', strong: true }, { kind: 'text', text: 'Ana Ruiz', tone: 'muted' }] },
          { kind: 'row', widths: [1, 2], blocks: [
            { kind: 'menu', items: ['Orders', 'Customers'], active: 0 },
            { kind: 'region', label: '@Body', tone: 'accent', step: 2, blocks: [{ kind: 'heading', text: 'Orders' }, { kind: 'lines', count: 3 }] },
          ] },
        ] },
      ],
    },
    {
      title: { es: 'PlainLayout: solo la página', en: 'PlainLayout: just the page' },
      step: 3,
      blocks: [
        { kind: 'region', label: 'PlainLayout', tone: 'muted', blocks: [
          { kind: 'region', label: '@Body', tone: 'accent', blocks: [
            { kind: 'heading', text: 'Sign in' },
            { kind: 'field', label: 'Email', value: 'ana@example.com' },
            { kind: 'button', text: 'Sign in', look: 'primary' },
          ] },
        ] },
      ],
    },
  ],
}

const ladder: LadderFigure = {
  type: 'ladder',
  direction: 'up',
  steps: [
    { es: 'Todo empieza en la carpeta de la página.', en: 'Everything starts in the folder of the page.' },
    { es: 'El segundo módulo que lo usa lo lleva a Shared.', en: 'The second feature that uses it takes it to Shared.' },
    { es: 'La segunda aplicación lo lleva a la biblioteca.', en: 'The second app takes it to the library.' },
  ],
  rungs: [
    { number: 1, title: { es: 'Pages/Orders', en: 'Pages/Orders' }, text: { es: 'Lo usa un módulo.', en: 'One feature uses it.' }, style: 'accent', step: 1 },
    { number: 2, title: { es: 'Shared', en: 'Shared' }, text: { es: 'Lo usan dos módulos de la misma aplicación.', en: 'Two features of the same app use it.' }, step: 2 },
    { number: 3, title: { es: 'Biblioteca de clases', en: 'Class library' }, text: { es: 'Lo usan dos aplicaciones.', en: 'Two apps use it.' }, detail: { es: 'Con una sola aplicación, es pronto.', en: 'With a single app, it is too early.' }, style: 'dashed', step: 3 },
  ],
}

export default {
  'front-4-blazor-folders-before-after': beforeAfter,
  'front-4-blazor-folders-where': where,
  'front-4-blazor-folders-files': files,
  'front-4-blazor-folders-layouts': layouts,
  'front-4-blazor-folders-ladder': ladder,
} satisfies FigureSet
