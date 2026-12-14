// Verify the files that Vercel will serve, including any copied static assets.
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { loadEnv } from 'vite'

const outputDir = process.argv[2] || 'dist'
const env = loadEnv('production', process.cwd(), 'VITE_')
const mode = env.VITE_APP_MODE || 'demo'
const includeFilms = mode === 'demo' && !env.VITE_EXPERIENCE_VARIANT
const demo = JSON.parse(await readFile('data/demo/catalog.json','utf8'))
const filmIds = demo.places.filter(place => place.qrEnabled).map(place => place.id.toLowerCase())
const missing = new Set(filmIds.flatMap(id => [id + '.mp4', id + '.webp', id + '-vi.mp3', id + '-en.mp3']))
const forbidden = ['eligible_for_public_routing', 'verification_action', 'route_candidates', 'consent_to_publish']
if (!includeFilms) forbidden.push('/api/demo-stamps','Kỷ niệm mẫu','Nghe thuyết minh')
if (mode === 'pilot') {
  forbidden.push('<section id="co-so">')
  for (const {venue} of demo.places) {
    if (venue?.phone) forbidden.push(venue.phone.value)
    if (venue?.preview) forbidden.push(...venue.preview.images.map(image => image.src))
    if (venue?.facebookAlbum) forbidden.push(venue.facebookAlbum)
  }
  const pilot = JSON.parse(await readFile('data/public-catalog.json','utf8'))
  for (const group of ['providers','products','offerings','stories']) {
    const published = new Set(pilot[group].map(item => item.id))
    for (const item of demo[group].filter(item => !published.has(item.id))) {
      forbidden.push(JSON.stringify(item.id))
    }
  }
}
async function check(dir) {
  for (const file of await readdir(dir,{withFileTypes:true})) {
    const path = join(dir,file.name)
    if (file.isDirectory()) {await check(path); continue}
    if (mode === 'pilot' && /^(co-so-|mon-).*\.webp$/.test(file.name)) {
      throw new Error('Ảnh cơ sở demo trong bản thí điểm: ' + file.name)
    }
    const track = /^(p\d+-(?:vi|en))-.+\.mp3$/.exec(file.name)
    if (track && (!includeFilms || !missing.delete(track[1]+'.mp3'))) {
      throw new Error('Bản thu ngoài danh mục ' + file.name)
    }
    const film = /^(p\d+)-.+\.(mp4|webp)$/.exec(file.name)
    if (film) {
      if (!includeFilms) throw new Error('Tư liệu chào demo lọt vào bản dựng ' + file.name)
      missing.delete(film[1] + '.' + film[2])
    }
    if (!includeFilms && (file.name === 'demo-stamp-places.json' || file.name.startsWith('DemoQRPage-'))) {
      throw new Error('Bộ QR thử có trong bản dựng ' + mode)
    }
    if (/^(?:Du-lieu-|Dau-chan-Vinh-Loc-Dac-ta)|\.xlsx$/i.test(file.name)) {
      throw new Error('Tệp nội bộ trong bản dựng: ' + relative(outputDir, path))
    }
    if (!/\.(?:json|m?js|html|map)$/.test(file.name)) continue
    const content = await readFile(path,'utf8')
    if (forbidden.some(value => content.includes(value))) {
      throw new Error('Bản dựng chứa dữ liệu ngoài catalog đã chọn: ' + relative(outputDir,path))
    }
  }
}
await check(outputDir)
if (includeFilms && missing.size) throw new Error('Thiếu tư liệu chào ' + [...missing].join(', '))
console.log('Đã kiểm tra dữ liệu trong dist · ' + mode)
