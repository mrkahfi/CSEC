import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '../..')
const APP_DIR = path.resolve(__dirname, '..')
const SHOTS_ROOT = path.resolve(ROOT_DIR, 'screenshots')
const SHOTS_APP = path.resolve(__dirname, 'shots')

// Pastikan direktori output tersedia
fs.mkdirSync(SHOTS_ROOT, { recursive: true })
fs.mkdirSync(SHOTS_APP, { recursive: true })

let previewServer = null
const PORT = 4173
const BASE = process.env.BASE_URL ?? `http://localhost:${PORT}`

// Cek apakah server sudah aktif di port
async function isPortOpen(port) {
  try {
    const res = await fetch(`http://localhost:${port}/`)
    return res.ok || res.status === 404
  } catch {
    return false
  }
}

if (!process.env.BASE_URL && !(await isPortOpen(PORT))) {
  console.log(`Menjalankan vite preview di port ${PORT}...`)
  previewServer = await preview({ root: APP_DIR, preview: { port: PORT } })
  console.log(`Vite preview berjalan di ${BASE}`)
} else {
  console.log(`Menggunakan server yang sudah berjalan di ${BASE}`)
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })

// Helper simpan ke kedua direktori: screenshots/ dan app/scripts/shots/
async function saveScreenshot(page, filename, options = {}) {
  const p1 = path.join(SHOTS_ROOT, filename)
  const p2 = path.join(SHOTS_APP, filename)
  await page.screenshot({ path: p1, ...options })
  fs.copyFileSync(p1, p2)
}

const errors = []
function attachErrorHandlers(page, label) {
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const text = m.text()
      // Ignore normal 404 image load or expected demo test logs
      console.warn(`[console error] [${label}]`, text.slice(0, 200))
      errors.push({ label, type: 'console', message: text })
    }
  })
  page.on('pageerror', (e) => {
    console.error(`[pageerror] [${label}]`, String(e).slice(0, 300))
    errors.push({ label, type: 'pageerror', message: String(e) })
  })
}

const capturedList = []

console.log('--- 1. PORTAL & DESKTOP DASHBOARD ---')

const desktopContext = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
})

const deskPage = await desktopContext.newPage()
attachErrorHandlers(deskPage, 'Desktop Dashboard')

