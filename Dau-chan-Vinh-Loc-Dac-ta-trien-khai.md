# Dấu chân Vinh Lộc

**Đặc tả sản phẩm, thiết kế Apple-style và website React tĩnh**

Phiên bản 1.5 · 12/12/2026 · Ngôn ngữ giao diện tiếng Việt

Tên đề tài chính thức là **Nghiên cứu xây dựng website “Vinh Lộc quê hương số” tích hợp bản đồ du lịch, quảng bá văn hóa, ẩm thực và kết nối tiêu thụ sản phẩm địa phương**. Dấu chân Vinh Lộc là tên trải nghiệm dành cho du khách.

## 1. Yêu cầu dành cho Codex trong repo

Đọc hết tài liệu, kiểm tra mã nguồn hiện có và tìm tệp `Du-lieu-Dau-chan-Vinh-Loc.json`. Nếu repo đã có ứng dụng, giữ nguyên chức năng, quy ước và các thay đổi đang làm rồi tích hợp theo từng mốc. Nếu repo mới, dùng cấu trúc chuẩn ở mục 7. Đọc mục 3 để lấy phạm vi hành vi, mục 4 để lấy quy chuẩn UI và mục 11 để biết khi nào nghiệm thu. Dùng mục 4.4–4.10 làm bản mô tả dựng theo mockup, gồm kích thước, thứ tự nội dung, copy, dữ liệu thiếu và ca duyệt.

1. Làm trọn một hành trình ở cửa biển Tư Hiền trên điện thoại trước. QR mở đúng điểm, khách nhận dấu cá nhân trên trình duyệt, xuất được ảnh Story, xem gợi ý và quay về bản đồ.
2. Dùng một ứng dụng React + Vite, một catalog JSON public, bộ lưu dấu trong trình duyệt và một project Vercel. Chuẩn bị tài liệu chạy, ca kiểm thử và cấu hình đường dẫn tĩnh theo mục 7–11.
3. Dùng dữ liệu có nguồn cho nội dung địa phương. Nếu thiếu tệp, tiếp tục dựng cấu trúc và fixture có nhãn minh họa. Ghi rõ dữ liệu nào chưa được nhập thay vì điền địa chỉ, giá, giờ, số khách hoặc hợp tác giả định.
4. Dùng hệ thống component và icon ở mục 4. Dựng khung trang, vùng mở đầu Cầu Tư Hiền và màn QR trước/sau lưu theo mục 4.5–4.6. Sau đó nối Story và hai nhánh địa phương. Viết theo F01–F09 và test các trạng thái ở từng tính năng.
5. Mỗi mốc có bản demo ngắn, lệnh chạy và kết quả kiểm tra. Tài khoản deploy và tên miền phải thuộc môi trường hợp lệ của dự án. Các vị trí đặt bảng và lời mời của cơ sở chỉ chuyển sang thí điểm khi có xác nhận.

### Kết quả bản đầu

Một tuyến, ba điểm dự kiến **Cửa biển Tư Hiền → Biển Hàm Rồng → Đình làng Diêm Trường**, tối thiểu hai đầu mối để xác minh. Chợ Vinh Hiền là phương án dự phòng. Thứ tự, vị trí đặt bảng và điểm bán chốt sau khi đi tuyến. Điểm đầu chạy thử là Cửa biển Tư Hiền. Cầu Tư Hiền là chủ thể của ảnh mở đầu. Vị trí dừng và đặt QR cần xác minh riêng. Dữ liệu của bản thử và đợt thực địa phải phân biệt được. F01–F07 phục vụ khách. F08 là quy trình cập nhật dữ liệu của đội, F09 là chế độ thử nghiệm và đối chiếu.

**Định nghĩa hoàn thành một hành trình.** Một khách mở đường dẫn từ QR trên điện thoại, thấy mình đang ở đâu, chủ động để lại dấu, có thể tạo ảnh mang dấu, và tìm được câu chuyện hoặc một việc cụ thể để làm tiếp. Với giao dịch thực địa, khách thấy đúng địa chỉ, điều kiện ghé và cách liên hệ đã xác minh.

## 2. Quyết định sản phẩm

| Câu hỏi | Chốt cho bản đầu |
|---|---|
| Khách chính | Người lần đầu hoặc chưa quen tuyến, đi lẻ hoặc theo nhóm nhỏ, dùng trình duyệt điện thoại. |
| Việc khách muốn làm | Lưu một dấu ở nơi vừa ghé. Biết có gì quanh đó và tự chọn nghe chuyện, tìm đặc sản hoặc ghé trải nghiệm. |
| Khoảnh khắc nhận dấu | **Dấu #01** là ví dụ cho tem đầu trong hành trình cá nhân. Sau lần lưu thành công hiện **Đã lưu vào hành trình của bạn.** Quét lại cùng điểm hiện cùng số. |
| Cách thể hiện trên ảnh | Ảnh khách chiếm phần chính. Dấu nhỏ **Tư Hiền · Dấu #01**, ngày ghé và một dòng lời nhắn nếu có. |
| Hành động sau dấu | **Tìm đặc sản**, **Ghé trải nghiệm**, **Nghe chuyện làng biển**. **Thêm ảnh của bạn** mở phần Story và có thể bỏ qua. |
| Hộ địa phương | Phân biệt nơi sản xuất, nơi bán và nơi đón trải nghiệm. Giờ và khả năng đón khách được xác minh riêng. |
| Tài khoản khách | Tự lưu hành trình trên trình duyệt hiện tại. Thiết bị hoặc trình duyệt khác có hành trình riêng. |
| Tạo ảnh | Xử lý hoàn toàn trong trình duyệt. Khách tự quyết định lưu hoặc chia sẻ. |
| Phạm vi phát triển | Ưu tiên bộ QR, nội dung, hướng dẫn ghé và Story. Quản trị có giao diện, mở rộng nhiều tuyến, nội dung công khai do khách đăng và thương mại điện tử thuộc các mốc sau khi bản đầu chạy ổn. |

QR tĩnh mở trang của địa điểm và có thể được chia sẻ từ xa. Số dấu là thứ tự cá nhân trong hành trình, không dùng để đếm khách tại điểm. Xác nhận một nhóm đã ghé hộ dựa trên phiếu ghi nhận tại chỗ có thể đối chiếu.

## 3. Tính năng và luồng hoạt động

### 3.1 Bản đồ đường dẫn

| URL | Màn hình và quyền truy cập | Mục đích |
|---|---|---|
| `/` | Trang chủ công khai | Giới thiệu Vinh Lộc, tuyến thí điểm, bản đồ và các điểm dừng. |
| `/ban-do` | Bản đồ và danh sách tuyến | Chọn một điểm, xem những nơi quanh đó và vị trí đã xác minh. |
| `/diem/:slug` | Trang địa điểm công khai | Xem địa danh, câu chuyện, sản phẩm và hoạt động. Đây là URL dùng để chia sẻ thông tin điểm. |
| `/diem/:slug?chon=mua` | Cùng trang địa điểm với vùng đặc sản mở sẵn | Sau check-in, khách xem thẳng các lời mời mua. Gắn thêm `muc=<offeringId>` chỉ khi mục đó công khai. |
| `/diem/:slug?chon=trai-nghiem` | Cùng trang địa điểm với vùng trải nghiệm mở sẵn | Phân biệt nơi có thể ghé với nơi cần hẹn. |
| `/q/:slug` | Điểm vào của QR | Mở ngay hành động nhận dấu. Mở URL chỉ đọc thông tin điểm. Một chạm chủ động mới lưu dấu vào hành trình. |
| `/hanh-trinh` | Dấu đã nhận trên trình duyệt hiện tại | Xem các điểm đã ghé, mở lại dấu và tìm điểm kế tiếp. |
| `/gioi-thieu` | Giới thiệu công khai | Nói rõ cách đội thu thập và cập nhật nội dung. Có thông tin đầu mối nếu được phép công khai. |
| `*` | Trang không tìm thấy | Một lời giải thích ngắn, nút về bản đồ và trang chủ. |

Slug đầu tiên là `cua-bien-tu-hien`. Slug tuyến đề xuất là `tu-hien-ham-rong-diem-truong`. URL dùng slug để dễ nhớ. Dữ liệu tĩnh liên kết bằng ID ổn định như `P01`. Màn Story mở trong luồng nhận dấu, giữ trang phía sau và cho Back đóng đúng màn, kể cả khi truy cập QR từ camera. Khi phát hành link chia sẻ thông tin điểm, dùng URL trang địa điểm và loại bỏ mã thử, ảnh hoặc lời nhắn.

### F01. Trang chủ và chọn tuyến

**Mục tiêu.** Khách nhận ra đây là Vinh Lộc và biết bấm đâu để bắt đầu trong màn hình đầu.

- Thứ tự nội dung gồm wordmark và điều hướng, headline **Tư Hiền, nơi đầm gặp biển**, câu dẫn **Theo dấu nghề biển Vinh Lộc.**, nút **Xem bản đồ** và ảnh Cầu Tư Hiền có nguồn. Bên dưới là ba điểm đề xuất, một câu chuyện và một nhóm đặc sản nếu có dữ liệu được duyệt. Bố cục nằm ở mục 4.5.
- Trên desktop, ba mục điều hướng là **Bản đồ**, **Hành trình**, **Giới thiệu**. Trên mobile giữ các hành động cần thiết, menu thu gọn chứa phần còn lại. Có trạng thái trang hiện tại.
- Mỗi điểm dừng bao gồm một ảnh, tên, loại và một dòng giải thích lý do ghé. Khách bấm cả thẻ để mở trang điểm. Nếu đội chưa chốt tuyến, dùng **Tuyến đề xuất** đúng nơi và giới hạn của dữ liệu đó.
- Thứ tự xuất phát là Tư Hiền → Hàm Rồng → Diêm Trường. Khách vẫn có thể mở thẳng bất kỳ điểm nào.
- **Loading** dùng khung ảnh và tiêu đề có chiều cao ổn định. **Lỗi ảnh** dùng nền màu đồng nhất, alt hợp lý nếu ảnh có ý nghĩa, tiêu đề và nút vẫn dùng được. **Tài nguyên chưa tải** giữ điều hướng và hiện **Thử lại** tại vùng bị lỗi.
- **Nghiệm thu.** Ở khung 390 × 844 px, khách thấy tên dự án/điểm đến và một CTA mà không cần cuộn. Mở được bản đồ bằng một thao tác và trang điểm bằng tối đa một thao tác tiếp theo.

