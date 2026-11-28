import { NavLink } from 'react-router-dom'
import { CircleHelp, RotateCcw, Lock, Workflow } from 'lucide-react'
import { DEMO_STEPS } from '@/demo/demoSteps'
import { cn } from '@/lib/cn'
import { Logo } from '@/layout/Logo'
import { NAV } from '@/layout/nav'
import { useDemo } from '@/demo/DemoContext'
import { useToast } from '@/components/ui/Toast'
import { Tooltip } from '@/components/ui/Tooltip'
import { iconProps } from '@/components/Icon'
import { ACTION_ITEMS, FINDINGS, INSPECTIONS } from '@/demo/data'
import { useMemo } from 'react'

/** Hitungan nav hidup dari data seed (konsisten dengan register). */
function useNavCounts() {
  const { role } = useDemo()
  return useMemo(() => {
    const inspeksi = INSPECTIONS.filter(
      (i) => i.projectId !== 'bl' && !['accepted', 'withdrawn', 'cancelled'].includes(i.status),
    ).length
    const temuan = FINDINGS.filter((f) => !['closed', 'superseded', 'cancelled'].includes(f.status)).length
    const tindakan = ACTION_ITEMS.filter((a) => a.visibleTo.includes(role)).length
    return { inspeksi, temuan, tindakan }
  }, [role])
}

export function Sidebar({
  onNavigate,
  onOpenGlossary,
}: {
  onNavigate?: () => void
  onOpenGlossary?: () => void
}) {
  const { resetDemo, isTourOpen, setIsTourOpen, currentStep } = useDemo()
  const toast = useToast()
  const counts = useNavCounts()

  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-line-subtle bg-surface">
      {/* Identitas produk: setinggi topbar agar kedua sisi header sejajar */}
      <div className="flex h-16 shrink-0 items-center gap-3 px-5">
        <Logo size={32} />
        <div className="min-w-0">
          <p className="text-lg leading-6 font-semibold tracking-tight text-ink">SiteOps</p>
          <p className="text-xs leading-4 text-ink-muted">Dashboard Operasional Proyek</p>
        </div>
      </div>

      {/* Navigasi primer */}
      <nav aria-label="Navigasi utama" className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
        {NAV.map((section) => (
          <div key={section.label} className="mb-3">
            <p className="px-2 pt-2 pb-1 text-2xs font-semibold tracking-wider text-ink-disabled uppercase">
              {section.label}
            </p>
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.exact}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-2.5 rounded-md px-2 py-[7px] text-sm font-medium',
                        'transition-colors duration-75',
                        isActive
                          ? 'bg-selected text-brand-700'
                          : 'text-ink-secondary hover:bg-hover hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          {...iconProps(17)}
                          className={cn(
                            'shrink-0 transition-colors',
                            isActive ? 'text-brand-600' : 'text-ink-muted group-hover:text-ink-secondary',
                          )}
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.tag === 'otoritas' && (
                          <Tooltip content="Hanya peran berwenang">
                            <Lock {...iconProps(12)} className="shrink-0 text-ink-disabled" />
                          </Tooltip>
                        )}
                        {item.countKey && (
                          <span
                            className={cn(
                              'tnum rounded-full px-1.5 text-2xs leading-4 font-medium tabular-nums',
                              isActive ? 'bg-brand-100 text-brand-800' : 'bg-sunken text-ink-muted',
                            )}
                          >
                            {counts[item.countKey]}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Utilitas bawah */}
      <div className="border-t border-line-subtle p-3 space-y-0.5">
        <button
          type="button"
          onClick={() => setIsTourOpen(!isTourOpen)}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-[7px] text-sm font-medium transition-colors',
            isTourOpen ? 'bg-brand-50 text-brand-700' : 'text-ink-secondary hover:bg-hover hover:text-ink',
          )}
        >
          <span className="flex items-center gap-2.5">
            <Workflow {...iconProps(16)} className={isTourOpen ? 'text-brand-600' : 'text-ink-muted'} />
            Demo Terpandu
          </span>
          <span className="tnum rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-800">
            {currentStep}/{DEMO_STEPS.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            resetDemo()
            toast({ tone: 'info', title: 'Skenario demo direset', description: 'Semua status simulasi kembali ke titik awal.' })
          }}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-[7px] text-sm font-medium text-ink-secondary transition-colors hover:bg-hover hover:text-ink"
        >
          <RotateCcw {...iconProps(16)} className="text-ink-muted" />
          Reset Skenario Demo
        </button>
        <button
          type="button"
          onClick={() => {
            if (onOpenGlossary) {
              onOpenGlossary()
            } else {
              toast({ tone: 'info', title: 'Panduan Istilah', description: 'Panduan istilah operasional proyek.' })
            }
          }}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-[7px] text-sm font-medium text-ink-secondary transition-colors hover:bg-hover hover:text-ink"
        >
          <CircleHelp {...iconProps(16)} className="text-ink-muted" />
          Panduan Istilah
        </button>
      </div>
    </div>
  )
}
