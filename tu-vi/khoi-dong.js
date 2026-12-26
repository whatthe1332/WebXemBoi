/* Nối cảnh 3D với trang: đặt thầy vào chỗ khung.js đã tính, theo con trỏ, tạm dừng khi khuất, và chuyển cảnh qua lại với bàn tròn. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), dinh = $('canh-dinh'), cv = $('khung-canh'), giam = window.Trang.giam;
  // Chỉ dựng 3D khi có card đồ hoạ lo phần vẽ. Vẽ bằng CPU thì mỗi khung mất cả giây, gõ phím cũng nghẽn.
  const coWebGL = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
      let ten = String(g.getParameter(g.RENDERER)); const x = /^WebKit/.test(ten) && g.getExtension('WEBGL_debug_renderer_info'); if (x) ten = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
      const bo = g.getExtension('WEBGL_lose_context'); if (bo) bo.loseContext(); return !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(ten);
    } catch (e) { return false; }
  };
  let canh = null;

  /* Chuyển cảnh với bàn tròn: cách làm ghi ở đầu ../chung/chuyen-canh.js. Chỉ cảnh 3D được chụp, không bao giờ chụp hay cất ngày giờ sinh. */
  const CC = window.ChuyenCanh, ve = $('ve-ban-tron'); let baoSan, baoHong;
  const cho3D = new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }); cho3D.catch(() => { /* không có 3D: đã có ảnh tĩnh */ });
  const den = CC ? CC.den({ sanSang: cho3D, nguoi: () => canh.dangNguoi(), tieuDiem: () => $('loi-moi') }) : null;
  const dungAnhTinh = () => { const i = $('anh-cho').querySelector('img'); if (den) (i.decode ? i.decode() : Promise.resolve()).then(baoHong, baoHong); };
  if (CC) for (const n of [ve, $('ve-cuoi')]) if (n) n.addEventListener('click', e => {
    if (!CC.bamThuong(e)) return; e.preventDefault(); try { window.GiongDoc && window.GiongDoc.dung(); } catch (x) { /* chưa có giọng đọc */ }
    const g = CC.tuTheGan(), o = cv.getBoundingClientRect(), co = window.canh && cv.classList.contains('xong') && o.top > -innerHeight * .25, c = canh;   // cuộn xuống xa rồi thì không còn thấy bác: mờ qua thôi
    CC.di(ve.href, co ? { mon: 'tu-vi', phim: !e.detail, thay: g, tam: g.tam, cho: c.tienSat({ ...g, cx: g.cx - o.left, cy: g.cy - o.top }), nguoi: () => c.dangNguoi(), chup: () => { c.veNgay(); return cv; }, hoan: () => { window.Trang.bayLaiBan(); c.luiRa(); }, nhaBoNho: true } : { mon: 'tu-vi', phim: !e.detail });
  });

  if (!coWebGL() || /[?&]khong3d/.test(location.search)) { dungAnhTinh(); return; }   // ảnh tĩnh ở lại, bàn lá số thì bày bằng hình phẳng
  try { canh = window.taoCanhTuVi({ canvas: cv, giam, nhe: window.Khung.nhe }); } catch (e) { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); return; }

  let W = 0, H = 0;
  function datKhung(ngay) {
    const k = window.Khung.tinh();
    if (k.w !== W || k.h !== H) { W = k.w; H = k.h; canh.kichThuoc(W, H); if (ngay === undefined) ngay = true; }
    canh.boTri(k.hep); canh.khung(k.may, !!ngay); window.Trang.datNutO();
  }
  addEventListener('doi-trang', () => datKhung(false));
  const doi = new ResizeObserver(() => datKhung()); doi.observe(san); doi.observe($('bieu-mau')); addEventListener('resize', () => datKhung());
  document.fonts && document.fonts.ready.then(() => datKhung(true)); datKhung(true);

  // thầy nhìn theo con trỏ, ngả lại gần khi bạn đang điền
  san.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !cv.classList.contains('xong')) return; const r = cv.getBoundingClientRect(); canh.nhin((e.clientX - r.left - canh.K.cx) / (W * .42), (e.clientY - r.top - (canh.K.cy - canh.K.S * .6)) / (H * .55)); }, { passive: true });
  san.addEventListener('pointerleave', () => canh.thoiNhin());
  $('bieu-mau').addEventListener('focusin', () => canh.nghieng(true)); $('bieu-mau').addEventListener('focusout', () => canh.nghieng(false));
  // Tin báo của trình duyệt có thể đến muộn: khách bấm nút lúc cảnh khuất màn, trang vừa cuộn lên thì tin "đang khuất" mới tới và cắt ngang phần diễn. Nên đo lại ngay lúc nhận.
  new IntersectionObserver(ds => { const o = cv.getBoundingClientRect(); canh.hien(ds[ds.length - 1].isIntersecting || (o.bottom > 0 && o.top < innerHeight)); }).observe(cv);

  // Đổi qua lại giữa ảnh tĩnh và cảnh 3D. Ảnh bị cất thì lời tả của nó sang canvas, để trình đọc màn hình lúc nào cũng có đúng một lời tả.
  const anhCho = $('anh-cho'), TA = anhCho.querySelector('img').alt;
  function hien3D(b) {
    cv.classList.toggle('xong', b);
    if (b) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', TA); cv.removeAttribute('aria-hidden'); anhCho.setAttribute('aria-hidden', 'true'); }
    else { cv.removeAttribute('role'); cv.removeAttribute('aria-label'); cv.setAttribute('aria-hidden', 'true'); anhCho.removeAttribute('aria-hidden'); }
    window.Trang.co3D(b ? canh : null);
  }
  canh.khiMat = () => hien3D(false); canh.khiLai = () => hien3D(true);
  canh.khiDuoi = () => { hien3D(false); window.canh = null; canh.thoi(); console.warn('Máy vẽ 3D quá chậm, trở về ảnh tĩnh.'); };
  canh.sanSang.then(() => {
    datKhung(true); const noi = den && den.thay && den.con && san.dataset.trang === 'cho'; if (noi) canh.datSat(den.thay);
    hien3D(true); window.canh = canh; document.documentElement.dataset.canh = 'xong'; if (den) baoSan(); if (noi) den.batDau.then(() => canh.luiRa());
  }).catch(e => { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); });
})();
