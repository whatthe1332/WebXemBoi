/* Nối cảnh 3D với trang: đặt máy quay theo khung.js, nặn khuôn mặt theo lựa chọn, kéo để xoay, tạm dừng khi khuất, và cú chuyển cảnh với bàn tròn. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), T = window.Trang, TN = window.TinhNet, S = T.S, dinh = $('san-dinh'), cv = $('khung-canh'), giam = T.giam;
  // Chỉ dựng 3D khi có card đồ hoạ lo phần vẽ. Vẽ bằng CPU thì mỗi khung mất cả giây, bấm nút cũng nghẽn.
  const coWebGL = () => {
    try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
      let ten = String(g.getParameter(g.RENDERER)); const x = /^WebKit/.test(ten) && g.getExtension('WEBGL_debug_renderer_info'); if (x) ten = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
      const bo = g.getExtension('WEBGL_lose_context'); if (bo) bo.loseContext(); return !/swiftshader|basic render|llvmpipe|softpipe|software/i.test(ten);
    } catch (e) { return false; }
  };
  let canh = null;

  /* Chuyển cảnh với bàn tròn: cách làm ghi ở đầu ../chung/chuyen-canh.js */
  const CC = window.ChuyenCanh, ve = $('ve-ban-tron'); let baoSan = () => {}, baoHong = () => {};
  const hua = new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }); hua.catch(() => { /* bộ chuyển cảnh tự lo */ });
  const den = CC ? CC.den({ sanSang: hua, nguoi: () => canh.dangNguoi(), tieuDiem: () => $('loi-moi') }) : null;
  const dungAnhTinh = () => { T.co3D(false, true); const i = $('anh-cho').querySelector('img'); (i.decode ? i.decode() : Promise.resolve()).then(() => baoHong(), () => baoHong()); };
  if (CC) for (const n of [ve, $('ve-cuoi')]) if (n) n.addEventListener('click', e => {
    if (!CC.bamThuong(e)) return; e.preventDefault(); try { window.GiongDoc && window.GiongDoc.dung(); } catch (x) { /* chưa có giọng đọc */ }
    const g = CC.tuTheGan(), o = cv.getBoundingClientRect(), co = window.canh && cv.classList.contains('xong') && o.height > innerHeight * .8 && o.top > -innerHeight * .25 && o.top < innerHeight * .3, c = canh;   // cuộn xuống xa thì không còn thấy bà: chỉ mờ qua thôi
    document.documentElement.dataset.roi = ''; const lai = () => { delete document.documentElement.dataset.roi; datKhung(false); if (c) c.luiRa(); };
    CC.di(ve.href, co ? { mon: 'nhan-tuong', phim: !e.detail, thay: g, tam: g.tam, cho: c.tienSat({ ...g, cx: g.cx - o.left, cy: g.cy - o.top }), nguoi: () => c.dangNguoi(), chup: () => { c.veNgay(); return cv; }, hoan: lai, nhaBoNho: true } : { mon: 'nhan-tuong', phim: !e.detail, hoan: lai });
  });

  if (!coWebGL() || /[?&]khong3d/.test(location.search)) { dungAnhTinh(); return; }
  try { canh = window.taoCanh({ canvas: cv, giam, nhe: window.Khung.nhe }); } catch (e) { console.warn('Không dựng được cảnh 3D, dùng hình vẽ.', e); dungAnhTinh(); return; }
  canh.denSan();

  /* ---------- khung hình ---------- */
  let W = 0, H = 0, trangCu = 'cho', henQuay = 0, gocXem = 0, dangKeo = false;
  const gocCua = () => S.trang === 'xong' ? (S.nghieng ? S.bo === 'ca' ? 62 : TN.gocNghieng(S.bo) : epThang ? 0 : S.bo === 'ca' ? 14 : TN.canNghieng(S.chon[S.bo]) ? TN.gocNghieng(S.bo) * .72 : 0) : S.nghieng ? TN.gocNghieng(S.bo || 'mui') : 0;
  function datKhung(ngay, dai) {
    const k = window.Khung.tinh(); if (k.w !== W || k.h !== H) { W = k.w; H = k.h; canh.kichThuoc(W, H); if (ngay === undefined) ngay = true; } canh.boTri(k.hep);
    const m = { ...k.may }; if (m.S0) { [m.px, m.py, m.pz] = canh.diemMat(m.y); m.S = m.S0 / canh.KD; delete m.S0; delete m.y; }
    const g = henQuay ? gocXem : gocCua(); if (k.may.S0) m.cx -= k.may.S0 * (S.bo === 'tai' ? k.hep ? -.20 : -.02 : S.bo === 'tran' && !k.hep ? .14 : .40) * Math.sin(g * Math.PI / 180);   // quay nghiêng thì mũi đưa hẳn sang một bên: dời khung theo cho nét ấy ở giữa
    T.baoHuong(Math.abs(g) > 20); canh.khung(m, !!ngay, dai); if (S.trang === 'cho') canh.xoayNghi(); else if (!dangKeo) canh.xoay(g);
  }
  let epThang = false;
  const NGU = { mat_nham: 1, khoe_mieng: .34 };   // lúc chưa ai nặn: tượng còn nhắm mắt mỉm cười, khách bắt đầu soi thì mở mắt
  const nap = () => { const t = S.trang; canh.nan(t === 'xong' ? T.thanhKetQua() : t === 'nan' ? T.thanhLucChon() : NGU, true); canh.nung(t === 'xong'); };
  addEventListener('doi-trang', () => {
    clearTimeout(henQuay); henQuay = 0; dangKeo = false; epThang = false; const t = S.trang; if (t === 'nan' && trangCu !== 'nan') { canh.nung(false); canh.nan(T.thanhLucChon(), false, trangCu === 'cho' ? 1.5 : .9); }
    else if (t === 'cho' && trangCu !== 'cho') { canh.nung(false); canh.nan(NGU, false, 1.2); }
    datKhung(false, t === 'nan' && trangCu === 'cho' ? 1.7 : t === 'xong' && trangCu === 'xong' ? .9 : 1.2); trangCu = t; vachDi();
  });
  addEventListener('doi-huong', () => { clearTimeout(henQuay); henQuay = 0; epThang = !S.nghieng; datKhung(false, .9); vachDi(); });
  addEventListener('nan-net', e => {
    canh.nung(false); canh.nan(T.thanhLucChon(), false, .8); clearTimeout(henQuay); henQuay = 0; if (S.trang !== 'nan') return;
    if (TN.canNghieng(e.detail.id) && !S.nghieng && !giam) { gocXem = TN.gocNghieng(e.detail.bo); henQuay = setTimeout(() => { henQuay = 0; datKhung(false, .9); }, 2300); datKhung(false, .9); }   // nét này nhìn nghiêng mới rõ: bàn xoay đưa sang rồi trả về
    else datKhung(false, .9);
  });
  // vuốt liền một lượt cho nét hiền lại, rồi đốt lò
  canh.chuyenLo = async thanh => { canh.nung(false); canh.xoay(0); canh.nan(thanh, false, 1.5); await new Promise(ok => setTimeout(ok, giam ? 0 : 1300)); await canh.dotLo(4.4); };

  const doi = new ResizeObserver(() => datKhung()); doi.observe(dinh); doi.observe($('phieu')); doi.observe($('bang-chon')); addEventListener('resize', () => datKhung()); document.fonts && document.fonts.ready.then(() => datKhung(S.trang === 'cho')); datKhung(true);

  /* ---------- kéo để xoay bàn, bà nhìn theo con trỏ ---------- */
  let x0 = 0, id = null;
  dinh.addEventListener('pointerdown', e => { if (S.trang === 'cho' || S.trang === 'lo' || e.target !== cv || e.button) return; id = e.pointerId; x0 = e.clientX; });
  addEventListener('pointermove', e => {
    if (id === e.pointerId) { const d = e.clientX - x0; if (!dangKeo && Math.abs(d) < 6) return; if (!dangKeo) { dangKeo = true; clearTimeout(henQuay); henQuay = 0; cv.setPointerCapture && cv.setPointerCapture(id); cv.style.cursor = 'grabbing'; } canh.keo((e.clientX - x0) * .008); x0 = e.clientX; vachDi(); return; }
    if (e.pointerType === 'mouse' && S.trang === 'cho') { const r = cv.getBoundingClientRect(); canh.nhin((e.clientX - r.left - canh.K.cx) / (W * .42), (e.clientY - r.top - (canh.K.cy - canh.K.S * .6)) / (H * .55)); }
  }, { passive: true });
  const tha = e => { if (id !== e.pointerId) return; id = null; cv.style.cursor = ''; if (dangKeo) { dangKeo = false; canh.thaKeo(); } }; addEventListener('pointerup', tha); addEventListener('pointercancel', tha);

  /* ---------- hai vạch chia ba phần khuôn mặt ---------- */
  const vach = $('vach'); let idVach = 0;
  function vachDi() { if (!idVach) idVach = requestAnimationFrame(veVach); }
  function veVach() {
    idVach = 0; const hien = S.bo === 'tam-dinh' && (S.trang === 'nan' || S.trang === 'xong') && cv.classList.contains('xong') && Math.abs(canh.goc()) < 8; vach.hidden = !hien; if (!hien) return;
    const v = S.trang === 'xong' ? T.thanhKetQua() : T.thanhLucChon(), y = window.NetVe.vachDinh(v), p = y.map(t => canh.diem(0, t, .42)), a = canh.diem(-.62, 0, 0), b = canh.diem(.62, 0, 0);
    [...vach.querySelectorAll('i')].forEach((e, i) => { e.style.transform = `translate(${a[0].toFixed(1)}px, ${p[i][1].toFixed(1)}px)`; e.style.width = (b[0] - a[0]).toFixed(1) + 'px'; }); [...vach.querySelectorAll('span')].forEach((e, i) => { e.style.transform = `translate(${(b[0] + 8).toFixed(1)}px, ${((p[i][1] + p[i + 1][1]) / 2 - 14).toFixed(1)}px)`; });
    idVach = requestAnimationFrame(veVach);
  }

  new IntersectionObserver(ds => canh.hien(ds[0].isIntersecting)).observe(cv);
  // Đổi qua lại giữa ảnh tĩnh và cảnh 3D. Ảnh bị cất thì lời tả của nó sang canvas, để trình đọc màn hình lúc nào cũng có đúng một lời tả.
  const anhCho = $('anh-cho'), TA = window.NoiDung.TRANG.moTaAnh;
  function hien3D(b) {
    cv.classList.toggle('xong', b); T.co3D(b, true);
    if (b) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', TA); cv.removeAttribute('aria-hidden'); anhCho.setAttribute('aria-hidden', 'true'); } else { cv.removeAttribute('role'); cv.removeAttribute('aria-label'); cv.setAttribute('aria-hidden', 'true'); anhCho.removeAttribute('aria-hidden'); }
  }
  canh.khiMat = () => hien3D(false); canh.khiLai = () => { nap(); hien3D(true); };
  canh.khiDuoi = () => { hien3D(false); window.canh = null; canh.thoi(); console.warn('Máy vẽ 3D quá chậm, chuyển sang hình vẽ.'); };
  canh.sanSang.then(() => {
    nap(); datKhung(true); const noi = den && den.thay && den.con && S.trang === 'cho'; if (noi) canh.datSat(den.thay);
    hien3D(true); window.canh = canh; document.documentElement.dataset.canh = 'xong'; baoSan(); if (noi) den.batDau.then(() => canh.luiRa());
  }).catch(e => { console.warn('Không dựng được cảnh 3D, dùng hình vẽ.', e); dungAnhTinh(); });
})();
