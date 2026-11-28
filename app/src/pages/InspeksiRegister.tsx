import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowDownWideNarrow,
  MapPin,
  OctagonAlert,
  SearchX,
  Bookmark,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { iconProps } from '@/components/Icon'
import { INSPECTION_STATUS, POINT_TYPE } from '@/components/status'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageBody } from '@/components/ui/PageBody'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Checkbox } from '@/components/ui/Checkbox'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { TableContainer, Table, TableHead, TableBody, TableHeaderCell, TableRow, TableCell, MonoCell } from '@/components/ui/Table'
import { Tooltip } from '@/components/ui/Tooltip'
import { formatRelative, formatAge } from '@/lib/format'
import { useDemo } from '@/demo/DemoContext'
import { useSimulatedLoading } from '@/demo/hooks'
import { PROJECTS, controlPointById, projectCode, type Inspection } from '@/demo/data'

/** Set tampilan: kosakata status sama dengan katalog (FR-IN-05). */
type SetId = 'semua' | 'review' | 'eksternal' | 'jadwal' | 'perbaikan' | 'selesai' | 'arsip'
const SETS: Record<SetId, { label: string; ids: readonly string[] | null }> = {
  semua: { label: 'Semua', ids: null },
  review: { label: 'Menunggu keputusan', ids: ['submitted', 'internal_review', 'reinspection_requested'] },
  eksternal: { label: 'Konsultan / Owner', ids: ['external_review'] },
  jadwal: { label: 'Terjadwal', ids: ['scheduled', 'in_progress'] },
  perbaikan: { label: 'Perlu perbaikan', ids: ['clarification_required', 'correction_required', 'deferred', 'unable_to_inspect'] },
  selesai: { label: 'Selesai', ids: ['accepted'] },
  arsip: { label: 'Arsip', ids: ['withdrawn', 'cancelled', 'draft'] },
}

const SORTS = {
  diajukan: 'Terbaru diajukan',
  target: 'Target tindakan',
  umur: 'Umur terlama',
  status: 'Status',
} as const
type SortId = keyof typeof SORTS

/** Tampilan tersimpan (simulasi FR-IN-06): preset filter, bukan fitur persistensi. */
const SAVED_VIEWS: { id: string; label: string; set: SetId }[] = [
  { id: 'sv1', label: 'Perlu keputusan pemeriksa', set: 'review' },
  { id: 'sv2', label: 'Menunggu eksternal', set: 'eksternal' },
  { id: 'sv3', label: 'Perlu perbaikan', set: 'perbaikan' },
]

const isOverdue = (i: Inspection) =>
  !!i.nextAction?.dueAt && new Date(i.nextAction.dueAt).getTime() < Date.now()

