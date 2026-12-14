import MapBoundary from '@/features/explore/MapBoundary'
import { useMemo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Plus, ChevronUp, BedDouble, CookingPot, Layers, LayoutGrid, Navigation, Phone, QrCode, Star, Utensils, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, ChevronDown, Landmark, List, Map as MapIcon, MapPin, RotateCcw, Route, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PlaceDirectory, { Thumbnail } from '@/features/explore/PlaceDirectory'
import EditorialPhoto from '@/features/explore/EditorialPhoto'
import { catalog, routePlaces, type Place } from '@/shared/lib/catalog'
import { canDirect, tourName, tourPlaces, tours, useTour } from '@/shared/lib/tours'
import SheetHandle from '@/shared/ui/SheetHandle'
import { categories, englishCategories, englishScopes, filterPlaces, getPin, scopes } from '@/features/explore/mapData'
import { allowStamp, demo, research } from '@/shared/lib/experience'
import { useJourney } from '@/features/check-in/useJourney'
import '@/features/explore/explore.css'
import '@/features/explore/field-guide.css'
import MapCanvas from '@/features/explore/MapCanvas'
import TripPlanner, { useTrip } from '@/features/explore/TripPlanner'
import { canPlan } from '@/features/explore/trip'
import NearbyPanel, { LocationButtons, MapDock, type Anchor } from '@/features/explore/NearbyPanel'
import AddressSearch from '@/features/explore/AddressSearch'
import { around, distanceKm, distanceText, usePosition } from '@/features/explore/nearby'
import '@/features/explore/map.css'
import '@/features/explore/map-v2.css'

const filterIcons = {all:LayoutGrid, route:QrCode, sights:Landmark, 'nha-nghi':BedDouble, 'quan-an':CookingPot, 'nha-hang':Utensils}


export default function MapPage() {
  const [params, setParams] = useSearchParams()
  const {en, href} = useTour()
  const activeTour = tours.find(tour => tour.slug === params.get('tuyen'))
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const query = params.get('tim') || ''
  const region = params.get('vung') || ''
  const scope = Object.hasOwn(scopes, region) ? region : 'all'
  const kind = params.get('loai') || ''
  const category = Object.hasOwn(categories, kind) ? kind : 'all'
  const expanded = catalog.places.some(place => place.nearby)
  const hasRoutes = catalog.routes.length > 0
  const search = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLElement>(null)
  const pinTrigger = useRef<HTMLElement | null>(null)
  const selection = useRef<HTMLAnchorElement>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const { stamps } = useJourney()
  const visited = new Set(allowStamp ? stamps.map(s => s.placeId) : [])
  const gps=usePosition()
  const trip=useTrip({en,position:gps.position,visited,requestLocation:gps.read})
  const [near,setNear]=useState(false)
  const [anchor,setAnchor]=useState<Anchor>()
  const [radius,setRadius]=useState(3)
  const [large,setLarge]=useState(false)
  const origin=near ? anchor??gps.position : undefined
  const distanceFrom=origin??gps.position
  const nearbyStart=near && anchor?.id ? catalog.places.find(p=>p.id===anchor.id) : undefined
  const filtered = useMemo(() => filterPlaces(activeTour ? tourPlaces(activeTour) : [
    ...routePlaces, ...catalog.places.filter(p => !catalog.route.placeIds.includes(p.id)),
  ], query, scope, category), [query, scope, category, activeTour])
  const matches=useMemo(()=>origin ? around(filtered,origin,radius,anchor?.id) : filtered,[filtered,origin,radius,anchor])
  const placesWithPins = useMemo(() => matches.filter(getPin), [matches])
  const selected = trip.open ? undefined : placesWithPins.find(p => p.id === params.get('diem'))
  const pin = selected && getPin(selected)
  const approach = selected?.referencePin?.approach
  const checkIns = matches.filter(p=>p.qrEnabled && p.access!=='paused')
  const previewIndex = Math.max(0,matches.findIndex(place => place.id === params.get('diem')))
  const preview = matches[previewIndex]
  const hasMap=placesWithPins.length>0 || !!origin || trip.open
  const showMap = trip.open || params.get('xem') === 'ban-do' || (params.get('xem') !== 'danh-sach' && hasMap)

  function placeHref(place: Place) {
    const path = '/diem/' + place.slug
    return activeTour ? href(path, activeTour) : path + (en ? '?lang=en' : '')
  }

  function update(values: Record<string, string>) {
    if (trip.open) trip.close()
    if ('tim' in values || 'tuyen' in values) {
      if(near) gps.stop()
      setNear(false)
    }
    if ('diem' in values) setLarge(false)
    const next = new URLSearchParams(params)
    for (const [key,value] of Object.entries(values)) {
      if (value) next.set(key,value)
      else next.delete(key)
    }
    if (values.tuyen) {
      if (scope === 'nearby') next.delete('vung')
      if (!['all','sights','route'].includes(category)) next.delete('loai')
    }
    if (values.vung === 'nearby' || ['nha-nghi','quan-an','nha-hang'].includes(values.loai)) next.delete('tuyen')
    setParams(next, {replace:true, preventScrollReset:true, flushSync:true})
  }
  function openNear(point?:Anchor) {
    update({xem:'ban-do',tim:'',tuyen:'',diem:'',vung:'',...(point?{loai:''}:{})})
    setNear(true)
    setAnchor(point)
    gps.stop()
    if(!point) gps.read()
  }
  function plan(action:()=>void) {
    gps.stop()
    setNear(false)
    update({xem:'ban-do',diem:''})
    action()
    requestAnimationFrame(()=>panel.current?.scrollIntoView?.({block:'nearest',behavior:'instant'}))
  }
  function selectPin(id: string) {
    const clearFilters=trip.open && !placesWithPins.some(place=>place.id===id)
    gps.stop()
    const active = document.activeElement
    pinTrigger.current = active instanceof HTMLElement && active.matches('.xp-pin-link,.xp-marker') ? active : null
    update({xem:'ban-do', diem:id,...(clearFilters?{loai:'',tim:'',vung:'',tuyen:''}:{})})
    requestAnimationFrame(() => {
      if (pinTrigger.current) selection.current?.focus({preventScroll:true})
      panel.current?.scrollIntoView?.({block:'nearest', behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
    })
  }
  function clearPin() {
    update({diem:''})
    pinTrigger.current?.focus({preventScroll:true})
  }
  function showList() {
    gps.stop()
    update({xem:'danh-sach'})
    listHeading.current?.focus()
  }
  useEffect(() => {
    if (window.location.hash === '#kham-pha-them') listHeading.current?.focus()
  }, [])
  function retry() { setFailed(false); setAttempt(n => n + 1) }

  const canvas = showMap && !failed && hasMap
  const activeFilter = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button=activeFilter.current
    const row=button?.parentElement
    if (!button || !row || row.scrollWidth<=row.clientWidth) return
    const {left,width}=button.getBoundingClientRect()
    const bounds=row.getBoundingClientRect()
    if (left<bounds.left || left+width>bounds.right-12) {
      row.scrollBy({left:left-bounds.left+(width-bounds.width)/2,behavior:'instant'})
    }
  },[category,canvas,en])
  const mapUnavailable = failed || placesWithPins.length > 0
  const searchLabel = en ? 'Search places' : 'Tìm địa điểm'
  const fallback = (chunkFailed = false) => !matches.length ? null : <>
    {preview && <div className="xp-index-plate">
      <div className="xp-index-image" key={preview.id}>
        <EditorialPhoto photo={preview.image} className="xp-photo" eager fallback={<div className="xp-blank-plate">
          <Landmark size={42} aria-hidden="true" />
          <p>{en && preview.english ? preview.english.summary : preview.summary}</p>
        </div>} />
      </div>
      <div className="xp-index-caption">
        <div className="xp-index-name" aria-live="polite" aria-atomic="true">
          <small>{en ? 'Place' : 'Điểm dừng'} {String(previewIndex + 1).padStart(2, '0')} / {String(matches.length).padStart(2, '0')}</small>
          <h2>{preview.name}</h2>
        </div>
        <Link className="xp-plate-link" to={placeHref(preview)} state={{mapSearch:'?' + params}} viewTransition>{en ? 'View place' : 'Xem địa điểm'} <ArrowRight size={16} /></Link>
        {matches.length > 1 && <div className="xp-plate-controls">
          <button aria-label={en ? 'Previous place' : 'Điểm trước'} disabled={previewIndex === 0} onClick={() => update({diem:matches[previewIndex - 1].id})}><ChevronLeft size={19} /></button>
          <button aria-label={en ? 'Next place' : 'Điểm tiếp theo'} disabled={previewIndex === matches.length - 1} onClick={() => update({diem:matches[previewIndex + 1].id})}><ChevronRight size={19} /></button>
        </div>}
      </div>
    </div>}
    <div className="xp-map-message">
    <div className="xp-map-status"><MapPin size={17} aria-hidden="true" /><h3>{
      mapUnavailable ? (en ? 'Map unavailable' : 'Bản đồ chưa tải được')
        : (en ? 'No verified locations yet' : 'Chưa có vị trí đã xác minh')}</h3></div>
    <p>{en ? 'You can still explore these places in the list.' :
      mapUnavailable ? 'Bạn vẫn có thể xem các điểm dừng.' : 'Bạn có thể tìm hiểu từng điểm trong danh sách khi chờ ghim trên bản đồ.'}</p>
    <div className="xp-actions">
      <button className="xp-outline" onClick={showList}><List size={17} />{en ? 'View list of places' : 'Xem danh sách điểm dừng'}</button>
      {placesWithPins.length > 0 && <button className="xp-text-button" onClick={chunkFailed ? () => window.location.reload() : retry}><RotateCcw size={16} />{en ? 'Retry' : 'Thử lại'}</button>}
    </div>
  </div></>

  return <div className="xp-page xp-map-page" data-canvas={canvas} data-planning={trip.open && canvas} data-near={near}>
    <header className="xp-heading">
      <h1>{en ? 'Vinh Lộc map' : 'Bản đồ Vinh Lộc'}</h1>
      <div className="xp-search-tools">
        <div className="xp-directory-search">
        <Search size={19} aria-hidden="true" />
        <input ref={search} aria-label={searchLabel} placeholder={searchLabel} type="search" value={query}
          onKeyDown={event=>{if(event.key==='Enter' && !event.nativeEvent.isComposing) event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('.v2-geocode-button')?.click()}}
          onChange={e => update({tim:e.target.value,diem:''})} />
        {query.trim().length>=3 && import.meta.env.MAPBOX_PUBLIC_TOKEN && <AddressSearch query={query} en={en} onPick={openNear}/>}
        {query && <button aria-label={en ? 'Clear search' : 'Xóa tìm kiếm'} onClick={() => {update({tim:'',diem:''}); search.current?.focus()}}><X size={17} /></button>}
        </div>
        {expanded && <label className="xp-region" data-filtered={scope!=='all'}>
          <Layers size={20} aria-hidden="true" />
          <select value={scope} aria-label={en ? 'Area' : 'Khu vực'} onChange={e => update({vung:e.target.value === 'all' ? '' : e.target.value,diem:''})}>
            {Object.entries(en ? englishScopes : scopes).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>}
      </div>
      <div className="xp-view-switch" role="group" aria-label={en ? 'View mode' : 'Chế độ xem'}>
        <button onClick={showList} aria-label={en ? 'List' : 'Danh sách'} aria-pressed={!showMap}><List size={19} /></button>
        <button onClick={() => update({xem:'ban-do'})} aria-label={en ? 'Map' : 'Bản đồ'} aria-pressed={showMap}><MapIcon size={18} /></button>
      </div>
    </header>
    {(hasRoutes || expanded) && <div className="xp-filters">
      {hasRoutes && <div className="xp-tour-picker" data-filtered={!!activeTour}>
        <label className="xp-region">
          <Route size={18} aria-hidden="true" />
          <select value={activeTour?.slug ?? ''} aria-label={en ? 'Explore a route' : 'Chọn tuyến khám phá'}
            onChange={event => update({tuyen:event.target.value,diem:''})}>
            <option value="">{en ? 'All routes' : 'Tất cả tuyến'}</option>
            {catalog.routes.map(tour => <option key={tour.id} value={tour.slug}>{tourName(tour,en)}</option>)}
            <option value={catalog.route.slug}>{en ? 'Sample' : 'Lượt đi mẫu'} · {tourName(catalog.route,en)}</option>
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
        {activeTour && <Link to={'/tuyen/' + activeTour.slug + (en ? '?lang=en' : '')}
          aria-label={en ? 'View route' : 'Xem tuyến'}><ArrowRight size={19} /></Link>}
      </div>}
      {expanded && <div className="xp-scopes" role="group" aria-label={en ? 'Filter places' : 'Lọc địa điểm'}>
        {Object.entries(filterIcons).map(([id,Icon]) => {
          const label = (en ? englishCategories : categories)[id as keyof typeof categories]
          return <button key={id} ref={category === id ? activeFilter : null} aria-pressed={category === id} onClick={() => update({loai:id === 'all' ? '' : id,diem:''})}>
            <Icon size={16} aria-hidden="true" />{label}
          </button>
        })}
      </div>}
    </div>}
    <div className="xp-map-layout" data-view={showMap ? 'map' : 'list'}>
      <section className="xp-list-panel" aria-labelledby="kham-pha-them">
        <div className="xp-list-title">
          <h2 id="kham-pha-them" tabIndex={-1} ref={listHeading}>{en ? 'Places' : 'Các điểm dừng'}</h2>
          <span role="status">{matches.length} {en ? (matches.length === 1 ? 'place' : 'places') : 'địa điểm'}</span>
        </div>
        <PlaceDirectory origin={distanceFrom} tour={activeTour} en={en} placeHref={placeHref} places={matches} visited={visited} selectPin={selectPin}
          selectedId={placesWithPins.length && !failed ? selected?.id : preview?.id} />
      </section>
      <section aria-label={en ? 'Route map' : 'Bản đồ tuyến'} ref={panel} className="xp-map-panel">
        {!hasMap || failed ? fallback() :
          <MapBoundary key={attempt} fallback={fallback(true)}>
            <MapCanvas focusLocal={!origin && !activeTour && !query && scope==='all' && category==='all'} en={en} routeIds={trip.open?undefined:activeTour?.placeIds}
              places={trip.open && trip.stops.length ? trip.stops : placesWithPins} selectedId={selected?.id ?? null} visited={visited}
              onSelect={selectPin} onFailure={()=>setFailed(true)} position={gps.position} locateRequest={gps.locateRequest}
              following={gps.following} onStopFollowing={gps.stop} planning={trip.open} route={trip.route}
              origin={origin} nearbyRadius={origin?radius:undefined}/>
            <LocationButtons gps={gps} en={en} show={!trip.open && !near && !selected}/>
            {trip.open ? <TripPlanner trip={trip} en={en}/> : selected && pin ? <div className="xp-map-sheet v2-place" data-large={large} key={selected.id} aria-live="polite"
              role="dialog" aria-label={selected.name} onKeyDown={event => { if (event.key === 'Escape') clearPin() }}>
              <SheetHandle onDismiss={clearPin} onExpand={()=>setLarge(true)}/>
              <div className="xp-selection">
                <Thumbnail place={selected} />
                <div className="xp-pin-title">
                  <small>{en ? selected.english?.name ?? selected.area : selected.kind}</small>
                  <strong>{selected.name}</strong>
                  <p>{distanceFrom && <b>{distanceText(distanceKm(distanceFrom,pin),en)} · </b>}{selected.venue?.rating && <span className="xp-venue-rating"><Star size={13} fill="currentColor"/>{selected.venue.rating.score}/{selected.venue.rating.scale} · </span>}{selected.area}</p>
                </div>
                <button className="v2-expand" aria-label={en?'Expand place':'Mở rộng thẻ'} aria-expanded={large} onClick={()=>setLarge(!large)}><ChevronUp size={18}/></button>
                <button aria-label={en ? 'Show all pins' : 'Xem tất cả ghim'} onClick={clearPin}><X size={18} /></button>
              </div>
              {canPlan(selected) && <div className="v2-actions">
                <button onClick={()=>plan(()=>trip.start(selected,nearbyStart))}><Navigation size={17}/>{en?'Directions':'Chỉ đường'}</button>
                <button onClick={()=>plan(()=>trip.add(selected))}><Plus size={18}/>{en?'Add stop':'Thêm điểm'}</button>
              </div>}
              <p className="xp-pin-copy">{en && selected.english ? selected.english.summary : selected.summary}</p>
              <div className="xp-position">
                <span><MapPin size={16} aria-hidden="true"/>{approach ? (en?approach.en:approach.vi) : selected.referencePin?.area ? (en?'Area marker':'Mốc khu vực') : selected.referencePin ? (en?'Reference pin':'Ghim tham khảo') : (en?'Verified entrance':'Lối vào đã xác minh')}</span>
                <span>{selected.referencePin && '≈ '}{pin.lat.toFixed(6)}, {pin.lng.toFixed(6)}</span>
                {selected.referencePin && <a href={selected.referencePin.url} title={selected.referencePin.label} target="_blank" rel="noreferrer">
                  {en ? 'Pin source' : 'Nguồn vị trí'}<ArrowUpRight size={13} aria-hidden="true" /></a>}
              </div>
              <div className="xp-pin-actions">
                {demo && !research && selected.qrEnabled && selected.access!=='paused' ?
                  <Link to={href('/q/'+selected.slug,activeTour)}><QrCode size={17}/>{visited.has(selected.id)?(en?'Your stamp':'Xem dấu'):'Check-in'}</Link>
                  : selected.venue?.phone && <a href={'tel:'+selected.venue.phone.value}><Phone size={16}/>{en?'Call':'Gọi điện'}</a>}
                <a href={'https://www.google.com/maps/'+(canDirect(selected)?'dir/?api=1&destination=':'search/?api=1&query=')+pin.lat+'%2C'+pin.lng} target="_blank" rel="noreferrer">
                  <Navigation size={16}/>{canDirect(selected) ? (en?'Directions':'Chỉ đường') : (en?'Open Google Maps':'Mở Google Maps')}</a>
                <Link ref={selection} to={placeHref(selected)} state={{mapSearch:'?' + params.toString()}}>
                  {en ? 'View place' : 'Xem địa điểm'} <ArrowRight size={16} /></Link>
              </div>
            </div> : near ? <NearbyPanel gps={gps} en={en} origin={origin} anchor={anchor} radius={radius} setRadius={setRadius}
              places={origin?matches:[]} onSelect={selectPin} onClose={()=>{gps.stop();setNear(false)}}
              onAnchor={point=>{gps.stop();setAnchor(point);if(!point) gps.read()}}/> : <>
            <MapDock en={en} total={trip.stops.length} near={()=>openNear()} plan={()=>plan(()=>trip.start())}/>
            {checkIns.length>0 && allowStamp && <div className="xp-map-progress">
              <QrCode size={14} aria-hidden="true"/>{checkIns.filter(p=>visited.has(p.id)).length}/{checkIns.length} {en?'checked in':'điểm check-in'}
            </div>}
            <p className="xp-map-note"><MapPin size={15} />
              {placesWithPins.length}/{matches.length} {placesWithPins.some(p => p.referencePin)
                ? (en ? 'places with reference pins' : 'địa điểm có ghim tham khảo') : (en ? 'verified locations' : 'vị trí đã xác minh')}
              <span>{en ? 'Tap a pin with a plus to zoom in' : 'Chạm ghim có dấu cộng để phóng to'}</span>
            </p></>}
          </MapBoundary>}
      </section>
    </div>
  </div>
}
