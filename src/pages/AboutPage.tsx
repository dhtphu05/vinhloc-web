import { ArrowRight, ArrowUpRight, BookOpen, ClipboardCheck, Footprints } from 'lucide-react'
import { Link } from 'react-router-dom'
import EditorialPhoto from '@/features/explore/EditorialPhoto'
import { catalog, getSources } from '@/shared/lib/catalog'
import '@/features/explore/explore.css'

export default function AboutPage() {
  const sources = getSources([...new Set([catalog.route, ...catalog.routes].flatMap(t=>t.placeIds).flatMap(id=>catalog.places.find(p=>p.id===id)?.sourceIds??[]))])
  return <article className="xp-page xp-about">
    <header className="xp-heading xp-about-lead">
      <div className="xp-about-landscape" aria-hidden="true"><EditorialPhoto photo={catalog.heroImage} className="xp-photo" eager /></div>
      <div className="xp-about-intro">
      <p className="xp-kicker"><Footprints size={17} /> Giới thiệu</p>
      <h1>Dấu chân Vinh Lộc</h1>
      <p className="xp-lede">Một trải nghiệm của dự án Vinh Lộc quê hương số. Chọn tuyến qua đầm phá, làng biển và di tích, đọc chuyện địa phương và lưu dấu ở từng điểm.</p>
      <Link className="xp-primary" to="/ban-do">Xem bản đồ <ArrowRight size={17} /></Link>
      </div>
    </header>
    <div className="xp-about-columns">
      <section><ClipboardCheck aria-hidden="true" /><h2>Cách đội cập nhật thông tin</h2>
        <p>Đội đối chiếu tư liệu với khảo sát tại chỗ. Vị trí ghim, điều kiện ghé và liên hệ của từng cơ sở được xác minh trước khi công bố. Việc đặt QR cần sự đồng ý riêng của đơn vị quản lý điểm dừng.</p>
      </section>
      <section><Footprints aria-hidden="true" /><h2>Dấu chân của bạn</h2>
        <p>Mỗi lần bạn chủ động lưu một điểm mới, hành trình nhận thêm một số dấu. Dấu nằm trên trình duyệt hiện tại. Ảnh kỷ niệm cũng được tạo ngay trên thiết bị của bạn.</p>
      </section>
    </div>
    <section id="nguon-tu-lieu" className="xp-sources-section">
      <p className="xp-kicker"><BookOpen size={16} /> Tư liệu</p><h2>Nguồn cho các điểm dừng</h2>
      <ul>{sources.map(s => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">
        <span className="xp-source-entry"><small>{s.publisher}</small><strong>{s.title}</strong></span><ArrowUpRight size={18} />
      </a></li>)}</ul>
    </section>
  </article>
}