### F02. Bản đồ, danh sách và chọn điểm

**Mục tiêu.** Khách biết các điểm nằm ở đâu, đọc được thứ tự và chọn một điểm dù mạng yếu.

1. Lấy tuyến và danh sách điểm. Chỉ đưa ghim có tọa độ đã xác minh lên Leaflet. Phần mô tả vẫn xuất hiện cho điểm chưa có ghim.
2. Desktop đặt danh sách và bản đồ cạnh nhau theo tỷ lệ khoảng 40/60. Mobile dùng lựa chọn **Danh sách** và **Bản đồ**, mặc định danh sách nếu không có ghim. Giữ vị trí và lựa chọn khi chuyển chế độ.
3. Khi chọn ghim, mở tên điểm, loại, tình trạng đã ghé và nút **Xem địa điểm**. Khi chọn thẻ ở danh sách, cuộn/chuyển đến ghim nếu ghim tồn tại. Một điểm có thể mở trực tiếp từ danh sách dù chưa ghi tọa độ.
4. Chỉ vẽ đường nối khi đã xác minh đường đi thực tế. Nếu đội mới có các ghim, hiển thị chúng cùng thứ tự tuyến trong danh sách, để ứng dụng bản đồ bên ngoài xử lý chỉ đường.
5. Khi tile lỗi, hiện **Bản đồ chưa tải được** và vẫn mở danh sách. Chỉ trình bày **Vị trí đã xác minh** ở nơi đủ dữ liệu. Dùng nhóm lọc chỉ khi số điểm tăng tới mức danh sách cần lọc.
- **Nghiệm thu.** Bản đồ chưa có tọa độ vẫn dùng được. Không phát sinh tọa độ hoặc đường đi giả. Tất cả chức năng chọn điểm có đường thao tác bằng danh sách và bàn phím.

### F03. Trang điểm đến và câu chuyện

**Mục tiêu.** Nhìn ảnh và đọc vài dòng là hiểu vì sao nên ghé. Nội dung đủ ngắn để dùng khi đang đứng ngoài trời.

- Trình bày tên điểm, loại, ảnh chụp đúng địa danh và alt, tóm tắt 2–4 dòng, trạng thái tiếp cận nếu được xác minh. Nút nhảy tới câu chuyện và các lựa chọn địa phương chỉ hiện nếu có nội dung tương ứng.
- Mỗi câu chuyện có một câu hỏi mở, tiêu đề, nội dung biên tập từ nguồn và thông tin nguồn ở cuối. Audio chỉ gắn khi có quyền dùng và bản chữ. Nút nghe dùng trạng thái **Nghe**, **Tạm dừng**, **Tiếp tục**. Có thể đọc mà không mở âm thanh.
- Câu chuyện không nhất thiết kể từ góc độ quảng bá. Một đoạn về cách nhìn cửa biển, chuyện nghề mắm hay điều người dân nhắc khách chú ý phù hợp hơn đoạn mô tả chung.
- Khách vào từ một liên kết bạn bè xem được nội dung. Chia sẻ trang điểm chuyển URL thông tin công khai. Dấu cá nhân được quản lý ở màn QR và Hành trình.
- **Nghiệm thu.** Đọc được câu chuyện nếu audio hoặc ảnh hỏng. Mỗi bản nội dung đã công bố truy ngược được nguồn. Trong buổi thử, người quan sát chỉ ghi lượt mở nếu khách chủ động mở câu chuyện.

### F04. Quét QR và lưu dấu chân

**Mục tiêu.** Một chạm sau khi mở QR đủ để lưu dấu, quét lại cùng điểm trên cùng trình duyệt xem đúng số cũ.

| Trạng thái | Giao diện và hành vi |
|---|---|
| Mở QR lần đầu | Hiện tên, ảnh địa phương nếu được phép dùng và nút **Để lại dấu chân**. Mở URL chỉ đọc dữ liệu. |
| Bấm lưu | Kiểm địa điểm và trạng thái QR, đọc hành trình cục bộ. Chỉ thêm khi chưa có dấu của điểm này. |
| Có dấu mới | Hiện **Dấu #01** theo số thực tế, câu **Đã lưu vào hành trình của bạn.**, nút **Thêm ảnh của bạn** và hai lối **Tìm đặc sản**, **Ghé trải nghiệm**. |
| Đã có dấu | Hiện số trước đó và câu **Điểm này đã có trong hành trình của bạn.** Vẫn tạo Story hoặc tiếp tục khám phá được. |
| Trình duyệt hạn chế lưu | Giữ thông tin địa điểm. Giải thích nếu dấu chỉ tồn tại trong phiên và cho khách tiếp tục. |
| QR chưa bật hoặc sai địa điểm | Giải thích ngắn và dẫn sang trang điểm hoặc bản đồ. Chưa lưu dấu. |

- Khách có thể dùng camera hệ điều hành để mở QR. Chức năng lưu dấu chạy trên trình duyệt sau khi trang đã tải.
- **Nghiệm thu.** Lưu Tư Hiền, tải lại để xem cùng số. Lưu thêm một điểm thì có số kế tiếp. Hai thiết bị mới có thể cùng hiển thị #01 vì mỗi thiết bị có hành trình riêng.

### F05. Tìm đặc sản và ghé trải nghiệm

**Mục tiêu.** Chuyển một khoảnh khắc check-in thành quyết định đi tiếp khả thi.

- **Nhánh mua.** Mở danh sách theo điểm. Thẻ mỗi món gồm ảnh được phép, tên món, cơ sở, vị trí và giờ bán nếu đã xác minh, nút **Chỉ đường** hoặc **Hỏi trước**. Giá chỉ hiện khi có thông tin hiện hành và quy cách kèm theo.
- **Nhánh trải nghiệm.** Mở danh sách hoạt động, phân nhóm **Có thể ghé** và **Cần hẹn**. Hoạt động có thời lượng, điểm đón, ai tiếp đón và nút **Hỏi lịch** nếu các trường này được xác minh. Trạng thái chưa rõ hiển thị bằng câu dễ hiểu.
- Bấm một mục mở chi tiết gọn dạng Sheet trên mobile hoặc vùng chi tiết trên desktop, đồng bộ với query `muc` nếu cần back và chia sẻ. Chi tiết gồm điều kiện ghé, ngày rà thông tin, tên rõ của địa chỉ kinh doanh và hành động chính xác. Nếu lưu URL đó, chỉ mở được mục đang công khai.
- Với cùng cơ sở, hai nhu cầu có thể dẫn tới hai nơi hoặc hai khung giờ. Khi không tìm thấy kết quả, đừng tự thay món hoặc tự gán hộ. Đưa khách về các điểm, dịch vụ, hoặc câu chuyện còn dùng được.
- Với tuyến thí điểm, Ri Nguyễn và Bé Ngọc là đầu mối từ tư liệu. Đội xác minh từng món, cửa bán, giờ tiếp và trải nghiệm trước khi xuất bản các lời mời liên quan.
- **Nghiệm thu.** Cơ sở chỉ bán hàng xuất hiện đúng ở nhánh mua. Cơ sở chỉ đón theo lịch có CTA **Hỏi lịch**. Tạm nghỉ không bị gắn **Có thể ghé**. Một lần cập nhật giờ của cơ sở phản ánh ở các điểm đang liên kết.

### F06. Tạo ảnh Story và chia sẻ

**Mục tiêu.** Ảnh khách chụp là nhân vật chính. Tem địa điểm nhỏ là chi tiết người ta muốn giữ và chia sẻ.

1. Bấm **Thêm ảnh của bạn** trên màn đã nhận dấu. Mobile mở Sheet, desktop mở Dialog hoặc màn soạn độc lập có cùng nội dung. Khi mở, focus vào tiêu đề hoặc nút tải ảnh. Khi đóng, trả focus về nút đã mở.
2. Chọn ảnh từ thiết bị bằng nút **Chọn ảnh**, xem trước rồi có thể bấm **Đổi ảnh**. Có thể có drag-and-drop trên desktop, luôn giữ thao tác chọn tệp cho keyboard. Tệp giải mã được bằng trình duyệt mới dùng để vẽ. Ảnh lỗi giữ số dấu và cho chọn lại.
3. Tự căn giữa theo tỷ lệ 9:16. Cho kéo vùng cắt hoặc dùng căn theo tâm nếu giai đoạn đầu. Dùng chung thuật toán cắt cho preview và ảnh xuất. Chừa vùng an toàn khoảng 8% chiều ngang và 12% trên/dưới để nội dung tránh các lớp UI phổ biến khi đăng Story.
4. Tem dùng dạng **Tư Hiền · Dấu #01**. Có thể thêm ngày ghé từ bản ghi cục bộ, hiển thị theo giờ Việt Nam. Lời nhắn tùy chọn, khoảng 80 ký tự, tối đa hai dòng. Giữ dấu và nhãn điểm đọc được trên nền sáng lẫn tối bằng một lớp mờ cục bộ ở vùng chữ. Font tải trễ cần có fallback tiếng Việt.
5. Raster hóa thành **1080 × 1920**. Preview có thể nhỏ hơn nhưng giữ đúng bố cục. Nén JPEG chất lượng phù hợp hoặc PNG khi cần. Blob tạo trước khi khách bấm chia sẻ để còn user activation. Tên tệp kiểu `dau-chan-tu-hien-01.jpg`.
6. Nút **Lưu ảnh** luôn có khi ảnh xuất đã sẵn sàng. Hiện **Chia sẻ** khi `navigator.canShare({ files })` cho phép rồi dùng `navigator.share()` theo thao tác của khách. Một lần hủy hệ thống để khách ở nguyên màn hình. Nếu share file không hỗ trợ, vẫn tải hoặc mở ảnh để lưu theo trình duyệt.
7. Ảnh, tên ảnh gốc và lời nhắn xử lý cục bộ. Giải phóng Blob và object URL khi đổi ảnh hoặc đóng màn. Trong buổi thử, nhóm có thể ghi các thao tác mở, xuất, lưu hoặc bấm chia sẻ vào phiếu quan sát. Khi chạy A/B/C, mở tính năng sau phép đo chính.
- **Nghiệm thu.** Preview và file tải giống nhau ở vị trí dấu, text và vùng cắt. Có thể xuất ảnh không nhập lời nhắn. Thử ảnh dọc, ảnh ngang, ảnh xoay, tệp không đọc được, ảnh trên di động và khả năng tải lại.

