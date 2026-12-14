import { getOfferings, getPlaceById, type Place } from '@/shared/lib/catalog'

// Short answers to fieldPrompt. The full story and its sources live on the place page.
const stories: Record<string, [viTitle:string,viBody:string,enTitle:string,enBody:string]> = {
  P01:[
    'Đầm gặp biển', 'Trên cầu, người qua lại giữa hai bờ. Dưới cầu, thuyền cá từ đầm Cầu Hai theo cửa Tư Hiền ra Biển Đông.',
    'Where the lagoon meets the sea', 'People cross the bridge from bank to bank. Below, fishing boats head from Cầu Hai Lagoon through Tư Hiền Inlet to the East Sea.',
  ],
  P02:[
    'Bờ đá đổi màu', 'Mùa hè, đá nâu nổi bật trên dải cát dưới chân núi Linh Thái. Sau những đợt mưa dầm, rêu phủ xanh cả bờ đá.',
    'Rocks that change colour', 'In summer, brown rocks stand out against the sand below Mount Linh Thái. After long spells of rain, moss turns them green.',
  ],
  P03:[
    'Ba tầng trên đỉnh núi', 'Đó là tháp Điều Ngự ba tầng. Nhìn dần xuống sườn núi Túy Vân, bạn sẽ gặp gác Đại Từ rồi đến chính điện chùa Thánh Duyên.',
    'Three storeys above the trees', 'That is Điều Ngự Tower. Below it on Mount Túy Vân stand Đại Từ Pavilion and, lower still, the main hall of Thánh Duyên Pagoda.',
  ],
  P05:[
    'Hai mái đình, hai làng', 'Một đình thuộc làng Diêm Trường, một đình thuộc làng Phụng Chánh. Dưới mái đình Diêm Trường, người làng thờ những người khai khẩn đất này.',
    'Two halls, two villages', 'One hall belongs to Phụng Chánh, the other to Diêm Trường. In the latter, villagers honour the people who first farmed this land.',
  ],
  P06:[
    'Từ đầm vào hũ mắm', 'Cả tôm lẫn cá đều có phần trong nghề mắm của làng. Có nhà làm tôm chua, có nhà ủ cá từ đầm Cầu Hai và vùng biển Vinh Lộc.',
    'From lagoon to jar', 'Families here ferment both shrimp and fish. Their catch comes from Cầu Hai Lagoon and the sea off Vinh Lộc.',
  ],
  P07:[
    'Một làng, hai vùng nước', 'Người Phụ An vừa đánh bắt trên đầm vừa đi biển. Trong những bức ảnh về làng có cả thuyền câu mực nằm nghỉ sau chuyến khơi.',
    'One village, two fishing grounds', 'Phụ An fishers work both the lagoon and the sea. In photos of the village, squid boats rest after their trip offshore.',
  ],
  P09:[
    'Khi mẻ cá sang tay', 'Trong ảnh chợ sớm của Doãn Quang, người này chia hải sản theo loại, người kia buộc dây cho ghẹ. Thuyền về cũng là lúc chợ vào việc.',
    'A catch changes hands', 'In Doãn Quang’s market photos one person sorts the catch while another ties up crabs. The working day begins as the boats come in.',
  ],
  P10:[
    'Một tên, hai góc nhìn', 'Thu vào tầm mắt cả mặt đầm, bạn thấy Thủy Tú. Nhìn lại bến thuyền nhỏ gần chùa Diêm Phụng, bạn cũng gặp cái tên ấy.',
    'Two views of Thủy Tú', 'Thủy Tú is the name of the wide lagoon in front of you. It is also the name of the little landing near Diêm Phụng Pagoda.',
  ],
  P14:[
    'Vỏ tàu trên giấy dó', 'Giấy tờ người làng giữ ở đình kể chuyện một vỏ tàu của đội Hoàng Sa năm 1743. Khi ấy, làng Mỹ Lợi còn mang tên Mỹ Toàn.',
    'A ship preserved on paper', 'A document kept in the village hall records a dispute over a Hoàng Sa ship’s hull in 1743. Back then, Mỹ Lợi was called Mỹ Toàn.',
  ],
  P15:[
    'Chiếc chèo tre ở hàng bánh', 'Chiếc chèo bé ấy dùng để xúc bánh. Trong buổi chợ sớm, người chụp ảnh Bảo Châu gặp món bánh lạ mà nhận ra ngay cách ăn từ thuở nhỏ.',
    'A tiny bamboo paddle', 'That little paddle scoops up cakes. At the morning market, photographer Bảo Châu recognised a childhood way of eating even unfamiliar cakes.',
  ],
  P16:[
    'Ba nơi mang tên Mỹ Lợi', 'Chợ họp buổi mai, đình giữ giấy tờ làng, còn chùa là nơi bà con lễ Phật. Cả ba cùng mang tên làng Mỹ Lợi.',
    'Three places called Mỹ Lợi', 'Morning trade fills the market, the communal hall keeps old records and the pagoda welcomes worshippers. All three share the village name.',
  ],
  P17:[
    'Hai phía của dải cát', 'Bãi biển từng mang tên Vinh Hải. Bên kia dải cát là vùng đầm, nơi có những gia đình nuôi cá, nuôi tôm.',
    'Across the sand', 'The beach was once known as Vinh Hải. Across the strip of sand lies the lagoon, where families raise fish and shrimp.',
  ],
  P21:[
    'Hai ngôi chùa quanh chợ', 'Từ chợ Cầu Đá nhìn trên bản đồ, chùa Đông Dương nằm về đông bắc, chùa Ba Phường ở tây bắc. Hai tên chùa gợi nhớ những xóm làng ven biển.',
    'Two pagodas by the market', 'Find Cầu Đá Market on the map. Đông Dương Pagoda lies to the northeast and Ba Phường Pagoda to the northwest.',
  ],
  P22:[
    'Từ mái tranh đến chánh điện', 'Diêm Phụng là tên hội Phật giáo lập năm 1947, thuở bà con còn họp dưới mái tranh. Khi xây chánh điện, chùa được đặt tên Chánh Giác.',
    'From thatch to temple', 'In 1947 the Diêm Phụng Buddhist community met under a thatched roof. The pagoda took the name Chánh Giác when the main hall was built.',
  ],
  P23:[
    'Nhìn lên từ bến Túy Vân', 'Giữa màu xanh trên đỉnh núi là tháp Điều Ngự ba tầng. Đó là công trình cao nhất trong quần thể chùa Thánh Duyên.',
    'Looking up from the landing', 'The three-storey Điều Ngự Tower rises above the trees. It marks the highest point of the Thánh Duyên Pagoda complex.',
  ],
}

