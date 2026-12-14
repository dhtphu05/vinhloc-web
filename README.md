# Dấu chân Vinh Lộc

Website khám phá Vinh Lộc qua năm tuyến đề xuất, với lượt đi mẫu **Cửa biển Tư Hiền → Biển Hàm Rồng → Đình làng Diêm Trường**. Khách mở QR, chủ động nhận dấu và tạo ảnh kỷ niệm trên trình duyệt. Tên đề tài của đội là **Vinh Lộc quê hương số**.

## Mở bản chạy thử

Dùng Node.js từ **22.18**, npm và thư mục gốc của dự án.

```sh
npm ci
npm run dev
```

Từ trang chủ, chọn **Tuyến khám phá** để xem năm tuyến với 23 địa danh và 15 mã nhận dấu thử. Mỗi trang `/tuyen/:slug` có danh sách theo thứ tự và bản đồ. Lượt đi mẫu vẫn mở tại `/tuyen/tu-hien-ham-rong-diem-truong`. Dùng **EN** hoặc **VI** để chuyển ngôn ngữ. Cả 23 địa danh có mô tả tiếng Anh. Hai tuyến Tư Hiền và Mỹ Lợi có thêm tóm tắt tiếng Anh cho từng bài đọc, toàn văn bằng tiếng Việt.

[Video bảng kỷ niệm](docs/kiem-thu/ky-niem/album-mau.mp4) · [Video quét QR trên điện thoại](docs/kiem-thu/ky-niem/nghe-hue-ke.mp4) · [Ảnh nghiệm thu](docs/kiem-thu/README.md) · [Quy trình nghiên cứu](docs/nghien-cuu/README.md) · [Phiếu Excel](docs/nghien-cuu/phieu-vinh-loc.xlsx)

### Thử lượt đi mẫu

1. Trên máy trình chiếu, mở `/demo-qr`, chọn **Lượt đi mẫu** và **Cửa biển Tư Hiền**. Chọn **Trình chiếu** và dùng camera điện thoại quét mã. Khi trình diễn trên một máy, chọn **Mở trên thiết bị này**.
2. Video chào dài 6 giây. Chạm **Nghe thuyết minh** để nghe trước khi nhận dấu. Giọng đọc tiếp tục qua màn nhận số và màn câu chuyện. Chạm **Để lại dấu chân** để nhận `#01`. Tải lại trang để xem đúng số dấu. Chọn **Thêm ảnh của bạn**, dùng ảnh cá nhân hoặc **Dùng ảnh mẫu Cầu Tư Hiền**, viết lời nhắn và lưu JPEG 1080 × 1920.
3. Chọn **Khám phá câu chuyện**. Thử đổi giọng VI/EN và mở **Bản chữ**. Chọn **Xem kỷ niệm**, vuốt ngang để đổi ảnh, chạm ảnh để xem toàn màn hình rồi vuốt xuống để đóng. Chọn **Tạo kỷ niệm của bạn** để mở Story, hoặc **Khám phá món ngon** để đi tiếp. Dùng mũi tên bên cạnh 1/2 để xem món thứ hai. Chọn **Đi đâu tiếp?** hoặc **Bỏ qua các màn** để tới cuối. Mở **Tìm đặc sản** để đọc về tôm chua hoặc **Ghé trải nghiệm** để đọc về nghề làm mắm. Từ **Hành trình của tôi**, mở QR Hàm Rồng, nhận `#02`, tiếp tục tới đình Diêm Trường để nhận `#03`. Ba dấu thuộc cùng trình duyệt và địa chỉ website.
4. Quay về trang chủ để thử **Tiếp tục hành trình**. Để bắt đầu lại, vào **Hành trình → Làm lại demo → Xóa và làm lại**. Thao tác này xóa dấu, lịch sử ghé điểm, lựa chọn tuyến và ngôn ngữ của bản demo trên trình duyệt đang dùng.
5. Để trình diễn qua Wi-Fi, chạy `npm run build` và `npm run preview -- --host 0.0.0.0 --port 4173`. Mở địa chỉ **Network** do Vite in ra trên laptop. Máy và điện thoại cần cùng mạng. Nếu trình chiếu từ localhost, nhập địa chỉ Network vào bộ QR. Chợ Vinh Hiền là điểm dự phòng của lượt đi mẫu và có QR thử trên tuyến làng biển Vinh Hiền.

