/* Nối cảnh 3D với trang: đặt thầy vào chỗ khung.js đã tính, theo con trỏ, tạm dừng khi khuất. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), san = $('san-khau'), cv = $('khung-canh'), giam = window.Trang.giam;
  for (const t of ['bui', 'co']) if (window.TRANH && window.TRANH[t]) document.documentElement.style.setProperty('--tranh-' + t, `url("${window.TRANH[t]}")`);   // hình trang trí cho phần 2D, có hay không có WebGL đều dùng
  // Chỉ dựng 3D khi có card đồ hoạ lo phần vẽ. Vẽ bằng CPU (tắt tăng tốc đồ hoạ, máy ảo, điều khiển từ xa) thì mỗi khung mất cả giây, gõ phím cũng nghẽn.
  const coWebGL = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
      let ten = String(g.getParameter(g.RENDERER)); const x = /^WebKit/.test(ten) && g.getExtension('WEBGL_debug_renderer_info'); if (x) ten = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
      const bo = g.getExtension('WEBGL_lose_context'); if (bo) bo.loseContext(); return !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(ten);
    } catch (e) { return false; }
  };
  let canh = null;

  /* Chuyển cảnh với bàn tròn: cách làm ghi ở đầu ../chung/chuyen-canh.js. Từ bàn tròn sang thì cảnh bắt đầu ở đúng khung hình cuối bên ấy, về thì khép lại vào chiếc đĩa. */
  const CC = window.ChuyenCanh, ve = $('ve-ban-tron'); let baoSan, baoHong;
  const den = CC ? CC.den({ sanSang: new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }), nguoi: () => canh.dangNguoi(), tieuDiem: () => $('loi-moi') }) : null;
  const dungAnhTinh = () => { const i = $('anh-cho').querySelector('img'); if (den) (i.decode ? i.decode() : Promise.resolve()).then(baoHong, baoHong); };
  if (CC) for (const n of [ve, $('ve-cuoi')]) if (n) n.addEventListener('click', e => {
    if (!CC.bamThuong(e)) return; e.preventDefault(); try { window.GiongDoc && window.GiongDoc.dung(); } catch (x) { /* không có giọng đọc */ }
    const g = CC.tuTheGan(), o = cv.getBoundingClientRect(), co = window.canh && cv.classList.contains('xong') && o.top > -innerHeight * .25, c = canh;   // cuộn xuống xa rồi thì không còn thấy thầy: mờ qua thôi
    CC.di(ve.href, co ? { mon: 'so', phim: !e.detail, thay: g, tam: g.tam, cho: c.tienSat({ ...g, cx: g.cx - o.left, cy: g.cy - o.top }), nguoi: () => c.dangNguoi(), chup: () => { c.veNgay(); return cv; }, hoan: () => { if (window.Trang.so) c.datSan(window.Trang.so); c.luiRa(); }, nhaBoNho: true } : { mon: 'so', phim: !e.detail });
  });

  if (!coWebGL() || /[?&]khong3d/.test(location.search)) { dungAnhTinh(); return; }   // ảnh tĩnh ở lại, khung.js lo chỗ đặt

  try { canh = window.taoCanh({ canvas: cv, giam, nhe: window.Khung.nhe }); } catch (e) { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); return; }

  let W = 0, H = 0;
  function datKhung(ngay) {
    const k = window.Khung.tinh();
    if (k.w !== W || k.h !== H) { W = k.w; H = k.h; canh.kichThuoc(W, H); if (ngay === undefined) ngay = !k.xong; }
    canh.boTri(k.hep); canh.khung(k.may, !!ngay);
  }
  window.addEventListener('doi-trang', () => datKhung(false));
  const doi = new ResizeObserver(() => datKhung()); doi.observe(san); doi.observe($('bieu-mau'));   // tờ phiếu cao thêm khi có dòng báo lỗi
  addEventListener('resize', () => datKhung());
  document.fonts && document.fonts.ready.then(() => datKhung(true));
  datKhung(true);

  // thầy nhìn theo con trỏ; ghé lại khi bạn đang điền
  const the = $('the-so'), CON = window.ThanSo.CON_SO;
  const xa = () => { canh.re(null); the.hidden = true; san.style.cursor = ''; };
  function chi(e) {
    if (!cv.classList.contains('xong')) return null;       // đang xem ảnh tĩnh: không có con số nào để chỉ
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (e.pointerType === 'mouse') canh.nhin((x - canh.K.cx) / (W * .42), (y - (canh.K.cy - canh.K.S * .6)) / (H * .55));
    if (e.target !== cv && e.target !== san && e.target.tagName !== 'IMG') { xa(); return null; }
    const n = san.dataset.trang === 'gieo' ? null : canh.re(x, y); if (n == null) { xa(); return null; }
    if (e.pointerType === 'mouse') { san.style.cursor = 'pointer'; the.hidden = false; the.textContent = 'Số ' + window.Trang.hien(n) + ': ' + CON[n].ten.charAt(0).toLowerCase() + CON[n].ten.slice(1); the.style.transform = `translate(${Math.min(x + 16, W - the.offsetWidth - 10)}px, ${y + 18 + r.top - san.getBoundingClientRect().top}px)`; }   // cảnh đứng yên lúc cuộn, còn nhãn neo vào đỉnh khu: bù phần đã cuộn
    return n;
  }
  san.addEventListener('pointermove', chi, { passive: true }); san.addEventListener('pointerleave', () => { canh.thoiNhin(); xa(); });
  san.addEventListener('click', e => { const n = chi(e); if (n != null) { xa(); window.Trang.chonSo(n, true); } });
  $('bieu-mau').addEventListener('focusin', e => { if (e.target.tagName === 'INPUT') canh.nghieng(true); }); $('bieu-mau').addEventListener('focusout', () => canh.nghieng(false));

  new IntersectionObserver(ds => canh.hien(ds[0].isIntersecting)).observe(cv);
  // Đổi qua lại giữa ảnh tĩnh và cảnh 3D. Ảnh bị cất thì lời tả của nó sang canvas, để trình đọc màn hình lúc nào cũng có đúng một lời tả.
  const anhCho = $('anh-cho'), TA = anhCho.querySelector('img').alt;
  function hien3D(b) {
    cv.classList.toggle('xong', b); window.Trang.co3D(b); if (!b) xa();
    if (b) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', TA); cv.removeAttribute('aria-hidden'); anhCho.setAttribute('aria-hidden', 'true'); }
    else { cv.removeAttribute('role'); cv.removeAttribute('aria-label'); cv.setAttribute('aria-hidden', 'true'); anhCho.removeAttribute('aria-hidden'); }
  }
  canh.khiMat = () => hien3D(false); canh.khiLai = () => hien3D(true);
  canh.khiDuoi = () => { hien3D(false); window.canh = null; canh.thoi(); console.warn('Máy vẽ 3D quá chậm, trở về ảnh tĩnh.'); };
  canh.sanSang.then(() => { if (window.Trang.so) canh.datSan(window.Trang.so); datKhung(true);   // người dùng có thể đã xem xong trước khi cảnh kịp dựng
    const noi = den && den.thay && den.con && !window.Trang.so; if (noi) canh.datSat(den.thay);
    hien3D(true); window.canh = canh; document.documentElement.dataset.canh = 'xong'; if (den) baoSan();
    if (noi) { den.batDau.then(() => canh.luiRa()); den.xong.then(() => setTimeout(window.Trang.trai, 1300)); } else setTimeout(window.Trang.trai, 700); }).catch(e => { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); dungAnhTinh(); });
})();
