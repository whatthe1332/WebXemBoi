/* Sảnh bàn tròn: phần chữ, nút, bàn phím, vuốt tay. Nạp nối tiếp: chữ có trước, rồi gian nhà, rồi từng người, đủ người thì vặn đèn.
   Không có WebGL thì tệp này không làm gì: trang là ảnh tĩnh và danh sách năm môn, đọc và bấm được như thường. */
(function () {
  'use strict';
  const goc = document.documentElement, $ = id => document.getElementById(id);
  /* ---------- chuyển cảnh sang phòng riêng của từng thầy: cách làm ghi ở đầu ../chung/chuyen-canh.js ---------- */
  const CC = window.ChuyenCanh; let baoSan = () => {}, baoHong = () => {};
  const den = CC ? CC.den({ sanSang: new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }), nguoi: () => sanh.dangNguoi(Math.max(0, TEN.indexOf(den.mon))), tieuDiem: () => den.phim && nut[TEN.indexOf(den.mon)] }) : null;
  $('giay').addEventListener('click', e => { const a = e.target.closest('a.nut'); if (!a || !CC || !CC.bamThuong(e)) return; e.preventDefault(); sangPhong(a, !e.detail); });
  let sangPhong = (a, phim) => CC.di(a.href, { mon: a.closest('article').dataset.mon, phim });   // chưa có cảnh 3D: mờ qua
  if (!goc.classList.contains('ba-chieu')) { baoHong(); return; }

  const sanhEl = $('sanh'), cv = $('khung-canh'), day = $('day'), giay = $('giay'), baoTin = $('bao-tin'), veBan = $('ve-ban'), choDen = $('cho-den');
  const nut = [...$('nam-mon').querySelectorAll('button')], TEN = nut.map(b => b.dataset.mon), moTa = TEN.map(t => $('mt-' + t)), SO = TEN.indexOf('so');
  const NGUOI = moTa.map(m => m.querySelector('.nguoi').textContent), MON = moTa.map(m => m.querySelector('h2').textContent);
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches, mDoc = matchMedia('(max-aspect-ratio: 23/20)');
  const nhe = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  // Thần số học là môn chính: thầy Số ngồi giữa, vào trang là tờ giấy nói về thầy ngay, chuột rời bàn thì trở về thầy. macDinh: đang ở thế ấy, chưa ai chỉ vào thầy nào
  let sanh = null, doc = mDoc.matches, chon = null, hienTai = SO, macDinh = true, thay = false, xongDen = false;   // thay: cảnh đã hiện, dù đèn còn tối

  /* ---------- chữ ---------- */
  function hienChu() {
    const i = chon !== null ? chon : hienTai; if (!moTa[i].classList.contains('dang')) giay.scrollTop = 0;   // thầy khác thì đọc lại từ đầu tờ giấy
    moTa.forEach((m, k) => m.classList.toggle('dang', k === i));
    nut.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    sanhEl.dataset.cheDo = chon === null ? 'ban' : 'chon'; veBan.hidden = chon === null;
  }

  /* ---------- đổi cảnh ----------
     chon và hienTai là gốc, cảnh luôn làm theo: đổi chữ xong thì gọi doiCanh(), bấm nhanh hay bấm lúc cảnh chưa nạp cũng không lệch nhau được.
     Người dùng chọn giảm chuyển động thì cảnh mờ đi, đổi, rồi hiện lại. */
  let hen = 0;
  function dongBo() {
    if (!sanh) return; const i = chon !== null ? chon : hienTai;
    if (doc && ((sanh.tt.phaDich % 5) + 5) % 5 !== i) sanh.xoay(i, !thay); sanh.chon(chon); sanh.re(i, macDinh && !doc && chon === null); datKhung();
  }
  function doiCanh() {
    if (!sanh || hen) return; if (!giam || !xongDen) { dongBo(); return; }
    cv.classList.add('nhanh'); cv.classList.remove('mo'); hen = setTimeout(() => { hen = 0; if (!sanh) return; dongBo(); sanh.nhayToi(); requestAnimationFrame(() => requestAnimationFrame(() => { if (!hen) cv.classList.add('mo'); })); }, 210);
  }
  function re(i, md = false) {                                            // ngó tới một thầy, chưa ngồi
    if (chon !== null || doc || i === hienTai && md === macDinh) return; macDinh = md; hienTai = i; hienChu(); if (sanh) sanh.re(i, md);
  }
  function xoay(i) {                                          // màn dọc: xoay bàn sang thầy khác
    i = (i + 5) % 5; if (chon !== null) { ngoi(i); return; } if (i === hienTai) return; hienTai = i; hienChu(); doiCanh();
    baoTin.textContent = `${MON[i]}, ${NGUOI[i]}.`;
  }
  let dangLui = false;                                        // đã gọi history.back() mà trình duyệt chưa lùi xong
  function ngoi(i, tuLich) {                                  // ngồi lại gần một thầy; null là về bàn
    if (i === chon) return; const cu = chon; chon = i; macDinh = i === null; if (i !== null) hienTai = i; else if (!doc) hienTai = SO; hienChu(); doiCanh();
    if (!tuLich && !dangLui) { const u = location.pathname + location.search + (i === null ? '' : '#' + TEN[i]); try { if (i === null) { if (history.state && history.state.tuBan) { dangLui = true; history.back(); } else history.replaceState(null, '', u); } else if (cu === null) history.pushState({ tuBan: true }, '', u); else history.replaceState(history.state, '', u); } catch (e) { /* mở bằng file:// có trình duyệt không cho đổi địa chỉ */ } }
    baoTin.textContent = i === null ? 'Đã quay lại bàn.' : `Đang ngồi trước ${NGUOI[i]}, ${MON[i]}.`;
  }
  const tuDiaChi = () => { const i = TEN.indexOf(location.hash.slice(1)); return i < 0 ? null : i; };
  addEventListener('popstate', () => {
    if (!dangLui) { ngoi(tuDiaChi(), true); return; }
    dangLui = false; if (chon !== null) try { history.pushState({ tuBan: true }, '', '#' + TEN[chon]); } catch (e) { /* như trên */ }   // về bàn rồi chọn ngay thầy khác: ghi lại địa chỉ cho thầy mới
  });

  sangPhong = (a, phim) => {
    const mon = a.closest('article').dataset.mon, i = TEN.indexOf(mon); if (!sanh || !xongDen) { CC.di(a.href, { mon, phim }); return; }
    const g = CC.tuTheGan(), s = sanh; CC.di(a.href, { mon, phim, thay: g, tam: g.tam, cho: s.tienSat(i, g), nguoi: () => s.dangNguoi(i), chup: () => s.khungCuoi(), hoan: tin => {   // khách quay lại trang này, hoặc không đi được
      if (tin.tu) veLai(i, tin.phim); else s.luiRa(); } });
  };
  function veLai(i, phim) {                                   // từ phòng riêng về: lùi ra tới cả bàn
    chon = null; macDinh = true; hienTai = doc ? i : SO; sanh.chon(null); sanh.re(hienTai, !doc); hienChu(); datKhung(); sanh.luiRa(); baoTin.textContent = 'Đã quay lại bàn.'; if (phim) nut[i].focus({ preventScroll: true });
    gonDiaChi();
  }
  function gonDiaChi() { try { if (history.state && history.state.tuBan) history.back(); else history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* mở bằng file:// có trình duyệt không cho đổi địa chỉ */ } }
  // Từ phòng riêng trở về: sanh.js hỏi trước khi vặn đèn. Còn khung cũ đang phủ thì bắt đầu ngay ở chỗ ngồi sát thầy ấy, đèn sáng sẵn, rồi lùi ra; lối khác thì vặn đèn như thường.
  cv.addEventListener('thap-den', e => {
    const i = den ? TEN.indexOf(den.mon) : -1; if (i < 0 || chon !== null) { baoSan(); return; }
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (x) { /* như trên */ }
    if (!den.thay || !den.con) { gonDiaChi(); baoSan(); return; }
    e.preventDefault(); if (sanh.khiThap) sanh.khiThap(); sanh.datSat(i, den.thay); baoSan(); e.detail.xong = den.batDau.then(() => { if (sanh) veLai(i, false); return den.xong; });
  });
  if (den && doc && TEN.includes(den.mon)) hienTai = TEN.indexOf(den.mon);   // màn dọc: bàn vẫn quay về phía thầy vừa ngồi cùng
  addEventListener('phong-xong', () => document.fonts.load('700 60px Lemonada', 'Mời ngồi, bạn muốn xem gì?').then(() => sanh && sanh.veLaiDen()).catch(() => {}));   // phông tới muộn (../chung/chuyen-canh.js báo) thì viết lại chữ trên đèn
  if (den && den.con) new MutationObserver((_, o) => { if (!goc.classList.contains('ba-chieu')) { o.disconnect(); baoHong(); } }).observe(goc, { attributes: true, attributeFilter: ['class'] });   // phải về ảnh tĩnh thì mở màn luôn

  /* ---------- nút và bàn phím ---------- */
  let bangPhim = false; addEventListener('keydown', () => { bangPhim = true; }, true); addEventListener('pointerdown', () => { bangPhim = false; }, true);   // Firefox báo Enter trên liên kết y như bấm chuột, nên phải tự nhớ
  const duaTieuDiem = i => setTimeout(() => (moTa[i].querySelector('a.nut') || veBan).focus({ preventScroll: true }), giam ? 260 : 60);   // bấm bằng bàn phím thì đưa tiêu điểm tới nút vừa hiện
  nut.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') re(i); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { if (doc && chon === null) xoay(i); else re(i); } });
    b.addEventListener('click', e => {
      if (doc && i !== hienTai) { xoay(i); return; }
      ngoi(i); if (bangPhim || !e.detail) duaTieuDiem(i);
    });
  });
  $('truoc').addEventListener('click', () => xoay(hienTai - 1)); $('sau').addEventListener('click', () => xoay(hienTai + 1));
  veBan.addEventListener('click', () => { const i = chon; ngoi(null); if (i !== null) nut[i].focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return; }   // giữ phím lâu: chỉ tính một lần bấm, kẻo nút vừa hiện bị bấm luôn
    if (e.key === 'Escape' && chon !== null) { const i = chon; ngoi(null); nut[i].focus(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const d = e.key === 'ArrowLeft' ? -1 : 1, i = (hienTai + d + 5) % 5; e.preventDefault(); if (chon !== null) ngoi(i); else if (doc) xoay(i); nut[i].focus(); if (chon === null && !doc) re(i); }
  });

  /* ---------- chỉ, bấm và vuốt: vuốt ngang trên cảnh, trên tờ giấy hay trên khay đều sang thầy bên cạnh ---------- */
  let keo = null, vuaVuot = 0;                               // keo: ngón tay đang theo dõi, chỉ một ngón; ngón thứ hai thì bỏ qua
  const cho = e => { const o = cv.getBoundingClientRect(); return [e.clientX - o.left, e.clientY - o.top, o]; }, buong = () => { keo = null; if (sanh) sanh.keo(null); };
  sanhEl.addEventListener('pointerdown', e => {
    const canh = e.target === cv; if (e.button || !(canh || (day.contains(e.target) && e.pointerType !== 'mouse'))) return;
    if (keo) { if (!e.isPrimary) return; buong(); }
    keo = { id: e.pointerId, x: e.clientX, y: e.clientY, luc: e.timeStamp, canh, ngang: false }; if (canh) try { cv.setPointerCapture(e.pointerId); } catch (_) { /* con trỏ giả lập */ }
  });
  addEventListener('pointermove', e => {
    if (!keo || e.pointerId !== keo.id) return; const dx = e.clientX - keo.x, dy = e.clientY - keo.y;
    if (!keo.ngang && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) keo.ngang = true;
    if (keo.ngang && doc && !giam && sanh && thay) sanh.keo(-dx / (sanhEl.clientWidth * .62));
  });
  addEventListener('pointerup', e => {
    if (!keo || e.pointerId !== keo.id) return; const k = keo, dx = e.clientX - k.x, nhanh = Math.abs(dx) / Math.max(1, e.timeStamp - k.luc) > .45; buong();
    if (k.ngang) {
      vuaVuot = e.timeStamp; const buoc = dx < 0 ? 1 : -1; if (Math.abs(dx) <= 70 && !(nhanh && Math.abs(dx) > 24)) return;
      if (chon !== null) ngoi((chon + buoc + 5) % 5); else if (doc) xoay(hienTai + buoc); return;
    }
    if (!k.canh || !sanh || !thay || Math.hypot(dx, e.clientY - k.y) > 10) return; const [x, y] = cho(e), i = sanh.taiDiem(x, y); if (i === null) return; if (doc && chon === null && i !== hienTai) xoay(i); else ngoi(i);
  });
  addEventListener('pointercancel', e => { if (keo && e.pointerId === keo.id) buong(); });
  day.addEventListener('click', e => { if (e.timeStamp - vuaVuot < 60) { e.preventDefault(); e.stopPropagation(); } }, true);   // vừa vuốt xong thì không tính là bấm nút
  cv.addEventListener('pointermove', e => {
    if (!sanh || !thay || e.pointerType !== 'mouse') return; const [x, y, o] = cho(e); sanh.nhinTheo(x / o.width * 2 - 1, y / o.height * 2 - 1); if (keo && keo.ngang) return;
    const i = sanh.taiDiem(x, y); cv.style.cursor = i === null || i === chon ? '' : 'pointer'; if (i !== null && chon === null) re(i);
  });
  sanhEl.addEventListener('pointerleave', () => { if (sanh) sanh.nhinTheo(0, 0); if (!doc && chon === null) re(SO, true); });

  /* ---------- chừa chỗ cho tờ giấy ---------- */
  function datKhung() {
    if (!sanh || hen) return; const o = sanhEl.getBoundingClientRect(), W = Math.round(o.width), H = Math.round(o.height), ben = day.offsetHeight > H * .8;   // offsetTop, offsetLeft: chỗ tờ giấy sẽ nằm, đúng cả khi nó còn đang trượt vào lúc chuyển cảnh
    sanh.khung({ W, H, tren: 6, duoi: ben ? 0 : Math.max(0, H - day.offsetTop - 10), trai: 0, phai: ben ? W - day.offsetLeft : 0, doc });
  }
  mDoc.addEventListener('change', () => { doc = mDoc.matches; if (chon === null) macDinh = true; if (!doc && chon === null) hienTai = SO; buong(); hienChu(); datKhung(); dongBo(); });
  new ResizeObserver(datKhung).observe(sanhEl); new ResizeObserver(datKhung).observe(day);

  /* ---------- nạp nối tiếp ---------- */
  hienChu(); const treo = setTimeout(() => { choDen.hidden = false; }, 700);
  const nap = (src, luc) => new Promise((ok, hong) => { const s = document.createElement('script'); s.src = src; s.async = true; if (luc) s.fetchPriority = luc; s.onload = ok; s.onerror = () => hong(new Error('Không nạp được ' + src)); document.head.append(s); });
  const veTinh = () => { clearTimeout(treo); choDen.hidden = true; goc.classList.remove('ba-chieu'); if (sanh) { sanh.thoi(); sanh = null; window.sanh = null; } };
  (async () => {
    await Promise.all([nap('../thu-vien/three-0.180.js', 'high'), nap('tranh-sanh.js')]); await nap('sanh.js');
    sanh = window.sanh = window.taoSanh({ canvas: cv, giam, nhe }); datKhung(); dongBo(); sanh.nhayToi();   // khách có thể đã chọn thầy trong lúc chờ nạp
    let choLai = 0; sanh.khiMat = () => { cv.classList.remove('mo'); clearTimeout(choLai); choLai = setTimeout(veTinh, 5000); }; sanh.khiLai = () => { clearTimeout(choLai); cv.classList.add('mo'); };   // mất khung vẽ quá 5 giây thì về ảnh tĩnh
    sanh.khiDuoi = () => { console.warn('Máy vẽ 3D quá chậm, trở về ảnh tĩnh.'); veTinh(); };
    if (document.fonts) document.fonts.load('700 60px Lemonada', 'Mời ngồi, bạn muốn xem gì?').then(() => sanh && sanh.veLaiDen()).catch(() => {});
    // từng người vào chỗ; tệp nào thiếu thì tượng gỗ thế chỗ. Người khách đang chờ gặp được nạp trước, vào chỗ rồi thì thắp đèn, chờ những người kia thêm nhiều nhất 1,5 giây; ai tới muộn thì hiện dần
    const napNguoi = i => nap(`nguoi/${TEN[i]}-nhe.js`).then(() => { if (sanh && !sanh.themNguoi(TEN[i])) throw new Error('thiếu ' + TEN[i]); }).catch(e => { console.warn(e.message); if (sanh) sanh.themNom(TEN[i]); });
    const nghi = ms => new Promise(ok => setTimeout(ok, ms)), dau = chon ?? tuDiaChi() ?? (doc ? hienTai : SO), truoc = napNguoi(dau), sau = [...TEN.keys()].filter(i => i !== dau).map(i => truoc.then(() => napNguoi(i)));
    await sanh.sanSang(); if (!sanh) return; cv.classList.add('mo'); thay = true; sanh.khiThap = () => { clearTimeout(treo); choDen.hidden = true; };
    await Promise.race([Promise.all([truoc, ...sau]), truoc.then(() => nghi(1500)), nghi(7000)]);
    if (!sanh) return; datKhung(); const den = sanh.thapDen(); xongDen = true; await den; if (!sanh) return; goc.dataset.canh = 'xong'; if (chon === null) ngoi(tuDiaChi(), true);
  })().catch(e => { console.warn('Không dựng được cảnh 3D, dùng ảnh tĩnh.', e); veTinh(); });
})();