| Mốc | Lệnh kiểm tra | Thao tác demo |
|---|---|---|
| 0. Catalog | `npm run validate:data` | Kiểm catalog demo và pilot cùng các tệp ảnh được tham chiếu. |
| 1. Landing và dấu | `npm test` | Mở QR trong trình duyệt mới, bấm một lần và tải lại. Cùng điểm vẫn có số cũ. |
| 2. Khám phá | `npm run test:e2e` sau khi build | Từ landing vào bản đồ, chọn điểm và mở câu chuyện. Từ màn dấu, thử cả hai nhánh mua và trải nghiệm. |
| 3. Story | `npm run test:e2e` sau khi build | Chọn ảnh, nhập lời nhắn, tải JPEG rồi bấm Back. Kiểm tra dấu và tiến độ ở Hành trình. |
| 4. Preview | `npm run build && npm run preview` | Mở thẳng đường QR trên bản dựng rồi refresh. Mở lại bằng trình duyệt khác để kiểm tra hành trình riêng. |

Dấu lưu theo ID địa điểm trong `localStorage`. Ngày hiện theo giờ Việt Nam. Từ chối quyền lưu sẽ chuyển dấu sang bộ nhớ tạm của lần mở hiện tại. Khi bản ghi bị hỏng hoặc thuộc phiên bản mới hơn, ứng dụng giữ bản gốc cho khách. Ảnh, lời nhắn và ảnh xuất được xử lý trên thiết bị.

## Thuyết minh và kỷ niệm ở 15 điểm QR

Trong bản demo, khách cũng có thể nghe và xem ảnh ở trang địa điểm trước khi nhận dấu. Chỉ khi bấm nghe, trình duyệt mới tải MP3 đã chọn từ máy chủ. Nếu âm thanh không tải được, khách vẫn mở được bản chữ. Khi đổi ngôn ngữ giọng đọc, khách bấm phát để nghe bản mới từ đầu.

Bản demo có 426 [kỷ niệm mẫu](src/features/memories/posts.ts) song ngữ, từ 24 đến 36 người kể mỗi điểm. Bấm **Xem tất cả** để mở bảng thẻ ảnh và lời nhắn. Chạm một thẻ để đọc trọn bài, vuốt ngang để đổi bài hoặc quay lại bảng để chọn bài khác. Tên, ngày và lời kể đều hư cấu. Tác giả ảnh và địa điểm chụp được ghi riêng dưới ảnh. Hai điện thoại cùng Wi-Fi mở cùng bộ mẫu và dùng chung bộ đếm lượt lưu tại điểm. Ảnh cá nhân được xử lý trong trình duyệt. Tạo Story, lưu JPEG hoặc chia sẻ qua hệ điều hành đều không đăng bài vào album.

[Lời thuyết minh](data/demo/narrations.json) gắn với mã câu chuyện đầu tiên của từng điểm. Hai giọng AI dùng cho demo là Ngọc Trân của [VieNeu](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) và af_heart của [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). Khi sửa lời, xem hướng dẫn đầu [script tiếng Việt](scripts/voice/vi.py) và [script tiếng Anh](scripts/voice/en.py). Dựng lại MP3 tương ứng, chạy `node scripts/voice/metadata.mjs` với FFmpeg để cập nhật thời lượng và dạng sóng, sau đó chạy `npm test -- src/features/guide src/features/memories` và `npm run build`. Nhờ người địa phương nghe duyệt tên riêng, nhất là cách đọc gần âm trong bản tiếng Anh. Các bản pilot và nghiên cứu A/B/C loại bộ giọng AI và kỷ niệm mẫu khỏi bản dựng.

## Năm tuyến và tiến độ

