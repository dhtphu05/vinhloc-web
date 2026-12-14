// Render the additional QR films locally with the site's own drawings and photos.
import { chromium } from 'playwright'
import ts from 'typescript'
import { createRequire } from 'node:module'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../',import.meta.url))
const dir = join(root,'src/features/welcome/media')
const demo = JSON.parse(readFileSync(join(root,'data/demo/catalog.json'),'utf8'))
// Camera centre in the original 800×500 illustration, first and last frames.
const clips = {
  p03:['photo',395,396,1.20,1], p09:['photo',406,475,1.02,1.2],
  p10:['lagoon',473,388,1.14,1.01], p17:['sea',513,403,1.13,1.02],
  p14:['village',379,400,1.01,1.17], p15:['village',443,383,1.1,1.01],
  p06:['photo',416,358,1.18,1.01], p07:['photo',510,548,1.03,1.16],
  p16:['village',400,437,1.18,1.03], p21:['sea',365,472,1.04,1.14],
  p22:['village',470,407,1.26,1.01], p23:['photo',393,421,1.12,1.01],
}

function drawing(id) {
  const component = {}
  const {outputText} = ts.transpileModule(readFileSync(join(root,'src/features/home/TourArt.tsx'),'utf8'), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022},
  })
  new Function('exports','require',outputText)(component,createRequire(import.meta.url))
  return renderToStaticMarkup(createElement(component.default,{id}))
}

