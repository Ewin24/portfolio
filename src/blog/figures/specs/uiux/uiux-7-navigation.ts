import type { DecisionFigure } from '../../renderers/decision'
import type { FlowFigure } from '../../renderers/flow'
import type { ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const menu: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      title: { es: 'Por tablas: una entrada por cada cosa guardada', en: 'By table: one entry per stored thing' },
      verdict: 'bad',
      step: 1,
      blocks: [
        {
          kind: 'menu',
          items: [
            { es: 'Maestro de clientes', en: 'Customer master' },
            { es: 'Pedidos', en: 'Orders' },
            { es: 'Líneas de pedido', en: 'Order lines' },
            { es: 'Productos', en: 'Products' },
            { es: 'Estados', en: 'Statuses' },
            { es: 'Usuarios', en: 'Users' },
            { es: 'Parámetros', en: 'Parameters' },
          ],
        },
      ],
    },
    {
      title: { es: 'Por tareas: lo que se viene a hacer', en: 'By task: what people come to do' },
      verdict: 'good',
      step: 2,
      blocks: [
        {
          kind: 'region',
          label: { es: 'Cada día', en: 'Every day' },
          mark: 1,
          blocks: [
            {
              kind: 'menu',
              items: [
                { es: 'Enviar pedidos', en: 'Ship orders' },
                { es: 'Tomar un pedido', en: 'Take an order' },
                { es: 'Pedidos', en: 'Orders' },
              ],
            },
          ],
        },
        {
          kind: 'region',
          label: { es: 'Consultar y corregir', en: 'Look up and correct' },
          mark: 2,
          blocks: [{ kind: 'menu', items: [{ es: 'Clientes', en: 'Customers' }, { es: 'Productos y precios', en: 'Products and prices' }] }],
        },
        {
          kind: 'region',
          label: { es: 'Administración', en: 'Administration' },
          tone: 'muted',
          mark: 3,
          blocks: [{ kind: 'menu', items: [{ es: 'Usuarios', en: 'Users' }] }],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Lo diario va primero y siempre abierto.', en: 'Daily work comes first and is always open.' }, step: 3 },
    { text: { es: 'Lo que se consulta se nombra con un sustantivo.', en: 'What people look up is named with a noun.' }, step: 4 },
    { text: { es: 'Solo lo ve quien administra.', en: 'Only administrators see it.' }, step: 5 },
  ],
  steps: [
    { es: 'El primer menú tiene una entrada por tabla, todas con el mismo peso.', en: 'The first menu has one entry per table, all with the same weight.' },
    { es: 'El segundo agrupa las pantallas por lo que la gente viene a hacer.', en: 'The second groups the screens by what people come to do.' },
    { es: 'Enviar y tomar pedidos se hace cada día, y queda arriba.', en: 'Shipping and taking orders happens every day, so it sits on top.' },
    { es: 'Clientes y productos son lugares donde se busca algo.', en: 'Customers and products are places where people look something up.' },
    { es: 'Usuarios queda para quien administra, y las líneas y los estados se ven dentro de un pedido.', en: 'Users is left for administrators, and lines and statuses are seen inside an order.' },
  ],
}

const where: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'text', text: { es: 'Pestaña del navegador: Pedido 1042 · Pedidos', en: 'Browser tab: Order 1042 · Orders' }, tone: 'muted', mark: 4, step: 4 },
        {
          kind: 'row',
          widths: [2, 3],
          blocks: [
            {
              kind: 'region',
              label: { es: 'Menú', en: 'Menu' },
              mark: 1,
              blocks: [
                {
                  kind: 'menu',
                  items: [{ es: 'Enviar pedidos', en: 'Ship orders' }, { es: 'Pedidos', en: 'Orders' }, { es: 'Clientes', en: 'Customers' }],
                  active: 1,
                },
              ],
            },
            {
              kind: 'region',
              label: { es: 'Contenido', en: 'Content' },
              blocks: [
                { kind: 'button', text: { es: 'Pedidos', en: 'Orders' }, look: 'link', mark: 3, step: 3 },
                { kind: 'heading', text: { es: 'Pedido 1042', en: 'Order 1042' }, size: 'lg', mark: 2, step: 2 },
                { kind: 'text', text: { es: 'Ana Ruiz, confirmado', en: 'Ana Ruiz, confirmed' } },
                { kind: 'lines', count: 3 },
              ],
            },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'La sección: su entrada del menú sigue marcada en el detalle.', en: 'The section: its menu entry stays marked on the detail page.' }, step: 1 },
    { text: { es: 'La página: un título que dice cuál pedido es.', en: 'The page: a title that says which order it is.' }, step: 2 },
    { text: { es: 'El nivel de arriba: un enlace que lleva a la lista.', en: 'The level above: a link that leads to the list.' }, step: 3 },
    { text: { es: 'La pestaña: el mismo título, con lo más concreto primero.', en: 'The tab: the same title, with the most specific part first.' }, step: 4 },
  ],
  steps: [
    { es: 'El menú dice en qué parte de la aplicación está la persona.', en: 'The menu says which part of the application the person is in.' },
    { es: 'El título dice qué está viendo.', en: 'The title says what they are looking at.' },
    { es: 'La miga de pan dice de dónde cuelga y permite subir.', en: 'The breadcrumb says where it belongs and lets them go up.' },
    { es: 'El nombre de la pestaña sirve cuando hay varias abiertas.', en: 'The tab name helps when several are open.' },
  ],
}