const DASHBOARD_SCREENS = [
  {
    file: '01-portal-launcher.png',
    route: '/',
    title: 'Portal Launcher & Hub Demo',
    desc: 'Halaman pembuka untuk memilih modul Web Dashboard atau Mobile Field App beserta profil peran demo.',
  },
  {
    file: '02-dashboard-ringkasan-overview.png',
    route: '/dashboard',
    title: 'Ringkasan Eksekutif (Dashboard)',
    desc: 'Tinjauan KPI operasional, status proyek, radar risiko, dan daftar tindakan prioritas hari ini.',
  },
  {
    file: '03-dashboard-ringkasan-scrolled-metrics.png',
    route: '/dashboard',
    title: 'Ringkasan Eksekutif (Bagian Bawah)',
    scrollBottom: true,
    desc: 'Visualisasi unit berisiko, matriks sebaran kendala mutu, dan grafik pemenuhan target berkala.',
  },
  {
    file: '04-dashboard-proyek-daftar.png',
    route: '/dashboard/proyek',
    title: 'Daftar Portofolio Proyek',
    desc: 'Katalog proyek aktif (Nirwana Asri Wood, Ruko Paramount, Graha Melati) dan proyek arsip.',
  },
  {
    file: '05-dashboard-proyek-detail-nirwana-ringkasan.png',
    route: '/dashboard/proyek/naw',
    title: 'Detail Proyek Nirwana Asri (Ringkasan)',
    desc: 'Profil proyek NAW, status unit, kurva progres, dan ringkasan pemeriksaan/temuan per unit.',
  },
  {
    file: '06-dashboard-proyek-detail-nirwana-inspeksi.png',
    route: '/dashboard/proyek/naw?tab=inspeksi',
    title: 'Detail Proyek Nirwana Asri (Tab Pemeriksaan)',
    desc: 'Daftar seluruh permohonan dan hasil pemeriksaan pada proyek Nirwana Asri Wood.',
  },
  {
    file: '07-dashboard-proyek-detail-nirwana-temuan.png',
    route: '/dashboard/proyek/naw?tab=temuan',
    title: 'Detail Proyek Nirwana Asri (Tab Temuan & Defect)',
    desc: 'Daftar kendala mutu dan ketidaksesuaian spesifikasi yang tercatat pada proyek NAW.',
  },
  {
    file: '08-dashboard-proyek-detail-nirwana-titik-kendali.png',
    route: '/dashboard/proyek/naw?tab=titik',
    title: 'Detail Proyek Nirwana Asri (Titik Kendali Mutu)',
    desc: 'Matriks tahap kunci penentu izin lanjut (Hold Point) dan prasyarat keselamatan struktur.',
  },
  {
    file: '09-dashboard-proyek-detail-nirwana-titik-terpilih.png',
    route: '/dashboard/proyek/naw?titik=tahap-ar-02',
    title: 'Detail Proyek Nirwana Asri (Titik Kendali Terpilih)',
    desc: 'Detail prasyarat persetujuan rilis lanjutan tahap pengecoran balok dan pelat lantai 2.',
  },
  {
    file: '10-dashboard-proyek-detail-nirwana-aktivitas.png',
    route: '/dashboard/proyek/naw?tab=aktivitas',
    title: 'Detail Proyek Nirwana Asri (Log Aktivitas)',
    desc: 'Jejak rekam kronologis seluruh input dan keputusan lapangan pada proyek Nirwana Asri Wood.',
  },
  {
    file: '11-dashboard-proyek-detail-arsip-bukit-lestari.png',
    route: '/dashboard/proyek/bl',
    title: 'Detail Proyek Arsip (Bukit Lestari)',
    desc: 'Tampilan riwayat proyek yang telah selesai 100% dan masuk arsip operasional.',
  },
  {
    file: '12-dashboard-inspeksi-register-semua.png',
    route: '/dashboard/inspeksi',
    title: 'Register Seluruh Pemeriksaan',
    desc: 'Tabel sentral permohonan pemeriksaan mutu dengan filter disiplin, status izin, dan unit.',
  },
  {
    file: '13-dashboard-inspeksi-register-menunggu-review.png',
    route: '/dashboard/inspeksi?set=review',
    title: 'Pemeriksaan Menunggu Persetujuan',
    desc: 'Filter cepat permohonan pemeriksaan yang siap diperiksa atau membutuhkan sign-off penanggung jawab.',
  },
  {
    file: '14-dashboard-inspeksi-detail-balok-pelat-nw0142.png',
    route: '/dashboard/inspeksi/insp-nw-0142',
    title: 'Detail Pemeriksaan Balok & Pelat (INSP-NW-0142)',
    desc: 'Lembar periksa pembesian balok & pelat Unit A-05 Lantai 2 dengan bukti foto dan keputusan evaluasi.',
  },
  {
    file: '15-dashboard-inspeksi-detail-pengecoran-kolom-rko0088.png',
    route: '/dashboard/inspeksi/insp-rko-0088',
    title: 'Detail Pemeriksaan Pengecoran Kolom (INSP-RKO-0088)',
    desc: 'Hasil pemeriksaan pengecoran kolom lantai 1 pada proyek Ruko Paramount.',
  },
  {
    file: '16-dashboard-inspeksi-detail-pasangan-bata-gml0027.png',
    route: '/dashboard/inspeksi/insp-gml-0027',
    title: 'Detail Pemeriksaan Pasangan Bata (INSP-GML-0027)',
    desc: 'Pemeriksaan pekerjaan arsitektur pasangan dinding bata ringan pada proyek Graha Melati.',
  },
  {
    file: '17-dashboard-temuan-register.png',
    route: '/dashboard/temuan',
    title: 'Register Temuan & Ketidaksesuaian',
    desc: 'Daftar komprehensif cacat mutu, usia temuan (SLA), kontraktor penanggung jawab, dan progres perbaikan.',
  },
  {
    file: '18-dashboard-temuan-detail-selimut-beton-nw021.png',
    route: '/dashboard/temuan/f-nw-021',
    title: 'Detail Temuan Mutu (F-NW-021)',
    desc: 'Detail temuan selimut beton kurang pada Balok B2 As 3-4 beserta bukti foto awal dan alur penanganan.',
  },
  {
    file: '19-dashboard-kotak-tindakan.png',
    route: '/dashboard/tindakan',
    title: 'Kotak Tindakan (Action Inbox)',
    desc: 'Pusat tugas yang memerlukan tindakan langsung dari pengguna berdasarkan peran yang aktif.',
  },
  {
    file: '20-dashboard-aktivitas-audit-log.png',
    route: '/dashboard/aktivitas',
    title: 'Log Aktivitas & Jejak Audit',
    desc: 'Catatan rekam jejak sistem untuk akuntabilitas operasional dari permohonan hingga persetujuan rilis.',
  },
  {
    file: '21-dashboard-laporan-dan-ekspor.png',
    route: '/dashboard/laporan',
    title: 'Laporan & Ekspor Dokumen',
    desc: 'Pusat unduhan dan kompilasi laporan berkala, rekapitulasi mutu mingguan, dan berita acara.',
  },
  {
    file: '22-dashboard-pengaturan-sistem.png',
    route: '/dashboard/pengaturan',
    title: 'Pengaturan Sistem & Demo',
    desc: 'Konfigurasi toleransi mutu, manajemen peran tim proyek, integrasi data, dan reset skenario demo.',
  },
  {
    file: '23-dashboard-halaman-404-not-found.png',
    route: '/dashboard/tidak-ada',
    title: 'Halaman 404 (Tidak Ditemukan)',
    desc: 'Tampilan ramah pengguna saat rute URL yang dimasukkan tidak terdaftar.',
  },
]

