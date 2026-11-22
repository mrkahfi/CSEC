/* Screenshot semua halaman demo + tangkap error console/pageerror. */
import { chromium } from 'playwright-core'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
const OUT = new URL('./shots/', import.meta.url).pathname

const ROUTES = [
  ['ringkasan', '/dashboard/'],
  ['proyek', '/dashboard/proyek'],
  ['proyek-naw', '/dashboard/proyek/naw'],
  ['proyek-naw-tahap', '/dashboard/proyek/naw?titik=tahap-ar-02'],
  ['proyek-arsip', '/dashboard/proyek/bl'],
  ['inspeksi', '/dashboard/inspeksi'],
  ['inspeksi-review', '/dashboard/inspeksi?set=review'],
  ['inspeksi-nw0142', '/dashboard/inspeksi/insp-nw-0142'],
  ['inspeksi-rko0088', '/dashboard/inspeksi/insp-rko-0088'],
  ['inspeksi-gml0027', '/dashboard/inspeksi/insp-gml-0027'],
  ['temuan', '/dashboard/temuan'],
  ['temuan-nw021', '/dashboard/temuan/f-nw-021'],
  ['tindakan', '/dashboard/tindakan'],
  ['aktivitas', '/dashboard/aktivitas'],
  ['laporan', '/dashboard/laporan'],
  ['pengaturan', '/dashboard/pengaturan'],
  ['404', '/dashboard/tidak-ada'],
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })

page.on('console', (m) => {
  if (m.type() === 'error') console.log('[console]', m.text().slice(0, 300))
})
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 500)))

for (const [name, path] of ROUTES) {
  await page.goto(`${BASE}/#${path}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000) // loading tersimulasi 600 ms + settle
  await page.screenshot({ path: `${OUT}page-${name}.png` })
  // Halaman panjang: main menggulir internal — ambil juga bagian bawah.
  const scrollable = await page.evaluate(() => {
    const m = document.querySelector('main')
    return !!m && m.scrollHeight > m.clientHeight + 120
  })
  if (scrollable) {
    await page.evaluate(() => document.querySelector('main')?.scrollTo(0, 999999))
    await page.waitForTimeout(250)
    await page.screenshot({ path: `${OUT}page-${name}-b.png` })
    await page.evaluate(() => document.querySelector('main')?.scrollTo(0, 0))
  }
  console.log('✓', name)
}

await browser.close()
console.log('done')
