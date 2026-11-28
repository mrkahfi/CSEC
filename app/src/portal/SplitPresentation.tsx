import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Columns2, Radio, RotateCcw } from 'lucide-react'
import { iconProps } from '@/components/Icon'
import { Logo } from '@/layout/Logo'
import { resetUnifiedOverlay } from '@/demo/unifiedStore'
import { publishFieldSync } from '@/demo/syncBridge'
import { cn } from '@/lib/cn'

const STORY_STEPS = [
  { id: 1, label: '1. Pengajuan Lapangan', fieldHash: '#/field/inspeksi', dashHash: '#/dashboard/inspeksi' },
  { id: 2, label: '2. Pemeriksaan QC', fieldHash: '#/field/temuan/fnd-004', dashHash: '#/dashboard/temuan/f-rko-012' },
  { id: 3, label: '3. Verifikasi & Perbaikan', fieldHash: '#/field/temuan/fnd-004/verifikasi', dashHash: '#/dashboard/inspeksi/insp-nw-0142' },
  { id: 4, label: '4. Rilis Izin Cor', fieldHash: '#/field', dashHash: '#/dashboard' },
] as const

/**
 * Mode Presentasi Split-Screen: menampilkan Aplikasi Lapangan (Mobile) dan
 * Dashboard Web berdampingan dengan Story Stepper sinkronisasi langsung.
 */
export function SplitPresentation() {
  const [activeStory, setActiveStory] = useState(1)
  const [frameKey, setFrameKey] = useState(0)
  const current = STORY_STEPS.find((s) => s.id === activeStory) ?? STORY_STEPS[0]

  const handleReset = () => {
    resetUnifiedOverlay()
    publishFieldSync({ type: 'demo_reset', at: new Date().toISOString() })
    setActiveStory(1)
    setFrameKey((k) => k + 1)
  }

  return (
    <div className="flex h-dvh flex-col bg-slate-950">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2 text-white">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700"
          >
            <ArrowLeft {...iconProps(13)} /> Portal
          </Link>
          <div className="flex items-center gap-2">
            <Logo size={22} />
            <span className="text-sm font-semibold">Studio Presentasi Live</span>
          </div>
        </div>

        {/* Story Stepper */}
        <nav aria-label="Alur presentasi" className="hidden items-center gap-1 xl:flex">
          {STORY_STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveStory(s.id)}
              className={cn(
                'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                activeStory === s.id
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white',
              )}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
            <Radio {...iconProps(12)} className="animate-pulse text-emerald-400" />
            Live Sync
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw {...iconProps(12)} /> Reset
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[420px_1fr]">
        {/* Panel Kiri: Aplikasi Lapangan (Mobile) */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-800 bg-surface shadow-lg">
          <div className="flex items-center justify-between border-b border-line-subtle bg-sunken/70 px-3 py-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-muted">
            <span>Aplikasi Lapangan (Mobile)</span>
            <Columns2 {...iconProps(13)} />
          </div>
          <iframe
            key={`field-${frameKey}-${current.fieldHash}`}
            title="Aplikasi Operasional Lapangan"
            src={current.fieldHash}
            className="h-full w-full flex-1 border-0 bg-canvas"
          />
        </section>

        {/* Panel Kanan: Dashboard Operasional (Web) */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-800 bg-surface shadow-lg">
          <div className="flex items-center justify-between border-b border-line-subtle bg-sunken/70 px-3 py-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-muted">
            <span>Dashboard Operasional (Web)</span>
            <span className="font-mono text-[10px] text-brand-700">Sinkronisasi real-time aktif</span>
          </div>
          <iframe
            key={`dash-${frameKey}-${current.dashHash}`}
            title="Dashboard Operasional Proyek"
            src={current.dashHash}
            className="h-full w-full flex-1 border-0 bg-canvas"
          />
        </section>
      </div>
    </div>
  )
}
