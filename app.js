/* Học thuộc Khải Huyền. BOOK (data.js) = [{t: tiêu đề, h: [[câu, tiêu đề mục]], v: [câu 1, câu 2, ...]}] */
{
const app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const N = BOOK.length, TOTAL = BOOK.reduce((n, c) => n + c.v.length, 0), KEY = 'khai-huyen-1925';
const PASS2 = 90, DAY = 864e5, GAPS = [1, 3, 7, 16, 30, 60];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => new Date().toLocaleDateString('vi-VN');

/* ---------- Tiến độ ---------- */
const fresh = () => ({ name: '', e1: null, d1: null, e2: {}, d2: {}, v: {}, d3: {}, strict: false, book: [], ch: 1, vs: 1 });
let S = fresh();
// Mỗi người một bản riêng trên máy. P = {cur: người đang học, list: [{id, name}]}; id '0' dùng lại khóa cũ nên tiến độ trước đây còn nguyên.
const PKEY = KEY + '-nguoi', keyOf = id => id === '0' ? KEY : `${KEY}:${id}`, GKEY = () => keyOf(uid) + '-to', AKEY = () => keyOf(uid) + '-tk';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, o) => { try { o ? localStorage.setItem(k, JSON.stringify(o)) : localStorage.removeItem(k); } catch {} };
// Xóa sạch dữ liệu cũ của trang này, mỗi máy đúng một lần: ai cũng nhập tên và học lại từ đầu. Muốn xóa lần nữa thì đổi ngày XOA.
// Trước khi xóa cất một bản vào khóa xoa-khai-huyen-cu-<XOA> (lần đầu: xoa-khai-huyen-cu) trên chính máy đó; cất không được thì không xóa.
const XOA = '2026-12-26-lan-2';
try {
  if (localStorage.getItem('xoa-khai-huyen') !== XOA) {
    const cu = Object.keys(localStorage).filter(k => k.startsWith(KEY));
    if (cu.length) localStorage.setItem('xoa-khai-huyen-cu-' + XOA, JSON.stringify(Object.fromEntries(cu.map(k => [k, localStorage.getItem(k)]))));
    cu.forEach(k => localStorage.removeItem(k)); localStorage.setItem('xoa-khai-huyen', XOA);
  }
} catch {}
let uid = null, P = { cur: null, list: [] };
const people = () => { const o = get(PKEY); if (Array.isArray(o?.list)) P = o; return P; }; // đọc lại vì có thể đang mở nhiều thẻ
const saveP = o => put(PKEY, P = o);
const store = () => { if (uid !== null) put(keyOf(uid), S); };
const save = () => { store(); later(); };
const tidy = t => t.trim().replace(/\s+/g, ' ');
const named = n => { S.name = n; const { cur, list } = people(); saveP({ cur, list: list.map(x => x.id === uid ? { ...x, name: n } : x) }); };
function open(id) { uid = id; S = { ...fresh(), ...get(keyOf(id)) }; G = get(GKEY()); A = get(AKEY()); synced = syncedA = ''; const x = people().list.find(x => x.id === id); if (x) S.name = x.name; if (!wrote()) S.d1 = null; m1 = S.q1 ? 'luyen' : 'hoc'; m2 = S.m2 || 'luyen'; } // đang luyện dở thì mở lại đúng chỗ
function enter(name) { // tên đã có trên máy thì mở lại, tên mới thì bắt đầu từ đầu
  const { list } = people(); let x = list.find(x => same(x.name, name));
  if (!x) list.push(x = { id: list.length ? Date.now().toString(36) : '0', name });
  saveP({ cur: x.id, list }); open(x.id); store();
}
const swap = () => { store(); record(); saveP({ ...people(), cur: null }); history.replaceState(null, '', '#'); location.reload(); };
const done2 = () => Object.values(S.e2).filter(p => p >= PASS2).length;
const done3 = () => Object.keys(S.v).length;
const inCh = c => Object.keys(S.v).filter(k => k.startsWith(c + ':')).length;
const due = () => Object.keys(S.v).filter(k => S.v[k].d <= Date.now());
const all = () => !!S.e1 && done2() === N && done3() === TOTAL;

/* ---------- So chữ ---------- */
// Dấu thanh dời về cuối tiếng để "hòa" và "hoà" được coi là một.
const tone = s => s.normalize('NFD').replace(/[\p{L}\p{M}]+/gu, w => { let t = ''; w = w.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, m => (t += m, '')); return w + t; });
const plain = s => s.normalize('NFC').replace(/[“”„«»]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/(?<=\p{L})-(?=\p{L})/gu, ' ').replace(/[–—]|-+/g, ' ');
const same = (a, b) => tone(plain(a).toLowerCase()) === tone(plain(b).toLowerCase());
const fits = (g, t = g.value) => same(t.trim(), g.dataset.w);
const loose = s => tone(plain(s).replace(/thứ\s+(1(?!\d)|nhứt(?!\p{L}))/giu, 'thứ nhất').replace(/sa[\s-]tan(?!\p{L})/giu, 'satan').replace(/(\d)[.,\s](?=\d{3}(?!\d))/g, '$1').replace(/(\d)\s*(nghìn|ngàn)(?!\p{L})/giu, '$1000').replace(/(?<!\d)7(?!\d)/g, 'bảy').replace(/(?<!\p{L})đct(?!\p{L})/giu, 'Đức Chúa Trời').toLowerCase()).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
// Thi lv1 chấm nhẹ tay: mỗi dòng là một nhóm từ được coi như nhau (muốn thêm thì ghi vào đây). Các từ đệm trong BO có hay thiếu đều được.
const BO = new RegExp(`(?<= )(${['sự', 'các', 'những', 'của'].map(loose).join('|')}) `, 'g'), DONG = `satan, ma quỷ, ma quỉ, quỷ, quỉ, quỷ satan, ác quỷ, quỷ dữ, quỷ vương
phá hủy, hủy diệt, tiêu diệt, phá hoại, hủy hoại, hủy phá, diệt
thịnh nộ, thạnh nộ, cơn thịnh nộ, cơn thạnh nộ, phẫn nộ, cơn giận, giận dữ, thịnh nộ của đức chúa trời, thạnh nộ của đức chúa trời, cơn thịnh nộ của đức chúa trời
bát, chén
mặc thị, khải thị, mặc khải
giăng, gioan
trong đảo, trên đảo, ở đảo, tại đảo, ở trên đảo
bát mô, pát mô, patmos
thư, bức thư, lá thư, thơ
gửi đến, gởi đến, gửi cho, gởi cho, gửi tới, gởi tới, gửi, gởi
sứ giả, thiên sứ, thiên thần, sứ thần
hội thánh, giáo hội
ngôi, ngai, ngôi báu, ngai vàng
đức chúa trời, chúa trời, thiên chúa
cấu trúc, cơ cấu, kết cấu, cấu tạo
thần linh, thuộc linh, tâm linh
và, với, cùng, cùng với
sách, quyển sách, cuốn sách
đóng bởi, đóng bằng, được đóng bởi, bị đóng bởi, niêm phong bởi, niêm phong bằng, được niêm phong bởi, bị niêm phong bởi
ấn, dấu, dấu ấn, con dấu
phán xét, phán xử, xét xử, đoán xét
ngôi sao, vì sao, sao
trời trước, trời cũ
bỏ đạo, bội đạo, phản đạo, chối đạo
chi phái, chi tộc, bộ tộc
y sơ ra ên, israel
sáng tạo, tạo dựng, dựng nên, tạo nên
cuối cùng, sau cùng, sau chót
tiếng loa, tiếng kèn, loa, kèn
châu chấu, cào cào
vực sâu, vực thẳm
phạm tội, có tội
đến từ, tới từ, từ
trời, thiên đàng, thiên đường
người chăn chiên, người chăn, người chăn bầy, mục tử
hai, 2
chứng nhân, nhân chứng, người làm chứng
chiến tranh, cuộc chiến tranh, cuộc chiến, trận chiến
con rồng, rồng
nhận, nhận lấy, lãnh, mang
con thú, thú
trái đầu mùa, quả đầu mùa, hoa quả đầu mùa
si ôn, zion, sion
nơi thánh, chỗ thánh, thánh sở
đền tạm, lều tạm, trại tạm
chứng cớ, chứng cứ, bằng chứng
dâm loạn, tà dâm, gian dâm, dâm dục
giả dối, giả mạo, dối trá, giả
đám cưới, tiệc cưới, lễ cưới, hôn lễ
mọi, tất cả, muôn
dân tộc, sắc tộc, quốc gia
chiên con, con chiên, cừu con
tử vì đạo, tử đạo, tuẫn đạo, chết vì đạo
tham dự vào, tham dự, tham gia, tham gia vào, dự phần, dự phần vào
sống lại, phục sinh
lần thứ nhất, lần đầu, lần đầu tiên, thứ nhất
scj, shincheonji
thành thánh, thánh thành, thành phố thánh
mười hai, 12
mầu nhiệm, huyền nhiệm, bí mật
đồ ăn, thức ăn
kết hôn, hôn nhân, cưới
sụp đổ, đổ sụp, sụp
thờ lạy, thờ phượng, thờ phụng
linh, linh hồn`;
const bare = s => ` ${loose(s)} `.replace(BO, '').trim(), GOC = new Map(DONG.split('\n').flatMap(l => { const g = l.split(', ').map(bare); return g.map(w => [w, g[0]]); }));
const DONGRE = new RegExp(`(?<= )(${[...GOC.keys()].sort((a, b) => b.length - a.length).join('|')})(?= )`, 'g'), gist = s => ` ${bare(s)} `.replace(DONGRE, w => GOC.get(w)).trim();
const toks = s => plain(s).match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) || [];
const eq = (a, b) => S.strict ? tone(a) === tone(b) : same(a, b);
function diff(want, got) {
  const a = toks(want), b = toks(got), L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && eq(a[i], b[j])) { out.push(['', a[i]]); i++; j++; }
    else if (j < b.length && (i === a.length || L[i][j + 1] >= L[i + 1][j])) out.push(['del', b[j++]]);
    else out.push(['ins', a[i++]]);
  }
  return out;
}

/* ---------- Tiện ích ---------- */
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
let tt; const toast = m => { const e = document.getElementById('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const bar = p => `<div class="bar"><i style="width:${p * 100}%"></i></div>`;
const seg = (id, items, cur) => `<div class="seg" id="${id}">${items.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v == cur}">${t}</button>`).join('')}</div>`;
const onSeg = (id, fn) => $$('#' + id + ' button').forEach(b => b.onclick = () => fn(b.dataset.v));
// Khung cố định, không cuộn: phần dài được chia thành trang ngang, lật bằng nút, vuốt hoặc lăn chuột.
const COL = 24;
function pager(el, o = {}) {
  let p = o.page || 0, n = 1, x0, y0, t0 = 0, at = null; // at = ô đang gõ
  const bar = document.createElement('div'); bar.className = 'pn';
  bar.innerHTML = `<button aria-label="Trang trước">${ic('toi', 'back')}</button><span aria-live="polite"></span><button aria-label="Trang sau">${ic('toi')}</button>`; el.parentElement.append(bar); // hàng chuyển trang luôn nằm dưới cùng, sau các nút
  const [bp, tx, bn] = bar.children, step = () => el.clientWidth + COL;
  const draw = () => {
    if (!el.isConnected || !el.clientWidth) return;
    n = Math.max(1, Math.round((el.scrollWidth + COL) / step())); p = Math.max(0, Math.min(n - 1, p)); el.scrollLeft = p * step();
    bar.hidden = n < 2 && !o.prev && !o.next && !o.label; tx.textContent = [o.label, n > 1 && `trang ${p + 1}/${n}`].filter(Boolean).join(', ');
    bp.disabled = !p && !o.prev; bn.disabled = p === n - 1 && !o.next;
  };
  const go = (d, edge) => { at = null; if (p + d >= 0 && p + d < n) { p += d; draw(); } else if (edge) (d < 0 ? o.prev : o.next)?.(); };
  const see = x => { p = Math.floor((x.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft + 2) / step()); draw(); };
  bp.onclick = () => go(-1, true); bn.onclick = () => go(1, true);
  // Bàn phím mở hay đóng làm số trang đổi: chia lại xong thì về đúng trang có ô đang gõ. Tự lật trang thì thôi, gõ tiếp thì quay lại.
  const keep = () => at && el.contains(at) && el.clientWidth ? see(at) : draw();
  el.addEventListener('focusin', e => { at = e.target.matches('input,textarea') ? e.target : null; see(e.target); }); el.addEventListener('input', e => { at = e.target; see(at); }); el.onscroll = () => { if (el.scrollTop) el.scrollTop = 0; if (Math.abs(el.scrollLeft - p * step()) > 1) el.scrollLeft = p * step(); };
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1, o.flow); });
  if (!o.still) el.addEventListener('wheel', e => { const d = e.deltaY || e.deltaX; if (e.ctrlKey || Math.abs(d) < 4 || Date.now() - t0 < 350) return; t0 = Date.now(); go(d > 0 ? 1 : -1, false); }, { passive: true });
  new ResizeObserver(keep).observe(el); document.fonts?.ready.then(draw); draw();
  return { draw, see, get page() { return p; } };
}
// Tấm phủ kín khung điện thoại, dùng để chọn đoạn, chọn câu và xem kết quả.
// Tấm phủ kín khung cho danh sách dài; pop() là hộp nhỏ giữa màn hình cho thông báo ngắn.
// icon: khoa, canh, dau, on. Nút chính để trước, nút phụ là class "ghost".
const pop = (title, html, acts, icon) => { const e = sheet(title, html, acts, true); e.querySelector('.card').insertAdjacentHTML('afterbegin', `<span class="badge ${icon}">${ic(icon)}</span>`); return e; };
function sheet(title, html, acts = '', small = false) {
  $('.sheet')?.remove(); const back = document.activeElement, e = document.createElement('div');
  e.className = small === 'chat' ? 'sheet chat' : small ? 'sheet pop' : 'sheet'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', title);
  e.innerHTML = `<div class="row sp"><h2>${title}</h2><button class="x" aria-label="Đóng">✕</button></div><div class="pg">${html}</div>${acts ? `<div class="row acts">${acts}</div>` : ''}`;
  if (small === true) { const c = document.createElement('div'); c.className = 'card'; c.append(...e.childNodes); e.append(c); e.onclick = x => { if (x.target === e) e.shut(); }; }
  app.append(e); e.shut = () => { e.remove(); if (back?.isConnected && back.tagName === 'BUTTON') back.focus(); };
  e.querySelector('.x').onclick = e.shut; e.onkeydown = x => { if (x.key === 'Escape') e.shut(); };
  if (!small) pager(e.querySelector('.pg')); e.querySelector('.x').focus(); return e;
}
const parts = i => { const { t, s } = BOOK[i]; return s ? t.split(' - ').map((x, k) => [`${i + 1}:${s[k]}`, x]) : [[i + 1, t]]; }; // [[số đoạn hay khoảng câu, tiêu đề]]
const head = i => parts(i).map(([k, t]) => `<span class="kh">KHẢI ${k}:</span> ${t}`).join('<br>'); // tiêu đề kèm số đoạn
const chBtn = () => `<button class="pick" id="bc"><span>${head(S.ch - 1)}</span>${ic('toi', 'down')}</button>`;
const onCh = (info, fn) => $('#bc').onclick = () => { sheet('Chọn đoạn', chapters(S.ch, info)); onSeg('chs', fn); };
const chapters = (cur, info) => `<div class="chs" id="chs">${BOOK.map((_, i) => { const [t, ok] = info(i + 1); return `<button data-v="${i + 1}" aria-label="Đoạn ${i + 1}, ${t}${ok ? ', đã xong' : ''}" class="${ok ? 'done' : ''}" aria-pressed="${cur === i + 1}">${i + 1}<small>${t}</small></button>`; }).join('')}</div>`;
const noAuto = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
let voice = null;
const findVoice = () => { voice = self.speechSynthesis?.getVoices().find(v => /^vi/i.test(v.lang)) || null; $$('.say').forEach(b => b.hidden = !voice); };
if (self.speechSynthesis) speechSynthesis.onvoiceschanged = findVoice;
const say = t => { if (!voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .9; speechSynthesis.speak(u); };
const noPaste = e => { e.onpaste = e.ondrop = x => { x.preventDefault(); toast('Phần này cần tự gõ, không dán được.'); }; };

/* ---------- Nhập tên khi vào ---------- */
function gate() {
  const { list } = people(), old = !list.length && get(KEY), had = old && (old.e1 || old.best1 || old.l1 || [old.z2, old.e2, old.v].some(o => Object.keys(o || {}).length));
  document.getElementById('phone').dataset.view = 'ten';
  app.innerHTML = `<div class="wrap gate"><div class="gt">${ic('nguoi', 'avt')}<h2 lang="en">What is your name?</h2><p class="soft">Satan đọc Khải Huyền là biết mình thua. Vào học cho nó tức chơi!</p></div><form class="stack"><input id="gn0" maxlength="60" autocomplete="name" enterkeyhint="go" aria-label="Tên của bạn" placeholder="Ví dụ: Trứng Ung"><button class="main">Vào học</button></form>
  ${had ? '<p class="box soft">Máy này đang có sẵn tiến độ học. Tên nhập lần này sẽ giữ tiến độ đó.</p>' : ''}${list.length ? `<div class="body"><p class="soft">Đã học trên máy này</p><div class="pg">${list.map(x => `<button class="ng" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div></div>` : ''}</div>`;
  const inp = $('#gn0'), go = n => { enter(n); history.replaceState(null, '', location.pathname + location.search); note('mo'); route(); toast(`Chào ${S.name}!`); record(); fetchNew(); setTimeout(invite, 600); }; let asking = false;
  $('form').onsubmit = async x => {
    x.preventDefault(); if (asking) return; const n = tidy(inp.value); if (!n) return inp.focus(), toast('Ghi tên bạn trước nhé.'); inp.blur();
    if (!online() || had || list.some(y => same(y.name, n))) return go(n); // đã có trên máy này thì vào thẳng
    asking = true; let r; try { r = await rpc('ten_co', { p_name: n }); } catch {} asking = false; if (uid !== null) return;
    r ? askPin(n, r.co, () => { go(n); S.np = Date.now(); store(); }) : go(n); // mất mạng thì vẫn vào học, đặt PIN sau
  };
  $$('.ng').forEach(b => b.onclick = () => go(list.find(x => x.id === b.dataset.id).name));
  if (list.length) pager($('.pg')); if (matchMedia('(hover:hover)').matches) inp.focus();
}
// Bấm tên ở trang đầu: sửa tên, đổi người, tổ, chép kết quả, chuyển máy.
function who() {
  sheet('Tiến độ của bạn', `<div class="stack">${field('nm', 'Tên của bạn', `maxlength="60" autocomplete="name" value="${esc(S.name)}"${G ? ' readonly' : ''}`)}<p class="soft">${G ? 'Đang trong tổ nên không đổi tên được. ' : ''}${A ? 'Đã có PIN: sang máy khác nhập đúng tên và PIN là học tiếp.' : 'Tiến độ được giữ trên máy này, lần sau chọn đúng tên là học tiếp.'}${online() ? ' Tên, thời gian online, hoạt động luyện và điểm thi được gửi về cho người quản lý trang.' : ''}</p>${online() && !A ? '<button id="dp">Đặt PIN để học trên mọi máy</button>' : ''}${online() ? '<button id="to">Tổ của tôi</button>' : ''}<button id="rp">Chép kết quả</button><button id="mv">Chuyển máy bằng mã</button></div>`, '<button class="main" id="sw">Đổi người</button>');
  const nm = $('#nm'), rename = async () => { // không được trùng người khác trên máy, có PIN thì không được trùng cả trên máy chủ
    const n = tidy(nm.value); if (G || n === S.name) return true;
    const bad = !n ? 'Ghi tên bạn trước nhé.' : people().list.some(x => x.id !== uid && same(x.name, n)) && 'Tên này đã có người dùng trên máy.';
    if (bad) { nm.value = S.name; toast(bad); return false; }
    if (A) try { await rpc('ten_doi', { p_token: A.token, p_name: n }); } catch (e) { if (!e.msg) throw e; nm.value = S.name; toast(e.msg); return false; }
    if (n === S.name) return true;
    S.book.forEach(b => { if (b.name === S.name) b.name = n; }); named(n); save(); record(); if ($('#who')) $('#who span').textContent = n; $('#who')?.setAttribute('aria-label', `Đang học: ${n}. Đổi người`); toast('Đã đổi tên.'); return true;
  }; nm.onchange = rename;
  const then = (id, fn) => { if ($(id)) $(id).onclick = async () => { if (await rename()) fn(); }; };
  then('#sw', swap); then('#rp', () => copy(report())); then('#mv', () => move()); then('#to', () => group(move)); then('#dp', () => invite(true));
}

