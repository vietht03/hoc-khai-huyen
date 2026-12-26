#!/usr/bin/env bash
# Xem tên những người đã vào học và lần online gần nhất (giờ Việt Nam). Chỉ đọc, cần đã đăng nhập Supabase CLI.
cd "$(dirname "$0")"
${SUPABASE:-npx supabase} db query --remote=zmcqziaohmnnujcjisnk --read-only -o table "select name as ten, to_char(seen_at at time zone 'Asia/Ho_Chi_Minh', 'DD/MM/YYYY HH24:MI') as online_gan_nhat, exams as so_lan_thi, p1 || '/22' as lv1, p2 || '/22' as lv2, p3 || '/405' as lv3 from public.kh_users order by seen_at desc"
