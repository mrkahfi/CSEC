import { type RoleId } from '@/components/status'

/** Babak naratif tour: 9 langkah tidak datar, mengalir sebagai satu cerita. */
export interface DemoActDef {
  id: string
  label: string
  from: number
  to: number
}

export const DEMO_ACTS: DemoActDef[] = [
  { id: 'gambaran', label: 'Gambaran Operasional', from: 1, to: 2 },
  { id: 'siklus', label: 'Siklus Pemeriksaan', from: 3, to: 6 },
  { id: 'persetujuan', label: 'Persetujuan & Penyelesaian', from: 7, to: 9 },
]

/** Babak tempat sebuah langkah berada. */
export function actOfStep(stepNum: number): DemoActDef {
  return DEMO_ACTS.find((a) => stepNum >= a.from && stepNum <= a.to) ?? DEMO_ACTS[0]
}

export interface DemoStepDef {
  step: number
  id: string
  title: string
  shortLabel: string
  role: RoleId
  path: string
  personaName: string
  personaRole: string
  goal: string
  action: string
  takeaway: string
}

export const DEMO_STEPS: DemoStepDef[] = [
  {
    step: 1,
    id: 'ringkasan-awal',
    title: 'Tinjauan Operasional Multi-Proyek',
    shortLabel: 'Portofolio Proyek',
    role: 'project_manager',
    path: '/dashboard',
    personaName: 'Rizky Hidayat',
    personaRole: 'Project Manager / Manajer Operasional',
    goal: 'Memantau progres proyek, status unit pengerjaan, dan pekerjaan yang memerlukan tindak lanjut.',
    action: 'Melihat progres Cluster Nawasena 24 Unit (54% vs 58%), 1 pengajuan pemeriksaan menunggu verifikasi, dan temuan perbaikan pada Unit A-05.',
    takeaway: 'Pemilik proyek dan manajemen mendapatkan kontrol operasional lintas proyek dan blok unit dalam satu layar.',
  },
  {
    step: 2,
    id: 'proyek-nawasena',
    title: 'Operasional Cluster Nawasena — 24 Unit',
    shortLabel: 'Cluster Nawasena',
    role: 'project_manager',
    path: '/dashboard/proyek/naw',
    personaName: 'Rizky Hidayat',
    personaRole: 'Project Manager',
    goal: 'Memeriksa progres per unit (Blok A, B, C), tahapan konstruksi, dan status unit pengerjaan.',
    action: 'Melihat matriks unit: Unit A-05 sedang tahap struktur beton dengan catatan perbaikan selimut beton balok B2 yang menahan pengecoran.',
    takeaway: 'Transparansi detail hingga level blok dan nomor unit rumah mempermudah koordinasi mandor dan pelaksana.',
  },
  {
    step: 3,
    id: 'inspeksi-pengajuan',
    title: 'Pengajuan Pemeriksaan: Unit A-05',
    shortLabel: 'Ajukan Pemeriksaan',
    role: 'site_engineer',
    path: '/dashboard/inspeksi/insp-nw-0142',
    personaName: 'Andi Pratama',
    personaRole: 'Site Engineer / Pelaksana',
    goal: 'Mengecek kelengkapan pengajuan pemeriksaan pembesian balok & pelat Unit A-05 sebelum cor.',
    action: 'Memeriksa checklist acuan kerja (diameter besi D13/D10, cover 25 mm) dan referensi gambar kerja STR-A05.',
    takeaway: 'Pengajuan pemeriksaan lapangan terikat jelas pada gambar kerja, nomor unit, dan checklist acuan.',
  },
  {
    step: 4,
    id: 'qc-koreksi',
    title: 'Pemeriksaan Lapangan: Perlu Perbaikan',
    shortLabel: 'Hasil Checklist',
    role: 'qc_inspector',
    path: '/dashboard/inspeksi/insp-nw-0142',
    personaName: 'Rina Maharani',
    personaRole: 'Pengawas Kualitas',
    goal: 'Mencatat hasil pemeriksaan fisik lapangan menggunakan checklist acuan.',
    action: 'Pengawas mencatat hasil "Perlu Perbaikan" karena selimut beton balok B2 terukur 20 mm (kurang dari standar 25 mm).',
    takeaway: 'Hasil pemeriksaan dicatat objektif: Sesuai, Perlu Perbaikan, atau Perlu Klarifikasi beserta foto bukti temuan.',
  },
  {
    step: 5,
    id: 'se-bukti',
    title: 'Dokumentasi & Bukti Tindak Lanjut Perbaikan',
    shortLabel: 'Bukti Perbaikan',
    role: 'site_engineer',
    path: '/dashboard/temuan/f-nw-021',
    personaName: 'Andi Pratama',
    personaRole: 'Site Engineer / Pelaksana',
    goal: 'Menyampaikan dokumentasi perbaikan fisik setelah spacer beton standar dipasang mandor.',
    action: 'Pelaksana mengunggah 8 foto pemasangan spacer 25 mm pada balok B2 Unit A-05 dan mengajukan verifikasi perbaikan.',
    takeaway: 'Tindak lanjut perbaikan terdokumentasi rapi dengan bukti foto sebelum diverifikasi pengawas.',
  },
  {
    step: 6,
    id: 'qc-terima',
    title: 'Verifikasi Hasil Perbaikan di Lapangan',
    shortLabel: 'Verifikasi Perbaikan',
    role: 'qc_inspector',
    path: '/dashboard/inspeksi/insp-nw-0142',
    personaName: 'Rina Maharani',
    personaRole: 'Pengawas Kualitas',
    goal: 'Memverifikasi perbaikan fisik lapangan dan memastikan kriteria checklist terpenuhi.',
    action: 'Pengawas memeriksa spacer 25 mm di lokasi Unit A-05 dan mencatat hasil verifikasi "Sesuai".',
    takeaway: 'Pekerjaan dinyatakan sesuai berdasarkan verifikasi fisik nyata di lapangan, bukan sekadar janji lisan.',
  },
  {
    step: 7,
    id: 'sm-persetujuan',
    title: 'Pengecekan Sebelum Menyetujui Pengecoran',
    shortLabel: 'Cek Syarat Cor',
    role: 'quality_manager',
    path: '/dashboard/proyek/naw?titik=tahap-ar-02',
    personaName: 'Rizky Hidayat',
    personaRole: 'Site Manager',
    goal: 'Memastikan seluruh checklist pemeriksaan dan catatan perbaikan selesai sebelum menyetujui pengecoran.',
    action: 'Meninjau syarat lanjutan TAHAP-NW-02: hasil pemeriksaan balok Unit A-05 telah diverifikasi dan tidak ada temuan terbuka.',
    takeaway: 'Persetujuan pengecoran terkontrol rapi — pekerjaan lanjutan tidak berjalan sebelum perbaikan selesai.',
  },
  {
    step: 8,
    id: 'sm-rilis',
    title: 'Catat Persetujuan Lanjut Cor',
    shortLabel: 'Persetujuan Cor',
    role: 'quality_manager',
    path: '/dashboard/inspeksi/insp-nw-0142',
    personaName: 'Rizky Hidayat',
    personaRole: 'Site Manager',
    goal: 'Mencatat persetujuan pengecoran balok & pelat lantai 2 Unit A-05.',
    action: 'Rizky mencatat persetujuan lanjutan cor pada tahap kunci TAHAP-NW-02 beserta catatannya.',
    takeaway: 'Riwayat persetujuan terekam lengkap dan dapat ditunjukkan saat laporan progres ke developer atau pemilik.',
  },
  {
    step: 9,
    id: 'pm-selesai',
    title: 'Pekerjaan Selesai & Lanjut Tahap Berikutnya',
    shortLabel: 'Siap Cor & Progres',
    role: 'project_manager',
    path: '/dashboard',
    personaName: 'Rizky Hidayat',
    personaRole: 'Project Manager',
    goal: 'Melihat pembaruan status unit dan kelancaran pekerjaan proyek.',
    action: 'Kembali ke ringkasan: Unit A-05 siap dicor, progres pengerjaan berjalan lancar, dan temuan perbaikan telah terselesaikan.',
    takeaway: 'Kontrol penuh atas multi-proyek, unit pengerjaan, pemeriksaan kualitas, dan tindak lanjut perbaikan dalam satu alur terpadu.',
  },
]