| Tuyến | Địa danh | Dấu thử | Đường dẫn |
|---|---:|---:|---|
| Cửa Tư Hiền và làng biển Vinh Hiền | 6 | 4 | `/tuyen/cua-tu-hien-va-lang-bien-vinh-hien` |
| Đầm Cầu Hai và chùa núi Túy Vân | 5 | 2 | `/tuyen/dam-cau-hai-va-chua-nui-tuy-van` |
| Ven đầm Thủy Tú và làng Diêm Trường | 5 | 4 | `/tuyen/ven-dam-thuy-tu-va-lang-diem-truong` |
| Một vòng làng Mỹ Lợi | 4 | 3 | `/tuyen/mot-vong-lang-my-loi` |
| Bờ biển Giang Hải và sinh kế Mỹ Cảnh | 3 | 2 | `/tuyen/bo-bien-giang-hai-va-sinh-ke-my-canh` |

Giữ `route` cho lượt đi mẫu R01. Mỗi phần tử của `routes` tham chiếu hồ sơ có sẵn bằng `placeIds`. Mục mặc định là điểm dừng. Ghi `view` hoặc `read` vào `roles` cho góc quan sát và bài đọc. Dùng `clusterIds` cho cụm Túy Vân. Chỉ những điểm dừng đã mở QR và đang hoạt động mới tính vào tiến độ. Một dấu Tư Hiền có thể đóng góp 1/3 trên lượt mẫu và 1/4 trên tuyến làng biển mà vẫn giữ cùng số cá nhân.

Mã thử theo tuyến truyền `?tuyen=<slug>` và lựa chọn tiếng Anh bằng `lang=en`. Mã treo tại điểm dùng URL ổn định `/q/:slug`. Trang ưu tiên tuyến hợp lệ trong liên kết, rồi đến tuyến đã nhớ có địa danh này, rồi lượt mẫu nếu phù hợp. Khi làm lại demo, kiểm tra cả ngôn ngữ và tuyến đã được đặt lại. Lựa chọn được lưu theo chế độ và nhóm trong khóa kết thúc bằng `:journey:v1:preferences`.

Chỉ đặt `access` thành `verified` khi đã xác minh lối vào và tọa độ. Dùng `paused` để tạm ngừng. Quyền đặt bảng lưu riêng ở `qrApprovedAt`. Ảnh thiếu được thay bằng sơ đồ hoặc tranh có ghi chú. Lời kể cần bản chữ, nguồn, xác nhận và bản dịch khi điểm có tiếng Anh. Đội giữ thông tin cá nhân của người kể bên ngoài website.

## Lời chào và bộ nhớ demo

