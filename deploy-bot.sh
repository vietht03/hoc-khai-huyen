#!/usr/bin/env bash
# Đưa bot lên Supabase. Chạy lại sau khi sửa data.js, thi.js hoặc supabase/functions/bot.
# Khóa Gemini đặt một lần bằng: supabase secrets set GEMINI_API_KEY=... (không ghi vào mã nguồn)
set -e; cd "$(dirname "$0")"
(cat data.js; echo; cat thi.js; echo; echo 'export { BOOK, EXAM };') > supabase/functions/bot/book.js
${SUPABASE:-npx supabase} functions deploy bot --project-ref zmcqziaohmnnujcjisnk --no-verify-jwt --use-api "$@"
