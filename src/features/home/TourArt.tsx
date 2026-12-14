import { useId } from 'react'

function Birds({x, y}: {x:number; y:number}) {
  return <g transform={`translate(${x} ${y})`} fill="#203942">
    <path d="M0 4q16 -4 25 6q8 -14 25 -10q-14 1 -24 16Q16 6 0 4"/>
    <path d="M57 -12q10 -4 18 2q4 -9 15 -11q-9 5 -14 15q-9 -6 -19 -6"/>
    <path d="M90 12q10 -4 17 2q6 -5 15 -3q-8 0 -15 7q-7 -6 -17 -6"/>
  </g>
}

function Lagoon({uid}: {uid:string}) {
  return <>
    <circle cx="292" cy="183" r="78" fill="#fff9ce"/>
    <path d="M0 112l58 12 93 5 -79 4 97 7 110 8 -87 1 -80 -5H0ZM800 61l-100 7 -90 1 70 5 -124 9 -115 2 81 5L800 82Z" fill="#ffe9b8" opacity=".65"/>
    <Birds x={415} y={104}/>
    <path d="M0 170l52 18 22 -2 37 15 46 5 25 15 61 8 10 -7 64 -8 53 14 53 -24 20 2 30 -14 38 -3 25 -10 38 -5 20 -12 10 3 34 -15 23 3 44 -17 17 1 58 -32 40 -5v188H0Z" fill="#bd7567"/>
    <path d="M0 213l30 -9 38 13 22 -5 44 20 68 11 71 14 122 -5 71 -25 36 1 30 -15 25 -3 36 -21 18 3 31 -7 19 3 45 -18 60 -8 34 -13v130H0Z" fill="#80536a"/>
    <path d="M0 235l50 -5 12 4 26 -4 24 9 93 12 61 11h78l68 -6 26 -3 42 -2 20 -7 58 -3 15 -6 72 -9 26 -12 43 -1 34 -12 52 -8v87H0Z" fill="#514359"/>
    <path d="M0 270H800V500H0Z" fill={`url(#${uid}-sea)`}/>
    <g fill="none" strokeLinecap="round">
      {Array.from({length:32}, (_,i) => <path key={i} stroke="#fff8bf" strokeWidth={2 + Math.sin(i * 2.1)}
        opacity={1-i/36} d={`M${238+Math.sin(i*2)*31} ${273+i*5}h${109+Math.cos(i*1.4)*66}`}/>)}
      <path stroke="#ffdeac" strokeWidth="2" d="M0 284h90m-39 5h105m40 -4h123m120 2h221m-470 64h-50m-75 -20h105m-59 -5h57m390 6h166m-141 4h85m-485 57h43m-206 16h224m22 30h102m-122 19h94m-82 4h14"/>
      <path stroke="#633c56" strokeWidth="3" opacity=".75" d="M0 312h88m-64 12h72m501 -15h190m-165 9h42M0 353h209m-114 -9h117M32 376h174m-129 34h110m324 13h168m-206 13h86m84 -53h156"/>
    </g>
    <g fill="#372d48" stroke="#372d48">
      {[25,60,85,113,160,191,225,480,556,587,638,673,721,757].map((x,i) =>
        <path key={x} strokeWidth={2+(i%3)} d={`M${x} ${212+i%4*10}l${i%2*9-3} ${84-i%4*10}`}/>)}
      <path opacity=".38" d="M28 238q15 28 35 8q12 16 26 -11q15 31 24 10q31 53 50 3q24 41 29 -16q21 60 35 5v51H28ZM556 227q14 37 33 12q32 43 48 -8q24 36 35 9q25 34 50 -4q21 29 36 -8v61H556Z"/>
      <path strokeWidth="1.6" fill="none" d="M28 238q15 28 35 8q12 16 26 -11q15 31 24 10q31 53 50 3q24 41 29 -16q21 60 35 5M556 227q14 37 33 12q32 43 48 -8q24 36 35 9q25 34 50 -4q21 29 36 -8"/>
      <path d="M107 309q53 8 99 -3l-10 8h-80l-9 -5m33 0q1 -10 7 -10h24l14 10M401 298q25 4 59 -2l-7 6h-46Z"/>
    </g>
    <g fill="#34273d">
      <path d="M345 345Q475 374 653 334l-40 33 -39 11H416l-41 -10Z"/>
      <path d="M364 355q132 24 270 -11q-120 42 -270 11" fill="#ef9251"/>
      <path d="M456 357q26 -45 66 -38l46 4q18 9 19 27Z"/>
      <path d="M478 334q18 -16 37 -15l46 3q-21 0 -26 13Z" fill="#e28a50"/>
      <path d="M461 355q18 -38 55 -35q-33 7 -36 34" fill="#795058"/>
      <path d="M418 356l4 -33 8 -13 1 -12 -14 3 19 -20 20 12 -15 4v12l-6 3 6 18 -19 27Z"/>
      <path d="M433 313l-23 11 -13 -8 -3 6 13 11 28 -8Z"/>
      <path d="M374 280l54 118" stroke="#32273e" strokeWidth="4"/>
      <path d="M413 377l32 1 123 1 43 -7 -6 5 -28 5 22 2 -42 5 -96 1 -49 -5 30 -2Z" opacity=".7"/>
      <path d="M399 396h136l51 -2 -31 5 -100 2 36 4 -26 3Z" opacity=".5"/>
    </g>
    <g fill="#1c2036">
      {[-15,36,112,735,765,810].map((x,i)=><g key={x} transform={`translate(${x} 510) scale(${i%2===0?1:-1} ${.72+(i%3)*.25})`}>
        <path d="M-30 0q-22 -111 -48 -150q48 48 57 126q-2 -93 32 -170q-33 106 -22 177q31 -100 82 -123q-53 54 -64 116q28 -36 90 -41Q42 -46 10 0Z"/>
        <path d="M0 0q9 -101 56 -180" stroke="#1c2036" strokeWidth="3" fill="none"/>
        <ellipse cx="55" cy="-180" rx="5" ry="25" transform="rotate(31 55 -180)"/>
      </g>)}
      <path d="M0 441q141 -7 288 59H0Zm800 -26q-112 12 -196 85h196Z"/>
    </g>
  </>
}

