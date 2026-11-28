import { Link } from 'react-router-dom'
import { ArrowLeft, Columns2, Radio } from 'lucide-react'
import { iconProps } from '@/components/Icon'
import { Logo } from '@/layout/Logo'

/**
 * Mode Presentasi Split-Screen: menampilkan Aplikasi Lapangan (Mobile) dan
 * Dashboard Web berdampingan agar sinkronisasi BroadcastChannel terlihat langsung.
 */
export function SplitPresentation() {
  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-line-subtle bg-surface px-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-line-subtle bg-sunken px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:bg-hover hover:text-ink"
          >
            <ArrowLeft {...iconProps(13)} /> Portal
          </Link>
          <div className="flex items-center gap-2">
            <Logo size={22} />
            <span className="text-sm font-semibold text-ink">Mode Presentasi Split-Screen</span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          <Radio {...iconProps(12)} className="animate-pulse text-emerald-600" />
          Sinkronisasi Live (Lapangan → Dashboard)
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[430px_1fr]">
        {/* Panel Kiri: Aplikasi Lapangan (Mobile) */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line-subtle bg-surface shadow-xs">
          <div className="flex items-center justify-between border-b border-line-subtle bg-sunken/60 px-3 py-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-muted">
            <span>Aplikasi Operasional Lapangan (Mobile)</span>
            <Columns2 {...iconProps(13)} />
          </div>
          <iframe
            title="Aplikasi Operasional Lapangan"
            src="#/field"
            className="h-full w-full flex-1 border-0 bg-canvas"
          />
        </section>

        {/* Panel Kanan: Dashboard Operasional (Web) */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line-subtle bg-surface shadow-xs">
          <div className="flex items-center justify-between border-b border-line-subtle bg-sunken/60 px-3 py-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-muted">
            <span>Dashboard Operasional Proyek (Web)</span>
            <span className="font-mono text-[10px] text-brand-700">BroadcastChannel aktif</span>
          </div>
          <iframe
            title="Dashboard Operasional Proyek"
            src="#/dashboard"
            className="h-full w-full flex-1 border-0 bg-canvas"
          />
        </section>
      </div>
    </div>
  )
}