15 điểm có video chào dọc. 7 clip dùng ảnh thật, trong đó có cảnh vùng đầm phá và ngọn tháp được nhắc trong chuyện. 8 clip dùng minh họa. [Dựng lại video](video/README.md) · [Tác giả và giấy phép](public/images/credits.html#video-chao)

Mở trực tiếp đường QR trong tab mới sẽ phát lời chào nếu thiết bị cho phép. Sau khi xem hết hoặc bỏ qua, tải lại sẽ giữ nguyên dấu. Nếu khách bật giảm chuyển động, tiết kiệm dữ liệu, dùng mạng 2G hoặc trình duyệt chặn tự phát, khách có thể chạm nút phát. Sau 2,5 giây chờ hình, giao diện trả lại nút phát. Lưu dấu vẫn dùng được ngay.

Khóa `dau-chan-vinh-loc:demo:welcome:v1` nhớ điểm vừa ghé và các đoạn đã xem hết hoặc bỏ qua. Khóa `dau-chan-vinh-loc:demo:journey:v1` giữ dấu cá nhân và số tại điểm. Tiến độ được tính theo tuyến. Bản pilot và nhóm nghiên cứu A/B/C không dùng luồng 5 màn, video hoặc dịch vụ cấp số.

### Hai số trên màn nhận dấu

- **Dấu #01** thuộc hành trình của trình duyệt này. **Bạn là người thứ … lưu dấu tại đây** tính theo lượt lưu thử do cùng máy chủ ghi nhận ở điểm đó. Con số không xác minh danh tính hay hiện diện thực địa.
- Khi khách bấm nhận dấu, trình duyệt gửi ID điểm và mã ngẫu nhiên riêng của dấu tới `POST /api/demo-stamps`. Tải lại hay gửi lại mã đó trả cùng số. Với dấu cũ, bấm **Nhận số tại điểm** để đăng ký. Khi mất mạng, khách giữ dấu cá nhân và có thể thử lại. Ảnh và lời nhắn chỉ xử lý trên máy khách.
- `npm run dev` và `npm run preview` dùng SQLite tại `~/.local/share/dau-chan-vinh-loc/demo-stamps.sqlite`. Đổi thư mục bằng `VINHLOC_DEMO_DATA_DIR`. Làm lại demo chỉ xóa dữ liệu trên trình duyệt. Kiểm thử Playwright chạy riêng ở cổng 4185, dùng thư mục test-results. Bản tĩnh trên Vercel chỉ có dấu cá nhân cho tới khi có API cùng nguồn và kho dữ liệu bền vững.

## Dữ liệu và ảnh

Ứng dụng dùng React, Vite, TypeScript, React Router, Tailwind 4, thành phần shadcn/Radix và Lucide. Bản đồ tải riêng Mapbox GL JS khi cần hiển thị ghim. Leaflet là phương án dự phòng. Story tải khi mở trình soạn. Sửa giao diện dùng chung trong `src/shared/styles`, nghiệp vụ nằm trong `src/features`.

1. Ghi khảo sát vào Excel nội bộ của đội. Giữ bằng chứng, người duyệt và các liên hệ riêng trong hồ sơ nội bộ. Tệp Excel và phiếu chấp thuận do đội quản lý riêng.
2. Chọn đúng catalog. `data/demo/catalog.json` phục vụ bản có nhãn **Chế độ thử**. `data/public-catalog.json` dành cho thí điểm. JSON nguồn ở thư mục gốc là tài liệu biên tập. File công khai chỉ chứa các trường quy định trong `src/shared/lib/catalog-schema.ts`.
3. Giữ nguyên ID khi sửa tên, slug hoặc giờ. Câu chuyện có nguồn và ngày duyệt. Cơ sở có xác nhận công bố. Điền địa chỉ, giờ và liên hệ **riêng** vào `retail` cho nơi bán và `visit` cho nơi đón. Mỗi gợi ý tham chiếu đến cùng ID cơ sở. Đổi giờ hoặc trạng thái ở hồ sơ cơ sở một lần để các điểm liên kết nhận cùng thông tin. Đặt `paused` khi tạm nghỉ. Dùng `null` khi chưa xác minh.
4. Chỉ điền `coordinates` khi đội có vị trí đã kiểm và ngày xác minh. Bản demo có thể dùng `referencePin` kèm nguồn để minh họa. Cờ `nearby: true` dùng cho địa điểm lân cận. Trước khi bật `qrEnabled` trên pilot, kiểm tra vị trí dừng an toàn, sự đồng ý của đơn vị quản lý và ghi `qrApprovedAt`. **Mắm Ri Nguyễn** và **Bé Ngọc** là hai đầu mối cần khảo sát trong tài liệu nguồn.
5. Đặt ảnh được phép công bố trong `public/images`. Ghi chú thích, tác giả, nguồn, giấy phép, ngày duyệt và điểm cắt ảnh trong catalog. Cập nhật trang ghi công cùng các bản ảnh responsive khi thay ảnh. Các tệp trong `public` được phục vụ công khai. [Nguồn ảnh và giấy phép](public/images/credits.html) · [Giấy phép Be Vietnam Pro](public/fonts/OFL.txt)
6. Chạy `npm run validate:data`, `npm run build` rồi rà Preview. Bước kiểm dữ liệu phát hiện trường ngoài schema, ID/slug trùng, quan hệ thiếu, tọa độ sai, thiếu quyền hoặc tệp ảnh. Bước cuối kiểm lại nội dung đã đóng gói trong `dist`.

Bản thử có 61 địa điểm, 37 bài đọc, 12 sản vật, 7 đầu mối minh họa và 19 gợi ý. Mỗi bài và gợi ý đều dẫn tới tư liệu liên quan. Có thể chọn bài lên trang chủ bằng `featuredStoryId` trong catalog. Nhật ký nguồn ghi rõ các phần đọc qua bản lập chỉ mục. [Đối chiếu địa danh](docs/nguon-dia-danh.md) · [Đối chiếu sản vật, cơ sở và 14 gợi ý gốc](docs/nguon-san-vat.md)

Trang `/ban-do` có 35 địa điểm trong xã và 26 điểm lân cận. Chọn nhóm bằng `?loai=nha-nghi` (gồm cả homestay và khách sạn), `?loai=quan-an` hoặc `?loai=nha-hang`. Kết hợp với `&vung=local` để chỉ xem Vinh Lộc. Tìm kiếm chấp nhận chữ không dấu. Ghim có biểu tượng theo loại địa điểm. Nhấn dấu cộng trên cụm ghim để phóng to. Trong 61 điểm có 59 ghim tham khảo, gồm cả 15 điểm QR. Hai điểm chưa có tọa độ riêng vẫn tra được qua danh sách. Với địa danh rộng, `referencePin.approach` ghi rõ mốc như lối rẽ, cổng hoặc bến bằng tiếng Việt và tiếng Anh. Xem [đối chiếu từng mốc](docs/nguon-dia-danh.md#diem-tiep-can). Nút “Mở Google Maps” mở ghim để đối chiếu. Bản thử dùng dữ liệu tĩnh và không đồng bộ giá, giờ hoặc phòng trống.

#### Map V2 trên điện thoại

- **Gần tôi** xin quyền vị trí sau khi người dùng nhấn. Chọn 1, 3 hoặc 5 km để lọc theo khoảng cách đường chim bay. Nút định vị trên bản đồ đưa về vị trí hiện tại, nhấn tiếp để theo dõi và kéo bản đồ để dừng. GPS cần HTTPS hoặc localhost. Với bản thử qua Wi-Fi HTTP, chọn một mốc trong danh sách thay cho GPS.
- **Tìm địa điểm** lọc ngay trên máy. Khi nhập ít nhất 3 ký tự, nhấn Enter hoặc nút quả địa cầu để gửi truy vấn tới [Mapbox Geocoding](https://docs.mapbox.com/api/search/geocoding/). Kết quả chọn làm mốc tạm để tìm quanh địa chỉ đó.
- **Chỉ đường** mở tuyến tới một điểm. **Lộ trình** cho chọn điểm đi, thêm tối đa 24 điểm dừng, đổi thứ tự và chọn ô tô, xe đạp hoặc đi bộ. Chỉ khi nhấn **Xem lộ trình** ứng dụng mới yêu cầu [Mapbox Directions](https://docs.mapbox.com/api/navigation/directions/) với các tọa độ, gồm cả vị trí thiết bị nếu chọn GPS làm điểm đi. Chọn **Các chặng** để đọc hướng dẫn. Đây là bản xem trước. Nếu đường cách ghim trên 50 m, thẻ kết quả hiển thị khoảng cách chênh lệch. Bản demo cho phép thử với ghim tham khảo. Bản pilot chỉ lập tuyến qua điểm đã xác minh có tọa độ.
- Hành trình lưu mã điểm theo thứ tự trong localStorage và được xóa khi làm lại demo. Ứng dụng không ghi tọa độ GPS hay kết quả tra địa chỉ vào hành trình. Lượt tải bản đồ và yêu cầu dịch vụ có thể tính vào hạn mức Mapbox.

Hồ sơ ăn uống và lưu trú của bản thử nằm trong `places[].venue`. Cập nhật ngày tra cứu `checkedOn`, giữ URL gốc cho từng giá, điểm đánh giá và số điện thoại. Giữ nguyên đơn vị giá và thang điểm 5 hoặc 10. Bỏ trường thiếu dữ liệu.

- Chọn ảnh đúng cơ sở cho `image` và `venue.gallery`, có mô tả, tác giả, nguồn và điều kiện sử dụng. Giữ `venue.photos` làm liên kết tới album gốc. Không dùng lại ảnh từ hồ sơ khác. Chạy `npm run validate:data` sau khi cập nhật.
- `venue.preview` chứa liên kết để xem đối chiếu trong demo trên máy và Wi-Fi nội bộ. Ảnh tải trực tiếp từ nguồn, có thể chậm hoặc hết hiệu lực. Với ảnh đóng góp trên Google Maps, ghi đúng tác giả và URL riêng của từng ảnh trong `images[].author` và `images[].source`. Mã cơ sở phải trùng với mã trong `preview.source`. Không dùng khóa Google API. Bản demo trên tên miền công khai ẩn các ảnh này. `venue.facebookAlbum` dùng trình nhúng bài đăng của Facebook. Kiểm tra quyền sử dụng riêng trước khi phát hành. Pilot loại toàn bộ hồ sơ tham khảo và tài nguyên ảnh cơ sở.
- Với hồ sơ chưa có ảnh hoặc khi album Google Maps tải được dưới hai ảnh, mở trang chi tiết trên máy hoặc trong mạng nội bộ và chọn **Thêm ảnh tại đây**. Chọn tối đa 10 ảnh JPG, PNG, WebP, mỗi ảnh tối đa 12 MB. Ảnh lưu bằng IndexedDB theo mã cơ sở, trên đúng trình duyệt và địa chỉ web đang dùng. Chọn **Xóa ảnh đã thêm** để xóa nhóm ảnh của mình ở cơ sở đó. Nếu muốn chia sẻ cho các máy khác, duyệt ảnh và đưa vào catalog.

[Phạm vi đối chiếu từng cơ sở](docs/nguon-dia-danh.md#an-nghi)

Trang chủ mở bằng ảnh cửa biển Tư Hiền của Khoitran1957. Khách có thể vuốt, bấm ảnh thu nhỏ hoặc dùng phím mũi tên để xem Biển Hàm Rồng, Chùa Thánh Duyên và Núi Túy Vân. Tên địa danh trên ảnh mở trang của điểm đó. Ảnh thuyền của HaiLit (chụp 23/12/2024, công bố 10/07/2026) nằm ở mục **Theo dấu nghề biển**. Hình quầy mắm trong sổ tay là ảnh tư liệu chợ Đông Ba, Huế, chụp năm 2011. Các bài báo có ngày đăng nằm ở mục đọc thêm. [Ghi công và ảnh gốc](public/images/credits.html)

Video nền của chuyên trang tuyến dài 8 giây, không tiếng, kích thước khoảng 613 kB. Chuyển động được dựng từ ảnh cầu Tư Hiền do HaiLit chụp. Trang giữ ảnh tĩnh khi bật giảm chuyển động hoặc trình duyệt báo tiết kiệm dữ liệu. Ảnh tư liệu địa phương và giấy phép được ghi ở trang nguồn. Bản pilot hiện có bốn địa danh giới thiệu. Quyền đặt mã, vị trí ghim, địa chỉ bán và lịch đón khách còn chờ đội xác minh.

## Chế độ chạy và nghiên cứu

Tạo `.env.local` từ `.env.example` khi muốn chỉnh cấu hình. Mỗi thay đổi cần khởi động lại Vite hoặc build lại trước khi lên Preview. Mọi biến bắt đầu bằng `VITE_` đều công khai.

| Cấu hình | Giá trị và tác dụng |
|---|---|
| `VITE_APP_MODE` | Mặc định `demo`. Chọn `pilot` để dùng catalog thực địa. |
| `VITE_EXPERIENCE_VARIANT` | Để trống cho trải nghiệm đầy đủ. Chỉ đặt `A`, `B` hoặc `C` cho bản nghiên cứu có tổ chức. |
| `VITE_RESEARCH_PHASE` | Mặc định `during`. `after` mở các thao tác sau phép đo. |
| `VITE_DEMO_ORIGIN` | Địa chỉ mở được trên điện thoại, dùng tạo mã khi trình chiếu từ localhost. Mở bằng IP Wi-Fi hoặc tên miền Preview sẽ dùng chính địa chỉ đang mở. |
| `VITE_SITE_URL` | Địa chỉ HTTPS chính thức cho link chia sẻ, ví dụ trên `.env.example` cần được thay bằng tên miền của đội. |
| `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` | Token công khai `pk.` trong `.env.local` hoặc môi trường build, dùng [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/), Geocoding và Directions. Nên giới hạn theo domain. Khi thiếu WebGL hoặc lỗi bản đồ vector, ứng dụng thử Leaflet với nền Mapbox, sau đó OpenStreetMap. Nếu thiếu token, ứng dụng dùng OpenStreetMap và không tra địa chỉ hoặc tính đường qua Mapbox. Nếu vẫn lỗi, danh sách tiếp tục hoạt động. |
| `VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION` | Nguồn tile tùy chọn và ghi công đi kèm. Nếu đặt URL này, ứng dụng ưu tiên nguồn đó trước Mapbox. |

Trong thời gian đo, **A** có thông tin điểm, câu chuyện và danh sách hộ. **B** thêm dấu và tiến độ. **C** thêm gợi ý theo điểm và mục đích. Web thông thường cho tạo Story ngay sau khi nhận dấu. Trong nghiên cứu, người tổ chức mở lại `/q/cua-bien-tu-hien?phase=after` trên **cùng host, cùng tab** sau khi kết thúc thời gian đo. Tham số được gỡ khỏi URL và giai đoạn được giữ trong phiên. Biến thể A lúc này có thể nhận dấu để thử Story. Dùng `?phase=during` và một hồ sơ trình duyệt mới trước nhóm tiếp theo. Các biến thể và hai chế độ dữ liệu dùng khóa hành trình riêng.

Theo kế hoạch được trường duyệt, ghi một dòng Excel cho mỗi nhóm gồm mã ẩn danh, địa điểm, ngày/khung giờ, biến thể, nhiệm vụ, thời gian, kết quả và điều kiện thử. Với B/C, ghi số nhóm tìm đúng hộ trong 180 giây trên tổng số nhóm được giao việc. Với A/B, ghi số nhóm chủ động mở chuyện trong 120 giây. Ghi riêng thao tác chỉ đường, hỏi lịch, xác nhận ghé và xác nhận mua tại hộ. Giữ cả ca bỏ cuộc, mất mạng và thiếu quan sát. Khi chưa thử với khách, kết quả là **Chưa có dữ liệu**.

## Kiểm tra và đưa lên Preview

```sh
npm run validate:data
npm run typecheck
npm run lint
npm run test:coverage
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

Bộ E2E chạy trên bản demo có đầy đủ tính năng. Để rà dữ liệu thí điểm riêng, dùng `VITE_APP_MODE=pilot npm run build`. Chạy lại `npm run build` với cấu hình demo để kiểm tra E2E. Để mở trên điện thoại cùng Wi-Fi với máy phát triển, chạy `npm run preview -- --host 0.0.0.0` rồi mở địa chỉ Network được in ra; đường dẫn lưu ảnh luôn dùng được khi thiết bị cho phép tải tệp. Web Share phụ thuộc hỗ trợ tệp và ngữ cảnh bảo mật trên trình duyệt.

Vercel dùng một project của đội, preset **Vite**, root là thư mục này, lệnh build `npm run build`, output `dist`. Vercel áp quy tắc SPA trong `vercel.json` cho các đường `/q/…` và `/diem/…`. Chọn môi trường trước khi build. Trên Preview, kiểm tra ảnh, CSS, JS, refresh QR và luồng Story. Khi có tên miền HTTPS ổn định và quyền đặt bảng, tạo QR trỏ tới `https://<ten-mien>/q/<slug>`, in tên điểm cạnh mã, chừa lề trắng và thử bằng hai điện thoại thực địa.

[Đặc tả sản phẩm](Dau-chan-Vinh-Loc-Dac-ta-trien-khai.md) · [Kết quả và ảnh nghiệm thu](docs/kiem-thu/README.md)