function Roof({y, size}: {y:number; size:number}) {
  return <g transform={`translate(400 ${y}) scale(${size})`}>
    <path d="M-191 0q56 16 95 -54H96q39 70 95 54l-40 31h-302Z" fill="#824132"/>
    <path d="M-176 7q47 -5 81 -58H95q34 53 81 58Q3 26 -176 7Z" fill="#d36135"/>
    <path d="M-142 -76q25 26 54 16H88q29 10 54 -16q-5 23 -26 24H-116q-21 -1 -26 -24Z" fill="#673439"/>
    <path d="M-137 -70l16 10h242l16 -10" fill="none" stroke="#efb356" strokeWidth="4"/>
    {Array.from({length:23},(_,i)=><path key={i} stroke="#873926" strokeWidth="3" fill="none"
      d={`M${(i-11)*8.7} -51q${(i-11)*1.5} 37 ${(i-11)*4.5} ${67-Math.abs(i-11)*.9}`}/>)}
    <path d="M-200 -13C-165 34 165 34 200 -13Q173 39 102 37H-102Q-173 39 -200 -13Z" fill="#502e30"/>
    <path d="M-208 -26q7 14 22 12l14 -10 -10 14c31 28 333 28 364 0l-10 -14 14 10q15 2 22 -12C185 36 -185 36 -208 -26Z" fill="#f6c974"/>
  </g>
}

