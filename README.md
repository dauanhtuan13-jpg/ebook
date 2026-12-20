# E-Book – Thư viện sách điện tử

Web tĩnh (HTML/CSS/JS) chạy trên **GitHub Pages**, dùng **Firebase** (tài khoản + dữ liệu), **EmailJS** (gửi email) và **VietQR** (mã thanh toán).

## Cấu trúc

| Tệp | Vai trò |
|---|---|
| `index.html` | Giao diện |
| `style.css` | Toàn bộ kiểu dáng (CSS thuần, không dùng Tailwind), chia theo khối giao diện |
| `script.js` | Toàn bộ chức năng |
| `config.js` | **Nơi duy nhất cần điền khóa/cấu hình** |
| `firestore.rules` | Luật bảo mật dữ liệu (dán vào Firebase); khóa nội dung sách cho người chưa mua |

## Chạy thử ngay (chế độ DEMO)

Mở `index.html` (hoặc đưa lên GitHub Pages) khi `config.js` còn để trống Firebase.
Dữ liệu chỉ nằm trong trình duyệt, không gửi email thật. Admin demo: `admin@ebook.vn` / `123456`.

## Chạy chính thức

### 1. Firebase (miễn phí, gói Spark)
1. Vào https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (chọn *production mode*, vùng gần bạn, ví dụ `asia-southeast1`).
4. **Firestore → Rules**: dán nội dung `firestore.rules`, **đổi `admin@ebook.vn` thành email thật của bạn**, bấm **Publish**.
5. **Project settings (⚙) → Your apps → `</>` Web** → đăng ký app → copy `firebaseConfig` vào `config.js` (mục `firebase`).
6. Trong `config.js`, đổi `adminEmails` thành email thật của bạn (viết thường, trùng với Rules).
7. **Authentication → Settings → Authorized domains → Add domain**: `TENBAN.github.io`.

### 2. Tạo tài khoản admin
Mở web → **Đăng ký** bằng đúng email admin → mở email, bấm link xác nhận → **đăng nhập lại**.
Tab **Quản trị (Admin)** sẽ hiện ra. Vào đó bấm **“Nạp 5 sách mẫu”** để có dữ liệu ban đầu.

> Quyền admin chỉ được cấp khi email **đã xác minh**, nên người khác không thể đăng ký trước email admin để chiếm quyền.

### 3. EmailJS (email phản hồi + xác nhận đơn)
1. Đăng ký https://www.emailjs.com → **Email Services → Add service** (Gmail…) → lấy **Service ID**.
2. **Email Templates → Create**:
   - Template phản hồi: *To Email* = email của bạn; *Reply To* = `{{from_email}}`; nội dung dùng `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`.
   - (Tùy chọn) Template đơn hàng: *To Email* = `{{to_email}}`; dùng `{{to_name}}`, `{{order_id}}`, `{{items}}`, `{{total}}`, `{{method}}`, `{{status}}`.
3. **Account → General** lấy **Public Key**.
4. Điền vào `config.js` mục `emailjs`. Nên bật giới hạn tên miền cho Public Key trong EmailJS.

### 4. Thanh toán
Điền `payment` trong `config.js` (ngân hàng, số tài khoản, tên chủ tài khoản, số MoMo).
Khách đặt hàng → web hiển thị **mã VietQR** (đã có sẵn số tiền + nội dung = mã đơn) → khách chuyển khoản.
Bạn kiểm tra tiền về, vào **Admin → Đơn hàng & Hoàn tiền → “Xác nhận đã thu tiền”** (kho sách tự trừ).

### 5. Đưa lên GitHub Pages
1. Tạo repo mới, tải 5 tệp lên (hoặc `git push`).
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root → Save**.
3. Sau ~1 phút web có địa chỉ `https://TENBAN.github.io/TENREPO/`.

### 6. Mã giảm giá ưu đãi
Khai báo trong `config.js`, mục `coupons`. Mỗi mã gồm: `code`, `type` (`'percent'` hoặc `'amount'`), `value`, `minOrder` (đơn tối thiểu), `maxDiscount` (mức giảm tối đa cho loại %), `expires` (`'YYYY-MM-DD'`), `oncePerUser` và `desc`.
Mã hiện ở **Trang chủ → Ưu đãi dành cho bạn** (nút *Sao chép* / *Dùng ngay*) và có thể nhập trong **Giỏ hàng**.
Đơn hàng lưu thêm `subtotal` (tạm tính), `discount` (số tiền giảm), `couponCode`; `total` là số tiền khách phải chuyển (mã VietQR dùng đúng số này).
Muốn tắt tính năng, để `coupons: []`. Mã hết hạn tự ẩn.

### 7. Bảo vệ nội dung sách (chỉ người mua mới đọc được)
Mỗi sách được lưu thành 2 phần:

