import { coast } from './coast'
import { village } from './village'
import { waterside } from './lagoon'
import { myLoi } from './myloi'
import { south } from './south'
import cauHai from '../check-in/cau-hai.webp'
import tamGiang from '../check-in/tam-giang.webp'
import thuyenHue from '../check-in/thuyen-hue.webp'

export type MemoryPost = {
  id: string
  placeId: string
  name: string
  date: string
  vi: string
  en: string
} & (ReturnType<typeof photo> | {image?:undefined})

// Photos illustrate the region. Their photographers are separate from the fictional narrators.
function photo(image: string, author: string, anchor: string, altVi: string, altEn: string) {
  return { image, author, credit: '/images/credits.html#' + anchor, altVi, altEn }
}

const inlet = photo('/images/tu-hien-card.webp', 'Khoitran1957', 'tu-hien-card',
  'Thuyền và lồng nuôi ven cửa Tư Hiền.', 'Boats and fish cages along Tư Hiền Inlet.')
const bridge = photo('/images/tu-hien-hero.webp', 'HaiLit', 'tu-hien-hero',
  'Cầu Tư Hiền phía sau những giàn lưới.', 'Tư Hiền Bridge beyond the fishing nets.')
const fishing = photo('/images/atlas-cua-bien-tu-hien.webp', 'HaiLit', 'atlas-cua-bien-tu-hien',
  'Thuyền đánh cá gần cửa Tư Hiền.', 'Fishing boats near Tư Hiền Inlet.')
const rocks = photo('/images/ham-rong-card.webp', 'Minhkknd', 'ham-rong-card',
  'Sóng vỗ vào bãi đá Hàm Rồng.', 'Waves breaking on the rocks at Hàm Rồng Beach.')
const pagoda = photo('/images/chua-thanh-duyen.webp', 'Minhkknd', 'chua-thanh-duyen',
  'Chùa Thánh Duyên trên núi Túy Vân.', 'Thánh Duyên Pagoda on Mount Túy Vân.')
const tower = photo('/images/diem-thap-dieu-ngu.webp', 'Minhkknd', 'anh-thap-dieu-ngu',
  'Tháp Điều Ngự giữa tán cây trên núi Túy Vân.', 'Điều Ngự Tower among the trees on Mount Túy Vân.')
const hilltop = photo('/images/dam-cau-hai-tu-van.webp', 'Minhkknd', 'dam-cau-hai-tu-van',
  'Đầm Cầu Hai nhìn từ núi Túy Vân.', 'Cầu Hai Lagoon seen from Mount Túy Vân.')
const market = photo('/images/cho-vinh-hien.webp', 'Minhkknd', 'cho-vinh-hien',
  'Chợ Vinh Hiền, Vinh Lộc.', 'Vinh Hiền Market in Vinh Lộc.')
const shrimp = photo('/images/mam-tom-chua.webp', 'Blemo25', 'mam-tom-chua',
  'Món tôm chua xứ Huế.', 'Huế’s fermented sour shrimp.')
const bamboo = photo('/images/cau-hai-thuyen-tren-dam.webp', 'HaiLit', 'cau-hai-thuyen-tren-dam',
  'Thuyền gỗ và cọc tre trên đầm Cầu Hai.', 'Wooden boats and bamboo poles on Cầu Hai Lagoon.')
const mooring = photo('/images/diem-dam-cau-hai.webp', 'Minhkknd', 'anh-dam-cau-hai',
  'Thuyền neo bên bờ đầm Cầu Hai.', 'Boats moored along the shore of Cầu Hai Lagoon.')
const lagoon = photo(cauHai, 'Jean-Pierre Dalbéra', 'cau-hai-dalbera',
  'Mặt nước đầm Cầu Hai, Huế.', 'The waters of Cầu Hai Lagoon in Huế.')
const morning = photo(thuyenHue, 'Loi Nguyen Duc', 'thuyen-hue',
  'Thuyền trong sương sớm vùng đầm phá Huế.', 'Boats in the morning mist on a Huế lagoon.')
