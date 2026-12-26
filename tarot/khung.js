/* Phép bày chỗ: lá nào nằm đâu trên bàn, quạt bài cong thế nào, máy quay đứng đâu cho vừa khung. Ảnh chờ, cảnh 3D và bàn 2D dùng chung.
   Đơn vị: cô Bài ngồi cao khoảng 2,1, chỗ ngồi là gốc, y hướng lên, z hướng về phía khách. Tệp nhỏ, chạy ngay sau màn đầu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), hop = $('anh-cho'), anh = hop.querySelector('img'), DO = Math.PI / 180;
  const LA = { rong: .27, cao: .45, day: .0015 }, BAN = { z: 2.32, rx: 2.66, rz: 1.52, y: .38, mu: 2.7 };   // mặt bàn hình bầu dục vuông vai
  const nhe = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const ngang = matchMedia('(max-height: 500px) and (min-aspect-ratio: 4/3)');   // điện thoại xoay ngang: chỗ thấp mà rộng, nên thẻ và khay đứng bên cạnh bàn (kieu.css có đúng điều kiện này)
  const doc = () => innerWidth < 900 && !ngang.matches;

  /** Bày bàn cho một cách trải. cho: chỗ từng lá { x, z, yaw, tang }; chu: chỗ lá chủ; cung: các hàng của quạt bài úp; day: mép gần khách nhất. */
  function banBai(cach) {
    const hep = doc(), vua = hep && innerWidth >= 600, V = window.NoiDung.CACH_TRAI[cach], w = LA.rong, h = LA.cao, Z0 = 1.10;
    const k = cach === 'celtic' ? 1 : cach === 'baLa' ? (hep ? 1.62 : 1.5) : 1.78, coXoe = cach === 'celtic' ? 1 : 1.12, cho = [], g = .035;   // k: lá nằm vào chỗ thì to hơn trong quạt chừng này
    let rongTrai, dayTrai, chu = null;
    if (cach === 'celtic') {                                 // chữ thập ở giữa, cột bốn lá bên phải. cot, hang lấy từ noi-dung.js, đúng hình của Waite
      const dx = h / 2 + w / 2 + g, dz = h + g, X = { 1: -dx, 2: 0, 3: dx, 4: dx + w + g * 2.4 }, lech = -(X[4] - dx) / 2;
      V.viTri.forEach((v, i) => cho.push({ x: X[v.cho.cot] + lech, z: Z0 + h / 2 + (v.cho.hang - 1) * dz, yaw: -v.cho.xoay * DO, tang: i === 0 ? 1 : i === 1 ? 2 : 0 }));
      chu = { x: cho[0].x - .016, z: cho[0].z - .014, yaw: 0, tang: 0 }; rongTrai = X[4] + w - X[1]; dayTrai = Z0 + 3 * dz + h;
    } else { const b = w * k + (hep ? .07 : .16); V.viTri.forEach((v, i) => cho.push({ x: (i - (V.soLa - 1) / 2) * b, z: Z0 + .06 + h * k / 2, yaw: 0, tang: 0 })); rongTrai = b * V.soLa; dayTrai = Z0 + .06 + h * k; }
    const cung = [], hc = h * coXoe; let nuaXoe = 2.02 + hc / 2;
    if (!hep) {                                              // một vòng cung ôm lấy chỗ trải
      const zb = dayTrai + .13 + hc / 2, zc = cach === 'celtic' ? 1.62 : 1.30; cung.push({ rx: 2.02, rz: zb - zc, zc, a: (cach === 'celtic' ? 103 : 88) * DO, phan: 1 });
    } else {                                                 // màn hẹp: hai hay ba hàng cong nhẹ, mỗi lá đủ rộng cho một đầu ngón tay lướt qua
      const n = vua ? 2 : 3, S = (innerHeight - (vua ? 270 : 316)) / (cach === 'celtic' ? 4.55 : 3.85), nua = Math.min(vua ? 1.8 : 1.62, Math.max(1, (innerWidth / 2 - 10) / S * .84)), R = 4.6; nuaXoe = nua; for (let i = 0; i < n; i++) { const zb = dayTrai + .10 + hc / 2 + i * .27 * coXoe; cung.push({ rx: R, rz: R, zc: zb - R, a: Math.asin((nua - w * coXoe / 2) / R), phan: 1 / n }); }
    }
    const c = cung[cung.length - 1]; return { cach, hep, k, coXoe, cho, chu, cung, giua: { x: 0, z: Math.min(dayTrai + .5, 3.02) }, rong: rongTrai, tren: Z0, dayTrai, day: c.zc + c.rz + hc / 2, nuaXoe };
  }

  // chiếu một điểm lên khung, tính bằng đơn vị cảnh, gốc ở điểm ngắm; máy quay chúc xuống goc độ, đứng cách xa đơn vị
  function chieu(m, x, y, z) { const a = m.goc * DO, dy = y - m.py, dz = z - m.pz, f = m.xa / (m.xa - dy * Math.sin(a) - dz * Math.cos(a)); return { u: x * f, v: (dy * Math.cos(a) - dz * Math.sin(a)) * f }; }

  let caoCho = 0, rongCho = 0, bay = null;                                // bay: chỗ lá vừa rút dừng lại cho khách nhìn { x, y, cao }, tính bằng điểm ảnh trong màn đầu
  /* Lá dừng gọn giữa thanh trên và khay, chừa một dòng cho tên lá, để lá không chui xuống khay và tên lá không đè lên lời trong khay. */
  function choBay(w, h, hep) {
    const k = $('khay'), t = $('ten-la-bay'), ben = ngang.matches, co = hep ? 42 : 46, day = ben ? h - 4 : h - (k.offsetHeight || 120), ten = Math.min(ben ? h : h * (hep ? .68 : .71), day - co - 8), tren = ben ? 48 : 60, x = ben ? (w - k.offsetWidth) / 2 : w / 2, cao = Math.min(h * (ben ? .8 : .46), ten - 10 - tren);
    t.style.left = x.toFixed(0) + 'px'; t.style.top = ten.toFixed(0) + 'px'; return { x, y: Math.max(tren + cao / 2, Math.min(h * (hep ? .42 : .44), ten - 10 - cao / 2)), cao };
  }
  // S: số điểm ảnh cho một đơn vị cảnh; cx, cy: chỗ điểm ngắm rơi trên khung; goc: độ chúc; xa: khoảng cách; py, pz: điểm ngắm
  function tinh(cach) {
    const hep = doc(), tt = san.dataset.trang, w = san.clientWidth; if (!(hep && tt === 'xong')) { caoCho = san.clientHeight; rongCho = w; } else if (rongCho !== w) { caoCho = innerHeight; rongCho = w; }   /* đang xem kết quả mà xoay máy: số đo cũ không còn đúng */
    if (tt !== 'cho' && tt !== 'xong') bay = choBay(w, caoCho, hep);
    const h = caoCho || innerHeight, ngoi = { goc: 10, xa: 8.2, py: 1, pz: .1 }, vuaDoc = (m, tren, duoi, rong, cx, cao, thap, nua) => { const a = chieu(m, 0, cao[0], cao[1]).v, b = chieu(m, nua, thap[0], thap[1]), S = Math.min((duoi - tren) / (a - b.v), rong / 2 / b.u), du = duoi - tren - (a - b.v) * S; return { ...m, S, cx, cy: tren + du * .5 + a * S }; };
    san.style.setProperty('--cao-canh', h + 'px'); let may;
    if (tt === 'cho') {
      if (hep) { const t = $('loi-moi'), tren = t.offsetTop + t.offsetHeight + 8, duoi = $('bieu-mau').offsetTop; may = vuaDoc(ngoi, tren, duoi + 6, w * 1.16, w / 2, [2.36, -.88], [.38, 1.62], 1.1); }
      else { const H = ngang.matches ? Math.min(h, innerHeight) : h, S = Math.min((H - 76) / 2.98, w * .56 / 2.3); may = { ...ngoi, S, cx: Math.max(w * .665, w - S * 2.35), cy: 70 + S * 1.40 + Math.max(0, H - 76 - S * 2.98) * .4 }; }
    } else {
      const b = banBai(cach || 'baLa'), xong = tt === 'xong', cel = b.cach === 'celtic', m = { goc: hep ? (cel ? 56 : 51) : (cel ? 55 : 48), xa: 10.5, py: .6, pz: 1.5 }, dau = [2.13, -.12];
      if (!xong && ngang.matches) { const r = w - $('khay').offsetWidth; may = vuaDoc(m, 46, h - 8, r - 16, r / 2, dau, [.4, b.day], b.nuaXoe); }
      else if (!xong) may = vuaDoc(m, hep ? 62 : 58, h - ($('khay').offsetHeight || 120) - (hep ? 26 : 44), hep ? w - 12 : w - 60, w / 2, dau, [.4, b.day], b.nuaXoe);
      else if (hep) { const hh = Math.min(h * .74, 720); may = vuaDoc(m, 62, hh, w - 20, w / 2, dau, [.4, b.dayTrai + .06], b.rong / 2 + .08); san.style.setProperty('--cho-canh', Math.round(hh + 26) + 'px'); }
      else { const hh = Math.min(h, Math.max(ngang.matches ? 300 : 640, innerHeight)), trai = ($('thiep').offsetLeft + $('thiep').offsetWidth) || w * .4; may = vuaDoc({ ...m, goc: cel ? 53 : 45 }, 60, hh - 34, w - trai - 60, (trai + w) / 2, dau, [.4, b.dayTrai + .10], b.rong / 2 + .56); }
    }
    may.px = 0; return { w, h, hep, trang: tt, may, bay };
  }

  // đặt ảnh chờ trùng khít với chỗ cảnh 3D sẽ hiện; data-khung ghi S, cx, cy lúc chụp
  function datAnh(em) {
    if (san.dataset.trang !== 'cho') return;
    const k = tinh(), n = [...hop.querySelectorAll('source')].find(s => matchMedia(s.media).matches) || anh;
    const [S, cx, cy] = n.dataset.khung.split(' ').map(Number), W = +n.getAttribute('width'), H = +n.getAttribute('height'), t = k.may.S / S, x = k.may.cx - cx * t, y = k.may.cy - cy * t;
    anh.style.transition = em ? '' : 'none'; anh.style.width = W + 'px'; anh.style.height = H + 'px'; anh.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${t.toFixed(4)})`; hop.classList.add('dat'); hop.classList.toggle('hut', x > 0 || y > 0 || x + W * t < k.w || y + H * t < k.h);
  }
  if (window.NoiDung || san.dataset.trang === 'cho') datAnh();
  addEventListener('doi-trang', () => datAnh(true)); addEventListener('resize', () => datAnh());
  const canh = new ResizeObserver(() => datAnh()); canh.observe(san); canh.observe($('bieu-mau')); document.fonts && document.fonts.ready.then(() => datAnh());

  window.Khung = { tinh, banBai, chieu, LA, BAN, nhe, doc, ngang, get bay() { return bay || choBay(san.clientWidth, san.clientHeight, doc()); } };
})();