| Nơi lưu | Nội dung | Ai đọc được |
|---|---|---|
| `books/{id}` | tên, giá, bìa, mô tả, **đoạn xem thử (~1.500 ký tự)** | Mọi người |
| `bookContents/{id}` | **toàn bộ chương** | Admin + khách đã mua |
| `users/{uid}/library/{id}` | bản ghi "khách này đã mua sách này" | Chủ tài khoản + admin (chỉ admin ghi) |

Luồng: admin bấm **"Xác nhận đã thu tiền"** → đơn thành "Đã thanh toán" **và** ghi quyền đọc vào `library` của khách (cùng một giao dịch). Admin **duyệt hoàn tiền** → quyền đọc bị thu hồi (trừ sách khách còn sở hữu qua đơn khác). Khách chưa mua chỉ đọc được bản xem thử, có nút "Mua sách này".

**Nếu bạn đã có sách trên Firebase từ trước (nội dung còn nằm trong `books`):**
1. Dán lại `firestore.rules` mới → **Publish**.
2. Đăng nhập admin → tab **Quản trị** → bấm **"Bảo vệ nội dung … sách"**. Nút này chuyển nội dung sang `bookContents` và cấp quyền đọc cho các khách đã có đơn "Đã thanh toán".
Sách thêm mới sau này tự động lưu đúng cách.

### 8. Thêm sách nhiều chương
Trong form **Admin → Thêm sách**, ô nội dung vẫn là một ô duy nhất. Muốn chia chương, **bắt đầu dòng bằng `##` rồi gõ tên chương**; các dòng bên dưới là đoạn văn của chương đó (mỗi đoạn một dòng):

```
## Chương 1: Cậu bé chăn cừu
Năm tôi sáu tuổi, ...
Đoạn tiếp theo...

## Chương 2: Cuộc gặp gỡ
Nội dung chương 2...
```

- Chữ đứng trước dòng `##` đầu tiên (nếu có) được tính là "Chương 1: Mở đầu".
- Không có dòng `##` nào thì sách có 1 chương như trước.
- Đoạn **xem thử miễn phí** luôn lấy từ chương đầu tiên.
- Tổng nội dung một sách tối đa khoảng 900 KB văn bản; vượt quá web sẽ báo lỗi trước khi lưu.

### 9. Sửa sách
Tab **Quản trị** → mỗi dòng sách có nút **Sửa**. Bấm vào, form thêm sách mở ra với thông tin cũ điền sẵn (nội dung hiện theo định dạng `##` tên chương). Sửa xong bấm **Lưu Thay Đổi**.
- Dùng để đổi ảnh bìa, giá, mô tả, số lượng kho, sửa nội dung hoặc thêm/bớt chương.
- **Mã sách giữ nguyên**, nên đơn hàng cũ, giỏ hàng, yêu thích và quyền đọc của khách đã mua không bị ảnh hưởng; khách thấy ngay nội dung mới.
- Rating, lượt xem, ngày tạo được giữ nguyên.
- Ô **Số lượng kho** sẽ ghi đè kho hiện tại. Nếu có đơn vừa được xác nhận trong lúc form đang mở, hãy tải lại trang trước khi sửa để khỏi ghi đè số cũ.
- Sách cũ chưa chuyển sang kho bảo mật cũng sửa được; lưu xong sách đó tự được chuyển.

> Chế độ DEMO chỉ mô phỏng việc khóa (dữ liệu vẫn nằm trong trình duyệt), không bảo mật thật. Chỉ khi chạy Firebase mới được Rules bảo vệ.

## Lưu ý quan trọng
- **Giới hạn bảo vệ nội dung:** người đã mua vẫn có thể sao chép chữ trên màn hình của họ; web không chống được việc đó. Quyền truy cập chỉ ngăn người *chưa mua* lấy nội dung.
- **Giới hạn dung lượng:** nội dung đầy đủ của mỗi sách nằm trong 1 document Firestore (tối đa ~1 MB văn bản).
- **Thanh toán không tự động**: web không biết tiền đã về hay chưa; admin phải xác nhận thủ công. Muốn tự động cần cổng thanh toán (PayOS, VNPay, MoMo Business…) cùng máy chủ.
- **Hoàn tiền**: duyệt trên web chỉ đổi trạng thái và cộng lại kho; admin tự chuyển tiền trả khách.
- **Giá/tổng tiền và mã giảm giá** do trình duyệt tính khi tạo đơn (mã nằm trong `config.js` nên ai cũng xem được); admin luôn đối chiếu số tiền thực nhận trước khi xác nhận. Giới hạn “mỗi tài khoản dùng 1 lần” chỉ kiểm tra phía trình duyệt.
- **Yêu thích, đánh dấu trang, tiến trình đọc, giỏ hàng** lưu theo từng trình duyệt (không đồng bộ giữa các máy).
- Gói miễn phí Firebase/EmailJS có hạn mức; quá hạn mức dịch vụ sẽ từ chối.
