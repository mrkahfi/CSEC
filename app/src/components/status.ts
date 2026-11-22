import {
  Send,
  SearchCheck,
  Users,
  Briefcase,
  CalendarClock,
  Timer,
  CircleCheck,
  FileWarning,
  MessageCircleQuestion,
  RefreshCw,
  CalendarX,
  EyeOff,
  Undo2,
  Ban,
  TriangleAlert,
  UserPlus,
  Wrench,
  Hourglass,
  BadgeCheck,
  CircleX,
  CirclePause,
  Replace,
  Scale,
  Eye,
  FileText,
  OctagonAlert,
  CircleDashed,
  ClipboardCheck,
  Lock,
  LockOpen,
  Stamp,
  FileSearch,
  ScanSearch,
  MessageSquare,
  AlarmClock,
  CircleHelp,
  FilePenLine,
  HardHat,
  Landmark,
  CircleEllipsis,
  type LucideIcon,
} from 'lucide-react'

/**
 * KATALOG STATUS DOMAIN
 * ------------------------------------------------------------
 * Kosakata status operasional kontraktor Indonesia:
 * - Pengajuan Pemeriksaan & Hasil Pemeriksaan
 *   (Sesuai, Perlu Perbaikan, Perlu Klarifikasi, Belum Diperiksa)
 * - Checklist Pemeriksaan per jenis pekerjaan
 * - Temuan Pekerjaan & Daftar Perbaikan (termasuk punch list serah terima)
 * - Tindak Lanjut Perbaikan
 * - Verifikasi Perbaikan
 * - Tahap Kunci: pekerjaan yang menunggu pemeriksaan / persetujuan
 *
 * Ikon adalah isyarat non-warna sehingga status tetap terbaca
 * untuk pengguna buta warna.
 */

export type StatusTone =
  | 'neutral' // draf, ditarik, dibatalkan, ditutup
  | 'brand' // penanda konteks / sorotan
  | 'info' // menunggu, terjadwal, pihak eksternal
  | 'active' // sedang berjalan
  | 'success' // diterima, terverifikasi, dirilis
  | 'warning' // perlu tindakan, mendekati, tertunda
  | 'danger' // ditolak, terblokir, terlambat

export interface StatusDef {
  id: string
  /** Label pendek untuk badge. */
  label: string
  tone: StatusTone
  /** Ikon wajib — isyarat non-warna. */
  icon: LucideIcon
  /** Penjelasan singkat untuk tooltip/help. */
  description?: string
}

/* ------------------------------------------------------------
 * 1. Status pengajuan pemeriksaan
 * ------------------------------------------------------------ */
