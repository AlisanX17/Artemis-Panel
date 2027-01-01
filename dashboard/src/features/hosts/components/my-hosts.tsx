import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoaderButton } from '@/components/ui/loader-button'
import { Skeleton } from '@/components/ui/skeleton'
import { fetch } from '@/service/http'
import { cn } from '@/lib/utils'
import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { GripVertical } from '@/components/icons'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

interface MyHost {
  id: number
  original_name: string
  display_name: string | null
  inbound_tag: string | null
  is_disabled: boolean
}

const QUERY_KEY = ['/api/my-hosts']

function errorText(error: any, fallback: string): string {
  const detail = error?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail[0]?.msg ?? fallback
  if (detail && typeof detail === 'object') return String(Object.values(detail)[0])
  return fallback
}

function HostRow({ host, onRename }: { host: MyHost; onRename: (name: string) => void }) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: host.id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('bg-card flex items-center gap-2 border-b px-2 py-3 last:border-b-0 sm:gap-3 sm:px-4', isDragging && 'relative z-10 shadow-lg')}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="text-muted-foreground focus-visible:ring-ring flex h-9 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
        aria-label={t('myHosts.move', { name: host.original_name })}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 sm:w-2/5">
          <p dir="auto" className="truncate text-sm font-medium">
            {host.original_name}
          </p>
          <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
            {host.inbound_tag}
          </p>
        </div>
        <Input
          dir="auto"
          className="min-w-0 flex-1"
          value={host.display_name ?? ''}
          maxLength={256}
          placeholder={host.original_name}
          aria-label={t('myHosts.displayName', { name: host.original_name })}
          onChange={event => onRename(event.target.value)}
        />
      </div>
    </li>
  )
}

export default function MyHosts() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: QUERY_KEY, queryFn: () => fetch<MyHost[]>('/api/my-hosts') })
  const [draft, setDraft] = useState<MyHost[]>([])
  const [dirty, setDirty] = useState(false)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))

  // A background refetch must not wipe unsaved edits.
  useEffect(() => {
    if (data && !dirty) setDraft(data)
  }, [data, dirty])

  const onSaved = (hosts: MyHost[], message: string) => {
    queryClient.setQueryData(QUERY_KEY, hosts)
    setDraft(hosts)
    setDirty(false)
    toast.success(message)
  }

  const save = useMutation({
    mutationFn: () => fetch<MyHost[]>('/api/my-hosts', { method: 'PUT', body: { hosts: draft.map(({ id, display_name }) => ({ id, display_name })) } }),
    onSuccess: hosts => onSaved(hosts, t('myHosts.saved')),
    onError: error => toast.error(errorText(error, t('myHosts.saveFailed'))),
  })

  const reset = useMutation({
    mutationFn: async () => {
      await fetch('/api/my-hosts', { method: 'DELETE' })
      return fetch<MyHost[]>('/api/my-hosts')
    },
    onSuccess: hosts => onSaved(hosts, t('myHosts.resetDone')),
    onError: error => toast.error(errorText(error, t('myHosts.saveFailed'))),
  })

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    setDraft(hosts =>
      arrayMove(
        hosts,
        hosts.findIndex(host => host.id === active.id),
        hosts.findIndex(host => host.id === over.id),
      ),
    )
    setDirty(true)
  }

  const rename = (id: number, name: string) => {
    setDraft(hosts => hosts.map(host => (host.id === id ? { ...host, display_name: name || null } : host)))
    setDirty(true)
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (isError)
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm">{t('myHosts.loadFailed')}</p>
        <Button variant="outline" onClick={() => refetch()}>
          {t('myHosts.retry')}
        </Button>
      </div>
    )
  if (!draft.length) return <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">{t('myHosts.empty')}</p>

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <p className="text-muted-foreground text-sm">{t('myHosts.hint')}</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={draft.map(host => host.id)} strategy={verticalListSortingStrategy}>
          <ul className="overflow-hidden rounded-xl border">
            {draft.map(host => (
              <HostRow key={host.id} host={host} onRename={name => rename(host.id, name)} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <div className="bg-background/90 sticky bottom-0 flex flex-wrap items-center justify-end gap-2 py-3 backdrop-blur-md">
        <Button variant="ghost" className="me-auto" disabled={reset.isPending || save.isPending} onClick={() => reset.mutate()}>
          {t('myHosts.reset')}
        </Button>
        {dirty && (
          <Button variant="outline" onClick={() => setDirty(false)}>
            {t('myHosts.discard')}
          </Button>
        )}
        <LoaderButton disabled={!dirty || reset.isPending} isLoading={save.isPending} onClick={() => save.mutate()}>
          {t('myHosts.save')}
        </LoaderButton>
      </div>
    </div>
  )
}
