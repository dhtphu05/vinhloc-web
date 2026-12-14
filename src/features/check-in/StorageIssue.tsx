import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { journeyStore } from './useJourney'

export default function StorageIssue({en=false}:{en?:boolean}) {
  const [retried, setRetried] = useState(false)
  return <div className="ck-storage">
    <p role="status">{en ? 'We could not read this journey. Your saved stamps are unchanged.' : <>{retried ? 'Vẫn chưa đọc được hành trình trên trình duyệt này.' : 'Chưa đọc được hành trình trên trình duyệt này.'} Các dấu đã lưu được giữ nguyên.</>}</p>
    <button className="ck-text-action" onClick={() => { journeyStore.refresh(); setRetried(true) }}>
      <RefreshCw size={16} aria-hidden="true" />{en ? 'Retry' : 'Thử lại'}
    </button>
  </div>
}
