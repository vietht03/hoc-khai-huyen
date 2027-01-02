#!/usr/bin/env bash
# Xem người học (giờ Việt Nam). Chỉ đọc, cần đã đăng nhập Supabase CLI.
#   ./xem-nguoi-hoc.sh            mỗi người một dòng: tiến độ, số lần luyện, số lần thi
#   ./xem-nguoi-hoc.sh log [tên]  100 hoạt động mới nhất (luyện, thi, mở trang), của mọi người hay của một người
#   ./xem-nguoi-hoc.sh lan [tên]  100 lần online mới nhất: vào lúc nào, được mấy phút
cd "$(dirname "$0")"
gio="at time zone 'Asia/Ho_Chi_Minh', 'DD/MM/YYYY HH24:MI"
if [ "$1" = lan ]; then
  ten=${2//\'/\'\'}
  sql="select u.name as ten, left(u.id::text, 4) as ma, to_char(v.start_at $gio') as vao_luc, to_char(v.last_at $gio') as den_luc, round(v.secs / 60.0, 1) as so_phut
  from public.kh_visits v join public.kh_users u on u.id = v.user_id where '$ten' = '' or lower(u.name) = lower('$ten') order by v.start_at desc limit 100"
elif [ "$1" = log ]; then
  ten=${2//\'/\'\'}
  sql="select to_char(x.at $gio:SS') as luc, u.name as ten, left(u.id::text, 4) as ma, x.viec, x.lv, case x.level when 'de' then 'Dễ' when 'tb' then 'Trung bình' when 'kho' then 'Khó' end as muc, x.ch as khai, x.vs as cau, x.part as phan, x.score || '/' || x.total as diem
  from (select user_id, at, case kind when 'mo' then 'mở trang' when 'xem' then 'xem ' || coalesce(page, '') when 'luyen' then 'luyện' when 'xong' then 'luyện xong' when 'dapan' then 'xem đáp án' when 'lamlai' then 'làm lại' when 'viet' then 'viết bài thi' when 'cham' then 'chấm câu' end as viec, lv, level, ch, vs, part, score, total from public.kh_logs
    union all select user_id, at, 'THI', lv, level, ch, vs, null, score, total from public.kh_exams) x
  join public.kh_users u on u.id = x.user_id where '$ten' = '' or lower(u.name) = lower('$ten') order by x.at desc limit 100"
else
  sql="select u.name as ten, left(u.id::text, 4) as ma, to_char(u.seen_at $gio') as online_gan_nhat, l.lan as lan_luyen, l.de, l.tb, l.kho, to_char(l.cuoi $gio') as luyen_gan_nhat, u.exams as lan_thi,
    u.l1 || '/22' as luyen_lv1, u.p1 || '/22' as thi_lv1, u.easy || '/22' as lv2_de, u.p2 || '/22' as lv2_tb, u.hard || '/22' as lv2_kho, u.p3 || '/405' as lv3, coalesce(u.state->>'b4', '0') || '/100' as lv4
  from public.kh_users u left join lateral (select count(*) as lan, count(*) filter (where level = 'de') as de, count(*) filter (where level = 'tb') as tb, count(*) filter (where level = 'kho') as kho, max(at) as cuoi
    from public.kh_logs where user_id = u.id and kind = 'luyen') l on true order by u.seen_at desc"
fi
${SUPABASE:-npx supabase} db query --remote=zmcqziaohmnnujcjisnk --read-only -o table "$sql"
