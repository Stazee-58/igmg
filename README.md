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

> Phương án dự phòng diễn trực tiếp trên Instagram thật (lưu trữ 52 bài và bỏ lưu trữ thủ công) nằm ở mục dưới đây.

## 8. Chế độ giao diện giả lập Instagram (`mode: 'fake'`, mặc định)

Khi `config.js` đặt `mode: 'fake'`, web app hiển thị giao diện mô phỏng trang cá nhân và bài đăng kiểu Instagram ngay trong PWA để **tùy chỉnh ngày đăng cũ tự do** (không dùng Instagram thật).

> **Lưu ý**: Màn hình này chỉ mô phỏng bố cục, màu sắc và kiểu chữ (không gắn logo Instagram hay tài nguyên của Meta). Chỉ dùng cho mục đích biểu diễn ảo thuật.

### Luồng diễn
1. Mở app ở màn hình chờ (trang cá nhân giả lập).
2. Khán giả chọn lá bài bất kỳ.
3. Chạm ẩn 2 lần (lưới 3×5 chọn số, 4 góc chọn chất — **bản đồ giữ nguyên như mục 2**).
4. Sau 0,25 giây, bài đăng đúng lá bài hiện ra kèm ngày cũ đã cài sẵn (cùng một bài tiếp theo bên dưới để khán giả cuộn xem tự nhiên).
5. Sau tiết mục, **nhấn giữ 1 giây chỉ trên thanh tiêu đề trên cùng** (`Bài viết`) để quay về màn hình chờ. Nhấn giữ vào ảnh hoặc vùng khác sẽ không reset.

### Cá nhân hóa cho thật tự nhiên
Mọi thông tin chỉnh trong [config.js](config.js):
- `username`, `displayName`, `bio`, `stats`: thông tin trang cá nhân.
- `avatar`: chép ảnh đại diện thật vào `img/avatar.jpg` rồi đổi `avatar: 'img/avatar.jpg'`.
- `fillers[].img`: chép ảnh cá nhân của bạn vào `img/feed/` rồi thêm `img: 'img/feed/1.jpg'` vào từng mục (khi có `img`, ô lưới hiển thị ảnh thật thay vì nền màu + emoji).
- `fake.category`, `fake.location`, `fake.highlights`, `fake.nextPost`: dòng phụ, địa điểm, tin nổi bật và bài kế tiếp.
- `postDate` / `dates`: ngày đăng cũ chung hoặc riêng từng lá bài (`YYYY-MM-DD`).
- `fake.dateFormat`: `'vi'` (`12 tháng 6, 2021`) hoặc `'en'` (`June 12, 2021`).

Sau mỗi lần sửa nội dung hoặc thay ảnh, nhớ tăng phiên bản `CACHE` trong `sw.js` (ví dụ `loi-tien-doan-v4`) rồi mở app khi có mạng để cập nhật bộ nhớ đệm.

## 9. Phương án thay thế: Diễn trên Instagram thật (`mode: 'ig'`)

Nếu muốn diễn trực tiếp trên Instagram thật (lưu trữ 52 bài và bỏ lưu trữ thủ công), đổi `mode: 'ig'` trong `config.js`. Khi đó web app **mây** đóng vai trò bàn phím nhập mã kín đáo và không mở bài đăng nội bộ.

### Chuẩn bị ảnh & đăng bài
1. Chạy lệnh tạo 52 ảnh JPG 1080×1080 có **tem ngày kiểu máy phim** (`'21 6 12`) và tệp hướng dẫn:
   ```bash
   npm run gen:ig
   ```
   Thư mục `ig-upload/` được tạo sẵn trên máy (đã bỏ qua khỏi Git để repo gọn nhẹ). Đồng bộ qua OneDrive, AirDrop, Zalo hoặc Drive sang điện thoại.
2. Dùng tài khoản riêng hoặc tài khoản chính.
3. Đăng **đúng thứ tự từ `13-4.jpg` (K cơ) ngược về `1-1.jpg` (A bích)**, mỗi lần 1 bài, dán cùng một caption từ `config.js` (`igCaption`) hoặc `ig-upload/HUONG-DAN-DANG.txt`.
4. Sau mỗi bài, nhấn `···` → **Lưu trữ** ngay lập tức.
5. Kiểm tra thứ tự trong **Trang cá nhân → ☰ → Kho lưu trữ → Bài viết**:
   - Nếu **A bích** nằm ở ô trên-trái đầu tiên: giữ `archiveOrder: 'asc'`.
   - Nếu ngược lại (**K cơ** nằm đầu): đổi `archiveOrder: 'desc'` trong `config.js`.

> **Lưu ý trung thực về ngày đăng**: Instagram **không cho lùi ngày đăng**. Ngày hiển thị thật của bài trên Instagram vẫn là ngày bạn tải ảnh lên (hôm nay). Ngày cũ chỉ xuất hiện dưới dạng tem ngày trên ảnh và dòng chữ trong caption — vì vậy nên đăng sẵn càng sớm càng tốt trước khi diễn.

### Luồng diễn trên Instagram thật
1. Mở **mây** trên điện thoại và nhập mã 2 lần chạm theo bản đồ 3×5 và 2×2 ở trên.
2. Nhìn kín đáo con số ở ô **“bài viết”** — đó là **vị trí N** của lá bài trong **Kho lưu trữ**:
   - **Hàng** = `⌈N / 3⌉` (làm tròn lên)
   - **Cột** = `((N - 1) mod 3) + 1`

   | Lá bài | Vị trí `N` | Hàng | Cột |
   | :--- | :---: | :---: | :---: |
   | A bích (`1-1`) | 1 | 1 | 1 |
   | Q rô (`12-3`) | 47 | 16 | 2 |
   | K cơ (`13-4`) | 52 | 18 | 1 |

3. Chuyển sang **Instagram → Kho lưu trữ → đúng bài ở hàng/cột đó → `···` → Hiển thị trên trang cá nhân**.
4. Đưa máy cho khán giả xem bài đăng.
5. Sau tiết mục, bấm **Lưu trữ** lại bài đó và nhấn giữ 0,7 giây trên **mây** để đưa số “bài viết” về mặc định.

### Luyện tập & giới hạn API
- Mở `?train=1`: thông báo kết quả sẽ kèm luôn vị trí trong Lưu trữ, ví dụ: `✓ Đúng: Q rô → Lưu trữ #47 (hàng 16, cột 2)`.
- API chính thức của Instagram **không có chức năng lưu trữ/bỏ lưu trữ bài tự động**, nên bước bỏ lưu trữ được làm thủ công để an toàn tài khoản.

> Nếu muốn quay lại dùng màn hình bài đăng nội bộ của **mây**, chỉ cần đổi `mode: 'post'` trong `config.js` và tăng phiên bản `CACHE` trong `sw.js`.
