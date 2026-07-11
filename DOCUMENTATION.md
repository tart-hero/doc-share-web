# TÀI LIỆU TỔNG HỢP VÀ CHI TIẾT DỰ ÁN DOCUMENT SHARING PLATFORM
*(Hệ thống chia sẻ tài liệu học tập dành cho sinh viên)*

---

## I. TỔNG QUAN DỰ ÁN

Hệ thống **Document Sharing Platform** là một nền tảng Web & Mobile đồng bộ, được thiết kế để phục vụ nhu cầu lưu trữ, tìm kiếm, đánh giá và chia sẻ tài liệu học tập giữa các sinh viên. 

Dự án được phân tách làm hai phần chính:
1. **Thư mục `doc-share-web`**:
   * Đóng vai trò là **Backend Server** (Express API) kết nối cơ sở dữ liệu MongoDB.
   * Đóng vai trò là **Frontend Web Portal** hiển thị giao diện người dùng và toàn bộ hệ thống quản trị nội dung của Admin thông qua EJS.
2. **Thư mục `doc-share-app`**:
   * Ứng dụng di động dành cho người dùng được xây dựng trên nền tảng React Native / Expo Go, tương tác trực tiếp với Backend Web qua các RESTful API.

---

## II. KIẾN TRÚC VÀ CÔNG NGHỆ SỬ DỤNG

### 1. Kiến trúc hệ thống
Hệ thống hoạt động theo mô hình Client-Server đồng bộ:
* **Cơ sở dữ liệu (Database)**: Sử dụng **MongoDB** (NoSQL) lưu trữ toàn bộ thông tin tài khoản, danh mục, tài liệu, bình luận, ý kiến liên hệ và cấu hình chung.
* **Server-side Rendering (SSR)**: Sử dụng template engine **EJS** kết xuất giao diện trực tiếp từ máy chủ đối với các phiên kết nối Web.
* **REST API**: Cung cấp các đường truyền API định dạng JSON cho ứng dụng di động React Native.
* **Tải lên & Lưu trữ tệp vật lý (File Storage)**: Tệp tải lên được lưu trực tiếp tại thư mục `doc-share-web/uploads/` trên máy chủ và ánh xạ đường dẫn tĩnh thông qua Express.

### 2. Các thư viện và công nghệ cốt lõi
* **Node.js**: Nền tảng thực thi JavaScript phía máy chủ.
* **Express.js**: Web framework quản lý định tuyến (routing), xử lý middleware và phân chia phân quyền.
* **Mongoose**: Thư viện ODM (Object Data Modeling) hỗ trợ định nghĩa Schema và truy vấn MongoDB một cách nhất quán.
* **Bcrypt.js**: Mã hóa một chiều mật khẩu tài khoản người dùng bằng thuật toán băm (salt rounds) để bảo mật.
* **Express-session**: Quản lý phiên đăng nhập (Session-state) của người dùng trên nền tảng Website.
* **CSS Vanilla**: Xây dựng giao diện web tùy biến bằng lưới (CSS Grid) và hộp linh hoạt (Flexbox), kết hợp kính mờ (glassmorphism) sang trọng.

---

## III. CHI TIẾT CƠ SỞ DỮ LIỆU (DATABASE SCHEMAS)

Cơ sở dữ liệu được quản lý tập trung tại `lib/database.js` và chia thành 6 Collections chính trong MongoDB:

### 1. Người dùng (Users Collection - Model `User`)
* `id` (String - UUID): Khóa chính duy nhất đại diện cho tài khoản.
* `fullName` (String): Họ và tên đầy đủ.
* `email` (String): Email liên hệ.
* `phone` (String): Số điện thoại.
* `username` (String): Tên đăng nhập duy nhất.
* `password` (String): Mật khẩu đã băm qua Bcrypt.
* `role` (String): Vai trò tài khoản (`admin` hoặc `user`).
* `createdAt` / `updatedAt` (Date): Thời gian khởi tạo/cập nhật thông tin.

### 2. Danh mục tài liệu (Categories Collection - Model `Category`)
* `id` (String): Khóa duy nhất đại diện cho mã danh mục (ví dụ: `co-so-nganh`).
* `title` (String): Tên hiển thị của danh mục (ví dụ: `Cơ sở và cốt lõi ngành`).
* `subjects` (Array of Strings): Mảng danh sách các môn học trực thuộc danh mục đó.