### F07. Hành trình của tôi

- Đọc dấu cục bộ và đối chiếu với tuyến đang hiển thị. Mỗi dòng có địa điểm, số, ngày và lối mở lại trang QR hoặc nội dung điểm. Tại trang QR đã có dấu, chỉ xem lại, chia sẻ lần nữa hoặc đi tiếp.
- Tiến độ hiển thị tự nhiên như **1/3 điểm** khi tuyến đang dùng thực có ba điểm. Nếu dấu không thuộc tuyến này, hiển thị dưới mục đã ghé hoặc lọc theo tuyến khi có nhiều tuyến.
- Chưa có dấu hiện **Chưa có dấu nào** và nút **Xem bản đồ**. Lỗi đọc bản lưu hiện thông báo và lối về bản đồ. Giải thích thật ngắn việc dấu gắn với trình duyệt khi ngữ cảnh có liên quan.
- **Nghiệm thu.** Refresh còn dấu trên cùng trình duyệt. Dùng trình duyệt mới thấy trạng thái trống. Dấu từ điểm thứ hai cập nhật tiến độ đúng một lần.

### F08. Cập nhật dữ liệu và xác minh QR

- Đội dùng Excel làm nơi ghi khảo sát. Khi thông tin được xác minh và có quyền công bố, đưa thay đổi vào JSON catalog, chạy lệnh kiểm dữ liệu, rà bản Preview rồi xuất bản.
- QR có bước xác minh riêng về vị trí và đơn vị cho phép. Chỉ giới thiệu cơ sở khi đủ dữ liệu về nơi ghé, điều kiện và cách liên hệ đã được đồng ý.
- Công bố thay đổi qua một lần deploy lại. Nếu hộ ngừng đón, cập nhật trạng thái trong catalog để mọi điểm đang liên kết cùng dùng thay đổi đó. Tài khoản quản lý và phiếu xác nhận nội bộ do đội giữ.
- **Nghiệm thu.** Chỉnh một hồ sơ cơ sở, build lại và kiểm hai điểm đang cùng liên kết. Catalog không chứa trường hoặc ảnh riêng tư.

### F09. Phiên nghiên cứu và chỉ số của đội

- Đội có thể chọn cấu hình A/B/C cho từng nhóm trước khi mời dùng, theo kế hoạch đã duyệt. Mã phiên chỉ do đội cấp. Các trang thử dùng cùng nguồn dữ liệu và có thể nhận biết từ phía người tổ chức.
- Ghi khung giờ, điểm, phiên, thời gian tiếp cận phần chính và kết quả. Bảng tổng hợp Excel cho tử số và mẫu số. Nếu chưa có người thử, trạng thái là **Chưa có dữ liệu**.
- Bản demo dùng catalog minh họa và key lưu hành trình riêng với bản chạy thực địa. Chữ **Chế độ thử** xuất hiện ở nơi người dùng cần phân biệt.
- **Nghiệm thu.** Có thể lặp lại một ca A/B/C theo cùng nhiệm vụ, tra biến thể đã dùng và đối chiếu một lần ghé thật qua mã nhóm. Không đếm nhầm lượt bấm gọi, lượt bấm chia sẻ hay lượt ấn chỉ đường thành giao dịch.

## 4. UI/UX Apple-style cho một trang du lịch địa phương

### 4.1 Hướng sáng tạo

Lấy cảm hứng từ cách Apple tổ chức thị giác: ảnh lớn, typography rõ cấp bậc, nhiều khoảng thở, ít bề mặt tranh nhau và chuyển cảnh có mục đích. Bản sắc đến từ **ảnh cửa biển, người làm nghề, món thật, tên địa phương và dấu số nhỏ**. Giao diện cần có cảm giác được biên tập cho Vinh Lộc.

Ba quyết định nhìn thấy được trên bản dựng:

1. **Ảnh dẫn chuyện.** Một ảnh mạnh đủ sức mở màn. Các ảnh sau minh họa đúng địa điểm, món hoặc hoạt động đang nói. Ưu tiên ảnh do đội chụp hoặc nguồn có quyền sử dụng. Ảnh khuyết được xử lý bằng nền đơn sắc và bố cục chữ đẹp, giữ đúng chiều cao để màn hình không giật.
2. **Đường phân cấp bằng khoảng trắng.** Nền giấy ngà và bề mặt trắng tạo nhịp theo từng đoạn. Chữ đen than và ảnh lớn dẫn mắt. Viền mảnh dành cho trường nhập, focus hoặc đường chia khi cần.
3. **Xanh mực và vàng nắng dùng đúng chỗ.** Xanh mực chàm là màu của điều hướng và hành động chính. Vàng nắng xuất hiện thành một mảng nhỏ ở tem dấu và ghim đang chọn. Các trạng thái còn lại dựa vào vị trí, chữ và icon. Giữ ảnh với màu tự nhiên.

### 4.2 Bộ component đã chọn

Dùng **Tailwind CSS 4**, **shadcn/ui chọn preset Radix**, và **Lucide React**. Cài shadcn vào workspace FE và lưu component generate trong mã nguồn. Chỉnh token trước rồi mới lắp các màn, giữ primitive nhất quán. Dùng semantic HTML cho các khu nội dung đơn giản. Danh sách dưới là component theo nhu cầu, có thể thêm sau khi có trường hợp thật.

| Nhu cầu | Component | Cách áp dụng |
|---|---|---|
| Hành động | Button, Link, IconButton | Button cho thao tác, link cho điều hướng. Mỗi cụm có một hành động chủ đạo. CTA chính nền xanh mực chàm. Hành động phụ dạng text hoặc nền nhẹ. |
| Menu mobile và chi tiết | Sheet | Một lớp duy nhất đang mở. Dùng cho điều hướng hoặc mở panel gợi ý. Có tiêu đề, nút đóng và không để phần dưới nhận focus. |
| Trình soạn ảnh | Sheet mobile / Dialog desktop | Dùng một lõi form. Điều phối viewport ở một chỗ để đổi bố cục. Tránh nhân đôi cây form và mất ảnh khi breakpoint đổi. |
| Chế độ xem | Tabs hoặc ToggleGroup | Chọn Bản đồ/Danh sách. Trên trang điểm, các khu điều hướng nội dung dùng anchor hoặc URL state để giữ Back/Forward. |
| Form Story và dữ liệu | Input, Textarea, Label, Select khi cần | Textarea hiện lời nhắn tùy chọn. Trường tệp luôn có nhãn và nút Đổi ảnh. Dữ liệu chưa xác minh dùng trình bày trạng thái riêng. |
| Đang tải và lỗi | Skeleton, Alert thu gọn, inline Action | Skeleton giữ chiều cao theo ảnh thật. Lỗi sát phần cần sửa. Thông báo nhẹ cho thao tác lưu/xuất, lỗi nghiệp vụ dùng ngay tại vùng hành động. |
| Danh sách địa danh/món | thẻ biên tập riêng, dùng primitive nếu có ích | Ảnh và chữ tạo thứ bậc. Hàng thẻ cùng nhóm căn baseline, đổ bóng chỉ khi có ý nghĩa tương tác. Mỗi thẻ có vùng bấm hoặc liên kết rõ. |
| Bản đồ | Leaflet/React Leaflet tải theo route | Ghim đồng bộ danh sách. Attribution hiển thị. Bản đồ chưa tải vẫn có danh sách. |
| Duyệt nội dung | Excel, JSON và Preview | Người phụ trách rà dữ liệu trước khi xuất bản. Luồng công khai tự phục vụ trên web. |

**Icon.** Dùng import theo tên từ `lucide-react`. Gợi ý `Map` cho Bản đồ, `MapPin` cho địa điểm, `Footprints` cho Dấu chân, `Route` cho tuyến, `Camera` hoặc `ImagePlus` cho ảnh, `Navigation` cho chỉ đường, `CalendarDays` cho hẹn, `Headphones` cho audio, `Share2` cho chia sẻ, `Download` cho lưu. Icon phổ biến 18–20 px, nét 1.75–2. Icon trang trí đặt `aria-hidden`, nút chỉ có icon có tên truy cập và vùng chạm đủ lớn. Một icon library xuyên suốt. Tem mực chàm trên ảnh là bộ nhận diện riêng bằng Canvas/text hoặc ảnh dấu đã được cấp quyền.

### 4.3 Bảng màu, design tokens và kích cỡ

**Hướng màu đã chốt.** Giấy ngà, xanh mực chàm và vàng nắng. Lấy cảm giác từ chữ in trên giấy và nắng cuối chiều ven biển. Nền và chữ giữ tĩnh để ảnh Vinh Lộc có thể biến đổi giữa trời xanh, mặt nước xám và nắng vàng mà toàn bộ trang vẫn nhất quán.

| Token | Giá trị | Cách dùng |
|---|---|---|
| `--background` | `#F7F6F2` | Giấy ngà trung tính cho nền chung. |
| `--surface` | `#FFFFFF` | Trắng sạch cho panel, Sheet, Dialog và bề mặt đọc nội dung. |
| `--muted` | `#EEEFEC` | Xám sáng cho khu vực thông tin phụ, skeleton và nền ảnh khuyết. |
| `--foreground` | `#202629` | Đen than cho tiêu đề, địa chỉ, giờ và nội dung. |
| `--muted-foreground` | `#5D6567` | Chữ phụ, nguồn và thông tin hỗ trợ. |
| `--primary` / `--primary-foreground` | `#19334B` / `#FFFFFF` | Xanh mực chàm và chữ trắng cho nút chính. Link nằm trong đoạn văn có thêm gạch chân. |
| `--primary-hover` | `#12263A` | Trạng thái hover và nhấn của CTA chính. |
| `--accent` / `--accent-foreground` | `#FBF2D9` / `#19334B` | Nền vàng kem và chữ chàm cho chi tiết cần nhấn nhẹ. Tab đang chọn thường dùng underline xanh chàm. |
| `--map-highlight` | `#F1CD77` | Vàng nắng cho ghim đang chọn. Ghim có đường bao xanh chàm, đồng thời thay đổi hình hoặc kích thước khi được chọn. |
| `--stamp` / `--stamp-surface` | `#19334B` / `#F1CD77` | Số dấu màu chàm trên miếng vàng nắng. Giữ màu này trong cả giao diện và ảnh xuất. |
| `--border` / `--input` | `#DDDFDA` / `#83898A` | Đường phân tách nhẹ và viền trường nhập có độ tương phản cao hơn. |
| `--ring` | `#19334B` | Focus ring xanh chàm. Thêm offset sáng khi nền trùng màu nút. |
| `--destructive` / `--destructive-foreground` | `#A5282C` / `#FFFFFF` | Trạng thái lỗi hoặc thao tác phá hủy. |

