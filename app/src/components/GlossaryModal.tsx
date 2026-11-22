import { BookOpen } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { iconProps } from '@/components/Icon'

interface GlossaryItem {
  term: string
  fullName: string
  desc: string
  example: string
}

const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Pengajuan Pemeriksaan',
    fullName: 'Pemberitahuan bahwa pekerjaan siap diperiksa',
    desc: 'Pengajuan dari pelaksana lapangan kepada pengawas untuk memeriksa kesiapan pekerjaan fisik sebelum tahap berikutnya dikerjakan.',
    example: 'Contoh: INSP-NW-2026-0142 untuk pemeriksaan pembesian balok & pelat Unit A-05 sebelum cor.',
  },
  {
    term: 'Checklist Pemeriksaan',
    fullName: 'Daftar acuan pengecekan per jenis pekerjaan',
    desc: 'Daftar butir pemeriksaan (dimensi, pemasangan, kebersihan) yang menjadi acuan pengecekan lapangan untuk setiap jenis pekerjaan.',
    example: 'Contoh: Checklist Struktur Beton Item 4.2 (diameter besi D13/D10, selimut beton 25 mm).',
  },
  {
    term: 'Temuan Pekerjaan / Punch List',
    fullName: 'Catatan pekerjaan yang perlu diperbaiki',
    desc: 'Catatan pekerjaan yang belum rapi, cacat minor (punch list), atau tidak sesuai gambar kerja dan harus diperbaiki.',
    example: 'Contoh: F-NW-021 mengenai selimut beton balok B2 Unit A-05 terukur 20 mm (spesifikasi 25 mm).',
  },
  {
    term: 'Tindak Lanjut Perbaikan',
    fullName: 'Pekerjaan perbaikan oleh penanggung jawab',
    desc: 'Langkah nyata yang dikerjakan tim lapangan untuk memperbaiki temuan, dilengkapi dokumentasi foto hasil perbaikan.',
    example: 'Contoh: TL-021-1 berupa penggantian dan pemasangan ulang spacer beton 25 mm tiap jarak 60 cm.',
  },
  {
    term: 'Verifikasi Perbaikan',
    fullName: 'Pengecekan ulang hasil perbaikan di lokasi',
    desc: 'Pengecekan ulang langsung di lokasi oleh pengawas untuk memastikan hasil perbaikan telah sesuai sebelum pekerjaan dilanjutkan.',
    example: 'Contoh: Pengawas memeriksa langsung spacer 25 mm di balok B2 Unit A-05 dan menyatakan sesuai.',
  },
  {
    term: 'Tahap Kunci / Menunggu Persetujuan',
    fullName: 'Pekerjaan yang menunggu persetujuan sebelum lanjut',
    desc: 'Tahap pekerjaan penting (mis. pengecoran beton) yang baru berjalan setelah hasil pemeriksaan dan seluruh perbaikan selesai diverifikasi.',
    example: 'Contoh: TAHAP-NW-02 persetujuan cor pelat & balok Unit A-05 menunggu verifikasi selimut beton.',
  },
  {
    term: 'Hasil Pemeriksaan',
    fullName: 'Keputusan hasil pengecekan lapangan',
    desc: 'Keputusan objektif hasil evaluasi checklist di lapangan: Sesuai, Perlu Perbaikan, Perlu Klarifikasi, atau Belum Diperiksa.',
    example: 'Contoh: Hasil pemeriksaan balok B2 dinyatakan "Perlu Perbaikan" sebelum diganti spacer standar.',
  },
]

export function GlossaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <div className="flex items-center gap-2">
          <BookOpen {...iconProps(20)} className="text-brand-600" />
          <span>Panduan Istilah Operasional Proyek</span>
        </div>
      }
      description="Glosarium istilah operasional konstruksi untuk pemantauan lapangan, pemeriksaan pekerjaan, dan tindak lanjut perbaikan."
      footer={
        <Button variant="secondary" onClick={onClose}>
          Tutup Panduan
        </Button>
      }
    >
      <div className="space-y-4 py-2">
        <div className="rounded-lg border border-brand-200 bg-brand-50/60 p-3 text-xs text-brand-900">
          <p className="font-semibold">Alur Kerja Lapangan:</p>
          <p className="mt-1 leading-relaxed text-brand-800">
            Sistem menghubungkan pelaporan progres harian, pengajuan pemeriksaan, pencatatan temuan/punch list, dan verifikasi perbaikan dalam satu alur terpadu — dengan istilah yang akrab bagi tim proyek sehari-hari.
          </p>
        </div>

        <div className="divide-y divide-line-subtle rounded-lg border border-line-subtle">
          {GLOSSARY_ITEMS.map((item) => (
            <div key={item.term} className="p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-ink">{item.term}</span>
                <span className="text-2xs text-ink-muted">{item.fullName}</span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
              <p className="text-2xs font-medium text-ink-muted bg-sunken rounded px-2 py-1 mt-1">
                {item.example}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  )
}
