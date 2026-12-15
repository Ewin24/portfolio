import type { CSSProperties } from 'react'
import { reveal, text, type FigureBase, type L, type Renderer, type RendererProps } from '../types'

export interface TreeNode {
  /** A folder ends in `/`. The same in both languages: it is a path, a tag or a component. */
  name: string
  /** What it holds, beside the name (below it when the figure is narrow). */
  note?: L
  /** `accent` is the entry the figure is about, `muted` one that only gives context, `bad` one that should not be there (struck through). */
  tone?: 'accent' | 'muted' | 'bad'
  children?: TreeNode[]
  step: number
}

export interface TreePane {
  title?: L
  nodes: TreeNode[]
}

/** Folder trees or component trees: one pane, or two to compare (before and after, Laravel and Blazor). */
export interface TreeFigure extends FigureBase {
  type: 'tree'
  panes: [TreePane] | [TreePane, TreePane]
}

function Branch({ nodes, lang, step }: { nodes: TreeNode[]; lang: 'es' | 'en'; step: number }) {
  return (
    <ul className="fig-tree-list">
      {nodes.map((node, i) => (
        <li key={i} className="fig-tree-item" data-last={i === nodes.length - 1}>
          <span
            className="fig-tree-row"
            data-tone={node.tone}
            data-dir={node.name.endsWith('/')}
            style={{ '--i': nodes.slice(0, i).filter((n) => n.step === node.step).length } as CSSProperties}
            {...reveal(node.step, step)}
          >
            <span className="fig-tree-name">{node.name}</span>
            {node.note && <span className="fig-tree-note">{node.note[lang]}</span>}
          </span>
          {node.children && <Branch nodes={node.children} lang={lang} step={step} />}
        </li>
      ))}
    </ul>
  )
}

function Tree({ figure, lang, step }: RendererProps<TreeFigure>) {
  return (
    <div className="fig-tree" data-panes={figure.panes.length}>
      {figure.panes.map((pane, i) => (
        <div key={i} className="fig-tree-pane">
          {pane.title && <p className="fig-tree-title">{text(pane.title, lang)}</p>}
          <Branch nodes={pane.nodes} lang={lang} step={step} />
        </div>
      ))}
    </div>
  )
}

const steps = (nodes: TreeNode[]): number[] => nodes.flatMap((n) => [n.step, ...steps(n.children ?? [])])

Tree.stepsUsed = (figure: TreeFigure) => figure.panes.flatMap((pane) => steps(pane.nodes))

export default Tree satisfies Renderer<TreeFigure>
