# Đề xuất cải tiến Vinh Lộc quê hương số

**Đề tài** · Nghiên cứu xây dựng website “Vinh Lộc quê hương số” tích hợp bản đồ du lịch, quảng bá văn hóa, ẩm thực và kết nối tiêu thụ sản phẩm địa phương.

**Trải nghiệm dành cho du khách** · Dấu chân Vinh Lộc.

## 1. Hiện trạng và mục tiêu

Website mẫu đã có bản đồ, trang địa danh, câu chuyện, luồng nhận dấu cá nhân, ảnh kỷ niệm và hai nhánh **Tìm đặc sản** và **Ghé trải nghiệm**. Cải tiến chủ đạo là **cho khách chọn nhiều tuyến theo khu vực và điều họ muốn khám phá**. Mỗi tuyến có các điểm dừng, diễn giải của học sinh và chỉ dẫn thực tế. Khách có thể chuyển tuyến tại một điểm chung hoặc mở thẳng nơi mình quan tâm.

Theo số liệu ước tính tại hội nghị sơ kết chín tháng đầu năm 2026, xã Vinh Lộc đón **848 lượt khách quốc tế trong 155.118 lượt khách đến địa bàn**, tương đương khoảng **0,55%**. Địa phương cũng báo cáo đã hoàn thiện dữ liệu VR360 cho 12 cụm di tích, thắng cảnh và định hình ba tour mẫu. Đây là cơ sở để thử khả năng tự khám phá bằng tiếng Anh ở một số điểm trước. Khi dùng tư liệu hoặc tour mẫu của xã, nhóm đối chiếu nội dung và dẫn tới nguồn chính thức nếu có bản công khai. [Báo cáo sơ kết trên Cổng thông tin Thành ủy Huế](https://thanhuyhue.vn/hoat-dong-cua-cap-uy-dang/xa-vinh-lockinh-te-9-thang-dat-hon-1-051-ty-dongtap-trung-hoan-thanh-nhiem-vu-nam-2026.html)

### 1.1. Quy mô danh mục hiện có

| Phạm vi dữ liệu | Số mục | Cách dùng trong đề tài |
|---|---:|---|
| Danh mục biên tập ban đầu | **13** | Nhóm điểm ban đầu có nhật ký đối chiếu nguồn. [Dữ liệu nguồn](../Du-lieu-Dau-chan-Vinh-Loc.json) · [Nhật ký địa danh](nguon-dia-danh.md) |
| Demo mở rộng · Vinh Lộc | **23 mục khám phá + 12 cơ sở dịch vụ** | Trong 23 mục có cảnh quan, bến, chợ, di tích, cụm nghề và các thành phần của một cụm như tháp Điều Ngự trong quần thể Túy Vân. 12 cơ sở còn lại phục vụ tra cứu ăn uống và lưu trú. [Danh mục demo](../data/demo/catalog.json) |
| Demo mở rộng · Lân cận | **26** | Có 10 mục khám phá và 16 nơi ăn uống hoặc lưu trú được gắn nhãn lân cận trong dữ liệu. Tính cả ba nhóm của demo mở rộng, tệp có 61 bản ghi. [Danh mục demo](../data/demo/catalog.json) |
| Danh mục thí điểm thực địa | **4** | Tư Hiền, Hàm Rồng, đình Diêm Trường và chợ Vinh Hiền. Tại thời điểm rà, cả bốn đang tắt QR, chưa có bài đọc, hồ sơ cơ sở hay gợi ý được công bố trong tệp thí điểm. [Danh mục thí điểm](../data/public-catalog.json) |

Các số trên mô tả dữ liệu dự án. Chưa có căn cứ từ nguồn công khai đã rà để ghi “xã Vinh Lộc có 26 điểm du lịch” trong đề cương. Khi cần nêu quy mô hiện tại, dùng **“bản demo có 23 mục khám phá Vinh Lộc”**. Số điểm đi được, số QR đã lắp và số di tích được xếp hạng cần dựa trên hồ sơ tương ứng.

### 1.2. Năm tuyến đề xuất từ 23 mục khám phá

| Tuyến | Các điểm và cụm trải nghiệm để khảo sát | Điều khách sẽ khám phá |
|---|---|---|
| **Cửa Tư Hiền và làng biển Vinh Hiền** | Cửa biển Tư Hiền · Cầu Tư Hiền · Làng Phụ An · Biển Hàm Rồng · Núi Linh Thái (núi Rùa) · Chợ Vinh Hiền | Nhìn hướng thuyền ra biển, đối chiếu dáng núi với bờ Hàm Rồng và tìm hiểu sinh hoạt ở làng ven biển, chợ cá. Cầu và núi có thể dùng làm mốc quan sát từ nơi phù hợp đã khảo sát. [TTXVN về Tư Hiền](https://baotintuc.vn/cua-bien-tu-hien-tiem-nang-phat-trien-kinh-te-bien-o-hue-post658023.html) · [Thanh Niên về Phụ An và Hàm Rồng](https://thanhnien.vn/nhung-ngoi-lang-tuyet-dep-ven-bien-lang-ben-bien-ham-rong-hoang-so-185250826130603597.htm) |
| **Đầm Cầu Hai và chùa núi Túy Vân** | Đầm Cầu Hai · Bến tàu Túy Vân · Núi Túy Vân · Chùa Thánh Duyên · Tháp Điều Ngự | Nhìn mặt đầm từ một góc quan sát đã xác minh, sau đó đọc cách chùa và tháp nằm trong cảnh quan núi. Chùa, tháp và núi có thể xem dưới một cụm trên tuyến. [Cổng du lịch Huế về Túy Vân](https://visithue.vn/Tham-nui-Tuy-Van-nho-chuyen-xua.html/?pid=MTkyMDd8Y3NkbGRs0) |
| **Ven đầm Thủy Tú và làng Diêm Trường** | Bến thuyền Thủy Tú · Chùa Chánh Giác – Diêm Phụng · Đình làng Diêm Trường · Thôn Diêm Trường · Khu vực đầm phá thôn Trung Hưng | Khám phá sinh hoạt bên đầm, câu chuyện đình làng, nghề làm mắm và tư liệu về đua thuyền. Trung Hưng có thể xuất hiện dưới dạng câu chuyện về lễ hội. Lịch xem đua hoặc đi thuyền cần xác minh theo từng đợt. [Huế ngày nay về Thủy Tú](https://huengaynay.vn/amp.aspx?newid=166429) · [Tư liệu đua thuyền Trung Hưng](https://tapchivietnamhuongsac.vn/hue-ron-rang-le-hoi-dua-thuyen-truyen-thong-xa-vinh-loc-lan-thu-i-5133.html) |
| **Một vòng làng Mỹ Lợi** | Chợ Mỹ Lợi · Đình làng Mỹ Lợi · Chùa Mỹ Lợi · Nhà thờ họ Đoàn | Tìm hiểu nhịp chợ, câu chuyện lập làng, truyền thống khuyến học và ký ức dòng họ. Nhà thờ họ chỉ đưa vào chỉ dẫn ghé khi gia đình đồng ý. [Huế ngày nay về chợ Mỹ Lợi](https://huengaynay.vn/goc-anh-hue/cho-mai-my-loi-155535.html) · [Sở Văn hóa và Thể thao về Mỹ Lợi](https://svhttdl.hue.gov.vn/tin-chuyen-trang-phong-trao/vun-boi-mach-nguon-khuyen-hoc.html) |
| **Bờ biển Giang Hải và sinh kế Mỹ Cảnh** | Biển Giang Hải · Chợ Cầu Đá · Xưởng ép dầu tại Mỹ Cảnh | Kết nối cảnh quan vùng biển với chợ và câu chuyện làm dầu lạc. Giới thiệu công đoạn ép dầu bằng tư liệu đã duyệt, mở lời mời ghé xưởng nếu cơ sở xác nhận tiếp khách. [Nguồn về chợ địa phương](https://baochinhphu.vn/phu-loc-ban-hanh-quy-che-to-chuc-va-quan-ly-cac-loai-hinh-cho-tren-dia-ban-huyen-102110588.htm) · [Tư liệu về dầu lạc Mỹ Cảnh](https://baomoi.com/vinh-loc-chuyen-huong-phat-trien-nong-nghiep-sach-c53825360.epi) |

Tên tuyến và danh sách trên phục vụ khảo sát. Nhóm ghi riêng địa điểm có thể dừng, nơi chỉ nên nhìn từ một điểm quan sát và cụm có nhiều nội dung trong cùng khuôn viên. Đi thử để chốt thứ tự, lối vào, phương tiện và thời gian cho từng tuyến. Giờ chợ, lịch thuyền, lịch lễ hội và điều kiện đón khách dùng thông tin được xác nhận theo từng đợt.

### 1.3. Trải nghiệm tại chỗ · Một lượt đi mẫu qua đầm, biển và di tích

**Tư Hiền → Hàm Rồng → đình Diêm Trường** là lượt đi mẫu hiện có trong demo, kết nối các điểm thuộc hơn một nhóm khám phá. Dùng lượt đi này để minh họa cách một người lần đầu đến có thể chuyển từ vùng cửa nước sang cảnh quan ven biển rồi tìm hiểu di tích. Năm tuyến phía trên giúp khách chọn một khu vực và khám phá sâu hơn. [Danh mục demo](../data/demo/catalog.json) · [Huế ngày nay về du lịch Vinh Lộc](https://huengaynay.vn/amp.aspx?newid=166429)

| Chủ đề | Khách có thể khám phá gì | Nội dung nhóm học sinh chuẩn bị |
|---|---|---|
| **Đầm phá** · Cầu Hai, cửa biển Tư Hiền, bến Thủy Tú | Ở Tư Hiền, nhìn về phía mặt đầm và phía biển để hiểu chúng nối với nhau ở đâu. Trên nhánh Thủy Tú, đọc chuyện người dân đi lại và làm việc trên mặt đầm. Hoạt động đi thuyền chỉ dành cho điểm và lịch có đơn vị vận hành xác nhận. | Sơ đồ đơn giản ghi **Đầm Cầu Hai**, **Cửa biển Tư Hiền**, **Biển Đông**. Một ảnh chụp từ vị trí dừng đã xác minh, lời kể ngắn của người dân vùng đầm và bản chữ. [TTXVN](https://baotintuc.vn/cua-bien-tu-hien-tiem-nang-phat-trien-kinh-te-bien-o-hue-post658023.html) · [Huế ngày nay về bến Thủy Tú](https://huengaynay.vn/amp.aspx?newid=166429) |
| **Biển** · Hàm Rồng, hướng nhìn về núi Linh Thái | Từ một vị trí được đồng ý tiếp cận, đối chiếu ảnh trên điện thoại với đường bờ và dáng núi đang thấy. Nghe một người địa phương kể về sinh hoạt ven biển hoặc một thay đổi họ quan sát được. | Một ảnh đúng góc nhìn, chú thích núi và bờ biển, thông tin lối vào đã rà. Mô tả bãi biển theo buổi khảo sát và cung cấp lối về bản đồ khi điểm dừng cần tạm đóng. [Thanh Niên về Hàm Rồng](https://thanhnien.vn/nhung-ngoi-lang-tuyet-dep-ven-bien-lang-ben-bien-ham-rong-hoang-so-185250826130603597.htm) |
| **Di tích** · Đình làng Diêm Trường, chùa Thánh Duyên – núi Túy Vân | Ở đình, tìm một chi tiết kiến trúc được phép quan sát và đọc vì sao đình gắn với câu chuyện lập làng. Ở cụm Thánh Duyên – Túy Vân, mở một hành trình riêng về ngôi chùa và cảnh quan quanh núi sau khi khảo sát lối vào. | Một ảnh hoặc sơ đồ chú giải, trích đoạn lời kể có kiểm chứng và lưu ý tham quan đã hỏi người quản lý. [Đình làng Diêm Trường](https://vinhloc.hue.gov.vn/Du-Lich-old/Thong-tin-du-khach/Thong-tin-can-biet/%C4%90iem-tham-quan-vui-choi-cua-Phuong/tb/Dinh-lang-Diem-Truong-766091) · [Chùa Thánh Duyên – Núi Túy Vân](https://vinhloc.hue.gov.vn/Trang-chu/Thong-tin-tuyen-truyen/tb/Chua-Thanh-Duyen-Nui-Tuy-Van-812365) · [Đối chiếu tư liệu di tích](nguon-dia-danh.md) |
| **Ẩm thực và sinh kế** · nghề mắm Diêm Trường, chợ cá Vinh Hiền | Nếu muốn tìm hiểu đời sống địa phương, khách mở nhánh **Một hũ mắm bắt đầu từ đâu?** hoặc đọc câu chuyện về chợ cá. Nơi mua và nơi xem nghề có thông tin ghé riêng. | Một đoạn ghi âm của người trực tiếp làm nghề, một công đoạn được phép giới thiệu và hồ sơ hộ nếu có xác nhận. [Tư liệu nghề mắm Diêm Trường](https://nongnghiephuuco.vn/mam-truyen-thong-vinh-loc-sang-tao-doi-moi-huong-toi-su-phat-trien-ben-vung-18177.html) · [Cổng du lịch Huế về chợ cá](https://huetourism.gov.vn/Cho-ca-Vinh-Hien.html/?pid=MjEwMDV8Y3NkbGRs0) |

**Cách khách đi tuyến mẫu.** Ở **Cửa biển Tư Hiền**, khách quét QR và xem sơ đồ đầm thông ra biển. Sang **Hàm Rồng**, khách mở ảnh chú giải để tìm đường bờ và dáng núi. Đến **đình làng Diêm Trường**, khách nghe hoặc đọc một câu chuyện về làng gắn với chi tiết có thể nhìn tại đình. Học sinh đi thực địa để ghi âm vùng đầm, chụp ảnh bờ biển và thu thập lời kể về đình. Từ bất kỳ điểm nào, khách đều có thể mở tuyến theo khu vực để đọc sâu hơn hoặc chọn dừng lại.

**Cách thể hiện trên website.** Thêm mục **Chọn tuyến khám phá** trên trang chủ. Mỗi thẻ nêu khu vực, điều khách có thể xem và tình trạng khảo sát. Mở thẻ để xem danh sách và bản đồ của tuyến đó. Cấu hình demo hiện chỉ có một trường tuyến. Khi triển khai, mỗi tuyến dùng đường dẫn riêng và tham chiếu đến hồ sơ địa điểm sẵn có. Một địa điểm xuất hiện trên nhiều tuyến vẫn dùng cùng một mã và một hồ sơ. Dấu cá nhân lưu theo địa điểm. Tiến độ hiển thị theo tuyến khách đang xem. QR in tại điểm giữ đường dẫn ổn định và có lối mở các tuyến đi qua điểm đó. [Danh mục demo](../data/demo/catalog.json) · [Luồng QR hiện có](../src/pages/CheckInPage.tsx)

**Nội dung tại điểm.** Dùng ba mục ngắn **Nhìn từ đây**, **Nghe người địa phương kể** và **Khám phá tiếp**. Thẻ tiếp theo ghi rõ đó là một điểm có thể ghé, một góc quan sát hay một bài đọc về khu vực. Bản chữ vẫn có khi khách tắt âm thanh hoặc audio tải chậm. Nhóm công bố tuyến theo mức sẵn sàng của từng điểm dừng. Có thể mở nội dung của tất cả năm tuyến để tra cứu và kích hoạt chỉ đường hoặc QR theo tiến độ xác minh tại chỗ. [Trang địa điểm hiện có](../src/pages/PlacePage.tsx)

**Lát cắt có thể đưa tin.** Hai nhóm lần đầu đến Vinh Lộc dùng cùng một website và chọn hai hành trình khác nhau. Một nhóm theo cửa biển và làng chài, đối chiếu cảnh nhìn với sơ đồ ở Tư Hiền. Nhóm kia chọn tuyến Mỹ Lợi, đi từ câu chuyện chợ sáng đến đình và nghe người làng kể. Học sinh trình bày cách họ khảo sát, vì sao nối các điểm trên cùng tuyến và điều đã sửa khi khách đi thử. Số tuyến đã đi thử, số điểm đã xác minh và phản hồi của người địa phương là dữ liệu có thể kiểm tra khi đưa tin.

### 1.4. Tuyến tự khám phá bằng tiếng Việt và tiếng Anh

**Chọn hai tuyến để thử trước.** Ưu tiên **Cửa Tư Hiền và làng biển Vinh Hiền** và **Một vòng làng Mỹ Lợi** theo kế hoạch đi thử, hoặc thay bằng tuyến có lối vào và nội dung sẵn sàng hơn khi khảo sát. Hỏi ngắn tại điểm hoặc qua cơ sở lưu trú đồng ý phối hợp để biết khách tìm địa danh bằng cách nào, muốn đi đâu và muốn đọc bằng ngôn ngữ nào. Tiếng Anh là ngôn ngữ thử đầu tiên. Phản hồi thực tế giúp quyết định nội dung và ngôn ngữ cần bổ sung. [Huế ngày nay về trải nghiệm cộng đồng và khách quốc tế](https://huengaynay.vn/amp.aspx?newid=166429)

| Lúc khách cần thông tin | Phần cần có tiếng Anh từ bản đầu |
|---|---|
| Trước khi đi | Tên tuyến, điều có thể xem, điểm bắt đầu, lối vào và phương tiện phù hợp đã xác minh. Có thể mở trang từ một liên kết do cơ sở lưu trú cung cấp hoặc từ mã QR ngoài thực địa. |
| Ngay sau khi quét QR | Nút **Tiếng Việt / English** dễ thấy. Giữ lựa chọn khi khách chuyển tới bản đồ, câu chuyện hoặc điểm tiếp theo. Giữ tên Việt có dấu để đối chiếu biển tại chỗ và thêm mô tả tiếng Anh để hiểu loại địa điểm, chẳng hạn **Cửa biển Tư Hiền · Tư Hiền Inlet**. |
| Đọc chuyện và nghe kể | Mở đầu bằng tóm tắt ngắn và chú thích ảnh bằng cả hai ngôn ngữ. Giữ giọng nói gốc của người kể, kèm bản chữ tiếng Việt và bản dịch tiếng Anh. Bản dịch giải thích các từ như *đình làng* ngay lần đầu xuất hiện. |
| Chọn điểm tiếp theo hoặc ghé hộ | Dịch chỉ dẫn, trạng thái tiếp cận, giờ đã xác nhận, điều kiện cần hẹn và lưu ý tại di tích. Nút **Directions** chỉ xuất hiện khi lối vào đã được xác minh. Khi chưa có bản dịch bài dài, giữ tóm tắt tiếng Anh và ghi rõ ngôn ngữ của bài đầy đủ. |

**Nghiệm thu với người dùng.** Mời một số khách tự chọn tiếng Anh đi thử bằng điện thoại của họ. Nhóm quan sát ba việc **tìm được ngôn ngữ sau khi quét**, **xác định được điểm dừng hoặc lối vào tiếp theo**, **hiểu một chi tiết của câu chuyện**. Ghi số người hoàn thành trên số người thử, thời gian nếu sử dụng và chỗ phải hỏi trợ giúp. Rà bản dịch với một người đọc thông thạo tiếng Anh và đối chiếu tên, giờ, lối vào với thông tin tiếng Việt trước khi đăng. Kết quả buổi thử mô tả các ca đã quan sát. Nếu so sánh B/C, hai nhóm dùng cùng bản ngôn ngữ trong từng lượt so sánh.

## 2. Cơ sở tham khảo từ Quảng Trị

| Mô hình | Cách triển khai đã ghi nhận | Áp dụng cho đề tài |
|---|---|---|
| QR ở Thành Cổ Quảng Trị | QR ở cổng và khu nhà chờ mở nội dung phù hợp với vị trí từng bảng. Bài báo ghi nhận tư liệu về Thành Cổ, tour 360° và trường hợp khách dùng QR để tải ứng dụng di sản. | Ghi rõ trên bảng QR khách có thể xem gì. Mở thẳng nội dung liên quan đến vị trí đặt bảng. [Báo Quảng Trị](https://baoquangtri.vn/xa-hoi/202611/thanh-co-qua-cau-chuyen-so-61f24b6/) |
| Check-in “Yêu lắm Việt Nam” | Báo Nhân Dân và Phygital Labs triển khai trạm chạm NFC. Dự án hiển thị số thứ tự check-in tại điểm và có trạm trước nhà khánh tiết Thành Cổ Quảng Trị được lắp ngày 25/3/2025. Cổng thông tin Quảng Ninh cũng ghi nhận khách tại bảo tàng xem được số thứ tự của mình. | Tham khảo cách biến số thứ tự thành một kỷ niệm có thể lưu. Trong đề tài, ghi rõ bộ đếm đang tính lượt lưu dấu trực tuyến hay lượt ghé có xác nhận. [VOV2 về tính năng](https://vov2.vov.vn/van-hoa-giai-tri/lan-toa-tinh-yeu-dat-nuoc-qua-du-an-yeu-lam-viet-nam-52747.vov2) · [Báo Nhân Dân về trạm Thành Cổ](https://nhandan.vn/quang-tri-du-khach-hao-hung-voi-du-an-yeu-lam-viet-nam-cua-bao-nhan-dan-post867741.html) · [Cổng thông tin Quảng Ninh](https://quangninh.gov.vn/Trang/ChiTietTinTuc.aspx?nid=153410) |
| Ngân hàng số di sản Quảng Trị | Dữ liệu bản đồ và tư liệu số giúp liên kết các di tích để tìm hiểu và chuẩn bị chuyến đi. | Dùng bản đồ và danh sách để nối các điểm dừng. Mỗi điểm kế tiếp có lý do ghé và chỉ đường nếu đã xác minh. [Báo Nhân Dân](https://nhandan.vn/phat-huy-gia-tri-di-san-bang-cong-nghe-post889333.html) |
| QR tại Bến phà Gianh | Đoàn viên biên tập tư liệu để khách đọc ngay tại bến, mở lại sau chuyến đi hoặc gửi cho người khác. Tư liệu đã kiểm chứng có thể bổ sung trên cùng đường dẫn. | Mỗi điểm có một câu hỏi gắn với cảnh quan trước mắt. Giữ đường dẫn QR ổn định để cập nhật nội dung sau khi in bảng. [Báo Văn Hóa](https://beta.baovanhoa.vn/tu-ma-qr-doc-chuyen-ben-pha-gianh.html) |
| Đoàn viên số hóa ký ức địa phương | Đoàn viên thu thập ảnh, ghi âm, ghi hình và biên soạn nội dung giới thiệu các địa điểm và lời kể. | Cho học sinh phụ trách phỏng vấn, đối chiếu tư liệu và biên tập nội dung ngắn dùng tại chỗ. [TTXVN/Vietnam+](https://www.vietnamplus.vn/cham-toi-cam-xuc-khi-ket-noi-qua-khu-voi-hien-tai-post1110746.amp) |
| Gắn QR tại các di tích thị xã Quảng Trị | Cổng thông tin địa phương ghi nhận việc gắn QR để du khách tra cứu. Một công trình cấp tỉnh dùng thuyết minh Việt–Anh cho 10 điểm. | Giao người phụ trách từng bảng và giữ nhất quán tên địa điểm, ngày cập nhật, đường dẫn. Rà nhu cầu trước khi làm bản dịch. [Cổng thông tin phường Quảng Trị](https://phuongquangtri.quangtri.gov.vn/chi-tiet-tin/-/view-article/1/1647700347643/1685950163714) · [Cổng du lịch Quảng Trị](https://dulich.quangtri.gov.vn/vi/detailcultural/?id=culture_330&t=le-gan-bien-cong-trinh-diem-quet-ma-qr-tuyen-truyen-quang-ba-du-lich-tinh-quang-tri) |

Các bài viết ghi nhận cách triển khai và phản hồi của một số khách. Hiệu quả tại Vinh Lộc cần đo trực tiếp. Nguồn đã xác nhận trạm **NFC** và cơ chế hiển thị số thứ tự của dự án “Yêu lắm Việt Nam”. Các mã **QR** giới thiệu tư liệu, tour 360° và ứng dụng tại Thành Cổ được mô tả trong một nguồn riêng. Nhóm chưa kiểm tra trực tiếp màn hình của từng bảng tại Thành Cổ. [Báo Nhân Dân về cách cấp số](https://nhandan.vn/yeu-lam-viet-nam-khuyen-khich-du-khach-di-nhieu-hon-trai-nghiem-nhieu-hon-post873463.html) · [Báo Quảng Trị về các mã QR](https://baoquangtri.vn/xa-hoi/202611/thanh-co-qua-cau-chuyen-so-61f24b6/)

## 3. Các cải tiến đề xuất

### 3.1. Cho khách hiểu địa điểm ngay sau khi quét QR

**Vấn đề.** QR hiện mở đúng màn nhận dấu ở bản demo. Liên kết đọc chuyện đã có khi điểm có bài, nhưng trải nghiệm thực địa còn phụ thuộc vào bài được công bố và cách nút đọc xuất hiện trên điện thoại. [Luồng QR hiện có](../src/pages/CheckInPage.tsx)

**Mô tả đề xuất.** Trong phần đầu của trang QR, hiển thị tên địa danh, câu dẫn đủ hiểu trong vài giây và hai hành động dễ thấy là **Đọc câu chuyện** và **Để lại dấu chân**. Khách có thể đọc trước, sau đó quay về nhận dấu hoặc xem điểm tiếp theo. Văn bản và các nút chính có thể dùng ngay cả khi ảnh hoặc video tải chậm.

**Ví dụ Tư Hiền.** Bảng QR có dòng *“Cửa biển Tư Hiền · Quét để xem đầm gặp biển ở đâu”*. Trang mở bằng sơ đồ nhỏ và lời dẫn *“Cửa biển Tư Hiền là nơi đầm Cầu Hai thông ra Biển Đông. Tàu thuyền của người dân qua cửa này để ra khơi.”* Bên dưới, khách có thể chọn xem cảnh quan Hàm Rồng, đọc chuyện đình làng hoặc tìm hiểu nghề địa phương. Ảnh mở đầu có chú thích nêu cảnh đang thấy và nguồn ảnh. [Tư liệu TTXVN về Tư Hiền](https://baotintuc.vn/cua-bien-tu-hien-tiem-nang-phat-trien-kinh-te-bien-o-hue-post658023.html)

**Triển khai và nghiệm thu.** Khảo sát vị trí dừng, xin xác nhận của đơn vị quản lý, chốt đường dẫn HTTPS rồi thử mã in bằng iPhone và Android ngay tại điểm. Hai máy phải mở đúng Cửa biển Tư Hiền, tải lại vẫn ở đúng trang và đọc được câu dẫn khi ảnh bị lỗi. Bảng in có tên điểm và địa chỉ web ngắn để khách có thể nhập tay. Khi bổ sung bài đọc hoặc thay ảnh, đường dẫn trên bảng tiếp tục hoạt động.

### 3.2. Biên tập mỗi điểm thành một câu chuyện có nguồn

**Mô tả đề xuất.** Chuẩn bị một câu chuyện chính cho mỗi điểm dừng. Mỗi bài gồm một câu hỏi, phần trả lời ngắn để đọc tại chỗ, ảnh có chú thích và nguồn tư liệu. Nếu có lời kể phù hợp, học sinh phỏng vấn người dân hoặc người làm nghề, xin đồng ý sử dụng và đối chiếu chi tiết cần kiểm chứng trước khi đăng. Bản ghi âm công bố đi kèm bản chữ.

| Điểm | Chủ đề biên tập đề xuất | Tư liệu cần chuẩn bị |
|---|---|---|
| Cửa biển Tư Hiền | Đầm Cầu Hai thông ra biển qua cửa Tư Hiền như thế nào và người dân qua cửa biển để làm gì? | Một ảnh đúng địa danh, chú thích giúp nhận ra cửa biển và tư liệu về sinh hoạt nghề biển. |
| Biển Hàm Rồng | Nhìn từ bãi biển, khách có thể nhận ra những gì về cảnh quan bờ biển và núi? | Ảnh chụp từ vị trí khách tiếp cận được và chú thích đã đối chiếu tại chỗ. |
| Đình làng Diêm Trường | Ngôi đình gắn với câu chuyện hình thành làng như thế nào? | Tư liệu của địa phương, ảnh được phép sử dụng và lời kể nếu có người đồng ý tham gia. |

**Cách sử dụng nội dung.** Từ một bộ tư liệu đã duyệt, biên tập hai lớp. Màn QR dùng phần tóm tắt và ảnh chính. Trang địa điểm dùng bài đầy đủ và liên kết nguồn để khách mở lại, chia sẻ hoặc dùng trong hoạt động của trường. Ảnh Story của khách tiếp tục là kỷ niệm cá nhân, gắn tên điểm và dấu đã nhận. [Nhật ký đối chiếu địa danh](nguon-dia-danh.md)

**Nghiệm thu.** Mỗi bài công bố truy được nguồn và ngày duyệt. Ảnh có chú thích, tác giả và quyền sử dụng. Nếu có lời kể, hồ sơ nội bộ ghi người xác nhận và phạm vi đồng ý. Người thử có thể mở bài từ QR mà chưa cần nhận dấu, sau đó quay lại hành trình.

### 3.3. Đưa ra gợi ý đặc sản và trải nghiệm có thể thực hiện

**Vấn đề.** Tôm chua và nghề làm mắm có tư liệu địa phương. Địa chỉ bán lẻ hiện tại, giờ bán, điểm đón và điều kiện tham quan cần xác nhận trực tiếp. **Mắm Ri Nguyễn** và **Mắm Bé Ngọc** là hai đầu mối khảo sát. [Tư liệu về hai cơ sở](https://nongnghiephuuco.vn/mam-truyen-thong-vinh-loc-sang-tao-doi-moi-huong-toi-su-phat-trien-ben-vung-18177.html) · [Nhật ký đối chiếu sản vật](nguon-san-vat.md)

**Mô tả đề xuất.** Từ QR Tư Hiền, khách chọn **Tìm đặc sản** hoặc **Ghé trải nghiệm**. Hai nhánh dùng hai bộ thông tin riêng của cùng cơ sở để khách đến đúng nơi và biết khi nào có thể ghé.

**Ví dụ nhánh “Một hũ mắm bắt đầu từ đâu?”** Học sinh hỏi một người đang trực tiếp làm nghề *“Có công đoạn nào bác muốn người lần đầu ghé được nhìn tận mắt?”*. Nhóm xin phép ghi âm khoảng 30–60 giây, chuẩn bị bản chữ và ảnh công đoạn đã duyệt. Khách muốn xem thêm mở hồ sơ **Ghé trải nghiệm** để biết nơi đón, lịch và cách hẹn. Trong buổi thử, hộ có thể ghi mã nhóm khi khách đến để nhóm đối chiếu lượt ghé. Nguồn nguyên liệu của từng sản phẩm và lời mời xem nghề đều cần xác nhận với chính cơ sở. [Nhật ký sản vật](nguon-san-vat.md)

| Nhu cầu | Thông tin cần xác nhận với cơ sở | Hành động hiển thị |
|---|---|---|
| Mua đặc sản | Món đang bán, điểm bán lẻ, giờ bán và cách liên hệ được phép công bố. | **Chỉ đường** khi có địa chỉ đã xác minh và có thể ghé. **Hỏi trước** khi điều kiện mua cần xác nhận thêm. |
| Xem nghề làm mắm | Cơ sở có đồng ý đón khách, nơi đón, khung giờ, cách hẹn và công đoạn khách được xem. | **Chỉ đường** khi cơ sở nhận khách trực tiếp. **Hỏi lịch** khi cần hẹn. |

**Chọn và cập nhật gợi ý.** Ưu tiên lựa chọn đã xác minh, phù hợp với điểm dừng và mục đích. Nêu lý do cụ thể như *“Có bán tôm chua”* hoặc *“Cần hẹn trước”*. Chỉ công bố số phút đi khi đã kiểm tra đường và phương tiện tương ứng. Khi hộ thay đổi giờ hoặc tạm nghỉ, sửa một hồ sơ cơ sở để các điểm liên quan nhận cùng thông tin. Khi chưa có lựa chọn phù hợp, hiển thị trạng thái dữ liệu và lối trở lại tuyến khám phá. [Quy cách dữ liệu và vận hành](../Dau-chan-Vinh-Loc-Dac-ta-trien-khai.md#5-dữ-liệu-nguồn-quyền-hiển-thị-và-vận-hành)

**Nghiệm thu.** Bắt đầu với ít nhất một gợi ý thật dùng được từ QR Tư Hiền. Nhóm đi thử xác nhận đường dẫn tới đúng địa chỉ, giờ và trạng thái khớp với cơ sở. Thử cập nhật trạng thái sang tạm nghỉ và kiểm tra lời mời ghé trực tiếp đã được gỡ ở các điểm đang dùng hồ sơ đó. Trước đợt nghiên cứu B/C, bảo đảm danh sách có đủ lựa chọn thực để hai cách trình bày tạo thành một phép so sánh có ý nghĩa.

### 3.4. Làm rõ dấu cá nhân, tiến độ tuyến và khả năng đếm lượt lưu dấu

**Dấu cá nhân sẵn có.** Khách chủ động bấm **Để lại dấu chân**. Dấu đầu tiên hiện `#01`, điểm khác nhận số kế tiếp và lần quét lại cùng điểm trên cùng trình duyệt mở dấu đã lưu. Giao diện có thể ghi *“Dấu #01 trong hành trình của bạn”* và *“Đã lưu 1/3 điểm trên tuyến đề xuất”*. Sau dấu, ưu tiên hiển thị điểm tiếp theo và một lý do ghé. [Đặc tả dấu chân cục bộ](../Dau-chan-Vinh-Loc-Dac-ta-trien-khai.md#8-dấu-chân-cục-bộ)

**Đánh giá số thứ tự chung.** Số chung có giá trị khi khách muốn nhớ ngày ghé, lưu ảnh kỷ niệm hoặc thấy mình góp một dấu trong hành trình của nhiều người. Tiền lệ “Yêu lắm Việt Nam” đã có ở Việt Nam từ năm 2025. Đóng góp cần kiểm chứng của đề tài Vinh Lộc nằm ở các tuyến có thể tự khám phá, nội dung địa phương song ngữ và việc khách tìm được bước đi tiếp theo. Nếu thử số chung, gắn nó vào ảnh kỷ niệm hoặc màn lưu dấu ở một điểm sau khi luồng chọn tuyến đã dùng được. Có thể quan sát khách có hiểu ý nghĩa số, có lưu ảnh và có mở điểm kế tiếp hay không. [VOV2](https://vov2.vov.vn/van-hoa-giai-tri/lan-toa-tinh-yeu-dat-nuoc-qua-du-an-yeu-lam-viet-nam-52747.vov2)

**Ưu tiên bằng chứng ghé thật.** Trong hành trình theo nghề mắm, nhóm dùng dấu cá nhân để khách lưu kỷ niệm và mã nhóm do hộ ghi nhận để đối chiếu lượt ghé. Nếu sau này cần một số thứ tự chung, có thể thử nhãn **lượt lưu dấu trực tuyến tại điểm**, chẳng hạn *“Dấu lưu trực tuyến #125 tại Cửa biển Tư Hiền”*. Đường dẫn cũng mở được từ xa hoặc qua nhiều thiết bị, vì vậy số khách có mặt cần lấy từ phương pháp xác nhận thực địa.

**Điều kiện và ca kiểm tra nếu triển khai bộ đếm.** Bộ đếm cần nơi lưu dữ liệu chung. Một lượt lưu dùng cùng mã yêu cầu khi gửi lại để hệ thống trả số đã cấp. Hai lượt mới đồng thời ở cùng điểm phải nhận hai số riêng. Khi mạng yếu hoặc hệ thống chưa xác nhận, khách vẫn có thể dùng dấu cá nhân và số chung chỉ hiện sau khi có kết quả. Chỉ ghi dữ liệu cần cho việc cấp số, chẳng hạn mã điểm, thời điểm, mã lượt lưu và số đã cấp. Đề xuất thử bộ đếm sau phép đo chính để thay đổi này không ảnh hưởng so sánh A/B/C.

### 3.5. Đo khả năng tìm đúng hộ và sử dụng nội dung tại điểm

**Câu hỏi nghiên cứu chính.** Khi cùng dùng bản đồ và dấu chân, gợi ý theo điểm dừng và mục đích có giúp nhiều nhóm tìm đúng cơ sở trong thời gian quy định hơn danh sách chung hay không?

| So sánh | Điều kiện thử | Chỉ số |
|---|---|---|
| **B/C** · ưu tiên | B có dấu, tiến độ và danh sách chung. C có cùng nền tảng và thêm gợi ý theo điểm dừng, mục đích và điều kiện ghé. Cả hai phiên bản dùng thông tin cơ sở từ cùng danh mục đã xác minh. | Số nhóm tự tìm đúng hộ trong **180 giây** chia cho tổng số nhóm được giao nhiệm vụ ở mỗi phiên bản. |
| **A/B** · bổ sung | A có thông tin điểm, bản đồ, câu chuyện và danh sách hộ. B thêm dấu và tiến độ. Giữ vị trí liên kết đọc chuyện tương đương trong thời gian đo. | Số nhóm tự mở câu chuyện trong **120 giây** chia cho tổng số nhóm được quan sát ở mỗi phiên bản. |

**Nhiệm vụ B/C mẫu.** *“Bạn đang ở Cửa biển Tư Hiền và muốn mua tôm chua. Hãy tìm một nơi có thể mua và cho biết tên, địa chỉ, giờ có thể ghé hoặc cách liên hệ trước.”* Chốt trước đáp án và cách tính đúng từ dữ liệu tại ngày thử, gồm mọi lựa chọn phù hợp. Dùng cùng điểm xuất phát, câu giao nhiệm vụ và mốc bắt đầu bấm giờ. Mỗi nhóm dùng một biến thể. Phân bổ nhóm B/C xen kẽ theo khung giờ khi điều kiện cho phép và mở công cụ tạo ảnh kỷ niệm sau thời đoạn đo chính.

**Phiếu ghi nhận.** Mỗi dòng gồm mã nhóm ẩn danh, phiên bản, ngày và khung giờ, điểm xuất phát, nhiệm vụ, kết quả, thời gian, điều kiện mạng và ghi chú. Trong phép đo B/C, hai nhóm tiếp cận cùng bài và lời kể. Sau thời gian đo, dùng cùng một lời mời ghé cho các nhóm được theo dõi. Ghi riêng **bấm chỉ đường**, **hỏi lịch**, **ghé hộ có xác nhận** và **mua có xác nhận**. Có thể hỏi nhóm kể lại một chi tiết họ quan sát về nghề sau khi ghé. Giữ cả ca mất mạng và bỏ cuộc, ghi rõ số ca thiếu quan sát và mẫu số dùng khi báo cáo. [Thiết kế nghiên cứu hiện có](../Dau-chan-Vinh-Loc-Dac-ta-trien-khai.md#6-dữ-liệu-đo-lường-và-kiểm-chứng)

**Nghiệm thu.** Chạy thử kịch bản trước buổi đo và kiểm tra hai người quan sát áp cùng quy tắc chấm. Báo cáo số nhóm đạt trên tổng số nhóm, tỷ lệ và điều kiện thử ở từng phiên bản. Nếu mẫu còn nhỏ, trình bày dưới dạng kết quả thí điểm. Chỉ số mở bài mô tả mức tiếp cận nội dung. Xác nhận ghé hoặc mua là bằng chứng riêng về hành động thực địa.

**Kiểm tra khả năng chọn và đi theo tuyến.** Giao cho một nhóm nhiệm vụ tìm trải nghiệm ven biển và cho nhóm khác nhiệm vụ tìm một chuyến khám phá làng hoặc di tích. Ghi xem họ có tự chọn được tuyến phù hợp, nêu đúng nơi bắt đầu, xác định được điểm kế tiếp và biết cách đổi tuyến. Tại chỗ, kiểm tra xem ảnh và chú thích có giúp nhận ra cảnh quan hoặc chi tiết đang nhìn thấy. Dùng các quan sát để sửa thẻ tuyến, ảnh và cách chỉ đường. Phép so sánh B/C tiếp tục đánh giá nhiệm vụ tìm cơ sở đã định trước.

## 4. Thứ tự triển khai và đầu ra

| Mốc | Việc ưu tiên | Đầu ra để nghiệm thu |
|---|---|---|
| **1. Tổ chức danh mục thành nhiều tuyến** | Đưa năm tuyến vào mục **Chọn tuyến khám phá**. Rà địa danh, các thành phần thuộc cùng cụm, điều kiện tiếp cận và người phụ trách. Tách nhóm ăn uống, lưu trú và lân cận trên bản đồ. | Năm thẻ tuyến bao phủ 23 mục khám phá của demo, có đường dẫn riêng và tình trạng khảo sát cho từng điểm. |
| **2. Đi thử hai tuyến có trải nghiệm khác nhau** | Ưu tiên tuyến cửa Tư Hiền – làng biển và tuyến Mỹ Lợi, hoặc tuyến thay thế đã xác nhận lối vào. Kiểm tra QR tại điểm được phép. Mời người dùng lần đầu thử chọn tuyến và đi tiếp bằng tiếng Việt hoặc tiếng Anh. | Mỗi tuyến thử có ít nhất một lượt đi hoàn chỉnh, ảnh hoặc lời kể có nguồn, chỉ dẫn cốt lõi song ngữ và phiếu ghi những bước khách tự làm hoặc cần trợ giúp. |
| **3. Đo B/C** | Rà đủ dữ liệu cho nhiệm vụ, chốt cách chấm, phân nhóm, đo thời gian và đối chiếu các lượt ghé hoặc mua phát sinh. | Bảng số liệu theo nhóm, kết quả có tử số và mẫu số, kèm điều kiện và giới hạn của đợt thử. |
| **4. Hoàn thiện các tuyến còn lại** | Đi thử ba tuyến còn lại. Rà Mỹ Á, Đông Dương và các đề xuất khác nếu nhóm muốn bổ sung điểm về sau. Khi bổ sung, cập nhật tổng danh mục theo thực tế và kiểm tra trùng tên hoặc trùng địa điểm. | Mỗi điểm công bố để khách ghé có hồ sơ nguồn, người phụ trách, trạng thái tiếp cận và biên bản thử tại chỗ. [Huế ngày nay](https://huengaynay.vn/amp.aspx?newid=166429) · [Nhật ký nguồn](nguon-dia-danh.md) |

## 5. Đoạn mô tả có thể đưa vào đề cương

> Đề tài xây dựng và thử nghiệm bản đồ du lịch nhiều tuyến trên website “Vinh Lộc quê hương số”. Nhóm tổ chức các điểm khám phá trong dữ liệu dự án thành năm tuyến đề xuất về đầm phá, làng biển, di tích, đời sống làng và sinh kế. Mỗi tuyến kết hợp ảnh đối chiếu tại chỗ, câu chuyện có nguồn do học sinh biên tập và chỉ dẫn theo tình trạng tiếp cận được xác minh. Nhóm thí điểm tiếng Việt và tiếng Anh trên hai tuyến ưu tiên để đánh giá khả năng tự chọn tuyến, tìm điểm tiếp theo và hiểu câu chuyện của du khách. Nhiệm vụ tìm cơ sở địa phương và các lượt ghé, mua được xác nhận được ghi nhận theo thiết kế nghiên cứu.