### 3. Tài liệu (Documents Collection - Model `Document`)
* `id` (String - UUID): Khóa chính duy nhất của tài liệu.
* `title` (String): Tiêu đề tài liệu.
* `subject` (String): Tên môn học áp dụng.
* `categoryId` / `categoryName` (String): Liên kết đến danh mục cha.
* `description` (String): Mô tả ngắn gọn về tài liệu.
* `content` (String): Văn bản tóm tắt hoặc nội dung đầy đủ của tài liệu.
* `sourceType` (String): Định nghĩa loại nguồn tải lên (`file`, `google-drive` hoặc `both` - cả hai).
* `driveLink` (String): Liên kết Google Drive (nếu có).
* `originalFileName` / `storedFileName` (String): Tên tệp tin gốc và tên tệp tin vật lý đã mã hóa UUID trên máy chủ.
* `mimeType` (String): Định dạng tệp tin (`application/pdf`, `docx`, `pptx`).
* `fileSize` (Number): Kích thước tệp tin tính theo byte.
* `uploader` / `uploaderId` (String): Thông tin người đăng tải.
* `viewCount` (Number): Tổng số lượt xem tài liệu.

### 4. Bình luận (Comments Collection - Model `Comment`)
* `id` (String - UUID): Khóa chính duy nhất của bình luận.
* `documentId` / `documentTitle` (String): Định danh và tiêu đề tài liệu được bình luận.
* `userId` (String): Mã người dùng (nếu đã đăng nhập).
* `name` / `email` (String): Tên hiển thị và email người gửi bình luận.
* `content` (String): Nội dung đánh giá.
* `rating` (Number): Điểm đánh giá mức độ hài lòng từ 1 đến 5 sao.

### 5. Ý kiến liên hệ (Contacts Collection - Model `Contact`)
* `id` (String - UUID): Định danh của tin nhắn liên hệ.
* `name` / `email` (String): Thông tin liên lạc của người gửi.
* `message` (String): Nội dung phản hồi.

### 6. Cấu hình trang (Sites Collection - Model `Site`)
* `id` (String): Định danh mặc định (`default`).
* `stats`: Lưu trữ số lượt truy cập chung của toàn hệ thống (`totalViews`).
* `homeContent`: Lưu các chuỗi tiêu đề hero, văn bản mô tả giới thiệu, email/điện thoại liên hệ hiển thị ngoài trang chủ.
* `adPopup`: Lưu trữ trạng thái bật/tắt quảng cáo (`enabled`), nội dung hiển thị trong popup quảng cáo và liên kết của nút kêu gọi hành động (CTA).

---

## IV. CÁC TÍNH NĂNG CHÍNH VÀ CƠ CHẾ HOẠT ĐỘNG

### 1. Đăng ký & Đăng nhập (Authentication)
* **Phía Web**: Lưu trạng thái người dùng bằng `req.session.user` sau khi kiểm tra tên đăng nhập và mật khẩu băm thông qua thư viện `bcrypt`.
* **Phía App**: Thực hiện gửi yêu cầu POST đến `/api/login` hoặc `/api/register` và nhận dữ liệu JSON phản hồi về thông tin tài khoản thành công để lưu trữ cục bộ.

### 2. Tải lên tài liệu đồng thời (Upload Module)
* **Kích thước tăng cường**: Giới hạn kích thước tệp tải lên dưới 100MB để phục vụ cho các tài liệu nặng hoặc tài liệu chứa nhiều slide hình ảnh.
* **Cơ chế Base64**: Phía Client (`public/js/upload.js`) sử dụng FileReader API đọc tệp tin được chọn thành chuỗi Base64 và điền vào thẻ ẩn `<input id="fileData">`. Khi nhấn submit, form sẽ đóng gói chuỗi này kèm thông tin tiêu đề, mô tả và tải lên thông qua giao thức POST HTTP thông thường mà không cần cấu hình đa định dạng truyền thống phức tạp (Multipart/form-data).
* **Upload đồng thời**: Cho phép người dùng chọn upload tệp vật lý trực tiếp, hoặc chèn link Google Drive, hoặc đăng tải **đồng thời cả hai**. Hệ thống sẽ kiểm tra và chỉ báo lỗi khi cả tệp và link đều để trống. Nếu đăng cả hai, document detail sẽ hiển thị song song hai nút tải tệp và mở liên kết.

### 3. Bộ lọc và tìm kiếm linh hoạt (Search & Filtering)
* Trên trang danh sách tài liệu (`/documents` hoặc API `/api/documents`), hệ thống tiến hành kiểm tra lọc thông tin theo danh mục được chỉ định và tìm kiếm từ khóa không dấu/có dấu trong toàn bộ tiêu đề, mô tả, nội dung và môn học.

