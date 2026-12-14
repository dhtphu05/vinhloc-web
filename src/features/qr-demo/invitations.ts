// Keep each invitation short enough to be read from the other side of a QR stand.
const hooks: Record<string, [string, string]> = {
  P01: ['xem đầm gặp biển ở đâu', 'see where the lagoon meets the sea'],
  P02: ['xem vì sao bờ đá đổi màu', 'see why the rocks change colour'],
  P03: ['tìm ngọn tháp giữa tán cây', 'spot the tower among the trees'],
  P05: ['tìm hiểu vì sao làng có Đình Đôi', 'discover the story of the twin halls'],
  P06: ['khám phá nghề làm mắm', 'discover how mắm is made'],
  P07: ['khám phá làng giữa đầm và biển', 'explore life between lagoon and sea'],
  P09: ['theo mẻ cá từ thuyền vào chợ', 'follow the catch from boat to market'],
  P10: ['tìm hiểu tên bến và tên đầm', 'discover why the pier and lagoon share a name'],
  P14: ['đọc chuyện tờ giấy dó năm 1743', 'discover a village record from 1743'],
  P15: ['xem người làng ăn bánh bằng gì', 'discover how locals eat market sweets'],
  P16: ['phân biệt chùa và đình Mỹ Lợi', 'tell the pagoda from the communal hall'],
  P17: ['tìm hiểu hai tên của một bãi biển', 'discover one beach with two names'],
  P21: ['khám phá những xóm làng quanh chợ', 'explore the villages around the market'],
  P22: ['tìm hiểu tên gọi Diêm Phụng', 'discover the story behind the name Diêm Phụng'],
  P23: ['tìm núi Túy Vân từ bến thuyền', 'spot Mount Túy Vân from the pier'],
}

export function invitation(id: string, en: boolean) {
  const [vi,english] = hooks[id] ?? ['đọc câu chuyện tại đây','read the story of this place']
  return en ? 'Scan to ' + english : 'Quét để ' + vi
}