**Áp màu theo màn.** Trang chủ đặt nút **Xem bản đồ** xanh chàm trên nền giấy hoặc trắng. Bản đồ dùng ghim chàm làm mặc định và một ghim vàng cho điểm đang chọn. Màn nhận dấu để **#01** màu chàm trên một miếng vàng nhỏ. Story đóng số ở góc ảnh như một tem địa điểm, với tên **Tư Hiền** bên cạnh nếu bố cục đủ chỗ. Giữ ảnh và con số dễ nhìn. Các trạng thái **Cần hẹn**, **Chưa rõ giờ**, **Tạm nghỉ** đi kèm chữ và icon.

**Đưa vào Tailwind và shadcn.** Khai báo giá trị ở `src/shared/styles/tokens.css` trong một app React rồi import từ `globals.css`. Dùng các màu ngữ nghĩa như `bg-background`, `text-foreground`, `bg-primary`, `text-primary-foreground` và `ring-ring`. Map `--card` và `--popover` về surface, `--secondary` về muted với chữ foreground. Dùng `@theme inline` để ánh xạ token thành utility, ví dụ `--color-stamp: var(--stamp)` và `--color-stamp-surface: var(--stamp-surface)`. Hàm xuất Story lấy cùng bộ màu với bản xem trước để tem nhất quán.

**Kiểm độ đọc.** Đen than trên giấy ngà đạt khoảng **14,2:1**, chữ phụ **5,5:1**, chữ trắng trên nút chàm **13,0:1**, chữ chàm trên tem vàng **8,5:1**. Kiểm lại khi màu nằm trên bản đồ, ảnh hoặc lớp phủ, và khi nhìn trên thiết bị ngoài trời.

- Ưu tiên **Be Vietnam Pro** tự host nếu tài nguyên phù hợp. Font hệ thống fallback có dấu tiếng Việt. Bản đầu dùng một họ font đủ weight, ưu tiên 400/500/600/700. Headline dùng tiết chế và letter spacing nhẹ.
- H1 trang chủ 40–76 px theo viewport, line-height 1.0–1.12. H1 trang điểm 30–48 px, body 16–18 px, dòng tóm tắt chiều dài khoảng 40–66 ký tự khi có thể. H2 24–34 px. Dữ liệu quan trọng như nơi bán, giờ, hướng đi giữ độ dễ đọc tương đương body.
- Khung đọc tối đa khoảng 1200 px. Lề mobile 18–20 px, tablet 28 px, desktop 40–56 px. Dùng nhịp 4/8/12/16/24/32/48/64 px. Khoảng giữa hai section rộng hơn khoảng trong một nhóm.
- Radius ảnh 14–24 px, nút 12–16 px, Surface 16–24 px. Chỉ dùng pill cho nhãn hoặc nhóm chọn ngắn. Đổ bóng rất nhẹ cho sheet hoặc overlay. Nền blur nếu thực sự giúp tách sticky header, và luôn có màu nền đủ đọc khi blur không hỗ trợ.
- Màn mobile có vùng bấm ít nhất 44 × 44 px cho nhiều thao tác. Sticky bottom action tôn trọng safe area, không che nội dung cuối, và thay đổi hợp lý khi bàn phím mở.
- Chuyển trạng thái khoảng 140–220 ms. Hiệu ứng đóng dấu khoảng 180–260 ms và chạy một lần sau khi lưu thành công trong trình duyệt. Ưu tiên opacity và transform. Với reduced motion, bỏ hiệu ứng trang trí và hiện nội dung ngay.

### 4.4 Quyết định địa danh và thứ tự nội dung

