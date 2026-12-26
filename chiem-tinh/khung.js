/* Tính chỗ ngồi của thầy Sao trên màn theo khoảng trống giữa tiêu đề và tờ phiếu, cho mọi trạng thái của màn đầu.
   Ảnh chờ và cảnh 3D (khoi-dong.js) dùng chung phép tính này, nên lúc cảnh 3D hiện lên anh không nhảy chỗ hay đổi cỡ. Tệp nhỏ, chạy ngay sau màn đầu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), hop = $('anh-cho'), anh = hop.querySelector('img');
  let caoCho = 0;

  // S: số điểm ảnh cho một đơn vị cảnh; cx, cy: chỗ điểm ngắm (cao 1 đơn vị so với sàn chiếu) rơi trên khung; goc: độ chúc máy
  // trong cảnh: đỉnh đĩa cao 2,35 đơn vị, búi tóc 2,3, mép chiếu trước khoảng -0,2; vòng hoàng đạo khi bung ra rộng gần 4 đơn vị
  function tinh() {
    const hep = innerWidth < 900, t = san.dataset.trang, w = san.clientWidth;
    if (t !== 'xong') caoCho = san.clientHeight; else if (!hep) caoCho = Math.min(1180, Math.max(640, innerHeight));   // xem xong thì bảng lời dài hơn màn: cảnh giữ đúng một màn, máy bàn thì đứng yên bên trái lúc cuộn
    const h = caoCho || innerHeight; san.style.setProperty('--cao-canh', h + 'px');
    const xep = (tren, duoi, cx, rong, cao = 2.9, dinh = 1.71) => { const S = Math.min((duoi - tren) / cao, rong), du = Math.max(0, duoi - tren - cao * S); return { S, cx, cy: tren + du * .5 + dinh * S, goc: 10 }; };
    // lúc diễn, mặt trời hay mặt trăng xuống đáy vòng thì thấp hơn điểm ngắm tới 1,8 đơn vị, hai ngôi đứng sát nhau thì trăng còn lùi ra ngoài nữa: chừa đủ để khung lời không che mất
    const k = t === 'dien' && window.Trang && window.Trang.kq, gan = k ? Math.abs((k.matTroi.kinhDo - k.matTrang.kinhDo + 540) % 360 - 180) : 180, caoDien = gan < 13 ? 4.05 : 3.72;
    let may;
    if (t === 'cho') { const m = $('loi-moi'), tren = m.offsetTop + m.offsetHeight, duoi = $('bieu-mau').offsetTop; may = hep ? xep(tren + 6, duoi + 8, w / 2, w / 2.5) : xep(tren + 6, duoi + 14, w / 2, h * .3); }   // offsetTop không tính transform: đo đúng cả khi tờ phiếu còn đang trượt
    else if (t === 'dien' && h < 561) { may = xep(34, h - 118, w / 2, w * .9 / 4.6, caoDien, 1.92); may.bien = [0, w, h - 118]; }
    else if (hep) { const xong = t === 'xong', duoi = xong ? h * .56 : Math.min(h * .74, h - 190); may = xep(70, duoi, w / 2, w / 4.85, xong ? 3.1 : caoDien, 1.92); const cho = Math.round(Math.min(duoi, may.cy + may.S * 1.5) + 8); san.style.setProperty('--cho-canh', cho + 'px'); may.bien = [0, w, xong ? cho : h - 190]; }
    else if (t === 'xong') { const m = Math.min(h, Math.max(640, innerHeight)); may = { ...xep(m * .1, m * .95, w * .243, w * .243 / 2.42, 3.1, 1.92), bien: [0, w * .487] }; }
    else may = xep(h * .06, h - 186, w / 2, w * .9 / 4.6, caoDien, 1.92), may.bien = [0, w, h - 186];
    if (!may.bien) may.bien = [0, w];
    return { w, h, hep, trang: t, may };
  }

  // đặt ảnh chờ trùng khít với chỗ cảnh 3D sẽ hiện; data-khung ghi S, cx, cy lúc chụp
  function datAnh(em) {
    const k = tinh(), n = [...hop.querySelectorAll('source')].find(s => matchMedia(s.media).matches) || anh;
    const [S, cx, cy] = n.dataset.khung.split(' ').map(Number), W = +n.getAttribute('width'), H = +n.getAttribute('height'), t = k.may.S / S, x = k.may.cx - cx * t, y = k.may.cy - cy * t;
    anh.style.transition = em ? '' : 'none'; anh.style.width = W + 'px'; anh.style.height = H + 'px'; anh.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${t.toFixed(4)})`;
    hop.classList.add('dat'); hop.classList.toggle('hut', x > 0 || y > 0 || x + W * t < k.w || y + H * t < k.h);   // ảnh không phủ hết màn thì mờ dần ở mép
  }
  datAnh(); addEventListener('doi-trang', () => datAnh(true)); addEventListener('resize', () => datAnh());
  const canh = new ResizeObserver(() => datAnh()); canh.observe(san); canh.observe($('bieu-mau')); document.fonts && document.fonts.ready.then(() => datAnh());

  window.Khung = { tinh, nhe: matchMedia('(pointer: coarse)').matches || innerWidth < 700 };   // nhe: điện thoại thì tải người bản nhẹ và vẽ nhẹ tay hơn
})();
