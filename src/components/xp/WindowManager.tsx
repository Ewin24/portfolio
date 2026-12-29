import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useTheme } from '../../context/ThemeContext'
import type { AppEntry, AppId } from './registry'

/** Height of the fixed taskbar in px — the drag clamp subtracts it (spec). */
export const TASKBAR_HEIGHT = 40

/** Height of the fixed page header in px. The XP theme hides the header
 *  (design D3), so a maximized window now fills to y:0 — the top clamp no
 *  longer needs to clear a 56px bar. Newspaper keeps its own header; this
 *  constant only drives XP window geometry. */
export const HEADER_HEIGHT = 0

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export type WinState = 'open' | 'minimized' | 'maximized'

export interface WindowManagerValue {
  apps: Record<AppId, AppEntry>
  /** Ids currently open, including minimized (session-only, in-memory). */
  openSet: Set<AppId>
  activeId: AppId | null
  /** Z-order — last entry is the topmost window. */
  order: AppId[]
  /** The app id most recently opened via `open()` — cleared by `focus()`.
   *  Drives the mount-focus effect so a freshly opened window (e.g. Help via
   *  "?") can take keyboard focus without stealing it from the initial `about`
   *  mount or the click/icon focus paths (design D7). */
  justOpened: AppId | null
  states: Partial<Record<AppId, WinState>>
  /** Current (restored) rect per window. */
  rects: Partial<Record<AppId, Rect>>
  open: (id: AppId) => void
  close: (id: AppId) => void
  minimize: (id: AppId) => void
  restore: (id: AppId) => void
  toggleMaximize: (id: AppId) => void
  focus: (id: AppId) => void
  drag: (id: AppId, dx: number, dy: number) => void
  resize: (id: AppId, dx: number, dy: number, dir: ResizeDir) => void
}

/** Which edge/corner of a window a resize drag acts on (design D1). */
export type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

/** Minimum window size (spec M0) — resize clamps w/h to at least these. */
export const MIN_W = 320
export const MIN_H = 240

interface WindowManagerState {
  openSet: Set<AppId>
  activeId: AppId | null
  order: AppId[]
  justOpened: AppId | null
  states: Partial<Record<AppId, WinState>>
  rects: Partial<Record<AppId, Rect>>
  /** Windows that are maximized, or were when minimized. `rects` keeps the size they go back to. */
  maximized: Set<AppId>
}

/** The topmost window still on the desktop: a minimized one is never the active one. */
function topVisible(order: AppId[], states: Partial<Record<AppId, WinState>>): AppId | null {
  return order.findLast((id) => states[id] !== 'minimized') ?? null
}

/** A copy of the set with the id in or out. */
function withId(set: Set<AppId>, id: AppId, present: boolean): Set<AppId> {
  const next = new Set(set)
  if (present) next.add(id)
  else next.delete(id)
  return next
}

const WindowManagerContext = createContext<WindowManagerValue | null>(null)

/** Clamp a drag offset so a window stays inside the desktop, minus the taskbar. */
function clampDrag(x: number, y: number, w: number, h: number, desktopW: number, desktopH: number): Rect {
  const maxX = Math.max(0, desktopW - w)
  const maxY = Math.max(0, desktopH - TASKBAR_HEIGHT - h)
  return {
    x: Math.min(Math.max(0, x), maxX),
    y: Math.min(Math.max(0, y), maxY),
    w,
    h,
  }
}

/**
 * Resize clamp (design D1 / spec M0): size-then-position. First apply the
 * directional delta to w/h and clamp each to [MIN, desktop]; then re-clamp
 * x/y so the window stays within the desktop (top 0, left 0, right desktopW,
 * bottom desktopH−40px). North/west edges give way at the limits — shrinking
 * an anchored edge pulls x/y back toward 0 rather than pushing the opposite
 * edge off-screen. Pure: same inputs always produce the same rect.
 */
function clampResize(
  rect: Rect,
  dx: number,
  dy: number,
  dir: ResizeDir,
  desktopW: number,
  desktopH: number,
): Rect {
  const east = dir.includes('e')
  const west = dir.includes('w')
  const north = dir.includes('n')
  const south = dir.includes('s')

  let { x, y, w, h } = rect
  if (east) w += dx
  if (west) w -= dx
  if (south) h += dy
  if (north) h -= dy

  // Size clamp first (minimum + desktop bounds).
  w = Math.min(Math.max(MIN_W, w), desktopW)
  h = Math.min(Math.max(MIN_H, h), desktopH - TASKBAR_HEIGHT)

  // Position clamp after size, so the anchored (n/w) edges re-anchor.
  if (west) x = Math.min(x + (rect.w - w), desktopW - w)
  if (north) y = Math.min(y + (rect.h - h), desktopH - TASKBAR_HEIGHT - h)

  const maxX = Math.max(0, desktopW - w)
  const maxY = Math.max(0, desktopH - TASKBAR_HEIGHT - h)
  return {
    x: Math.min(Math.max(0, x), maxX),
    y: Math.min(Math.max(0, y), maxY),
    w,
    h,
  }
}

