/* Nối cảnh 3D với trang: đặt thầy Sao vào chỗ khung.js đã tính, nhìn theo con trỏ, tạm dừng khi khuất, và chuyển cảnh qua lại với bàn tròn. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), cv = $('khung-canh'), giam = window.Trang.giam;
  // Chỉ dựng 3D khi có card đồ hoạ lo phần vẽ. Vẽ bằng CPU thì mỗi khung mất cả giây, gõ phím cũng nghẽn.
  const coWebGL = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
      let ten = String(g.getParameter(g.RENDERER)); const x = /^WebKit/.test(ten) && g.getExtension('WEBGL_debug_renderer_info'); if (x) ten = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
      const bo = g.getExtension('WEBGL_lose_context'); if (bo) bo.loseContext(); return !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(ten);
    } catch (e) { return false; }
  };
  let canh = null;

  /* Chuyển cảnh với bàn tròn: cách làm ghi ở đầu ../chung/chuyen-canh.js. Khung hình đem đi chỉ là canvas cảnh 3D, và canh.tienSat() đã cất hết kết quả của khách trước đó. */
  const CC = window.ChuyenCanh, ve = $('ve-ban-tron'); let baoSan, baoHong;
  const sanSang = new Promise((ok, hong) => { baoSan = ok; baoHong = () => hong(new Error('Không có cảnh 3D')); }); sanSang.catch(() => {});   // vào thẳng trang thì không ai chờ lời báo hỏng này
  const den = CC ? CC.den({ sanSang, nguoi: () => canh.dangNguoi(), tieuDiem: () => $('loi-moi') }) : null;
  const dungAnhTinh = () => { const i = $('anh-cho').querySelector('img'); if (den) (i.decode ? i.decode() : Promise.resolve()).then(baoHong, baoHong); };
  if (CC) for (const n of [ve, $('ve-cuoi')]) if (n) n.addEventListener('click', e => {
    if (!CC.bamThuong(e)) return; e.preventDefault(); try { window.GiongDoc && window.GiongDoc.dung(); } catch (x) { /* không có giọng đọc */ }
    const g = CC.tuTheGan(), o = cv.getBoundingClientRect(), co = window.canh && !window.Trang.dangDien && cv.classList.contains('xong') && o.top > -innerHeight * .25, c = canh;   // cuộn xuống xa hoặc trời đang xoay: mờ qua thôi
    CC.di(ve.href, co ? { mon: 'hoang-dao', phim: !e.detail, thay: g, tam: g.tam, cho: c.tienSat({ ...g, cx: g.cx - o.left, cy: g.cy - o.top }), nguoi: () => c.dangNguoi(), chup: () => { c.veNgay(); return cv; }, hoan: () => { if (window.Trang.kq) c.datSan(window.Trang.kq); c.luiRa(); }, nhaBoNho: true } : { mon: 'hoang-dao', phim: !e.detail });
  });

  if (!coWebGL() || /[?&]khong3d/.test(location.search)) { dungAnhTinh(); return; }   // ảnh tĩnh ở lại, khung.js lo chỗ đặt
  try { canh = window.taoCanh({ canvas: cv, giam, nhe: window.Khung.nhe }); } catch (e) { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); return; }

  let W = 0, H = 0;
  function datKhung(ngay) { const k = window.Khung.tinh(); if (k.w !== W || k.h !== H) { W = k.w; H = k.h; canh.kichThuoc(W, H); if (ngay === undefined) ngay = k.trang === 'cho'; } canh.khung(k.may, !!ngay); }
  window.addEventListener('doi-trang', () => datKhung(false));
  const doi = new ResizeObserver(() => datKhung()); doi.observe(san); doi.observe($('bieu-mau'));   // tờ phiếu cao thêm khi có dòng báo lỗi
  addEventListener('resize', () => datKhung()); document.fonts && document.fonts.ready.then(() => datKhung(true)); datKhung(true);

  san.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !cv.classList.contains('xong')) return; const r = cv.getBoundingClientRect(); canh.nhin((e.clientX - r.left - canh.K.cx) / (W * .42), (e.clientY - r.top - (canh.K.cy - canh.K.S * .6)) / (H * .55)); }, { passive: true });
  san.addEventListener('pointerleave', () => canh.thoiNhin());
  $('bieu-mau').addEventListener('focusin', () => canh.nghieng(true)); $('bieu-mau').addEventListener('focusout', () => canh.nghieng(false));
  new IntersectionObserver(ds => canh.hien(ds[0].isIntersecting)).observe(cv);

  // Đổi qua lại giữa ảnh tĩnh và cảnh 3D. Ảnh bị cất thì lời tả của nó sang canvas, để trình đọc màn hình lúc nào cũng có đúng một lời tả.
  const anhCho = $('anh-cho'), TA = anhCho.querySelector('img').alt;
  function hien3D(b) {
    cv.classList.toggle('xong', b);
    if (b) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', TA); cv.removeAttribute('aria-hidden'); anhCho.setAttribute('aria-hidden', 'true'); } else { cv.removeAttribute('role'); cv.removeAttribute('aria-label'); cv.setAttribute('aria-hidden', 'true'); anhCho.removeAttribute('aria-hidden'); }
  }
  canh.khiMat = () => hien3D(false); canh.khiLai = () => hien3D(true);
  canh.khiDuoi = () => { hien3D(false); window.canh = null; canh.thoi(); console.warn('Máy vẽ 3D quá chậm, trở về ảnh tĩnh.'); };
  canh.sanSang.then(() => {
    if (window.Trang.kq) canh.datSan(window.Trang.kq); datKhung(true);   // khách có thể đã xem xong trước khi cảnh kịp dựng
    const noi = den && den.thay && den.con && !window.Trang.kq; if (noi) canh.datSat(den.thay);
    hien3D(true); window.canh = canh; document.documentElement.dataset.canh = 'xong'; if (den) baoSan(); if (noi) den.batDau.then(() => canh.luiRa());
  }).catch(e => { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); });
})();
