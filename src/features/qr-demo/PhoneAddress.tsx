import { useEffect, useRef, useState, type FormEvent } from 'react'
import { validatePhoneOrigin } from './phoneOrigin'

export default function PhoneAddress({ origin, onSave, en=false }: {en?:boolean; origin: string | null; onSave: (value:string) => void}) {
  const [editing, setEditing] = useState(!origin)
  const [value, setValue] = useState(origin ?? '')
  const [error, setError] = useState(false)
  const addressInput = useRef<HTMLInputElement>(null)
  const changeButton = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(editing)

  useEffect(() => {
    if (wasEditing.current === editing) return
    wasEditing.current = editing
    if (editing) {
      addressInput.current?.focus()
      addressInput.current?.select()
    } else changeButton.current?.focus()
  }, [editing])

  function submit(event: FormEvent) {
    event.preventDefault()
    const address = validatePhoneOrigin(value)
    if (!address) {setError(true); return}
    onSave(address)
    setValue(address)
    setEditing(false)
    setError(false)
  }

  if (!editing && origin) return <button ref={changeButton} className="dq-change-address" onClick={() => setEditing(true)}>{en ? 'Change Wi-Fi address' : 'Đổi địa chỉ Wi-Fi'}</button>
  return <form className="dq-address" onSubmit={submit}>
    <label htmlFor="dq-host">{en ? 'Address for mobile devices' : 'Địa chỉ dùng trên điện thoại'}</label>
    <p id="dq-host-hint">{en ? 'Enter a local network address or HTTPS domain. Both devices need to be on the same Wi-Fi for local addresses.' : 'Nhập địa chỉ Network của máy chạy demo hoặc tên miền HTTPS. Với Wi-Fi, hai thiết bị cần cùng mạng.'}</p>
    <input ref={addressInput} id="dq-host" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false}
      placeholder="http://192.168.1.10:4173" value={value} onChange={e => {setValue(e.target.value);setError(false)}}
      aria-describedby={error ? 'dq-host-error' : 'dq-host-hint'} aria-invalid={error} />
    {error && <p id="dq-host-error" role="alert">{en ? 'Enter just the host and port, for example http://192.168.1.10:4173.' : 'Nhập địa chỉ Wi-Fi hoặc HTTPS chỉ gồm tên máy và cổng, ví dụ http://192.168.1.10:4173.'}</p>}
    <button type="submit" className="dq-text-action">{en ? 'Use this address' : 'Dùng địa chỉ này'}</button>
    {origin && <button type="button" className="dq-change-address" onClick={() => {setEditing(false); setValue(origin); setError(false)}}>{en ? 'Cancel' : 'Hủy'}</button>}
  </form>
}
