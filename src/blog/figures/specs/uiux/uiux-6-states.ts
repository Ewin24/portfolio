import type { DecisionFigure } from '../../renderers/decision'
import type { LadderFigure } from '../../renderers/ladder'
import type { MatrixFigure } from '../../renderers/matrix'
import type { ScreenBlock, ScreenFigure } from '../../renderers/screen'
import type { FigureSet } from '../../types'

const order: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Primero se pregunta si ya hay respuesta. Si no, la pantalla está cargando.', en: 'First ask whether there is an answer yet. If not, the screen is loading.' },
    { es: 'Si la respuesta fue un fallo, se muestra el error.', en: 'If the answer was a failure, show the error.' },
    { es: 'Solo ahora tiene sentido contar las filas.', en: 'Only now does it make sense to count the rows.' },
    { es: 'Si llegó una parte, se muestra esa parte y se dice cuál falta.', en: 'If a part arrived, show that part and say which one is missing.' },
    { es: 'Lo que queda es la pantalla que todos dibujamos primero.', en: 'What is left is the screen we all draw first.' },
  ],
  questions: [
    { question: { es: '¿Todavía no hay respuesta?', en: 'Is there no answer yet?' }, yes: { title: { es: 'Cargando', en: 'Loading' }, text: { es: 'Se guarda el sitio de lo que viene', en: 'Keep the space for what is coming' } }, step: 1 },
    { question: { es: '¿Falló todo?', en: 'Did everything fail?' }, yes: { title: { es: 'Error', en: 'Error' }, text: { es: 'Qué no se pudo hacer y un botón para reintentar', en: 'What could not be done and a button to try again' } }, step: 2 },
    { question: { es: '¿No hay ninguna fila?', en: 'Are there no rows?' }, yes: { title: { es: 'Vacío', en: 'Empty' }, text: { es: 'Por qué está vacío y qué hacer', en: 'Why it is empty and what to do' } }, step: 3 },
    { question: { es: '¿Falta alguna parte?', en: 'Is a part missing?' }, yes: { title: { es: 'Parcial', en: 'Partial' }, text: { es: 'Lo que llegó y un aviso donde falta el resto', en: 'What arrived and a notice where the rest is missing' } }, step: 4 },
  ],
  otherwise: { title: { es: 'Con datos', en: 'With data' }, step: 5 },
}

const filters: ScreenBlock = {
  kind: 'row',
  blocks: [
    { kind: 'field', label: { es: 'Estado', en: 'Status' }, value: { es: 'Borrador', en: 'Draft' }, select: true },
    { kind: 'field', label: { es: 'Cliente', en: 'Customer' }, value: 'Ana Ruiz' },
  ],
}

const empty: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Hay dos filtros puestos. El texto dice que no existen pedidos, y no es cierto.', en: 'Two filters are set. The text says no orders exist, and that is not true.' },
    { es: 'Ahora el texto nombra los filtros.', en: 'Now the text names the filters.' },
    { es: 'El botón lleva de vuelta a la lista completa.', en: 'The button leads back to the full list.' },
  ],
  frames: [
    {
      title: { es: 'Parece que no hay pedidos', en: 'It looks like there are no orders' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'heading', text: { es: 'Pedidos', en: 'Orders' }, size: 'lg' },
        filters,
        { kind: 'space', size: 1 },
        { kind: 'text', text: { es: 'Todavía no hay pedidos', en: 'No orders yet' }, strong: true },
        { kind: 'text', text: { es: 'Los que crees aparecerán aquí.', en: 'Orders you create will show up here.' }, tone: 'muted' },
        { kind: 'button', text: { es: 'Crear el primer pedido', en: 'Create the first order' }, look: 'secondary' },
      ],
    },
    {
      title: { es: 'Se entiende que es el filtro', en: 'It is clear the filter did it' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', text: { es: 'Pedidos', en: 'Orders' }, size: 'lg' },
        filters,
        { kind: 'space', size: 1 },
        { kind: 'text', text: { es: 'Ningún pedido cumple estos filtros', en: 'No orders match these filters' }, strong: true },
        { kind: 'text', text: { es: 'Ana Ruiz no tiene pedidos en borrador.', en: 'Ana Ruiz has no draft orders.' }, tone: 'muted' },
        { kind: 'button', text: { es: 'Quitar los filtros', en: 'Clear filters' }, look: 'secondary', step: 3 },
      ],
    },
  ],
}

