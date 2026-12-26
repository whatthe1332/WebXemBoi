/* Tính chỗ ngồi của thầy Đẩu và chỗ bày bàn lá số trên màn, cho mọi trạng thái của màn đầu.
   Ảnh chờ và cảnh 3D (khoi-dong.js) dùng chung phép tính này, nên lúc cảnh 3D hiện lên thầy không nhảy chỗ hay đổi cỡ. Tệp nhỏ, chạy ngay sau màn đầu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), dinh = $('canh-dinh'), hop = $('anh-cho'), anh = hop.querySelector('img');
  let cao = 0, wCu = 0;                                        // điện thoại: chiều cao màn lớn nhất đã thấy, để thanh địa chỉ ẩn hiện không làm cảnh đổi cỡ
  const ngang = matchMedia('(max-height: 500px) and (min-aspect-ratio: 4/3)');   // điện thoại xoay ngang: thấp mà rộng, nên tờ khai và lời đọc đứng cạnh thầy như ở máy bàn (kieu.css có đúng điều kiện này)
  const BAN = { goc: 26, ty: .835, tz: 1.74, rong: 2.68, tren: 1.62, duoi: .99 };   // lúc bày bàn: góc máy, điểm ngắm; bề rộng mép trước, phần trên và dưới điểm ngắm, tính theo S

  // S: số điểm ảnh cho một đơn vị cảnh; cx, cy: chỗ điểm ngắm rơi trên khung; goc: độ chúc máy; ty, tz: điểm ngắm (không ghi thì là ngang ngực bác)
  function tinh() {
    const thap = ngang.matches, hep = innerWidth < 900 && !thap, tt = san.dataset.trang, w = san.clientWidth, H = Math.min(Math.max(innerHeight, thap ? 340 : 640), 1180), t = $('loi-moi'), f = $('bieu-mau'); let h, may, day = 0;
    if (w !== wCu) { wCu = w; cao = 0; } cao = Math.max(cao, Math.min(innerHeight, 1180));
    if (tt === 'cho') {
      if (hep) {                                             // thầy ngồi giữa tiêu đề và tờ khai, tờ khai che bớt mép bàn
        const tren = t.offsetTop + t.offsetHeight + 14, duoi = f.offsetTop + 26, S = Math.min((duoi - tren) / 2.32, w / 2.25); h = Math.max(Math.round(f.offsetTop + 240), cao);   // cảnh phủ hết màn, kẻo lúc chuyển từ bàn tròn sang phía dưới trống trơn
       
        may = { S, cx: w / 2, cy: tren + Math.max(0, duoi - tren - 2.32 * S) * .6 + 1.1 * S, goc: 10 };
      } else { h = H; const trai = f.offsetLeft, S = Math.min(h * .305, trai * .98 / 2.35); may = { S, cx: trai * .5, cy: h * .16 + 1.12 * S + Math.max(0, h * .8 - 2.5 * S) * .42, goc: 10 }; }
    } else {
      const xong = tt === 'xong', b = { goc: BAN.goc, ty: BAN.ty, tz: BAN.tz };
      if (hep) {                                             // lúc diễn, bàn hạ xuống giữa màn cho thấy trọn bác; xong thì nhích lên, nhường chỗ cho tờ lời đọc
        const S = Math.min(w / (BAN.rong + .08), H * .56 / (BAN.tren + BAN.duoi)), du = Math.max(0, cao - 256 - (BAN.tren + BAN.duoi) * S), cy = 60 + BAN.tren * S + (xong ? 0 : Math.min(du * .55, S * .95));
        day = Math.round(cy + BAN.duoi * S + 26); h = Math.max(day, cao); may = { S, cx: w / 2, cy, ...b };
      }
      else if (thap) { h = H; const tren = xong ? 58 : 44, S = Math.min((xong ? w * .5 : w) * .95 / BAN.rong, (h - tren - (xong ? 8 : 72)) / (BAN.tren + BAN.duoi)); may = { S, cx: xong ? w * .25 : w / 2, cy: tren + BAN.tren * S, ...b }; }
      else { h = H; const rong = xong ? w * .5 : w, S = Math.min(rong * .95 / BAN.rong, h * (xong ? .33 : .305)), cao = (BAN.tren + BAN.duoi) * S, tren = xong ? Math.max(58, (h - cao) * .56) : 50; may = { S, cx: rong / 2, cy: tren + BAN.tren * S, ...b }; }
    }
    san.style.setProperty('--cao-canh', h + 'px'); san.style.setProperty('--day-ban', (day || h) + 'px');   // --day-ban: mép dưới bàn lá số trên màn hẹp
    return { w, h, hep, tt, may };
  }

  // đặt ảnh chờ trùng khít với chỗ cảnh 3D sẽ hiện; data-khung ghi S, cx, cy lúc chụp
  function datAnh(em) {
    const k = tinh(), n = [...hop.querySelectorAll('source')].find(s => matchMedia(s.media).matches) || anh; if (k.tt !== 'cho') return;
    const [S, cx, cy] = n.dataset.khung.split(' ').map(Number), W = +n.getAttribute('width'), H = +n.getAttribute('height'), t = k.may.S / S, x = k.may.cx - cx * t, y = k.may.cy - cy * t;
    anh.style.transition = em ? '' : 'none'; anh.style.width = W + 'px'; anh.style.height = H + 'px'; anh.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${t.toFixed(4)})`;
    hop.classList.add('dat'); hop.classList.toggle('hut', x > 0 || y > 0 || x + W * t < k.w || y + H * t < k.h);
  }
  window.Khung = { tinh, datAnh, nhe: matchMedia('(pointer: coarse)').matches || innerWidth < 700 };   // nhe: điện thoại thì tải tranh cỡ nhỏ và vẽ nhẹ tay hơn
  datAnh(); addEventListener('doi-trang', () => datAnh(true)); addEventListener('resize', () => datAnh());
  const canh = new ResizeObserver(() => datAnh()); canh.observe(san); canh.observe($('bieu-mau')); document.fonts && document.fonts.ready.then(() => datAnh());
})();