interface WindowManagerProviderProps {
  apps: AppEntry[]
  children: ReactNode
}

/** Default squared window size (design D2): w = min(0.6×desktopW, 760),
 *  h = min(0.7×desktopH, 560). Applies to `about` on mount and every
 *  subsequent open; later opens cascade +20px from a base y:8 (the header
 *  is gone in XP). */
function defaultSize(desktopW: number, desktopH: number): { w: number; h: number } {
  return {
    w: Math.max(0, Math.min(desktopW * 0.6, 760)),
    h: Math.max(0, Math.min(desktopH * 0.7, 560)),
  }
}

/**
 * Owns all window state for the XP desktop in-memory (spec decision #5:
 * session-only, reload resets to the single default `about` window).
 *
 * Desktop dimensions are read from the window on mount and re-read on resize
 * so the drag clamp tracks the real viewport. `stillness` (reduced motion)
 * makes drag handlers inert — no window moves when the visitor asked for less
 * motion.
 */
export function WindowManagerProvider({ apps, children }: WindowManagerProviderProps) {
  const { stillness } = useTheme()
  const appMap = useMemo(() => {
    const map = {} as Record<AppId, AppEntry>
    for (const app of apps) map[app.id] = app
    return map
  }, [apps])

  const [desktop, setDesktop] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }))

  useEffect(() => {
    const onResize = () => setDesktop({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const [state, setState] = useState<WindowManagerState>(() => {
    const desktopW = typeof window !== 'undefined' ? window.innerWidth : 1024
    const desktopH = typeof window !== 'undefined' ? window.innerHeight : 768
    // Squared default (design D2): x:100 clears the desktop-icon column
    // (left:12 + 76px wide + gap), y:8 because the header is gone in XP.
    const { w, h } = defaultSize(desktopW, desktopH)
    const defaultRect: Rect = { x: 100, y: 8, w, h }
    return {
      openSet: new Set<AppId>(['about']),
      activeId: 'about',
      order: ['about'],
      justOpened: null,
      states: { about: 'open' },
      rects: { about: defaultRect },
      maximized: new Set<AppId>(),
    }
  })

  const focus = useCallback((id: AppId) => {
    setState((s) => {
      // Bring the id to the top of the z-order if it is open.
      if (!s.openSet.has(id)) return s
      const order = s.order.includes(id) ? [...s.order.filter((o) => o !== id), id] : [...s.order, id]
      // A manual focus (icon/Start/taskbar/pointerdown) clears justOpened so a
      // click path never triggers the mount-focus steal (design D7).
      return { ...s, activeId: id, order, justOpened: null }
    })
  }, [])

  const open = useCallback(
    (id: AppId) => {
      setState((s) => {
        if (s.openSet.has(id)) return s
        // If the app declares a fixed default rect (e.g. Help 400×300
        // centered), use it; otherwise cascade the squared default (design D2).
        const app = appMap[id]
        let rect: Rect
        if (app?.defaultRect) {
          rect = app.defaultRect(desktop.w, desktop.h)
        } else {
          const { w, h } = defaultSize(desktop.w, desktop.h)
          rect = {
            x: 100 + (s.order.length % 4) * 20,
            y: 8 + (s.order.length % 4) * 20,
            w,
            h,
          }
        }
        return {
          ...s,
          openSet: new Set(s.openSet).add(id),
          order: [...s.order, id],
          activeId: id,
          justOpened: id,
          states: { ...s.states, [id]: 'open' },
          rects: { ...s.rects, [id]: rect },
        }
      })
    },
    [desktop.w, desktop.h, appMap],
  )

  const close = useCallback((id: AppId) => {
    setState((s) => {
      if (!s.openSet.has(id)) return s
      const openSet = withId(s.openSet, id, false)
      const order = s.order.filter((o) => o !== id)
      const states = { ...s.states }
      delete states[id]
      const activeId = s.activeId === id ? topVisible(order, states) : s.activeId
      const rects = { ...s.rects }
      delete rects[id]
      return { ...s, openSet, order, activeId, states, rects, maximized: withId(s.maximized, id, false) }
    })
  }, [])

  const minimize = useCallback((id: AppId) => {
    setState((s) => {
      if (!s.openSet.has(id)) return s
      const states: WindowManagerState['states'] = { ...s.states, [id]: 'minimized' }
      const activeId = s.activeId === id ? topVisible(s.order, states) : s.activeId
      return { ...s, states, activeId }
    })
  }, [])

  const restore = useCallback((id: AppId) => {
    setState((s) => {
      if (!s.openSet.has(id)) return s
      const states = { ...s.states, [id]: s.maximized.has(id) ? 'maximized' : 'open' }
      const order = s.order.includes(id) ? [...s.order.filter((o) => o !== id), id] : [...s.order, id]
      return { ...s, states, order, activeId: id }
    })
  }, [])

  const toggleMaximize = useCallback((id: AppId) => {
    setState((s) => {
      if (!s.openSet.has(id)) return s
      const maximize = s.states[id] !== 'maximized'
      return {
        ...s,
        states: { ...s.states, [id]: maximize ? 'maximized' : 'open' },
        maximized: withId(s.maximized, id, maximize),
      }
    })
  }, [])

  // A maximized window is as large as the desktop is now, not as it was when it was maximized.
  const rects = useMemo(() => {
    const full: Rect = {
      x: 0,
      y: HEADER_HEIGHT,
      w: desktop.w,
      h: Math.max(0, desktop.h - HEADER_HEIGHT - TASKBAR_HEIGHT),
    }
    const shown = { ...state.rects }
    for (const id of state.maximized) shown[id] = full
    return shown
  }, [state.rects, state.maximized, desktop.w, desktop.h])

  const drag = useCallback(
    (id: AppId, dx: number, dy: number) => {
      // Reduced motion makes drag inert (spec / stillness consumption).
      if (stillness) return
      setState((s) => {
        if (!s.openSet.has(id) || s.states[id] !== 'open') return s
        const cur = s.rects[id] ?? { x: 24, y: 24, w: 0, h: 0 }
        const next = clampDrag(cur.x + dx, cur.y + dy, cur.w, cur.h, desktop.w, desktop.h)
        return { ...s, rects: { ...s.rects, [id]: next } }
      })
    },
    [desktop.w, desktop.h, stillness],
  )

  const resize = useCallback(
    (id: AppId, dx: number, dy: number, dir: ResizeDir) => {
      // Reduced motion makes resize inert; only 'open' windows resize (a
      // maximized window is fixed to the desktop). The <640px gate lives in
      // Window.tsx via useIsMobile (design D1).
      if (stillness) return
      setState((s) => {
        if (!s.openSet.has(id) || s.states[id] !== 'open') return s
        const cur = s.rects[id] ?? { x: 24, y: 24, w: MIN_W, h: MIN_H }
        const next = clampResize(cur, dx, dy, dir, desktop.w, desktop.h)
        return { ...s, rects: { ...s.rects, [id]: next } }
      })
    },
    [desktop.w, desktop.h, stillness],
  )

  const value = useMemo<WindowManagerValue>(
    () => ({
      apps: appMap,
      openSet: state.openSet,
      activeId: state.activeId,
      order: state.order,
      justOpened: state.justOpened,
      states: state.states,
      rects,
      open,
      close,
      minimize,
      restore,
      toggleMaximize,
      focus,
      drag,
      resize,
    }),
    [appMap, state, rects, open, close, minimize, restore, toggleMaximize, focus, drag, resize],
  )

  // Test seam for the ambient Playwright driver: lets Slice A exercise open/
  // close/focus scenarios that have no UI until Slice B's icons/Start menu.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const seam = {
      openSet: state.openSet,
      activeId: state.activeId,
      open,
      close,
      minimize,
      restore,
      toggleMaximize,
      focus,
      resize,
    }
    ;(window as unknown as Record<string, unknown>).__XPMANAGER__ = seam
    return () => {
      delete (window as unknown as Record<string, unknown>).__XPMANAGER__
    }
  }, [state, open, close, minimize, restore, toggleMaximize, focus, resize])

  return (
    <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>
  )
}

// The provider and its consuming hook live in one file, matching the existing
// ThemeContext/AppContext pattern already accepted at the eslint baseline
// (react-refresh/only-export-components is a fast-refresh hint, not a defect).
// eslint-disable-next-line react-refresh/only-export-components
export function useWindowManager(): WindowManagerValue {
  const ctx = useContext(WindowManagerContext)
  if (!ctx) throw new Error('useWindowManager must be used within WindowManagerProvider')
  return ctx
}
