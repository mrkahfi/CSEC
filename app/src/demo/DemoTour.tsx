import { Fragment, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  UserCheck,
  CheckCircle2,
  Workflow,
  HelpCircle,
  Info,
  X,
} from 'lucide-react'
import { useDemo } from '@/demo/DemoContext'
import { DEMO_STEPS, DEMO_ACTS, actOfStep } from '@/demo/demoSteps'
import { IconButton } from '@/components/ui/IconButton'
import { Badge } from '@/components/ui/Badge'
import { Tooltip } from '@/components/ui/Tooltip'
import { iconProps } from '@/components/Icon'
import { cn } from '@/lib/cn'

const AUTOPLAY_MS = 4500
const RING_LEN = 2 * Math.PI * 6.5

export function DemoTour({ onOpenGlossary }: { onOpenGlossary?: () => void }) {
  const {
    currentStep,
    setCurrentStep,
    autoPlay,
    setAutoPlay,
    resetDemo,
    isTourOpen,
    setIsTourOpen,
  } = useDemo()
  const navigate = useNavigate()
  const [showDetails, setShowDetails] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const mapRef = useRef<HTMLDivElement>(null)

  const activeStep = DEMO_STEPS[currentStep - 1] ?? DEMO_STEPS[0]
  const activeAct = actOfStep(currentStep)

  const jumpTo = (stepNum: number) => {
    setCurrentStep(stepNum)
    const target = DEMO_STEPS[stepNum - 1]
    if (target) navigate(target.path)
  }
  /** Navigasi oleh pengguna mematikan autoplay — putar otomatis hanya untuk mode pasif. */
  const userJump = (stepNum: number) => {
    setAutoPlay(false)
    jumpTo(stepNum)
  }

  // Putar otomatis: maju langkah berkala (§15.3)
  useEffect(() => {
    if (!autoPlay) return
    const timer = setTimeout(() => {
      if (currentStep < DEMO_STEPS.length) {
        jumpTo(currentStep + 1)
      } else {
        setAutoPlay(false)
      }
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [autoPlay, currentStep])

  // Cincin progres di tombol Putar: sisa waktu menuju langkah berikutnya
  useEffect(() => {
    if (!autoPlay) {
      setProgress(0)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / AUTOPLAY_MS)
      setProgress(p)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [autoPlay, currentStep])

  // Pintasan papan ketik untuk presenter: ←/→ ganti langkah, Spasi putar/jeda
  useEffect(() => {
    if (!isTourOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || mapOpen) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return
      if (e.key === 'ArrowRight' && currentStep < DEMO_STEPS.length) {
        e.preventDefault()
        userJump(currentStep + 1)
      } else if (e.key === 'ArrowLeft' && currentStep > 1) {
        e.preventDefault()
        userJump(currentStep - 1)
      } else if (e.key === ' ' && document.activeElement === document.body) {
        e.preventDefault()
        setAutoPlay(!autoPlay)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isTourOpen, mapOpen, currentStep, autoPlay])

  // Klik-luar & Escape menutup peta langkah
  useEffect(() => {
    if (!mapOpen) return
    const onDown = (e: PointerEvent) => {
      if (!mapRef.current?.contains(e.target as Node)) setMapOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMapOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onEsc)
    }
  }, [mapOpen])

  if (!isTourOpen) {
    return (
      <div className="fixed right-5 bottom-5 z-40 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsTourOpen(true)}
          className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-brand-200 bg-surface/95 px-3.5 text-xs font-semibold text-brand-700 shadow-md backdrop-blur transition-all hover:border-brand-300 hover:bg-brand-50"
        >
          <Workflow {...iconProps(13)} className="text-brand-600" />
          <span>Demo Terpandu</span>
          <span className="tnum rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-800">
            {currentStep}/{DEMO_STEPS.length}
          </span>
        </button>
        {onOpenGlossary && (
          <IconButton
            label="Panduan Istilah"
            icon={HelpCircle}
            size="sm"
            className="h-9 w-9 rounded-full border border-line-subtle bg-surface/95 shadow-md backdrop-blur"
            onClick={onOpenGlossary}
          />
        )}
      </div>
    )
  }

  return (
    <aside aria-label="Modul Demo Terpandu" className="border-b border-line-subtle bg-surface/95 backdrop-blur-xs">
      {/* Satu baris ramping: identitas → posisi → kontrol. Tanpa wrap. */}
      <div className="flex h-10 items-center gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs">
            <Workflow {...iconProps(13)} />
          </span>
          <span className="shrink-0 text-2xs font-mono font-bold tracking-tight text-ink uppercase">
            Demo
          </span>

          {/* Posisi langkah — klik untuk peta lengkap per babak */}
          <div ref={mapRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMapOpen((o) => !o)}
              aria-expanded={mapOpen}
              aria-label={`Langkah ${currentStep} dari ${DEMO_STEPS.length}: ${activeStep.shortLabel}. Buka peta langkah`}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-line-subtle bg-sunken px-1.5 py-0.5 text-2xs shadow-2xs transition-colors hover:bg-hover"
            >
              <span className="tnum font-mono font-bold text-ink">{currentStep}</span>
              <span className="tnum font-mono text-ink-muted">/ {DEMO_STEPS.length}</span>
              <ChevronDown
                {...iconProps(11)}
                className={cn('text-ink-muted transition-transform duration-150', mapOpen && 'rotate-180')}
              />
            </button>
            {mapOpen && <StepMapPanel currentStep={currentStep} onJump={userJump} />}
          </div>

          <span className="h-3.5 w-px shrink-0 bg-line-subtle" aria-hidden />

          <IconButton
            label="Langkah sebelumnya"
            icon={ChevronLeft}
            size="sm"
            disabled={currentStep <= 1}
            onClick={() => userJump(currentStep - 1)}
          />

          {/* Stepper titik: satu titik per langkah, tergrup per babak */}
          <nav aria-label="Langkah demo" className="hidden shrink-0 items-center sm:flex">
            {DEMO_STEPS.map((s, i) => {
              const isCurrent = s.step === currentStep
              const isPassed = s.step < currentStep
              const actStart = actOfStep(s.step).from === s.step
              return (
                <Fragment key={s.id}>
                  {actStart && i > 0 && (
                    <span className="mx-1 h-3 w-px shrink-0 bg-line-strong/60" aria-hidden />
                  )}
                  <Tooltip
                    side="bottom"
                    content={
                      <>
                        <span className="block font-semibold">
                          {s.step} · {s.shortLabel}
                        </span>
                        <span className="block text-[10px] opacity-75">{actOfStep(s.step).label}</span>
                      </>
                    }
                  >
                    <button
                      type="button"
                      onClick={() => userJump(s.step)}
                      aria-label={`Langkah ${s.step}: ${s.shortLabel}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className="group/dot grid h-5 w-5 cursor-pointer place-items-center rounded-full"
                    >
                      <span
                        className={cn(
                          'rounded-full transition-transform duration-150 group-hover/dot:scale-125',
                          isCurrent
                            ? 'h-2.5 w-2.5 bg-brand-600 ring-[3px] ring-brand-600/20 motion-safe:animate-[pulse-soft_2.4s_ease-in-out_infinite]'
                            : isPassed
                              ? 'h-1.5 w-1.5 bg-brand-500'
                              : 'h-1.5 w-1.5 bg-line-strong group-hover/dot:bg-brand-400',
                        )}
                      />
                    </button>
                  </Tooltip>
                </Fragment>
              )
            })}
          </nav>

          <IconButton
            label="Langkah berikutnya"
            icon={ChevronRight}
            size="sm"
            disabled={currentStep >= DEMO_STEPS.length}
            onClick={() => userJump(currentStep + 1)}
          />

          {/* Label langkah aktif — terpotong rapi, tidak pernah mendorong baris */}
          <span className="hidden min-w-0 max-w-44 truncate text-xs font-semibold text-ink md:block lg:max-w-60">
            {activeStep.shortLabel}
          </span>
          {autoPlay && (
            <Badge tone="warning" size="sm" className="shrink-0 animate-pulse">
              Otomatis
            </Badge>
          )}
        </div>

        <div className="flex-1" />

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setAutoPlay(!autoPlay)}
            title={autoPlay ? 'Jeda otomatisasi' : 'Jalankan otomatis'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-2xs font-semibold shadow-2xs transition-colors cursor-pointer',
              autoPlay
                ? 'bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200'
                : 'bg-brand-600 text-white hover:bg-brand-700',
            )}
          >
            <span className="relative grid h-4 w-4 place-items-center">
              {autoPlay && (
                <svg viewBox="0 0 16 16" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
                  <circle
                    cx="8"
                    cy="8"
                    r="6.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray={RING_LEN}
                    strokeDashoffset={RING_LEN * (1 - progress)}
                    className="transition-[stroke-dashoffset] duration-100 ease-linear"
                  />
                </svg>
              )}
              {autoPlay ? <Pause {...iconProps(9)} /> : <Play {...iconProps(10)} className="translate-x-px" />}
            </span>
            <span>{autoPlay ? 'Jeda' : 'Putar'}</span>
          </button>

          <IconButton
            label="Reset ke Langkah 1"
            icon={RotateCcw}
            size="sm"
            onClick={resetDemo}
          />

          <span className="mx-0.5 h-3.5 w-px bg-line-strong" aria-hidden />

          <IconButton
            label={showDetails ? 'Tutup panduan langkah' : 'Tampilkan panduan langkah'}
            icon={Info}
            size="sm"
            className={showDetails ? 'bg-brand-50 text-brand-700' : ''}
            onClick={() => setShowDetails(!showDetails)}
          />

          {onOpenGlossary && (
            <IconButton
              label="Panduan Istilah"
              icon={HelpCircle}
              size="sm"
              onClick={onOpenGlossary}
            />
          )}

          <IconButton
            label="Sembunyikan bilah demo"
            icon={X}
            size="sm"
            onClick={() => setIsTourOpen(false)}
          />
        </div>
      </div>

      {/* Kartu Panduan Skenario (Hanya muncul jika diaktifkan via tombol Info) */}
      {showDetails && (
        <div className="border-t border-line-subtle px-4 py-3 animate-in fade-in duration-100">
          <div className="rounded-xl border border-line-subtle bg-sunken/80 p-3.5 text-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink text-sm">{activeStep.title}</span>
                <span className="font-mono text-2xs text-brand-700 bg-brand-50 border border-brand-200 px-1.5 py-0.5 rounded">
                  {activeAct.label}
                </span>
                <span className="font-mono text-2xs text-ink-muted bg-sunken border border-line-subtle px-1.5 py-0.5 rounded">
                  {activeStep.path}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-2xs text-ink-secondary">
                <UserCheck {...iconProps(13)} className="text-ink-muted" />
                <span>Simulasi Peran:</span>
                <span className="font-semibold text-ink">{activeStep.personaName}</span>
                <span className="text-ink-muted">({activeStep.personaRole})</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-2xs">
              <div className="space-y-1 rounded-lg bg-surface p-2.5 border border-line-subtle">
                <span className="font-bold text-ink-muted uppercase tracking-wider text-[10px]">Tujuan Langkah</span>
                <p className="text-ink-secondary leading-relaxed">{activeStep.goal}</p>
              </div>
              <div className="space-y-1 rounded-lg bg-surface p-2.5 border border-line-subtle">
                <span className="font-bold text-ink-muted uppercase tracking-wider text-[10px]">Tindakan di Layar</span>
                <p className="text-ink-secondary leading-relaxed">{activeStep.action}</p>
              </div>
              <div className="space-y-1 rounded-lg bg-surface p-2.5 border border-line-subtle">
                <span className="font-bold text-brand-700 uppercase tracking-wider text-[10px]">Nilai Bisnis Operasi</span>
                <p className="text-ink leading-relaxed font-semibold">{activeStep.takeaway}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}

/** Peta langkah: 9 langkah tergrup per babak, lompat langsung dari sini. */
function StepMapPanel({
  currentStep,
  onJump,
}: {
  currentStep: number
  onJump: (stepNum: number) => void
}) {
  return (
    <div
      aria-label="Peta langkah demo"
      className="pop-in absolute top-full left-0 z-40 mt-1.5 w-80 origin-top rounded-lg border border-line-subtle bg-surface p-1 shadow-lg"
    >
      <div className="max-h-[min(26rem,60vh)] overflow-y-auto">
        {DEMO_ACTS.map((act) => (
          <div key={act.id}>
            <div className="flex items-center justify-between px-2.5 pt-2 pb-1">
              <span className="text-2xs font-semibold tracking-wider text-ink-muted uppercase">
                {act.label}
              </span>
              <span className="tnum font-mono text-2xs text-ink-disabled">
                {act.from}–{act.to}
              </span>
            </div>
            {DEMO_STEPS.filter((s) => s.step >= act.from && s.step <= act.to).map((s) => {
              const isCurrent = s.step === currentStep
              const isPassed = s.step < currentStep
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onJump(s.step)}
                  title={s.goal}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors duration-75',
                    isCurrent ? 'bg-brand-50 text-ink' : 'text-ink-secondary hover:bg-hover hover:text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'tnum grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full text-[9px] font-bold',
                      isCurrent
                        ? 'bg-brand-600 text-white'
                        : isPassed
                          ? 'bg-brand-100 text-brand-800'
                          : 'border border-line-subtle bg-sunken text-ink-muted',
                    )}
                  >
                    {s.step}
                  </span>
                  <span className="flex-1 truncate">{s.shortLabel}</span>
                  {isPassed && <CheckCircle2 {...iconProps(13)} className="shrink-0 text-brand-600" />}
                  {isCurrent && <span className="shrink-0 text-2xs font-semibold text-brand-700">Aktif</span>}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center gap-2 border-t border-line-subtle px-2.5 pt-1.5 pb-1 text-2xs text-ink-muted">
        <span>Pintasan:</span>
        <span className="rounded border border-line-subtle bg-sunken px-1 font-mono">←</span>
        <span className="rounded border border-line-subtle bg-sunken px-1 font-mono">→</span>
        <span>langkah</span>
        <span className="rounded border border-line-subtle bg-sunken px-1 font-mono">Spasi</span>
        <span>putar</span>
      </div>
    </div>
  )
}
