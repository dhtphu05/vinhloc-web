import files from '@/features/welcome/assets'

export function filmFor(id: string) {
  const path = './media/' + id.toLowerCase()
  const src = files[path + '.mp4']
  return src ? {src, poster:files[path + '.webp']} : null
}

export function canAutoplay() {
  const connection = (navigator as Navigator & {connection?: {saveData?: boolean, effectiveType?: string}}).connection
  return !!window.matchMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !connection?.saveData && !connection?.effectiveType?.endsWith('2g')
}

// The scene introduces the region or the subject of the story, not a verified view from the QR.
export function sceneLabel(id:string,en:boolean) {
  const labels: Record<string,string> = {
    P06:en?'Cầu Hai Lagoon':'Đầm Cầu Hai',
    P07:en?'Huế lagoons':'Đầm phá Huế',
    P23:en?'Điều Ngự Tower':'Tháp Điều Ngự',
  }
  return labels[id]
}
