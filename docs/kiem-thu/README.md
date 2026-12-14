# Nghiệm thu bản demo

## Bảng kỷ niệm mẫu

[Video 21 giây](ky-niem/album-mau.mp4) · [Chồng bưu thiếp](ky-niem/chong-buu-thiep.png) · [Bảng 36 người tại Tư Hiền](ky-niem/bang-ky-niem.png) · [Lời nhắn](ky-niem/loi-nhan.png) · [Thẻ minh hoạ](ky-niem/the-minh-hoa.png)

Từ **Những người từng ghé**, chọn **Xem tất cả** để xem các thẻ. Chọn một bài ở cuối bảng rồi dùng Back để kiểm tra vị trí cuộn và tiêu điểm. Quay lại lần nữa để xem bài đã chọn ở màn QR. Có thể mở cùng bảng từ trang địa điểm khi chưa nhận dấu.

Cả 426 thẻ ở 15 điểm là dữ liệu mẫu song ngữ. Tên, ngày, chân dung minh họa và lời kể là hư cấu. Hình ảnh thực tế ghi nguồn trong trình xem. Video và ảnh chụp dùng WebKit mô phỏng điện thoại 390 × 844 và bộ đếm thử tách riêng.

## Nghe Huế kể và xem kỷ niệm trước khi mở rộng album

[Video 44 giây trên WebKit 390 × 844](ky-niem/nghe-hue-ke.mp4) · [Mã QR Tư Hiền](ky-niem/qr-tu-hien.png) · [Bảng QR](ky-niem/bang-qr.png) · [Nghe tiếng Việt](../../src/features/guide/audio/p01-vi.mp3) · [Nghe tiếng Anh](../../src/features/guide/audio/p01-en.mp3)

[Chào mừng](ky-niem/01-chao.png) → [Nhận số](ky-niem/02-nhan-so.png) → [Nghe Huế kể](ky-niem/03-nghe.png) → [Kỷ niệm mẫu](ky-niem/04-ky-niem.png) → [Món ăn](ky-niem/05-mon-an.png) → [Đi tiếp](ky-niem/06-di-tiep.png)

[Bản chữ](ky-niem/ban-chu.png) · [Ảnh toàn màn hình](ky-niem/xem-anh.png) · [Tạo Story từ album](ky-niem/story.png)

Đã giải mã ảnh QR và mở đường dẫn qua IP mạng nội bộ. WebKit mô phỏng iPhone đã phát thử 30 tệp tại 15 điểm, mỗi lần chỉ tải bản đã chọn sau khi bấm nghe. Trên Chromium mô phỏng cảm ứng, vuốt dọc sang màn kỷ niệm dừng âm thanh, vuốt ngang đổi ảnh và vuốt xuống ở vùng ảnh lớn đóng trình xem. Sau khi đóng, tiêu điểm trở về đúng ảnh. Đã thử xuất Story JPEG 1080 × 1920.

Video quay trên bản dựng dùng bộ đếm kiểm thử riêng. Playwright ghi hình không tiếng nên video được ghép lại với đoạn thuyết minh Việt theo thời điểm phát và dừng. Bài đăng, tên khách và ngày ghé là dữ liệu mẫu. Ảnh thật có ghi nguồn, một số ảnh chỉ minh họa vùng lân cận. Cần thử thêm bằng camera và loa điện thoại thật, duyệt cách đọc địa danh trước khi phát hành.

## Quét QR tại điểm trên điện thoại

[Video 26 giây trên WebKit 390 × 844](qr-du-khach/luot-quet.mp4) · [Bảng trình chiếu](qr-du-khach/bang-qr.png)

Đã giải mã PNG, kiểm tra URL qua Wi-Fi nội bộ và phát thử lời chào trong WebKit. Video nhận số dùng cơ sở dữ liệu kiểm thử tách riêng. Số 35 là lượt lưu thử ở Tư Hiền. Địa chỉ trên ảnh chụp bảng chỉ hữu dụng khi máy chủ còn chạy ở cùng IP. Mở lại `/demo-qr` để lấy mã theo mạng đang dùng. Chưa thử bằng camera điện thoại thật.

