import type { DecisionFigure } from '../renderers/decision'
import type { FlowFigure } from '../renderers/flow'
import type { ScreenFigure } from '../renderers/screen'
import type { FigureSet } from '../types'

const newOrder = { es: 'Nuevo pedido', en: 'New order' }
const saveOrder = { es: 'Guardar pedido', en: 'Save order' }
const email = { es: 'Correo del cliente', en: 'Customer email' }
const delivery = { es: 'Fecha de entrega', en: 'Delivery date' }
const purchaseOrder = { es: 'Orden de compra', en: 'Purchase order' }
const phone = { es: 'Teléfono de entrega', en: 'Delivery phone' }
const deliveryValue = { es: '15/01/2027', en: '2027-01-15' }

const problem: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'El formulario completo: diez campos y un botón.', en: 'The whole form: ten fields and a button.' },
    { es: 'Dos columnas dejan dos caminos posibles, y alguno se salta un campo.', en: 'Two columns leave two possible paths, and one of them skips a field.' },
    { es: 'El nombre de cada campo vive dentro de la caja y se irá al escribir.', en: 'The name of each field lives inside the box and will go away on typing.' },
    { es: 'Hay campos que el sistema ya sabe o que nadie usa.', en: 'Some fields are already known to the system, or used by nobody.' },
    { es: 'El botón no dice qué va a pasar.', en: 'The button does not say what will happen.' },
  ],
  frames: [
    {
      step: 1,
      blocks: [
        { kind: 'heading', size: 'lg', text: newOrder },
        { kind: 'row', blocks: [
          { kind: 'field', mark: 1, placeholder: { es: 'Nombre', en: 'First name' } },
          { kind: 'field', placeholder: { es: 'Apellido', en: 'Last name' } },
        ] },
        { kind: 'row', blocks: [
          { kind: 'field', mark: 2, placeholder: { es: 'Orden', en: 'Order ref.' } },
          { kind: 'field', placeholder: { es: 'Correo', en: 'Email' } },
        ] },
        { kind: 'row', blocks: [
          { kind: 'field', mark: 3, placeholder: { es: 'Creado por', en: 'Created by' } },
          { kind: 'field', placeholder: { es: 'Fax', en: 'Fax' } },
        ] },
        { kind: 'row', blocks: [
          { kind: 'field', select: true, placeholder: { es: 'Pago', en: 'Payment' } },
          { kind: 'field', placeholder: { es: 'Entrega', en: 'Delivery' } },
        ] },
        { kind: 'row', blocks: [
          { kind: 'field', placeholder: { es: 'Teléfono', en: 'Phone' } },
          { kind: 'field', placeholder: { es: 'Notas', en: 'Notes' } },
        ] },
        { kind: 'row', align: 'end', blocks: [{ kind: 'button', mark: 4, look: 'primary', text: { es: 'Enviar', en: 'Submit' } }] },
      ],
    },
  ],
  legend: [
    { text: { es: 'Dos columnas: ¿se lee hacia abajo o hacia el lado?', en: 'Two columns: do you read down or across?' }, step: 2 },
    { text: { es: 'Texto de ejemplo que hace de etiqueta.', en: 'Placeholder text doing the job of a label.' }, step: 3 },
    { text: { es: 'Datos que el sistema ya tiene o que nadie va a leer.', en: 'Data the system already has, or that nobody will read.' }, step: 4 },
    { text: { es: 'Un verbo que serviría para cualquier pantalla.', en: 'A verb that would fit any screen.' }, step: 5 },
  ],
}

const label: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Con dos campos llenos, nada dice qué fecha es ni qué número es.', en: 'With two fields filled in, nothing says which date it is or which number.' },
    { es: 'Con la etiqueta arriba, el dato se puede revisar aunque el campo esté lleno.', en: 'With the label above, the value can be checked even when the field is full.' },
  ],
  frames: [
    {
      title: { es: 'La etiqueta se fue al escribir', en: 'The label went away on typing' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'field', value: deliveryValue },
        { kind: 'field', value: '4500123' },
        { kind: 'field', placeholder: phone },
      ],
    },
    {
      title: { es: 'La etiqueta sigue ahí', en: 'The label is still there' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'field', label: delivery, value: deliveryValue },
        { kind: 'field', label: purchaseOrder, value: '4500123', hint: { es: '7 dígitos, en el documento del cliente', en: "7 digits, on the customer's document" } },
        { kind: 'field', label: { es: 'Teléfono de entrega (opcional)', en: 'Delivery phone (optional)' } },
      ],
    },
  ],
}

