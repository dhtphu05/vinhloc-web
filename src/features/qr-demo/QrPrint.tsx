import { useEffect, useRef, useState } from 'react'
import { toDataURL } from 'qrcode'
import * as Dialog from '@radix-ui/react-dialog'
import { invitation } from './invitations'
import { Check, Copy, Download, Maximize, Printer, ScanLine, Wifi, X } from 'lucide-react'
import type { Place } from '@/shared/lib/catalog'

type Props = {
  en: boolean
  local: boolean
  url: string
  place: Place
  artwork: React.ReactNode
  children: React.ReactNode
}

export default function QrPrint({url, place, children, en, local, artwork}: Props) {
  const [image, setImage] = useState('')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState<'idle' | 'success' | 'manual'>('idle')
  const manual = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let current = true
    toDataURL(url, {type:'image/png',width:768, margin:4, errorCorrectionLevel:'M',color:{dark:'#172c30',light:'#ffffff'}})
      .then(src => {if (current) setImage(src)})
      .catch(() => {if (current) setFailed(true)})
    return () => {current = false}
  }, [url, attempt])

  useEffect(() => {
    if (copied === 'manual') {manual.current?.focus(); manual.current?.select()}
    if (copied === 'success') {
      const timer = window.setTimeout(() => setCopied('idle'), 2000)
      return () => window.clearTimeout(timer)
    }
  }, [copied])

  async function copy() {
    try {await navigator.clipboard.writeText(url); setCopied('success')}
    catch {setCopied('manual')}
  }

  const code = <img className="dq-qr-image" src={image} width={768} height={768} alt={(en ? 'QR code for ' : 'Mã QR tới ') + place.name} />
  const hook = invitation(place.id,en)
  const wifi = local && <p className="dq-wifi"><Wifi size={16} aria-hidden="true" />
    {en ? 'Connect to the same Wi-Fi as this screen.' : 'Dùng cùng Wi-Fi với máy trình chiếu.'}</p>
  const promise = en ? 'Collect a stamp and make a photo keepsake.' : 'Nhận dấu tại điểm và tạo ảnh kỷ niệm.'
  const instruction = en ? <>Open your camera, scan the code and tap <strong>Leave a footprint</strong> on the page.</>
    : <>Mở camera, quét mã rồi chạm <strong>Để lại dấu chân</strong> trên trang vừa mở.</>

  return <>
    <p className="dq-invite">{hook}</p>
    <p className="dq-reward">{promise}</p>
    <div className="dq-code">
      {image ? code
        : <div className="dq-code-state" role="status"><ScanLine size={27} aria-hidden="true" />
            {failed ? <><span>{en ? 'Unable to generate a QR code.' : 'Chưa tạo được mã QR.'}</span><button className="dq-text-action" onClick={() => {setFailed(false); setAttempt(n=>n+1)}}>{en ? 'Retry' : 'Tạo lại mã'}</button></>
              : <span>{en ? 'Generating code…' : 'Đang tạo mã…'}</span>}</div>}
    </div>
    <p className="dq-print-only">{instruction}</p>
    {wifi}
    <p className="dq-printed-url">{url}</p>
    {children}
    <div className="dq-code-actions">
      {image && <Dialog.Root>
        <Dialog.Trigger><Maximize size={16} aria-hidden="true" />{en ? 'Present' : 'Trình chiếu'}</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Content className="dq-stage">
            <div className="dq-backdrop">{artwork}</div>
            <div className="dq-sign">
              <div>
                <p className="dq-brand">Dấu chân Vinh Lộc</p>
                <Dialog.Title>{place.name}</Dialog.Title>
                <p className="dq-hook">{hook}</p>
                <p className="dq-benefit">{promise}</p>
              </div>
              <div>
                {code}
                <Dialog.Description className="dq-instruction">{instruction}</Dialog.Description>
                {wifi}
              </div>
            </div>
            <Dialog.Close className="dq-exit" aria-label={en ? 'Exit presentation' : 'Thoát trình chiếu'}><X size={21} /></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>}
      {image && <button onClick={() => window.print()}><Printer size={16} aria-hidden="true" />{en ? 'Print sign' : 'In bảng QR'}</button>}
      {image && <a href={image} download={'ma-qr-' + place.slug + '.png'}><Download size={16} aria-hidden="true" />{en ? 'Download PNG' : 'Tải mã PNG'}</a>}
      <button type="button" onClick={copy}>
        {copied === 'success' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">{copied === 'success' ? (en ? 'Copied' : 'Đã sao chép') : (en ? 'Copy link' : 'Sao chép link')}</span>
      </button>
    </div>
    {copied === 'manual' && <label className="dq-manual">{en ? 'Check-in link' : 'Liên kết nhận dấu'}<input readOnly ref={manual} value={url} onFocus={e=>e.currentTarget.select()} /></label>}
  </>
}
