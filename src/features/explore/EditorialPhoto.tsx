import { useState, type ReactNode } from 'react'

export default function EditorialPhoto({ photo, className, eager = false, fallback = null }: {
  photo: {src:string; focus?:string} | null
  className: string
  eager?: boolean
  fallback?: ReactNode
}) {
  const [failed, setFailed] = useState('')
  if (!photo || failed === photo.src) return fallback
  return <img aria-hidden="true" alt="" className={className} src={photo.src}
    style={{ objectPosition: photo.focus }} loading={eager ? 'eager' : 'lazy'}
    referrerPolicy="no-referrer" decoding="async" onError={() => setFailed(photo.src)} />
}