function Grove({x,y,size,fill}: {x:number; y:number; size:number; fill:string}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill={fill}>
    <path d="M0 0C7 -121 31 -118 -87 -188C12 -152 1 -129 -13 -228Q8 -190 11 -146Q70 -196 114 -198Q2 -160 28 0Z"/>
    <path d="M-118 -195q-22 -30 19 -41c6 -34 54 -34 76 -18q40 -52 77 -5q58 -13 51 31q59 -8 41 26q22 39 -57 25q-35 -13 -24 -28q-46 26 -64 4q-9 21 -47 5q-1 31 -62 28q-62 -9 -10 -27"/>
  </g>
}

function Village() {
  return <>
    <circle cx="534" cy="137" r="82" fill="#fff4ca"/>
    <path d="M0 110h85q12 -11 35 -3q34 -27 50 1q34 -5 41 8l99 5 -222 2ZM800 142H650q-20 -25 -44 -14q-29 -28 -64 6q-26 -8 -35 9l-117 6 410 4Z" fill="#ffecd1" opacity=".77"/>
    <Birds x={201} y={101}/>
    <path d="M0 262l95 -49 28 8 64 -23 32 13 67 -8 55 39 76 9 90 -18 92 -54 31 7 38 -21 72 13 60 -8v330H0Z" fill="#a7b287"/>
    {[60,166,611,729].map((x,i)=><Grove key={x} x={x} y={400} fill={i%2?'#70834e':'#4e6743'} size={i%2?.73:1.13}/>)}
    <path d="M0 349H800V500H0Z" fill="#995530"/>
    <path d="M0 361H800V427H0Z" fill="#edac5f"/>
    <path d="M0 429H800V500H0Z" fill="#f8d597"/>
    <path d="M252 500l96 -76h112l110 76M74 500l184 -69 -58 69m341 -67 102 67h157Z" fill="#e8a35b"/>
    <path d="M339 410q0 -89 61 -89q61 0 61 89Z" fill="#364935"/>
    <path d="M175 425V285h450v140Z" fill="#a0492c" fillRule="evenodd"/>
    <path d="M183 306h434V422H183Z" fill="#f3ac59"/>
    {[229,571].map(x=><g key={x} transform={`translate(${x} 315)`}>
      <path d="M-35 108V40a35 35 0 1 1 70 0v68" fill="#ffda8a"/>
      <path d="M-29 108V40a29 29 0 1 1 58 0v68" fill="#53392c"/>
      <path d="M-17 108V44q0 -20 26 -30q-35 -4 -38 26v68" fill="#9c532e"/>
    </g>)}
    <path d="M293 427V153H507V427Z" fill="#bf5b30"/>
    <path d="M309 425V180H491V425Z" fill="#f0a453"/>
    <path d="M322 193H478V259H322Z" fill="#7c3a2a"/>
    <path d="M331 203H469V252H331Z" fill="#f4c36c"/>
    {[356,400,444].map(x=><g key={x} transform={`translate(${x} 198)`}>
      <path d="M-13 48V27a13 13 0 1 1 26 0v21" fill="#602c29"/>
      <path d="M-6 48V28a12 12 0 0 1 12 -12q-17 -7 -19 11v21" fill="#b8592d"/>
    </g>)}
    <path d="M327 427v-59a73 73 0 1 1 146 0v59Z" fill="#ffd68b"/>
    <path d="M340 427v-59a60 60 0 1 1 120 0v59Z" fill="#5a3227"/>
    <path d="M363 427v-53a52 52 0 0 1 83 -43a60 60 0 0 0 -106 37v59Z" fill="#923e27"/>
    <path d="M378 427v-43q6 -54 66 -45q17 17 16 42v46Z" fill="#677645"/>
    <path d="M378 427v-21l29 -4 9 -16 44 2v39Z" fill="#264b39"/>
    <path d="M387 427l34 -21h18l13 21" fill="#f7c365"/>
    {[172,285,515,628].map(x=><g key={x} transform={`translate(${x} 296)`}>
      <path d="M-14 0h28v130h-28Z" fill="#ad4526"/>
      <path d="M-13 0h18v130h-18Z" fill="#fbc567"/>
      <path d="M-5 16v90" stroke="#9f482e" strokeWidth="4"/>
      <path d="M-20 119h40v10h-40Zm0 -115h40v8h-40Z" fill="#622f29"/>
    </g>)}
    <Roof y={158} size={.82}/>
    <Roof y={265} size={1.31}/>
    <path d="M124 429h552v10H124Zm-15 15h582v10H109Z" fill="#94442b"/>
    <path d="M67 436L0 472v28h155l114 -29 -156 -25Zm711 -6L800 468v32H618l-118 -22 137 -19Z" fill="#987745"/>
    <Grove x={28} y={453} size={1.55} fill="#253f32"/>
    <Grove x={734} y={477} size={1.24} fill="#2e4933"/>
    <Grove x={797} y={497} size={1.96} fill="#163930"/>
    <path d="M0 389q58 -46 80 4q33 -32 53 13q30 -15 60 20q-53 -12 -62 6q-68 -26 -131 68Zm800 -22q-27 -60 -58 12q-32 -23 -55 20q-30 -22 -52 29q67 -18 81 4q22 -19 84 29Z" fill="#40532e"/>
    <path d="M0 440q91 -11 193 60H0Zm800 -16q-139 20 -208 76h208Z" fill="#163930"/>
  </>
}