const loading: LadderFigure = {
  type: 'ladder',
  direction: 'down',
  axis: { label: { es: 'más espera', en: 'longer wait' }, step: 1 },
  steps: [
    { es: 'Si suele tardar menos de un segundo, basta con mostrar el resultado.', en: 'If it usually takes under one second, showing the result is enough.' },
    { es: 'Si espera una parte, el indicador va junto a esa parte.', en: 'If one part is waiting, the indicator goes beside that part.' },
    { es: 'Si espera la página entera, un esqueleto guarda el sitio.', en: 'If the whole page is waiting, a skeleton keeps the space.' },
    { es: 'Pasados diez segundos hay que decir cuánto falta y dejar cancelar.', en: 'Past ten seconds, say how much is left and let people cancel.' },
  ],
  rungs: [
    { title: { es: 'Nada', en: 'Nothing' }, text: { es: 'Menos de 1 segundo', en: 'Under 1 second' }, detail: { es: 'Cambiar de pestaña', en: 'Switching tabs' }, style: 'dashed', step: 1 },
    { title: { es: 'Indicador junto a la acción', en: 'Indicator beside the action' }, text: { es: 'De 1 a 10 segundos, en una parte', en: '1 to 10 seconds, in one part' }, detail: { es: 'Guardar un pedido, aplicar un filtro', en: 'Saving an order, applying a filter' }, step: 2 },
    { title: { es: 'Esqueleto', en: 'Skeleton' }, text: { es: 'De 1 a 10 segundos, la página entera', en: '1 to 10 seconds, the whole page' }, detail: { es: 'Abrir la lista de pedidos', en: 'Opening the list of orders' }, step: 3 },
    { title: { es: 'Avance y botón de cancelar', en: 'Progress and a cancel button' }, text: { es: 'Más de 10 segundos', en: 'Over 10 seconds' }, detail: { es: 'Exportar los pedidos del año', en: 'Exporting the orders of the year' }, step: 4 },
  ],
}

const error: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El mensaje habla del servidor y los campos volvieron vacíos.', en: 'The message talks about the server and the fields came back empty.' },
    { es: 'Aquí lo escrito sigue en su sitio.', en: 'Here what was typed is still in place.' },
    { es: 'El aviso está junto al botón, dice qué pasó y ofrece reintentar.', en: 'The notice sits by the button, says what happened and offers to try again.' },
  ],
  frames: [
    {
      title: { es: 'Se perdió lo escrito', en: 'What was typed is gone' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'heading', text: { es: 'Nuevo pedido', en: 'New order' }, size: 'lg' },
        { kind: 'alert', text: 'Error 500: SqlException', tone: 'error' },
        { kind: 'field', label: { es: 'Cliente', en: 'Customer' } },
        { kind: 'field', label: { es: 'Nota de entrega', en: 'Delivery note' } },
        { kind: 'button', text: { es: 'Guardar pedido', en: 'Save order' }, look: 'primary' },
      ],
    },
    {
      title: { es: 'Se conserva y se puede reintentar', en: 'It is kept and can be retried' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', text: { es: 'Nuevo pedido', en: 'New order' }, size: 'lg' },
        { kind: 'field', label: { es: 'Cliente', en: 'Customer' }, value: 'Luis Paz' },
        { kind: 'field', label: { es: 'Nota de entrega', en: 'Delivery note' }, value: { es: 'Entregar por la mañana', en: 'Deliver in the morning' } },
        { kind: 'alert', text: { es: 'El pedido no se guardó. Lo que escribiste sigue aquí.', en: 'The order was not saved. What you typed is still here.' }, tone: 'error', step: 3 },
        { kind: 'button', text: { es: 'Reintentar', en: 'Try again' }, look: 'primary', step: 3 },
      ],
    },
  ],
}

