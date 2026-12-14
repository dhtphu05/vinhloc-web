// Run after rendering both languages. Nothing is decoded on the visitor's phone until play.
import { execFileSync } from 'node:child_process'
import { readdirSync, writeFileSync } from 'node:fs'

const dir = 'src/features/guide/audio/'
const tracks = readdirSync(dir).filter(file=>file.endsWith('.mp3')).sort()
const metadata = tracks.map(file=>{
  const pcm = execFileSync('ffmpeg',['-v','error','-i',dir+file,'-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:2e6})
  const samples = new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2)
  const seconds = Number((samples.length/8000).toFixed(2))
  if (seconds<35 || seconds>60) throw Error(file+' duration '+seconds)
  const step = samples.length/48
  const energy = Array.from({length:48},(_,i)=>{
    const section = samples.subarray(i*step,(i+1)*step)
    return Math.sqrt(section.reduce((sum,n)=>sum+n*n,0)/section.length)
  })
  const peak = Math.max(...energy)
  if (!peak) throw Error('Silent '+file)
  const bars = energy.map(n=>Math.max(8,Math.round(100*n/peak)))
  return [file.slice(0,-4),{seconds,bars}]
})
writeFileSync('data/demo/audio-meta.json',JSON.stringify(Object.fromEntries(metadata))+'\n')
console.log(tracks.length+' tracks')
