/* Nối cảnh 3D với trang: đặt máy quay vào chỗ khung.js đã tính, cô nhìn theo con trỏ, tạm dừng khi khuất, chuyển cảnh với bàn tròn. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), cv = $('khung-canh'), T = window.Trang, giam = T.giam; let baoCanh; window.choCanh = new Promise(ok => { baoCanh = ok; });
  // Chỉ dựng 3D khi có card đồ hoạ lo phần vẽ. Vẽ bằng CPU thì mỗi khung mất cả giây, gõ phím cũng nghẽn.
  const coWebGL = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
      let ten = String(g.getParameter(g.RENDERER)); const x = /^WebKit/.test(ten) && g.getExtension('WEBGL_debug_renderer_info'); if (x) ten = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
      const bo = g.getExtension('WEBGL_lose_context'); if (bo) bo.loseContext(); return !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(ten);
    } catch (e) { return false; }
  };
  let canh = null;

  /* Chuyển cảnh với bàn tròn: cách làm ghi ở đầu ../chung/chuyen-canh.js. Chỉ canvas 3D được chụp, không có chữ nào của khách. */
  const CC = window.ChuyenCanh; let baoSan, baoHong; const doiSan = new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }); doiSan.catch(() => {});
  const den = CC ? CC.den({ sanSang: doiSan, tam: () => { const d = canh ? canh.diaTrenMan() : { x: innerWidth / 2, y: innerHeight / 2, r: 200 }, o = cv.getBoundingClientRect(); return { x: d.x + o.left, y: d.y + o.top, r: d.r }; }, nguoi: () => canh.dangNguoi(), tieuDiem: () => $('loi-moi') }) : null;
  const dungAnhTinh = () => { baoCanh(null); const i = $('anh-cho').querySelector('img'); if (den) (i.decode ? i.decode() : Promise.resolve()).then(baoHong, baoHong); };
  const ve = e => {
    if (!CC || !CC.bamThuong(e)) return; e.preventDefault(); try { window.GiongDoc && window.GiongDoc.dung(); } catch (x) { /* không có giọng đọc */ }
    // Đang ngồi trước cô thì máy quay tiến sát cô rồi khép vào chiếc đĩa. Trên bàn còn bài đã lật, hay đã cuộn xuống xa, thì chỉ mờ qua: bài của khách không nằm trong khung hình cất tạm.
    const g = CC.tuTheGan(), o = cv.getBoundingClientRect(), co = window.canh && cv.classList.contains('xong') && san.dataset.trang === 'cho' && o.top > -innerHeight * .25, c = canh, url = e.currentTarget.href;
    CC.di(url, co ? { mon: 'tarot', phim: !e.detail, thay: g, tam: g.tam, cho: c.tienSat({ ...g, cx: g.cx - o.left, cy: g.cy - o.top }), nguoi: () => c.dangNguoi(), chup: () => { c.veNgay(); return cv; }, hoan: () => c.luiRa(), nhaBoNho: true } : { mon: 'tarot', phim: !e.detail });
  };
  $('ve-ban-tron').addEventListener('click', ve); $('ve-cuoi') && $('ve-cuoi').addEventListener('click', ve);

  /* đặt khung: dùng chung cho cả 3D lẫn 2D */
  let W = 0, H = 0;
  function datKhung(ngay) {
    T.doiBan(); const k = window.Khung.tinh(T.cach);
    if (canh) { if (k.w !== W || k.h !== H) { W = k.w; H = k.h; canh.kichThuoc(W, H); if (ngay === undefined) ngay = k.trang === 'cho'; } canh.boTri(k.hep); canh.khung(k.may, !!ngay); }
    T.datBamLa();
  }
  window.addEventListener('doi-trang', () => datKhung(false));
  const doi = new ResizeObserver(() => datKhung()); doi.observe(san); doi.observe($('bieu-mau')); doi.observe($('khay')); doi.observe($('thiep')); addEventListener('resize', () => datKhung()); document.fonts && document.fonts.ready.then(() => datKhung(true));

  if (!window.THREE || !window.taoCanh || !window.TRANH || !window.NGUOI || !coWebGL() || /[?&]khong3d/.test(location.search)) { dungAnhTinh(); return; }
  try { canh = window.taoCanh({ canvas: cv, giam, nhe: window.Khung.nhe }); } catch (e) { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh và bàn 2D.', e); canh = null; dungAnhTinh(); return; }
  datKhung(true);

  san.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !cv.classList.contains('xong')) return; const r = cv.getBoundingClientRect(); canh.nhin((e.clientX - r.left - canh.K.cx) / (W * .42), (e.clientY - r.top - (canh.K.cy - canh.K.S * .6)) / (H * .55)); }, { passive: true });
  san.addEventListener('pointerleave', () => canh.thoiNhin());
  $('bieu-mau').addEventListener('focusin', () => canh.nghieng(true)); $('bieu-mau').addEventListener('focusout', () => canh.nghieng(false));
  new IntersectionObserver(ds => canh.hien(ds[0].isIntersecting)).observe(cv);

  // Đổi qua lại giữa ảnh tĩnh và cảnh 3D. Ảnh bị cất thì lời tả của nó sang canvas, để trình đọc màn hình lúc nào cũng có đúng một lời tả.
  const anhCho = $('anh-cho'), TA = anhCho.querySelector('img').alt;
  function hien3D(b) {
    cv.classList.toggle('xong', b); T.co3D(b);
    if (b) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', TA); cv.removeAttribute('aria-hidden'); anhCho.setAttribute('aria-hidden', 'true'); }
    else { cv.removeAttribute('role'); cv.removeAttribute('aria-label'); cv.setAttribute('aria-hidden', 'true'); anhCho.removeAttribute('aria-hidden'); T.mat3D(); }
  }
  canh.khiMat = () => hien3D(false); canh.khiLai = () => { if (!T.luot) hien3D(true); else { const cho = () => { if (san.dataset.trang !== 'cho') return; removeEventListener('doi-trang', cho); hien3D(true); }; addEventListener('doi-trang', cho); } };
  canh.khiDuoi = () => { hien3D(false); window.canh = null; canh.thoi(); baoCanh(null); window.choCanh = Promise.resolve(null); console.warn('Máy vẽ 3D quá chậm, trở về ảnh tĩnh và bàn 2D.'); };
  canh.sanSang.then(() => {
    datKhung(true); const noi = den && den.thay && den.con; if (noi) canh.datSat(den.thay);
    hien3D(true); window.canh = canh; document.documentElement.dataset.canh = 'xong'; if (den) baoSan(); baoCanh(canh); if (noi) den.batDau.then(() => canh.luiRa());
  }).catch(e => { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh và bàn 2D.', e); canh = null; dungAnhTinh(); });
})();
