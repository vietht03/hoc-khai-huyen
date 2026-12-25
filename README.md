# Học thuộc Khải Huyền

Trang học thuộc sách Khải Huyền, Kinh Thánh tiếng Việt bản 1925, gồm ba đợt: 22 tiêu đề, điền chỗ trống, từng câu từng chữ.

Mở `index.html` bằng trình duyệt là chạy, không cần cài đặt. Vừa vào thì nhập tên, mỗi tên có một tiến độ riêng. Tiến độ lưu trên trình duyệt của từng máy; nếu vào tổ thì lưu thêm ở máy chủ.

- `data.js`: 405 câu và tiêu đề 22 đoạn (sửa tiêu đề ở đây)
- `app.js`: phần học, luyện, thi
- `art.js`: tranh tượng trưng cho tiêu đề từng đoạn
- `style.css`: giao diện
- `dua-len-web.sh`: đưa bản mới lên web

Giao diện nằm gọn trong một khung điện thoại (390 × 780), không cuộn: phần dài được chia trang bằng hàm `pager` trong `app.js`.

## Dùng chung cho cả tổ (tùy chọn)

Mặc định tiến độ chỉ lưu trên máy. Muốn dùng chung qua Supabase:

1. Tạo dự án trên supabase.com, mở SQL Editor, dán cả `supabase.sql` rồi nhấn Run.
2. Điền địa chỉ dự án và khóa công khai (publishable hoặc anon) vào `config.js`. Không bao giờ dùng khóa secret hay service_role.
3. Mở web, bấm vào tên ở góc trên trang đầu > Tổ của tôi > Lập tổ mới, rồi gửi mã tổ cho mọi người.

## Bot Khó Tính (tùy chọn)

Nút robot trên web gọi hàm `supabase/functions/bot`. Hàm này tìm câu liên quan trong `data.js` (`rag.js`), kèm tài liệu các nút (`docs.js`) rồi hỏi Gemini. Tính cách bot nằm ở `PERSONA` trong `index.ts`.

- Khóa Gemini chỉ đặt trong Supabase: `supabase secrets set GEMINI_API_KEY=...`. Không ghi vào mã nguồn.
- Sửa tiêu đề, nút hay tính cách bot xong thì chạy `./deploy-bot.sh`.
- Giới hạn lượt hỏi nằm trong hàm `kh_bot_hit` ở `supabase.sql`.
