# Đoạn chào ở màn QR

Mã Remotion chạy riêng trong thư mục này. Trang web chỉ dùng MP4 và ảnh chờ WebP ở `src/features/welcome/media`. Cần Node.js, npm, FFmpeg (có ffprobe) và cwebp để dựng lại.

```sh
cd video
npm ci
npm run render
npm run render -- --verify
```

Dùng `npm run render -- p01` để dựng lại riêng Tư Hiền. Có thể đặt biến môi trường `CHROME` trỏ đến tệp thực thi Chrome có sẵn. Remotion dựng ba phim p01, p02 và p05.

Để dựng 12 phim còn lại bằng Canvas và FFmpeg có libx264, cài các gói npm của thư mục gốc và Chromium của Playwright. Từ thư mục gốc chạy `node video/render-routes.mjs` hoặc chọn từng điểm bằng `node video/render-routes.mjs p10 p15`. Mỗi lần dựng sẽ thay thế MP4 cùng ảnh chờ tương ứng. Lệnh kiểm tra `npm run render -- --verify` trong thư mục video chỉ đọc và giải mã các phim của mọi điểm đã bật QR trong catalog demo.

Mỗi đoạn có 180 khung hình dọc 720 × 1280 ở 30 fps, mã hóa H.264, không âm thanh, dưới 2 MB. Ảnh chờ lấy từ khung hình đầu tiên đã mã hóa. Lời chào và nút điều khiển do giao diện web hiển thị.

- `p01` hòa hai ảnh của HaiLit (CC0).
- `p02`, `p03`, `p09`, `p23` dùng ảnh của Minhkknd. Khi phân phối lại, giữ ghi công tác giả, nêu thay đổi và kèm giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) cho cả video và ảnh chờ.
- `p06` và `p07` dùng ảnh vùng đầm phá của Jean-Pierre Dalbéra và Loi Nguyen Duc từ Flickr, theo [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Giữ chú thích địa danh của ảnh khi phát.
- `p05` minh họa Đình Đôi bằng SVG. Giữ nhãn “Minh họa” khi hiển thị.
- Các phim còn lại dùng tranh từ `TourArt.tsx` với chuyển động từng lớp và chi tiết vẽ riêng. Giữ nhãn “Minh họa”. Nếu đổi thứ tự lớp trong SVG, kiểm tra lại các nhóm trong `render-routes.mjs`.

Xem [nguồn và ghi công](../public/images/credits.html#video-chao). Nếu thay tư liệu, cập nhật phần này trước khi phát hành.
