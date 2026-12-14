import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { ArrowUpRight, Check, ChevronRight, Compass, Footprints, Info, Map, Menu, QrCode, Route, Waves } from 'lucide-react'
import { useTour, useTourPreferences } from '@/shared/lib/tours'
import { catalog, getPlaceById } from '@/shared/lib/catalog'
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/shared/ui/sheet'
import SheetHandle from '@/shared/ui/SheetHandle'
import { demo, research, researchAfter, variant } from '@/shared/lib/experience'
import '@/features/home/shell.css'

const home = { href: '/', label: 'Trang chủ', english: 'Home', Icon: Compass }
const map = { href: '/ban-do', label: 'Bản đồ', english: 'Map', Icon: Map }
const tour = { href: catalog.routes.length ? '/#tuyen' : '/tuyen/' + catalog.route.slug, label: 'Tuyến khám phá', english: 'Routes', Icon: Route }
const codes = { href: '/demo-qr', label: 'Bộ mã QR', english: 'QR codes', Icon: QrCode }
const journal = { href: '/hanh-trinh', label: 'Hành trình', english: 'Journey', Icon: Footprints }
const about = { href: '/gioi-thieu', label: 'Giới thiệu', english: 'About', Icon: Info }
const showCodes = demo && !research
const pages = [home, map, tour, ...(showCodes ? [codes] : []), about]
const destinations = [...pages, journal]
const shortcuts = [home, map, showCodes ? codes : tour, journal]

function SectionLink({page, icon = false}: {page:typeof home; icon?:boolean}) {
  const {pathname} = useLocation()
  const {en} = useTour()
  const {Icon, href, label} = page
  const inside = page === map && pathname.startsWith('/diem/')
  const current = (page === tour ? pathname.startsWith('/tuyen/') : pathname === href) ? 'page' : inside ? 'location' : undefined
  return <Link to={href} aria-current={current}>
    {icon && <Icon size={21} aria-hidden="true" />}<span>{en ? page.english : label}</span>
  </Link>
}

function Wordmark() {
  return (
    <Link className="vl-wordmark" to="/" aria-label="Dấu chân Vinh Lộc">
      <span className="vl-brand-mark" aria-hidden="true"><Waves size={34} strokeWidth={1.9} /></span>
      <span className="vl-brand-type">Dấu chân Vinh Lộc</span>
    </Link>
  )
}

function ModeLabel() {
  const {en} = useTour()
  if (!research && !demo) return null
  return (
    <span className="vl-mode">
      {research ? 'Phiên ' + variant + (researchAfter ? ' · Sau đo' : '') : en ? 'Demo' : 'Chế độ thử'}
    </span>
  )
}

function MobileMenu() {
  const {en} = useTour()
  const [open, setOpen] = useState(false)
  const leavingMenu = useRef(false)
  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild>
      <button type="button" aria-label={en ? 'Open menu' : 'Mở menu'} className="vl-menu-trigger"><Menu size={22} /></button>
    </SheetTrigger>
    <SheetContent side="bottom" className="vl-nav-sheet" aria-describedby={undefined} onCloseAutoFocus={event => {
      if (leavingMenu.current) {
        event.preventDefault()
        document.getElementById('noi-dung')?.focus({preventScroll:true})
        leavingMenu.current = false
      }
    }}>
      <SheetHandle onDismiss={() => setOpen(false)} />
      <SheetTitle className="vl-menu-title">Menu</SheetTitle>
      <nav className="vl-sheet-links" aria-label="Điều hướng trên điện thoại">
        {destinations.map(({href, label, english, Icon}) => (
          <SheetClose asChild key={href}>
            <NavLink to={href} onClick={() => { leavingMenu.current = true }}>
              {({isActive}) => <><Icon size={21} aria-hidden="true" />{en ? english : label}
                {isActive ? <Check size={19} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}</>}
            </NavLink>
          </SheetClose>
        ))}
      </nav>
    </SheetContent>
  </Sheet>
}