### 4. Popup quảng cáo thông minh (Smart Promotional Popup)
* Khi người dùng truy cập trang chủ lần đầu, một bộ đếm ngược 1 phút (60000ms) sẽ được khởi động thông qua `public/js/ad-popup.js`.
* Sau 1 phút, popup quảng cáo thiết lập trong Admin sẽ trượt lên mượt mà.
* Khi người dùng nhấn nút đóng (x), hệ thống sẽ lưu một Cookie tên `docshare_promo_closed` có hiệu lực trong vòng 365 ngày (1 năm). Khi có cookie này trên máy khách, popup quảng cáo sẽ hoàn toàn bị ẩn đi trong các lần truy cập tiếp theo.

---

## V. CÁC TRANG QUẢN TRỊ ADMIN (RESTURED TABLES & FILTERS)

Toàn bộ giao diện quản trị của Admin tại `/admin` đã được tối ưu hóa sang định dạng **Bảng dữ liệu (Table Layout)** thống nhất, tích hợp **Thanh tìm kiếm và bộ lọc nhanh** cùng nút **Quay lại trang quản trị**.

### 1. Trang Dashboard tổng quan (`/admin`)
* Hiển thị 4 thẻ thống kê trực quan lấy dữ liệu từ MongoDB: *Tổng lượt xem website, Tổng số tài liệu, Tổng số bình luận, Tổng số ý kiến liên hệ*.
* Chứa các phím điều hướng nhanh đến 5 phân hệ quản lý trực thuộc.
* Liệt kê danh sách các tài liệu mới cập nhật gần nhất.

### 2. Quản lý tài khoản (`/admin/users`)
* **Bảng dữ liệu**: Hiển thị danh sách tài khoản theo hàng. Các ô dữ liệu như Họ tên, Email, Sđt, Tên đăng nhập và Vai trò được đặt trong thẻ `<input>` hoặc `<select>` trực tiếp trên bảng. Admin có thể sửa thông tin tại chỗ và nhấn nút **Lưu** để gửi yêu cầu cập nhật, hoặc bấm **Xóa** (không cho phép xóa tài khoản đang đăng nhập).
* **Tìm kiếm & Lọc**: Bổ sung bộ lọc ở trên cùng để tìm theo từ khóa (tên, email, username, sđt) và lọc nhanh theo phân loại vai trò (Tất cả / User / Admin).
* **Quay lại**: Có nút `Quay lại trang quản trị` ở đầu trang.

### 3. Quản lý tài liệu (`/admin/documents`)
* **Bảng dữ liệu**: Bảng hiển thị thông tin cơ bản tinh gọn bao gồm: *Tên tài liệu, Môn học, Nhóm/Danh mục, Người đăng, Lượt xem, Ngày đăng*.
* **Tìm kiếm & Lọc**: Bộ lọc ở trên cùng hỗ trợ tìm kiếm tài liệu theo từ khóa và lọc phân loại theo danh mục môn học.
* **Xem chi tiết & Điều hướng**: Dưới cột thao tác có nút **Xem chi tiết** liên kết sang trang `/admin/documents/:id`.
* **Trang chi tiết tài liệu (`/admin/documents/:id`) [NEW]**: Hiển thị toàn bộ trường thông tin đầy đủ, đặc biệt là khung soạn thảo nội dung văn bản (`content` dạng textarea lớn). Tại đây, Admin có thể sửa đổi nội dung text của tài liệu rồi bấm **Lưu cập nhật** hoặc bấm **Xóa tài liệu** (có xác nhận xác minh).

### 4. Quản lý bình luận (`/admin/comments`)
* **Bảng dữ liệu**: Danh sách bình luận được hiển thị dạng bảng gồm: *Người gửi, Email, Tài liệu được bình luận, Đánh giá (Số sao hiển thị kèm biểu tượng ★), Nội dung bình luận, Ngày gửi* và nút *Xóa*.
* **Tìm kiếm & Lọc**: Bộ lọc trên cùng hỗ trợ tìm kiếm từ khóa bình luận/người gửi và lọc theo số sao đánh giá (từ 1 đến 5 sao).
* **Quay lại**: Có nút quay lại Dashboard.

### 5. Quản lý ý kiến liên hệ (`/admin/contacts`)
* **Bảng dữ liệu**: Hiển thị dạng bảng gồm: *Người gửi, Email, Nội dung tin nhắn liên hệ, Ngày gửi* và nút *Xóa*.
* **Tìm kiếm**: Thanh tìm kiếm phía trên hỗ trợ lọc danh sách theo tên người gửi, email hoặc nội dung tin nhắn.
* **Quay lại**: Có nút quay lại Dashboard.