async function scene({id,settings,source}) {
  const [kind,start,end,from,to] = settings
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 1280
  const ctx = canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const photo = kind === 'photo'
  const lagoon = kind === 'lagoon'
  const sea = kind === 'sea'
  const village = kind === 'village'
  const layers = []
  async function load(src) {
    const image = new Image()
    image.src = src
    await image.decode()
    layers.push(await createImageBitmap(image))
  }
  if (photo) await load(source)
  else {
    const el = document.createElement('div')
    const palettes = {
      p16:{'78b7b4':'5d8ec1','ffdf99':'feefd0','d36135':'bd553f','edac5f':'d9955c'},
      p22:{'78b7b4':'62547d','ffdf99':'ffad7a','d36135':'566773','873926':'263748','f0a453':'c36a45','ffecd1':'f3bdd0'},
    }
    el.innerHTML = source.replace(/#([0-9a-f]{6})/g,(hex,key)=>palettes[id]?.[key] ? '#'+palettes[id][key] : hex)
    const [defs,...nodes] = el.firstChild.children
    nodes.pop() // Exclude the still paper texture, which flickers under camera movement.
    const groups = lagoon ? [0,2,4,8,10,11] : sea ? [0,2,5,13,16,18,24] : [0,2,4,9,39]
    const birds = sea ? 4 : 3
    nodes[birds].replaceChildren()
    for (const [i,start] of groups.entries()) {
      const body = nodes.slice(start,groups[i+1]).map(n=>n.outerHTML).join('')
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 800 500">'+defs.outerHTML+body+'</svg>'
      await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
    }
  }

  function backdrop(t, pan) {
    const zoom = from + (to-from)*pan
    const h = photo ? 800 * layers[0].height / layers[0].width : 500
    const cx = start + (end-start)*pan
    const cy = h/2 + (id==='p03' ? -26*(1-pan) : village ? -25*(zoom-1) : 26*(zoom-1))
    const scale = 1280*zoom/h
    ctx.save()
    ctx.translate(360,640)
    ctx.scale(scale,scale)
    ctx.translate(-cx,-cy)
    layers.forEach((image,i)=>{
      let x = 0, y = 0
      if (i===1) x = 34*t
      if (sea && i===3) y = 4*Math.sin(10*t)
      if (lagoon && i===3) x = 4*Math.sin(8*t)
      if ((sea || lagoon) && i===4) {
        x = (lagoon ? -44 : 42)*pan
        y = 1.6*Math.sin(t*14)
      }
      if (village && i===4) x = 15*(pan-.5)
      ctx.drawImage(image,x,y,800,h)
    })
    ctx.restore()
  }

  function details(t) {
    if (photo) return
    if (id==='p22') {
      ctx.save()
      ctx.translate(118,-10)
      ctx.rotate(.06*Math.sin(t*13))
      ctx.fillStyle='#38232e'
      ctx.fillRect(-4,0,8,135)
      ctx.fill(new Path2D('M-70 247Q-47 229 -47 178Q-45 135 -11 127H11Q45 135 47 178Q47 229 70 247Z'))
      ctx.fillStyle='#bd7940'
      ctx.fill(new Path2D('M-40 212Q-40 145 -15 144L-21 212ZM-55 230H55L66 241H-66Z'))
      ctx.translate(0,247)
      ctx.rotate(.14*Math.cos(t*13))
      ctx.fillRect(-4,0,8,80)
      ctx.fillStyle='#762525'
      ctx.fill(new Path2D('M-14 69H14L33 178L0 168L-28 175Z'))
      ctx.restore()
    }
    ctx.lineCap='round'
    for (let i=0;i<4;i++) {
      const x=85+i*74+t*412
      const y=178+Math.sin(i*5+t*4)*31+i*13
      const wing=Math.sin(t*27+i*3)*9-8
      ctx.beginPath()
      ctx.moveTo(x-18,y+wing)
      ctx.quadraticCurveTo(x-6,y-5,x,y)
      ctx.quadraticCurveTo(x+6,y-6,x+18,y+wing)
      ctx.lineWidth=3.5
      ctx.strokeStyle='#22373e'
      ctx.stroke()
    }
    if (village) {
      for (let i=0;i<21;i++) {
        const x=(i*153+115*t)%780-30
        const y=(i*101+280*t)%1300-10
        ctx.beginPath()
        ctx.ellipse(x,y,3+2*Math.sin(t*12+i),7,i+9*t,0,2*Math.PI)
        ctx.fillStyle=i%2?'#fff9c995':'#f8b74aac'
        ctx.fill()
      }
    }
  }

  function stillLife(pan) {
    if (id!=='p15' && id!=='p21' && id!=='p16') return
    ctx.save()
    ctx.translate(360-(end-start)*pan,1000+pan*25)
    function shape(color,d) {
      ctx.fillStyle=color
      ctx.fill(new Path2D(d))
    }
    if(id==='p16'){
      for (const [x,y,scale] of [[-266,30,1.2],[198,-18,1],[-67,168,.8]]) {
        ctx.save()
        ctx.translate(x+18*pan,y)
        ctx.scale(scale,scale)
        shape('#286151','M0 -60Q-15 82 42 350H48Q-5 70 6 -60ZM34 100Q9 -33 -160 -2Q-132 115 34 100ZM22 146Q76 4 197 46Q154 174 22 146Z')
        shape('#d05451','M0 0Q-87 0 -101 -83Q-29 -84 0 -40Q46 -92 101 -83Q58 -3 0 0Z')
        shape('#ff9276','M0 -10Q-65 -14 -61 -119Q-20 -119 0 -65Q22 -110 63 -121Q65 -19 0 -10Z')
        shape('#ffe0ad','M0 -12Q-60 -69 0 -151Q62 -74 0 -12Z')
        ctx.restore()
      }
      ctx.restore()
      return
    }
    shape('#54332b','M-450 52h900v300h-900Z')
    shape('#bf7840','M-450 58h900v25h-900Z')
    if (id==='p21') {
      for (const x of [-232,183]) {
        ctx.save()
        ctx.translate(x,12)
        shape('#a8492d','M-180 -112h360Q158 56 0 56Q-164 56 -180 -112Z')
        shape('#854734','M-178 -112Q0 -177 178 -112Q0 -38 -178 -112Z')
        for(let j=0;j<3;j++) for(let i=0;i<5-j;i++) {
          ctx.beginPath()
          ctx.arc(-130+65*i+33*j,-119-44*j,35,0,Math.PI*2)
          ctx.fillStyle = x<0 ? ['#fdc865','#ef9234','#f1a936'][i%3] : ['#94ae57','#719449','#a4be59'][i%3]
          ctx.fill()
        }
        shape('#f3bd6b','M-186 -125Q0 -80 186 -125L175 -86Q0 -44 -175 -86ZM-155 -49Q0 -13 155 -49L147 -33Q0 1 -147 -33Z')
        ctx.restore()
      }
    } else {
      for (const [x,y,n] of [[-210,26,4],[139,50,7]]) {
        ctx.save()
        ctx.translate(x,y)
        for(let i=n;i>=0;i--) {
          ctx.translate(0,-22)
          shape('#84462d','M-205 -5L0 -125L205 -5Q0 64 -205 -5Z')
          shape('#f8ce82','M-201 -8L0 -125L201 -8Q0 42 -201 -8Z')
          shape('#ffe2a5','M-170 -10L0 -121L56 6Z')
          shape('#59282d','M-24 -111L0 -125L24 -111Z')
        }
        ctx.restore()
      }
    }
    ctx.restore()
  }

  window.frame = i=>{
    const t=i/179
    const pan=.5-.5*Math.cos(Math.PI*t)
    backdrop(t,pan)
    details(t)
    stillLife(pan)
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
  }
}

async function render(browser, id,settings,work) {
  const page=await browser.newPage()
  const [kind] = settings
  const image=demo.places.find(p=>p.id.toLowerCase()===id).image
  const contextPhoto = {p06:'src/features/check-in/cau-hai.webp',p07:'src/features/check-in/thuyen-hue.webp',p23:'public/images/diem-thap-dieu-ngu.webp'}[id]
  const source=kind==='photo' ? 'data:image/webp;base64,'+readFileSync(join(root,contextPhoto ?? join('public',image.src))).toString('base64')
    : drawing({lagoon:'R04',sea:'R06',village:'R05'}[kind])
  await page.evaluate(scene,{id,settings,source})
  const path = join(work,id)
  const enc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',
    '-an','-vf','scale=in_range=full:out_range=tv','-color_range','tv','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','fast','-crf','21','-movflags','+faststart',path+'.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(enc,'exit')
  for(let f=0;f<180;f+=4){
    const frames=await page.evaluate(n=>[0,1,2,3].map(offset=>window.frame(n+offset)),f)
    for(const frame of frames) if(!enc.stdin.write(Buffer.from(frame,'base64')))await once(enc.stdin,'drain')
  }
  enc.stdin.end()
  await page.close()
  if ((await done)[0]!==0) throw Error('Encoding failed: '+id)
  const frame=execFileSync('ffmpeg',['-v','error','-i',path+'.mp4','-frames:v','1','-f','image2pipe','-c:v','png','-'],{maxBuffer:4e6})
  execFileSync('cwebp',['-quiet','-q','87','-o',path+'.webp','--','-'],{input:frame})
  for (const ext of ['.webp','.mp4']) copyFileSync(path+ext,join(dir,id+ext))
  console.log(id,kind)
}

const work=mkdtempSync(join(tmpdir(),'vinhloc-films-'))
const browser=await chromium.launch()
try {
  const queue=Object.entries(clips).filter(([id])=>!process.argv[2]||process.argv.includes(id))
  for(let i=0;i<queue.length;i+=2) await Promise.all(queue.slice(i,i+2).map(([id,s])=>render(browser,id,s,work)))
} finally {
  await browser.close()
  rmSync(work,{recursive:true,force:true})
}
