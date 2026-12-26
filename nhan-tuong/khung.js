/* Tính khung hình cho mọi lúc: bà ngồi đâu trên màn, máy quay ghé vào khuôn mặt đất gần tới đâu. Tính theo chỗ trống thật giữa tiêu đề, tờ phiếu và bảng chọn,
   nên ảnh tĩnh, cảnh 3D và khuôn mặt vẽ bằng nét dùng chung một phép tính, đổi qua lại không nhảy chỗ. Chạy ngay sau màn đầu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san'), dinh = $('san-dinh'), anhHop = $('anh-cho'), anh = anhHop.querySelector('img');
  const hepKhong = () => innerWidth < 1000 || innerWidth / innerHeight < 1.02;
  // khuôn mặt đất: ngắm vào cao độ y nào (thước của khuôn mặt, bề ngang mặt bằng 1), và cho thấy một khoảng cao bao nhiêu
  const NGAM = { 'long-may': [.12, 1.20], mat: [.08, 1.14], mui: [-.06, 1.16], mieng: [-.25, 1.14], tai: [.05, 1.42], tran: [.40, 1.70], 'an-duong': [.18, .92], 'go-ma': [-.02, 1.36], cam: [-.30, 1.30], 'dang-mat': [.12, 2.02], 'tam-dinh': [.10, 2.02], ca: [.07, 2.10] };
  // chỗ của một thẻ so với sân, không tính transform vì thẻ có thể đang trượt
  const cho = e => { let x = 0, y = 0, n = e; while (n && n !== san) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };

  function tinh() {
    const hep = hepKhong(), t = san.dataset.trang, w = dinh.clientWidth, h = dinh.clientHeight; let may, vung;
    if (t === 'cho') {
      const p = cho($('phieu')), d = cho($('loi-moi'));
      if (hep) { const tren = d.y + d.h + 14, duoi = p.y - 6, S = Math.min((duoi - tren) / 2.34, w / 2.32), du = Math.max(0, duoi - tren - S * 2.34); may = { S, cx: w / 2 - S * .05, cy: tren + S * 1.36 + du * .55, goc: 8, xa: 9 }; }
      else { const tren = 58, x1 = p.x - 26, S = Math.min((h - tren) / 2.80, x1 / 3.30), du = Math.max(0, x1 - S * 3.16), dv = Math.max(0, h - tren - S * 2.80); may = { S, cx: du * .5 + S * 1.16, cy: tren + S * 1.40 + dv * .62, goc: 8, xa: 9 }; }
      Object.assign(may, { az: 0, px: 0, py: 1, pz: .1, n: 0 });
    } else {
      const bo = san.dataset.bo || 'ca', lb = $('loi-ba'), caoLoi = lb && !lb.hidden ? lb.offsetHeight + 18 : 0;
      if (t === 'xong') vung = hep ? { x: 0, y: 46, w, h: h - 58 } : { x: 0, y: 58, w: Math.min(w * .46, w - 640), h: h - 58 - 96 };
      else if (t === 'lo') vung = { x: 0, y: 60, w, h: h - 60 - Math.max(150, caoLoi + 40) };
      else { const b = cho($('bang-chon')); vung = hep ? { x: 0, y: 48, w, h: b.y - 48 - caoLoi } : { x: 0, y: 58, w: b.x, h: h - 58 - 118 }; }
      let [y, cao] = NGAM[t === 'lo' ? 'ca' : bo] || NGAM.ca; if (t === 'xong' && !hep) { cao = Math.max(cao, 1.62); y = y * .7; } else if (t === 'xong') { cao = Math.max(cao, 1.72); y = y * .75; }   // lúc đọc kết quả thì đứng xa hơn, để cả khuôn mặt nằm gọn bên trái
      const rong = Math.max(1.16, cao * .60), S0 = Math.min(vung.h * .97 / cao, vung.w * .94 / rong);
      may = { S0, y, cx: vung.x + vung.w / 2, cy: vung.y + vung.h / 2, goc: t === 'lo' ? 9 : 3, xa: 7, az: t === 'lo' ? .22 : hep ? .62 : .50, n: 1 };
    }
    const bao = $('bao-2d'); if (vung && bao && !bao.hidden) { const c = bao.offsetHeight + 6; vung.y += c; vung.h -= c; }   // dòng báo không có 3D nằm trên, hình vẽ lùi xuống
    return { w, h, hep, trang: t, may, vung };
  }

  /* ---------- ảnh tĩnh nằm trùng chỗ cảnh 3D sẽ hiện; data-khung ghi S, cx, cy lúc chụp ---------- */
  function datAnh() {
    const k = tinh(); if (k.trang === 'cho') {
      const n = [...anhHop.querySelectorAll('source')].find(s => matchMedia(s.media).matches) || anh, [S, cx, cy] = n.dataset.khung.split(' ').map(Number), W = +n.getAttribute('width'), H = +n.getAttribute('height'), t = k.may.S / S, x = k.may.cx - cx * t, y = k.may.cy - cy * t;
      anh.style.width = W + 'px'; anh.style.height = H + 'px'; anh.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${t.toFixed(4)})`; anhHop.classList.add('dat'); anhHop.classList.toggle('hut', x > 0 || y > 0 || x + W * t < k.w || y + H * t < k.h);   // ảnh không phủ hết màn thì mờ dần ở mép
    } else if (k.vung) { const v = k.vung, m = $('mat-2d'); for (const [a, b] of [['--vx', v.x], ['--vy', v.y], ['--vw', v.w], ['--vh', v.h]]) dinh.style.setProperty(a, Math.round(b) + 'px'); if (m) m.dataset.cho = 'co'; }
  }
  window.Khung = { tinh, datAnh, hep: hepKhong, NGAM, nhe: matchMedia('(pointer: coarse)').matches || innerWidth < 700 };   // nhe: điện thoại thì tải người và khuôn mặt cỡ nhỏ
  datAnh(); addEventListener('doi-trang', datAnh); addEventListener('resize', datAnh); const q = new ResizeObserver(datAnh); q.observe(dinh); q.observe($('phieu')); q.observe($('bao-2d')); q.observe($('loi-ba')); document.fonts && document.fonts.ready.then(datAnh);
})();
