import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, Inbox, Mail, OctagonAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import { iconProps } from '@/components/Icon'
import { ROLE } from '@/components/status'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageBody } from '@/components/ui/PageBody'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatRelative, formatDateTime } from '@/lib/format'
import { useDemo } from '@/demo/DemoContext'
import { useSimulatedLoading } from '@/demo/hooks'
import { ACTION_ITEMS, ACTION_KIND, projectCode } from '@/demo/data'

type ScopeId = 'saya' | 'semua'

/** Kotak tindakan per peran simulasi: FR-NO-01..04. */
export function KotakTindakan() {
  const loading = useSimulatedLoading()
  const navigate = useNavigate()
  const { role } = useDemo()
  const [scope, setScope] = useState<ScopeId>('saya')

  const items = useMemo(() => {
    const list = scope === 'saya' ? ACTION_ITEMS.filter((a) => a.visibleTo.includes(role)) : ACTION_ITEMS
    return [...list].sort((a, b) => (a.dueAt ?? '9999').localeCompare(b.dueAt ?? '9999'))
  }, [scope, role])

  const overdueCount = items.filter((a) => a.dueAt && new Date(a.dueAt).getTime() < Date.now()).length

  return (
    <>
      <PageHeader
        title="Kotak Tindakan"
        meta={<Badge tone="brand" icon={Mail}>{ROLE[role].label}</Badge>}
      />

      <PageBody className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl<ScopeId>
            label="Cakupan kotak tindakan"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'saya', label: 'Peran saya', icon: Inbox, count: ACTION_ITEMS.filter((a) => a.visibleTo.includes(role)).length },
              { value: 'semua', label: 'Semua peran', count: ACTION_ITEMS.length },
            ]}
          />
          {overdueCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800">
              <OctagonAlert {...iconProps(13)} strokeWidth={2.1} />
              {overdueCount} terlambat
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Tidak ada tindakan untuk peran ini"
            description="Coba “Semua peran” atau ganti peran lewat menu kanan atas."
          />
        ) : (
          <ul className="space-y-2.5">
            {items.map((a) => {
              const k = ACTION_KIND[a.kind]
              const overdue = !!a.dueAt && new Date(a.dueAt).getTime() < Date.now()
              const dueSoon = !!a.dueAt && !overdue && new Date(a.dueAt).getTime() - Date.now() < 36 * 3600e3
              const targetUrl = a.record.type === 'inspection' ? `/dashboard/inspeksi/${a.record.id}` : a.record.type === 'finding' ? `/dashboard/temuan/${a.record.id}` : `/dashboard/proyek/${a.projectId}?titik=${a.record.id}`
              const quickLabel =
                a.kind === 'review' || a.kind === 'external'
                  ? 'Catat Keputusan'
                  : a.kind === 'verify'
                    ? 'Verifikasi'
                    : a.kind === 'clarify'
                      ? 'Lengkapi'
                      : 'Tindak Lanjut'
              return (
                <li key={a.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(targetUrl)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(targetUrl) } }}
                    className={cn(
                      'group block w-full cursor-pointer rounded-xl border bg-surface p-5 text-left shadow-xs transition-all',
                      overdue ? 'border-red-200 hover:border-red-300 hover:shadow-sm' : 'border-line-subtle hover:border-line-strong hover:shadow-sm',
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', k.tone === 'danger' ? 'bg-red-50 text-red-700' : k.tone === 'warning' ? 'bg-amber-50 text-amber-700' : k.tone === 'brand' ? 'bg-brand-50 text-brand-700' : 'bg-sunken text-ink-secondary')}>
                        <k.icon {...iconProps(16)} strokeWidth={2} />
                      </span>
                      <span className="text-2xs font-semibold uppercase tracking-wider text-ink-muted">{k.label}</span>
                      <Badge tone="neutral" size="sm" className="font-mono">{projectCode(a.projectId)}</Badge>
                      {overdue && <Badge tone="danger" size="sm" icon={OctagonAlert}>Terlambat</Badge>}
                      {dueSoon && <Badge tone="warning" size="sm">Segera jatuh tempo</Badge>}
                      <div className="ml-auto flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); navigate(targetUrl) }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-brand-700"
                        >
                          {quickLabel}
                        </button>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-line-subtle bg-sunken px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-700">
                          Buka berkas <ExternalLink {...iconProps(12)} strokeWidth={2} />
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-md font-semibold text-ink">{a.title}</p>
                    <p className="mt-1 text-sm text-ink-secondary">{a.detail}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line-subtle pt-2.5 text-xs text-ink-muted">
                      <span className="font-medium text-ink-secondary">{a.owner}</span>
                      {a.dueAt && (
                        <span className={cn('rounded px-1.5 py-0.5 font-mono text-2xs', overdue ? 'bg-red-100 text-red-800 font-semibold' : 'bg-sunken text-ink-secondary')}>
                          target {formatDateTime(a.dueAt)} ({formatRelative(a.dueAt)})
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}
