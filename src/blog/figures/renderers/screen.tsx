import type { CSSProperties, ReactNode } from 'react'
import { reveal, text, type FigureBase, type L, type Renderer, type RendererProps } from '../types'

type T = L | string

interface BlockBase {
  /** The step on which the block appears. Defaults to its frame's step. */
  step?: number
  /** A number drawn on the block's corner; `legend` says what it points at. */
  mark?: number
}

/** The parts a mock-up is made of. They only look like controls: nothing in a figure can be used. */
export type ScreenBlock = BlockBase &
  (
    | { kind: 'region'; label: T; tone?: 'accent' | 'muted'; blocks?: ScreenBlock[] }
    /** Side by side. `widths` are relative (1 each by default); `align: 'end'` pushes blocks of natural width to the right. */
    | { kind: 'row'; blocks: ScreenBlock[]; widths?: number[]; align?: 'start' | 'end' | 'between' }
    | { kind: 'heading'; text: T; size?: 'lg' | 'md' }
    /** `faint` is text with too little contrast: only for showing that mistake. */
    | { kind: 'text'; text: T; tone?: 'muted' | 'faint' | 'error'; strong?: boolean }
    /** Grey bars standing for text nobody needs to read. */
    | { kind: 'lines'; count: number }
    /** Grey blocks standing for content that is still loading. */
    | { kind: 'skeleton'; rows: number }
    | { kind: 'field'; label?: T; value?: T; placeholder?: T; hint?: T; error?: T; select?: boolean }
    | { kind: 'choice'; label?: T; options: T[]; selected: number }
    | { kind: 'button'; text: T; look?: 'primary' | 'secondary' | 'danger' | 'link'; disabled?: boolean; focus?: boolean }
    /** `right` lists the columns (from 0) aligned to the right. */
    | { kind: 'table'; head: T[]; rows: T[][]; right?: number[] }
    | { kind: 'tabs'; items: T[]; active: number }
    | { kind: 'menu'; items: T[]; active?: number }
    | { kind: 'badge'; text: T; tone?: 'strong' | 'accent' }
    | { kind: 'alert'; text: T; tone?: 'error' | 'ok'; action?: T }
    | { kind: 'space'; size: 1 | 2 | 3 }
  )

export interface ScreenFrame {
  title?: L
  /** `bad` and `good` add a cross or a tick beside the title, which still has to say it in words. */
  verdict?: 'bad' | 'good'
  /** Drawn at the width of a phone. */
  phone?: boolean
  blocks: ScreenBlock[]
  step: number
}

/** A mock-up of a screen, or two to compare. Conceptual: it stands for a layout, not for a real product. */
export interface ScreenFigure extends FigureBase {
  type: 'screen'
  frames: [ScreenFrame] | [ScreenFrame, ScreenFrame]
  /** What the numbered marks point at, in order: the first entry is mark 1. */
  legend?: { text: L; step: number }[]
}

interface BlockProps { block: ScreenBlock; at: number; lang: 'es' | 'en'; step: number; style?: CSSProperties }