function PeanutFlower({x,y,size}: {x:number; y:number; size:number}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 0q-14 -100 14 -166M0 0q3 -76 -23 -123" stroke="#34745a" strokeWidth="4" fill="none"/>
    <path d="M-7 -49q-74 3 -84 -41q64 -15 84 41m11 22q35 -63 80 -45q-13 55 -80 45M3 -119q-4 -47 -42 -51q-11 44 42 51m6 -18q45 5 63 -36q-40 -19 -63 36" fill="#388363"/>
    <path d="M14 -154q-16 -60 17 -63q12 30 -17 63m-18 70q22 -56 65 -31q-14 38 -65 31" fill="#73a354"/>
    <path d="M-19 -106c-53 -8 -35 -56 -5 -29c36 -19 37 26 5 29" fill="#ffdb4f"/>
    <path d="M-19 -106l-15 -21 13 8 11 -7Z" fill="#f08229"/>
    <path d="M-7 -49l-68 -38M4 -27l56 -39M9 -137l43 -26M3 -119l-35 -41" fill="none" stroke="#1b564b" strokeWidth="2"/>
  </g>
}

function Seashore({uid}: {uid:string}) {
  return <>
    <circle cx="493" cy="165" r="61" fill="#fff5ce"/>
    <path d="M0 70q46 -34 93 1q66 -26 93 16q38 -8 76 12l85 6L0 102Zm800 -3q-66 -14 -82 17q-44 -14 -78 15q-40 -1 -54 11l-59 7h273Z" fill="#fff9de"/>
    <path d="M0 109l222 3 -92 8H0Zm800 12l-141 5 -53 -3Z" fill="#bdeadc"/>
    <Birds x={327} y={101}/>
    <path d="M0 143l101 -4 23 9 20 -1 53 25 53 6 97 37 78 4 44 22H0ZM800 203l-63 -7 -19 3 -20 -5 -59 17 -110 13 -9 8h280Z" fill="#71979a"/>
    <path d="M0 170l56 -13 30 20 27 2 5 9 77 10 41 13 34 6 34 15H0ZM800 201l-42 6 -24 -4 -9 5 -68 12 -34 17h177Z" fill="#306676"/>
    <path d="M0 178l49 17 47 1 30 15 53 4 44 22H0Z" fill="#1d4d59"/>
    <path d="M0 231H800V500H0Z" fill={`url(#${uid}-sea)`}/>
    <path fill="none" stroke="#bff7ea" strokeWidth="2" d="M0 241h54m74 -1h99m106 0h28m92 -5h130m69 8h131M0 249h152m138 3h131m66 -8h28m-73 15h111m75 4h88M107 297h63m8 -26h109m-35 16h70m63 -12h42"/>
    <path d="M0 308q90 -18 196 3q97 11 138 -19q-79 45 -182 34Q31 317 0 333ZM0 380q168 -35 250 -20q-106 -2 -250 42Z" fill="#007b83"/>
    <path d="M0 489Q74 361 306 332T800 256V500H0Z" fill="#e2ab68"/>
    <path d="M0 500Q169 363 343 343T800 262V500Z" fill="#f7d695"/>
    <path d="M0 489Q74 361 306 332T800 256Q591 317 403 335T0 489Z" fill="#fff9e6"/>
    <path d="M18 386q92 -84 260 -75t328 -44q-82 54 -318 59T18 386Z" fill="#c8f7df"/>
    <path d="M131 332q58 -34 94 -27l12 -6 27 1 13 -5 8 3 20 -2q6 3 89 -3q-37 15 -136 18q-67 3 -127 21M0 373q50 -47 106 -51q-53 17 -106 68Z" fill="#fff9e6"/>
    <path d="M330 266q29 2 65 -6l-7 8h-52Zm25 -3v-20h3v20Zm-5 -5l-10 6h31l-8 -6Z" fill="#174752"/>
    <path d="M357 242l19 3 -19 4Z" fill="#e65b2a"/>
    <path d="M431 410q48 -18 118 -36l34 -22 33 5 79 30 -5 20Z" fill="#cda05e"/>
    <path d="M513 379q78 -39 182 -8l-24 21 -121 3Z" fill="#264852"/>
    <path d="M528 376q53 -36 130 -7q-89 -8 -130 7" fill="#d86438"/>
    <path d="M525 374l14 16 36 3 -29 -23Z" fill="#df7437"/>
    <path d="M0 462q74 -33 178 -17q160 33 292 -9q251 -40 330 -128v192H0Z" fill="#215c53"/>
    <path d="M0 459q141 -8 230 15q233 18 363 -66q98 15 207 -68v160H0Z" fill="#10424a"/>
    <PeanutFlower x={19} y={490} size={1.05}/>
    <PeanutFlower x={151} y={513} size={.69}/>
    <PeanutFlower x={464} y={520} size={.65}/>
    <PeanutFlower x={591} y={526} size={.91}/>
    <PeanutFlower x={726} y={504} size={1.37}/>
    <PeanutFlower x={814} y={541} size={1.16}/>
  </>
}