[Chào mừng](qr-du-khach/01-chao.png) → [Số tại điểm](qr-du-khach/02-nhan-so.png) → [Chuyện tại điểm](qr-du-khach/03-cau-chuyen.png) → [Món ăn](qr-du-khach/04-mon-an.png) → [Đi tiếp](qr-du-khach/05-di-tiep.png) · [Tạo ảnh](qr-du-khach/06-anh.png)

## Năm tuyến khám phá

[Video 36 giây trên Chromium 390 × 844](nam-tuyen/demo.mp4) đi từ tuyến Tư Hiền qua màn nhận dấu, tạo Story và xem tôm chua, rồi chuyển sang Mỹ Lợi bằng tiếng Anh. Video mở QR trên cùng thiết bị. Playwright đã giải mã PNG để kiểm tra URL trên một phiên trình duyệt trống. Chưa thử quét bảng in tại điểm.

| Luồng | Tư liệu |
|---|---|
| Chọn tuyến | [Năm tuyến](nam-tuyen/nam-tuyen.png) · [Trang chủ](nam-tuyen/trang-chu.png) · [Chọn trên điện thoại](nam-tuyen/chon-tuyen.png) |
| Xem tuyến | [Mỹ Lợi trên desktop](nam-tuyen/my-loi.png) · [Chế độ tối 360 px](nam-tuyen/toi.png) · [Tablet](nam-tuyen/tablet.png) · [Tuyến biển](nam-tuyen/tuyen-bien.png) · [Bản đồ thật](nam-tuyen/ban-do.png) |
| QR và dấu | [Bộ mã](nam-tuyen/bo-ma.png) · [Video chào trong trang](nam-tuyen/chao-tu-hien.png) · [Đọc câu chuyện](nam-tuyen/chuyen-tu-hien.png) · [Dấu đầu tiên](nam-tuyen/dau-01.png) |
| Story và đặc sản | [Trình soạn](nam-tuyen/story.png) · [Ảnh JPEG 1080 × 1920](nam-tuyen/tu-hien-story.jpg) · [Đặc sản](nam-tuyen/dac-san.png) · [Tôm chua](nam-tuyen/tom-chua.png) |
| Đổi tuyến | [Hành trình](nam-tuyen/hanh-trinh.png) · [Chợ Mỹ Lợi bằng tiếng Anh](nam-tuyen/my-loi-en.png) · [Dấu thứ hai](nam-tuyen/dau-02.png) |

Bộ ảnh dùng chế độ thử. Story dùng ảnh Cầu Tư Hiền của HaiLit. Ba tranh về Thủy Tú, Mỹ Lợi và Giang Hải là minh họa. Tư liệu này phục vụ kiểm tra giao diện và thao tác. Kết quả khảo sát thực tế ghi riêng trong [bộ phiếu nghiên cứu](../nghien-cuu/README.md).

## Tư liệu của bản ba điểm trước khi nâng cấp

[Xem bản ghi thao tác từ trang chủ đến đủ ba dấu](walkthrough.mp4). Bản ghi dùng Chromium 390 × 844, mở QR trên cùng thiết bị, thử ảnh mẫu Cầu Tư Hiền của HaiLit và tải Story. Các ca tự động kiểm tra riêng nội dung ba mã QR bằng cách giải mã tệp PNG.

Các ảnh bên dưới được chụp từ bản build đang chạy bằng Chromium và WebKit mô phỏng iPhone. Dữ liệu và dấu trong ảnh thuộc **Chế độ thử**. Ảnh dùng để thử công cụ Story là ảnh cửa biển của Khoitran1957. Bản xem trước đã cắt dọc và thêm tem cùng lời nhắn. [Ghi công và giấy phép ảnh](../../public/images/credits.html)

