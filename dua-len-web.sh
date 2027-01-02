#!/usr/bin/env bash
# Đưa bản mới lên GitHub Pages: ./dua-len-web.sh "nội dung thay đổi"
# Đổi số ?v= trong index.html để máy người dùng không giữ tệp cũ.
set -e; cd "$(dirname "$0")"
v=$(cat style.css data.js thi.js art.js config.js app.js | sha256sum | cut -c1-8)
sed -i -E "s/((src|href)=\"(style\.css|data\.js|thi\.js|art\.js|config\.js|app\.js))(\?v=[0-9a-f]*)?\"/\1?v=$v\"/" index.html
git add -A; git commit -qm "$1"; git push -q origin main; git log --oneline -1
