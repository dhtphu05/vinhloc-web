// Fictional portraits, with stable features for each name across the album and viewer.
const hair = [
  'M11 18Q7 10 14 7Q18 2 24 6Q32 6 29 19L24 13Q18 16 14 13Z',
  'M10 21Q5 6 20 5Q34 4 30 23L27 18Q22 16 21 11Q19 16 12 18Z',
  'M10 21Q5 17 9 12Q7 7 13 7Q17 1 22 6Q27 3 29 9Q36 14 29 20L27 15Q25 16 22 13Q17 16 13 15Z',
  'M10 21Q7 10 15 8Q25 4 29 13L29 19L25 14Q17 11 12 18Z',
  'M10 21Q6 8 17 6Q31 2 30 21L28 16L23 12L22 16L20 12L18 16L12 15Z',
]
const tops = ['#26686a','#b85c46','#566ca2','#967093','#d09442','#37648a']
const skin = ['#f7bf8e','#ffd6ae','#e4a579','#f4b987']

export default function Visitor({name}:{name:string}) {
  const seed = Array.from(name).reduce((v,c)=>(31*v+c.charCodeAt(0))>>>0,0)
  const cut = (seed>>>6)%hair.length
  const tone = skin[(seed>>4)&3]
  const ink = ['#372b32','#523532','#303046'][(seed>>>7)%3]
  return <svg className="mem-avatar" aria-hidden="true" viewBox="0 0 40 40" data-color={(seed>>>8)%6}>
    {cut===3 && <circle cx="17" cy="7" r="5.3" fill={ink}/>}
    {(cut===1 || cut===4) && <path d="M10 15Q8 31 5 33H35Q31 30 30 15Z" fill={ink}/>}
    <path d="M3 41Q5 30 20 30T37 41" fill={tops[(seed>>>12)%6]}/>
    <path d="M17 25h6v6q-3 5-6 0Z" fill={tone}/>
    <ellipse cx="20" cy="19" rx="9.3" ry="11" fill={tone}/>
    <path d={hair[cut]} fill={ink}/>
    {cut===0 && <path d="M8 14Q10 5 20 5T32 14H36Q30 18 22 15Z" fill={tops[(seed>>>12)%6]}/>}
    <g fill={ink}>
      <ellipse cx="16.5" cy="20" rx=".95" ry="1.35"/><ellipse cx="23.5" cy="20" rx=".95" ry="1.35"/>
    </g>
    <path d="M17.6 24q2.4 2.7 4.8 0" fill="none" stroke="#893e37" strokeWidth="1.25" strokeLinecap="round"/>
    {(seed>>>16)%4===1 && <g fill="none" stroke={ink} strokeWidth="1.1">
      <circle cx="15.6" cy="20.2" r="3.5"/><circle cx="24.4" cy="20.2" r="3.5"/><path d="M19 20h2"/>
    </g>}
  </svg>
}
