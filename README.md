# Học thuộc Khải Huyền

Trang học thuộc sách Khải Huyền, Kinh Thánh tiếng Việt bản 1925, gồm ba đợt: 22 tiêu đề, điền chỗ trống, từng câu từng chữ.

Mở `index.html` bằng trình duyệt là chạy, không cần cài đặt. Tiến độ lưu trên trình duyệt của từng máy; nếu vào tổ thì lưu thêm ở máy chủ.

- `data.js`: 405 câu và tiêu đề 22 đoạn (sửa tiêu đề ở đây)
- `app.js`: phần học, luyện, thi
- `art.js`: tranh tượng trưng cho tiêu đề từng đoạn
- `style.css`: giao diện

Giao diện nằm gọn trong một khung điện thoại (390 × 780), không cuộn: phần dài được chia trang bằng hàm `pager` trong `app.js`.

## Dùng chung cho cả tổ (tùy chọn)

Mặc định tiến độ chỉ lưu trên máy. Muốn dùng chung qua Supabase:

1. Tạo dự án trên supabase.com, mở SQL Editor, dán cả `supabase.sql` rồi nhấn Run.
2. Điền địa chỉ dự án và khóa công khai (publishable hoặc anon) vào `config.js`. Không bao giờ dùng khóa secret hay service_role.
3. Mở web, vào Sách sự sống > Tổ của tôi > Lập tổ mới, rồi gửi mã tổ cho mọi người.
