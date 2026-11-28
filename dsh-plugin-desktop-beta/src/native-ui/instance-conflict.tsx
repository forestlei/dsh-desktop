/** The recovery assistant's quick-recovery card for a data directory another DSH instance owns. */
import { ShieldAlert } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../dsh-plugin-desktop/src/native-ui/components/ui/card.tsx'
import { RecoveryActionLink } from '../../../dsh-plugin-desktop/src/native-ui/shared/RecoveryWindowPrimitives.tsx'
import { instanceConflictOwners, type DesktopInstanceConflict } from '../instance-conflict.ts'

/** Recovery action that starts the Host although a preflight found an owner; main.ts routes it. */
export const RETRY_INSTANCE_ACTION = 'retry-instance-anyway'

/** Recovery action that picks another data directory for the next launch; main.ts already routes it. */
const CHANGE_DATA_DIRECTORY_ACTION = 'begin-change-data-directory'

/**
 * Explain which instance holds the data directory and why a second one cannot load the same bundles.
 * DSH keeps one directory per instance: sessions, settings and plugin state live there together, and the
 * bundles lock them, so the ways to start anyway are closing that instance, another directory, or Safe Mode.
 */
export function InstanceConflictCard({ locale, conflict, home, safeMode, restart }: {
  readonly locale: 'zh' | 'en'
  readonly conflict: DesktopInstanceConflict
  readonly home: string
  readonly safeMode: boolean
  /** The label of the footer action that restarts the plugin service. */
  readonly restart: string
}): JSX.Element {
  const zh = locale === 'zh'
  const t = (cn: string, en: string): string => zh ? cn : en
  const owners = instanceConflictOwners(conflict, zh)
  return <Card data-next-instance-conflict="">
    <CardHeader>
      <CardTitle className="flex items-center gap-2"><ShieldAlert className="size-5" />{t('另一个 DSH 正在使用这份数据', 'Another DSH is using this data')}</CardTitle>
      <CardDescription>{t(`${owners} 已经打开，正在用这个数据目录。DSH 的会话、设置和插件状态都存在这里，同一个目录同一时间只能给一个 DSH 用，所以这次没有启动。`,
        `${owners} is open and using this data directory. DSH keeps its sessions, settings and plugin state there, and one directory serves one DSH at a time, so this launch did not start.`)}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-2 text-sm">
      <p className="flex flex-wrap gap-x-2 gap-y-1"><span className="text-muted-foreground">{t('数据目录：', 'Data directory: ')}</span><code className="min-w-0 break-all select-text">{home}</code></p>
      <p>{t(`先关掉那个 DSH——可能是另一个版本的 DSH 桌面、终端里跑的 dsh，或编辑器里启动的——再点“${restart}”。`,
        `Quit that DSH first — another DSH desktop edition, \`dsh\` in a terminal, or one an editor started — then choose “${restart}”.`)}</p>
      <p>{t('也可以给这个 DSH 换一个数据目录，两边各存各的会话和设置；现在的数据留在原处，不会被搬走。',
        'Or give this DSH another data directory so each keeps its own sessions and settings; the data in this directory stays where it is and is not moved.')}</p>
      {!safeMode && <p className="text-xs text-muted-foreground">{t('着急用的话，可以先进入安全模式：它用一份临时数据，不加载这个目录里的插件，不会和那个 DSH 抢。',
        'If you need to work now, Safe Mode uses temporary data and loads none of this directory’s plugins, so it does not compete with that DSH.')}</p>}
      <p className="text-xs text-muted-foreground">{t('如果那个 DSH 其实已经关了，只是崩溃后进程号被别的程序复用，可以点“仍要尝试启动”再试一次；如果它还开着，这次启动会以同样的原因失败。',
        'If that DSH is already closed and only its process number was reused after a crash, choose “Start anyway” once; a DSH that is really open still ends this launch with the same reason.')}</p>
    </CardContent>
    <CardFooter className="flex-wrap gap-2">
      <RecoveryActionLink href={`dsh-recovery://${CHANGE_DATA_DIRECTORY_ACTION}`} variant="default">{t('更改数据目录', 'Change data directory')}</RecoveryActionLink>
      <RecoveryActionLink href={`dsh-recovery://${RETRY_INSTANCE_ACTION}`} variant="outline">{t('仍要尝试启动', 'Start anyway')}</RecoveryActionLink>
    </CardFooter>
  </Card>
}
