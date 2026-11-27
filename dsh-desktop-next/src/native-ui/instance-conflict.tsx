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
      <CardTitle className="flex items-center gap-2"><ShieldAlert className="size-5" />{t('数据目录正被另一个 DSH 实例使用', 'Another DSH instance is using the data directory')}</CardTitle>
      <CardDescription>{t(`${owners} 正在使用这个数据目录，插件服务因此没有启动。DSH 的会话、设置和插件状态都存放在这里，插件还会为它们加进程锁，所以一个数据目录只能由一个实例使用。`,
        `${owners} is using this data directory, so the plugin service did not start. DSH keeps sessions, settings and plugin state there, and bundles lock them for the life of their process, so one directory serves one instance.`)}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-2 text-sm">
      <p className="flex flex-wrap gap-x-2 gap-y-1"><span className="text-muted-foreground">{t('数据目录：', 'Data directory: ')}</span><code className="min-w-0 break-all select-text">{home}</code></p>
      <p>{t(`先退出那个实例——可能是另一个版本的 DSH 桌面、终端里的 dsh，或编辑器通过 ACP 桥启动的实例——再点击“${restart}”。`,
        `Quit that instance first, which may be another DSH desktop edition, \`dsh\` in a terminal, or one an editor started through the ACP bridge, then choose “${restart}”.`)}</p>
      <p>{t('也可以改用另一个数据目录，让两个实例各自保存会话和设置；当前目录的数据保留在原处，不会迁移。',
        'Or choose another data directory so each instance keeps its own sessions and settings; the data in this directory stays where it is and is not moved.')}</p>
      {!safeMode && <p className="text-xs text-muted-foreground">{t('急需使用时，可先进入安全模式：它使用临时环境，不载入这个数据目录的插件，因此不会与那个实例争用锁。',
        'To keep working now, Safe Mode runs a temporary environment that loads none of this data directory’s plugins, so it does not contend for those locks.')}</p>}
      <p className="text-xs text-muted-foreground">{t('如果那个进程号已经退出、只是锁文件残留（崩溃后进程号被别的程序复用），可以再试一次；确实还在占用时，插件服务会带着同样的原因退出。',
        'If that process already exited and only its lock is left over, which happens when the pid is reused after a crash, start anyway once; a real owner still ends the plugin service with the same reason.')}</p>
    </CardContent>
    <CardFooter className="flex-wrap gap-2">
      <RecoveryActionLink href={`dsh-recovery://${CHANGE_DATA_DIRECTORY_ACTION}`} variant="default">{t('更改数据目录', 'Change data directory')}</RecoveryActionLink>
      <RecoveryActionLink href={`dsh-recovery://${RETRY_INSTANCE_ACTION}`} variant="outline">{t('仍要尝试启动', 'Start anyway')}</RecoveryActionLink>
    </CardFooter>
  </Card>
}