for (const s of DASHBOARD_SCREENS) {
  await deskPage.goto(`${BASE}/#${s.route}`, { waitUntil: 'networkidle' })
  await deskPage.waitForTimeout(900)
  if (s.scrollBottom) {
    await deskPage.evaluate(() => document.querySelector('main')?.scrollTo(0, 999999))
    await deskPage.waitForTimeout(300)
  }
  await saveScreenshot(deskPage, s.file)
  console.log(`✓ ${s.file}`)
  capturedList.push({ file: s.file, title: s.title, desc: s.desc, module: 'Web Dashboard' })
}

console.log('--- 2. DASHBOARD MODALS & INTERACTIVE STATES ---')

// 24. Command Palette (⌘K)
await deskPage.goto(`${BASE}/#/dashboard`, { waitUntil: 'networkidle' })
await deskPage.waitForTimeout(800)
await deskPage.keyboard.press('Meta+k')
await deskPage.waitForTimeout(250)
await deskPage.keyboard.type('INSP')
await deskPage.waitForTimeout(350)
await saveScreenshot(deskPage, '24-dashboard-modal-pencarian-global-palette.png')
console.log('✓ 24-dashboard-modal-pencarian-global-palette.png')
capturedList.push({
  file: '24-dashboard-modal-pencarian-global-palette.png',
  title: 'Palet Pencarian Cepat Global (⌘K)',
  desc: 'Navigasi instan dengan keyboard untuk melompat langsung ke proyek, nomor pemeriksaan, atau nomor temuan.',
  module: 'Web Dashboard (Modal)',
})
await deskPage.keyboard.press('Escape')
await deskPage.waitForTimeout(200)

