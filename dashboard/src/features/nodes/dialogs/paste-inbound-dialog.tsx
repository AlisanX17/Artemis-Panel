import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { LoaderButton } from '@/components/ui/loader-button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { fetch } from '@/service/http'
import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck, CircleAlert } from '@/components/icons'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

interface Issue {
  inbound: string | null
  field: string | null
  message: string
}

interface Report {
  valid: boolean
  applied: boolean
  inbounds: { tag: string; protocol: string; port: string; network: string; security: string }[]
  errors: Issue[]
  warnings: Issue[]
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  cores: { id: number; name: string }[]
}

function IssueList({ issues, className }: { issues: Issue[]; className: string }) {
  return (
    <ul className={className}>
      {issues.map((issue, index) => (
        <li key={index} className="flex gap-2">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span dir="auto">{[issue.inbound, issue.field, issue.message].filter(Boolean).join(': ')}</span>
        </li>
      ))}
    </ul>
  )
}

export default function PasteInboundDialog({ open, onOpenChange, cores }: Props) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [coreId, setCoreId] = useState<number>()
  const [content, setContent] = useState('')
  const [restart, setRestart] = useState(true)
  const [report, setReport] = useState<Report>()
  const [busy, setBusy] = useState(false)
  // Only the answer to the newest request may be shown.
  const sequence = useRef(0)
  const selected = coreId ?? cores[0]?.id

  const send = async (dryRun: boolean) => {
    if (!selected || !content.trim()) return
    const current = ++sequence.current
    setBusy(true)
    try {
      const result = await fetch<Report>(`/api/core/${selected}/inbounds/import`, {
        method: 'POST',
        body: { content, dry_run: dryRun, restart_nodes: !dryRun && restart },
      })
      if (current !== sequence.current) return
      setReport(result)
      if (result.applied) {
        toast.success(t('pasteInbound.added', { count: result.inbounds.length }))
        setContent('')
        for (const key of ['/api/cores', '/api/cores/simple', '/api/inbounds', `/api/core/${selected}`]) {
          queryClient.invalidateQueries({ queryKey: [key] })
        }
      }
    } catch (error: any) {
      if (current !== sequence.current) return
      const detail = error?.data?.detail
      setReport(undefined)
      toast.error(typeof detail === 'string' ? detail : t('pasteInbound.failed'))
    } finally {
      if (current === sequence.current) setBusy(false)
    }
  }

  // Check automatically shortly after the text or core changes.
  useEffect(() => {
    sequence.current++
    setBusy(false)
    if (!open || !content.trim()) return
    setReport(undefined)
    const timer = setTimeout(() => send(true), 500)
    return () => clearTimeout(timer)
  }, [open, content, selected])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col gap-4 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('pasteInbound.title')}</DialogTitle>
          <DialogDescription>{t('pasteInbound.description')}</DialogDescription>
        </DialogHeader>

        <Select value={selected ? String(selected) : undefined} onValueChange={value => setCoreId(Number(value))}>
          <SelectTrigger aria-label={t('pasteInbound.core')}>
            <SelectValue placeholder={t('pasteInbound.core')} />
          </SelectTrigger>
          <SelectContent>
            {cores.map(core => (
              <SelectItem key={core.id} value={String(core.id)}>
                {core.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Textarea
          dir="ltr"
          spellCheck={false}
          autoFocus
          className="min-h-52 font-mono text-xs"
          aria-label={t('pasteInbound.input')}
          placeholder={'{\n  "tag": "vless-tcp",\n  "port": 443,\n  "protocol": "vless",\n  "settings": { "decryption": "none" }\n}'}
          value={content}
          onChange={event => {
            setContent(event.target.value)
            setReport(undefined)
          }}
        />

        <div aria-live="polite" className="flex flex-col gap-2 text-sm">
          {busy && <p className="text-muted-foreground">{t('pasteInbound.checking')}</p>}
          {report && report.inbounds.length > 0 && (
            <ul className="divide-y rounded-lg border">
              {report.inbounds.map((inbound, index) => (
                <li key={index} dir="ltr" className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <span className="font-medium">{inbound.tag}</span>
                  <span className="text-muted-foreground text-xs">
                    {inbound.protocol} / {inbound.network} / {inbound.security}, port {inbound.port}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {report && <IssueList issues={report.errors} className="text-destructive flex flex-col gap-1" />}
          {report && <IssueList issues={report.warnings} className="text-muted-foreground flex flex-col gap-1" />}
          {report?.valid && (
            <p className="flex items-center gap-2">
              <CircleCheck className="h-4 w-4" />
              {report.applied ? t('pasteInbound.nextStep') : t('pasteInbound.ready')}
            </p>
          )}
        </div>

        <label className="flex items-center gap-3 text-sm">
          <Switch checked={restart} onCheckedChange={setRestart} />
          {t('pasteInbound.restart')}
        </label>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('pasteInbound.close')}
          </Button>
          <LoaderButton isLoading={busy} disabled={busy || !report?.valid || report.applied} onClick={() => send(false)}>
            {t('pasteInbound.add')}
          </LoaderButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
