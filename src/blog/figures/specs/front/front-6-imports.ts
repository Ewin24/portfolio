import type { CompareFigure } from '../../renderers/compare'
import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { LadderFigure } from '../../renderers/ladder'
import type { TreeFigure } from '../../renderers/tree'
import type { FigureSet } from '../../types'

const where: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Lo primero es ver si el navegador ya trae lo que necesitas.', en: 'The first thing is to see whether the browser already has what you need.' },
    { es: 'Lo que usan todas las páginas se carga una vez, en la entrada común.', en: 'What every page uses loads once, in the common entry.' },
    { es: 'Lo que una página necesita al abrirse va en el archivo de esa página.', en: 'What one page needs on opening goes in that page’s file.' },
    { es: 'Lo demás espera a que alguien haga clic.', en: 'Everything else waits until someone clicks.' },
  ],
  questions: [
    {
      question: { es: '¿El navegador ya lo hace?', en: 'Does the browser already do it?' },
      yes: { title: { es: 'No lo importes', en: 'Do not import it' }, text: { es: 'Fecha, modal, formato de números', en: 'Dates, modals, number formats' } },
      step: 1,
    },
    {
      question: { es: '¿Lo usan todas las páginas?', en: 'Does every page use it?' },
      yes: { title: { es: 'Entrada común', en: 'Common entry' }, text: { es: 'app.js en Laravel, App.razor en Blazor', en: 'app.js in Laravel, App.razor in Blazor' } },
      step: 2,
    },
    {
      question: { es: '¿La página lo necesita al abrirse?', en: 'Does the page need it on opening?' },
      yes: { title: { es: 'Archivo de esa página', en: 'That page’s file' }, text: { es: 'Su entrada de Vite, o el módulo del componente', en: 'Its Vite entry, or the component’s module' } },
      step: 3,
    },
  ],
  otherwise: {
    title: { es: 'Se carga con el clic', en: 'It loads on the click' },
    text: { es: 'import() en Laravel, el módulo en el primer uso en Blazor', en: 'import() in Laravel, the module on first use in Blazor' },
    step: 4,
  },
}

const npmCdn: CompareFigure = {
  type: 'compare',
  layout: 'table',
  steps: [
    { es: 'Con npm la versión queda en el repositorio. Con un CDN depende de que alguien la escriba en la dirección.', en: 'With npm the version is in the repository. With a CDN it depends on someone writing it in the address.' },
    { es: 'npm permite descargar solo las piezas importadas. El CDN entrega el archivo completo.', en: 'npm allows downloading only the imported pieces. The CDN delivers the whole file.' },
    { es: 'Con npm dependes de tu servidor. Con un CDN, también del servidor de otro.', en: 'With npm you depend on your server. With a CDN, on somebody else’s as well.' },
    { es: 'El CDN tiene su lugar cuando no hay compilación o el proveedor solo publica así.', en: 'The CDN has its place when there is no build step or the provider only publishes that way.' },
  ],
  corner: { es: 'Pregunta', en: 'Question' },
  columns: [
    { heading: { es: 'npm', en: 'npm' }, emphasis: true },
    { heading: { es: 'CDN', en: 'CDN' } },
  ],
  rows: [
    {
      title: { es: 'Dónde queda la versión', en: 'Where the version lives' },
      cells: [
        { text: { es: 'En package-lock.json', en: 'In package-lock.json' } },
        { text: { es: 'En la dirección, si la escribes', en: 'In the address, if you write it' } },
      ],
      step: 1,
    },
    {
      title: { es: 'Qué se descarga', en: 'What gets downloaded' },
      cells: [
        { text: { es: 'Lo que importas', en: 'What you import' }, note: { es: 'si la librería lo permite', en: 'if the library allows it' } },
        { text: { es: 'El archivo completo', en: 'The whole file' } },
      ],
      step: 2,
    },
    {
      title: { es: 'De quién depende', en: 'Who it depends on' },
      cells: [
        { text: { es: 'De tu servidor', en: 'Your server' } },
        { text: { es: 'Del tuyo y del de otro', en: 'Yours and somebody else’s' } },
      ],
      step: 3,
    },
    {
      title: { es: 'Cuándo usarlo', en: 'When to use it' },
      cells: [
        { text: { es: 'Por defecto', en: 'By default' } },
        { text: { es: 'Sin compilación, o si el proveedor lo exige', en: 'No build step, or the provider requires it' }, note: { es: 'con versión exacta e integrity', en: 'with an exact version and integrity' } },
      ],
      step: 4,
    },
  ],
}

