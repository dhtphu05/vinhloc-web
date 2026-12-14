const WIDTH = 1080
const HEIGHT = 1920
const MARGIN_X = Math.round(WIDTH * 0.08)
const MARGIN_Y = Math.round(HEIGHT * 0.12)
const FONT = 'system-ui, "Be Vietnam Pro", sans-serif'

export interface PostcardStamp {
  placeName: string
  stampNumber: number
}

export function centerCrop(width: number, height: number): [number, number, number, number] {
  const cropWidth = Math.min(width, height * WIDTH / HEIGHT)
  const cropHeight = Math.min(height, width * HEIGHT / WIDTH)
  return [(width - cropWidth) / 2, (height - cropHeight) / 2, cropWidth, cropHeight]
}

export function captionLines(caption: string, width: number, measure: (line: string) => number) {
  let text = caption.normalize('NFC').trim().replace(/\s+/gu, ' ')
  const lines: string[] = []
  while (text && lines.length < 2) {
    if (measure(text) <= width) {
      lines.push(text)
      break
    }
    let prefix = ''
    for (const char of text) {
      if (measure(prefix + char) > width) break
      prefix += char
    }
    const splitAt = prefix.lastIndexOf(' ')
    if (splitAt > 0 && text[prefix.length] !== ' ') prefix = prefix.slice(0, splitAt)
    text = text.slice(prefix.length).trimStart()
    prefix = prefix.trimEnd()
    if (lines.length === 1 && text) {
      const chars = Array.from(prefix)
      while (chars.length && measure(chars.join('') + '…') > width) chars.pop()
      prefix = chars.join('').trimEnd() + '…'
    }
    lines.push(prefix)
  }
  return lines
}

export function postcardFilename(placeName: string, stampNumber: number) {
  const slug = placeName.toLowerCase().normalize('NFD')
    .replace(/\p{Mark}+/gu, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `dau-chan-${slug}-${String(stampNumber).padStart(2, '0')}.jpg`
}

export async function renderPostcard(image: HTMLImageElement, stamp: PostcardStamp, caption: string): Promise<Blob> {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  // JPEG has no alpha channel.
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.drawImage(image, ...centerCrop(image.naturalWidth, image.naturalHeight), 0, 0, WIDTH, HEIGHT)
  ctx.font = '500 38px ' + FONT
  const lines = captionLines(caption, WIDTH - 2 * MARGIN_X, line => ctx.measureText(line).width)
  const bottom = HEIGHT - MARGIN_Y
  const badgeHeight = 68
  const badgeY = bottom - badgeHeight - (lines.length ? lines.length * 54 + 20 : 0)
  if (lines.length) {
    const shade = ctx.createLinearGradient(0, badgeY - 65, 0, HEIGHT)
    shade.addColorStop(0, 'rgba(13,23,32,0)')
    shade.addColorStop(0.48, 'rgba(13,23,32,0.75)')
    shade.addColorStop(1, 'rgba(13,23,32,0.85)')
    ctx.fillStyle = shade
    ctx.fillRect(0, badgeY - 65, WIDTH, HEIGHT - badgeY + 65)
    ctx.fillStyle = '#FFFFFF'
    ctx.textBaseline = 'alphabetic'
    lines.forEach((line, index) => ctx.fillText(line, MARGIN_X, bottom - 10 - (lines.length - index - 1) * 54))
  }

  const label = `${stamp.placeName} · Dấu #${String(stamp.stampNumber).padStart(2, '0')}`
  const padding = 20
  ctx.font = '700 30px ' + FONT
  const badgeWidth = Math.min(WIDTH / 3, ctx.measureText(label).width + padding * 2)
  const theme = getComputedStyle(document.documentElement)
  ctx.fillStyle = theme.getPropertyValue('--stamp-surface').trim() || '#ffd27d'
  ctx.beginPath()
  ctx.roundRect(MARGIN_X, badgeY, badgeWidth, badgeHeight, badgeHeight / 2)
  ctx.fill()
  ctx.fillStyle = theme.getPropertyValue('--stamp').trim() || '#30240f'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, MARGIN_X + padding, badgeY + badgeHeight / 2, badgeWidth - padding * 2)
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('JPEG unavailable')), 'image/jpeg', 0.92)
  })
}