const control: DecisionFigure = {
  type: 'decision',
  steps: [
    { es: 'Sí o no: una casilla.', en: 'Yes or no: a checkbox.' },
    { es: 'Pocas opciones: se muestran todas.', en: 'A few options: show them all.' },
    { es: 'Cientos de opciones: es más rápido escribir que desplazarse.', en: 'Hundreds of options: typing is faster than scrolling.' },
    { es: 'Para lo que queda en medio, una lista desplegable.', en: 'For whatever is left in between, a drop-down list.' },
  ],
  questions: [
    {
      question: { es: '¿Se contesta con sí o no?', en: 'Is the answer yes or no?' },
      yes: { title: { es: 'Casilla', en: 'Checkbox' }, text: { es: 'Entregar en la dirección del cliente.', en: "Deliver to the customer's address." } },
      step: 1,
    },
    {
      question: { es: '¿Son unas cinco opciones o menos?', en: 'Are there about five options or fewer?' },
      yes: { title: { es: 'Botones de opción', en: 'Radio buttons' }, text: { es: 'Forma de pago. Se ven todas sin abrir nada.', en: 'Payment method. All visible without opening anything.' } },
      step: 2,
    },
    {
      question: { es: '¿La lista es tan larga que hay que desplazarla?', en: 'Is the list so long that you have to scroll it?' },
      yes: { title: { es: 'Campo que busca al escribir', en: 'Field that searches as you type' }, text: { es: 'Clientes y productos.', en: 'Customers and products.' } },
      step: 3,
    },
  ],
  otherwise: {
    title: { es: 'Lista desplegable', en: 'Drop-down list' },
    text: { es: 'Bodega de salida, cuando hay ocho o diez.', en: 'Shipping warehouse, when there are eight or ten.' },
    step: 4,
  },
}

const when: FlowFigure = {
  type: 'flow',
  layout: 'rows',
  steps: [
    { es: 'Al salir de un campo con algo escrito, se revisa solo su formato.', en: 'On leaving a field with something in it, only its format is checked.' },
    { es: 'Al guardar se revisa todo, también lo que quedó vacío.', en: 'On saving, everything is checked, including what was left empty.' },
    { es: 'Cuando la persona corrige y sale del campo, el mensaje se va.', en: 'When the person fixes it and leaves the field, the message goes away.' },
  ],
  lanes: [
    {
      title: { es: 'Al llenar', en: 'Filling in' },
      nodes: [
        { label: { es: 'Escribe', en: 'Types' }, sub: { es: 'sin mensajes', en: 'no messages' }, step: 1 },
        { label: { es: 'Sale del campo', en: 'Leaves the field' }, step: 1 },
        { label: { es: 'Se revisa el formato', en: 'Format is checked' }, sub: { es: 'solo si escribió algo', en: 'only if something was typed' }, emphasis: 'soft', step: 1 },
      ],
    },
    {
      title: { es: 'Al guardar', en: 'Saving' },
      nodes: [
        { label: { es: 'Pulsa Guardar pedido', en: 'Presses Save order' }, step: 2 },
        { label: { es: 'Se revisa todo', en: 'Everything is checked' }, sub: { es: 'en el servidor, siempre', en: 'on the server, always' }, emphasis: 'accent', step: 2 },
        { label: { es: 'Resumen y mensajes', en: 'Summary and messages' }, sub: { es: 'con lo escrito intacto', en: 'with the typed values intact' }, step: 2 },
      ],
    },
    {
      title: { es: 'Al corregir', en: 'Fixing' },
      nodes: [
        { label: { es: 'Corrige el dato', en: 'Fixes the value' }, step: 3 },
        { label: { es: 'Sale del campo', en: 'Leaves the field' }, step: 3 },
        { label: { es: 'El mensaje se va', en: 'The message goes away' }, emphasis: 'soft', step: 3 },
      ],
    },
  ],
}