const downloads: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'El servidor responde con el HTML de la página.', en: 'The server answers with the page’s HTML.' },
    { es: 'El navegador pide la entrada común, la misma en todas las páginas.', en: 'The browser asks for the common entry, the same on every page.' },
    { es: 'También pide la entrada de pedidos, que solo existe en esta página.', en: 'It also asks for the orders entry, which only exists on this page.' },
    { es: 'La gráfica se descarga cuando alguien hace clic en Show totals.', en: 'The chart downloads when someone clicks Show totals.' },
  ],
  lanes: [
    {
      title: { es: 'Al abrir la página', en: 'When the page opens' },
      nodes: [
        { label: { es: 'HTML', en: 'HTML' }, sub: { es: 'orders/index', en: 'orders/index' }, step: 1 },
        { label: { es: 'Entrada común', en: 'Common entry' }, sub: { es: 'app.css, app.js', en: 'app.css, app.js' }, emphasis: 'soft', step: 2 },
        { label: { es: 'Entrada de pedidos', en: 'Orders entry' }, sub: { es: 'orders/index.js', en: 'orders/index.js' }, step: 3 },
      ],
    },
    {
      title: { es: 'Solo si alguien pide la gráfica', en: 'Only if someone asks for the chart' },
      nodes: [
        { label: { es: 'Clic', en: 'Click' }, sub: { es: 'Show totals', en: 'Show totals' }, step: 4 },
        { label: { es: 'La gráfica', en: 'The chart' }, sub: { es: 'totals-chart.js', en: 'totals-chart.js' }, emphasis: 'accent', step: 4 },
      ],
    },
  ],
}

const importsScope: TreeFigure = {
  type: 'tree',
  steps: [
    { es: 'El archivo de la raíz llega a todos los componentes.', en: 'The root file reaches every component.' },
    { es: 'La página de clientes solo recibe el de la raíz.', en: 'The customers page gets only the root one.' },
    { es: 'La carpeta de pedidos tiene el suyo, y sus componentes reciben los dos.', en: 'The orders folder has its own, and its components get both.' },
    { es: 'El archivo de C# no recibe ninguno y escribe sus propios using.', en: 'The C# file gets neither and writes its own using lines.' },
  ],
  panes: [
    {
      nodes: [
        {
          name: 'Components/',
          step: 1,
          children: [
            { name: '_Imports.razor', note: { es: 'llega a todas las carpetas', en: 'reaches every folder' }, tone: 'accent', step: 1 },
            {
              name: 'Pages/',
              step: 1,
              children: [
                {
                  name: 'Customers/',
                  step: 2,
                  children: [{ name: 'CustomersPage.razor', note: { es: 'recibe el de la raíz', en: 'gets the root one' }, step: 2 }],
                },
                {
                  name: 'Orders/',
                  step: 3,
                  children: [
                    { name: '_Imports.razor', note: { es: 'solo llega a Orders', en: 'reaches Orders only' }, tone: 'accent', step: 3 },
                    { name: 'OrderDetailPage.razor', note: { es: 'recibe los dos', en: 'gets both' }, step: 3 },
                    { name: 'OrderDetailPage.razor.cs', note: { es: 'no recibe ninguno', en: 'gets neither' }, tone: 'muted', step: 4 },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

const cssOrder: LadderFigure = {
  type: 'ladder',
  direction: 'down',
  axis: { label: { es: 'se carga después', en: 'loads later' }, step: 1 },
  steps: [
    { es: 'La librería va primero, para que lo tuyo pueda cambiarla.', en: 'The library goes first, so that your styles can change it.' },
    { es: 'Los tokens les dan nombre a los colores y las medidas.', en: 'The tokens give colors and measures a name.' },
    { es: 'app.css tiene las pocas reglas globales.', en: 'app.css holds the few global rules.' },
    { es: 'La hoja de los componentes va al final y gana los empates.', en: 'The components’ sheet goes last and wins the ties.' },
  ],
  rungs: [
    { number: 1, title: { es: 'MudBlazor.min.css', en: 'MudBlazor.min.css' }, text: { es: 'La librería', en: 'The library' }, step: 1 },
    { number: 2, title: { es: 'tokens.css', en: 'tokens.css' }, text: { es: 'Los nombres de colores y medidas', en: 'The names of colors and measures' }, step: 2 },
    { number: 3, title: { es: 'app.css', en: 'app.css' }, text: { es: 'Lo global, que debería ser poco', en: 'The global rules, which should be few' }, step: 3 },
    { number: 4, title: { es: 'Orders.Web.styles.css', en: 'Orders.Web.styles.css' }, text: { es: 'Todos los .razor.css, reunidos al compilar', en: 'Every .razor.css, gathered by the build' }, style: 'accent', step: 4 },
  ],
}

export default {
  'front-6-where': where,
  'front-6-npm-cdn': npmCdn,
  'front-6-downloads': downloads,
  'front-6-imports-scope': importsScope,
  'front-6-css-order': cssOrder,
} satisfies FigureSet
