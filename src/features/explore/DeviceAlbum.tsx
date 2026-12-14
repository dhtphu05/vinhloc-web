import { useEffect, useRef, useState } from 'react'
import { del, get, set } from 'idb-keyval'
import { ImagePlus } from 'lucide-react'
import type { Place } from '@/shared/lib/catalog'
import type { Slide } from './venueAlbum'

// WebKit private browsing cannot reliably store File objects in IndexedDB.
type DevicePhoto = {bytes:ArrayBuffer; type:string}

async function readPhoto(file: File) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error('Chọn ảnh JPG, PNG hoặc WebP tối đa 12 MB mỗi ảnh.')
  }
  const img = new Image()
  img.src = URL.createObjectURL(file)
  try { await img.decode() }
  catch { throw new Error('Không đọc được ảnh. Hãy chọn tệp khác.') }
  finally { URL.revokeObjectURL(img.src) }
  return {type:file.type,bytes:await file.arrayBuffer()}
}

export default function DeviceAlbum({place, onChange, compact}: {place:Place; compact?:boolean; onChange:(photos:Slide[])=>void}) {
  const key = 'vinhloc:demo:venue:' + place.id
  const input = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<DevicePhoto[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    get<DevicePhoto[]>(key).then(saved => {
      if (active && saved) setFiles(saved)
    }).catch(() => {
      if (active) setError('Trình duyệt chưa cho phép đọc ảnh đã lưu.')
    }).finally(() => {if (active) setBusy(false)})
    return () => {active = false}
  },[key])

  useEffect(() => {
    const items = files.map((file,i) => ({
      src:URL.createObjectURL(new Blob([file.bytes],{type:file.type})), alt:place.name + ' · Ảnh ' + (i+1), author:'Ảnh của bạn', source:'',
    }))
    onChange(items)
    return () => items.forEach(item => URL.revokeObjectURL(item.src))
  },[files,onChange,place.name])

  async function save(added:File[]) {
    if (!added.length && !window.confirm('Xóa các ảnh bạn đã thêm cho ' + place.name + ' trên thiết bị này?')) return
    setBusy(true)
    setError('')
    try {
      if (added.length + files.length > 10) return setError('Mỗi cơ sở lưu tối đa 10 ảnh trên thiết bị.')
      const next = added.length ? [...files] : []
      for (const file of added) next.push(await readPhoto(file))
      if (next.length) await set(key,next)
      else await del(key)
      setFiles(next)
    } catch (err) {
      setError(err instanceof Error && !(err instanceof DOMException) ? err.message : 'Không lưu được ảnh. Hãy kiểm tra dung lượng và quyền lưu trữ.')
    } finally {setBusy(false)}
  }

  if (compact && !files.length && !error) return null
  return <div className="vn-device">
    <input type="file" hidden multiple ref={input} aria-label="Chọn ảnh tại cơ sở" accept="image/jpeg,image/png,image/webp"
      onChange={e => {
        const added = Array.from(e.target.files ?? [])
        e.target.value = ''
        if (added.length) void save(added)
      }} />
    <button disabled={busy} onClick={()=>input.current?.click()}><ImagePlus size={18}/>Thêm ảnh tại đây</button>
    {files.length > 0 && <button disabled={busy} onClick={()=>void save([])}>Xóa ảnh đã thêm</button>}
    <small>Ảnh của bạn chỉ lưu trong trình duyệt này.</small>
    {error && <span role="alert">{error}</span>}
  </div>
}