const container: DecisionFigure = {
  type: 'decision',
  questions: [
    {
      question: { es: '¿Hay que verlo junto a lo que ya está?', en: 'Must it be seen next to what is there?' },
      yes: {
        title: { es: 'Otra sección, a la vista', en: 'Another section, in sight' },
        text: { es: 'Productos y dirección de un pedido.', en: 'The products and address of an order.' },
      },
      step: 1,
    },
    {
      question: { es: '¿Alguien querrá enviarlo o abrirlo aparte?', en: 'Will anyone share it or open it apart?' },
      yes: {
        title: { es: 'Página, con su dirección', en: 'Page, with its own address' },
        text: { es: 'El detalle de un pedido.', en: 'The detail of an order.' },
      },
      step: 2,
    },
    {
      question: { es: '¿Es una acción corta que vuelve al mismo lugar?', en: 'Is it a short action that returns here?' },
      yes: {
        title: { es: 'Diálogo', en: 'Dialog' },
        text: { es: 'Cambiar la cantidad de una línea.', en: 'Change the quantity of a line.' },
      },
      step: 3,
    },
    {
      question: { es: '¿Son partes de lo mismo y casi siempre basta la primera?', en: 'Parts of one thing, and the first is usually enough?' },
      yes: {
        title: { es: 'Pestañas', en: 'Tabs' },
        text: { es: 'Pedido: productos, historial, documentos.', en: 'Order: products, history, documents.' },
      },
      step: 4,
    },
  ],
  otherwise: {
    title: { es: 'Página', en: 'Page' },
    text: { es: 'Es lo que menos sorprende.', en: 'It surprises people the least.' },
    step: 5,
  },
  steps: [
    { es: 'Lo que se compara no se esconde.', en: 'Things people compare are not hidden.' },
    { es: 'Lo que se comparte o se guarda necesita una dirección.', en: 'Things people share or save need an address.' },
    { es: 'Una acción corta cabe en un diálogo.', en: 'A short action fits in a dialog.' },
    { es: 'Las pestañas reparten partes de un mismo objeto.', en: 'Tabs divide the parts of one object.' },
    { es: 'Ante la duda, una página.', en: 'When in doubt, a page.' },
  ],
}

const back: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  lanes: [
    {
      title: { es: 'El filtro vive en la memoria de la pantalla', en: 'The filter lives in the memory of the screen' },
      tone: 'muted',
      nodes: [
        { label: { es: 'Lista: confirmados', en: 'List: confirmed' }, sub: { es: '/orders', en: '/orders' }, step: 1 },
        { label: { es: 'Pedido 1042', en: 'Order 1042' }, sub: { es: '/orders/1042', en: '/orders/1042' }, step: 2 },
        { label: { es: 'Lista: todos', en: 'List: all orders' }, sub: { es: '/orders', en: '/orders' }, step: 3 },
      ],
      note: { text: { es: 'Al volver hay que filtrar otra vez.', en: 'Coming back means filtering again.' }, step: 3 },
    },
    {
      title: { es: 'El filtro vive en la dirección', en: 'The filter lives in the address' },
      nodes: [
        { label: { es: 'Lista: confirmados', en: 'List: confirmed' }, sub: { es: '/orders\u200b?status=\u200bConfirmed', en: '/orders\u200b?status=\u200bConfirmed' }, step: 4 },
        { label: { es: 'Pedido 1042', en: 'Order 1042' }, sub: { es: '/orders/1042\u200b?status=\u200bConfirmed', en: '/orders/1042\u200b?status=\u200bConfirmed' }, step: 5 },
        { label: { es: 'Lista: confirmados', en: 'List: confirmed' }, sub: { es: '/orders\u200b?status=\u200bConfirmed', en: '/orders\u200b?status=\u200bConfirmed' }, emphasis: 'accent', step: 6 },
      ],
      note: { text: { es: 'La persona sigue donde estaba.', en: 'The person carries on where they were.' }, step: 6, strong: true },
    },
  ],
  steps: [
    { es: 'La persona filtra la lista y la dirección no cambia.', en: 'The person filters the list and the address does not change.' },
    { es: 'Abre un pedido.', en: 'They open an order.' },
    { es: 'Vuelve, y la lista empieza de cero.', en: 'They come back, and the list starts from scratch.' },
    { es: 'Ahora el filtro queda escrito en la dirección.', en: 'Now the filter is written in the address.' },
    { es: 'El detalle lo lleva consigo.', en: 'The detail page carries it along.' },
    { es: 'Al volver, la lista lo lee y muestra lo mismo.', en: 'On the way back, the list reads it and shows the same orders.' },
  ],
}