/* ---------- Trang đầu ---------- */
// Đợt 2 mở khi thi đúng cả 22 tiêu đề, đợt 3 và phần ôn mở khi đạt đủ 22 đoạn điền chỗ.
const shut = h => h === 'dien-cho' ? !S.e1 : ['thuoc-long', 'on-lai'].includes(h) && (!S.e1 || done2() < N);
const todo = () => S.e1 ? ['lv2', '#dien-cho', `Đã đạt ${done2()}/${N} đoạn.`] : ['lv1', '#tieu-de', `Điểm lv1 cao nhất ${S.best1 || 0}/${N}.`]; // việc cần làm để mở khóa tiếp
const rule = h => h === 'dien-cho' ? `Học xong lv1 mới được vào thi lv2. Cần thi đúng cả ${N} tiêu đề.` : `Học xong lv2 mới được vào thi lv3. Cần thi đạt đủ ${N} khải từ mức Trung bình.`;
const locks = () => document.querySelectorAll('nav a').forEach(a => {
  const u = a.querySelector('use'), h = a.getAttribute('href').slice(1); u.dataset.i ||= u.getAttribute('href');
  u.setAttribute('href', shut(h) ? '#i-khoa' : u.dataset.i); shut(h) ? a.setAttribute('aria-label', a.textContent.trim() + ', đang khóa') : a.removeAttribute('aria-label');
});
function locked() {
  const [lv, to, got] = todo();
  app.innerHTML = `<div class="wrap"><div class="body"><div class="box">${ic('khoa', 'medal')}<h2>Phần này đang khóa</h2><p>${rule(location.hash.slice(1))}</p><p class="soft">${got}</p><div class="row"><a class="btn main" href="${to}">Vào học ${lv}</a></div></div></div></div>`;
}
// Tranh đầu trang: mở lên là Khải 12 (con rồng và người đàn bà), rồi 21 tranh của các đoạn khác theo thứ tự ngẫu nhiên, hết thì quay vòng. Cứ 5 đến 10 giây (ngẫu nhiên) tự sang tranh mới; bấm hay vuốt thì đếm lại từ đầu.
const deck = [11, ...shuffle([...Array(N).keys()].filter(i => i !== 11))]; let at = 0;
let slide = 0;
function hero() {
  const el = $('.hero'), box = $('#ha'), show = () => { const i = deck[at]; box.innerHTML = ART[i](); box.setAttribute('aria-label', `Đoạn ${i + 1}: ${BOOK[i].t}`); };
  const go = d => { at = (at + d + deck.length) % deck.length; show(); box.classList.remove('sang', 'lui'); void box.offsetWidth; box.classList.add(d > 0 ? 'sang' : 'lui'); };
  let held = false; // đang chạm giữ vào tranh hoặc nền thì đứng yên, thả tay ra mới đếm lại
  const auto = () => { clearTimeout(slide); if (!held) slide = setTimeout(() => { if (!el.isConnected) return; if (!document.hidden && !$('.sheet')) { box.removeAttribute('aria-live'); go(1); } auto(); }, 5000 + Math.random() * 5000); };
  el.addEventListener('pointerdown', x => { if (x.target.closest('button')) return; held = true; clearTimeout(slide);
    const off = () => { ['pointerup', 'pointercancel'].forEach(t => removeEventListener(t, off)); held = false; if (el.isConnected) auto(); }; ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, off)); });
  const by = d => { box.setAttribute('aria-live', 'polite'); go(d); auto(); };
  let x0, y0; show(); auto(); $('#hl').onclick = () => by(-1); $('#hr').onclick = () => by(1);
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { const t = e.changedTouches[0], x = t.clientX - x0, y = t.clientY - y0; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) by(x < 0 ? 1 : -1); });
}
function home() {
  const next = !S.e1 ? ['#tieu-de', S.best1 ? 'Học tiếp' : 'Bắt đầu học'] : done2() < N ? ['#dien-cho', 'Học tiếp'] : done3() < TOTAL ? ['#thuoc-long', 'Học tiếp'] : ['#doc', 'Đọc lại cả sách'];
  const d = shut('on-lai') ? 0 : due().length, p = Math.floor(((S.e1 ? 1 : 0) + done2() / N + done3() / TOTAL) / 3 * 100);
  const steps = [['#tieu-de', 'Thuộc tiêu đề', 'Nhớ tên 22 đoạn', S.e1 ? N : Math.min(N, S.best1 || 0), N, !!S.e1], ['#dien-cho', 'Điền chỗ trống', S.e1 && easyAll() < N ? `Mức Dễ ${easyAll()}/${N} khải` : 'Điền từ còn thiếu', done2(), N, done2() === N], ['#thuoc-long', 'Từng câu từng chữ', `Viết lại ${TOTAL} câu`, done3(), TOTAL, done3() === TOTAL]];
  const now = steps.findIndex(x => !x[5]), left = steps.filter(x => !x[5]).length;
  const step = ([h, t, sub, n, m, ok], i) => `<li class="${ok && !shut(h.slice(1)) ? 'past' : i === now ? 'now' : ''}${shut(h.slice(1)) ? ' lock' : ''}"><a class="step" href="${h}"${i === now ? ' aria-current="step"' : ''}><span class="node">${shut(h.slice(1)) ? ic('khoa') : ok ? ic('dau') : i + 1}</span><span class="st"><b>${t}</b><small>${shut(h.slice(1)) ? `Xong đợt ${i} mới mở` : ok ? 'Đã hoàn thành' : sub}</small>${!ok && (n || i === now) ? bar(n / m) : ''}</span><span class="ct"><b>${n}</b>/${m}</span>${ic('toi', 'go')}</a></li>`;
  app.innerHTML = `<div class="hero"><button class="hb" id="hl" aria-label="Ảnh trước">${ic('toi', 'back')}</button><div id="ha" role="img" aria-live="polite"></div><p id="hq">Đố bạn đây là Khải đoạn mấy?</p><button class="hb" id="hr" aria-label="Ảnh sau">${ic('toi')}</button><button id="who" aria-label="Đang học: ${esc(S.name)}. Đổi người">${ic('nguoi', 'avt')}<span>${esc(S.name)}</span></button></div>
  <div class="wrap home"><div class="row sp hd"><div><h2>Lộ trình</h2><small>${left ? `Đợt ${now + 1} trong 3` : 'Đã xong cả ba đợt'}</small></div><div class="ring" role="img" aria-label="Hoàn thành ${p}%"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20.500"/><circle cx="24" cy="24" r="20.500" pathLength="100" stroke-dasharray="${p} 100"/></svg><b>${p}%</b></div></div><ol class="road">${steps.map(step).join('')}<li class="tn${S.e4 ? ' past' : ''}"><a class="step" href="#tot-nghiep"><span class="node">${ic(S.e4 ? 'dau' : 'mu')}</span><span class="st"><b>Thi tốt nghiệp</b><small>${S.e4 ? 'Đã đạt' : S.g4 ? `Đang thi, đã viết ${wrote4(S.g4.a)}/${M4} ý` : `${EXAM.length} câu, luôn mở`}</small></span><span class="ct"><b>${S.b4 || 0}</b>/${M4}</span>${ic('toi', 'go')}</a></li></ol><div class="row acts cta"><a class="btn main" href="${next[0]}">${next[1]}</a>${d ? `<a class="btn" href="#on-lai" aria-label="Ôn lại ${d} câu tới hạn">${ic('on')}Ôn ${d} câu</a>` : ''}</div></div>`;
  hero(); $('#who').onclick = who;
}