function Header({ compact }: { compact: boolean }) {
  const {en,toggleLanguage} = useTour()
  return <header className="vl-header" data-compact={compact}>
    <div className="vl-header-inner vl-shell-width">
      <Wordmark />
      {!compact && <nav className="vl-primary-nav" aria-label="Điều hướng chính">
        {pages.map(page => <SectionLink page={page} key={page.href} />)}
      </nav>}
      <div className="vl-nav-side">
        <ModeLabel />
        {catalog.routes.length > 0 && <button type="button" className="vl-lang" onClick={toggleLanguage}
          lang={en ? 'vi' : 'en'} aria-label={en ? 'VI · Tiếng Việt' : 'EN · English'}>
          {en ? 'VI' : 'EN'}
        </button>}
        {!compact && <NavLink className="vl-journey-link" to={journal.href}>
          <Footprints size={18} aria-hidden="true" />{en ? journal.english : journal.label}
        </NavLink>}
        {!compact && <MobileMenu />}
      </div>
    </div>
  </header>
}

function MobileTabs() {
  const tabs = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!tabs.current || !window.ResizeObserver) return
    const root = document.documentElement
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.getBoundingClientRect().height
      root.style.setProperty('--vl-tabs-height', height ? 'calc(' + Math.ceil(height + 18) + 'px + env(safe-area-inset-bottom))' : '0px')
    })
    observer.observe(tabs.current)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--vl-tabs-height')
    }
  }, [])
  return <nav className="vl-tabs" aria-label="Lối tắt" ref={tabs}>
    {shortcuts.map(page => <SectionLink page={page} key={page.href} icon />)}
  </nav>
}

function Footer() {
  const {en} = useTour()
  const shore = getPlaceById('P01')?.image
  return <footer className="vl-footer">
    {shore && <img className="vl-footer-shore" src={shore.src} alt="" loading="lazy" decoding="async" />}
    <div className="vl-shell-width vl-footer-inner">
      <div className="vl-footer-brand">
        <Wordmark />
        <span>Vinh Lộc, thành phố Huế</span>
      </div>
      <nav aria-label="Điều hướng cuối trang">
        {destinations.map(({ href, label, english }) => <NavLink to={href} key={href}>{en ? english : label}</NavLink>)}
        <a href="/images/credits.html">{en ? "Credits" : "Nguồn ảnh"} <ArrowUpRight size={14} aria-hidden="true" /></a>
      </nav>
    </div>
  </footer>
}

export default function AppLayout() {
  const en = useTourPreferences()
  useEffect(() => { document.documentElement.lang = en ? "en" : "vi" }, [en])
  const { pathname, hash, search, key } = useLocation()
  const navigationType = useNavigationType()
  const previous = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const compact = pathname.startsWith('/q/')

  useEffect(() => {
    if (pathname === '/' && hash === '#tuyen') document.getElementById('tuyen')?.scrollIntoView?.()
    if (pathname !== previous.current && navigationType === 'PUSH' && !hash && !new URLSearchParams(search).has('chon')) {
      window.scrollTo({top:0,behavior:'instant'})
      main.current?.focus({ preventScroll: true })
    }
    previous.current = pathname
  }, [pathname, hash, search, navigationType, key])

  return <div className="vl-shell">
    <a className="vl-skip" href="#noi-dung">Đến nội dung chính</a>
    <Header key={compact ? 'qr' : 'site'} compact={compact} />
    <main id="noi-dung" tabIndex={-1} ref={main}><Outlet /></main>
    {compact ? <footer className="vl-qr-footer vl-shell-width">
      <Link to={journal.href}><Footprints size={16} aria-hidden="true" />{en ? journal.english : journal.label}</Link>
      <a href="/images/credits.html">{en ? "Credits" : "Nguồn ảnh"} <ArrowUpRight size={14} aria-hidden="true" /></a>
    </footer> : <Footer />}
    {!compact && <MobileTabs />}
  </div>
}
