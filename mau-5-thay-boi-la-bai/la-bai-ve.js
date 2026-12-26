/* Bộ đồ nghề vẽ: bảng màu, nét thuôn, lá, sen, mây, sóng, khung lá bài.
 * Mọi hàm trả về chuỗi SVG. Hệ toạ độ của một lá bài là 300 x 500.
 * Ánh sáng luôn từ góc trên bên trái, nên mảng tối nằm bên phải và phía dưới.
 */
window.VeLa = (function () {
  'use strict';

  // Bảng màu sơn mài, khớp với kieu.css: then (nét mực), ngọc, vỏ trứng, son, vàng lá
  const M = {
    muc: '#1c0b06',                                             // then: nét viền
    k0: '#0a2f25', k1: '#0b4a38', k2: '#0d6b50', k3: '#3b9a78', // ngọc, đậm tới nhạt
    k4: '#93c4a0', k5: '#dbe3c0',
    h0: '#f6ebd3', h1: '#f0d3a4', h2: '#e2a45c', h3: '#b9672f', // vỏ trứng tới vàng đất
    c1: '#c9301b', c2: '#8e170e', c3: '#e39a3c',                // son, son tối, vàng đất tươi
    t0: '#1f0d08', t1: '#3a1710', t2: '#5e1a10', s0: '#a81f13', v: '#dda84f' // ba lớp then, nền son, vàng lá dán nét
  };


  const f = n => Math.round(n * 10) / 10;

  /* ---------- hình học ---------- */

  // Lấy n điểm cách đều trên đường cong mềm đi qua các điểm cho trước: [x, y, tx, ty]
  function mau(pts, n = 64, kin = false) {
    const N = pts.length, P = i => kin ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
    const day = [], doan = kin ? N : N - 1;
    for (let i = 0; i < doan; i++) {
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      for (let k = 0; k < 24; k++) {
        const t = k / 24, t2 = t * t, t3 = t2 * t;
        day.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    day.push(kin ? pts[0].slice(0, 2) : pts[N - 1].slice(0, 2));
    const L = [0];
    for (let i = 1; i < day.length; i++) L.push(L[i - 1] + Math.hypot(day[i][0] - day[i - 1][0], day[i][1] - day[i - 1][1]));
    const tong = L[L.length - 1], ra = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = tong * i / (n - 1);
      while (j < L.length - 2 && L[j + 1] < s) j++;
      const u = (s - L[j]) / ((L[j + 1] - L[j]) || 1), a = day[j], b = day[j + 1] || a;
      ra.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
    return ra.map((p, i) => {
      const a = ra[Math.max(0, i - 1)], b = ra[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0], p[1], (b[0] - a[0]) / h, (b[1] - a[1]) / h];
    });
  }

  // Nối các điểm thành đường mượt
  function muot(ps, kin = false) {
    if (kin) {
      const g = i => [(ps[i][0] + ps[(i + 1) % ps.length][0]) / 2, (ps[i][1] + ps[(i + 1) % ps.length][1]) / 2];
      let s = `M${f(g(ps.length - 1)[0])} ${f(g(ps.length - 1)[1])}`;
      ps.forEach((p, i) => { const q = g(i); s += `Q${f(p[0])} ${f(p[1])} ${f(q[0])} ${f(q[1])}`; });
      return s + 'Z';
    }
    let s = `M${f(ps[0][0])} ${f(ps[0][1])}`;
    for (let i = 1; i < ps.length - 1; i++)
      s += `Q${f(ps[i][0])} ${f(ps[i][1])} ${f((ps[i][0] + ps[i + 1][0]) / 2)} ${f((ps[i][1] + ps[i + 1][1]) / 2)}`;
    const e = ps[ps.length - 1];
    return s + `L${f(e[0])} ${f(e[1])}`;
  }
  const cong = (pts, n = 40) => muot(mau(pts, n));

  // Độ rộng theo t: số, hoặc bảng [[t, nửa rộng], ...]
  function rong(w, t) {
    if (typeof w === 'number') return w;
    if (typeof w === 'function') return w(t);
    for (let i = 1; i < w.length; i++) if (t <= w[i][0]) {
      let u = (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]); u = u * u * (3 - 2 * u);
      return w[i - 1][1] + (w[i][1] - w[i - 1][1]) * u;
    }
    return w[w.length - 1][1];
  }

  // Nét thuôn: hình kín bao quanh một đường cong, dày mỏng tuỳ ý
  function thuon(pts, w, n = 44) {
    const s = mau(pts, n), T = [], P = [];
    s.forEach((p, i) => {
      const r = rong(w, i / (n - 1));
      T.push([p[0] + p[3] * r, p[1] - p[2] * r]); P.push([p[0] - p[3] * r, p[1] + p[2] * r]);
    });
    const a = s[0], b = s[n - 1], ra = rong(w, 0), rb = rong(w, 1);
    const dau = ra > .6 ? [[a[0] - a[2] * ra * .9, a[1] - a[3] * ra * .9]] : [];
    const cuoi = rb > .6 ? [[b[0] + b[2] * rb * .9, b[1] + b[3] * rb * .9]] : [];
    return muot([...T, ...cuoi, ...P.reverse(), ...dau], true);
  }

  // Điểm và hướng tại t trên đường cong
  function tai(pts, t, n = 200) { return mau(pts, n)[Math.round(t * (n - 1))]; }

  /* ---------- phần tử ---------- */

  const ve = (d, fill, sw = 2, net = M.muc, them = '') =>
    `<path d="${d}" fill="${fill || 'none'}"${sw ? ` stroke="${net}" stroke-width="${sw}"` : ''} ${them}/>`;
  const net = (d, sw = 1.6, mau = M.muc, them = '') => ve(d, 'none', sw, mau, them);
  // Nét vàng lá: mảnh và đứt quãng không đều, như viền vàng của trang
  const vang = (d, sw = 1.3, dut = '74 2.200 31 1.600 9 1.800 112 2.400 22 1.600 53 2') => `<path d="${d}" fill="none" stroke="${M.v}" stroke-width="${sw}" stroke-linecap="butt" stroke-dasharray="${dut}"/>`;
  const tron = (x, y, r, fill, sw = 0, m = M.muc) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill || 'none'}"${sw ? ` stroke="${m}" stroke-width="${sw}"` : ''}/>`;
  const bau = (x, y, rx, ry, fill, sw = 0, m = M.muc, goc = 0) =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill || 'none'}"${sw ? ` stroke="${m}" stroke-width="${sw}"` : ''}${goc ? ` transform="rotate(${f(goc)} ${f(x)} ${f(y)})"` : ''}/>`;
  const nhom = (x, y, goc, trong, tl = 1) =>
    `<g transform="translate(${f(x)} ${f(y)})${goc ? ` rotate(${f(goc)})` : ''}${tl !== 1 ? ` scale(${tl})` : ''}">${trong}</g>`;
  // Hợp nhiều hình thành một khối, viền mực chỉ nằm ngoài
  const hop = (ds, fill, sw = 2) => ds.map(d => ve(d, M.muc, sw * 2)).join('') + ds.map(d => ve(d, fill, 0)).join('');

  let dem = 0;
  // Cắt nội dung theo một hình
  function cat(d, trong) {
    const id = 'cat' + (++dem);
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${trong}</g>`;
  }

  /* ---------- hoa văn dùng lại ---------- */

  // Lá thon có gân giữa; gốc ở (0,0), ngọn ở (dai, 0)
  function la(x, y, dai, r, goc, m = M.k2, { toi = null, gan = M.muc, sw = 1.8, uon = 0, ganPhu = 0 } = {}) {
    const d = `M0 0C${f(dai * .25)} ${f(-r + uon * .4)} ${f(dai * .7)} ${f(-r * .9 + uon)} ${f(dai)} ${f(uon)}C${f(dai * .72)} ${f(r * .75 + uon)} ${f(dai * .28)} ${f(r + uon * .4)} 0 0Z`;
    const g = `M0 0C${f(dai * .3)} ${f(uon * .3)} ${f(dai * .7)} ${f(uon * .8)} ${f(dai * .94)} ${f(uon)}`;
    let s = ve(d, m, 0);
    if (toi) s += ve(`M0 0C${f(dai * .3)} ${f(uon * .3)} ${f(dai * .7)} ${f(uon * .8)} ${f(dai)} ${f(uon)}C${f(dai * .72)} ${f(r * .75 + uon)} ${f(dai * .28)} ${f(r + uon * .4)} 0 0Z`, toi, 0);
    s += net(d, sw) + net(g, sw * .7, gan);
    // gân phụ: tính đúng mép lá để gân không thò ra ngoài
    const bac3 = (a, b, c, u) => 3 * u * (1 - u) * (1 - u) * a + 3 * u * u * (1 - u) * b + u * u * u * c;
    for (let i = 1; i <= ganPhu; i++) {
      const u = .06 + .74 * i / (ganPhu + 1), u1 = Math.min(.96, u + .11);
      const x0 = dai * bac3(.3, .7, 1, u), y0 = uon * bac3(.3, .8, 1, u), x1 = dai * bac3(.26, .71, 1, u1), ym = uon * bac3(.3, .8, 1, u1);
      for (const mep of [bac3(-r + uon * .4, -r * .9 + uon, uon, u1), bac3(r + uon * .4, r * .75 + uon, uon, u1)]) {
        const y1 = ym + (mep - ym) * .82;
        s += net(`M${f(x0)} ${f(y0)}Q${f(x0 + (x1 - x0) * .7)} ${f(y0 + (y1 - y0) * .35)} ${f(x1)} ${f(y1)}`, sw * .55, gan);
      }
    }
    return nhom(x, y, goc, s);
  }

  // Cánh hoa nhọn, đầu cánh đổi màu
  function canh(h, w, goc, m, mNgon, sw = 1.8) {
    const d = `M0 0C${f(-w * 1.05)} ${f(-h * .3)} ${f(-w * .85)} ${f(-h * .78)} 0 ${f(-h)}C${f(w * .85)} ${f(-h * .78)} ${f(w * 1.05)} ${f(-h * .3)} 0 0Z`;
    const n = `M${f(-w * .57)} ${f(-h * .74)}C${f(-w * .4)} ${f(-h * .86)} ${f(-w * .15)} ${f(-h * .95)} 0 ${f(-h)}C${f(w * .15)} ${f(-h * .95)} ${f(w * .4)} ${f(-h * .86)} ${f(w * .57)} ${f(-h * .74)}C${f(w * .3)} ${f(-h * .66)} ${f(-w * .3)} ${f(-h * .66)} ${f(-w * .57)} ${f(-h * .74)}Z`;
    return `<g transform="rotate(${f(goc)})">${ve(d, m, 0)}${ve(n, mNgon, 0)}${net(d, sw)}${net(`M0 ${f(-h * .15)}L0 ${f(-h * .6)}`, sw * .5, M.h3)}</g>`;
  }

  // Bông sen nhìn ngang, đáy hoa ở (x,y), cao khoảng h
  function sen(x, y, h, { m = M.h1, m2 = M.h0, ngon = M.h2, goc = 0, sw = 1.8 } = {}) {
    const w = h * .27;
    return nhom(x, y, goc, [
      canh(h * .82, w * .9, -58, m, ngon, sw), canh(h * .82, w * .9, 58, m, ngon, sw),
      canh(h * .95, w, -34, m, ngon, sw), canh(h * .95, w, 34, m, ngon, sw),
      canh(h, w * 1.05, 0, m, ngon, sw),
      canh(h * .84, w, -18, m2, ngon, sw), canh(h * .84, w, 18, m2, ngon, sw),
      canh(h * .6, w * .85, -74, m2, ngon, sw), canh(h * .6, w * .85, 74, m2, ngon, sw),
      canh(h * .66, w * .95, -40, m2, ngon, sw), canh(h * .66, w * .95, 40, m2, ngon, sw),
      canh(h * .62, w, 0, m2, ngon, sw)
    ].join(''));
  }

  // Búp sen, gốc ở (x,y)
  function bup(x, y, h, goc = 0, m = M.h1, ngon = M.h2, sw = 1.8) {
    const w = h * .3;
    return nhom(x, y, goc, canh(h * .92, w * .8, -14, m, ngon, sw) + canh(h * .92, w * .8, 14, m, ngon, sw) + canh(h, w, 0, M.h0, ngon, sw));
  }

  // Lá sen nằm trên mặt nước, có khía
  function laSen(x, y, rx, ry, m = M.k3, { toi = M.k2, goc = 200, sw = 1.8, gan = M.muc } = {}) {
    const p = a => [x + rx * Math.cos(a), y + ry * Math.sin(a)], g0 = (goc + 9) * Math.PI / 180, g1 = (goc - 9 + 360) * Math.PI / 180;
    const a = p(g0), b = p(g1), d = `M${f(x)} ${f(y)}L${f(a[0])} ${f(a[1])}A${f(rx)} ${f(ry)} 0 1 1 ${f(b[0])} ${f(b[1])}Z`;
    let s = ve(d, toi, 0) + `<g transform="translate(0 ${f(-ry * .1)})">${ve(d, m, 0)}`;
    for (let i = 1; i < 10; i++) {
      const q = p(g0 + (g1 - g0) * i / 10);
      s += net(`M${f(x)} ${f(y)}Q${f((x + q[0]) / 2)} ${f((y + q[1]) / 2 - ry * .06)} ${f(x + (q[0] - x) * .84)} ${f(y + (q[1] - y) * .84)}`, sw * .55, gan);
    }
    return s + '</g>' + net(d, sw);
  }

  // Mây cuộn kiểu tranh dân gian: đáy phẳng, lưng ba cuộn
  function may(x, y, w, m = M.h0, { sw = 1.8, lat = false, vien = M.muc } = {}) {
    const h = w * .3;
    const d = `M0 0C${f(-w * .1)} ${f(-h * .1)} ${f(-w * .08)} ${f(-h * .62)} ${f(w * .08)} ${f(-h * .56)}C${f(w * .1)} ${f(-h * 1.15)} ${f(w * .38)} ${f(-h * 1.25)} ${f(w * .42)} ${f(-h * .74)}C${f(w * .52)} ${f(-h * 1.05)} ${f(w * .72)} ${f(-h * .9)} ${f(w * .7)} ${f(-h * .48)}C${f(w * .82)} ${f(-h * .58)} ${f(w * .94)} ${f(-h * .4)} ${f(w)} ${f(-h * .02)}C${f(w * .7)} ${f(h * .1)} ${f(w * .3)} ${f(h * .1)} 0 0Z`;
    const xoan = `M${f(w * .13)} ${f(-h * .2)}C${f(w * .12)} ${f(-h * .75)} ${f(w * .34)} ${f(-h * .88)} ${f(w * .33)} ${f(-h * .46)}C${f(w * .32)} ${f(-h * .22)} ${f(w * .2)} ${f(-h * .3)} ${f(w * .23)} ${f(-h * .46)}M${f(w * .48)} ${f(-h * .18)}C${f(w * .47)} ${f(-h * .6)} ${f(w * .63)} ${f(-h * .66)} ${f(w * .62)} ${f(-h * .36)}C${f(w * .61)} ${f(-h * .2)} ${f(w * .54)} ${f(-h * .24)} ${f(w * .55)} ${f(-h * .34)}`;
    return `<g transform="translate(${f(lat ? x + w : x)} ${f(y)})${lat ? ' scale(-1 1)' : ''}">${ve(d, m, sw, vien)}${net(xoan, sw * .65, vien)}</g>`;
  }

  // Dải sóng cuộn chạy ngang
  function song(y, bien, buoc, m, { x0 = -20, x1 = 320, sw = 1.8, vien = M.muc, day = 440, lech = 0 } = {}) {
    let d = `M${x0} ${f(y)}`;
    for (let x = x0 + lech; x < x1; x += buoc)
      d += `C${f(x + buoc * .3)} ${f(y)} ${f(x + buoc * .36)} ${f(y - bien)} ${f(x + buoc * .62)} ${f(y - bien)}C${f(x + buoc * .86)} ${f(y - bien)} ${f(x + buoc * .8)} ${f(y)} ${f(x + buoc)} ${f(y)}`;
    return ve(d + `V${day}H${x0}Z`, m, sw, vien);
  }

  // Nhành lúa trĩu bông: gốc (x,y), cao h, ngả về phía dx
  function lua(x, y, h, dx, { m = M.k1, hat = M.c3, sw = 1.4, so = 9 } = {}) {
    const pts = [[x, y], [x + dx * .12, y - h * .45], [x + dx * .42, y - h * .86], [x + dx * .8, y - h], [x + dx * 1.2, y - h * .8], [x + dx * 1.35, y - h * .56]];
    let s = net(cong(pts, 24), sw * 3) + net(cong(pts, 24), sw * 1.3, m);
    const p = mau(pts, 60);
    for (let i = 0; i < so; i++) {
      const q = p[Math.round(59 * (.56 + .44 * i / (so - 1)))], g = Math.atan2(q[3], q[2]) * 180 / Math.PI;
      for (const k of [-1, 1]) s += bau(q[0] - q[3] * k * 4 + q[2] * 3, q[1] + q[2] * k * 4 + q[3] * 3, 5.6, 2.7, hat, sw * .8, M.muc, g + k * 24);
    }
    return s;
  }

  // Nón lá nhìn ngang, đáy nón ở (x,y)
  function non(x, y, r, m = M.h0, goc = 0) {
    return nhom(x, y, goc, ve(`M${f(-r)} 0C${f(-r * .5)} ${f(-r * .35)} ${f(-r * .2)} ${f(-r * .7)} 0 ${f(-r * .92)}C${f(r * .2)} ${f(-r * .7)} ${f(r * .5)} ${f(-r * .35)} ${f(r)} 0C${f(r * .5)} ${f(r * .22)} ${f(-r * .5)} ${f(r * .22)} ${f(-r)} 0Z`, m, 1.6)
      + ve(`M0 ${f(-r * .92)}C${f(r * .2)} ${f(-r * .7)} ${f(r * .5)} ${f(-r * .35)} ${f(r)} 0C${f(r * .7)} ${f(r * .13)} ${f(r * .5)} ${f(r * .16)} ${f(r * .35)} ${f(r * .16)}Z`, M.h2, 0)
      + net(`M${f(-r * .56)} ${f(-r * .36)}Q0 ${f(-r * .16)} ${f(r * .56)} ${f(-r * .36)}`, .9));
  }

  /* ---------- khung lá bài ---------- */

  const O = 'M19 429V122C19 58 66 19 150 19C234 19 281 58 281 122V429Z';  // ô cửa vòm của tranh

  // Đường viền một số (kể cả hai chữ số), tâm (x, y), cao c, lấy từ window.SO_KHAC
  function duongSo(so, x, y, c) {
    const k = c / 800, ds = String(so).split('').map(q => window.SO_KHAC[q]), khe = 36, W = ds.reduce((a, g) => a + g.rong, 0) + khe * (ds.length - 1);
    let u = x - W * k / 2, d = ''; const v = y - c / 2;
    for (const g of ds) { for (const p of g.vien) { for (let i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + (u + p[i] * k).toFixed(1) + ' ' + (v + p[i + 1] * k).toFixed(1); d += 'Z'; } u += (g.rong + khe) * k; }
    return d;
  }

  function khung(so, { goc = M.k1, chu = M.h0 } = {}) {
    const doi = s => s + `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
    // hoa văn góc vòm: nhành cuộn chạy dọc vòm, đầu nhành là búp nhỏ
    const xoan = ve(thuon([[15, 144], [15.500, 112], [20, 88], [24.500, 72], [21, 62], [15.500, 65], [18, 70]], [[0, .3], [.4, 1.3], [1, .6]], 40), chu, 0)
      + ve(thuon([[136, 14.500], [112, 15.500], [88, 20], [70, 27], [59, 25], [60, 17.500], [66, 19.500]], [[0, .3], [.4, 1.3], [1, .6]], 40), chu, 0);
    const dai = String(so).length > 1;
    const nhan = x => `<path d="${duongSo(so, x, 31, dai ? 19 : 23)}" fill="${chu}" fill-rule="evenodd"/>`;
    return `<path fill-rule="evenodd" d="M0 0H300V500H0Z${O}" fill="${M.h0}"/>`
      + `<path fill-rule="evenodd" d="M11 11H289V160C288 150 284 146 281 146V122C281 58 234 19 150 19C66 19 19 58 19 122V146C16 146 12 150 11 160Z" fill="${goc}" stroke="${M.muc}" stroke-width="1.8" stroke-linejoin="round"/>`
      + net(O, 6.400) + vang(O, 1.500) + doi(xoan) + nhan(33) + nhan(267)
      + net('M11 160V438C11 446 14 450 22 452M289 160V438C289 446 286 450 278 452', 1.6)
      + net('M19 436H128M172 436H281', 1.4);
  }

  const PHONG = "Lemonada, 'Segoe UI', sans-serif";
  const TEN = { x: 150, y: 477.8, co: 15.5 };                    // chỗ và cỡ chữ của tên lá, canvas cũng dùng

  // Bảng tên: vẽ sau cùng để cây cỏ chui xuống phía sau
  function bangTen(ten, { goc = M.k1, bieuTuong = true } = {}) {
    return ve('M0 500V474C8 472 12 464 17 458C20 455 23 452 26 452H274C277 452 280 455 283 458C288 464 292 472 300 474V500Z', M.h0, 0)
      + ve('M11 489H289C289 470 286 458 274 452H26C14 458 11 470 11 489Z', M.t0, 1.7)
      + vang('M17 484.500H283C282 471 280 462 271 456.500H29C20 462 18 471 17 484.500Z', 1.200)
      + (bieuTuong ? nhom(150, 452, 0, canh(16, 4.6, -54, goc, M.h2, 1.2) + canh(16, 4.6, 54, goc, M.h2, 1.2) + canh(19, 5.6, 0, M.c1, M.c3, 1.2)) : '')
      + `<text x="150" y="${TEN.y}" font-size="${TEN.co}" text-anchor="middle" fill="${M.h0}" font-family="${PHONG}" font-weight="600" class="ten-la">${ten}</text>`;
  }

  // Ghép tranh nền + khung + phần tràn ra ngoài khung
  function laBai(so, ten, tranh) {
    return `<g stroke-linejoin="round" stroke-linecap="round">${cat(O, tranh.nen)}${khung(so, tranh.khung)}${tranh.truoc ? cat('M0 0H300V500H0Z', tranh.truoc) : ''}${bangTen(ten, tranh.khung)}</g>`;
  }

  return { M, f, mau, muot, cong, rong, thuon, tai, ve, net, vang, tron, bau, nhom, hop, cat, la, canh, sen, bup, laSen, may, song, lua, non, khung, laBai, O, TEN, PHONG };
})();