### 6. Cập nhật nội dung trang chủ (`/admin/content`)
* Cho phép Admin cập nhật văn bản giới thiệu, thông tin liên lạc hiển thị ở trang chủ/chân trang và cấu hình bật/tắt quảng cáo cũng như thay đổi thông tin popup quảng cáo tại chỗ.
* Tích hợp nút quay lại Dashboard ở đầu trang.

---

## VI. CẤU TRÚC THƯ MỤC CHI TIẾT CỦA PHÂN HỆ WEB (`doc-share-web`)

```text
doc-share-web/
├── app.js                   # Tệp tin khởi chạy ứng dụng chính, quản trị middleware, API và định tuyến
├── package.json             # Quản lý các thư viện phụ thuộc (dependencies, scripts)
├── lib/
│   ├── mongodb.js           # Quản lý kết nối MongoDB sử dụng Mongoose
│   └── database.js          # Định nghĩa cấu trúc Schema và toàn bộ hàm truy vấn dữ liệu MongoDB
├── public/                  # Chứa tài nguyên tĩnh tải xuống trình duyệt
│   ├── css/
│   │   ├── style.css        # Biến màu, kiểu chữ và bố cục chung toàn hệ thống
│   │   ├── footer.css       # Kiểu dáng chân trang
│   │   └── admin-users.css  # Định dạng bảng biểu thống nhất, nút bấm cho các trang admin
│   └── js/
│       ├── navbar.js        # Lập trình sự kiện trượt sidebar, đóng mở popup tìm kiếm & tài khoản
│       ├── ad-popup.js      # Hẹn giờ popup quảng cáo sau 1 phút và ghi cookie 1 năm
│       └── upload.js        # Đồng bộ danh mục-môn học, đọc file thành Base64 và xóa file trước submit
├── uploads/                 # Thư mục lưu trữ vật lý các tệp tài liệu PDF, DOCX, PPTX tải lên
└── views/                   # Chứa các giao diện hiển thị dạng EJS Template
    ├── home.ejs             # Giao diện Trang chủ
    ├── contact.ejs          # Giao diện trang Liên hệ
    ├── documents.ejs        # Giao diện danh sách tài liệu chia sẻ
    ├── document-detail.ejs  # Giao diện chi tiết tài liệu và gửi bình luận
    ├── upload.ejs           # Giao diện người dùng đăng tài liệu mới
    ├── login.ejs            # Giao diện đăng nhập tài khoản
    ├── register.ejs         # Giao diện đăng ký tài khoản mới
    ├── not-found.ejs        # Giao diện xử lý lỗi 404 / 500
    ├── admin-dashboard.ejs  # Giao diện Dashboard admin tổng quan
    ├── admin-content.ejs    # Giao diện admin cấu hình nội dung trang
    ├── admin-users.ejs      # Giao diện admin quản lý tài khoản người dùng
    ├── admin-documents.ejs  # Giao diện admin quản lý danh sách tài liệu
    ├── admin-document-detail.ejs # Giao diện admin xem chi tiết, sửa nội dung hoặc xóa tài liệu
    ├── admin-comments.ejs   # Giao diện admin quản lý bình luận đánh giá
    ├── admin-contacts.ejs   # Giao diện admin quản lý ý kiến đóng góp liên hệ
    └── partials/            # Các thành phần tái sử dụng ở nhiều giao diện
        ├── navbar.ejs       # Thanh điều hướng đầu trang và sidebar
        └── footer.ejs       # Chân trang hiển thị thông tin chung
```

---

## VII. HƯỚNG DẪN KHỞI CHẠY VÀ VẬN HÀNH DỰ ÁN

### 1. Chuẩn bị môi trường
* Đảm bảo máy tính đã cài đặt **Node.js** (Phiên bản v16 trở lên) và **MongoDB Community Server** đang chạy tại địa chỉ cục bộ `mongodb://127.0.0.1:27017/`.

### 2. Cài đặt các thư viện cần thiết
Mở terminal tại thư mục `doc-share-web` và chạy lệnh sau để tự động tải các dependencies từ `package.json`:
```bash
npm install
```

### 3. Khởi chạy Server
Chạy lệnh sau để khởi động dự án:
```bash
node app.js
```
Khi hiển thị thông báo:
```text
MongoDB connected
Server running at http://localhost:3000
```
Server đã sẵn sàng! 

### 4. Truy cập giao diện
* Truy cập trang chủ Web: `http://localhost:3000`
* Để truy cập trang quản trị Admin, đăng nhập tài khoản seed mặc định:
  * **Tên đăng nhập**: `admin`
  * **Mật khẩu**: `123456`
* Đường dẫn trang quản trị: `http://localhost:3000/admin`