const phone: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      title: { es: 'Todo dentro del menú', en: 'Everything inside the menu' },
      verdict: 'bad',
      phone: true,
      step: 1,
      blocks: [
        { kind: 'row', align: 'between', blocks: [{ kind: 'button', text: '☰' }, { kind: 'text', text: 'Orders.Web', strong: true }] },
        { kind: 'text', text: { es: 'Inicio / Ventas / Pedidos / 1042', en: 'Home / Sales / Orders / 1042' }, tone: 'muted' },
        { kind: 'heading', text: { es: 'Pedido 1042', en: 'Order 1042' }, size: 'lg' },
        { kind: 'text', text: { es: 'Ana Ruiz, confirmado', en: 'Ana Ruiz, confirmed' } },
        { kind: 'lines', count: 4 },
      ],
    },
    {
      title: { es: 'Lo diario a la vista', en: 'Daily work in sight' },
      verdict: 'good',
      phone: true,
      step: 2,
      blocks: [
        { kind: 'button', text: { es: '‹ Pedidos', en: '‹ Orders' }, look: 'link', mark: 1 },
        { kind: 'heading', text: { es: 'Pedido 1042', en: 'Order 1042' }, size: 'lg' },
        { kind: 'text', text: { es: 'Ana Ruiz, confirmado', en: 'Ana Ruiz, confirmed' } },
        { kind: 'lines', count: 4 },
        { kind: 'tabs', items: [{ es: 'Enviar', en: 'Ship' }, { es: 'Pedidos', en: 'Orders' }, { es: 'Más', en: 'More' }], active: 1, mark: 2 },
      ],
    },
  ],
  legend: [
    { text: { es: 'Un solo enlace, al nivel de arriba.', en: 'A single link, to the level above.' }, step: 3 },
    { text: { es: 'Dos tareas diarias a la vista. El resto, en «Más».', en: 'Two daily tasks in sight. The rest is under “More”.' }, step: 4 },
  ],
  steps: [
    { es: 'En la primera, cambiar de tarea pide abrir el menú y buscar.', en: 'In the first, changing task means opening the menu and looking for it.' },
    { es: 'En la segunda, lo de cada día está siempre en la pantalla.', en: 'In the second, daily work is always on the screen.' },
    { es: 'La ruta completa se reduce al paso de vuelta.', en: 'The full trail is reduced to the way back.' },
    { es: 'La barra lleva texto y marca dónde está la persona.', en: 'The bar has text and marks where the person is.' },
  ],
}

const exercise: ScreenFigure = {
  type: 'screen',
  frames: [
    {
      title: { es: 'Una solución: el menú de quien despacha', en: 'One solution: the menu for dispatch' },
      verdict: 'good',
      step: 1,
      blocks: [
        {
          kind: 'row',
          widths: [2, 3],
          blocks: [
            {
              kind: 'region',
              label: { es: 'Cada día', en: 'Every day' },
              mark: 1,
              blocks: [
                { kind: 'menu', items: [{ es: 'Enviar pedidos', en: 'Ship orders' }, { es: 'Pedidos', en: 'Orders' }], active: 1 },
                { kind: 'text', text: { es: 'Los viernes', en: 'On Fridays' }, strong: true },
                { kind: 'menu', items: [{ es: 'Contar existencias', en: 'Count stock' }] },
              ],
            },
            {
              kind: 'region',
              label: { es: 'Pedidos', en: 'Orders' },
              blocks: [
                { kind: 'field', label: { es: 'Estado', en: 'Status' }, value: { es: 'Confirmado', en: 'Confirmed' }, select: true, mark: 2, step: 2 },
                { kind: 'button', text: { es: '1042, Ana Ruiz', en: '1042, Ana Ruiz' }, look: 'link', mark: 3, step: 3 },
                { kind: 'button', text: { es: '1043, Luis Paz', en: '1043, Luis Paz' }, look: 'link', step: 3 },
              ],
            },
          ],
        },
      ],
    },
  ],
  legend: [
    { text: { es: 'Solo lo que hace esta persona, con su frecuencia.', en: 'Only what this person does, with how often.' }, step: 1 },
    { text: { es: 'El filtro está en la dirección y sobrevive al detalle.', en: 'The filter is in the address and survives the detail page.' }, step: 2 },
    { text: { es: 'Cada pedido es un enlace a su página. Ya no es un diálogo.', en: 'Each order is a link to its page. It is no longer a dialog.' }, step: 3 },
  ],
  steps: [
    { es: 'El menú de quien despacha pasa de nueve entradas a tres.', en: 'The menu for dispatch goes from nine entries to three.' },
    { es: 'La lista lee el filtro de la dirección.', en: 'The list reads the filter from the address.' },
    { es: 'El pedido se abre como página y se puede volver.', en: 'The order opens as a page and there is a way back.' },
  ],
}

export default {
  'uiux-7-navigation-menu': menu,
  'uiux-7-navigation-where': where,
  'uiux-7-navigation-container': container,
  'uiux-7-navigation-back': back,
  'uiux-7-navigation-phone': phone,
  'uiux-7-navigation-exercise': exercise,
} satisfies FigureSet