const undo: MatrixFigure = {
  type: 'matrix',
  steps: [
    { es: 'Dos preguntas: con qué frecuencia se hace y cuánto cuesta revertirla.', en: 'Two questions: how often it is done and how hard it is to reverse.' },
    { es: 'Si se revierte fácil y pasa poco, basta con hacerla y avisar.', en: 'If it is easy to reverse and rare, doing it and saying so is enough.' },
    { es: 'Si se revierte fácil y pasa mucho, se ofrece deshacer.', en: 'If it is easy to reverse and frequent, offer undo.' },
    { es: 'Si cuesta revertirla y pasa mucho, nadie leerá la pregunta. Conviene cambiar la acción.', en: 'If it is hard to reverse and frequent, nobody will read the question. Change the action.' },
    { es: 'La confirmación queda para lo que cuesta revertir y pasa poco.', en: 'Confirmation is left for what is hard to reverse and rare.' },
  ],
  axesStep: 1,
  x: { label: { es: '¿cada cuánto se hace?', en: 'how often is it done?' }, ticks: [{ es: 'pocas veces', en: 'rarely' }, { es: 'muchas veces', en: 'often' }] },
  y: { label: { es: 'revertirla es', en: 'reversing it is' }, ticks: [{ es: 'fácil', en: 'easy' }, { es: 'difícil', en: 'hard' }] },
  cells: [
    { title: { es: 'Hacer y avisar', en: 'Do it and say so' }, text: { es: 'Archivar un cliente', en: 'Archive a customer' }, step: 2 },
    { title: { es: 'Hacer y ofrecer deshacer', en: 'Do it and offer undo' }, text: { es: 'Quitar una línea del pedido', en: 'Remove an order line' }, step: 3 },
    { title: { es: 'Confirmar', en: 'Confirm' }, text: { es: 'Cancelar un pedido confirmado', en: 'Cancel a confirmed order' }, emphasis: true, step: 5 },
    { title: { es: 'Volverla reversible', en: 'Make it reversible' }, text: { es: 'Borrar pasa a ser archivar', en: 'Delete becomes archive' }, step: 4 },
  ],
}

const confirm: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'La persona quiere cancelar el pedido y tiene dos botones que podrían hacerlo.', en: 'The person wants to cancel the order and has two buttons that might do it.' },
    { es: 'Ahora la pregunta nombra el pedido y lo que va a pasar.', en: 'Now the question names the order and what is going to happen.' },
    { es: 'Cada botón dice su resultado.', en: 'Each button says its result.' },
  ],
  frames: [
    {
      title: { es: 'Cancelar significa dos cosas', en: 'Cancel means two things' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'heading', text: { es: 'Cancelar pedido', en: 'Cancel order' } },
        { kind: 'text', text: { es: '¿Está seguro?', en: 'Are you sure?' } },
        { kind: 'space', size: 1 },
        { kind: 'row', align: 'end', blocks: [
          { kind: 'button', text: { es: 'Cancelar', en: 'Cancel' }, look: 'secondary' },
          { kind: 'button', text: { es: 'Aceptar', en: 'OK' }, look: 'danger' },
        ] },
      ],
    },
    {
      title: { es: 'Cada botón dice qué hace', en: 'Each button says what it does' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'heading', text: { es: '¿Cancelar el pedido 1042?', en: 'Cancel order 1042?' } },
        { kind: 'text', text: { es: 'Ana Ruiz recibirá un correo. No se puede deshacer.', en: 'Ana Ruiz will get an email. This cannot be undone.' } },
        { kind: 'space', size: 1 },
        { kind: 'row', align: 'end', step: 3, blocks: [
          { kind: 'button', text: { es: 'Conservar el pedido', en: 'Keep the order' }, look: 'secondary' },
          { kind: 'button', text: { es: 'Cancelar el pedido', en: 'Cancel the order' }, look: 'danger' },
        ] },
      ],
    },
  ],
}

export default {
  'uiux-6-states-order': order,
  'uiux-6-states-empty': empty,
  'uiux-6-states-loading': loading,
  'uiux-6-states-error': error,
  'uiux-6-states-undo': undo,
  'uiux-6-states-confirm': confirm,
} satisfies FigureSet
