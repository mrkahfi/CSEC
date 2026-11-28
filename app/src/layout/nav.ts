import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  Flag,
  Inbox,
  History,
  BarChart3,
  Settings2,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Hitungan demo — dihitung dari data seed di Sidebar. */
  countKey?: 'inspeksi' | 'temuan' | 'tindakan'
  /** Penanda status item nav. */
  tag?: 'otoritas'
  exact?: boolean
}

export interface NavSection {
  label: string
  items: NavItem[]
}

/** Navigasi primer — restrukturisasi IA berdasarkan alur kerja PM & Pengawas. */
export const NAV: NavSection[] = [
  {
    label: 'Beranda & Antrean',
    items: [
      { to: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard, exact: true },
      { to: '/dashboard/tindakan', label: 'Tindakan Saya', icon: Inbox, countKey: 'tindakan' },
    ],
  },
  {
    label: 'Operasional Proyek',
    items: [
      { to: '/dashboard/proyek', label: 'Proyek', icon: Building2 },
      { to: '/dashboard/inspeksi', label: 'Pemeriksaan', icon: ClipboardList, countKey: 'inspeksi' },
      { to: '/dashboard/temuan', label: 'Temuan & Perbaikan', icon: Flag, countKey: 'temuan' },
    ],
  },
  {
    label: 'Catatan & Arsip',
    items: [
      { to: '/dashboard/laporan', label: 'Laporan Harian', icon: BarChart3 },
      { to: '/dashboard/aktivitas', label: 'Log Aktivitas', icon: History },
      { to: '/dashboard/pengaturan', label: 'Pengaturan Proyek', icon: Settings2, tag: 'otoritas' },
    ],
  },
]