const error: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Un aviso general y los campos vacíos: hay que adivinar y volver a escribir.', en: 'A general notice and empty fields: you have to guess and type it all again.' },
    { es: 'Los datos siguen ahí y el único que falla lleva su mensaje al lado.', en: 'The values are still there and the only one that fails has its message beside it.' },
  ],
  frames: [
    {
      title: { es: 'Dice que algo falló', en: 'Says something failed' },
      verdict: 'bad',
      step: 1,
      blocks: [
        { kind: 'alert', tone: 'error', text: { es: 'Datos inválidos.', en: 'Invalid data.' } },
        { kind: 'field', label: email },
        { kind: 'field', label: delivery },
        { kind: 'field', label: purchaseOrder },
        { kind: 'button', look: 'primary', text: saveOrder },
      ],
    },
    {
      title: { es: 'Dice qué falló y cómo arreglarlo', en: 'Says what failed and how to fix it' },
      verdict: 'good',
      step: 2,
      blocks: [
        { kind: 'alert', tone: 'error', text: { es: 'El pedido no se guardó.', en: 'The order was not saved.' }, action: { es: 'La orden de compra lleva 7 dígitos', en: 'The purchase order has 7 digits' } },
        { kind: 'field', label: email, value: 'ana@example.com' },
        { kind: 'field', label: delivery, value: deliveryValue },
        { kind: 'field', label: purchaseOrder, value: '45001', error: { es: 'La orden de compra lleva 7 dígitos', en: 'The purchase order has 7 digits' } },
        { kind: 'button', look: 'primary', text: saveOrder },
      ],
    },
  ],
}

const steps: ScreenFigure = {
  type: 'screen',
  steps: [
    { es: 'Todo en una pantalla: no se ve el final ni cuánto falta.', en: 'Everything on one screen: you see neither the end nor how much is left.' },
    { es: 'Un tema por pantalla, con lo ya contestado a la vista y un camino de vuelta.', en: 'One subject per screen, with earlier answers in view and a way back.' },
  ],
  frames: [
    {
      title: { es: 'Todo seguido', en: 'All in one go' },
      verdict: 'bad',
      phone: true,
      step: 1,
      blocks: [
        { kind: 'heading', text: newOrder },
        { kind: 'field', label: { es: 'Cliente', en: 'Customer' } },
        { kind: 'field', label: { es: 'Correo', en: 'Email' } },
        { kind: 'field', label: { es: 'Producto', en: 'Product' } },
        { kind: 'field', label: { es: 'Cantidad', en: 'Quantity' } },
        { kind: 'field', label: { es: 'Dirección', en: 'Address' } },
        { kind: 'text', tone: 'muted', text: { es: 'y siete campos más abajo', en: 'and seven more fields below' } },
      ],
    },
    {
      title: { es: 'Por pasos', en: 'In steps' },
      verdict: 'good',
      phone: true,
      step: 2,
      blocks: [
        { kind: 'text', tone: 'muted', text: { es: 'Paso 2 de 3', en: 'Step 2 of 3' } },
        { kind: 'heading', text: { es: 'Entrega', en: 'Delivery' } },
        { kind: 'row', align: 'between', blocks: [
          { kind: 'text', text: { es: 'Cliente: Ana Ruiz', en: 'Customer: Ana Ruiz' } },
          { kind: 'button', look: 'link', text: { es: 'Cambiar', en: 'Change' } },
        ] },
        { kind: 'field', label: { es: 'Dirección', en: 'Address' } },
        { kind: 'field', label: delivery },
        { kind: 'row', align: 'between', blocks: [
          { kind: 'button', text: { es: 'Atrás', en: 'Back' } },
          { kind: 'button', look: 'primary', text: { es: 'Seguir a pago', en: 'Go to payment' } },
        ] },
      ],
    },
  ],
}

export default {
  'uiux-4-forms-problem': problem,
  'uiux-4-forms-label': label,
  'uiux-4-forms-control': control,
  'uiux-4-forms-when': when,
  'uiux-4-forms-error': error,
  'uiux-4-forms-steps': steps,
} satisfies FigureSet
