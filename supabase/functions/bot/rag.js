// Tìm câu Kinh Thánh liên quan: bắt "khải 12", "đoạn 5 câu 2", "12:3" trước, sau đó chấm điểm BM25 trên từ đơn và cặp từ.
const flat = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const SO = 'không một hai ba bốn năm sáu bảy tám chín mười'.split(' ');
const norm = s => s.normalize('NFC').toLowerCase().replace(/nầy/g, 'này');
const so = s => s.replace(/(?<![\d:])(\d{1,2})(?![\d:])/g, (m, d) => SO[+d] || m); // 7 ngôi sao = bảy ngôi sao
const STOP = new Set('là gì của và có không cho tôi mình bạn thì mà ở ai nào sao như thế này được các những một trong với hãy đi vậy à nhé câu đoạn khải huyền chương nói về bot ơi hỏi biết ra đến người la gi cua va co khong toi minh ban thi ma nao nhu the nay duoc cac nhung mot voi hay di cau doan khai huyen chuong noi ve hoi biet nguoi'.split(' '));
const grams = s => { const w = s.match(/[\p{L}\p{N}]+/gu) || [], a = w.filter(x => !STOP.has(x)); for (let i = 1; i < w.length; i++) if (!STOP.has(w[i]) && !STOP.has(w[i - 1])) a.push(w[i - 1] + ' ' + w[i]); return a; };
// Chữ người ta hay hỏi -> chữ dùng trong bản 1925.
const SYN = [['màu', 'sắc'], ['mau gi', 'sac'], ['vương miện', 'mão triều thiên'], ['quỷ', 'ma quỉ satan'], ['satan', 'sa tan'], ['số 666', 'sáu trăm sáu mươi sáu'], ['666', 'sáu trăm sáu mươi sáu'], ['144000', 'mười bốn vạn bốn ngàn'], ['144.000', 'mười bốn vạn bốn ngàn'], ['thiên thần', 'thiên sứ'], ['nhà thờ', 'hội thánh'], ['kèn', 'loa'], ['đàn bà', 'người đàn bà mặt trời'], ['chúa giê su', 'đức chúa jêsus christ']];
const more = q => SYN.filter(([a]) => q.includes(a)).map(x => x[1]).join(' ');
// BM25 trên một danh sách {t: chữ để tìm}, dùng chung cho câu Kinh Thánh và đề thi.
function ranker(V, low = 1.5) {
  const index = f => { const df = new Map(), docs = V.map(v => { const tf = new Map(), g = grams(f(norm(v.t))); g.forEach(x => tf.set(x, (tf.get(x) || 0) + 1)); tf.forEach((_, x) => df.set(x, (df.get(x) || 0) + 1)); return { tf, len: g.length }; }); return { df, docs, avg: docs.reduce((a, d) => a + d.len, 0) / docs.length }; };
  const toned = index(s => s), plain = index(flat);
  const bm = (q, max) => {
    const raw = (x => x + ' ' + more(x))(norm(q)), bare = flat(norm(q)) === norm(q), lq = bare ? flat(so(raw)) : so(raw), ix = bare ? plain : toned, qs = [...new Set(grams(lq))];
    return V.map((v, i) => { const d = ix.docs[i]; let s = 0; for (const x of qs) { const f = d.tf.get(x); if (!f) continue; const k = ix.df.get(x); s += Math.log(1 + (V.length - k + .5) / (k + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.len / ix.avg)) * (x.includes(' ') ? 1.5 : 1); } return { v, s }; })
      .filter(x => x.s > low).sort((a, b) => b.s - a.s).slice(0, max).map(x => x.v);
  };
  return bm;
}
export function makeSearch(BOOK) {
  const V = BOOK.flatMap((b, i) => b.v.map((t, j) => ({ c: i + 1, n: j + 1, t })));
  const bm = ranker(V);
  const refs = q => {
    const out = [], s = flat(norm(q)), add = (c, a, b) => { c = +c; if (!BOOK[c - 1]) return; const all = !a; a = +a || 1; b = Math.min(+b || (all ? 999 : a), a + 29); V.forEach(v => v.c === c && v.n >= a && v.n <= b && out.push(v)); };
    for (const m of s.matchAll(/(?:khai(?: huyen| thi)?|doan|chuong)\s*(?:thu\s*)?(\d{1,2})(?!\d)(?:\s*(?::|,?\s*cau)\s*(\d{1,2})(?:\s*(?:-|den)\s*(\d{1,2}))?)?/g)) add(m[1], m[2], m[3]);
    for (const m of s.matchAll(/(?<![\d:])(\d{1,2}):(\d{1,2})(?:-(\d{1,2}))?/g)) add(m[1], m[2], m[3]);
    return out;
  };
  // q: câu hỏi; prev: câu hỏi trước, dùng khi câu này ngắn hoặc không tự tìm ra gì.
  return (q, prev = '') => { let r = refs(q), b = bm(q, r.length ? 4 : 16); if (!r.length && prev && (b.length < 2 || q.split(/\s+/).length < 7)) { r = refs(prev); b = [...b, ...bm(prev, 4)]; }
    return [...new Set([...r.slice(0, 32), ...b])]; };
}
// Đề thi tốt nghiệp: bắt "câu 12 đề thi", "lv4 câu 12" trước, sau đó tìm theo chữ trong câu hỏi và đáp án.
export function makeExam(EXAM) {
  const SO4 = ['①', '②', '③', '④'];
  const V = EXAM.map((x, i) => { const a = x.a.map((y, k) => (x.a.length > 1 ? SO4[k] + ' ' : '') + y[1].replace(/\n/g, '; ')).join(' '); return { n: i + 1, q: x.q, a, t: `${x.q} ${x.q} ${a}` }; }), bm = ranker(V, 3);
  const refs = q => { const s = flat(norm(q)); if (!/(tot nghiep|de thi|bai thi|lv ?4|level ?4|dot 4)/.test(s)) return [];
    return [...s.matchAll(/cau\s*(?:so\s*|thu\s*)?(\d{1,2})(?!\d)/g)].map(m => V[m[1] - 1]).filter(Boolean); };
  return (q, prev = '') => { let r = refs(q); if (r.length) return [...new Set(r)].slice(0, 4);
    r = bm(q, 6); if (prev && (!r.length || q.split(/\s+/).length < 7)) r = [...r.slice(0, 3), ...refs(prev), ...bm(prev, 2)]; return [...new Set(r)].slice(0, 6); };
}