| Màn hình | Ảnh chụp |
|---|---|
| Trang chủ toàn vùng | [Desktop 1440 × 900](home-1440.png) · [Tablet 768 × 1024](home-768.png) · [Mobile 390 × 844](home-390.png) · [Mobile chế độ tối](home-390-toi.png) · [Màn hình nhỏ](home-320.png) · [Toàn trang](home-complet.png) |
| Bộ mã cho người trình chiếu | [Desktop](bo-qr-desktop.png) · [Điện thoại](bo-qr-mobile.png) · [Mã PNG Tư Hiền](ma-qr-tu-hien.png) |
| Màn chào lần đầu | [Tư Hiền](chao-cua-bien-tu-hien-mobile.png) · [Hàm Rồng](chao-bien-ham-rong-mobile.png) · [Minh họa Đình Đôi](chao-dinh-diem-truong-mobile.png) |
| Màn chào trên máy tính | [Tư Hiền](chao-cua-bien-tu-hien-desktop.png) · [Hàm Rồng](chao-bien-ham-rong-desktop.png) · [Diêm Trường](chao-dinh-diem-truong-desktop.png) |
| Nhận dấu sau màn chào | [360 × 800](qr-360.png) · [390 × 844](qr-390.png) |
| Sau khi nhận dấu | [Dấu đầu tiên và các lối đi tiếp](qr-da-luu.png) · [Trở lại trang chủ](home-tiep-tuc.png) · [Hành trình cá nhân](hanh-trinh.png) · [Đủ ba dấu trên điện thoại](hoan-tat-mobile.png) |
| Story | [Trình soạn sau khi chọn ảnh và nhập lời nhắn](story.png) |
| Khám phá | [Bản đồ và danh sách điểm](ban-do.png) · [Trang Cửa biển Tư Hiền](diem-tu-hien.png) · [Trang điểm trên điện thoại](diem-tu-hien-mobile.png) · [Nhánh đặc sản trên điện thoại](dac-san.png) · [Hồ sơ tôm chua](tom-chua-mobile.png) |

## Bản đồ và dịch vụ

[Toàn vùng trên điện thoại](ban-do-mobile.png) · [Lọc chỗ nghỉ](ban-do-nha-nghi.png) · [Quán ăn trong xã](ban-do-quan-an.png) · [Giá phòng và điểm đánh giá của Nguyệt Ánh](nha-nghi-nguyet-anh.png)

Các ảnh chụp bản đồ dùng nền Mapbox thật. Chromium ở 1440 × 900, 320 × 640 và WebKit ở 390 × 844 đã nhận phản hồi HTTP 200 từ máy chủ ảnh bản đồ. Các ca tự động trong `e2e/map.spec.ts` dùng ảnh giả lập để kiểm tra độc lập thao tác lọc, mở ghim, chuyển nguồn khi bị từ chối và tiếp tục bằng danh sách khi cả hai nguồn gặp lỗi.

### Hồ sơ ăn uống và lưu trú

[Homestay Thủy Tú trên máy tính](homestay-thuy-tu-desktop.png) · [Điện thoại](homestay-thuy-tu-mobile.png) · [Ảnh toàn màn hình khi xoay ngang](anh-co-so-ngang.png) · [Hoa Sen Quán](hoa-sen-quan.png) · [Quán Én Nem Lụi](quan-en-nem-lui.png)

[Khách sạn Lộc Bình](loc-binh-desktop.png) · [Nhà hàng Bé Thân](be-than-mobile.png) · [Bánh canh cá lóc Hường Nam](huong-nam-mobile.png)

