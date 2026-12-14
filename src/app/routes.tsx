import { isRouteErrorResponse, Link, useRouteError, type RouteObject } from 'react-router-dom'
import AppLayout from './AppLayout'
import { catalog } from '@/shared/lib/catalog'
import LandingPage from '@/pages/LandingPage'
import NotFoundPage from '@/pages/NotFoundPage'

function ResourceError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return <section className="mx-auto max-w-2xl px-5 py-16" role="alert">
    <h1 className="mb-4 text-3xl font-semibold">Nội dung chưa tải được</h1>
    <p>Kiểm tra kết nối rồi mở lại trang.</p>
    <div className="mt-6 flex flex-wrap items-center gap-6"><button className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground" onClick={() => window.location.reload()}>Thử lại</button><Link className="inline-flex min-h-11 items-center text-primary" to="/">Về trang chủ</Link></div>
  </section>
}

export const AppRoutes: RouteObject[] = [{
  element:<AppLayout />,
  children:[{
    errorElement:<ResourceError />,
    children:[
      {index:true, element:<LandingPage />},
      {path:'tuyen/' + catalog.route.slug, lazy:async () => ({Component:(await import('@/pages/HomePage')).default})},
      ...(import.meta.env.VITE_APP_MODE !== 'pilot' && !import.meta.env.VITE_EXPERIENCE_VARIANT ? [{path:'demo-qr', lazy:async () => ({Component:(await import('@/pages/DemoQRPage')).default})}] : []),
      {path:'tuyen/:slug',lazy:async () => ({Component:(await import('@/pages/TourPage')).default})},
      {path:'ban-do',lazy:async () => ({Component:(await import('@/pages/MapPage')).default})},
      {path:'diem/:slug',lazy:async () => ({Component:(await import('@/pages/PlacePage')).default})},
      {path:'q/:slug',lazy:async () => ({Component:(await import('@/pages/CheckInPage')).default})},
      {path:'hanh-trinh',lazy:async () => ({Component:(await import('@/pages/JourneyPage')).default})},
      {path:'gioi-thieu',lazy:async () => ({Component:(await import('@/pages/AboutPage')).default})},
      {path:'*',element:<NotFoundPage />}
    ]
  }]
}]
