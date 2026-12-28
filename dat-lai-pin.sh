#!/usr/bin/env bash
# Đặt lại PIN cho người quên: ./dat-lai-pin.sh "NXI" 2580
# Tiến độ giữ nguyên; mọi máy của người đó phải nhập PIN mới. Cần đã đăng nhập Supabase CLI.
set -e; cd "$(dirname "$0")"
[ -n "$1" ] && [[ "$2" =~ ^[0-9]{4,12}$ ]] || { echo 'Cách dùng: ./dat-lai-pin.sh "Tên" PIN (4 đến 12 số)'; exit 1; }
ten=${1//\'/\'\'}
${SUPABASE:-npx supabase} db query --remote=zmcqziaohmnnujcjisnk -o table "with a as (update public.kh_accounts set pin_hash = extensions.crypt('$2', extensions.gen_salt('bf', 8)), fails = 0, locked_until = null where name_key = public.kh_key('$ten') returning user_id, name),
  t as (delete from public.kh_tokens where user_id in (select user_id from a)) select name as da_dat_lai_pin_cho from a"
echo 'Không thấy tên ở trên nghĩa là tên này chưa đặt PIN.'