export const INSPECTION_STATUS = {
  draft: {
    id: 'draft',
    label: 'Draf',
    tone: 'neutral',
    icon: FilePenLine,
    description: 'Belum diajukan; masih dapat disunting pengirim.',
  },
  submitted: {
    id: 'submitted',
    label: 'Diajukan',
    tone: 'info',
    icon: Send,
    description: 'Pengajuan diterima; menunggu penjadwalan pemeriksaan.',
  },
  internal_review: {
    id: 'internal_review',
    label: 'Ditinjau Internal',
    tone: 'active',
    icon: SearchCheck,
    description: 'Sedang ditinjau tim proyek sebelum pemeriksaan.',
  },
  external_review: {
    id: 'external_review',
    label: 'Menunggu Keputusan Eksternal',
    tone: 'info',
    icon: Users,
    description: 'Menunggu keputusan owner/konsultan/pihak ketiga.',
  },
  scheduled: {
    id: 'scheduled',
    label: 'Terjadwal',
    tone: 'info',
    icon: CalendarClock,
    description: 'Tanggal & waktu pemeriksaan telah disepakati.',
  },
  in_progress: {
    id: 'in_progress',
    label: 'Pemeriksaan Berlangsung',
    tone: 'active',
    icon: Timer,
    description: 'Pemeriksaan sedang dilaksanakan di lapangan.',
  },
  accepted: {
    id: 'accepted',
    label: 'Sesuai',
    tone: 'success',
    icon: CircleCheck,
    description: 'Pekerjaan sesuai checklist pemeriksaan; siap lanjut tahap berikutnya.',
  },
  correction_required: {
    id: 'correction_required',
    label: 'Perlu Perbaikan',
    tone: 'warning',
    icon: FileWarning,
    description: 'Ada pekerjaan yang perlu diperbaiki sebelum dilanjutkan.',
  },
  clarification_required: {
    id: 'clarification_required',
    label: 'Perlu Klarifikasi',
    tone: 'warning',
    icon: MessageCircleQuestion,
    description: 'Informasi atau lingkup pekerjaan perlu dilengkapi lebih dulu.',
  },
  reinspection_requested: {
    id: 'reinspection_requested',
    label: 'Verifikasi Perbaikan',
    tone: 'active',
    icon: RefreshCw,
    description: 'Bukti perbaikan diajukan untuk verifikasi lapangan.',
  },
  deferred: {
    id: 'deferred',
    label: 'Ditunda',
    tone: 'neutral',
    icon: CalendarX,
    description: 'Ditunda/dijadwalkan ulang dengan alasan tercatat.',
  },
  unable_to_inspect: {
    id: 'unable_to_inspect',
    label: 'Tidak Dapat Diperiksa',
    tone: 'warning',
    icon: EyeOff,
    description: 'Pekerjaan belum siap / pemeriksa berhalangan hadir.',
  },
  withdrawn: {
    id: 'withdrawn',
    label: 'Ditarik',
    tone: 'neutral',
    icon: Undo2,
    description: 'Ditarik pengirim; riwayat tetap tersimpan.',
  },
  cancelled: {
    id: 'cancelled',
    label: 'Dibatalkan',
    tone: 'neutral',
    icon: Ban,
    description: 'Dibatalkan; riwayat tetap tersimpan.',
  },
} satisfies Record<string, StatusDef>

export type InspectionStatusId = keyof typeof INSPECTION_STATUS

/* ------------------------------------------------------------
 * 2. Status temuan pekerjaan
 * ------------------------------------------------------------ */
export const FINDING_STATUS = {
  open: {
    id: 'open',
    label: 'Terbuka',
    tone: 'warning',
    icon: TriangleAlert,
    description: 'Temuan tercatat, belum ditugaskan.',
  },
  assigned: {
    id: 'assigned',
    label: 'Ditugaskan',
    tone: 'active',
    icon: UserPlus,
    description: 'Penanggung jawab perbaikan telah ditetapkan.',
  },
  action_in_progress: {
    id: 'action_in_progress',
    label: 'Perbaikan Berjalan',
    tone: 'active',
    icon: Wrench,
    description: 'Perbaikan sedang dikerjakan.',
  },
  action_submitted: {
    id: 'action_submitted',
    label: 'Bukti Diajukan',
    tone: 'info',
    icon: Send,
    description: 'Bukti perbaikan diajukan untuk diverifikasi.',
  },
  verification_pending: {
    id: 'verification_pending',
    label: 'Menunggu Verifikasi',
    tone: 'warning',
    icon: Hourglass,
    description: 'Menunggu verifikasi pengawas; temuan belum boleh ditutup.',
  },
  verified: {
    id: 'verified',
    label: 'Terverifikasi',
    tone: 'success',
    icon: BadgeCheck,
    description: 'Perbaikan diverifikasi; pekerjaan sesuai.',
  },
  verification_rejected: {
    id: 'verification_rejected',
    label: 'Verifikasi Ditolak',
    tone: 'danger',
    icon: CircleX,
    description: 'Perbaikan belum memenuhi; tindak lanjut kembali aktif dengan alasan.',
  },
  closed: {
    id: 'closed',
    label: 'Perbaikan Selesai',
    tone: 'neutral',
    icon: CircleCheck,
    description: 'Ditutup setelah perbaikan selesai diverifikasi.',
  },
  deferred: {
    id: 'deferred',
    label: 'Ditangguhkan',
    tone: 'neutral',
    icon: CirclePause,
    description: 'Ditangguhkan dengan alasan yang tercatat.',
  },
  superseded: {
    id: 'superseded',
    label: 'Digantikan',
    tone: 'neutral',
    icon: Replace,
    description: 'Digantikan catatan lain; tertaut ke catatan pengganti.',
  },
  disputed: {
    id: 'disputed',
    label: 'Diperselisihkan',
    tone: 'danger',
    icon: Scale,
    description: 'Diperselisihkan; tetap terlihat hingga selesai ditinjau.',
  },
} satisfies Record<string, StatusDef>

