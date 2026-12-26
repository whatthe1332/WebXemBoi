/* Ảnh để tải về và đăng lên mạng: lá bài của người xem đặt trên nền sơn son, 1080 x 1350.
 *   window.AnhLa.tao(kq) -> Promise<canvas>      kq là kết quả của ThanSo.tinh()
 *   window.AnhLa.chuanBi()                       vẽ trước phần nền giống nhau cho mọi người, lúc máy rảnh
 *   window.AnhLa.ban = () => true | false        trang báo đang có chuyển động: việc vẽ đứng đợi cho qua
 * Việc vẽ chia thành từng miếng chừng 8 ms nên trang vẫn cuộn và lật bài mượt trong lúc ấy.
 * Mọi thứ vẽ bằng canvas, không dùng tệp ảnh nào, nên mở bằng file:// vẫn lưu được.
 * Trong ảnh không có ngày sinh, vì ảnh này để đăng công khai.
 */
window.AnhLa = (function () {
  'use strict';
  const R = 1080, C = 1350;                                     // cỡ ảnh
  const LA = { cao: 860, y: 60 }, TRANG = { x: 540, y: 474, r: 428 };
  const { M, mau, thuon } = window.VeLa;
  const LON = "Lemonada, 'Segoe UI', sans-serif", NHO = "Asap, 'Segoe UI', sans-serif";

  // Ngẫu nhiên có hạt giống: lần nào vẽ cũng ra cùng một bức
  const hat = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const to = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Nhường máy cho trang giữa hai miếng việc. Tab bị khuất thì trình duyệt chỉ cho chạy mỗi giây một lần, nên lúc ấy làm miếng lớn hơn.
  const api = { tao, chuanBi: () => nen().then(() => {}, () => {}), ban: () => false };
  let moc = 0; const den = () => performance.now() - moc > (document.hidden ? 400 : 8);
  async function tho() { do await new Promise(r => setTimeout(r, api.ban() ? 80 : 0)); while (api.ban()); moc = performance.now(); }

  // Nhiễu mềm nhiều lớp trên lưới 64 x 64, trả về hàm (x, y) -> 0..1
  function nhieu(giong) {
    const r = hat(giong), o = Float32Array.from({ length: 4096 }, r);
    const mot = (x, y) => {
      const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const a = i & 63, b = i + 1 & 63, c = (j & 63) * 64, d = (j + 1 & 63) * 64;
      return (o[a + c] * (1 - u) + o[b + c] * u) * (1 - v) + (o[a + d] * (1 - u) + o[b + d] * u) * v;
    };
    return (x, y, lop = 4) => { let s = 0, k = .5, t = 0; for (let l = 0; l < lop; l++) { s += mot(x, y) * k; t += k; k *= .5; x = x * 2 + 17; y = y * 2 + 9; } return s / t; };
  }

  /* ---------- chất liệu ---------- */

  // Nền son có vân mây và những mảng mài lộ lớp sơn tối bên dưới
  async function nenSon() {
    const w = R / 2, h = C / 2, c = to(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), n = nhieu(7), m = nhieu(21);
    for (let y = 0, i = 0; y < h; y++) { if (den()) await tho(); for (let x = 0; x < w; x++, i += 4) {
      const may = n(x / 74, y / 74, 4), mep = Math.min(1, Math.hypot((x - w / 2) / w, (y - h * .4) / h) * 1.15);
      let k = Math.max(0, Math.min(1, (may - .22) * 2.1)) * (1 - mep * .5);
      const mai = m(x / 15, y / 15, 4) + m(x / 120 + 30, y / 120, 2) * .5;
      if (mai > .93) k *= .72;
      d.data[i] = 100 + 108 * k; d.data[i + 1] = 14 + 26 * k; d.data[i + 2] = 8 + 15 * k; d.data[i + 3] = 255;
    } }
    g.putImageData(d, 0, 0); return c;
  }

  // Đĩa trăng khảm vỏ trứng: mảnh vỡ lớn nhỏ, kẽ nâu chỗ mảnh chỗ dày. Bỏ qua phần khuất sau lá bài.
  async function trangKham() {
    const D = TRANG.r * 2, c = to(D, D), g = c.getContext('2d'), d = g.createImageData(D, D), n = nhieu(3), o = 27, N = Math.ceil(D / o) + 3, r = hat(11);
    const px = new Float32Array(N * N), py = new Float32Array(N * N), sac = new Float32Array(N * N), khe = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; px[k] = (i - 1 + r()) * o; py[k] = (j - 1 + r()) * o; sac[k] = .92 + .1 * r() - .2 * Math.max(0, n(i / 5, j / 5, 2) - .5); khe[k] = 1.7 + 7 * Math.max(0, n(i / 3.4, j / 3.4 + 5, 2) - .5); }
    const khuatX = LA.cao * .3 - 14, khuat0 = LA.y + 16 - (TRANG.y - TRANG.r), khuat1 = khuat0 + LA.cao - 32;
    for (let y = 0; y < D; y++) { if (den()) await tho(); for (let x = 0; x < D; x++) {
      const dx = x - D / 2, dy = y - D / 2, kc = Math.sqrt(dx * dx + dy * dy);
      if (kc > D / 2 || (Math.abs(dx) < khuatX && y > khuat0 && y < khuat1)) continue;
      const v = n(x / 23, y / 23, 3), u = n(x / 23 + 40, y / 23 + 11, 3), X = x + (v - .5) * 30, Y = y + (u - .5) * 30;
      const I = Math.floor(X / o) + 1, J = Math.floor(Y / o) + 1; let f1 = 1e9, f2 = 1e9, q = 0;
      for (let b = J - 1; b <= J + 1; b++) for (let a = I - 1; a <= I + 1; a++) {
        if (a < 0 || b < 0 || a >= N || b >= N) continue;
        const k = b * N + a, e = (px[k] - X) * (px[k] - X) + (py[k] - Y) * (py[k] - Y);
        if (e < f1) { f2 = f1; f1 = e; q = k; } else if (e < f2) f2 = e;
      }
      const toi = Math.max(0, Math.min(1, khe[q] - Math.sqrt(f2) + Math.sqrt(f1))), s = sac[q] * (1.02 - .1 * Math.pow(kc / (D / 2), 4)), i = (y * D + x) * 4;
      d.data[i] = 252 * s * (1 - toi) + 128 * toi; d.data[i + 1] = 234 * s * (1 - toi) + 62 * toi; d.data[i + 2] = 196 * s * (1 - toi) + 28 * toi; d.data[i + 3] = 255 * Math.min(1, D / 2 - kc);
    } }
    g.putImageData(d, 0, 0); return c;
  }

  // Vàng lá: đi dọc đường, rắc từng mẩu ngắn dày mỏng khác nhau, thỉnh thoảng đứt
  const SAC_VANG = ['#e2ab50', '#d29a43', '#f0c777', '#c98a34'];
  function vang(g, ps, day, r, dut = .1) {
    g.lineCap = 'butt'; let nghi = 0;
    for (let i = 1; i < ps.length; i++) {
      const [x0, y0] = ps[i - 1], [x1, y1] = ps[i], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 5));
      for (let k = 0; k < n; k++) {
        if (nghi > 0) { nghi--; continue; }
        if (r() < dut) { nghi = r() < .25 ? 2 : 1; continue; }
        const a = k / n, b = (k + 1.06) / n, e = (r() - .5) * day * .4;
        g.strokeStyle = SAC_VANG[r() * 4 | 0]; g.lineWidth = day * (.6 + r() * .7);
        g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + e); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b + e); g.stroke();
      }
    }
  }

  /* ---------- hoạ tiết ---------- */

  // Tàu lá chuối: gốc -> ngọn theo pts; một nửa then, một nửa son cháy, mép rách từng khía theo gân
  function laChuoi(g, pts, w, r, lat) {
    const n = 90, s = mau(pts, n), K = 15, be = t => w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(.03 + t * .97, .72))), .86);
    const diem = (t, k, q) => { const p = s[Math.min(n - 1, Math.round(t * (n - 1)))]; return [p[0] + p[3] * k * q, p[1] - p[2] * k * q]; };
    for (const k of [1, -1]) {
      const vien = [s[0]], gan = [];
      for (let i = 0; i < K; i++) {
        const t0 = i / K, t1 = (i + 1) / K, a = be(t0) * (.86 + r() * .07), b = be(t1) * (1.02 + r() * .08);
        vien.push(diem(t0 + .012, k, a), diem((t0 + t1) / 2 + .012, k, (a + b) / 2), diem(t1, k, i === K - 1 ? 0 : b));
        if (i > 0) gan.push([s[Math.round(t0 * .97 * (n - 1))], diem(Math.min(1, t0 + .03), k, a * (.62 + r() * .3))]);
      }
      g.beginPath(); vien.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      for (let i = n - 1; i >= 0; i--) g.lineTo(s[i][0], s[i][1]);
      g.closePath(); g.fillStyle = (k > 0) !== !!lat ? M.t0 : '#96301b'; g.fill();
      if ((k > 0) === !!lat) {                                  // nửa son cháy lốm đốm như bị mài
        g.save(); g.clip(); g.fillStyle = '#6b1a0f';
        for (let i = 0; i < 150; i++) { const p = diem(r(), k, w * r()), z = 2 + r() * 7; g.globalAlpha = .28 + r() * .3; g.beginPath(); g.ellipse(p[0], p[1], z * 1.7, z, r() * 3, 0, 7); g.fill(); }
        g.restore();
      }
      gan.forEach(q => vang(g, q, 1.5, r, .16));
    }
    vang(g, s, 4.2, r, .035);
  }

  // Mây ba dải cuộn, thân then, hai mép vàng lá
  function may(g, x, y, tl, r, lat) {
    const dai = [
      [[[-150, 26], [-60, 22], [30, 14], [92, -6], [112, -52], [82, -82], [48, -66], [54, -38], [72, -40]], [[0, 1], [.35, 11], [.7, 9], [1, 3]]],
      [[[-96, 6], [-60, -2], [-22, -16], [-16, -52], [-44, -70], [-68, -52], [-56, -34]], [[0, 1], [.4, 8], [1, 3]]],
      [[[-60, 46], [30, 46], [120, 36], [184, 8], [188, -18], [168, -22]], [[0, 1], [.5, 9], [1, 3]]]
    ];
    g.save(); g.translate(x, y); g.scale(lat ? -tl : tl, tl);
    for (const [p, w] of dai) {
      g.fillStyle = '#3f0f08'; g.fill(new Path2D(thuon(p, w, 60)));
      const s = mau(p, 60);
      for (const k of [.92, -.92, .1]) vang(g, s.map((q, i) => { const e = VeLa.rong(w, i / 59) * k; return [q[0] + q[3] * e, q[1] - q[2] * e]; }), k === .1 ? 1.3 : 2.2, r, .09);
    }
    g.restore();
  }

  // Cò bay khảm vỏ trứng, vài đường nứt
  function coBay(g, x, y, tl, goc, r) {
    g.save(); g.translate(x, y); g.rotate(goc); g.scale(tl, tl);
    const canhSau = new Path2D('M2 -2C-2 -22 -16 -40 -34 -50C-36 -34 -28 -12 -14 6Z'), than = new Path2D('M-56 -3C-44 -7 -34 -8 -26 -3C-14 -7 4 -8 20 0L58 14L62 18L20 13C4 20 -18 18 -28 5C-36 1 -46 0 -56 -3Z'), canhTruoc = new Path2D('M-14 2C-12 -24 4 -50 32 -66C36 -44 30 -18 12 8Z');
    g.fillStyle = '#c9b48d'; g.fill(canhSau); g.fillStyle = '#efe0c0'; g.fill(than); g.fillStyle = M.h0; g.fill(canhTruoc);
    g.strokeStyle = '#8a4a26'; g.lineWidth = 1.1;
    for (const h of [canhSau, than, canhTruoc]) { g.save(); g.clip(h); g.beginPath(); for (let i = 0; i < 26; i++) { let a = -60 + r() * 120, b = -70 + r() * 95; g.moveTo(a, b); for (let k = 0; k < 3; k++) { a += (r() - .5) * 26; b += (r() - .5) * 26; g.lineTo(a, b); } } g.stroke(); g.restore(); }
    g.restore();
  }

  // Đồi then ở chân ảnh, ba nếp có viền vàng lá đứt
  function doi(g, r) {
    const nep = (y, b, pha) => mau(Array.from({ length: 9 }, (_, i) => [-20 + i * 140, y + b * Math.sin(i * 1.15 + pha) - 46 * Math.pow(Math.abs(i - 4) / 4, 1.6)]), 220);
    [[902, 16, .4, '#6a160d'], [930, 14, 2.2, '#43100a'], [958, 10, 4.1, M.t0]].forEach(([y, b, pha, m]) => {
      const s = nep(y, b, pha); g.beginPath(); s.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineTo(R + 20, C); g.lineTo(-20, C); g.closePath(); g.fillStyle = m; g.fill();
      vang(g, s.map(p => [p[0], p[1] + 5]), 2.2, r, .08);
    });
  }

  // Khung vàng lá đứt quãng bo góc
  function khung(g, r) {
    const l = 26, b = 24, x1 = R - l, y1 = C - l, cung = (x, y, a) => Array.from({ length: 9 }, (_, i) => [x + b * Math.cos(a + i * Math.PI / 16), y + b * Math.sin(a + i * Math.PI / 16)]);
    vang(g, [[l + b, l], ...cung(x1 - b, l + b, -Math.PI / 2), ...cung(x1 - b, y1 - b, 0), ...cung(l + b, y1 - b, Math.PI / 2), ...cung(l + b, l + b, Math.PI), [l + b, l]], 3, r, .03);
  }

  // Phần nền giống nhau cho mọi người, vẽ một lần rồi giữ lại
  let nenHua = null;
  const nen = () => nenHua || (nenHua = veNen().catch(e => { nenHua = null; throw e; }));
  async function veNen() {
    const c = to(R, C), g = c.getContext('2d'), r = hat(2024), T = TRANG;
    g.drawImage(await nenSon(), 0, 0, R, C);
    g.beginPath(); g.arc(T.x, T.y, T.r + 13, 0, 7); g.fillStyle = '#5b0f08'; g.fill();
    g.drawImage(await trangKham(), T.x - T.r, T.y - T.r); await tho();
    vang(g, Array.from({ length: 181 }, (_, i) => [T.x + (T.r + 7) * Math.cos(i * Math.PI / 90), T.y + (T.r + 7) * Math.sin(i * Math.PI / 90)]), 2.6, r, .05);
    may(g, 150, 176, .86, r); may(g, 912, 300, .8, r, true); await tho();
    coBay(g, 938, 118, .86, -.12, r); coBay(g, 1016, 168, .5, .02, r);
    // hai bụi chuối, mỗi bên bốn tàu lá; tàu giữa vươn lên cạnh lá bài, hai tàu ngoài rủ ra mép ảnh
    for (const [pts, w, lat] of [
      [[[118, 985], [96, 800], [30, 672], [-80, 640]], 74], [[[150, 990], [150, 790], [186, 610], [266, 452]], 74], [[[176, 1000], [218, 870], [300, 780], [400, 760]], 56], [[[104, 1000], [60, 900], [-10, 858], [-90, 870]], 52],
      [[[962, 985], [980, 812], [1046, 690], [1160, 664]], 74, true], [[[930, 990], [934, 810], [902, 650], [828, 516]], 74, true], [[[904, 1000], [862, 880], [780, 800], [690, 780]], 56, true], [[[978, 1000], [1022, 912], [1092, 876], [1170, 888]], 52, true]
    ]) { laChuoi(g, pts, w, r, lat); if (den()) await tho(); }
    doi(g, r); await tho(); khung(g, r);
    return c;
  }

  /* ---------- chữ ---------- */

  // Ngắt dòng theo bề rộng; từ nào dài hơn cả dòng thì ngắt trong từ
  function ngat(g, chu, W) {
    const ra = []; let d = '';
    for (let tu of chu.split(' ')) {
      if (g.measureText(d ? d + ' ' + tu : tu).width <= W) { d = d ? d + ' ' + tu : tu; continue; }
      if (d) ra.push(d);
      while (g.measureText(tu).width > W) { let i = tu.length - 1; while (i > 1 && g.measureText(tu.slice(0, i)).width > W) i--; ra.push(tu.slice(0, i)); tu = tu.slice(i); }
      d = tu;
    }
    return d ? [...ra, d] : ra;
  }
  // Chia đều các dòng: thu hẹp bề rộng cho tới khi sắp phải thêm dòng
  function can(g, chu, W) {
    const n = ngat(g, chu, W).length; let a = W / (n + 1), b = W;
    for (let i = 0; i < 12 && n > 1; i++) { const m = (a + b) / 2; if (ngat(g, chu, m).length > n) a = m; else b = m; }
    return ngat(g, chu, b);
  }
  // Chọn cỡ chữ lớn nhất mà vẫn nằm gọn trong số dòng cho phép
  function vua(g, chu, W, phong, cacCo) {
    for (const [co, dong] of cacCo) { g.font = phong(co); const d = can(g, chu, W); if (d.length <= dong) return { d, co, phong }; }
    const co = cacCo[cacCo.length - 1][0], dong = cacCo[cacCo.length - 1][1], d = ngat(g, chu, W).slice(0, dong); d[dong - 1] = d[dong - 1].replace(/.{2}$/u, '') + '…'; return { d, co, phong };
  }

  async function tao(kq) {
    if (!kq || !kq.ok) throw new Error('Chưa có kết quả để vẽ ảnh.');
    const so = kq.chuDao.so, ten = kq.hoTen, dongSo = `Số chủ đạo ${kq.chuDao.hienThi}, ${kq.chuDao.ten[0].toLowerCase() + kq.chuDao.ten.slice(1)}`, cau = kq.chuDao.tomTat, trang = 'Thần số học';
    const san = await nen(); await tho();
    const [la] = await Promise.all([LaBai.canvas(so, LA.cao), LaBai.choPhong([`700 50px ${LON}`, `600 40px ${LON}`, `500 34px ${NHO}`], ten + dongSo + cau + trang)]);
    await tho(); const c = to(R, C), g = c.getContext('2d'); g.drawImage(san, 0, 0);

    // lá bài: bóng đổ rồi mặt lá bo góc như trên trang
    const w = la.width, x = (R - w) / 2, bo = w * .05, hinh = new Path2D(), x1 = x + w, y1 = LA.y + LA.cao;
    hinh.moveTo(x + bo, LA.y); hinh.arcTo(x1, LA.y, x1, y1, bo); hinh.arcTo(x1, y1, x, y1, bo); hinh.arcTo(x, y1, x, LA.y, bo); hinh.arcTo(x, LA.y, x1, LA.y, bo); hinh.closePath();
    g.save(); g.shadowColor = '#1a0503d0'; g.shadowBlur = 46; g.shadowOffsetY = 20; g.fillStyle = M.h0; g.fill(hinh); g.shadowBlur = 8; g.shadowOffsetY = 5; g.fill(hinh); g.restore();
    g.save(); g.clip(hinh); g.drawImage(la, x, LA.y); g.restore();

    // chữ, xếp giữa phần đồi then
    await tho();
    const W = 900, khoi = [
      { ...vua(g, ten, W, p => `700 ${p}px ${LON}`, [[56, 1], [50, 1], [44, 1], [42, 2], [36, 2], [32, 3]]), mau: M.h0, hang: 1.36, sau: 10 },
      { ...vua(g, dongSo, W, p => `600 ${p}px ${LON}`, [[40, 1], [36, 1], [32, 2]]), mau: '#eab860', hang: 1.4, sau: 14 },
      { ...vua(g, cau, 760, p => `500 ${p}px ${NHO}`, [[35, 2], [32, 2]]), mau: M.h0, hang: 1.34, sau: 0 }
    ];
    const cao = khoi.reduce((t, k) => t + k.d.length * k.co * k.hang + k.sau, 0);
    let y = 968 + Math.max(0, (1262 - 968 - cao) / 2);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (const k of khoi) { g.font = k.phong(k.co); g.fillStyle = k.mau; for (const d of k.d) { g.fillText(d, R / 2, y + k.co * (k.hang / 2 + .36)); y += k.co * k.hang; } y += k.sau; }
    g.font = `600 22px ${LON}`; g.fillStyle = '#c9ab7c'; g.fillText(trang, R / 2, 1297);
    return c;
  }

  return api;
})();