**Cầu Tư Hiền là chủ thể ảnh mở đầu. Cửa biển Tư Hiền là tên điểm trên website.** Dùng đồng nhất tên **Cửa biển Tư Hiền** cho trang điểm, ghim, bảng QR và màn nhận dấu. Slug là `cua-bien-tu-hien`. Tem trên ảnh dùng tên ngắn **Tư Hiền**. Cầu bắc ngang cửa biển nên trong ảnh nên thấy cả mặt nước và công trình. [Tư liệu về cầu](https://thanhnien.vn/khanh-thanh-cau-dai-nhat-thua-thien-hue-18592886.htm) · [Tư liệu ảnh cửa biển](https://baotintuc.vn/cua-bien-tu-hien-tiem-nang-phat-trien-kinh-te-bien-o-hue-post658023.html)

**Nội dung chính xác trong mockup.**

| Vùng | Chữ và liên kết |
|---|---|
| Thương hiệu | **Dấu chân Vinh Lộc** · Link về `/`. |
| Điều hướng | **Bản đồ** · **Hành trình** · **Giới thiệu**. |
| Tiêu đề trang chủ | **Tư Hiền, nơi đầm gặp biển**. |
| Câu dưới tiêu đề | **Theo dấu nghề biển Vinh Lộc.** |
| CTA trang chủ | **Xem bản đồ** → `/ban-do`. |
| Danh sách tuyến | **Ba điểm dừng** → **Cửa biển Tư Hiền** · **Biển Hàm Rồng** · **Diêm Trường**. Dùng tên đầy đủ **Đình làng Diêm Trường** ở trang chi tiết nếu thẻ dẫn đúng điểm đó. |
| Tiêu đề màn QR | **Cửa biển Tư Hiền**. |
| Tem khi đã lưu | **Dấu #01** là ví dụ cho dấu đầu. Dùng số từ bản ghi thực tế và kèm **Đã lưu vào hành trình của bạn.** sau lần ghi thành công. |
| Công việc tiếp theo | **Thêm ảnh của bạn** · **Tìm đặc sản** · **Ghé trải nghiệm**. |

Ảnh ở mockup là ảnh minh họa bố cục. Khi đưa vào bản dùng thử thực địa, ưu tiên ảnh do đội chụp hoặc được cấp quyền, chọn góc thấy cầu và mặt nước từ phía Vinh Lộc. Không dùng mockup làm tư liệu xác định cấu trúc cầu, ghim bản đồ hay đường đi. Vị trí QR là một nơi **khách có thể dừng an toàn** phía Vinh Lộc, được chốt sau khảo sát và sự đồng ý của đơn vị quản lý. Trên trang điểm, nút chỉ đường chỉ xuất hiện khi có vị trí được xác minh. Trang tĩnh vẫn có thể giới thiệu cửa biển khi chưa chốt vị trí đặt bảng.

### 4.5 Trang chủ desktop, tablet và mobile

**Đích của trang chủ.** Người mở trang từ xa có thể trả lời ngay mình đang xem nơi nào, có gì để khám phá và bấm gì tiếp theo. Dựng thứ tự **header → mở đầu Tư Hiền → ba điểm dừng → chuyện địa phương → gợi ý có thật → footer**.

| Vùng | Desktop từ 1024 px | Tablet và mobile |
|---|---|---|
| Khung trang | Bề rộng nội dung tối đa 1280 px. Mốc 1440 px dùng lề 64–80 px. Nền giấy ngà liền mạch. | Tablet dùng lề 28 px. Mobile dùng lề 20 px, tại 360 px có thể dùng 16 px. Giữ nhất quán giữa các section. |
| Header | Cao 72 px. Wordmark đậm 20–22 px ở trái. Ba link bên phải, cách nhau 24–32 px. Dùng underline hoặc font-weight cho route hiện tại. Thanh sáng, một đường phân tách nhẹ khi cần. | Cao 56–60 px. Wordmark 18–20 px và nút Menu có tên truy cập. Menu mở Sheet chứa ba link. Tự đóng khi chọn link. |
| Mở đầu | Grid 36/64 với khoảng 32–44 px. Chữ trái, ảnh phải. H1 ở 1440 khoảng 68–74 px, line-height 1.02–1.08, chiều rộng cột để dòng ngắt tự nhiên. Ảnh tỷ lệ khoảng 3:2, cao mục tiêu 460–540 px tùy viewport. Canh khối chữ theo trục dọc của ảnh. | Dưới 1024 px dùng một cột. Khối chữ và CTA ở đầu, ảnh phía sau. H1 ở 390 px khoảng 42 px, ở 360 px khoảng 38–40 px. Ảnh ngang 4:3 hoặc 3:2 để khách thấy cả cầu và mặt nước. |
| Chữ và CTA | Sau H1 là một câu dẫn 17–18 px. Khoảng cách H1–câu dẫn 16 px, câu dẫn–CTA 24 px. Nút chàm **Xem bản đồ**, cao 48 px, có thể thêm `ArrowRight` tại cuối. | Giữ CTA ngay sau câu dẫn, phía trên ảnh. Kiểm ở 390 × 844 để khách thấy CTA và phần chính của ảnh mà chưa cần cuộn nhiều. |
| Ba điểm dừng | Khoảng 48–64 px sau phần mở đầu. H2 32–36 px. Ba cột bằng nhau, khe 20–24 px. Ảnh 16:10 đồng tỷ lệ, tên điểm sát dưới ảnh 10–12 px, hiển thị một dòng tóm tắt nếu có nội dung riêng. | Tablet có thể dùng ba cột nếu tên vẫn đọc được. Mobile dùng danh sách dọc hoặc hai cột chỉ khi ảnh và chữ đủ rõ. Ưu tiên thấy cả ba mục bằng cuộn thường. |
| Nội dung sau tuyến | Một đoạn chuyện nổi bật hoặc hình ảnh gắn nghề biển. Chỉ hiện phần đặc sản nếu có nội dung public. Footer gọn với Bản đồ, Giới thiệu, nguồn tư liệu. | Vùng chữ xếp dọc. Footer giữ hai hoặc ba link có ích. |

- Cả thẻ điểm là một liên kết có focus và tên truy cập. Nếu thẻ đã là link, cho nút/mũi tên bên trong làm ký hiệu phi tương tác. Tên địa danh nằm trên nền giấy, giữ đủ màu và khoảng cách.
- Dùng một ảnh mạnh cho vùng mở đầu, mỗi thẻ có góc riêng của điểm. Crop có `object-position` do người duyệt ảnh chốt. Ảnh nhỏ phía dưới tải trễ, ảnh đầu tiên khai báo kích cỡ và được ưu tiên. Với ảnh chưa có, dùng khung trung tính đồng kích thước và tên điểm.
- Chỉ dùng một màu chàm cho CTA chủ đạo. Vàng dành cho ghim và dấu. Biên tập chữ ngắn và bỏ các khối filler như chỉ số khách, slogan lặp, badge “Nổi bật”, carousel tự chạy, icon hàng loạt và bo viền mọi thẻ.

### 4.6 Màn QR trên điện thoại

Đây là màn dùng dưới nắng, sau khi mở một URL từ camera. Mỗi trạng thái có một hành động chính và dẫn tiếp rõ ràng.

**Khung bố cục.** Header rút gọn cao 56 px, có wordmark trỏ về trang chủ. Ảnh ngang ngay dưới header, khoảng 200–232 px trên mobile. Có thể rộng sát mép như mockup nhưng phần chữ giữ lề 20 px. Desktop giới hạn vùng đọc QR khoảng 520–600 px và đặt giữa trang. Chừa 24 px sau ảnh trước H1 **Cửa biển Tư Hiền** cỡ 30–36 px. H1 dài xuống dòng tự nhiên.

| Trạng thái | Thứ tự hiển thị sau H1 | Việc khách có thể làm |
|---|---|---|
| Chưa lưu | Một dòng **Lưu một dấu cho điểm này.** → nút **Để lại dấu chân** → link **Xem địa điểm**. | Một chạm chủ động lưu dấu. Mở QR hoặc refresh chỉ đọc trạng thái. |
| Đang xử lý | Nút giữ nguyên chiều rộng, nhãn **Đang lưu…** nếu có chờ, khóa thao tác lặp. | Có thông báo trạng thái ngắn cho trình đọc màn hình. |
| Đã lưu mới | Tem vàng **Dấu #01** → **Đã lưu vào hành trình của bạn.** → nút chàm **Thêm ảnh của bạn** → hai hàng **Tìm đặc sản** và **Ghé trải nghiệm**. | Mở Story, tra cứu hoặc đi tiếp. Số có thật từ dữ liệu cục bộ. |
| Mở lại | Tem cùng số → **Điểm này đã có trong hành trình của bạn.** → cùng các lối đi tiếp. | Có thể tạo Story mới từ ảnh khác. Khách vẫn thấy số cũ. |
| Lưu trong phiên | Tem có thể xem trong phiên với chữ sát bên **Dấu này chỉ giữ trong lần mở này.** và link về địa điểm. | Khách có thể tải ảnh cùng tem để giữ. |
| QR chưa bật | **Điểm này chưa mở nhận dấu.** → nút **Xem địa điểm**. | Vẫn đọc được thông tin công khai. |
| Slug không hợp lệ | **Không tìm thấy điểm này.** → nút **Về bản đồ**. | Có đường tiếp tục, chưa lưu dấu. |

- Tem giao diện có nền vàng nắng và chữ mực chàm, radius 8 px, padding khoảng 8 × 12 px, số khoảng 24–30 px. Ảnh chỉ minh họa tem, dùng cặp màu ở mục 4.3 trong sản phẩm để giữ tương phản. Copy và số được hiển thị bằng chữ thật.
- Nút chính rộng hết vùng nội dung trên mobile, cao 48–52 px. Hai lối đi tiếp là hàng liên kết cao tối thiểu 54 px, dùng `Utensils` và `CalendarDays` hoặc icon gần nghĩa. Chevron nhỏ có thể nằm cuối hàng. Dùng đúng một đường chia mảnh giữa các hàng nếu cần.
- **Tìm đặc sản** → `/diem/cua-bien-tu-hien?chon=mua`. **Ghé trải nghiệm** → `/diem/cua-bien-tu-hien?chon=trai-nghiem`. Trang đích cuộn và đưa focus tới tiêu đề phần tương ứng, giữ Back về màn dấu. Nếu catalog thiếu gợi ý, dùng trạng thái ở mục 4.8.
- Tại 390 × 844, trạng thái đã lưu phải nhìn thấy tem, nút thêm ảnh và ít nhất hàng tìm đặc sản. Màn thấp hơn cuộn ngắn để tới hàng còn lại. Đảm bảo chữ lớn hoặc vướng thanh công cụ trình duyệt vẫn cuộn tới mọi hành động.

### 4.7 Trình tạo ảnh Story

**Mục đích.** Từ dấu vừa lưu, khách chọn một ảnh, xem trước và xuất ảnh 9:16. Ảnh chụp giữ phần lớn khung, dấu nhỏ như tem địa điểm.

| Tình huống | Thiết kế và câu chữ |
|---|---|
| Mở trình soạn | H1/tiêu đề lớp **Tạo ảnh kỷ niệm**, nút đóng có tên. Trên mobile dùng Sheet gần toàn chiều cao và cuộn nội dung. Desktop dùng Dialog với ảnh xem trước bên trái, thao tác bên phải. Mở từ trang QR đang có dấu. |
| Chưa chọn ảnh | Vùng xem trước 9:16 nền muted, tem mẫu cùng số của khách và nút **Chọn ảnh**. Ghi **Ảnh được xử lý trên thiết bị của bạn.** Một dòng đủ. |
| Đã chọn | Hiện preview và **Đổi ảnh**. Cho chỉnh khung cắt khi cần. Nếu có tính năng kéo ảnh, thêm điều khiển đặt lại tâm dùng được bằng bàn phím. |
| Lời nhắn | Nhãn **Lời nhắn (không bắt buộc)**, giới hạn 80 ký tự. Giữ lời đã nhập trong phiên khi đổi ảnh. Ô trống dùng bố cục tem gọn, không để lộ placeholder lên ảnh. |
| Xuất ảnh | **Lưu ảnh** là thao tác luôn có khi Blob sẵn sàng. **Chia sẻ** hiện khi trình duyệt chia sẻ được tệp. Dùng nhãn chờ **Đang chuẩn bị ảnh…** nếu cần. |
| Tệp lỗi | **Không mở được ảnh này. Hãy chọn ảnh khác.** Giữ số dấu và lời nhắn. |
| Khách đóng hoặc hủy menu chia sẻ | Trở lại đúng trạng thái dự kiến, duy trì bản xem trước nếu khách còn ở trình soạn. Khách có thể mở lại trình soạn từ màn dấu. |

- File kết quả **1080 × 1920**. Dùng chung pipeline crop, chữ và tem cho preview và file tải. Tên ảnh theo slug và số, ví dụ `dau-chan-tu-hien-01.jpg`. Kiểm chữ Việt trước khi tải và có font dự phòng.
- Tem vàng nhỏ chứa **Tư Hiền · Dấu #01** hoặc tách thành hai dòng theo ảnh. Đặt tem trong vùng an toàn ở góc dưới trái, với biên ngang khoảng 8% và biên dọc khoảng 12%. Cần tránh mặt người hoặc chủ thể của ảnh trong crop mặc định khi đội biết vùng lấy nét. Có thể đổi vị trí trái/phải nếu khâu này làm được gọn. Vùng tem không chiếm quá khoảng một phần ba chiều ngang ở mẫu phổ biến.
- Copy trên ảnh là tên địa điểm, số dấu và lời nhắn nếu có. Lớp UI thao tác, nút và lời hướng dẫn nằm ngoài canvas. Giá trị tem được lấy từ bản ghi hiện tại.
- Khi mở lớp, đưa focus tới tiêu đề hoặc nút chọn ảnh, giữ điều hướng bên ngoài ở trạng thái inert trong thời gian mở. Back/Escape đóng đúng lớp. Sau đóng, trả focus về **Thêm ảnh của bạn**. Tôn trọng safe area đáy màn và bàn phím.

### 4.8 Bản đồ, trang điểm, gợi ý và hành trình

| Trang | Bố cục thực thi | Nhánh thiếu dữ liệu |
|---|---|---|
| **Bản đồ** | H1 tên tuyến và hai chế độ **Danh sách** / **Bản đồ** trên mobile. Desktop đặt danh sách trái khoảng 40% và map phải khoảng 60%. Chọn ghim tô vàng và làm rõ mục đang chọn bằng chữ hoặc hình. Chạm mục chuyển tới ghim tương ứng hoặc mở trang điểm. | Chưa có ghim hiển thị danh sách trước. Tile lỗi hiện **Bản đồ chưa tải được. Bạn vẫn có thể xem các điểm dừng.** Danh sách được dùng để tiếp tục. |
| **Trang điểm** | Ảnh địa điểm → H1 → tóm tắt 2–4 dòng → link nhanh **Câu chuyện**, **Đặc sản**, **Trải nghiệm** theo nội dung có thật. Câu chuyện có tiêu đề riêng, bản chữ và nguồn. Audio phát theo thao tác và có bản chữ. | Thiếu ảnh dùng nền trung tính, tiêu đề vẫn đầy đủ. Thiếu audio hiển thị bản chữ. |
| **Đặc sản** | H2 **Tìm đặc sản**. Danh sách ưu tiên món, cơ sở, vị trí bán và trạng thái. Một hành động chính trên mỗi mục, **Chỉ đường** hoặc **Hỏi trước** khi điều kiện phù hợp. Mở chi tiết bằng tab/link có Back. | **Chưa có thông tin bán đã xác minh tại điểm này.** Kèm **Xem các điểm dừng** hoặc đọc chuyện tại nơi đang đứng. |
| **Trải nghiệm** | H2 **Ghé trải nghiệm**. Tách rõ nhóm ghé và nhóm cần hẹn. Mỗi lựa chọn có hoạt động, cơ sở, điều kiện và CTA **Hỏi lịch** hoặc **Chỉ đường**. | **Chưa có lịch đón khách được xác minh.** Có lối **Đọc câu chuyện** hoặc **Về bản đồ**. |
| **Hành trình** | H1 **Hành trình của tôi**. Hiện số điểm đã lưu theo tuyến, từng điểm với tên, dấu nhỏ và ngày nếu có. Bấm mục để mở lại dấu hoặc thông tin điểm. | **Bạn chưa lưu dấu nào.** → **Xem bản đồ**. Giải thích một dòng **Dấu chân được lưu trên trình duyệt này.** |

CTA marketing không thay cho tên địa danh, vị trí và điều kiện thật. Mỗi trạng thái mở/đóng/lịch hẹn dùng chữ cụ thể. Update catalog có thể đổi giờ hoặc gỡ nút chỉ đường. Khi trở lại từ chi tiết, ưu tiên giữ tab và vị trí cuộn trước đó.

### 4.9 Tài sản ảnh và quy tắc biên tập

| ID tài sản | Cần cho | Kích thước/crop | Khi thiếu |
|---|---|---|---|
| `tu-hien-hero` | Home, ảnh QR crop lại nếu phù hợp | Chuẩn bị ảnh nguyên ≥1600 px chiều ngang, xuất WebP/AVIF nhiều cỡ. Desktop crop 3:2, QR crop ngang có cầu và mặt nước. | Có thể dựng bằng hình minh họa ghi nhãn trong Preview. Bản thực địa ưu tiên ảnh được cấp quyền. |
| `tu-hien-card` | Điểm dừng Tư Hiền | Ảnh ngang 16:10, dùng góc khác mở đầu nếu có. | Khung sáng, tên điểm. |
| `ham-rong-card` | Điểm dừng Hàm Rồng | Ảnh ngang 16:10, bãi và bờ phù hợp tư liệu đã kiểm. | Khung sáng, tên điểm. |
| `diem-truong-card` | Điểm dừng Diêm Trường | Ảnh ngang 16:10 từ đúng địa điểm/hoạt động đã xác minh. | Khung sáng, tên điểm. |
| `offering-photo` | Đặc sản hoặc trải nghiệm | Ảnh do chủ thể đồng ý, ưu tiên ảnh trực diện sản phẩm hoặc đúng hoạt động. | Tên và điều kiện hoạt động vẫn hiển thị. |

Cùng thư mục ảnh giữ thông tin `alt`, `source`/tác giả, quyền sử dụng và điểm lấy nét nếu có. Sử dụng metadata ảnh đúng ý nghĩa. Các góc ảnh chủ đạo cho phép xem rõ địa danh và biển cả, tránh phủ chữ lên đoạn cầu. Không suy từ ảnh ra khoảng cách, vị trí ghim hoặc khả năng dừng, đỗ.

### 4.10 Cổng nghiệm thu thiết kế trước khi bàn giao

| Ca kiểm | Tiêu chí |
|---|---|
| Home tại 1440 × 900, 768 × 1024 và 390 × 844 | Đúng hero Tư Hiền và thứ bậc chữ, không tràn ngang. CTA rõ, ba điểm dừng ở dưới theo tuyến. |
| QR tại 360 × 800, 390 × 844 và điện thoại thật | Đọc ngay tên địa điểm. Chưa bấm thì chưa cấp dấu, sau bấm phản hồi rõ, refresh giữ số trên chính trình duyệt. |
| QR không có dấu, đã lưu, thiếu ảnh, lưu trong phiên và QR sai | Mỗi trạng thái có copy và một đường tiếp tục. Không đổi số hoặc báo lưu vĩnh viễn khi chưa có dữ liệu bền. |
| Story với ảnh dọc, ngang, chữ dài và tệp lỗi | File đúng kích cỡ, tem và phần cắt đúng preview, ảnh lỗi đổi lại được. Có nút lưu trên máy không hỗ trợ chia sẻ tệp. |
| Bản đồ không có tile và danh mục chưa có dữ liệu | Danh sách và câu chuyện làm phương án tiếp tục, không dựng ghim hoặc lời mời giả. |
| Keyboard, VoiceOver nếu có, zoom 200%, reduced motion | Tab theo thứ tự, focus nhìn rõ, nút icon có tên, không đè tiếng Việt, lớp mở và đóng trả đúng focus. Đóng dấu vẫn có thể đọc khi tắt hiệu ứng. |
| Ảnh, font và mạng chậm | Tách tải bản đồ/Story, bố cục ít nhảy hàng, H1 và CTA dùng được trước khi tài nguyên phụ sẵn sàng. |

**Bộ ảnh nghiệm thu để so với mockup.** Chụp Home desktop và mobile, QR trước và sau lưu trên mobile, Story sau chọn ảnh và trang điểm khi mở mục đặc sản hoặc trải nghiệm. Ảnh chụp được lấy từ trình duyệt đang chạy. Bản chạy thực địa nêu rõ ảnh nào đã được phép dùng và điểm nào đã xác minh. Đừng báo hoàn thành chỉ từ ảnh tĩnh.

## 5. Dữ liệu nguồn, quyền hiển thị và vận hành

Dùng hai tệp đã chuẩn bị. [JSON dữ liệu nguồn](https://chatgpt.com/library?file_id=libfile_fde3_f-e79c85f4830081918a6caf7a048ed681_c8474463a1a881918df57d7025ab7914&account_id=personal) · [Excel cho rà nguồn, khảo sát và thử nghiệm](https://chatgpt.com/library?file_id=libfile_fde3_f-c6ced6d2682c8191ab025ec26db76c33_c8474463a1a881918df57d7025ab7914&account_id=personal)

JSON phiên bản 1.0 có `sources` (18), `points` (13), `stories` (13), `providers` (7), `products` (12), `recommendation_candidates` (14) và `route_candidates` (1). Đây là dữ liệu staging đã rà nguồn. Giá, tọa độ cụ thể, lịch đón, quyền đặt bảng và quyền công bố liên hệ đang được xác minh riêng.

### 5.1 Chuẩn bị catalog tĩnh

| Nhóm nguồn | Dùng trong bản public |
|---|---|
| `sources` và `stories` | Nội dung đã rà, ID nguồn và URL được chọn công bố. Ảnh/audio có dữ liệu cấp phép riêng. |
| `points` và `route_candidates` | Điểm và tuyến đã duyệt. Giữ ID, slug, thứ tự và tọa độ nếu xác minh. |
| `providers` và `products` | Chỉ giữ thông tin được phép công khai. Tách nơi sản xuất, nơi bán và nơi đón trải nghiệm. |
| `recommendation_candidates` | Chuyển thành gợi ý public khi được duyệt, giữ mối liên kết tới điểm và cơ sở. |

Tách JSON nguồn/staging khỏi `data/public-catalog.json`. Catalog public dùng schema rõ cho tuyến, điểm, chuyện, cơ sở, sản phẩm và gợi ý. Trước build kiểm ID/slug trùng, liên kết thiếu, tọa độ bất hợp lệ, ẩn ghim chưa duyệt và quyền công bố. Dữ liệu import vào trình duyệt đều có thể đọc được. Vì vậy chỉ đưa các trường đã duyệt vào catalog và loại dữ liệu chưa công bố ngay từ bước tạo catalog.

Giữ trường chưa xác minh là `null` hoặc bỏ bản ghi khỏi catalog tùy ngữ cảnh. Demo dùng fixture riêng có nhãn, tránh tạo ghim hoặc lời mời giả cho hộ thật. Sửa dữ liệu được phép công khai qua JSON, xem Preview rồi deploy. Việc thay catalog không tạo hoặc ghi đè dấu đã lưu ở trình duyệt.

### 5.2 Ba mức dữ liệu

1. **Có nguồn.** Tên địa danh, câu chuyện hoặc sản phẩm xuất hiện trong tư liệu. Có thể đưa vào bản xem trước theo chính sách biên tập. Dữ liệu động vẫn giữ trạng thái cần xác minh.
2. **Đã xác minh và được phép hiển thị.** Học sinh đã ghi nhận nơi bán hoặc đón, thời gian hoặc yêu cầu hẹn, chủ thể xác nhận, ngày và bằng chứng giữ nội bộ. Chỉ mức này được dùng để gửi khách tới hộ trong pilot.
3. **Đã triển khai.** Điểm QR có người quản lý và vị trí được đồng ý. Route pilot hoạt động và dữ liệu ghi nhận theo kế hoạch của đội.

Phiên bản demo có thể dùng fixture với tên trung tính như **Hộ minh họa A** hoặc hành động chưa xác nhận được ghi rõ là minh họa. Tách catalog demo và pilot. Chỉ loại catalog phù hợp môi trường được đưa vào build. Một ảnh giả lập trên app không tự trở thành tư liệu thực địa.

### 5.3 Quy tắc lấy gợi ý

1. Bắt đầu từ điểm hiện tại và mục đích. `buy` lấy lựa chọn mua. `visit` lấy cả lựa chọn ghé trực tiếp và lựa chọn cần hẹn, chia hai nhóm rõ. `ask` chỉ lấy lựa chọn cần hẹn. Mọi kết quả đều phải liên kết với điểm và được phép xuất bản.
2. Mua hàng dùng địa chỉ bán. Trải nghiệm dùng nơi đón. Các trạng thái tối thiểu là có thể ghé, cần hẹn, tạm ngừng và chưa rõ. Giá, tình trạng mở hoặc thời gian di chuyển chỉ hiển thị khi có bằng chứng tương ứng.
3. Với pilot, lựa chọn có thể ghé và đã xác minh để trước. Những nơi cần hẹn hoặc phải hỏi trước hiện thành nhóm rõ ràng. Hộ tạm ngừng gỡ khỏi lời mời đi ngay.
4. Trong cùng nhóm trạng thái, ưu tiên phút di chuyển đã đo theo phương tiện đã ghi. Nơi thiếu số phút xuống sau. Dùng ID làm thứ tự ổn định nếu ngang nhau. Khoảng cách suy từ ghim theo đường chim bay không được gọi là phút di chuyển.
5. Dùng rõ lý do theo thực tế, ví dụ **Có bán tôm chua** hoặc **Cần hẹn trước**. Khi không có dữ liệu đủ, trả danh sách trống với lý do và lựa chọn khác trên tuyến.

### 5.4 Chỗ cập nhật cho đội

Dùng Excel để ghi khảo sát, JSON cho catalog công khai và Preview để rà thay đổi trước khi deploy. Một hồ sơ cơ sở liên kết với nhiều điểm bằng ID. Mã nguồn và bản công bố cần thể hiện nguồn, ngày xác minh và người đã duyệt trong nhật ký của đội.

## 6. Dữ liệu đo lường và kiểm chứng

Trong giai đoạn dùng thử có nghiên cứu, một mã nhóm, một phiên bản, một dòng cho mỗi nhóm. Lưu ngày, điểm, khung giờ và điều kiện thử cùng dữ liệu nhóm để đối chiếu. Thực hiện thủ tục đồng ý và phê duyệt của trường trước khi thu dữ liệu người tham gia. Nội dung nghiên cứu cốt lõi, kiểm thử nguyên mẫu và giải thích số liệu cần có phần việc thực chất của học sinh, được ghi trong nhật ký và khai báo mức hỗ trợ AI theo quy chế.

| Phiên bản | Trải nghiệm trong khoảng thời gian đo |
|---|---|
| **A** | QR thông tin, bản đồ, câu chuyện và danh sách hộ. |
| **B** | Giữ A và thêm nhận dấu cá nhân và tiến độ. Danh sách hộ và vị trí hành động giữ giống A khi so mức mở câu chuyện. |
| **C** | Giữ B và thêm gợi ý theo điểm đang đứng, mục đích và điều kiện đón khách. |

Cho tạo và chia sẻ Story **sau thời đoạn đo chính** trong cả thử nghiệm có kiểm soát. Trên website dùng bình thường, Story mở ngay sau khi nhận dấu. Nếu ít khách, ưu tiên B/C và quyết định trước khi xem dữ liệu. Bản chạy mặc định dùng trải nghiệm đầy đủ. Các phiên nghiên cứu có biển nhận biết và ghi vào Excel riêng theo nhóm, ngày và biến thể. Website công khai không tổng hợp số liệu ở các thiết bị.

- **Chỉ số chính B/C.** Số nhóm tự tìm đúng hộ trong ≤180 giây trên tổng số nhóm được giao nhiệm vụ. Chốt đáp án hộ và địa chỉ được chấp nhận trước khi thử.
- **Chỉ số bổ sung A/B.** Tỷ lệ nhóm tự mở câu chuyện trong ≤120 giây. Có thể hỏi mức tò mò, đọc đây là chỉ số hành vi và phản hồi thí điểm.
- **Tác động thực địa.** Đếm riêng nhấn chỉ đường, hỏi lịch, ghé hộ được xác nhận và giao dịch được xác nhận. Sử dụng mã nhóm thử ẩn danh khi đối chiếu với hộ.
- **Story.** Ghi riêng mở công cụ, xuất ảnh thành công, bấm lưu và mở chia sẻ. Các trạng thái này cho biết thao tác trên thiết bị. Cần nguồn độc lập nếu muốn kết luận rằng ảnh đã đăng hoặc tạo khách mới.
- Giữ ca mất mạng, thất bại, từ chối, bỏ cuộc và số thiếu quan sát. Báo cả tử và mẫu. Với mẫu nhỏ dùng từ **kết quả thí điểm** và không suy rộng tới toàn xã.

Đề cương chi tiết và bảng rubric nằm trong tài liệu riêng của đội. Poster dùng dữ liệu thật sau kiểm thử. Khi chuẩn bị hồ sơ nộp, đối chiếu lại quy trình ẩn danh, cách dùng ảnh và việc QR dẫn ra ngoài theo công văn của BTC. [Đề cương](https://chatgpt.com/library?file_id=libfile_fde3_f-5d9eca5c263081918d4158fac3a2741c_c8474463a1a881918df57d7025ab7914&account_id=personal) · [Công văn 6409](https://chatgpt.com/library?file_id=libfile_fde3_f-5a2bcef8bd8c81919c9e606b29f4952b_c8474463a1a881918df57d7025ab7914&account_id=personal)

## 7. Kiến trúc và cấu trúc mã nguồn

Một **ứng dụng React** và một **project Vercel**. React Router xử lý điều hướng. Vite biên dịch thành thư mục `dist`, Vercel phục vụ tệp tĩnh. TypeScript mô tả dữ liệu trong ứng dụng. Node/npm dùng trên máy phát triển và lúc build. Nghiệp vụ của khách chạy trong trình duyệt.

| Phần | Công nghệ | Phạm vi |
|---|---|---|
| Giao diện | React, Vite, TypeScript, React Router | Một app, một lockfile, routes và layout. |
| Component và icon | Tailwind CSS 4, shadcn/ui trên Radix, Lucide React | Thiết kế giấy ngà, mực chàm, vàng nắng và các trạng thái liệt kê ở mục 4. |
| Nội dung | JSON công khai đã duyệt, có ID liên kết | Được kiểm khi build và đọc trực tiếp trong app. Ứng dụng dựng lại khi thay dữ liệu. |
| Dấu chân | `localStorage`, một key có phiên bản | Một dấu cho mỗi điểm trong trình duyệt hiện tại, số tăng theo hành trình cá nhân. |
| Bản đồ | Leaflet và React Leaflet | Tải khi mở bản đồ. Tile là tài nguyên đọc tùy chọn, có danh sách nếu tải lỗi. |
| Story | Canvas, Blob, File, Web Share API | Chọn ảnh, ghép tem và xuất ảnh ngay trên thiết bị. |
| Nghiệm thu | Vitest, Playwright và thử trên điện thoại | Kiểm logic thuần, browser storage, deep link, ảnh và thao tác mobile. |

### 7.1 Một cây thư mục

~~~text
dau-chan-vinh-loc/
  package.json
  package-lock.json
  vite.config.ts
  tsconfig.json
  components.json
  vercel.json
  index.html
  README.md
  .env.example
  data/
    Du-lieu-Dau-chan-Vinh-Loc.json     # nguồn staging nếu đã được phép đưa vào repo
    public-catalog.json              # dữ liệu đã kiểm quyền và dùng để build
    demo/                           # JSON minh họa tách riêng
  scripts/
    validate-catalog.mjs             # kiểm dữ liệu tĩnh trước build
  public/
    images/
    fonts/
  src/
    main.tsx
    app/
      router.tsx
      AppLayout.tsx
    pages/
      HomePage.tsx
      MapPage.tsx
      PlacePage.tsx
      CheckInPage.tsx
      JourneyPage.tsx
      AboutPage.tsx
      NotFoundPage.tsx
    features/
      route-explorer/
      place-details/
      local-stories/
      check-in/
        CheckInAction.tsx
        StampReceipt.tsx
        stampStore.ts
      recommendations/
        OfferingList.tsx
        OfferingDetails.tsx
        rankOfferings.ts
      postcard/
        PostcardEditor.tsx
        PostcardPreview.tsx
        renderPostcard.ts
        sharePostcard.ts
      journey/
        JourneyTimeline.tsx
    shared/
      ui/                            # shadcn đã áp token
      components/
      lib/
        catalog.ts                   # đọc, tra cứu và liên kết catalog đã duyệt
        localStorage.ts              # parse, đọc, ghi và xử lý lỗi trình duyệt
        formatDate.ts
      styles/
        globals.css
        tokens.css
  e2e/
    check-in.spec.ts
    postcard.spec.ts
~~~

Trang trong `pages` sắp xếp tính năng và xử lý route. Thư mục `features` giữ nghiệp vụ và component riêng của tính năng. `shared/ui` giữ primitive. File `catalog.ts` tìm nội dung qua slug và ID, còn `rankOfferings.ts` xử lý cách lọc, nhóm và sắp thứ tự. Tạo thêm module khi phát sinh nhu cầu thật. `@/…` trỏ về `src` và được cấu hình thống nhất trong TypeScript, Vite và shadcn.

State bền theo lần mở là hành trình trong storage. State tạm như Sheet, ảnh preview, lời nhắn, crop và Blob ở trong component. Query string chỉ dành cho trạng thái điều hướng có thể chia sẻ, như tab đặc sản. Ảnh gốc, lời nhắn, mã quan sát và dữ liệu người tham gia nằm ngoài catalog công khai.

## 8. Dấu chân cục bộ

### 8.1 Dữ liệu và cách cấp dấu

Ở chế độ công khai dùng key `dau-chan-vinh-loc:journey:v1`. Chế độ demo hoặc nghiên cứu được dùng key riêng theo môi trường và biến thể. Các bản build có host khác nhau có vùng lưu trữ khác nhau. Trình duyệt không cần tài khoản hay mã người dùng.

~~~json
{
  "schemaVersion": 1,
  "stamps": [
    {
      "placeId": "P01",
      "number": 1,
      "createdAt": "2026-12-12T07:30:00.000Z"
    }
  ]
}
~~~

Khi khách bấm **Để lại dấu chân**:

1. Tìm điểm đã công bố qua slug và kiểm trạng thái QR theo catalog của môi trường.
2. Đọc bản lưu mới nhất và kiểm schema. Nếu điểm đã có dấu, hiển thị lại bản ghi cũ. Mở trang hay reload chỉ đọc và chưa cấp dấu.
3. Nếu là điểm mới, lấy số lớn nhất hiện tại cộng một, tạo bản ghi và ghi toàn bộ trạng thái một lần. Chặn thao tác lặp trong lúc đang xử lý. Cập nhật giao diện sau khi ghi thành công. Hiển thị số dạng `#01`, `#02` và để tăng đủ chữ số khi vượt `#99`.
4. Cập nhật lại giao diện khi tab khác báo thay đổi storage. Lỗi đọc/ghi hoặc dữ liệu cũ bị hỏng cần bắt rõ. Giữ thông tin địa điểm để khách đi tiếp, cho thử lại. Nếu vào chế độ chỉ lưu trong phiên, báo **Dấu này chỉ giữ trong lần mở này** trước khi khách kỳ vọng sẽ tìm lại. Dữ liệu hỏng hoặc phiên bản mới hơn chỉ reset khi khách chủ động.

Số là thứ tự cá nhân trên trình duyệt, được thiết kế cho các thao tác liên tiếp. Hai điện thoại có thể cùng thấy `#01` ở Tư Hiền. Một trình duyệt ghé Hàm Rồng tiếp theo có thể thấy `#02`. Giờ lấy từ thiết bị và định dạng theo Việt Nam. Không dùng dấu cục bộ làm số lượt khách, bằng chứng có mặt hay số khách mua hàng.

### 8.2 Hành trình và dữ liệu người dùng

- Tiến độ của một tuyến tính số `placeId` khác nhau đã có dấu và thuộc tuyến đang hiển thị. Thay tên hiển thị hoặc slug giữ liên kết qua ID.
- Story tạo tem từ bản ghi đang hiển thị, không tự sinh số mới. Nếu khách sửa ảnh hoặc bấm lưu lần nữa, giữ nguyên số.
- Storage có thể bị xóa hoặc hạn chế trong chế độ riêng tư. Giữ câu giải thích ngắn **Dấu chân được lưu trên trình duyệt này** tại Hành trình và khi tạo dấu. Chia sẻ URL địa điểm chỉ đưa người nhận tới nội dung công khai.
- Lần mở QR đầu tiên cần tải website. Sau khi màn và dữ liệu đã tải xong, thao tác lưu dấu chạy cục bộ. Tile, audio hoặc chuyển tới trang bên ngoài phụ thuộc kết nối và có trạng thái dễ hiểu khi lỗi.

## 9. Luồng dữ liệu trong ứng dụng

| Hàm hoặc thao tác | Đầu vào | Kết quả |
|---|---|---|
| `getRoute(routeId)` | ID tuyến | Tuyến và điểm dừng từ catalog đã duyệt. |
| `getPlaceBySlug(slug)` | Slug từ URL | Địa điểm hoặc `undefined` để hiện trang không tìm thấy. |
| `getOfferings(placeId, intent)` | Điểm, ý định `buy/visit/ask` | Danh sách đã kiểm quyền hiển thị, chia trạng thái và xếp thứ tự theo mục 5.3. |
| `getOrCreateStamp(placeId)` | ID điểm đã kiểm QR | Bản ghi cũ/mới với trạng thái lưu bền, chỉ trong phiên hoặc lỗi. |
| `getJourney(routeId)` | ID tuyến | Các dấu có thể hiển thị và tiến độ trong tuyến. |
| `renderPostcard(image, stamp, options)` | Ảnh cục bộ, dấu, crop/caption | Blob ảnh hoặc lỗi có thể xử lý ngay ở trình soạn. |

Kiểm các trường bắt buộc trước build. URL ảnh, nguồn, đường dẫn chỉ đường và liên hệ chỉ tới các tài nguyên đã cho phép. Danh sách thiếu trả `[]` và trường chưa xác nhận dùng `null`. Tách hiển thị trạng thái mua và trải nghiệm khỏi nội dung mô tả. Khi người dùng đổi tab hoặc quay lại, route, tab và ngữ cảnh chi tiết vẫn đúng.

Trong bản nghiên cứu, người tổ chức ghi sự kiện có ý nghĩa như mở câu chuyện, tìm đúng hộ, nhấn chỉ đường và hộ xác nhận đã ghé vào biểu mẫu Excel. Đội có thể đối chiếu theo nhóm và ngày. Dữ liệu hành trình cục bộ không phải số tổng hợp của cuộc thử.

## 10. Chạy cục bộ và đưa lên Vercel

### 10.1 Lệnh dùng từ thư mục gốc

~~~sh
npm ci
npm run dev
npm run validate:data
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
npm run test:e2e
~~~

Dùng một terminal để chạy app ở cổng mặc định của Vite. Mở đường dẫn `/q/cua-bien-tu-hien` trực tiếp, rồi thử tạo dấu, tải lại trang, tạo ảnh và xem hành trình. README dành cho học sinh mô tả cách đưa dữ liệu đã duyệt vào catalog, quyền ảnh, cách bật demo và nguồn của số dấu cá nhân.

| Biến tùy chọn | Dùng |
|---|---|
| `VITE_APP_MODE` | Chọn `demo` cho dữ liệu giả lập có nhãn, hoặc `pilot` cho dữ liệu thực đã duyệt. |
| `VITE_EXPERIENCE_VARIANT` | Bản thường mặc định C. Chỉ dùng A/B/C khi tạo bản dùng thử có tổ chức theo mục 6. |
| `VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION` | Tile và attribution công khai, theo điều kiện nhà cung cấp. |
| `VITE_SITE_URL` | URL HTTPS ổn định để chuẩn bị mã QR và đường dẫn chia sẻ. |

Mọi biến `VITE_` là dữ liệu công khai trong trình duyệt. Cấu hình mặc định không chứa khóa bí mật. Build chỉ dùng catalog phù hợp môi trường đã chọn.

### 10.2 Một project Vercel

Chọn Framework Preset **Vite**, Root Directory là thư mục app hoặc root repo nếu repo chỉ có app này, Build Command `npm run build`, Output Directory `dist`. Lưu rewrite trong `vercel.json` để các đường dẫn nội bộ mở trực tiếp.

~~~json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
~~~

Kiểm cả deep link và asset JS/CSS tải đúng trên Preview. Nếu cấu hình project có quy tắc bổ sung, giữ đường tĩnh phục vụ đúng nội dung rồi mới dùng SPA fallback. Log build cần xác nhận bước rà catalog. Từ điện thoại, mở URL, tạo dấu, refresh và mở lại cùng host. Có thể quét từ hai máy để kiểm rằng mỗi máy giữ hành trình riêng. Chỉ in bảng QR thực địa sau khi chốt URL HTTPS ổn định và có quyền đặt bảng.

### 10.3 QR và bản đồ thí điểm

Mỗi mã dẫn đến `/q/:slug`, ghi rõ tên địa điểm và có vùng trắng đủ. Thử in và quét ở hai điện thoại trước khi đem ra thực địa. Giữ địa chỉ ngắn để gõ lại nếu phù hợp. Màn bản đồ có danh sách đọc độc lập với tile. Ghim và địa chỉ chỉ đường dựa trên vị trí đã xác minh.

## 11. Trình tự và nghiệm thu

| Mốc | Làm gì | Phải xem được |
|---|---|---|
| **0. Repo và dữ liệu** | Tạo một app Vite, áp token, kiểm catalog và quyền ảnh. | Build thành `dist`. Có dữ liệu demo rõ nhãn hoặc nội dung được duyệt. |
| **1. Mở đầu Tư Hiền và một QR trọn luồng** | Dựng hero và màn QR trước/sau lưu theo mục 4.5–4.6. | Ảnh chụp từ Home desktop/mobile, QR mở đúng điểm, một chạm có #01, mở lại giữ số. |
| **2. Khám phá và đi tiếp** | Trang chủ, bản đồ, chuyện địa phương, mua hoặc trải nghiệm và Hành trình. | Tìm được gợi ý theo điểm, đọc được khi tài nguyên bản đồ lỗi. |
| **3. Story** | Dựng trình soạn và các trạng thái theo mục 4.7. | Ảnh 1080 × 1920 có số dấu chính xác. Nút lưu dùng được khi chia sẻ tệp không khả dụng. |
| **4. Preview và thí điểm** | Deploy, mở QR trên điện thoại, chuẩn bị các ca A/B/C và phiếu. | URL chạy được, bằng chứng nghiệm thu, giới hạn còn lại và phần xác minh thực địa ghi rõ. |

### Ma trận kiểm thử trước Preview

| Ca | Kết quả mong đợi |
|---|---|
| Mở thẳng QR, reload và Back | URL mở được, chưa bấm thì chưa tạo dấu. Back giữ đúng ngữ cảnh. |
| Cùng điểm, cùng trình duyệt | Nhận lại số cũ, một bản ghi cho một điểm. |
| Điểm thứ hai trên cùng tuyến | Có số cá nhân kế tiếp và tiến độ tăng một điểm. |
| Trình duyệt hoặc thiết bị thứ hai | Có hành trình riêng, có thể bắt đầu bằng cùng số #01. |
| Trình duyệt chặn storage, storage hỏng | Có thông báo phù hợp, giữ trang nội dung mở được. Nếu chỉ lưu một phiên, có nhãn rõ. |
| Điểm ở link sai hoặc QR chưa bật | Thông báo phù hợp và nút về bản đồ. Chưa lưu dấu. |
| Tile hoặc ảnh thiếu | Danh sách và các thao tác đọc câu chuyện, nhận dấu vẫn khả dụng khi app đã tải. |
| Dữ liệu quyền và hộ tạm nghỉ | Kiểm cả bundle build. Catalog public không chứa dữ liệu nội bộ. Trạng thái hẹn, tạm nghỉ và thiếu giờ hiển thị chính xác. |
| Đổi thông tin cơ sở | Sau cập nhật catalog và deploy lại, các điểm liên kết dùng cùng thông tin mới. |
| Crop, tiếng Việt, ảnh lỗi, share hủy | Preview khớp ảnh xuất, tên điểm đúng dấu, ảnh lỗi có chọn lại. Có lưu ảnh dự phòng khi không hỗ trợ share. |
| Trình đọc bàn phím, 360 px, zoom và nút bấm | Không tràn, focus và điều hướng rõ, CTA luôn có đường tiếp tục. |
| Phiên A/B/C | Áp cùng dữ liệu và nhiệm vụ. Ghi nhận bằng phiếu, Story mở sau phép đo chính trong thử nghiệm. |

### Kịch bản demo 90 giây

| Thời gian | Nội dung |
|---|---|
| 0–15 giây | Khách lần đầu đứng ở Tư Hiền và muốn biết đi đâu tiếp. |
| 15–35 giây | Quét QR, lưu dấu #01, refresh và xem số cũ. |
| 35–55 giây | Chọn ảnh và xem Story có tem Tư Hiền. |
| 55–75 giây | Mở câu chuyện hoặc gợi ý đã xác minh về đặc sản/trải nghiệm. |
| 75–90 giây | Mở Hành trình, chỉ ra một ca đã kiểm và giới hạn số dấu lưu theo trình duyệt. |

## 12. Tài liệu kỹ thuật tham chiếu

- [Vite trên Vercel, phần SPA deep linking](https://vercel.com/docs/frameworks/frontend/vite)
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) · [MDN Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) · [MDN Canvas toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)
- [shadcn/ui cho Vite](https://ui.shadcn.com/docs/installation/vite) · [Tailwind CSS với Vite](https://tailwindcss.com/docs/installation/using-vite) · [Lucide React](https://lucide.dev/guide/packages/lucide-react)
- [Nguồn định hướng địa phương DL-2026-0022](https://3nha.hue.gov.vn/xay-dung-thuong-hieu-vinh-loc--diem-den-du-lich-dam-pha-va-bien-gop-phan-phat-trien-kinh-te---xa-NDcwfEFwcA2.html)