export function InspeksiRegister() {
  const loading = useSimulatedLoading()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { activeProjectId, role, inspections } = useDemo()

  const [q, setQ] = useState('')
  const [proyek, setProyek] = useState(params.get('proyek') ?? (activeProjectId !== 'all' ? activeProjectId : ''))
  const [sort, setSort] = useState<SortId>('diajukan')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const set = (params.get('set') as SetId) || 'semua'

  const applySet = (s: SetId) => {
    const next = new URLSearchParams(params)
    if (s === 'semua') next.delete('set')
    else next.set('set', s)
    setParams(next, { replace: true })
  }

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const ids = SETS[set].ids
    let list = inspections.filter((i) => {
      if (proyek && i.projectId !== proyek) return false
      if (ids && !ids.includes(i.status)) return false
      if (overdueOnly && !isOverdue(i)) return false
      if (!needle) return true
      const hay = [i.ref, i.title, i.scope, i.location, i.submitter.name, ...i.documents.map((d) => `${d.number} ${d.rev}`)]
      return hay.some((s) => s.toLowerCase().includes(needle))
    })
    list = [...list].sort((a, b) => {
      if (sort === 'umur') return (a.submittedAt ?? '').localeCompare(b.submittedAt ?? '')
      if (sort === 'target') return (a.nextAction?.dueAt ?? '9999').localeCompare(b.nextAction?.dueAt ?? '9999')
      if (sort === 'status') return a.status.localeCompare(b.status)
      return (b.submittedAt ?? '').localeCompare(a.submittedAt ?? '')
    })
    return list
  }, [q, proyek, set, overdueOnly, sort, inspections])

  const total = inspections.length

  return (
    <>
      <PageHeader
        title="Register Pemeriksaan"
        meta={<Badge tone="neutral" size="sm" className="tnum">{total} catatan</Badge>}
      />

      <PageBody className="space-y-4">
        {/* Toolbar filter */}
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            aria-label="Cari inspeksi"
            placeholder="Cari ID, aktivitas, lokasi…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-80"
          />
          <Select
            aria-label="Filter proyek"
            value={proyek}
            onChange={(e) => setProyek(e.target.value)}
            wrapperClassName="w-60"
          >
            <option value="">Semua proyek</option>
            {PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>[{p.code}] {p.name}</option>
            ))}
          </Select>
          <Select
            aria-label="Urutkan"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortId)}
            wrapperClassName="w-48"
          >
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
          <span className="inline-flex items-center gap-1 text-ink-muted" aria-hidden>
            <ArrowDownWideNarrow {...iconProps(14)} />
          </span>
          <Checkbox label="Terlambat saja" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} className="ml-1" />
          <span className="tnum ml-auto self-center text-xs text-ink-muted">
            Menampilkan {rows.length} dari {total}
          </span>
        </div>

        {/* Tab set status */}
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<SetId>
            label="Set status"
            size="sm"
            value={set}
            onChange={applySet}
            options={(Object.keys(SETS) as SetId[]).map((k) => ({
              value: k,
              label: SETS[k].label,
              count: SETS[k].ids ? inspections.filter((i) => SETS[k].ids!.includes(i.status)).length : undefined,
            }))}
          />
          {/* Tampilan tersimpan: simulasi (FR-IN-06) */}
          <span className="ml-2 hidden items-center gap-1.5 md:inline-flex" title="Simulasi tampilan tersimpan, tidak ada persistensi">
            <Bookmark {...iconProps(13)} className="text-ink-muted" />
            {SAVED_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => applySet(v.set)}
                className="rounded-full border border-dashed border-line-strong px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
              >
                {v.label}
              </button>
            ))}
          </span>
        </div>

        {/* Tabel */}
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Tidak ada catatan yang cocok"
            description={<>Longgarkan filter atau reset.</>}
            actions={
              <button
                type="button"
                onClick={() => { setQ(''); setProyek(''); setOverdueOnly(false); applySet('semua') }}
                className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm font-medium text-ink shadow-xs hover:bg-hover"
              >
                Reset semua filter
              </button>
            }
          />
        ) : (
          <TableContainer>
            <Table className="min-w-[1000px]">
              <TableHead>
                <TableRow>
                  <TableHeaderCell minWidth="180px">Referensi</TableHeaderCell>
                  <TableHeaderCell minWidth="72px" className="hidden 2xl:table-cell">Proyek</TableHeaderCell>
                  <TableHeaderCell minWidth="240px">Lingkup & lokasi</TableHeaderCell>
                  <TableHeaderCell minWidth="205px" className="hidden lg:table-cell">Jenis pemeriksaan</TableHeaderCell>
                  <TableHeaderCell minWidth="195px">Status</TableHeaderCell>
                  <TableHeaderCell minWidth="160px" className="hidden 2xl:table-cell">Pengirim & peninjau</TableHeaderCell>
                  <TableHeaderCell minWidth="220px">Tindakan berikutnya</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((i) => {
                  const overdue = isOverdue(i)
                  const cp = i.tahapId ? controlPointById(i.tahapId) : undefined
                  const hpBlocked = cp && !['released', 'not_due'].includes(cp.status)
                  /** Baris relevan untuk peran aktif: ditandai dengan aksen kiri biru. */
                  const isRoleRelevant =
                    (role === 'project_manager' && ['submitted', 'internal_review'].includes(i.status)) ||
                    (role === 'qc_inspector' && ['correction_required', 'reinspection_requested', 'in_progress', 'scheduled'].includes(i.status)) ||
                    (role === 'external' && ['external_review'].includes(i.status))
                  return (
                    <TableRow key={i.id} clickable onClick={() => navigate(`/dashboard/inspeksi/${i.id}`)} className={isRoleRelevant ? 'border-l-2 border-l-brand-500' : ''}>
                      <MonoCell>
                        <span className="whitespace-nowrap group-hover:text-brand-700">{i.ref}</span>
                        <span className="mt-0.5 block whitespace-nowrap text-2xs text-ink-muted tnum">umur {i.submittedAt ? formatAge(i.submittedAt) : '-'}</span>
                      </MonoCell>
                      <TableCell className="hidden 2xl:table-cell">
                        <span className="text-xs font-medium text-ink-secondary">{projectCode(i.projectId)}</span>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {i.discipline && (
                              <span className="rounded bg-brand-50 px-1.5 py-0.2 text-[10px] font-semibold text-brand-700 border border-brand-200">
                                {i.discipline}
                              </span>
                            )}
                            <span className="font-semibold text-xs text-ink max-w-72 truncate">
                              {i.activityType ?? i.title}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-2xs text-ink-muted">
                            {i.targetScope ? (
                              <span className="rounded bg-sunken px-1.5 py-0.2 font-mono text-[10px] text-ink-secondary border border-line-subtle whitespace-nowrap">
                                {i.targetScope}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 truncate max-w-64"><MapPin {...iconProps(11)} /> {i.location}</span>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={POINT_TYPE[i.pointType]} size="sm" />
                          {hpBlocked && (
                            <Tooltip content={`${cp!.ref}: pekerjaan lanjutan menunggu persetujuan`}>
                              <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-2xs font-medium text-amber-900">
                                <OctagonAlert {...iconProps(11)} strokeWidth={2.2} />
                                Lanjutan tertahan
                              </span>
                            </Tooltip>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={INSPECTION_STATUS[i.status]} size="sm" />
                      </TableCell>
                      <TableCell className="hidden 2xl:table-cell">
                        <div className="flex flex-col text-xs">
                          <span className="font-semibold text-ink">{i.submitter.name}</span>
                          <span className="text-2xs text-ink-muted flex items-center gap-1 mt-0.5">
                            <span className="text-ink-disabled font-medium">ke</span>
                            <span className="font-medium text-ink-secondary">{i.reviewer}</span>
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {i.nextAction ? (
                          <div className="text-xs space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {i.nextAction.actionType && (
                                <span className="rounded bg-sunken px-1.5 py-0.2 text-[10px] font-bold text-ink border border-line-subtle">
                                  {i.nextAction.actionType}
                                </span>
                              )}
                              <span className="text-xs font-semibold leading-snug text-ink-secondary">
                                {i.nextAction.component ?? i.nextAction.label}
                              </span>
                            </div>
                            <div className={cn('tnum flex flex-wrap items-center gap-1.5 text-2xs', overdue ? 'text-red-700' : 'text-ink-muted')}>
                              {overdue && <OctagonAlert {...iconProps(11)} strokeWidth={2.4} />}
                              <span className="font-medium text-ink-secondary">{i.nextAction.owner.split('(')[0].trim()}</span>
                              {i.nextAction.dueAt && (
                                <span className={cn('rounded px-1.5 py-0.2 font-mono text-2xs', overdue ? 'bg-red-50 text-red-700 font-bold border border-red-200' : 'bg-sunken text-ink-muted border border-line-subtle')}>
                                  {formatRelative(i.nextAction.dueAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-disabled">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </PageBody>
    </>
  )
}
