# Học thuộc Khải Huyền

Trang học thuộc sách Khải Huyền, Kinh Thánh tiếng Việt bản 1925, gồm ba đợt: 22 tiêu đề, điền chỗ trống, từng câu từng chữ.

Mở `index.html` bằng trình duyệt là chạy, không cần cài đặt. Vừa vào thì nhập tên, mỗi tên có một tiến độ riêng. Tiến độ lưu trên trình duyệt của từng máy; tên, tiến độ, mọi hoạt động luyện và điểm từng lần thi được gửi về Supabase.

- `data.js`: 405 câu và tiêu đề 22 đoạn (sửa tiêu đề ở đây)
- `app.js`: phần học, luyện, thi
- `thi.js`: bài thi tốt nghiệp (lv4), 40 câu, 100 ý, đáp án và các đáp án sai của phần trắc nghiệm
- `art.js`: tranh tượng trưng cho tiêu đề từng đoạn
- `style.css`: giao diện
- `dua-len-web.sh`: đưa bản mới lên web

Giao diện nằm gọn trong một khung điện thoại (390 × 780), không cuộn: phần dài được chia trang bằng hàm `pager` trong `app.js`.

## Dùng chung cho cả tổ (tùy chọn)

Để trống `config.js` thì mọi thứ chỉ lưu trên máy. Muốn dùng chung qua Supabase:

1. Tạo dự án trên supabase.com, mở SQL Editor, dán cả `supabase.sql` rồi nhấn Run.
2. Điền địa chỉ dự án và khóa công khai (publishable hoặc anon) vào `config.js`. Không bao giờ dùng khóa secret hay service_role.
3. Mở web, bấm vào tên ở góc trên trang đầu > Tổ của tôi > Lập tổ mới, rồi gửi mã tổ cho mọi người.

## Tên kèm PIN

Người học đặt PIN cho tên của mình thì vào máy hay trình duyệt nào cũng học tiếp được (`kh_accounts`). Mỗi tên một người, ai đặt PIN trước thì giữ tên. PIN chỉ lưu dạng băm nên không xem lại được. Có người quên thì đặt lại: `./dat-lai-pin.sh "NXI" 2580`.

## Xem ai đã đặt tên, ai đã thi

Supabase > Table Editor: `kh_users` (mỗi người một dòng: tên, tiến độ, số lần thi) và `kh_exams` (mỗi lần thi một dòng) và `kh_logs` (mỗi lần mở trang, xem mục, trả lời một câu hay một ô luyện là một dòng, có mức `de`/`tb`/`kho`). Chỉ người quản lý dự án xem được. Cột `seen_at` là lần online gần nhất. Xem nhanh theo giờ Việt Nam: chạy `./xem-nguoi-hoc.sh`; xem 100 hoạt động mới nhất: `./xem-nguoi-hoc.sh log`, của một người: `./xem-nguoi-hoc.sh log Việt`. Mỗi lần online được mấy phút (`kh_visits`): `./xem-nguoi-hoc.sh lan`, của một người: `./xem-nguoi-hoc.sh lan Việt`; rời trang quá 10 phút rồi quay lại thì tính là lần mới. Tên gửi lên lúc đặt tên, đổi tên, mở trang và mỗi lần chấm bài.

## Bot Khó Tính (tùy chọn)

Nút robot trên web gọi hàm `supabase/functions/bot`. Hàm này tìm câu liên quan trong `data.js` (`rag.js`), kèm tài liệu các nút (`docs.js`) rồi hỏi Gemini. Tính cách bot nằm ở `PERSONA` trong `index.ts`.

- Khóa Gemini chỉ đặt trong Supabase: `supabase secrets set GEMINI_API_KEY=...`. Không ghi vào mã nguồn.
- Sửa tiêu đề, nút hay tính cách bot xong thì chạy `./deploy-bot.sh`.
- Giới hạn lượt hỏi nằm trong hàm `kh_bot_hit` ở `supabase.sql`.
