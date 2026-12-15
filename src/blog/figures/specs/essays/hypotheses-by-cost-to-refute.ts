import type { LadderFigure } from '../../renderers/ladder'
import type { MatrixFigure } from '../../renderers/matrix'
import type { FigureSet } from '../../types'

const matrix: MatrixFigure = {
  type: 'matrix',
  axesStep: 1,
  steps: [
    {
      es: 'Dos preguntas por cada explicación: cuánto cuesta descartarla y qué tan probable parece.',
      en: 'Two questions for each explanation: what it costs to rule out and how likely it seems.',
    },
    { es: 'Probable y barata: probar ya.', en: 'Likely and cheap: test now.' },
    {
      es: 'Probable y cara: probar después, cuando se acaben las baratas.',
      en: 'Likely and expensive: test later, once the cheap ones run out.',
    },
    {
      es: 'Improbable y cara: dejar en espera hasta que algo la vuelva probable.',
      en: 'Unlikely and expensive: park it until something makes it likely.',
    },
    {
      es: 'Improbable y barata: probar igual, es casi gratis. Es la que se suele saltar.',
      en: 'Unlikely and cheap: test it anyway, it is almost free. It is the one people usually skip.',
    },
  ],
  x: {
    label: { es: 'costo de descartar →', en: 'cost to rule out →' },
    ticks: [{ es: 'bajo', en: 'low' }, { es: 'alto', en: 'high' }],
  },
  y: {
    label: { es: 'qué tan probable parece →', en: 'how likely it seems →' },
    ticks: [{ es: 'alta', en: 'high' }, { es: 'baja', en: 'low' }],
  },
  cells: [
    {
      title: { es: '1. PROBAR YA', en: '1. TEST NOW' },
      text: { es: 'Parece probable y cuesta poco.', en: 'Seems likely and costs little to rule out.' },
      step: 2,
    },
    {
      title: { es: '3. PROBAR DESPUÉS', en: '3. TEST LATER' },
      text: { es: 'Cuando se acaben las baratas.', en: 'Once the cheap ones run out.' },
      step: 3,
    },
    {
      title: { es: '2. PROBAR IGUAL', en: '2. TEST ANYWAY' },
      text: { es: 'Parece improbable, pero es casi gratis.', en: 'Seems unlikely, but it is almost free.' },
      tag: { es: 'la que se salta', en: 'the one people skip' },
      emphasis: true,
      step: 5,
    },
    {
      title: { es: '4. DEJAR EN ESPERA', en: '4. PARK' },
      text: { es: 'Hasta que algo la vuelva probable.', en: 'Until something makes it likely.' },
      step: 4,
    },
  ],
}

// The bar lengths only rank the four checks; they measure nothing.
const caseChecks: LadderFigure = {
  type: 'ladder',
  layout: 'ranked',
  direction: 'down',
  steps: [
    {
      es: 'La comprobación más barata del caso: leer dos logs lado a lado.',
      en: 'The cheapest check in the case: reading two logs side by side.',
    },
    {
      es: 'La siguiente también era barata: una reproducción de cinco líneas, sin proveedor y sin red.',
      en: 'The next one was cheap too: a five-line reproduction, with no provider and no network.',
    },
    {
      es: 'Lo que la lectura obvia pedía era caro: revisar conectividad, tiempos de espera y credenciales.',
      en: 'What the obvious reading asked for was expensive: checking connectivity, timeouts and credentials.',
    },
    { es: 'Y lo más caro: abrir una conversación con un tercero.', en: 'And the most expensive: opening a conversation with a third party.' },
  ],
  axis: { label: { es: 'costo de comprobar →', en: 'cost to check →' }, step: 1 },
  rungs: [
    {
      group: { es: 'COMPROBACIONES BARATAS', en: 'CHEAP CHECKS' },
      title: { es: 'Leer dos logs lado a lado', en: 'Read two logs side by side' },
      rank: 0.25,
      step: 1,
    },
    { title: { es: 'Reproducir en cinco líneas', en: 'Reproduce it in five lines' }, rank: 0.5, step: 2 },
    {
      group: { es: 'LO QUE LA LECTURA OBVIA PEDÍA', en: 'WHAT THE OBVIOUS READING ASKED FOR' },
      title: { es: 'Conectividad, timeouts, credenciales', en: 'Connectivity, timeouts, credentials' },
      rank: 0.75,
      tone: 'accent',
      step: 3,
    },
    { title: { es: 'Abrir conversación con un tercero', en: 'Open a thread with a third party' }, rank: 1, tone: 'accent', step: 4 },
  ],
}

export default { 'hypotheses-matrix': matrix, 'hypotheses-case-checks': caseChecks } satisfies FigureSet
