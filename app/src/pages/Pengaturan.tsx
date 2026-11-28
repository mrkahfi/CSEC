import { useState } from 'react'
import {
  CalendarClock,
  CircleCheck,
  EyeOff,
  FileText,
  Info,
  Lock,
  ShieldCheck,
  Stamp,
  TriangleAlert,
} from 'lucide-react'
import { iconProps } from '@/components/Icon'
import { POINT_TYPE } from '@/components/status'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageBody } from '@/components/ui/PageBody'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Callout } from '@/components/ui/Callout'
import { Select } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Timeline } from '@/components/ui/Timeline'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { useDemo } from '@/demo/DemoContext'
import { useSimulatedLoading } from '@/demo/hooks'
import { PROJECTS, controlPointsOfProject } from '@/demo/data'

/** Profil alur kerja per proyek: statis, ilustratif. */
const PROFILES: Record<string, {
  terminology: string
  noticeHours: number
  outcomes: { outcome: string; role: string; person: string }[]
  requiredEvidence: string[]
  holdBehavior: string[]
  escalation: string
  docs: string[]
}> = {
  naw: {
    terminology: 'Pengajuan Pemeriksaan dengan Checklist per Jenis Pekerjaan',
    noticeHours: 24,
    outcomes: [
      { outcome: 'Keputusan hasil pemeriksaan (Sesuai / Perlu Perbaikan / Perlu Klarifikasi)', role: 'Pengawas Kualitas', person: 'Rina Maharani' },
      { outcome: 'Persetujuan lanjutan cor balok/pelat (tahap kunci)', role: 'Site Manager', person: 'Rizky Hidayat' },
      { outcome: 'Pemeriksaan berkala konsultan pengawas', role: 'Konsultan Pengawas', person: 'PT Cipta Graha Konsultan' },
    ],
    requiredEvidence: ['Foto tulangan & spacer beton', 'Checklist kesiapan bekisting & kebersihan', 'Laporan harian mandor / subkon'],
    holdBehavior: [
      'Cor struktur balok/pelat hanya berjalan setelah hasil perbaikan diverifikasi dan disetujui site manager.',
      'Persetujuan lanjutan dicatat pada tahap kunci TAHAP-NW-02 beserta syarat-syaratnya.',
    ],
    escalation: 'Target tindak lanjut 1 hari kerja; perbaikan tertunda tampil di kotak tindakan.',
    docs: ['Checklist Struktur & Tulangan Cluster Rev 2', 'Checklist Dinding & Plesteran Rev 1', 'Spesifikasi Teknis Cluster Nawasena', 'Gambar Kerja DED Arsitektur & Struktur'],
  },
  rko: {
    terminology: 'Pengajuan Pemeriksaan Unit Ruko',
    noticeHours: 24,
    outcomes: [
      { outcome: 'Keputusan hasil pemeriksaan (Sesuai / Perlu Perbaikan / Perlu Klarifikasi)', role: 'Pengawas Kualitas', person: 'Rina Maharani' },
      { outcome: 'Pemeriksaan bersama perwakilan owner', role: 'Perwakilan Owner', person: 'PT Harmoni Niaga Sentosa' },
    ],
    requiredEvidence: ['Foto instalasi MEP sebelum plesteran/plafon', 'Checklist kelurusan dinding & acian', 'Checklist punch list serah terima unit'],
    holdBehavior: [
      'Serah terima kunci unit menunggu seluruh punch list selesai diverifikasi.',
      'Pemeriksaan bersama dijadwalkan sesuai kesepakatan dengan owner ruko.',
    ],
    escalation: 'Target review 24 jam; temuan punch list langsung diteruskan ke mandor subkon.',
    docs: ['Checklist Standar Ruko 3 Lantai Rev 1', 'Checklist Instalasi MEP Ruko', 'Gambar Kerja Shop Drawing Ruko Harmoni'],
  },
  gml: {
    terminology: 'Pemeriksaan Pekerjaan Renovasi & MEP',
    noticeHours: 48,
    outcomes: [
      { outcome: 'Pemeriksaan pembongkaran & struktur perkuatan', role: 'Pengawas Kualitas', person: 'Rina Maharani' },
      { outcome: 'Pengujian instalasi pipa & kelistrikan', role: 'Site Engineer MEP', person: 'Andi Pratama' },
    ],
    requiredEvidence: ['Foto sebelum & sesudah perkuatan', 'Berita acara pengujian pipa & kelistrikan', 'Laporan harian lapangan'],
    holdBehavior: [
      'Pekerjaan pembongkaran struktur lama wajib diperiksa sebelum pekerjaan arsitektur dimulai.',
    ],
    escalation: 'Target review 2 hari kerja.',
    docs: ['Checklist Pekerjaan Renovasi Gedung Rev 1', 'Spesifikasi Renovasi & MEP Gedung'],
  },
  bl: {
    terminology: 'Arsip (hanya-baca)',
    noticeHours: 24,
    outcomes: [{ outcome: '-', role: 'Proyek arsip', person: 'Konfigurasi historis' }],
    requiredEvidence: ['-'],
    holdBehavior: ['Konfigurasi historis tidak berlaku; rekaman hanya-baca.'],
    escalation: '-',
    docs: ['Checklist Struktur Baja Gudang Rev A'],
  },
}

