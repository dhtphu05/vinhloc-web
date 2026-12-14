import { useEffect, useState } from 'react'
import { postcardFilename, renderPostcard } from './renderPostcard'

type PhotoSource = File | string
type DecodedPhoto = { source: PhotoSource; image: HTMLImageElement | null }
type ExportedPhoto = { source: PhotoSource; caption: string; url: string; file: File }

export function usePostcard(source: PhotoSource | null, placeName: string, stampNumber: number, caption: string, en=false) {
  const [decoded, setDecoded] = useState<DecodedPhoto | null>(null)
  const [result, setResult] = useState<ExportedPhoto | null>(null)
  const [failed, setFailed] = useState<{source: PhotoSource; caption: string} | null>(null)

  useEffect(() => {
    if (!source) return
    setResult(null)
    setDecoded(null)
    setFailed(null)
    const url = typeof source === 'string' ? source : URL.createObjectURL(source)
    const image = new Image()
    image.onload = () => setDecoded({source, image})
    image.onerror = () => setDecoded({source, image: null})
    image.src = url
    return () => {
      image.onload = null
      image.onerror = null
      if (typeof source !== 'string') URL.revokeObjectURL(url)
    }
  }, [source])

  useEffect(() => {
    if (!source || decoded?.source !== source || !decoded.image) return
    const image = decoded.image
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const blob = await renderPostcard(image, {placeName, stampNumber}, caption)
        if (cancelled) return
        const file = new File([blob], postcardFilename(placeName, stampNumber), {type: blob.type})
        setResult({source, caption, file, url: URL.createObjectURL(file)})
        setFailed(null)
      } catch {
        if (!cancelled) setFailed({source, caption})
      }
    }, 75)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [source, decoded, placeName, stampNumber, caption])

  // Keep the previous preview visible during edits, then release its Blob URL.
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])

  const preview = source && result?.source === source ? result : null
  const error = source && decoded?.source === source && !decoded.image
    ? en ? 'Cannot open this photo. Choose another one.' : 'Không mở được ảnh này. Hãy chọn ảnh khác.'
    : failed && failed.source === source && failed.caption === caption
      ? en ? 'Unable to create your Story. Try selecting a photo again.' : 'Chưa thể tạo ảnh kỷ niệm. Hãy thử chọn lại ảnh.'
      : ''
  return {preview, ready: preview?.caption === caption ? preview : null, error}
}
