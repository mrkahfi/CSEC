/** Peta aset foto lapangan realistis di `app/public/photos/` berdasarkan kata kunci / proyek. */
export function resolveSitePhotoUrl(title?: string, projectId?: string): string {
  const t = (title ?? '').toLowerCase()
  if (t.includes('cat') || t.includes('fasad') || t.includes('menggelembung')) {
    return '/photos/facade-paint.jpg'
  }
  if (t.includes('pipa') || t.includes('shaft') || t.includes('kabel') || t.includes('mep')) {
    return '/photos/mep-shaft.jpg'
  }
  if (t.includes('hollow') || t.includes('gypsum') || t.includes('partisi') || t.includes('plafon') || projectId === 'gml') {
    return '/photos/gypsum-frame.jpg'
  }
  if (projectId === 'rko') {
    return '/photos/facade-paint.jpg'
  }
  return '/photos/rebar-spacer.jpg'
}
