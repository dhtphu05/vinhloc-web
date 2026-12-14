import * as Dialog from '@radix-ui/react-dialog'
import { Camera, Check, CheckCircle2, ChevronRight, Download, ImagePlus, LoaderCircle, LockKeyhole, Maximize2, Minimize2, Share2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import SheetHandle from '@/shared/ui/SheetHandle'
import { catalog, getPlaceById } from '@/shared/lib/catalog'
import { demo, research } from '@/shared/lib/experience'
import { usePostcard } from './usePostcard'
import type { PostcardStamp } from './renderPostcard'
import './postcard.css'

interface EditorProps extends PostcardStamp {
  en?: boolean
  open?: boolean
  onPresent?: () => void
  onClose: () => void
  returnFocus: () => void
}

function canShareFile(file: File) {
  try {
    return typeof navigator.share === 'function' && navigator.canShare?.({files: [file]})
  } catch {
    return false
  }
}

// Mobile browsers can place the keyboard over a fixed sheet without resizing 100dvh.
function trackViewport(node: HTMLDivElement | null) {
  const viewport = window.visualViewport
  if (!viewport || !node) return
  const adapt = (event?: Event) => {
    if (viewport.scale !== 1) return
    const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
    node.style.setProperty('--editor-height', viewport.height + 'px')
    node.style.setProperty('--editor-bottom', covered + 'px')
    node.toggleAttribute('data-compact', viewport.height < 520)
    if (event?.type === 'resize' && node.querySelector('textarea:focus')) {
      node.scrollTop = node.scrollHeight
    }
  }
  adapt()
  viewport.addEventListener('resize', adapt)
  viewport.addEventListener('scroll', adapt)
  return () => {
    viewport.removeEventListener('resize', adapt)
    viewport.removeEventListener('scroll', adapt)
  }
}

export default function PostcardEditor({placeName, stampNumber, en = false, open = true, onPresent, onClose, returnFocus}: EditorProps) {
  const [photo, setPhoto] = useState<File | string | null>(null)
  const [caption, setCaption] = useState('')
  const [shareError, setShareError] = useState('')
  const [downloadedUrl, setDownloadedUrl] = useState('')
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const {preview, ready, error} = usePostcard(photo, placeName, stampNumber, caption, en)
  const sample = demo && !research && placeName === getPlaceById('P01')?.shortName
    && catalog.heroImage?.license === 'CC0 1.0' ? catalog.heroImage : null
  const selectLabel = en ? (photo?'Change photo':'Choose photo') : photo ? 'Đổi ảnh' : 'Chọn ảnh'
  const preparing = !!photo && !ready && !error
  const downloaded = downloadedUrl === ready?.url
  let status = ''
  if (preparing) status = en ? 'Preparing…' : 'Đang chuẩn bị ảnh…'
  if (ready) status = en ? (downloaded?'Download requested.':'Photo ready.') : downloaded ? 'Đã yêu cầu lưu ảnh.' : 'Ảnh đã sẵn sàng.'

  function canDismiss() {
    if (!open || confirmDiscard) return false
    if (downloaded || (!photo && !caption.trim())) return true
    setConfirmDiscard(true)
    return false
  }

  async function share() {
    if (!ready) return
    setShareError('')
    try {
      await navigator.share({files: [ready.file]})
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) {
        setShareError(en ? 'Sharing failed. Try saving the photo instead.' : 'Chưa thể chia sẻ. Bạn có thể lưu ảnh về máy.')
      }
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={next => { if (!next && canDismiss()) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="postcard-overlay" />
        <Dialog.Content className="postcard-dialog" ref={trackViewport}
          onEscapeKeyDown={event => {
            if (!enlarged && !confirmDiscard) return
            event.preventDefault()
            if (confirmDiscard) {
              setConfirmDiscard(false)
              title.current?.focus()
            } else setEnlarged(false)
          }}
          onOpenAutoFocus={event => { event.preventDefault(); onPresent?.(); title.current?.focus() }}
          onCloseAutoFocus={event => { event.preventDefault(); returnFocus() }}>
          <header className="postcard-header">
            <SheetHandle onDismiss={onClose} canDismiss={canDismiss} />
            <div className="postcard-title">
              <Dialog.Title ref={title} tabIndex={-1}>{en?'Create a Story':'Tạo ảnh kỷ niệm'}</Dialog.Title>
              <Dialog.Description><LockKeyhole size={13} aria-hidden="true" />{en?'Your photo stays on your device.':'Ảnh được xử lý trên thiết bị của bạn.'}</Dialog.Description>
            </div>
            <Dialog.Close className="postcard-close" aria-label={en?'Close':'Đóng'}><X size={20} aria-hidden="true" /></Dialog.Close>
            {confirmDiscard && <div className="postcard-discard" role="group" aria-label={en?'Discard photo?':'Bỏ ảnh chưa lưu?'}>
              <p role="alert">{en?'Discard the photo and message?':'Bỏ ảnh và lời nhắn chưa lưu?'}</p>
              <button type="button" autoFocus onClick={() => {
                setConfirmDiscard(false)
                title.current?.focus()
              }}>{en?'Keep editing':'Tiếp tục chỉnh sửa'}</button>
              <button type="button" onClick={onClose}>{en?'Discard draft':'Bỏ bản nháp'}</button>
            </div>}
          </header>
          <div className="postcard-body" inert={confirmDiscard} data-enlarged={enlarged} data-preview={!!preview}>
            <div className="postcard-workbench">
              <figure id="postcard-image" className="postcard-figure" aria-label={en?'Story preview':'Xem trước ảnh kỷ niệm'} aria-busy={preparing}>
                <div className="postcard-preview">
                  {preview
                    ? <img src={preview.url} alt={en ? `Story from ${placeName}, stamp ${stampNumber}` : `Ảnh kỷ niệm ${placeName}, dấu số ${stampNumber}`} />
                    : <button type="button" className="postcard-template" aria-label={en?'Select preview photo':'Chọn ảnh cho khung xem trước'}
                        onClick={() => input.current?.click()}>
                        {preparing ? <LoaderCircle className="postcard-spinner" size={26} /> : <Camera size={28} strokeWidth={1.7} />}
                        <span>{placeName} · {en?'Stamp':'Dấu'} #{String(stampNumber).padStart(2, '0')}</span>
                      </button>}
                </div>
                <figcaption>9:16 <span aria-hidden="true">·</span> 1080 × 1920</figcaption>
              </figure>
              {preview && <button type="button" className="postcard-zoom" aria-expanded={enlarged}
                aria-controls="postcard-image" aria-label={en ? (enlarged?'Zoom out':'Zoom in') : enlarged ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}
                onClick={() => setEnlarged(!enlarged)}>
                {enlarged ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
              </button>}
            </div>
            <div className="postcard-form" hidden={enlarged}>
              <div className="postcard-source">
                <input ref={input} type="file" accept="image/*" hidden aria-label={selectLabel}
                  onChange={event => {
                    const file = event.currentTarget.files?.[0]
                    if (file) { setPhoto(file); setShareError('') }
                    event.currentTarget.value = ''
                  }} />
                {preview && <small className="postcard-size">9:16 · 1080 × 1920</small>}
                <button type="button" className={`postcard-button postcard-select${!photo || error ? ' postcard-primary' : ''}`}
                  onClick={() => input.current?.click()}>
                  <ImagePlus size={19} aria-hidden="true" />{selectLabel}
                </button>
                {sample && !photo && <button className="postcard-sample" type="button" onClick={() => setPhoto(sample.src)}>
                  <span aria-hidden="true" style={{backgroundImage: 'url(' + JSON.stringify(sample.src) + ')'}} />
                  {en?'Use a photo of Tư Hiền Bridge':'Dùng ảnh mẫu Cầu Tư Hiền'}
                  <ChevronRight size={16} aria-hidden="true" />
                </button>}
                {sample && photo === sample.src && <small className="postcard-credit">{en?'Sample ·':'Ảnh mẫu ·'} {sample.author}</small>}
              </div>
              <div className="postcard-caption">
                <div className="postcard-label">
                  <label htmlFor="postcard-note">{en?'Message':'Lời nhắn'} <span>{en?'(optional)':'(không bắt buộc)'}</span></label>
                  <small id="postcard-count">{caption.length}/80</small>
                </div>
                <textarea id="postcard-note" maxLength={80} rows={3} value={caption} placeholder={en?'Remember this moment…':'Ghi lại một khoảnh khắc…'}
                  aria-describedby="postcard-count"
                  onChange={event => { setCaption(event.target.value); setShareError('') }} />
              </div>
              <div className="postcard-actions">
                {error || shareError
                  ? <p role="alert">{error || shareError}</p>
                  : <p role="status" className={preparing ? 'postcard-preparing' : ''}>
                      {ready && <CheckCircle2 size={16} aria-hidden="true" />}
                      {preparing && <LoaderCircle className="postcard-spinner" size={16} aria-hidden="true" />}
                      {status}
                    </p>}
                <div className="postcard-buttons">
                  {ready
                    ? <a className="postcard-button postcard-primary" href={ready.url} download={ready.file.name}
                        onClick={() => setDownloadedUrl(ready.url)}>
                        {downloaded ? <Check size={19} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}{en?'Save photo':'Lưu ảnh'}
                      </a>
                    : <button type="button" className="postcard-button" disabled><Download size={18} aria-hidden="true" />{en?'Save photo':'Lưu ảnh'}</button>}
                  {preview && canShareFile(preview.file) && <button type="button" className="postcard-button" disabled={!ready} onClick={share}>
                    <Share2 size={18} aria-hidden="true" />{en?'Share':'Chia sẻ'}
                  </button>}
                </div>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
