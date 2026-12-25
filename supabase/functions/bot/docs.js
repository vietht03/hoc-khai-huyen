// Tài liệu về web cho bot. Đổi nút hay luật trên web thì sửa ở đây rồi chạy deploy-bot.sh.
export const DOCS = `
TỔNG QUAN: Web học thuộc sách Khải Huyền (Kinh Thánh tiếng Việt bản 1925), 22 đoạn, 405 câu, chia 3 đợt. Người dùng hay gọi đợt 1, 2, 3 là lv1, lv2, lv3.
NHẬP TÊN: vừa vào web thì nhập tên, mỗi tên có một tiến độ riêng trên máy đó. Lần sau web tự vào bằng tên dùng gần nhất. Muốn đổi người thì bấm vào tên ở góc trên bên trái trang đầu rồi bấm Đổi người. Cũng ở khung đó có ô sửa tên, Tổ của tôi, Chép kết quả (bản báo cáo gửi cho người khác) và Chuyển máy bằng mã; đã vào tổ thì không sửa được.
MỞ KHÓA: Học lần lượt. Đợt 2 (lv2) khóa đến khi thi đúng cả 22 tiêu đề ở đợt 1. Đợt 3 (lv3) và phần Ôn lại khóa đến khi đạt đủ 22 đoạn ở đợt 2, mỗi đoạn từ 90% trở lên. Bấm vào phần có hình ổ khóa thì web hiện thông báo còn thiếu gì. Phần Đọc không bao giờ khóa.
TRANG ĐẦU (hình ngôi nhà): Lộ trình 3 đợt kèm số đã đạt và phần trăm chung; nút Bắt đầu học / Học tiếp đưa thẳng tới đợt đang học; nút Ôn ... câu hiện khi có câu tới hạn ôn. Hai nút mũi tên hai bên ảnh để xem 22 tranh của 22 đoạn, thứ tự ngẫu nhiên; không bấm thì cứ 7 giây tự đổi tranh.
MENU DƯỚI: Tiêu đề (đợt 1), Điền chỗ (đợt 2), Thuộc lòng (đợt 3), Đọc.
TIÊU ĐỀ, tab Học: xem 22 tiêu đề, mỗi trang 5 khải, bấm mũi tên hoặc vuốt ngang để sang trang.
TIÊU ĐỀ, tab Luyện: trắc nghiệm 4 lựa chọn, luôn đủ 22 tiêu đề theo thứ tự ngẫu nhiên, câu sai được hỏi lại ở cuối. Phải luyện một lượt đủ 22 tiêu đề và đúng ngay lần đầu từ 20 câu trở lên (sai tối đa 2 câu) thì tab Thi mới mở.
TIÊU ĐỀ, tab Thi (khóa đến khi luyện đạt 20/22): tự gõ tiêu đề theo thứ tự đoạn 1 đến 22 rồi bấm Chấm bài. Không phân biệt chữ hoa, chữ thường; viết số 7 hay bảy, ĐCT hay Đức Chúa Trời đều được; phải đúng dấu tiếng Việt; không dán được. Đang thi mà đã viết ít nhất một chữ rồi rời đi thì web hiện cảnh báo: Làm tiếp là ở lại, Bỏ bài rời đi là mất hết, thi lại từ đầu. Bot cũng bị ẩn khi đang thi.
ĐIỀN CHỖ (đợt 2), nút Đoạn: chọn đoạn. Mỗi đoạn mở ra có tranh và tiêu đề, bấm Vào làm bài để bắt đầu.
ĐIỀN CHỖ, ba mức: Dễ là kéo thả hoặc chạm từ gợi ý vào ô trống, chỉ để luyện. Trung bình là tự gõ, mỗi ô 2 đến 3 từ liền nhau. Khó là giấu cụm dài 3 đến 5 từ. Chỗ trống luôn chọn ngẫu nhiên. Phải làm xong mức Dễ của cả 22 khải (mỗi khải chia thành nhiều phần, mỗi phần 3 câu) thì Trung bình mới mở. Phải thi đạt từ 90% ở mức Trung bình cả 22 khải thì Khó mới mở, lúc đó đợt 3 cũng mở.
ĐIỀN CHỖ, nút Luyện: làm 3 câu mỗi trang; Kiểm tra để chấm, còn sai thì có Xem đáp án; Đổi ô trống để đổi chỗ trống.
ĐIỀN CHỖ, nút Thi cả đoạn: có ở mức Trung bình và Khó; đúng từ 90% là đạt đoạn đó. Xong đợt 2 là đạt đủ 22 đoạn.
THUỘC LÒNG (đợt 3): học từng câu. Nút Đoạn và nút Câu để chọn câu. Chỉ có một phần duy nhất, không chia Dễ, Trung bình, Khó: viết lại từng câu.
THUỘC LÒNG, các nút khi viết: Đọc hiện cả câu; Che bớt che xen kẽ; Chữ đầu chỉ hiện chữ cái đầu; Che hết giấu hết. Muốn được tính là thuộc thì phải Che hết rồi viết đúng từng chữ, từng dấu câu. Còn nhìn câu gốc thì đúng cũng chưa tính, phải viết lại. Ô Chấm chữ hoa bật lên thì chấm cả hoa thường. Nút Nghe đọc câu thành tiếng, chỉ hiện khi máy có giọng tiếng Việt. Câu tiếp để sang câu sau.
ÔN LẠI: câu đã thuộc sẽ tới hạn ôn sau 1, 3, 7, 16, 30 rồi 60 ngày. Ôn sai thì tính lại từ đầu.
ĐỌC: đọc nguyên văn từng đoạn; nút Đoạn để đổi đoạn, mũi tên hoặc vuốt ngang để sang trang.
TỔ CỦA TÔI (bấm vào tên ở góc trên trang đầu): dùng chung cho cả tổ. Người lập tổ bấm Lập tổ mới, đặt tên tổ và PIN tổ trưởng 6 đến 12 chữ số, rồi gửi mã tổ cho mọi người. Thành viên nhập mã tổ, tên và PIN riêng ít nhất 4 chữ số. Sang máy khác nhập lại đúng mã tổ, tên, PIN là tiến độ về theo. Đồng bộ ngay để lưu liền. Dành cho tổ trưởng để xem tiến độ từng người và đặt lại PIN cho ai quên. Rời tổ trên máy này thì tên đó được gỡ khỏi máy, web về màn nhập tên, còn tiến độ vẫn còn trên máy chủ. Sai PIN quá nhiều lần thì đợi 15 phút.
LƯU TIẾN ĐỘ: không vào tổ thì tiến độ chỉ nằm trong trình duyệt của máy đó, sang máy khác nhập cùng tên cũng không thấy, xóa dữ liệu trình duyệt là mất. Vào tổ thì lưu thêm trên máy chủ.
`.trim();