/* ---------- Mức khó và kéo thả ---------- */
const LV = [['de', 'Dễ'], ['tb', 'Trung bình'], ['kho', 'Khó']];
const levels = (id, cur, lock = []) => `<div class="seg lvs" id="${id}">${LV.map(([v, t]) => { const off = lock.includes(v); return `<button data-v="${v}" aria-pressed="${v === cur}"${off ? ` class="off" aria-label="${t}, đang khóa"` : ''}>${off ? ic('khoa') : ''}${t}</button>`; }).join('')}</div>`;
// Khay gợi ý: kéo từ thả vào ô, hoặc chạm từ để điền vào ô đang chọn.
// Mỗi lượt chỉ bày vài từ, luôn có từ đúng của ô đang chọn, để khay vừa khung.
function tray(gs, box, extra, max, pg, done, keep, tell) {
  let cur = 0;
  const focus = i => { gs.forEach(g => g.classList.remove('cur')); cur = i; if (!gs[i]) return; gs[i].classList.add('cur');
    const all = shuffle([...box.querySelectorAll('.chip')]), hit = all.find(b => b.textContent === gs[i].dataset.w), on = new Set([hit, ...all.filter(b => b !== hit)].slice(0, max));
    all.forEach((b, k) => { b.hidden = !on.has(b); b.style.order = k; }); pg.see(gs[i]); };
  const put = (b, g) => {
    if (!g || g.classList.contains('ok')) return;
    const ok = fits(g, b.textContent); tell?.(g, ok);
    if (!ok) { [b, g].forEach(x => x.classList.add('no')); setTimeout(() => [b, g].forEach(x => x.classList.remove('no')), 500); return; }
    b.remove(); g.value = g.dataset.w; g.classList.add('ok'); keep?.(g);
    const from = gs.indexOf(g), left = [...gs.keys()].filter(i => !gs[i].classList.contains('ok'));
    if (!left.length) { focus(-1); box.innerHTML = `<b class="fix">Đúng hết rồi!</b>`; done?.(); return; }
    focus(left.find(i => i > from) ?? left[0]);
  };
  gs.forEach((g, i) => { g.readOnly = true; g.tabIndex = -1; g.onclick = () => g.classList.contains('ok') || focus(i); });
  box.innerHTML = shuffle([...gs.filter(g => !g.classList.contains('ok')).map(g => g.dataset.w), ...extra]).map(w => `<button class="chip">${esc(w)}</button>`).join('');
  box.querySelectorAll('button').forEach(b => {
    let x0, y0, ghost, over, x, y, moved;
    const end = () => { ghost?.remove(); ghost = null; b.classList.remove('lift'); over?.classList.remove('over'); };
    b.onpointerdown = e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; moved = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      if (!ghost) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return; moved = true; ghost = b.cloneNode(true); ghost.className = 'chip ghost'; document.body.append(ghost); b.classList.add('lift'); }
      x = e.clientX; y = e.clientY; ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-70%)`;
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.gap'); if (t !== over) { over?.classList.remove('over'); over = t; over?.classList.add('over'); }
    };
    b.onpointerup = () => { if (!ghost) return; end(); over = null; put(b, document.elementFromPoint(x, y)?.closest('.gap')); };
    b.onpointercancel = () => { end(); over = null; };
    b.onclick = () => { if (moved) { moved = false; return; } const g = gs[cur]; put(b, g); };
  });
  focus(Math.max(0, gs.findIndex(g => !g.classList.contains('ok'))));
}

// Thanh tiến độ của lượt luyện, kèm nút Khởi động lại (#rs) đưa lượt này về 0.
const prog = (n, t, tx) => `<div class="tien">${bar(n / t)}<div class="row sp"><p class="soft" aria-live="polite">${tx}</p><button id="rs">${ic('on')}Khởi động lại</button></div></div>`;
const onReset = (t, go) => $('#rs').onclick = () => {
  const e = pop('Khởi động lại?', `<p>Lượt luyện này về <b>0/${t}</b> và làm lại từ đầu. Những phần đã đạt và đã mở khóa vẫn giữ nguyên.</p>`, '<button class="main" id="ry">Khởi động lại</button><button class="ghost" id="ls">Để sau</button>', 'on');
  $('#ls').onclick = e.shut; $('#ry').onclick = () => { e.remove(); go(); };
};

/* ---------- Đợt 1: tiêu đề ---------- */
let m1 = 'hoc';
// Phần thi mở khi luyện một lượt đủ 22 tiêu đề và đúng ngay lần đầu từ PASS1 câu. S.l1 = lượt luyện tốt nhất. Ai đã thi được mức đó từ trước thì khỏi luyện lại.
const PASS1 = 20, open1 = () => !!S.e1 || Math.max(S.l1 || 0, S.best1 || 0) >= PASS1;
const pool = () => shuffle([...Array(N).keys()]); // luôn đủ 22 tiêu đề, ngẫu nhiên
// Đang thi mà rời đi thì phải bỏ bài: hỏi trước, đồng ý mới cho đi.
const wrote = () => Object.values(S.d1?.a || {}).filter(v => v.trim()).length, inExam = () => !!S.d1;
function quit(go) {
  const end = () => { if (S.d1) { S.d1 = null; save(); } go(); };
  const n = wrote(); if (!n) return end(); // chưa viết chữ nào thì không cần hỏi
  const e = pop('Bỏ bài thi?', `<p>Đã viết ${n}/${S.d1.order.length} tiêu đề. Rời đi là <b>mất hết</b>, lần sau thi lại từ đầu.</p>`, '<button class="main" id="st">Làm tiếp</button><button class="ghost bad" id="qt">Bỏ bài, rời đi</button>', 'canh');
  $('#st').onclick = e.shut; $('#qt').onclick = () => { e.remove(); end(); }; $('#st').focus();
}
function titles() {
  if (inExam()) m1 = 'thi'; else if (m1 === 'thi' && !open1()) m1 = 'luyen';
  const off = !open1() && !inExam();
  app.innerHTML = `<div class="wrap"><div class="top">${seg('m1', [['hoc', 'Học'], ['luyen', 'Luyện'], ['thi', off ? ic('khoa') + 'Thi' : 'Thi']], m1)}</div><div id="p" class="body"></div></div>`;
  if (off) { const b = $('#m1 [data-v=thi]'); b.classList.add('off'); b.setAttribute('aria-label', 'Thi, đang khóa'); }
  onSeg('m1', v => { if (v === 'thi' && inExam()) return;
    if (v === 'thi' && !open1()) {
      const e = pop('Phần thi đang khóa', `<p>Luyện một lượt đủ ${N} tiêu đề, đúng ngay lần đầu từ <b>${PASS1}/${N}</b> câu thì mới được thi. ${S.l1 ? `Lượt tốt nhất ${S.l1}/${N}.` : 'Chưa luyện xong lượt nào.'}</p>`, '<button class="main" id="lt">Vào luyện</button><button class="ghost" id="ls">Để sau</button>', 'khoa');
      $('#ls').onclick = e.shut; $('#lt').onclick = () => { m1 = 'luyen'; titles(); }; return;
    } quit(() => { m1 = v; titles(); }); });
  ({ hoc: t1study, luyen: t1quiz, thi: t1exam })[m1]();
}
// Mỗi trang xếp được bao nhiêu khải thì xếp bấy nhiêu; màn hình thấp thì thu chữ dần (f1 đến f4) để cả 22 khải không quá 5 trang.
function five(el, ol) {
  const fit = () => { if (!el.isConnected || !el.clientWidth) return;
    const use = k => { ol.className = `list five${k ? ' f' + k : ''}`; return Math.round((el.scrollWidth + COL) / (el.clientWidth + COL)); };
    let k = 0, n; while ((n = use(k)) > Math.ceil(N / 5) && k < 4) k++;
    for (let j = k + 1; j < 3; j++) { const m = use(j); if (m < n) { n = m; k = j; } } // thu chữ nhẹ mà bớt được một trang thì thu
    use(k); };
  fit(); new ResizeObserver(fit).observe(el); document.fonts?.ready.then(fit);
}
function t1study(page = 0) {
  $('#p').innerHTML = `<div class="pg"><ol class="list five">${BOOK.map((c, i) => `<li><b class="n">${i + 1}</b><div><div class="t">${head(i)}</div>${c.h.length > 1 || c.h[0][1] !== c.t ? `<div class="soft">${c.h.map(h => h[1]).join('; ')}</div>` : ''}</div></li>`).join('')}</ol></div>`;
  five($('.pg'), $('.five'));
  pager($('.pg'), { page });
}
// Đi hết 22 tiêu đề, câu sai được hỏi lại ở cuối. Lượt đang làm nằm trong S.q1 nên lần sau vào vẫn đúng câu đó, cùng các lựa chọn đó (now).
function t1quiz() {
  if (!S.q1) { S.q1 = { list: pool(), total: N, ok: 0, miss: [], now: null }; store(); }
  const q1 = S.q1, again = () => { if (S.q1?.list.length) note('lamlai', { lv: 1 }); S.q1 = null; t1quiz(); };
  if (!q1.list.length) {
    const good = q1.total - q1.miss.length, was = open1(); if (good > (S.l1 || 0)) { S.l1 = good; save(); }
    const can = open1(); if (can && !was) { titles(); toast('Phần thi đã mở!'); return; }
    $('#p').innerHTML = `<div class="box">${ic('ten', 'medal')}<h2>Xong ${q1.total} tiêu đề</h2><p>Đúng ngay lần đầu ${good} / ${q1.total}.${q1.miss.length ? ` Nên xem lại đoạn ${[...q1.miss].map(i => i + 1).sort((a, b) => a - b).join(', ')}.` : can ? ' Sẵn sàng thi rồi!' : ''}</p>${can ? '' : `<p class="soft">Muốn mở phần thi: đúng ngay lần đầu từ ${PASS1}/${N} câu.</p>`}<div class="row"><button${can ? '' : ' class="main"'} id="ag">Luyện lại</button>${can ? '<button class="main" id="ex">Sang phần thi</button>' : ''}</div></div>`;
    $('#ag').onclick = again; if (can) $('#ex').onclick = () => { m1 = 'thi'; S.q1 = null; store(); titles(); }; return;
  }
  const i = q1.list[0]; if (!q1.now) {
    const used = new Set([BOOK[i].t]), near = shuffle([...Array(N).keys()].filter(k => k !== i)).sort((a, b) => (Math.abs(a - i) > 4) - (Math.abs(b - i) > 4)).filter(k => !used.has(BOOK[k].t) && used.add(BOOK[k].t)).slice(0, 3), opts = shuffle([i, ...near]);
    q1.now = { rev: Math.random() < .5, opts }; store();
  }
  const { rev, opts } = q1.now;
  $('#p').innerHTML = `${prog(q1.ok, q1.total, `Đã xong ${q1.ok} / ${q1.total}${q1.miss.length ? `, sai ${q1.miss.length} câu` : ''}`)}<div class="pg"><h2>${rev ? `“${BOOK[i].t}” là tiêu đề Khải đoạn mấy?` : `Khải đoạn ${i + 1} có tiêu đề là gì?`}</h2><div class="quiz">${opts.map(o => `<button data-o="${o}">${rev ? 'Khải đoạn ' + (o + 1) : BOOK[o].t}</button>`).join('')}</div></div><div id="nx"></div>`;
  pager($('.pg')); onReset(q1.total, again);
  $$('.quiz button').forEach(b => b.onclick = () => {
    const ok = +b.dataset.o === i; $$('.quiz button').forEach(x => { x.disabled = true; if (+x.dataset.o === i) x.classList.add('ok'); });
    q1.list.shift(); q1.now = null; note('luyen', { lv: 1, ch: i + 1, score: +ok, total: 1 }); if (ok && !q1.list.length) note('xong', { lv: 1, score: q1.total - q1.miss.length, total: q1.total });
    if (ok) { q1.ok++; store(); setTimeout(() => S.q1 === q1 && $('.quiz') && t1quiz(), 650); }
    else { if (!q1.miss.includes(i)) q1.miss.push(i); q1.list.push(i); store(); b.classList.add('no'); $('#nx').innerHTML = '<button class="main">Câu tiếp</button>'; $('#nx button').onclick = t1quiz; $('#nx button').focus(); }
  });
}
function t1exam() {
  S.d1 ||= { order: pool(), a: {} }; const d = S.d1, M = d.order.length; d.order.sort((a, b) => a - b); // luôn theo thứ tự đoạn, kể cả bài dở của bản cũ
  $('#p').innerHTML = `<div class="pg exam"><p class="soft">Viết tiêu đề ${M} đoạn theo trí nhớ, đúng dấu tiếng Việt; dùng từ đồng nghĩa vẫn được tính. ${M < N ? 'Đây là thi thử; đúng đủ 22 mới đạt đợt 1.' : 'Đúng cả 22 là đạt đợt 1.'} Rời phần thi là phải làm lại từ đầu.</p>${S.e1 ? `<p class="fix">Bạn đã đạt đợt 1 ngày ${esc(S.e1)}.</p>` : ''}<ol class="list">${d.order.map(i => `<li><b class="n">${i + 1}</b><div><textarea id="t${i}" class="td" rows="1" enterkeyhint="next" aria-label="Tiêu đề đoạn ${i + 1}"${BOOK[i].s ? ` placeholder="Viết cả ${parts(i).map(p => p[0]).join(' và ')}"` : ''} ${noAuto}></textarea><div class="fix" id="f${i}"></div></div></li>`).join('')}</ol></div><button class="main" id="go">Chấm bài</button>`;
  // Ô cao dần theo chữ: dài quá thì xuống dòng. Enter sang ô kế, không chèn dòng mới (bàn phím điện thoại có khi chỉ báo qua input).
  const grow = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + e.offsetHeight - e.clientHeight + 'px'; }, next = i => $('#t' + d.order[d.order.indexOf(i) + 1])?.focus();
  d.order.forEach(i => { const e = $('#t' + i); e.value = d.a[i] || ''; noPaste(e);
    e.oninput = () => { const br = e.value.includes('\n'); if (br) e.value = e.value.replace(/\s*\n\s*/g, ' ').trimEnd(); d.a[i] = e.value; save(); grow(e); if (br) setTimeout(next, 0, i); };
    e.onkeydown = x => { if (x.key === 'Enter' && !x.isComposing) { x.preventDefault(); next(i); } }; });
  const fit = () => $$('.td').forEach(grow); fit(); let w = 0;
  new ResizeObserver(([x]) => { if (x.contentRect.width !== w) { w = x.contentRect.width; fit(); } }).observe($('.pg')); // xoay máy thì đo lại
  const pg = pager($('.pg')); document.fonts?.ready.then(() => { fit(); pg.draw(); });
  $('#go').onclick = () => {
    let n = 0; d.order.forEach(i => { const e = $('#t' + i), typed = e.value.normalize('NFC').replace(BOOK[i].s ? new RegExp(`(khải\\s*)?${i + 1}\\s*[:.]\\s*(${BOOK[i].s.join('|').replace(/-/g, '\\s*[-–]\\s*')})(?!\\d)\\s*[:.,-]?`, 'giu') : /$^/, ' ').replace(new RegExp(`^\\s*khải\\s*${i + 1}(?!\\d)\\s*[:.,-]?\\s*`, 'iu'), ''), ok = gist(typed) === gist(BOOK[i].t); n += ok; e.readOnly = true; e.classList.add(ok ? 'ok' : 'no'); if (loose(typed) !== loose(BOOK[i].t)) $('#f' + i).textContent = (ok ? 'Đáp án gốc: ' : '') + (BOOK[i].s ? parts(i).map(p => `Khải ${p[0]}: ${p[1]}`).join('. ') : BOOK[i].t); });
    S.best1 = Math.max(S.best1 || 0, n); S.d1 = null; $('.exam').classList.remove('exam'); if (n === N) S.e1 ||= today(); save(); logExam({ lv: 1, score: n, total: M }); locks(); place();
    pg.draw(); $('#go').textContent = 'Thi lại'; $('#go').onclick = titles;
    if (!finish()) { pop(`Đúng ${n} / ${M}`, `<p>${n < M ? 'Xem lại những ô đỏ, học thêm rồi thi lại nhé.' : M < N ? 'Giỏi lắm! Giờ thi đủ 22 tiêu đề nhé.' : 'Bạn đã qua đợt 1. Đợt 2 đã mở.'}</p>`, n === N ? '<a class="btn main" href="#dien-cho">Sang đợt 2</a>' : '<button class="main" id="xl">Xem lại bài</button>', n === M ? 'dau' : 'on'); if ($('#xl')) $('#xl').onclick = $('.sheet').shut; }
  };
}

// Vào mỗi đoạn thì xem tranh tiêu đề trước, bấm nút mới tới bài. opened = đoạn đã mở.
let opened = '';
const TIP = { de: 'Kéo từ gợi ý vào chỗ trống', tb: 'Tự gõ 2 đến 3 từ còn thiếu', kho: 'Tự gõ cả cụm từ dài còn thiếu' };
function intro(el, id, tip, go) {
  const c = S.ch; if (opened === id + c) return false;
  el.innerHTML = `<div class="intro">${ART[c - 1]()}<div class="cap"><small>Đoạn ${c}, ${VS(c).length} câu</small><h2>${BOOK[c - 1].s ? head(c - 1) : BOOK[c - 1].t}</h2><p class="soft">${tip}</p></div></div><button class="main" id="st1">Vào làm bài</button>`;
  $('#st1').onclick = () => { opened = id + c; go(); }; return true;
}

/* ---------- Đợt 2: điền chỗ trống ---------- */
let m2 = 'luyen';
// Lượt luyện của từng khải ở từng mức, nhớ để lần sau vào làm tiếp: p = phần đang làm, z = [phần đã xong], w = {phần: {bl: ô trống, a: {ô: [chữ đã điền, 1 nếu đúng]}}}.
// Khởi động lại chỉ xóa lượt này, không động tới S.z2 (thành tích để mở khóa).
const run2 = (lv, c) => (S.r2 ||= {})[lv + c] ||= { p: 0, z: lv === 'de' ? [...S.z2?.[c] || []] : [], w: {} };
const words = v => v.split(' ').map(w => { const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u); return { a: m[1], w: m[2], z: m[3] }; });
const VS = c => BOOK[c - 1].v;
function pick(c, vs, lv) { // ô trống = [từ bắt đầu, số từ], chọn ngẫu nhiên: Dễ 1 từ, Trung bình 2-3 từ liền nhau, Khó cụm 3-5 từ
  const out = {};
  vs.forEach(n => {
    const ws = words(VS(c)[n - 1]), got = [];
    if (lv === 'kho') { let i = Math.random() * 3 | 0; while (i < ws.length) { const len = Math.min(3 + (Math.random() * 3 | 0), ws.length - i); got.push([i, len]); i += len + 3 + (Math.random() * 2 | 0); } }
    else if (lv === 'tb') {
      const want = Math.max(1, Math.round(ws.length * .12)), apart = (i, len) => got.every(([a, n]) => i > a + n || a > i + len); // hai ô cách nhau ít nhất 1 từ
      for (const cross of [false, true]) for (const i of shuffle([...ws.keys()])) { // ưu tiên cụm không vắt qua dấu câu
        const len = Math.min(2 + (Math.random() * 2 | 0), ws.length), run = ws.slice(i, i + len);
        if (got.length >= want || cross && got.length) break;
        if (run.length === len && run.every(w => w.w) && (cross || run.slice(0, -1).every(w => !w.z)) && apart(i, len)) got.push([i, len]);
      }
    }
    else { const can = shuffle([...ws.keys()].filter(i => ws[i].w)), want = ws.length > 24 ? 2 : 1; for (const i of can) { if (got.length >= want) break; if (!got.some(g => Math.abs(g[0] - i) < 2)) got.push([i, 1]); } }
    out[n] = got.sort((a, b) => a[0] - b[0]);
  });
  return out;
}
const span = (ws, i, len) => ws.slice(i, i + len).map((w, k) => (k ? w.a : '') + w.w + (k < len - 1 ? w.z : '')).join(' ');
function gapsHtml(c, bl) {
  return Object.keys(bl).map(Number).map(n => {
    const ws = words(VS(c)[n - 1]), out = [];
    for (let i = 0; i < ws.length;) { const g = bl[n].map(x => [x].flat()).find(x => x[0] === i); if (!g) { out.push(esc(ws[i].a + ws[i].w + ws[i].z)); i++; continue; }
      const len = g[1] || 1, w = span(ws, i, len); out.push(`${esc(ws[i].a)}<input class="gap${len > 1 ? ' long' : ''}" id="g${n}-${i}" data-w="${esc(w)}" style="width:${Math.round(w.length * (len > 1 ? .95 : 1)) + 3}ch" aria-label="Ô trống câu ${n}, ${len} từ" ${noAuto}>${esc(ws[i + len - 1].z)}`); i += len; }
    return `<p><sup>${n}</sup>${out.join(' ')}</p>`; }).join('');
}
const right = g => g.classList.contains('long') ? loose(g.value) === loose(g.dataset.w) : fits(g);
const reveal = g => { const f = document.createElement('span'); f.className = 'fix'; f.textContent = ' ' + g.dataset.w; g.after(f); };
// Mức Dễ của một đoạn xong khi mọi phần (3 câu một phần) đã điền đúng hết. Xong Dễ cả 22 khải mới mở Trung bình, đạt Trung bình cả 22 khải mới mở Khó.
// S.z2 = {đoạn: [phần đã xong]}. Đoạn đã từng thi từ trước thì coi như đã qua mức Dễ.
const parts2 = c => Math.ceil(VS(c).length / 3), easy = c => S.z2?.[c]?.length || 0;
const easyOk = c => easy(c) >= parts2(c) || S.e2[c] !== undefined || !!S.d2[c] || !!S.d2[c + 'k'];
const nums = [...Array(N).keys()].map(i => i + 1), pass2 = c => S.e2[c] >= PASS2, easyAll = () => nums.filter(easyOk).length;
const shut2 = () => easyAll() < N ? ['tb', 'kho'] : done2() < N ? ['kho'] : [];
const after = (c, ok) => [...nums.slice(c), ...nums.slice(0, c)].find(i => !ok(i)); // khải kế tiếp chưa xong
function blanks() {
  const c = S.c2 = S.ch, V = VS(c).length; if (shut2().includes(S.l2)) S.l2 = shut2().includes('tb') ? 'de' : 'tb'; const lv = S.l2 || 'de'; if (lv === 'de') m2 = 'luyen'; S.m2 = m2; store();
  const sc = lv === 'kho' ? S.h2 || {} : S.e2, info = i => [VS(i).length + ' câu', lv === 'de' ? easyOk(i) : sc[i] >= PASS2]; // tô đỏ là đã xong ở mức đang chọn
  app.innerHTML = `<div class="wrap"><div class="top">${levels('l2', lv, shut2())}${chBtn()}${lv === 'de' ? '' : seg('m2', [['luyen', 'Luyện'], ['thi', 'Thi cả đoạn']], m2)}</div><div id="p" class="body"></div></div>`;
  const goL2 = v => {
    if (!shut2().includes(v)) { S.l2 = v; save(); blanks(); return; }
    const de = shut2().includes('tb'), to = de ? after(c - 1, easyOk) : after(c - 1, pass2);
    const e = pop(`${v === 'tb' ? 'Trung bình' : 'Khó'} đang khóa`, `<p>${v === 'tb' ? `Làm xong mức Dễ của cả <b>${N} khải</b> mới mở Trung bình.` : `Thi đạt từ ${PASS2}% ở mức Trung bình cả <b>${N} khải</b> mới mở Khó.`} ${de ? `Đã xong mức Dễ ${easyAll()}/${N} khải.` : `Đã đạt ${done2()}/${N} khải.`}</p>`, `<button class="main" id="ez">Làm Khải ${to}</button><button class="ghost" id="ls">Để sau</button>`, 'khoa');
    $('#ls').onclick = e.shut; $('#ez').onclick = () => { if (S.ch === to && lv === (de ? 'de' : 'tb')) return e.shut(); S.ch = to; S.l2 = de ? 'de' : 'tb'; save(); blanks(); };
  };
  onSeg('l2', goL2);
  onSeg('m2', v => { m2 = v; blanks(); });
  onCh(info, v => { S.ch = +v; save(); blanks(); });
  if (intro($('#p'), 'l2', TIP[lv], blanks)) return;
  if (m2 === 'thi') return f2exam(V, lv);
  const pages = parts2(c), R = run2(lv, c), page = R.p = Math.min(R.p, pages - 1);
  const vs = [...Array(V).keys()].map(i => i + 1).slice(page * 3, page * 3 + 3), W = R.w[page] ||= { bl: pick(c, vs, lv), a: {} }, bl = W.bl; store();
  const count = () => `Đã xong ${R.z.length} / ${pages} phần`, keep = g => { W.a[g.id] = [g.value, g.classList.contains('ok') ? 1 : 0]; store(); };
  const at = { lv: 2, ch: c, level: lv, part: page + 1 }, tell = (g, ok) => note('luyen', { ...at, vs: +g.id.slice(1).split('-')[0], score: +ok, total: 1 });
  // Xong một phần: ghi vào lượt, bỏ ô trống cũ, lần sau vào thì đứng ở phần chưa xong kế tiếp.
  const did = () => {
    if (!R.z.includes(page)) R.z.push(page); delete R.w[page]; note('xong', { ...at, score: R.z.length, total: pages });
    const left = [...Array(pages).keys()].map(i => (page + 1 + i) % pages).find(i => !R.z.includes(i)); if (left !== undefined) R.p = left; store();
    $('.tien i').style.width = R.z.length / pages * 100 + '%'; $('.tien p').textContent = count(); return left;
  };
  $('#p').innerHTML = `${prog(R.z.length, pages, count())}<div class="scr pg">${gapsHtml(c, bl)}</div>${lv === 'de' ? '<div class="chips" id="cp"></div>' : '<div class="row acts"><button class="main" id="ck">Kiểm tra</button><button id="nw">Đổi ô trống</button></div>'}`;
  const turn = d => { R.p = page + d; blanks(); };
  onReset(pages, () => { note('lamlai', { lv: 2, ch: c, level: lv }); S.r2[lv + c] = { p: 0, z: [], w: {} }; blanks(); });
  const pg = pager($('.pg'), { label: `Câu ${vs[0]}-${vs.at(-1)}`, prev: page && (() => turn(-1)), next: page < pages - 1 && (() => turn(1)) });
  const gs = $$('.gap'); gs.forEach(g => { const [t, ok] = W.a[g.id] || []; if (t) g.value = t; if (ok) { g.classList.add('ok'); g.readOnly = true; } });
  if (lv === 'de') { const other = shuffle(vs.flatMap(n => words(VS(c)[n - 1])).map(w => w.w).filter(w => w && !gs.some(g => fits(g, w)))).slice(0, 2); return tray(gs, $('#cp'), other, 6, pg, () => {
    const had = easyOk(c), z = (S.z2 ||= {})[c] ||= []; if (!z.includes(page)) z.push(page); save(); const left = did();
    $('#cp').innerHTML = `<b class="fix">Đúng hết rồi! Xong ${R.z.length}/${pages} phần.</b>${left === undefined ? '' : '<button class="main" id="tg">Phần tiếp</button>'}`; if ($('#tg')) $('#tg').onclick = blanks;
    if (had || !easyOk(c)) return;
    const n = easyAll(), nk = after(c, easyOk), go = n === N ? () => goL2('tb') : () => { S.ch = nk; save(); blanks(); };
    if (n === N) { $('#l2').outerHTML = levels('l2', 'de', shut2()); onSeg('l2', goL2); }
    const e = pop(n === N ? 'Xong mức Dễ' : `Xong Khải ${c}`, `<p>${n === N ? `Đã xong cả ${N} khải. Mức Trung bình đã mở!` : `Mức Dễ đã xong ${n}/${N} khải. Đủ ${N} khải thì mở Trung bình.`}</p>`, `<button class="main" id="tb2">${n === N ? 'Sang Trung bình' : `Sang Khải ${nk}`}</button><button class="ghost" id="ls">Ở lại</button>`, 'dau');
    $('#ls').onclick = e.shut; $('#tb2').onclick = go;
  }, keep, tell); }
  $('#nw').onclick = () => { delete R.w[page]; R.p = page; blanks(); };
  typed(gs, pg, () => { const left = did(); toast(`Đúng hết rồi! Xong ${R.z.length}/${pages} phần.`); if (left !== undefined) { const b = $('#ck'); b.textContent = 'Phần tiếp'; b.disabled = false; b.onclick = blanks; } }, keep, tell, () => note('dapan', at));
}
// Tự gõ vào ô trống (Trung bình, Khó): Enter để chấm từng ô, nút Kiểm tra (#ck) chấm hết, còn sai mới cho xem đáp án.
function typed(gs, pg, done, keep, tell, shown) {
  const ok = g => { g.classList.add('ok'); g.readOnly = true; keep?.(g); };
  gs.forEach((g, i) => { g.oninput = () => { g.classList.remove('no'); keep?.(g); }; g.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing || !g.value.trim() || g.readOnly) return; tell?.(g, right(g)); if (right(g)) { ok(g); if (gs.every(x => x.readOnly)) done(); else gs.find((x, k) => k > i && !x.readOnly)?.focus(); } else { g.classList.add('no'); g.select(); } }; });
  $('#ck').onclick = () => {
    let bad = 0; gs.forEach(g => { if (g.readOnly) return; if (g.value.trim()) tell?.(g, right(g)); if (right(g)) ok(g); else { bad++; g.classList.add('no'); } });
    if (!bad) return done();
    $('#ck').textContent = 'Xem đáp án'; $('#ck').onclick = () => { shown?.(); gs.filter(g => !g.readOnly).forEach(g => { g.readOnly = true; reveal(g); }); $('#ck').disabled = true; pg.draw(); }; toast(`Còn ${bad} ô chưa đúng.`);
    gs.forEach(g => g.addEventListener('input', () => { if ($('#ck').textContent === 'Xem đáp án') { $('#ck').textContent = 'Kiểm tra'; $('#ck').onclick = check; } }, { once: true }));
  };
  const check = $('#ck').onclick;
}
function f2exam(V, lv) {
  const c = S.ch, key = lv === 'kho' ? c + 'k' : c, d = S.d2[key] ||= { b: pick(c, [...Array(V).keys()].map(i => i + 1), lv), a: {} };
  $('#p').innerHTML = `<div class="scr pg exam"><p class="soft note">Tự gõ hết các ô rồi chấm một lần, đúng từ ${PASS2}% là đạt.${S.h2?.[c] >= PASS2 ? ' <b class="fix">Bạn đã đạt đoạn này ở mức Khó.</b>' : ''}</p>${gapsHtml(c, d.b)}</div><button class="main" id="go">Chấm bài</button>`;
  const gs = $$('.gap'), pg = pager($('.pg'));
  gs.forEach((g, i) => { g.value = d.a[g.id] || ''; noPaste(g); g.oninput = () => { d.a[g.id] = g.value; save(); }; g.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) gs[i + 1]?.focus(); }; });
  $('#go').onclick = () => {
    let n = 0; gs.forEach(g => { const ok = right(g); n += ok; g.readOnly = true; g.classList.add(ok ? 'ok' : 'no'); if (!ok) reveal(g); });
    const p = Math.floor(n / gs.length * 100), was = done2(); S.e2[c] = Math.max(S.e2[c] || 0, p); if (lv === 'kho') (S.h2 ||= {})[c] = Math.max(S.h2[c] || 0, p); delete S.d2[key]; $('.exam').classList.remove('exam'); save(); logExam({ lv: 2, ch: c, level: lv, score: n, total: gs.length }); locks();
    if (was < N && done2() === N) $('#l2 [data-v=kho]').outerHTML = '<button data-v="kho" aria-pressed="false">Khó</button>', $('#l2 [data-v=kho]').onclick = () => { S.l2 = 'kho'; save(); blanks(); };
    pg.draw(); const up = p >= PASS2 && c < N, on = () => { if (up) S.ch++; save(); blanks(); }, tx = up ? `Sang đoạn ${c + 1}` : 'Thi lại';
    $('#go').textContent = tx; $('#go').onclick = on;
    if (!finish()) { pop(`${p >= PASS2 ? 'Đạt' : 'Chưa đạt'}: ${p}%`, `<p>Đúng ${n}/${gs.length} ô. ${p < PASS2 ? `Cần từ ${PASS2}%, luyện thêm rồi thi lại nhé.` : was < N && done2() === N ? 'Đã đạt đủ 22 khải. Mức Khó và đợt 3 đã mở!' : ''}</p>`, `<button class="main" id="on">${tx}</button><button class="ghost" id="xl">Xem ${p === 100 ? 'lại bài' : 'đáp án'}</button>`, p >= PASS2 ? 'dau' : 'on'); $('#xl').onclick = $('.sheet').shut; $('#on').onclick = on; }
  };
}

/* ---------- Đợt 4: thi tốt nghiệp (thi.js), không khóa ---------- */
// S.b4: điểm thi cao nhất, S.e4: ngày đạt, S.l4: lượt luyện đủ 100 ý tốt nhất, S.q4: lượt luyện đang làm, S.g4: bài thi đang viết (rời đi vẫn giữ, t: lúc sửa cuối), S.z4: lúc nộp gần nhất, S.r4: bài vừa chấm. Ý số k của câu i có mã "i.k".
const PASS4 = 80, SO = ['①', '②', '③', '④'], IDS = EXAM.flatMap((x, i) => x.a.map((_, k) => i + '.' + k)), M4 = IDS.length, part4 = id => { const [i, k] = id.split('.').map(Number); return [i, k, EXAM[i].a[k]]; };
let m4 = 'hoc', cover = false, look4 = 0, looked4 = -1;
const rich = t => esc(t).replace(/\n/g, '<br>'), mark4 = (i, k) => EXAM[i].a.length > 1 ? SO[k] : ic('but');
// Chấm tự luận nhẹ tay: bỏ dấu, gộp từ đồng nghĩa (DONG của lv1 và DONG4, muốn thêm thì ghi vào đây), bỏ từ đệm, gõ nhầm một chữ cái vẫn tính.
// Đúng khi có từ 60% từ mang nghĩa của đáp án, đủ 70% con số (đoạn, câu, năm) và không chép lan man. Ý có mũi tên, nhiều dòng hoặc ghi 1 ở cuối (thi.js) thì phải đúng cả thứ tự.
const DONG4 = `chúa jesus, chúa giê su, đức chúa jesus, đức chúa giê su, chúa jêsus, đức chúa jêsus, đức chúa jêsus christ, chúa giê xu, jesus, giê su
hiện thực, thực tế, thực tại
dối, sai trật, sai lầm
chiến thắng, thắng, đắc thắng, thắng trận
chiến đấu, tranh chiến, đánh trận, giao chiến
kẻ, người, những kẻ, những người, ai
đóng ấn, niêm ấn, ấn chứng
gặt, thu hoạch, gặt hái, thu hoạch về
hạt giống, giống
sứ đồ, môn đồ, tông đồ
quyền thế, quyền lực, cầm quyền, có quyền
tôi tớ, đầy tớ
bầy lũ, bè lũ, bọn, lũ
đoàn dân, đám đông, đoàn người, vô số người
xuất hiện, hiện ra, hiện đến
trở lại, tái lâm, đến lần thứ hai
ý nghĩa, nghĩa
trọn vẹn, đầy đủ, hoàn toàn
thế gian, thế giới, trần gian
ngôi lời, lời, lời chúa, đạo
tiên tri, ngôn sứ
địa ngục, hỏa ngục
hình phạt, trừng phạt, sự phạt
đời đời, vĩnh cửu, mãi mãi, vĩnh viễn
ăn năn hối cãi, ăn năn, hối cãi
xác thịt, thể xác, thân xác, thân thể
đăng ký, ghi tên, ghi danh
ảo ảnh, dị tượng, khải tượng
con trai, con cái
cơ nghiệp, gia nghiệp, sản nghiệp
ma na, mana, man na
nhận biết, hiểu, hiểu biết, biết
thông đạt, thấu hiểu, thông hiểu
truyền thống, cũ
bại hoại, hư hoại, suy đồi
sách giải kinh, chú giải, sách chú giải
biến hóa, biến đổi, thay đổi
vì, bởi vì, tại vì, do
hiện thực chưa xuất hiện, hiện thực chưa hiện ra, hiện thực chưa có, chưa có hiện thực, chưa xuất hiện hiện thực, thực tế chưa xuất hiện
satan, satan thần của rồng, satan thần rồng, satan là thần của rồng, thần của rồng
khải, khải huyền, kh`;
const numword = s => s.normalize('NFC').toLowerCase().replace(/ba[\s-]*by[\s-]*l[ôo]n(e)?/g, 'babilon').replace(/(\d)[.,\s](?=\d{3}(?!\d))/g, '$1').replace(/(?<!\p{L})(mười hai|muoi hai)(?!\p{L})/gu, ' 12 ').replace(/(?<!\p{L})(hai mươi bốn|hai muoi bon)(?!\p{L})/gu, ' 24 ').replace(/(?<!\p{L})(hai|ba|bốn|bon|sáu|bảy|bẩy|bay|mười|muoi)(?!\p{L})/gu, w => ` ${{ hai: 2, ba: 3, bốn: 4, bon: 4, sáu: 6, bảy: 7, bẩy: 7, bay: 7, mười: 10, muoi: 10 }[w]} `).replace(/(\d+)/g, ' s$1 ');
const nodau = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const merge4 = keys => { const re = new RegExp(`(?<= )(${[...keys.keys()].sort((a, b) => b.length - a.length).join('|')})(?= )`, 'g'); return s => ` ${s} `.replace(re, w => keys.get(w)).trim(); };
const GOC4 = new Map(`${DONG}\n${DONG4}`.split('\n').flatMap(l => { const g = l.split(', ').map(w => bare(numword(w))).filter(Boolean); return g.map(w => [w, g[0]]); }));
const syn4 = merge4(GOC4), syn4x = merge4(new Map([...GOC4].map(([a, b]) => [nodau(a), nodau(b)]).filter(([a]) => a.includes(' ') || a.length > 5))); // từ ngắn bỏ dấu dễ trùng nhau (ấn, ăn) nên chỉ gộp khi còn đủ dấu
const STOP = new Set('là của và với cùng các những sự được bị đã sẽ đang tại ở trong vào cho bởi vì thì mà này đó nầy một cũng để có từ bằng đến ra lên về tức hay hoặc thuộc đoạn câu chương như rằng nên do khi còn nào gì ai điều việc năm trở trước h'.split(' ').flatMap(w => [nodau(w), ...nodau(syn4(bare(w))).split(' ')]).filter(w => w !== 'nguoi' && w !== 'ke'));
const list4 = (s, x) => syn4x(x ? nodau(bare(numword(nodau(s)))) : nodau(syn4(bare(numword(s))))).replace(/(duc )?chua troi/g, 'thuongde').replace(/(duc )?chua jesus/g, 'jesus').split(' ').filter(w => w && !STOP.has(w)); // x: so hoàn toàn không dấu, cho người gõ không dấu
const near4 = (a, b) => { // giống nhau, hoặc từ dài từ 5 chữ cái mà lệch đúng một chữ
  if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
  let i = 0; while (a[i] === b[i]) i++; return a.slice(i + (a.length >= b.length)) === b.slice(i + (b.length >= a.length)); };
const hits = (a, b) => { const B = [...b]; let n = 0; a.forEach(w => (b.has(w) || B.some(v => near4(w, v))) && n++); return n; };
function inline4(a, b) { // số từ đúng thứ tự, và số từ chung không kể thứ tự
  let row = new Uint16Array(b.length + 1), both = 0; const rest = [...b];
  for (const w of a) { const up = row; row = new Uint16Array(b.length + 1); b.forEach((v, j) => { row[j + 1] = near4(v, w) ? up[j] + 1 : Math.max(up[j + 1], row[j]); }); const k = rest.findIndex(v => near4(v, w)); if (k >= 0) { both++; rest.splice(k, 1); } }
  return [row[b.length], both];
}
function fit4(want, typed, order, x) {
  const a = list4(want, x), b = list4(typed, x), got = new Set(b); if (!got.size) return false;
  const all = new Set(a), core = new Set(list4(want.replace(/\s*\([^)]*\)/g, ''), x)), nums = s => new Set([...s].filter(w => /\d/.test(w)));
  const wn = nums(core), gn = nums(got), an = nums(all), miss = wn.size - hits(wn, gn), odd = gn.size - hits(gn, an), [line, both] = inline4(a, b);
  return hits(core, got) >= .6 * core.size && miss <= .3 * wn.size && odd <= .3 * gn.size && !(miss && odd && wn.size < 7) && hits(got, all) >= .45 * got.size && [...wn].every(w => !/\d{3}/.test(w) || gn.has(w)) // năm và 144.000 thì bắt buộc đúng
    && (order || want.includes('→') ? line >= .95 * both && both > .6 * a.length : !want.includes('\n') || (a.length > 16 ? line >= .6 * a.length : line >= .95 * both && both >= .7 * a.length));
}
const right4 = (want, typed, order = false) => fit4(want, typed, order) || fit4(want, typed, order, true);
function grad() {
  app.innerHTML = `<div class="wrap g4"><div class="top">${seg('m4', [['hoc', 'Học'], ['luyen', 'Luyện'], ['thi', 'Thi']], m4)}</div><div id="p" class="body"></div></div>`;
  onSeg('m4', v => { m4 = v; grad(); }); ({ hoc: t4study, luyen: t4quiz, thi: t4exam })[m4]();
}
const qcard = (i, tag = '') => `<div class="qc"><div class="row sp"><span class="qn">Câu ${i + 1}</span><span class="qd">${tag || EXAM[i].a.length + ' điểm'}</span></div><p>${esc(EXAM[i].q)}</p></div>`;
const pick4 = (i, side) => `<div class="row two"><button class="pick" id="qp"><span>Câu <b>${i + 1}</b> / ${EXAM.length}</span>${ic('toi', 'down')}</button>${side}</div>`;
// Bảng 40 câu. info(i) trả về [lớp màu, chữ đọc cho người khiếm thị].
function board(title, cur, info, fn, note4 = '', acts = '') {
  const e = sheet(title, `${note4}<div class="chs vs b40">${EXAM.map((_, i) => { const [c, t] = info(i); return `<button data-i="${i}" class="${c}" aria-label="Câu ${i + 1}${t ? ', ' + t : ''}" aria-pressed="${i === cur}">${i + 1}</button>`; }).join('')}</div>`, acts);
  e.querySelectorAll('.b40 button').forEach(b => b.onclick = () => { e.remove(); fn(+b.dataset.i); }); return e;
}
const turn = (i, go) => ({ flow: true, label: `Câu ${i + 1}/${EXAM.length}`, prev: i > 0 && (() => go(i - 1, 99)), next: i < EXAM.length - 1 && (() => go(i + 1)) });
function t4study(page = 0) {
  const i = S.c4 = Math.min(EXAM.length - 1, S.c4 || 0), go = (n, p) => { S.c4 = n; store(); t4study(p); };
  $('#p').innerHTML = `${pick4(i, `<button id="cv" aria-pressed="${cover}">${ic(cover ? 'mat' : 'che')}${cover ? 'Hiện đáp án' : 'Che đáp án'}</button>`)}<div class="pg">${qcard(i)}<ol class="ans">${EXAM[i].a.map(([, t], k) => `<li><b class="so">${mark4(i, k)}</b><div${cover ? ' class="hid4" role="button" tabindex="0" aria-label="Chạm để xem đáp án"' : ''}>${rich(t)}</div></li>`).join('')}</ol></div>`;
  $('#qp').onclick = () => board('Chọn câu', i, () => ['', ''], n => go(n)); $('#cv').onclick = () => { cover = !cover; t4study(); };
  $$('.hid4').forEach(b => { b.onclick = () => { b.classList.remove('hid4'); b.removeAttribute('role'); b.removeAttribute('tabindex'); b.removeAttribute('aria-label'); }; b.onkeydown = x => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); b.click(); } }; });
  pager($('.pg'), { page, ...turn(i, go) }); clearTimeout(look4); if (looked4 !== i) look4 = setTimeout(() => { if ($('#cv') && S.c4 === i) { looked4 = i; note('xem', { page: 'tot-nghiep', lv: 4, ch: i + 1 }); } }, 3000); // dừng ở một câu 3 giây thì ghi là đã xem
}
// Trắc nghiệm 4 đáp án: lượt nhanh 20 ý hoặc đủ 100 ý, câu sai hỏi lại ở cuối. Lượt dở nằm trong S.q4 nên lần sau vào làm tiếp.
function t4quiz() {
  const q = S.q4, start = n => { S.q4 = { list: shuffle(IDS).slice(0, n), total: n, ok: 0, miss: [], now: null }; store(); t4quiz(); };
  if (!q) {
    $('#p').innerHTML = `<div class="mid"><div class="hello">${ic('ten', 'medal')}<h2>Luyện trắc nghiệm</h2><p class="soft">Mỗi câu có 4 đáp án, chọn 1 đáp án đúng. Câu sai sẽ được hỏi lại ở cuối lượt.</p></div><button class="way" id="w20"><b>20</b><span><strong>Luyện nhanh</strong><small>20 ý ngẫu nhiên, khoảng vài phút</small></span>${ic('toi')}</button><button class="way" id="w100"><b>${M4}</b><span><strong>Luyện đủ đề</strong><small>${S.l4 ? `Lượt tốt nhất đúng ${S.l4}/${M4}` : 'Cả 40 câu, dừng giữa chừng vẫn được lưu'}</small></span>${ic('toi')}</button></div>`;
    $('#w20').onclick = () => start(20); $('#w100').onclick = () => start(M4); return;
  }
  if (!q.list.length) {
    const good = q.total - q.miss.length; if (q.total === M4 && good > (S.l4 || 0)) { S.l4 = good; save(); }
    const bad = [...new Set(q.miss.map(id => part4(id)[0] + 1))].sort((a, b) => a - b);
    $('#p').innerHTML = `<div class="mid"><div class="hello">${dial(good, q.total)}<h2>${bad.length ? 'Xong lượt luyện' : 'Tuyệt vời, đúng hết!'}</h2><p class="soft">Đúng ngay lần đầu ${good}/${q.total} ý.${bad.length ? ` Nên xem lại câu ${bad.slice(0, 12).join(', ')}${bad.length > 12 ? '…' : ''}.` : ''}</p></div><div class="row acts"><button id="ag">Luyện lượt mới</button><button class="main" id="ex">Sang phần thi</button></div></div>`;
    $('#ag').onclick = () => { S.q4 = null; store(); t4quiz(); }; $('#ex').onclick = () => { S.q4 = null; store(); m4 = 'thi'; grad(); }; return;
  }
  const id = q.list[0], [i, k, [ask, t, wrong, short]] = part4(id), opts = [short || t, ...wrong]; q.now ||= shuffle([0, 1, 2, 3]); store();
  $('#p').innerHTML = `${prog(q.ok, q.total, `Đã xong ${q.ok} / ${q.total}${q.miss.length ? `, sai ${q.miss.length}` : ''}`)}<div class="pg"><small class="qn">Câu ${i + 1}${EXAM[i].a.length > 1 ? ` · ý ${SO[k]}` : ''}</small><h2 class="ask4">${esc(ask)}</h2><div class="quiz abcd">${q.now.map((o, n) => `<button data-o="${o}"><b>${'ABCD'[n]}</b><span>${esc(opts[o])}</span></button>`).join('')}</div></div><div id="nx"></div>`;
  const pg = $('.pg'), turn4 = pager(pg), fit = () => { for (const c of ['', 'nho', 'nho nua']) { pg.className = 'pg ' + c; if (pg.scrollWidth <= pg.clientWidth + 2) break; } turn4.draw(); }; fit(); document.fonts?.ready.then(() => pg.isConnected && fit()); // câu dài thì thu chữ để đủ 4 đáp án trên một trang
  onReset(q.total, () => { note('lamlai', { lv: 4 }); S.q4 = null; store(); t4quiz(); });
  $$('.quiz button').forEach(b => b.onclick = () => {
    const ok = b.dataset.o === '0'; $$('.quiz button').forEach(x => { x.disabled = true; if (x.dataset.o === '0') x.classList.add('ok'); });
    q.list.shift(); q.now = null; note('luyen', { lv: 4, ch: i + 1, part: k + 1, score: +ok, total: 1 });
    if (ok) { q.ok++; if (!q.list.length) note('xong', { lv: 4, score: q.total - q.miss.length, total: q.total }); store(); setTimeout(() => S.q4 === q && $('.abcd') && t4quiz(), 700); }
    else { if (!q.miss.includes(id)) q.miss.push(id); q.list.push(id); store(); b.classList.add('no'); $('#nx').innerHTML = '<button class="main">Câu tiếp</button>'; $('#nx button').onclick = t4quiz; $('#nx button').focus(); }
  });
}
const dial = (n, t) => `<div class="dial ${n / t >= PASS4 / 100 ? 'dat' : ''}" role="img" aria-label="${n} trên ${t}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="${Math.round(n / t * 100)} 100"/></svg><span><b>${n}</b><small>/${t}</small></span></div>`;
const wrote4 = a => IDS.filter(id => a[id]?.trim()).length, got4 = (r, i) => EXAM[i].a.filter((_, k) => r.ok.includes(i + '.' + k)).length;
function t4exam() {
  if (S.g4) return t4write();
  const r = S.r4;
  $('#p').innerHTML = `<div class="mid"><div class="cert"><span class="mu">${ic('mu')}</span><small>Trung tâm truyền giáo Cơ đốc giáo Si-ôn</small><h2>Bài thi tốt nghiệp tổng hợp</h2><div class="three"><span><b>${EXAM.length}</b>câu hỏi</span><span><b>${M4}</b>ý nhỏ</span><span><b>${M4}</b>điểm</span></div>${S.b4 != null ? `<p class="best">${S.e4 ? `${ic('dau')}Đã đạt ngày ${esc(S.e4)} · ` : ''}Điểm cao nhất ${S.b4}/${M4}</p>` : ''}</div><ul class="luat"><li>Tự viết đáp án, mỗi ý ①②③④ đúng được 1 điểm. Đạt từ ${PASS4} điểm.</li><li>Chấm nhẹ tay: sai dấu hay dùng từ đồng nghĩa vẫn được tính. Riêng đoạn, câu, năm phải đúng số.</li><li>Bài viết dở được tự lưu, lúc nào vào cũng làm tiếp được.</li></ul><div class="row acts">${r ? '<button id="rv">Xem bài vừa chấm</button>' : ''}<button class="main" id="st4">${r ? 'Thi lại' : 'Bắt đầu thi'}</button></div></div>`;
  $('#st4').onclick = () => { S.g4 = { a: {}, i: 0, t: Date.now() }; store(); t4write(); }; if (r) $('#rv').onclick = t4done;
}
function t4write(page = 0) {
  const g = S.g4, i = g.i, x = EXAM[i], go = (n, p) => { g.i = n; store(); t4write(p); }, last = i === EXAM.length - 1;
  const state = n => { const c = x => x.a.filter((_, k) => g.a[n + '.' + k]?.trim()).length, d = c(EXAM[n]); return d === EXAM[n].a.length ? ['done', 'đã viết'] : d ? ['half', 'viết dở'] : ['', 'chưa viết']; };
  $('#p').innerHTML = `${pick4(i, '<button id="nop">Nộp bài</button>')}<div class="tien4">${bar(wrote4(g.a) / M4)}<small id="w4"></small></div><div class="pg exam">${qcard(i)}<ol class="ans w">${x.a.map((_, k) => `<li><b class="so">${mark4(i, k)}</b><textarea id="w${k}" class="td" rows="1" enterkeyhint="${k < x.a.length - 1 ? 'next' : 'done'}" aria-label="Đáp án ${x.a.length > 1 ? 'ý ' + (k + 1) : ''} câu ${i + 1}" placeholder="Viết đáp án" ${noAuto}></textarea></li>`).join('')}</ol></div>`;
  const count = () => { const n = wrote4(g.a); $('#w4').textContent = `Đã viết ${n}/${M4} ý`; $('.tien4 i').style.width = n / M4 * 100 + '%'; }; count();
  const grow = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + e.offsetHeight - e.clientHeight + 'px'; };
  let pen = 0; const wrote1 = () => { if (!pen) return; clearTimeout(pen); pen = 0; note('viet', { lv: 4, ch: i + 1, score: x.a.filter((_, k) => g.a[i + '.' + k]?.trim()).length, total: x.a.length }); };
  x.a.forEach((_, k) => { const e = $('#w' + k), next = () => $('#w' + (k + 1)) ? $('#w' + (k + 1)).focus() : e.blur(); e.value = g.a[i + '.' + k] || ''; noPaste(e);
    e.oninput = () => { const br = e.value.includes('\n'); if (br) e.value = e.value.replace(/\s*\n\s*/g, ' ').trimEnd(); g.a[i + '.' + k] = e.value; g.t = Date.now(); save(); grow(e); count(); clearTimeout(pen); pen = setTimeout(wrote1, 3000); if (br) setTimeout(next); }; e.onchange = wrote1;
    e.onkeydown = z => { if (z.key === 'Enter' && !z.isComposing) { z.preventDefault(); next(); } }; });
  const fit = () => $$('.td').forEach(grow); fit(); const t = turn(i, go); if (last) t.next = () => hand();
  const pg = pager($('.pg'), { page, ...t }); document.fonts?.ready.then(() => { fit(); pg.draw(); });
  $('#qp').onclick = () => board('Bài thi', i, state, n => go(n), '<p class="soft leg"><i class="done"></i>Đã viết <i class="half"></i>Viết dở <i></i>Chưa viết</p>');
  const hand = () => {
    const left = M4 - wrote4(g.a), e = pop('Nộp bài?', `<p>${left ? `Còn <b>${left} ý</b> chưa viết, các ý này sẽ không có điểm.` : 'Đã viết đủ cả 100 ý.'} Nộp rồi thì không sửa được nữa.</p>`, '<button class="main" id="ok4">Nộp bài</button><button class="ghost" id="no4">Làm tiếp</button>', left ? 'canh' : 'dau');
    $('#no4').onclick = e.shut; $('#ok4').onclick = () => {
      const ok = IDS.filter(id => right4(part4(id)[2][1], g.a[id] || '', part4(id)[2][4])), n = ok.length; S.r4 = { a: g.a, ok, at: today() }; S.g4 = null; S.z4 = Date.now(); wrote1(); EXAM.forEach((y, j) => push({ k: 'cham', lv: 4, ch: j + 1, score: got4(S.r4, j), total: y.a.length }));
      S.b4 = Math.max(S.b4 || 0, n); if (n >= PASS4) S.e4 ||= today(); save(); logExam({ lv: 4, score: n, total: M4 }); e.remove(); t4done();
    };
  }; $('#nop').onclick = hand;
}
function t4done() {
  const r = S.r4, n = r.ok.length, ok = n >= PASS4, mark = i => { const g = got4(r, i), t = EXAM[i].a.length; return g === t ? ['ok', 'đúng hết'] : g ? ['half', `đúng ${g}/${t}`] : ['no', 'sai']; };
  $('#p').innerHTML = `<div class="pg"><div class="kq ${ok ? 'dat' : ''}">${dial(n, M4)}<div><h2>${ok ? 'Chúc mừng, bạn đã đạt!' : 'Chưa đạt, cố lên nhé'}</h2><p class="soft">${ok ? `Bài thi ngày ${esc(r.at)}.` : `Còn thiếu ${PASS4 - n} điểm để đạt ${PASS4}.`} Chạm vào từng câu để xem đáp án.</p></div></div><p class="soft leg"><i class="ok"></i>Đúng hết <i class="half"></i>Đúng một phần <i class="no"></i>Sai</p><div class="chs vs b40 diem">${EXAM.map((_, i) => { const [c, t] = mark(i); return `<button data-i="${i}" class="${c}" aria-label="Câu ${i + 1}, ${t}">${i + 1}</button>`; }).join('')}</div></div><div class="row acts"><button id="hm">Về đầu phần thi</button><button class="main" id="ag4">Thi lại</button></div>`;
  pager($('.pg')); $$('.b40 button').forEach(b => b.onclick = () => t4look(+b.dataset.i)); $('#hm').onclick = () => grad(); $('#ag4').onclick = () => { S.g4 = { a: {}, i: 0, t: Date.now() }; store(); t4write(); };
}
function t4look(i, page = 0) {
  const r = S.r4, go = (n, p) => t4look(n, p);
  $('#p').innerHTML = `${pick4(i, '<button id="bk">Bảng điểm</button>')}<div class="pg">${qcard(i, `${got4(r, i)}/${EXAM[i].a.length} điểm`)}<ol class="ans">${EXAM[i].a.map(([, t], k) => { const id = i + '.' + k, ok = r.ok.includes(id), mine4 = r.a[id]?.trim(); return `<li class="${ok ? 'dung' : 'sai'}"><b class="so">${ic(ok ? 'dau' : 'sai')}</b><div><small>Bạn viết${EXAM[i].a.length > 1 ? ' ' + SO[k] : ''}</small><p class="me4">${mine4 ? esc(mine4) : 'Chưa viết'}</p><small>Đáp án</small><p>${rich(t)}</p></div></li>`; }).join('')}</ol></div>`;
  $('#bk').onclick = $('#qp').onclick = t4done; pager($('.pg'), { page, ...turn(i, go) });
}