export type FindingStatusId = keyof typeof FINDING_STATUS

/* ------------------------------------------------------------
 * 3. Klasifikasi temuan (fakta ≠ klasifikasi ≠ tindak lanjut)
 * ------------------------------------------------------------ */
export const FINDING_CLASSIFICATION = {
  observation: {
    id: 'observation',
    label: 'Catatan / Punch List',
    tone: 'info',
    icon: Eye,
    description: 'Catatan pekerjaan minor atau punch list sebelum serah terima.',
  },
  admin_comment: {
    id: 'admin_comment',
    label: 'Catatan Koordinasi',
    tone: 'neutral',
    icon: FileText,
    description: 'Kelengkapan administrasi atau koordinasi gambar kerja.',
  },
  potential_nc: {
    id: 'potential_nc',
    label: 'Perlu Perbaikan',
    tone: 'warning',
    icon: TriangleAlert,
    description: 'Pekerjaan tidak sesuai checklist/spesifikasi, perlu diperbaiki.',
  },
  major: {
    id: 'major',
    label: 'Temuan Mayor',
    tone: 'danger',
    icon: OctagonAlert,
    description: 'Temuan signifikan yang harus dituntaskan sebelum pekerjaan lanjut / serah terima.',
  },
} satisfies Record<string, StatusDef>

export type FindingClassificationId = keyof typeof FINDING_CLASSIFICATION

/* ------------------------------------------------------------
 * 4. Status tahap kunci — pekerjaan yang menunggu pemeriksaan
 *    atau persetujuan sebelum tahap berikutnya berjalan.
 * ------------------------------------------------------------ */
export const TAHAP_STATUS = {
  not_due: {
    id: 'not_due',
    label: 'Belum Mulai',
    tone: 'neutral',
    icon: CircleDashed,
    description: 'Pekerjaan belum mencapai tahap pemeriksaan ini.',
  },
  approaching: {
    id: 'approaching',
    label: 'Mendekati Jadwal',
    tone: 'warning',
    icon: Hourglass,
    description: 'Mendekati jadwal pemeriksaan lapangan.',
  },
  awaiting_inspection: {
    id: 'awaiting_inspection',
    label: 'Menunggu Pemeriksaan',
    tone: 'info',
    icon: ClipboardCheck,
    description: 'Pekerjaan siap dan menunggu pemeriksaan lapangan.',
  },
  awaiting_release: {
    id: 'awaiting_release',
    label: 'Menunggu Persetujuan',
    tone: 'warning',
    icon: Lock,
    description: 'Pemeriksaan selesai; menunggu persetujuan pekerjaan lanjutan.',
  },
  released: {
    id: 'released',
    label: 'Disetujui',
    tone: 'success',
    icon: LockOpen,
    description: 'Persetujuan tercatat; tahap pekerjaan berikutnya berjalan.',
  },
  blocked_prerequisites: {
    id: 'blocked_prerequisites',
    label: 'Tertahan (Prasyarat)',
    tone: 'danger',
    icon: OctagonAlert,
    description: 'Prasyarat pemeriksaan sebelumnya belum selesai.',
  },
  blocked_finding: {
    id: 'blocked_finding',
    label: 'Tertahan (Temuan Terbuka)',
    tone: 'danger',
    icon: OctagonAlert,
    description: 'Masih ada temuan pekerjaan yang belum selesai diperbaiki.',
  },
} satisfies Record<string, StatusDef>

export type TahapStatusId = keyof typeof TAHAP_STATUS

/* ------------------------------------------------------------
 * 5. Jenis pemeriksaan
 * ------------------------------------------------------------ */
