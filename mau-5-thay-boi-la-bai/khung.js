/* Tính chỗ ngồi của thầy trên màn theo khoảng trống giữa tiêu đề và tờ phiếu, cho mọi trạng thái của màn đầu.
   Ảnh chờ và cảnh 3D (khoi-dong.js) dùng chung phép tính này, nên lúc cảnh 3D hiện lên thầy không nhảy chỗ hay đổi cỡ. Tệp nhỏ, chạy ngay sau màn đầu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), hop = $('anh-cho'), anh = hop.querySelector('img');
  let caoCho = 0;

  // S: số điểm ảnh cho một đơn vị cảnh; cx, cy: chỗ điểm ngắm (ngang ngực thầy) rơi trên khung; goc: độ chúc máy; co: cỡ chữ số
  function tinh() {
    const hep = innerWidth < 900, xong = san.dataset.trang === 'xong', w = san.clientWidth;
    if (!(hep && xong)) caoCho = xong ? Math.max(640, hep ? Math.min(1180, innerHeight) : innerHeight) : san.clientHeight;   // lời thầy dài hơn màn hình: cảnh cao đúng một màn và đứng yên bên cạnh lúc khách cuộn đọc
    const h = caoCho || innerHeight; san.style.setProperty('--cao-canh', h + 'px');
    // từ đỉnh khăn tới chân đĩa xu dài khoảng 2,3 đơn vị; đỉnh khăn cách điểm ngắm 1,08
    const xep = (tren, duoi, cx, rong, co) => { const S = Math.min((duoi - tren) / 2.3, rong), du = Math.max(0, duoi - tren - 2.3 * S); return { S, cx, cy: tren + du * .55 + 1.08 * S, goc: hep ? 10 : 9, co }; };
    let may;
    if (san.dataset.trang === 'cho') {
      const t = $('loi-moi'), tren = t.offsetTop + t.offsetHeight, duoi = $('bieu-mau').offsetTop;   // offsetTop không tính transform: đo đúng cả khi tờ phiếu còn đang trượt vào
      // đỉnh đĩa sau lưng cao hơn đỉnh khăn .24 đơn vị: thầy càng to thì càng chừa thêm, kẻo chữ kem nằm trên mặt đĩa kem
      may = hep ? xep(tren + Math.max(22, .24 * Math.min((duoi + 10 - tren) / 2.54, w / 2.12) - 6), duoi + 4, w / 2, w / 2.12, .25) : xep(tren + 38, duoi + 14, w / 2, h * .285, .34);
    } else if (hep) {
      const k = xong ? .55 : .78; may = xep(84, h * k, w / 2, w / 2.2, .25);
      san.style.setProperty('--cho-canh', Math.round(84 + may.S * 2.3 + Math.max(0, h * k - 84 - 2.3 * may.S) * .55 + 34) + 'px');
    } else if (xong) { const m = Math.min(h, Math.max(640, innerHeight)); may = xep(m * .13, m * .90, w * .238, Math.min(m * .33, w * .5 / 2.45), .3); }   // lời giải dài hơn màn hình thì thầy vẫn ngồi trong màn đầu
    else may = xep(h * .12, h * .90, w / 2, h * .32, .34);        // đang gieo: máy quay tiến lại gần
    return { w, h, hep, xong, may };
  }

  // đặt ảnh chờ trùng khít với chỗ cảnh 3D sẽ hiện; data-khung ghi S, cx, cy lúc chụp
  function datAnh(em) {
    const k = tinh(), n = [...hop.querySelectorAll('source')].find(s => matchMedia(s.media).matches) || anh;
    const [S, cx, cy] = n.dataset.khung.split(' ').map(Number), W = +n.getAttribute('width'), H = +n.getAttribute('height'), t = k.may.S / S, x = k.may.cx - cx * t, y = k.may.cy - cy * t;
    anh.style.transition = em ? '' : 'none'; anh.style.width = W + 'px'; anh.style.height = H + 'px'; anh.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${t.toFixed(4)})`;
    hop.classList.add('dat'); hop.classList.toggle('hut', x > 0 || y > 0 || x + W * t < k.w || y + H * t < k.h);   // màn quá dẹt: ảnh không phủ hết thì mờ dần ở mép
  }
  datAnh(); addEventListener('doi-trang', () => datAnh(true)); addEventListener('resize', () => datAnh());
  const canh = new ResizeObserver(() => datAnh()); canh.observe(san); canh.observe($('bieu-mau')); document.fonts && document.fonts.ready.then(() => datAnh());

  window.Khung = { tinh, nhe: matchMedia('(pointer: coarse)').matches || innerWidth < 700 };   // nhe: điện thoại thì tải tranh cỡ nhỏ và vẽ nhẹ tay hơn
})();
