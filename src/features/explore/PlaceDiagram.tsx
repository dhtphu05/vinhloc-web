import './place-diagram.css'

function Inlet({ en }: { en:boolean }) {
  return <>
    <rect width="420" height="190" fill="#b7e3e3" />
    <path fill="#95d0db" d="M235 0Q216 75 227 98T201 190H420V0Z"/>
    <path fill="#73bccf" d="M331 0Q267 47 289 101T262 190H420V0Z"/>
    <g stroke="#ffedc4" strokeWidth="8" fill="#88ad87">
      <path d="M-8 -8H275Q231 32 231 62T198 77Q125 7 -8 28Z"/>
      <path d="M-8 170Q48 182 77 159T150 149Q184 156 206 128T240 139L261 199H-8Z"/>
    </g>
    <path fill="#669675" d="M0 0H255L199 40Q151 10 110 13L0 20ZM0 187L104 161Q162 174 208 147L244 190H0Z"/>
    <path d="M64 109C163 92 228 121 357 99" stroke="#154568" strokeDasharray="4 5" fill="none" strokeWidth="2" />
    <path d="m354 93 13 5-11 7z" fill="#154568"/>
    <circle cx="210" cy="105" r="7.5" fill="#113b56" stroke="white" strokeWidth="3" />
    <rect x="136" y="42" width="148" height="31" rx="15.5" fill="#123b56"/>
    <path stroke="#123b56" d="M210 72V100"/>
    <text x="210" y="62" fill="white">{en ? 'Tư Hiền Inlet' : 'Cửa biển Tư Hiền'}</text>
    <text x="79" y="87">{en ? 'Cầu Hai Lagoon' : 'Đầm Cầu Hai'}</text>
    <text x="345" y="83">{en ? 'East Sea' : 'Biển Đông'}</text>
  </>
}

function Coast({ en }: { en:boolean }) {
  return <>
    <rect width="420" height="190" fill="#d1eaeb" />
    <circle cx="353" cy="65" r="31" fill="#f9c36d" />
    <path fill="#87b39b" d="M0 32L76 74Q120 51 150 73Q191 98 224 93T321 117H0Z" />
    <path fill="#578a77" d="M0 44Q39 85 121 78Q164 81 221 121H0Z" />
    <path fill="#318da8" d="M0 114H420V190H0Z" />
    <path fill="#f6d399" stroke="#fff5e3" strokeWidth="4" d="M-4 107Q55 119 123 118T209 124Q97 133 273 152L452 175V206H-4Z" />
    <path fill="#9d6146" d="M-4 108L26 94L60 112L78 110L97 125H-4ZM241 148L259 140L273 142L285 155H231Z" />
    <text x="137" y="35">{en ? 'Linh Thái Mountain' : 'Núi Linh Thái'}</text>
    <path d="M137 44V70M146 145V122" stroke="#103750" />
    <text x="146" y="166">{en ? 'Hàm Rồng Beach' : 'Bờ biển Hàm Rồng'}</text>
  </>
}

function Hall({ x, name }: { x:number; name:string }) {
  return <g transform={'translate(' + x + ' 0)'}>
    <rect x="-63" y="83" width="126" height="44" fill="#e8a75d"/>
    <path d="M-47 92H-27V127H-47ZM-11 92H11V127H-11ZM27 92H47V127H27Z" fill="#803c29"/>
    <path fill="#b65834" d="M-87 61Q-71 78 -52 50L-56 41Q-50 49 -36 49H36Q50 49 56 41L52 50Q71 78 87 61L69 86H-69Z"/>
    <path d="M-67 86H67M-74 128H74" stroke="#5b372b" strokeWidth="5"/>
    <text y="159">{name}</text>
  </g>
}

function Craft({en}: {en:boolean}) {
  return <>
    <rect width="420" height="190" fill="#f9ead1"/>
    <path fill="#3890a5" d="M0 111Q26 97 57 110T118 109L105 130H0Z"/>
    <path fill="#874530" d="M21 85H114L98 106H35Z"/>
    <path fill="#bd5438" d="M65 34V80H32ZM70 40L100 80H70Z"/>
    <path stroke="#103750" fill="none" d="M130 83H165M156 76L165 83L156 90M254 83H289M280 76L289 83L280 90" strokeWidth="2"/>
    {[210,342].map((x,i)=><g key={x} transform={'translate(' + x + ' ' + (i ? 28 : 0) + ') scale(' + (i ? '.75' : '1') + ')'}>
      <path fill="#91472f" d="M-23 50H23Q16 60 28 70Q40 85 22 122H-22Q-40 85 -28 70Q-16 60 -23 50Z"/>
      <path fill="#e6a05a" d="M-27 45H27V53H-27ZM-30 79H30V100H-30Z"/>
    </g>)}
    <text y="158" x="68">{en ? 'Catch' : 'Đánh bắt'}</text>
    <text y="158" x="210">{en ? 'Fermentation' : 'Ủ mắm'}</text>
    <text y="158" x="342">{en ? 'Packing' : 'Đóng gói'}</text>
  </>
}

export default function PlaceDiagram({id,en}: {id:string; en:boolean}) {
  const illustration = id === 'P01' ? <Inlet en={en} /> : id === 'P02' ? <Coast en={en} /> :
    id === 'P05' ? <>
      <rect width="420" height="190" fill="#fae9cd"/>
      <Hall x={109} name="Diêm Trường" /><Hall x={311} name="Phụng Chánh" />
    </> : id === 'P06' ? <Craft en={en} /> : null
  if (!illustration) return null
  const labels = {
    P01: en ? 'Cầu Hai Lagoon opens to the East Sea through Tư Hiền Inlet.' : 'Từ đầm Cầu Hai, thuyền qua cửa Tư Hiền để ra Biển Đông.',
    P02: en ? 'Hàm Rồng Beach lies at the foot of Linh Thái Mountain.' : 'Dải cát Hàm Rồng nằm dưới chân núi Linh Thái.',
    P05: en ? 'The neighbouring halls of Diêm Trường and Phụng Chánh are called Đình Đôi.' : 'Đình Diêm Trường và đình Phụng Chánh đứng cạnh nhau, hợp thành Đình Đôi.',
    P06: en ? 'From the catch to fermentation and packing.' : 'Từ mẻ đánh bắt đến công đoạn ủ và đóng gói.',
  }
  const caption = (en ? 'Diagram · ' : 'Sơ đồ minh họa · ') + labels[id as keyof typeof labels]
  return <figure className="xp-diagram">
    <svg viewBox="0 0 420 190" role="img" aria-label={caption} fontSize="15" fontWeight="600" textAnchor="middle" fill="#103750">{illustration}</svg>
    <figcaption>{caption}</figcaption>
  </figure>
}
