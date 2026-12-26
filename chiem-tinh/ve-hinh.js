/* Các hình 2D của trang Chiêm tinh, dựng thành SVG từ kết quả tính của tinh.js: bản đồ trời, vầng trăng, chân trời lúc sinh, hai cây thước cung và chòm sao.
   Hàm nào cũng trả về phần tử, không tự gắn vào trang. hep: bản cho màn hẹp, chữ to hơn so với hình. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', H = window.Hinh, ND = window.NoiDung, TS = window.TinhSao, R = Math.PI / 180;
  const VANG = '#e6b45a', TRUNG = '#f5ecd7', MUC = '#131f47', DEM = '#0b1534', CHAM = '#1b2f6b';
  function s(the, thuoc, ...con) { const e = document.createElementNS(NS, the); for (const k in thuoc || {}) if (thuoc[k] != null) e.setAttribute(k, thuoc[k]); con.flat(9).forEach(c => c != null && e.append(c)); return e; }
  const tho = (m, thuoc) => { const g = s('g', thuoc); g.innerHTML = m; return g; };                 // m: chuỗi hình do hinh.js vẽ sẵn, không bao giờ có chữ khách gõ
  const f = x => +x.toFixed(2), cuc = (a, r) => [f(r * Math.cos(a * R)), f(-r * Math.sin(a * R))];     // góc đo ngược chiều kim đồng hồ từ bên phải
  const chu = (t, x, y, co, them) => { const e = s('text', { x, y, 'font-size': co, 'text-anchor': 'middle', 'dominant-baseline': 'central', ...them }); e.textContent = t; return e; };
  const LON = 'Lemonada, "Segoe UI", sans-serif';
  let dem = 0;

  /* mặt trời và mặt trăng nhỏ để đặt trên các hình */
  const matTroi = (x, y, r, vien = MUC) => s('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(r / 50)})` }, tho(H.TIA, { fill: '#f0c069', stroke: vien, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), s('circle', { r: 27, fill: '#f0c069', stroke: vien, 'stroke-width': 3 }), s('circle', { r: 19, fill: H.SON }));
  const matTrang = (x, y, r, goc, vien = MUC) => s('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(r / 50)})` }, s('circle', { r: 50, fill: vien }), s('circle', { r: 45, fill: '#41539a' }), s('path', { d: H.trang(goc, 45), fill: TRUNG }));
  /* một cung trong vòng tròn vàng */
  const cungTron = (i, them) => s('svg', { viewBox: '0 0 200 200', class: 'cung-tron', 'aria-hidden': 'true', ...them }, s('circle', { cx: 100, cy: 100, r: 99, class: 'ct-nen' }), s('circle', { cx: 100, cy: 100, r: 93, class: 'ct-vien' }), i == null ? null : s('g', { transform: 'translate(23 23) scale(.77)' }, tho(H.cung(i))));

  // miếng vành khăn từ góc a tới góc b (ngược chiều kim đồng hồ), bán kính r1 tới r2
  function vanh(a, b, r1, r2) { const [x1, y1] = cuc(a, r2), [x2, y2] = cuc(b, r2), [x3, y3] = cuc(b, r1), [x4, y4] = cuc(a, r1), l = b - a > 180 ? 1 : 0; return `M${x1} ${y1}A${r2} ${r2} 0 ${l} 0 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 ${l} 1 ${x4} ${y4}Z`; }
  // chữ uốn theo vòng, nửa dưới thì lật lại cho xuôi mắt
  function chuCong(goc, a, r, t, co, mau) {
    const tren = Math.sin(a * R) >= -.01, rr = tren ? r : r + co * .72, [x1, y1] = cuc(a + (tren ? 28 : -28), rr), [x2, y2] = cuc(a - (tren ? 28 : -28), rr), id = 'duong-' + ++dem;
    goc.append(s('path', { id, d: `M${x1} ${y1}A${rr} ${rr} 0 0 ${tren ? 1 : 0} ${x2} ${y2}`, fill: 'none' })); const tp = s('textPath', { href: '#' + id, startOffset: '50%' }); tp.textContent = t;
    goc.append(s('text', { 'font-size': co, 'text-anchor': 'middle', fill: mau, 'font-family': LON, 'font-weight': 600 }, tp));
  }

  /* ---------- bản đồ trời: mười hai cung, chân trời, mặt trời, mặt trăng ---------- */
  function banDo(kq, hep, ta) {
    const goc = kq.cungMoc ? kq.cungMoc.kinhDo : 0, G = k => 180 + (k - goc), g = s('svg', { viewBox: '-330 -330 660 660', class: 'ban-do-svg ' + (hep ? 'chi-hep' : 'chi-rong'), role: 'img', 'aria-label': ta });
    const Rt = hep ? 236 : 264, Rf = hep ? 172 : 184;                                                    // Rt: mép trong của vành tên cung; Rf: mép trong của vành hình
    const cua = [kq.matTroi, kq.matTrang, kq.cungMoc].filter(Boolean).flatMap(v => v.hai ? [v.hai.truoc, v.hai.sau] : [v.cung]);
    g.append(s('circle', { r: 326, fill: 'none', stroke: MUC, 'stroke-width': 3 }), s('circle', { r: 312, fill: 'none', stroke: MUC, 'stroke-width': 1.6 }));
    let v1 = '', v5 = ''; for (let d = 0; d < 360; d++) { const [a, b] = [cuc(G(d), 312), cuc(G(d), 325)], [p, q] = [cuc(G(d), 306), cuc(G(d), 325)]; if (d % 5) v1 += `M${a}L${b}`; else v5 += `M${p}L${q}`; }
    if (!hep) g.append(s('path', { d: v1, stroke: MUC, 'stroke-width': 1 })); g.append(s('path', { d: v5, stroke: MUC, 'stroke-width': 2 }));
    for (let i = 0; i < 12; i++) {
      const a = G(i * 30), m = a + 15, dang = cua.includes(i), [x, y] = cuc(m, (Rt + Rf) / 2), co = Rt - Rf - (hep ? 2 : 8);
      g.append(s('path', { d: vanh(a, a + 30, Rf, Rt), fill: dang ? '#2a479c' : CHAM, stroke: '#d2a04d', 'stroke-width': 2 }), tho(H.cung(i), { transform: `translate(${f(x - co / 2)} ${f(y - co / 2)}) scale(${f(co / 200)})`, opacity: dang ? 1 : .62 }));
      if (dang) g.append(s('path', { d: vanh(a + .5, a + 29.5, Rf + 3, Rt - 3), fill: 'none', stroke: '#ffd98a', 'stroke-width': 3 }));
      const t = ND.CUNG[i].ten; if (hep) { const [t1, t2] = t.split(' '), tren = Math.sin(m * R) >= -.01; chuCong(g, m, tren ? 279 : 243, t1, 29, MUC); chuCong(g, m, tren ? 247 : 275, t2, 29, MUC); } else chuCong(g, m, 279, t, 20.5, MUC);
      const [p, q] = [cuc(a, Rt), cuc(a, 312)]; g.append(s('path', { d: `M${p}L${q}`, stroke: MUC, 'stroke-width': 1.6 }));
    }
    // lòng bản đồ: nửa trên chân trời sáng hơn, nửa dưới gạch nan
    const idCat = 'nan-' + ++dem; g.append(s('defs', null, s('pattern', { id: idCat, width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 9, height: 9, fill: DEM }), s('rect', { width: 1.6, height: 9, fill: '#2b407f' }))));
    g.append(s('circle', { r: Rf, fill: '#152558' }));
    if (kq.cungMoc) g.append(s('path', { d: `M${-Rf} 0A${Rf} ${Rf} 0 0 0 ${Rf} 0Z`, fill: `url(#${idCat})` }));
    let sao = ''; for (let i = 0; i < 46; i++) { const a = i * 137.5, r = 26 + 13.5 * Math.sqrt(i * 2.9), [x, y] = cuc(a, r); if (kq.cungMoc && y > -8) continue; const c = 1.6 + (i % 3) * 1.1; sao += `M${x} ${f(y - c * 2)}L${f(x + c * .5)} ${f(y - c * .5)}L${f(x + c * 2)} ${y}L${f(x + c * .5)} ${f(y + c * .5)}L${x} ${f(y + c * 2)}L${f(x - c * .5)} ${f(y + c * .5)}L${f(x - c * 2)} ${y}L${f(x - c * .5)} ${f(y - c * .5)}Z`; }
    g.append(s('path', { d: sao, fill: '#e6b45a', opacity: .5 }));
    const co = hep ? 28 : 19, aS = G(kq.matTroi.kinhDo), aT = G(kq.matTrang.kinhDo), gan = Math.abs(((aS - aT + 540) % 360) - 180) < 24, rS = Rf - 38, rT = gan ? Rf - 96 : rS, rr = hep ? 32 : 28;   // đứng gần nhau quá thì mặt trăng lùi vào trong
    if (kq.cungMoc) {
      g.append(s('path', { d: `M${-Rf} 0H${Rf}`, stroke: '#ffd98a', 'stroke-width': 3 }), s('path', { d: `M${-Rf - 2} 0l22 -12v24z`, fill: '#ffd98a' }));
      // chữ đông, tây đứng trên đường chân trời; mặt trời hay mặt trăng đang ở đó thì chữ nhường chỗ, xuống dưới hoặc vào trong
      const cho = (t, x, vao, nua) => { const ds = [[x, -(hep ? 20 : 16)], [x, hep ? 24 : 19], [x + vao, -(hep ? 20 : 16)], [x + vao, hep ? 24 : 19]], ho = ([a, b]) => Math.min(...[[aS, rS, rr + 6], [aT, rT, rr * .82 + 2]].map(([k, r, l]) => { const [u, v] = cuc(k, r); return Math.hypot(Math.max(0, Math.abs(u - a) - nua), Math.max(0, Math.abs(v - b) - co * .5)) - l; })), o = ds.find(p => ho(p) > 2) || ds.sort((a, b) => ho(b) - ho(a))[0]; g.append(chu(t, o[0], o[1], co, { fill: TRUNG })); };
      cho('đông', -Rf + (hep ? 66 : 54), hep ? 40 : 34, hep ? 34 : 23); cho('tây', Rf - (hep ? 34 : 28), hep ? -52 : -46, hep ? 22 : 15);
    }
    g.append(s('circle', { r: 5, fill: '#ffd98a' }), chu('bạn', 0, kq.cungMoc ? (hep ? 24 : 19) : (hep ? 28 : 22), co, { fill: TRUNG }));
    // mặt trời, mặt trăng
    const chi = (a, r) => s('path', { d: `M${cuc(a, r)}L${cuc(a, Rf + 6)}`, stroke: '#ffd98a', 'stroke-width': 3 });
    if (kq.matTrang.dau != null) g.append(s('path', { d: vanh(G(kq.matTrang.dau), G(kq.matTrang.cuoi), Rf - 6, Rf + 5), fill: TRUNG }));
    g.append(chi(aT, rT + rr * .8), matTrang(...cuc(aT, rT), rr * .82, kq.trang.goc), chi(aS, rS + rr * .7), matTroi(...cuc(aS, rS), rr)); return g;
  }

  /* ---------- vầng trăng đúng pha, cẩn vỏ trứng ---------- */
  function vangTrang(goc, lop) {
    const id = 'trang-' + ++dem, sang = H.trang(goc, 96); const ng = (i => () => { i = (i * 16807) % 2147483647; return i / 2147483647; })(4242);
    // mảnh vỏ trứng: lưới điểm xô lệch, mỗi ô chẻ đôi thành hai mảnh đậm nhạt khác nhau, giữa các mảnh hở một đường rạn mảnh
    const O = 11.5, N = 18, P = [], TO = ['#f7eed8', '#f1e5c8', '#faf3e1', '#eadbb9', '#f4e9cf'], M = TO.map(() => ''); for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) P.push([(x - N / 2) * O + (ng() - .5) * 9.5, (y - N / 2) * O + (ng() - .5) * 9.5]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = P[y * (N + 1) + x], q = P[y * (N + 1) + x + 1], r = P[(y + 1) * (N + 1) + x], t = P[(y + 1) * (N + 1) + x + 1], cheo = ng() > .5, gop = ng() > .66, ve = a => `M${a.map(v => v.map(f)).join('L')}Z`; if (gop) M[Math.floor(ng() * 5)] += ve([p, q, t, r]); else for (const a of cheo ? [[p, q, t], [p, t, r]] : [[p, q, r], [q, t, r]]) M[Math.floor(ng() * 5)] += ve(a); }
    return s('svg', { viewBox: '-104 -104 208 208', class: 'vang-trang ' + (lop || ''), 'aria-hidden': 'true' }, s('defs', null, s('clipPath', { id }, s('path', { d: sang }))),
      s('circle', { r: 101, fill: 'none', stroke: '#d2a04d', 'stroke-width': 1.6 }), s('circle', { r: 96, fill: '#16245a' }), s('path', { d: sang, fill: '#a98a55' }),
      s('g', { 'clip-path': `url(#${id})` }, M.map((d, i) => s('path', { d, fill: TO[i], stroke: '#a98a55', 'stroke-width': .7, 'stroke-linejoin': 'round' })), [[-32, -30, 21], [16, -44, 12], [34, 2, 17], [-20, 26, 25], [22, 50, 12], [-56, 10, 9], [4, -8, 9]].map(([x, y, r]) => s('circle', { cx: x, cy: y, r, fill: '#b08f56', opacity: .32 }))));
  }
  const trangNho = goc => s('svg', { viewBox: '-52 -52 104 104', class: 'trang-nho', 'aria-hidden': 'true' }, s('circle', { r: 50, fill: '#2a3f82' }), s('path', { d: H.trang(goc), fill: '#f3e8cd' }));

  /* ---------- chân trời lúc sinh, nhìn về phía nam: bên trái là đông ---------- */
  function chanTroi(kq, hep) {
    const W = hep ? 380 : 1200, day = hep ? 236 : 452, cx = W / 2, r = hep ? 150 : 370, moc = kq.cungMoc.kinhDo, id = 'troi-' + ++dem, cao = kq.caoTroi;
    // màu trời theo độ cao mặt trời lúc ấy: ngày, chạng vạng, đêm
    const [t1, t2] = cao > 6 ? ['#3f66b8', '#d9c48f'] : cao > -9 ? ['#1b2f6b', '#c9793a'] : ['#0b1534', '#22386f'];
    const g = s('svg', { viewBox: `0 0 ${W} ${day + (hep ? 66 : 96)}`, class: 'chan-troi ' + (hep ? 'chi-hep' : 'chi-rong'), role: 'img', 'aria-label': `Chân trời lúc bạn sinh: ${ND.CUNG[kq.cungMoc.cung].ten} đang nhô lên ở phía đông.` });
    g.append(s('defs', null, s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: '.1', 'stop-color': t1 }), s('stop', { offset: '1', 'stop-color': t2 })), s('clipPath', { id: id + 'c' }, s('rect', { width: W, height: day }))));
    g.append(s('rect', { width: W, height: day, fill: `url(#${id})` })); const tren = s('g', { 'clip-path': `url(#${id}c)` });
    tren.append(s('circle', { cx, cy: day, r, fill: 'none', stroke: '#f0c069', 'stroke-width': hep ? 2 : 3 })); g.append(tren);
    const O = hep ? 22 : 49; const G = k => 180 + (k - moc), dat = (e, k, rr = r) => { const [x, y] = cuc(G(k), rr); return [cx + x, day + y]; };
    for (let j = 0; j <= 6; j++) { const i = (kq.cungMoc.cung - j + 12) % 12; let k = i * 30 + 15; if (TS.mod(moc - k) > 192 && j) continue; if (!j) k = moc;   // cung mọc được đặt ngay chân trời, đúng chỗ nó đang nhô
      const [x, y] = dat(0, k), to = j ? O : O * 1.42, m = cungTron(i, { x: f(x - to), y: f(y - to), width: to * 2, height: to * 2 }); m.classList.toggle('sang', !j); tren.append(m); if (!hep && j) { const [a, b] = dat(0, k, r - O - 26 - 40 * Math.abs(Math.cos(G(k) * R))); if (b < day - 34) tren.append(chu(ND.CUNG[i].ten, f(a), f(b), 18, { class: 'ct-ten' + (b > day - 116 ? ' thap' : ''), fill: cao > 6 ? '#0b1534' : TRUNG, 'font-weight': 500 })); } }
    for (const [v, ve] of [[kq.matTrang, (x, y) => matTrang(x, y, hep ? 15 : 27, kq.trang.goc)], [kq.matTroi, (x, y) => matTroi(x, y, hep ? 19 : 36)]]) { const a = TS.mod(moc - v.kinhDo); if (a > 1 && a < 179) { const [x, y] = dat(0, v.kinhDo, r - (hep ? 44 : 150)); tren.append(ve(x, y)); } }
    // mặt đất: ruộng, mái đình, rặng tre xa, vẽ bóng then
    const m = hep ? .42 : 1, mai = (x, w, h) => `M${x - w} ${day}v${-h * .42}q${-w * .16} ${-h * .02} ${-w * .3} ${-h * .22}q${w * .5} ${h * .02} ${w * .72} ${-h * .36}h${w * 1.16}q${w * .22} ${h * .38} ${w * .72} ${h * .36}q${-w * .14} ${h * .2} ${-w * .3} ${h * .22}v${h * .42}z`;
    g.append(s('path', { d: mai(cx + 30 * m, 74 * m, 86 * m) + mai(cx - 130 * m, 40 * m, 50 * m) + mai(cx + 178 * m, 46 * m, 56 * m), fill: '#120a08' }), s('rect', { y: day, width: W, height: 100, fill: '#120a08' }), s('path', { d: `M0 ${day}H${W}`, stroke: '#f0c069', 'stroke-width': hep ? 2.5 : 4 }));
    const co = hep ? 17 : 21, yy = day + (hep ? 26 : 40); g.append(chu('phía đông', hep ? 44 : cx - r, yy, co, { fill: TRUNG }), chu('phía tây', hep ? W - 40 : cx + r, yy, co, { fill: TRUNG }), chu(ND.CUNG[kq.cungMoc.cung].ten + ' đang mọc', hep ? 8 : cx - r, yy + (hep ? 25 : 32), hep ? 18 : 23, { fill: '#ffd98a', 'font-family': LON, 'font-weight': 600, ...(hep ? { 'text-anchor': 'start' } : {}) })); return g;
  }

  /* ---------- hai cây thước: cung theo mùa ở trên, chòm sao thật ở dưới ---------- */
  function haiThuoc(kinhDo, nam, hep, ta) {
    const W = hep ? 380 : 1296, rong = hep ? 104 : 360, tu = hep ? kinhDo - 52 : 0, px = W / rong, yA = hep ? 74 : 96, hA = hep ? 92 : 118, yB = yA + hA + (hep ? 12 : 16), hB = hep ? 84 : 96, g = s('svg', { viewBox: `0 0 ${W} ${yB + hB + (hep ? 12 : 16)}`, class: 'hai-thuoc ' + (hep ? 'chi-hep' : 'chi-rong'), role: 'img', 'aria-label': ta }), co = hep ? 17 : 18.5;
    const id = 'thuoc-' + ++dem; g.append(s('defs', null, s('clipPath', { id }, s('rect', { x: 0, y: 0, width: W, height: yB + hB + 20, rx: 0 })))); const t = s('g', { 'clip-path': `url(#${id})` }), tc = s('g', { 'clip-path': `url(#${id})`, 'paint-order': 'stroke', 'stroke-width': 9, 'stroke-linejoin': 'round' }); g.append(t);
    const X = d => (d - tu) * px, xT = Math.min(W - 26, Math.max(26, X(kinhDo)));
    for (let v = -1; v <= 1; v++) {
      for (let i = 0; i < 12; i++) { const x = X(i * 30 + v * 360), w = 30 * px; if (x > W || x + w < 0) continue; const c = hep ? 58 : 76;
        t.append(s('rect', { x: f(x), y: yA, width: f(w), height: hA, fill: i % 2 ? '#d9a853' : '#cb9743', stroke: MUC, 'stroke-width': 1.6 }), tho(H.cung(i), { transform: `translate(${f(x + w / 2 - c / 2)} ${yA + 4}) scale(${f(c / 200)})` })); const l = Math.max(0, x), p = Math.min(W, x + w); if (p - l > ND.CUNG[i].ten.length * co * .56) tc.append(chu(ND.CUNG[i].ten, f((l + p) / 2), yA + hA - (hep ? 14 : 18), co, { fill: MUC, stroke: i % 2 ? '#d9a853' : '#cb9743', 'font-weight': 700 }));
        if (i % 3 === 0 && x < W - 44 && (!hep || x > 40)) { const ten = ['xuân phân', 'hạ chí', 'thu phân', 'đông chí'][i / 3], dau = !hep && x < 40; t.append(s('path', { d: `M${f(x)} ${yA - 16}V${yA}`, stroke: '#ffd98a', 'stroke-width': 2.5 }), ...(() => { const cach = x - xT, nua = ten.length * co * .27, can = nua + (hep ? 26 : 34), day = !dau && Math.abs(cach) < can ? (cach < 0 ? -1 : 1) * (can - Math.abs(cach)) : 0; return [chu(ten, f(dau ? x : Math.min(W - nua, Math.max(nua, x + day))), yA - 28, co, { fill: '#ffd98a', 'text-anchor': dau ? 'start' : 'middle' })]; })()); } }
      for (const c of TS.cacChom(nam)) { const x = X(c.tu + v * 360), w = c.dai * px; if (x > W || x + w < 0) continue;
        t.append(s('rect', { x: f(x), y: yB, width: f(w), height: hB, fill: c.ten === 'Xà Phu' ? '#4a1a14' : '#101c45', stroke: '#8d7a4e', 'stroke-width': 1.6 })); let sao = ''; for (let k = 0; k < c.dai / 3.4; k++) { const a = x + 6 + ((k * 61.8 + 17) % 100) / 100 * Math.max(4, w - 12), b = yB + 10 + ((k * 38.2 + 9) % 100) / 100 * (hB - 20); sao += `M${f(a)} ${f(b - 3)}l.9 2.1l2.1 .9l-2.1 .9l-.9 2.1l-.9 -2.1l-2.1 -.9l2.1 -.9z`; } t.append(s('path', { d: sao, fill: '#e6b45a', opacity: .55 }));
        // chòm nằm vắt qua mép thước thì tên đặt giữa phần còn nhìn thấy
        const a = Math.max(0, x), b = Math.min(W, x + w), xm = (a + b) / 2, hep2 = b - a < c.ten.length * co * .56; if (b - a > co + 2) tc.append(chu(c.ten, 0, 0, hep2 && c.ten.length > 8 ? co * .88 : co, { fill: TRUNG, stroke: c.ten === 'Xà Phu' ? '#4a1a14' : '#101c45', transform: `translate(${f(xm)} ${f(yB + hB / 2)})` + (hep2 ? ' rotate(-90)' : ''), 'font-weight': 500 })); }
    }
    const x = X(kinhDo); g.append(s('path', { d: `M${f(x)} ${yA - 1}V${yB + hB + 8}`, stroke: '#fff6dd', 'stroke-width': 3.4 }), tc, matTroi(xT, hep ? 24 : 30, hep ? 22 : 28, '#0b1534')); return g;
  }

  window.VeHinh = { s, tho, cungTron, matTroi: (r = 50) => s('svg', { viewBox: '-52 -52 104 104', class: 'mt-nho', 'aria-hidden': 'true' }, matTroi(0, 0, r)), banDo, vangTrang, trangNho, chanTroi, haiThuoc,
    kyHieu: i => s('svg', { viewBox: '-4 -4 108 108', class: 'ky-hieu', 'aria-hidden': 'true' }, s('path', { d: H.kyHieu(i), fill: 'none', stroke: 'currentColor', 'stroke-width': 7.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) };
})();