const boats = photo(tamGiang, 'yuchinkay', 'tam-giang',
  'Thuyền trên phá Tam Giang, Huế.', 'Boats on Tam Giang Lagoon in Huế.')
const pancakes = photo('/images/mon-banh-xeo.webp', 'Martin Lewison', 'mon-an',
  'Bánh xèo ăn kèm rau sống và dưa leo.', 'Crisp bánh xèo with fresh herbs and cucumber.')
const noodles = photo('/images/mon-bun-bo-hue.webp', 'Chainwit.', 'mon-an',
  'Tô bún bò Huế tại chợ Đông Ba.', 'A bowl of bún bò Huế at Đông Ba Market.')
const grilledPork = photo('/images/mon-nem-lui.webp', 'Charles Haynes', 'mon-an',
  'Đĩa nem lụi nướng vàng.', 'A plate of grilled pork skewers known as nem lụi.')

const featured = [
  {
    placeId: 'P01', name: 'Mai Chi', ...inlet,
    vi: 'Định đếm thuyền ở cửa Tư Hiền. Đếm tới chiếc thứ bảy thì một chiếc quay đầu, hai chị em phải đếm lại từ đầu.',
    en: 'My sister and I tried counting the boats at Tư Hiền Inlet. We got to seven before one turned around and we had to start over.',
  },
  {
    placeId: 'P01', name: 'Duy Anh', ...bridge,
    vi: 'Ba kể hồi trước đi qua đây còn phải chờ đò. Vừa hỏi ba thường chờ bao lâu thì xe đã sang tới bờ bên kia.',
    en: 'Dad used to wait for a ferry here. By the time I’d asked how long the wait was, we were across the bridge.',
  },
  {
    placeId: 'P01', name: 'Hạ Vy', ...fishing,
    vi: 'Thu tiếng máy tàu gửi cho cậu em ở xa. Nó nghe mấy giây rồi nhắn lại đúng hai chữ ‘Tư Hiền?’.',
    en: 'I sent my little brother a recording of a boat engine. A few seconds in, he texted back just two words. ‘Tư Hiền?’',
  },
  {
    placeId: 'P02', name: 'Ngọc Hà', ...rocks,
    vi: 'Sau mưa, mấy mảng rêu ở Hàm Rồng xanh đến nỗi mẹ cứ tưởng mình chỉnh màu ảnh. Đưa mẹ xem cả đoạn phim có tiếng sóng mới chịu tin.',
    en: 'Mum thought I’d turned up the green in my photos of the moss at Hàm Rồng after the rain. The video, waves and all, convinced her.',
  },
  {
    placeId: 'P02', name: 'Minh Khôi', ...inlet,
    vi: 'Từ Tư Hiền qua Hàm Rồng, gió lật vành mũ lên suốt. Đến lúc chụp hình cả nhóm lại rủ nhau đội mũ y như thế.',
    en: 'The wind kept flipping up my hat brim all the way from Tư Hiền to Hàm Rồng. Everyone copied the look for our group photo.',
  },
  {
    placeId: 'P02', name: 'Lam Giang', ...fishing,
    vi: 'Con bé nhà mình vẽ chuyến đi từ cửa biển tới Hàm Rồng. Nó cho thuyền bé xíu, còn núi Rùa thì có hẳn bốn chân.',
    en: 'My daughter drew our trip from the inlet to Hàm Rồng. The fishing boats are tiny and Turtle Mountain has four legs.',
  },
  {
    placeId: 'P03', name: 'Hoài An', ...pagoda,
    vi: 'Dừng dưới tán cây trước chùa Thánh Duyên để đợi ngoại. Một lúc sau mới biết ngoại đã lên tới gác Đại Từ rồi.',
    en: 'I waited in the shade outside Thánh Duyên Pagoda for Grandma to catch up. Turns out she’d already made it up to Đại Từ Pavilion.',
  },
  {
    placeId: 'P03', name: 'Gia Bảo', ...tower,
    vi: 'Lần đầu thấy màu hồng của tháp Điều Ngự qua kẽ lá. Trong sổ vẽ hôm nay, mình dùng hết nửa cây chì hồng.',
    en: 'I caught my first glimpse of pink through the leaves at Điều Ngự Tower. Half my pink pencil went into today’s sketch.',
  },
  {
    placeId: 'P03', name: 'Tú Linh', ...hilltop,
    vi: 'Lên chùa lúc trời còn âm u. Đến khi nhìn xuống đầm thì nắng đã rọi một vệt dài giữa mặt nước, cứ thế trôi dần sang bên kia.',
    en: 'It was overcast on the walk up to the pagoda. By the time we looked down, a long streak of sunlight was drifting across the lagoon.',
  },
  {
    placeId: 'P05', name: 'An Nhiên', ...morning,
    vi: 'Buổi sáng từ bờ đầm vào làng, hai đứa cứ thắc mắc sao lại gọi là Đình Đôi. Tới nơi, mỗi đứa đọc tên một đình cho đứa kia nghe.',
    en: 'Walking in from the lagoon, we wondered why people called this place the Twin Halls. When we got there, we each read one hall’s name aloud.',
  },
  {
    placeId: 'P05', name: 'Phúc Hưng', ...boats,
    vi: 'Ông vẽ đường về đình Diêm Trường trên mặt sau tờ lịch. Đường thì có mấy nét, riêng sóng nước ven làng ông vẽ kỹ lắm.',
    en: 'Grandpa drew the way to Diêm Trường communal house on the back of a calendar page. A few lines for the road, then ages on the ripples along the village shore.',
  },
  {
    placeId: 'P05', name: 'Bích Ngân', ...lagoon,
    vi: 'Đọc chuyện những người đầu tiên đến lập làng rồi ra nhìn mặt đầm. Lần này về quê, mình mang theo cả cuốn sổ để hỏi bà chuyện nhà mình.',
    en: 'After reading about the village founders, I went out to look at the lagoon. I brought a whole notebook home this time for Grandma’s family stories.',
  },
  {
    placeId: 'P06', name: 'Khánh Vân', ...shrimp,
    vi: 'Hũ tôm chua mua ở Diêm Trường đáng lẽ để dành tới cuối tuần. Tối đó cả nhà luộc thịt, thế là mở luôn.',
    en: 'We meant to save the sour shrimp from Diêm Trường for the weekend. Then we cooked pork that evening and opened it straight away.',
  },
  {
    placeId: 'P06', name: 'Đăng Khoa', ...lagoon,
    vi: 'Mẹ nhờ mua mắm rò. Đứng bên đầm Cầu Hai gọi về hỏi mua mấy hũ, mẹ đọc luôn tên từng nhà sẽ được phần.',
    en: 'Mum asked for mắm rò. I rang her from Cầu Hai Lagoon to ask how many jars and got a roll call of every family we’d be sharing them with.',
  },
  {
    placeId: 'P06', name: 'Trâm Anh', ...bamboo,
    vi: 'Ở Diêm Trường nghe kể chuyện ủ cá, về tới phòng mình mới nhớ ra chưa hỏi điều tò mò nhất. Làm sao biết lúc nào mắm vừa tới?',
    en: 'Back in my room after hearing about fermenting fish in Diêm Trường, I realised I’d missed my biggest question. How do you tell when it’s just right?',
  },
  {
    placeId: 'P07', name: 'Hải Nam', ...morning,
    vi: 'Cứ nghĩ mình dậy sớm nhất nhóm. Ra đến Phụ An đã thấy hai đứa bạn ngồi ăn sáng, còn cá thì người ta chia gần xong.',
    en: 'I thought I was the first one up. By the time I got to Phụ An, two friends were already eating breakfast and the catch was almost sorted.',
  },
  {
    placeId: 'P07', name: 'Kim Oanh', ...fishing,
    vi: 'Thằng cháu nhìn thuyền câu mực nghỉ bên bờ rồi hỏi ban ngày các chú có ngủ bù giống nó hôm chủ nhật không.',
    en: 'Seeing the squid boats resting by the shore, my nephew wanted to know if the crew slept in during the day like he does on Sundays.',
  },
  {
    placeId: 'P07', name: 'Tuấn Tú', ...hilltop,
    vi: 'Ở Phụ An, tôi hay lẫn Túy Vân với Linh Thái. Con gái nhắc cứ tìm ngọn có tháp. Từ đó cả đường nó làm hướng dẫn viên.',
    en: 'In Phụ An I kept mixing up Túy Vân and Linh Thái. My daughter said to look for the tower. She was our guide for the rest of the trip.',
  },
  {
    placeId: 'P09', name: 'Thùy Dương', ...market,
    vi: 'Đứng xem một cô ở chợ Vinh Hiền buộc ghẹ. Mình còn đang nhìn xem đầu dây ở đâu, cô đã buộc xong con thứ hai.',
    en: 'I watched a woman tie up crabs at Vinh Hiền Market. I was still trying to spot the end of the string when she finished the second one.',
  },
  {
    placeId: 'P09', name: 'Bình Minh', ...fishing,
    vi: 'Sáng theo ba ra xem thuyền về rồi ghé chợ. Ba dạy tên năm loại cá, tới bữa trưa mình còn nhớ đúng tên con đang ăn.',
    en: 'Dad and I watched the boats come in and went to the market. He taught me five fish names. By lunch I could only remember the one on my plate.',
  },
  {
    placeId: 'P09', name: 'Thảo My', ...shrimp,
    vi: 'Mua tôm ở chợ về, dì hỏi muốn ăn tôm rim hay làm tôm chua. Hai chị em nhìn nhau rồi quay xe đi mua thêm.',
    en: 'We came back with shrimp and my aunt asked whether to caramelise them or make sour shrimp. My sister and I traded a look and rode back for more.',
  },
  {
    placeId: 'P10', name: 'Nhật Hạ', ...boats,
    vi: 'Hẹn gặp ở Thủy Tú mà quên nói là ở bến. Bạn gửi lại tấm bản đồ khoanh tròn nguyên cái đầm.',
    en: 'I said we’d meet at Thủy Tú and forgot to mention the landing. My friend sent back a map with the entire lagoon circled.',
  },
  {
    placeId: 'P10', name: 'Quang Huy', ...morning,
    vi: 'Dậy sớm mang cà phê ra bến. Sương vừa tan hết thì đá trong ly cũng tan hết, còn nguyên một ly cà phê nhạt thếch.',
    en: 'I took my iced coffee down to the landing at dawn. By the time the mist lifted, the ice was gone too. A whole glass of very watery coffee.',
  },
  {
    placeId: 'P10', name: 'Lan Phương', ...mooring,
    vi: 'Tụi mình chơi trò nhìn bóng thuyền đoán màu sơn. Gió vừa nổi lên là không đứa nào đoán trúng nữa.',
    en: 'We tried guessing the colour of each boat from its reflection. Once the wind picked up, neither of us got a single one right.',
  },
  {
    placeId: 'P14', name: 'Việt Hoàng', ...bamboo,
    vi: 'Con trai hỏi chiếc tàu hồi xưa to bằng mấy chiếc thuyền trên đầm. Hai bố con đọc lại chuyện tờ giấy dó năm 1743 vẫn chưa tìm ra đáp án.',
    en: 'My son wanted to know how many lagoon boats would fit inside the old ship. We read the story of the 1743 document twice and still couldn’t work it out.',
  },
  {
    placeId: 'P14', name: 'Tường Vi', ...boats,
    vi: 'Hôm nay mới biết Mỹ Lợi từng có tên Mỹ Toàn. Vừa nhắn về nhóm gia đình thì bà ngoại gửi lại một đoạn ghi âm dài gần năm phút.',
    en: 'Today I learnt that Mỹ Lợi used to be called Mỹ Toàn. I dropped that into the family chat and got a five-minute voice note from Grandma.',
  },
  {
    placeId: 'P14', name: 'Thiên Phúc', ...fishing,
    vi: 'Trong sổ tay chuyến đi, trang về đình Mỹ Lợi lại đầy hình thuyền. Chuyện cái vỏ tàu của đội Hoàng Sa cứ theo mình suốt đường về.',
    en: 'The page for Mỹ Lợi communal house in my travel diary is full of boats. I kept thinking about the hull of that Hoàng Sa ship all the way home.',
  },
  {
    placeId: 'P15', name: 'Nguyên Thảo', ...pancakes,
    vi: 'Sáng ở chợ Mỹ Lợi, em mình tập xúc bánh bằng chiếc chèo tre. Trưa đi ăn bánh xèo, nó vẫn hỏi xin thêm cái chèo.',
    en: 'My sister learnt to eat rice cakes with a little bamboo paddle at Mỹ Lợi Market. At lunch she asked for another one to eat her bánh xèo.',
  },
  {
    placeId: 'P15', name: 'Lê Thanh', ...noodles,
    vi: 'Hẹn nhau ăn sáng ở chợ. Ăn xong tô bún, bạn mình đi thử nón lá, còn mình tranh thủ làm thêm một đĩa bánh.',
    en: 'We met for breakfast at the market. After our noodles, my friend went to try on conical hats and I squeezed in another plate of rice cakes.',
  },
  {
    placeId: 'P15', name: 'Mộc Miên', ...shrimp,
    vi: 'Bà dặn ra chợ Mỹ Lợi mua nón. Lúc về, trong giỏ có tôm chua, có bánh, có cả dây quai nón màu tím. Còn cái nón thì quên.',
    en: 'Grandma sent me to Mỹ Lợi Market for a hat. I came back with sour shrimp, cakes and a purple chin strap. Forgot the hat.',
  },
  {
    placeId: 'P16', name: 'Tâm Đan', ...morning,
    vi: 'Từ bờ đầm tới chùa Mỹ Lợi, hai đứa nói đủ chuyện. Vào đến sân, tự nhiên chỉ còn nghe tiếng lá khô dưới chân.',
    en: 'We talked the whole way from the lagoon to Mỹ Lợi Pagoda. In the courtyard, all I could hear was the crunch of dry leaves underfoot.',
  },
  {
    placeId: 'P16', name: 'Hồng Nhung', ...boats,
    vi: 'Mẹ ghi trong sổ ba dòng liền nhau đều có chữ Mỹ Lợi. Đi đủ chợ, đình rồi chùa, mẹ mới đánh một dấu tích thật to.',
    en: 'Mum had Mỹ Lợi written on three lines in her notebook. Once we’d seen the market, the communal house and the pagoda, she gave them one big tick.',
  },
  {
    placeId: 'P16', name: 'Đức Trí', ...lagoon,
    vi: 'Trời đổ mưa lúc cả nhà vừa rời chùa. Ra đến đầm, ba vẫn cầm ô che cho mẹ dù nắng đã lên từ lâu.',
    en: 'Rain caught us just as we left the pagoda. By the lagoon, Dad was still holding the umbrella over Mum long after the sun came out.',
  },
  {
    placeId: 'P17', name: 'Yến Nhi', ...rocks,
    vi: 'Hôm qua đi Hàm Rồng, hôm nay tới Giang Hải. Đổ cát ra khỏi giày mới nhận ra mình đã mang theo một ít của cả hai bãi biển.',
    en: 'Hàm Rồng yesterday, Giang Hải today. Emptying out my shoes, I realised I’d brought a little of both beaches along.',
  },
  {
    placeId: 'P17', name: 'Hữu Tín', ...boats,
    vi: 'Buổi sáng đạp xe từ phía đầm ra biển Giang Hải. Cả quãng cuối cứ nghe tiếng sóng trước khi nhìn thấy nước.',
    en: 'I cycled from the lagoon to Giang Hải Beach this morning. For the whole last stretch I could hear the waves before I could see them.',
  },
  {
    placeId: 'P17', name: 'Minh Châu', ...morning,
    vi: 'Ba cứ bảo đi biển Vinh Hải, mình thì tìm Giang Hải trên bản đồ. Tới lúc xem lại ảnh cũ bên đầm mới vỡ lẽ hai cha con nói cùng một chỗ.',
    en: 'Dad kept saying Vinh Hải Beach while I was looking up Giang Hải. Going through old photos by the lagoon, we realised we meant the same beach.',
  },
  {
    placeId: 'P21', name: 'Hải Yến', ...noodles,
    vi: 'Cả nhóm hẹn ở chợ Cầu Đá rồi mới đi ăn. Bạn tới đầu tiên đã ăn xong một tô bún khi đứa cuối cùng xuất hiện.',
    en: 'We were supposed to meet at Cầu Đá Market before breakfast. The first one there had finished a bowl of noodles by the time the last of us arrived.',
  },
  {
    placeId: 'P21', name: 'Khôi Nguyên', ...grilledPork,
    vi: 'Từ chợ Cầu Đá đi ăn nem lụi, em mình phụ trách chỉ đường. Nó nhớ tên cả hai ngôi chùa gần chợ mà quên mất tên quán.',
    en: 'My brother was in charge of directions from Cầu Đá Market to lunch. He knew the names of both pagodas nearby but forgot the name of the nem lụi place.',
  },
  {
    placeId: 'P21', name: 'Hương Ly', ...pancakes,
    vi: 'Dì hỏi đi chợ Cầu Đá vui không. Mình kể một hồi từ hàng rau tới bữa bánh xèo trưa, dì cười bảo nghe xong đói bụng luôn.',
    en: 'My aunt asked how I liked Cầu Đá Market. By the time I’d got from the vegetable stalls to our bánh xèo lunch, she was laughing and saying I’d made her hungry.',
  },
  {
    placeId: 'P22', name: 'Phương Uyên', ...boats,
    vi: 'Sáng ghé bến Thủy Tú rồi theo bà tới chùa. Bà gọi Diêm Phụng, mình đọc Chánh Giác. Bà cười, bảo tên nào bà cũng quen.',
    en: 'We stopped by Thủy Tú landing on the way to the pagoda. Grandma called it Diêm Phụng, I read out Chánh Giác. She smiled and said she knew it by both names.',
  },
  {
    placeId: 'P22', name: 'Thanh Tùng', ...bamboo,
    vi: 'Đọc chuyện mái tranh tre đầu tiên của chùa Chánh Giác. Chiều thấy hàng cọc tre trên đầm, mình thử nhẩm xem dựng một mái nhà cần bao nhiêu cây.',
    en: 'I read about the first bamboo and thatch shelter at Chánh Giác. Seeing the poles on the lagoon later, I tried to work out how much bamboo a roof would take.',
  },
  {
    placeId: 'P22', name: 'Diệu Linh', ...morning,
    vi: 'Ghé Diêm Phụng cùng mẹ ngày cuối chuyến đi. Lúc ra tới bến, hai mẹ con mới nhớ vẫn đang thì thầm như lúc còn ở chùa.',
    en: 'Mum and I visited Diêm Phụng on our last day. We got all the way to the landing before we noticed we were still whispering.',
  },
  {
    placeId: 'P23', name: 'Anh Thư', ...tower,
    vi: 'Từ bến Túy Vân, bạn chỉ mãi mình mới tìm ra tháp Điều Ngự giữa đám cây. Thấy rồi thì cứ quay lại nhìn mỗi lần đi được vài bước.',
    en: 'It took a lot of pointing before I spotted Điều Ngự Tower in the trees from Túy Vân landing. Once I did, I kept looking back every few steps.',
  },
  {
    placeId: 'P23', name: 'Quốc Bảo', ...hilltop,
    vi: 'Đứng ở bến ngước lên núi, hai đứa hẹn lên trên sẽ tìm lại đúng chỗ này. Nhìn xuống mới biết bờ đầm dài đến thế.',
    en: 'Looking up from the landing, we promised we’d find the same spot from the top. I hadn’t realised just how long that shoreline was.',
  },
  {
    placeId: 'P23', name: 'Ánh Dương', ...mooring,
    vi: 'Mang theo hộp màu nước ra bến Túy Vân. Pha được đúng màu núi thì trời kéo mây, đành vẽ thêm một dãy núi khác ở trang bên.',
    en: 'I took my watercolours to Túy Vân landing. Just as I’d mixed the right shade for the hills, the clouds rolled in. A second set of hills went on the next page.',
  },
]

