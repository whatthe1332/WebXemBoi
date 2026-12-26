/* ============================================================
 * BỘ BÀI TAROT 78 LÁ VÀ LƯNG BÀI, VẼ MỚI BẰNG SVG
 * Bố cục và biểu tượng dựa theo bộ tranh của Pamela Colman Smith (1909, ý của A. E. Waite), nay đã hết bản quyền.
 * Nét, màu, khung, chữ và y phục ở đây đều vẽ lại từ đầu theo lối tranh khắc sơn mài của trang này; không chép tệp ảnh nào.
 *
 * Cách dùng (nạp bằng thẻ script thường, chạy được cả khi mở thẳng tệp):
 *   BoBai.DS                 mảng 78 mã lá: 'chinh-00'..'chinh-21', 'wands|cups|swords|pentacles-01'..'-14'
 *   BoBai.ve(id)             chuỗi <svg viewBox="0 0 300 500">, đặt thẳng vào innerHTML
 *   BoBai.ve(id, false)      như trên nhưng không có chữ tên lá (để tự viết chữ lên canvas)
 *   BoBai.lung()             lưng bài, đối xứng khi quay 180 độ nên không lộ lá ngược
 *   BoBai.ten(id)            tên lá tiếng Việt
 *   BoBai.canvas(id, cao)    Promise trả về <canvas> cao "cao" điểm ảnh, dùng làm ảnh dán lên vật 3D; id 'lung' là lưng bài
 * Lưu ý phông: SVG nạp như ảnh không thấy phông của trang, nên muốn chữ tên lá đúng phông Lemonada thì dùng BoBai.canvas,
 *   hoặc ve(id, false) rồi viết ten(id) tại BoBai.TEN { x, y, co, phong, mau } (đơn vị của khung 300 x 500).
 * Mỗi lần gọi ve() tạo mã clipPath riêng, nên nhiều lá nằm chung một trang không giẫm nhau.
 * ============================================================ */
window.BoBai = (function () {
  'use strict';
  /* ================= 1. BẢNG MÀU ================= */
  const M = {
    muc: '#1c0b06',                                             // then: nét viền
    k0: '#0a2f25', k1: '#0b4a38', k2: '#0d6b50', k3: '#3b9a78', k4: '#93c4a0', k5: '#dbe3c0', // ngọc, đậm tới nhạt
    h0: '#f6ebd3', h1: '#f0d3a4', h2: '#e2a45c', h3: '#b9672f', h4: '#7a3c1c', // vỏ trứng, vàng đất, gỗ
    c1: '#c9301b', c2: '#8e170e', c3: '#e39a3c', c4: '#e8683a',   // son, son tối, vàng đất tươi, cam
    t0: '#1f0d08', t1: '#3a1710', t2: '#5e1a10', v: '#dda84f',   // then và vàng lá
    p0: '#2a0a1c', p1: '#4e1434', p2: '#7d2350', p3: '#b8597c', p4: '#e3b0ac', // tía của môn Tarot
    b0: '#0e1a2a', b1: '#16324c', b2: '#255c80', b3: '#5d9aab', b4: '#aecdc6', // chàm của chất Cốc
    a0: '#565c5e', a1: '#979c96', a2: '#cbcdc1', a3: '#e8e6d7',   // bạc quỳ của chất Kiếm
    vg: '#f2c65c', vg2: '#c5832c',                               // vàng sáng, vàng khuất
    da: '#f7dfbb', da2: '#e3b27c'                                // da người, chỗ khuất sáng
  };

  /* ================= 2. ĐỒ NGHỀ NÉT ================= */
  const f = n => Math.round(n * 10) / 10;
  const lap = (n, h) => Array.from({ length: n }, (_, i) => h(i)).join('');
  const RAD = Math.PI / 180;

  // Lấy n điểm cách đều trên đường cong mềm qua các điểm cho trước: [x, y, tx, ty]
  function mau(pts, n = 30, kin = false) {
    const N = pts.length, P = i => kin ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
    const day = [], doan = kin ? N : N - 1, B = 8;
    for (let i = 0; i < doan; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      for (let k = 0; k < B; k++) {
        const t = k / B, t2 = t * t, t3 = t2 * t;
        const g = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        day.push([g(0), g(1)]);
      }
    }
    day.push(kin ? pts[0].slice(0, 2) : pts[N - 1].slice(0, 2));
    const L = [0];
    for (let i = 1; i < day.length; i++) L.push(L[i - 1] + Math.hypot(day[i][0] - day[i - 1][0], day[i][1] - day[i - 1][1]));
    const tong = L[L.length - 1], ra = [];
    for (let i = 0, j = 0; i < n; i++) {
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
  // Nối các điểm thành đường kín mượt
  function muot(ps) {
    const n = ps.length, g = i => [(ps[i][0] + ps[(i + 1) % n][0]) / 2, (ps[i][1] + ps[(i + 1) % n][1]) / 2], q0 = g(n - 1);
    let s = `M${f(q0[0])} ${f(q0[1])}`;
    for (let i = 0; i < n; i++) { const q = g(i); s += `Q${f(ps[i][0])} ${f(ps[i][1])} ${f(q[0])} ${f(q[1])}`; }
    return s + 'Z';
  }
  // Độ rộng theo t: số, hoặc bảng [[t, nửa rộng], ...]
  function rong(w, t) {
    if (typeof w === 'number') return w;
    for (let i = 1; i < w.length; i++) if (t <= w[i][0]) {
      let u = (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]); u = u * u * (3 - 2 * u);
      return w[i - 1][1] + (w[i][1] - w[i - 1][1]) * u;
    }
    return w[w.length - 1][1];
  }
  // 'x,y x,y! ...' hoặc mảng điểm; dấu ! là chỗ gãy góc
  const doc = s => typeof s === 'string' ? s.trim().split(/\s+/).map(t => { const g = t.endsWith('!'), a = (g ? t.slice(0, -1) : t).split(','); return [+a[0], +a[1], g]; }) : s;
  // Nét thuôn: hình kín bao quanh một đường cong, dày mỏng tuỳ ý
  function thuon(p, w, n = 26, phang = false) {
    const s = mau(doc(p), n), T = [], P = [];
    s.forEach((q, i) => { const r = rong(w, i / (n - 1)); T.push([q[0] + q[3] * r, q[1] - q[2] * r]); P.push([q[0] - q[3] * r, q[1] + q[2] * r]); });
    const a = s[0], b = s[n - 1], ra = rong(w, 0), rb = rong(w, 1);
    const dau = ra > .6 ? [[a[0] - a[2] * ra * .9, a[1] - a[3] * ra * .9]] : [], cuoi = rb > .6 && !phang ? [[b[0] + b[2] * rb * .9, b[1] + b[3] * rb * .9]] : [];
    if (phang) { const x = b, r = rb; return muot([...T, [x[0] + x[3] * r, x[1] - x[2] * r], [x[0] - x[3] * r, x[1] + x[2] * r], ...P.reverse(), ...dau]); }
    return muot([...T, ...cuoi, ...P.reverse(), ...dau]);
  }
  // Đường cong đi qua các điểm, chỗ gãy thì gãy. kin: khép lại
  function qua(s, kin) {
    const p = doc(s), n = p.length, P = i => kin ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    const tt = i => { const a = P(i - 1), b = P(i + 1), h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / h, (b[1] - a[1]) / h]; };
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < (kin ? n : n - 1); i++) {
      const a = P(i), b = P(i + 1), h = Math.hypot(b[0] - a[0], b[1] - a[1]) * .36, u = [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3];
      if (a[2] && b[2]) { d += `L${f(b[0])} ${f(b[1])}`; continue; }
      const t1 = a[2] ? null : tt(i), t2 = b[2] ? null : tt(i + 1);
      const c1 = t1 ? [a[0] + t1[0] * h, a[1] + t1[1] * h] : [a[0] + u[0], a[1] + u[1]], c2 = t2 ? [b[0] - t2[0] * h, b[1] - t2[1] * h] : [b[0] - u[0], b[1] - u[1]];
      d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(b[0])} ${f(b[1])}`;
    }
    return kin ? d + 'Z' : d;
  }
  const K = s => qua(s, true), D = s => qua(s, false);

  const ve = (d, fill, sw = 2, m = M.muc) => `<path d="${d}" fill="${fill || 'none'}"${sw ? ` stroke="${m}" stroke-width="${f(sw * 10) / 10}"` : ''}/>`;
  const net = (d, sw = 1.6, m = M.muc) => ve(d, 'none', sw, m);
  // Nét vàng lá: mảnh và đứt quãng
  const vang = (d, sw = 1.3, dut = '74 2.2 31 1.6 9 1.8 112 2.4 22 1.6 53 2') => `<path d="${d}" fill="none" stroke="${M.v}" stroke-width="${sw}" stroke-linecap="butt" stroke-dasharray="${dut}"/>`;
  const tron = (x, y, r, fill, sw = 0, m = M.muc) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 10) / 10}" fill="${fill || 'none'}"${sw ? ` stroke="${m}" stroke-width="${f(sw * 10) / 10}"` : ''}/>`;
  const bau = (x, y, rx, ry, fill, sw = 0, m = M.muc, goc = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill || 'none'}"${sw ? ` stroke="${m}" stroke-width="${f(sw * 10) / 10}"` : ''}${goc ? ` transform="rotate(${f(goc)} ${f(x)} ${f(y)})"` : ''}/>`;
  // Dời, xoay, phóng một nhóm; lat: soi gương trái phải
  const nhom = (x, y, goc, trong, tl = 1, lat = false) => `<g transform="translate(${f(x)} ${f(y)})${goc ? ` rotate(${f(goc)})` : ''}${tl !== 1 || lat ? ` scale(${lat ? -tl : tl} ${tl})` : ''}">${trong}</g>`;
  const mo = (o, trong) => `<g opacity="${o}">${trong}</g>`;
  // Hợp nhiều hình thành một khối, viền mực chỉ nằm ngoài
  const hop = (ds, fill, sw = 2) => ds.map(d => ve(d, M.muc, sw * 2)).join('') + ds.map(d => ve(d, fill, 0)).join('');
  // Cắt nội dung theo một hình
  let dem = 0;
  function cat(d, trong) { const id = 'bb' + (++dem); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${trong}</g>`; }
  // Khối hai tông: ánh sáng từ góc trên bên trái, mảng tối tự hiện ở mép phải và mép dưới
  function khoi(d, m, toi, lech = 5, sw = 2, them = '') {
    return ve(d, toi, 0) + cat(d, `<path d="${d}" fill="${m}" transform="translate(${-lech} ${f(-lech * .6)})"/>` + them) + net(d, sw);
  }
  // Nếp áo: nét mực thuôn hai đầu; nhiều nếp viết liền, cách nhau bằng dấu |
  const nep = (s, w = 1.1, m = M.muc) => s.split('|').map(p => ve(thuon(p, [[0, .25], [.35, w], [1, .15]], 12), m, 0)).join('');
  // Khối hai tông viền ngoài: nét đè dưới nền nên chỗ gập khuỷu không bị rối nét
  const khoiNgoai = (d, m, toi, lech = 3, sw = 2) => ve(d, M.muc, sw * 1.700) + ve(d, toi, 0) + cat(d, `<path d="${d}" fill="${m}" transform="translate(${-lech} ${f(-lech * .6)})"/>`);
  // Ống thuôn có viền: tay áo, ống quần, thân cây
  const ong = (p, w, m, toi, sw = 2, n = 22) => khoiNgoai(thuon(p, w, n), m, toi || m, 3, sw);
  const nenPhang = m => ve('M0 0H300V500H0Z', m, 0);
  const sao = (x, y, r, m, sw = 0, canh = 5, trong = .42, goc = -90) => ve('M' + Array.from({ length: canh * 2 }, (_, i) => { const a = (goc + i * 180 / canh) * RAD, q = i % 2 ? r * trong : r; return `${f(x + q * Math.cos(a))} ${f(y + q * Math.sin(a))}`; }).join('L') + 'Z', m, sw);

  /* ================= 3. ĐẦU NGƯỜI =================
   * Hệ toạ độ riêng của đầu: tâm (0,0) ở giữa hai mắt, cằm ở y = 52, đỉnh sọ ở y = -60.
   * dau(x, y, k, o): k là tỉ lệ (đầu cao chừng 120 đơn vị x k).
   *   o.h: 'thang' (nhìn thẳng) | 'ba' (chếch sang phải) | 'ngang' (nhìn nghiêng sang phải) | 'lung'
   *   o.lat: quay sang trái; o.goc: nghiêng đầu; o.mat: mo, nham, xuong, len, liec; o.may: binh, buon, nghiem
   *   o.mieng: cuoi, mim, ho, buon; o.toc: kiểu tóc; o.mt: màu tóc; o.rau: kiểu râu; o.mu: chuỗi vẽ mũ, khăn (toạ độ đầu)
   */
  const MAT = { // mắt nhìn thẳng, tâm (0,0); dùng lại cho mặt chếch
    mo: (dx, dy) => ve('M-11 1C-6 -7 6 -8 11 0C6 5.500 -5 6 -11 1Z', M.h0, 0) + tron(dx, dy - .8, 4.7, M.muc) + tron(dx - 1.6, dy - 2.6, 1.3, M.h0) + ve('M-13 2.500C-8 -9.500 7 -11 13 -2C6.500 -6.500 -7 -5.500 -13 2.500Z', M.muc, 0) + net('M-7 5.500C-3 7 4 6.600 7.500 4', .9),
    nham: () => ve('M-12 -2C-6 6.500 6 6.500 12 -2C6.500 2.600 -6.500 2.600 -12 -2Z', M.muc, 0) + net('M-9 -7C-4 -10 4 -10 9 -7', .9),
    xuong: () => ve('M-11 0C-6 5.500 6 6 11 1C6 1 -4 -1 -11 0Z', M.h0, 0) + ve('M-5 1.500C-3 7 4 7 5.500 1.800Z', M.muc, 0) + ve('M-13 -1.500C-7 3.600 6 4.500 13 .5C6.500 1.200 -6 -.5 -13 -1.500Z', M.muc, 0) + net('M-9.500 -5.500C-4 -9 5 -8.500 10 -4.500', .9)
  };
  function mat(x, y, kieu, tl = 1, lat = false) {
    const [k, dx, dy] = { mo: ['mo', 0, 0], liec: ['mo', 4.6, 0], liecT: ['mo', -4.6, 0], len: ['mo', 1, -2.4], nham: ['nham'], xuong: ['xuong'] }[kieu] || ['mo', 0, 0];
    return `<g transform="translate(${x} ${y}) scale(${lat ? -tl : tl} 1)">${MAT[k](lat ? -dx : dx, dy)}</g>`;
  }
  // Lông mày, đầu trong ở phía x = -12
  const may1 = (x, y, kieu, m, tl = 1, lat = false) => `<g transform="translate(${x} ${y}) scale(${lat ? -tl : tl} 1) rotate(${{ buon: 15, nghiem: -11 }[kieu] || 0})">${ve('M-12 1C-6 -5 5 -6 13 0C5 -2.600 -6 -1 -12 1Z', m, 1)}</g>`;
  const MIENG = {
    mim: ve('M-9 0C-5 -3 -2 -3 0 -1.500C2 -3 5 -3 9 0C5 5.500 -5 5.500 -9 0Z', M.c1, 0) + net('M-9.500 0C-4 1.300 4 1.300 9.500 0', 1.1),
    cuoi: ve('M-10 -1.500C-5 -2 -2 -2.500 0 -1C2 -2.500 5 -2 10 -1.500C6 6.500 -6 6.500 -10 -1.500Z', M.c1, 0) + net('M-11.500 -2.800C-6 2.200 6 2.200 11.500 -2.800', 1.2),
    ho: ve('M-6 0C-5 -6 5 -6 6 0C5 8 -5 8 -6 0Z', M.c2, 1.6, M.c1),
    buon: ve('M-9 1.500C-5 -2.500 -2 -3 0 -1.500C2 -3 5 -2.500 9 1.500C5 4.500 -5 4.500 -9 1.500Z', M.c1, 0) + net('M-10 3C-5 -.8 5 -.8 10 3', 1.1)
  };
  const MAT_BE = { thang: 'M-38 -14C-43 10 -37 31 -20 42C-10 48 10 48 20 42C37 31 43 10 38 -14C36 -46 19 -58 0 -58C-19 -58 -36 -46 -38 -14Z', ba: 'M-30 -14C-34 8 -28 26 -16 36C-6 46 6 49 15 47C25 45 31 38 33 29C36 22 37 14 35.500 7C34 1 34 -5 35 -12C35 -42 18 -56 -2 -56C-20 -56 -29 -36 -30 -14Z' }; // mặt trẻ con: tròn, má phính
  const MAT_NET = { // đường viền ba kiểu mặt
    thang: 'M-35 -22C-38 6 -33 27 -19 43C-10 53.500 10 53.500 19 43C33 27 38 6 35 -22C34 -48 18 -60 0 -60C-18 -60 -34 -48 -35 -22Z',
    ba: 'M-27 -20C-29 2 -25 20 -15 32C-6 43 4 52 14 52C22 52 27 46 30 37C33 29 34.500 20 34 12C33.500 5 32 1 32.500 -4C33 -10 35.500 -14 34 -22C32 -46 16 -58 -2 -58C-19 -58 -26 -40 -27 -20Z',
    ngang: 'M-21 -30C-25 -8 -21 14 -12 26C-4 35 3 40 7 46C11 52 22 54 27 50C30.500 47 29.500 43 27.500 40C29 38 31 36 30 33C29 31 29.500 30 31 28.500C33 26.500 32 23.500 29.500 21C33 20 38 18.500 37.500 15C37 10 29.500 2 28 -6C27.500 -12 29.500 -16 28.500 -24C26 -46 12 -58 -4 -58C-16 -56 -20 -44 -21 -30Z'
  };
  const TOC = {
    // rẽ ngôi giữa, tóc ôm hai má
    re: { thang: 'M-40 14C-50 -30 -34 -74 0 -74C34 -74 50 -30 40 14C35 6 37 -16 31 -28C24 -40 10 -45 0 -52C-10 -45 -24 -40 -31 -28C-37 -16 -35 6 -40 14Z',
      ba: 'M-28 20C-46 -10 -40 -74 4 -74C32 -73 43 -46 36 -18C35 -32 29 -44 17 -52C2 -44 -14 -38 -18 -16C-19 -4 -22 10 -28 20Z',
      ngang: 'M-12 20C-30 22 -38 2 -36 -22C-34 -56 -14 -74 8 -71C24 -68 32 -52 29 -36C24 -46 17 -50 10 -50C4 -36 -6 -28 -7 -10C-7 2 -8 12 -12 20Z' },
    // chải ngược, búi tó đội trên đỉnh
    bui: { thang: 'M-38 -6C-44 -40 -30 -70 0 -70C30 -70 44 -40 38 -6C35 -14 35 -24 31 -32C22 -46 -22 -46 -31 -32C-35 -24 -35 -14 -38 -6Z',
      ba: 'M-28 8C-42 -16 -36 -70 4 -70C30 -70 40 -48 35 -24C32 -34 26 -42 14 -45C0 -44 -14 -34 -17 -16C-19 -6 -22 2 -28 8Z',
      ngang: 'M-10 8C-28 12 -36 -6 -34 -26C-31 -54 -12 -71 8 -69C22 -67 30 -52 28 -38C22 -46 14 -47 8 -44C0 -38 -8 -26 -8 -12C-8 -4 -8 4 -10 8Z' },
    // tóc ngắn, mái lởm chởm
    ngan: { thang: 'M-39 2C-48 -36 -32 -73 0 -73C32 -73 48 -36 39 2C35 -8 35 -20 31 -28L22 -36L14 -29L6 -38L-4 -29L-13 -37L-22 -28L-31 -30C-35 -20 -35 -8 -39 2Z',
      ba: 'M-28 14C-44 -12 -38 -73 4 -73C30 -73 42 -50 36 -20C35 -28 33 -32 30 -36L22 -30L14 -38L4 -29L-6 -34L-14 -20C-18 -10 -22 4 -28 14Z',
      ngang: 'M-10 14C-28 16 -37 -2 -35 -24C-32 -56 -12 -73 8 -70C24 -67 32 -50 29 -34L22 -42L14 -34L4 -40L-2 -26C-6 -16 -7 4 -10 14Z' }
  };
  function dau(x, y, k, o = {}) {
    const h = o.h || 'ba', mt = o.mt || M.t0, lop = o.lop || M.t2, sw = Math.max(1.25, Math.min(1.9, k * 3.6)) / k, S = n => n * sw / 1.9, nho = k < .23, kd = h === 'thang' ? 'thang' : h === 'ngang' ? 'ngang' : 'ba';
    const vien = (o.be && MAT_BE[kd]) || MAT_NET[kd], da = o.da || M.da, da2 = o.da2 || M.da2, m = o.mat || 'mo', bui = o.toc === 'bui';
    if (h === 'lung') return nhom(x, y, o.goc || 0, (bui ? bau(0, -76, 15, 13, mt, sw) : '') + ve('M-37 -18C-37 -52 -20 -70 0 -70C20 -70 37 -52 37 -18C37 14 24 38 0 40C-24 38 -37 14 -37 -18Z', mt, sw) + net('M-20 -50C-28 -30 -26 0 -14 26M20 -50C28 -30 26 0 14 26M0 -64V34', S(1.1), lop) + (o.mu || ''), k, o.lat);
    let s = '', tai = '', net1 = '';
    const bong = { thang: 'M22 -54C36 -40 40 4 34 18C30 32 16 50 0 52C16 40 25 22 26 -2C27 -22 27 -40 22 -54Z', ba: 'M-28 -8C-26 16 -20 28 -10 40C2 50 10 53 18 52C8 46 -4 36 -11 22C-15 12 -16 4 -16 -8Z', ngang: 'M-22 -10C-22 14 -14 28 -4 36C4 42 10 52 22 53C16 46 10 36 2 28C-6 20 -10 6 -10 -10Z' }[kd];
    if (bui) s += { thang: bau(0, -78, 15, 12, mt, sw), ba: bau(-8, -78, 15, 12, mt, sw), ngang: bau(-14, -76, 15, 12, mt, sw) }[kd];
    if (kd === 'thang') tai = bau(-37, 2, 5.5, 9.5, da2, sw) + bau(37, 2, 5.5, 9.5, da2, sw);
    s += tai + ve(vien, da, 0) + (o.be ? cat(vien, ve(bong, da2, 0)) : ve(bong, da2, 0)) + net(vien, sw);
    const may = o.may || 'binh', mm = o.mm || mt, mieng = MIENG[o.mieng || 'mim'];
    if (nho) { // đầu nhỏ: mắt là một nét, miệng là một chấm
      const mn = { thang: [[-15, 0], [15, 0]], ba: [[4, -1], [25, -1]], ngang: [[17, -3]] }[kd], c = m === 'nham' || m === 'xuong';
      s += mn.map(([a, b], i) => (c ? net(`M${a - 8} ${b - 1}Q${a} ${b + 6} ${a + 8} ${b - 1}`, sw * .9) : tron(a, b, sw * .95, M.muc)) + net(`M${a - 8} ${b - 14 + (may === 'nghiem' ? (i || kd !== 'thang' ? 3 : -3) : 0)}Q${a} ${b - 18} ${a + 8} ${b - 14 + (may === 'nghiem' ? (i || kd !== 'thang' ? -3 : 3) : 0)}`, sw * .7, mm)).join('');
      const [a, b] = { thang: [0, 28], ba: [18, 28], ngang: [24, 29] }[kd];
      s += net(o.mieng === 'cuoi' ? `M${a - 8} ${b - 2}Q${a} ${b + 6} ${a + 8} ${b - 2}` : o.mieng === 'ho' ? `M${a - 3} ${b}Q${a} ${b + 6} ${a + 3} ${b}Q${a} ${b - 4} ${a - 3} ${b}` : o.mieng === 'buon' ? `M${a - 7} ${b + 3}Q${a} ${b - 3} ${a + 7} ${b + 3}` : `M${a - 6} ${b}H${a + 6}`, sw * 1.1, M.c1);
      if (kd === 'ba') s += net('M20 2L25 13L18 15', sw * .6);
    } else {
      if (o.be && kd !== 'ngang') { // mắt to và thấp, mũi hỉnh, miệng nhỏ
        const B = kd === 'thang' ? [-17, 17, 0, 1] : [2, 26, 17, .68];
        s += mo(.5, tron(B[0] - 7, 21, 8.500, M.c4) + (B[3] === 1 ? tron(24, 21, 8.500, M.c4) : bau(30, 21, 4.500, 7.500, M.c4))) + nhom(B[0], 3, 0, MAT[m === 'nham' || m === 'xuong' ? m : 'mo'](m === 'len' ? -1 : 0, m === 'len' ? -2 : 0), 1.120, true) + `<g transform="translate(${B[1]} 3) scale(${f(1.120 * B[3] * 10) / 10} 1.12)">${MAT[m === 'nham' || m === 'xuong' ? m : 'mo'](0, m === 'len' ? -2 : 0)}</g>` + may1(B[0], -15, may, mm, .9, true) + may1(B[1], -15, may, mm, .9 * B[3]) + net(`M${B[2] - 3} 17q3.500 3 7 0`, S(1.3)) + `<g transform="translate(${B[2]} 29) scale(.78)">${mieng}</g>`;
      } else {
      if (o.ma !== 0) s += mo(.45, { thang: tron(-22, 17, 7.5, M.c4) + tron(22, 17, 7.5, M.c4), ba: tron(-3, 17, 7.5, M.c4) + bau(29, 17, 4, 7, M.c4), ngang: tron(11, 16, 7.5, M.c4) }[kd]);
      if (kd === 'thang') s += mat(-16, -3, m, 1, true) + mat(16, -3, m) + may1(-16, -19, may, mm, 1, true) + may1(16, -19, may, mm) + net('M3 -4C2 4 5.500 11 5 14.500C3 18 -3 18 -5 15', S(1.3)) + `<g transform="translate(0 29)">${mieng}</g>`;
      if (kd === 'ba') s += mat(3, -3, m, 1) + mat(25, -4, m, .62) + may1(2, -20, may, mm, 1, true) + may1(26, -20, may, mm, .6) + net('M18 -7C20 1 27 9 26.500 13.500C25 17.500 19.500 17 17 15', S(1.4)) + `<g transform="translate(18.500 29) scale(.86 1)">${mieng}</g>`;
      if (kd === 'ngang') s += (m === 'nham' || m === 'xuong' ? ve('M7 -4C12 4 20 4 26 -3C20 0 13 0 7 -4Z', M.muc, 0) + net('M11 -9C15 -12 21 -11 24 -9', S(.9)) : ve('M8 -1C12 -8 20 -10 25 -8C25 -3 22 2 18 2C13 2.500 10 1 8 -1Z', M.h0, 0) + bau(m === 'len' ? 20.5 : 20, m === 'len' ? -5 : -3.6, 3, 4.4, M.muc) + ve('M5 0C10 -10 19 -13 26.500 -8.500C19 -8.500 12 -6 5 0Z', M.muc, 0))
        + `<g transform="translate(16 -19) rotate(${{ buon: -14, nghiem: 12 }[may] || 0})">${ve('M-10 2C-5 -4 5 -5 11 0C4 -2 -4 -1 -10 2Z', mm, 1)}</g>`
        + ve(o.mieng === 'ho' ? 'M29.500 22C32 25 30 27 26 28C28 32 29 36 27 38C22 34 20 28 21 27C24 25 27 24 29.500 22Z' : 'M29.500 21.500C33 24 32.500 27 30.500 29C32 31 30.500 35 28 36C25 33 22 30 20 28.500C24 26 27 24 29.500 21.500Z', M.c1, 0) + net(o.mieng === 'cuoi' ? 'M31 28C26 30 21 28 18 24' : 'M31 28.500C27 28 22 29 19 30', S(1.1)) + net('M29 16C27 13.500 24.500 14.500 25 18', S(1));
      }
    }
    // tai cho mặt chếch và mặt nghiêng
    if (kd === 'ba' && o.toc !== 're' && !o.che) s += bau(-24, 3, 5.5, 9.5, da, sw) + net('M-25 -2Q-21 2 -25 8', S(.9));
    if (kd === 'ngang' && o.toc !== 're' && !o.che) s += bau(-7, 2, 6, 10, da, sw) + net('M-8 -3Q-3 2 -8 7', S(.9));
    // râu
    if (o.rau) {
      const mr = o.mr || M.h0, R = {
        dai: { thang: 'M-24 26C-16 22 -8 24 0 23C8 24 16 22 24 26C28 50 18 84 0 104C-18 84 -28 50 -24 26Z', ba: 'M-12 28C-2 24 6 26 18 23C26 24 32 28 32 34C36 58 26 86 14 102C-2 86 -14 56 -12 28Z', ngang: 'M-6 26C6 26 16 24 30 22C34 32 34 60 22 96C10 84 -6 54 -6 26Z' },
        ngan: { thang: 'M-34 8C-28 22 -16 24 0 23C16 24 28 22 34 8C36 34 24 66 0 68C-24 66 -36 34 -34 8Z', ba: 'M-24 10C-14 24 2 26 18 23C26 24 32 22 34 14C38 36 34 62 16 66C-4 62 -22 36 -24 10Z', ngang: 'M-16 10C-6 26 14 26 31 22C36 38 34 58 24 62C8 58 -14 36 -16 10Z' },
        chom: { thang: 'M-8 44C-4 40 4 40 8 44C8 58 4 70 0 78C-4 70 -8 58 -8 44Z', ba: 'M8 44C12 40 22 40 25 43C26 58 22 70 17 77C12 70 8 58 8 44Z', ngang: 'M14 46C18 42 26 42 29 44C31 58 28 70 23 77C18 68 14 58 14 46Z' }
      }[o.rau][kd];
      s += ve(R, mr, sw);
      if (o.rau !== 'chom') { const [a, b] = { thang: [0, 29], ba: [18, 29], ngang: [26, 29] }[kd];
        s += ve(kd === 'ngang' ? 'M30 20C22 19 14 26 8 36C18 32 26 30 31 25Z' : `M${a} ${b - 6}C${a - 8} ${b - 10} ${a - 20} ${b - 2} ${a - 25} ${b + 8}C${a - 16} ${b + 4} ${a - 6} ${b + 4} ${a} ${b}C${a + 5} ${b + 4} ${a + (kd === 'ba' ? 10 : 16)} ${b + 4} ${a + (kd === 'ba' ? 15 : 25)} ${b + 8}C${a + (kd === 'ba' ? 13 : 20)} ${b - 2} ${a + 8} ${b - 10} ${a} ${b - 6}Z`, mr, sw * .8)
          + `<g transform="translate(${a} ${b + 5}) scale(.7)">${mieng}</g>` + (o.rau === 'dai' ? net(kd === 'thang' ? 'M-13 40C-14 58 -8 76 -3 88M13 40C14 58 8 76 3 88M0 42V92' : `M${a - 20} 42C${a - 18} 58 ${a - 12} 74 ${a - 6} 86M${a + 6} 42C${a + 8} 60 ${a + 2} 76 ${a - 3} 88M${a - 7} 44L${a - 5} 84`, S(1), M.h3) : net(kd === 'thang' ? 'M-20 36C-16 48 -10 56 -4 60M20 36C16 48 10 56 4 60' : `M${a - 26} 38C${a - 20} 50 ${a - 12} 56 ${a - 6} 60M${a + 9} 40C${a + 8} 50 ${a + 4} 56 ${a} 60`, S(1), o.lr || M.h3)); }
    }
    // tóc
    const T = TOC[o.toc]; if (T) s += ve(T[kd], mt, sw) + (nho ? '' : net({ thang: 'M-30 -34C-24 -54 -12 -64 0 -66M30 -34C24 -54 12 -64 0 -66M-36 -10C-38 -26 -36 -36 -32 -44M36 -10C38 -26 36 -36 32 -44', ba: 'M-22 -10C-26 -34 -14 -56 8 -64M-30 -2C-36 -30 -26 -56 -6 -66M22 -52C28 -48 31 -42 33 -34', ngang: 'M-14 0C-20 -26 -10 -50 12 -60M-22 6C-32 -20 -26 -50 -2 -64' }[kd], S(1.2), lop));
    return nhom(x, y, o.goc ? (o.lat ? -o.goc : o.goc) : 0, s + (o.mu || ''), k, o.lat);
  }

  /* ================= 4. BÀN TAY =================
   * Cổ tay ở (0,0), ngón chỉ về phía +x, bàn tay dài chừng 40 đơn vị; tay(x, y, k, goc, kiểu, lat)
   */
  const TAY = {
    nam: w => ve('M-3 -8C5 -13 20 -14.500 27 -10C32 -5 32 8 28 12.500C20 15.500 6 13 -3 8Z', M.da, w) + net('M15 -4.500C20 -6 26 -5.500 30.500 -4M14 2C20 1 26 1.500 31 2.500M15 8C20 7.500 25 8 29.500 9', w * .7) + ve('M7 -11C14 -18 27 -18 28 -12C27 -7.500 17 -8 9 -5.500Z', M.da, w * .9),
    buong: w => ve('M6 5C13 8 20 13 22 18C17 20 8 14 2 8Z', M.da, w * .9) + ve('M-3 -7C8 -10 18 -10 28 -7C36 -4 43 0 43 3.500C38 8 22 10 12 9C6 9 1 8 -3 7Z', M.da, w) + net('M24 0C30 -.5 36 1 41 3.500M23 4.500C28 5 32 6 36 7', w * .6),
    xoe: w => hop([thuon('10,-7 26,-14 40,-17', [[0, 4.4], [1, 3.2]], 8), thuon('12,-2 30,-5 46,-6', [[0, 4.6], [1, 3.2]], 8), thuon('12,3 30,4 45,5', [[0, 4.4], [1, 3.1]], 8), thuon('10,8 24,12 37,15', [[0, 4], [1, 2.8]], 8), thuon('4,-6 10,-18 14,-27', [[0, 5], [1, 3.4]], 8), 'M-3 -7C4 -12 14 -12 18 -9C22 -4 22 6 18 11C10 13 2 11 -3 7Z'], M.da, w * .9) + net('M4 -3Q10 2 8 9', w * .6),
    chi: w => hop([thuon('12,-7 28,-9 44,-9', [[0, 4.6], [1, 3]], 8), 'M-3 -8C6 -12 18 -13 23 -9C27 -3 26 9 21 12C12 14 4 12 -3 8Z'], M.da, w * .9) + net('M12 -2C17 -3 21 -2.500 24.500 -1M12 4C17 3 20 3.500 24 5', w * .7) + ve('M5 -2C10 2 16 6 17 10C12 12 5 7 1 4Z', M.da, w * .8),
    phuoc: w => hop([thuon('12,-7 28,-10 43,-13', [[0, 4.6], [1, 3]], 8), thuon('12,-1 30,-2 46,-3', [[0, 4.8], [1, 3.100]], 8), thuon('4,-6 10,-16 18,-22', [[0, 4.8], [1, 3.4]], 8), 'M-3 -7C6 -12 18 -12 22 -7C27 -1 26 9 21 12C12 14 4 12 -3 7Z'], M.da, w * .9) + net('M13 4C18 2.500 23 3.500 25 5.500M13 8.500C17 8 20 8.500 22.500 10', w * .7),
    ngua: w => ve('M9 -5C10 -14 16 -22 21 -21C24 -17 20 -10 19 -5Z', M.da, w * .9) + ve('M-3 -7C8 -8 14 -5 21 -6C31 -8 40 -13 45 -10C46 -6 39 -2 31 3C22 9 8 11 -3 7Z', M.da, w) + net('M24 -1C30 -3 37 -6 42 -8M22 4C27 3 32 1 35 -1', w * .6),
    chap: w => ve('M-3 -9C10 -12 28 -8 44 -1C46 0 46 1 44 2C28 9 10 12 -3 9Z', M.da, w) + net('M2 0C14 -1 30 0 44 .5M8 -10C12 -14 18 -15 22 -13C22 -10 17 -8 12 -7', w * .7)
  };
  const tay = (x, y, k, goc, kieu = 'nam', lat = false, mauDa = null) => (mauDa ? t => t.split(M.da).join(mauDa) : t => t)(nhom(x, y, goc, TAY[kieu](Math.max(1.1, Math.min(1.8, k * 3.6)) / k), k, false).replace('scale(' + k + ')', lat ? `scale(${k} ${-k})` : `scale(${k})`));

  /* ================= 5. THÂN NGƯỜI ================= */
  // Tay áo từ vai qua khuỷu tới cổ tay; loe: ống rộng thụng; vien: màu nẹp cổ tay
  function tayAo(p, m, toi, { r = [11, 11, 10], vien = null, sw = 1.9, lot = null } = {}) {
    const q = doc(p).map(t => t.slice(0, 2)), n = q.length - 1, a = q[n - 1], R = r[2], h = Math.hypot(q[n][0] - a[0], q[n][1] - a[1]) || 1, u = [(q[n][0] - a[0]) / h, (q[n][1] - a[1]) / h];
    const b = q[n] = [q[n][0] + u[0] * R * .6, q[n][1] + u[1] * R * .6], d = thuon(q, [[0, r[0]], [.5, r[1]], [1, R]], 20, true);
    let s = khoiNgoai(d, m, toi, 3.500, sw);
    const v = (t, k) => `${f(b[0] + u[0] * t - u[1] * k)} ${f(b[1] + u[1] * t + u[0] * k)}`;
    if (lot) s += bau(b[0] + u[0], b[1] + u[1], R * .34, R * .98, lot, sw * .8, M.muc, Math.atan2(u[1], u[0]) / RAD);
    if (vien) s += ve(`M${v(-7, -R * 1.02)}Q${v(-3.500, 0)} ${v(-7, R * 1.02)}L${v(0, R * 1.08)}Q${v(3.500, 0)} ${v(0, -R * 1.08)}Z`, vien, sw * .85);
    return s;
  }
  const chanGiay = (x, y, k, goc, m = M.t1, lat = false) => nhom(x, y, goc, ve('M-9 -8C-3 -10 4 -9 8 -5C16 -3 25 -3 28 3C28 6 26 8 22 8H-9C-12 4 -12 -4 -9 -8Z', m, 1.6 / k) + net('M-10 4.500C2 6 14 5.500 27 4', .9 / k, M.h2), k, lat); // giày nhìn ngang, mũi về +x
  const banChan = (x, y, k, goc, lat = false) => nhom(x, y, goc, ve('M-7 -10C-2 -11 4 -9 8 -4C15 -1 25 0 29 4C30 7 27 9 23 9H-6C-11 7 -11 -4 -7 -10Z', M.da, 1.7 / k) + net('M22 8.500C22 6 23 4.500 25 4M17.500 9C17.500 6.500 18.500 5 20 4', .8 / k), k, lat);
  const co = (x, y, w = 9, h = 16) => ve(`M${f(x - w)} ${f(y - h)}C${f(x - w * .7)} ${f(y - h * .4)} ${f(x - w * .9)} ${f(y)} ${f(x - w * 1.5)} ${f(y + h * .3)}Q${f(x)} ${f(y + h * 1.1)} ${f(x + w * 1.5)} ${f(y + h * .3)}C${f(x + w * .9)} ${f(y)} ${f(x + w * .7)} ${f(y - h * .4)} ${f(x + w)} ${f(y - h)}Z`, M.da2, 1.7);

  // Người ngồi nhìn thẳng: gốc ở xương chậu; trả về váy và thân, chưa có tay và đầu
  function ngoiThang(x, y, k, { ao = M.c1, ao2 = M.c2, than = null, than2 = null, vien = M.v, dai = M.k2, cheo = true, hoa = '' } = {}) {
    than = than || ao; than2 = than2 || ao2;
    const vay = K('-24,-30! -42,-22 -56,-6 -57,18 -55,50 -64,88! -42,95 -22,89 0,94 22,89 42,95 64,88! 55,50 57,18 56,-6 42,-22 24,-30!');
    return nhom(x, y, 0,
      khoi(vay, ao, ao2, 6, 2, hoa) + cat(vay, net(K('-64,80! -42,87 -22,81 0,86 22,81 42,87 64,80! 70,110! -70,110!'), 2.600, vien))
      + nep('-45,-2 -48,40 -54,80|-32,2 -35,40 -34,82|-36,4 -18,24 0,28 18,24 36,4|-32,24 -16,46 0,50 16,46 32,24|0,54 -3,70 -2,86|45,-2 48,40 54,80|32,2 35,40 34,82', 1.4)
      + khoi(K('-37,-84 -15,-99! 15,-99! 37,-84 33,-58 25,-26! -25,-26! -33,-58'), than, than2, 5, 2)
      + (cheo ? net('M14 -99C6 -82 -8 -62 -26 -46', 6.500) + net('M14 -99C6 -82 -8 -62 -26 -46', 3.6, vien) + net('M-14 -99C-10 -90 -6 -84 0 -77', 6.500) + net('M-14 -99C-10 -90 -6 -84 0 -77', 3.6, vien) : '')
      + ve('M-26 -36C-10 -32 10 -32 26 -36L26 -25C10 -21 -10 -21 -26 -25Z', dai, 1.7), k);
  }
  // Áo choàng xoè sau lưng người ngồi
  const choangNgoi = (x, y, k, m, toi, vien = M.v) => { const d = K('-26,-96 -56,-74 -70,-20 -74,40 -88,90! -40,98 0,92 40,98 88,90! 74,40 70,-20 56,-74 26,-96'); return nhom(x, y, 0, khoi(d, m, toi, 6, 2) + cat(d, net(d, 7, vien) + net(d, 2)) + nep('-62,-10 -64,40 -74,86|62,-10 64,40 74,86', 1.5), k); };
  // Người ngồi chếch, gối quay về +x
  function ngoiCheo(x, y, k, { ao = M.c1, ao2 = M.c2, than = null, than2 = null, vien = M.v, dai = M.k2, lat = false, hoa = '' } = {}) {
    than = than || ao; than2 = than2 || ao2;
    const vay = K('-24,-28! 6,-34 42,-22 62,-8 66,14 62,50 72,90! 50,96 28,90 4,96 -20,90 -44,95! -38,50 -40,8');
    return nhom(x, y, 0,
      khoi(vay, ao, ao2, 6, 2, hoa) + cat(vay, net(K('72,82! 50,88 28,82 4,88 -20,82 -44,87! -50,110! 80,110!'), 2.600, vien))
      + nep('54,-8 58,30 62,84|40,-10 44,36 46,86|26,-12 26,40 24,84|-14,-14 14,6 42,2|-26,0 0,26 32,24|-30,24 -14,50 4,62|2,66 0,76 -2,88|-28,40 -26,66 -30,88', 1.4)
      + khoi(K('-32,-84 -14,-99! 12,-99! 30,-86 30,-60 24,-26! -24,-24! -32,-56'), than, than2, 5, 2)
      + net('M13 -99C10 -82 0 -62 -20 -46', 6.500) + net('M13 -99C10 -82 0 -62 -20 -46', 3.6, vien) + net('M-12 -99C-6 -90 0 -84 7 -80', 6.500) + net('M-12 -99C-6 -90 0 -84 7 -80', 3.6, vien)
      + ve('M-25 -35C-10 -31 10 -31 26 -36L25 -25C10 -20 -10 -20 -25 -23Z', dai, 1.7), k, lat);
  }
  // Áo dài người đứng: vai, eo, gấu là nửa bề rộng; gốc ở giữa vai
  function aoDung(x, y, { vai = 26, eo = 17, gau = 34, cao = 190, tEo = .36, lech = 0, m = M.c1, toi = M.c2, vien = null, dai = null, nepSo = 5, hoa = '', cheo = null } = {}) {
    const yE = cao * tEo, d = K(`${x - vai * .4},${y - 7}! ${x + vai * .4},${y - 7}! ${x + vai},${y + 4} ${x + vai * .92},${y + yE * .5} ${x + eo},${y + yE} ${x + eo + (gau - eo) * .5 + lech * .4},${y + yE + (cao - yE) * .5} ${x + gau + lech},${y + cao}! ${x + gau * .5 + lech},${y + cao + 5} ${x + lech},${y + cao} ${x - gau * .5 + lech},${y + cao + 5} ${x - gau + lech},${y + cao}! ${x - eo - (gau - eo) * .5 + lech * .4},${y + yE + (cao - yE) * .5} ${x - eo},${y + yE} ${x - vai * .92},${y + yE * .5} ${x - vai},${y + 4}`);
    let n = '';
    for (let i = 0; i < nepSo; i++) { const u = nepSo > 1 ? i / (nepSo - 1) * 2 - 1 : 0, xa = x + u * eo * .75, xb = x + u * gau * .8 + lech; n += (n ? '|' : '') + `${xa},${y + yE + 6 + (i % 2) * 16} ${(xa + xb) / 2 + u * 2},${y + yE + (cao - yE) * .55} ${xb},${y + cao - 4}`; }
    return khoi(d, m, toi, 5, 2, hoa) + (vien ? cat(d, net(`M${x - gau * 1.3 + lech} ${y + cao - 5}Q${x + lech} ${y + cao + 2} ${x + gau * 1.3 + lech} ${y + cao - 5}`, 3, vien)) : '') + nep(n, 1.3)
      + (cheo ? net(`M${x + vai * .4} ${y - 7}C${x + 4} ${y + 12} ${x - 4} ${y + 24} ${x - vai * .7} ${y + 36}`, 6) + net(`M${x + vai * .4} ${y - 7}C${x + 4} ${y + 12} ${x - 4} ${y + 24} ${x - vai * .7} ${y + 36}`, 3.2, cheo) + net(`M${x - vai * .4} ${y - 7}Q${x - 4} ${y + 4} ${x + 2} ${y + 10}`, 6) + net(`M${x - vai * .4} ${y - 7}Q${x - 4} ${y + 4} ${x + 2} ${y + 10}`, 3.2, cheo) : '')
      + (dai ? ve(`M${x - eo - 1.500} ${y + yE - 6}Q${x} ${y + yE - 2} ${x + eo + 1.500} ${y + yE - 6}V${y + yE + 4}Q${x} ${y + yE + 8} ${x - eo - 1.500} ${y + yE + 4}Z`, dai, 1.7) : '');
  }

  /* ================= 6. MŨ, KHĂN, VƯƠNG MIỆN (toạ độ đầu) ================= */
  const vuongMien = (m = M.vg, da = M.c1, them = '') => ve('M-35 -50C-36 -74 -20 -88 0 -90C20 -88 36 -74 35 -50Z', da, 4) + ve('M-37 -40C-20 -47 20 -47 37 -40L43 -78L25 -63L16 -88L0 -66L-16 -88L-25 -63L-43 -78Z', m, 4.400) + net('M-37 -49C-20 -56 20 -56 37 -49', 2.6) + tron(0, -57, 4, M.c1, 2) + tron(-20, -54, 3, M.k3, 2) + tron(20, -54, 3, M.k3, 2) + tron(-43, -80, 4, M.h0, 2.4) + tron(43, -80, 4, M.h0, 2.4) + tron(-16, -90, 4, M.h0, 2.4) + tron(16, -90, 4, M.h0, 2.4) + them;
  const khanVan = (m = M.c1, toi = M.c2) => ve('M-42 -24C-52 -52 -34 -84 0 -86C34 -84 52 -52 42 -24C36 -46 20 -56 0 -56C-20 -56 -36 -46 -42 -24Z', m, 4) + net('M-40 -48L-28 -62M-24 -72L-14 -56M-4 -85L2 -56M16 -82L16 -54M34 -66L27 -50M43 -44L36 -40', 3, toi); // khăn vấn
  const nonLa = (goc = 0) => nhom(0, -34, goc, ve('M-78 6C-40 -18 -18 -48 0 -72C18 -48 40 -18 78 6C40 20 -40 20 -78 6Z', M.h1, 4.600) + ve('M0 -72C18 -48 40 -18 78 6C60 12 40 15 24 16C22 -14 12 -46 0 -72Z', M.h2, 0) + net('M-50 -10C-20 2 20 2 50 -10M-30 -30C-12 -22 12 -22 30 -30M-78 6C-40 -18 -18 -48 0 -72C18 -48 40 -18 78 6C40 20 -40 20 -78 6Z', 3));
  // Tóc trái đào của trẻ con: ba chỏm (vẽ trong toạ độ đầu, truyền vào o.mu)
  const traiDao = (m = M.t0) => ve('M-15 -50C-22 -66 -8 -80 2 -80C14 -80 22 -66 14 -50C6 -44 -8 -44 -15 -50Z', m, 3.400) + net('M-6 -52C-6 -62 -2 -70 2 -76', 2, M.t2) + ve('M-42 -10C-50 -22 -46 -38 -35 -42C-28 -32 -30 -16 -37 -6Z', m, 3.400) + ve('M42 -10C50 -22 46 -38 35 -42C28 -32 30 -16 37 -6Z', m, 3.400);
  // Khăn trùm buông sau đầu; tóc dài buông sau lưng (vẽ trước thân người, cùng toạ độ đầu)
  const khanTrum = (x, y, k, m, toi, dai = 100, xoe = 62, goc = 0) => nhom(x, y, goc, khoi(K(`-46,-18 -40,-62 0,-84 40,-62 46,-18 50,30 ${xoe},${dai}! ${-xoe},${dai}! -50,30`), m, toi, 7, 1.9 / k), k);
  const tocSau = (x, y, k, m = M.t0, dai = 78, xoe = 50, lop = M.t2, lat = false) => nhom(x, y, 0, ve(K(`-40,-20 -30,-62 0,-72 30,-62 40,-20 44,20 ${xoe},${dai * .8} ${xoe * .7},${dai} ${xoe * .3},${dai * .9} 0,${dai} ${-xoe * .3},${dai * .9} ${-xoe * .7},${dai} ${-xoe},${dai * .8} -44,20`), m, 1.8 / k) + net(`M-38 20C-38 40 -42 56 ${-xoe * .8} ${dai * .84}M38 20C38 40 42 56 ${xoe * .8} ${dai * .84}M-28 40L${-xoe * .5} ${dai * .88}M28 40L${xoe * .5} ${dai * .88}`, 1.1 / k, lop), k, lat);
  const haoQuang = (x, y, r, m = M.vg) => tron(x, y, r, m, 1.800) + tron(x, y, r - 4, 'none', 1.100, M.vg2);

  /* ================= 7. BỐN CHẤT: gậy, cốc, kiếm, tiền ================= */
  // Gậy gỗ còn nảy lá, từ gốc (x1,y1) tới ngọn (x2,y2); la: [[t, phía, cỡ], ...]
  function gay(x1, y1, x2, y2, w = 5, la2 = [[.86, 1, 15], [.7, -1, 13]], m = M.h2, toi = M.h3) {
    const L = Math.hypot(x2 - x1, y2 - y1), g = Math.atan2(y2 - y1, x2 - x1) / RAD;
    let s = la2.map(([t, ph, c]) => laNho(L * t, ph * w * .7, c, ph * 45)).join('');
    const d = `M0 ${f(-w * 1.05)}C${f(L * .3)} ${f(-w * .75)} ${f(L * .55)} ${f(-w * 1.1)} ${f(L)} ${f(-w * 1.15)}V${f(w * 1.15)}C${f(L * .6)} ${f(w * .8)} ${f(L * .3)} ${f(w * 1.1)} 0 ${f(w * 1.05)}Z`;
    s += ve(d, m, 0) + ve(`M0 ${f(w * .2)}C${f(L * .3)} ${f(w * .3)} ${f(L * .55)} ${f(w * .1)} ${f(L)} ${f(w * .3)}V${f(w * 1.15)}C${f(L * .6)} ${f(w * .8)} ${f(L * .3)} ${f(w * 1.1)} 0 ${f(w * 1.05)}Z`, toi, 0) + net(d, 1.9)
      + bau(L, 0, w * .5, w * 1.15, M.h1, 1.6) + bau(L, 0, w * .16, w * .45, 'none', .8, M.h3);
    const dot = Math.max(1, Math.round(L / 60));
    for (let i = 0; i < dot; i++) { const u = L * (i + .55) / dot; s += net(`M${f(u)} ${f(-w * .5)}q${f(w * .9)} ${f(w * .5)} 0 ${f(w)}` + (u + w * 4.700 < L ? `M${f(u + w * 2)} ${f(-w * .1)}h${f(w * 2.4)}` : '') + (u > w * 4.400 ? `M${f(u - w * 4)} ${f(-w * .4)}h${f(w * 2)}` : ''), 1, M.h4); }
    return nhom(x1, y1, g, s);
  }
  // Lá nhỏ có gân, gốc (x,y), ngọn hướng goc
  function laNho(x, y, dai, goc, m = M.k3, toi = M.k2) {
    const r = dai * .3;
    return nhom(x, y, goc, ve(`M0 0C${f(dai * .25)} ${f(-r)} ${f(dai * .7)} ${f(-r)} ${f(dai)} 0C${f(dai * .7)} ${f(r)} ${f(dai * .25)} ${f(r)} 0 0Z`, m, 0) + ve(`M0 0H${f(dai)}C${f(dai * .7)} ${f(r)} ${f(dai * .25)} ${f(r)} 0 0Z`, toi, 0) + net(`M0 0C${f(dai * .25)} ${f(-r)} ${f(dai * .7)} ${f(-r)} ${f(dai)} 0C${f(dai * .7)} ${f(r)} ${f(dai * .25)} ${f(r)} 0 0ZM0 0H${f(dai * .8)}`, 1.3));
  }
  // Cốc vàng cánh sen: gốc ở giữa đáy, cao 58
  const COC = 'M-21 -54C-22 -34 -14 -25 -4.500 -23C-3 -18 -3 -14 -4.500 -11C-10 -8 -16 -5 -17 0C-10 2.500 10 2.500 17 0C16 -5 10 -8 4.500 -11C3 -14 3 -18 4.500 -23C14 -25 22 -34 21 -54Z';
  function coc(x, y, k, goc = 0, { nuoc = M.b3, sw = 1.9 } = {}) {
    const w = Math.max(1.2, Math.min(sw, sw * k + .7)) / k;
    return nhom(x, y, goc, ve(COC, M.vg, 0) + ve('M8 -54C10 -36 6 -28 1 -23C1 -18 1 -14 2 -11C8 -8 10 -4 9 1.600C12 1.400 15 1 17 0C16 -5 10 -8 4.500 -11C3 -14 3 -18 4.500 -23C14 -25 22 -34 21 -54Z', M.vg2, 0)
      + net('M-19.500 -44C-14 -48 -10 -44 -9.500 -36C-9 -30 -6 -26 -3.500 -24M19.500 -44C14 -48 10 -44 9.500 -36C9 -30 6 -26 3.500 -24M-9.500 -38C-9 -46 -4 -49 0 -49C4 -49 9 -46 9.500 -38', w * .62, M.h4) + net(COC, w) + ve('M-6.500 -19C-6.500 -15 6.500 -15 6.500 -19C6.500 -23 -6.500 -23 -6.500 -19Z', M.c1, w * .75)
      + bau(0, -54, 21, 5.500, M.vg, w) + bau(0, -53.600, 16.500, 3.400, nuoc || M.h4, w * .6), k);
  }
  // Kiếm: gốc ở chắn tay, lưỡi dài L chỉ lên trên
  function kiem(x, y, goc, L = 120, k = 1, { sw = 1.7 } = {}) {
    const w = sw / k;
    return nhom(x, y, goc, ve(`M-5 0V${-L + 13}L0 ${-L}L5 ${-L + 13}V0Z`, M.a3, 0) + ve(`M0 0V${-L}L5 ${-L + 13}V0Z`, M.a1, 0) + net(`M-5 0V${-L + 13}L0 ${-L}L5 ${-L + 13}V0Z`, w) + net(`M0 -6V${-L * .62}`, w * .6)
      + ve('M-3.600 3V24H3.600V3Z', M.c1, w) + net('M-3.600 8L3.600 11M-3.600 13L3.600 16M-3.600 18L3.600 21', w * .7, M.v)
      + ve('M-17 -4C-19 -8 -14 -10 -12 -6C-7 -3 -4 -4.500 0 -4.500C4 -4.500 7 -3 12 -6C14 -10 19 -8 17 -4C15 1 8 4 0 4C-8 4 -15 1 -17 -4Z', M.vg, w) + tron(0, 0, 2.6, M.c1, w * .6) + tron(0, 27.500, 4.800, M.vg, w), k);
  }
  // Đồng tiền vàng có ngôi sao năm cánh
  function tien(x, y, r, goc = 0) {
    const w = Math.max(1.200, Math.min(2, r * .09));
    return nhom(x, y, goc, tron(0, 0, r, M.vg2, w) + tron(-r * .05, -r * .05, r * .86, M.vg) + tron(0, 0, r * .8, 'none', w * .7, M.h4) + sao(0, 0, r * .74, M.k1, w * .5, 5, .42) + sao(0, 0, r * .4, M.vg, 0, 5, .42)
      + (r > 15 ? lap(20, i => tron(r * .9 * Math.cos(i * 18 * RAD), r * .9 * Math.sin(i * 18 * RAD), r * .035, M.h4)) : ''));
  }
  // Dấu nhỏ của chất, vừa trong vòng tròn bán kính 9
  const hieuGay = () => net('M-6 7L6 -7', 5.200) + net('M-6 7L6 -7', 2.600, M.h2) + ve('M2 -2.500C6 -3 9 -1 9.500 2C6 3 2.500 1 2 -2.500Z', M.k3, .9) + ve('M-1 1C-5 1 -8 -1.500 -8.500 -5C-5 -5 -1.500 -3 -1 1Z', M.k3, .9);
  const hieuCoc = () => nhom(0, 7.500, 0, ve(COC, M.vg, 5) + bau(0, -53, 20, 6, M.b1, 4), .265);
  const hieuKiem = () => nhom(0, 0, 45, ve('M-1.900 2.500V-7L0 -10L1.900 -7V2.500Z', M.a2, 1.100) + ve('M-5.500 2.500H5.500V4.600H-5.500Z', M.vg, 1) + ve('M-1.300 4.600H1.300V9.500H-1.300Z', M.c1, 1));
  const hieuTien = () => tron(0, 0, 8.300, M.vg, 1.300) + sao(0, 0, 6.600, M.k1);

  /* ================= 8. TRỜI, NÚI, NƯỚC, CÂY ================= */
  function tia(x, y, n, m, r = 420, lech = 0) { return ve(lap(n, i => { const a = (i / n) * Math.PI * 2 + lech, b = a + Math.PI / n; return `M${x} ${y}L${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}L${f(x + r * Math.cos(b))} ${f(y + r * Math.sin(b))}Z`; }), m, 0); }
  // Mây cuộn kiểu tranh dân gian
  function may(x, y, w, m = M.h0, { sw = 1.8, lat = false, vien = M.muc } = {}) {
    const h = w * .3, q = (a, b) => `${f(a * w)} ${f(b * h)}`;
    const d = `M0 0C${q(-.1, -.1)} ${q(-.08, -.62)} ${q(.08, -.56)}C${q(.1, -1.15)} ${q(.38, -1.25)} ${q(.42, -.74)}C${q(.52, -1.05)} ${q(.72, -.9)} ${q(.7, -.48)}C${q(.82, -.58)} ${q(.94, -.4)} ${q(1, -.02)}C${q(.7, .1)} ${q(.3, .1)} 0 0Z`;
    const xoan = `M${q(.13, -.2)}C${q(.12, -.75)} ${q(.34, -.88)} ${q(.33, -.46)}C${q(.32, -.22)} ${q(.2, -.3)} ${q(.23, -.46)}M${q(.48, -.18)}C${q(.47, -.6)} ${q(.63, -.66)} ${q(.62, -.36)}C${q(.61, -.2)} ${q(.54, -.24)} ${q(.55, -.34)}`;
    return nhom(lat ? x + w : x, y, 0, ve(d, m, sw, vien) + net(xoan, sw * .65, vien), 1, lat);
  }
  // Dải sóng cuộn chạy ngang
  function song(y, bien, buoc, m, { x0 = -20, x1 = 320, sw = 1.8, vien = M.muc, day = 460, lech = 0 } = {}) {
    let d = `M${x0} ${f(y)}`;
    for (let x = x0 + lech; x < x1; x += buoc) d += `C${f(x + buoc * .3)} ${f(y)} ${f(x + buoc * .36)} ${f(y - bien)} ${f(x + buoc * .62)} ${f(y - bien)}C${f(x + buoc * .86)} ${f(y - bien)} ${f(x + buoc * .8)} ${f(y)} ${f(x + buoc)} ${f(y)}`;
    return ve(d + `V${day}H${x0}Z`, m, sw, vien);
  }
  // Mặt nước phẳng có gợn: từ y0 xuống y1
  function nuoc(y0, y1, m, gon, { x0 = 0, x1 = 300, n = 7 } = {}) {
    let g = ''; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + .6) / n, x = x0 + ((i * 97) % 200) + 8, l = 34 + (i * 31) % 50; g += `M${f(x)} ${f(y)}q${f(l / 4)} -4 ${f(l / 2)} 0t${f(l / 2)} 0`; if (i % 2) g += `M${f(x0 + (x - x0 + 140) % (x1 - x0))} ${f(y - 4)}h${f(l * .5)}`; }
    return ve(`M${x0} ${y0}H${x1}V${y1}H${x0}Z`, m, 1.8) + net(g, 1.4, gon);
  }
  // Đồi thoai thoải: danh sách điểm của lưng đồi, tự khép xuống đáy
  const doi = (p, m, sw = 2, day = 460) => { const q = doc(p); return ve(D(q) + `V${day}H${q[0][0]}Z`, m, sw); };
  // Núi nhọn: chân giữa (x,y), nửa rộng w, cao h
  function nui(x, y, w, h, m = M.k2, toi = M.k1, { tuyet = null, lech = 0, sw = 1.8 } = {}) {
    const dx = x + lech, d = K(`${x - w},${y}! ${x - w * .55},${y - h * .42} ${dx - w * .16},${y - h * .84} ${dx},${y - h}! ${dx + w * .2},${y - h * .78} ${x + w * .5},${y - h * .46} ${x + w},${y}!`);
    const tt = `M${f(dx)} ${f(y - h)}L${f(dx + w * .1)} ${f(y - h * .72)}L${f(dx - w * .04)} ${f(y - h * .5)}L${f(dx + w * .16)} ${f(y - h * .26)}L${f(dx + w * .02)} ${f(y)}H${f(x + w)}L${f(x + w * .9)} ${f(y - h * 1.1)}Z`;
    return ve(d, m, 0) + cat(d, ve(tt, toi, 0) + (tuyet ? ve(`M${f(dx - w)} ${f(y - h * 1.1)}H${f(dx + w)}V${f(y - h * .66)}L${f(dx + w * .22)} ${f(y - h * .7)}L${f(dx + w * .1)} ${f(y - h * .58)}L${f(dx)} ${f(y - h * .7)}L${f(dx - w * .12)} ${f(y - h * .56)}L${f(dx - w * .24)} ${f(y - h * .68)}L${f(dx - w)} ${f(y - h * .6)}Z`, tuyet, 1.4) : '')
      + net(`M${f(dx - w * .2)} ${f(y - h * .6)}L${f(dx - w * .4)} ${f(y - h * .2)}M${f(dx - w * .1)} ${f(y - h * .42)}L${f(dx - w * .2)} ${f(y - h * .12)}M${f(dx + w * .34)} ${f(y - h * .4)}L${f(dx + w * .5)} ${f(y - h * .1)}`, 1.1)) + net(d, sw);
  }
  // Vách đá, mỏm đá: hình tự cho, thêm vệt đá
  const da = (p, m, toi, vet = '', sw = 2) => khoi(K(p), m, toi, 7, sw, vet ? net(D(vet), 1.2) : '') ;
  // Cây tán tròn kiểu tranh khắc; gốc (x,y), cao h
  function cayTan(x, y, h, m = M.k3, toi = M.k2, qua1 = null) {
    const r = h * .2, B = [[-.26, -.5], [.24, -.48], [-.16, -.74], [.18, -.76], [0, -.9], [0, -.6], [-.34, -.62], [.34, -.64]];
    const o = ([a, b]) => { const cx = a * h, cy = b * h; return `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r * .92)} 0 1 1 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r * .92)} 0 1 1 ${f(cx - r)} ${f(cy)}Z`; };
    return nhom(x, y, 0, ve(thuon(`0,0 ${f(h * .02)},${f(-h * .25)} 0,${f(-h * .5)}`, [[0, h * .065], [1, h * .035]], 10), M.h3, 1.7) + net(`M0 ${f(-h * .3)}L${f(-h * .16)} ${f(-h * .45)}M0 ${f(-h * .34)}L${f(h * .15)} ${f(-h * .46)}`, h * .035)
      + hop(B.map(o), toi, 1.8) + B.slice(2).map(([a, b]) => tron(a * h - r * .16, b * h - r * .2, r * .76, m)).join('')
      + net(B.map(([a, b]) => `M${f(a * h - r * .5)} ${f(b * h - r * .1)}q${f(r * .25)} ${f(-r * .4)} ${f(r * .5)} 0t${f(r * .5)} 0`).join(''), 1.1)
      + (qua1 ? [[-.24, -.5], [.22, -.5], [-.12, -.72], [.2, -.74], [.02, -.9], [.03, -.58], [-.34, -.66], [.36, -.62]].map(([a, b]) => tron(a * h, b * h, h * .035 + 1, qua1, 1.200)).join('') : ''));
  }
  // Cây tùng bách thon cao
  const cayBach = (x, y, h, m = M.k2, toi = M.k1) => nhom(x, y, 0, net(`M0 0V${f(-h * .2)}`, h * .06 + 1.6) + khoi(K(`0,${-h}! ${h * .1},${-h * .72} ${h * .16},${-h * .4} ${h * .11},${-h * .12} 0,${-h * .06} ${-h * .11},${-h * .12} ${-h * .16},${-h * .4} ${-h * .1},${-h * .72}`), m, toi, h * .05, 1.7) + net(`M0 ${f(-h * .8)}V${f(-h * .16)}M${f(-h * .05)} ${f(-h * .6)}V${f(-h * .3)}M${f(h * .06)} ${f(-h * .55)}V${f(-h * .24)}`, 1));
  // Bụi cỏ
  const bui = (x, y, h, m = M.k2, n = 5) => lap(n, i => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return ve(thuon(`${x + u * h * .16},${y} ${x + u * h * .3},${y - h * .5} ${x + u * h * .72},${y - h * (1 - Math.abs(u) * .3)}`, [[0, h * .075], [.5, h * .06], [1, .2]], 9), m, 1.3); });
  // Hoa năm cánh
  const hoa = (x, y, r, m = M.h0, nhuy = M.c1, goc = 0) => nhom(x, y, goc, lap(5, i => `<g transform="rotate(${i * 72})">${ve(`M0 0C${f(-r * .7)} ${f(-r * .3)} ${f(-r * .6)} ${f(-r)} 0 ${f(-r * .9)}C${f(r * .6)} ${f(-r)} ${f(r * .7)} ${f(-r * .3)} 0 0Z`, m, r < 6 ? 1 : 1.3)}</g>`) + tron(0, 0, r * .26, nhuy, .9));
  // Hoa hồng nhìn từ trên: cánh xếp xoáy
  const hong = (x, y, r, m = M.c1, toi = M.c2, goc = 0) => nhom(x, y, goc, lap(5, i => `<g transform="rotate(${i * 72})">${ve(`M${f(-r * .5)} ${f(-r * .3)}C${f(-r * .95)} ${f(-r * .9)} ${f(-r * .3)} ${f(-r * 1.15)} 0 ${f(-r * .95)}C${f(r * .3)} ${f(-r * 1.15)} ${f(r * .95)} ${f(-r * .9)} ${f(r * .5)} ${f(-r * .3)}Z`, m, 1.4)}</g>`) + tron(0, 0, r * .6, m, 1.2) + ve(`M${f(-r * .6)} 0C${f(-r * .3)} ${f(r * .6)} ${f(r * .5)} ${f(r * .5)} ${f(r * .58)} 0C${f(r * .3)} ${f(r * .3)} ${f(-r * .2)} ${f(r * .3)} ${f(-r * .6)} 0Z`, toi, 0) + net(`M${f(-r * .34)} ${f(-r * .06)}C${f(-r * .3)} ${f(-r * .5)} ${f(r * .36)} ${f(-r * .46)} ${f(r * .32)} 0C${f(r * .28)} ${f(r * .34)} ${f(-r * .16)} ${f(r * .26)} ${f(-r * .1)} ${f(-r * .04)}`, 1.1));
  // Hoa loa kèn trắng: gốc cuống ở (x,y), miệng hoa về phía goc
  const loaKen = (x, y, r, goc = -90, m = M.h0) => nhom(x, y, goc, ve(`M0 0C${f(r * .5)} ${f(-r * .16)} ${f(r * .9)} ${f(-r * .3)} ${f(r * 1.25)} ${f(-r * .8)}C${f(r * 1.36)} ${f(-r * .4)} ${f(r * 1.5)} ${f(-r * .2)} ${f(r * 1.8)} 0C${f(r * 1.5)} ${f(r * .2)} ${f(r * 1.36)} ${f(r * .4)} ${f(r * 1.25)} ${f(r * .8)}C${f(r * .9)} ${f(r * .3)} ${f(r * .5)} ${f(r * .16)} 0 0Z`, m, 1.4) + net(`M${f(r * .5)} 0L${f(r * 1.6)} 0M${f(r * .95)} ${f(-r * .14)}L${f(r * 1.2)} ${f(-r * .4)}M${f(r * .95)} ${f(r * .14)}L${f(r * 1.2)} ${f(r * .4)}`, .9, M.k3) + tron(r * 1.3, -r * .14, 1.1, M.c3) + tron(r * 1.3, r * .16, 1.1, M.c3));
  // Hoa hướng dương
  const huongDuong = (x, y, r, m = M.vg) => nhom(x, y, 0, lap(14, i => `<g transform="rotate(${f(i * 25.700)})">${ve(`M${f(-r * .2)} ${f(-r * .4)}C${f(-r * .26)} ${f(-r * .8)} 0 ${f(-r * 1.05)} 0 ${f(-r * 1.05)}C0 ${f(-r * 1.05)} ${f(r * .26)} ${f(-r * .8)} ${f(r * .2)} ${f(-r * .4)}Z`, i % 2 ? M.c3 : m, 1.1)}</g>`) + tron(0, 0, r * .5, M.h4, 1.5) + net(`M${f(-r * .3)} ${f(-r * .3)}L${f(r * .3)} ${f(r * .3)}M${f(r * .3)} ${f(-r * .3)}L${f(-r * .3)} ${f(r * .3)}M0 ${f(-r * .42)}V${f(r * .42)}M${f(-r * .42)} 0H${f(r * .42)}`, .9, M.h2));
  // Bông sen nhìn ngang và búp sen
  const canhHoa = (h, w, goc, m, mNgon, sw = 1.6) => { const d = `M0 0C${f(-w * 1.05)} ${f(-h * .3)} ${f(-w * .85)} ${f(-h * .78)} 0 ${f(-h)}C${f(w * .85)} ${f(-h * .78)} ${f(w * 1.05)} ${f(-h * .3)} 0 0Z`; return `<g transform="rotate(${goc})">${ve(d, m, 0)}${ve(`M${f(-w * .57)} ${f(-h * .74)}C${f(-w * .4)} ${f(-h * .86)} ${f(-w * .15)} ${f(-h * .95)} 0 ${f(-h)}C${f(w * .15)} ${f(-h * .95)} ${f(w * .4)} ${f(-h * .86)} ${f(w * .57)} ${f(-h * .74)}C${f(w * .3)} ${f(-h * .66)} ${f(-w * .3)} ${f(-h * .66)} ${f(-w * .57)} ${f(-h * .74)}Z`, mNgon, 0)}${net(d, sw)}</g>`; };
  function sen(x, y, h, { m = M.p4, m2 = M.h0, ngon = M.p3, goc = 0, sw = 1.5 } = {}) {
    const w = h * .27;
    return nhom(x, y, goc, [[.82, .9, -58, m], [.82, .9, 58, m], [.95, 1, -34, m], [.95, 1, 34, m], [1, 1.05, 0, m], [.84, 1, -18, m2], [.84, 1, 18, m2], [.6, .85, -74, m2], [.6, .85, 74, m2], [.66, .95, -40, m2], [.66, .95, 40, m2], [.62, 1, 0, m2]].map(([a, b, g, c]) => canhHoa(h * a, w * b, g, c, ngon, sw)).join(''));
  }
  const bup = (x, y, h, goc = 0, m = M.p4, ngon = M.p3, sw = 1.5) => nhom(x, y, goc, canhHoa(h * .92, h * .24, -14, m, ngon, sw) + canhHoa(h * .92, h * .24, 14, m, ngon, sw) + canhHoa(h, h * .3, 0, M.h0, ngon, sw));
  // Lá sen nằm trên mặt nước
  function laSen(x, y, rx, ry, m = M.k3, toi = M.k2, goc = 200) {
    const p = a => [x + rx * Math.cos(a), y + ry * Math.sin(a)], g0 = (goc + 9) * RAD, g1 = (goc - 9 + 360) * RAD, a = p(g0), b = p(g1), d = `M${f(x)} ${f(y)}L${f(a[0])} ${f(a[1])}A${f(rx)} ${f(ry)} 0 1 1 ${f(b[0])} ${f(b[1])}Z`;
    return ve(d, toi, 0) + `<g transform="translate(0 ${f(-ry * .12)})">${ve(d, m, 0)}</g>` + net(lap(8, i => { const q = p(g0 + (g1 - g0) * (i + 1) / 9); return `M${f(x)} ${f(y)}L${f(x + (q[0] - x) * .82)} ${f(y + (q[1] - y) * .82)}`; }), .9) + net(d, 1.6);
  }
  // Chùm nho
  const nho = (x, y, r, m = M.p2, sang = M.p3) => [[0, 5.200], [-1, 3.500], [1, 3.500], [0, 3.200], [-2, 1.800], [2, 1.800], [-1, 1.700], [1, 1.700], [0, 1.200], [-2.200, 0], [2.200, 0], [-.8, 0], [.8, 0]].map(([a, b]) => tron(x + a * r * .82, y + b * r * .82, r, m, 1.200) + tron(x + a * r * .82 - r * .28, y + b * r * .82 - r * .3, r * .3, sang)).join('');
  // Lá nho xẻ thuỳ
  const laNhoTo = (x, y, r, goc = 0, m = M.k3) => nhom(x, y, goc, ve(K(`0,0! ${-r * .5},${-r * .1} ${-r * .95},${r * .1}! ${-r * .6},${r * .5} ${-r * .8},${r * .95}! ${-r * .3},${r * .9} 0,${r * 1.35}! ${r * .3},${r * .9} ${r * .8},${r * .95}! ${r * .6},${r * .5} ${r * .95},${r * .1}! ${r * .5},${-r * .1}`), m, 1.4) + net(`M0 0V${f(r * 1.05)}M0 ${f(r * .1)}L${f(-r * .6)} ${f(r * .74)}M0 ${f(r * .1)}L${f(r * .6)} ${f(r * .74)}M0 ${f(r * .06)}L${f(-r * .7)} ${f(r * .16)}M0 ${f(r * .06)}L${f(r * .7)} ${f(r * .16)}`, .9));
  // Quả lựu
  const luu = (x, y, r, goc = 0) => nhom(x, y, goc, ve(`M${f(-r * .3)} ${f(-r * .9)}L${f(-r * .5)} ${f(-r * 1.5)}L${f(-r * .14)} ${f(-r * 1.2)}L0 ${f(-r * 1.55)}L${f(r * .14)} ${f(-r * 1.2)}L${f(r * .5)} ${f(-r * 1.5)}L${f(r * .3)} ${f(-r * .9)}Z`, M.c3, 1.2) + tron(0, 0, r, M.c1, 1.5) + ve(`M0 ${f(-r * .62)}C${f(r * .52)} ${f(-r * .3)} ${f(r * .52)} ${f(r * .4)} 0 ${f(r * .7)}C${f(-r * .52)} ${f(r * .4)} ${f(-r * .52)} ${f(-r * .3)} 0 ${f(-r * .62)}Z`, M.h1, 1) + [[-.16, -.2], [.16, -.2], [0, .04], [-.18, .22], [.18, .22], [0, .42]].map(([a, b]) => tron(a * r, b * r, r * .11, M.c1)).join(''));

  /* ================= 9. MẶT TRỜI, MẶT TRĂNG, NHÀ CỬA ================= */
  function matTroi(x, y, r, { mat: co1 = true, n = 16, m = M.vg, dai = 1.6 } = {}) {
    return nhom(x, y, 0, lap(n, i => { const g = i * 360 / n; return `<g transform="rotate(${f(g)})">` + (i % 2 ? ve(`M${f(-r * .12)} ${f(-r * 1.02)}C${f(-r * .26)} ${f(-r * 1.25)} ${f(r * .16)} ${f(-r * 1.36)} 0 ${f(-r * dai)}C${f(r * .32)} ${f(-r * 1.4)} ${f(r * .02)} ${f(-r * 1.24)} ${f(r * .14)} ${f(-r * 1.02)}Z`, M.c4, 1.3) : ve(`M${f(-r * .15)} ${f(-r * 1.02)}L0 ${f(-r * dai * 1.04)}L${f(r * .15)} ${f(-r * 1.02)}Z`, m, 1.3)) + '</g>'; })
      + tron(0, 0, r, M.vg2, 1.9) + tron(-r * .04, -r * .04, r * .92, m)
      + (co1 ? nhom(0, 0, 0, mat(-17, -6, 'mo', 1, true) + mat(17, -6, 'mo') + net('M-30 -21C-24 -29 -12 -28 -7 -20M30 -21C24 -29 12 -28 7 -20M-7 -20C-5 -8 -7 6 -8 10C-6 16 6 16 8 10C7 6 5 -8 7 -20', 2) + `<g transform="translate(0 25) scale(1.15)">${MIENG.cuoi}</g>` + tron(-27, 12, 7, M.c4) + tron(27, 12, 7, M.c4) + net('M-7 40Q0 43 7 40', 1.6), r / 52) : ''));
  }
  // Trăng khuyết có khuôn mặt nhìn nghiêng, quay sang phải (lat: sang trái)
  const TRANG = 'M14 -50C-22 -52 -50 -28 -50 2C-50 34 -20 54 16 50C6 48 0 44 -2 38C-1 34 4 33 7 30C8 27 5 26 3 24C5 22 9 22 9 19C9 16 5 16 3 13C7 11 14 10 14 6C13 0 4 -4 2 -12C1 -20 5 -26 4 -32C5 -40 9 -46 14 -50Z';
  const trangMat = (x, y, k, lat = false, m = M.vg, toi = M.vg2, goc = 0) => nhom(x, y, goc, khoi(TRANG, m, toi, 5, 1.9 / k) + net('M-20 -8C-14 -2 -6 -2 -1 -6M-22 -22C-16 -28 -8 -28 -2 -24M-1 24C-6 22 -10 24 -14 28M-24 8C-30 14 -30 22 -24 28', 1.6 / k), k, lat);
  const liem = (x, y, r, m = M.vg, goc = 0, sw = 1.6) => nhom(x, y, goc, ve(`M${f(r * .3)} ${f(-r)}A${f(r)} ${f(r)} 0 1 0 ${f(r * .3)} ${f(r)}A${f(r * .82)} ${f(r * 1.04)} 0 0 1 ${f(r * .3)} ${f(-r)}Z`, m, sw));
  const voCuc = (x, y, k = 1, m = M.vg) => nhom(x, y, 0, net('M0 0C6 -8 13 -10 19 -7C26 -3 26 5 19 8C12 10 6 7 0 0C-6 -8 -13 -10 -19 -7C-26 -3 -26 5 -19 8C-12 10 -6 7 0 0Z', 7 / k) + net('M0 0C6 -8 13 -10 19 -7C26 -3 26 5 19 8C12 10 6 7 0 0C-6 -8 -13 -10 -19 -7C-26 -3 -26 5 -19 8C-12 10 -6 7 0 0Z', 3.600 / k, m), k);
  // Mái đình cong: giữa diềm mái ở (x,y), rộng w, cao h
  function mai(x, y, w, h, m = M.c1, toi = M.c2, bo = Math.max(1.4, h * .09)) {
    const a = w / 2, p = (u, v) => `${f(u * a)} ${f(v * h)}`;
    const d = `M${p(-.54, -1)}C${p(-.57, -.62)} ${p(-.62, -.26)} ${p(-.78, -.18)}C${p(-.89, -.14)} ${p(-.97, -.34)} ${p(-1, -.62)}C${p(-1.05, -.3)} ${p(-.96, .06)} ${p(-.74, .04)}C${p(-.5, .02)} ${p(-.3, .13)} ${p(0, .13)}C${p(.3, .13)} ${p(.5, .02)} ${p(.74, .04)}C${p(.96, .06)} ${p(1.05, -.3)} ${p(1, -.62)}C${p(.97, -.34)} ${p(.89, -.14)} ${p(.78, -.18)}C${p(.62, -.26)} ${p(.57, -.62)} ${p(.54, -1)}Z`;
    const dao = [-1, 1].map(k => `M${p(.53 * k, -1)}C${p(.56 * k, -.62)} ${p(.61 * k, -.25)} ${p(.78 * k, -.16)}C${p(.9 * k, -.11)} ${p(.98 * k, -.34)} ${p(k, -.62)}`).join('');
    let ng = ''; const vy = Math.max(4, h * .24); for (let j = 0, v = -h * .9; v < h * .04; v += vy, j++) for (let u = -a - (j % 2 ? vy * .6 : 0); u < a; u += vy * 1.2) ng += `M${f(u)} ${f(v)}q${f(vy * .6)} ${f(vy * 1.4)} ${f(vy * 1.2)} 0`;
    return nhom(x, y, 0, ve(d, m, 0) + cat(d, ve(`M${p(.3, -1)}H${f(a * 1.1)}V${f(h * .3)}H${f(a * .5)}Z`, toi, 0) + (h > 13 ? net(ng, .9) : '')) + net(d, 1.6) + net(dao, bo + 2.4) + net(dao, bo, M.h0) + net(`M${p(-.56, -1)}Q${p(0, -.94)} ${p(.56, -1)}`, bo * 1.6 + 2.8) + net(`M${p(-.55, -1)}Q${p(0, -.94)} ${p(.55, -1)}`, bo * 1.6, M.h0));
  }
  // Thành lầu: tường gạch có lỗ châu mai, cổng vòm, trên có lầu mái cong; chân giữa (x,y)
  function thanh(x, y, k = 1, { m = M.h0, toi = M.h2, maiM = M.c1, maiT = M.c2, lau = 1 } = {}) {
    return nhom(x, y, 0, (lau ? ve('M-13 -26V-42H13V-26Z', m, 1.700) + ve('M5 -26V-42H13V-26Z', toi, 0) + ve('M-4 -27V-36H4V-27Z', M.k0, 1.2) + net('M-13 -26V-42H13V-26', 1.700) + mai(0, -40, 46, 13, maiM, maiT) : '')
      + ve('M-32 0V-29H-26V-25H-20V-29H-14V-25H-8V-29H-2V-25H4V-29H10V-25H16V-29H22V-25H28V-29H32V0Z', m, 1.800) + ve('M18 0V-24H31V0Z', toi, 0) + net('M-28 -18H-20M-24 -12H-16M12 -19H20M16 -10H24M-29 -6H-21', 1, M.h3) + ve('M-6.500 0V-11A6.500 6.500 0 0 1 6.500 -11V0Z', M.k0, 1.500), k);
  }
  // Tháp canh vuông: chân giữa (x,y), rộng w, cao h
  const thap = (x, y, w, h, m = M.h1, toi = M.h3, cua = M.t0) => nhom(x, y, 0, khoi(`M${-w / 2} 0L${f(-w * .44)} ${f(-h * .8)}H${f(-w * .6)}V${-h}H${f(-w * .36)}V${f(-h * .93)}H${f(-w * .12)}V${-h}H${f(w * .12)}V${f(-h * .93)}H${f(w * .36)}V${-h}H${f(w * .6)}V${f(-h * .8)}H${f(w * .44)}L${w / 2} 0Z`, m, toi, w * .22, 1.900) + ve(`M${f(-w * .13)} ${f(-h * .5)}V${f(-h * .62)}A${f(w * .13)} ${f(w * .13)} 0 0 1 ${f(w * .13)} ${f(-h * .62)}V${f(-h * .5)}Z`, cua, 1.300) + net(`M${f(-w * .36)} ${f(-h * .3)}h${f(w * .2)}M${f(-w * .3)} ${f(-h * .7)}h${f(w * .16)}M${f(-w * .1)} ${f(-h * .18)}h${f(w * .2)}M${f(-w * .38)} ${f(-h * .1)}h${f(w * .18)}`, 1.1));
  // Nhà tranh vách đất
  const nhaTranh = (x, y, k = 1, m = M.c3, toi = M.h3) => nhom(x, y, 0, ve('M-26 -24V0H28V-24Z', M.h0, 1.8) + ve('M8 -24V0H28V-24Z', M.h2, 0) + ve('M-10 -20H2V0H-10Z', M.c2, 1.4) + ve('M13 -17H22V-9H13Z', M.k1, 1.200) + net('M-26 -24V0H28V-24Z', 1.800) + ve('M-38 -18C-30 -30 -22 -44 -16 -54H18C24 -44 34 -30 42 -18C20 -24 -18 -24 -38 -18Z', m, 1.800) + ve('M6 -54H18C24 -44 34 -30 42 -18C32 -21 24 -22 16 -22.600C12 -34 9 -44 6 -54Z', toi, 0) + net('M-38 -18C-30 -30 -22 -44 -16 -54H18C24 -44 34 -30 42 -18C20 -24 -18 -24 -38 -18ZM-8 -50L-20 -26M2 -50L-2 -28M14 -50L20 -26', 1.200), k);
  // Cột: chân (x,y), rộng w, cao h
  const cot = (x, y, w, h, m, toi, vien = M.v) => khoi(`M${f(x - w / 2)} ${y}V${y - h}H${f(x + w / 2)}V${y}Z`, m, toi, w * .22, 1.900) + ve(`M${f(x - w * .68)} ${y - h}h${f(w * 1.36)}l${f(-w * .14)} 13H${f(x - w * .54)}Z`, vien, 1.700) + ve(`M${f(x - w * .7)} ${y}v-9h${f(w * 1.4)}v9Z`, vien, 1.700);
  // Con thuyền có buồm cánh dơi; mũi về phía +x
  const thuyen = (x, y, k = 1, m = M.c1, lat = false) => nhom(x, y, 0, net('M-2 -4V-44', 3.400) + ve('M1 -42C16 -38 26 -26 28 -8C18 -6 10 -6 1 -7Z', m, 1.600) + net('M1 -30C10 -29 18 -26 23 -22M1 -18C10 -18 18 -17 26 -15', 1.100) + ve('M-6 -36C-16 -30 -20 -18 -20 -8H-5Z', M.h1, 1.500) + ve('M-32 -6C-20 -2 20 -2 34 -8C30 4 22 9 12 9H-16C-26 9 -31 2 -32 -6Z', M.t1, 1.700) + net('M-30 -1C-16 3 18 3 31 -2', 1.200, M.v), k, lat);

  // Nhành lúa trĩu bông: gốc (x,y), cao h, ngả về phía dx
  function lua(x, y, h, dx, { m = M.k2, hat = M.vg, so = 7, k = 1 } = {}) {
    const pts = [[x, y], [x + dx * .12, y - h * .5], [x + dx * .5, y - h * .92], [x + dx * 1.1, y - h], [x + dx * 1.600, y - h * .8], [x + dx * 1.700, y - h * .6]], c = D(pts), p = mau(pts, 40);
    let s = net(c, 3.600) + net(c, 1.600, m);
    for (let i = 0; i < so; i++) { const q = p[Math.round(39 * (.5 + .5 * i / (so - 1)))], g = Math.atan2(q[3], q[2]) / RAD; for (const u of [-1, 1]) s += bau(q[0] - q[3] * u * 3.500 * k + q[2] * 3, q[1] + q[2] * u * 3.500 * k + q[3] * 3, 5.200 * k, 2.500 * k, hat, 1.100, M.muc, g + u * 24); }
    return s;
  }

  /* ================= 13. NGƯỜI NHỎ VÀ TAY TỪ MÂY (lá số) =================
   * dungNho(x, y, k, o): người đứng, gốc ở mặt đất, cao chừng 165 x k. Toạ độ tay viết trong hệ riêng: vai ở (±17,-100), cổ (0,-108), đầu (0,-131).
   *   o.vay: áo dài tới đất; o.buoc: bước chân; o.tT, o.tP: đường đi của tay trái, phải khung hình; o.kT, o.kP: [góc bàn tay, kiểu]
   *   o.sau, o.giua, o.cam: đồ vẽ sau lưng, trước ngực, trong tay */
  function dungNho(x, y, k, o = {}) {
    const w = 2 / k, n = 1.300 / k, ao = o.ao || M.c1, ao2 = o.ao2 || M.c2, q = o.quan || M.h0, q2 = o.quan2 || M.h1, g = o.giay || M.t1, b = o.buoc || 0, vien = o.vien, tm = o.tay || [ao, ao2];
    let s = o.sau || '';
    if (o.ngoi) {
      const G = (p, m, t, r = [[0, 9.500], [.5, 8], [1, 5]]) => ong(p, r, m, t, w), C = (cx, cy, g2 = 0, l2 = false) => chanGiay(cx, cy, .6, g2, g, l2);
      const vat2 = khoi(K('-12,-108! 12,-108! 19,-101 16,-80 14,-64 18,-46! 0,-42 -18,-46! -14,-64 -16,-80 -19,-101'), ao, ao2, 4 / Math.sqrt(k), w, o.hoa);
      s += o.ngoi === 'bet' ? C(16, -30, 0, true) + G('-6,-52 -34,-48 -42,-39 -18,-33 10,-32', q2, q2) + C(-14, -29, 0) + G('6,-52 34,-48 42,-39 18,-32 -8,-31', q, q2) + vat2
        : o.ngoi === 'ghe' ? G('0,-52 28,-55 35,-50 34,-28 33,-9', q2, q2) + C(35, -4) + G('-2,-50 24,-52 31,-46 28,-24 26,-8', q, q2) + C(28, -3) + vat2 + ve(K('-18,-50! 0,-53 20,-58 26,-50 24,-40! 8,-38 -18,-40!'), ao, w)
        : G('4,-52 16,-36 14,-26', q2, q2, [[0, 9.500], [1, 7.500]]) + G('14,-26 -6,-23 -24,-22', q2, q2, [[0, 7], [1, 5]]) + G('-2,-52 8,-36 6,-24', q, q2, [[0, 10], [1, 8]]) + G('6,-23 -14,-19 -32,-18', q, q2, [[0, 7.500], [1, 5]]) + C(-34, -18, 40, true) + vat2 + ve(K('-18,-48! 0,-52 18,-52 22,-38! 4,-32 -18,-36!'), ao, w);
    } else if (o.vay) {
      const d = K('-12,-108! 12,-108! 19,-101 16,-78 13,-62 21,-30 28,-2! 13,3 0,-1 -13,3 -28,-2! -21,-30 -13,-62 -16,-78 -19,-101');
      if (o.chan !== 0) s += chanGiay(-12, -1, .62, 6, g, !!o.lat) + chanGiay(10, -1, .62, 4, g, !!o.lat);
      s += khoi(d, ao, ao2, 4 / Math.sqrt(k), w, o.hoa) + (vien ? cat(d, net('M-34 -7Q-13 0 0 -5Q13 0 34 -7', 3 / Math.sqrt(k), vien)) : '') + nep('-8,-58 -14,-32 -18,-6|0,-56 0,-30 -2,-6|8,-58 14,-32 18,-6', n);
    } else {
      const d = K('-12,-108! 12,-108! 19,-101 16,-80 14,-64 24,-37! 8,-34 -8,-34 -24,-37! -14,-64 -16,-80 -19,-101');
      s += ong(`${7},-50 ${8 + b * .5},-28 ${8 + b},-10`, [[0, 8], [1, 5]], q, q2, w) + chanGiay(9 + b, -5, .6, b * .5, g, !!o.lat) + ong(`${-7},-50 ${-9 - b * .4},-28 ${-9 - b},-10`, [[0, 8], [1, 5]], q, q2, w) + chanGiay(-8 - b, -5, .6, -b * .3, g, !!o.lat)
        + khoi(d, ao, ao2, 4 / Math.sqrt(k), w, o.hoa) + (vien ? cat(d, net('M-26 -39Q-8 -36 0 -37Q8 -36 26 -39', 4 / Math.sqrt(k), vien)) : '') + nep('-7,-60 -12,-48 -14,-40|7,-60 12,-48 14,-40|0,-58 0,-48 0,-40', n);
    }
    s += ve('M-15.500 -68Q0 -64 15.500 -68V-60.500Q0 -56.500 -15.500 -60.500Z', o.dai || M.vg, w * .85);
    if (o.h !== 'lung') { const c = o.cheo || M.h0; s += net('M6 -108C3 -98 -4 -90 -16 -84', 3.600 + w) + net('M6 -108C3 -98 -4 -90 -16 -84', 3, c) + net('M-6 -108Q-4 -102 1 -97', 3.600 + w) + net('M-6 -108Q-4 -102 1 -97', 3, c); }
    s += o.giua || '';
    const T = (p, kt, lat) => { if (!p) return ['', '']; const e = doc(p), a = e[e.length - 1], c = e[e.length - 2], L = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, t = 9.500, bx = a[0] + (a[0] - c[0]) / L * t, by = a[1] + (a[1] - c[1]) / L * t, gg = kt && kt[0] != null ? kt[0] : Math.atan2(a[1] - c[1], a[0] - c[0]) / RAD; return [tayAo(p, tm[0], tm[1], { r: o.r || [8.500, 9, 8.500], vien: o.nep || vien, sw: w * .95 }), tay(bx - 2 * Math.cos(gg * RAD), by - 2 * Math.sin(gg * RAD), o.kt || .37, gg, (kt && kt[1]) || 'nam', lat).replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${f(v / Math.sqrt(k) * 10) / 10}"`)]; };
    const A = T(o.tT, o.kT, Math.abs((o.kT && o.kT[0]) || 180) > 90), B = T(o.tP, o.kP, o.kP && Math.abs(o.kP[0]) > 90);
    const D1 = dau(0, -131, o.kd || .38, { h: 'ba', ...(o.d || {}) , h: o.h || 'ba', lat: !!o.lat, goc: o.goc || 0 }), C1 = o.h === 'lung' ? ve('M-6 -118H6V-107Q0 -103 -6 -107Z', M.da2, w * .85) : co(0, -109, 5.500, 9).replace(/stroke-width="[\d.]+"/, `stroke-width="${f(w * 8.500) / 10}"`);
    s += o.tayTruocDau ? C1 + D1 + A[0] + B[0] + (o.cam || '') + A[1] + B[1] : A[0] + B[0] + (o.cam || '') + A[1] + B[1] + C1 + D1;
    return nhom(x, y, o.nga || 0, s + (o.them || ''), k);
  }
  // Bàn tay lớn thò ra từ mây, nắm vật dựng đứng ở (x,y); vat: chuỗi vẽ vật cầm, nằm giữa lòng tay và ngón
  const mayTay = (x, y, m = M.h0) => may(x - 8, y + 40, 104, m) + may(x + 14, y + 18, 96, m) + may(x - 2, y - 14, 76, m) + may(x + 2, y + 62, 90, m);
  function tayNam(x, y, vat, lat = false) {
    const g = (y0, x1, r) => ve(`M${26} ${y0 - r}H${x1}C${x1 - r * 1.300} ${y0 - r} ${x1 - r * 1.300} ${y0 + r} ${x1} ${y0 + r}H26Z`, M.da, 1.900) + net(`M${x1 - 3} ${y0 - r * .45}C${x1 - 7} ${y0 - r * .4} ${x1 - 7} ${y0 + r * .4} ${x1 - 3} ${y0 + r * .45}`, 1.100);
    const sau1 = mayTay(66, 6) + ve(K('100,-26! 100,34! 66,34 44,38 22,32 14,10 16,-16 28,-30 50,-28 70,-22'), M.da, 2) + ve(K('100,18 66,20 44,26 26,24 34,34 60,35 100,34!'), M.da2, 0), tr = g(-18, -12, 9) + g(-1, -15, 9) + g(16, -13, 8.500) + g(31, -9, 7) + ve(K('30,-32! 14,-40 -4,-44 -16,-42 -18,-34 -8,-29 8,-27 22,-22!'), M.da, 1.900) + net('M-14 -40C-18 -38 -17 -34 -12 -33', 1.100) + ve(K('26,-28 34,-12 34,8 28,34! 20,34 24,8 22,-14'), M.da, 0) + net('M34 -22C42 -14 44 6 40 22', 1.200)
      + ve('M70 -30H92V44H70Z', M.c1, 2) + ve('M64 -34H76V46H64Z', M.vg, 2) + may(76, 30, 80, M.h0) + may(84, 58, 70, M.h0);
    return nhom(x, y, 0, sau1, 1, lat) + vat + nhom(x, y, 0, tr, 1, lat);
  }
  // Bàn tay lớn ngửa ra từ mây, vật đặt trên lòng tay ở (x,y)
  function tayNgua(x, y, vat, lat = false) {
    const ng = (p, r) => ve(thuon(p, [[0, r], [.6, r * .92], [1, r * .6]], 14), M.da, 1.900);
    return nhom(x, y, 0, mayTay(70, 6) + ng('40,14 10,22 -20,20 -40,10', 8) + ng('40,10 6,16 -28,12 -50,0', 8.500) + ng('40,4 6,9 -30,3 -54,-10', 8.500) + ve(K('104,-20! 104,32! 70,32 44,30 22,22 14,8 20,-4 40,-12 70,-16'), M.da, 2) + ve(K('104,16 70,20 44,22 24,18 40,28 70,32 104,32!'), M.da2, 0) + net('M22 6C34 12 48 12 58 4', 1.300), 1, lat) + vat
      + nhom(x, y, 0, ve(K('56,-8! 44,-22 30,-32 16,-34 12,-27 22,-20 30,-8 40,2!'), M.da, 1.900) + net('M18 -33C14 -31 15 -27 19 -25', 1.100) + ve('M76 -22H98V42H76Z', M.c1, 2) + ve('M70 -26H82V44H70Z', M.vg, 2) + may(82, 28, 78, M.h0) + may(88, 58, 70, M.h0), 1, lat);
  }
  // Quả bí ngô
  const bi = (x, y, r) => nhom(x, y, 0, ve(`M0 ${f(-r * .8)}C${f(-r * .1)} ${f(-r * 1.200)} ${f(r * .1)} ${f(-r * 1.300)} ${f(r * .3)} ${f(-r * 1.300)}`, 'none', 4) + bau(-r * .6, 0, r * .55, r * .72, M.c4, 1.700) + bau(r * .6, 0, r * .55, r * .72, M.c1, 1.700) + bau(0, 0, r * .5, r * .82, M.c4, 1.700) + laNho(0, -r * .8, r * .9, 200));

  /* ================= 10. MUÔN LOÀI ================= */
  // Chó đứng hai chân sau, chồm lên về phía +x (lat: về -x); chân sau ở (x,y)
  function choChom(x, y, k = 1, m = M.h0, toi = M.h1, lat = false) {
    return nhom(x, y, 0, net('M-14 -22C-26 -26 -32 -38 -28 -48', 6.5) + net('M-14 -22C-26 -26 -32 -38 -28 -48', 3.2, m)
      + ve(thuon('-2,-22 6,-12 0,-2 8,-1', [[0, 6], [.6, 3.4], [1, 3]], 12), toi, 1.8)
      + khoi(K('-18,-12 -20,-26 -8,-38 6,-50 14,-64 26,-62 28,-48 22,-34 10,-22 2,-10 -8,-4'), m, toi, 3, 1.9)
      + ve(thuon('-10,-18 -2,-10 -10,-2 0,-1', [[0, 7.500], [.6, 3.6], [1, 3]], 12), m, 1.8)
      + ve(thuon('20,-50 34,-48 40,-40', [[0, 5], [1, 2.8]], 10), m, 1.8) + ve(thuon('22,-42 32,-36 36,-28', [[0, 4.600], [1, 2.6]], 10), m, 1.8)
      + ve(K('10,-66 12,-80 24,-84 34,-78 46,-78! 48,-72 40,-67 30,-62 20,-58'), m, 1.9) + ve(K('12,-80 4,-76 2,-64 10,-62 16,-72'), M.t1, 1.6)
      + tron(29, -76, 1.7, M.muc) + tron(47, -76, 2.2, M.muc) + net('M44 -71C40 -70 36 -69 34 -67', 1.2) + net('M38 -68C41 -64 40 -61 38 -60', 2.2, M.c1) + net('M13 -61C18 -56 24 -55 28 -57', 4.4) + net('M13 -61C18 -56 24 -55 28 -57', 2.2, M.c1), k, lat);
  }
  /* ---------- ngựa: gốc ở mặt đất dưới bụng, vai cao 112, đầu quay về +x ----------
   * dang: di | dung | phi | chom; bom: màu bờm; yen: [màu, màu viền] tấm phủ lưng */
  const CHAN_NGUA = {
    di: [[[44, -78], [43, -44], [36, -20], [30, -7]], [[-54, -86], [-40, -56], [-52, -32], [-44, -7]], [[56, -78], [82, -64], [76, -38], [68, -27]], [[-50, -82], [-52, -54], [-74, -34], [-78, -7]]],
    dung: [[[46, -78], [50, -44], [48, -20], [50, -7]], [[-54, -86], [-44, -56], [-62, -34], [-57, -7]], [[58, -76], [64, -44], [63, -20], [65, -7]], [[-44, -82], [-32, -54], [-46, -34], [-40, -7]]],
    phi: [[[50, -80], [86, -76], [112, -54], [126, -42]], [[-56, -86], [-72, -62], [-104, -54], [-126, -36]], [[56, -84], [92, -92], [112, -76], [108, -60]], [[-50, -80], [-58, -52], [-92, -40], [-108, -18]]],
    chom: [[[50, -80], [80, -74], [80, -48], [68, -44]], [[-56, -88], [-42, -58], [-70, -44], [-76, -18]], [[58, -86], [92, -92], [100, -68], [90, -62]], [[-46, -82], [-28, -54], [-54, -36], [-60, -10]]]
  };
  function ngua(x, y, k = 1, { dang = 'di', m = M.h0, toi = M.h1, bom = M.h1, yen = null, cuong = M.c1, lat = false, mong = M.h4, dau: dn = 0 } = {}) {
    const C = CHAN_NGUA[dang], w = 2 / k, gX = { phi: -5, chom: -30 }[dang] || 0;
    const ch = (p, sau) => thuon(p, sau ? [[0, 17], [.34, 10], [.6, 5.4], [.9, 4.2], [1, 4.8]] : [[0, 11], [.35, 7.200], [.6, 4.800], [.9, 4.2], [1, 4.800]], 18);
    const mg = p => { const a = p[2], b = p[3], g = Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD; return nhom(b[0], b[1], g - 90, ve('M-5.500 -4H5.500L8.500 6.500H-6.500Z', mong, w)); };
    // đầu và cổ có thể cúi hay ngẩng (dn: độ)
    const than = '26,-112 2,-104 -24,-106 -46,-109 -66,-97 -70,-76 -50,-62 -20,-58 16,-58 44,-60 64,-76 67,-92 ', coDau = [[72, -108, 0], [82, -124, 1], [92, -127, 0], [103, -117, 0], [115, -115, 0], [121, -123, 0], [116, -134, 0], [104, -152, 0], [95, -165, 1], [93, -182, 1], [82, -167, 1], [64, -157, 0], [44, -134, 0]];
    const R = ([a, b, g]) => { const u = dn * RAD, q = Math.min(1, Math.max(0, (-108 - b) / 24 + .25)); const px = 52, py = -104; const c = Math.cos(u * q), s = Math.sin(u * q); return [px + (a - px) * c - (b - py) * s, py + (a - px) * s + (b - py) * c, !!g]; };
    const P = coDau.map(R), T = (a, b) => { const r = R([a, b]); return `${f(r[0])} ${f(r[1])}`; }, pt = (a, b) => R([a, b]);
    const cth = K([...doc(than), ...P]);
    const bomS = [[86, -164], [74, -160], [62, -155], [52, -145], [44, -134], [37, -124]].map(([a, b], i) => { const o = pt(a, b); return ve(thuon([o, [o[0] - 13, o[1] + 6], [o[0] - 17, o[1] + 24]], [[0, 3], [.4, 7.500], [1, .4]], 8), bom, w * .8); }).join('');
    const mt = pt(100, -146), mui = pt(115, -125), day = pt(103, -123);
    let s = net('', 0) + ve(thuon('-64,-100 -90,-98 -98,-62 -88,-26', [[0, 4], [.45, 12], [1, .5]], 14), bom, w) + net('M-74 -98C-90 -88 -92 -60 -90 -40', w * .6)
      + [2, 3].map(i => mg(C[i]) + ve(ch(C[i], i === 3), toi, w)).join('')
      + mg(C[0]) + mg(C[1]) + hop([cth, ch(C[0], 0), ch(C[1], 1)], m, w)
      + cat(cth, ve('M-80 -70C-50 -52 10 -50 40 -56C60 -60 70 -84 72 -100L90 -40H-80Z', toi, 0))
      + ve(ch(C[0], 0), m, 0) + ve(ch(C[1], 1), m, 0)
      + nep('-40,-96 -30,-80 -34,-62|38,-98 32,-82 40,-66|64,-104 58,-92 62,-82', 1.100)
      + bomS + ve(thuon([pt(90, -166), pt(100, -160), pt(104, -148)], [[0, 3], [.5, 5], [1, .4]], 8), bom, w * .8)
      + `<g>${ve(`M${T(94, -147)}Q${T(100, -153)} ${T(105, -146)}Q${T(100, -141)} ${T(94, -147)}Z`, M.muc, 0)}${tron(mt[0] - 1, mt[1] - .8, 1.200, M.h0)}</g>` + tron(mui[0], mui[1], 1.700, M.muc) + net(`M${T(118, -118)}Q${T(110, -120)} ${T(107, -123)}M${T(90, -129)}Q${T(86, -140)} ${T(92, -148)}`, w * .6);
    if (yen) s += khoi(K('20,-111! 0,-105 -26,-107! -32,-84 -30,-60! 0,-56 26,-60! 24,-84'), yen[0], yen[2] || yen[0], 4, w) + net('M-26 -66C0 -61 10 -61 22 -66', w * 1.5, yen[1]);
    if (cuong) s += net(`M${T(112, -137)}L${T(104, -118)}M${T(92, -164)}Q${T(88, -146)} ${T(100, -127)}M${T(110, -133)}L${T(97, -159)}`, w * 2.100) + net(`M${T(112, -137)}L${T(104, -118)}M${T(92, -164)}Q${T(88, -146)} ${T(100, -127)}M${T(110, -133)}L${T(97, -159)}`, w * 1.100, cuong) + net(`M${f(day[0])} ${f(day[1])}Q50 -112 24 -122`, w * 1.900) + net(`M${f(day[0])} ${f(day[1])}Q50 -112 24 -122`, w * .9, cuong);
    return nhom(x, y, lat ? -gX : gX, s, k, lat);
  }
  // Người cưỡi, vẽ trong toạ độ ngựa: trả về chân (phía trước) và thân
  function nguoiCuoi({ ao = M.c1, ao2 = M.c2, giap = M.a2, giap2 = M.a1, vien = M.v, hoa: hs = '', giay = null } = {}) {
    const v = K('-22,-120! 18,-122! 34,-100 26,-78 8,-72 -14,-74 -34,-86 -32,-104');
    return ong('2,-112 30,-98 27,-70 24,-52', [[0, 14], [.45, 9.500], [1, 7]], giap, giap2) + (giap === M.a2 || giap === M.a1 ? net('M20 -90Q30 -84 38 -90M19 -78Q28 -73 36 -78M18 -66Q26 -62 33 -66', 1.200) : '') + chanGiay(25, -46, .8, 8, giay || giap2) + net('M12 -110L22 -36M22 -36H34', 1.700, M.v)
      + khoi(v, ao, ao2, 4, 1.900, hs.replace(/\bbb(\d+)/g, 'bb$1v')) + cat(v, net(v, 6, vien) + net(v, 1.900)) + nep('-14,-116 -22,-96 -26,-84|2,-116 2,-94 -2,-78|14,-116 22,-98 20,-84', 1.200)
      + khoi(K('-22,-112! -25,-140 -22,-166 -8,-177! 8,-177! 20,-167 22,-140 18,-112!'), ao, ao2, 5, 1.900, hs) + ve('M-23 -122C-8 -118 8 -118 19 -122V-113C8 -109 -8 -109 -23 -113Z', vien, 1.600);
  }

  /* ---------- cánh chim: gốc cánh ở (0,0), xoè về phía +x và lên trên ---------- */
  function canhLong(x, y, k, goc, m = M.c1, toi = M.c2, m2 = M.c3, lat = false) {
    const w = 1.7 / k, A = [[46, -60], [42, -54], [36, -46], [30, -36], [23, -26], [16, -16], [10, -6]], B = [[116, -84], [118, -58], [112, -33], [101, -11], [86, 7], [67, 19], [46, 24]];
    return nhom(x, y, goc, A.map((a, i) => ve(thuon([a, [(a[0] + B[i][0]) / 2 + 6, (a[1] + B[i][1]) / 2 - 9], B[i]], [[0, 7], [.6, 9.500], [1, 2]], 10), i % 2 ? toi : m, w)).reverse().join('')
      + A.map((a, i) => { const b = [a[0] + (B[i][0] - a[0]) * .5, a[1] + (B[i][1] - a[1]) * .5]; return ve(thuon([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 - 5], b], [[0, 6], [.6, 7.500], [1, 2.500]], 8), i % 2 ? m2 : M.h1, w); }).reverse().join('')
      + ve(K('-6,10 -4,-18 14,-48 38,-68 62,-72 66,-62 52,-50 36,-30 24,-8 10,12'), m, w) + net('M4 0q6 -8 12 -2M8 -14q6 -8 12 -1M16 -26q6 -8 12 -1M25 -38q7 -8 12 0M36 -49q7 -8 12 0M46 -60q8 -7 13 0M-1 -8q4 -8 9 -5M8 -28q4 -9 10 -6M20 -44q5 -9 12 -5', w * .75, m2), k, lat);
  }
  /* ---------- bốn sinh vật ở bốn góc lá Bánh Xe và lá Thế Giới ---------- */
  function dauSuTu(x, y, k = 1, m = M.vg, bom = M.vg2) {
    return nhom(x, y, 0, lap(13, i => `<g transform="rotate(${f(i * 27.7)})">${ve('M-9 -14C-13 -28 -4 -36 2 -40C6 -32 13 -24 9 -14Z', i % 2 ? bom : M.h3, 1.8)}</g>`)
      + bau(-15, -17, 6, 6.500, m, 1.700) + bau(15, -17, 6, 6.500, m, 1.700) + ve(K('0,-24 15,-19 20,-4 13,10 8,20 0,23 -8,20 -13,10 -20,-4 -15,-19'), m, 1.900)
      + ve('M-14 -7C-10 -12 -5 -10 -3.500 -5C-7 -3 -11 -4 -14 -7ZM14 -7C10 -12 5 -10 3.500 -5C7 -3 11 -4 14 -7Z', M.h0, 1.300) + tron(-7.500, -7, 1.900, M.muc) + tron(7.500, -7, 1.900, M.muc) + net('M-15 -12C-10 -16 -5 -14 -3 -10M15 -12C10 -16 5 -14 3 -10M-3 -8L-4 4M3 -8L4 4', 1.400)
      + ve('M-6 4H6C6 8 2 10 0 11C-2 10 -6 8 -6 4Z', M.t1, 1.200) + net('M0 11V14C-3 18 -8 17 -10 14M0 14C3 18 8 17 10 14M-8 9L-9 9M8 9L9 9', 1.500), k);
  }
  const dauBo = (x, y, k = 1, m = M.h3, sung = M.h0) => nhom(x, y, 0, ve('M-14 -16C-30 -14 -38 -24 -36 -38C-30 -28 -22 -28 -10 -26ZM14 -16C30 -14 38 -24 36 -38C30 -28 22 -28 10 -26Z', sung, 1.800) + ve('M-15 -12C-24 -16 -34 -12 -36 -4C-28 0 -20 -2 -14 -5ZM15 -12C24 -16 34 -12 36 -4C28 0 20 -2 14 -5Z', m, 1.700)
      + ve(K('0,-28 14,-24 17,-8 12,10 11,22 0,28 -11,22 -12,10 -17,-8 -14,-24'), m, 1.900) + ve(K('0,10 10,12 12,21 0,28 -12,21 -10,12'), M.h1, 1.500) + bau(-5, 18, 2, 2.600, M.muc) + bau(5, 18, 2, 2.600, M.muc) + net('M-5 24Q0 26 5 24', 1.200)
      + bau(-9, -7, 3.200, 2.600, M.h0, 1.200) + bau(9, -7, 3.200, 2.600, M.h0, 1.200) + tron(-8.600, -6.800, 1.600, M.muc) + tron(8.600, -6.800, 1.600, M.muc) + net('M-8 -27C-5 -20 -3 -18 0 -14C3 -18 5 -20 8 -27', 1.500), k);
  const dauDaiBang = (x, y, k = 1, m = M.h3, lat = false) => nhom(x, y, 0, ve(K('-26,28! -20,8 -22,-10 -10,-28 8,-30 20,-18 20,-6 12,2 14,14 24,28!'), m, 1.900) + ve('M18 -20C28 -22 38 -14 36 2C32 -4 26 -4 18 -4Z', M.vg, 1.800) + net('M19 -10C26 -11 32 -8 35 -3', 1.200) + tron(10, -14, 4.600, M.h0, 1.500) + tron(11, -14, 2.200, M.muc) + net('M3 -20C8 -22 14 -21 18 -17', 2.400) + net('M-14 -6L-8 2M-6 -10L-2 -2M-14 8L-6 14M-4 6L4 12M-12 20L-4 24M4 18L12 22', 1.500), k, lat);
  // Đầu cừu đực nhìn thẳng, sừng xoắn
  const dauCuu = (x, y, k = 1, m = M.a2, toi = M.a1) => nhom(x, y, 0, [-1, 1].map(s => `<g transform="scale(${s} 1)">${net('M8 -16C24 -28 38 -14 34 2C30 14 16 10 18 0C19 -5 25 -5 26 -1', 11)}${net('M8 -16C24 -28 38 -14 34 2C30 14 16 10 18 0C19 -5 25 -5 26 -1', 7, toi)}${net('M18 -25L20 -17M29 -19L26 -12M37 -8L30 -5M36 4L30 1', 1.200)}</g>`).join('') + ve(K('0,-22 11,-18 13,-4 8,12 6,20 0,23 -6,20 -8,12 -13,-4 -11,-18'), m, 1.900) + tron(-6.500, -4, 2.100, M.muc) + tron(6.500, -4, 2.100, M.muc) + net('M-10 -8L-3 -6M10 -8L3 -6M-3 15L0 18L3 15M0 18V21M-4 -20C-3 -14 3 -14 4 -20', 1.400), k);
  // Nhân sư ngồi, nhìn thẳng; gốc ở giữa hai chân trước
  function nhanSu(x, y, k, m, toi, { khan = M.b2, soc = M.vg, mat: mt = 'mo', da: d1, da2: d2, kiem1 = false } = {}) {
    return nhom(x, y, 0, net('M30 -6C46 -8 46 -30 36 -34', 7) + net('M30 -6C46 -8 46 -30 36 -34', 3.600, m)
      + khoi(K('-34,0! -40,-18 -30,-34 -24,-54 0,-68 24,-54 30,-34 40,-18 34,0!'), m, toi, 5, 2) + nep('-28,-30 -18,-20 -18,-4|28,-30 18,-20 18,-4', 1.400)
      + ve(K('-18,-46 -20,-18 -22,0! -4,0! -4,-20 -2,-40'), m, 1.900) + ve(K('18,-46 20,-18 22,0! 4,0! 4,-20 2,-40'), m, 1.900) + net('M-17 -1V-6M-12 -1V-6M-8 -1V-5M17 -1V-6M12 -1V-6M8 -1V-5', 1.200)
      + khoi(K('-22,-92 -24,-70 -30,-46! -12,-44! 0,-52 12,-44! 30,-46! 24,-70 22,-92 0,-110'), khan, khan, 0, 1.900) + net('M-23 -74L-14 -72M-25 -64L-14 -62M-28 -54L-14 -52M23 -74L14 -72M25 -64L14 -62M28 -54L14 -52M-18 -96C-10 -104 10 -104 18 -96', 2, soc)
      + dau(0, -78, .37, { h: 'thang', mat: mt, da: d1 || M.da, da2: d2 || M.da2, mieng: 'mim', ma: 0, mm: M.t0, mu: net('M-37 -30C-20 -42 20 -42 37 -30', 10) + net('M-37 -30C-20 -42 20 -42 37 -30', 6, soc) }), k);
  }
  // Rắn: thân là đường cong p, đầu ở cuối đường
  function ran(p, r = 5, m = M.k3, toi = M.k1) {
    const q = doc(p), n = q.length, s = mau(q, 40), a = s[39], g = Math.atan2(a[3], a[2]) / RAD, d = thuon(q, [[0, .4], [.25, r], [.9, r], [1, r * .8]], 40);
    let v = ''; for (let i = 5; i < 38; i += 3) v += `M${f(s[i][0] + s[i][3] * r * .7)} ${f(s[i][1] - s[i][2] * r * .7)}L${f(s[i][0] - s[i][3] * r * .7)} ${f(s[i][1] + s[i][2] * r * .7)}`;
    return ve(d, m, 1.800) + net(v, r * .38, toi) + nhom(a[0], a[1], g, net(`M${r * 2.4} 0h${r}l${f(r * .6)} ${f(-r * .5)}M${r * 3.4} 0l${f(r * .6)} ${f(r * .5)}`, 1.200, M.c1) + ve(`M${-r * .6} ${-r * .8}C${r * .6} ${f(-r * 1.500)} ${f(r * 2)} ${-r} ${f(r * 2.600)} 0C${f(r * 2)} ${r} ${f(r * .6)} ${f(r * 1.500)} ${f(-r * .6)} ${f(r * .8)}Z`, m, 1.700) + tron(r * 1.100, -r * .45, r * .26 + .5, M.vg, .8));
  }
  // Đầu lâu nhìn thẳng hơi chếch
  const dauLau = (x, y, k, goc = 0, lat = false) => nhom(x, y, goc, ve(K('-34,-22 -28,-50 0,-62 28,-50 36,-22 32,2 22,12 22,30 14,44 -6,44 -14,30 -16,14 -30,4'), M.h0, 1.900 / k) + ve(K('24,-50 34,-22 30,2 20,12 20,30 14,44 6,44 12,20 22,0 26,-24'), M.h1, 0)
      + ve(K('-18,-14 -8,-20 2,-12 0,2 -12,4 -20,-2'), M.muc, 0) + ve(K('12,-12 20,-19 29,-12 28,0 20,4 12,2'), M.muc, 0) + ve('M6 6L1 17H12Z', M.muc, 0) + net('M-8 28H18M-4 23V34M2 22V35M8 22V35M14 23V34', 1.500 / k * .8) + net('M-18 14C-12 18 -10 24 -12 30M-22 -36C-16 -44 -8 -48 0 -48', 1.100 / k), k, lat);
  // Chó hoặc sói ngồi ngửa đầu tru về phía +x; gốc ở chân
  function choTru(x, y, k, m, toi, soi = false, lat = false) {
    return nhom(x, y, 0, ve(soi ? thuon('-24,-8 -46,-10 -58,-30 -54,-48', [[0, 4], [.6, 9], [1, .5]], 12) : thuon('-24,-8 -44,-12 -52,-30 -44,-46', [[0, 4], [.6, 5], [1, 1]], 12), m, 1.800)
      + ve(K(soi ? '-10,-90 -24,-96! -10,-104! 0,-100' : '-10,-90 -24,-84 -26,-72 -16,-76 -4,-86'), toi, 1.700)
      + khoi(K('-26,0! -36,-16 -32,-38 -16,-58 -10,-76 -12,-92 -3,-103 8,-111 16,-127! 23,-131 27,-124 22,-110 20,-101! 28,-110! 33,-106 26,-94 18,-84 20,-62 16,-40 14,-14 24,-5 22,0!'), m, toi, 5, 2)
      + net('M18 -103L27 -124', 1.200) + ve('M20 -101L25 -114L31 -108Z', M.c1, 1) + net('M-2 -100L4 -106', 2.200) + tron(24, -128, 2.600, M.muc) + net('M-20 -2C-24 -14 -16 -26 -4 -24M4 -36C6 -20 4 -10 4 -2M8 0V-4M14 0V-4', 1.500)
      + (soi ? net('M12 -78L6 -72M16 -68L8 -62M15 -56L7 -50M-18 -50L-24 -42M-24 -36L-30 -28', 1.700, M.muc) : ve(K('-8,-52 2,-56 4,-44 -6,-40'), toi, 0)), k, lat);
  }
  // Tôm hùm bò lên, nhìn từ trên
  const tomHum = (x, y, k, m = M.c1, toi = M.c2) => nhom(x, y, 0, net('M-5 -26C-12 -44 -30 -52 -40 -46M5 -26C12 -44 30 -52 40 -46', 1.800) + net('M-9 -8L-24 -14L-28 -4M-9 0L-26 0L-28 10M-9 8L-22 14L-22 24M9 -8L24 -14L28 -4M9 0L26 0L28 10M9 8L22 14L22 24', 3.800) + net('M-9 -8L-24 -14L-28 -4M-9 0L-26 0L-28 10M-9 8L-22 14L-22 24M9 -8L24 -14L28 -4M9 0L26 0L28 10M9 8L22 14L22 24', 1.700, m)
      + [-1, 1].map(s => `<g transform="scale(${s} 1)">${ve(thuon('8,-14 20,-24 20,-34', [[0, 4], [1, 4]], 8), m, 1.700)}${ve(K('14,-34 10,-48 18,-60! 20,-48 24,-46! 30,-58! 32,-44 28,-34 20,-30'), m, 1.800)}</g>`).join('')
      + ve('M-12 40C-22 46 -20 56 -12 58L0 50L12 58C20 56 22 46 12 40Z', toi, 1.700) + [36, 28, 20, 12].map((a, i) => bau(0, a, 9 + i * 1.500, 6, i % 2 ? m : toi, 1.700)).join('') + ve(K('0,-30 9,-20 13,0 10,12 0,15 -10,12 -13,0 -9,-20'), m, 1.900) + tron(-5, -21, 2.200, M.h0, 1.300) + tron(5, -21, 2.200, M.h0, 1.300) + net('M0 -14V10M-8 -2Q0 4 8 -2', 1.200), k);

  // Kỳ nhông: đầu về +x, dài chừng 60
  const kyNhong = (x, y, k = 1, goc = 0, m = M.c1, toi = M.c2, sw = 1.600) => nhom(x, y, goc, net('M-8 -3L-14 -13L-20 -13M-8 4L-14 14L-8 17M12 -4L18 -13L25 -12M12 4L16 14L24 14', 4.600 / Math.sqrt(k)) + net('M-8 -3L-14 -13L-20 -13M-8 4L-14 14L-8 17M12 -4L18 -13L25 -12M12 4L16 14L24 14', 2.200, m)
    + ve(thuon('-34,-14 -44,-2 -30,8 -14,2 4,-2 18,0 28,0', [[0, .4], [.35, 3], [.6, 6], [.8, 6], [.9, 4.600], [1, 5.500]], 26), m, sw / Math.sqrt(k)) + net('M-12 1h.1M-4 -1h.1M4 -2h.1M12 -1h.1', 2.600, M.vg) + tron(29, -2.500, 1.500, M.vg, .8), k);
  // Cá: đầu về +x, dài chừng 50
  const ca = (x, y, k = 1, goc = 0, m = M.b3, toi = M.b2, vay = M.c3, lat = false) => nhom(x, y, goc, ve('M-14 0C-22 -4 -28 -12 -32 -14C-30 -6 -30 6 -32 14C-28 12 -22 4 -14 0Z', vay, 1.500 / k) + ve('M-4 -9C0 -18 10 -18 14 -14L10 -7ZM-2 9C2 16 8 16 12 13L8 7Z', vay, 1.400 / k) + khoi(K('-18,0 -6,-10 10,-10 24,0! 10,10 -6,10'), m, toi, 3, 1.700 / k) + net('M12 -8Q6 0 12 8M4 -6Q0 -2 4 1M4 1Q0 4 4 7M-3 -6Q-7 -2 -3 1M-3 1Q-7 4 -3 7', 1.100 / k) + tron(17, -2.500, 2.300, M.h0, 1.100 / k) + tron(17.500, -2.500, 1, M.muc), k, lat);
  // Bướm
  const buom = (x, y, k = 1, goc = 0, m = M.vg, m2 = M.c1) => nhom(x, y, goc, [-1, 1].map(s => `<g transform="scale(${s} 1)">${ve('M1 -2C8 -16 20 -18 22 -10C23 -3 12 2 1 1Z', m, 1.400 / k)}${ve('M1 1C10 2 16 8 13 14C9 18 3 10 1 4Z', m2, 1.400 / k)}${tron(15, -9, 2.600, m2)}</g>`).join('') + ve('M0 -7C2 -5 2 8 0 12C-2 8 -2 -5 0 -7Z', M.t1, 1 / k) + net('M0 -7Q-3 -13 -7 -14M0 -7Q3 -13 7 -14', 1 / k), k);
  // Chim bay xa
  const chimXa = (x, y, k = 1, m = M.muc) => net(`M${f(x - 9 * k)} ${f(y - 3 * k)}Q${f(x - 4 * k)} ${f(y - 6 * k)} ${x} ${y}Q${f(x + 4 * k)} ${f(y - 6 * k)} ${f(x + 9 * k)} ${f(y - 3 * k)}`, 1.700, m);
  // Mèo đen ngồi nhìn thẳng
  const meo = (x, y, k = 1) => nhom(x, y, 0, net('M14 -4C28 -4 30 -20 24 -28', 6) + net('M14 -4C28 -4 30 -20 24 -28', 3.600, M.t1) + khoi(K('-15,0! -17,-14 -11,-30 0,-36 11,-30 17,-14 15,0!'), M.t1, M.t0, 3, 1.700) + net('M-5 0V-14M5 0V-14', 1.100, M.h3) + ve(K('-13,-40 -14,-60! -6,-52 0,-53 6,-52 14,-60! 13,-40 7,-31 0,-29 -7,-31'), M.t1, 1.800) + bau(-5.500, -43, 3, 3.600, M.vg, 1) + bau(5.500, -43, 3, 3.600, M.vg, 1) + bau(-5.500, -43, .9, 3, M.muc) + bau(5.500, -43, .9, 3, M.muc) + ve('M-1.800 -38H1.800L0 -36Z', M.p3, 0) + net('M-8 -36L-18 -38M-8 -34L-17 -33M8 -36L18 -38M8 -34L17 -33', .8, M.h1), k);
  // Thỏ ngồi, quay mặt về +x
  const tho = (x, y, k = 1, m = M.h1, toi = M.h2, lat = false) => nhom(x, y, 0, tron(-22, -9, 5.500, M.h0, 1.600) + ve(K('6,-32 0,-50 4,-58 10,-48 13,-34'), toi, 1.600) + khoi(K('-20,0! -24,-14 -12,-26 4,-24 14,-14 16,0!'), m, toi, 3, 1.800) + ve(K('12,-32 12,-52 18,-58 20,-46 18,-32'), m, 1.600) + ve(K('4,-22 6,-34 16,-37 26,-30 28,-22 20,-16 8,-15'), m, 1.800) + tron(19, -27, 1.900, M.muc) + tron(27.500, -24, 1.500, M.c1) + net('M-14 0C-18 -10 -10 -18 -2 -14M10 0h8', 1.300), k, lat);
  // Đầu dê có râu, nhìn thẳng
  const dauDe = (x, y, k = 1, m = M.a2) => nhom(x, y, 0, ve('M-8 -18C-14 -34 -22 -42 -34 -44C-28 -36 -24 -22 -16 -14ZM8 -18C14 -34 22 -42 34 -44C28 -36 24 -22 16 -14Z', M.h1, 1.700) + net('M-24 -38L-18 -32M-18 -28L-12 -24M24 -38L18 -32M18 -28L12 -24', 1) + ve('M-12 -10C-22 -12 -28 -8 -30 -2C-22 0 -16 -2 -11 -4ZM12 -10C22 -12 28 -8 30 -2C22 0 16 -2 11 -4Z', m, 1.600) + ve('M-5 18L0 38L5 18Z', M.h0, 1.600) + ve(K('0,-22 12,-17 12,-2 7,12 6,20 0,24 -6,20 -7,12 -12,-2 -12,-17'), m, 1.800) + tron(-6, -4, 2, M.muc) + tron(6, -4, 2, M.muc) + net('M-3 14L0 17L3 14M0 17V21', 1.300), k);
  // Ốc sên bò về +x
  const ocSen = (x, y, k = 1, lat = false) => nhom(x, y, 0, ve('M-20 0C-12 -6 6 -6 12 -8C14 -14 18 -18 22 -16C26 -14 26 -6 20 -1C16 1 -16 2 -20 0Z', M.h2, 1.600) + net('M20 -16L18 -23M23 -15L26 -21', 1.300) + tron(-2, -12, 11, M.vg, 1.700) + net('M-2 -12C2 -16 6 -10 0 -7C-8 -6 -10 -16 -2 -19C6 -20 9 -12 7 -6', 1.300, M.h4), k, lat);
  // Kim tự tháp
  const kimTu = (x, y, w, m = M.h2, toi = M.h3) => ve(`M${x - w} ${y}L${x} ${f(y - w * 1.05)}L${x + w} ${y}Z`, m, 0) + ve(`M${x} ${f(y - w * 1.05)}L${f(x + w * .22)} ${y}H${x + w}Z`, toi, 0) + net(`M${x - w} ${y}L${x} ${f(y - w * 1.05)}L${x + w} ${y}Z`, 1.700) + net(`M${f(x - w * .6)} ${f(y - w * .3)}h${f(w * .3)}M${f(x - w * .3)} ${f(y - w * .6)}h${f(w * .2)}M${f(x - w * .3)} ${f(y - w * .14)}h${f(w * .3)}`, 1, M.h4);

  /* ================= 11. HAI MƯƠI HAI LÁ ẨN CHÍNH ================= */
  const VE = {};
  const chu = (x, y, d, k, m) => nhom(x, y, 0, `<path d="${d}" fill="${m}" fill-rule="evenodd"/>`, k); // chữ cái vẽ bằng nét
  const CHU = { B: 'M0 0H10C16 0 17 8 12 9.500C18 11 17 20 10 20H0ZM4 3.500V8H9C12 8 12 3.500 9 3.500ZM4 11.500V16.500H9.500C13 16.500 13 11.500 9.500 11.500Z', J: 'M8 0H12V14C12 22 0 22 0 14H4C4 17.500 8 17.500 8 14Z', T: 'M0 0H14V3.500H9V20H5V3.500H0Z', O: 'M7.500 0C17.500 0 17.500 20 7.500 20C-2.500 20 -2.500 0 7.500 0ZM7.500 3.500C2.500 3.500 2.500 16.500 7.500 16.500C12.500 16.500 12.500 3.500 7.500 3.500Z', R: 'M0 0H9C16 0 16 11 10 12L15.500 20H11L6.500 12.500H4V20H0ZM4 3.500V9H8.500C11.500 9 11.500 3.500 8.500 3.500Z', A: 'M6 0H10L16 20H12L10.700 15.500H5.300L4 20H0ZM8 5L6.200 12.200H9.800Z' };

  // 0. Kẻ Khờ
  VE['chinh-00'] = () => {
    const ao = K('128,166! 158,162! 176,176 182,214 178,244 186,276 196,306! 172,300 150,310 126,302 98,312! 106,276 116,246 112,214 112,184');
    const inHoa = [[128, 192], [160, 196], [142, 226], [172, 234], [120, 262], [150, 268], [180, 286], [112, 296], [138, 298]].map(([a, b], i) => hoa(a, b, 9.500, i % 2 ? M.c3 : M.h0, M.c1, i * 20)).join('');
    return nenPhang(M.vg) + tia(232, 92, 22, '#f8d987', 460, .06) + tron(232, 92, 36, M.h0, 2) + tron(232, 92, 28, 'none', 1.1, M.c3)
      + nui(36, 400, 90, 130, M.b3, M.b2, { tuyet: M.h0 }) + nui(118, 410, 84, 96, M.b2, M.b1, { tuyet: M.h0, lech: 10 }) + nui(270, 402, 92, 128, M.b3, M.b2, { tuyet: M.h0, lech: -14 })
      + nui(200, 420, 80, 74, M.b2, M.b1, { tuyet: M.h0 })
      + doi('-10,388 40,380 96,386 150,380', M.k3) + may(8, 372, 88, M.h0, { lat: true })
      // vách đá
      + khoi(K('54,392! 92,384 160,388 230,382 310,390! 310,470! 88,470! 98,440 82,422 92,406'), M.h3, M.h4, 9, 2.2) + net('M100 410L116 412M94 428L112 432L118 444M140 404L160 408M170 424L200 420M214 440L236 436M240 406L262 410', 1.4) + bui(262, 388, 22, M.k3) + bui(120, 390, 14, M.k3, 3)
      // tay sau cầm hoa hồng trắng
      + tayAo('122,182 92,196 70,216', M.c1, M.c2, { r: [12, 13, 16], lot: M.h0 }) + tay(62, 218, .44, 150, 'nam', true) + net('M50 238C52 228 48 214 44 200', 3.4) + net('M50 238C52 228 48 214 44 200', 1.500, M.k3) + laNho(47, 214, 12, -150) + hong(42, 192, 12, M.h0, M.h1)
      // chân
      + ong('162,296 172,336 190,362', [[0, 13], [1, 8]], M.h0, M.h1) + chanGiay(192, 372, .95, 24, M.c3, true) + ve('M184 352L204 360L198 372L179 364Z', M.c3, 1.800)
      + ong('128,298 112,338 104,372', [[0, 13], [1, 8]], M.h0, M.h1) + ve('M95 356L114 360L112 378L94 376Z', M.c3, 1.800) + chanGiay(105, 380, .95, 0, M.c3, true)
      // gậy và túi thêu qua vai
      + khoi(K('238,122! 228,134 212,142 206,162 218,178 240,180 256,168 256,146 246,134'), M.c1, M.c2, 5, 2) + net('M226 134C234 140 244 140 250 136', 5) + net('M226 134C234 140 244 140 250 136', 2.6, M.vg) + sao(232, 160, 9, M.vg, 1.200, 8, .5) + net('M210 170C224 164 244 166 254 158', 1.800, M.vg)
      + khoi(ao, M.k1, M.k0, 6, 2.1, inHoa) + net('M98 312C120 300 126 302 150 310C172 300 180 302 196 306', 5) + net('M98 311C120 299 126 301 150 309C172 299 180 301 196 305', 2.4, M.c1)
      + nep('130,250 122,280 114,304|150,252 150,282 150,304|168,250 178,280 184,300', 1.400) + ve('M115 240C134 250 160 250 179 240L179 251C160 260 134 260 114 251Z', M.vg, 1.800)
      + tayAo('168,182 178,214 146,232', M.c1, M.c2, { r: [12, 13, 14], lot: M.h0 }) + net('M122 252L244 128', 7.500) + net('M122 252L244 128', 4, M.h2) + tay(146, 229, .46, 190, 'nam', true)
      + co(142, 164, 8.500, 12)
      + dau(140, 134, .47, { h: 'ngang', lat: true, goc: -26, toc: 'ngan', mieng: 'cuoi', mat: 'len', mu: ve('M-38 -26C-44 -58 -26 -84 6 -82C28 -80 38 -62 34 -44C14 -50 -14 -46 -38 -26Z', M.c1, 4) + net('M-38 -30C-14 -52 14 -56 34 -48', 3, M.vg) + ve('M-14 -74C-34 -96 -66 -104 -84 -92C-66 -90 -50 -80 -34 -60Z', M.h0, 3.600) + net('M-26 -68C-44 -86 -62 -94 -78 -92', 2) + ve('M-24 0L-34 26L-24 40L-18 20Z', M.c1, 3) })
      + choChom(228, 384, .82, M.h0, M.h1, true);
  };

  // I. Nhà Ảo Thuật
  VE['chinh-01'] = () => nenPhang(M.vg) + tia(150, 130, 24, '#f8d987', 460, .06)
    // giàn hoa hồng trên cao
    + net('M16 110C34 70 74 66 112 48M284 110C266 70 226 66 188 48', 6) + net('M16 110C34 70 74 66 112 48M284 110C266 70 226 66 188 48', 3, M.k2)
    + [[28, 92, 50], [46, 76, 80], [72, 66, 60], [90, 58, 100], [272, 92, 130], [254, 76, 100], [228, 66, 120], [210, 58, 80], [22, 104, 20], [278, 104, 160]].map(([a, b, g]) => laNho(a, b, 19, g)).join('')
    + hong(36, 78, 14) + hong(62, 62, 13, M.c1, M.c2, 20) + hong(92, 54, 11, M.c1, M.c2, 40) + hong(264, 78, 14) + hong(238, 62, 13, M.c1, M.c2, 20) + hong(208, 54, 11, M.c1, M.c2, 40) + hong(24, 104, 10, M.c1, M.c2, 9) + hong(276, 104, 10, M.c1, M.c2, 9)
    // áo choàng đỏ
    + khoi(K('130,150 104,166 92,220 78,300 58,400! 242,400! 222,300 208,220 196,166 170,150'), M.c1, M.c2, 7, 2.200) + nep('104,190 94,280 78,390|196,190 206,280 222,390', 1.700)
    // tay trái chỉ đất
    + tayAo('184,166 214,198 222,238', M.c1, M.c2, { r: [15, 17, 20], vien: M.v, lot: M.h0 }) + tay(224, 256, .5, 86, 'chi')
    + aoDung(150, 154, { vai: 34, eo: 24, gau: 44, cao: 200, m: M.h0, toi: M.h1, nepSo: 5, tEo: .42 })
    + net('M133 146C138 168 146 182 150 190C154 182 162 168 167 146', 7) + net('M133 146C138 168 146 182 150 190C154 182 162 168 167 146', 3.800, M.v)
    // thắt lưng rắn cắn đuôi
    + net('M124 236C138 246 162 246 176 236', 9) + net('M124 236C138 246 162 246 176 236', 5.400, M.k3) + net('M130 239L132 244M137 241L139 246M144 243L145 248M160 243L161 247M168 240L170 245', 1.200) + ve(K('148,240! 156,234 166,237 168,243 160,248 150,247'), M.k3, 1.700) + tron(161, 240, 1.500, M.muc)
    // tay phải giơ đũa
    + tayAo('118,166 88,170 78,132', M.c1, M.c2, { r: [15, 18, 20], vien: M.v, lot: M.h0 }) + net('M84 122L66 68', 8) + net('M84 122L66 68', 4.600, M.h0) + tron(65.500, 66, 4.500, M.v, 1.600) + tron(84.500, 123, 4, M.v, 1.600) + tay(80, 116, .5, -96, 'nam', true)
    + co(150, 152, 9, 16) + dau(150, 118, .46, { h: 'thang', toc: 'ngan', mat: 'mo', mieng: 'cuoi', mu: net('M-39 -26C-20 -40 20 -40 39 -26', 9) + net('M-39 -26C-20 -40 20 -40 39 -26', 5, M.h0) }) + voCuc(150, 68, .92)
    // bàn
    + ve('M46 318H254L262 340H38Z', M.h2, 2.100) + ve('M38 340H262V352H38Z', M.h3, 2.100) + khoi('M52 352H248V452H52Z', M.t2, M.t0, 9, 2) + net('M70 366H230V440H70Z', 1.600, M.v) + [100, 150, 200].map(x => sen(x, 420, 26, { m: M.v, m2: M.h1, ngon: M.c3 })).join('') + net('M60 326H236M52 334H246', 1, M.h3)
    // bốn món trên bàn
    + coc(88, 334, .84) + gay(116, 338, 182, 322, 3.600, [[.9, 1, 9], [.76, -1, 9]]) + kiem(196, 341, 74, 62, .62) + tien(226, 318, 15) 
    // vườn trước bàn
    + bui(30, 456, 40, M.k2) + bui(272, 456, 40, M.k2) + bui(84, 460, 30, M.k2) + bui(216, 460, 30, M.k2)
    + net('M44 456C44 430 40 414 36 400M256 456C256 430 260 414 264 400', 3.600) + net('M44 456C44 430 40 414 36 400M256 456C256 430 260 414 264 400', 1.600, M.k3) + loaKen(36, 408, 13, -100) + loaKen(264, 408, 13, -80) + hong(58, 424, 13) + hong(242, 424, 13) + hong(26, 438, 11, M.c1, M.c2, 30) + hong(274, 438, 11, M.c1, M.c2, 30) + loaKen(82, 440, 11, -70) + loaKen(218, 440, 11, -110);

  // II. Nữ Tư Tế
  VE['chinh-02'] = () => {
    const man = 'M70 70H230V330H70Z';
    return nenPhang(M.b1) + nuoc(300, 340, M.b3, M.h0, { n: 3 })
      + ve(man, M.h1, 2) + cat(man, [[92, 120], [150, 104], [208, 120], [92, 196], [208, 196], [92, 272], [208, 272]].map(([a, b], i) => laNho(a, b + 18, 24, 30, M.k3) + laNho(a, b + 18, 24, 150, M.k3) + laNho(a, b + 20, 22, 90, M.k3) + luu(a, b, 13, i % 2 ? 8 : -8)).join('')) + net('M70 70H230', 5) + net('M70 70H230', 2.400, M.v) + net('M70 74q20 12 40 0t40 0t40 0t40 0', 1.500)
      + cot(46, 408, 36, 330, M.t1, M.t0, M.h0) + cot(254, 408, 36, 330, M.h0, M.h2, M.h1) + chu(38, 196, CHU.B, 1.050, M.h0) + chu(248, 196, CHU.J, 1.050, M.t0)
      + sen(46, 90, 28, { m: M.t2, m2: M.t1, ngon: M.v }) + sen(254, 90, 28, { m: M.h1, m2: M.h0, ngon: M.v })
      + ve('M10 408H290V460H10Z', M.b3, 2) + net('M10 424H290M80 408L66 460M150 424V460M220 408L234 460', 1.200, M.b1)
      + ve('M88 344H212V414H88Z', M.h2, 2) + ve('M88 344H212V356H88Z', M.h1, 1.800)
      + choangNgoi(150, 318, 1.020, M.b2, M.b1, M.h0) + khanTrum(150, 178, .55, M.h0, M.h1, 118, 78)
      + ngoiThang(150, 318, 1.020, { ao: M.b3, ao2: M.b2, than: M.b4, than2: M.b3, vien: M.h0, dai: M.b1 })
      + liem(150, 424, 34, M.vg, -90)
      // cuộn giấy khuất nửa trong áo
      + ve('M120 306H176V332H120Z', M.h0, 1.800) + bau(120, 319, 5, 13, M.h1, 1.700) + net('M120 311C123 314 123 324 120 326', 1.100) + chu(130, 312, CHU.T, .66, M.c2) + chu(141, 312, CHU.O, .66, M.c2) + chu(153, 312, CHU.R, .66, M.c2) + chu(165, 312, CHU.A, .66, M.c2)
      + ve(K('174,298! 200,300 210,332 194,354 176,342! 182,320'), M.b2, 1.900) + nep('182,306 190,326 182,346', 1.400)
      + tayAo('184,236 206,280 190,312', M.b2, M.b1, { r: [14, 17, 16], vien: M.h0 }) + tay(184, 320, .46, 176, 'nam', true)
      + tayAo('116,236 94,280 104,306', M.b2, M.b1, { r: [14, 17, 16], vien: M.h0 }) + tay(108, 316, .46, 24, 'nam')
      // thập giá trên ngực
      + ve('M146 244H154V252H162V260H154V270H146V260H138V252H146Z', M.vg, 1.600)
      + co(150, 218, 9.500, 18) + dau(150, 176, .55, { h: 'thang', toc: 're', mat: 'mo', mieng: 'mim', mu: ve('M-44 14C-52 -34 -34 -76 0 -76C34 -76 52 -34 44 14C40 -16 32 -40 0 -44C-32 -40 -40 -16 -44 14Z', M.h0, 4) + net('M-40 -30C-20 -52 20 -52 40 -30', 9) + net('M-40 -30C-20 -52 20 -52 40 -30', 5, M.vg) + ve('M-20 -62C-46 -72 -52 -104 -36 -122C-36 -104 -28 -90 -10 -84ZM20 -62C46 -72 52 -104 36 -122C36 -104 28 -90 10 -84Z', M.a2, 3.600) + tron(0, -88, 19, M.h0, 3.800) + tron(-5, -92, 8, '#fff') });
  };

  // III. Hoàng Hậu
  VE['chinh-03'] = () => {
    const inHoa = [[-34, 20], [0, 36], [34, 20], [-46, 62], [-18, 70], [18, 70], [46, 62], [-14, 4], [16, 4]].map(([a, b], i) => luu(a, b, 5.500, i * 9)).join('');
    return nenPhang(M.vg) + tia(150, 150, 22, '#f8d987', 460, .06)
      + [30, 58, 84, 216, 242, 270].map((x, i) => cayTan(x, 262, 116 + (i * 37) % 30, i % 2 ? M.k3 : M.k4, i % 2 ? M.k2 : M.k3)).join('')
      + doi('-10,262 60,248 150,256 240,246 310,262', M.k3) 
      // thác nước
      + ve(K('232,256! 262,250! 268,290 288,330 300,380! 226,380! 240,330 236,290'), M.b4, 1.900) + net('M242 262C246 300 240 340 236 376M252 260C258 300 262 340 266 376M260 262C268 300 280 330 288 366', 1.500, M.b2)
      + doi('-10,360 60,340 150,348 230,356 310,366', M.k2)
      // ghế nệm
      + khoi(K('66,236 78,196 110,184 190,184 222,196 234,236 236,330 230,372! 70,372! 64,330'), M.c1, M.c2, 8, 2.200) + net('M84 222C88 206 100 198 116 196H184C200 198 212 206 216 222', 2, M.v) + khoi(K('54,300 66,288 96,290 104,306 98,322 66,324'), M.c4, M.c1, 4, 2) + khoi(K('246,300 234,288 204,290 196,306 202,322 234,324'), M.c4, M.c1, 4, 2)
      + ngoiThang(150, 308, 1.080, { ao: M.h0, ao2: M.h1, vien: M.c1, dai: M.c1, hoa: inHoa })
      // tay cầm vương trượng gắn quả cầu
      + tayAo('186,220 214,250 210,284', M.h0, M.h1, { r: [15, 17, 17], vien: M.c1 }) + tay(208, 292, .46, 120, 'buong', true)
      + net('M92 296L92 168', 7) + net('M92 296L92 168', 3.600, M.vg) + tron(92, 160, 13, M.k3, 2) + net('M79 160H105M92 147V173', 2.600, M.vg) + net('M79 160A13 13 0 0 0 105 160', 1.600) + tron(92, 144, 3.500, M.vg, 1.500)
      + tayAo('114,220 92,256 86,236', M.h0, M.h1, { r: [15, 17, 16], vien: M.c1 }) + tay(88, 230, .46, -60, 'nam')
      + net('M130 220C138 230 162 230 170 220', 5.400) + net('M130 220C138 230 162 230 170 220', 2.800, M.h0)
      + co(150, 206, 9.500, 18) + tocSau(150, 164, .55, M.t1, 62, 52, M.h3) + dau(150, 164, .56, { h: 'thang', toc: 're', mt: M.t1, lop: M.h3, mat: 'mo', mieng: 'cuoi', mu: ve('M-36 -44C-18 -54 18 -54 36 -44L34 -58C18 -66 -18 -66 -34 -58Z', M.k3, 3.400) + net('M-26 -56C-24 -48 -24 -48 -22 -48M-8 -61L-7 -51M8 -61L7 -51M26 -56L22 -48', 2) })
      + lap(12, i => { const g = (-172 + i * 14.900) * RAD; return sao(150 + 43 * Math.cos(g), 152 + 39 * Math.sin(g), 6, M.h0, 1.200); })
      // khiên trái tim dấu sao Kim
      + khoi('M56 352C38 336 30 324 34 312C38 300 52 302 56 312C60 302 74 300 78 312C82 324 74 336 56 352Z', M.a2, M.a1, 4, 2.100) + tron(56, 319, 6.500, 'none', 2.400, M.c2) + net('M56 325.500V340M50 333H62', 2.400, M.c2)
      // lúa chín
      + lap(13, i => lua(14 + i * 23, 464, 74 + (i * 29) % 26, (i % 2 ? 1 : -1) * 13));
  };

  // IV. Hoàng Đế
  VE['chinh-04'] = () => nenPhang(M.c4) + tia(150, 160, 22, '#f0864e', 460, .06)
    + nui(40, 420, 80, 230, M.h3, M.h4) + nui(262, 420, 84, 250, M.h3, M.h4, { lech: 8 }) + nui(120, 430, 70, 150, M.h4, M.t1, { lech: -10 }) + nui(206, 430, 66, 140, M.h4, M.t1)
    + ve('M0 404H300V460H0Z', M.h2, 2) + net('M10 418H80M210 416H290M30 434H110M190 436H280', 1.300, M.h4)
    // ngai đá đầu cừu
    + khoi('M72 424V150C72 138 84 132 96 132H204C216 132 228 138 228 150V424Z', M.a2, M.a1, 9, 2.200) + net('M88 300V158C88 152 94 148 100 148H200C206 148 212 152 212 158V300', 1.700)
    + dauCuu(82, 134, .95) + dauCuu(218, 134, .95)
    + khoi('M50 312H102V432H50Z', M.a2, M.a1, 6, 2.200) + khoi('M198 312H250V432H198Z', M.a2, M.a1, 6, 2.200) + dauCuu(76, 326, .92) + dauCuu(224, 326, .92)
    + choangNgoi(150, 304, 1.040, M.c2, M.p0, M.v)
    // chân mang giáp
    + ong('134,300 126,350 128,408', [[0, 15], [1, 10]], M.a2, M.a1) + ong('166,300 174,350 172,408', [[0, 15], [1, 10]], M.a2, M.a1) + net('M114 356Q126 364 138 356M117 372Q128 380 139 372M118 390Q128 396 138 390M162 356Q174 364 186 356M161 372Q172 380 183 372M162 390Q172 396 182 390', 1.500) + chanGiay(122, 414, .95, 0, M.a1, true) + chanGiay(178, 414, .95, 0, M.a1)
    + khoi(K('126,276! 108,284 96,300 98,322 104,352! 128,344 150,356 172,344 196,352! 202,322 204,300 192,284 174,276!'), M.c1, M.c2, 6, 2.100) + net('M104 350C128 341 150 353 150 353C172 341 176 343 196 350', 3, M.v) + nep('112,298 108,322 112,340|130,306 150,322 170,306|188,298 192,322 188,340|134,320 150,336 166,320', 1.500)
    + khoi(K('112,220 134,204! 166,204! 188,220 184,248 176,280! 124,280! 116,248'), M.c1, M.c2, 5, 2.100) + ve('M124 268C140 273 160 273 176 268V280C160 285 140 285 124 280Z', M.vg, 1.800)
    + net('M150 214V266', 1.500, M.v)
    // tay phải: vương trượng chữ thập có quai
    + tayAo('118,222 86,254 78,276', M.c1, M.c2, { r: [15, 17, 15], vien: M.v }) + net('M66 306V214', 8) + net('M66 306V214', 4.400, M.vg) + net('M54 214H78', 8) + net('M54 214H78', 4.400, M.vg) + net('M66 212C52 196 56 180 66 180C76 180 80 196 66 212Z', 8) + net('M66 212C52 196 56 180 66 180C76 180 80 196 66 212Z', 4.400, M.vg) + tay(80, 284, .46, 178, 'nam', true)
    // tay trái: quả cầu
    + tayAo('182,222 214,252 218,272', M.c1, M.c2, { r: [15, 17, 15], vien: M.v }) + tron(230, 270, 14, M.vg, 2) + net('M216 270H244M230 256V284', 1.500, M.vg2) + net('M230 256V250M226 250H234', 3) + tay(214, 288, .48, -24, 'ngua')
    + co(150, 208, 10, 16) + dau(150, 164, .56, { h: 'thang', mat: 'mo', may: 'nghiem', mm: M.a3, rau: 'dai', mr: M.h0, toc: 're', mt: M.a3, lop: M.a1, mieng: 'mim', mu: vuongMien(M.vg, M.c2) });

  // V. Giáo Hoàng
  VE['chinh-05'] = () => {
    const thay = (x, m, toi, hoaA, lat) => nhom(x, 452, 0, khoi(K('-40,10! -44,-30 -34,-66 -16,-82 0,-86 16,-82 34,-66 44,-30 40,10!'), m, toi, 6, 2.100, hoaA) + net('M-26 -76L4 -52L26 -76M4 -52V10', 6) + net('M-26 -76L4 -52L26 -76M4 -52V10', 3, M.vg) + dau(2, -100, .4, { h: 'lung', mt: M.t1, mu: bau(0, -40, 22, 15, M.da, 4) }), 1, lat);
    return nenPhang(M.a1) + ve('M66 40H234V400H66Z', '#b9bcb2', 1.800) + net('M66 120H234M66 200H234M66 280H234M108 40V120M190 40V120M90 120V200M210 120V200', 1, M.a0)
      + cot(42, 420, 42, 330, M.a2, M.a1, M.a3) + cot(258, 420, 42, 330, M.a2, M.a1, M.a3) + sen(42, 100, 30, { m: M.a1, m2: M.a3, ngon: M.v }) + sen(258, 100, 30, { m: M.a1, m2: M.a3, ngon: M.v })
      + ve('M10 396H290V460H10Z', M.c2, 2) + net('M10 414H290', 1.500, M.v)
      + khoi('M92 376V170C92 146 118 134 150 134C182 134 208 146 208 170V376Z', M.a3, M.a1, 8, 2.100) + net('M104 300V174C104 156 124 146 150 146C176 146 196 156 196 174V300', 1.500, M.v)
      + ve('M78 370H222V398H78Z', M.a2, 2)
      + choangNgoi(150, 282, 1.060, M.c1, M.c2, M.v)
      + ngoiThang(150, 282, 1.060, { ao: M.h0, ao2: M.h1, than: M.c1, than2: M.c2, vien: M.v, dai: M.c1, cheo: false })
      // dải khăn trắng có ba dấu thập
      + ve('M142 184H158V360H142Z', M.h0, 1.900) + [204, 246, 300].map(y => net(`M150 ${y}V${y + 18}M144 ${y + 6}H156`, 3, M.t0)).join('') + net('M118 186C130 200 140 206 150 208C160 206 170 200 182 186', 8) + net('M118 186C130 200 140 206 150 208C160 206 170 200 182 186', 4.600, M.vg)
      // tay trái: trượng ba ngang
      + net('M222 330V128M211 142H233M206 156H238M200 171H244', 8) + net('M222 330V128M211 142H233M206 156H238M200 171H244', 4.200, M.vg)
      + tayAo('184,204 214,236 220,250', M.c1, M.c2, { r: [16, 18, 17], vien: M.v, lot: M.h0 }) + tay(214, 262, .48, -4, 'nam')
      // tay phải ban phước
      + tayAo('116,204 82,226 84,196', M.c1, M.c2, { r: [16, 19, 18], vien: M.v, lot: M.h0 }) + tay(84, 178, .56, -92, 'phuoc', true)
      + co(150, 190, 10, 16) + dau(150, 146, .54, { h: 'thang', mat: 'mo', mieng: 'mim', rau: 'chom', mr: M.a3, toc: 're', mt: M.a3, lop: M.a1, mm: M.a1, mu: ve('M-34 -40C-44 -70 -36 -108 0 -128C36 -108 44 -70 34 -40Z', M.h0, 3.800) + [[-40, 38, 12], [-68, 38, 11], [-95, 29, 10]].map(([y, r, h]) => ve(`M${-r} ${y}C${-r * .5} ${y - 6} ${r * .5} ${y - 6} ${r} ${y}V${y - h}C${r * .5} ${y - h - 6} ${-r * .5} ${y - h - 6} ${-r} ${y - h}Z`, M.vg, 3.400) + tron(0, y - h * .5 - 4, 3.500, M.c1, 1.800) + tron(-r * .6, y - h * .5 - 3, 2.600, M.k3, 1.600) + tron(r * .6, y - h * .5 - 3, 2.600, M.k3, 1.600)).join('') + net('M0 -128V-146M-7 -139H7', 6) + net('M0 -128V-146M-7 -139H7', 2.600, M.vg) })
      // hai chìa khoá bắt chéo
      + [[1, M.vg], [-1, M.a2]].map(([s, m]) => nhom(150, 406, s * 45, net('M0 26V-20M0 -8H9M0 -16H9', 7.500) + tron(0, 27, 7, 'none', 7.500, M.muc) + net('M0 26V-20M0 -8H9M0 -16H9', 4, m) + tron(0, 27, 7, 'none', 4, m), .86)).join('')
      + thay(62, M.h0, M.h1, [[-26, -40], [22, -46], [-30, -8], [24, -14], [-12, -24]].map(([a, b]) => hong(a, b, 7)).join('')) + thay(238, M.b3, M.b2, [[-24, -42], [22, -46], [-28, -10], [24, -14], [-12, -26]].map(([a, b]) => loaKen(a, b + 6, 7, -90)).join(''), true);
  };

  // VI. Tình Nhân
  VE['chinh-06'] = () => {
    const lua6 = (x, y, r) => ve(`M${x} ${y - r * 1.9}C${x + r * .4} ${y - r} ${x + r} ${y - r * .6} ${x + r * .8} ${y + r * .3}C${x + r * .5} ${y + r} ${x - r * .5} ${y + r} ${x - r * .8} ${y + r * .3}C${x - r} ${y - r * .6} ${x - r * .2} ${y - r * .8} ${x} ${y - r * 1.9}Z`, M.c4, 1.300) + bau(x, y, r * .34, r * .5, M.vg);
    return nenPhang(M.b4) + tron(150, 92, 74, M.vg, 2) + tia(150, 92, 26, M.vg, 210, .05) + tron(150, 92, 64, '#f8d987')
      + doi('-10,344 60,326 150,340 240,326 310,344', M.k3) + nui(150, 372, 52, 116, M.p3, M.p2, { lech: 4 })
      // thiên thần
      + canhLong(170, 134, 1.040, 6, M.c1, M.c2, M.c3) + canhLong(130, 134, 1.040, -6, M.c1, M.c2, M.c3, true)
      + khoi(K('116,140 136,124! 164,124! 184,140 180,176 196,216! 104,216! 120,176'), M.p2, M.p1, 6, 2.100) + nep('130,164 124,190 118,210|150,166 150,190 150,210|170,164 176,190 182,210', 1.500) + net('M136 124C142 140 148 148 150 152C152 148 158 140 164 124', 6.500) + net('M136 124C142 140 148 148 150 152C152 148 158 140 164 124', 3.200, M.v)
      + tayAo('122,140 94,158 76,150', M.p2, M.p1, { r: [13, 15, 16], vien: M.v }) + tay(68, 146, .44, 196, 'xoe') + tayAo('178,140 206,158 224,150', M.p2, M.p1, { r: [13, 15, 16], vien: M.v }) + tay(232, 146, .44, -16, 'xoe')
      + co(150, 128, 8.500, 14) + tocSau(150, 90, .48, M.c1, 60, 52, M.vg) + dau(150, 90, .48, { h: 'thang', toc: 're', mt: M.c1, lop: M.vg, mm: M.c2, mat: 'xuong', mieng: 'cuoi', mu: [[-30, -56], [-16, -70], [0, -76], [16, -70], [30, -56]].map(([a, b], i) => ve(`M${a - 8} ${b + 8}C${a - 8} ${b - 6} ${a} ${b - 10} ${a + (i - 2) * 4} ${b - 26}C${a + 8} ${b - 8} ${a + 9} ${b} ${a + 8} ${b + 8}Z`, i % 2 ? M.vg : M.c4, 3)).join('') })
      + may(42, 226, 116, M.h0) + may(142, 226, 116, M.h0, { lat: true }) + may(90, 238, 120, M.h0)
      + doi('-10,372 70,364 150,376 230,364 310,372', M.k2)
      // cây trái cấm có rắn, sau người nữ
      + cayTan(48, 380, 148, M.k3, M.k1, M.c1) + ran('70,378 34,366 64,344 34,322 62,302', 4.200, M.vg, M.h4)
      // cây mười hai ngọn lửa, sau người nam
      + ong('252,384 254,330 250,262', [[0, 9], [1, 5]], M.h3, M.h4) + net('M252 340L226 312M252 340L280 314M252 310L230 282M252 310L276 284M251 284L238 256M251 284L266 256', 5.500) + net('M252 340L226 312M252 340L280 314M252 310L230 282M252 310L276 284M251 284L238 256M251 284L266 256', 2.600, M.h3)
      + [[224, 308], [240, 322], [282, 310], [266, 324], [228, 278], [242, 294], [278, 280], [262, 296], [236, 252], [268, 252], [252, 240], [252, 270]].map(([a, b]) => lua6(a, b, 8)).join('')
      // người nữ
      + tocSau(100, 296, .4, M.t0, 110, 44)
      + aoDung(100, 324, { vai: 21, eo: 14, gau: 28, cao: 116, m: M.h0, toi: M.h1, vien: M.c1, dai: M.c1, cheo: M.c1, nepSo: 4, tEo: .34 })
      + tayAo('84,332 72,352 74,370', M.h0, M.h1, { r: [9, 9, 9], vien: M.c1 }) + tay(74, 377, .34, 86, 'buong') + tayAo('116,332 128,350 138,352', M.h0, M.h1, { r: [9, 9, 9], vien: M.c1 }) + tay(145, 353, .34, 4, 'xoe')
      + co(100, 324, 6, 10) + dau(100, 296, .4, { h: 'ba', goc: -12, toc: 're', mat: 'len', mieng: 'cuoi', mu: hoa(-22, -44, 13, M.p4, M.c1) })
      // người nam
      + aoDung(200, 322, { vai: 24, eo: 17, gau: 27, cao: 118, m: M.k1, toi: M.k0, vien: M.v, dai: M.vg, cheo: M.h0, nepSo: 4, tEo: .34 })
      + tayAo('218,332 230,352 228,370', M.k1, M.k0, { r: [10, 10, 10], vien: M.v }) + tay(228, 377, .36, 94, 'buong', true) + tayAo('182,332 170,350 160,354', M.k1, M.k0, { r: [10, 10, 10], vien: M.v }) + tay(153, 356, .36, 176, 'xoe', true)
      + co(200, 322, 6.500, 10) + dau(200, 293, .41, { h: 'ba', lat: true, toc: 'bui', mat: 'mo', mieng: 'cuoi', mu: net('M-14 -66C-6 -60 4 -60 10 -66', 6) + net('M-14 -66C-6 -60 4 -60 10 -66', 3, M.c1) })
      + bui(30, 456, 24, M.k3) + bui(268, 456, 24, M.k3) + bui(150, 456, 20, M.k3) + hoa(126, 448, 6, M.h0, M.c1) + hoa(174, 446, 6, M.p4, M.c1) + hoa(54, 446, 6, M.p4, M.c1) + hoa(244, 448, 6, M.h0, M.c1);
  };

  // VII. Cỗ Xe
  VE['chinh-07'] = () => nenPhang(M.vg) + tia(150, 150, 22, '#f8d987', 460, .06)
    + thanh(52, 262, 1.300) + thanh(254, 262, 1.300, { maiM: M.k3, maiT: M.k2 }) + cayTan(20, 276, 60) + cayTan(284, 276, 60) + cayTan(92, 274, 44, M.k4, M.k3) + cayTan(212, 274, 44, M.k4, M.k3)
    + ve('M0 262H300V306H0Z', M.b3, 1.900) + net('M14 274q10 -5 20 0t20 0M240 272q10 -5 20 0t20 0M8 290q10 -5 20 0t20 0M252 290q10 -5 20 0t20 0', 1.400, M.h0)
    + ve('M0 304H300V460H0Z', M.k3, 2) + ve('M0 412C60 400 240 400 300 412V460H0Z', M.k2, 2)
    // bánh xe
    + [52, 248].map(x => bau(x, 356, 17, 46, M.t1, 2.200) + bau(x, 356, 11, 37, M.h3, 1.800) + net(`M${x} 320V392M${x - 10} 356H${x + 10}M${x - 7} 330L${x + 7} 382M${x + 7} 330L${x - 7} 382`, 2.600) + bau(x, 356, 4.500, 9, M.vg, 1.700)).join('')
    // màn che đầy sao
    + khoi(K('62,86! 90,66 150,58 210,66 238,86! 236,116! 218,108 200,116! 182,108 164,116! 150,110 136,116! 118,108 100,116! 82,108 64,116!'), M.b2, M.b1, 6, 2.200)
    + khoi(K('64,112! 84,110! 88,170 78,230 66,262! 52,262! 58,190'), M.b2, M.b1, 5, 2.100) + khoi(K('236,112! 216,110! 212,170 222,230 234,262! 248,262! 242,190'), M.b2, M.b1, 5, 2.100)
    + [[88, 84], [120, 76], [150, 84], [180, 76], [212, 84], [74, 140], [70, 178], [66, 216], [64, 244], [226, 140], [230, 178], [234, 216], [236, 244]].map(([a, b], i) => sao(a, b, i % 2 ? 7.500 : 6, M.vg, 1, 6, .45)).join('')
    + net('M62 88C90 68 210 68 238 88', 2, M.v) + net('M58 262V112M242 262V112', 6) + net('M58 262V112M242 262V112', 2.800, M.vg)
    // chiến binh
    + khoi(K('112,190 132,176! 168,176! 188,190 184,226 180,272! 120,272! 116,226'), M.a2, M.a1, 5, 2.100) + net('M118 214C134 222 166 222 182 214M120 232C136 240 164 240 180 232M120 250C136 258 164 258 180 250M150 184V272', 1.400) + ve('M134 188H166V212L150 224L134 212Z', M.vg, 1.800) + ve('M141 194H159V208H141Z', M.c1, 1.300)
    + tayAo('182,194 212,216 210,244', M.a2, M.a1, { r: [13, 12, 10], vien: M.vg }) + tay(206, 254, .44, 150, 'nam', true)
    + tayAo('118,194 90,218 100,246', M.a2, M.a1, { r: [13, 12, 10], vien: M.vg })
    + net('M108 292L92 152', 8) + net('M108 292L92 152', 4.600, M.h2) + ve('M92 156L82 140L91 124L102 138Z', M.vg, 1.800) + tay(103, 256, .46, -8, 'nam')
    // trăng khuyết trên hai vai
    + trangMat(106, 188, .36, false, M.vg, M.vg2, 28) + trangMat(194, 188, .36, true, M.vg, M.vg2, -28)
    + co(150, 180, 9.500, 16) + tocSau(150, 142, .52, M.h4, 50, 46, M.h2) + dau(150, 142, .52, { h: 'thang', toc: 're', mt: M.h4, lop: M.h2, mat: 'mo', may: 'nghiem', mieng: 'mim', mu: ve('M-38 -38C-20 -48 20 -48 38 -38V-56C20 -64 -20 -64 -38 -56Z', M.vg, 3.800) + sao(0, -68, 24, M.vg, 3.400, 8, .5) + tron(-24, -51, 3.500, M.c1, 1.600) + tron(24, -51, 3.500, M.c1, 1.600) })
    // thân xe
    + khoi('M72 272H228V384H72Z', M.a2, M.a1, 9, 2.200) + ve('M66 264H234V280H66Z', M.vg, 2.100) + net('M84 292H216V372H84Z', 1.500, M.a0)
    // đĩa mặt trời có cánh và con quay đỏ
    + ve(K('150,306! 128,296 96,300! 108,312 130,320 150,318! 170,320 192,312 204,300! 172,296'), M.b3, 1.900) + net('M112 302L136 312M124 300L142 308M188 302L164 312M176 300L158 308', 1.300) + tron(150, 308, 10, M.vg, 1.900)
    + ve('M150 330C164 330 172 342 168 352C164 362 156 364 150 364C144 364 136 362 132 352C128 342 136 330 150 330Z', M.h0, 1.900) + ve('M146 326H154V368H146Z', M.c1, 1.500) + ve('M138 344H162V350H138Z', M.c1, 1.500)
    + nhanSu(78, 446, 1.040, M.t1, M.t0, { khan: M.t1, soc: M.h1, da: M.h3, da2: M.h4, mat: 'mo' }) + nhanSu(222, 446, 1.040, M.h0, M.h1, { khan: M.h0, soc: M.t1 });

  // Sư tử ngồi, đầu ngửa lên bên trái; dùng cho lá Sức Mạnh
  // VIII. Sức Mạnh
  VE['chinh-08'] = () => nenPhang(M.vg) + tia(120, 120, 22, '#f8d987', 460, .06) + may(196, 92, 92, M.h0, { lat: true })
    + nui(240, 350, 74, 176, M.b3, M.b2, { tuyet: M.h0, lech: -6 }) + nui(180, 352, 50, 90, M.b3, M.b2)
    + doi('-10,350 80,328 180,340 310,326', M.k4) + doi('-10,376 90,360 200,374 310,356', M.k3) + cayTan(28, 358, 70) + cayTan(276, 346, 52, M.k4, M.k3)
    + doi('-10,410 100,398 200,406 310,396', M.k2)
    // thân sư tử
    + net('M262 418C292 412 296 368 272 356', 9) + net('M262 418C292 412 296 368 272 356', 5, M.vg) + ve(K('274,360 288,344 276,332 262,344 264,358'), M.h3, 1.900)
    + khoi(K('176,430! 170,396 176,356 192,322 220,316 246,336 262,370 268,404 262,434!'), M.vg, M.vg2, 7, 2.200)
    + ve(K('232,434! 226,410 238,388 258,392 268,412 266,434!'), M.vg, 2) + ve(K('218,436! 220,426 232,422 262,426 270,436!'), M.vg, 2) + net('M226 435V430M234 435V429', 1.400)
    + ve(K('172,436! 178,400 180,372 198,372 200,402 200,436!'), M.vg, 2.100) + ve(K('162,437! 164,427 176,423 200,427 202,437!'), M.vg, 2) + net('M172 436V431M182 436V430M191 436V431', 1.400)
    // áo người phụ nữ
    + khoi(K('92,176! 70,196 66,238 62,300 40,372 28,434! 60,440 96,434 132,440 168,430! 154,376 140,310 142,262 140,212 128,184 116,174!'), M.h0, M.h1, 7, 2.200) + nep('78,252 70,330 52,424|94,256 92,340 86,426|112,256 122,340 126,428|130,250 142,330 152,420', 1.600)
    // vòng hoa ở lưng nối sang cổ sư tử
    + net('M66 240C88 252 118 252 142 240C150 280 152 330 176 352C200 366 232 362 250 344', 5) + net('M66 240C88 252 118 252 142 240C150 280 152 330 176 352C200 366 232 362 250 344', 2.400, M.k2) + [[70, 243], [86, 249], [103, 251], [120, 249], [137, 242], [146, 268], [150, 296], [158, 326], [174, 350], [196, 360], [220, 360], [242, 350]].map(([a, b], i) => hong(a, b, 7.500, i % 2 ? M.p4 : M.c1, i % 2 ? M.p3 : M.c2, i * 25)).join('')
    // đầu sư tử hiền, nghiêng về phía cô, lưỡi còn thè
    + nhom(210, 306, -10, dauSuTu(0, 0, 1.420) + ve('M-6 17C-7 28 -2 34 1 34C5 34 8 28 7 17Z', M.c1, 1.700) + net('M0 19V28', 1.100))
    // hai tay đặt trên mõm
    + tayAo('74,196 88,262 150,324', M.h0, M.h1, { r: [14, 14, 14], vien: M.c1 }) + tay(164, 334, .54, 10, 'ngua') 
    + tayAo('126,190 156,222 178,254', M.h0, M.h1, { r: [14, 14, 14], vien: M.c1 }) + tay(188, 268, .54, 50, 'buong')
    + co(108, 182, 9, 18) + tocSau(116, 136, .5, M.h3, 76, 46, M.vg) + dau(116, 140, .53, { h: 'ba', goc: 16, toc: 're', mt: M.h3, lop: M.vg, mm: M.h4, mat: 'xuong', mieng: 'cuoi', mu: [[-34, -36, 10], [-18, -54, 11], [2, -62, 11], [22, -56, 10], [35, -42, 9]].map(([a, b, r], i) => laNho(a, b, 18, -120 + i * 25) + hong(a, b, r, i % 2 ? M.p4 : M.c1, i % 2 ? M.p3 : M.c2)).join('') }) + voCuc(126, 72, .95);

  // IX. Ẩn Sĩ
  VE['chinh-09'] = () => nenPhang(M.b1) + [[44, 86, 2.200], [70, 150, 1.500], [250, 104, 2.200], [232, 60, 1.500], [36, 236, 1.600], [268, 200, 1.800], [98, 64, 1.700], [206, 88, 1.300], [262, 290, 1.500], [40, 300, 1.300]].map(([a, b, r]) => sao(a, b, r * 2.600, M.h0, 0, 4, .35)).join('')
    + [0, 1, 2].map(i => mo([.1, .14, .2][i], tron(62, 170, 108 - i * 28, M.vg))).join('')
    + nui(40, 460, 90, 106, M.b3, M.b2, { tuyet: M.a3 }) + nui(262, 460, 96, 124, M.b3, M.b2, { tuyet: M.a3, lech: -8 })
    + khoi(K('-10,460! 40,440 84,410 118,396 190,394 224,412 262,442 310,462!'), M.h0, M.b4, 8, 2.200) + net('M70 430L92 420M210 418L236 432M120 412L140 410M168 414L188 418M150 430L168 428', 1.500, M.b3)
    // gậy dài
    + net('M214 412L200 150', 8.500) + net('M214 412L200 150', 5, M.h2) + net('M206 262l3 -8M210 330l-3 -8M204 214l-2 -7', 1.400, M.h4)
    // áo choàng xám
    + khoi(K('134,150! 110,176 104,226 100,300 92,360 88,404! 122,412 156,404 190,412 208,402! 204,340 200,270 196,210 184,172 164,150!'), M.a1, M.a0, 8, 2.300) + nep('122,232 116,310 108,398|142,240 138,320 134,400|166,236 170,316 170,400|184,226 190,310 194,396', 1.800)
    + ve(K('146,206! 158,206! 166,300 168,404 152,404 136,408! 140,300'), M.h1, 1.900) + nep('152,214 152,300 152,398', 1.200) + net('M118 262C140 272 170 272 194 260', 5) + net('M118 262C140 272 170 272 194 260', 2.600, M.h2) + net('M150 268V300M156 268V294', 3.600) + net('M150 268V300M156 268V294', 1.700, M.h2)
    + tayAo('186,182 204,218 200,248', M.a1, M.a0, { r: [16, 17, 17] }) + tay(204, 256, .5, 178, 'nam', true)
    + tayAo('126,188 108,218 90,206 80,168', M.a1, M.a0, { r: [15, 15, 15] })
    // đèn lồng có sao sáu cánh
    + nhom(60, 176, 0, net('M0 -30A10 10 0 0 1 0 -46A10 10 0 0 1 0 -30', 3.400) + ve('M-15 -22L0 -34L15 -22Z', M.vg2, 2.100) + ve('M-19 -22H19L15 28H-15Z', M.vg, 2.200) + ve('M-14 -18H14L11 24H-11Z', M.h0, 1.600) + ve('M0 -14L11.500 6H-11.500ZM0 13L11.500 -7H-11.500Z', M.c3, 1.500) + ve('M-18 28H18V34H-18Z', M.vg2, 2)) + tay(76, 150, .54, 234, 'nam', true) 
    + dau(142, 142, .58, { h: 'ba', lat: true, goc: 14, mat: 'xuong', may: 'binh', mm: M.h0, rau: 'dai', mieng: 'mim', mt: M.a3, toc: 're', lop: M.a1, mu: ve(K('-30,30! -52,8 -56,-30 -40,-68 -6,-86 24,-78 40,-48 38,-28! 28,-44 14,-54 -4,-50 -18,-32 -22,0 -26,28!'), M.a1, 3.600) + ve(K('4,-86 24,-78 40,-48 38,-28! 28,-44 14,-54!'), M.a0, 0) + net('M-40 -50C-28 -66 -12 -74 2 -76M-48 -20C-44 -36 -36 -48 -28 -54', 2) });

  // X. Bánh Xe Số Phận
  const QUYEN = (x, y, k, goc) => nhom(x, y, goc, ve('M0 -9C-6 -14 -16 -14 -22 -11V9C-16 6 -6 6 0 11C6 6 16 6 22 9V-11C16 -14 6 -14 0 -9Z', M.h0, 1.700) + net('M0 -9V11M-18 -6H-5M-18 -1H-5M5 -6H18M5 -1H18M-18 4H-6M6 4H18', 1.200, M.h3), k); // quyển sách mở
  const DO_THAI = { yod: 'M2 0C8 0 10 4 9 9L5 14C6 8 5 5 1 5Z', he: 'M0 0H16V20H12V4.500H0ZM1 9H5V20H1Z', vav: 'M1 0H8V20H4V4.500H1Z' };
  // hình người, đại bàng, bò, sư tử giữa mây; sach: có đọc sách không
  function bonGoc(sach, y1 = 100, y2 = 396) {
    const nguoi1 = (x, y) => canhLong(x + 14, y + 16, .36, 10, M.h0, M.h1, M.b4) + canhLong(x - 14, y + 16, .36, -10, M.h0, M.h1, M.b4, true) + ve(K(`${x - 22},${y + 36}! ${x - 18},${y + 20} ${x},${y + 14} ${x + 18},${y + 20} ${x + 22},${y + 36}!`), M.b3, 1.800) + dau(x, y, .35, { h: 'thang', toc: 're', mt: M.h3, lop: M.vg, mm: M.h4, mat: sach ? 'xuong' : 'mo', mieng: 'cuoi' });
    const may4 = [[18, y1 + 38, 84, 0], [198, y1 + 38, 84, 1], [18, y2 + 42, 88, 0], [194, y2 + 42, 88, 1]].map(([x, y, w, l]) => may(x, y, w, M.h0, { lat: !!l })).join('');
    const S = sach ? [[54, y1 + 34, 12], [246, y1 + 34, -12], [56, y2 + 36, 10], [244, y2 + 36, -10]].map(([x, y, g]) => QUYEN(x, y, .8, g)).join('') : '';
    return (sach ? canhLong(262, y1 + 18, .34, 0, M.vg2, M.h3, M.vg) + canhLong(68, y2 + 12, .34, 10, M.h3, M.h4, M.h2) + canhLong(38, y2 + 12, .34, -10, M.h3, M.h4, M.h2, true) + canhLong(262, y2 + 12, .34, 10, M.vg2, M.h3, M.vg) + canhLong(232, y2 + 12, .34, -10, M.vg2, M.h3, M.vg, true) : '')
      + nguoi1(52, y1) + dauDaiBang(248, y1 + 2, .88, M.vg2, true) + dauBo(52, y2 + 4, .86) + dauSuTu(248, y2 + 4, .8) + may4 + S;
  }
  VE['chinh-10'] = () => {
    const cx = 150, cy = 254, chuVong = (d, g, k) => nhom(cx, cy, g, nhom(0, -69, 0, `<path transform="translate(-8 -10)" d="${d}" fill="${M.t2}" fill-rule="evenodd"/>`, k));
    return nenPhang(M.b3) + [[70, 176, 70], [168, 172, 74], [10, 300, 70], [226, 310, 74], [104, 446, 90]].map(([a, b, w], i) => may(a, b, w, M.b4, { lat: i % 2 })).join('')
      + bonGoc(true)
      // rắn trườn xuống bên trái
      + ran('72,156 46,190 60,220 38,250 54,280 36,310 58,344', 6, M.vg, M.h3)
      // hình người đầu thú đi lên bên phải
      + tron(cx, cy, 88, M.c4, 2.600) + tron(cx, cy, 82, M.vg, 1.800) + tron(cx, cy, 56, M.c3, 2.200) + tron(cx, cy, 51, M.h1, 1.700) + tron(cx, cy, 24, M.c3, 2)
      + net(lap(8, i => { const a = i * 45 * RAD; return `M${f(cx + 24 * Math.cos(a))} ${f(cy + 24 * Math.sin(a))}L${f(cx + 51 * Math.cos(a))} ${f(cy + 51 * Math.sin(a))}`; }), 5) + net(lap(8, i => { const a = i * 45 * RAD; return `M${f(cx + 24 * Math.cos(a))} ${f(cy + 24 * Math.sin(a))}L${f(cx + 51 * Math.cos(a))} ${f(cy + 51 * Math.sin(a))}`; }), 2.200, M.vg)
      + tron(cx, cy, 9, M.c1, 2) + tron(cx, cy, 3.500, M.vg, 1.200) + lap(8, i => { const a = (i * 45 + 22.500) * RAD; return sao(cx + 38 * Math.cos(a), cy + 38 * Math.sin(a), 4.500, M.c1, .8, 4, .4); })
      + chuVong(CHU.T, 0, 1.050) + chuVong(CHU.A, 90, 1.050) + chuVong(CHU.R, 180, 1.050) + chuVong(CHU.O, 270, 1.050) + chuVong(DO_THAI.yod, 45, .95) + chuVong(DO_THAI.he, 135, .9) + chuVong(DO_THAI.vav, 225, .95) + chuVong(DO_THAI.he, 315, .9)
      // Hermanubis (mình người đầu chó rừng) cõng vành bánh, đi lên
      + ong('140,360 108,370 122,398', [[0, 11], [.5, 9], [1, 6]], M.c2, M.t2) + banChan(120, 400, .5, 10) + ong('150,362 124,352 104,384', [[0, 12], [.5, 10], [1, 6.500]], M.c1, M.c2) + banChan(102, 387, .5, 14)
      + khoi(thuon('138,360 186,350 226,320 248,282', [[0, 12], [.5, 15], [1, 14]], 24), M.c1, M.c2, 5, 2) + net('M186 334L196 364M196 330L207 359', 3.400, M.vg)
      + tayAo('240,300 222,330 196,340', M.c1, M.c2, { r: [9, 8, 7], vien: M.vg }) + tay(190, 342, .36, 170, 'nam', true)
      + ve(K('238,288! 236,268 240,252 246,236! 252,246 257,236! 260,250 270,258 282,264! 281,271 268,274 262,284 258,296!'), M.t1, 2) + ve('M246 250L247 240L251 248Z', M.c2, 0) + tron(261, 257, 2.300, M.vg, 1.100) + tron(281, 266, 2, M.muc) + net('M280 270C274 271 268 271 264 269M240 292C246 297 254 298 259 294', 1.300, M.h2)
      // nhân sư cầm kiếm trên đỉnh
      + ve('M112 150H188V160H112Z', M.b2, 2.100) + kiem(116, 122, -38, 44, .62) + nhanSu(150, 152, .92, M.b2, M.b1, { khan: M.h0, soc: M.b2 }) + tay(126, 122, .38, 200, 'nam', true);
  };

  // XI. Công Lý
  VE['chinh-11'] = () => nenPhang(M.vg) + ve('M52 60H248V340H52Z', M.p2, 2) + nep('70,64 72,200 70,336|96,64 94,200 98,336|122,64 124,200 120,336|178,64 176,200 180,336|204,64 206,200 202,336|230,64 228,200 230,336', 2, M.p1) + net('M44 74H256', 6) + net('M44 74H256', 3, M.vg) + net('M52 78q16 13 33 0t33 0t33 0t33 0t33 0t31 0', 1.700)
    + cot(40, 412, 40, 350, M.a2, M.a1, M.a3) + cot(260, 412, 40, 350, M.a2, M.a1, M.a3) + sen(40, 80, 26, { m: M.a1, m2: M.a3, ngon: M.v }) + sen(260, 80, 26, { m: M.a1, m2: M.a3, ngon: M.v })
    + ve('M0 408H300V460H0Z', M.a2, 2) + ve('M0 428H300V460H0Z', M.a1, 2)
    + khoi('M84 412V320H216V412Z', M.a2, M.a1, 7, 2.100)
    + choangNgoi(150, 316, 1.080, M.k2, M.k1, M.vg) + ngoiThang(150, 316, 1.080, { ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.vg, cheo: false })
    + khoi(K('112,226 134,210! 150,226 166,210! 188,226 194,256! 176,250 150,244 124,250 106,256!'), M.k2, M.k1, 4, 2) + net('M107 254C124 246 140 242 150 242C160 242 176 246 193 254', 3, M.vg) + ve('M143 226H157V240H143Z', M.vg, 1.800) + tron(150, 233, 3.600, M.c1, 1.200)
    // kiếm dựng thẳng
    + tayAo('116,230 98,262 100,274', M.c1, M.c2, { r: [15, 17, 16] }) + kiem(72, 258, 0, 148, 1.100) + tayAo('110,250 104,268 98,272', M.c1, M.c2, { r: [14, 15, 15], vien: M.vg, lot: M.h0 }) + tay(90, 274, .52, 180, 'nam', true)
    // cán cân
    + tayAo('184,230 206,266 222,240', M.c1, M.c2, { r: [15, 17, 15], vien: M.vg, lot: M.h0 }) + net('M226 208V246M200 256C210 244 242 244 252 256', 5.400) + net('M226 208V246M200 256C210 244 242 244 252 256', 2.600, M.vg) + net('M200 256L188 298M200 256L212 298M252 256L240 298M252 256L264 298', 1.400) + [200, 252].map(x => ve(`M${x - 15} 298H${x + 15}C${x + 12} 311 ${x - 12} 311 ${x - 15} 298Z`, M.vg, 1.900)).join('') + tay(224, 224, .5, -84, 'nam')
    + co(150, 218, 10, 18) + tocSau(150, 174, .56, M.h3, 56, 46, M.vg) + dau(150, 174, .56, { h: 'thang', toc: 're', mt: M.h3, lop: M.vg, mm: M.h4, mat: 'mo', mieng: 'mim', mu: ve('M-37 -40C-20 -48 20 -48 37 -40L40 -76H24V-64H9V-80H-9V-64H-24V-76H-40Z', M.vg, 3.800) + ve('M-7 -62H7V-48H-7Z', M.b3, 2) })
    + chanGiay(150, 418, .8, 6, M.h0);

  // XII. Người Treo Ngược
  VE['chinh-12'] = () => {
    const la1 = (ds) => ds.map(([a, b, g]) => laNho(a, b, 19, g)).join('');
    return nenPhang(M.a2) + tia(150, 330, 24, M.a3, 460, .06)
      + doi('-10,424 80,414 220,414 310,424', M.k3) + bui(60, 430, 24) + bui(238, 430, 24)
      // cây chữ T còn mọc lá
      + la1([[52, 78, -120], [74, 76, -70], [100, 78, -110], [126, 76, -60], [176, 76, -120], [204, 78, -70], [230, 76, -110], [252, 78, -60], [60, 108, 110], [92, 108, 70], [118, 108, 110], [184, 108, 70], [212, 108, 110], [244, 108, 80], [140, 60, -100], [160, 60, -80], [40, 92, 180], [262, 92, 0]])
      + khoi(K('140,430! 141,300 139,180 140,108! 90,106 44,104! 40,92 44,80! 100,82 139,80! 139,58! 150,52 161,58! 161,80! 200,82 256,80! 260,92 256,104! 210,106 160,108! 161,180 159,300 160,430!'), M.h2, M.h3, 6, 2.200) + net('M148 120V200M153 220V300M146 320V400M60 92H100M190 94H236M152 72V84', 1.400, M.h4)
      // dây buộc cổ chân
      + ong('150,220 151,180 150,132', [[0, 17], [.6, 11], [1, 8]], M.c1, M.c2) + ong('142,222 112,196 146,176', [[0, 16], [.5, 12], [1, 8]], M.c1, M.c2) + chanGiay(148, 174, .85, -18, M.vg2)
      + chanGiay(151, 122, .95, -90, M.vg2) + net('M141 118L160 130M160 118L141 130M150 108V96', 4.600) + net('M141 118L160 130M160 118L141 130M150 108V96', 2.200, M.h1)
      // tay chắp sau lưng
      + tayAo('122,300 94,274 124,246', M.b3, M.b2, { r: [12, 13, 11], vien: M.vg }) + tayAo('178,300 206,274 176,246', M.b3, M.b2, { r: [12, 13, 11], vien: M.vg })
      + khoi(K('118,302 136,314! 164,314! 182,302 180,270 172,232 176,204! 150,212 124,204! 128,232 120,270'), M.b3, M.b2, 6, 2.200) + ve('M126 230C140 238 160 238 174 230V242C160 249 140 249 126 242Z', M.vg, 1.800) + net('M150 246V312M150 262h.1M150 276h.1M150 290h.1', 1.600) + [260, 274, 288].map(y => tron(150, y, 2.800, M.vg, 1.200)).join('') + nep('134,226 132,216 130,208|166,226 168,216 170,208', 1.300)
      // vầng sáng và đầu chúc xuống
      + tron(150, 356, 46, M.vg, 2.200) + net(lap(24, i => { const a = i * 15 * RAD; return `M${f(150 + 36 * Math.cos(a))} ${f(356 + 36 * Math.sin(a))}L${f(150 + 43 * Math.cos(a))} ${f(356 + 43 * Math.sin(a))}`; }), 1.800, M.vg2) + tron(150, 356, 33, M.h0, 1.500)
      + ve(K('141,310! 141,330 159,330 159,310!'), M.da2, 1.800) + tocSau(150, 350, .5, M.vg2, 0, 0) .replace(/^.*$/, '')
      + dau(150, 350, .52, { h: 'thang', goc: 180, mat: 'mo', mieng: 'mim', toc: 'ngan', mt: M.h3, lop: M.vg, mm: M.h4 });
  };

  // XIII. Cái Chết
  VE['chinh-13'] = () => nenPhang(M.h1) + tia(245, 222, 26, M.h0, 440, .05)
    // mặt trời ló giữa hai tháp
    + doi('190,290 250,276 310,284', M.k3) + tron(245, 222, 17, M.vg, 2) + thap(213, 294, 19, 90, M.a2, M.a1) + thap(277, 294, 19, 90, M.a2, M.a1)
    + ve('M0 300H300V344H0Z', M.b3, 1.900) + net('M176 314q8 -4 16 0t16 0M214 326q8 -4 16 0t16 0M60 318q8 -4 16 0t16 0', 1.300, M.h0) + thuyen(196, 322, .5, M.h0) + doi('-10,302 40,284 100,296 140,302', M.k3, 2, 320)
    + ve('M0 338C80 330 220 332 300 340V460H0Z', M.k2, 2)
    // cờ đen thêu hoa hồng trắng
    + net('M66 330L58 66', 7) + net('M66 330L58 66', 3.600, M.h2)
    + khoi(K('58,72! 90,64 118,78 148,68! 150,104 146,136! 118,146 92,132 62,140!'), M.t0, '#000', 4, 2.200) + net('M62 77C90 70 116 84 144 74M64 134C92 126 118 140 142 131', 1.600, M.h1)
    + nhom(104, 105, 0, lap(5, i => `<g transform="rotate(${i * 72})">${ve('M0 -4C-14 -10 -13 -25 0 -23C13 -25 14 -10 0 -4Z', M.h0, 1.500)}</g>`) + lap(5, i => `<g transform="rotate(${i * 72 + 36})">${ve('M0 -3C-7 -8 -7 -15 0 -15C7 -15 7 -8 0 -3Z', M.h1, 1.300)}${ve('M-2 -17L0 -23L2 -17Z', M.k3, .8)}</g>`) + tron(0, 0, 4.500, M.vg, 1.300))
    // ngựa trắng và bộ xương mặc giáp đen
    + nhom(150, 400, 0, ngua(0, 0, 1.020, { dang: 'di', m: M.h0, toi: M.h1, bom: M.h1, cuong: M.t0, lat: true })
      + nhom(0, 0, 0, nguoiCuoi({ ao: M.t1, ao2: M.t0, giap: M.t1, giap2: M.t0, vien: M.a1, giay: M.t0 }) + net('M-20 -160C-8 -154 8 -154 18 -160M-23 -148C-8 -142 8 -142 21 -148M-23 -135C-8 -129 8 -129 20 -135M0 -174V-126', 1.400, M.a1), 1.120, true), 1)
    + nhom(150, 174, 0, net('M0 34V10M-6 27H6M-6 19H6', 4) + net('M0 34V10M-6 27H6M-6 19H6', 2, M.h0))
    + tayAo('134,218 98,236 78,228', M.t1, M.t0, { r: [12, 10, 9], vien: M.a1 }) + nhom(66, 224, 178, net('M0 -3L-9 -6L-15 -2M0 0L-10 0L-15 3M0 3L-8 6L-13 8', 4) + net('M0 -3L-9 -6L-15 -2M0 0L-10 0L-15 3M0 3L-8 6L-13 8', 2, M.h0), 1, true)
    + dauLau(145, 164, .6, 4, true) + ve(K('121,156! 117,132 131,113 153,110 173,125 177,157 173,181! 166,160 161,148 146,142 127,148!'), M.t1, 2) + net('M121 154C136 141 157 141 170 154', 1.500, M.a1) + ve('M152 112C162 86 188 80 210 90C195 94 182 104 171 121Z', M.c1, 1.900) + net('M158 112C171 95 188 88 203 91', 1.200)
    // vua đã ngã
    + khoi(K('66,440 88,420 122,414 156,420 178,434 184,450! 60,454!'), M.b2, M.b1, 5, 2.100) + net('M66 446C90 436 140 436 180 447', 3, M.v) + nep('96,422 122,428 150,444|118,418 144,426 168,440', 1.400) + dau(50, 430, .4, { h: 'ngang', goc: -88, mat: 'nham', rau: 'ngan', mr: M.a3, toc: 'ngan', mt: M.a3, lop: M.a1 }) + nhom(48, 404, -24, vuongMien(M.vg, M.c1), .32)
    // giám mục chắp tay
    + khoi(K('232,326 246,314! 264,314! 282,330 284,380 290,432! 222,432! 230,380'), M.vg, M.vg2, 6, 2.100) + net('M256 316V430', 5) + net('M256 316V430', 2.600, M.c1) + tayAo('276,334 270,358 246,352', M.vg, M.vg2, { r: [10, 11, 10], vien: M.c1 }) + tay(238, 354, .42, -112, 'chap')
    + co(254, 318, 6.500, 12) + dau(254, 290, .42, { h: 'ba', lat: true, mat: 'len', rau: 'chom', mr: M.h0, toc: 're', mt: M.h0, lop: M.a1, mm: M.a1, mu: ve('M-36 -38C-44 -66 -26 -96 0 -118C26 -96 44 -66 36 -38C14 -46 -14 -46 -36 -38Z', M.h0, 4) + net('M0 -112V-46M-14 -78H14', 5, M.c1) + net('M-36 -40C-14 -48 14 -48 36 -40', 5, M.vg) })
    // thiếu nữ và đứa trẻ quỳ
    + khoi(K('200,408 210,396! 224,396! 234,410 236,434 246,454! 188,454! 196,432'), M.h0, M.h1, 4, 2) + net('M199 434C210 440 224 440 235 434', 3, M.p3) + tocSau(216, 376, .33, M.h4, 64, 44, M.h2) + dau(216, 376, .34, { h: 'ba', goc: 20, mat: 'nham', may: 'buon', mieng: 'buon', toc: 're', mt: M.h4, lop: M.h2, mu: hoa(-20, -46, 12, M.p4, M.c1) }) + net('M208 404L196 420M226 404L238 418', 7.500) + net('M208 404L196 420M226 404L238 418', 4, M.h0)
    + khoi(K('174,436 183,426! 197,426! 206,438 210,456! 170,456!'), M.b3, M.b2, 3, 1.900) + dau(190, 408, .32, { h: 'ngang', lat: true, goc: -12, toc: 'ngan', mat: 'len' }) + net('M184 438L171 442', 7) + net('M184 438L171 442', 3.600, M.b3);

  // XIV. Tiết Độ
  const dienVi = (x, y, h, m = M.vg) => net(`M${x} ${y}Q${x - 3} ${y - h * .5} ${x} ${y - h}`, 3.600) + net(`M${x} ${y}Q${x - 3} ${y - h * .5} ${x} ${y - h}`, 1.600, M.k3) + laNho(x - 1, y - 2, h * .8, -108) + laNho(x + 1, y - 2, h * .7, -66)
    + nhom(x, y - h, 0, ve('M0 2C-10 0 -14 6 -12 14C-6 12 -2 8 0 2ZM0 2C10 0 14 6 12 14C6 12 2 8 0 2Z', M.c3, 1.300) + ve('M0 2C-9 -6 -7 -16 0 -20C7 -16 9 -6 0 2Z', m, 1.400) + ve('M0 2C-12 -4 -14 -10 -11 -14C-5 -12 0 -6 0 2ZM0 2C12 -4 14 -10 11 -14C5 -12 0 -6 0 2Z', m, 1.300)); // hoa diên vĩ vàng
  VE['chinh-14'] = () => nenPhang(M.h0) + tia(48, 190, 26, M.h1, 420, .04)
    // núi xa, lối mòn, ánh sáng hình vương miện
    + tron(48, 196, 34, M.vg, 1.800) + tron(48, 196, 26, '#f8d987') + nui(40, 292, 58, 78, M.b3, M.b2) + nui(92, 296, 46, 50, M.b3, M.b2)
    + doi('-10,292 60,282 150,290 310,276', M.k3) + ve(K('44,286! 54,286! 50,306 66,326 52,348 70,372! 44,376! 34,350 46,328 36,308'), M.h1, 1.700)
    + doi('100,352 180,330 250,336 310,330', M.k2)
    + ve(K('-10,372! 60,366 120,372 170,386 196,410 210,460! -10,460!'), M.b3, 2) + net('M20 392q10 -5 20 0t20 0M84 410q10 -5 20 0t20 0M30 426q10 -5 20 0t20 0M120 438q10 -5 20 0t20 0M60 444h30', 1.500, M.h0)
    + dienVi(262, 420, 62) + dienVi(284, 430, 50) + dienVi(244, 436, 44)
    + canhLong(176, 178, 1.180, 0, M.c1, M.c2, M.c3) + canhLong(124, 178, 1.180, 0, M.c1, M.c2, M.c3, true)
    // chân: một trên đất, một dưới nước
    + ong('132,360 124,388 118,410', [[0, 10], [1, 7]], M.da, M.da2) + net('M98 412q20 8 42 0', 2) + bau(118, 414, 22, 5, M.b4, 1.500)
    + khoi(K('126,176! 108,194 110,234 116,262 100,320 92,374! 116,384 140,376 164,384 186,376 210,382! 200,320 184,262 190,234 192,194 174,176!'), M.h0, M.h1, 7, 2.200) + nep('124,264 112,330 104,374|140,268 134,330 132,372|160,268 164,330 168,376|178,264 188,330 198,376', 1.600)
    + ong('178,378 182,390 184,400', [[0, 9], [1, 7]], M.da, M.da2) + banChan(184, 406, .8, 4)
    + ve('M116 256C134 264 166 264 184 256V266C166 274 134 274 116 266Z', M.vg, 1.700)
    // tam giác trong ô vuông trước ngực
    + ve('M138 202H162V226H138Z', M.h0, 1.700) + ve('M150 205L160 223H140Z', M.vg, 1.500)
    // rót nước giữa hai cốc
    + ve(thuon('106,232 128,252 158,268 188,282', [[0, 3], [.5, 4.500], [1, 3]], 20), M.b3, 1.600) + net('M112 238C130 254 158 268 182 279', 1.200, M.h0)
    + tayAo('116,196 82,222 86,232', M.h0, M.h1, { r: [14, 16, 15], vien: M.v }) + coc(98, 262, .74, 74) + tay(88, 238, .5, 20, 'nam')
    + tayAo('184,196 216,236 208,268', M.h0, M.h1, { r: [14, 16, 15], vien: M.v }) + coc(196, 316, .74, -8) + tay(212, 292, .5, 170, 'nam', true)
    + haoQuang(150, 128, 42) + co(150, 176, 9, 16) + tocSau(150, 132, .52, M.vg2, 56, 50, M.vg) + dau(150, 134, .54, { h: 'thang', toc: 're', mt: M.vg2, lop: M.vg, mm: M.h4, mat: 'xuong', mieng: 'cuoi', mu: tron(0, -48, 9, M.vg, 3) + tron(0, -48, 2.600, M.muc) });

  // XV. Ác Quỷ
  VE['chinh-15'] = () => {
    const nguoi2 = (x, ao, ao2, nu, lat) => (nu ? net(`M${x - 18} 404C${x - 40} 408 ${x - 44} 384 ${x - 32} 370`, 5) + net(`M${x - 18} 404C${x - 40} 408 ${x - 44} 384 ${x - 32} 370`, 2.400, M.h3) + nho(x - 30, 352, 3.600) : net(`M${x + 18} 404C${x + 40} 408 ${x + 42} 384 ${x + 32} 366`, 5) + net(`M${x + 18} 404C${x + 40} 408 ${x + 42} 384 ${x + 32} 366`, 2.400, M.h3) + ve(`M${x + 32} 340C${x + 38} 350 ${x + 44} 356 ${x + 40} 366C${x + 36} 372 ${x + 28} 372 ${x + 25} 366C${x + 22} 356 ${x + 30} 352 ${x + 32} 340Z`, M.c4, 1.700) + bau(x + 33, 364, 3.500, 5, M.vg))
      + (nu ? tocSau(x, 326, .42, M.t2, 100, 46, M.h3) : '')
      + aoDung(x, 356, { vai: nu ? 20 : 24, eo: nu ? 14 : 18, gau: 27, cao: 84, m: ao, toi: ao2, dai: M.vg, nepSo: 4, tEo: .42 })
      + tayAo(`${x - 18},362 ${x - 26},384 ${x - 14},398`, ao, ao2, { r: [9, 8, 8], vien: M.vg }) + tayAo(`${x + 18},362 ${x + 26},384 ${x + 14},398`, ao, ao2, { r: [9, 8, 8], vien: M.vg }) + tay(x - 7, 401, .34, 10, 'buong') + tay(x + 7, 403, .34, 170, 'buong', true)
      + co(x, 356, 6.500, 10) + net(`M${x - 17} 357C${x - 15} 386 ${x + 15} 386 ${x + 17} 357`, 6) + net(`M${x - 17} 357C${x - 15} 386 ${x + 15} 386 ${x + 17} 357`, 2.800, M.a2)
      + dau(x, 326, .42, { h: 'ba', lat, goc: 6, toc: nu ? 're' : 'ngan', mt: nu ? M.t2 : M.t0, lop: M.h3, mat: nu ? 'xuong' : 'mo', mieng: 'mim', mu: ve('M-22 -58C-30 -72 -28 -84 -18 -92C-18 -80 -12 -72 -6 -66ZM14 -64C18 -74 26 -80 36 -80C32 -72 32 -62 26 -54Z', M.h0, 3.600) });
    return nenPhang(M.t0) + tia(150, 150, 24, M.t1, 460, .06)
      // cánh dơi
      + [1, -1].map(s => nhom(150, 0, 0, khoi('M22 168C44 128 70 104 104 86C110 104 124 118 132 122C122 134 122 156 126 176C112 172 100 180 96 196C84 188 70 194 64 208C54 198 40 198 28 206Z', M.p2, M.p1, 5, 2.100) + net('M104 86C78 116 50 144 28 176M104 86C96 118 92 156 96 196M104 86C84 124 70 160 64 208M104 86C110 118 118 150 126 176', 1.700), 1, s < 0)).join('')
      // bệ đá và vòng xích
      + khoi('M96 296H204V312H196V424H104V312H96Z', M.a1, M.a0, 8, 2.200) + ve('M88 418H212V440H88Z', M.a1, 2.100) + ve('M88 296H212V310H88Z', M.a2, 2.100) + tron(150, 342, 10, 'none', 7) + tron(150, 342, 10, 'none', 3.200, M.a3)
      // chân lông lá có vuốt
      + [1, -1].map(s => nhom(150, 0, 0, khoi(K('6,232 34,226 52,246 50,270 40,284! 44,300 38,308! 22,308! 26,288 28,270 14,262'), M.h4, M.t2, 5, 2) + nep('34,240 40,254 38,270|24,240 28,252 26,262', 1.300) + ve('M20 306L14 320L24 314L28 324L34 314L44 320L40 304Z', M.vg2, 1.700), 1, s < 0)).join('')
      + khoi(K('126,150 108,168 112,204 122,232 150,244 178,232 188,204 192,168 174,150'), M.h3, M.h4, 6, 2.200) + net('M150 176V228M130 188C136 196 144 196 148 192M170 188C164 196 156 196 152 192M132 210Q150 218 168 210', 1.500) + ve(K('122,226 150,236 178,226 184,250 166,262 150,272 134,262 116,250'), M.t2, 1.900) + nep('132,234 134,248 140,260|150,238 150,252 150,266|168,234 166,248 160,260', 1.300)
      // tay giơ lên và tay chúc đuốc
      + ong('116,166 82,158 74,124', [[0, 14], [.5, 11], [1, 8]], M.h3, M.h4) + tay(73, 116, .58, -94, 'xoe', true, M.h3)
      + ong('184,166 214,178 230,202', [[0, 14], [.5, 11], [1, 8]], M.h3, M.h4) + net('M234 184V236', 9) + net('M234 184V236', 5, M.h2) + ve('M234 292C222 276 218 262 226 244C224 256 230 258 232 248C234 236 244 238 246 252C250 264 244 278 234 292Z', M.c4, 1.900) + ve('M234 280C228 270 228 260 233 252C240 258 240 270 234 280Z', M.vg, 1.200) + ve('M225 232H243L240 244H228Z', M.vg, 1.700) + tay(233, 200, .54, 92, 'nam', false, M.h3)
      // đầu quỷ sừng dê
      + ve(K('120,94 96,84 78,62 74,34! 90,52 108,58 126,66 134,80'), M.a2, 2.100) + ve(K('180,94 204,84 222,62 226,34! 210,52 192,58 174,66 166,80'), M.a2, 2.100) + net('M88 58L98 66M98 66L106 76M212 58L202 66M202 66L194 76', 1.500)
      + ve(K('114,112! 92,104 80,108! 92,122 114,128!'), M.h3, 1.900) + ve(K('186,112! 208,104 220,108! 208,122 186,128!'), M.h3, 1.900)
      + khoi(K('150,72 172,78 184,100 182,126 170,146 160,160 150,176! 140,160 130,146 118,126 116,100 128,78'), M.h3, M.h4, 5, 2.200)
      + nhom(150, 118, 0, mat(-17, 0, 'mo', 1.100, true) + mat(17, 0, 'mo', 1.100) + may1(-17, -13, 'nghiem', M.t1, 1.300, true) + may1(17, -13, 'nghiem', M.t1, 1.300) + net('M-5 -2C-4 8 -10 14 -8 18C-4 22 4 22 8 18C10 14 4 8 5 -2M-4 18h.1M4 18h.1', 1.700) + ve('M-14 27C-7 23 7 23 14 27C8 36 -8 36 -14 27Z', M.t0, 1.500) + ve('M-9 27L-7 32L-4.500 27.200ZM9 27L7 32L4.500 27.200Z', M.h0, .8))
      + ve(K('140,150 150,154 160,150 158,170 150,186! 142,170'), M.t1, 1.900) + sao(150, 88, 11, M.vg, 1.400, 5, .42, 90)
      + net('M141 342C116 340 88 350 84 366M159 342C184 340 212 350 216 366', 6) + `<path d="M141 342C116 340 88 350 84 366M159 342C184 340 212 350 216 366" fill="none" stroke="${M.a2}" stroke-width="3.400" stroke-dasharray="6 2.500"/>`
      + ve('M0 436H300V460H0Z', M.t1, 1.900) + nguoi2(76, M.p4, M.p3, true) + nguoi2(224, M.k3, M.k2, false, true);
  };

  // XVI. Tòa Tháp
  VE['chinh-16'] = () => {
    const giot = (x, y, g = 0) => nhom(x, y, g, ve('M0 -7C4 -1 5 2 0 6C-5 2 -4 -1 0 -7Z', M.vg, 1.200));
    const roi = (x, y, goc, ao, ao2, lat, mu) => nhom(x, y, goc, ong('-8,-44 -20,-66 -12,-88', [[0, 9], [1, 6]], M.h0, M.h1) + chanGiay(-12, -93, .6, -70, M.t2) + ong('8,-44 20,-62 32,-76', [[0, 9], [1, 6]], M.h0, M.h1) + chanGiay(35, -79, .6, -30, M.t2)
      + tayAo('-14,-10 -34,2 -48,18', ao, ao2, { r: [9, 9, 9], vien: M.v }) + tay(-52, 24, .4, 130, 'xoe') + tayAo('14,-10 34,4 44,22', ao, ao2, { r: [9, 9, 9], vien: M.v }) + tay(47, 28, .4, 60, 'xoe')
      + khoi(K('-18,-6! 0,-1 18,-6! 16,-26 26,-52! 8,-60 -8,-54 -26,-58! -16,-28'), ao, ao2, 4, 2) + nep('-8,-20 -10,-38 -16,-54|8,-20 10,-38 14,-54', 1.300) + ve('M-16 -26C-6 -22 6 -22 16 -26V-32C6 -29 -6 -29 -16 -32Z', M.vg, 1.500)
      + dau(0, 24, .42, { h: 'thang', goc: 180, mat: 'mo', may: 'buon', mieng: 'ho', toc: 'ngan', mt: M.t1, lop: M.h3, mu }), .94, lat);
    return nenPhang(M.t0) + may(-14, 116, 96, M.a0) + may(200, 96, 100, M.a0, { lat: true }) + may(-24, 330, 100, M.a0) + may(214, 336, 108, M.a0, { lat: true }) + may(16, 224, 64, M.t1) + may(222, 214, 70, M.t1, { lat: true })
      // mỏm đá
      + khoi(K('60,460! 78,430 96,408 100,392! 206,392! 212,410 232,432 246,460!'), M.h4, M.t1, 9, 2.200) + net('M110 410L98 436M136 402L130 430M170 404L182 434M200 412L212 440', 1.500)
      // tháp
      + khoi('M112 400L118 176H108V140H120V152H132V140H144V152H156V140H168V152H180V140H192V176H182L188 400Z', M.a2, M.a1, 14, 2.200) + net('M122 360H138M150 372H172M126 330H142M160 300H178M124 280H134M162 340H180M128 194H142M160 188H174M124 246H132M168 256H178', 1.400, M.a0)
      + [[150, 226], [134, 296], [166, 296]].map(([a, b]) => ve(`M${a - 10} ${b + 14}V${b - 6}A10 10 0 0 1 ${a + 10} ${b - 6}V${b + 14}Z`, M.t0, 1.900) + ve(`M${a - 8} ${b + 13}C${a - 14} ${b} ${a - 3} ${b - 6} ${a - 4} ${b - 20}C${a + 3} ${b - 14} ${a + 3} ${b - 8} ${a + 6} ${b - 12}C${a + 14} ${b} ${a + 11} ${b + 8} ${a + 8} ${b + 13}Z`, M.c4, 1.700) + ve(`M${a - 4} ${b + 13}C${a - 6} ${b + 4} ${a} ${b + 2} ${a} ${b - 6}C${a + 6} ${b + 2} ${a + 5} ${b + 8} ${a + 4} ${b + 13}Z`, M.vg, 0)).join('')
      // lửa trên đỉnh, vương miện bật ra
      + ve('M112 152C100 130 116 118 112 100C124 106 128 116 130 122C132 104 144 96 142 78C156 92 158 108 160 118C164 108 170 104 172 94C186 108 184 122 186 130C194 136 194 146 188 152Z', M.c4, 2) + ve('M124 152C120 138 130 132 130 122C138 128 140 134 142 138C146 126 150 118 150 110C160 124 162 132 164 138C170 134 172 130 174 126C182 138 178 146 176 152Z', M.vg, 1.500)
      + nhom(92, 142, -34, vuongMien(M.vg, M.c1), .8)
      // tia sét
      + ve('M284 40L214 92L228 98L176 134L192 138L164 166L226 134L212 128L262 92L246 86Z', M.h0, 2.100) + ve('M284 40L246 86L262 92L212 128L226 134L164 166L212 124L200 118L248 92L232 86Z', M.vg, 0)
      + [[84, 172], [66, 200], [92, 226], [58, 256], [90, 280], [50, 160], [100, 254], [46, 214], [76, 316], [98, 330], [208, 172], [232, 188], [214, 222], [244, 232], [206, 262], [250, 168], [218, 292], [256, 268], [204, 330], [228, 318], [70, 142], [262, 204]].map(([a, b], i) => giot(a, b, i * 23)).join('')
      + roi(68, 346, -14, M.b3, M.b2, false) + roi(234, 350, 12, M.c1, M.c2, true, nhom(0, -2, 0, vuongMien(M.vg, M.c2), .96));
  };

  // XVII. Ngôi Sao
  VE['chinh-17'] = () => nenPhang(M.b2) + ve('M0 40H300V130C200 170 100 170 0 130Z', M.b1, 0)
    + sao(150, 96, 52, M.h0, 2.200, 8, .5, -67.500) + sao(150, 96, 50, M.vg, 1.900, 8, .42) + net(lap(8, i => { const a = i * 45 * RAD; return `M150 96L${f(150 + 44 * Math.cos(a))} ${f(96 + 44 * Math.sin(a))}`; }), 1.200, M.vg2) + tron(150, 96, 8, M.h0, 1.600)
    + [[62, 100, 15], [50, 160, 13], [92, 164, 14], [244, 104, 15], [256, 164, 13], [212, 168, 14], [82, 62, 13]].map(([a, b, r]) => sao(a, b, r, M.h0, 1.700, 8, .45)).join('')
    + nui(250, 300, 70, 62, M.b3, M.b1) + nui(186, 300, 60, 40, M.b3, M.b1) + doi('-10,300 80,286 170,296 310,288', M.k3) + bui(120, 300, 14) + bui(196, 300, 14)
    // cây và con chim
    + ong('52,300 50,268 54,240', [[0, 6], [1, 3.500]], M.h3, M.h4) + [[54, 232, 20], [40, 246, 15], [70, 246, 15]].map(([a, b, r]) => tron(a, b, r, M.k2, 1.800) + tron(a - 3, b - 3, r * .72, M.k3)).join('')
    + nhom(54, 214, 0, net('M-2 0V-10M3 0V-10', 1.700) + ve(K('-18,-10 -10,-20 4,-24 12,-34 18,-40 25,-37 22,-28 16,-18 6,-8'), M.h0, 1.700) + ve('M24 -38C31 -36 35 -31 36 -25C31 -29 27 -31 23 -32Z', M.vg, 1.300) + tron(20, -35.500, 1.300, M.muc) + net('M-14 -10C-6 -18 2 -18 8 -16', 1.300) + ve(K('-18,-10 -28,-6 -30,-12! -20,-17'), M.a1, 1.400))
    + ve(K('150,308! 210,300 310,302! 310,460! 118,460! 134,430 120,404 142,382 130,352 150,334'), M.k2, 2) + ve(K('150,308! 130,352 142,382 120,404 134,430 118,460! -10,460! -10,304! 60,300'), M.b3, 2) + net('M14 334q9 -5 18 0t18 0M70 324q9 -5 18 0t18 0M24 366q9 -5 18 0t18 0M16 436q9 -5 18 0t18 0M72 444q9 -5 18 0t18 0', 1.500, M.h0)
    + net('M52 402a22 6 0 1 0 44 0a22 6 0 1 0 -44 0M40 402a34 10 0 1 0 68 0a34 10 0 1 0 -68 0', 1.500, M.h0)
    // người phụ nữ mặc yếm và váy, quỳ một gối
    + tocSau(160, 224, .5, M.vg2, 124, 58, M.vg)
    + khoi(K('142,316! 176,310! 206,326 228,356 232,392 226,424! 196,430 164,424 140,430 128,424! 144,398 128,392 106,400! 98,382 104,358 122,336'), M.p4, M.p3, 7, 2.200) + nep('148,324 128,346 112,384|160,322 164,356 156,416|176,322 196,360 206,420|150,330 142,360 140,392', 1.600) + cat(K('142,316! 176,310! 206,326 228,356 232,392 226,424! 196,430 164,424 140,430 128,424! 144,398 128,392 106,400! 98,382 104,358 122,336'), net('M96 396Q116 380 146 394M126 420Q176 414 230 418', 3, M.v))
    + ong('112,398 108,404 106,410', [[0, 7.500], [1, 6]], M.da, M.da2) + banChan(104, 412, .72, 176, true) + banChan(224, 428, .72, 6)
    + khoi(K('138,268 148,258! 174,258! 188,268 186,292 178,314! 142,318! 140,292'), M.da, M.da2, 4, 2) + khoi(K('148,262! 162,272 176,262! 184,286 178,312! 143,316! 138,290'), M.c1, M.c2, 5, 2) + net('M148 262Q150 254 154 250M176 262Q174 254 170 250', 1.900, M.c1)
    + ve('M140 308C154 314 166 312 180 306V316C166 322 154 324 140 319Z', M.vg, 1.700)
    // bình rót xuống hồ
    + ve(thuon('72,332 68,360 72,396', [[0, 3], [.6, 5], [1, 7]], 14), M.b4, 1.700) + net('M71 340C68 360 71 376 72 392', 1.100, M.h0)
    + nhom(86, 318, -66, ve('M-9 -30H9L7 -22C22 -14 24 12 10 26H-10C-24 12 -22 -14 -7 -22Z', M.c3, 2) + ve('M3 -22C16 -14 18 12 6 26H10C24 12 22 -14 7 -22Z', M.h3, 0) + ve('M-20 -4C-8 2 8 2 20 -4V4C8 10 -8 10 -20 4Z', M.b2, 1.600) + net('M8 -24C22 -26 28 -12 20 -4', 2.400) + net('M-9 -30H9L7 -22C22 -14 24 12 10 26H-10C-24 12 -22 -14 -7 -22Z', 2)) + ong('142,272 116,292 98,308', [[0, 9], [.5, 7], [1, 5.500]], M.da, M.da2) + tay(98, 308, .44, 146, 'nam', true)
    // bình rót xuống đất
    + ve(thuon('250,352 254,376 250,408', [[0, 3], [.6, 4.500], [1, 6]], 14), M.b4, 1.700) + net('M236 414C228 422 222 430 218 440M250 412V440M262 414C268 422 272 432 274 440', 4.500) + net('M236 414C228 422 222 430 218 440M250 412V440M262 414C268 422 272 432 274 440', 2.200, M.b4)
    + nhom(236, 336, 66, ve('M-9 -30H9L7 -22C22 -14 24 12 10 26H-10C-24 12 -22 -14 -7 -22Z', M.c3, 2) + ve('M3 -22C16 -14 18 12 6 26H10C24 12 22 -14 7 -22Z', M.h3, 0) + ve('M-20 -4C-8 2 8 2 20 -4V4C8 10 -8 10 -20 4Z', M.b2, 1.600) + net('M-8 -24C-22 -26 -28 -12 -20 -4', 2.400) + net('M-9 -30H9L7 -22C22 -14 24 12 10 26H-10C-24 12 -22 -14 -7 -22Z', 2)) + ong('186,272 206,298 222,322', [[0, 9], [.5, 7], [1, 5.500]], M.da, M.da2) + tay(222, 322, .44, 40, 'nam')
    + co(161, 262, 8, 14) + dau(160, 224, .5, { h: 'ba', lat: true, goc: 14, toc: 're', mt: M.vg2, lop: M.vg, mm: M.h4, mat: 'xuong', mieng: 'cuoi', mu: sen(-14, -56, 26, { sw: 2.600 }) });

  // XVIII. Mặt Trăng
  VE['chinh-18'] = () => nenPhang(M.b2) + ve('M0 200C80 180 220 180 300 200V300H0Z', M.b3, 0)
    // trăng có mặt, tia và giọt vàng
    + nhom(150, 112, 0, lap(16, i => `<g transform="rotate(${i * 22.500})">${i % 2 ? ve('M-5 -50L0 -66L5 -50Z', M.vg, 1.500) : ve('M-7 -50L0 -84L7 -50Z', M.h0, 1.600)}</g>`) + tron(0, 0, 52, M.h0, 2) + trangMat(4, 0, .98, false, M.vg, M.vg2))
    + [[60, 112], [84, 158], [46, 160], [110, 192], [78, 200], [150, 198], [190, 192], [222, 200], [216, 158], [240, 112], [254, 160], [132, 224], [168, 224], [40, 208], [262, 208]].map(([a, b]) => ve(`M${a} ${b - 9}C${a + 4} ${b - 1} ${a + 6} ${b + 3} ${a} ${b + 7}C${a - 6} ${b + 3} ${a - 4} ${b - 1} ${a} ${b - 9}Z`, M.vg, 1.200)).join('')
    + nui(118, 300, 60, 56, M.b1, M.b0) + nui(196, 300, 66, 66, M.b1, M.b0) + nui(150, 302, 50, 40, M.b2, M.b1)
    + doi('-10,298 80,288 150,296 220,288 310,298', M.k3) + thap(44, 316, 42, 112, M.a2, M.a1, M.vg) + thap(256, 316, 42, 112, M.a2, M.a1, M.vg)
    + doi('-10,322 70,310 150,320 230,310 310,322', M.k2)
    + ve(K('144,298! 156,298! 162,316 146,336 168,358 154,380 172,402! 130,402! 132,380 144,358 126,336 142,316'), M.h1, 1.900) + bui(40, 372, 18, M.k3) + bui(262, 372, 18, M.k3)
    + choTru(84, 386, .92, M.h2, M.h3) + choTru(218, 386, .92, M.a1, M.a0, true, true)
    // ao và con tôm
    + ve(K('-10,408! 60,392 120,398 150,394 190,398 240,392 310,408! 310,470! -10,470!'), M.b3, 2.100) + net('M20 424q10 -5 20 0t20 0M232 420q10 -5 20 0t20 0M40 442q10 -5 20 0t20 0M212 440q10 -5 20 0t20 0', 1.500, M.h0) + bau(150, 428, 40, 9, M.b2, 1.500) + cat('M60 340H240V430C200 440 100 440 60 430Z', tomHum(150, 420, .82)) + net('M112 430q18 8 38 8t38 -8', 1.800, M.h0) + bui(18, 414, 26, M.k2) + bui(284, 414, 26, M.k2);

  // XIX. Mặt Trời
  VE['chinh-19'] = () => nenPhang(M.b4) + matTroi(150, 116, 52, { n: 22, dai: 1.700 })
    // tường gạch và hoa hướng dương
    + [[44, 226, 17], [92, 212, 18], [212, 212, 18], [260, 226, 17]].map(([a, b, r]) => net(`M${a} ${b}V300`, 5) + net(`M${a} ${b}V300`, 2.400, M.k3) + laNho(a, b + 34, 22, -28) + laNho(a, b + 40, 22, 208) + huongDuong(a, b, r)).join('')
    + ve('M0 262H300V330H0Z', M.a2, 2) + ve('M0 256H300V268H0Z', M.a3, 2) + net('M0 288H300M0 308H300M40 268V288M96 268V288M210 268V288M264 268V288M18 288V308M70 288V308M238 288V308M288 288V308M44 308V330M254 308V330', 1.400, M.a0)
    + ve('M0 328H300V460H0Z', M.k3, 2) + ve('M0 408C90 396 210 396 300 408V460H0Z', M.k2, 2)
    // cờ đỏ cam
    + net('M218 396L236 156', 6.500) + net('M218 396L236 156', 3.200, M.h2) + khoi(K('236,162! 264,170 276,200 262,232 276,268 266,306 280,346 262,384! 236,372 222,342 236,300 226,262 238,224 228,196'), M.c4, M.c1, 7, 2.200) + nep('246,176 254,206 246,240|252,250 258,284 250,316|242,310 254,340 256,372', 1.600)
    + nhom(154, 424, 0, ngua(0, 0, 1.060, { dang: 'dung', m: M.h0, toi: M.h1, bom: M.h1, cuong: null, lat: true, dau: 8 }))
    // đứa trẻ mặc yếm đỏ, dang tay
    + ong('156,292 128,304 118,332', [[0, 12], [.5, 10], [1, 6.500]], M.da, M.da2) + banChan(116, 338, .66, 160, true)
    + khoi(K('134,246 142,238! 170,238! 178,246 180,270 176,298! 138,300! 132,270'), M.da, M.da2, 4, 2) + khoi(K('142,242! 156,252 170,242! 180,276 184,302 156,312 128,302 132,276'), M.c1, M.c2, 5, 2.100) + net('M130 299C142 306 170 308 182 299', 2.800, M.vg) + net('M142 242Q146 234 150 230M170 242Q166 234 162 230', 2, M.c1) + hoa(156, 280, 11, M.vg, M.c1)
    + ong('136,250 108,246 88,228', [[0, 8.500], [.5, 7], [1, 5]], M.da, M.da2) + tay(88, 228, .42, -140, 'xoe', true) + ong('176,250 202,254 222,240', [[0, 8.500], [.5, 7], [1, 5]], M.da, M.da2) + tay(222, 240, .42, -20, 'nam')
    + co(156, 240, 7, 10) + dau(156, 208, .58, { h: 'thang', be: true, mat: 'mo', mieng: 'cuoi', mu: traiDao() + [-38, -20, 0, 20, 38].map((a, i) => huongDuong(a, [-34, -48, -54, -48, -34][i], 11)).join('') })
    + bui(30, 440, 22, M.k3) + bui(272, 440, 22, M.k3);

  // XX. Phán Xét
  VE['chinh-20'] = () => {
    const hom = (x, y, w, h, lat) => nhom(x, y, 0, khoi(`M${-w / 2} 0L${-w / 2 + 8} ${-h}H${w / 2 - 8}L${w / 2} 0V20H${-w / 2}Z`, M.h3, M.h4, 6, 2) + ve(`M${-w / 2 + 6} ${-h + 5}H${w / 2 - 6}L${w / 2 - 10} ${-h - 5}H${-w / 2 + 10}Z`, M.t0, 1.700), 1, lat);
    const dungDay = (x, y, k, ao, ao2, o, len = true) => nhom(x, y, 0, khoi(K('-22,4! -20,-20 -24,-44 -12,-56! 12,-56! 24,-44 20,-20 22,4!'), ao, ao2, 4, 2) + nep('-8,-40 -10,-20 -8,0|8,-40 10,-20 8,0', 1.300)
      + (len ? tayAo('-18,-48 -34,-62 -30,-90', ao, ao2, { r: [8, 8, 8], vien: M.v }) + tay(-29, -98, .38, -84, 'xoe', true) + tayAo('18,-48 34,-62 30,-90', ao, ao2, { r: [8, 8, 8], vien: M.v }) + tay(29, -98, .38, -96, 'xoe') : tayAo('-18,-48 -28,-30 -6,-28', ao, ao2, { r: [8, 8, 8], vien: M.v }) + tayAo('18,-48 28,-30 6,-28', ao, ao2, { r: [8, 8, 8], vien: M.v }) + tay(-2, -32, .4, -90, 'chap'))
      + co(0, -57, 6, 10) + dau(0, -84, .4, o), k);
    return nenPhang(M.b4) + tia(150, 110, 24, M.h0, 420, .06)
      + nui(40, 336, 74, 104, M.a3, M.b4, {}) + nui(110, 336, 64, 72, M.a3, M.b4) + nui(196, 336, 70, 84, M.a3, M.b4) + nui(266, 336, 70, 112, M.a3, M.b4)
      + ve('M0 330H300V460H0Z', M.b3, 1.900) + net('M20 344q10 -5 20 0t20 0M118 340q10 -5 20 0t20 0M230 346q10 -5 20 0t20 0M176 352h24', 1.400, M.h0)
      // thiên thần thổi kèn
      + canhLong(178, 124, 1, 4, M.p3, M.p2, M.p4) + canhLong(118, 124, 1, -4, M.p3, M.p2, M.p4, true)
      + khoi(K('118,142 134,126! 164,126! 182,142 186,180 196,214! 102,214! 112,180'), M.b2, M.b1, 6, 2.100) + nep('132,160 126,186 122,210|150,164 150,188 150,210|168,160 174,186 178,210', 1.400)
      + co(149, 130, 8, 14) + tocSau(149, 94, .46, M.c4, 56, 52, M.vg) + dau(149, 96, .48, { h: 'thang', toc: 're', mt: M.c4, lop: M.vg, mm: M.c2, mat: 'xuong', mieng: 'ho', mu: [[-28, -56], [-10, -70], [10, -70], [28, -56]].map(([a, b], i) => ve(`M${a - 8} ${b + 8}C${a - 8} ${b - 6} ${a} ${b - 10} ${a + (i - 1.500) * 5} ${b - 24}C${a + 8} ${b - 8} ${a + 9} ${b} ${a + 8} ${b + 8}Z`, i % 2 ? M.vg : M.c1, 3)).join('') })
      // kèn và lá cờ trắng thập đỏ
      + khoi('M146 112L150 112L156 176C158 192 168 200 178 208C164 214 138 214 124 208C134 200 140 192 142 176Z', M.vg, M.vg2, 3, 2) + bau(151, 208, 27, 6, M.vg2, 1.900) + net('M141 178Q149 182 157 178M144 140Q149 143 153 140', 1.700)
      + ve('M154 142H206V188H157Z', M.h0, 2) + ve('M174 142H186V188H174Z', M.c1, 0) + ve('M155 159H206V171H156Z', M.c1, 0) + net('M154 142H206V188H157Z', 2)
      + tayAo('122,146 106,162 112,178 134,176', M.b2, M.b1, { r: [12, 12, 11], vien: M.v }) + tay(136, 172, .42, -10, 'nam') + tayAo('178,146 184,136 166,130', M.b2, M.b1, { r: [12, 11, 10], vien: M.v }) + tay(162, 130, .42, 184, 'nam', true)
      + may(20, 234, 120, M.h0) + may(160, 234, 122, M.h0, { lat: true }) + may(84, 244, 132, M.h0)
      // người đứng dậy phía xa
      + [[112, 350], [150, 346], [190, 350]].map(([x, y], i) => dungDay(x, y, .5, M.a3, M.a2, { h: 'thang', mat: 'nham', toc: i === 1 ? 're' : 'ngan', mt: M.a0, lop: M.a1, mieng: 'cuoi' }) + hom(x, y + 6, 44, 10)).join('')
      // ba người phía trước
      + dungDay(62, 422, 1.040, M.k3, M.k2, { h: 'ba', goc: -14, toc: 'bui', mat: 'len', mieng: 'cuoi' }) + hom(62, 436, 88, 20) 
      + dungDay(240, 422, 1.040, M.p4, M.p3, { h: 'ba', lat: true, goc: -14, toc: 're', mt: M.h4, lop: M.h2, mat: 'len', mieng: 'cuoi' }) + hom(240, 436, 88, 20, true)
      + khoi(K('134,440! 136,412 130,398 142,388! 160,388! 172,398 166,412 168,440!'), M.c1, M.c2, 4, 2) + tayAo('134,396 120,380 124,356', M.c1, M.c2, { r: [7, 7, 7], vien: M.v }) + tay(125, 350, .34, -84, 'xoe', true) + tayAo('168,396 182,380 178,356', M.c1, M.c2, { r: [7, 7, 7], vien: M.v }) + tay(177, 350, .34, -96, 'xoe') + dau(151, 372, .36, { h: 'lung' }) + hom(151, 444, 70, 16);
  };

  // XXI. Thế Giới
  VE['chinh-21'] = () => {
    const vong = lap(44, i => { const a = i / 44 * Math.PI * 2, x = 150 + 80 * Math.cos(a), y = 246 + 142 * Math.sin(a), g = Math.atan2(142 * Math.cos(a), -80 * Math.sin(a)) / RAD; return laNho(x, y, 27, g + 34, i % 2 ? M.k3 : M.k4, M.k2) + laNho(x, y, 27, g - 34, i % 2 ? M.k4 : M.k3, M.k2); });
    const no = (x, y, g) => nhom(x, y, g, ve('M-4 0C-18 -14 -28 -8 -26 2C-24 12 -12 10 -4 4ZM4 0C18 -14 28 -8 26 2C24 12 12 10 4 4Z', M.c1, 1.900) + ve('M-4 2L-16 24L-6 22L0 8L6 22L16 24L4 2Z', M.c2, 1.800) + ve('M-7 -6H7V8H-7Z', M.c1, 1.900) + net('M-12 0C-16 -2 -20 0 -21 3M12 0C16 -2 20 0 21 3', 1.200));
    return nenPhang(M.b3) + tia(150, 246, 28, M.b4, 460, .05) + [[84, 60, 60], [150, 56, 54], [18, 230, 50], [236, 238, 50]].map(([a, b, w], i) => may(a, b, w, M.b4, { lat: i % 2 })).join('')
      + bonGoc(false, 92, 388) + bau(150, 246, 80, 142, M.b2, 9) + vong
      + no(150, 104, 0) + no(150, 388, 180)
      // người múa: áo choàng nhẹ, dải khăn tía
      + tocSau(150, 172, .46, M.h3, 96, 58, M.vg)
      + ong('154,284 158,326 150,358', [[0, 14], [.6, 9], [1, 6]], M.da, M.da2) + banChan(149, 366, .72, 74) 
      + ong('142,288 118,312 146,336', [[0, 13], [.5, 9], [1, 6]], M.da, M.da2) + banChan(147, 338, .66, 20)
      + khoi(K('130,216 140,206! 160,206! 170,216 168,240 164,262 184,300 188,332! 166,326 148,334 132,322 112,326! 122,298 138,262 132,240'), M.h0, M.h1, 6, 2.200) + nep('144,268 132,296 124,318|154,268 156,298 150,324|162,268 172,296 178,322', 1.500) + ve('M136 256C146 262 156 262 166 256V265C156 271 146 271 136 265Z', M.vg, 1.700)
      + khoi(K('96,242! 104,222 126,214 146,226 164,246 182,262 206,258! 212,274 194,298 200,326! 188,340 178,316 180,290 164,272 142,256 124,240 112,246 104,264!'), M.p3, M.p2, 5, 2.100) + nep('116,226 140,236 166,264|190,272 188,294 192,322', 1.400)
      + tayAo('134,218 114,232 100,222', M.h0, M.h1, { r: [9, 9, 9], vien: M.v }) + net('M88 192L92 250', 6.500) + net('M88 192L92 250', 3.400, M.h0) + tron(88, 191, 3.500, M.vg, 1.400) + tron(92, 251, 3.500, M.vg, 1.400) + tay(98, 220, .4, 190, 'nam', true)
      + tayAo('166,218 188,230 202,218', M.h0, M.h1, { r: [9, 9, 9], vien: M.v }) + net('M214 188L208 246', 6.500) + net('M214 188L208 246', 3.400, M.h0) + tron(214, 187, 3.500, M.vg, 1.400) + tron(208, 247, 3.500, M.vg, 1.400) + tay(204, 216, .4, -14, 'nam')
      + co(150, 210, 7.500, 13) + dau(150, 174, .47, { h: 'ba', lat: true, goc: 4, toc: 're', mt: M.h3, lop: M.vg, mm: M.h4, mat: 'mo', mieng: 'cuoi', mu: net('M-34 -36C-16 -56 14 -58 34 -44', 8) + net('M-34 -36C-16 -56 14 -58 34 -44', 4, M.c1) + laNho(-10, -56, 20, -130) + laNho(8, -58, 20, -60) });
  };

  /* ================= 12. MƯỜI SÁU LÁ MẶT NGƯỜI ================= */
  // Mũ trụ hở mặt (toạ độ đầu, mặt chếch hoặc nghiêng về +x)
  const muTru = (m = M.a2, toi = M.a1, vien = M.vg, them = '') => them + ve(K('-32,30! -46,6 -46,-34 -30,-66 2,-76 30,-62 41,-34! 24,-46 4,-44 -14,-30 -22,-4 -22,26!'), m, 3.800) + ve(K('2,-76 30,-62 41,-34! 24,-46 14,-46!'), toi, 0) + net('M41 -34C24 -46 4 -44 -14 -30C-20 -18 -22 0 -22 26', 7) + net('M41 -34C24 -46 4 -44 -14 -30C-20 -18 -22 0 -22 26', 3.400, vien) + net('M-38 -36C-28 -56 -10 -66 6 -66', 2);
  const longLua = (m = M.c1, m2 = M.c4, m3 = M.vg) => ve(K('-4,-72! -8,-100 -30,-118! -40,-98 -62,-96! -58,-78 -78,-64! -62,-52 -66,-32! -44,-40 -30,-58!'), m, 3.800) + ve(K('-10,-74! -16,-92 -30,-104! -36,-86 -52,-84! -46,-68 -58,-58! -42,-54 -30,-62!'), m2, 0) + ve(K('-16,-74! -28,-90! -32,-76 -42,-70! -30,-64!'), m3, 0);
  // Thị đồng: áo ngắn tới gối, quần, giày; (x) là trục người, đất ở y = 408
  function thiDong(x, { ao, ao2, quan = M.h0, quan2 = M.h1, giay = M.t1, hs = '', vien = M.vg, dai = M.vg, bay = 0, cheo = M.h0 } = {}) {
    const d = K(`${x - 13},158! ${x + 13},158! ${x + 30},170 ${x + 27},200 ${x + 22},228 ${x + 34 + bay * .5},268 ${x + 44 + bay},304! ${x + 22 + bay * .7},298 ${x + bay * .4},308 ${x - 22 + bay * .3},299 ${x - 44 + bay * .2},306! ${x - 34},268 ${x - 22},228 ${x - 27},200 ${x - 30},170`);
    return ong(`${x + 14},296 ${x + 20},350 ${x + 24},384`, [[0, 14], [1, 8.500]], quan, quan2) + chanGiay(x + 26, 400, 1, 4, giay) + ve(`M${x + 14} 376L${x + 33} 373L${x + 34} 394L${x + 17} 397Z`, giay, 1.700)
      + ong(`${x - 14},296 ${x - 16},350 ${x - 14},386`, [[0, 14], [1, 8.500]], quan, quan2) + chanGiay(x - 14, 403, 1, 0, giay) + ve(`M${x - 24} 378L${x - 4} 377L${x - 3} 397L${x - 24} 398Z`, giay, 1.700)
      + khoi(d, ao, ao2, 6, 2.100, hs) + cat(d, net(d, 7, vien) + net(d, 2)) + nep(`${x - 14},238 ${x - 24},268 ${x - 28},298|${x},240 ${x + bay * .2},270 ${x + bay * .4},300|${x + 14},238 ${x + 24 + bay * .3},268 ${x + 28 + bay * .7},296`, 1.500)
      + net(`M${x + 13} 158C${x + 6} 176 ${x - 6} 190 ${x - 25} 202`, 6.500) + net(`M${x + 13} 158C${x + 6} 176 ${x - 6} 190 ${x - 25} 202`, 3.600, cheo) + net(`M${x - 13} 158Q${x - 8} 168 ${x + 1} 176`, 6.500) + net(`M${x - 13} 158Q${x - 8} 168 ${x + 1} 176`, 3.600, cheo)
      + ve(`M${x - 24} 222Q${x} 229 ${x + 24} 222L${x + 25} 233Q${x} 240 ${x - 25} 233Z`, dai, 1.700);
  }

  VE['wands-11'] = () => {
    const x = 128, hs = [[112, 252, 80], [146, 256, 100], [122, 284, 10], [112, 200, -60], [144, 204, -120], [158, 288, 190]].map(([a, b, g]) => kyNhong(a, b, .46, g, M.c1, M.c2)).join('');
    return nenPhang(M.h1) + tia(230, 120, 24, M.h0, 460, .04) + tron(52, 96, 26, M.c4, 2) + kimTu(60, 340, 54) + kimTu(122, 344, 40, M.h2, M.h3) + kimTu(250, 342, 60)
      + doi('-10,340 80,332 180,342 310,332', M.c3) + doi('-10,392 100,382 200,392 310,384', M.h3) + net('M30 420h40M120 430h50M210 418h46M60 438h30', 1.500, M.h4) + bui(34, 402, 16, M.k3) + bui(276, 400, 18, M.k3)
      + khoi(K('112,164! 96,180 90,240 80,310 70,350! 100,344 128,350 156,344 170,350! 168,300 160,200 146,164!'), M.c1, M.c2, 6, 2.100)
      + gay(200, 412, 194, 74, 6.500, [[.97, 1, 24], [.9, -1, 24], [.99, -1, 20], [.72, 1, 20], [.55, -1, 17]])
      + thiDong(x, { ao: M.vg, ao2: M.vg2, quan: M.c4, quan2: M.c1, giay: M.t2, hs, vien: M.c1, dai: M.k2 })
      + tayAo('152,174 180,196 186,190', M.vg, M.vg2, { r: [13, 13, 12], vien: M.c1 }) + tay(188, 186, .5, -14, 'nam') + tayAo('104,174 122,222 178,236', M.vg, M.vg2, { r: [13, 14, 12], vien: M.c1 }) + tay(186, 238, .5, 2, 'nam')
      + co(x, 164, 9, 14) + dau(x, 122, .56, { h: 'ba', goc: -12, toc: 'ngan', mt: M.t1, lop: M.h3, mat: 'len', mieng: 'cuoi', mu: ve(K('-42,-24! -50,-52 -30,-80 4,-84 34,-70 40,-44! 20,-52 -10,-48 -30,-34!'), M.c1, 3.600) + net('M-42 -24C-28 -42 0 -54 40 -44', 7.500) + net('M-42 -24C-28 -42 0 -54 40 -44', 4, M.vg) + ve('M-26 -62C-40 -88 -70 -100 -90 -92C-72 -84 -62 -66 -44 -46Z', M.c4, 3.400) + net('M-32 -58C-48 -78 -64 -88 -82 -91', 1.800) });
  };
  VE['cups-11'] = () => {
    const x = 156, hs = [[136, 196, 15], [172, 200, 14], [130, 262, 15], [160, 266, 16], [186, 280, 14], [142, 294, 13], [170, 240, 11]].map(([a, b, h], i) => sen(a, b + 6, h, { ngon: M.c1, sw: 1 })).join('');
    return nenPhang(M.h1) + tron(236, 104, 30, M.h0, 1.900) + may(28, 112, 84, M.h0) + may(196, 150, 78, M.h0, { lat: true })
      + song(286, 14, 44, M.b4) + song(312, 16, 52, M.b3, { lech: -20 }) + song(344, 16, 48, M.b2, { lech: -6 }) + net('M24 330q9 -5 18 0t18 0M230 332q9 -5 18 0t18 0M34 368q9 -5 18 0t18 0M226 370q9 -5 18 0t18 0', 1.500, M.h0)
      + ve('M0 392C60 384 220 384 300 394V460H0Z', M.h2, 2.100) + net('M24 414h36M96 430h54M200 418h50M236 438h30', 1.500, M.h3) + bau(46, 436, 9, 5, M.h0, 1.500) + bau(262, 412, 7, 4, M.p4, 1.500)
      + thiDong(x, { ao: M.p4, ao2: M.p3, quan: M.b3, quan2: M.b2, giay: M.b1, hs, vien: M.b2, dai: M.b2 })
      + tayAo('180,174 206,210 180,232', M.b3, M.b2, { r: [14, 15, 13], vien: M.vg }) + tay(176, 236, .48, 150, 'buong', true)
      + tayAo('132,174 104,208 92,204', M.b3, M.b2, { r: [14, 15, 13], vien: M.vg }) + coc(76, 214, 1.120) + nhom(76, 146, 0, cat('M-40 -40H40V9C20 14 -20 14 -40 9Z', ca(4, 0, .95, -74, M.c4, M.c1, M.vg))) + bau(76, 154.500, 18, 3.600, 'none', 1.200) + tay(92, 202, .52, 184, 'nam', true)
      + co(x, 164, 9, 14) + dau(x, 122, .56, { h: 'ba', lat: true, goc: 8, toc: 'ngan', mt: M.h4, lop: M.h2, mat: 'mo', mieng: 'cuoi', mu: ve(K('-44,-16! -54,-46 -30,-82 8,-84 40,-62 42,-38! 20,-50 -8,-48 -30,-32!'), M.b2, 3.600) + ve(K('-40,-28! -56,-8 -60,40 -74,72! -50,66 -38,80! -36,40 -34,6!'), M.b3, 3.600) + net('M-44 -16C-30 -36 0 -56 42 -38', 9) + net('M-44 -16C-30 -36 0 -56 42 -38', 5, M.vg) + net('M-48 10C-50 30 -52 50 -58 66', 1.800) });
  };
  VE['swords-11'] = () => {
    const x = 146;
    return nenPhang(M.b4) + [[14, 96, 88, 0], [196, 86, 90, 1], [168, 176, 100, 1], [-10, 214, 90, 0], [214, 260, 90, 1], [6, 316, 80, 0]].map(([a, b, w, l]) => may(a, b, w, M.h0, { lat: !!l })).join('')
      + [[60, 52], [78, 60], [96, 50], [72, 72], [92, 74], [110, 64], [124, 54], [104, 84], [126, 78], [140, 66]].map(([a, b]) => chimXa(a, b, .8)).join('')
      + nui(40, 380, 50, 60, M.b3, M.b2) + nui(254, 384, 60, 76, M.b3, M.b2) + ong('266,390 258,340 240,306', [[0, 5], [1, 2.500]], M.h4, M.t1) + [[236, 296, 18], [248, 312, 15], [222, 306, 13]].map(([a, b, r]) => bau(a, b, r * 1.200, r * .8, M.k2, 1.700, M.muc, -24)).join('')
      + khoi(K('-10,460! -10,404 40,410 76,392 120,404 170,398 214,406 250,390 310,404! 310,460!'), M.k3, M.k2, 8, 2.200) + net('M40 426l20 -8M110 422l22 4M190 430l24 -8M236 414l18 6M76 442h24', 1.500, M.k1) + bui(64, 402, 18, M.k2)
      + khoi(K('164,164! 190,176 214,196 246,204! 232,224 244,248! 212,248 186,232 170,210!'), M.p2, M.p1, 5, 2.100) + nep('176,180 200,206 232,214|176,196 200,224 230,238', 1.400)
      + thiDong(x, { ao: M.p3, ao2: M.p2, quan: M.vg, quan2: M.vg2, giay: M.c2, vien: M.a3, dai: M.t1, bay: 12 })
      + tayAo('168,176 150,222 112,220', M.a3, M.a1, { r: [13, 13, 12], vien: M.vg }) + tayAo('122,176 98,196 96,204', M.a3, M.a1, { r: [13, 13, 12], vien: M.vg }) + kiem(82, 188, -14, 122, 1.140) + tay(104, 219, .52, 186, 'nam', true) + tay(99, 205, .52, 188, 'nam', true)
      + co(x, 164, 9, 14) + dau(x, 124, .56, { h: 'ba', goc: 4, toc: 'ngan', mt: M.h4, lop: M.h2, mat: 'mo', may: 'nghiem', mieng: 'mim', mu: ve(K('-34,-50! -60,-56 -84,-40 -104,-46! -92,-28 -100,-14! -74,-16 -56,2! -50,-14 -38,-10!'), M.h4, 3.400) + net('M-42 -40C-62 -44 -74 -30 -90 -34M-40 -24C-56 -24 -68 -16 -84 -18', 1.900, M.h2) + net('M-40 -26C-18 -46 12 -56 38 -40', 8) + net('M-40 -26C-18 -46 12 -56 38 -40', 4.400, M.c1) });
  };
  VE['pentacles-11'] = () => {
    const x = 150;
    return nenPhang(M.vg) + tia(150, 106, 24, '#f8d987', 460, .05) + nui(48, 330, 66, 62, M.b3, M.b2) + nui(110, 334, 44, 36, M.b3, M.b2) + cayTan(246, 344, 66, M.k3, M.k2) + cayTan(276, 350, 56, M.k4, M.k3) + cayTan(214, 346, 44, M.k4, M.k3)
      + doi('-10,332 90,320 190,336 310,326', M.k4) + cat('M0 344H300V380H0Z', ve('M190 336H300V384H190Z', M.h3, 0) + net('M200 384L230 336M222 384L248 336M246 384L268 336M270 384L288 336', 2.200, M.h4)) + doi('-10,374 90,362 200,374 310,364', M.k3) + doi('-10,408 90,398 210,408 310,400', M.k2)
      + [[30, 420], [60, 436], [96, 424], [212, 430], [246, 418], [272, 436], [190, 442], [44, 400], [262, 396]].map(([a, b], i) => net(`M${a} ${b}v10`, 1.600, M.k4) + hoa(a, b, 6, i % 2 ? M.h0 : M.c1, M.vg)).join('')
      + khoi(K('134,162! 112,176 104,240 96,316! 122,310 150,316 178,310 204,316! 196,240 188,176 166,162!'), M.h3, M.h4, 6, 2.100)
      + thiDong(x, { ao: M.k3, ao2: M.k2, quan: M.h1, quan2: M.h2, giay: M.h4, vien: M.vg, dai: M.c1 })
      + tien(150, 122, 0) + co(x, 164, 9, 14) + dau(x, 124, .56, { h: 'ba', goc: -8, toc: 'ngan', mt: M.t0, mat: 'len', mieng: 'cuoi', mu: ve(K('-44,-20! -52,-50 -30,-84 6,-86 38,-66 42,-42! 20,-52 -8,-48 -30,-34!'), M.c1, 3.600) + net('M-44 -20C-30 -40 0 -56 42 -42', 9) + net('M-44 -20C-30 -40 0 -56 42 -42', 5, M.c2) + ve(K('-38,-34! -58,-22 -62,20 -72,54! -50,48 -38,62! -36,28 -32,0!'), M.c1, 3.600) + net('M-48 -4C-50 14 -52 32 -56 46', 1.800) })
      + tayAo('176,176 222,212 238,196', M.k3, M.k2, { r: [13, 13, 12], vien: M.vg }) + tay(240, 184, .56, 192, 'ngua', true) + tien(210, 146, 28) + tayAo('124,176 142,222 180,196', M.k3, M.k2, { r: [13, 14, 12], vien: M.vg }) + tay(186, 184, .6, -8, 'ngua');
  };

  /* ---------- bốn Hiệp Sĩ ---------- */
  VE['wands-12'] = () => {
    const hs = [[-10, -150, 60], [10, -140, 100], [-14, -96, 20], [12, -92, 160]].map(([a, b, g]) => kyNhong(a, b, .42, g, M.c1, M.c2)).join('');
    return nenPhang(M.c4) + tia(210, 130, 24, '#f0864e', 460, .05) + tron(248, 88, 26, M.vg, 2) + kimTu(40, 376, 48, M.h2, M.h3) + kimTu(252, 374, 56, M.h2, M.h3) + kimTu(206, 378, 34, M.h2, M.h3)
      + doi('-10,370 90,362 200,374 310,364', M.c3) + doi('-10,412 100,402 200,412 310,404', M.h3) + net('M30 434h40M130 440h50M224 430h46', 1.500, M.h4) + bui(28, 416, 16, M.k3) + bui(280, 414, 16, M.k3)
      + ngua(176, 404, 1.040, { dang: 'chom', m: M.h2, toi: M.h3, bom: M.h4, yen: [M.c1, M.vg, M.c2], cuong: M.k3, mong: M.t1 })
      + nhom(142, 424, -8, ve(K('-16,-172! -40,-164 -70,-140 -96,-142! -84,-120 -98,-98! -60,-94 -30,-104!'), M.c1, 1.900) + nep('-26,-160 -52,-138 -82,-128|-24,-140 -48,-116 -80,-106', 1.300) + nguoiCuoi({ ao: M.vg, ao2: M.vg2, vien: M.c1, hoa: hs })
        + gay(56, -96, 62, -292, 5.500, [[.95, 1, 20], [.86, -1, 20], [.98, -1, 16], [.7, 1, 15]]) + tayAo('8,-162 30,-138 46,-160', M.vg, M.vg2, { r: [12, 11, 10], vien: M.c1 }) + tay(50, -166, .5, -20, 'nam')
        + co(0, -172, 8, 13) + dau(2, -204, .54, { h: 'ba', goc: 4, che: true, mat: 'mo', may: 'nghiem', mieng: 'cuoi', mu: muTru(M.a2, M.a1, M.vg, longLua()) }), 1.040);
  };
  VE['cups-12'] = () => nenPhang(M.h0) + tia(60, 110, 24, M.h1, 460, .05) + nui(60, 324, 60, 90, M.b3, M.b2) + nui(122, 328, 50, 60, M.b4, M.b3) + nui(262, 326, 66, 110, M.b3, M.b2, { lech: -10 })
    + doi('-10,322 90,312 200,326 310,316', M.k3) + cayTan(26, 330, 46, M.k4, M.k3) + cayTan(284, 334, 52, M.k4, M.k3)
    + ve(K('-10,356! 80,346 180,352 310,342! 310,376! 200,388 120,384 40,398 -10,396!'), M.b3, 2) + net('M20 372q10 -5 20 0t20 0M210 364q10 -5 20 0t20 0M96 366h30', 1.500, M.h0) + ve(K('-10,398! 40,398 120,386 200,390 310,378! 310,460! -10,460!'), M.k2, 2) + bui(30, 436, 20, M.k3) + bui(276, 430, 22, M.k3) + hoa(56, 440, 6, M.p4) + hoa(246, 440, 6, M.p4)
    + nhom(138, 420, 0, ngua(0, 0, 1.080, { dang: 'di', m: M.a3, toi: M.a2, bom: M.a1, yen: [M.b2, M.vg, M.b1], cuong: M.b2, dau: 10 })
      + nhom(0, 0, 0, ve(K('-10,-176! -34,-162 -52,-122 -74,-94! -46,-84 -22,-92!'), M.b2, 1.900) + nep('-22,-164 -40,-126 -60,-98', 1.400) + nguoiCuoi({ ao: M.b4, ao2: M.b3, vien: M.c1, hoa: [[-10, -152, 0], [8, -138, 0], [-16, -98, 20], [12, -94, -10]].map(([a, b, g]) => ca(a, b, .34, g, M.c4, M.c1, M.vg)).join('') }), 1.080))
    + tayAo('150,242 180,258 206,240', M.a2, M.a1, { r: [13, 12, 11], vien: M.vg }) + coc(228, 238, 1.020, 0) + tay(212, 230, .52, -6, 'nam')
    + co(136, 230, 8, 14) + dau(138, 196, .54, { h: 'ngang', goc: 4, mat: 'mo', mieng: 'cuoi', mm: M.h4, che: true, mu: muTru(M.a2, M.a1, M.vg, '') + canhLong(-14, -44, .66, 28, M.vg, M.vg2, M.c4, true) });
  VE['swords-12'] = () => nenPhang(M.b3) + [[-20, 90, 110, 1], [170, 76, 120, 0], [-30, 200, 90, 1], [206, 190, 110, 0], [214, 292, 100, 0]].map(([a, b, w, l]) => may(a, b, w, M.b4, { lat: !!l }) + net(`M${a + 6} ${b + 9}h${w * .7}M${a + 20} ${b + 15}h${w * .4}`, 1.500, M.h0)).join('')
    + [[252, 366, 46], [276, 372, 36], [30, 372, 40]].map(([a, b, h]) => ong(`${a},${b} ${a + h * .1},${b - h * .5} ${a + h * .5},${b - h * .9}`, [[0, 4], [1, 2]], M.h4, M.t1) + ve(K(`${a - h * .1},${b - h * .8} ${a + h * .2},${b - h * 1.2} ${a + h * .7},${b - h * 1.250} ${a + h * 1.200},${b - h * 1.050}! ${a + h * .8},${b - h * .85} ${a + h * .4},${b - h * .65}`), M.k2, 1.800)).join('')
    + doi('-10,366 80,356 200,370 310,360', M.k3) + doi('-10,410 110,398 210,410 310,402', M.k2) + net('M40 428h60M150 436h70M230 422h40M20 442h40', 1.700, M.k4)
    + nhom(150, 404, 0, ngua(0, 0, 1, { dang: 'phi', m: M.h0, toi: M.h1, bom: M.h1, yen: [M.p2, M.vg, M.p1], cuong: M.b2, lat: true, dau: -6 }))
    + nhom(152, 410, 8, ve(K('-14,-172! -44,-184 -74,-164 -112,-178! -102,-154 -124,-132! -88,-128 -56,-112 -24,-126!'), M.c1, 2) + nep('-24,-166 -58,-154 -100,-162|-26,-148 -64,-136 -104,-140', 1.500) + nguoiCuoi({ ao: M.a3, ao2: M.a2, vien: M.c1, hoa: buom(-2, -148, .56) + buom(2, -94, .42, 20) })
      + kiem(54, -196, 30, 116, 1.080) + tayAo('8,-162 30,-140 46,-170', M.a2, M.a1, { r: [12, 11, 10], vien: M.vg }) + tay(48, -180, .52, -58, 'nam')
      + co(2, -172, 8, 13) + dau(6, -204, .54, { h: 'ngang', goc: 4, che: true, mat: 'mo', may: 'nghiem', mieng: 'ho', mu: muTru(M.a2, M.a1, M.vg, ve(K('-14,-70! -36,-90 -70,-88 -98,-100! -90,-78 -108,-60! -70,-54 -36,-42!'), M.c1, 3.600) + net('M-24 -70C-46 -76 -72 -72 -92 -84M-30 -58C-54 -62 -74 -60 -92 -62', 2)) }), 1.020, true);
  VE['pentacles-12'] = () => nenPhang(M.vg) + tia(150, 120, 22, '#f8d987', 460, .05) + nui(40, 318, 50, 50, M.k4, M.k3) + nui(256, 320, 70, 70, M.k4, M.k3) + cayTan(20, 324, 44) + cayTan(52, 326, 36, M.k4, M.k3)
    + ve('M0 318C100 308 200 312 300 316V400H0Z', M.h2, 2) + net(lap(9, i => `M${150 + (i - 4) * 14} 314L${150 + (i - 4) * 62} 402`), 2.200, M.h3) + net('M0 338H300M0 364H300', 1.200, M.h3)
    + doi('-10,396 100,386 210,398 310,390', M.k3) + doi('-10,428 100,420 200,430 310,424', M.k2) + bui(28, 434, 18, M.k3) + bui(280, 430, 20, M.k3) + bui(214, 440, 14, M.k3, 3)
    + nhom(140, 420, 0, ngua(0, 0, 1.120, { dang: 'dung', m: M.t1, toi: M.t0, bom: M.t0, yen: [M.c1, M.vg, M.c2], cuong: M.vg, mong: M.a0, dau: 12 })
      + nhom(0, 0, 0, nguoiCuoi({ ao: M.c2, ao2: M.t2, vien: M.vg }), 1.080)) + laNho(224, 252, 15, -70) + laNho(222, 254, 14, -120) + laNho(226, 254, 13, -30)
    + tayAo('150,238 180,258 202,240', M.a2, M.a1, { r: [13, 12, 11], vien: M.vg }) + tay(204, 240, .6, -8, 'ngua') + tien(226, 206, 26)
    + co(137, 226, 8, 14) + dau(138, 192, .54, { h: 'ngang', che: true, mat: 'mo', mieng: 'mim', mu: muTru(M.a2, M.a1, M.vg, [[-10, -74, -60], [-6, -76, -100], [-2, -76, -30], [-14, -70, -140]].map(([a, b, g]) => laNho(a, b, 34, g)).join('')) });

  /* ---------- bốn Nữ Hoàng ---------- */
  // Lưng ngai: đỉnh vòm, giữa (x), chân y1, đỉnh y0, nửa rộng w
  const lungNgai = (x, y0, y1, w, m, toi, vien = M.vg) => khoi(K(`${x - w},${y1}! ${x - w},${y0 + w * .6}! ${x - w * .8},${y0 + w * .24} ${x - w * .3},${y0 + w * .1} ${x},${y0 - w * .16}! ${x + w * .3},${y0 + w * .1} ${x + w * .8},${y0 + w * .24} ${x + w},${y0 + w * .6}! ${x + w},${y1}!`), m, toi, 7, 2.200) + net(D(`${x - w + 9},${y1} ${x - w + 9},${y0 + w * .66} ${x - w * .74},${y0 + w * .38} ${x - w * .28},${y0 + w * .25} ${x},${y0 + w * .02}! ${x + w * .28},${y0 + w * .25} ${x + w * .74},${y0 + w * .38} ${x + w - 9},${y0 + w * .66} ${x + w - 9},${y1}`), 1.900, vien);
  const tayNgai = (x, y0, y1, w, m, toi) => khoi(`M${x - w} ${y1}V${y0 + 8}Q${x - w} ${y0} ${x} ${y0}Q${x + w} ${y0} ${x + w} ${y0 + 8}V${y1}Z`, m, toi, 4, 2);
  // Mắt nhìn, tóc, mũ của nữ hoàng dùng chung
  const mienNu = (m = M.vg, da1 = M.c1) => ve('M-34 -46C-34 -68 -18 -78 0 -78C18 -78 34 -68 34 -46Z', da1, 3.600) + ve('M-37 -38C-20 -48 20 -48 37 -38L42 -68L28 -58L20 -82L9 -62L0 -92L-9 -62L-20 -82L-28 -58L-42 -68Z', m, 3.800) + net('M-37 -46C-20 -56 20 -56 37 -46', 2.200) + [[0, -56, 4], [-18, -53, 3], [18, -53, 3]].map(([a, b, r], i) => tron(a, b, r, i ? M.k3 : M.c1, 1.600)).join('') + [[0, -94], [-20, -84], [20, -84], [-42, -70], [42, -70]].map(([a, b]) => tron(a, b, 3.500, M.h0, 2)).join('');

  VE['wands-13'] = () => nenPhang(M.vg) + tia(150, 150, 22, '#f8d987', 460, .06) + kimTu(36, 396, 40) + kimTu(270, 398, 44)
    + ve('M0 392H300V460H0Z', M.c3, 2) + net('M20 416h50M230 410h40M40 440h40M216 436h50', 1.500, M.h3)
    + lungNgai(150, 68, 404, 70, M.c1, M.c2) + dauSuTu(82, 104, .82) + dauSuTu(218, 104, .82) + [[104, 158, 14], [196, 158, 14], [102, 212, 12], [198, 212, 12]].map(([a, b, r]) => net(`M${a} ${b}v34`, 4) + net(`M${a} ${b}v34`, 2, M.k3) + laNho(a, b + 22, 13, a < 150 ? 200 : -20) + huongDuong(a, b, r)).join('')
    + choangNgoi(150, 306, 1.060, M.a2, M.a1, M.vg) + tayNgai(80, 306, 424, 18, M.h2, M.h3) + tayNgai(220, 306, 424, 18, M.h2, M.h3) + dauSuTu(80, 316, .56) + dauSuTu(220, 316, .56)
    + ngoiThang(150, 306, 1.080, { ao: M.vg, ao2: M.vg2, vien: M.c1, dai: M.c1 })
    + gay(56, 432, 66, 106, 6, [[.95, 1, 22], [.88, -1, 22], [.98, -1, 18], [.66, 1, 17], [.5, -1, 15]])
    + tayAo('114,220 86,248 76,256', M.vg, M.vg2, { r: [15, 16, 14], vien: M.c1 }) + tay(76, 262, .52, 178, 'nam', true)
    + net('M226 268C222 236 230 214 232 196', 4) + net('M226 268C222 236 230 214 232 196', 2, M.k3) + laNho(225, 238, 16, -20) + huongDuong(233, 188, 20) + tayAo('186,220 212,252 218,250', M.vg, M.vg2, { r: [15, 16, 14], vien: M.c1 }) + tay(218, 246, .52, -20, 'nam')
    + co(150, 206, 9.500, 18) + tocSau(150, 164, .56, M.c1, 60, 50, M.vg) + dau(150, 164, .57, { h: 'thang', toc: 're', mt: M.c2, lop: M.c4, mm: M.t2, mat: 'mo', mieng: 'cuoi', mu: mienNu(M.vg, M.k2) })
    + meo(150, 446, 1.020);
  VE['cups-13'] = () => {
    const tien2 = (x, y, k, lat) => nhom(x, y, 0, ve(K('-8,4 -12,20 -4,34 12,38! 8,30 16,26! 4,24 6,12 8,2'), M.b3, 1.800) + khoi(K('-10,6! -10,-8 0,-14 10,-8 10,6!'), M.c1, M.c2, 2, 1.700) + net('M9 -6Q18 -10 20 -18M-9 -6Q-16 0 -12 6', 5.500) + net('M9 -6Q18 -10 20 -18M-9 -6Q-16 0 -12 6', 2.800, M.da) + dau(0, -24, .22, { h: 'thang', be: true, mu: traiDao(M.t0) }), k, lat); // tiểu đồng nước đuôi cá
    return nenPhang(M.b4) + may(16, 104, 90, M.h0) + may(196, 92, 88, M.h0, { lat: true }) + nui(272, 300, 46, 60, M.b3, M.b2) + ve('M0 296H300V460H0Z', M.b3, 2) + net('M14 316q10 -5 20 0t20 0M12 344q10 -5 20 0t20 0M240 318q10 -5 20 0t20 0M250 346q10 -5 20 0t20 0', 1.500, M.h0)
      + khoi(K('-10,460! -10,424 40,410 100,404 220,400 310,392! 310,460!'), M.h2, M.h3, 6, 2.100) + [[30, 430, M.h0], [54, 442, M.a2], [76, 426, M.p4], [100, 440, M.h0], [26, 446, M.b4], [240, 424, M.h0], [264, 440, M.p4], [280, 418, M.a2], [218, 442, M.b4], [284, 446, M.h0]].map(([a, b, m], i) => bau(a, b, 7 + i % 3, 4.500 + i % 2, m, 1.500)).join('')
      + khoi(K('112,416! 116,180 122,116 160,86 204,96 232,130 238,200 244,416!'), M.a2, M.a1, 8, 2.200) + net('M126 300C126 200 128 136 160 106C196 108 222 140 226 206V300', 1.900, M.a0)
      // vỏ sò trên đỉnh ngai
      + nhom(180, 100, 6, ve('M0 12C-26 8 -36 -12 -28 -26C-22 -32 -16 -28 -14 -24C-12 -34 -4 -36 0 -28C4 -36 12 -34 14 -24C16 -28 22 -32 28 -26C36 -12 26 8 0 12Z', M.p4, 1.900) + net('M0 10V-24M-3 10L-14 -20M3 10L14 -20M-6 8L-25 -20M6 8L25 -20', 1.300, M.p3))
      + tien2(118, 124, 1, true) + tien2(236, 138, .96) + khoi('M204 312H252V424H204Z', M.a2, M.a1, 5, 2.100) + tien2(230, 356, .92)
      + nhom(176, 304, 0, khoi(K('-26,-94 -44,-60 -54,0 -60,60 -76,96! 40,100! 46,40 40,-50 24,-94'), M.b2, M.b1, 6, 2) + nep('-44,-20 -52,40 -62,90', 1.500), 1, true)
      + ngoiCheo(168, 304, 1.080, { ao: M.h0, ao2: M.b4, than: M.b4, than2: M.b3, vien: M.b2, dai: M.c1, lat: true })
      + net('M108 392q9 -7 18 0t18 0t18 0t18 0', 2.200, M.b3)
      // cốc có nắp cầu kỳ, hai thiên thần nhỏ làm quai
      + coc(84, 262, 1.180) + ve('M62 198C64 186 74 180 84 178C94 180 104 186 106 198C96 203 72 203 62 198Z', M.vg, 1.900) + ve('M82 170H86V178H82ZM78 172.500H90V175.500H78Z', M.vg, 1.300) + net('M68 193C78 188 90 188 100 193', 1.300, M.h4) + canhLong(108, 222, .22, 10, M.h0, M.h1, M.vg) + canhLong(60, 222, .22, -10, M.h0, M.h1, M.vg, true)
      + tayAo('140,222 122,258 108,256', M.b4, M.b3, { r: [14, 15, 14], vien: M.vg }) + tay(104, 254, .52, 186, 'nam', true) + tayAo('196,222 176,276 128,276', M.b4, M.b3, { r: [15, 16, 14], vien: M.vg }) + tay(116, 270, .5, 200, 'ngua', true)
      + co(163, 206, 9, 18) + tocSau(164, 160, .55, M.vg2, 72, 48, M.vg) + dau(160, 164, .57, { h: 'ba', lat: true, goc: 12, toc: 're', mt: M.vg2, lop: M.vg, mm: M.h4, mat: 'xuong', mieng: 'mim', mu: mienNu(M.vg, M.b2) });
  };
  VE['swords-13'] = () => nenPhang(M.b4) + tia(60, 90, 22, M.a3, 460, .05) + [[-20, 330, 110, 0], [210, 336, 110, 1], [-10, 380, 100, 0], [206, 386, 110, 1], [20, 296, 70, 0]].map(([a, b, w, l]) => may(a, b, w, M.h0, { lat: !!l })).join('') + chimXa(212, 70, 1.200)
    + ve('M0 408C80 398 220 398 300 408V460H0Z', M.k3, 2) + cayTan(276, 410, 40, M.k3, M.k2) + cayTan(20, 412, 34, M.k3, M.k2)
    + khoi(K('62,416! 66,180 70,128 96,104 134,110 150,136 156,416!'), M.a2, M.a1, 7, 2.200) + net('M76 300V180C76 146 86 124 106 118C126 120 138 136 142 160V300', 1.800, M.a0)
    + buom(98, 146, .92) + buom(82, 206, .7, -10) + buom(126, 180, .6, 10) + nhom(104, 98, 0, canhLong(8, 4, .3, 10, M.h0, M.h1, M.b4) + canhLong(-8, 4, .3, -10, M.h0, M.h1, M.b4, true) + dau(0, 0, .3, { h: 'thang', be: true, toc: 'ngan', mt: M.h3, mat: 'nham' })) + khoi('M44 316H96V424H44Z', M.a2, M.a1, 5, 2.100) + liem(66, 344, 11, M.vg, 30) + buom(70, 384, .7)
    + nhom(140, 304, 0, khoi(K('-26,-94 -44,-60 -54,0 -60,60 -76,96! 40,100! 46,40 40,-50 24,-94'), M.b2, M.b1, 6, 2) + nep('-44,-20 -52,40 -62,90', 1.500) + [[-52, 24], [-44, -24], [-58, 66]].map(([a, b]) => may(a - 8, b, 24, M.h0, { sw: 1.200 })).join(''))
    + ngoiCheo(148, 304, 1.080, { ao: M.h0, ao2: M.a2, vien: M.c1, dai: M.c1 })
    + tayAo('176,220 210,250 226,226', M.h0, M.a2, { r: [14, 15, 15], vien: M.c1, lot: M.c1 }) + tay(230, 216, .56, -64, 'ngua')
    + tayAo('122,222 96,258 84,270', M.h0, M.a2, { r: [15, 16, 14], vien: M.c1 }) + kiem(62, 250, 0, 152, 1.140) + tay(78, 270, .56, 178, 'nam', true)
    + co(150, 206, 9, 18) + dau(156, 164, .57, { h: 'ngang', toc: 'bui', mt: M.t1, lop: M.h3, mat: 'mo', may: 'buon', mieng: 'mim', mu: net('M-36 -20C-26 -46 4 -58 32 -46', 12) + net('M-36 -20C-26 -46 4 -58 32 -46', 8, M.vg) + buom(4, -60, 1, -8) + buom(-26, -46, .8, -40) });
  VE['pentacles-13'] = () => {
    const gian = [[34, 88, 9], [58, 66, 10], [88, 54, 10], [120, 50, 9], [180, 50, 9], [212, 54, 10], [242, 66, 10], [266, 88, 9], [28, 122, 9], [272, 122, 9], [26, 156, 8], [274, 156, 8]];
    return nenPhang(M.vg) + tia(150, 200, 22, '#f8d987', 460, .05) + nui(40, 330, 56, 76, M.b3, M.b2) + nui(266, 332, 60, 66, M.b3, M.b2) + doi('-10,326 80,316 200,330 310,318', M.k4)
      + ve('M0 352C100 342 200 344 300 352V460H0Z', M.k3, 2) + doi('-10,412 100,404 200,410 310,402', M.k2)
      + net('M26 176C20 100 80 52 150 52C220 52 280 100 274 176', 7) + net('M26 176C20 100 80 52 150 52C220 52 280 100 274 176', 3.600, M.k2) + gian.map(([a, b], i) => laNho(a, b, 20, i * 47) + laNho(a, b, 20, i * 47 + 150)).join('') + gian.map(([a, b, r], i) => hong(a, b, r, i % 3 ? M.c1 : M.p4, i % 3 ? M.c2 : M.p3, i * 21)).join('')
      + khoi(K('58,416! 62,176 72,126 104,98 142,106 160,136 164,416!'), M.a2, M.a1, 7, 2.200) + net('M74 300V180C74 142 90 118 112 114C134 116 146 136 150 160V300', 1.800, M.a0) + dauDe(108, 118, .74) + nho(84, 156, 4, M.c1, M.c4) + nho(134, 156, 4, M.c1, M.c4) + khoi('M40 316H94V424H40Z', M.a2, M.a1, 5, 2.100) + dauDe(66, 338, .82)
      + nhom(140, 304, 0, khoi(K('-26,-94 -44,-60 -54,0 -60,60 -76,96! 40,100! 46,40 40,-50 24,-94'), M.k2, M.k1, 6, 2) + nep('-44,-20 -52,40 -62,90', 1.500))
      + khanTrum(150, 164, .57, M.k3, M.k2, 96, 66) + ngoiCheo(148, 304, 1.080, { ao: M.c1, ao2: M.c2, than: M.h0, than2: M.h1, vien: M.vg, dai: M.k2 })
      + tien(186, 262, 27) + tayAo('178,220 214,246 214,266', M.h0, M.h1, { r: [14, 15, 14], vien: M.vg }) + tay(212, 272, .54, 200, 'buong') + tayAo('122,222 120,272 154,282', M.h0, M.h1, { r: [15, 16, 14], vien: M.vg }) + tay(164, 284, .54, -10, 'buong')
      + co(150, 206, 9, 18) + dau(153, 164, .57, { h: 'ba', goc: 14, toc: 're', mt: M.t0, mat: 'xuong', mieng: 'mim', mu: mienNu(M.vg, M.c1) })
      + tho(256, 440, .92, M.h1, M.h2, true) + bui(28, 446, 20, M.k3) + hoa(222, 442, 6, M.h0) + hoa(284, 422, 6, M.c1, M.vg);
  };

  /* ---------- bốn vị Vua ---------- */
  VE['wands-14'] = () => nenPhang(M.c3) + tia(150, 150, 22, '#edb55f', 460, .06) + ve('M0 396H300V460H0Z', M.h2, 2) + net('M20 420h50M236 416h40M30 442h40M220 440h50', 1.500, M.h3)
    + lungNgai(164, 66, 410, 72, M.c1, M.c2) + dauSuTu(130, 116, .62) + dauSuTu(200, 116, .62) + kyNhong(112, 176, .8, -90, M.t1, M.t0) + kyNhong(218, 176, .8, -90, M.t1, M.t0) + kyNhong(216, 250, .8, -90, M.t1, M.t0) + khoi('M206 316H258V424H206Z', M.h2, M.h3, 5, 2.100) + kyNhong(232, 366, .66, -90, M.c1, M.c2)
    + nhom(176, 306, 0, khoi(K('-26,-94 -46,-60 -58,0 -66,60 -84,96! 40,100! 46,40 40,-50 24,-94'), M.vg, M.vg2, 6, 2) + nep('-44,-20 -52,40 -62,90', 1.500) + kyNhong(-60, 50, .46, 80, M.t1, M.t0) + kyNhong(-52, 0, .46, 80, M.t1, M.t0) + kyNhong(-68, 86, .42, 60, M.t1, M.t0), 1, true)
    + ngoiCheo(162, 306, 1.100, { ao: M.c4, ao2: M.c1, vien: M.vg, dai: M.k2, lat: true })
    + chanGiay(84, 412, .95, 0, M.k2, true) + chanGiay(130, 416, .95, 0, M.k2, true)
    + gay(58, 432, 74, 98, 6, [[.95, 1, 22], [.88, -1, 22], [.98, -1, 18], [.66, 1, 17], [.5, -1, 15]]) + tayAo('130,222 98,254 86,250', M.c4, M.c1, { r: [15, 16, 14], vien: M.vg }) + tay(84, 246, .54, 184, 'nam', true)
    + tayAo('192,222 206,272 168,288', M.c4, M.c1, { r: [15, 16, 14], vien: M.vg }) + tay(160, 288, .52, 176, 'nam', true)
    + net('M136 208C146 222 176 222 188 208', 7) + net('M136 208C146 222 176 222 188 208', 4, M.vg) + tron(161, 224, 6, M.c1, 1.700)
    + co(158, 206, 10, 18) + dau(156, 164, .58, { h: 'ngang', lat: true, toc: 're', mt: M.c2, lop: M.c4, mm: M.c2, mat: 'mo', may: 'nghiem', mieng: 'mim', rau: 'ngan', mr: M.c2, lr: M.c4, mu: vuongMien(M.vg, M.c1) })
    + kyNhong(196, 436, 1, 170, M.c1, M.c2);
  VE['cups-14'] = () => nenPhang(M.h1) + tron(52, 92, 24, M.h0, 1.900) + may(186, 104, 96, M.h0, { lat: true }) + song(286, 12, 44, M.b4) + thuyen(48, 292, .82, M.c1) + song(312, 16, 50, M.b3, { lech: -18 })
    // cá heo nhảy
    + nhom(256, 276, 0, khoi(K('-30,18! -26,-6 -10,-24 12,-26 26,-14! 36,-10! 28,-4 10,-4 -4,8 -14,24!'), M.b2, M.b1, 4, 1.900) + ve('M0 -25C2 -36 10 -40 16 -40C14 -34 14 -28 14 -25Z', M.b1, 1.700) + ve(K('-30,18! -42,22 -44,34! -32,30 -22,36! -14,24!'), M.b2, 1.800) + net('M14 -8C4 -8 -8 0 -16 16', 1.400, M.b4) + tron(17, -16, 1.800, M.h0) + net('M26 -14Q20 -10 14 -11', 1.200), .78)
    + song(344, 16, 46, M.b2, { lech: -8 }) + net('M20 330q9 -5 18 0t18 0M230 332q9 -5 18 0t18 0', 1.500, M.h0)
    + khoi('M62 384H238L250 416H50Z', M.a1, M.a0, 6, 2.100) + khoi(K('82,392! 82,150! 94,116 124,104 150,86! 176,104 206,116 218,150! 218,392!'), M.a2, M.a1, 8, 2.200) + net('M96 300V158C98 134 112 124 132 118L150 106L168 118C188 124 202 134 204 158V300', 1.800, M.a0) + sen(98, 128, 24) + sen(202, 128, 24)
    + choangNgoi(150, 296, 1.080, M.vg, M.vg2, M.c1) + tayNgai(78, 304, 398, 17, M.a2, M.a1) + tayNgai(222, 304, 398, 17, M.a2, M.a1) + ca(78, 340, .56, -90, M.b3, M.b2) + ca(222, 340, .56, -90, M.b3, M.b2)
    + ngoiThang(150, 296, 1.080, { ao: M.b3, ao2: M.b2, vien: M.vg, dai: M.c1 }) + chanGiay(130, 402, .9, 4, M.c2, true) + chanGiay(172, 402, .9, -4, M.c2)
    + net('M124 208C134 236 166 236 176 208', 3.600) + net('M124 208C134 236 166 236 176 208', 1.600, M.vg) + ca(150, 236, .5, 90, M.vg, M.vg2, M.c1)
    + tayAo('114,212 92,250 86,258', M.b3, M.b2, { r: [15, 17, 15], vien: M.vg }) + coc(62, 270, 1.120) + tay(80, 258, .56, 184, 'nam', true)
    + tayAo('186,212 210,250 216,260', M.b3, M.b2, { r: [15, 17, 15], vien: M.vg }) + net('M236 306V218', 8) + net('M236 306V218', 4.400, M.vg) + ve('M236 218C226 212 222 200 228 190C230 196 234 192 236 184C238 192 242 196 244 190C250 200 246 212 236 218Z', M.vg, 1.900) + tron(236, 222, 5, M.c1, 1.600) + tay(220, 262, .56, 4, 'nam')
    + co(150, 198, 10, 18) + dau(150, 154, .58, { h: 'thang', toc: 're', mt: M.h4, lop: M.h2, mm: M.h4, mat: 'mo', mieng: 'mim', rau: 'chom', mr: M.h4, mu: vuongMien(M.vg, M.b2) })
    + song(424, 12, 40, M.b1, { lech: -10, vien: M.b4 });
  VE['swords-14'] = () => nenPhang(M.b4) + [[-10, 130, 88, 0], [212, 122, 92, 1], [-20, 214, 80, 0], [222, 220, 84, 1]].map(([a, b, w, l]) => may(a, b, w, M.h0, { lat: !!l })).join('') + chimXa(238, 74) + chimXa(256, 84)
    + doi('-10,356 80,348 200,356 310,348', M.k4) + [[26, 364, 64], [54, 366, 46], [276, 364, 66], [248, 366, 48]].map(([a, b, h]) => cayBach(a, b, h)).join('') + ve('M0 376C100 368 200 368 300 376V460H0Z', M.k3, 2) + doi('-10,418 100,410 200,418 310,412', M.k2)
    + lungNgai(150, 58, 416, 66, M.a2, M.a1, M.a0) + buom(150, 92, 1.180, 0, M.vg, M.p3) + buom(104, 142, .72, -14) + buom(196, 142, .72, 14) + liem(104, 180, 9, M.vg, 0) + nhom(196, 180, 0, liem(0, 0, 9, M.vg), 1, true)
    + choangNgoi(150, 310, 1.080, M.p2, M.p1, M.a3) + tayNgai(80, 316, 424, 17, M.a2, M.a1) + tayNgai(220, 316, 424, 17, M.a2, M.a1)
    + khanTrum(150, 170, .58, M.c1, M.c2, 96, 70) + ngoiThang(150, 310, 1.080, { ao: M.b3, ao2: M.b2, vien: M.a3, dai: M.c1 }) + chanGiay(130, 416, .9, 4, M.t1, true) + chanGiay(172, 416, .9, -4, M.t1)
    + tayAo('114,226 90,264 82,274', M.b3, M.b2, { r: [15, 17, 15], vien: M.a3 }) + kiem(58, 252, -3, 158, 1.140) + tay(76, 273, .56, 178, 'nam', true)
    + tayAo('186,226 214,260 196,292', M.b3, M.b2, { r: [15, 17, 15], vien: M.a3 }) + tay(192, 298, .54, 150, 'buong', true)
    + co(150, 214, 10, 18) + dau(150, 170, .58, { h: 'thang', toc: 're', mt: M.t1, lop: M.h3, mat: 'mo', may: 'nghiem', mieng: 'mim', rau: 'ngan', mr: M.t1, mu: vuongMien(M.vg, M.p2) });
  VE['pentacles-14'] = () => {
    const nhoAo = [[-38, 10], [-14, 34], [14, 34], [38, 10], [-46, 56], [0, 66], [46, 56], [-24, 66], [24, 66]].map(([a, b]) => nho(a, b - 8, 2.700) + laNho(a, b - 9, 10, -30)).join('');
    return nenPhang(M.vg) + tia(150, 150, 22, '#f8d987', 460, .06) + thanh(48, 268, 1.300) + thanh(258, 272, 1.150, { maiM: M.k3, maiT: M.k2 }) + doi('-10,268 80,258 220,262 310,270', M.k3) + ve('M0 396H300V460H0Z', M.k2, 2)
      + lungNgai(150, 72, 410, 70, M.t2, M.t0) + dauBo(82, 116, .9, M.t1, M.h0) + dauBo(218, 116, .9, M.t1, M.h0)
      + choangNgoi(150, 304, 1.080, M.k2, M.k1, M.vg) + tayNgai(80, 310, 424, 18, M.t2, M.t0) + tayNgai(220, 310, 424, 18, M.t2, M.t0) + dauBo(78, 326, .74, M.t1, M.h0) + dauBo(222, 326, .74, M.t1, M.h0)
      + ngoiThang(150, 304, 1.080, { ao: M.k3, ao2: M.k2, vien: M.vg, dai: M.c1, hoa: nhoAo }) + chanGiay(130, 410, .9, 4, M.a1, true) + chanGiay(172, 410, .9, -4, M.a1)
      + tayAo('114,220 92,256 84,264', M.k3, M.k2, { r: [15, 17, 15], vien: M.vg }) + net('M62 310V176', 7.500) + net('M62 310V176', 4, M.vg) + nhom(-8, 0, 0, tron(70, 168, 12, M.vg, 2) + net('M58 168H82M70 156V180', 1.500, M.vg2) + tron(70, 153, 3.600, M.c1, 1.500)) + tay(79, 265, .56, 182, 'nam', true)
      + tayAo('186,220 214,254 204,284', M.k3, M.k2, { r: [15, 16, 14], vien: M.vg }) + tay(206, 296, .6, 192, 'ngua', true) + tien(178, 270, 27)
      + net('M118 200C130 214 170 214 182 200', 6) + net('M118 200C130 214 170 214 182 200', 3.200, M.c1)
      + co(150, 206, 10, 18) + dau(150, 164, .58, { h: 'thang', toc: 're', mt: M.t0, mat: 'xuong', mieng: 'cuoi', rau: 'ngan', mr: M.t0, lr: M.h3, mu: vuongMien(M.vg, M.c1) + laNhoTo(-30, -56, 13) + laNhoTo(30, -56, 13) + laNhoTo(0, -62, 13) })
      // giàn nho
      + [[26, 392, 20], [274, 392, -20], [18, 428, 0], [282, 428, 10], [52, 440, -10], [248, 442, 20]].map(([a, b, g], i) => laNhoTo(a, b - 14, 15, g, i % 2 ? M.k3 : M.k4) + nho(a + (i % 2 ? -8 : 8), b - 4, 4.600)).join('');
  };

  /* ================= 14. BỐN MƯƠI LÁ SỐ ================= */
  /* ---------- Gậy ---------- */
  VE['wands-01'] = () => nenPhang(M.h0) + tia(150, 210, 26, M.h1, 460, .06)
    + nui(60, 356, 54, 44, M.k4, M.k3) + doi('-10,352 50,330 110,346 200,356 310,346', M.k3) + thanh(66, 336, .92) + doi('-10,388 80,372 180,384 310,372', M.k2)
    + ve(K('128,350! 150,350! 142,366 168,384 150,404 178,428 176,460! 96,460! 112,428 92,404 118,384 112,366'), M.b3, 1.900) + net('M112 398h20M116 428h30M126 372h14', 1.400, M.h0)
    + cayTan(222, 390, 52) + cayTan(256, 386, 62, M.k4, M.k3) + cayTan(284, 392, 50) + cayTan(28, 396, 44) + bui(60, 442, 20, M.k3) + bui(236, 440, 20, M.k3)
    + [[96, 128, 40], [70, 200, 80], [94, 262, 110], [216, 90, 130], [54, 118, 20], [206, 316, 60], [78, 300, 30], [110, 84, 90]].map(([a, b, g]) => laNho(a, b, 17, g)).join('')
    + tayNam(152, 232, gay(150, 336, 150, 62, 12, [[.985, 1, 36], [.95, -1, 36], [.86, 1, 32], [.8, -1, 30], [.7, 1, 26], [.99, -1, 26], [.18, -1, 22]]));
  VE['wands-02'] = () => nenPhang(M.vg) + tia(60, 120, 22, '#f8d987', 460, .05) + nui(36, 262, 50, 60, M.b3, M.b2) + nui(92, 264, 40, 36, M.b4, M.b3) + ve('M0 258H300V376H0Z', M.b3, 1.900) + net('M24 282q10 -5 20 0t20 0M80 300q10 -5 20 0t20 0M20 326q10 -5 20 0t20 0', 1.500, M.h0) + thuyen(56, 304, .6, M.c1) + ve(K('-10,340! 40,328 90,338 130,362! -10,362!'), M.k3, 1.800) + nhaTranh(40, 340, .5) + cayTan(84, 346, 34)
    // cây gậy thứ hai gắn vào tường
    + gay(246, 430, 246, 74, 7, [[.97, 1, 22], [.9, -1, 22], [.72, 1, 18]]) + ve('M232 268H262V280H232Z', M.a1, 1.900) + tron(247, 274, 3, M.a3, 1.300)
    + dungNho(150, 414, 1.720, { lat: true, ao: M.c4, ao2: M.c1, quan: M.h1, quan2: M.h2, giay: M.t1, dai: M.t1, vien: M.vg,
      sau: khoi(K('-10,-106! -24,-90 -32,-50 -38,-14! -20,-18 0,-12 20,-18 38,-12! 32,-52 24,-92 10,-106!'), M.c2, M.t2, 5, 1.200),
      tT: '-16,-100 -26,-84 -38,-88', kT: [186, 'ngua'], tP: '16,-100 30,-82 32,-90', kP: [-14, 'nam'], cam: gay(41, -8, 41, -190, 3.800, [[.97, 1, 13], [.9, -1, 13], [.68, 1, 10]]) + tron(-62, -106, 13, M.b3, 1.200) + ve('M-72 -112C-66 -118 -58 -114 -60 -108C-64 -104 -70 -104 -72 -112ZM-58 -104C-52 -108 -50 -102 -54 -97C-58 -95 -60 -100 -58 -104Z', M.k3, .8) + net('M-73 -99Q-62 -92 -51 -99', .9),
      d: { mat: 'mo', mieng: 'mim', toc: 'ngan', mt: M.t1, lop: M.h3, rau: 'chom', mr: M.t1, mu: ve(K('-42,-22! -50,-54 -30,-82 4,-86 36,-70 42,-42! 20,-52 -8,-48 -30,-34!'), M.c1, 3.400) + net('M-42 -22C-30 -42 0 -56 42 -42', 7) + net('M-42 -22C-30 -42 0 -56 42 -42', 3.600, M.vg) } })
    // tường thành phía trước
    + ve('M0 460V352H26V366H58V352H92V366H126V352H160V366H194V352H228V366H262V352H300V460Z', M.a2, 2.100) + ve('M0 372H300V384H0Z', M.a3, 1.900) + net('M40 400h34M96 420h34M180 398h34M226 424h40M20 436h26M150 440h30', 1.400, M.a0)
    + khoi('M98 388H158V438H98Z', M.a3, M.a2, 4, 1.900) + [1, -1].map(s => nhom(128, 414, s * 45, net('M0 20V-10', 3.600) + net('M0 20V-10', 1.600, M.k3))).join('') + hong(114, 400, 8) + hong(142, 428, 8) + loaKen(142, 404, 8, -45) + loaKen(114, 426, 8, 135);
  VE['wands-03'] = () => nenPhang(M.vg) + tia(100, 128, 24, '#f8d987', 460, .06) + tron(100, 128, 28, M.h0, 1.900) + nui(40, 256, 56, 34, M.p3, M.p2) + nui(252, 256, 70, 44, M.p3, M.p2) + ve('M0 252H300V400H0Z', M.c3, 1.900) + net('M20 276h50M100 268h36M196 280h60M40 308h40M210 312h50M20 336h50M230 342h40M120 290h30', 1.600, M.h1)
    + thuyen(64, 286, .62, M.c1) + thuyen(222, 292, .72, M.h0, true) + thuyen(108, 316, .5, M.k3)
    + khoi(K('-10,460! -10,376 50,366 110,380 150,372 220,384 262,374 310,386! 310,460!'), M.k2, M.k1, 8, 2.200) + net('M30 400l22 5M80 428l24 -4M206 410l26 -4M250 432l18 5', 1.500, M.k0) + bui(24, 380, 16, M.k3) + bui(282, 388, 16, M.k3)
    + gay(68, 420, 64, 92, 7, [[.97, 1, 22], [.9, -1, 22], [.7, -1, 18]]) + gay(250, 424, 254, 84, 7, [[.97, 1, 22], [.9, -1, 22], [.72, 1, 18]])
    + dungNho(146, 424, 1.700, { h: 'lung', vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.c1, giay: M.k1, nep: M.vg, tay: [M.b2, M.b1],
      tT: '-16,-100 -26,-80 -22,-62', tP: '16,-100 26,-84 30,-92', kP: [-10, 'nam'], cam: gay(39, -2, 41, -190, 3.900, [[.97, 1, 13], [.9, -1, 13], [.66, 1, 10]]),
      giua: khoi(K('-14,-108! 14,-108! 24,-96 26,-60 32,-20 36,4! 18,0 2,6! 4,-40 -2,-80 -20,-96'), M.k3, M.k2, 4, 1.200) + nep('8,-96 16,-60 22,-10|14,-100 24,-60 30,-10', .8),
      d: { toc: 'x', mt: M.t0, mu: net('M-37 -26C-20 -34 20 -34 37 -26', 9) + net('M-37 -26C-20 -34 20 -34 37 -26', 5, M.vg) } });
  VE['wands-04'] = () => nenPhang(M.vg) + tia(150, 150, 22, '#f8d987', 460, .05)
    + thanh(88, 306, 1.500) + thanh(206, 306, 1.500, { maiM: M.k3, maiT: M.k2 }) + ve('M20 270H280V312H20Z', M.h0, 2) + net('M40 284h20M90 294h24M160 282h24M220 296h26', 1.200, M.h3) + ve('M136 312V288A14 14 0 0 1 164 288V312Z', M.k0, 1.700) + cayTan(34, 316, 54) + cayTan(268, 316, 54)
    + doi('-10,310 90,304 200,308 310,304', M.k3) + ve('M0 336C80 330 220 330 300 336V362H0Z', M.b3, 1.900) + ve(K('128,366! 132,336 150,324 168,336 172,366!'), M.h2, 1.900) + ve('M138 366C138 346 162 346 162 366Z', M.b2, 1.500) + ve('M0 360H300V460H0Z', M.k2, 2) + hoa(120, 440, 6) + hoa(182, 436, 6, M.p4) + hoa(150, 450, 6, M.vg, M.c1) + bui(150, 382, 12, M.k3)
    + dungNho(123, 430, 1, { vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.k3, cheo: M.vg, tT: '-16,-100 -30,-114 -26,-136', kT: [-90, 'nam'], tP: '16,-100 28,-112 24,-134', kP: [-90, 'nam'], tayTruocDau: true, d: { mieng: 'cuoi', mat: 'len', toc: 're', mu: khanVan(M.k3, M.k1) }, them: [[-34, -160], [-24, -166], [-14, -160], [-30, -152], [14, -160], [24, -166], [34, -160], [28, -152]].map(([a, b], i) => laNho(a, b + 8, 13, i * 50) + hoa(a, b, 7, i % 2 ? M.h0 : M.p4)).join('') })
    + dungNho(180, 432, 1, { vay: 1, lat: true, ao: M.b3, ao2: M.b2, vien: M.vg, dai: M.c1, cheo: M.h0, tT: '-16,-100 -28,-112 -24,-134', kT: [-90, 'nam'], tP: '16,-100 30,-114 26,-136', kP: [-90, 'nam'], tayTruocDau: true, d: { mieng: 'cuoi', mat: 'len', toc: 're', mu: khanVan(M.c1, M.c2) }, them: [[-34, -160], [-24, -166], [-14, -160], [-28, -152], [14, -160], [24, -166], [34, -160], [28, -152]].map(([a, b], i) => laNho(a, b + 8, 13, i * 50) + hoa(a, b, 7, i % 2 ? M.vg : M.h0)).join('') })
    // bốn gậy và tràng hoa quả
    + [[36, 32], [80, 78], [220, 222], [264, 268]].map(([a, b], i) => gay(a, 450, b, 92 - (i % 3 ? 14 : 0), 7.500, [[.98, 1, 20], [.96, -1, 20], [.6, i % 2 ? 1 : -1, 15]])).join('')
    + net('M34 100C50 116 66 104 78 88C112 150 188 150 222 88C234 104 250 116 266 100', 9) + net('M34 100C50 116 66 104 78 88C112 150 188 150 222 88C234 104 250 116 266 100', 5.500, M.k2) + [[46, 108], [58, 107], [72, 97], [90, 105], [108, 122], [129, 132], [150, 135], [171, 132], [192, 122], [210, 105], [228, 97], [242, 107], [254, 108]].map(([a, b], i) => laNho(a, b, 17, 60 + i * 13) + laNho(a, b, 17, 130 - i * 9) + (i % 3 === 0 ? tron(a, b, 6.500, M.c4, 1.500) : i % 3 === 1 ? hong(a, b, 7.500) : hoa(a, b, 8, M.h0, M.c3))).join('') + nho(150, 148, 4);
  VE['wands-05'] = () => nenPhang(M.b4) + tia(150, 150, 22, M.h0, 460, .06) + doi('-10,330 80,318 200,330 310,320', M.k4) + ve('M0 344C100 336 200 336 300 344V460H0Z', M.h2, 2) + net('M20 372h40M230 366h46M120 384h40M30 430h50M200 438h50', 1.500, M.h3) + bui(20, 362, 14, M.k3) + bui(284, 380, 14, M.k3)
    + [ // năm chàng trai vung gậy vào nhau
      dungNho(86, 372, .98, { ao: M.b3, ao2: M.b2, vien: M.h0, quan: M.vg, quan2: M.vg2, buoc: 7, dai: M.c1, tT: '-16,-100 -26,-120 -14,-138', kT: [-60, 'nam'], tP: '16,-100 26,-108 22,-128', kP: [-80, 'nam'], tayTruocDau: true, cam: gay(-42, -124, 104, -190, 5, [[.97, 1, 15], [.9, -1, 15]]), d: { toc: 'ngan', mieng: 'cuoi', mat: 'mo' } }),
      dungNho(214, 372, .98, { lat: true, ao: M.k3, ao2: M.k2, vien: M.vg, quan: M.h0, buoc: 7, dai: M.c1, tT: '-16,-100 -30,-112 -28,-134', kT: [-90, 'nam'], tP: '16,-100 30,-100 32,-118', kP: [-90, 'nam'], tayTruocDau: true, cam: gay(58, -92, -52, -176, 5, [[.97, 1, 15], [.9, -1, 15]]), d: { toc: 'bui', mieng: 'cuoi', mat: 'mo' } }),
      dungNho(150, 396, 1, { h: 'thang', ao: M.vg, ao2: M.vg2, vien: M.c1, quan: M.c1, quan2: M.c2, buoc: 6, dai: M.t1, tT: '-16,-100 -32,-84 -28,-76', kT: [-20, 'nam'], tP: '16,-100 34,-88 32,-94', kP: [-90, 'nam'], cam: gay(-74, -60, 76, -106, 5, [[.97, 1, 15], [.92, -1, 15]]), d: { toc: 'ngan', mieng: 'ho', mat: 'len', mt: M.h4, lop: M.h2 } }),
      dungNho(66, 440, 1.060, { ao: M.c1, ao2: M.c2, vien: M.vg, quan: M.k3, quan2: M.k2, buoc: 9, dai: M.vg, nga: -4, tT: '-16,-100 2,-86 20,-92', kT: [-20, 'nam'], tP: '16,-100 34,-98 44,-108', kP: [-30, 'nam'], cam: gay(-14, -76, 98, -142, 5, [[.94, 1, 13], [.5, 1, 11]]), d: { toc: 'bui', mieng: 'mim', may: 'nghiem', mat: 'mo' } }),
      dungNho(236, 440, 1.060, { lat: true, ao: M.p3, ao2: M.p2, vien: M.vg, quan: M.h1, quan2: M.h2, buoc: 9, dai: M.k2, nga: 4, tT: '-16,-100 -34,-100 -42,-114', kT: [-120, 'nam'], tP: '16,-100 0,-84 -16,-94', kP: [196, 'nam'], cam: gay(26, -64, -76, -152, 5, [[.94, -1, 13], [.5, -1, 11]]), d: { toc: 'ngan', mieng: 'cuoi', mat: 'mo', mt: M.h4, lop: M.h2 } })
    ].join('');
  VE['wands-06'] = () => {
    const vong = (x, y, r) => tron(x, y, r, 'none', 5) + tron(x, y, r, 'none', 2.400, M.k2) + lap(12, i => { const a = i * 30 * RAD; return laNho(x + r * Math.cos(a), y + r * Math.sin(a), r * .8, i * 30 + 60, i % 2 ? M.k3 : M.k4); });
    return nenPhang(M.vg) + tia(150, 110, 24, '#f8d987', 460, .06) + ve('M0 372H300V460H0Z', M.h2, 2) + net('M20 400h50M230 396h40M110 436h60', 1.500, M.h3)
      + [[30, 404, 32, 118], [66, 400, 62, 92], [100, 400, 98, 128], [236, 400, 242, 96], [270, 404, 270, 120]].map(([a, b, c, d]) => gay(a, b, c, d, 5.500, [[.97, 1, 17], [.92, -1, 17]])).join('')
      + dungNho(32, 420, .96, { ao: M.k3, ao2: M.k2, vien: M.vg, quan: M.h0, tP: '16,-100 26,-88 22,-104', kP: [-60, 'nam'], d: { toc: 'ngan', mieng: 'cuoi', mat: 'len' }, goc: -8 }) + dungNho(272, 420, .96, { lat: true, ao: M.b3, ao2: M.b2, vien: M.vg, quan: M.h0, tT: '-16,-100 -26,-88 -22,-104', kT: [-110, 'nam'], d: { toc: 'bui', mieng: 'cuoi', mat: 'len' }, goc: -8 })
      + nhom(142, 422, 0, ngua(0, 0, 1.060, { dang: 'di', m: M.h0, toi: M.h1, bom: M.h1, cuong: M.c1 })
        + khoi(K('26,-112! 44,-128 62,-140! 70,-112 66,-80 60,-30! 46,-24 30,-32! 26,-26 0,-22 -30,-26 -60,-34! -72,-70 -70,-96 -50,-112! 0,-108'), M.k3, M.k2, 5, 2) + cat(K('26,-112! 44,-128 62,-140! 70,-112 66,-80 60,-30! 46,-24 30,-32! 26,-26 0,-22 -30,-26 -60,-34! -72,-70 -70,-96 -50,-112! 0,-108'), net('M-70 -42C-30 -30 10 -30 30 -40C46 -32 56 -34 70 -40', 3.600, M.vg)) + nep('-50,-100 -56,-70 -58,-44|-24,-100 -24,-66 -26,-38|44,-120 50,-80 46,-44', 1.300) + [[-40, -58], [-8, -52], [46, -62]].map(([a, b]) => hoa(a, b, 7, M.vg, M.c1)).join('')
        + nhom(0, 0, 0, khoi(K('-14,-172! -34,-160 -52,-120 -70,-84! -44,-76 -20,-84!'), M.c1, M.c2, 4, 1.900) + nep('-24,-160 -40,-124 -54,-90', 1.300) + nguoiCuoi({ ao: M.vg, ao2: M.vg2, giap: M.b3, giap2: M.b2, vien: M.c1, giay: M.t1 })
          + gay(56, -100, 66, -300, 5.500, [[.97, 1, 17], [.93, -1, 17]]) + vong(65, -262, 15) + net('M58 -248L50 -228M70 -248L76 -230', 4.600) + net('M58 -248L50 -228M70 -248L76 -230', 2.600, M.c1) + tayAo('8,-162 30,-142 46,-160', M.vg, M.vg2, { r: [12, 11, 10], vien: M.c1 }) + tay(52, -166, .5, -20, 'nam')
          + co(0, -172, 8, 13) + dau(2, -204, .52, { h: 'ba', toc: 'ngan', mat: 'mo', mieng: 'cuoi', mt: M.t1, lop: M.h3, mu: [-160, -135, -110, -85, -60, -35].map((g, i) => laNho(-38 + i * 14, -28 - Math.sin((i + .5) / 6 * Math.PI) * 24, 22, g, i % 2 ? M.k3 : M.k4)).join('') }), 1.040))
      ;
  };
  VE['wands-07'] = () => nenPhang(M.b4) + tia(150, 120, 24, M.h0, 460, .06) + may(12, 104, 80, M.h0) + may(214, 84, 80, M.h0, { lat: true })
    + khoi(K('-10,460! -10,404 40,380 84,350 130,338 178,342 220,362 262,388 310,400! 310,460!'), M.k3, M.k2, 9, 2.200) + net('M60 392l20 -8M120 362l24 2M190 364l20 10M96 420l22 -6M200 410l24 4', 1.500, M.k1) + bui(112, 346, 16, M.k2) + bui(206, 358, 14, M.k2)
    + dungNho(152, 354, 1.480, { ao: M.k2, ao2: M.k1, vien: M.vg, quan: M.vg, quan2: M.vg2, giay: M.t2, buoc: 13, dai: M.c1, lat: true, tay: [M.c4, M.c1], tT: '-16,-100 -34,-100 -34,-84', kT: [100, 'nam'], tP: '16,-100 36,-96 40,-112', kP: [-80, 'nam'], tayTruocDau: true, cam: gay(-62, -58, 74, -146, 4.200, [[.97, 1, 14], [.92, -1, 14], [.1, -1, 10]]), d: { toc: 'ngan', mat: 'mo', may: 'nghiem', mieng: 'ho', mt: M.t1, lop: M.h3 }, goc: 6 })
    + [[36, 470, 50, 268], [80, 474, 88, 306], [122, 476, 118, 330], [178, 476, 184, 324], [222, 474, 214, 300], [264, 470, 252, 262]].map(([a, b, c, d]) => gay(a, b, c, d, 7, [[.94, 1, 20], [.86, -1, 20]])).join('');
  VE['wands-08'] = () => nenPhang(M.b4) + tron(60, 86, 26, M.vg, 1.900) + may(-16, 146, 84, M.h0) + may(30, 226, 74, M.h0)
    + nui(60, 356, 60, 54, M.k4, M.k3) + nui(250, 356, 70, 66, M.k4, M.k3) + doi('-10,350 70,332 160,346 230,334 310,346', M.k3) + thanh(232, 340, .74) + doi('-10,388 90,376 210,390 310,376', M.k2)
    + ve(K('130,346! 148,346! 140,364 176,384 158,406 200,430 206,460! 120,460! 128,430 100,406 126,384 118,364'), M.b3, 1.900) + net('M128 400h24M134 432h34M130 376h18', 1.400, M.h0) + cayTan(30, 396, 50) + cayTan(66, 402, 40, M.k4, M.k3) + cayTan(252, 398, 44) + cayTan(282, 402, 50, M.k4, M.k3)
    + lap(8, i => { const o = [[262, 44], [276, 78], [234, 74], [246, 110], [270, 134], [222, 138], [236, 172], [262, 190]][i], d = [206, 206, 196, 196, 196, 190, 190, 190][i]; return gay(o[0], o[1], o[0] - d, o[1] + d * .42, 5.500, [[.96, 1, 15], [.9, -1, 15]]); });
  VE['wands-09'] = () => nenPhang(M.vg) + tia(150, 120, 24, '#f8d987', 460, .06) + nui(50, 360, 60, 60, M.k4, M.k3) + nui(250, 360, 60, 70, M.k4, M.k3) + doi('-10,356 100,346 200,352 310,346', M.k3) + ve('M0 396C100 388 200 388 300 396V460H0Z', M.h2, 2) + net('M20 424h40M230 420h46M30 444h30M210 442h40', 1.500, M.h3)
    + [28, 56, 84, 112, 194, 220, 246, 272].map((x, i) => gay(x, 414, x + (i % 3 - 1) * 3, 84 + (i * 37) % 30, 7, [[.97, 1, 18], [.93, -1, 18]])).join('')
    + dungNho(146, 432, 1.660, { lat: true, ao: M.c1, ao2: M.c2, vien: M.vg, quan: M.k3, quan2: M.k2, giay: M.t1, dai: M.t1, tay: [M.h0, M.h1], nep: M.c1, tT: '-16,-100 -14,-74 14,-78', kT: [-6, 'nam'], tP: '16,-100 32,-86 26,-102', kP: [196, 'nam'], cam: gay(22, -2, 21, -168, 4, [[.97, 1, 13], [.9, -1, 13]]), d: { mat: 'liec', may: 'nghiem', mieng: 'buon', toc: 'ngan', mt: M.t1, lop: M.h3, mu: ve(K('-44,-18! -46,-44 -20,-56 12,-58 38,-48 42,-32! 18,-42 -10,-38 -30,-22!'), M.h0, 3.400) + net('M-42 -30C-20 -46 12 -52 40 -40M-30 -48L-20 -30M14 -56L18 -42', 1.900) + tron(20, -48, 4, M.c1) } , goc: 2 });
  VE['wands-10'] = () => nenPhang(M.b4) + tia(230, 130, 22, M.h0, 460, .05) + tron(232, 116, 24, M.vg, 1.900) + nui(196, 346, 60, 46, M.k4, M.k3) + doi('-10,344 100,334 200,344 310,330', M.k3) + mai(254, 326, 62, 22) + ve('M234 326H276V346H234Z', M.h0, 1.700) + ve('M250 332H260V346H250Z', M.c2, 1.300) + cayTan(210, 348, 40) + cayTan(288, 350, 40) + ve('M0 376C100 366 200 366 300 374V460H0Z', M.k2, 2) + ve(K('300,352! 300,366! 230,378 180,406 170,460! 60,460! 90,410 180,370'), M.h1, 1.900) + bui(30, 420, 20, M.k3) + bui(270, 420, 20, M.k3)
    // người còng lưng ôm bó gậy
    + ong('112,344 92,382 74,412', [[0, 17], [.5, 13], [1, 9]], M.b3, M.b2) + chanGiay(72, 424, 1.100, 14, M.t1) + ong('128,344 150,378 140,416', [[0, 17], [.5, 13], [1, 9]], M.b3, M.b2) + chanGiay(140, 426, 1.100, 0, M.t1)
    + khoi(K('94,340! 88,304 100,268 128,242 160,236! 178,252 172,286 160,316 156,354! 136,362 112,358 92,352!'), M.c1, M.c2, 7, 2.100) + ve('M92 326Q124 342 160 324V338Q124 356 91 340Z', M.vg, 1.700) + nep('110,296 122,268 146,250|104,344 108,350 110,356', 1.500)
    + lap(10, i => { const u = i - 4.500, xb = 170 + u * 7.500, yb = 356 + Math.abs(u) * 2 - i * 2, xt = 206 + u * 17, yt = 94 + Math.abs(u) * 9 + (i % 2) * 10; return gay(xb, yb, xt, yt, 5.500, [[.97, i % 2 ? 1 : -1, 14]]); })
    + dau(170, 226, .52, { h: 'ngang', goc: 22, mat: 'nham', may: 'buon', mieng: 'mim', toc: 'bui', mt: M.t0 })
    + net('M146 300Q182 318 222 292', 9) + net('M146 300Q182 318 222 292', 5.500, M.h1)
    + tayAo('136,262 158,306 206,300', M.c1, M.c2, { r: [14, 14, 12], vien: M.vg }) + tay(214, 298, .56, -8, 'nam') + tay(212, 262, .56, 196, 'nam', true);

  /* ---------- Cốc ---------- */
  // Chim bồ câu nhìn từ trên xuống, đầu về +x
  const boCau = (x, y, k = 1, goc = 0) => nhom(x, y, goc, canhLong(2, -6, .5, -78, M.h0, M.h0, M.h0) + `<g transform="scale(1 -1)">${canhLong(2, -6, .5, -78, M.h0, M.h0, M.h0)}</g>` + ve('M-18 0L-46 -13L-42 -4L-49 0L-42 4L-46 13Z', M.h0, 1.700) + net('M-22 -1L-42 -6M-22 1L-42 6', 1) + ve(K('-22,0 -8,-9 10,-10 22,-9 31,-3! 31,3! 22,9 10,10 -8,9'), M.h0, 1.800) + ve('M30 -3.500L41 0L30 3.500Z', M.c4, 1.500) + tron(24, -4.500, 1.500, M.muc) + tron(24, 4.500, 1.500, M.muc), k);
  // Dòng nước mảnh từ miệng cốc rót xuống
  const dongNuoc = (d, w = 7) => net(d, w + 3.400) + net(d, w, M.b4) + net(d, 1.300, M.h0);
  const cocHoa = (x, y, k, goc = 0) => { const c = coc(0, 0, 1, 0, { sw: 1.900 / k }); return nhom(x, y, goc, laNho(-6, -56, 20, 205) + laNho(6, -56, 20, -25) + laNho(0, -58, 18, -90) + net('M-9 -56L-12 -68M9 -56L12 -68M0 -56V-74', 1.800, M.k1) + hoa(-13, -70, 11, M.h0, M.vg, 10) + hoa(13, -70, 11, M.h0, M.vg, 40) + hoa(0, -80, 12, M.h0, M.vg) + c + ve('M-20 -55Q0 -45 20 -55Q0 -50 -20 -55Z', M.k2, 0) + laNho(-3, -53, 14, 195) + laNho(3, -53, 14, -15), k); };

  VE['cups-01'] = () => {
    const x = 136, y = 286;
    return nenPhang(M.b4) + tia(x, 176, 24, M.h0, 460, .06) + ve('M0 356H300V460H0Z', M.b3, 2) + net('M22 376q12 -5 24 0t24 0M230 372q12 -5 24 0t24 0M110 384q12 -5 24 0t24 0M40 402q12 -5 24 0M200 398q12 -5 24 0', 1.500, M.h0)
      + laSen(44, 420, 30, 11) + laSen(112, 436, 34, 12, M.k4, M.k3) + laSen(196, 424, 30, 11) + laSen(258, 438, 32, 12, M.k4, M.k3) + sen(46, 418, 34) + sen(118, 434, 38) + sen(256, 434, 34) + bup(196, 422, 30, 10) + bup(88, 414, 24, -8)
      + tayNgua(x, y, coc(x + 4, y + 9, 1.900, 0, { sw: 2 }))
      + ['M104 188C82 182 68 214 66 262V388', 'M112 191C98 198 94 226 92 268V404', 'M140 194C140 210 141 240 140 272V396', 'M168 191C184 198 188 220 190 250V392', 'M174 187C202 182 214 210 216 246V380'].map((d, i) => dongNuoc(d, i === 2 ? 8 : 6.500)).join('') + [[66, 388], [92, 404], [140, 396], [190, 392], [216, 380]].map(([a, b]) => bau(a, b, 12, 3.600, M.b4, 1.500) + bau(a, b, 5, 1.500, M.h0)).join('')
      + [[58, 318], [102, 330], [204, 312], [226, 330], [152, 338]].map(([a, b]) => ve(`M${a} ${b}q5 7 0 11q-5 -4 0 -11Z`, M.b4, 1.300)).join('')
      + tron(140, 149, 15, M.h0, 1.900) + net('M140 138V160M129 149H151', 2.200, M.c1) + tron(140, 149, 11.500, 'none', 1, M.vg2) + boCau(140, 94, .86, 90);
  };
  VE['cups-02'] = () => nenPhang(M.h1) + tia(150, 100, 24, M.h0, 460, .06) + doi('-10,352 80,336 180,348 310,338', M.k4) + nhaTranh(150, 350, .9, M.c1, M.c2) + cayTan(184, 352, 30) + cayTan(112, 352, 26, M.k3, M.k2) + ve('M0 372C100 362 200 362 300 372V460H0Z', M.k3, 2) + net('M30 440h24M130 446h30M240 442h24', 1.500, M.k1) + hoa(146, 436, 6) + hoa(162, 428, 5, M.p4)
    // gậy hai rắn của Hermes
    + net('M150 292V128', 7) + net('M150 292V128', 3.800, M.vg) + ran('150,282 164,262 150,242 134,222 150,202 168,182 154,164 128,154', 4.600, M.k3, M.k1) + ran('150,282 136,262 150,242 166,222 150,202 132,182 146,164 172,154', 4.600, M.b3, M.b1)
    + canhLong(158, 112, .52, 14, M.c1, M.c2, M.c4) + canhLong(142, 112, .52, -14, M.c1, M.c2, M.c4, true) + dauSuTu(150, 100, .86)
    + dungNho(84, 432, 1.500, { ao: M.vg, ao2: M.vg2, vien: M.c1, quan: M.c4, quan2: M.c1, giay: M.t1, dai: M.k2, buoc: 4, tT: '-16,-100 -28,-76 -12,-70', kT: [-10, 'buong'], tP: '16,-100 27,-78 32,-88', kP: [-20, 'nam'], cam: coc(37, -80, .56), hoa: [[-6, -88], [8, -56], [-12, -48], [12, -44]].map(([a, b]) => hoa(a, b, 4, M.c1, M.h0)).join(''), d: { mat: 'mo', mieng: 'cuoi', toc: 'ngan', mu: [-160, -130, -100, -70, -40].map((g, i) => laNho(-34 + i * 16, -30 - Math.sin((i + .5) / 5 * Math.PI) * 24, 20, g)).join('') + hoa(-10, -54, 10, M.c1, M.vg) + hoa(20, -52, 10, M.h0, M.c1) } })
    + dungNho(216, 432, 1.500, { lat: true, vay: 1, ao: M.h0, ao2: M.a2, vien: M.b2, dai: M.b2, cheo: M.c1, giay: M.b1, sau: khoi(K('-12,-108! 12,-108! 22,-84 26,-40 34,-4! 0,2 -34,-4! -26,-40 -22,-84'), M.b3, M.b2, 5, 1.300), tT: '-16,-100 -27,-78 -32,-88', kT: [200, 'nam'], tP: '16,-100 28,-76 12,-70', kP: [190, 'buong'], cam: coc(-37, -80, .56), d: { mat: 'mo', mieng: 'cuoi', toc: 're', mu: khanVan(M.b2, M.b1) } });
  VE['cups-03'] = () => nenPhang(M.vg) + tia(150, 150, 24, '#f8d987', 460, .06) + doi('-10,330 80,318 200,328 310,318', M.k4) + cayTan(34, 330, 60) + cayTan(268, 328, 60) + doi('-10,372 100,360 200,366 310,358', M.k3) + ve('M0 408C100 400 200 400 300 408V460H0Z', M.k2, 2)
    + dungNho(150, 404, 1.440, { h: 'thang', vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.vg, tT: '-16,-100 -26,-82 -8,-74', kT: [-8, 'buong'], tP: '16,-100 27,-118 15,-150', kP: [-112, 'nam'], tayTruocDau: true, cam: coc(11, -164, .68, 0), d: { mat: 'len', mieng: 'cuoi', toc: 're', mu: khanVan(M.k3, M.k1) } })
    + dungNho(80, 430, 1.460, { vay: 1, ao: M.h0, ao2: M.h1, vien: M.c1, dai: M.c1, cheo: M.p3, tT: '-16,-100 -30,-78 -20,-62', kT: [70, 'buong'], tP: '16,-100 34,-112 29,-140', kP: [-100, 'nam'], tayTruocDau: true, cam: coc(28, -155, .68, 6), d: { mat: 'len', mieng: 'cuoi', toc: 're', mt: M.h4, lop: M.h2, mu: khanVan(M.c1, M.c2) }, goc: -8 })
    + dungNho(222, 430, 1.460, { lat: true, vay: 1, ao: M.p4, ao2: M.p3, vien: M.vg, dai: M.k3, tT: '-16,-100 -34,-112 -29,-140', kT: [-80, 'nam'], tP: '16,-100 30,-78 20,-62', kP: [110, 'buong'], tayTruocDau: true, cam: coc(-28, -155, .68, -6), d: { mat: 'len', mieng: 'cuoi', toc: 'bui', mt: M.t0, mu: hoa(6, -56, 12, M.h0, M.c1) }, goc: -8 })
    // hoa quả dưới chân
    + bi(34, 440, 17) + bi(268, 438, 18) + nho(66, 440, 5) + laNhoTo(64, 428, 9) + tron(96, 446, 8, M.c4, 1.700) + tron(112, 448, 7, M.c1, 1.700) + luu(244, 446, 9) + nho(206, 440, 5) + laNhoTo(204, 428, 9) + tron(184, 446, 8, M.c4, 1.700) + tron(150, 446, 8, M.vg, 1.700) + tron(164, 449, 6, M.c1, 1.700) + laNho(132, 444, 14, -30) + laNho(134, 446, 13, 200);
  VE['cups-04'] = () => nenPhang(M.b4) + tia(70, 120, 22, M.h0, 460, .05) + nui(40, 336, 60, 46, M.b3, M.b2) + doi('-10,332 90,320 200,330 310,318', M.k4) + doi('-10,372 90,356 200,362 310,350', M.k3) + ve('M0 404C100 394 200 392 300 398V460H0Z', M.k2, 2)
    // cây lớn
    + khoi(K('226,404! 240,360 236,280 226,190! 262,190! 262,280 266,360 288,404! 262,396'), M.h3, M.h4, 6, 2.100) + net('M246 220C250 260 248 300 250 350M238 330l8 10M256 300l-6 12', 1.400) + ve(K('150,132 148,96 176,64 214,50 262,52 300,76 316,120 306,170 280,196 238,204 206,192 176,184 154,164'), M.k2, 2.100) + net(K('166,128 178,92 220,72 268,84 290,124 272,160 226,172 184,160'), 0, M.k3) + ve(K('166,128 178,92 220,72 268,84 290,124 272,160 226,172 184,160'), M.k3, 0) + net('M184 108q8 -7 14 0t14 0M226 96q8 -7 14 0t14 0M200 136q8 -7 14 0t14 0M246 130q8 -7 14 0t14 0M178 150q8 -7 14 0t14 0M224 158q8 -7 14 0t14 0', 1.400, M.k1)
    // bàn tay từ mây đưa cốc thứ tư
    + nhom(86, 262, 0, nhom(-70, 10, 0, may(-20, 0, 74, M.h0) + may(-24, 26, 84, M.h0)) + tayAo('-52,14 -28,16', M.c1, M.c2, { r: [13, 12, 12], vien: M.vg })) + coc(94, 290, 1) + tay(70, 278, .66, -4, 'nam') + may(0, 304, 56, M.h0)
    // chàng trai khoanh tay
    + dungNho(208, 446, 1.460, { ngoi: 'bet', lat: true, ao: M.c1, ao2: M.c2, quan: M.b3, quan2: M.b2, giay: M.t1, dai: M.vg, tay: [M.k3, M.k2], nep: M.vg, goc: 12, tT: '-16,-100 -26,-80 6,-78', kT: [0, 'nam'], tP: '16,-100 26,-76 -6,-72', kP: [180, 'nam'], d: { mat: 'xuong', may: 'buon', mieng: 'mim', toc: 'ngan', mt: M.t0 } })
    + coc(44, 430, .92) + coc(88, 436, .92) + coc(132, 442, .92) + bui(20, 442, 14, M.k3) + bui(284, 446, 14, M.k3);
  VE['cups-05'] = () => nenPhang(M.a3) + may(30, 90, 90, M.a2) + may(190, 120, 90, M.a2, { lat: true }) + may(-20, 170, 80, M.a2) + doi('-10,300 100,290 200,298 310,286', M.k4) + thanh(250, 292, .9) + cayBach(212, 294, 34) + cayBach(288, 294, 34)
    + ve('M0 312C100 304 200 304 300 312V382H0Z', M.b3, 2) + net('M18 330q12 -5 24 0t24 0M60 352q12 -5 24 0t24 0M20 368q12 -5 24 0', 1.500, M.h0) + khoi('M170 330C200 306 262 306 292 330V356H276C274 336 254 336 252 356H224C222 336 198 336 196 356H176Z', M.a2, M.a1, 5, 2) + net('M176 326C204 304 260 304 286 326', 1.300, M.a0)
    + ve('M0 372C100 362 200 366 300 372V460H0Z', M.h2, 2) + net('M200 440h40M110 452h36M250 404h30', 1.500, M.h3)
    + coc(222, 418, .94) + coc(260, 424, .94)
    // áo choàng đen
    + khoi(K('142,180! 128,200 112,236 104,300 98,360 92,424! 120,432 150,426 178,434 204,424! 200,340 194,260 182,210 168,184!'), M.t1, M.t0, 9, 2.200) + nep('140,214 126,280 118,410|156,220 154,300 150,410|172,216 178,290 182,412', 2, M.muc) + net('M142 196C132 240 124 320 120 420M164 200C170 260 176 340 178 420', 1.200, M.t2)
    + khoi(K('124,196! 134,176 156,168 178,182! 184,212 168,226 144,226 126,216'), M.t1, M.t0, 5, 2.100) + dau(144, 160, .52, { h: 'ba', lat: true, goc: 26, mat: 'xuong', may: 'buon', mieng: 'buon', toc: 'ngan', mt: M.t0, lop: M.t2 }) + ve(K('112,206! 122,192 146,186 172,194 178,212 158,222 130,220'), M.t1, 2) + net('M126 206C140 214 158 214 168 206', 1.300, M.t2)
    // ba cốc đổ, nước loang
    + ve(K('16,382! 30,376 40,384 48,392 40,400 24,402 14,396'), M.c1, 1.600) + coc(80, 386, .8, -84) + ve(K('30,412 46,406 62,412 70,420 60,428 40,430 28,424'), M.k2, 1.600) + coc(108, 414, .8, -84) + ve(K('14,436 28,430 40,436 48,444 36,450 20,450'), M.c1, 1.600) + coc(84, 440, .8, -84);
  VE['cups-06'] = () => nenPhang(M.vg) + tia(60, 110, 22, '#f8d987', 460, .05) + khoi('M176 340V150H284V340Z', M.h0, M.h2, 14, 2) + mai(230, 152, 146, 44) + ve('M196 204H222V236H196ZM244 204H268V236H244Z', M.k1, 1.700) + net('M209 204V236M196 220H222M256 204V236M244 220H268', 1.300, M.h2) + ve('M212 340V284C212 262 250 262 250 284V340Z', M.c2, 1.800) + net('M231 268V340', 1.400) + khoi('M22 340V226H92V340Z', M.h1, M.h2, 9, 2) + mai(57, 228, 100, 32, M.k3, M.k2) + ve('M46 340V298H70V340Z', M.t1, 1.700) + ve('M44 254H70V274H44Z', M.k1, 1.500)
    + ve('M0 336H300V460H0Z', M.h1, 2) + net('M0 366H300M0 402H300M40 336L20 366M110 336L98 366M190 336L196 366M262 336L280 366M66 366L46 402M150 366V402M236 366L256 402M20 402L-6 446M110 402L100 446M200 402L212 446M286 402L306 446', 1.200, M.h2)
    // người lính canh đi xa
    + dungNho(118, 338, .5, { h: 'lung', ao: M.b3, ao2: M.b2, quan: M.t1, buoc: 6, tT: '-16,-100 -26,-80 -22,-62', tP: '16,-100 28,-84 24,-74', cam: net('M30 -10V-150', 3) })
    + khoi('M238 372H280V424H238Z', M.a2, M.a1, 5, 1.900) + ve('M234 366H284V376H234Z', M.a3, 1.900) + cocHoa(259, 367, .84)
    // hai đứa trẻ
    + dungNho(112, 430, 1.420, { ao: M.b3, ao2: M.b2, vien: M.vg, quan: M.c1, quan2: M.c2, dai: M.vg, buoc: 5, kd: .44, tT: '-16,-100 -4,-80 22,-86', kT: [-6, 'nam'], tP: '16,-100 26,-84 30,-88', kP: [-10, 'nam'], goc: 10, d: { be: true, mat: 'mo', mieng: 'cuoi', mu: ve(K('-44,-10! -48,-50 -20,-80 14,-78 42,-52 44,-24! 18,-38 -14,-34 -32,-14!'), M.c1, 3.400) + ve(K('-42,-22! -58,10 -54,42! -40,30 -32,6!'), M.c1, 3.200) } })
    + dungNho(208, 440, 1.060, { lat: true, vay: 1, ao: M.c4, ao2: M.c1, vien: M.h0, dai: M.k3, kd: .52, goc: -10, tT: '-16,-100 -28,-84 -34,-92', kT: [200, 'nam'], tP: '16,-100 28,-80 18,-66', kP: [110, 'nam'], d: { be: true, mat: 'len', mieng: 'cuoi', mu: traiDao(M.t0) } })
    + cocHoa(158, 320, .78) + [[42, 438], [90, 442], [214, 442], [262, 440]].map(([a, b]) => cocHoa(a, b, .78)).join('');
  VE['cups-07'] = () => {
    const C = (x, y, vat) => may(x - 34, y + 6, 66, M.h0) + may(x - 20, y + 14, 60, M.h0, { lat: true }) + vat + coc(x, y, .92) ;
    const dauRong = (x, y, k) => nhom(x, y, 0, ran('-4,30 -14,14 -4,2 -8,-12', 7 / k * .8, M.k3, M.k2) + ve('M-10 -26C-16 -36 -24 -38 -30 -36C-26 -30 -22 -24 -14 -18Z', M.vg, 1.600 / k) + ve(K('-18,-12 -14,-26 2,-30 16,-24! 30,-22 30,-14! 16,-12 30,-8! 26,-2 10,0 -6,0'), M.k3, 1.700 / k) + net('M2 -30L-2 -40M8 -28L10 -38M30 -18C38 -24 42 -20 44 -26', 1.700 / k) + tron(8, -20, 3, M.vg, 1.200 / k) + tron(8.500, -20, 1.200, M.muc) + ve('M20 -13L22 -8L25 -13Z', M.h0, .8 / k) + ve('M-18 -12L-30 -12L-22 -4L-30 2L-14 2Z', M.c1, 1.500 / k), k);
    return nenPhang(M.b4) + tia(150, 240, 24, M.b3, 460, .04) + doi('-10,420 100,410 200,414 310,406', M.b2)
      // hàng trên: đầu người, hình trùm khăn toả sáng, con rắn
      + C(64, 172, dau(64, 98, .34, { h: 'ba', toc: 're', mt: M.h4, lop: M.h2, mieng: 'cuoi' })) + C(150, 158, lap(16, i => `<g transform="rotate(${i * 22.500} 150 82)">${ve('M147.500 54L150 38L152.500 54Z', M.vg, 1)}</g>`) + tron(150, 82, 26, M.c4, 1.700) + khoi(K('150,56 162,62 166,80 172,108! 128,108! 134,80 138,62'), M.h0, M.a2, 4, 1.900) + ve(K('150,64 158,70 157,84 150,90 143,84 142,70'), M.t1, 1.500) + nep('144,94 140,106|156,94 160,106', 1.200)) + C(236, 172, ran('236,124 224,112 236,102 250,92 240,80 226,82', 5.500, M.k3, M.k1))
      // hàng dưới: lâu đài, châu báu, vòng nguyệt quế, con rồng
      + C(48, 302, thanh(48, 256, .56)) + C(116, 316, nhom(116, 262, 0, net('M-14 2C-18 14 -14 26 -20 30', 2.800) + net('M-14 2C-18 14 -14 26 -20 30', 1.200, M.vg) + [[-10, -4, M.c1], [0, -8, M.k3], [10, -4, M.p3], [-5, -14, M.h0], [6, -15, M.b3], [0, -22, M.c4]].map(([a, b, m]) => ve(`M${a - 6} ${b}L${a - 3} ${b - 6}H${a + 3}L${a + 6} ${b}L${a} ${b + 8}Z`, m, 1.400)).join('') + net('M-6 4C-2 10 6 10 14 2', 2.600) + tron(15, 4, 3, M.h0, 1.200) + tron(10, 7, 3, M.h0, 1.200))) + C(186, 316, tron(186, 244, 17, 'none', 4) + tron(186, 244, 17, 'none', 2, M.k2) + lap(14, i => { const a = (i * 25.700 - 90) * RAD; return laNho(186 + 17 * Math.cos(a), 244 + 17 * Math.sin(a), 13, i * 25.700 + (i % 2 ? 40 : -20), i % 2 ? M.k3 : M.k4); }) + ve('M182 260L176 272M190 260L196 272', 'none', 3)) + C(254, 302, dauRong(247, 236, .88))
      // sọ nhỏ khắc trên cốc nguyệt quế
      + nhom(186, 286, 0, ve(K('-7,-3 -5,-9 0,-11 5,-9 7,-3 4,1! 4,5! -4,5! -4,1!'), M.h0, 1.200) + tron(-2.600, -3, 1.500, M.muc) + tron(2.600, -3, 1.500, M.muc))
      // người in thành bóng đen
      + nhom(150, 474, 0, ve(K('-13,-108! 13,-108! 24,-98 20,-70 17,-56 26,-20 34,6! -34,6! -26,-20 -17,-56 -20,-70 -24,-98'), M.muc, 0) + net('M-20 -98L-38 -112L-46 -136M20 -98L36 -108L50 -122', 13) + bau(0, -128, 14, 17, M.muc) + tron(0, -146, 7, M.muc) + net('M-46 -136L-50 -146M-46 -136L-44 -148M50 -122L58 -130M50 -122L60 -122', 4) + net('M-24 -98C-22 -80 -18 -66 -17 -56L-26 -20L-33 0', 1.500, M.b3) + net('M-13 -132C-13 -142 -6 -145 -4 -145', 1.500, M.b3), 1.120);
  };
  VE['cups-08'] = () => nenPhang(M.b2) + tia(120, 96, 22, M.b3, 460, .05) + [[210, 66], [250, 110], [40, 130], [60, 60], [270, 160], [226, 150]].map(([a, b]) => sao(a, b, 3.500, M.h0, .8, 4, .35)).join('')
    // mặt trăng có khuôn mặt
    + tron(128, 98, 40, M.vg2, 2) + nhom(128, 98, 0, ve('M12 -38A40 40 0 1 0 12 38C2 32 -2 24 -4 18C-1 14 4 14 6 10C4 8 6 6 5 3C12 1 13 -2 9 -6C6 -12 8 -18 4 -22C4 -28 7 -33 12 -38Z', M.vg, 2) + net('M-14 -8Q-7 -3 0 -8M-16 -18Q-8 -24 0 -19M-6 12Q-2 14 3 11', 1.600) + mo(.4, tron(-15, 8, 6, M.c4)))
    + nui(60, 342, 60, 84, M.p2, M.p1) + nui(236, 344, 76, 120, M.p3, M.p2) + nui(150, 346, 52, 60, M.p3, M.p2) + ve('M0 334C100 326 200 326 300 334V400H0Z', M.b3, 2) + net('M16 350q12 -5 24 0t24 0M70 372q12 -5 24 0t24 0M250 356q12 -5 24 0', 1.500, M.h0)
    + khoi(K('120,400! 142,366 170,344 214,332 262,336 310,326! 310,400!'), M.k2, M.k1, 7, 2) + ve('M0 388C80 378 200 382 300 376V460H0Z', M.k3, 2) + net('M160 400l24 -6M230 392l24 2M190 420l20 2', 1.500, M.k1)
    + dungNho(206, 372, 1.060, { h: 'lung', ao: M.c1, ao2: M.c2, quan: M.t1, quan2: M.t0, giay: M.t0, buoc: 8, tP: '16,-100 28,-86 32,-94', kP: [-20, 'nam'], tT: '-16,-100 -26,-82 -20,-66', cam: gay(38, 0, 42, -138, 3, []), giua: khoi(K('-13,-108! 13,-108! 24,-90 28,-46 34,-12! 12,-16 -8,-10 -32,-14! -26,-50 -22,-90'), M.c1, M.c2, 6, 1.700) + nep('-6,-96 -12,-60 -16,-20|6,-96 10,-60 14,-22', 1.100), d: { mt: M.h4, lop: M.h2 } })
    // tám cốc: năm dưới, ba trên có chỗ trống
    + [44, 96, 148, 200, 252].map(x => coc(x, 441, .96)).join('') + [70, 122, 226].map(x => coc(x, 392, .92)).join('');
  VE['cups-09'] = () => nenPhang(M.vg) + tia(150, 120, 24, '#f8d987', 460, .06) + ve('M0 408H300V460H0Z', M.h2, 2) + net('M20 426h40M236 424h40M110 448h60', 1.500, M.h3)
    // kệ cong phủ vải xanh
    + khoi('M20 202C70 138 230 138 280 202V410H20Z', M.b3, M.b2, 10, 2.200) + nep('44,216 40,300 44,400|76,190 74,290 78,400|224,190 226,290 222,400|256,216 260,300 256,400', 2) + net('M22 214C72 150 228 150 278 214', 3, M.vg) + ve('M16 200C68 132 232 132 284 200L280 210C230 146 70 146 20 210Z', M.h2, 2)
    + lap(9, i => { const x = 32 + i * 29.500, u = (x - 150) / 118; return coc(x, 152 + u * u * 40, .7); })
    + khoi('M58 372H242V390H58Z', M.h2, M.h3, 6, 2) + khoi('M70 390H90V430H70ZM210 390H230V430H210Z', M.h3, M.h4, 5, 2)
    + ngoiThang(150, 336, 1.140, { ao: M.h0, ao2: M.h1, vien: M.c1, dai: M.c1 }) + chanGiay(128, 448, .95, 4, M.t1, true) + chanGiay(174, 448, .95, -4, M.t1)
    + tayAo('186,246 206,284 164,294 132,290', M.c4, M.c1, { r: [18, 17, 15], vien: M.vg }) + tayAo('114,246 92,282 126,300 158,300', M.c4, M.c1, { r: [18, 18, 15], vien: M.vg }) + tay(166, 300, .56, 0, 'buong') + tay(124, 288, .5, 190, 'nam', true)
    + co(150, 230, 11, 18) + dau(150, 190, .6, { h: 'thang', toc: 'ngan', mt: M.t1, lop: M.h3, mat: 'mo', mieng: 'cuoi', mu: ve(K('-46,-26! -58,-50 -40,-80 0,-88 40,-80 58,-50 46,-26! 20,-38 -20,-38!'), M.c1, 3.400) + net('M-46 -26C-24 -40 24 -40 46 -26', 8) + net('M-46 -26C-24 -40 24 -40 46 -26', 4.400, M.vg) + net('M-20 -78Q-28 -60 -24 -46M20 -78Q28 -60 24 -46', 1.900) + tron(0, -90, 6, M.vg, 2.600) });
  VE['cups-10'] = () => {
    const mau7 = [M.c1, M.c4, M.vg, M.k3, M.b3, M.p3], P = (r, t) => [150 + r * Math.cos(t * RAD), 214 + r * .94 * Math.sin(t * RAD)], cung = r => { const a = P(r, 180), b = P(r, 360); return `M${f(a[0])} ${f(a[1])}A${r} ${f(r * .94)} 0 0 1 ${f(b[0])} ${f(b[1])}`; };
    return nenPhang(M.b4) + tia(150, 214, 24, M.h0, 460, .06) +  mau7.map((m, i) => net(cung(127 - i * 6.200), 6.600, m)).join('') + net(cung(130.500) + cung(92.500), 1.900)
      + lap(10, i => { const [a, b] = P(112, 189 + i * 18); return coc(a, b + 17, .6); }) + may(12, 236, 62, M.h0) + may(226, 236, 62, M.h0, { lat: true })
      + nui(40, 336, 50, 40, M.k4, M.k3) + doi('-10,332 90,320 200,330 310,318', M.k4) + nhaTranh(238, 326, 1.060, M.c1, M.c2) + cayTan(276, 330, 46) + cayTan(204, 328, 34, M.k3, M.k2) + cayTan(28, 334, 44) + doi('-10,356 90,350 200,352 310,344', M.k3) + ve(K('190,346! 208,346! 200,362 226,378 204,398 214,418! 176,418! 176,396 196,380 180,362'), M.b3, 1.800) + ve('M0 392C100 384 200 390 300 384V460H0Z', M.k2, 2) + hoa(20, 440, 6) + hoa(284, 444, 6, M.p4) + bui(150, 456, 12, M.k3)
      // vợ chồng quay lưng, giơ tay đón
      + dungNho(76, 440, 1.240, { h: 'lung', ao: M.c1, ao2: M.c2, vien: M.vg, quan: M.b2, quan2: M.b1, dai: M.vg, tT: '-16,-100 -30,-116 -34,-142', kT: [-100, 'xoe'], tP: '16,-100 32,-86 30,-74', tayTruocDau: true, d: { mt: M.t1 } })
      + dungNho(122, 440, 1.200, { h: 'lung', vay: 1, ao: M.h0, ao2: M.b4, vien: M.b2, dai: M.b2, tT: '-16,-100 -30,-86 -28,-74', tP: '16,-100 30,-116 34,-142', kP: [-80, 'xoe'], tayTruocDau: true, d: { mt: M.h4, lop: M.h2, toc: 'bui' } })
      // hai đứa trẻ cầm tay nhảy múa
      + dungNho(202, 440, .84, { ao: M.vg, ao2: M.vg2, quan: M.c1, quan2: M.c2, buoc: 10, dai: M.c1, kd: .54, nga: -6, tT: '-16,-100 -30,-112 -32,-130', kT: [-100, 'xoe'], tP: '16,-100 30,-92 36,-88', tayTruocDau: true, d: { be: true, mieng: 'cuoi', mu: traiDao(M.t0) } })
      + dungNho(256, 440, .84, { lat: true, vay: 1, ao: M.p4, ao2: M.p3, vien: M.h0, dai: M.b2, kd: .54, nga: 6, tT: '-16,-100 -30,-92 -34,-86', tP: '16,-100 30,-112 32,-130', kP: [-80, 'xoe'], tayTruocDau: true, d: { be: true, mieng: 'cuoi', mu: traiDao(M.h4) } });
  };

  /* ---------- Kiếm ---------- */
  const KY_HOANG = ['M-6 -4C-6 -9 -1 -9 0 -2V7M6 -4C6 -9 1 -9 0 -2', 'M-6 -8C-4 -2 4 -2 6 -8M5 2A5 5 0 1 1 -5 2A5 5 0 1 1 5 2', 'M-6 -7Q0 -4 6 -7M-6 7Q0 4 6 7M-3 -5V5M3 -5V5', 'M-6 -2C-4 -7 4 -7 7 -4M6 2C4 7 -4 7 -7 4M-6 -1A2 2 0 1 1 -2 -1A2 2 0 1 1 -6 -1M2 1A2 2 0 1 1 6 1A2 2 0 1 1 2 1', 'M-3 3A2.500 2.500 0 1 1 -3.100 3C-1 -1 -5 -7 0 -7C6 -7 2 0 2 4C2 7 5 7 6 5', 'M-7 6H7M-7 2H-3C-7 -6 7 -6 3 2H7', 'M-6 6L6 -6M1 -6H6V-1M-4 0L1 4', 'M-7 -2L-4 -5L-1 -2L2 -5L5 -2L7 -4M-7 4L-4 1L-1 4L2 1L5 4L7 2']; // dấu cung hoàng đạo vẽ bằng nét
  const bitMat = (m = M.h0) => net('M-38 -6C-20 -14 20 -14 38 -6', 21) + net('M-38 -6C-20 -14 20 -14 38 -6', 15.500, m) + net('M-30 -10Q0 -17 30 -10M-28 -3Q0 -9 28 -3', 1.300, M.h3);

  VE['swords-01'] = () => {
    const x = 146, y = 290, giot = (a, b, l) => ve(`M${a} ${b}C${a + 5} ${b + 5} ${a + 5} ${b + 11} ${a} ${b + 13}C${a - 5} ${b + 11} ${a - 4} ${b + 6} ${a} ${b}Z`, l, 1.400);
    return nenPhang(M.a3) + tia(x, 130, 26, M.h0, 460, .08) + nui(48, 420, 70, 74, M.b3, M.b2) + nui(120, 424, 60, 52, M.b4, M.b3) + nui(238, 422, 84, 90, M.b3, M.b2) + nui(184, 430, 50, 44, M.b4, M.b3) + ve('M0 418C80 410 200 412 300 420V460H0Z', M.h2, 2) + net('M30 434h40M120 440h50M220 432h40', 1.500, M.h3)
      + [[92, 178], [84, 214], [106, 248], [200, 178], [212, 212], [194, 238]].map(([a, b], i) => giot(a, b, i % 2 ? M.vg : M.c4)).join('')
      // cành ô liu và cành cọ treo trên vương miện
      + ve('M104 132C120 124 172 124 188 132L186 140C170 134 122 134 106 140Z', M.vg2, 1.900)
      + tayNam(x, y, kiem(x, y - 50, 0, 78, 2.500, { sw: 2 }))
      + net('M112 138C92 142 78 162 72 192', 3.600) + net('M112 138C92 142 78 162 72 192', 1.700, M.k2) + [[100, 142], [90, 152], [82, 164], [77, 178]].map(([a, b], i) => laNho(a, b, 19, 200 - i * 10) + laNho(a, b, 17, 80 + i * 8) + tron(a + 4, b + 4, 3, M.c1, 1.200)).join('') + laNho(72, 190, 17, 108)
      + net('M180 138C200 142 214 162 220 192', 3.600) + net('M180 138C200 142 214 162 220 192', 1.700, M.k2) + lap(9, i => { const u = i / 8, a = 188 + 32 * u - 4 * Math.sin(u * 3), b = 142 + 48 * u * u + 8 * u; return laNho(a, b, 22 - u * 6, 70 + u * 30, M.k4, M.k3) + laNho(a, b, 22 - u * 6, 10 + u * 40, M.k4, M.k3); })
      + ve('M100 122L106 148C122 156 170 156 186 148L192 122L174 134L164 112L146 132L128 112L118 134Z', M.vg, 2) + net('M106 141C122 149 170 149 186 141', 1.400, M.h4) + [[118, 146, 2.600, M.k3], [146, 150, 3.600, M.c1], [174, 146, 2.600, M.k3], [100, 120, 3.500, M.h0], [128, 110, 3.500, M.h0], [146, 131, 2.600, M.b3], [164, 110, 3.500, M.h0], [192, 120, 3.500, M.h0]].map(([a, b, r, m]) => tron(a, b, r, m, 1.500)).join('')
      + cat('M128 50H164V130H128Z', kiem(x, y - 50, 0, 78, 2.500, { sw: 2 })) + net('M133 131Q146 127 159 131', 1.900);
  };
  VE['swords-02'] = () => nenPhang(M.b2) + tia(196, 90, 24, M.b3, 460, .04) + [[50, 80], [96, 60], [70, 130], [264, 170], [124, 116], [36, 180]].map(([a, b]) => sao(a, b, 3.500, M.h0, .8, 4, .35)).join('') + ve('M205 66A25 25 0 1 1 181 104C203 110 219 90 205 66Z', M.vg, 1.900)
    + ve('M0 268H300V400H0Z', M.b3, 2) + net('M18 290q12 -5 24 0t24 0M230 286q12 -5 24 0t24 0M20 330q12 -5 24 0t24 0M236 326q12 -5 24 0t24 0M14 364q12 -5 24 0', 1.500, M.h0) + da('10,300! 18,276 36,268 52,282 62,300!', M.a1, M.a0) + da('58,322! 66,304 80,306 92,322!', M.a1, M.a0) + da('226,308! 236,284 256,276 276,292 284,308!', M.a1, M.a0) + da('206,290! 214,278 224,280 230,290!', M.a1, M.a0)
    + ve('M0 398H300V460H0Z', M.a1, 2) + net('M20 420h44M240 416h40M20 440h30M250 440h30', 1.400, M.a0) + khoi('M52 366H248V424H52Z', M.a3, M.a2, 9, 2.100)
    + ngoiThang(150, 336, 1.080, { ao: M.h0, ao2: M.a2, vien: M.b2, dai: M.b2, cheo: M.a2 }) + chanGiay(130, 443, .9, 4, M.b2, true) + chanGiay(172, 443, .9, -4, M.b2)
    + tayAo('186,252 192,300 122,288', M.h0, M.a2, { r: [15, 15, 13], vien: M.b3 }) + tayAo('114,252 108,300 178,288', M.h0, M.a2, { r: [15, 15, 13], vien: M.b3 }) + kiem(192, 262, 28, 122, 1.140) + kiem(108, 262, -28, 122, 1.140) + tay(181, 283, .56, -8, 'nam') + tay(119, 283, .56, 188, 'nam', true)
    + co(150, 236, 10, 18) + tocSau(150, 192, .57, M.t0, 66, 44) + dau(150, 192, .58, { h: 'thang', toc: 're', mt: M.t0, mieng: 'mim', mat: 'nham', mu: bitMat() + nhom(36, -6, 0, ve(K('0,0! 16,10 18,34 28,48! 14,48 6,34 2,14'), M.h0, 3) + ve(K('0,0! 22,4 32,18 46,20! 38,32 20,24 6,10'), M.h0, 3)) });
  VE['swords-03'] = () => {
    const K3 = [[150, 92, 180, 312], [58, 140, 148, 274], [242, 140, 212, 274]], ki = K3.map(([a, b, g, L]) => kiem(a, b, g, L / 1.300, 1.300, { sw: 2 })).join('');
    return nenPhang(M.a2) + lap(30, i => { const a = (i * 53) % 290 + 6, b = 150 + (i * 71) % 280; return net(`M${a} ${b}l-7 22`, 1.700, i % 3 ? M.a0 : M.b2); }) + [[-14, 92, 110], [196, 86, 120, 1], [70, 70, 100], [-30, 140, 100], [226, 138, 100, 1], [110, 100, 80, 1]].map(([a, b, w, l]) => may(a, b, w, M.a1, { lat: !!l })).join('') + [[14, 396, 80], [190, 408, 96, 1], [100, 434, 90]].map(([a, b, w, l]) => may(a, b, w, M.a3, { lat: !!l })).join('')
      + ki + khoi(K('150,372! 96,322 56,274 52,226 80,194 118,194 150,226! 182,194 220,194 248,226 244,274 204,322'), M.c1, M.c2, 14, 2.600) + net('M68 238C70 218 84 208 100 208', 3.600, M.c4) + net('M66 256V252', 3.600, M.c4)
      + cat('M0 0H300V254H0Z', ki) + bau(150, 254, 10, 3, M.muc) + bau(129.500, 254, 11, 3, M.muc) + bau(170.500, 254, 11, 3, M.muc);
  };
  VE['swords-04'] = () => nenPhang(M.h1) + ve('M0 0H300V360H0Z', M.h1, 0) + net('M0 120H300M0 180H300M0 240H300M0 300H300M150 60V120M90 120V180M210 120V180M150 180V240M40 240V300M260 240V300M150 240V300', 1.200, M.h2)
    // cửa kính màu góc trái
    + ve('M34 214V104C34 72 70 54 82 44C94 54 130 72 130 104V214Z', M.t1, 2) + cat('M41 207V106C41 80 72 62 82 54C92 62 123 80 123 106V207Z', ve('M30 40H140V220H30Z', M.b3, 0) + lap(8, i => ve(`M${30 + (i % 2) * 55} ${44 + (i >> 1) * 42}H${85 + (i % 2) * 55}V${86 + (i >> 1) * 42}H${30 + (i % 2) * 55}Z`, [M.b3, M.k3, M.p3, M.b2, M.k4, M.c4, M.b3, M.p3][i], 1.600)) + tron(82, 82, 17, M.vg, 1.700) + dungNho(68, 208, .82, { vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.vg, tP: '16,-100 24,-84 30,-78', d: { mat: 'xuong', toc: 're' }, goc: 10 }) + dungNho(104, 210, .66, { ngoi: 'quy', lat: true, ao: M.h0, ao2: M.h1, quan: M.k2, dai: M.k2, tT: '-16,-100 -26,-84 -32,-90', kT: [220, 'chap'], d: { mat: 'len', toc: 'ngan' }, goc: -8 })) + net('M41 207V106C41 80 72 62 82 54C92 62 123 80 123 106V207Z', 1.900, M.vg)
    // ba thanh kiếm treo trên tường, mũi chúc xuống
    + [158, 200, 242].map((x, i) => kiem(x, 84 + (i === 1 ? 10 : 0), 180, 132, 1.120)).join('')
    // nắp mộ và hiệp sĩ đá
    + ve('M0 412H300V460H0Z', M.h3, 2) + khoi('M34 354H270V434H34Z', M.a2, M.a1, 9, 2.200) + ve('M22 338H282V356H22Z', M.a3, 2) + kiem(236, 396, -90, 160, 1.040) + net('M46 366H258V424H46Z', 1.500, M.a0)
    + khoi(K('36,338! 34,322 46,314 82,316 92,326 90,338!'), M.c1, M.c2, 4, 1.900)
    + khoi(K('92,308! 118,298 150,296 184,306 224,312 262,312! 266,338! 96,338! 88,322'), M.vg, M.vg2, 8, 2.200) + ong('186,324 224,326 262,328', [[0, 13], [1, 9]], M.vg, M.vg2) + net('M184 306C178 316 178 328 182 338M222 314V338', 1.500) + ve(K('258,338! 256,316 262,298 272,296 278,304 274,322 276,338!'), M.vg, 2)
    + tayAo('112,312 140,322 156,304', M.vg, M.vg2, { r: [12, 11, 9], vien: M.c1 }) + tay(158, 296, .56, -84, 'chap')
    + dau(74, 306, .5, { h: 'ngang', goc: -90, che: true, mat: 'nham', mieng: 'mim', da: M.h1, da2: M.h2, ma: 0, mu: muTru(M.vg, M.vg2, M.h0) });
  VE['swords-05'] = () => nenPhang(M.b4) + [[-20, 110, 150, 0], [150, 84, 160, 1], [40, 170, 130, 0], [190, 186, 130, 1]].map(([a, b, w, l]) => nhom(l ? a + w : a, b, 0, ve(`M0 0L${w * .1} ${-w * .14}L${w * .2} ${-w * .08}L${w * .34} ${-w * .24}L${w * .5} ${-w * .12}L${w * .68} ${-w * .2}L${w * .8} ${-w * .06}L${w} ${-w * .04}L${w * .82} ${w * .03}L${w * .7} ${w * .1}L${w * .52} ${w * .04}L${w * .34} ${w * .12}L${w * .18} ${w * .03}Z`, M.a3, 1.900) + net(`M${w * .16} 0L${w * .3} ${-w * .08}L${w * .44} 0M${w * .56} ${-w * .03}L${w * .7} ${-w * .08}`, 1.200, M.a1), 1, !!l)).join('')
    + nui(40, 292, 60, 34, M.b3, M.b2) + nui(110, 294, 50, 24, M.b3, M.b2) + ve('M0 290H300V350H0Z', M.b3, 2) + net('M20 306q12 -5 24 0t24 0M130 312q12 -5 24 0t24 0M40 328q12 -5 24 0t24 0', 1.500, M.h0) + ve('M0 338C100 330 200 336 300 330V460H0Z', M.h2, 2) + net('M20 372h30M120 390h36M20 440h40', 1.500, M.h3)
    // hai người thua
    + dungNho(44, 366, .66, { h: 'lung', ao: M.k3, ao2: M.k2, quan: M.t1, buoc: 6, goc: -14, tT: '-16,-100 -20,-82 -8,-74', tP: '16,-100 20,-82 8,-74' }) + dungNho(92, 388, .84, { h: 'lung', vay: 1, ao: M.c4, ao2: M.c1, goc: 14, dai: M.t1, tT: '-16,-100 -26,-114 -12,-122', tP: '16,-100 26,-114 12,-122', tayTruocDau: true, d: { mt: M.h4, lop: M.h2 } })
    // hai thanh nằm dưới đất
    + kiem(146, 400, -97, 100, 1) + kiem(140, 428, -84, 100, 1)
    + dungNho(208, 428, 1.560, { lat: true, ao: M.c1, ao2: M.c2, vien: M.vg, quan: M.k3, quan2: M.k2, giay: M.t1, buoc: 7, dai: M.vg, tay: [M.k3, M.k2], nep: M.vg,
      tT: '-16,-100 -32,-84 -36,-70', kT: [120, 'nam'], tP: '16,-100 26,-80 6,-78', kP: [184, 'nam'], cam: kiem(-40, -72, 180, 62, .8) + kiem(4, -66, 26, 118, .72) + kiem(-2, -70, 12, 118, .72), tayTruocDau: true, d: { mat: 'liecT', may: 'nghiem', mieng: 'cuoi', toc: 'ngan', mt: M.c2, lop: M.c4 }, goc: 4 });
  VE['swords-06'] = () => nenPhang(M.a3) + tia(80, 110, 22, M.h0, 460, .05) + may(170, 100, 90, M.h0, { lat: true }) + nui(60, 262, 60, 40, M.b3, M.b2) + doi('-10,262 60,250 150,256 230,262 310,266', M.k3) + [[24, 258, 40], [50, 256, 30], [80, 257, 44], [112, 258, 32], [148, 260, 38]].map(([a, b, h]) => cayTan(a, b, h)).join('')
    + ve('M0 268H300V460H0Z', M.b4, 2) + net('M14 292h40M90 286h34M20 320h30M12 420h50M40 440h60', 1.500, M.h0) + net('M170 292q10 -6 20 0t20 0t20 0t20 0t20 0M180 312q10 -6 20 0t20 0t20 0t20 0M190 332q10 -6 20 0t20 0t20 0t20 0M170 440q10 -6 20 0t20 0t20 0t20 0t20 0', 1.600, M.b2)
    // sáu thanh kiếm cắm đứng phía mũi thuyền
    + lap(6, i => kiem(40 + i * 18, 288 - (i % 2) * 14, 180, 122, .9))
    // người lái đò chống sào
    + dungNho(226, 384, 1.420, { lat: true, ao: M.c4, ao2: M.c1, vien: M.vg, quan: M.b2, quan2: M.b1, dai: M.t1, buoc: 7, goc: 8, tT: '-16,-100 0,-90 22,-104', kT: [-20, 'nam'], tP: '16,-100 34,-92 30,-70', kP: [100, 'nam'], tayTruocDau: true, cam: gay(18, 52, 38, -172, 2.600, []), d: { mat: 'xuong', toc: 'bui', mieng: 'mim', mt: M.t0, mu: `<g transform="translate(6 -8)">${nonLa(0)}</g>` } })
    // người trùm áo và đứa trẻ
    + khoi(K('166,276! 144,284 130,312 124,350 118,384! 198,384! 198,340 192,304 184,284'), M.p2, M.p1, 8, 2.200) + nep('160,290 146,330 140,374|176,292 178,330 176,374', 1.600) + ve(K('146,292! 142,270 156,254 174,256 186,272 184,294! 172,302 156,302'), M.p3, 2.100) + nep('150,276 156,264 168,262', 1.300)
    + khoi(K('112,326! 100,338 96,360 94,384! 134,384! 132,356 126,338'), M.c1, M.c2, 5, 2) + dau(113, 316, .28, { h: 'lung', mt: M.t0 })
    // lòng thuyền
    + khoi(K('14,362! 40,374 100,380 180,382 250,378 290,362! 280,394 258,416 214,420 92,420 46,412 24,392!'), M.h3, M.h4, 9, 2.300) + net('M22 378C80 394 220 396 284 378M30 394C90 408 210 410 274 394', 1.500) + net('M14 362C40 374 100 380 180 382C250 380 270 372 290 362', 5) + net('M14 362C40 374 100 380 180 382C250 380 270 372 290 362', 2.400, M.vg) + net('M30 428q12 -6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0', 1.700, M.h0);
  VE['swords-07'] = () => {
    const leu = (x, y, w, m, m2) => ve(`M${x} ${y - w * 1.300}L${x - w * .62} ${y - w * .6}L${x - w * .52} ${y}H${x + w * .52}L${x + w * .62} ${y - w * .6}Z`, m, 2) + lap(3, i => { const u = -.4 + i * .4; return ve(`M${x} ${y - w * 1.300}L${f(x + (u - .1) * w * 1.200)} ${y - w * .6}L${f(x + (u - .08) * w)} ${y}H${f(x + (u + .08) * w)}L${f(x + (u + .1) * w * 1.200)} ${y - w * .6}Z`, m2, 1.300); }) + ve(`M${x - w * .62} ${y - w * .6}` + lap(6, i => `q${f(w * .103)} ${f(w * .2)} ${f(w * .206)} 0`) + `Z`, M.vg, 1.600) + net(`M${x} ${y - w * 1.300}V${y - w * 1.560}`, 1.800) + ve(`M${x} ${f(y - w * 1.560)}l${f(w * .3)} ${f(w * .08)}l${f(-w * .3)} ${f(w * .1)}Z`, M.c1, 1.400);
    return nenPhang(M.vg) + tia(150, 120, 24, '#f8d987', 460, .05) + doi('-10,330 100,322 200,330 310,322', M.c3) + leu(52, 332, 62, M.h0, M.c1) + leu(256, 330, 60, M.h0, M.b3) + leu(196, 328, 42, M.h0, M.k3) + ve('M0 344C100 336 200 340 300 334V460H0Z', M.h2, 2) + net('M20 372h36M110 366h30M236 440h40M20 438h44', 1.500, M.h3)
      // toán lính xa xa
      + [[20, 352], [34, 350], [48, 353]].map(([a, b]) => ve(K(`${a - 5},${b}! ${a - 5},${b - 12} ${a},${b - 16} ${a + 5},${b - 12} ${a + 5},${b}!`), M.t1, 0) + tron(a, b - 20, 4, M.t1)).join('')
      // hai thanh còn cắm
      + kiem(232, 312, 184, 92, 1.080) + kiem(268, 322, 176, 92, 1.080) + bau(226, 412, 13, 3.500, M.h3) + bau(274, 422, 13, 3.500, M.h3)
      // người rón rén
      + dungNho(140, 426, 1.580, { ao: M.c1, ao2: M.c2, vien: M.vg, quan: M.b3, quan2: M.b2, giay: M.c2, buoc: 15, dai: M.t1, nga: -6, tay: [M.h0, M.h1], nep: M.c1, goc: 2,
        tT: '-16,-100 -36,-84 -34,-70', kT: [70, 'nam'], tP: '16,-100 30,-80 20,-70', kP: [150, 'nam'], tayTruocDau: true,
        cam: [-92, -84, -76, -68, -60].map((g, i) => kiem(26 - i * 2, -62 - i * 3.500, g, 104, .72)).join(''),
        d: { mat: 'liec', mieng: 'cuoi', toc: 'ngan', mt: M.t1, lop: M.h3, mu: ve(K('-44,-24! -46,-60 -10,-86 30,-74 42,-40! 14,-50 -18,-44!'), M.c1, 3.400) + net('M-46 -24C-24 -46 14 -54 44 -40', 10) + net('M-46 -24C-24 -46 14 -54 44 -40', 6, M.h3) + tron(-8, -86, 7, M.vg, 2.600) } });
  };
  VE['swords-08'] = () => nenPhang(M.a3) + tia(150, 130, 22, M.a2, 460, .05) + may(180, 96, 90, M.h0, { lat: true }) + khoi(K('-10,330! -10,240 20,206 60,196 104,204 128,232 122,262 140,290 150,330!'), M.a1, M.a0, 9, 2.100) + net('M30 226l12 14M80 220l-8 18M104 250l-12 14M50 270l14 10', 1.400) + thanh(64, 202, 1) + doi('-10,330 100,320 200,326 310,316', M.h2)
    + ve('M0 356C100 346 200 348 300 354V460H0Z', M.h3, 2) + [[60, 388, 40, 7], [220, 382, 46, 7], [130, 432, 60, 9], [246, 430, 36, 7], [36, 430, 26, 6]].map(([a, b, rx, ry]) => bau(a, b, rx, ry, M.b3, 1.700) + net(`M${a - rx * .5} ${b - 1}h${rx * .7}`, 1.300, M.h0)).join('')
    + [[34, 262, 178], [58, 246, 182], [82, 268, 179], [106, 250, 181], [196, 250, 179], [220, 266, 181], [244, 246, 178], [268, 262, 182]].map(([a, b, g]) => kiem(a, b, g, 122, 1.080) + bau(a, b + 131, 10, 3, M.h4, 0)).join('')
    // người phụ nữ bịt mắt, bị trói
    + dungNho(150, 426, 1.640, { h: 'thang', vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.c2, giay: M.h4, goc: 5, tT: '-16,-100 -26,-80 -14,-62', kT: [30, 'nam'], tP: '16,-100 26,-80 14,-62', kP: [150, 'nam'], tayTruocDau: true, d: { toc: 're', mt: M.t0, mat: 'nham', mieng: 'buon', mu: bitMat(M.h0) },
      them: [-92, -80, -68].map(y => net(`M-27 ${y - 3}Q0 ${y + 5} 27 ${y - 3}`, 6.500) + net(`M-27 ${y - 3}Q0 ${y + 5} 27 ${y - 3}`, 4.400, M.h0)).join('') });
  VE['swords-09'] = () => {
    const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) o.push([92 + i * 27 + j * 3, 356 + j * 25, (i + j) % 2]);
    let kh = 0; const chan1 = K('84,344! 120,336 180,338 230,342 268,348! 276,380 280,420! 180,424 90,420! 76,390');
    return nenPhang(M.t0) + lap(9, i => kiem(238 - (i % 2) * 12, 56 + i * 21.500, -90, 290, .64, { sw: 1.700 }))
      // người ngồi ôm mặt
      + khoi('M34 296C34 284 44 278 56 280L62 420H34Z', M.h3, M.h4, 6, 2.100) + khoi(K('60,350! 62,326 78,318 96,322 100,350!'), M.h0, M.h1, 4, 1.900)
      + khoi(K('104,284! 92,296 86,326 80,366! 152,366! 150,328 142,298 130,284!'), M.h0, M.a2, 7, 2.100) + nep('104,300 100,330 98,352|126,300 130,330 132,352', 1.400)
      + co(118, 284, 9, 14) + tocSau(114, 250, .5, M.h0, 60, 44, M.a1) + dau(118, 252, .54, { h: 'ba', goc: 16, toc: 're', mt: M.a3, lop: M.a1, mm: M.a1, mat: 'nham', may: 'buon', mieng: 'buon' })
      + tayAo('102,296 116,334 126,294', M.h0, M.a2, { r: [12, 13, 11], vien: M.b3 }) + tay(125, 274, .62, -84, 'buong') + tayAo('134,296 158,326 146,292', M.h0, M.a2, { r: [12, 13, 11], vien: M.b3 }) + tay(141, 272, .62, -98, 'buong')
      // chăn thêu hoa hồng xen dấu cung hoàng đạo
      + khoi(chan1, M.b3, M.b2, 8, 2.200) + cat(chan1, lap(8, i => net(`M${78.500 + i * 27} 330V430`, 1.200, M.b1)) + net('M70 343.500H290M70 368.500H290M70 393.500H290', 1.200, M.b1) + o.map(([a, b, c]) => c ? nhom(a, b, 0, net(KY_HOANG[kh++ % 8], 1.900, M.vg)) : hong(a, b, 8.500)).join(''))
      // thành giường chạm hình
      + khoi('M30 418H284V446H30Z', M.h3, M.h4, 5, 2.100) + net('M42 424H272V440H42Z', 1.400, M.h1) + net('M60 437l8 -9l6 5l8 -6M110 437l10 -10l8 8M160 437l8 -9l6 5l8 -6M210 437l10 -10l8 8', 1.500, M.h1) + khoi('M272 392H290V446H272Z', M.h3, M.h4, 4, 2);
  };
  VE['swords-10'] = () => nenPhang(M.t0) + [[-20, 120, 130, 0], [150, 96, 150, 1], [40, 176, 120, 0], [190, 190, 120, 1]].map(([a, b, w, l]) => may(a, b, w, M.t1, { lat: !!l, vien: M.t2 })).join('') + ve('M0 246C60 238 100 250 160 242C220 236 260 248 300 240V330H0Z', M.vg, 1.900) + ve('M0 262C80 254 200 262 300 256V300H0Z', '#f8d987', 0) + nui(50, 306, 50, 28, M.p2, M.p1) + nui(120, 308, 40, 18, M.p2, M.p1) + nui(254, 306, 60, 32, M.p2, M.p1) + ve('M0 304H300V360H0Z', M.b3, 2) + net('M20 318h60M150 314h50M230 328h40M90 336h50M20 346h40', 1.500, M.vg)
    + ve('M0 356C100 348 200 350 300 354V460H0Z', M.h3, 2) + net('M20 440h40M120 444h50M230 440h40', 1.500, M.h4)
    // người nằm sấp, tấm vải đỏ phủ nửa dưới
    + ong('240,408 262,412 278,414', [[0, 11], [1, 7]], M.b2, M.b1) + chanGiay(276, 420, .9, 20, M.t1)
    + khoi(K('66,398! 82,382 118,376 160,378 200,384 240,392! 252,414 248,424! 160,428 90,428 64,420'), M.k3, M.k2, 7, 2.200) + khoi(K('148,376! 190,380 236,388 262,398! 268,426! 250,436 220,428 190,438 160,430 140,436! 148,410'), M.c1, M.c2, 7, 2.200) + nep('170,384 176,404 168,426|206,388 214,408 208,424|238,394 246,410 244,424', 1.500)
    + dau(50, 414, .5, { h: 'ngang', goc: 62, lat: true, mat: 'nham', mieng: 'mim', toc: 'ngan', mt: M.t1, lop: M.h3 }) + tayAo('78,412 70,434 52,436', M.k3, M.k2, { r: [12, 11, 10], vien: M.vg }) + tay(47, 437, .52, 180, 'phuoc', true)
    // mười thanh kiếm
    + lap(10, i => { const x = 80 + i * 18.200, y = 384 - Math.sin(i / 9 * 3) * 5 + i * 1.200, L = 108 + (i % 2) * 16; return cat(`M0 0H300V${f(y)}H0Z`, kiem(x, y - L + 12, 180, L / .82, .82)) + bau(x, y, 6, 2, M.muc); });

  /* ---------- Tiền ---------- */
  // Chim cắt đội mũ trùm, đậu, nhìn về +x
  const chimCat = (x, y, k = 1, lat = false) => nhom(x, y, 0, ve('M-14 -4L-26 20L-14 18L-8 2Z', M.h4, 1.700) + khoi(K('-14,-2 -16,-22 -4,-38 8,-34 12,-18 6,-2 -4,2'), M.h0, M.h2, 5, 1.900) + net('M2 -26l3 2M4 -18l3 2M0 -12l3 2', 1.300, M.h4) + ve(K('-12,-30 -4,-26 0,-12 -12,8! -22,2 -20,-18'), M.h3, 1.800) + net('M-14 -20L-16 -2M-9 -18L-11 0', 1.200) + net('M-2 2V7M4 1V7', 2.400, M.vg2) + ve(K('-6,-34 -4,-46 6,-50 14,-44 14,-36 6,-32'), M.c1, 1.800) + ve('M13 -43C20 -43 21 -38 18 -34L13 -37Z', M.vg, 1.500) + net('M-5 -36Q4 -32 14 -36', 1.500, M.vg) + ve('M2 -50L-2 -58L4 -55L8 -60L8 -50Z', M.vg, 1.300) + tron(8, -42, 1.600, M.muc), k, lat);
  // Tảng tuyết rơi
  const tuyetRoi = (n, sl = 5) => lap(n, i => tron((i * 89) % 286 + 8, (i * 67) % 380 + 44, 2 + i % 3, M.h0));

  VE['pentacles-01'] = () => {
    const x = 142, y = 236;
    return nenPhang(M.h1) + tia(x, 176, 26, M.h0, 460, .08) + nui(120, 366, 40, 44, M.b3, M.b2) + nui(180, 368, 44, 54, M.b3, M.b2) + ve('M0 360H300V460H0Z', M.k4, 2) + ve(K('138,362! 162,362! 170,392 190,420 206,460! 94,460! 110,420 130,392'), M.h1, 1.800)
      // hàng giậu và cổng vòm hoa
      + khoi('M-10 340Q20 332 50 338T106 336V412H-10ZM310 340Q280 332 250 338T194 336V412H310Z', M.k3, M.k2, 6, 2) + net('M14 356q7 -6 13 0t13 0M56 366q7 -6 13 0t13 0M20 388q7 -6 13 0t13 0M210 360q7 -6 13 0t13 0M250 372q7 -6 13 0t13 0M214 390q7 -6 13 0t13 0', 1.400, M.k1)
      + net('M104 412V346C104 300 196 300 196 346V412', 15) + net('M104 412V346C104 300 196 300 196 346V412', 11, M.k2) + [[104, 402], [104, 380], [104, 356], [110, 332], [126, 318], [150, 312], [174, 318], [190, 332], [196, 356], [196, 380], [196, 402]].map(([a, b], i) => laNho(a, b, 13, i * 50) + hong(a, b, 7, i % 3 ? M.c1 : M.h0, i % 3 ? M.c2 : M.h1, i * 25)).join('')
      + [[34, 446], [66, 440], [92, 450], [210, 448], [238, 438], [268, 446]].map(([a, b], i) => net(`M${a} ${b + 8}V${b - 22}`, 3.400) + net(`M${a} ${b + 8}V${b - 22}`, 1.700, M.k3) + laNho(a, b, 14, -30) + laNho(a, b, 14, 210) + loaKen(a, b - 20, 13, -90 + (i % 2 ? 16 : -16)) + loaKen(a, b - 14, 9, i % 2 ? 200 : -20)).join('')
      + tayNgua(x, y, tron(x, y - 56, 66, 'none', 1.300, M.vg2) + tien(x, y - 56, 60));
  };
  VE['pentacles-02'] = () => nenPhang(M.h1) + tia(150, 200, 24, M.h0, 460, .07) + song(250, 26, 90, M.b4, { lech: 0 }) + thuyen(50, 226, 1, M.c1) + song(284, 22, 80, M.b3, { lech: -34 }) + thuyen(256, 262, 1.100, M.vg, true) + song(318, 20, 74, M.b2, { lech: -10 }) + net('M20 300q9 -5 18 0t18 0M190 298q9 -5 18 0t18 0', 1.500, M.h0) + ve('M0 372C100 364 200 364 300 372V460H0Z', M.h2, 2) + net('M24 402h36M230 400h40M110 446h60', 1.500, M.h3)
    + dungNho(150, 430, 1.620, { ao: M.c4, ao2: M.c1, vien: M.vg, quan: M.c1, quan2: M.c2, giay: M.k2, buoc: 11, dai: M.k3, nga: 3, goc: 14, tT: '-16,-100 -30,-82 -44,-86', kT: [190, 'ngua'], tP: '16,-100 30,-84 44,-92', kP: [-10, 'ngua'], tayTruocDau: true, d: { mat: 'xuong', mieng: 'cuoi', toc: 'ngan', mt: M.t1, lop: M.h3, mu: ve(K('-38,-34! -42,-90 -26,-150! 4,-138 30,-146! 38,-90 36,-42! 10,-52 -20,-48!'), M.c1, 3.400) + net('M-26 -58L-22 -130M4 -58L4 -132M24 -58L26 -130', 2) + net('M-42 -34C-24 -52 14 -58 40 -42', 11) + net('M-42 -34C-24 -52 14 -58 40 -42', 7, M.vg) } })
    // dải dây hình số 8 nằm ngang vòng qua hai đồng tiền
    + ['#', M.k3].map((m, i) => net('M150 304C128 340 92 336 66 312C36 284 40 232 74 226C108 222 128 270 150 304C172 336 214 330 238 302C264 270 262 222 230 216C194 210 172 268 150 304Z', i ? 6 : 10, i ? m : M.muc)).join('') + net('M150 304C172 268 194 210 230 216M150 304C128 340 92 336 66 312', 1.300, M.k1)
    + tien(76, 262, 25, -10) + tien(228, 252, 25, 10);
  VE['pentacles-03'] = () => nenPhang(M.a3) + ve('M0 0H300V400H0Z', M.a2, 0) + net('M20 90H280M20 130H280M20 170H60M240 170H280M20 210H50M250 210H280M20 250H46M254 250H280M20 290H46M254 290H280', 1.200, M.a1)
    // vòm cửa có ba đồng tiền chạm
    + khoi('M42 400V214C42 134 104 92 150 58C196 92 258 134 258 214V400H232V220C232 160 188 132 150 104C112 132 68 160 68 220V400Z', M.a3, M.a1, 8, 2.200) + ve('M68 400V220C68 160 112 132 150 104C188 132 232 160 232 220V400Z', M.t1, 2) + net('M68 236C90 196 120 196 150 236C180 196 210 196 232 236', 9) + net('M68 236C90 196 120 196 150 236C180 196 210 196 232 236', 5, M.a3) + net('M150 400V232', 9) + net('M150 400V232', 5, M.a3)
    + tien(150, 142, 24) + tien(111, 186, 22) + tien(189, 186, 22) + hoa(150, 186, 9, M.a3, M.a1)
    + ve('M0 398H300V460H0Z', M.h2, 2) + net('M0 420H300M60 398L40 460M130 398L120 460M200 398L210 460M260 398L280 460', 1.300, M.h3)
    // ghế và người thợ đá
    + khoi('M26 380H122V392H26Z', M.h3, M.h4, 4, 2) + ong('38,392 32,438', [[0, 5], [1, 4]], M.h3, M.h4) + ong('108,392 114,438', [[0, 5], [1, 4]], M.h3, M.h4)
    + dungNho(76, 382, 1.260, { ao: M.p3, ao2: M.p2, quan: M.b3, quan2: M.b2, giay: M.t1, buoc: 4, dai: M.h3, tay: [M.c4, M.c1], nep: M.vg, tT: '-16,-100 -32,-94 -30,-110', kT: [-90, 'nam'], tP: '16,-100 34,-108 40,-126', kP: [-70, 'nam'], tayTruocDau: true, goc: -6, giua: ve(K('-11,-88! 11,-88! 14,-60 17,-38! -17,-38! -14,-60'), M.h1, 1.400), cam: nhom(-30, -122, -16, ve('M-2 14V-20H2V14Z', M.h3, 1.300) + ve('M-10 -32H10V-17H-10Z', M.h2, 1.400)) + nhom(43, -140, 24, ve('M-1.800 12V-10L0 -16L1.800 -10V12Z', M.a2, 1.200)), d: { mat: 'len', mieng: 'mim', toc: 'ngan', mt: M.h4, lop: M.h2 } })
    // tu sĩ và người trùm áo cầm bản vẽ
    + dungNho(184, 440, 1.320, { lat: true, vay: 1, ao: M.a3, ao2: M.a1, dai: M.h4, giay: M.h4, tT: '-16,-100 -26,-80 -34,-78', kT: [186, 'buong'], tP: '16,-100 26,-78 10,-70', goc: -8, d: { mat: 'len', mieng: 'cuoi', toc: 'x', mt: M.h4, mu: net('M-36 -18C-34 -38 -22 -46 -6 -46C10 -46 26 -40 34 -26', 11) + net('M-36 -18C-34 -38 -22 -46 -6 -46C10 -46 26 -40 34 -26', 7, M.h4) } })
    + dungNho(244, 444, 1.340, { lat: true, vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.vg, tay: [M.vg, M.vg2], nep: M.c1, goc: -6, sau: khanTrum(0, -128, .42, M.c1, M.c2, 74, 56), tT: '-16,-100 -26,-80 -32,-82', kT: [190, 'nam'], tP: '16,-100 18,-74 -4,-72', kP: [180, 'nam'], tayTruocDau: false, cam: nhom(-22, -86, -8, ve('M-22 -20H16V14H-22Z', M.h0, 1.400) + net('M-17 10V-4C-17 -14 -3 -18 -3 -18C-3 -18 11 -14 11 -4V10M-3 -18V10', 1.100, M.b2) + tron(-3, -6, 3, 'none', 1, M.b2)), d: { mat: 'mo', mieng: 'mim', toc: 're', mt: M.t0, mu: ve(K('-44,8! -46,-44 -10,-78 30,-66 40,-34! 18,-48 -14,-40 -30,-14 -32,16!'), M.c1, 3.300) } });
  VE['pentacles-04'] = () => nenPhang(M.vg) + tia(150, 130, 22, '#f8d987', 460, .05) + [[24, 330, 44, 110], [62, 330, 36, 80], [276, 330, 44, 120], [238, 330, 36, 86], [98, 330, 32, 60], [204, 330, 30, 64]].map(([a, b, w, h], i) => khoi(`M${a - w / 2} ${b}V${b - h}H${a + w / 2}V${b}Z`, i % 2 ? M.h1 : M.h0, M.h2, 7, 1.900) + mai(a, b - h + 2, w * 1.500, 17, i % 2 ? M.k3 : M.c1, i % 2 ? M.k2 : M.c2) + ve(`M${a - 6} ${b - h + 18}h5v9h-5ZM${a + 4} ${b - h + 18}h5v9h-5ZM${a - 6} ${b - h + 38}h5v9h-5ZM${a + 4} ${b - h + 38}h5v9h-5Z`, M.k1, 1.100)).join('') + ve('M0 326H300V460H0Z', M.h2, 2) + net('M20 356h30M250 360h34M20 420h40M240 424h40', 1.500, M.h3)
    + khoi('M86 340H214V420H86Z', M.a2, M.a1, 8, 2.100) + choangNgoi(150, 316, 1.040, M.t1, M.t0, M.vg)
    + ngoiThang(150, 316, 1.020, { ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.k2 })
    + tien(118, 428, 21) + tien(182, 428, 21) + chanGiay(124, 408, .95, 0, M.t1, true) + chanGiay(176, 408, .95, 0, M.t1)
    + tien(150, 268, 30) + tayAo('184,236 210,276 184,250', M.c1, M.c2, { r: [15, 15, 13], vien: M.vg }) + tayAo('116,236 90,276 116,292', M.c1, M.c2, { r: [15, 15, 13], vien: M.vg }) + tay(178, 246, .58, 196, 'buong', true) + tay(122, 294, .58, -8, 'buong')
    + co(150, 224, 10, 16) + dau(150, 182, .57, { h: 'thang', toc: 'ngan', mt: M.t0, mat: 'mo', may: 'nghiem', mieng: 'mim', mu: vuongMien(M.vg, M.c1) }) + tien(150, 108, 22);
  VE['pentacles-05'] = () => nenPhang(M.a0) + ve('M0 0H300V400H0Z', M.a1, 0) + net('M0 90H60M0 140H50M0 190H50M0 240H50M0 290H50M240 90H300M250 140H300M250 190H300M250 240H300M30 90V140M20 140V190M34 190V240M20 240V290M270 90V140M284 140V190M266 190V240M282 240V290', 1.200, M.a0)
    // cửa kính màu sáng đèn với năm đồng tiền
    + khoi('M50 316V150C50 92 110 66 150 44C190 66 250 92 250 150V316Z', M.a3, M.a2, 7, 2.200) + cat('M62 306V154C62 104 116 80 150 60C184 80 238 104 238 154V306Z', ve('M50 40H250V320H50Z', M.vg, 0) + lap(4, i => ve(`M${62 + i * 44} 60H${106 + i * 44}V306H${62 + i * 44}Z`, i % 2 ? '#f8d987' : M.vg, 0)) + ve('M62 306V270C90 256 120 262 150 270C180 262 210 256 238 270V306Z', M.k3, 1.700) + net('M150 300V70M150 250C120 240 100 226 100 200M150 250C180 240 200 226 200 200M150 190C130 184 112 170 112 146M150 190C170 184 188 170 188 146', 4.400) + net('M150 300V70M150 250C120 240 100 226 100 200M150 250C180 240 200 226 200 200M150 190C130 184 112 170 112 146M150 190C170 184 188 170 188 146', 2.200, M.k2) + [[100, 254], [200, 254], [128, 224], [172, 224], [82, 170], [218, 170], [132, 116], [168, 116]].map(([a, b], i) => laNho(a, b, 18, i % 2 ? -30 : 210, i % 3 ? M.k3 : M.c1, i % 3 ? M.k2 : M.c2)).join('') + net('M106 60V310M194 60V310M62 160H238M62 236H238', 1.700)) + net('M62 306V154C62 104 116 80 150 60C184 80 238 104 238 154V306Z', 2.200)
    + tien(150, 98, 21) + tien(106, 150, 21) + tien(194, 150, 21) + tien(100, 214, 21) + tien(200, 214, 21)
    + khoi('M40 306H260V322H40Z', M.h0, M.a2, 4, 2) + ve('M0 392C60 380 120 392 180 384C230 378 270 390 300 384V460H0Z', M.h0, 2) + net('M20 420q14 -6 28 0M230 414q14 -6 28 0M120 440q14 -6 28 0', 1.500, M.a1)
    // người đàn bà trùm khăn đi chân đất
    + dungNho(204, 432, 1.260, { vay: 1, ao: M.h3, ao2: M.h4, dai: M.t1, chan: 0, cheo: M.h2, goc: 14, nga: 5, sau: banChan(-8, -1, .7, 4) + banChan(14, -1, .7, 4), giua: khoi(K('-14,-108! 14,-108! 24,-92 24,-66 16,-52! -2,-58 -22,-50! -24,-80'), M.k2, M.k1, 4, 1.500) + nep('-4,-104 -8,-80 -14,-60|8,-104 12,-80 12,-60', 1), tP: '16,-100 24,-80 6,-78', kP: [184, 'nam'], d: { mat: 'xuong', may: 'buon', mieng: 'buon', toc: 're', mt: M.t0, mu: ve(K('-44,34! -48,-40 -14,-78 28,-66 40,-34! 18,-46 -12,-38 -28,-12 -26,30!'), M.k2, 3.300) } })
    // người đàn ông chống nạng, băng đầu
    + dungNho(98, 438, 1.260, { ao: M.b2, ao2: M.b1, quan: M.h1, quan2: M.h2, giay: M.h1, dai: M.h3, buoc: 5, goc: 12, nga: 6, cheo: M.a2, tT: '-16,-100 -28,-84 -28,-70', kT: [90, 'nam'], tP: '16,-100 28,-84 30,-70', kP: [90, 'nam'], tayTruocDau: true, cam: [-31, 33].map(a => net(`M${a} 6V-92M${a - 9} -94H${a + 9}M${a - 5} -62H${a + 5}`, 5.500) + net(`M${a} 6V-92M${a - 9} -94H${a + 9}M${a - 5} -62H${a + 5}`, 3.200, M.h2)).join('') + tron(6, -92, 4, M.vg, 1.300), d: { mat: 'xuong', may: 'buon', mieng: 'mim', toc: 'ngan', mt: M.h4, lop: M.h2, rau: 'ngan', mr: M.h4, mu: net('M-42 -26C-20 -44 12 -52 40 -40', 16) + net('M-42 -26C-20 -44 12 -52 40 -40', 12, M.h0) } })
    + tuyetRoi(34);
  VE['pentacles-06'] = () => nenPhang(M.h1) + tia(150, 160, 24, M.h0, 460, .07) + nui(50, 336, 60, 40, M.k4, M.k3) + doi('-10,332 100,322 200,332 310,322', M.k3) + thanh(262, 324, .62) + ve('M0 372C100 364 200 364 300 372V460H0Z', M.h2, 2) + net('M110 440h70M20 396h30M250 396h30', 1.500, M.h3)
    + tien(66, 100, 22) + tien(110, 82, 22) + tien(206, 82, 22) + tien(246, 118, 22) + tien(48, 150, 22) + tien(252, 170, 22)
    // thương gia: một tay cân, một tay thả tiền
    + dungNho(150, 426, 1.720, { h: 'ba', vay: 1, ao: M.c1, ao2: M.c2, vien: M.vg, dai: M.t1, goc: 10, sau: khoi(K('-12,-108! 12,-108! 24,-84 28,-40 36,-4! 0,2 -36,-4! -28,-40 -24,-84'), M.b2, M.b1, 5, 1.200), hoa: [[-6, -50], [8, -30], [-14, -18], [14, -10], [0, -14]].map(([a, b]) => net(`M${a} ${b - 4}v8M${a - 4} ${b}h8`, 1.200, M.vg)).join(''),
      tT: '-16,-100 -30,-90 -32,-106', kT: [-90, 'nam'], tP: '16,-100 30,-78 40,-86', kP: [58, 'xoe'], tayTruocDau: true,
      them: net('M-52 -118H-14', 3) + net('M-52 -118H-14', 1.200, M.vg) + net('M-33 -114V-124', 1.600) + net('M-52 -118L-58 -98M-52 -118L-46 -98M-14 -118L-20 -98M-14 -118L-8 -98', .9) + ve('M-60 -98H-44C-45 -92 -59 -92 -60 -98ZM-22 -98H-6C-7 -92 -21 -92 -22 -98Z', M.vg, 1.300),
      d: { mat: 'xuong', mieng: 'cuoi', toc: 'ngan', mt: M.t1, lop: M.h3, rau: 'chom', mr: M.t1, mu: ve(K('-44,-20! -56,-50 -30,-84 10,-86 42,-62 42,-38! 20,-50 -8,-48 -30,-32!'), M.p2, 3.300) + net('M-44 -20C-30 -38 0 -56 42 -38', 8) + net('M-44 -20C-30 -38 0 -56 42 -38', 4.400, M.vg) } })
    + [[226, 306], [216, 318], [227, 326]].map(([a, b]) => tron(a, b, 4.500, M.vg, 1.400) + tron(a, b, 2, M.vg2)).join('')
    + dungNho(56, 462, 1.100, { ngoi: 'quy', ao: M.k3, ao2: M.k2, quan: M.h3, quan2: M.h4, dai: M.h4, goc: -14, tT: '-16,-100 -10,-82 14,-88', kT: [-20, 'ngua'], tP: '16,-100 28,-88 36,-98', kP: [-30, 'ngua'], d: { mat: 'len', may: 'buon', mieng: 'ho', toc: 'bui', mt: M.h4, lop: M.h2 } })
    + dungNho(252, 464, 1.040, { ngoi: 'quy', lat: true, ao: M.c4, ao2: M.c1, quan: M.b3, quan2: M.b2, dai: M.t1, goc: -14, sau: khoi(K('-10,-106! 12,-106! 26,-80 34,-40 38,-24! 4,-30 -14,-60'), M.h1, M.h2, 4, 1.500), tT: '-16,-100 -26,-88 -34,-100', kT: [-140, 'ngua'], tP: '16,-100 10,-82 -12,-88', kP: [200, 'ngua'], d: { mat: 'len', may: 'buon', mieng: 'mim', toc: 'ngan', mt: M.t0, mu: net('M-42 -26C-20 -44 12 -52 40 -40', 15) + net('M-42 -26C-20 -44 12 -52 40 -40', 11, M.h0) } });
  VE['pentacles-07'] = () => nenPhang(M.vg) + tia(70, 110, 22, '#f8d987', 460, .05) + nui(60, 336, 60, 44, M.p3, M.p2) + nui(130, 338, 50, 30, M.p3, M.p2) + doi('-10,334 90,324 200,336 310,326', M.k4) + ve('M0 372C100 364 200 366 300 372V460H0Z', M.h3, 2) + net('M20 400h36M30 440h40M120 436h30', 1.500, M.h4)
    // bụi cây trĩu lá
    + khoi(K('150,436! 138,400 142,350 132,300 140,240 160,190 196,160 236,166 268,196 284,250 280,320 290,380 280,436! 214,444'), M.k3, M.k2, 14, 2.300) + lap(30, i => { const a = 158 + (i % 5) * 26 + ((i >> 2) % 2) * 8, b = 196 + Math.floor(i / 5) * 42 + (i % 3) * 8; return laNho(a, b, 22, (i * 67) % 360, i % 3 ? M.k4 : M.k2, i % 3 ? M.k3 : M.k1); }) + [[150, 420, 190], [141, 390, 160], [140, 360, 200], [136, 325, 170], [133, 295, 200], [136, 262, 180], [142, 232, 210], [154, 200, 200], [172, 178, 230], [198, 160, 240], [224, 162, 280], [246, 172, 300], [268, 196, 320]].map(([a, b, g], i) => laNho(a, b, 20, g, i % 2 ? M.k3 : M.k4, i % 2 ? M.k2 : M.k3)).join('') + [[196, 216], [240, 214], [172, 268], [218, 270], [256, 288], [196, 330], [248, 344]].slice(0, 6).map(([a, b]) => tien(a, b, 22)).join('')
    // chàng trai chống cằm trên cán cuốc
    + dungNho(80, 428, 1.620, { ao: M.c4, ao2: M.c1, vien: M.vg, quan: M.b3, quan2: M.b2, giay: M.t1, buoc: 6, dai: M.h4, goc: 14, nga: 3, tay: [M.h0, M.h1], nep: M.c1, tT: '-16,-100 -6,-82 18,-88', kT: [-10, 'nam'], tP: '16,-100 30,-88 27,-98', kP: [184, 'nam'], tayTruocDau: true, cam: gay(33, 2, 25, -106, 2.600, []) + ve('M30 -2L50 6L46 12L27 6Z', M.a1, 1.300), d: { mat: 'mo', may: 'buon', mieng: 'mim', toc: 'ngan', mt: M.t1, lop: M.h3 } })
    + tien(136, 420, 20);
  VE['pentacles-08'] = () => nenPhang(M.h1) + tia(60, 110, 22, M.h0, 460, .07) + nui(40, 316, 60, 40, M.b3, M.b2) + doi('-10,312 90,304 200,312 310,306', M.k3) + thanh(60, 310, .74) + nhaTranh(118, 312, .62) + nhaTranh(188, 312, .5, M.c1, M.c2) + ve(K('112,316! 126,316! 120,336 146,352 150,376! 96,376! 108,352 100,334'), M.h0, 1.700) + ve('M0 366C100 358 200 360 300 366V460H0Z', M.h2, 2) + net('M20 390h30M20 440h40M130 446h40', 1.500, M.h3)
    // cột treo những đồng đã xong
    + khoi('M238 40H264V424H238Z', M.h3, M.h4, 6, 2.100) + net('M246 60V160M254 200V300M246 330V410', 1.200, M.h4) + lap(6, i => net(`M251 ${66 + i * 52}v8`, 3) + tien(251, 92 + i * 52, 22))
    // ghế băng và người thợ
    + khoi('M36 372H222V386H36Z', M.h3, M.h4, 4, 2.100) + ong('54,386 48,436', [[0, 6], [1, 5]], M.h3, M.h4) + ong('206,386 212,436', [[0, 6], [1, 5]], M.h3, M.h4)
    + tien(176, 350, 24)
    + dungNho(104, 440, 1.500, { ngoi: 'ghe', ao: M.b3, ao2: M.b2, vien: M.vg, quan: M.c1, quan2: M.c2, giay: M.t1, dai: M.h4, goc: 18, tT: '-16,-100 -36,-106 -34,-128', kT: [-90, 'nam'], tP: '16,-100 26,-76 36,-82', kP: [-20, 'nam'], tayTruocDau: true, giua: ve(K('-11,-88! 11,-88! 15,-62 20,-50! -14,-46! -14,-60'), M.t1, 1.300), cam: nhom(-33, -140, 14, ve('M-2 14V-16H2V14Z', M.h3, 1.200) + ve('M-12 -28H12V-14H-12Z', M.a1, 1.400)) + nhom(46, -78, 150, ve('M-2 14V-6L0 -12L2 -6V14Z', M.a2, 1.200)), d: { mat: 'xuong', mieng: 'mim', toc: 'ngan', mt: M.t1, lop: M.h3 } })
    + tien(96, 424, 20, 8);
  VE['pentacles-09'] = () => nenPhang(M.vg) + tia(150, 120, 24, '#f8d987', 460, .06) + nui(36, 300, 40, 40, M.b3, M.b2) + nui(262, 300, 44, 50, M.b3, M.b2) + doi('-10,298 100,290 200,298 310,292', M.k4) + thanh(262, 296, .56)
    // vườn nho
    + khoi(K('-10,460! -10,300 20,286 60,292 100,282 150,290 200,282 244,292 280,286 310,300! 310,460!'), M.k3, M.k2, 6, 2.200) + ve('M0 420C100 412 200 412 300 420V460H0Z', M.h2, 2) + net('M30 442h40M200 446h30', 1.500, M.h3)
    + [[22, 304], [58, 298], [92, 306], [212, 304], [246, 298], [276, 306]].map(([a, b], i) => laNhoTo(a, b, 15, i * 37 - 30, i % 2 ? M.k4 : M.k3)).join('') + [[40, 306], [76, 308], [230, 308], [262, 306]].map(([a, b]) => nho(a, b + 10, 5)).join('') + [[24, 366], [94, 368], [212, 366], [276, 368], [20, 410], [280, 410], [92, 412]].map(([a, b], i) => laNhoTo(a, b, 13, i * 40, i % 2 ? M.k4 : M.k3)).join('')
    + [[38, 350], [78, 350], [38, 392], [78, 392], [56, 430], [226, 350], [264, 350], [226, 392], [264, 392]].map(([a, b]) => tien(a, b, 18)).join('')
    // người phụ nữ áo in hoa
    + dungNho(150, 432, 1.840, { vay: 1, ao: M.c4, ao2: M.c1, vien: M.vg, dai: M.k2, cheo: M.h0, giay: M.c2, goc: 4, tay: [M.c4, M.c1], sau: khoi(K('-12,-108! 12,-108! 22,-84 28,-40 38,-4! 0,2 -38,-4! -28,-40 -22,-84'), M.c2, M.t2, 5, 1.100),
      hoa: [[-8, -88], [6, -78], [-4, -48], [10, -40], [-14, -30], [2, -24], [18, -14], [-18, -10], [-4, -8]].map(([a, b]) => hoa(a, b, 4.200, M.h0, M.vg)).join(''),
      tT: '-16,-100 -28,-78 -34,-62', kT: [110, 'buong'], tP: '16,-100 32,-92 36,-108', kP: [-80, 'nam'], tayTruocDau: true, them: ve('M33 -122C38 -127 46 -126 48 -121C49 -114 45 -108 41 -106L33 -108Z', M.h3, 1.200),
      d: { mat: 'liec', mieng: 'cuoi', toc: 're', mt: M.t0, mu: ve(K('-42,-18! -50,-50 -20,-80 14,-78 42,-52 42,-36! 16,-48 -14,-42!'), M.c1, 3.300) + net('M-42 -18C-28 -40 6 -52 42 -36', 7) + net('M-42 -18C-28 -40 6 -52 42 -36', 3.600, M.vg) + hoa(-20, -56, 9, M.h0, M.vg) } })
    + chimCat(224, 204, .96, true)
    + ocSen(100, 446, .9);
  VE['pentacles-10'] = () => nenPhang(M.h0) + tia(150, 120, 24, M.h1, 460, .06)
    // cổng vòm dẫn vào khu nhà
    + thanh(204, 300, 1) + cayTan(170, 306, 34) + cayTan(236, 306, 34) + ve('M130 304H290V330H130Z', M.k3, 1.900) + khoi('M112 400V210C112 176 146 150 196 150C246 150 290 176 290 210V400H266V226C266 200 236 180 200 180C164 180 138 200 138 226V400Z', M.a3, M.a1, 7, 2.200) + net('M118 236H134M118 270H134M118 304H134M118 338H134M118 372H134M270 236H286M270 270H286M270 304H286M270 338H286M270 372H286', 1.300, M.a0) + khoi('M12 180H112V400H12Z', M.h1, M.h2, 8, 2) + mai(62, 182, 124, 30, M.c1, M.c2) + net('M12 214H104M12 250H104M12 286H104', 1.200, M.h2)
    + ve('M0 396H300V460H0Z', M.h2, 2) + net('M0 420H300M60 396L40 460M130 396L120 460M200 396L210 460M260 396L280 460', 1.300, M.h3)
    // đôi vợ chồng dưới cổng
    + dungNho(182, 418, .92, { vay: 1, ao: M.p4, ao2: M.p3, vien: M.vg, dai: M.c1, giay: M.c2, tT: '-16,-100 -26,-80 -14,-72', tP: '16,-100 26,-84 32,-80', d: { mat: 'mo', mieng: 'cuoi', toc: 're', mt: M.h4, lop: M.h2, mu: khanVan(M.c1, M.c2) } }) + dungNho(236, 420, .96, { lat: true, ao: M.b3, ao2: M.b2, vien: M.vg, quan: M.b1, quan2: M.t0, dai: M.c1, tT: '-16,-100 -26,-84 -30,-80', tP: '16,-100 26,-80 22,-62', cam: net('M34 6V-150', 3.400) + net('M34 6V-150', 1.600, M.h3) + ve('M34 -164L38 -150H30Z', M.a2, 1.300), d: { mat: 'mo', mieng: 'cuoi', toc: 'ngan', mt: M.t0 } })
    // đứa bé nấp bên
    + dungNho(146, 442, .6, { vay: 1, lat: true, ao: M.k3, ao2: M.k2, vien: M.vg, dai: M.c1, kd: .56, tT: '-16,-100 -26,-80 -34,-74', kT: [160, 'buong'], tP: '16,-100 26,-80 20,-66', d: { be: true, mieng: 'cuoi', mu: traiDao(M.t0) } })
    // ông già áo thêu ngồi vuốt ve chó
    + khoi('M14 372H98V440H14Z', M.h3, M.h4, 6, 2) + ngoiCheo(58, 372, .84, { ao: M.p2, ao2: M.p1, vien: M.vg, dai: M.vg, hoa: [[-10, -66], [8, -48], [36, 10], [6, 20], [48, 40], [20, 54], [-18, 40], [-14, 70], [44, 72], [-18, 4]].map(([a, b], i) => i % 3 === 0 ? nho(a, b, 3, M.vg, '#f8d987') : i % 3 === 1 ? sao(a, b, 7, M.vg, 1, 5, .45) : hoa(a, b, 6, M.c1, M.vg)).join('') })
    + choTru(118, 446, .78, M.h0, M.a2) + choTru(84, 450, .82, M.h0, M.a2)
    + tayAo('80,304 104,336 112,350', M.p2, M.p1, { r: [13, 12, 11], vien: M.vg }) + tay(112, 356, .5, 60, 'buong')
    + co(62, 290, 9, 16) + tocSau(60, 256, .5, M.a3, 66, 44, M.a1) + dau(62, 256, .5, { h: 'ba', goc: 12, toc: 're', mt: M.a3, lop: M.a1, mm: M.a2, mat: 'xuong', mieng: 'mim', rau: 'dai', mr: M.a3, lr: M.a1, mu: khanVan(M.p2, M.p1) })
    // mười đồng tiền xếp theo hình cây sự sống
    + [[150, 62], [96, 92], [204, 92], [96, 140], [204, 140], [150, 172], [98, 214], [206, 214], [150, 248], [150, 314]].map(([a, b]) => tien(a, b, 16)).join('');

  /* ================= KHUNG LÁ BÀI ================= */
  // Chữ số La Mã khắc: từng chữ là hình, không cần phông; [bề rộng, đường vẽ], cao 20
  const LA_MA = {
    I: [8, 'M0 0H8V2.200L6 3V17L8 17.800V20H0V17.800L2 17V3L0 2.200Z'],
    V: [17, 'M0 0H8V2.200L6.200 3L9.600 14L13 3L11.200 2.200V0H17V2.200L15.500 3L10 20H7.600L1.700 3L0 2.200Z'],
    X: [17, 'M0 0H7.600V2.200L6.400 2.700L9 7.500L11.800 2.700L10.400 2.200V0H16.400V2.200L14.400 3L10.200 9.300L15.200 17L17 17.800V20H9.200V17.800L10.400 17.200L7.400 12.200L4.300 17.200L5.800 17.800V20H0V17.800L1.800 17L6.200 10.200L1.700 3L0 2.200Z'],
    0: [15, 'M7.500 0C12.500 0 15 4 15 10C15 16 12.500 20 7.500 20C2.500 20 0 16 0 10C0 4 2.500 0 7.500 0ZM7.500 2.600C5 2.600 4 6 4 10C4 14 5 17.400 7.500 17.400C10 17.400 11 14 11 10C11 6 10 2.600 7.500 2.600Z']
  };
  function laMa(so, x, y, cao, m) {
    const k = cao / 20, ds = [...so].map(c => LA_MA[c]), khe = 2.6, W = ds.reduce((a, g) => a + g[0], 0) + khe * (ds.length - 1);
    let u = -W / 2;
    return nhom(x, y, 0, ds.map(g => { const r = `<path transform="translate(${f(u)} -10)" d="${g[1]}" fill="${m}" fill-rule="evenodd"/>`; u += g[0] + khe; return r; }).join(''), k);
  }
  const rongLaMa = (so, cao) => { const ds = [...so].map(c => LA_MA[c]); return (ds.reduce((a, g) => a + g[0], 0) + 2.6 * (ds.length - 1)) * cao / 20; };

  const O_CHINH = 'M17 447V92C17 58 40 47 76 43C112 39 136 32 150 17C164 32 188 39 224 43C260 47 283 58 283 92V447Z'; // vòm lá đề cho Ẩn chính
  const O_PHU = 'M17 447V42C30 42 42 30 42 17H258C258 30 270 42 283 42V447Z';                                         // góc khuyết cho Ẩn phụ
  const SAC = { // màu của từng nhóm: nền khung, đậm, chữ trên bảng tên
    chinh: { m: M.p1, d: M.p0, s: M.p2 }, wands: { m: M.c1, d: M.c2, s: M.c1 }, cups: { m: M.b2, d: M.b1, s: M.b2 }, swords: { m: M.a0, d: '#2b2f31', s: '#3f4547' }, pentacles: { m: M.k2, d: M.k1, s: M.k2 }
  };
  const PHONG = "Lemonada, 'Segoe UI', sans-serif";
  const TEN = { x: 150, y: 477.5, co: 16 };

  function khung(nhomLa, so, ten) {
    const S = SAC[nhomLa], chinh = nhomLa === 'chinh', O = chinh ? O_CHINH : O_PHU, doi = s => s + `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
    const huyHieu = { wands: hieuGay, cups: hieuCoc, swords: hieuKiem, pentacles: hieuTien }[nhomLa];
    // viền then khảm trai chạy quanh lá
    let s = `<path fill-rule="evenodd" d="M0 0H300V500H0Z${O}" fill="${M.h0}"/>`
      + `<path fill-rule="evenodd" d="M5 5H295V495H5Z${O}" fill="${M.t0}"/>`
      + `<path fill-rule="evenodd" d="M14 14H286V450H14Z${O}" fill="${S.m}" stroke="${M.muc}" stroke-width="1.4"/>`
      + `<path d="M9.500 9.500H290.500V490.500H9.500Z" fill="none" stroke="${M.h0}" stroke-width="2.800" stroke-dasharray="7 2.600 2.600 2.600"/>`
      + net(O, 5) + vang(O, 1.700);
    if (chinh) s += doi(sao(34, 32, 8.500, M.vg, 1.300, 8, .45) + sao(57, 27, 3.6, M.h0, 0, 4, .35) + sao(27, 52, 3.4, M.h0, 0, 4, .35));
    else s += doi(nhom(28, 28, 0, tron(0, 0, 11.500, M.h0, 1.600) + huyHieu(), 1));
    // bảng số phía trên
    const w = so ? Math.max(20, rongLaMa(so, 15) / 2 + 12) : 21;
    s += ve(`M${150 - w} 7H${150 + w}C${152 + w} 11 ${157 + w} 13 ${157 + w} 18C${157 + w} 23 ${152 + w} 25 ${150 + w} 29H${150 - w}C${148 - w} 25 ${143 - w} 23 ${143 - w} 18C${143 - w} 13 ${148 - w} 11 ${150 - w} 7Z`, M.h0, 2)
      + net(`M${152 - w} 10H${148 + w}C${150 + w} 14 ${153.500 + w} 15 ${153.500 + w} 18C${153.500 + w} 21 ${150 + w} 23 ${148 + w} 26H${152 - w}C${150 - w} 23 ${146.500 - w} 21 ${146.500 - w} 18C${146.500 - w} 15 ${150 - w} 14 ${152 - w} 10Z`, .9, M.vg2)
      + (so ? laMa(so, 150, 18, 13, chinh ? M.c2 : S.s) : nhom(150, 18, 0, huyHieu(), .9));
    // bảng tên phía dưới
    return s + ve('M14 452H286C286 458 290 460 295 461V484C290 485 286 488 286 493H14C14 488 10 485 5 484V461C10 460 14 458 14 452Z', S.s, 2)
      + vang('M18 455.500H282C282 461 286 463 291.500 464V481C286 482 282 485 282 489.500H18C18 485 14 482 8.500 481V464C14 463 18 461 18 455.500Z', 1.300)
      + `<text x="${TEN.x}" y="${TEN.y}" font-size="${TEN.co}" text-anchor="middle" fill="${M.h0}" font-family="${PHONG}" font-weight="600" class="ten-la">${ten}</text>`;
  }
  const laBai = (nhomLa, so, ten, tranh) => `<g stroke-linejoin="round" stroke-linecap="round">${cat(nhomLa === 'chinh' ? O_CHINH : O_PHU, tranh)}${khung(nhomLa, so, ten)}</g>`;

  /* ================= LƯNG BÀI =================
   * Đối xứng khi quay 180 độ, để nhìn lưng không đoán được lá xuôi hay ngược.
   * Giữa là ngôi sao mười bốn cánh và vòng chim bay của mặt trống đồng, nền tía khảm vàng. */
  function lung() {
    const nua = s => s + `<g transform="rotate(180 150 250)">${s}</g>`, guong = s => s + `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
    const vong = (n, r, ham) => lap(n, i => `<g transform="rotate(${f(i * 360 / n)}) translate(0 ${-r})">${ham(i)}</g>`);
    // chim bay kiểu trống đồng: mỏ dài, cánh hình tam giác, đuôi xoè
    const chim = ve('M-17 1C-12 -2 -7 -3 -3 -3L-5 -11L5 -4C9 -5 12 -5 14 -3L24 -1L14 1C11 3 5 4 1 4L-3 10L-6 3L-17 7L-14 3L-20 4Z', M.vg, 1.200) + tron(12, -2, 1.100, M.muc);
    // lưới quả trám và sao nhỏ: tính từ tâm (150, 250) ra hai phía cho đối xứng tuyệt đối
    const o = 34, luoi = net(lap(17, i => `M${(i - 8) * o} 0l300 500M${300 + (i - 8) * o} 0l-300 500`), 1.300, M.p2) + lap(9, j => lap(9, i => { const x = 150 + (i - 4) * o + (j % 2 ? o / 2 : 0), y = 250 + (j - 4) * o / 1.2 * 2; return Math.hypot(x - 150, y - 250) > 118 ? sao(x, y, 4.200, M.p3, 0, 4, .34) : ''; }));
    const tren = guong(
      // góc: quạt cánh sen
      nhom(27, 27, 0, lap(5, i => `<g transform="rotate(${i * 22.500})">${ve('M20 0C30 -8 42 -8 52 0C42 8 30 8 20 0Z', i % 2 ? M.p3 : M.c1, 1.700) + net('M26 0H45', 1.200, M.vg)}</g>`) + ve('M-10 -10H22C22 8 8 22 -10 22Z', M.vg, 1.900) + ve('M-10 -10H13C13 3 3 13 -10 13Z', M.p1, 1.500))
      + laNho(118, 118, 34, 200, M.k3, M.k2) + laNho(112, 106, 28, 232, M.k4, M.k3)
    ) + sen(150, 124, 58, { m: M.c4, m2: M.h0, ngon: M.c1, sw: 1.900 }) + liem(150, 48, 12, M.vg, -90, 1.600) + sao(150, 45, 5, M.h0, 1.100, 4, .36) + tron(118, 56, 2.600, M.vg, 1.100) + tron(182, 56, 2.600, M.vg, 1.100)
      + [[44, 168, hieuCoc], [256, 168, hieuKiem], [84, 82, hieuGay], [216, 82, hieuTien]].map(([x, y, h]) => nhom(x, y, 0, tron(0, 0, 11.500, M.h0, 1.600) + h(), 1.150)).join('');
    return `<g stroke-linejoin="round" stroke-linecap="round">` + ve('M0 0H300V500H0Z', M.h0, 0) + ve('M5 5H295V495H5Z', M.t0, 0) + `<path d="M9.500 9.500H290.500V490.500H9.500Z" fill="none" stroke="${M.h0}" stroke-width="2.800" stroke-dasharray="7 2.600 2.600 2.600"/>`
      + cat('M16 16H284V484H16Z', ve('M0 0H300V500H0Z', M.p1, 0) + luoi + nua(tren)) + net('M16 16H284V484H16Z', 5) + vang('M16 16H284V484H16Z', 1.700)
      + nhom(150, 250, 0, tron(0, 0, 100, M.vg, 2.200) + tron(0, 0, 95, M.p0, 1.700) + vong(56, 90, () => ve('M-2.600 4L0 -3L2.600 4Z', M.vg, 0)) + tron(0, 0, 84, M.p2, 1.700) + tron(0, 0, 83, 'none', 1, M.vg)
        + vong(8, 68, () => chim) + lap(8, i => `<g transform="rotate(${i * 45 + 22.500}) translate(0 -68)">${tron(0, 0, 3.400, M.c4, 1.200)}</g>`) + tron(0, 0, 51, M.vg, 1.900) + tron(0, 0, 47, M.p0, 1.500) + vong(28, 42.500, () => tron(0, 0, 2, M.h0)) + tron(0, 0, 38, M.c1, 1.800)
        + vong(14, 0, () => ve('M-7.200 -9L0 -36L7.200 -9Z', M.vg, 1.300) + net('M0 -14V-29', 1, M.h4)) + tron(0, 0, 12, M.p1, 1.800) + tron(0, 0, 8, M.vg, 1.300) + tron(0, 0, 3.400, M.c1, 1.100))
      + '</g>';
  }

  /* ================= DANH SÁCH VÀ CỔNG RA ================= */
  const TENLA = {
    chinh: 'Kẻ Khờ|Nhà Ảo Thuật|Nữ Tư Tế|Hoàng Hậu|Hoàng Đế|Giáo Hoàng|Tình Nhân|Cỗ Xe|Sức Mạnh|Ẩn Sĩ|Bánh Xe Số Phận|Công Lý|Người Treo Ngược|Cái Chết|Tiết Độ|Ác Quỷ|Tòa Tháp|Ngôi Sao|Mặt Trăng|Mặt Trời|Phán Xét|Thế Giới'.split('|'),
    phu: 'Át|Hai|Ba|Bốn|Năm|Sáu|Bảy|Tám|Chín|Mười|Thị Đồng|Hiệp Sĩ|Nữ Hoàng|Vua'.split('|'),
    chat: { wands: 'Gậy', cups: 'Cốc', swords: 'Kiếm', pentacles: 'Tiền' }
  };
  const SO_LM = '|I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI'.split('|');
  const hai = n => String(n).padStart(2, '0');
  const LA = {}; // id -> [nhóm, số in trên bài, tên]
  TENLA.chinh.forEach((t, i) => { LA['chinh-' + hai(i)] = ['chinh', i ? SO_LM[i] : '0', t]; });
  for (const c in TENLA.chat) TENLA.phu.forEach((t, i) => { LA[c + '-' + hai(i + 1)] = [c, i > 0 && i < 10 ? SO_LM[i + 1] : '', t + ' ' + TENLA.chat[c]]; });
  const DS = Object.keys(LA);
  const svg = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500">${s}</svg>`;
  const boChu = s => s.replace(/<text[^>]*class="ten-la"[^>]*>[^<]*<\/text>/, '');
  function ve1(id, chu = true) {
    if (!LA[id]) return '';
    const [n, so, t] = LA[id], s = svg(laBai(n, so, t, VE[id]()));
    return chu ? s : boChu(s);
  }
  const ten = id => LA[id] ? LA[id][2] : '';
  // Vẽ lá ra canvas: hình lấy từ SVG, chữ viết riêng để dùng đúng phông của trang
  async function canvas(id, cao = 1000) {
    const k = cao / 500, c = document.createElement('canvas'), ctx = c.getContext('2d'), anh = new Image(), laLung = id === 'lung';
    c.width = Math.round(300 * k); c.height = Math.round(500 * k);
    const m = (laLung ? svg(lung()) : ve1(id, false)).replace('<svg ', `<svg width="${c.width}" height="${c.height}" `);
    const phong = `600 ${TEN.co * k}px ${PHONG}`;
    if (!laLung && document.fonts) { try { await document.fonts.load(phong, ten(id)); } catch (e) { /* thiếu phông thì dùng phông sẵn có */ } }
    await new Promise((duoc, hong2) => { anh.onload = duoc; anh.onerror = hong2; anh.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(m); });
    ctx.drawImage(anh, 0, 0, c.width, c.height);
    if (!laLung) { ctx.font = phong; ctx.fillStyle = M.h0; ctx.textAlign = 'center'; ctx.fillText(ten(id), TEN.x * k, TEN.y * k); }
    return c;
  }
  return { ve: ve1, lung: () => svg(lung()), DS, ten, canvas, TEN: { ...TEN, phong: PHONG, mau: M.h0 }, M };
})();