function Block({ block, at, lang, step, style }: BlockProps) {
  const own = block.step ?? at
  const t = (value: T) => text(value, lang)
  const nest = (blocks: ScreenBlock[] = [], widths?: number[]) =>
    blocks.map((b, i) => (
      <Block key={i} block={b} at={own} lang={lang} step={step} style={widths ? { flex: `${widths[i] ?? 1} 1 0` } : undefined} />
    ))

  let body: ReactNode
  switch (block.kind) {
    case 'region':
      body = (
        <div className="fig-ui-region" data-tone={block.tone}>
          <span className="fig-ui-region-label">{t(block.label)}</span>
          {nest(block.blocks)}
        </div>
      )
      break
    case 'row':
      body = <div className="fig-ui-row" data-align={block.align}>{nest(block.blocks, block.align ? undefined : (block.widths ?? block.blocks.map(() => 1)))}</div>
      break
    case 'heading':
      body = <span className="fig-ui-heading" data-size={block.size ?? 'md'}>{t(block.text)}</span>
      break
    case 'text':
      body = <span className="fig-ui-text" data-tone={block.tone} data-strong={block.strong}>{t(block.text)}</span>
      break
    case 'lines':
    case 'skeleton': {
      const count = block.kind === 'lines' ? block.count : block.rows
      body = <span className={`fig-ui-${block.kind}`} aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} />)}</span>
      break
    }
    case 'field':
      body = (
        <div className="fig-ui-field" data-error={!!block.error}>
          {block.label && <span className="fig-ui-label">{t(block.label)}</span>}
          <span className="fig-ui-input" data-empty={!block.value} data-select={block.select}>{t(block.value ?? block.placeholder ?? '') || '\u00a0'}</span>
          {block.hint && <span className="fig-ui-hint">{t(block.hint)}</span>}
          {block.error && <span className="fig-ui-error">{t(block.error)}</span>}
        </div>
      )
      break
    case 'choice':
      body = (
        <div className="fig-ui-field">
          {block.label && <span className="fig-ui-label">{t(block.label)}</span>}
          {block.options.map((option, i) => <span key={i} className="fig-ui-option" data-selected={i === block.selected}>{t(option)}</span>)}
        </div>
      )
      break
    case 'button':
      body = <span className="fig-ui-button" data-look={block.look ?? 'secondary'} data-disabled={block.disabled} data-focus={block.focus}>{t(block.text)}</span>
      break
    case 'table': {
      const side = (i: number) => (block.right?.includes(i) ? 'right' : undefined)
      body = (
        <div className="fig-ui-table" style={{ '--cols': block.head.length } as CSSProperties}>
          {block.head.map((cell, i) => <span key={i} data-head="true" data-side={side(i)}>{t(cell)}</span>)}
          {block.rows.flatMap((row, r) => row.map((cell, i) => <span key={`${r}-${i}`} data-side={side(i)}>{t(cell)}</span>))}
        </div>
      )
      break
    }
    case 'tabs':
    case 'menu':
      body = <div className={`fig-ui-${block.kind}`}>{block.items.map((item, i) => <span key={i} data-active={i === block.active}>{t(item)}</span>)}</div>
      break
    case 'badge':
      body = <span className="fig-ui-badge" data-tone={block.tone}>{t(block.text)}</span>
      break
    case 'alert':
      body = (
        <div className="fig-ui-alert" data-tone={block.tone}>
          <span>{t(block.text)}</span>
          {block.action && <span className="fig-ui-button" data-look="link">{t(block.action)}</span>}
        </div>
      )
      break
    case 'space':
      body = <span className="fig-ui-space" data-size={block.size} />
  }

  return (
    <div className="fig-ui-block" data-kind={block.kind} style={style} {...reveal(own, step)}>
      {block.mark && <b className="fig-ui-mark">{block.mark}</b>}
      {body}
    </div>
  )
}

function Screen({ figure, lang, step }: RendererProps<ScreenFigure>) {
  return (
    <div className="fig-screen">
      <div className="fig-screen-frames" data-frames={figure.frames.length}>
        {figure.frames.map((frame, i) => (
          <div key={i} className="fig-screen-frame" data-phone={frame.phone} {...reveal(frame.step, step)}>
            {frame.title && (
              <p className="fig-screen-title" data-verdict={frame.verdict}>
                {frame.verdict && <span aria-hidden="true">{frame.verdict === 'good' ? '✓' : '✗'}</span>}
                {frame.title[lang]}
              </p>
            )}
            <div className="fig-screen-window">
              {frame.blocks.map((block, j) => <Block key={j} block={block} at={frame.step} lang={lang} step={step} />)}
            </div>
          </div>
        ))}
      </div>
      {figure.legend && (
        <ol className="fig-screen-legend">
          {figure.legend.map((entry, i) => (
            <li key={i} {...reveal(entry.step, step, 'label')}><b className="fig-ui-mark">{i + 1}</b><span>{entry.text[lang]}</span></li>
          ))}
        </ol>
      )}
    </div>
  )
}

const blockSteps = (blocks: ScreenBlock[] = []): number[] =>
  blocks.flatMap((b) => [...(b.step ? [b.step] : []), ...('blocks' in b ? blockSteps(b.blocks) : [])])

Screen.stepsUsed = (figure: ScreenFigure) => [
  ...figure.frames.flatMap((frame) => [frame.step, ...blockSteps(frame.blocks)]),
  ...(figure.legend ?? []).map((entry) => entry.step),
]

export default Screen satisfies Renderer<ScreenFigure>
