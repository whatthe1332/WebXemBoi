/* Phần chữ của trang Tử Vi: tờ khai, lá số phẳng, lời đọc, nguồn. Lời nằm cả ở noi-dung.js, phép tính ở tinh.js, buổi xem ở kich-ban.js, phần hỏi thêm ở doc.js; tệp này chỉ bày ra.
   Ngày giờ sinh chỉ nằm trong biến của trang: không lưu, không lên thanh địa chỉ, không gửi đi đâu. */
(function () {
  'use strict';
  const ND = window.NoiDung, T = window.Tinh, D = window.Doc, HS = window.HinhSao, KB = window.KichBan, B = ND.BAC, $ = id => document.getElementById(id);
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches, san = $('san-khau'), phieu = $('bieu-mau'), lg = $('loi-giai');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), hoa = t => t.charAt(0).toUpperCase() + t.slice(1), thuong = t => t.charAt(0).toLowerCase() + t.slice(1);
  const homNay = () => { const d = new Date(); return { ngay: d.getDate(), thang: d.getMonth() + 1, nam: d.getFullYear() }; };
  const KHUNG = ND.GIO_SINH.khung, KN = ND.GIO_SINH.khongNho, gioCua = k => Number(k.tu.slice(0, 2)), denCua = k => (Number(k.den.slice(0, 2)) + 1), khoangGio = k => `${gioCua(k)} – ${denCua(k)} giờ`;
  const canChiNam = n => T.CAN[(n + 6) % 10] + ' ' + T.CHI[(n + 8) % 12], ngayAm = am => `ngày ${am.ngay} tháng ${am.thang}${am.nhuan ? ' nhuận' : ''} năm ${canChiNam(am.nam)}`;
  const nghe = (khu, nhan = 'Nghe từ đây') => `<div class="cho-nghe" data-khu="${khu}" data-nhan="${esc(nhan)}"></div>`;

  /* ═════ 1. MẢNH LỜI ═════ */
  // Mỗi chuỗi đọc là một thẻ mang data-doc. loi(món): đọc hết. loiIn(món): chỉ in. loiMot(món): câu nào đã có trong lượt đọc liền này rồi thì chỉ in, để không ai nghe hai lần.
  const NHAN_DAN = ND.MUC_TIN.tuViet.ten, loi = d => ND.cau(d).map(c => `<span data-doc>${esc(c)}</span>`).join(' '), loiIn = d => ND.cau(d).map(esc).join(' ');
  let daCo = new Set(); const loiMot = d => ND.cau(d).map(c => { const co = daCo.has(c); daCo.add(c); return co ? esc(c) : `<span data-doc>${esc(c)}</span>`; }).join(' ');
  /** Lời của một ô: câu vào chuyện, câu mượn sao nếu ô trống, rồi từng sao. Tên sao là nhãn in cho mắt. */
  function oNoi(x, noi) {
    return (x.mo ? `<p>${noi(x.mo)}</p>` : '') + (x.daNoi ? `<p class="nhac-lai"><span data-doc data-doc-nhac>${esc(ND.cau(x.daNoi)[0])}</span></p>` : '') + (x.muon ? `<p class="nho">${noi(B.chung.saoMuon)}</p>` : '') + x.ds.map(s => { const vd = x.o === 'Quan Lộc' && ND.SAO[s.ten].viDu; return (x.ds.length > 1 ? `<p class="cua-sao">${esc(s.ten)}</p>` : '') + `<p>${noi(s.loi)}</p>` + (vd ? `<p class="vi-du"><b>Thầy thêm ví dụ</b> <span>${esc(vd.loi)}</span></p>` : ''); }).join('');
  }
  const nguonO = x => [...x.ds.map(s => s.loi), ...(x.muon ? [B.chung.saoMuon] : [])];

  /* Giọng đọc: trước khi đổi sang chỗ khác thì thầy ngừng đã. Khách đang nghe bằng tiếng mà bấm sang ô khác thì thầy nói tiếp ở chỗ mới; khách đã bấm tắt, bấm nghỉ hay đổi người thì thầy im cho tới khi khách tự bấm nghe lại. */
  let daNghe = false; const imLang = () => { try { window.GiongDoc && window.GiongDoc.dung(); } catch (e) { /* không có giọng đọc thì thôi */ } };
  document.addEventListener('click', e => { const n = e.target.closest && e.target.closest('.gd-nut, .gd-choi, .gd-tat'); if (!n) return; const t = document.querySelector('.gd-thanh'), dang = n.classList.contains('gd-nut') ? n.dataset.tt : t && t.dataset.tt; daNghe = !n.classList.contains('gd-tat') && dang !== 'doc'; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.closest && e.target.closest('.gd-thanh')) daNghe = false; }, true);
  function noiTiep(khu) { if (!daNghe) return; try { const n = window.GiongDoc && window.GiongDoc.nut(khu); if (n) n.click(); } catch (e) { /* khách đọc bằng mắt */ } }

  /** Phần "lấy từ đâu" của một nhóm mảnh lời: câu nào, mức tin, chữ Hán gốc, sách và đường dẫn mở được. */
  const nguonHTML = () => '';   // chủ trang dặn 26/12/2026: thầy bói không kể mình đọc sách nào, nên trang không in nguồn. Nguồn từng câu vẫn nằm trong nguon/
  const mucHTML = m => ND.MUC_TIN[m] ? `<span class="muc muc-${m}">${esc(ND.MUC_TIN[m].ten)}</span>` : '';
  const lienKet = n => { const t = esc(n.sach.replace(/ \([^)]*\)$/, '')) + (n.chuong ? ', ' + esc(n.chuong) : ''); return n.duongDan ? `<a href="${esc(n.duongDan)}" target="_blank" rel="noopener">${t}</a>` : t; };

  /* ═════ 2. TỜ KHAI ═════ */
  const chip = (ten, gt, chu, them = '') => `<label class="chip${them}"><input type="radio" autocomplete="off" name="${ten}" value="${gt}"><span>${chu}</span></label>`;
  phieu.innerHTML = `<div class="to-giay to-khai">
    <p class="chao">${loi(B.chung.chao)}</p>
    <div class="o-nhap"><label for="ngay-sinh">Ngày sinh dương lịch</label><input id="ngay-sinh" type="text" inputmode="numeric" autocomplete="off" placeholder="ngày/tháng/năm" maxlength="24" aria-describedby="am-lich loi-ngay"><p class="am-lich" id="am-lich" role="status"></p><p class="loi" id="loi-ngay" role="alert"></p></div>
    <fieldset class="o-gio" aria-describedby="goi-gio loi-gio"><legend>Giờ sinh, theo đồng hồ</legend>
      <div class="luoi-gio">${KHUNG.map(k => chip('gio', k.ma, `<b>${khoangGio(k)}</b> <i>${esc(k.chi)}</i>`)).join('')}${chip('gio', 'khong', '<b>Không nhớ giờ</b>', ' rong')}</div>
      <p class="goi" id="goi-gio" role="status"></p><p class="loi" id="loi-gio" role="alert"></p>
      <div class="khong-nho" id="khong-nho" hidden><p>${loi(B.chung.khongNhoGio)}</p><p>${loi(B.chung.timLaiGio)}</p><fieldset class="o-buoi" aria-describedby="loi-buoi"><legend>${loi(B.chung.xemThu)}</legend><div class="hang-chip">${KN.buoi.map((b, i) => chip('buoi', i, esc(b.ten))).join('')}</div><p class="loi" id="loi-buoi" role="alert"></p></fieldset><p>${loi(B.chung.sangThaySo)} <a class="lien" href="../mau-5-thay-boi-la-bai/index.html">${esc(KN.nutSangSo)}</a></p></div></fieldset>
    <fieldset class="o-mien" id="o-mien" hidden><legend id="mien-hoi"></legend><p class="goi" id="mien-vi"></p><div class="hang-chip" id="mien-chon"></div><p class="loi" id="loi-mien" role="alert"></p></fieldset>
    <fieldset class="o-mien" id="o-nua" hidden><legend>Lúc ấy đồng hồ chỉ mấy giờ?</legend><div class="hang-chip" id="nua-chon"></div></fieldset>
    <fieldset class="o-gioi"><legend>Nam hay nữ</legend><div class="hang-chip">${chip('gioi', 'nam', 'Nam')}${chip('gioi', 'nu', 'Nữ')}${chip('gioi', '', 'Để trống')}</div></fieldset>
    <div class="nut-hang"><button class="nut" id="nut-lap" type="submit">Lập lá số</button><button class="nut-chu" id="xem-mau" type="button">Xem thử lá số mẫu</button></div>
    <details class="vi-sao"><summary>Vì sao thầy hỏi mấy điều này?</summary><p>${loi(B.chung.xinGio)}</p><p>${loi(B.chung.xinNamNu)}</p></details>
    <p class="rieng">${esc(ND.CAU.rieng.loi)}</p>${nghe('bieu-mau', 'Nghe thầy chào')}</div>`;
  const oNgay = $('ngay-sinh'), chon = t => { const x = phieu.querySelector(`input[name=${t}]:checked`); return x ? x.value : null; };
  phieu.querySelector('input[name=gioi][value=""]').checked = true;

  function docNgay() {
    // nhận cả "22-8-1986", "22081986", "22 tháng 8 năm 1986" và lối viết của máy "1986-08-22"
    const s = oNgay.value.trim(), so = s.match(/\d+/g) || [], [a, b, c] = so.length === 1 && so[0].length === 8 ? [so[0].slice(0, 2), so[0].slice(2, 4), so[0].slice(4)] : so.length === 3 ? so : [];
    if (!c) return {}; if (a.length === 4 && b.length < 3 && c.length < 3) return { ngay: +c, thang: +b, nam: +a }; return a.length < 3 && b.length < 3 && c.length === 4 ? { ngay: +a, thang: +b, nam: +c } : {};
  }
  oNgay.addEventListener('input', e => {
    // bàn phím số trên điện thoại không có dấu gạch chéo: gõ đủ hai số thì tự thêm
    if (e.inputType && e.inputType.startsWith('insert') && oNgay.selectionStart === oNgay.value.length) { const s = /[^\d\s\/.\-]/.test(oNgay.value) ? oNgay.value : oNgay.value.replace(/[.\-\s]+/g, '/').replace(/\/{2,}/g, '/').replace(/^\//, ''); oNgay.value = /^\d{2}$/.test(s) || /^\d{1,2}\/\d{2}$/.test(s) ? s + '/' : s; }
    capPhieu(); if ($('loi-ngay').textContent && !T.saiNgay(docNgay(), homNay())) baoLoi('ngay', '');
  });
  let mienKieu = null;
  function capPhieu() {
    const v = docNgay(), dung = !T.saiNgay(v, homNay()), k = dung ? T.hoiMien(v) : null, g = chon('gio'), kh = KHUNG.find(x => x.ma === g);
    if (k !== mienKieu) {
      mienKieu = k; $('o-mien').hidden = !k; const cu = chon('mien'); if (k) {
        const H = B.chung.hoiMien.cau; $('mien-hoi').innerHTML = k === 'lich' ? 'Bạn sinh ở miền nào?' : loi(H[0]); $('mien-vi').innerHTML = (k === 'lich' ? loi(H[1]) + ' ' : '') + 'Từ vĩ tuyến 17, chỗ Quảng Trị, trở vào là miền Nam.';
        $('mien-chon').innerHTML = k === 'lich' ? chip('mien', 'bac', 'Miền Bắc') + chip('mien', 'nam', 'Miền Nam') : chip('mien', 'nam', 'Có') + chip('mien', 'bac', 'Không'); if (cu) $('mien-chon').querySelector(`[value=${cu}]`).checked = true;
      } else $('mien-chon').innerHTML = $('mien-hoi').innerHTML = $('mien-vi').innerHTML = '';
    }
    const mien = chon('mien'); $('am-lich').innerHTML = dung && (k !== 'lich' || mien) ? `Âm lịch: <b>${ngayAm(T.duongSangAm(T.jdn(v.nam, v.thang, v.ngay), v.nam, 'vn', mien || 'bac'))}</b>` : '';
    // Đồng hồ miền Nam 1960 tới 1975 chạy sớm một tiếng: trừ đi thì chỉ nửa đầu khung mới đổi sang giờ khác, nên phải hỏi nửa nào
    const nua = dung && mien === 'nam' && kh && denCua(kh) - gioCua(kh) === 2 && T.trongKhoang(v, [[1960, 1, 1], [1975, 6, 12]]), khoa = nua ? kh.ma : '';
    if ($('o-nua').dataset.ma !== khoa) { $('o-nua').dataset.ma = khoa; $('o-nua').hidden = !nua; $('nua-chon').innerHTML = nua ? chip('nua', 0, `${gioCua(kh)} giờ mấy`) + chip('nua', 1, `${gioCua(kh) + 1} giờ mấy`) + chip('nua', '', 'Không rõ') : ''; if (nua) $('nua-chon').lastChild.firstChild.checked = true; }
    $('goi-gio').textContent = kh ? `${kh.ten}, ${kh.goiNho}.` : ''; $('khong-nho').hidden = g !== 'khong'; $('nut-lap').textContent = g === 'khong' ? KN.nutXemThu : 'Lập lá số';
  }
  // năm viết hai số thì chỉ hiểu giúp khi không thể nhầm: "66" là 1966, còn "15" thì phải hỏi lại
  const duNam = () => { const m = oNgay.value.trim().match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{2})$/); if (m && +m[3] > homNay().nam % 100) oNgay.value = `${m[1]}/${m[2]}/19${m[3]}`; };
  /* Rời ô ngày vì bấm sang nút khác thì tin "đổi ngày" tới giữa lúc nhấn và lúc nhả. Hiện dòng âm lịch hay dòng báo lỗi ngay lúc ấy sẽ đẩy nút tụt khỏi tay, cú bấm mất. Nên đợi nhả xong mới viết ra. */
  let nhan = false, sauNha = null; for (const t of ['pointerdown', 'mousedown']) addEventListener(t, () => { nhan = true; }, true);
  for (const t of ['pointerup', 'pointercancel', 'mouseup', 'dragend', 'contextmenu']) addEventListener(t, () => setTimeout(() => { nhan = false; if (sauNha) { const f = sauNha; sauNha = null; f(); } }), true);
  const xongNgay = () => { duNam(); const v = docNgay(); if (oNgay.value.trim()) baoLoi('ngay', LOI_NGAY[T.saiNgay(v, homNay())] || ''); capPhieu(); };
  phieu.addEventListener('change', e => { if (e.target === oNgay) { if (nhan) sauNha = xongNgay; else xongNgay(); return; } if (e.target.name === 'gio' || e.target.name === 'buoi') { baoLoi('gio', ''); baoLoi('buoi', ''); } if (e.target.name === 'mien') baoLoi('mien', ''); capPhieu(); });
  const LOI_NGAY = { thieu: 'Bạn viết đủ ngày, tháng và bốn số của năm, ví dụ 15/05/1990.', xaQua: 'Thầy chỉ đổi được ngày âm từ năm 1900 trở lại đây.', khongCo: 'Ngày này không có trong lịch, bạn xem lại giúp thầy.', chuaToi: 'Ngày này chưa tới, bạn xem lại năm sinh nhé.' };
  function baoLoi(cho, chu) { $('loi-' + cho).textContent = chu; if (cho === 'ngay') chu ? oNgay.setAttribute('aria-invalid', 'true') : oNgay.removeAttribute('aria-invalid'); }

  phieu.addEventListener('submit', e => {
    e.preventDefault(); duNam(); const v = docNgay(), sai = T.saiNgay(v, homNay()), g = chon('gio'), kh = KHUNG.find(x => x.ma === g), mien = chon('mien'), k = sai ? null : T.hoiMien(v); let dau = null;
    baoLoi('ngay', sai ? LOI_NGAY[sai] : ''); if (sai) dau = oNgay;
    baoLoi('gio', g ? '' : 'Bạn chọn khung giờ sinh giúp thầy. Không nhớ thì bấm ô cuối.'); if (!g && !dau) dau = phieu.querySelector('input[name=gio]');
    const thieuBuoi = g === 'khong' && chon('buoi') === null; baoLoi('buoi', thieuBuoi ? 'Bạn chọn một buổi để thầy mở vài lá xem thử.' : ''); if (thieuBuoi && !dau) dau = phieu.querySelector('input[name=buoi]');
    const thieuMien = k === 'lich' && !mien ? 'Bạn chọn miền giúp thầy, để đổi ngày âm cho đúng.' : ''; baoLoi('mien', thieuMien); if (thieuMien && !dau) dau = phieu.querySelector('input[name=mien]');
    if (dau) { dau.focus({ preventScroll: true }); dau.scrollIntoView({ block: 'center', behavior: giam ? 'auto' : 'smooth' }); return; }
    const chung = { ...v, gioi: chon('gioi') || '', mien: k === 'lich' ? mien : 'bac', mienNam: mien === 'nam' };
    if (g === 'khong') moLa({ kieu: 'thu', ds: KN.buoi[chon('buoi')].chi.map(c => { const x = KHUNG.find(y => y.chi === c); return { ten: `Giờ ${c}, ${khoangGio(x)}`, vao: { ...chung, gio: gioCua(x) } }; }) });
    else moLa({ kieu: 'that', vao: { ...chung, gio: gioCua(kh) + (chon('nua') === '1' ? 1 : 0) } });
  });
  $('xem-mau').addEventListener('click', () => moLa({ kieu: 'mau', vao: { ngay: 15, thang: 5, nam: 1990, gio: 7, gioi: 'nam', mien: 'bac' } }));

  /* ═════ 3. TÍNH VÀ GIỮ LÁ SỐ ═════ */
  let vao = null, phai = {}, la = [], i = 0, bai = null, o = 'Mệnh', canh = null;
  const r = () => la[i].r;
  function tinhLa() {
    const v = x => ({ ...x, phai: { ...phai, ...(x.phai || {}) } });
    if (vao.kieu === 'thu') la = vao.ds.map(x => ({ ten: x.ten, r: T.lap(v(x.vao)) }));
    else {
      const goc = v(vao.vao), a = T.lap(goc), khac = T.laKhac(goc, a).map(x => ({ ma: x.ma, r: T.lap(x.vao) })).filter(x => JSON.stringify(x.r.viTri) !== JSON.stringify(a.viTri) || x.r.menh !== a.menh);   // trừ giờ mà vẫn ra đúng lá ấy thì khỏi mời xem
      la = [{ ten: khac.length ? ND.HAI_LA[khac[0].ma].tenLa[0] : '', r: a }, ...khac.map(x => ({ ten: ND.HAI_LA[x.ma].tenLa[1], ma: x.ma, r: x.r }))];
    }
    if (i >= la.length) i = 0;
  }
  const oCua = t => r().cung.findIndex(c => c.ten === t);
  function choCanh() { const x = r(), sao = [], phu = [], h = T.hanDangDi(x, homNay()); x.cung.forEach((c, k) => { c.chinhTinh.forEach(s => sao.push({ ten: s.ten, o: k })); T.phuHien(c).forEach(s => phu.push({ ten: s.ten, o: k })); }); return { ten: x.cung.map(c => c.ten), menh: x.menh, than: x.than, sao, phu, hoa: x.tuHoa.map(y => ({ ten: y.hoa, o: y.cung, sao: y.sao })), ba: ['Quan Lộc', 'Tài Bạch', 'Thiên Di'].map(oCua), han: h.kieu === 'co' ? h.o : null }; }

  const doiTrang = t => { san.dataset.trang = t; dispatchEvent(new Event('doi-trang')); };
  const baoTin = t => { $('bao-tin').textContent = t; };
  let lanMo = 0;
  async function moLa(x) {
    if (san.dataset.trang === 'gieo') return; imLang(); daNghe = false; const lan = ++lanMo; vao = x; phai = {}; i = 0; o = 'Mệnh'; tinhLa(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    scrollTo({ top: 0, behavior: 'instant' }); veHet(); lg.hidden = true; doiTrang('gieo'); baoTin(B.chung.bayBan.cau[0]);
    if (canh) {   // hien(true): trên điện thoại khách vừa cuộn xuống bấm nút, cảnh đang ngủ vì khuất màn, phải gọi dậy trước khi diễn
      const PD = { menh: 'danMenh', ba: 'danBaO', hoa: 'danHoa', han: 'danHan' }; canh.hien(true); $('phu-de').hidden = giam; $('pd-chu').textContent = ''; if (!giam) $('pd-bo-qua').focus({ preventScroll: true });
      await canh.lapBan(choCanh(), t => { if (t === 'ten') $('pd-chu').textContent = B.chung.bayBan.cau[0]; else if (PD[t]) $('pd-chu').textContent = ND.CAU[PD[t]].loi; });
    } else await new Promise(k => setTimeout(k, giam ? 0 : 350));
    if (lan !== lanMo) return; $('phu-de').hidden = true; bayKetQua();
  }
  $('pd-bo-qua').addEventListener('click', () => canh && canh.boQua());
  addEventListener('keydown', e => { if (e.key === 'Escape' && san.dataset.trang === 'gieo' && canh) canh.boQua(); });
  function bayKetQua() {
    lg.hidden = false; $('chi-tiet').hidden = false; veBanPhang(); doiTrang('xong'); const h = $('lg-tieu-de'); if (h) h.focus({ preventScroll: true });
    baoTin('Thầy đã lập xong lá số.'); $('chan-nut').textContent = 'Nhập ngày khác'; lg.classList.add('mo'); setTimeout(() => lg.classList.remove('mo'), 1400);
  }
  function lamLai(gioi) {                                    // gioi: khách quay lại chỉ để chọn nam hay nữ
    imLang(); daNghe = false; lanMo++; if (canh) canh.dep(); lg.hidden = $('phu-de').hidden = true; $('chi-tiet').hidden = true; $('nut-o').hidden = $('ban-phang').hidden = true; vao = null; $('chan-nut').textContent = 'Lập lá số'; doiTrang('cho');
    if (gioi === true) { phieu.querySelector('input[name=gioi]:checked').focus({ preventScroll: true }); phieu.querySelector('.o-gioi').scrollIntoView({ block: 'center', behavior: giam ? 'auto' : 'smooth' }); return; }
    scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); oNgay.focus({ preventScroll: true });
  }
  $('chan-nut').addEventListener('click', () => vao ? lamLai() : (oNgay.focus({ preventScroll: true }), phieu.scrollIntoView({ block: innerWidth < 900 ? 'start' : 'center', behavior: giam ? 'auto' : 'smooth' })));

  /* ═════ 4. LÁ SỐ PHẲNG: bố cục quen thuộc ở Việt Nam ═════ */
  const BAC = { M: 'sáng nhất (miếu)', V: 'sáng (vượng)', Đ: 'khá sáng (đắc)', B: 'bình thường (bình)', H: 'tối (hãm)' }, HANH = { Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho' };
  const nhanHoa = h => `<em class="hoa h-${ND.HOA[h].ma}">${h.replace('Hóa ', '')}</em>`;
  function banHTML(x, gon) {
    const h = T.hanDangDi(x, homNay()), tam = c => [HS.CHO[c][0] * 25 + 12.5, HS.CHO[c][1] * 25 + 12.5], M = tam(x.menh);
    const nut = ND.THU_TU.o.map(t => {
      const k = x.cung.findIndex(c => c.ten === t), c = x.cung[k], phu = T.phuHien(c), nhan = [`Ô ${t}`, k === x.than ? 'có Thân' : '', c.chinhTinh.length ? 'sao lớn ' + c.chinhTinh.map(s => s.ten + (s.hoa ? ' mang ' + s.hoa : '')).join(' và ') : 'không có sao lớn', phu.length ? 'sao phụ ' + phu.map(s => s.ten + (s.hoa ? ' mang ' + s.hoa : '')).join(', ') : '', c.daiHan && !gon ? `quãng ${c.daiHan[0]} tới ${c.daiHan[1]} tuổi` : ''].filter(Boolean).join(', ');
      return `<button type="button" class="ls-o${k === x.menh ? ' la-menh' : ''}${h.kieu === 'co' && h.o === k ? ' la-han' : ''}" style="grid-area:${HS.CHO[k][1] + 1}/${HS.CHO[k][0] + 1}" data-o="${t}" aria-pressed="${t === o}" aria-label="${nhan}"><span class="lo-dau"><b>${t}</b>${k === x.than ? '<i>Thân</i>' : ''}</span><span class="lo-lon${c.chinhTinh.length ? '' : ' trong'}">${c.chinhTinh.length ? c.chinhTinh.map(s => `<span class="hanh-${HANH[ND.SAO[s.ten].hanh]}">${s.ten}${!gon && s.sang ? `<small>${s.sang}</small>` : ''}${s.hoa ? nhanHoa(s.hoa) : ''}</span>`).join('') : gon ? '' : 'Không có sao lớn'}</span>${gon ? '' : `<span class="lo-phu">${phu.map(s => `<span>${s.ten}${s.hoa ? nhanHoa(s.hoa) : ''}</span>`).join('')}</span>`}<span class="lo-chan"><span>${gon ? '' : c.can + ' '}${c.chi}</span>${c.daiHan && !gon ? `<span class="lo-han">${c.daiHan[0]} – ${c.daiHan[1]}</span>` : ''}</span></button>`;
    }).join('');
    // dấu Tuần, Triệt đóng ở mép ngoài, ngay đầu vạch giữa hai ô, để không đè lên chữ
    const dau = {}; for (const [t, ds] of [['Tuần', x.tuan], ['Triệt', x.triet]]) { const k = [...ds].sort((a, b) => a - b).join(); (dau[k] = dau[k] || { ds, ten: [] }).ten.push(t); }
    const tag = gon ? '' : Object.values(dau).map(({ ds, ten }) => { const a = tam(ds[0]), b = tam(ds[1]); const gx = (a[0] + b[0]) / 2, gy = (a[1] + b[1]) / 2, ngang = a[1] === b[1]; return `<span class="ls-dau ${ngang ? gy < 50 ? 'd-tren' : 'd-duoi' : gx < 50 ? 'd-trai' : 'd-phai'}" style="${ngang ? 'left:' + gx : 'top:' + gy}%" aria-hidden="true">${ten.join(' ')}</span>`; }).join('');
    const net = ['Quan Lộc', 'Tài Bạch', 'Thiên Di'].map(t => { const b = tam(x.cung.findIndex(c => c.ten === t)); return `<path d="M${M}L${b}"/>`; }).join('') + (h.kieu === 'co' ? (() => { const b = tam(h.o), dx = b[0] - 50, dy = b[1] - 50, l = Math.hypot(dx, dy); return `<path class="kim" d="M${50 + dx * .47} ${50 + dy * .47}L${50 + dx * .62} ${50 + dy * .62}"/><path class="kim-mui" d="M${50 + dx * .66} ${50 + dy * .66}L${50 + dx * .56 - dy / l * 1.7} ${50 + dy * .56 + dx / l * 1.7}L${50 + dx * .56 + dy / l * 1.7} ${50 + dy * .56 - dx / l * 1.7}z"/>`; })() : '');
    const v = x.vao, gioTen = `giờ ${T.CHI[x.gio]}`;
    const giua = gon ? '' : `<div class="ls-giua"><p class="lg1">Lá số tử vi</p><dl><div><dt>Dương lịch</dt><dd>${T.hai(v.ngay)}/${T.hai(v.thang)}/${v.nam}</dd></div><div><dt>Âm lịch</dt><dd>${x.am.ngay}/${x.am.thang}${x.am.nhuan ? ' nhuận' : ''} năm ${x.canChiNam}</dd></div><div><dt>Giờ</dt><dd>${hoa(gioTen.slice(4))}${v.truPhut ? ', đã trừ một tiếng' : ''}</dd></div><div class="chi-rong tru"><dt>Bốn trụ</dt><dd>${[['Năm', 'nam'], ['Tháng', 'thang'], ['Ngày', 'ngay'], ['Giờ', 'gio']].map(([t, k]) => `<span><i>${t}</i> ${x.tuTru[k]}</span>`).join(' ')}</dd></div>${x.amDuong ? `<div><dt>Âm dương</dt><dd>${x.amDuong}</dd></div>` : ''}<div><dt>Nạp âm</dt><dd>${x.napAmNam}</dd></div><div><dt>Cục</dt><dd>${x.tenCuc}</dd></div></dl></div>`;
    return `<div class="ban-la${gon ? ' gon' : ''}"><svg class="ls-net" viewBox="${gon ? '25 25 50 50' : '0 0 100 100'}" preserveAspectRatio="none" aria-hidden="true">${net}</svg>${giua}${nut}${tag}</div>`;
  }
  const veBanPhang = () => { const b = $('ban-phang'); if (canh || !vao) { b.hidden = true; b.innerHTML = ''; } else { b.innerHTML = banHTML(r(), true); b.hidden = san.dataset.trang === 'cho'; } };

  // mười hai nút trong suốt đặt đúng lên mười hai ô của bàn 3D: chuột, chạm và bàn phím dùng chung
  function datNutO() {
    const h = $('nut-o'); if (!canh || !vao || san.dataset.trang !== 'xong') { h.hidden = true; return; }
    if (!h.children.length) { h.innerHTML = ND.THU_TU.o.map(t => `<button type="button" data-o="${t}"></button>`).join(''); h.addEventListener('pointerover', e => canh && canh.re(e.target.dataset.o && e.pointerType === 'mouse' ? oCua(e.target.dataset.o) : null)); h.addEventListener('pointerleave', () => canh && canh.re(null)); h.addEventListener('focusin', e => canh && e.target.matches(':focus-visible') && canh.re(oCua(e.target.dataset.o))); h.addEventListener('focusout', () => canh && canh.re(null)); }
    const cho = canh.viTriO(); for (const b of h.children) { const t = b.dataset.o, k = oCua(t), p = cho[k], c = r().cung[k]; b.style.cssText = `left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px`; b.setAttribute('aria-label', `Đọc ô ${t}, ${c.chinhTinh.length ? c.chinhTinh.map(s => s.ten).join(' và ') : 'không có sao lớn'}`); b.setAttribute('aria-pressed', String(t === o)); }
    h.hidden = false;
  }

  /* ═════ 5. LỜI ĐỌC MỘT Ô, Ở TẤM GIẤY MÀN ĐẦU VÀ CẠNH LÁ SỐ ═════ */
  const huyHieu = ds => `<div class="huy-hieu so-${ds.length}">${ds.map(s => HS.sao(s)).join('')}</div>`;
  const tenSao = x => x.sao.length ? x.sao.join(', ') : 'Không có sao lớn';
  function dauO(t, x, id) {
    const muon = !x.sao.length, ds = muon ? x.saoDoi : x.sao, mot = x.sao.length === 1 ? ND.SAO[x.sao[0]] : null, menh = t === 'Mệnh';
    return `<div class="od">${huyHieu(ds)}<div><p class="nhan">Ô ${t}${menh ? ': con người bạn' : ''}</p><h2 id="${id}" tabindex="-1">${menh ? esc(muon ? 'Mượn ' + ds.join(', ') : tenSao(x)) : esc(ND.O[t].tenTrang)}</h2><p class="od-phu">${menh ? (mot ? esc(mot.giaiTen) : muon ? 'Ô này không có sao lớn' : 'Hai sao cùng ngồi một ô') : (muon ? 'Mượn sao ' : '') + esc(ds.join(', '))}</p></div></div>`;
  }
  const veDoan = d => d.k === 'dan' ? `<div class="to-dan bn-dan"><p>${loi({ cau: d.cau })}</p></div>` : `<p class="bn bn-${d.k}${d.k === 'mo' || d.k === 'ket' ? ' cau-lon' : ''}"${d.o ? ` data-o-sang="${ND.THU_TU.o.find(t => ND.O[t].ma === d.o)}"` : ''}>${loi({ cau: d.cau })}</p>`;
  function veLoiGiai() {
    const x = D.o(r(), o), v = la[i].r.vao, menh = o === 'Mệnh', mot = menh && x.sao.length === 1 ? ND.SAO[x.sao[0]] : null, buoi = menh ? KB.buoiXem(r()) : null;
    lg.toggleAttribute('data-doc-rieng', !menh);   // xem ô Mệnh thì thầy nói tiếp xuống các phần dưới, bấm một ô khác thì chỉ đọc ô ấy
    lg.innerHTML = `<div class="lg-ruot"><p class="lg-ai">${vao.kieu === 'mau' ? '<b>Lá số mẫu.</b> ' : vao.kieu === 'thu' ? '<b>Lá xem thử.</b> ' : ''}${T.hai(v.ngay)}/${T.hai(v.thang)}/${v.nam}, giờ ${T.CHI[r().gio]}. Âm lịch ${ngayAm(r().am)}.</p>${haiLaHTML(menh ? loi : loiIn)}${dauO(o, x, 'lg-tieu-de')}
      ${mot ? `<ul class="tu-khoa">${mot.tuKhoa.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}${menh ? '' : `<p class="lg-hoi">${esc(ND.O[o].cauHoi)}</p>`}${nghe('loi-giai', menh ? 'Nghe thầy nói' : 'Nghe thầy đọc ô này')}
      ${menh ? `<div class="buoi-noi">${buoi.map(veDoan).join('')}<p class="bn">${loi(B.chung.raHoiThem)}</p></div>` : `<div class="lg-loi" data-o-sang="${o}">${oNoi(x, loi)}</div>${hoaTrongO(x, loi)}`}${nguonHTML(menh ? buoi.flatMap(d => d.mon) : [...nguonO(x), ...x.hoa.map(h => h.loi)])}
      <div class="lg-nut">${menh ? '' : '<button class="nut" type="button" data-ve-menh>Về buổi xem</button>'}<a class="nut nut-phu" href="#la-so">Xem lá số đầy đủ</a><button class="nut-chu" type="button" data-lam-lai>Nhập ngày khác</button></div></div>`;
    ganNghe(lg);
  }
  const hoaTrongO = (x, noi) => x.hoa.map(h => `<p class="co-hoa">${HS.hoa(h.hoa)}<span>${noi(h.loi)} <small class="nho">Gắn vào sao ${h.sao}.</small></span></p>`).join('');
  function chonO(t, cuon) {
    imLang(); o = t; veLoiGiai(); veLsDoc(); if (canh) canh.chonO(oCua(t)); document.querySelectorAll('.ls-o, .nut-o button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === t))); baoTin(`Đang đọc ô ${t}.`);
    const c = cuon === 'tren' ? lg : cuon === 'duoi' ? $('ls-doc') : null; if (!c) return; const k = c.getBoundingClientRect(), thieu = c.querySelector('h2, h3').getBoundingClientRect().bottom + 130 - innerHeight, behavior = giam ? 'auto' : 'smooth';
    if (k.top > innerHeight * .72 || k.top < 0) c.scrollIntoView({ block: k.height < innerHeight * .8 ? 'nearest' : 'start', behavior }); else if (thieu > 0) scrollBy({ top: Math.min(thieu, k.top), behavior });   // tựa và mấy dòng đầu còn khuất dưới mép màn: nhích lên vừa đủ thấy, bàn vẫn còn trong tầm mắt
    if (cuon === 'tren' && t !== 'Mệnh') noiTiep('loi-giai');   // về lại buổi xem thì khách đã nghe rồi, không tự đọc lại từ đầu
  }
  // thầy nói tới ô nào thì ô ấy trên bàn sáng lên (giong-doc.js báo đoạn đang đọc)
  addEventListener('dang-doc', e => { if (!vao) return; const k = e.detail && e.detail.closest('[data-o-sang]'), t = k ? k.dataset.oSang : null; if (canh) canh.re(t ? oCua(t) : null); document.querySelectorAll('.ls-o').forEach(b => b.classList.toggle('dang-noi', b.dataset.o === t)); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.closest('#nut-o, #ban-phang') && b.dataset.o) chonO(b.dataset.o, 'tren'); else if (b.closest('#la-so') && b.dataset.o) chonO(b.dataset.o, 'duoi');
    else if (b.hasAttribute('data-ve-menh')) { chonO('Mệnh', 'tren'); $('lg-tieu-de').focus({ preventScroll: true }); } else if (b.hasAttribute('data-lam-lai')) lamLai(b.dataset.lamLai === 'gioi');
    else if (b.dataset.la) doiLa(+b.dataset.la, b); else if (b.dataset.phai) doiPhai(b); else if (b.dataset.sao) { xemSao(b.dataset.sao, true); }
  });

  /* ═════ 6. HAI LÁ, ĐỔI PHÁI ═════ */
  function haiLaHTML(noi = loiIn) {
    if (la.length < 2) return ''; const H = ND.HAI_LA, C = B.chung;
    if (vao.kieu === 'thu') return `<div class="hai-la"><p>${noi(C.xemThu)}</p><div class="hang-chip">${la.map((x, k) => `<button type="button" class="chip-nut" data-la="${k}" aria-pressed="${k === i}">${esc(x.ten)}</button>`).join('')}</div></div>`;
    // câu thứ hai của mỗi chuyện nói về lá đầu và cái nút, nên chỉ hiện khi đang mở lá đầu; hai câu chung nói "hai lá", ba lá thì bỏ
    const hai = la.length === 2, KHOA = { gioTy: 'haiLaGioTy', thangNhuan: 'haiLaThangNhuan', mienNam: 'haiLaMienNam' };
    return `<div class="hai-la">${hai ? `<p>${noi(C.haiLa.cau[0])}</p>` : ''}${la.slice(1).map((x, k) => { const c = C[KHOA[x.ma]].cau; return `<p>${noi({ cau: i ? c.slice(0, 1) : c })}</p><p class="hl-nut"><button type="button" class="nut nut-phu nut-nho" data-la="${i === k + 1 ? 0 : k + 1}">${i === k + 1 ? H.nut.dong : H.nut.mo}</button><span>Đang xem: <b>${esc(i === k + 1 ? x.ten : H[x.ma].tenLa[0])}</b></span></p>`; }).join('')}${hai ? `<p class="nho">${noi(C.haiLa.cau[1])}</p>` : ''}</div>`;
  }
  function giuCho(nut, viec, tim) { const y = nut.getBoundingClientRect().top; viec(); const m = tim(); if (m) { scrollBy({ top: m.getBoundingClientRect().top - y, behavior: 'instant' }); m.focus({ preventScroll: true }); } }
  function doiLa(k, nut) {
    const khu = nut.closest('#loi-giai, #la-so'), cu = [...khu.querySelectorAll('[data-la]')].indexOf(nut);
    imLang(); giuCho(nut, () => { i = k; veHet(); veBanPhang(); if (canh) canh.datSan(choCanh()); datNutO(); baoTin('Đã đổi sang ' + (la[i].ten || 'lá đầu') + '.'); }, () => document.getElementById(khu.id).querySelectorAll('[data-la]')[cu]);
  }
  const PHAI = r => { const c = r.canNam, P = ND.PHAI_KHAC, ds = []; if (P.tuHoa[c]) ds.push({ khoa: { Canh: 'tuHoaCanh', Nhâm: 'tuHoaNham', Mậu: 'tuHoaMau' }[c], kia: { Canh: 'dong-am', Nhâm: 'thien-phu', Mậu: 'thai-duong' }[c], loi: P.tuHoa[c] }); if (c === 'Canh') ds.push({ khoa: 'khoiViet', kia: 'toan-thu', loi: P.khoiViet }); if (!r.chuaChon) ds.push({ khoa: 'hoaLinh', kia: 'thuan', loi: P.hoaLinh }); return ds; };
  function phaiHTML() {
    const ds = PHAI(r()); if (!ds.length) return ''; const v = r().vao;
    return `<div class="phai"><h3>${esc(ND.PHAI_KHAC.tieuDe)}</h3>${ds.map(p => {
      const bat = phai[p.khoa] === p.kia, A = T.lap({ ...v, phai: { ...(v.phai || {}), [p.khoa]: T.MAC_DINH[p.khoa] } }), B = T.lap({ ...v, phai: { ...(v.phai || {}), [p.khoa]: p.kia } }), O = (x, t) => x.cung[x.viTri[t]].ten;
      const doi = p.khoa.startsWith('tuHoa') ? A.tuHoa.map((h, k) => h.sao !== B.tuHoa[k].sao ? `${h.hoa}: ${h.sao} (ô ${A.cung[h.cung].ten}) thành ${B.tuHoa[k].sao} (ô ${B.cung[B.tuHoa[k].cung].ten})` : '').filter(Boolean) : (p.khoa === 'khoiViet' ? ['Thiên Khôi', 'Thiên Việt'] : ['Hỏa Tinh', 'Linh Tinh']).filter(t => A.viTri[t] !== B.viTri[t]).map(t => `${t}: ô ${O(A, t)} thành ô ${O(B, t)}`);
      return `<div class="phai-mot${bat ? ' bat' : ''}"><div><p>${esc(p.loi.loi)}</p><p class="nho">${doi.length ? `Trên lá này, ${bat ? 'đã đổi' : 'đổi thì'} ${doi.join('; ')}.` : 'Trên lá này, hai cách ra giống nhau.'}</p>${nguonHTML([p.loi], 'Chuyện này lấy từ đâu')}</div>${doi.length ? `<button type="button" class="nut nut-phu nut-nho" data-phai="${p.khoa}" data-kia="${p.kia}">${esc(bat ? ND.PHAI_KHAC.nut.ve : ND.PHAI_KHAC.nut.doi)}</button>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function doiPhai(nut) { imLang(); const k = nut.dataset.phai; giuCho(nut, () => { if (phai[k] === nut.dataset.kia) delete phai[k]; else phai[k] = nut.dataset.kia; tinhLa(); veHet(); veBanPhang(); if (canh) canh.datSan(choCanh()); datNutO(); baoTin(phai[k] ? 'Đang xem theo cách kia.' : 'Đã về cách của trang.'); }, () => document.querySelector(`[data-phai=${k}]`)); }

  /* ═════ 7. CÁC KHU BÊN DƯỚI ═════ */
  const dau = (id, chu, dan, khu) => `<div class="dau-khu"><h2 id="${id}">${chu}</h2>${dan ? `<p class="dan">${dan}</p>` : ''}${khu ? nghe(khu) : ''}</div>`;

  function veLsDoc() {
    const h = $('ls-doc'); if (!h) return; const x = D.o(r(), o), c = r().cung[x.i], K = ND.O[o], phu = x.phu;
    h.innerHTML = `<p class="nhan">Ô ${o}</p><h3>${esc(K.tenTrang)}</h3><p>${esc(K.moTa.loi)}</p>
      <dl class="ls-ke"><div><dt>Sao lớn</dt><dd>${c.chinhTinh.length ? c.chinhTinh.map(s => `<b class="hanh-${HANH[ND.SAO[s.ten].hanh]}">${s.ten}</b>, ${esc(thuong(ND.SAO[s.ten].giaiTen))}${s.sang ? `, đang ở chỗ ${BAC[s.sang]}` : ''}`).join('<br>') : `Không có. Mượn ${x.saoDoi.join(', ')} ở ô ${K.doiCung} phía đối diện.`}</dd></div>
      ${phu.length ? `<div><dt>Sao phụ</dt><dd>${phu.map(s => `${s.ten} (${esc(thuong(ND.SAO_PHU[s.ten].nhom))})`).join(', ')}</dd></div>` : ''}${c.daiHan ? `<div><dt>Mười năm</dt><dd>từ ${c.daiHan[0]} tới ${c.daiHan[1]} tuổi mụ</dd></div>` : ''}<div><dt>Nối với</dt><dd>${K.doiCung} ở phía đối diện, ${K.tamHop.join(' và ')} cách bốn ô</dd></div></dl>
      ${o === 'Mệnh' ? '<a class="nut nut-phu nut-nho" href="#loi-giai">Xem lời thầy nói về ô Mệnh</a>' : `<div class="ls-loi">${oNoi({ ...x, mo: null }, loiIn)}</div>${nguonHTML([K.moTa, ...nguonO(x)], 'Lời ô này lấy từ đâu')}`}`;
  }
  function veLaSo() {
    const N = ND.NOI_THAT, x = r(), hanh = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
    $('la-so').innerHTML = `<div class="khung">${dau('ls-tieu-de', vao.kieu === 'mau' ? 'Lá số mẫu' : vao.kieu === 'thu' ? 'Lá số xem thử' : 'Lá số của bạn', `Bấm vào một ô để đọc ô ấy. ${esc(B.chung.bayBan.cau[1])} ${esc(N.theoLoi.loi)}`, '')}${haiLaHTML()}
      <div class="ls-bay"><div class="to-giay la-giay">${banHTML(x)}</div><aside class="ls-doc" id="ls-doc" aria-label="Đọc ô đang chọn"></aside></div>
      <div class="ls-chu"><ul class="chu-giai" aria-label="Chú giải">${hanh.map(h => `<li><i class="hanh-${HANH[h]}"></i>${h}</li>`).join('')}<li class="rong">Màu chữ là hành của sao lớn.</li><li class="chi-rong"><small>M V Đ B H</small> miếu, vượng, đắc, bình, hãm: từ sáng nhất tới tối nhất.</li>${ND.THU_TU.hoa.map(h => `<li>${nhanHoa(h)} ${esc(thuong(ND.HOA[h].nghia))}</li>`).join('')}${x.chuaChon ? '' : '<li><small>36 – 45</small> quãng mười năm, theo tuổi mụ</li>'}</ul></div>
      ${phaiHTML()}
      <details class="tu-la"><summary>Mấy từ lạ trên lá số</summary><dl>${Object.values(ND.TU_KHO).map(k => `<div><dt>${esc(k.ten)}${k.han ? ` <span lang="zh-Hant">${esc(k.han)}</span>` : ''}</dt><dd>${esc(k.loi)}</dd></div>`).join('')}</dl></details></div>`;
    veLsDoc();
  }
  function veDocKy() {
    const M = bai.menh, Th = bai.than, hai = M.ds.length > 1, y = (lop, ten, d) => `<div class="y ${lop}"><h3>${ten}</h3><p>${loiMot(d)}</p></div>`;
    $('doc-ky').innerHTML = `<div class="khung dk"><div class="dk-trai">${huyHieu(M.ds.map(s => s.ten))}${HS.soDo({ sang: r().menh })}</div><div class="dk-phai" data-o-sang="Mệnh"><p class="nhan">Ô Mệnh: điểm mạnh, chỗ cần để ý</p><h2 id="dk-tieu-de">${esc(M.muon ? 'Mượn ' + M.saoDoi.join(', ') : tenSao(M))}</h2>${nghe('doc-ky')}
      <div class="dk-loi"><p>${loiMot(B.chung.raDiemManh)}</p></div>${M.ds.map(s => `${hai ? `<p class="cua-sao y-sao">${esc(s.ten)}</p>` : ''}<div class="hai-y">${y('manh', 'Chỗ mạnh', s.manh)}${y('de-y', 'Chỗ cần để ý', s.deY)}</div>`).join('')}${bai.menh.toi ? `<p class="nho y-toi">${loiMot(bai.menh.toi)}</p>` : ''}
      ${bai.saoPhu.length ? `<div class="sao-phu"><h3>Sao phụ ngồi cùng</h3>${bai.saoPhu.map(s => `<p><b>${esc(s.ten)}.</b> ${loiMot(s.loi)}</p>`).join('')}${bai.saoDu ? `<p class="nho">${loiMot(bai.saoDu)}</p>` : ''}</div>` : ''}${nguonHTML([...M.ds.flatMap(s => [s.manh, s.deY]), ...(bai.menh.toi ? [bai.menh.toi] : []), ...bai.saoPhu.map(s => s.loi), ...(bai.saoDu ? [bai.saoDu] : [])])}</div></div>
      <div class="khung hai-the"><section class="the-giay"><div class="tg-dau">${HS.soDo({ sang: r().than })}<div><p class="nhan">Thân ở ô ${Th.o}</p><h3>Về sau bạn dồn sức vào đâu</h3></div></div><p>${loiIn(Th.loi)}</p>${nguonHTML([Th.loi], 'Lấy từ đâu')}</section>
      <section class="the-giay" id="cach-cuc" aria-labelledby="cc-tieu-de"><div class="tg-dau">${HS.soDo({ sang: r().menh, vua: ['Quan Lộc', 'Tài Bạch', 'Thiên Di'].map(oCua), tia: true })}<div><p class="nhan">Các sao xếp thành hình</p><h3 id="cc-tieu-de">${bai.cach.length ? bai.cach.map(c => esc(c.ten)).join(' và ') : 'Không có hình nào có tên'}</h3></div></div>${bai.cach.length ? bai.cach.map(c => `<div class="cach-mot"><p>${loiMot(c.loi)}</p>${tiLe(c.ten)}</div>`).join('') : `<p>${loiMot(B.khongCach)}</p>`}${nguonHTML(bai.cach.length ? bai.cach.map(c => c.loi) : [B.khongCach], 'Lấy từ đâu')}</section></div>`;
  }
  const tiLe = t => { const c = ND.CACH_CUC[t]; return c && c.phanTram ? `<p class="nho">Trong 100 lá số có ${c.phanTram < 1 ? 'chưa tới 1' : 'chừng ' + Math.round(c.phanTram)} lá có hình này. ${c.phanTram < 5 ? 'Hiếm không có nghĩa là hơn.' : 'Lá có hình hay không có hình cũng chẳng hơn kém nhau.'}</p>` : ''; };
  function veBaO() {
    const ba = bai.nam.slice(0, 3), sao = x => x.muon ? x.saoDoi : x.sao, tenDs = x => (x.muon ? 'Mượn ' : '') + esc(sao(x).join(', '));
    $('ba-o').innerHTML = `<div class="khung"><div class="bo-dau"><div><h2 id="bo-tieu-de">Công việc, tiền bạc, và lúc ra ngoài</h2><p class="cau-dan">${esc(ND.CAU.danBaO.loi)}</p>${nghe('ba-o')}</div>${HS.soDo({ sang: r().menh, vua: ba.map(x => x.i), tia: true })}</div>
      <div class="ba-cot">${ba.map(x => `<section class="cot" id="o-${x.ma}" aria-labelledby="t-${x.ma}" data-o-sang="${x.o}">${huyHieu(sao(x))}<p class="nhan">Ô ${x.o}</p><h3 id="t-${x.ma}">${esc(ND.O[x.o].tenTrang)}</h3><p class="cot-sao">${tenDs(x)}</p>${oNoi(x, loiMot)}${nguonHTML(nguonO(x), 'Lấy từ đâu')}</section>`).join('')}</div>
      <div class="hai-o">${bai.nam.slice(3).map(x => `<section class="phuc" id="o-${x.ma}" aria-labelledby="t-${x.ma}" data-o-sang="${x.o}">${huyHieu(sao(x))}<div><p class="nhan">Ô ${x.o}</p><h3 id="t-${x.ma}">${esc(ND.O[x.o].cauHoi)}</h3><p class="cot-sao">${tenDs(x)}</p>${oNoi(x, loiMot)}${nguonHTML(nguonO(x), 'Lấy từ đâu')}</div></section>`).join('')}</div></div>`;
  }
  function veHoa() {
    $('bon-hoa').innerHTML = `<div class="khung">${dau('bh-tieu-de', 'Bốn đốm của năm sinh', `${esc(ND.CAU.danHoa.loi)} Bạn sinh năm ${r().canChiNam}. ${loiMot(B.chung.raBonHoa)}`, 'bon-hoa')}
      <div class="hoa-luoi">${bai.hoa.map(p => `<section class="hoa-the h-${p.ma}" data-o-sang="${p.o}"><div class="ht-dau">${HS.hoa(p.hoa)}<div><p class="nhan">${p.hoa}</p><h3>${esc(ND.HOA[p.hoa].nghia)}</h3></div>${HS.soDo({ sang: p.cung })}</div><p>${p.lai ? loiMot(p.lai) + ' ' : ''}${loiMot(p.loi)} ${loiMot(p.chung)}</p><p class="nho">Ở ô ${p.o}, gắn vào sao ${p.sao}.</p>${nguonHTML([p.loi], 'Lấy từ đâu')}</section>`).join('')}</div></div>`;
  }
  function veHan() {
    const p = bai.han, x = r(), H = ND.DAI_HAN, h = p.h, co = h.kieu === 'co', ds = x.chuaChon ? [] : x.cung.map((c, k) => ({ ...c, k })).sort((a, b) => a.daiHan[0] - b.daiHan[0]).filter(c => c.daiHan[0] <= 80), mon = p.cau.filter(m => m.tu);
    $('muoi-nam').innerHTML = `<div class="khung">${dau('mn-tieu-de', co ? 'Mười năm bạn đang đi' : 'Những quãng mười năm', esc(H.tuoiMu.loi), 'muoi-nam')}
      ${ds.length ? `<ol class="dong-han">${ds.map(c => `<li${co && c.k === h.o ? ' class="nay" aria-current="true"' : h.tuoi > c.daiHan[1] ? ' class="qua"' : ''}><b>${c.daiHan[0]} – ${c.daiHan[1]}</b><span>${c.ten}</span></li>`).join('')}</ol>` : ''}
      <div class="han-than">${co ? `<div class="han-hinh">${HS.soDo({ sang: h.o })}${huyHieu(p.muon ? p.saoDoi : p.sao)}</div>` : ''}<div class="han-loi"${co ? ` data-o-sang="${p.o}"` : ''}>${co ? `<p class="nhan">Năm nay bạn ${h.tuoi} tuổi mụ, đi qua ô ${p.o}, từ ${h.tu} tới ${h.den} tuổi</p>` : ''}${p.cau.map(m => `<p>${loiMot(m)}</p>`).join('')}${h.kieu === 'chuaChon' ? '<p><button class="nut nut-phu nut-nho" type="button" data-lam-lai="gioi">Điền lại, chọn nam hay nữ</button></p>' : ''}
      <p class="nho">${esc(H.oDau.loi)}</p>${nguonHTML([...mon, H.tuoiMu, H.oDau], 'Phần này lấy từ đâu')}</div></div></div>`;
  }
  function veCacO() {
    $('cac-o').innerHTML = `<div class="khung">${dau('co-tieu-de', 'Mấy ô còn lại', 'Sáu chuyện nữa trong lá số của bạn.', '')}<div class="o-xep">${D.SAU_O.map(t => { const x = D.o(r(), t), K = ND.O[t]; return `<details open id="o-${x.ma}" data-o-sang="${t}"><summary>${HS.soDo({ sang: x.i })}<span><b>${esc(K.tenTrang)}</b><i>${x.muon ? 'Mượn ' + esc(x.saoDoi.join(', ')) : esc(x.sao.join(', '))}</i></span></summary><div class="ox-than"><h3 class="lg-hoi">${esc(K.cauHoi)}</h3>${oNoi(x, loiMot)}${nghe('o-' + x.ma, 'Nghe thầy đọc ô này')}${nguonHTML(nguonO(x), 'Lấy từ đâu')}</div></details>`; }).join('')}</div><div class="ket"><p class="cau-lon">${loiMot(B.chung.tamBiet.cau[0])}</p><p class="nho">${loiMot(B.chung.tamBiet.cau[1])}</p></div></div>`;
  }
  // mở ô khác trong danh sách này: thầy ngừng ô cũ, khách đang nghe thì đọc luôn ô vừa mở
  $('cac-o').addEventListener('click', e => { const s = e.target.closest('summary'), d = s && s.parentElement; if (!d || !d.id) return; imLang(); if (!d.open) setTimeout(() => d.open && noiTiep(d.id)); });
  function veHet() { bai = D.bai(r(), homNay()); daCo = new Set(); veLoiGiai(); veLaSo(); veDocKy(); veBaO(); veHoa(); veHan(); daCo = new Set(); veCacO(); ganNghe(document); danhDauSao(); }

  /* ═════ 8. MƯỜI BỐN SAO, NGUỒN: lúc nào cũng có ═════ */
  $('muoi-bon-sao').innerHTML = `<div class="khung">${dau('sao-tieu-de', 'Mười bốn sao lớn', `${esc(ND.TU_KHO.saoLon.loi)} Chọn một sao để đọc.`, '')}<div class="sao-luoi" role="group" aria-label="Chọn sao">${ND.THU_TU.sao.map(s => `<button type="button" data-sao="${s}" aria-pressed="false">${HS.sao(s)}<span>${s}</span></button>`).join('')}</div><div class="sao-doc" id="sao-doc"></div></div>`;
  function xemSao(s, bam) {
    if (bam) imLang();
    const S = ND.SAO[s]; document.querySelectorAll('[data-sao]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sao === s)));
    const K = B.menh.don[S.ma], y = (lop, ten, d) => `<div class="y ${lop}"><h3>${ten}</h3><p>${loi(d)}</p></div>`;
    $('sao-doc').innerHTML = `${HS.sao(s)}<div><p class="nhan">${esc(s)} <span lang="zh-Hant">${esc(S.han)}</span>, hành ${S.hanh}</p><h3 id="sd-ten">${esc(S.giaiTen)}</h3><p class="nho">Khi một mình sao này ngồi ở ô Mệnh, thầy hay nói thế này:</p><p class="cau-lon">${loi(K.mo)}</p><p>${loi(K.canh)}</p><div class="to-dan"><b>${NHAN_DAN}</b><p>${loi(K.dan)}</p></div>${nghe('sao-doc', 'Nghe thầy đọc sao này')}${nguonHTML([K.mo, K.canh, K.manh, K.deY])}</div><div class="hai-y">${y('manh', 'Chỗ mạnh', K.manh)}${y('de-y', 'Chỗ cần để ý', K.deY)}</div>`; ganNghe($('sao-doc'));
    if (bam) { baoTin(`${s}: ${S.giaiTen}.`); const k = $('sao-doc').getBoundingClientRect(); if (k.top > innerHeight * .7) $('sao-doc').scrollIntoView({ block: 'start', behavior: giam ? 'auto' : 'smooth' }); noiTiep('sao-doc'); }
  }
  function danhDauSao() { const x = D.o(r(), 'Mệnh'), ds = x.sao.length ? x.sao : x.saoDoi; document.querySelectorAll('[data-sao]').forEach(b => b.classList.toggle('cua-ban', ds.includes(b.dataset.sao))); xemSao(ds[0]); }
  xemSao('Tử Vi');

  $('chan-loi').textContent = ND.NOI_THAT.thamKhao.loi + ' ' + ND.NOI_THAT.hoiNguoiBiet.loi;

  /* ═════ 9. GIỌNG ĐỌC: chỉ có khi đã thu (có tệp am-thanh/muc-luc.js) ═════ */
  function ganNghe(goc) { const G = window.GiongDoc; if (!G || !G.nut) return; goc.querySelectorAll('.cho-nghe:empty').forEach(c => { const b = G.nut(c.dataset.khu, c.dataset.nhan || 'Nghe thầy đọc'); if (b) c.append(b); }); }
  (function napGiong() {
    const a = document.createElement('script'); a.src = 'am-thanh/muc-luc.js'; a.onerror = () => a.remove();
    a.onload = () => { if (!window.AM_THANH) return; const c = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'giong-doc.css' }), g = document.createElement('script'); g.src = 'giong-doc.js'; g.onload = () => ganNghe(document); document.head.append(c, g); }; document.head.append(a);
  })();

  capPhieu();
  window.Trang = {
    giam, datNutO, get coLa() { return !!vao; },
    /** khoi-dong.js báo cảnh 3D đã hiện (truyền cảnh) hay đã mất (null). */
    co3D(c) { canh = c; if (vao && san.dataset.trang === 'xong') { if (c) { c.datSan(choCanh()); c.chonO(o === 'Mệnh' ? null : oCua(o)); } veBanPhang(); datNutO(); } else veBanPhang(); },
    bayLaiBan() { if (canh && vao && san.dataset.trang === 'xong') canh.datSan(choCanh()); }
  };
  if (window.Khung) window.Khung.datAnh();
})();