interface Dish {
  title:string
  body:string
  image?:string
  credit?:string
  href:string
  label:string
  scope:string
}

// Group by documented area. No QR stop has verified coordinates for a distance claim.
function localFood(id:string,en:boolean): Dish[] {
  const venue = (placeId:string) => '/diem/' + getPlaceById(placeId)!.slug
  const label = en ? 'View restaurant' : 'Xem quán'
  const sample = en ? 'Dish photo' : 'Ảnh minh họa món'
  if (['P14','P15','P16','P17','P21'].includes(id)) return [
    {
      title:'Bánh xèo', scope:'Mỹ Lợi', image:'/images/mon-banh-xeo.webp', credit:sample + ' · Martin Lewison',
      body:en ? 'For crisp Vietnamese pancakes, look for Mỹ Thanh on Mai Chí Cường Street in Mỹ Lợi.' : 'Nếu thích bánh xèo vàng giòn, bạn có thể tìm quán Mỹ Thanh trên đường Mai Chí Cường ở Mỹ Lợi.',
      href:venue('P46'), label,
    },
    {
      title:'Nem lụi', scope:'Vinh Mỹ', image:'/images/mon-nem-lui.webp', credit:sample + ' · Charles Haynes',
      body:en ? 'Wrap the grilled pork in fresh greens and dip it in nước lèo. Quán Én serves nem lụi in Vinh Mỹ.' : 'Cuốn nem lụi với rau sống rồi chấm nước lèo. Ở Vinh Mỹ có quán Én bán món này.',
      href:venue('P45'), label,
    },
  ]

  const shrimp = getOfferings('P01','buy').find(item => item.name === 'Tôm chua')!
  const specialty: Dish = {
    title:shrimp.name, scope:en ? 'Huế specialty' : 'Đặc sản Huế',
    image:shrimp.image?.src, credit:sample + ' · ' + shrimp.image?.author,
    body:en ? 'Try fermented shrimp with pork belly and pickled bean sprouts. The rich pork softens the tang of the shrimp.' : 'Thử gắp một con tôm chua cùng lát ba chỉ và ít dưa giá. Vị béo của thịt làm dịu cái chua của tôm.',
    href:venue(shrimp.placeId) + '?chon=mua&muc=' + shrimp.id, label:en ? 'About tôm chua' : 'Tìm hiểu tôm chua',
  }
  if (['P05','P06','P10','P22'].includes(id)) return [{
    title:en ? 'A vegetarian feast' : 'Mâm cơm chay', scope:'Diêm Phụng', image:'/images/co-so-42-0.webp',
    credit:en ? 'Photo · Vinh Lộc commune portal' : 'Ảnh · Trang thông tin điện tử xã Vinh Lộc',
    body:en ? 'Hoa Sen Quán near Diêm Phụng Pagoda serves vegetarian rolls, salads and mushroom hotpot.' : 'Gần chùa Diêm Phụng, Hoa Sen Quán có gỏi, nem cuốn và lẩu nấm cho một bữa chay.',
    href:venue('P42'), label,
  },specialty]
  return [specialty,{
    title:en ? 'Afternoon snails' : 'Ốc chiều', scope:'Hiền Vân', image:'/images/cho-vinh-hien.webp',
    credit:(en?'Vinh Hiền Market':'Chợ Vinh Hiền')+' · Minhkknd',
    body:en ? 'Near Vinh Hiền Market, look for Quán ốc chiều on the stretch of Highway 49B through Hiền Vân.' : 'Gần chợ Vinh Hiền có một quán ốc trên đoạn quốc lộ 49B chạy qua Hiền Vân.',
    href:venue('P43'), label,
  }]
}

export function stopChapters(place:Place,en:boolean) {
  const [viTitle,viBody,enTitle,enBody] = stories[place.id]
  return {
    story:{title:en ? enTitle : viTitle, body:en ? enBody : viBody, href:'/diem/' + place.slug + '#cau-chuyen'},
    food:localFood(place.id,en),
  }
}
