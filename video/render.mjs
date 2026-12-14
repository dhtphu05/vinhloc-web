import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const dir = '../src/features/welcome/media'
mkdirSync(dir, { recursive: true })
const clips = process.argv.includes('--verify')
  ? JSON.parse(readFileSync('../data/demo/catalog.json', 'utf8')).places
    .filter(place => place.qrEnabled).map(place => place.id.toLowerCase())
  : ['p01', 'p02', 'p05']

function verify(path) {
  const metadata = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path,
  ]))
  const [video] = metadata.streams
  assert.equal(metadata.streams.length, 1)
  assert.equal(video.codec_name, 'h264')
  assert.equal(video.pix_fmt, 'yuv420p')
  assert.equal(video.width, 720)
  assert.equal(video.height, 1280)
  assert.equal(video.r_frame_rate, '30/1')
  assert.equal(Number(video.nb_frames), 180)
  assert.equal(Number(metadata.format.duration), 6)
  assert(Number(metadata.format.size) < 2_000_000)
  // A compositor glitch can corrupt one frame while the H.264 stream still decodes.
  const stats = execFileSync('ffmpeg', [
    '-v', 'error', '-xerror', '-i', path, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-',
    '-f', 'null', '-',
  ]).toString()
  const changes = [...stats.matchAll(/YDIF=(\S+)/g)].map(match => Number(match[1]))
  assert.equal(changes.length, 180)
  assert(Math.max(...changes) < 12, 'Chuyển cảnh đột ngột trong ' + path)
  const poster = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'stream=codec_name,width,height', '-of', 'csv=p=0',
    path.replace(/\.mp4$/, '.webp'),
  ])
  assert.equal(poster.toString().trim(), 'webp,720,1280')
  console.log(path, metadata.format.size, 'bytes')
}

for (const id of clips) {
  const path = dir + '/' + id
  if (process.argv.includes('--verify')) {
    verify(path + '.mp4')
    continue
  }
  if (process.argv[2] && !process.argv.includes(id)) continue
  execFileSync('remotion', [
    'render', 'index.tsx', id, path + '.mp4', '--public-dir=../public/images',
    '--concurrency=4', '--gl=swiftshader', '--crf=20', '--image-format=png', '--muted', '--overwrite',
    ...(process.env.CHROME ? ['--browser-executable=' + process.env.CHROME] : []),
  ], { stdio: 'inherit' })
  const first = execFileSync('ffmpeg', [
    '-v', 'error', '-i', path + '.mp4', '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-',
  ], { maxBuffer: 4_000_000 })
  execFileSync('cwebp', ['-quiet', '-q', '89', '-o', path + '.webp', '--', '-'], { input: first })
  verify(path + '.mp4')
}