Đã mở 28 hồ sơ trên Chromium 1440 × 900 và WebKit 390 × 844. Mỗi trình duyệt giải mã được 99 ảnh trong 23 album. Cả hai trình duyệt đều tải được bài đăng của Nhà nghỉ Family qua khung nhúng Facebook. Khi chặn nguồn Google Maps, trang vẫn cho phép bổ sung ảnh trên máy và hiển thị lại sau khi tải lại. Kiểm tra liên kết từng trường khớp catalog, không tràn ngang, vuốt toàn màn hình, thêm ảnh trên thiết bị, tải lại, tách album và xóa ảnh. Chưa gọi xác nhận với cơ sở. [Bảng đối chiếu từng cơ sở](../nguon-dia-danh.md#an-nghi)

## Kết quả cập nhật ngày 13/12/2026

| Kiểm tra | Kết quả |
|---|---|
| Catalog, TypeScript, ESLint và build | Đạt. Bản demo tạo được `dist`, không phát hiện dữ liệu staging trong bản dựng. |
| Vitest | 245 ca đạt. Coverage đạt 96,93% theo dòng và 89,61% theo nhánh. |
| Playwright | 70 ca đạt trên Chromium và WebKit, gồm mở album, kiểm tra nguồn, lọc cơ sở, mở cụm ghim, dự phòng khi lỗi bản đồ, chọn điểm qua ảnh, giải mã ba PNG, tải Story và nhận đủ ba dấu qua host Wi-Fi. |
| Biến thể nghiên cứu và pilot | 4 bản build được mở trên 2 engine, cả 8 lượt đạt. |

## Màu sắc và tương tác

Ảnh địa phương giữ màu tự nhiên. Bản thử dùng xanh lam cho thao tác chính và vàng cho dấu đã nhận. Toàn trang dùng phông hệ thống, với Be Vietnam Pro dự phòng. Nút **Xem bản đồ** được nhấn mạnh hơn **Mở bộ mã QR**. Thanh điều hướng dưới dùng nền mờ. Bộ chọn ảnh trên điện thoại đặt trực tiếp lên ảnh bìa. Khi hệ thống yêu cầu giảm độ trong suốt, các nút trên ảnh dùng nền đặc.

Đã đối chiếu [Apple Design Skill của dickwu](https://github.com/dickwu/apple-design-skill) ở các mục `buttons.md › Style`, `typography.md › Conveying hierarchy`, `materials.md › Liquid Glass`, `dark-mode.md › Best practices`, `motion.md › Providing feedback` và `accessibility.md › Mobility`. Kiểm tra cỡ chữ 200% trên màn hình hẹp bao gồm tiêu đề trang chủ, vùng chạm 44 × 44 px của thanh dưới và khoảng cách giữa tem với nút chọn ảnh Story.

Độ tương phản tính từ [bảng màu](../../src/shared/styles/tokens.css) bằng hàm `contrastRatio` của skill. Các số dưới đây là tỷ lệ so với 1, với ngưỡng kiểm tra 4,5. Nền mờ được tính trong trường hợp bất lợi nhất, trên đen ở chế độ sáng và trên trắng ở chế độ tối.

| Chữ và nền | Sáng | Tối |
|---|---:|---:|
| Chữ chính trên nền trang | 16,83 | 19,29 |
| Chữ phụ trên nền trang | 6,63 | 10,86 |
| Chữ chính trên bảng chi tiết | 16,83 | 15,63 |
| Chữ phụ trên bảng chi tiết | 6,63 | 8,80 |
| Gợi ý nhập liệu trên nền xám | 5,94 | 7,50 |
| Chữ trắng trên nút chính | 4,70 | 4,70 |
| Chữ trắng khi trỏ vào nút chính | 5,58 | 5,58 |
| Liên kết trên nền bảng chi tiết | 5,57 | 8,24 |
| Liên kết trên nền xám | 4,99 | 7,02 |
| Liên kết trên nền nhấn | 4,96 | 7,03 |
| Chữ phụ trên thanh điều hướng mờ | 4,57 | 5,71 |
| Tab đang chọn | 4,95 | 7,03 |
| Thông báo lỗi trên bảng chi tiết | 6,47 | 9,38 |
| Số dấu trên tem vàng | 10,66 | 10,66 |

Kiểm tra riêng vùng chữ trắng trên bốn ảnh bìa bằng cách so sánh hai ảnh chụp Chromium khi hiện và ẩn chữ. Tỷ lệ thấp nhất ghi nhận ở tiêu đề là 4,71 trên các khung 320, 390, 768 và 1440 px cùng khung 390 px tăng cỡ chữ lên 200%. Đo lại khi thay ảnh hoặc thay điểm cắt.

## Kiểm tra hành trình

- Chạy bộ QR trên địa chỉ Wi-Fi, giải mã từng PNG bằng jsQR, mở chính URL đã giải mã, chọn ảnh mẫu Cầu Tư Hiền và tải tệp JPEG. Bản PNG đính kèm dùng địa chỉ Wi-Fi của buổi kiểm tra. Khi đổi mạng, mở bộ QR để tạo mã mới.
- Trên trang chủ, dùng bàn phím chuyển từ Cửa biển Tư Hiền sang Biển Hàm Rồng và Chùa Thánh Duyên. Cuộn đến ảnh cuối và kiểm tra liên kết Núi Túy Vân. Từ QR bấm logo để trở lại trang chủ. Chuyên trang tuyến vẫn có đường dẫn riêng.
- Kiểm phát tự động, tạm dừng, phát lại, bỏ qua, mạng chậm, video lỗi và chế độ tiết kiệm dữ liệu. Kiểm tra hủy và xác nhận làm lại, kể cả khi Story đang mở ở tab khác.
- Mở và tải lại QR trước khi nhấn, giữ số sau khi nhận dấu, cấp số kế tiếp, tiến độ và tách hành trình khi đổi trình duyệt.
- Thử QR chưa bật, slug sai, storage bị chặn hoặc hỏng. Khi ảnh lỗi hay chậm, khách vẫn chuyển trang, đọc nội dung và nhận dấu. Tình huống tile lỗi được kiểm bằng bản dữ liệu thử trong test.
- Chọn ảnh, nhập lời nhắn tiếng Việt, kiểm MIME và kích thước JPEG 1080 × 1920. Kiểm thao tác Back, focus, trình duyệt thiếu chia sẻ tệp và xử lý tệp lỗi.
- Kiểm bàn phím, Escape trong menu, chế độ giảm chuyển động, mô phỏng phóng to 200% và tràn ngang. Axe rà các màn trong luồng theo bộ quy tắc WCAG A/AA. Lần quét này chỉ bao gồm các quy tắc có thể tự động hóa.
- Build riêng A, B, C và pilot rồi mở bằng Chromium và WebKit. Trong khi đo, A giữ hành trình trống, B có dấu, C có thêm gợi ý tại điểm. Mở lại QR với `?phase=after` trong cùng tab mở Story, giữ số dấu và gỡ tham số khỏi URL. Pilot hiện tắt nhận dấu và trả danh sách trống với các gợi ý minh họa.
- Cấu hình Vercel, catalog và điều kiện phát hành nằm trong [hướng dẫn dự án](../../README.md). Chưa triển khai vào tài khoản Vercel. Kiểm tra di động dùng WebKit mô phỏng iPhone. Việc quét bằng camera điện thoại thật và xác nhận ngoài thực địa còn chờ đội thực hiện.

## Tái lập

```sh
npm run lint
npm run test:coverage -- --maxWorkers=3
npm run build
npx playwright install chromium webkit
CAPTURE_SCREENS=1 npm run test:e2e
```

Chạy bằng cấu hình demo thông thường. Playwright tự mở bản Preview nếu cổng 4173 đang trống. Biến `CAPTURE_SCREENS` cập nhật ảnh chụp trong thư mục này. Để kiểm tra qua Wi-Fi và tạo lại minh chứng từ trình giải mã QR, mở trước Vite Preview với `--host 0.0.0.0 --port 4173` và đặt `QR_E2E_ORIGIN` bằng địa chỉ Network mà máy in ra (gồm cổng, không có dấu gạch chéo cuối). Nếu bỏ biến này, ca giải mã PNG chạy qua hostname dành cho kiểm thử.