const photoSlots = [3,8,12,17,21,26,29,31]
const captions = {...coast, ...village, ...waterside, ...myLoi, ...south}
const shore = [hilltop, morning, inlet, lagoon, boats, fishing, bridge, mooring, bamboo]
const food = [pancakes, noodles, shrimp, grilledPork, market]
const nicknames = [
  'Ánh Mai','Phương Thảo','Tuấn Anh','Minh Trúc','Ly Nguyễn','Duy Tân','Bảo Vy','Vân Lê',
  'Huy Hoàng','Tú Anh','Bảo Trân','Minh Đức','Trà My','Bảo Ngọc','Lâm Võ','Đình Trung',
  'Phương Nhi','Linh Đỗ','Hải Đăng','Bé Na','Thế Anh','Kim Chi','Bảo Long','Diễm Quỳnh',
  'Hữu Tài','Hà Bùi','Cẩm Tú','Nhật Quang','Mai Anh','Như Ý','Trọng Tín','Vân Khánh',
  'Hồng Hạnh','Duy Phan','Quốc Huy','Thùy An','Vũ Anh','Hương Giang','Hạ Linh','Kha Trần',
  'Quang Đạt','Trà Giang','Văn Lâm','Ngọc Hân','Lê Bình','Nguyên Khang','Mỹ Duyên','An Lê',
  'Nam Phạm','Duy Khang','Thanh Trúc','Ngân Hà','Hải Anh','Khánh Ly','Anh Tuấn','Thủy Tiên',
  'Kim Ngân','Vi Vũ','Phương Nam','Hồng Vân','Gia Huy','Thái Sơn','Linh Chi','Mạnh Dũng',
  'Phúc Lê','Bình An','Thu Trang','Hải Triều','Khánh Ngọc','Dũng Trần','Nhã Uyên','Quỳnh Anh',
  'Hiếu Lê','Hải Vân','Ngọc Phương','Tú Uyên','Thu Hà','Thiên Minh','Duy Quang','Lộc Nguyễn',
  'Hà My','Tùng Lâm','Trúc Linh','Vỹ Trần','Sơn Phạm','Hoàng Yến','Diệp Anh','Kim Thư','Bảo An',
]

// Fixed demo dates and names keep the same card on every phone and after reload.
export const memoryPosts: readonly MemoryPost[] = Object.entries(captions).flatMap(([placeId, notes],stop)=>{
  const [first,second,third] = featured.filter(post=>post.placeId===placeId)
  const marketStop = ['P06','P09','P15','P21'].includes(placeId)
  const scenes = (marketStop ? [...food,...shore] : shore)
    .filter(scene=>![first,second,third].some(post=>post.image===scene.image))
  const entries = notes.map(([vi,en],i)=>({
    vi, en, name:nicknames[(stop*13 + i*(stop+1)) % nicknames.length],
  }))
  const cards = [first,second,...entries.slice(0,3),third,...entries.slice(3)]
  return cards.map((card,i):MemoryPost=>{
    const days = Math.floor(i*5.7) + (stop*7+i*3)%5
    const date = new Date(Date.UTC(2026,11,13-days)).toISOString().slice(0,10)
    const info = {id:placeId+'-'+(i+1),placeId,date}
    if ('image' in card) return {...card,...info}
    const scene = scenes[photoSlots.indexOf(i)]
    return {...card,...info,...scene}
  })
})
