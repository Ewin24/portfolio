import { reveal, text, type FigureBase, type L, type Renderer, type RendererProps } from '../types'

export interface DecisionQuestion {
  question: L
  /** Where a "yes" ends. A "no" goes on to the next question. */
  yes: { title: L | string; text?: L }
  step: number
}

/** Yes/no questions asked in order; the first "yes" decides. */
export interface DecisionFigure extends FigureBase {
  type: 'decision'
  questions: DecisionQuestion[]
  /** Where every "no" ends. */
  otherwise: { title: L | string; text?: L; step: number }
}

const YES: L = { es: 'sí', en: 'yes' }
const NO: L = { es: 'no', en: 'no' }

function Decision({ figure, lang, step }: RendererProps<DecisionFigure>) {
  return (
    <div className="fig-decision">
      {figure.questions.map((q, i) => (
        <div key={i} className="fig-decision-row" {...reveal(q.step, step)}>
          <p className="fig-decision-question"><b>{i + 1}.</b> {q.question[lang]}</p>
          <p className="fig-decision-yes"><span>{YES[lang]}</span></p>
          <div className="fig-decision-answer">
            <p className="fig-decision-title">{text(q.yes.title, lang)}</p>
            {q.yes.text && <p className="fig-decision-text">{q.yes.text[lang]}</p>}
          </div>
          <p className="fig-decision-no"><span>{NO[lang]}</span></p>
        </div>
      ))}
      <div className="fig-decision-answer" data-otherwise="true" {...reveal(figure.otherwise.step, step)}>
        <p className="fig-decision-title">{text(figure.otherwise.title, lang)}</p>
        {figure.otherwise.text && <p className="fig-decision-text">{figure.otherwise.text[lang]}</p>}
      </div>
    </div>
  )
}

Decision.stepsUsed = (figure: DecisionFigure) => [...figure.questions.map((q) => q.step), figure.otherwise.step]

export default Decision satisfies Renderer<DecisionFigure>