export const POINT_TYPE = {
  hold: {
    id: 'hold',
    label: 'Perlu Persetujuan Lanjut',
    tone: 'warning',
    icon: OctagonAlert,
    description: 'Pekerjaan tahap berikutnya baru berjalan setelah pemeriksaan disetujui.',
  },
  witness: {
    id: 'witness',
    label: 'Pemeriksaan Bersama',
    tone: 'info',
    icon: Eye,
    description: 'Pemeriksaan lapangan bersama pengawas/konsultan sesuai jadwal.',
  },
  review: {
    id: 'review',
    label: 'Review Gambar & Dokumen',
    tone: 'neutral',
    icon: FileSearch,
    description: 'Pengecekan gambar kerja atau dokumen acuan pelaksanaan.',
  },
  surveillance: {
    id: 'surveillance',
    label: 'Pemeriksaan Berkala',
    tone: 'neutral',
    icon: ScanSearch,
    description: 'Pengecekan rutin selama pekerjaan berjalan.',
  },
} satisfies Record<string, StatusDef>

export type PointTypeId = keyof typeof POINT_TYPE

/* ------------------------------------------------------------
 * 6. Jenis tindakan di inbox (PRD FR-NO-02) — untuk ikon baris
 * ------------------------------------------------------------ */
export const ACTION_TYPE_ICON: Record<string, LucideIcon> = {
  review_inspection: ClipboardCheck,
  complete_submission: FileWarning,
  respond_finding: MessageSquare,
  verify_action: BadgeCheck,
  schedule_inspection: CalendarClock,
  resolve_overdue: AlarmClock,
  record_external_decision: Stamp,
  clarification: CircleHelp,
}

/* ------------------------------------------------------------
 * 7. Peran demo (role switcher)
 * ------------------------------------------------------------ */
export const ROLE = {
  project_manager: { id: 'project_manager', label: 'Project Manager', icon: Briefcase },
  site_engineer: { id: 'site_engineer', label: 'Site Engineer / Pelaksana', icon: FilePenLine },
  qc_inspector: { id: 'qc_inspector', label: 'Pengawas Kualitas', icon: SearchCheck },
  quality_manager: { id: 'quality_manager', label: 'Site Manager', icon: HardHat },
  external: { id: 'external', label: 'Konsultan / Owner', icon: Landmark },
  viewer: { id: 'viewer', label: 'Manajemen Operasi', icon: CircleEllipsis },
} satisfies Record<string, { id: string; label: string; icon: LucideIcon }>

export type RoleId = keyof typeof ROLE

/** Palet label tone → kelas token (dipakai Badge/StatusBadge/Callout). */
export const TONE_STYLES = {
  neutral: {
    badge: 'bg-tone-neutral-bg text-tone-neutral-text border-tone-neutral-border',
    dot: 'bg-gray-400',
    text: 'text-ink-secondary',
    icon: 'text-gray-500',
  },
  brand: {
    badge: 'bg-tone-brand-bg text-tone-brand-text border-tone-brand-border',
    dot: 'bg-brand-500',
    text: 'text-brand-700',
    icon: 'text-brand-600',
  },
  info: {
    badge: 'bg-tone-info-bg text-tone-info-text border-tone-info-border',
    dot: 'bg-sky-500',
    text: 'text-sky-800',
    icon: 'text-sky-600',
  },
  active: {
    badge: 'bg-tone-active-bg text-tone-active-text border-tone-active-border',
    dot: 'bg-violet-500',
    text: 'text-violet-700',
    icon: 'text-violet-600',
  },
  success: {
    badge: 'bg-tone-success-bg text-tone-success-text border-tone-success-border',
    dot: 'bg-green-500',
    text: 'text-green-700',
    icon: 'text-green-600',
  },
  warning: {
    badge: 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border',
    dot: 'bg-amber-500',
    text: 'text-amber-800',
    icon: 'text-amber-600',
  },
  danger: {
    badge: 'bg-tone-danger-bg text-tone-danger-text border-tone-danger-border',
    dot: 'bg-red-500',
    text: 'text-red-800',
    icon: 'text-red-600',
  },
} as const

export type ToneStyleKey = keyof typeof TONE_STYLES
