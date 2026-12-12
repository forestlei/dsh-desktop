import { useState } from 'react'
import type { DesktopCommand } from '../desktop-contract.ts'
import './frame-shell.css'

function Icon({ name }: { name: 'settings' | 'reload' | 'terminal' | 'chevron' }) {
  if (name === 'settings') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.85 1.85-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V20h-2.62v-.09a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-1.85-1.85.06-.06A1.7 1.7 0 0 0 8.94 15a1.7 1.7 0 0 0-1.56-1.03H7.3v-2.62h.08A1.7 1.7 0 0 0 8.94 10.3a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.85-1.85.06.06a1.7 1.7 0 0 0 1.88.34 1.7 1.7 0 0 0 1.03-1.56V5.3h2.62v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.85 1.85-.06.06a1.7 1.7 0 0 0-.34 1.88 1.7 1.7 0 0 0 1.56 1.03H21v2.62h-.09A1.7 1.7 0 0 0 19.4 15Z" /></svg>
  if (name === 'reload') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.1 6.7" /><path d="M20 5v6h-6" /></svg>
  if (name === 'terminal') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 7 5 5-5 5" /><path d="M13 17h6" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
}

function Button({ icon, label, onClick }: { icon: 'settings' | 'reload' | 'terminal' | 'chevron'; label: string; onClick: () => void }) {
  return <button type="button" className="dshFrameButton" title={label} aria-label={label} onClick={onClick}><Icon name={icon} /></button>
}

export function FrameShell() {
  const [busy, setBusy] = useState(false)
  const locale = new URLSearchParams(location.search).get('locale') === 'zh' ? 'zh' : 'en'
  const t = (zh: string, en: string): string => locale === 'zh' ? zh : en
  const run = (command: DesktopCommand): void => {
    if (busy) return
    setBusy(true)
    void window.desktopNext?.command(command).catch(() => {}).finally(() => setBusy(false))
  }
  return (
    <div className="dshFrame" data-platform={new URLSearchParams(location.search).get('platform') ?? undefined}>
      <aside className="dshFrameRail" aria-label={t('外壳工具栏', 'Shell toolbar')}>
        <div className="dshFrameBrand" title={t('DSH Next', 'DSH Next')}>DSH</div>
        <div className="dshFrameActions">
          <Button icon="settings" label={t('打开设置', 'Open settings')} onClick={() => run({ type: 'controls' })} />
          <Button icon="reload" label={t('重新加载', 'Reload')} onClick={() => run({ type: 'reload' })} />
          <Button icon="terminal" label={t('打开终端', 'Open terminal')} onClick={() => run({ type: 'terminal' })} />
        </div>
        <div className="dshFrameFooter"><span className="dshFrameDot" /><span>{t('外壳', 'Shell')}</span></div>
      </aside>
    </div>
  )
}
