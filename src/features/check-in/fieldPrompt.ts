// A detail to look for at the stop. No photo or location permission required.
const prompts: Record<string,[string,string]> = {
  P01:['Tìm một chiếc thuyền hướng ra biển. Bạn có thấy nơi đầm Cầu Hai mở ra biển Đông?','Look for a boat heading out to sea. Can you spot where Cầu Hai Lagoon opens to the sea?'],
  P02:['Nhìn dọc bờ cát. Bạn thấy những tảng đá dưới chân núi Linh Thái có màu gì?','Look along the beach. What colour are the rocks below Mount Linh Thái?'],
  P03:['Ngước nhìn sườn núi. Bạn có nhận ra ngọn tháp giữa những tán cây?','Look up the hillside. Can you spot the tower among the trees?'],
  P05:['Thử tìm hai mái đình đứng cạnh nhau. Đó là lý do người làng gọi nơi này là Đình Đôi.','Look for two communal houses side by side. Locals call the pair Đình Đôi.'],
  P06:['Tìm một hũ mắm trên quầy hàng. Bạn đoán mẻ mắm này bắt đầu từ tôm hay cá?','Look for a jar of mắm. Did it start with shrimp or fish?'],
  P07:['Nhìn những chiếc thuyền của làng. Bạn đoán chiếc nào đi đầm, chiếc nào ra biển?','Look at the village boats. Which might work the lagoon, and which go out to sea?'],
  P09:['Thử nhận ra một loài cá trong mẻ vừa về chợ. Bạn đã ăn món gì từ loài cá ấy?','Can you name a fish at the market and a dish made with it?'],
  P10:['Nhìn từ bến ra mặt đầm. Cả hai cùng mang tên Thủy Tú. Bạn muốn giữ lại góc nào?','Look out from the landing. Both it and the lagoon are called Thủy Tú. Which view would you keep?'],
  P14:['Nhìn mái đình làng biển. Bạn có biết trong làng còn giữ một văn bản từ năm 1743?','Look at the roof of the communal house. Did you know the village keeps a document from 1743?'],
  P15:['Tìm hàng bánh trong chợ. Bạn có thấy chiếc chèo nhỏ bằng tre dùng để ăn bánh?','Find the cake stalls. Can you spot the tiny bamboo scoops used to eat the cakes?'],
  P16:['Thử tìm tên Mỹ Lợi trên cổng chùa. Trong làng, ngôi đình và khu chợ cũng mang tên này.','Look for Mỹ Lợi on the gate. The village market and communal house share that name.'],
  P17:['Nhìn đường chân trời. Bạn đang ở bãi biển mà người dân còn gọi là Vinh Hải.','Look to the horizon. Locals also know this beach as Vinh Hải.'],
  P21:['Thử tìm một tên làng trên biển hiệu quanh chợ. Bạn có thấy tên Đông Dương hay Ba Phường?','Look for a village name on a sign near the market. Can you spot Đông Dương or Ba Phường?'],
  P22:['Tìm dòng chữ Chánh Giác. Bạn có biết vì sao người làng còn gọi đây là chùa Diêm Phụng?','Look for the name Chánh Giác. Why do villagers also call this Diêm Phụng Pagoda?'],
  P23:['Từ bến, thử tìm dáng núi Túy Vân bên đầm. Đâu là góc bạn muốn giữ lại?','From the landing, look for Mount Túy Vân by the lagoon. Which view would you keep?'],
}
export function fieldPrompt(id:string,en:boolean) {
  return prompts[id]?.[en?1:0]
}