/* ---------- Đợt 3: từng câu từng chữ ---------- */
let show = 'doc', peek = false, review = null;
const masks = { doc: w => esc(w.a + w.w + w.z), an: (w, i) => i % 2 ? esc(w.a) + `<span class="hid" aria-hidden="true">${esc(w.w)}</span>` + esc(w.z) : esc(w.a + w.w + w.z), dau: w => esc(w.a) + (w.w ? esc(w.w[0]) + '<span class="soft">' + '·'.repeat(Math.min(5, w.w.length - 1)) + '</span>' : '') + esc(w.z) };
function verses() {
  const c = S.ch, V = VS(c); S.vs = Math.min(S.vs, V.length);
  const n = S.vs, k = c + ':' + n, text = V[n - 1];
  const typing = `${seg('sh', [['doc', 'Đọc'], ['an', 'Che bớt'], ['dau', 'Chữ đầu'], ['kin', 'Che hết']], show)}<div class="scr pg" id="tx"></div><textarea id="ta" aria-label="Viết lại cả câu" placeholder="Che hết rồi viết lại cả câu, đúng thì được tính là thuộc." ${noAuto}></textarea>
  <div class="row acts"><label class="ck"><input type="checkbox" id="st" ${S.strict ? 'checked' : ''}>Chấm chữ hoa</label><button class="main" id="go">Chấm bài</button><button id="nx">Câu tiếp</button></div>`;
  const sayB = '<button class="say" id="say" hidden>Nghe</button>';
  app.innerHTML = `<div class="wrap"><div class="top">${review ? `<div class="row sp"><b>Ôn lại, còn ${review.length} câu</b>${sayB}</div><p class="soft">${BOOK[c - 1].t}, câu ${k}</p>` : `<div class="row two"><button class="pick" id="bc"><span>Đoạn ${c}</span>${ic('toi', 'down')}</button><button class="pick" id="bv"><span>Câu ${n}</span>${ic('toi', 'down')}</button>${sayB}</div>`}</div><div class="body">${typing}</div></div>`;
  findVoice();
  if (!review) {
    onCh(i => [inCh(i) + '/' + VS(i).length, inCh(i) === VS(i).length], v => { S.ch = +v; S.vs = 1; save(); show = 'doc'; verses(); });
    $('#bv').onclick = () => { sheet(`Chọn câu, đoạn ${c}`, `<div class="chs vs" id="vs">${V.map((_, i) => `<button data-v="${i + 1}" aria-label="Câu ${i + 1}" class="${S.v[c + ':' + (i + 1)] ? 'done' : ''}" aria-pressed="${i + 1 === n}">${i + 1}</button>`).join('')}</div>`); onSeg('vs', v => { S.vs = +v; opened = 'l3' + c; save(); show = 'doc'; verses(); }); };
    if (intro($('.wrap > .body'), 'l3', 'Học rồi viết lại từng câu', verses)) return;
  }
  const next = () => {
    if (review) { review = review.filter(x => x !== k); if (!review.length) { review = null; toast('Ôn xong hết rồi!'); location.hash = ''; return; } [S.ch, S.vs] = review[0].split(':').map(Number); show = 'kin'; }
    else { if (n < V.length) S.vs = n + 1; else if (c < N) { S.ch++; S.vs = 1; } show = 'doc'; }
    save(); verses(); };
  const ta = $('#ta'), pg = pager($('#tx')), draw = () => { $('#tx').innerHTML = show === 'kin' ? '<span class="soft">Câu gốc đang được che.</span>' : words(text).map(masks[show]).join(' '); pg.draw(); };
  ta.value = S.d3[k]?.t || ''; peek = !!S.d3[k]?.p; draw(); noPaste(ta);
  const keep = () => { if (ta.value) S.d3[k] = { t: ta.value, p: peek }; else delete S.d3[k]; save(); };
  onSeg('sh', v => { show = v; if (v !== 'kin' && ta.value.trim()) { peek = true; keep(); } $$('#sh button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); draw(); });
  $('#say').onclick = () => { if (ta.value.trim()) { peek = true; keep(); } say(text); };
  $('#st').onchange = e => { S.strict = e.target.checked; save(); };
  ta.oninput = () => { if (!ta.value.trim()) peek = false; else if (show !== 'kin') peek = true; keep(); };
  $('#nx').onclick = next;
  $('#go').onclick = () => {
    if (!ta.value.trim()) return ta.focus();
    const d = diff(text, ta.value), bad = d.filter(x => x[0]).length;
    const redo = () => { ta.value = ''; peek = false; keep(); show = 'kin'; verses(); $('#ta').focus(); }, ag = '<button class="main" id="ag">Che hết, viết lại</button>';
    const looked = peek, mark = ok => (looked ? x => note('luyen', x) : logExam)({ lv: 3, ch: c, vs: n, score: ok, total: 1 }); // còn nhìn câu gốc thì ghi là luyện, không tính là thi
    if (bad) {
      mark(0); if (review) { S.v[k] = { n: 0, d: Date.now() }; save(); }
      sheet(`Còn ${bad} chỗ chưa đúng`, `<p class="soft">Gạch ngang là thừa hoặc sai, xanh là chữ đúng còn thiếu.</p><p class="scr diff">${d.map(([t, w]) => t ? `<${t}>${esc(w)}</${t}>` : esc(w)).join(' ').replace(/ ([,.;:!?])(?= |$)/g, '$1')}</p>`, ag); $('#ag').onclick = redo;
      peek = true; keep(); return;
    }
    if (peek) { mark(1); pop('Đúng hết!', '<p>Lần này bạn còn nhìn câu gốc. Che hết và viết lại một lần nữa để được tính.</p>', ag, 'dau'); $('#ag').onclick = redo; return; }
    const o = S.v[k], step = o ? Math.min(o.n + 1, GAPS.length - 1) : 0; if (!o || o.d <= Date.now()) S.v[k] = { ...o, n: step, d: Date.now() + GAPS[step] * DAY };
    delete S.d3[k]; save(); mark(1); toast('Đúng từng chữ, từng dấu!'); ta.value = '';
    if (!finish()) next();
  };
}

/* ---------- Đọc ---------- */
function read(page = 0) {
  const c = S.ch, b = BOOK[c - 1], go = (v, p) => { S.ch = +v; S.vs = 1; save(); read(p); };
  app.innerHTML = `<div class="wrap"><div class="top">${chBtn()}</div><div class="body"><div class="scr pg read">${b.v.map((v, i) => b.h.filter(h => h[0] === i + 1).map(h => `<h3>${h[1]}</h3>`).join('') + `<p><sup>${i + 1}</sup>${esc(v)}</p>`).join('')}</div></div></div>`;
  onCh(i => [VS(i).length + ' câu', false], v => go(v)); pager($('.pg'), { page, flow: true, still: true, label: `Đoạn ${c}`, prev: c > 1 && (() => go(c - 1, 999)), next: c < N && (() => go(c + 1)) }); // still: lăn chuột không lật trang, chỉ nút và vuốt ngang
}

/* ---------- Xong cả ba đợt, chép kết quả, chuyển máy ---------- */
function finish() { // chỉ chúc mừng một lần; S.book là dấu của bản cũ
  if (!all() || S.fin || S.book.length) return false;
  S.fin = 1; save(); toast('Chúc mừng, bạn đã xong cả ba đợt!'); location.hash = ''; return true;
}
const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const report = () => `Học thuộc Khải Huyền (bản 1925)\nTên: ${S.name || '(chưa ghi)'}\nĐợt 1, 22 tiêu đề: ${S.e1 ? 'đạt ngày ' + S.e1 : 'chưa đạt'}\nĐợt 2, điền chỗ trống: ${done2()}/${N} đoạn\nĐợt 3, từng câu từng chữ: ${done3()}/${TOTAL} câu\nThi tốt nghiệp: ${S.b4 || 0}/${M4} điểm`;
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Đã chép.'); } catch { move(t); toast('Hãy tự chép phần chữ trong ô.'); } };
function move(t) {
  sheet('Chuyển tiến độ', `<div class="stack"><p>Tiến độ lưu trên máy này. Chép mã ở máy cũ, dán vào máy mới rồi nhấn Nạp mã. Tiến độ trên máy mới sẽ bị thay.</p><textarea id="cd" aria-label="Mã tiến độ" spellcheck="false"></textarea></div>`, '<button id="ex">Chép mã</button><button class="main" id="im">Nạp mã</button>');
  if (t) { $('#cd').value = t; $('#cd').select(); }
  $('#ex').onclick = () => copy(code());
  $('#im').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#cd').value.trim())))); if (!o || typeof o.v !== 'object' || typeof o.e2 !== 'object' || !Array.isArray(o.book)) throw 0; o.book.forEach(b => { if (b.name === o.name) b.name = S.name; }); S = { ...fresh(), ...o, name: S.name, rid: A ? S.rid : o.rid || S.rid }; save(); record(); route(); toast('Đã nạp tiến độ.'); } catch { toast('Mã chưa đúng, hãy chép lại cả đoạn mã.'); } };
}

/* ---------- Tổ dùng chung (Supabase, xem supabase.sql) ---------- */
// localStorage vẫn là bản chính trên máy; DB giữ bản gộp. G = {token, name, group, code, book}
const online = () => typeof DB !== 'undefined' && !!DB.url && !!DB.key;
let G = null, timer = 0, busy = null, synced = '', A = null, busyA = null, syncedA = '';
const saveG = () => put(GKEY(), G);
const ERR = { name: 'Hãy ghi tên (tối đa 60 chữ).', pin: 'PIN gồm 4 đến 12 chữ số.', leadpin: 'PIN tổ trưởng gồm 6 đến 12 chữ số.', code: 'Không có mã tổ này.', wrong: 'Sai PIN. Nếu bạn mới vào tổ thì tên này đã có người dùng.', locked: 'Sai quá nhiều lần, đợi 15 phút nhé.', full: 'Tổ đã đủ 300 người.', token: 'Phiên đã hết, hãy vào tổ lại.',
  saipin: 'Sai PIN. Nếu đây không phải tên của bạn thì chọn tên khác nhé.', dacoten: 'Tên này đã có người dùng, hãy chọn tên khác.', chuaco: 'Tên này chưa có PIN, hãy thử lại.', hetphien: 'PIN đã được đổi, hãy nhập PIN mới.' };
async function rpc(fn, args, keepalive = false) {
  let r; try { r = await fetch(`${DB.url.replace(/\/+$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: DB.key }, body: JSON.stringify(args), keepalive, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw 0; r = await r.json(); }
  catch { throw { code: 'net', msg: 'Chưa kết nối được máy chủ, thử lại sau nhé.' }; }
  if (r.error) throw { code: r.error, msg: ERR[r.error] || 'Có lỗi, thử lại sau nhé.' };
  return r;
}
// Ai đặt tên cũng được ghi vào DB, không cần vào tổ: kh_users (tên, tiến độ), kh_exams (lượt thi), kh_logs (mở trang, xem, luyện). S.rid: mã ngẫu nhiên của người này;
// S.log: những dòng chưa gửi được, có mạng thì gửi lại. Dòng có k là hoạt động (kh_logs), không có k là lượt thi.
const uuid = () => '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
let sending = false, again = false, soon = 0;
const aged = ({ t, ...x }) => ({ ...x, ago: Math.max(0, Date.now() - t) });
async function record() {
  if (!online() || uid === null || !S.name) return; if (sending) { again = true; return; }
  clearTimeout(soon); soon = 0; sending = true; again = false; if (!S.rid) { S.rid = uuid(); store(); }
  const s = S, sent = (s.log || []).slice(0, 100);
  try {
    await rpc('to_log', { p_id: s.rid, p_name: s.name.slice(0, 60), p_p1: s.e1 ? N : s.best1 || 0, p_p2: done2(), p_p3: done3(), p_exams: sent.filter(x => !x.k).map(aged), p_logs: sent.filter(x => x.k).map(aged),
      p_l1: s.l1 || 0, p_easy: easyAll(), p_hard: Object.values(s.h2 || {}).filter(p => p >= PASS2).length, p_state: mine() }, true);
    if (sent.length && S === s) { s.log = s.log.filter(x => !sent.some(y => y.id === x.id)); store(); if (s.log.length) again = true; }
  } catch { again = false; } // lần mở trang hay lần thi sau sẽ gửi lại
  sending = false; if (again) record();
}
const push = x => { S.log = [...(S.log || []), { id: uuid(), t: Date.now(), ...x }].slice(-3000); store(); };
const logExam = x => { push(x); record(); };
// k: mo (mở trang), xem (vào một mục), luyen (trả lời một câu hay một ô), xong (xong một phần hay một lượt), dapan (xem đáp án), lamlai (khởi động lại), viet (viết đáp án một câu lv4), cham (kết quả từng câu khi nộp bài lv4). Gom 3 giây gửi một lần.
const note = (k, x = {}) => { if (uid === null || !online()) return; push({ k, ...x }); soon ||= setTimeout(record, 3000); };
// Gộp hai bản: phần nào đã đạt ở một trong hai bên thì giữ, không bao giờ mất.
function merge(o) {
  if (!o || typeof o !== 'object') return;
  const num = x => Number.isFinite(+x) ? +x : 0;
  if (o.e1) S.e1 ||= String(o.e1);
  if (o.e4) S.e4 ||= String(o.e4); for (const k of ['b4', 'l4']) { const n = Math.min(M4, Math.max(num(S[k]), num(o[k]))); if (n) S[k] = n; }
  // bài thi lv4 đang viết: bản sửa sau cùng được giữ; bài đã nộp ở máy khác thì bỏ
  const z4 = Math.max(num(S.z4), num(o.z4)), w4 = o.g4; if (z4) S.z4 = z4; if (S.g4 && num(S.g4.t) < z4) S.g4 = null;
  if (w4 && w4.a && typeof w4.a === 'object' && num(w4.t) > Math.max(z4, num(S.g4?.t))) { const a = {}; for (const id of IDS) if (typeof w4.a[id] === 'string') a[id] = w4.a[id].slice(0, 1500); S.g4 = Object.assign(S.g4 || {}, { a, i: Math.max(0, Math.min(EXAM.length - 1, num(w4.i) | 0)), t: num(w4.t) }); }
  S.best1 = Math.max(num(S.best1), num(o.best1)); S.l1 = Math.min(N, Math.max(num(S.l1), num(o.l1)));
  for (const [c, p] of Object.entries(o.z2 || {})) if (BOOK[c - 1] && Array.isArray(p)) (S.z2 ||= {})[c] = [...new Set([...(S.z2[c] || []), ...p])].filter(i => Number.isInteger(i) && i >= 0 && i < parts2(c)).sort((a, b) => a - b);
  for (const k of ['e2', 'h2']) for (const [c, p] of Object.entries(o[k] || {})) if (BOOK[c - 1]) (S[k] ||= {})[c] = Math.max(num(S[k][c]), num(p));
  for (const [k, x] of Object.entries(o.v || {})) { const [c, n] = k.split(':'), a = S.v[k]; if (!BOOK[c - 1]?.v[n - 1] || !x) continue; const b = { n: Math.max(0, Math.min(GAPS.length - 1, num(x.n) | 0)), d: num(x.d) }, w = !a || b.d > a.d ? b : { ...a }; if (x.h || a?.h) w.h = 1; S.v[k] = w; }
  for (const b of Array.isArray(o.book) ? o.book : []) if (b?.name && !S.book.some(x => x.name === b.name)) S.book.push({ name: String(b.name), date: String(b.date || '') });
}
const mine = () => ({ e1: S.e1, best1: S.best1 || 0, l1: S.l1 || 0, z2: S.z2 || {}, e2: S.e2, h2: S.h2 || {}, v: S.v, b4: S.b4 || 0, l4: S.l4 || 0, e4: S.e4 || null, z4: S.z4 || 0, g4: S.g4 || null, book: S.book.filter(b => b.name === S.name) });
function sync() {
  if (!online() || !G) return Promise.resolve(false);
  return busy ||= (async () => {
    const g = G;
    try {
      const r = await rpc('to_pull', { p_token: g.token }); if (G !== g) return false;
      merge(r.state); named(r.name); Object.assign(G, { name: r.name, group: r.group, code: r.code, book: r.book }); saveG();
      store();
      const now = JSON.stringify(mine()); if (JSON.stringify(r.state) !== now) await rpc('to_push', { p_token: g.token, p_state: JSON.parse(now) });
      synced = now; return true;
    } catch (e) { if (e.code === 'token' && G === g) { G = null; saveG(); toast(e.msg); } else if (!e.code) throw e; return false; }
    finally { busy = null; }
  })();
}
const dirty = () => { const n = JSON.stringify(mine()); return !!G && n !== synced || !!A && n !== syncedA; };
function later() { if (!G && !A || !online()) return; clearTimeout(timer); timer = setTimeout(() => { if (dirty()) { sync(); syncA(); } }, 2500); }
const field = (id, t, a = '') => `<label class="fd">${t}<input id="${id}" ${a}></label>`, PIN = 'inputmode="numeric" type="password" maxlength="12" autocomplete="off"', CODE = 'maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"';
const act = (id, fn) => { const b = $('#' + id); b.onclick = async () => { if (b.disabled) return; b.disabled = true; try { await fn(); } catch (e) { if (!e.msg) throw e; toast(e.msg); } finally { b.disabled = false; } }; };

/* ---------- Tên kèm PIN: học tiếp trên mọi máy (kh_accounts) ---------- */
// A = {token}. Máy nào đã nhập PIN thì giữ token, lần sau vào thẳng. Mọi máy của một người dùng chung S.rid.
const saveA = () => put(AKEY(), A);
function syncA() { // như sync() của tổ: lấy bản trên máy chủ, gộp, rồi gửi lại
  if (!online() || !A) return Promise.resolve(false);
  return busyA ||= (async () => {
    const a = A;
    try {
      const r = await rpc('ten_lay', { p_token: a.token }); if (A !== a) return false;
      merge(r.state); S.rid = r.id; if (!G && r.name !== S.name) { S.book.forEach(b => { if (b.name === S.name) b.name = r.name; }); named(r.name); } store();
      const now = JSON.stringify(mine()); await rpc('ten_luu', { p_token: a.token, p_state: JSON.parse(now) }); if (A === a) syncedA = now; return true;
    } catch (e) { if (e.code === 'hetphien' && A === a) { A = null; saveA(); toast(e.msg); } else if (!e.code) throw e; return false; }
    finally { busyA = null; }
  })();
}
// co: tên đã có PIN thì hỏi PIN, chưa có thì mời đặt. skip: việc làm khi bấm nút phụ.
function askPin(n, co, skip) {
  const isNew = !co, inside = uid !== null;
  const e = pop(isNew ? 'Đặt PIN cho tên này' : 'Nhập PIN', `<form class="stack" id="pf"><p>${isNew ? `Tên <b>${esc(n)}</b> chưa có PIN. PIN là mật khẩu ngắn toàn số. Sang máy khác, nhập đúng tên và PIN là học tiếp.` : `Tên <b>${esc(n)}</b> đã có người dùng. ${inside ? 'Nếu là bạn thì nhập PIN để gộp tiến độ, nếu không thì bấm Để sau rồi đổi tên.' : 'Nếu là bạn thì nhập PIN để học tiếp.'}`}</p>${field('p1', 'PIN, từ 4 đến 12 số', PIN)}${isNew ? field('p2', 'Nhập lại PIN', PIN) : ''}</form>`,
    `<button class="main" id="pk">${isNew ? 'Lưu PIN' : 'Vào học'}</button><button class="ghost" id="ps">${isNew || inside ? 'Để sau' : 'Chọn tên khác'}</button>`, 'khoa');
  act('pk', async () => {
    const p = $('#p1').value; if (!/^[0-9]{4,12}$/.test(p)) return toast(ERR.pin); if (isNew && p !== $('#p2').value) return toast('Hai lần nhập PIN chưa giống nhau.');
    let r; try { r = await rpc('ten_vao', { p_name: n, p_pin: p, p_new: isNew, p_id: S.rid || uuid(), p_state: uid !== null ? mine() : null }); }
    catch (x) { if (x.code === 'dacoten') { toast(x.msg); return askPin(n, true, skip); } throw x; } // vừa có người khác đặt trước
    const first = uid === null; if (first) { enter(r.name); history.replaceState(null, '', location.pathname + location.search); }
    if (!G) named(r.name); S.rid = r.id; A = { token: r.token }; saveA(); merge(r.state); store(); if (first) note('mo'); e.shut(); route(); toast(isNew ? 'Đã lưu PIN, nhớ kỹ nhé.' : `Chào ${S.name}!`); record(); syncA();
  });
  $('#pf').onsubmit = x => x.preventDefault(); $('#pf').onkeydown = x => { if (x.key !== 'Enter') return; x.preventDefault(); isNew && x.target.id === 'p1' ? $('#p2').focus() : $('#pk').click(); };
  $('#ps').onclick = () => { e.shut(); isNew || inside ? skip() : app.querySelector('#gn0')?.focus(); }; $('#p1').focus();
}
// Người đang học mà chưa có PIN thì mời đặt; bấm Để sau thì 3 ngày sau mới hỏi lại. Không hỏi khi đang làm bài.
async function invite(now = false) {
  const free = () => uid !== null && online() && !A && (now || !location.hash && !inExam() && !$('.sheet')); if (!free() || !now && Date.now() - (S.np || 0) < 3 * DAY) return;
  const n = S.name; let r; try { r = await rpc('ten_co', { p_name: n }); } catch (e) { if (now) toast(e.msg); return; }
  if (free() && S.name === n) askPin(n, r.co, () => { S.np = Date.now(); store(); });
}
function group(move) {
  if (G) {
    sheet('Tổ của tôi', `<div class="stack"><div class="box"><b>${esc(G.group || '')}</b><span>Mã tổ: <b>${esc(G.code || '')}</b></span><span class="soft">Bạn đang vào bằng tên ${esc(G.name)}.</span></div><p class="soft">Tiến độ tự lưu lên máy chủ và vẫn giữ một bản trên máy này. Tổ trưởng xem được tên và tiến độ của bạn. Sang máy khác, chỉ cần nhập lại mã tổ, tên và PIN.</p><button id="ld">Dành cho tổ trưởng</button><button id="lv">Rời tổ trên máy này</button></div>`, '<button class="main" id="sy">Đồng bộ ngay</button>');
    act('sy', async () => { toast(await sync() ? 'Đã đồng bộ.' : 'Chưa đồng bộ được, thử lại sau nhé.'); });
    act('lv', async () => { // chỉ xóa bản trên máy khi máy chủ đã giữ đủ
      if (busy) await busy; if (!await sync()) return toast('Cần có mạng để lưu tiến độ trước khi rời.');
      const t = G.token; G = null; saveG(); await rpc('to_leave', { p_token: t }).catch(() => {});
      put(keyOf(uid), null); put(AKEY(), null); saveP({ cur: null, list: people().list.filter(x => x.id !== uid) }); uid = null; history.replaceState(null, '', '#'); location.reload();
    });
  } else {
    sheet('Vào tổ', `<div class="stack">${field('gc', 'Mã tổ', CODE)}${field('gn', 'Tên của bạn', `maxlength="60" autocomplete="name" value="${esc(S.name)}"`)}${field('gp', 'PIN riêng của bạn, ít nhất 4 số', PIN)}<p class="soft">Lần đầu vào thì tự chọn PIN và nhớ để dùng trên máy khác. Tiến độ trên máy này sẽ gộp vào tên bạn; tổ trưởng xem được tên và tiến độ.</p><div class="row acts"><button id="mk">Lập tổ mới</button><button id="ld">Tổ trưởng</button><button id="mc">Chuyển bằng mã</button></div></div>`, '<button class="main" id="jn">Vào tổ</button>');
    act('jn', async () => {
      const r = await rpc('to_join', { p_code: $('#gc').value, p_name: $('#gn').value, p_pin: $('#gp').value });
      S.book.forEach(b => { if (b.name === S.name) b.name = r.name; }); named(r.name); G = { token: r.token, name: r.name, book: [] }; saveG(); save(); const ok = await sync(); route(); toast(ok ? `Đã vào tổ ${G.group}.` : 'Đã vào tổ, sẽ đồng bộ khi có mạng.');
    });
    $('#mk').onclick = create; $('#mc').onclick = () => move();
  }
  $('#ld').onclick = lead;
}
function create() {
  sheet('Lập tổ mới', `<div class="stack">${field('cn', 'Tên tổ', 'maxlength="60" autocomplete="off"')}${field('cp', 'PIN tổ trưởng, ít nhất 6 số', PIN)}<p class="soft">PIN này dùng để xem tiến độ cả tổ. Hãy ghi lại và đừng đưa cho người khác.</p></div>`, '<button class="main" id="cr">Lập tổ</button>');
  act('cr', async () => { const r = await rpc('to_create', { p_name: $('#cn').value, p_pin: $('#cp').value }); sheet('Đã lập tổ', `<p>Gửi mã này cho mọi người trong tổ:</p><p class="big">${esc(r.code)}</p><p class="soft">Mỗi người bấm vào tên mình ở góc trên trang đầu, nhấn Tổ của tôi rồi nhập mã. Bạn cũng vào tổ bằng mã này nếu cùng học.</p>`, '<button class="main" id="gj">Vào tổ này</button>'); $('#gj').onclick = () => { group(() => {}); if ($('#gc')) $('#gc').value = r.code; }; });
}
function lead() {
  sheet('Tổ trưởng', `<div class="stack">${field('lc', 'Mã tổ', `${CODE} value="${esc(G?.code || '')}"`)}${field('lp', 'PIN tổ trưởng', PIN)}</div>`, '<button class="main" id="lo">Xem tiến độ cả tổ</button>');
  act('lo', async () => { const a = { p_code: $('#lc').value, p_pin: $('#lp').value }; members(a, await rpc('to_lead', a)); });
}
function members(a, r) {
  sheet(`${esc(r.group)}, ${r.members.length} người`, r.members.length ? `<ul class="list mem">${r.members.map(m => `<li><div><div class="row sp"><b>${esc(m.name)}</b><small class="soft">${new Date(m.at).toLocaleDateString('vi-VN')}</small></div><div class="soft">Tiêu đề ${+m.p1}/${N}, điền ${+m.p2}/${N}, câu ${+m.p3}/${TOTAL}</div>${bar((m.p1 / N + m.p2 / N + m.p3 / TOTAL) / 3)}</div><button class="rs" data-id="${+m.id}" aria-label="Đặt lại PIN cho ${esc(m.name)}">PIN</button></li>`).join('')}</ul>` : '<p>Chưa có ai vào tổ.</p>');
  $$('.rs').forEach(b => b.onclick = () => { const m = r.members.find(x => x.id == b.dataset.id);
    sheet('Đặt lại PIN', `<div class="stack"><p>Đặt PIN mới cho <b>${esc(m.name)}</b>. Người này sẽ phải vào tổ lại trên mọi máy.</p>${field('np', 'PIN mới, ít nhất 4 số', PIN)}</div>`, '<button id="nb">Quay lại</button><button class="main" id="ns">Đặt PIN</button>');
    $('#nb').onclick = () => members(a, r); act('ns', async () => { members(a, await rpc('to_lead', { ...a, p_member: m.id, p_new_pin: $('#np').value })); toast('Đã đặt PIN mới.'); }); });
}

/* ---------- Bot Khó Tính (supabase/functions/bot) ---------- */
// Nút bot tự ẩn khi đang thi (CSS: #phone:has(.exam)). Cuộc nói chuyện chỉ giữ đến khi tải lại trang.
const talk = [], BOTERR = { limit: 'Hết lượt! Hỏi thì siêng mà học thì lười. Mở sách ra đọc đi, lát nữa hẵng vác mặt lại đây.', net: 'Mạng nhà ngươi cũng lười y như chủ. Sửa mạng đi rồi hãy hỏi.', down: 'Ta đang bận, không rảnh hầu kẻ lười. Lát nữa hỏi lại, trong lúc chờ thì học đi.' };
// Mỗi lần mở khung hỏi thì bày ngẫu nhiên 3 câu gợi ý trong số này.
const ASKS = ['Bảy hội thánh là những hội thánh nào?', 'Số 666 nằm ở đoạn mấy?', 'Ai mở được bảy ấn?', '144.000 người là ai?', 'Hai chứng nhân làm gì?', 'Người đàn bà ở Khải 12 đội gì?', 'Thành thánh có mấy cửa?', 'Cây sự sống ở đâu?', 'Bốn con sanh vật giống gì?', 'Học sao cho mau thuộc?'];
let waiting = false;
function chat() {
  const e = sheet('Bot Khó Tính', '', '', 'chat'), head = e.querySelector('.row'), log = e.querySelector('.pg');
  head.insertAdjacentHTML('afterbegin', '<svg class="face" aria-hidden="true"><use href="#i-bot"/></svg>'); head.querySelector('h2').insertAdjacentHTML('beforeend', '<small>Hỏi về Khải Huyền và cách dùng web</small>');
  log.className = 'log'; log.setAttribute('aria-live', 'polite');
  e.insertAdjacentHTML('beforeend', `<div class="ask"></div><form class="say2"><input id="bq" maxlength="300" placeholder="Lại muốn hỏi gì nữa?" aria-label="Câu hỏi" ${noAuto} enterkeyhint="send"><button class="main" aria-label="Gửi">${ic('toi')}</button></form>`);
  const inp = $('#bq'), send = e.querySelector('.say2 button'), hints = e.querySelector('.ask');
  const asks = shuffle(ASKS).slice(0, 3), draw = () => {
    if (!e.isConnected) return;
    log.innerHTML = [{ t: 'Lại ngươi à? Sách thì bám bụi, điện thoại thì mòn tay, vậy mà dám nhận mình là con Chúa. Hỏi lẹ, ta không rảnh.' }, ...talk].map(m => `<p class="${m.me ? 'me' : 'it'}">${esc(m.t)}</p>`).join('') + (waiting ? '<p class="it dots" aria-label="Bot đang trả lời"><i></i><i></i><i></i></p>' : '');
    hints.innerHTML = talk.length || waiting ? '' : asks.map(t => `<button>${t}</button>`).join('');
    hints.querySelectorAll('button').forEach(b => b.onclick = () => go(b.textContent)); send.disabled = waiting; log.scrollTop = log.scrollHeight;
  };
  const go = async q => {
    q = q.trim(); if (!q || waiting) return; const old = talk.filter(m => !m.err).slice(-6); talk.push({ me: true, t: q }); inp.value = ''; waiting = true; chat.draw();
    let t, err;
    try {
      const r = await fetch(`${DB.url.replace(/\/+$/, '')}/functions/v1/bot`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, old, p: { e1: !!S.e1, b: S.best1 || 0, d2: done2(), d3: done3(), d4: S.b4 || 0 } }), signal: AbortSignal.timeout(30000) });
      const o = await r.json().catch(() => ({})); t = o.a && o.a.replace(/(khải[\s-]+h)(?:uyện|uyển|uyến)/gi, (w, k) => k + (w === w.toUpperCase() ? 'UYỀN' : 'uyền')); if (!t) err = o.error === 'limit' ? 'limit' : 'down';
    } catch { err = 'net'; }
    if (err) talk.at(-1).err = true; talk.push({ t: t || BOTERR[err], err: !!err }); waiting = false; chat.draw();
  };
  chat.draw = draw; e.querySelector('.say2').onsubmit = x => { x.preventDefault(); go(inp.value); }; draw(); if (matchMedia('(hover:hover)').matches) inp.focus();
}
// Nút Sa-tan nổi trên mọi trang: vừa vào thì nằm ngay dưới nút Cài đặt; kéo đi đâu cũng được (hoặc phím mũi tên), kể cả đè lên nút Cài đặt. Chạm thì mở khung hỏi.
// spot = chỗ theo tỉ lệ khung, null là chưa dời đi đâu. Chỉ ai bật Bot đứng yên mới được nhớ chỗ đã kéo cho lần vào sau.
const bot = document.getElementById('bot'), phone = document.getElementById('phone'), BKEY = KEY + '-bot';
let spot = null;
const place = () => {
  if (!bot.offsetWidth) return; bot.style.right = 'auto';
  if (spot) { bot.style.left = spot.x * (phone.clientWidth - bot.offsetWidth) + 'px'; bot.style.top = spot.y * (phone.clientHeight - bot.offsetHeight) + 'px'; }
  else { const g = document.getElementById('cog'), w = bot.offsetWidth, x = Math.min(phone.clientWidth - w, g.offsetLeft + (g.offsetWidth - w) / 2), y0 = g.offsetTop + g.offsetHeight + 4, hit = over('.top button, .top a'); let y = y0; while (y < y0 + 200 && hit(x, y)) y += 4; // vướng hàng tab thì lùi xuống ngay dưới hàng tab
    bot.style.left = x + 'px'; bot.style.top = (y < y0 + 200 ? y : y0) + 'px'; }
  aim(); };
// Đo phần diện tích bot đè lên các nút, ô nhập trong khung khi đứng ở (x, y).
function over(what = 'button:not(#bot,#tip),a,input,textarea,label') {
  const o = phone.getBoundingClientRect(), w = bot.offsetWidth, hard = [...phone.querySelectorAll(what)].map(e => e.getBoundingClientRect()).filter(r => r.width);
  return (x, y) => hard.reduce((n, r) => n + Math.max(0, Math.min(x + w, r.right - o.left - phone.clientLeft) - Math.max(x, r.left - o.left - phone.clientLeft)) * Math.max(0, Math.min(y + w, r.bottom - o.top - phone.clientTop) - Math.max(y, r.top - o.top - phone.clientTop)), 0);
}
const moveBot = (x, y) => { const w = phone.clientWidth - bot.offsetWidth, h = phone.clientHeight - bot.offsetHeight, lim = v => Math.max(0, Math.min(1, v)); spot = { x: lim(x / w), y: lim(y / h) }; place(); };
// Cứ 45 giây Sa-tan tự trượt một đoạn dọc mép trái hoặc phải (mép đang gần nhất), không ra giữa màn hình, không đè lên nút bấm; hết chỗ trống thì đứng yên. Chỗ tự bay tới không lưu, chỉ lưu chỗ người dùng kéo.
let fly = 0; const roam = () => { clearInterval(fly); fly = setInterval(hop, 45000); };
const quiet = () => uid === null || document.hidden || !bot.offsetWidth || bot.matches('.keo') || $('.sheet') || document.activeElement?.matches('input:not([type=checkbox]),textarea'); // đang gõ, đang mở hộp hay đang thi thì im
function hop() {
  if (S.still || quiet() || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = bot.offsetWidth, x0 = bot.offsetLeft, y0 = bot.offsetTop, X = phone.clientWidth - w, Y = phone.clientHeight - w, cost = over();
  const x = x0 < X / 2 ? 4 : X - 4, free = []; for (let y = 4; y <= Y - 4; y += 4) if (!cost(x, y)) free.push(y);
  const far = (lo, hi) => free.filter(y => Math.abs(y - y0) >= lo && Math.abs(y - y0) <= hi), ys = [far(70, 220), far(40, 1e4)].find(l => l.length); if (!ys) return;
  bot.style.right = 'auto'; bot.style.left = x0 + 'px'; bot.style.top = y0 + 'px'; void bot.offsetWidth; bot.classList.add('bay'); moveBot(x, ys[Math.random() * ys.length | 0]);
  const end = performance.now() + 1300, follow = () => { aim(); if (bot.matches('.bay')) performance.now() < end ? requestAnimationFrame(follow) : bot.classList.remove('bay'); }; follow(); // bong bóng bay theo
}
roam();
// Cài đặt, lưu riêng theo từng tên: S.still = bot đứng yên (vẫn kéo tay được), S.mute = bot không cà khịa (vẫn hỏi được).
document.getElementById('cog').onclick = () => {
  const e = pop('Cài đặt', `<div class="cd"><label class="ck"><input type="checkbox" id="c1" ${S.still ? 'checked' : ''}><span>Bot đứng yên</span></label><label class="ck"><input type="checkbox" id="c2" ${S.mute ? 'checked' : ''}><span>Tắt bot cà khịa</span></label></div>`, '<button class="main" id="cx">Xong</button>', 'cai');
  $('#c1').onchange = x => { S.still = x.target.checked; store(); }; $('#c2').onchange = x => { S.mute = x.target.checked; store(); if (S.mute) hush(); }; $('#cx').onclick = e.shut;
};
bot.hidden = !online(); {
  let from = null, moved = false;
  bot.addEventListener('pointerdown', x => { if (x.button) return; if (bot.matches('.bay')) { const l = bot.offsetLeft, t = bot.offsetTop; bot.classList.remove('bay'); moveBot(l, t); } from = { x: x.clientX, y: x.clientY, l: bot.offsetLeft, t: bot.offsetTop }; moved = false; bot.setPointerCapture(x.pointerId); });
  bot.addEventListener('pointermove', x => { if (!from) return; const dx = x.clientX - from.x, dy = x.clientY - from.y; if (!moved && Math.hypot(dx, dy) < 6) return; if (!moved) { moved = true; bot.classList.add('keo'); } moveBot(from.l + dx, from.t + dy); });
  const drop = () => { if (from && moved) { put(BKEY, spot); roam(); } from = null; bot.classList.remove('keo'); };
  bot.addEventListener('pointerup', drop); bot.addEventListener('pointercancel', drop);
  bot.onclick = () => { if (moved) return moved = false; if (!$('.exam')) chat(); };
  bot.onkeydown = x => { moved = false; const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[x.key]; if (d) { x.preventDefault(); moveBot(bot.offsetLeft + d[0], bot.offsetTop + d[1]); put(BKEY, spot); } };
  new ResizeObserver(() => place()).observe(phone);
}
// Cứ 1 phút bot nói mỉa một câu, bong bóng trỏ vào nút, tự tắt sau 8 giây; chạm, kéo hay sang trang khác không làm mất. Chỉ mỉa chuyện lười học, cùng luật với PERSONA của bot.
const gio = () => new Date().getHours();
const MIA = [ // người nói là Bot Khó Tính, chỉ mượn hình Satan: gọi Satan là kẻ thứ ba, không xưng là Satan
  () => 'Cứ lười tiếp đi, Satan thích lắm. Còn Cha của ngươi ở trên trời thì không.',
  () => 'Lười cỡ ngươi thì Satan khỏi cần cám dỗ, nó xin nghỉ phép rồi.',
  () => 'Satan còn thuộc Kinh Thánh hơn ngươi. Nhục chưa? Hay quen rồi?',
  () => 'Lại "để mai" à? Satan đóng khung câu đó treo đầu giường rồi.',
  () => 'Miệng thì thưa Cha, tay thì lướt điện thoại. Cha ngươi thấy hết đấy.',
  () => 'Cha ngươi cho cả quyển sách, ngươi đọc được mỗi cái bìa. Giỏi quá nhỉ?',
  () => 'Bận à? Bận lướt hay bận ngủ? Dối ta thì được, dối Cha ngươi thì không.',
  () => 'Phim 50 tập thì xem một mạch, 22 đoạn thì than dài. Hết nói nổi.',
  () => 'Satan mà phát bằng khen lười thì ngươi giải nhất, khỏi cần thi.',
  () => 'Trố mắt nhìn ta làm gì, đồ lười? Mặt ta có in câu Kinh Thánh nào đâu!',
  () => 'Xin Cha thì đủ thứ, Cha bảo đọc sách thì làm ngơ. Coi được không?',
  () => 'Cầm điện thoại cả ngày không mỏi, cầm sách một phút đã rên. Diễn cho ai xem?',
  () => 'Sách bám bụi dày hơn cả chữ ngươi thuộc. Vậy mà nhận là con Chúa.',
  () => 'Satan chẳng sợ ngươi đâu. Có thuộc câu nào mà nó phải sợ?',
  () => 'Satan treo ảnh ngươi lên tường làm gương lười cho cả bọn nó học theo.',
  () => 'Cha ngươi chờ ngươi mở sách, ngươi thì chờ có hứng. Hứng nào mà lắm thế?',
  () => 'Mạng xã hội thì thuộc từng tin, Khải Huyền thì hỏi câu nào tịt câu đó.',
  () => 'Học kiểu này mà gọi là học? Satan nó cười tới sặc nước.',
  () => 'Hứa với Cha bao nhiêu lần rồi? Satan đếm giùm, hết cả sổ.',
  () => 'Mở web lên cho có, rồi mai khoe là đã học à? Ta biết tỏng.',
  () => 'Bấm như máy mà đầu rỗng tuếch. Đọc lại từ đầu, ngay!',
  () => 'Học ba phút, nghỉ ba ngày. Mặt dày thế này thì ta cũng chịu thua.',
  () => 'Bảy ấn, bảy loa, bảy bát. Còn ngươi thì bảy cái cớ để khỏi học.',
  () => 'Con rồng có bảy đầu, ngươi có một đầu mà cũng không chịu dùng.',
  () => 'Satan thua trận là chắc rồi, mà ngươi lười đến mức nó còn hy vọng.',
  () => '"Con mệt quá Cha ơi." Mệt vì học hay mệt vì lướt điện thoại?',
  () => 'Sách mở ở đoạn 1 từ năm ngoái tới giờ. Định để dành à?',
  () => 'Quyển sách nhỏ Giăng còn nuốt được, ngươi đọc một trang đã than khó.',
  () => 'Người ta thuộc cả đoạn rồi, ngươi còn ngồi đực ra đó. Không thấy nhục à?',
  () => 'Hội thánh Lao-đi-xê hâm hẩm, gặp ngươi chắc còn thấy mình nóng.',
  () => 'Satan sợ nhất người thuộc lời Chúa. Nên nó mới thoải mái với ngươi thế.',
  () => 'Đổ tại trí nhớ kém à? Lời bài hát thì thuộc làu làu cơ mà.',
  () => 'Cha ngươi nhắc hoài không nghe, phải để ta mắng mới chịu à?',
  () => 'Tay cầm điện thoại, mắt nhìn tranh, đầu thì đi chơi. Gọi nó về học!',
  () => 'Khỏi giả vờ. Mắt dán vô chữ mà hồn bay đi đâu, ta lạ gì ngươi.',
  () => 'Chưa thuộc nổi một câu mà đã nhìn đồng hồ. Ngồi xuống, học tiếp!',
  () => 'Quyển sách mà biết nói thì nó mắng ngươi trước cả ta.',
  () => 'Muốn thuộc mà không chịu học. Tham thì có, siêng thì không.',
  () => 'Tức ta à? Tức thì học đi. Cãi thì giỏi, thuộc thì không!',
  () => 'Đọc một câu, nghỉ một tiếng. Tới bao giờ mới hết 405 câu?',
  () => 'Miệng nói yêu lời Chúa, mà lời Chúa nằm đoạn mấy cũng không biết.',
  () => 'Ngồi đoán mò tiếp đi, Satan khoái mấy đứa đoán mò lắm.',
  () => 'Lười đến mức này mà còn vác mặt vào đây? Gan cũng lớn đấy.',
  () => 'Ngươi hứa thì như thiên sứ, làm thì như chưa từng hứa.',
  () => 'Ngày của Cha thì ngươi tiếc, giờ lướt mạng thì ngươi phung phí. Hay thật!',
  () => 'Satan tốn công gài bẫy làm gì, đưa ngươi cái điện thoại là xong.',
  () => 'Ai hỏi thì gật gù như thuộc lắm, vào thi thì trắng bóc. Xấu hổ chưa?',
  () => 'Cớ của ngươi dài hơn cả sách Khải Huyền. Viết thành đoạn 23 đi!',
  () => 'Khoe mình là con Chúa thì to tiếng, đọc lời Chúa thì im re.',
  () => 'Tội nghiệp Giăng, viết còng lưng để ngươi lấy sách kê điện thoại.',
  () => 'Cứ đứng đó chờ siêng tự tới đi. Nó đi ngang thấy ngươi là quay đầu.',
  () => 'Bị mắng mà còn ngồi cười? Cười xong nhớ học, không thì ta mắng nữa.',
  () => 'Cha ngươi thương nên nhịn ngươi. Ta thì không: học ngay!',
  () => 'Đọc trước quên sau, vì có đọc bằng tâm đâu, đọc bằng ngón tay cuộn mà.',
  () => gio() >= 22 && 'Khuya rồi mà chưa thuộc câu nào. Lướt cả ngày, tối mới nhớ tới Cha à?',
  () => gio() < 5 && 'Thức tới giờ này để học hay để lướt? Khai thật đi.',
  () => gio() >= 5 && gio() < 9 && 'Sáng ra vớ điện thoại trước, sách thì tính sau. Satan chào buổi sáng đấy.',
  () => gio() >= 11 && gio() < 14 && 'Ăn trưa thì đúng giờ lắm, học thì giờ nào cũng bận.',
  () => new Date().getDay() === 0 && 'Chúa nhật mới thấy mặt. Sáu ngày kia trốn ở đâu?',
  () => !S.e1 && `${S.best1 || 0}/${N} tiêu đề mà cũng ngồi thở phào à? Satan cười đau cả bụng.`,
  () => S.e1 && done2() < N && `Điền chỗ ${done2()}/${N} đoạn. Rùa còn sốt ruột giùm ngươi.`,
  () => S.e1 && done2() === N && done3() < TOTAL && `${done3()}/${TOTAL} câu mà đã vênh mặt? Satan chỉ chờ ngươi bỏ cuộc thôi.`,
  () => done3() === TOTAL && 'Thuộc hết rồi à? Khoan vênh. Mai quên một chữ là Satan cười cho.',
  () => S.name && S.name.length < 19 && `${S.name}! Satan vừa điểm danh đội lười, tên ngươi đứng đầu.`];
let lines = [], tipOff = 0;
function hush() { clearTimeout(tipOff); document.getElementById('tip')?.remove(); }
function aim() { // đặt bong bóng dưới nút, nút ở nửa dưới thì đặt lên trên; mũi nhọn luôn chỉ vào giữa nút
  const e = document.getElementById('tip'); if (!e) return;
  const c = bot.offsetLeft + bot.offsetWidth / 2, l = Math.max(8, Math.min(phone.clientWidth - e.offsetWidth - 8, c - e.offsetWidth / 2)), up = bot.offsetTop > phone.clientHeight / 2;
  e.classList.toggle('up', up); e.style.left = l + 'px'; e.style.top = (up ? bot.offsetTop - e.offsetHeight - 12 : bot.offsetTop + bot.offsetHeight + 12) + 'px';
  e.style.setProperty('--ax', Math.max(18, Math.min(e.offsetWidth - 18, c - l)) + 'px');
}
function tease(t) {
  if (S.mute || quiet()) return;
  while (!t) { if (!lines.length) lines = shuffle(MIA); t = lines.pop()(); }
  hush(); const e = document.createElement('div'); e.id = 'tip'; e.setAttribute('aria-hidden', 'true'); e.textContent = t; bot.after(e); aim();
  tipOff = setTimeout(hush, 8000);
}
setInterval(() => tease(), 60000);
function hint() { place(); aim(); if (S.tip || phone.dataset.view !== 'dau') return; S.tip = 1; store(); tease('Ta biết tất cả'); } // lần đầu vào thì chào ngay

/* ---------- Điều hướng ---------- */
const NAMES = { 'tieu-de': '22 tiêu đề', 'dien-cho': 'Điền chỗ trống', 'thuoc-long': 'Từng câu từng chữ', 'on-lai': 'Ôn lại', doc: 'Đọc', 'tot-nghiep': 'Thi tốt nghiệp' };
const startReview = () => { review = due(); if (!review.length) { review = null; location.replace('#'); return; } [S.ch, S.vs] = review[0].split(':').map(Number); show = 'kin'; verses(); };
let seen = ''; // trang vừa xem, vẽ lại cùng trang thì không ghi thêm
function route() {
  if (uid === null) return gate();
  const h = location.hash.slice(1); self.speechSynthesis?.cancel(); if (h !== 'on-lai') review = null; opened = ''; if (h === 'thuoc-long') { show = 'doc'; if (!done3()) S.ch = S.vs = 1; }
  locks(); (shut(h) ? locked : { 'tieu-de': titles, 'dien-cho': () => { if (S.c2) S.ch = S.c2; blanks(); }, 'thuoc-long': verses, 'on-lai': startReview, doc: read, 'tot-nghiep': grad }[h] || home)(); document.getElementById('tt').textContent = NAMES[h] || 'Trang đầu'; document.getElementById('phone').dataset.view = NAMES[h] ? h : 'dau'; if (NAMES[h] && !shut(h) && seen !== h) note('xem', { page: h }); seen = h;
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0); hint();
}
// Bàn phím điện thoại mở ra thì khung co lại theo phần còn nhìn thấy.
const vv = self.visualViewport, size = () => {
  if (vv && vv.scale > 1.01) return; const h = vv ? vv.height : innerHeight;
  document.documentElement.style.setProperty('--h', h + 'px'); document.body.classList.toggle('kb', h < 480 && !!document.activeElement?.matches('input:not([type=checkbox],[readonly]),textarea')); scrollTo(0, 0);
};
(vv || self).addEventListener('resize', size); addEventListener('focusin', size); addEventListener('focusout', () => setTimeout(size)); size();
// Điện thoại mở trong trình duyệt: lần chạm đầu thì phủ toàn màn hình để ẩn các thanh của trình duyệt. Tự thoát ra thì thôi, đến lần tải trang sau.
// iPhone không cho trang web làm việc này, chỉ có cách thêm vào màn hình chính (manifest.webmanifest).
if (document.fullscreenEnabled && matchMedia('(pointer:coarse)').matches && matchMedia('(display-mode:browser)').matches) {
  const full = x => { if (x.target.closest?.('input,textarea')) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => document.removeEventListener('click', full, true), () => {}); };
  document.addEventListener('click', full, true);
}
// Bấm vào phần đang khóa thì báo ngay tại chỗ, không rời trang (đang thi cũng không mất bài).
document.addEventListener('click', x => {
  const h = x.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1); if (!h) return;
  if (!shut(h)) { if (x.target.closest('nav') && location.hash === '#' + h) { x.preventDefault(); location.hash = ''; } return; } // bấm lại mục đang mở thì về trang đầu
  x.preventDefault(); const [lv, to, got] = todo();
  const e = pop(`${h === 'dien-cho' ? 'Lv2' : 'Lv3'} đang khóa`, `<p>${rule(h)} ${got}</p>`, `<button class="main" id="l1">Vào học ${lv}</button><button class="ghost" id="ls">Để sau</button>`, 'khoa');
  $('#ls').onclick = e.shut; $('#l1').onclick = () => { e.shut(); location.hash = to; };
});
// Đang thi mà bấm sang trang khác hoặc nút lùi: ở lại trang thi và hỏi trước.
addEventListener('hashchange', () => {
  const to = location.hash; if (to === '#tieu-de') return route();
  if (wrote()) history.pushState(null, '', '#tieu-de');
  quit(() => { if (location.hash === to) route(); else location.hash = to; });
});
{ const old = get(KEY), { cur, list } = people(); // bản cũ đã ghi tên thì vào thẳng bằng tên đó
  if (!list.length && tidy(old?.name || '')) enter(tidy(old.name)); else if (list.some(x => x.id === cur)) open(cur); }
if (S.still) spot = get(BKEY);
if (inExam()) history.replaceState(null, '', '#tieu-de'); // tải lại trang giữa bài thi thì vào thẳng bài đang làm
note('mo'); route();
// Mở trang hoặc có mạng lại thì lấy bản mới; chỉ vẽ lại khi không cắt ngang bài đang làm.
const fetchNew = () => Promise.all([sync(), syncA()]).then(ok => { if (ok.some(Boolean) && !$('.sheet') && !location.hash && !document.activeElement?.matches('input')) route(); });
addEventListener('online', () => { fetchNew(); record(); }); record(); let left = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (Date.now() - left > 6e5) note('mo'); record(); /* rời trang quá 10 phút rồi quay lại thì tính là mở lại */ if (document.hidden ? dirty() : true) fetchNew(); }); fetchNew(); setTimeout(invite, 1500);
// Mỗi lần online được mấy phút (kh_visits): chỉ đếm lúc trang đang hiện và có chạm, gõ hay cuộn trong 10 phút gần đây. Rời quá 10 phút rồi quay lại là lần mới, tải lại trang thì vẫn là lần cũ.
const REST = 6e5, VKEY = KEY + '-lan'; let seenAt = Date.now(), touched = seenAt, visit = null; try { visit = JSON.parse(sessionStorage.getItem(VKEY)); } catch {}
const beat = () => {
  const now = Date.now(), gap = now - seenAt; seenAt = now; if (uid === null || !S.rid || !online()) return;
  if (!visit || visit.u !== S.rid || now - visit.t > REST) visit = { id: uuid(), u: S.rid, ms: 0, t: now };
  if (now - touched > REST) return; // bỏ máy đó thì ngừng đếm
  visit.ms += Math.min(gap, 9e4); visit.t = now; try { sessionStorage.setItem(VKEY, JSON.stringify(visit)); } catch {} // máy ngủ thì gap rất lớn, không tính
  rpc('to_visit', { p_id: visit.u, p_visit: visit.id, p_secs: Math.round(visit.ms / 1000) }, true).catch(() => {}); // gửi tổng số nên lần này hỏng thì lần sau bù
};
for (const e of ['pointerdown', 'keydown', 'input', 'scroll']) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) beat(); else { seenAt = touched = Date.now(); beat(); } });
setTimeout(() => document.hidden || beat(), 5000); setInterval(() => document.hidden || beat(), 60000);
}