export default function TourArt({id}: {id:string}) {
  const uid = useId()
  const lagoon = id === 'R04'
  const village = id === 'R05'
  if (!lagoon && !village && id !== 'R06') return null
  return <svg width="100%" height="100%" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{display:'block'}}>
    <defs>
      <linearGradient id={uid+'-sky'} x2="0" y2="1">
        <stop stopColor={lagoon ? '#a35b75' : village ? '#78b7b4' : '#1687b0'}/>
        <stop offset=".48" stopColor={lagoon ? '#ffc67e' : village ? '#ffdf99' : '#c4efe1'}/>
      </linearGradient>
      <linearGradient id={uid+'-sea'} x2="0" y2="1">
        <stop stopColor={lagoon ? '#ffad67' : '#056387'}/>
        <stop offset=".55" stopColor={lagoon ? '#a9565b' : '#3ec6b3'}/>
        <stop offset="1" stopColor={lagoon ? '#483149' : '#c4fff3'}/>
      </linearGradient>
      <filter id={uid+'-grain'} x="0" y="0" width="100%" height="100%" filterRes="100">
        <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" stitchTiles="stitch"/>
      </filter>
      <pattern id={uid+'-paper'} patternUnits="userSpaceOnUse" width="100" height="100">
        <rect width="100" height="100" filter={`url(#${uid}-grain)`}/>
      </pattern>
    </defs>
    <rect width="800" height="500" fill={`url(#${uid}-sky)`}/>
    {lagoon ? <Lagoon uid={uid}/> : village ? <Village/> : <Seashore uid={uid}/>}
    <rect width="800" height="500" fill={`url(#${uid}-paper)`} opacity=".24"/>
  </svg>
}
