# mây — Web app ảo thuật “Lời tiên đoán”

Web app chạy bằng HTML, CSS, JavaScript thuần (không cần máy chủ), có giao diện mạng xã hội riêng mang tên **mây**, hoạt động ngoại tuyến dưới dạng PWA.

## 1. Bảng mã lá bài (`số-chất`)

| Phần | Giá trị |
| :--- | :--- |
| **Số** | `1` = A, `2`–`10` giữ nguyên, `11` = J, `12` = Q, `13` = K |
| **Chất** | `1` = bích (♠), `2` = tép (♣), `3` = rô (♦), `4` = cơ (♥) |

Ví dụ: `12-3` là **Q rô**, `1-1` là **A bích**.

## 2. Bản đồ vùng chạm ẩn (trên màn hình chờ)

Các vùng chạm được tính trên toàn bộ màn hình điện thoại, trang vẫn cuộn thật để bạn giả vờ lướt xem bài viết.

### Chạm lần 1 — Chọn số (lưới 3 cột × 5 hàng)

```text
+-----+-----+-----+
|  A  |  2  |  3  |   Hàng 1
+-----+-----+-----+
|  4  |  5  |  6  |   Hàng 2
+-----+-----+-----+
|  7  |  8  |  9  |   Hàng 3
+-----+-----+-----+
| 10  |  J  |  Q  |   Hàng 4
+-----+-----+-----+
|  K  |  —  |  —  |   Hàng 5 (2 ô trống bị bỏ qua)
+-----+-----+-----+
```

### Chạm lần 2 — Chọn chất (chia 4 góc)

```text
+--------+--------+
| 1 bích | 2 tép  |
|   ♠    |   ♣    |
+--------+--------+
| 3 rô   | 4 cơ   |
|   ♦    |   ♥    |
+--------+--------+
```

- **Thao tác hợp lệ**: chạm nhanh (dưới 0.45 giây, không kéo quá 10px). Cuộn trang sẽ tự hủy chạm.
- **Nhập lại ở màn hình chờ**: **nhấn giữ khoảng 0.7 giây** ở bất kỳ đâu trên màn hình chờ để xóa số đã chọn (máy rung nhẹ nếu bật `haptics`).
- **Thoát khỏi bài đăng về màn hình chờ**: **nhấn giữ 1 giây chỉ trên thanh tiêu đề trên cùng** (`Bài viết`). Nhấn giữ ở ảnh bài đăng hoặc nơi khác sẽ không có tác dụng.

## 3. Luồng diễn

1. Mở sẵn **mây** ở màn hình chờ (từ biểu tượng trên màn hình chính).
2. Khán giả nói một lá bài bất kỳ.
3. Chạm hai lần theo bản đồ trên trong khi giả vờ lướt tìm bài viết.
4. Sau 0.25 giây, bài đăng đúng lá bài đó hiện ra kèm ngày cũ. Đưa máy cho khán giả kéo xem.
5. Kết thúc tiết mục, nhận lại máy và nhấn giữ thanh tiêu đề trên cùng 1 giây để quay về màn hình chờ.

> Lưu ý: mọi biểu tượng và nút trên trang bài đăng đều vô hiệu, ảnh bài đăng vẽ bằng CSS `background-image` nên khán giả nhấn giữ hay bấm lung tung không lộ tên file.

## 4. Luyện tập với chế độ huấn luyện (`?train=1`)

Mở thêm `?train=1` vào cuối địa chỉ, ví dụ:

```text
https://ten-mien-cua-ban/?train=1
```

Chế độ này hiển thị:
- Lưới mờ chỉ rõ vị trí 13 số và 4 chất.
- Đề bài ngẫu nhiên ở đầu màn hình (ví dụ: `Hãy nhập: 7 cơ`), chấm điểm `đúng/tổng`.
- Không chuyển sang màn hình bài đăng khi luyện tập.

Khi diễn thật, mở địa chỉ bình thường (không có `?train=1`) sẽ không có bất kỳ gợi ý trực quan nào.

## 5. Tùy chỉnh nội dung & thay ảnh bài

Mọi nội dung chỉnh trong [config.js](config.js):
- `displayName`, `username`, `bio`, `stats`: thông tin trang cá nhân.
- `postDate`: ngày đăng mặc định (định dạng `YYYY-MM-DD`).
- `dates`: ghi đè ngày riêng cho từng lá bài nếu muốn, ví dụ `{ '12-3': '2019-11-04' }`.
- `likes`, `commentsCount`, `caption`, `comments`: nội dung bài đăng.
- `haptics`: `true` / `false` để bật hoặc tắt rung phản hồi.
- **Thay bằng ảnh chụp thật**:
  1. Đặt 52 ảnh tên từ `1-1.jpg` đến `13-4.jpg` vào thư mục `cards/`.
  2. Đổi `cardPath` trong `config.js` thành: `cardPath: (code) => \`cards/${code}.jpg\``.
  3. Cập nhật đuôi file tương ứng trong `sw.js` (`cards/${r}-${s}.jpg`).
  4. Tăng số phiên bản `CACHE` trong `sw.js` (ví dụ `loi-tien-doan-v2`) để máy tải lại bộ nhớ đệm.

## 6. Triển khai & cài đặt ngoại tuyến (PWA)

Service Worker và tính năng cài ứng dụng **bắt buộc cần HTTPS**. Địa chỉ nội bộ `http://192.168.x.x` sẽ không cài đặt và chạy ngoại tuyến đúng cách.

Bạn có thể đưa thư mục dự án lên miễn phí bằng:
- **GitHub Pages** (push lên repo → Settings → Pages → chọn branch `main`, root `/`).
- **Netlify Drop** (kéo thả cả thư mục lên https://app.netlify.com/drop).

### Cài trên điện thoại
- **iPhone (Safari)**: mở URL HTTPS → nhấn **Chia sẻ** → **Thêm vào Màn hình chính**.
- **Android (Chrome)**: mở URL HTTPS → nhấn menu `⋮` → **Cài đặt ứng dụng**.

### Kiểm tra ngoại tuyến
1. Mở app từ màn hình chính **1 lần khi có mạng** để bộ nhớ đệm tải đủ 52 lá bài.
2. Đóng hẳn app, bật **Chế độ máy bay**.
3. Mở lại app và thử nhập một vài lá bài để chắc chắn mọi thứ hoạt động mượt.

Sau mỗi lần sửa code hoặc thay ảnh, nhớ tăng phiên bản `const CACHE = 'loi-tien-doan-v2'` trong `sw.js` rồi mở lại app khi có mạng.

## 7. Kiểm tra kỹ thuật (cho lập trình viên)

```bash
npm run gen   # Tạo lại 52 ảnh SVG lá bài và icon PNG/SVG
npm test      # Kiểm tra bản đồ vùng chạm, 52 mã, SVG, SW và manifest
npm run serve # Chạy thử cục bộ tại http://localhost:8080
```

> Phương án dự phòng diễn trực tiếp trên Instagram thật (lưu trữ 52 bài và bỏ lưu trữ thủ công) nằm ngoài phạm vi web app này.