// 25. Notifikasi Popover
const notifBtn = deskPage.getByRole('button', { name: /Notifikasi demo/ })
if (await notifBtn.isVisible()) {
  await notifBtn.click()
  await deskPage.waitForTimeout(300)
  await saveScreenshot(deskPage, '25-dashboard-popover-notifikasi-sistem.png')
  console.log('✓ 25-dashboard-popover-notifikasi-sistem.png')
  capturedList.push({
    file: '25-dashboard-popover-notifikasi-sistem.png',
    title: 'Laci Notifikasi Sistem',
    desc: 'Panel popover pemberitahuan terbaru permohonan inspeksi baru dan eskalasi temuan mutu.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 26. Inspeksi dilihat oleh Peran Pengawas Kualitas (QC)
await deskPage.getByRole('button', { name: 'Menu pengguna dan ganti peran demo' }).click()
await deskPage.waitForTimeout(200)
await deskPage.getByRole('menuitem', { name: /Pengawas Kualitas/ }).click()
await deskPage.waitForTimeout(500)
await deskPage.goto(`${BASE}/#/dashboard/inspeksi/insp-nw-0142`, { waitUntil: 'networkidle' })
await deskPage.waitForTimeout(900)
await saveScreenshot(deskPage, '26-dashboard-inspeksi-peran-pengawas-qc.png')
console.log('✓ 26-dashboard-inspeksi-peran-pengawas-qc.png')
capturedList.push({
  file: '26-dashboard-inspeksi-peran-pengawas-qc.png',
  title: 'Detail Pemeriksaan (Tampilan Peran Pengawas QC)',
  desc: 'Tampilan lembar evaluasi saat login sebagai Pengawas Kualitas dengan tombol aksi keputusan mutu aktif.',
  module: 'Web Dashboard (Peran)',
})

// 27. Dialog Keputusan QC
const rejectBtn = deskPage.getByRole('button', { name: /Perlu Perbaikan/ })
if (await rejectBtn.isVisible()) {
  await rejectBtn.click()
  await deskPage.waitForTimeout(350)
  await saveScreenshot(deskPage, '27-dashboard-modal-keputusan-pemeriksaan-qc.png')
  console.log('✓ 27-dashboard-modal-keputusan-pemeriksaan-qc.png')
  capturedList.push({
    file: '27-dashboard-modal-keputusan-pemeriksaan-qc.png',
    title: 'Modal Dialog Keputusan Pemeriksaan Mutu',
    desc: 'Formulir pencatatan hasil verifikasi lapangan, catatan perbaikan wajib, dan status kelulusan.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 28. Dialog Persetujuan Rilis (Site Manager)
await deskPage.getByRole('button', { name: 'Menu pengguna dan ganti peran demo' }).click()
await deskPage.waitForTimeout(200)
await deskPage.getByRole('menuitem', { name: /Site Manager/ }).click()
await deskPage.waitForTimeout(500)
await deskPage.goto(`${BASE}/#/dashboard/inspeksi/insp-nw-0142`, { waitUntil: 'networkidle' })
await deskPage.waitForTimeout(900)
const approveBtn = deskPage.getByRole('button', { name: /Catat Persetujuan/ })
if (await approveBtn.isVisible()) {
  await approveBtn.click()
  await deskPage.waitForTimeout(350)
  await saveScreenshot(deskPage, '28-dashboard-modal-persetujuan-rilis-lanjutan.png')
  console.log('✓ 28-dashboard-modal-persetujuan-rilis-lanjutan.png')
  capturedList.push({
    file: '28-dashboard-modal-persetujuan-rilis-lanjutan.png',
    title: 'Modal Dialog Persetujuan Rilis Tahap Lanjutan',
    desc: 'Otorisasi formal Site Manager untuk membuka izin pekerjaan berikutnya setelah syarat mutu terpenuhi.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 29. Evidence Viewer Modal (Peninjau Bukti Foto)
await deskPage.goto(`${BASE}/#/dashboard/inspeksi/insp-nw-0142`, { waitUntil: 'networkidle' })
await deskPage.waitForTimeout(800)
const evidenceFig = deskPage.locator('figure').first()
if (await evidenceFig.isVisible()) {
  await evidenceFig.click()
  await deskPage.waitForTimeout(400)
  await saveScreenshot(deskPage, '29-dashboard-modal-viewer-bukti-foto.png')
  console.log('✓ 29-dashboard-modal-viewer-bukti-foto.png')
  capturedList.push({
    file: '29-dashboard-modal-viewer-bukti-foto.png',
    title: 'Modal Peninjau Bukti & Lampiran Teknis',
    desc: 'Pratinjau resolusi tinggi untuk dokumentasi foto pembesian, slump test beton, dan lampiran berita acara.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 30. Modal Detail Unit
await deskPage.goto(`${BASE}/#/dashboard/proyek/naw`, { waitUntil: 'networkidle' })
await deskPage.waitForTimeout(900)
const unitBtn = deskPage.locator('button:has-text("A-05")').first()
if (await unitBtn.isVisible()) {
  await unitBtn.click()
  await deskPage.waitForTimeout(350)
  await saveScreenshot(deskPage, '30-dashboard-modal-detail-unit.png')
  console.log('✓ 30-dashboard-modal-detail-unit.png')
  capturedList.push({
    file: '30-dashboard-modal-detail-unit.png',
    title: 'Modal Kartu Detail Riwayat Unit (Unit A-05)',
    desc: 'Rekapitulasi komprehensif progres fisik, riwayat inspeksi, dan daftar temuan khusus untuk unit tertentu.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 31. Modal Kamus Istilah Proyek
const glossaryBtn = deskPage.getByRole('button', { name: /Panduan Istilah/ }).first()
if (await glossaryBtn.isVisible()) {
  await glossaryBtn.click()
  await deskPage.waitForTimeout(350)
  await saveScreenshot(deskPage, '31-dashboard-modal-kamus-istilah-proyek.png')
  console.log('✓ 31-dashboard-modal-kamus-istilah-proyek.png')
  capturedList.push({
    file: '31-dashboard-modal-kamus-istilah-proyek.png',
    title: 'Modal Panduan Istilah & Konvensi Proyek',
    desc: 'Glosarium istilah operasional lapangan praktis yang disesuaikan untuk standar kontraktor Indonesia.',
    module: 'Web Dashboard (Modal)',
  })
  await deskPage.keyboard.press('Escape')
  await deskPage.waitForTimeout(200)
}

// 32. Tablet Responsive View (834x1112)
const tabletContext = await browser.newContext({
  viewport: { width: 834, height: 1112 },
  deviceScaleFactor: 2,
})
const tabletPage = await tabletContext.newPage()
attachErrorHandlers(tabletPage, 'Tablet View')
await tabletPage.goto(`${BASE}/#/dashboard/inspeksi/insp-nw-0142`, { waitUntil: 'networkidle' })
await tabletPage.waitForTimeout(900)
await saveScreenshot(tabletPage, '32-dashboard-tablet-responsive-view.png')
console.log('✓ 32-dashboard-tablet-responsive-view.png')
capturedList.push({
  file: '32-dashboard-tablet-responsive-view.png',
  title: 'Tampilan Responsif Tablet (iPad Viewport)',
  desc: 'Adaptasi tata letak Dashboard pada layar tablet untuk kemudahan pengawas di pos lapangan.',
  module: 'Web Dashboard (Responsif)',
})
await tabletContext.close()
await desktopContext.close()

console.log('--- 3. FIELD OPERATIONS APP (MOBILE VIEWPORT) ---')

async function shootMobile(filename, route, meta, { persona = 'engineer', project = 'aru' } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 414, height: 896 },
    deviceScaleFactor: 2,
  })
  await ctx.addInitScript(([p, pr]) => {
    localStorage.setItem('csec-field-persona', p)
    localStorage.setItem('csec-field-project', pr)
  }, [persona, project])
  const page = await ctx.newPage()
  attachErrorHandlers(page, `Field [${filename}]`)
  await page.goto(`${BASE}/#${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(750)
  await saveScreenshot(page, filename)
  console.log(`✓ ${filename}`)
  capturedList.push({
    file: filename,
    title: meta.title,
    desc: meta.desc,
    module: `Mobile Field (${persona === 'qc' ? 'Pengawas QC' : 'Site Engineer'})`,
  })
  await ctx.close()
}

// 33 - 34: General & Onboarding
await shootMobile('33-field-splash-screen.png', '/field', {
  title: 'Splash Screen Aplikasi Lapangan',
  desc: 'Layar sambutan awal aplikasi mobile lapangan CSEC SiteOps.',
})

await shootMobile('34-field-pilih-peran-persona.png', '/field/mulai', {
  title: 'Pemilih Peran Lapangan (Persona Switcher)',
  desc: 'Pilihan masuk sebagai Pelaksana Lapangan (Site Engineer) atau Pengawas Kualitas (QC Inspector).',
})

// 35 - 57: Site Engineer Persona (Andi Pratama)
const ENGINEER_SCREENS = [
  {
    file: '35-field-engineer-beranda.png',
    route: '/field/home',
    title: 'Beranda Pelaksana Lapangan',
    desc: 'Ringkasan cuaca, progres hari ini, pintasan buat laporan harian, dan antrean pekerjaan aktif.',
  },
  {
    file: '36-field-engineer-pilih-proyek.png',
    route: '/field/proyek',
    title: 'Pemilih Proyek Lapangan',
    desc: 'Daftar penugasan proyek yang dapat dialihkan langsung oleh pengawas di lapangan.',
  },
  {
    file: '37-field-engineer-ringkasan-proyek-aruna.png',
    route: '/field/proyek/aru',
    title: 'Ringkasan Proyek Lapangan (Aruna Hills)',
    desc: 'Statistik realisasi fisik proyek, jumlah tenaga kerja aktif, dan status cuaca di lokasi Aruna Hills.',
  },
  {
    file: '38-field-engineer-daftar-pekerjaan.png',
    route: '/field/pekerjaan',
    title: 'Daftar Paket Pekerjaan Lapangan',
    desc: 'Daftar aktivitas pekerjaan struktur, arsitektur, dan MEP beserta persentase progres masing-masing.',
  },
  {
    file: '39-field-engineer-detail-pekerjaan.png',
    route: '/field/pekerjaan/act-ar-1',
    title: 'Detail Aktivitas Pekerjaan (Balok & Pelat)',
    desc: 'Spesifikasi teknis pekerjaan pembesian, target volume kerja, dan riwayat pembaruan progres.',
  },
  {
    file: '40-field-engineer-form-update-progres.png',
    route: '/field/pekerjaan/act-ar-1/progres',
    title: 'Formulir Pembaruan Progres Lapangan',
    desc: 'Input persentase capaian pekerjaan harian, catatan kendala mandor, dan unggahan foto progres fisik.',
  },
  {
    file: '41-field-engineer-daftar-laporan-harian.png',
    route: '/field/laporan',
    title: 'Daftar Laporan Harian Mandor/Pelaksana',
    desc: 'Riwayat laporan harian proyek yang mencakup status pengajuan, revisi, dan persetujuan.',
  },
  {
    file: '42-field-engineer-form-laporan-harian-baru.png',
    route: '/field/laporan/baru',
    title: 'Wizard Pembuatan Laporan Harian Baru',
    desc: 'Formulir terpadu pengisian tenaga kerja, alat berat, cuaca, dan capaian pekerjaan dalam satu alur cepat.',
  },
  {
    file: '43-field-engineer-detail-laporan-harian-disetujui.png',
    route: '/field/laporan/rpt-1030',
    title: 'Detail Laporan Harian (Disetujui)',
    desc: 'Tampilan rekap laporan harian yang telah ditandatangani dan diverifikasi oleh manajemen.',
  },
  {
    file: '44-field-engineer-detail-laporan-harian-revisi.png',
    route: '/field/laporan/rpt-1028',
    title: 'Detail Laporan Harian (Perlu Revisi)',
    desc: 'Laporan harian yang dikembalikan dengan catatan koreksi alokasi tenaga kerja atau volume bahan.',
  },
  {
    file: '45-field-engineer-daftar-inspeksi.png',
    route: '/field/inspeksi',
    title: 'Daftar Permohonan Pemeriksaan Mutu',
    desc: 'Status permohonan inspeksi yang diajukan ke tim QC, dari tahap draft hingga siap cor.',
  },
  {
    file: '46-field-engineer-form-ajukan-inspeksi-baru.png',
    route: '/field/inspeksi/baru',
    title: 'Formulir Pengajuan Inspeksi Baru',
    desc: 'Pengajuan permohonan periksa kesiapan cor balok/kolom dengan memilih lokasi unit dan jadwal target.',
  },
  {
    file: '47-field-engineer-detail-inspeksi-disetujui.png',
    route: '/field/inspeksi/insp-024',
    title: 'Detail Pemeriksaan Disetujui (INSP-024)',
    desc: 'Surat persetujuan pemeriksaan pembesian dengan status siap lanjut ke tahap pengecoran beton.',
  },
  {
    file: '48-field-engineer-detail-inspeksi-draft.png',
    route: '/field/inspeksi/insp-026',
    title: 'Detail Pemeriksaan Draft / Menunggu (INSP-026)',
    desc: 'Pemeriksaan yang sedang dalam persiapan dokumen dan menunggu jadwal kunjungan inspektur QC.',
  },
  {
    file: '49-field-engineer-daftar-temuan.png',
    route: '/field/temuan',
    title: 'Daftar Temuan Ketidaksesuaian Lapangan',
    desc: 'Daftar catatan perbaikan yang wajib ditindaklanjuti kontraktor sebelum izin pekerjaan ditutup.',
  },
  {
    file: '50-field-engineer-detail-temuan.png',
    route: '/field/temuan/fnd-008',
    title: 'Detail Temuan Mutu Lapangan (FND-008)',
    desc: 'Deskripsi cacat selimut beton kurang pada Balok B-02 dengan batas waktu penyelesaian 24 jam.',
  },
  {
    file: '51-field-engineer-form-tindakan-perbaikan.png',
    route: '/field/temuan/fnd-008/tindakan',
    title: 'Formulir Respon Tindakan Perbaikan',
    desc: 'Pengunggahan bukti foto hasil perbaikan penambahan tahu beton (concrete spacer) untuk verifikasi QC.',
  },
  {
    file: '52-field-engineer-kotak-masuk-inbox.png',
    route: '/field/inbox',
    title: 'Kotak Masuk & Notifikasi Tugas',
    desc: 'Pemberitahuan real-time terkait persetujuan laporan, revisi checklist, dan peringatan batas waktu.',
  },
  {
    file: '53-field-engineer-form-lapor-kendala.png',
    route: '/field/kendala/baru',
    title: 'Formulir Laporan Kendala Lapangan',
    desc: 'Pencatatan insiden hujan lebat, keterlambatan material semen, atau kendala alat berat di lokasi.',
  },
  {
    file: '54-field-engineer-form-penerimaan-material.png',
    route: '/field/material/baru',
    title: 'Formulir Penerimaan Material Datang',
    desc: 'Verifikasi surat jalan, jumlah sak semen/besi beton masuk, dan pencatatan nomor armada pengirim.',
  },
  {
    file: '55-field-engineer-galeri-foto.png',
    route: '/field/galeri',
    title: 'Galeri Dokumentasi Lapangan',
    desc: 'Arsip foto dokumentasi site per tanggal dengan metadata otomatis lokasi unit dan disiplin kerja.',
  },
  {
    file: '56-field-engineer-dokumen-gambar-kerja.png',
    route: '/field/dokumen',
    title: 'Gambar Kerja & Dokumen Teknis',
    desc: 'Akses cepat ke cetak biru shop drawing arsitektur, struktur, dan MEP langsung dari ponsel.',
  },
  {
    file: '57-field-engineer-menu-lainnya.png',
    route: '/field/lainnya',
    title: 'Menu Pengaturan & Sinkronisasi Offline',
    desc: 'Status penyimpanan lokal offline-first, sinkronisasi data saat sinyal kembali, dan profil pelaksana.',
  },
]

for (const s of ENGINEER_SCREENS) {
  await shootMobile(s.file, s.route, s, { persona: 'engineer', project: 'aru' })
}

// 58 - 68: QC Inspector Persona (Rina Maharani - Proyek Klinik Sentosa)
const QC_SCREENS = [
  {
    file: '58-field-qc-beranda.png',
    route: '/field/home',
    title: 'Beranda Pengawas Mutu (QC Inspector)',
    desc: 'Tampilan antrean verifikasi lapangan, jadwal periksa pembesian cor hari ini, dan daftar temuan terbuka.',
  },
  {
    file: '59-field-qc-ringkasan-proyek-klinik-sentosa.png',
    route: '/field/proyek/ks',
    title: 'Ringkasan Proyek Lapangan (Klinik Sentosa)',
    desc: 'Dashboard pengawasan mutu proyek Klinik Sentosa dengan metrik kepatuhan spesifikasi teknis.',
  },
  {
    file: '60-field-qc-daftar-inspeksi.png',
    route: '/field/inspeksi',
    title: 'Daftar Pemeriksaan Kualitas (QC View)',
    desc: 'Daftar antrean pekerjaan yang memerlukan pengujian visual dan pengukuran toleransi dimensi.',
  },
  {
    file: '61-field-qc-detail-inspeksi-siap-periksa.png',
    route: '/field/inspeksi/insp-012',
    title: 'Detail Pemeriksaan Siap Periksa (INSP-012)',
    desc: 'Lembar periksa kesiapan instalasi pembesian kolom praktis sebelum pengecoran dimulai.',
  },
  {
    file: '62-field-qc-detail-inspeksi-perlu-perbaikan.png',
    route: '/field/inspeksi/insp-018',
    title: 'Detail Pemeriksaan Perlu Perbaikan (INSP-018)',
    desc: 'Catatan inspeksi dengan status ditahan karena jarak sengkang tidak sesuai detail pembesian.',
  },
  {
    file: '63-field-qc-lembar-kerja-pemeriksaan.png',
    route: '/field/inspeksi/insp-025/kerja',
    title: 'Lembar Kerja Checklist Pemeriksaan Lapangan',
    desc: 'Antarmuka interaktif checklist item demi item (dimensi, kebersihan begisting, ikatan bendrat) di lokasi.',
  },
  {
    file: '64-field-qc-daftar-temuan.png',
    route: '/field/temuan',
    title: 'Daftar Temuan Pengawasan Mutu',
    desc: 'Pengawasan cacat pelaksanaan dengan penanda tingkat keparahan tinggi, sedang, dan minor.',
  },
  {
    file: '65-field-qc-detail-temuan.png',
    route: '/field/temuan/fnd-004',
    title: 'Detail Temuan Retak Plesteran (FND-004)',
    desc: 'Temuan retak rambut plesteran dinding ruang poli lantai 1 lengkap dengan rekomendasi metode perbaikan.',
  },
  {
    file: '66-field-qc-form-verifikasi-temuan.png',
    route: '/field/temuan/fnd-004/verifikasi',
    title: 'Formulir Verifikasi & Penutupan Temuan QC',
    desc: 'Form pengecekan ulang hasil perbaikan kontraktor dan penandatanganan penutupan status cacat mutu.',
  },
  {
    file: '67-field-qc-galeri-foto.png',
    route: '/field/galeri',
    title: 'Galeri Foto Pengawasan QC',
    desc: 'Dokumentasi bukti pengujian mutu dan foto kondisi sebelum vs sesudah perbaikan.',
  },
  {
    file: '68-field-qc-dokumen-gambar-kerja.png',
    route: '/field/dokumen',
    title: 'Dokumen Spesifikasi Teknis QC',
    desc: 'Akses cepat ke RKS (Rencana Kerja dan Syarat-syarat) serta gambar detail penulangan konstruksi.',
  },
]

for (const s of QC_SCREENS) {
  await shootMobile(s.file, s.route, s, { persona: 'qc', project: 'ks' })
}

// 69: Desktop Phone Frame Simulator
console.log('--- 4. HARDWARE PHONE FRAME SIMULATOR ---')
const frameContext = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
})
const framePage = await frameContext.newPage()
attachErrorHandlers(framePage, 'Phone Frame Simulator')
await framePage.goto(`${BASE}/#/field/home`, { waitUntil: 'networkidle' })
await framePage.waitForTimeout(900)
await saveScreenshot(framePage, '69-field-desktop-hardware-phone-frame.png')
console.log('✓ 69-field-desktop-hardware-phone-frame.png')
capturedList.push({
  file: '69-field-desktop-hardware-phone-frame.png',
  title: 'Simulator Hardware Bezel Ponsel (Desktop Web)',
  desc: 'Tampilan simulasi perangkat mobile dengan dynamic island, bezel smartphone, dan status bar untuk presentasi desktop.',
  module: 'Hardware Simulator',
})
await frameContext.close()

await browser.close()
if (previewServer) {
  await previewServer.httpServer.close()
  console.log('Server preview ditutup.')
}

// Generate Catalog README.md in screenshots/
const catalogContent = `# Katalog Tangkapan Layar Demo SiteOps (CSEC)

Dokumentasi visual lengkap seluruh modul, antarmuka, alur kerja, dan keadaan interaktif dalam demo aplikasi SiteOps.

Total tangkapan layar: **${capturedList.length} berkas**
Resolusi tangkapan layar: **Retina 2x (Ultra HD)**

---

## 1. Portal & Web Dashboard (Desktop Console)
| Berkas | Nama Antarmuka | Deskripsi & Komponen Utama |
| :--- | :--- | :--- |
${capturedList
  .filter((c) => c.module.includes('Web Dashboard') || c.file.includes('portal'))
  .map((c) => `| [\`${c.file}\`](./${c.file}) | **${c.title}** | ${c.desc} |`)
  .join('\n')}

---

## 2. Aplikasi Mobile Lapangan (Site Engineer — Andi Pratama)
| Berkas | Nama Antarmuka | Deskripsi & Komponen Utama |
| :--- | :--- | :--- |
${capturedList
  .filter((c) => c.module.includes('Site Engineer') || c.file.startsWith('33-') || c.file.startsWith('34-'))
  .map((c) => `| [\`${c.file}\`](./${c.file}) | **${c.title}** | ${c.desc} |`)
  .join('\n')}

---

## 3. Aplikasi Mobile Lapangan (Pengawas Mutu / QC — Rina Maharani)
| Berkas | Nama Antarmuka | Deskripsi & Komponen Utama |
| :--- | :--- | :--- |
${capturedList
  .filter((c) => c.module.includes('Pengawas QC'))
  .map((c) => `| [\`${c.file}\`](./${c.file}) | **${c.title}** | ${c.desc} |`)
  .join('\n')}

---

## 4. Pratinjau Simulator Perangkat (Hardware Frame)
| Berkas | Nama Antarmuka | Deskripsi & Komponen Utama |
| :--- | :--- | :--- |
${capturedList
  .filter((c) => c.module.includes('Hardware Simulator'))
  .map((c) => `| [\`${c.file}\`](./${c.file}) | **${c.title}** | ${c.desc} |`)
  .join('\n')}
`

fs.writeFileSync(path.join(SHOTS_ROOT, 'README.md'), catalogContent, 'utf-8')
console.log('✓ README.md katalog screenshots berhasil dibuat.')

if (errors.length > 0) {
  console.warn(`Peringatan: Terdapat ${errors.length} pesan console/error selama proses snapshot.`)
} else {
  console.log('Semua snapshot selesai tanpa error console/runtime!')
}
