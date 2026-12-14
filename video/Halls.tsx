const rows = (count: number) => Array.from({ length:count }, (_, i) => i)

function Hall() {
  return <g stroke="#432b2d" strokeWidth="2">
    <path d="M-147 103H147V229H-147Z" fill="#de8349"/>
    <path d="M-132 121H132V228H-132Z" fill="#491f22"/>
    <path d="M-129 148H129V222H-129Z" fill="url(#wood)"/>
    <path d="M-136 127H136V141H-136Z" fill="url(#lattice)" />
    {[-132,-82,-32,32,82,132].map(x => <g transform={`translate(${x} 0)`} key={x}>
      <path fill="#943526" d="M-5 118H5V219H-5Z" />
      <path stroke="#fbbc6d" d="M-3 128V215"/>
      <path fill="#b86d4f" d="M-8 218H8L11 228H-11Z"/>
      <path d="M-16 119L-3 134H3L16 119Z" fill="#eab16e"/>
    </g>)}
    <path d="M-149 226H149L158 241H-158Z" fill="#8a4d41"/>
    <path d="M-154 234H154M-149 228H149" stroke="#f3b778"/>
    <path d="M-52 225H52L66 249H-66Z" fill="#ba7651" />
    <path d="M-55 231H55M-58 237H58M-61 243H61" stroke="#693633"/>
    <path d="M-171 108Q-146 113-104 43H104Q146 113 171 108L157 118Q0 132-157 118Z" fill="url(#tiles)"/>
    {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d="M0 35H92Q115 35 122 18Q127 35 107 42Q124 90 161 104Q177 107 174 90Q191 113 161 115Q116 104 97 45H0Z" fill="#c48043"/>
      <path d="M0 34H92Q113 34 123 15M106 43Q150 123 175 102" fill="none" stroke="#ffdb90" strokeWidth="3"/>
      <path d="M14 31L23 25L19 17L35 20Q42 38 58 26T82 22Q90 31 103 14Q96 36 81 29T55 34H20Z" fill="#904826"/>
      <path d="M22 19L34 8L32 18L48 16L35 23Z" fill="#e59e54"/>
    </g>)}
    <circle cy="17" r="12" fill="#eeb762" strokeWidth="4"/>
    <path d="M-160 115Q0 128 160 115" stroke="#ebbe73" fill="none" strokeWidth="3"/>
    <rect x="-29" y="117" width="58" height="19" fill="#9f3c28" stroke="#f3b369"/>
    {[-15,0,15].map(x => <circle key={x} cx={x} cy="126" r="4" fill="#f3b369" stroke="none"/>)}
  </g>
}

function Branch() {
  return <g fill="#192531">
    <path d="M-80 8Q77 166 249 158Q110 163 -80 -41M-20 89Q70 239 164 285Q52 245 -20 120"/>
    {rows(16).map(i => <g key={i} transform={`translate(${(i % 8) * 31} ${i < 8 ? 82 + i * 18 - i * i : 114 + (i - 8) * 32}) rotate(${i * 47 % 70})`}>
      <path d="M0 0Q12 -49 49 -70Q37 -17 0 0Q23 -11 70 0Q25 21 0 0Q22 18 34 67Q0 38 0 0"/>
    </g>)}
  </g>
}

export function Halls({t, pan}: {t: number; pan: number}) {
  return <svg width="720" height="1280" viewBox="0 0 720 1280">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#275375"/><stop offset=".22" stopColor="#cc8f82"/>
        <stop offset=".41" stopColor="#ffda98"/><stop offset=".6" stopColor="#ce7052"/>
      </linearGradient>
      <radialGradient id="sun">
        <stop stopColor="#ffeb97" stopOpacity=".94"/><stop offset="1" stopColor="#ffc778" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="brick" x2="0" y2="1">
        <stop stopColor="#ba7357"/><stop offset=".34" stopColor="#623e42"/><stop offset="1" stopColor="#16202e"/>
      </linearGradient>
      <pattern id="tiles" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#8c4031"/>
        <path d="M0 0H6V6" stroke="#f6b368" strokeWidth="1.25" fill="none"/>
      </pattern>
      <pattern id="wood" width="13" height="16" patternUnits="userSpaceOnUse">
        <rect width="13" height="16" fill="#622c28"/>
        <path d="M1 0V16" stroke="#351d21" strokeWidth="2"/>
        <path d="M4 0V16" stroke="#c67549"/>
      </pattern>
      <pattern id="lattice" width="12" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 6L6 0L12 6L6 12Z" stroke="#d49454" fill="none" />
      </pattern>
    </defs>
    <rect width="720" height="1280" fill="url(#sky)"/>
    <g transform={`translate(462 ${402 - 22 * pan})`}>
      <circle r="284" fill="url(#sun)"/><circle r="53" fill="#fff5c5"/>
    </g>
    <path transform={`translate(${64 * t})`} fill="#ffedce" opacity=".38" d="M-30 352Q138 306 168 330L387 341ZM189 423Q227 417 320 408T433 411L670 418Z"/>
    <path fill="#b66754" opacity=".52" d="M0 423L88 478L184 445L314 533L479 498L647 444L720 388V728H0Z"/>
    <path fill="#7a4546" d="M0 470L69 510L119 500L270 584L508 567L720 467V731H0Z"/>
    <g transform={`translate(360 660) scale(${.92 + .1 * pan}) translate(-360 -660)`}>
      {rows(48).map(i => <circle key={i} cx={-90 + i * 20} cy={617 + Math.sin(3 * i) * 28} r={46 + 18 * Math.sin(i)} fill="#492f38"/>)}
      <rect x="-100" y="650" width="920" height="800" fill="url(#brick)"/>
      <g stroke="#fdb978" opacity=".17" strokeWidth="2">
        {rows(14).map(i => <path key={i} d={`M-100 ${729 + i * i * 4}h920 M${i * 50 + 20} 720l${(i - 7) * 250} 800`}/>)}
      </g>
      <g transform="translate(176 490)"><Hall/></g>
      <g transform="translate(544 490)"><Hall/></g>
    </g>
    <g transform={`translate(${-26 - 74 * pan} ${18 - 34 * pan}) rotate(${3 * Math.sin(t * 5)})`}><Branch/></g>
    <g transform={`translate(${750 + 47 * pan} ${-34 - 50 * pan}) scale(-.88 .88) rotate(${4 * Math.sin(t * 6)})`}><Branch/></g>
    {rows(17).map(i => <circle key={i} r={1 + i % 3} fill="#ffdf99"
      cx={53 * i + 35 * Math.sin(i + t * 5)} cy={1010 - i * 36 - 142 * t}
      opacity={.38 + .36 * Math.sin(i * 32 + t * 8)}/>)}
  </svg>
}
