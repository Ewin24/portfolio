import { XPShell } from './XPShell'
import { Taskbar } from './Taskbar'
import { WindowManagerProvider } from './WindowManager'
import { DesktopWindows } from './DesktopWindows'
import { APP_REGISTRY } from './registry'

/** The whole XP desktop. App loads it on demand: most visitors never open it. */
export default function Desktop() {
  return (
    <WindowManagerProvider apps={APP_REGISTRY}>
      <XPShell>
        <DesktopWindows />
      </XPShell>
      <Taskbar />
    </WindowManagerProvider>
  )
}