const CONFIG_VIEWERS = ['project_manager', 'quality_manager', 'qc_inspector']

export function Pengaturan() {
  const loading = useSimulatedLoading()
  const { role } = useDemo()
  const toast = useToast()
  const [projectId, setProjectId] = useState(PROJECTS[0]?.id ?? 'naw')
  const profile = PROFILES[projectId]
  const pts = controlPointsOfProject(projectId)
  const allowed = CONFIG_VIEWERS.includes(role)

  if (loading) {
    return (
      <PageBody className="space-y-4 py-8">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-56 w-full" />
      </PageBody>
    )
  }

  return (
    <>
      <PageHeader
        title="Pengaturan Proyek"
        meta={<Badge tone="warning" size="sm">Hanya-baca</Badge>}
        actions={
          <Select
            aria-label="Pilih proyek"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            wrapperClassName="w-80"
          >
            {PROJECTS.map((p) => <option key={p.id} value={p.id}>[{p.code}] {p.name}</option>)}
          </Select>
        }
      />

      <PageBody className="space-y-5">
        {!allowed ? (
          /* SC-38: state akses terbatas dirancang, bukan sekadar nav disembunyikan */
          <EmptyState
            icon={EyeOff}
            title="Akses terbatas (konfigurasi hanya untuk peran berwenang)"
            description={`Peran Anda tidak memiliki akses konfigurasi. Coba peran Project Manager / Site Manager.`}
            actions={
              <Button variant="secondary" onClick={() => toast({ tone: 'info', title: 'Simulasi permintaan akses', description: 'Demo tidak memproses permintaan akses.' })}>
                <Lock {...iconProps(15)} /> Minta akses (simulasi)
              </Button>
            }
            className="rounded-xl border border-line-subtle bg-surface py-16 shadow-xs"
          />
        ) : (
          <>
            <Callout tone="warning" icon={ShieldCheck} title="Konfigurasi memerlukan persetujuan manajemen">
              Perubahan alur kerja disetujui manajemen proyek sebelum berlaku.
            </Callout>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader title="Terminologi & pemberitahuan" />
                <CardBody className="space-y-3 pt-3">
                  <div>
                    <p className="text-xs text-ink-muted">Istilah pengajuan pemeriksaan</p>
                    <p className="mt-0.5 text-md font-semibold text-ink">{profile.terminology}</p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-xs text-ink-muted"><CalendarClock {...iconProps(13)} /> Waktu pemberitahuan</p>
                    <p className="mt-0.5 text-md font-semibold text-ink">{profile.noticeHours} jam sebelum jadwal pemeriksaan</p>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Jenis pemeriksaan terpasang" />
                <CardBody className="space-y-1.5 pt-3">
                  {(['hold', 'witness', 'review', 'surveillance'] as const).map((t) => {
                    const count = pts.filter((p) => p.pointType === t).length
                    return (
                      <div key={t} className="flex items-center gap-2 text-sm">
                        <StatusBadge status={POINT_TYPE[t]} size="sm" />
                        <span className="tnum ml-auto text-sm font-medium text-ink-secondary">{count} pemeriksaan</span>
                      </div>
                    )
                  })}
                  <p className="pt-1 font-mono text-xs text-ink-muted">Terpasang: {pts.map((p) => p.ref).join(', ') || '-'}</p>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Peran & penanggung jawab keputusan" />
                <CardBody className="pt-2">
                  <ul className="divide-y divide-line-subtle">
                    {profile.outcomes.map((o) => (
                      <li key={o.outcome} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <span className="text-sm text-ink-secondary">{o.outcome}</span>
                        <div className="text-right text-xs">
                          <span className="font-semibold text-ink block">{o.person}</span>
                          <span className="inline-block mt-0.5 rounded bg-sunken px-1.5 py-0.5 text-2xs text-ink-muted">{o.role}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Kelengkapan wajib pengajuan" />
                <CardBody className="pt-2">
                  <ul className="space-y-1.5">
                    {profile.requiredEvidence.map((r) => (
                      <li key={r} className="flex items-start gap-2 text-sm text-ink-secondary">
                        <CircleCheck {...iconProps(14)} strokeWidth={2} className="mt-0.5 shrink-0 text-green-600" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Aturan lanjutan tahap kunci" />
                <CardBody className="pt-2">
                  <ul className="space-y-1.5">
                    {profile.holdBehavior.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-sm text-ink-secondary">
                        <Stamp {...iconProps(14)} className="mt-0.5 shrink-0 text-ink-muted" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Target waktu & eskalasi" />
                <CardBody className="pt-3">
                  <p className="flex items-start gap-2 text-sm text-ink-secondary">
                    <Info {...iconProps(15)} className="mt-0.5 shrink-0 text-sky-600" />
                    {profile.escalation}
                  </p>
                </CardBody>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader title="Referensi dokumen proyek" />
                <CardBody className="pt-3">
                  <div className="flex flex-wrap gap-2">
                    {profile.docs.map((d) => (
                      <span key={d} className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-sunken px-2.5 py-1 font-mono text-xs text-ink-secondary">
                        <FileText {...iconProps(12)} /> {d}
                      </span>
                    ))}
                  </div>
                </CardBody>
              </Card>

              {/* FR-CF-03: riwayat revisi profil */}
              <Card className="md:col-span-2">
                <CardHeader title="Riwayat revisi profil workflow" />
                <CardBody className="pt-4">
                  <Timeline
                    items={[
                      {
                        id: 'r1',
                        icon: FileText,
                        tone: 'neutral',
                        title: 'Checklist & alur pemeriksaan (revisi awal disetujui)',
                        meta: (
                          <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                            <span className="font-medium text-ink-secondary">Project Manager</span>
                            <span className="rounded bg-sunken px-1.5 py-0.5 text-2xs">12 bulan lalu</span>
                          </span>
                        ),
                        note: 'Acuan awal dari dokumen perjanjian kerja.',
                      },
                      {
                        id: 'r2',
                        icon: TriangleAlert,
                        tone: 'warning',
                        title: 'Revisi 2 (waktu pemberitahuan 24 ke 48 jam, syarat lanjutan ditambah)',
                        meta: (
                          <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                            <span className="font-medium text-ink-secondary">Site Manager</span>
                            <span className="rounded bg-sunken px-1.5 py-0.5 text-2xs">5 bulan lalu</span>
                          </span>
                        ),
                        note: 'Disetujui bersama konsultan; berlaku untuk pengajuan berikutnya.',
                      },
                      {
                        id: 'r3',
                        icon: CircleCheck,
                        tone: 'success',
                        title: 'Revisi berjalan (tanpa perubahan tertunda)',
                        meta: (
                          <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                            <span className="font-medium text-ink-secondary">Demo</span>
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-2xs font-semibold text-emerald-700">Hari ini</span>
                          </span>
                        ),
                        detail: 'Perubahan berikutnya memerlukan persetujuan manajemen proyek.',
                      },
                    ]}
                  />
                </CardBody>
              </Card>
            </div>
          </>
        )}
      </PageBody>
    </>
  )
}
