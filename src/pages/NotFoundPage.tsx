import { ArrowLeft, Map, Signpost } from 'lucide-react'
import { Link } from 'react-router-dom'
import '@/features/explore/explore.css'

export default function NotFoundPage({ place = false }: { place?: boolean }) {
  return <section className="xp-page xp-not-found">
    <span className="xp-map-emblem"><Signpost aria-hidden="true" /></span>
    <h1>{place ? 'Không tìm thấy điểm này.' : 'Không tìm thấy trang này.'}</h1>
    <p>Bạn có thể chọn một điểm dừng trên tuyến để tiếp tục khám phá Vinh Lộc.</p>
    <div className="xp-actions">
      <Link className="xp-primary" to="/ban-do"><Map size={17} /> Về bản đồ</Link>
      <Link className="xp-outline" to="/"><ArrowLeft size={17} /> Trang chủ</Link>
    </div>
  </section>
}
