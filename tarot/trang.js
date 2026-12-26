/* Phần chữ và luồng của trang Tarot: thẻ chọn cách trải, khay dưới bàn, kết quả, các khu đọc kỹ.
   Mọi lời của môn lấy từ noi-dung.js (window.NoiDung), tệp này chỉ có tên nút, tên khu và câu báo chỗ.
   Bàn bài là canh.js (3D) hoặc ban-2d.js, hai bàn cùng cách gọi. Câu hỏi của khách chỉ nằm trong ô nhập và trên màn hình, không ghi vào đâu cả. */
(function () {
  'use strict';
  const ND = window.NoiDung, KB = window.KichBan, TT = window.TinhTarot, LV = window.LaVe, KH = window.Khung, CAU = ND.CAU, $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches, san = $('san-khau'), form = $('bieu-mau'), cv = $('khung-canh');

  /* ---------- dựng phần tử: chữ luôn đi vào bằng textContent ---------- */
  function h(the, thuoc, ...con) {
    const e = document.createElement(the);
    for (const k in thuoc || {}) { const v = thuoc[k]; if (v == null || v === false) continue; k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v === true ? '' : v); }
    con.flat(9).forEach(c => c != null && c !== false && e.append(c)); return e;
  }
  const svgTu = (ruot, thuoc) => { const e = document.createElementNS(NS, 'svg'); for (const k in thuoc) e.setAttribute(k, thuoc[k]); e.innerHTML = ruot; return e; };   // chỉ dùng với hình vẽ sẵn trong mã, không bao giờ có chữ của khách
  const hieu = bo => svgTu(LV.HIEU[bo], { viewBox: '-112 -112 224 224', class: 'hieu', 'aria-hidden': 'true' });
  const thuong = t => t.charAt(0).toLowerCase() + t.slice(1), SO_CHU = { motLa: 'Một', baLa: 'Ba', celtic: 'Mười' };

  /* ---------- đoạn lời: data-doc là chỗ nghe được ---------- */
  const doc = cau => ({ 'data-doc': cau || '' }), p = (d, lop) => d ? h('p', { class: lop, 'data-doc': '' }, d.loi) : null;
  const choNghe = (khu, nhan) => h('div', { class: 'cho-nghe', 'data-khu': khu, 'data-nhan': nhan || 'Nghe từ đây', hidden: true });
  function gaNghe(goc) { if (!window.GiongDoc) return; (goc || document).querySelectorAll('.cho-nghe[hidden]').forEach(o => { try { const n = window.GiongDoc.nut(o.dataset.khu, o.dataset.nhan); if (n) { o.append(n); o.hidden = false; } } catch (e) { console.warn('Không đặt được nút nghe.', e); } }); }
  const imLang = () => { try { window.GiongDoc && window.GiongDoc.dung(); } catch (e) { /* chưa có giọng đọc */ } };

  /* ---------- nguồn ---------- */
  const lienKet = (url, chu) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, chu);
  function dongNguon(ma) { const n = ND.nguonCua(ma); return h('li', null, lienKet(n.duongDan, n.ten), ', ' + n.tacGia + ', ' + n.nam + '. ' + KB.hoa(n.chuong) + '.'); }
  const gop = ds => { const co = new Set(), ra = []; for (const m of ds) { const n = ND.nguonCua(m); if (n && !co.has(n.duongDan)) { co.add(n.duongDan); ra.push(m); } } return ra; };

  // Ảnh cỡ lớn: SVG nạp như ảnh không thấy phông của trang, nên lá nào sắp vào tầm mắt mới được vẽ lại qua canvas cho tên lá đúng chữ Lemonada, vẽ xong hẳn mới thay. Chậm hay hỏng thì ảnh cũ vẫn dùng tốt.
  const canhMat = 'IntersectionObserver' in window ? new IntersectionObserver(ds => ds.forEach(async d => { if (!d.isIntersecting) return; const img = d.target; canhMat.unobserve(img); try { const u = await LV.anhNet(img.dataset.ma); if (!u) return; const t = new Image(); t.src = u; await t.decode(); img.src = u; } catch (e) { /* giữ ảnh cũ */ } }), { rootMargin: '200px' }) : null;
  const chuDep = (img, ma) => { img.dataset.ma = ma; if (canhMat) canhMat.observe(img); return img; };
  const anhLa = (thuTu, nguoc, lop, alt) => h('img', { src: LV.anh(ND.LA[thuTu].ma), alt: alt || '', width: 300, height: 500, class: (lop || '') + (nguoc ? ' nguoc' : ''), decoding: 'async', draggable: 'false' });
  // lá Người Treo Ngược mà nằm ngược thì nói "lộn đầu", kẻo thành "Ngược ngược"
  const duoi = t => /ngược$/i.test(t) ? ' (lộn đầu)' : ' ngược', suaTen = t => t.replace(/Ngược ngược/g, 'Ngược (lộn đầu)');
  const tenLa = (d, co = true) => ND.LA[d.thuTu].tenViet + (co && d.nguoc ? duoi(ND.LA[d.thuTu].tenViet) : ''), tuKhoa = d => ND.LA[d.thuTu].tuKhoa[d.nguoc ? 'nguoc' : 'xuoi'].map((t, i) => i ? thuong(t) : t).join(', ');

  /* ---------- hình nhỏ của cách trải: đúng chỗ đặt trong noi-dung.js ---------- */
  function soDo(cach, taoO, lop) {
    const V = ND.CACH_TRAI[cach].viTri, cot = Math.max(...V.map(v => v.cho.cot)), hang = Math.max(...V.map(v => v.cho.hang)), W = .6, G = .10, cel = cach === 'celtic', X = c => cel ? [0, .5, 1.5, 2.5, 3.42][c] * 1 : (c - .5) * (W + .16), rong = cel ? 3.80 : cot * (W + .16), cao = cel ? 4 * (1 + G) : 1.06;
    const g = h('div', { class: 'so-do ' + (lop || ''), style: `aspect-ratio:${rong.toFixed(3)}/${cao.toFixed(3)}` });
    V.forEach((v, k) => { const o = taoO(v, k); o.classList.add('sd-o'); if (v.cho.xoay) o.classList.add('sd-ngang'); const x = X(v.cho.cot), y = cel ? (v.cho.hang - .5) * (1 + G) : .53; o.style.cssText += `;left:${(x / rong * 100).toFixed(2)}%;top:${(y / cao * 100).toFixed(2)}%;width:${(W / rong * 100).toFixed(2)}%`; g.append(o); });
    return g;
  }

  /* ================= THẺ CHỌN CÁCH TRẢI ================= */
  const cachChon = () => form.querySelector('input[name=cach]:checked').value, chuDe = () => ND.LA_CHU.chuDe.find(c => c.ma === $('chu-de').value) || ND.LA_CHU.chuDe[ND.LA_CHU.chuDe.length - 1];
  const chonNhom = () => [...new Set(ND.LA_CHU.chuDe.map(c => c.nhom))].map(n => h('optgroup', { label: n }, ND.LA_CHU.chuDe.filter(c => c.nhom === n).map(c => h('option', { value: c.ma }, c.ten))));
  const oHoi = $('cau-hoi'), oKieu = $('kieu'), HB = window.HoiBai, TL = ND.TRA_LOI; let nhacThu = -1, docCau = HB.doan('');
  const TH = ND.TINH_HUONG, thHop = (th, cd) => th && TH[th] && TH[th].chuDe === cd ? th : null;   // tình huống chỉ giữ khi đúng chuyện đang chọn
  // các kiểu hỏi đổi theo chuyện: "có thành không" cho việc, "có bền không" cho hai người
  const dayKieu = giu => { const c = chuDe(), k = giu || oKieu.value || 'thanh', ds = HB.kieuCua(c.ma); oKieu.replaceChildren(...ds.map(x => h('option', { value: x }, TL.kieu[x][c.muc]))); oKieu.value = ds.includes(k) ? k : k === 'odi' ? 'nen' : ds[0]; khoaCach(); };
  // khách gõ câu hỏi thì trang tự chọn giùm chuyện và kiểu, khách vẫn sửa lại được
  const hieuCau = () => { docCau = HB.doan(oHoi.value); if (docCau.chuDe) $('chu-de').value = docCau.chuDe; if (docCau.chuDe || docCau.kieu) dayKieu(docCau.kieu); $('loi-chan').textContent = docCau.chan ? TL.chan[docCau.chan].loi : docCau.nang ? TL.nang.loi : docCau.ngay ? TL.ngay.loi : ''; $('loi-chan').hidden = !$('loi-chan').textContent; oKieu.disabled = !!docCau.chan; $('nut-xao').disabled = docCau.chan === 'nguy'; $('hoi-tham').hidden = true; hoiLai(); cao(); };
  // cô luôn hỏi lại một câu trước khi trải: nghe rõ thì bày sẵn chuyện cô hiểu, chưa rõ thì đợi khách bấm
  let henHoi = 0, daHoi = false; const canHoi = () => !docCau.chan && docCau.goiY && docCau.goiY.length && oHoi.value.trim().split(/\s+/).length > 2 && oHoi.dataset.goiY !== oHoi.value;
  function hoiLai(ngay) {
    clearTimeout(henHoi); const o = $('hoi-lai'); if (!canHoi()) { o.hidden = true; daHoi = false; return; } if (!ngay) { daHoi = false; henHoi = setTimeout(() => hoiLai(true), o.hidden ? 600 : 250); return; }
    const nut1 = (chu, viec, an) => h('button', { type: 'button', 'aria-pressed': an === undefined ? null : String(an), onclick: e => viec(e.currentTarget) }, chu);
    const ve = (ten, ds, phu, nhay) => { o.replaceChildren(h('span', { id: 'hoi-lai-ten' }, ten), ...[h('span', { class: 'hl-chon', role: 'group', 'aria-labelledby': 'hoi-lai-ten' }, ds), phu && phu.length ? h('span', { class: 'hl-chon hl-phu' }, phu) : null].filter(Boolean)); o.hidden = false; dispatchEvent(new Event('resize')); if (nhay) { o.querySelector('button').focus({ preventScroll: true }); o.scrollIntoView({ block: 'nearest', behavior: giam ? 'auto' : 'smooth' }); } };
    const danhDau = nut => o.querySelectorAll('button[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', String(b === nut)));
    const chon = (m, nut) => { docCau.th = m; docCau.daChon = true; $('chu-de').value = TH[m].chuDe; dayKieu(docCau.kieuMay); danhDau(nut); };
    // không nút nào đúng thì khách đi hai bước: chọn chuyện, rồi chọn đúng cảnh của mình. Cảnh nào cô biết cũng tới được
    const moChuyen = (ten, nhay) => { docCau.th = null; docCau.daChon = false; ve(ten, ND.LA_CHU.chuDe.filter(c => Object.keys(TH).some(m => TH[m].chuDe === c.ma && m !== 'khac')).map(c => nut1(c.ten, () => moCanh(c))), docCau.goiY.length && !docCau.mu ? [nut1('Quay lại', () => dau(true))] : null, nhay); };
    const moCanh = c => { $('chu-de').value = c.ma; dayKieu(docCau.kieuMay); docCau.th = null; docCau.daChon = false; ve(c.ten + ': chuyện nào gần với bạn nhất?', [...Object.keys(TH).filter(m => TH[m].chuDe === c.ma && m !== 'khac').map(m => nut1(TH[m].ten, n => chon(m, n), false)), nut1('Không có trong này', n => { docCau.th = null; docCau.daChon = true; danhDau(n); }, false)], [nut1('Chọn chuyện khác', () => moChuyen('Bạn đang hỏi về chuyện gì?', true))], true); };
    const dau = nhay => docCau.mu ? moChuyen('Cô nghe chưa rõ lắm. Bạn đang hỏi về chuyện gì?', nhay) : ve(docCau.chac ? 'Cô nghe là bạn hỏi chuyện này, phải không?' : 'Cô nghe chưa rõ lắm. Bạn đang hỏi chuyện nào?', docCau.goiY.map(m => nut1(TH[m].ten, n => chon(m, n), docCau.th === m)), [nut1('Không phải mấy chuyện này', () => moChuyen('Bạn đang hỏi về chuyện gì?', true))], nhay);
    dau(false);
  }
  // chưa rõ mà khách bấm trải luôn thì cô hỏi lại đúng một lần. Bấm lần nữa thì cô xem chung cho chuyện ấy
  const choHoi = () => { if (!canHoi() || docCau.chac || docCau.daChon || daHoi) return false; hoiLai(true); daHoi = true; $('hoi-lai').scrollIntoView({ block: 'center', behavior: giam ? 'auto' : 'smooth' }); $('hoi-lai').querySelector('button').focus({ preventScroll: true }); $('bao').textContent = 'Cô nghe chưa rõ lắm. Bạn đang hỏi chuyện nào?'; return true; };
  // nghe như khách đang mang chuyện nặng: cô hỏi thăm một câu trước đã. Khách bảo ổn thì cô xem như thường, bảo không ổn thì cô dừng và nhắc gọi người giúp
  const choTham = () => {
    if (docCau.chan === 'nguy' || !docCau.tham || docCau.daTham) return false; const o = $('hoi-tham'), cau = TL.hoiTham;
    const on = () => { docCau.daTham = true; o.hidden = true; if (!choHoi()) batDau(cachChon()); }, khong = () => { docCau.chan = 'nguy'; o.hidden = true; $('hoi-lai').hidden = true; $('loi-chan').textContent = TL.chan.nguy.loi; $('loi-chan').hidden = false; $('nut-xao').disabled = true; dispatchEvent(new Event('resize')); $('loi-chan').scrollIntoView({ block: 'center' }); };
    o.replaceChildren(h('span', { id: 'hoi-tham-ten' }, cau.hoi.loi), h('span', { class: 'hl-chon', role: 'group', 'aria-labelledby': 'hoi-tham-ten' }, h('button', { type: 'button', onclick: on }, cau.on), h('button', { type: 'button', onclick: khong }, cau.khong))); o.hidden = false; dispatchEvent(new Event('resize'));
    o.scrollIntoView({ block: 'center', behavior: giam ? 'auto' : 'smooth' }); o.querySelector('button').focus({ preventScroll: true }); $('bao').textContent = cau.hoi.loi; return true;
  };
  // chọn giữa hai bên thì chỉ trải ba lá là hợp
  const khoaCach = () => { const k = oKieu.value === 'chon' && !docCau.chan; form.querySelectorAll('input[name=cach]').forEach(x => { x.disabled = k && x.value !== 'baLa'; if (k && x.value === 'baLa') x.checked = true; }); $('hop-khi').textContent = k ? 'Chọn giữa hai bên thì cô trải ba lá: mỗi bên một lá, lá thứ ba là lời cô dặn.' : ND.CACH_TRAI[cachChon()].hopKhi.loi; };
  { const ds = ND.LA_CHU.chuDe, s = $('chu-de'); s.append(...chonNhom()); s.value = ds[ds.length - 1].ma; dayKieu(); }
  $('hoi-rieng').textContent = CAU.hoiRieng[0].loi; $('noi-tat-nguoc').textContent = CAU.tatNguoc[0].loi;
  const doiCach = khoaCach; oKieu.addEventListener('change', khoaCach); form.addEventListener('change', e => { if (e.target.name === 'cach') doiCach(); if (e.target.id === 'chu-de') { nhacThu = -1; if (oHoi.value && oHoi.dataset.goiY === oHoi.value) { oHoi.value = ''; hieuCau(); } dayKieu(); } }); doiCach();
  // ô câu hỏi cao theo chữ, để đọc được trọn câu. Bấm Enter vẫn là nhờ cô xáo bài, như ô một dòng
  const cao = () => { if (!oHoi.offsetParent) return; oHoi.style.height = 'auto'; oHoi.style.height = oHoi.scrollHeight + 2 + 'px'; const the = oHoi.closest('.the-moi'); if (the) document.querySelector('.san-khau').style.setProperty('--cao-the', the.offsetHeight + 'px'); };   // thẻ câu hỏi dài ra thì màn đầu dài theo, đừng để thẻ tràn khỏi mép trên điện thoại
  oHoi.addEventListener('input', hieuCau); addEventListener('resize', cao); document.fonts && document.fonts.ready.then(cao);
  oHoi.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('nut-xao').click(); } });
  $('goi-y').addEventListener('click', () => { const g = chuDe().goiYCauHoi; nhacThu = (nhacThu + 1) % g.length; oHoi.value = oHoi.dataset.goiY = g[nhacThu]; { const cd = $('chu-de').value; hieuCau(); $('chu-de').value = cd; dayKieu(docCau.kieu); } $('goi-y').textContent = 'Gợi ý câu khác'; $('bao').textContent = g[nhacThu]; });
  $('mo-them').addEventListener('click', () => { const m = $('mo-them').getAttribute('aria-expanded') !== 'true'; $('mo-them').setAttribute('aria-expanded', m); $('phan-them').classList.toggle('mo', m); dispatchEvent(new Event('resize')); if (m) $('la-nguoc').focus({ preventScroll: true }); });

  /* ================= BÀN BÀI ================= */
  let luot = null, so = 0, ban2 = null, xong3D = false; const bao = t => { $('bao').textContent = ''; requestAnimationFrame(() => { $('bao').textContent = t; }); };
  const lay2D = () => ban2 || (ban2 = window.taoBan2D({ hop: $('ban-2d'), san, khay: $('khay'), giam }));
  function doiTrang(t) { san.dataset.trang = t; document.documentElement.dataset.trang = t; dispatchEvent(new Event('doi-trang')); }
  function khay(viec, co, ...nut) { $('khay-viec').textContent = viec; $('khay-co').textContent = co || ''; const n = $('khay-nut'); n.replaceChildren(...nut.filter(Boolean)); }
  const nut = (chu, lam, lop, them) => h('button', { type: 'button', class: lop || 'nut', onclick: lam, ...them }, chu);
  const mui = trai => svgTu(`<path d="${trai ? 'M14.5 5L8 12l6.5 7' : 'M9.5 5l6.5 7-6.5 7'}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`, { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true' });

  /* Nút Quay lại của trình duyệt cất bài, về lại thẻ chọn cách trải, thay vì rời trang. Lịch sử chỉ ghi { tr: 1 }, nghĩa là "đang trải": không ghi câu hỏi hay lá nào, địa chỉ không đổi. */
  const dangTrai = () => { try { return !!(history.state && history.state.tr); } catch (e) { return false; } }; let neo = location.hash, tuLui = false;
  const ghiBuoc = () => { if (!dangTrai()) try { history.pushState({ tr: 1 }, ''); } catch (e) { /* có trình duyệt không cho khi mở từ tệp, lúc ấy nút Quay lại rời trang như thường */ } };
  addEventListener('popstate', () => { const doiNeo = neo !== location.hash; neo = location.hash; if (tuLui) { tuLui = false; return; } if (doiNeo || san.dataset.trang === 'cho' || dangTrai()) return; if (hop.open) hop.close(); veDau(true); });   // nhảy tới một khu bên dưới cũng gọi popstate, bỏ qua

  async function batDau(cach, laChu, lan2) {
    if (luot && luot.dang) return; const L = luot = { so: ++so, cach, da: [], bay: 0, dang: true, lan2: !!lan2, chuDe: chuDe(), th: thHop(docCau.th, chuDe().ma), kieu: docCau.chan ? 'xem' : oKieu.value, doc: docCau, cauHoi: oHoi.value.trim().replace(/\s+/g, ' ') };
    L.laChu = cach !== 'celtic' ? null : laChu != null ? laChu : ND.la(L.chuDe.la).thuTu; imLang(); document.activeElement && document.activeElement.blur && document.activeElement.blur();
    // thứ tự và chiều của mọi lá định xong ở đây, trước khi có gì hiện ra
    try { L.bo = TT.chuanBi(cach, { laChu: L.laChu, laNguoc: $('la-nguoc').checked }); } catch (e) { luot = null; $('hop-khi').textContent = 'Trình duyệt này không xáo bài công bằng được. Bạn thử mở bằng Chrome, Edge, Firefox hay Safari bản mới nhé.'; return; }
    ghiBuoc(); khay('Cô đang lấy bài ra', ''); doiTrang('xao'); scrollTo({ top: 0, behavior: 'auto' }); const con = () => luot === L;
    const canh = await (window.choCanh || Promise.resolve(null)); if (!con()) return; L.ban = canh && xong3D ? canh : lay2D(); san.dataset.ve = L.ban === ban2 ? '2d' : '3d'; dispatchEvent(new Event('doi-trang'));
    const B = KH.banBai(cach); L.b = B; const chu = L.laChu;
    khay('Cô xáo bài', CAU.xao[0].loi); bao(CAU.xao[0].loi);
    await L.ban.bayBan(B, L.bo.la.length); if (!con()) return;
    if (chu != null) { khay('Lá chủ: ' + ND.LA[chu].tenViet, L.lan2 ? CAU.so10MoHo[0].loi : L.chuDe.viSao.loi); bao('Lá chủ là ' + ND.LA[chu].tenViet); ten({ thuTu: chu }); await L.ban.datChu(ND.LA[chu].ma); if (!con()) return; ten(null); khay('Cô xáo bài', CAU.xao[0].loi); }
    await L.ban.xao(); if (!con()) return;
    if (cach === 'celtic') { await catBaLan(L); if (!con()) return; }
    khay('Cô xòe bài', CAU.xao[1].loi); await L.ban.xoe(); if (!con()) return; doiTrang('chon'); moChon(L);
  }

  function catBaLan(L) {
    doiTrang('cat'); return new Promise(xong => {
      let con = 3, ban = false; const b = nut('Cắt bài', cat); const ghi = () => { b.textContent = con === 3 ? 'Cắt bài' : 'Cắt nữa, còn ' + con + ' lần'; };
      async function cat() { if (ban || !con || luot !== L) return; ban = true; b.setAttribute('aria-disabled', 'true'); const k = TT.choCat(L.bo.la.length); L.bo.la = TT.cat(L.bo.la, k); con--; await L.ban.cat(k); ban = false; b.removeAttribute('aria-disabled'); if (luot !== L) return; if (!con) { L.cat = null; xong(); } else { ghi(); bao('Còn ' + con + ' lần cắt.'); } }
      L.cat = cat; khay('Cắt bài ba lần', CAU.cat[0].loi, b, nutDoi()); bao(CAU.cat[0].loi); b.focus({ preventScroll: true });
    });
  }
  const nutDoi = () => nut('Đổi cách trải', veDau, 'nut-chu');

  function moChon(L) {
    const lui = nut(mui(true), () => dich(-1), 'nut nut-phu nut-mui', { 'aria-label': 'Sang lá bên trái' }), toi = nut(mui(false), () => dich(1), 'nut nut-phu nut-mui', { 'aria-label': 'Sang lá bên phải' }), lay = nut('Lấy lá này', () => { if (L.ban.dangNhac == null) dich(0); chon(L.ban.dangNhac); }), giup = nut('Cô rút giúp', () => { const c = conUp(L); chon(c[TT.soNguyen(c.length)]); }, 'nut-chu');
    L.nutLay = lay; khayChon(L, [lui, lay, toi, giup, nutDoi()]); lay.focus({ preventScroll: true });
  }
  const conUp = L => { const r = []; for (let k = 0; k < L.ban.soUp(); k++) if (L.ban.conLai(k)) r.push(k); return r; };
  function khayChon(L, nutMoi) {
    const k = L.da.length, v = ND.CACH_TRAI[L.cach].viTri[k], hai = chonHai(L); $('khay-viec').textContent = L.cach === 'motLa' ? 'Chọn một lá' : `Chọn ${KB.laThu(k)}: ${thuong(tenCho(L, k))}`; $('khay-co').textContent = L.cach === 'motLa' ? CAU.rut[0].loi + ' ' + CAU.rut[1].loi : hai ? TL.chon.dan[k].loi : k ? v.nghia.loi : CAU.rut[0].loi; if (nutMoi) $('khay-nut').replaceChildren(...nutMoi);
    bao($('khay-viec').textContent + '. ' + (k ? '' : CAU.rut[0].loi));
  }
  function dich(d) {                                         // bàn phím và nút mũi tên: sang lá úp kế bên, bỏ qua chỗ trống
    const L = luot; if (!L || san.dataset.trang !== 'chon') return; const c = conUp(L), cu = L.ban.dangNhac; let i = cu == null ? Math.floor(c.length / 2) : c.indexOf(cu); if (cu != null) i = (i + d + c.length) % c.length; L.ban.nhac(c[i]); bao('Lá úp thứ ' + (c[i] + 1) + ' tính từ trái.');
  }
  async function chon(k) {
    const L = luot; if (!L || san.dataset.trang !== 'chon' || k == null || !L.ban.conLai(k) || L.cho) return; const n = ND.CACH_TRAI[L.cach].soLa; if (L.da.length >= n) return;
    const d = { ...L.bo.la[k], k }, v = L.da.length; L.da.push(d); L.bay++; L.cho = true; ten(d); bao(docCho(L, v) + ' ' + KB.tenLa(d.thuTu, d.nguoc));
    if (L.da.length < n) khayChon(L); else { khay(L.cach === 'motLa' ? 'Lá của bạn đây' : 'Đủ ' + SO_CHU[L.cach].toLowerCase() + ' lá rồi', CAU.lat[0].loi); }
    setTimeout(() => { L.cho = false; }, giam ? 60 : 420);
    const b = L.ban; await b.lay(k, v, ND.LA[d.thuTu].ma, d.nguoc); if (luot !== L) return; L.bay--; if (tenDang === d) ten(null); if (L.da.length < n || L.bay) return;
    await L.ban.gom(); if (luot !== L) return; L.dang = false; ketQua(L);
  }
  let tenDang = null, tenHen = 0; function ten(d) { clearTimeout(tenHen); tenDang = d; $('ten-la-bay').classList.remove('hien'); if (d && giam) hienTen(d); }
  addEventListener('lat-la', e => { if (tenDang && ND.LA[tenDang.thuTu].ma === e.detail && !giam) hienTen(tenDang); });   // đợi lá lật ngửa rồi mới hiện tên, kẻo lộ trước
  function hienTen(d) { const e = $('ten-la-bay'); e.replaceChildren(h('b', null, ND.LA[d.thuTu].tenAnh), h('span', null, tenLa(d))); e.classList.add('hien'); clearTimeout(tenHen); tenHen = setTimeout(() => e.classList.remove('hien'), 1500); }

  function veDau(tuNutLui) {
    if (tuNutLui !== true && dangTrai()) { tuLui = true; history.back(); }
    const L = luot; if (L) { const b = L.ban; luot = null; if (b) b.thuSo(); } ten(null); imLang(); $('ket-qua').replaceChildren(); $('bam-la').replaceChildren(); $('thiep').replaceChildren(); delete san.dataset.ve; doiTrang('cho'); scrollTo({ top: 0, behavior: 'auto' }); form.querySelector('input[name=cach]:checked').focus({ preventScroll: true });
  }

  /* con trỏ trên bàn: chuột rà tới đâu lá nhô lên tới đó, ngón tay lướt để dò, nhấc tay là lấy */
  const cho = e => { const r = san.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, trongBan = e => e.target === cv || $('ban-2d').contains(e.target) || e.target === san || $('anh-cho').contains(e.target);
  let cham = null, kieuTro = 'mouse';                       // Safari cũ không ghi pointerType trên sự kiện click, nên nhớ từ lúc đặt tay xuống
  san.addEventListener('pointerdown', e => { kieuTro = e.pointerType || 'mouse'; }, { capture: true, passive: true });
  san.addEventListener('pointermove', e => { const L = luot; if (!L || san.dataset.trang !== 'chon') return; if (e.pointerType === 'mouse' || cham === e.pointerId) { const k = trongBan(e) || cham != null ? L.ban.ngam(...cho(e)) : null; if (k != null || e.pointerType === 'mouse' && trongBan(e)) L.ban.nhac(k); san.style.cursor = k != null ? 'pointer' : ''; } }, { passive: true });
  san.addEventListener('pointerdown', e => { const L = luot; if (!L || !trongBan(e)) return; if (san.dataset.trang === 'chon' && e.pointerType !== 'mouse') { cham = e.pointerId; const k = L.ban.ngam(...cho(e)); if (k != null) L.ban.nhac(k); } });
  san.addEventListener('pointerup', e => { if (cham !== e.pointerId) return; cham = null; const L = luot; if (!L || san.dataset.trang !== 'chon') return; const k = L.ban.ngam(...cho(e)); if (k != null) chon(k); });
  san.addEventListener('pointercancel', e => { if (cham === e.pointerId) { cham = null; if (luot && luot.ban) luot.ban.nhac(null); } });
  san.addEventListener('click', e => { const L = luot; if (!L || !trongBan(e)) return; if (san.dataset.trang === 'cat' && L.cat) L.cat(); else if (san.dataset.trang === 'chon' && kieuTro === 'mouse') { const k = L.ban.ngam(...cho(e)); if (k != null) chon(k); } });
  document.addEventListener('keydown', e => { if (san.dataset.trang !== 'chon' || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 }[e.key]; if (d && scrollY < innerHeight * .5) { e.preventDefault(); dich(d); if (luot && luot.nutLay && !$('khay').contains(document.activeElement)) luot.nutLay.focus({ preventScroll: true }); } });

  form.addEventListener('submit', e => { e.preventDefault(); if (!choTham() && !choHoi()) batDau(cachChon()); });

  /* ================= KẾT QUẢ ================= */
  // khách phân vân giữa hai bên mà trải ba lá: lá đầu cho cái nói trước, lá hai cho cái nói sau, lá ba là lời dặn
  function chonHai(L) { return L.kieu === 'chon' && L.cach === 'baLa' && !L.doc.chan; }
  function tenCho(L, i) { return chonHai(L) ? TL.chon.viTri[i] : ND.CACH_TRAI[L.cach].viTri[i].ten; }
  function docCho(L, i) { return chonHai(L) ? KB.viTriChon(i) : KB.viTri(L.cach, i); }
  function tenBen(L, i) { const b = chonHai(L) && i < 2 && HB.haiBen(L.cauHoi); return b ? '“' + b[i] + '”' : ''; }
  const traLoi = L => HB.soan(ND, L.da, { ...L.doc, chuDe: L.chuDe, th: L.th, kieu: L.kieu });
  function ketQua(L) { doiTrang('xong'); veThiep(L); veKetQua(L); dispatchEvent(new Event('doi-trang')); gaNghe(); scrollTo({ top: 0, behavior: 'instant' });   // phần đọc vừa chèn vào phía trên chỗ khách đang xem, trình duyệt tự giữ chỗ cũ thì khách rơi xuống cuối trang
    bao('Bài đã trải xong. ' + $('thiep-ten').textContent); $('thiep-ten').focus({ preventScroll: true }); }

  const toiLa = k => { hienLa && hienLa(k); const e = $('la-' + (k + 1)); if (e) { e.scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'start' }); const t = e.querySelector('h3'); t && t.focus({ preventScroll: true }); } };
  function veThiep(L) {
    const C = ND.CACH_TRAI[L.cach], mot = L.cach === 'motLa';
    const dong = (d, i) => h('li', null, h('a', { href: '#la-' + (i + 1), class: 'tp-dong', onclick: e => { e.preventDefault(); toiLa(i); } }, anhLa(d.thuTu, d.nguoc, 'tp-anh'), h('span', { class: 'tp-cho' }, tenCho(L, i)), h('b', null, ND.LA[d.thuTu].tenAnh + (d.nguoc ? ', ngược' : '')), L.cach === 'baLa' ? h('span', { class: 'tp-khoa' }, tuKhoa(d)) : null));
    const d0 = L.da[0], l0 = ND.LA[d0.thuTu];
    $('thiep').className = 'the-bia thiep tp-' + L.cach;
    $('thiep').replaceChildren(...[h('h2', { id: 'thiep-ten', tabindex: '-1' }, mot ? l0.tenAnh : SO_CHU[L.cach] + ' lá của bạn'),
      L.cauHoi ? h('p', { class: 'tp-hoi' }, '“' + L.cauHoi + '”') : null, (t => h('div', { class: 'tp-tra' }, h('p', { class: 'tp-tra-ten' }, 'Cô trả lời'), t.nhan ? h('p', { class: 'tp-tra-nhan' }, nhanChu(L, t)) : null, h('p', { class: t.nhan ? '' : t.xem || t.chan ? 'tp-tra-dai' : 'tp-tra-nhan' }, t.xem ? t.than.loi : dauChu(L, t))))(traLoi(L)),
      mot ? h('div', { class: 'tp-mot' }, h('p', { class: 'tp-anh-ten' }, tenLa(d0)), h('p', { class: 'tp-khoa' }, tuKhoa(d0)), h('p', null, loiLa(d0, 'gon').loi)) : h('ol', { class: 'tp-ds' }, L.da.map(dong)),
      L.laChu != null ? h('p', { class: 'tp-chu' }, 'Lá chủ nằm dưới lá thứ nhất: ' + ND.LA[L.laChu].tenViet + '.') : null,
      h('div', { class: 'tp-nut' }, nut(!L.doc.chan ? 'Xem vì sao' : mot ? 'Nghe cô giảng lá này' : 'Xem cô nói gì', () => mot && L.doc.chan ? toiLa(0) : $('noi-gon').scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'start' })), nut('Trải lượt khác', veDau, 'nut nut-phu'))].filter(Boolean));
  }
  function datBamLa() {                                      // nút trong suốt nằm đúng trên từng lá ngoài bàn
    const L = luot, g = $('bam-la'); if (!L || L.dang || san.dataset.trang !== 'xong') { g.replaceChildren(); return; }
    if (g.childElementCount !== L.da.length) g.replaceChildren(...L.da.map((d, i) => nut(h('span', { class: 'an' }, docCho(L, i) + ' ' + KB.tenLa(d.thuTu, d.nguoc)), () => toiLa(i), 'bam', { tabindex: '-1' })));
    [...g.children].forEach((e, i) => { const k = L.ban.choCua(i); e.hidden = !k; if (k) e.style.cssText = `left:${k.x.toFixed(1)}px;top:${k.y.toFixed(1)}px;width:${k.rong.toFixed(1)}px;height:${k.cao.toFixed(1)}px;z-index:${L.b.cho[i].tang || 0}`; });
  }

  /* ---------- cô nói gọn: câu trả lời đặt trước, giảng từng lá để sau ---------- */
  const chieu = d => d.nguoc ? 'nguoc' : 'xuoi', loiLa = (d, m) => ND.LA[d.thuTu].loi[chieu(d)][m];
  const kieuHopLe = L => L.doc.chan ? ['xem'] : HB.kieuCua(L.chuDe.ma).filter(k => k !== 'chon' || L.cach === 'baLa');
  // chọn giữa hai bên: trên màn hình gọi đúng tên bên ấy, giọng đọc thì nói "cái bạn nói trước, nói sau"
  const dauChu = (L, t) => { const b = t.kieu === 'odi' && L.cauHoi ? HB.benODi(L.cauHoi, t.huong) : null; return b ? `Cô nghiêng về “${b}”.` : t.dau.loi; };
  const nhanChu = (L, t) => t.viTri && t.chot < 2 && tenBen(L, t.chot) ? `Cô nghiêng về ${tenBen(L, t.chot)}.` : t.nhan.loi;
  function khuTraLoi(L, t) {
    const n = L.da.length;
    return h('section', { class: 'khu noi-gon tra-loi', id: 'noi-gon', 'aria-labelledby': 'noi-gon-ten' }, h('div', { class: 'khung' },
      h('h2', { id: 'noi-gon-ten' }, 'Cô trả lời'), L.cauHoi ? h('p', { class: 'tl-hoi' }, '“' + L.cauHoi + '”') : null, choNghe('noi-gon'),
      h('div', { class: 'tl-hai' }, h('div', { class: 'tl-loi', 'data-huong': t.huong }, t.chan ? p(t.dau, 'tl-dau tl-xem') : [p(t.nghe, 'tl-mo'), p(t.ngay, 'tl-mo'), t.nhan ? h('p', { class: 'tl-nhan', ...doc(t.nhan.loi) }, nhanChu(L, t)) : null, t.dau ? h('p', { class: t.nhan ? 'tl-dau' : t.xem ? 'tl-dau tl-xem' : 'tl-nhan', ...doc(t.dau.loi) }, dauChu(L, t)) : null, p(t.giup), h('p', { class: 'tl-than' }, h('span', doc(), t.than.loi), ' ', h('span', doc(), t.viec.loi)), p(t.noi, 'tl-noi'), t.kieu === 'odi' && t.muc === 'coDoi' ? p(TL.antoan, 'dl-nho') : null]),
        h('ol', { class: 'tl-la tl-' + L.cach }, L.da.map((d, i) => h('li', { class: i === t.chot && !t.chan ? 'tl-chot' : '' }, h('button', { type: 'button', class: 'gon-la', 'aria-label': 'Xem cô giảng lá ' + tenLa(d), onclick: () => toiLa(i) }, anhLa(d.thuTu, d.nguoc)), h('div', null, h('b', null, n === 1 ? tenLa(d) : tenCho(L, i)), tenBen(L, i) ? h('span', { class: 'tl-ben' }, tenBen(L, i)) : null, n > 3 || !t.la[i].the ? null : h('span', { class: 'tl-the' }, t.la[i].the.loi.slice(0, -1))))))),
      chonChuyen(L)));
  }

  const L_CEL = vt => ND.CACH_TRAI.celtic.viTri.includes(vt);

  /* ---------- xem theo chuyện nào: đổi được ngay tại chỗ, khỏi trải lại ---------- */
  function chonChuyen(L) {
    const lai = o => { const ds = kieuHopLe(L); if (!ds.includes(L.kieu)) L.kieu = L.kieu === 'odi' ? 'nen' : ds[0]; imLang(); veThiep(L); veKetQua(L); gaNghe(); const m = $('ket-qua').querySelector('.doi-hoi'); m.open = true; m.querySelector('#' + o).focus({ preventScroll: true }); m.scrollIntoView({ block: 'nearest' }); bao('Cô đọc lại theo: ' + L.chuDe.ten + ', ' + (L.th ? TH[L.th].ten + ', ' : '') + TL.kieu[L.kieu][L.chuDe.muc]); };
    const cd = h('select', { id: 'doi-chuyen', autocomplete: 'off', onchange: e => { L.chuDe = ND.LA_CHU.chuDe.find(c => c.ma === e.target.value); L.th = null; lai('doi-chuyen'); } }, chonNhom()); cd.value = L.chuDe.ma; let them = null;
    if (!L.doc.chan) {
      const ct = h('select', { id: 'doi-canh', autocomplete: 'off', onchange: e => { L.th = e.target.value || null; lai('doi-canh'); } }, h('option', { value: '' }, 'Nói chung'), Object.keys(TH).filter(m => TH[m].chuDe === L.chuDe.ma).map(m => h('option', { value: m }, TH[m].ten))); ct.value = L.th || '';
      const kk = h('select', { id: 'doi-kieu', autocomplete: 'off', onchange: e => { L.kieu = e.target.value; lai('doi-kieu'); } }, kieuHopLe(L).map(k => h('option', { value: k }, TL.kieu[k][L.chuDe.muc]))); kk.value = L.kieu;
      them = [h('label', { for: 'doi-canh' }, 'Cụ thể là'), ct, h('label', { for: 'doi-kieu' }, 'Cô trả lời câu'), kk];
    }
    return h('details', { class: 'doi-hoi' }, h('summary', null, 'Cô hiểu chưa đúng câu hỏi? Đổi ở đây, khỏi trải lại'), h('div', { class: 'doi-o' }, h('label', { for: 'doi-chuyen' }, 'Bạn đang hỏi chuyện'), cd, them));
  }

  /* ---------- một lá, đọc kỹ ---------- */
  function chuongLa(L, i, da, t) {
    const d = L.da[i], N = t.la[i], l = ND.LA[d.thuTu], v = ND.CACH_TRAI[L.cach].viTri[i], O = l.loi[chieu(d)], id = 'la-' + (i + 1), nhac = [], mot = L.cach === 'motLa';
    if (d.nguoc && !da.nguoc) { da.nguoc = 1; nhac.push(CAU.laNguoc[0]); } if (l.bo === 'chinh' && !da.chinh) { da.chinh = 1; nhac.push(CAU.anChinh[0]); } if (l.hang && l.hang !== 'at' && !da.hoang) { da.hoang = 1; nhac.push(CAU.hoangGia[0]); }
    const anh = chuDep(anhLa(d.thuTu, d.nguoc, 'dl-anh', `Lá ${l.tenViet}${d.nguoc ? ', nằm ngược' : ''}. ${l.hinh.loi}`), l.ma);
    const them = [N.loi === O.gon ? null : p(O.gon), p(O.tranh), nhac.map(n => p(n, 'dl-nho')), chonHai(L) ? null : p(v.luuY, 'dl-nho')];
    return h('article', { class: 'doc-la', id, 'aria-labelledby': id + '-ten' },
      h('figure', { class: 'dl-tranh' }, anh, d.nguoc ? nut('Xoay xuôi cho dễ nhìn', e => { const x = anh.classList.toggle('nguoc'); e.currentTarget.textContent = x ? 'Xoay xuôi cho dễ nhìn' : 'Xoay ngược như lúc rút'; }, 'nut-chu') : null),
      h('div', { class: 'dl-loi' },
        h('h3', { id: id + '-ten', tabindex: '-1', ...doc(docCho(L, i)) }, mot ? v.ten : `${i + 1}. ${tenCho(L, i)}`, tenBen(L, i) ? h('small', { class: 'dl-ben' }, ' ' + tenBen(L, i)) : null),
        h('h4', doc(KB.tenLa(d.thuTu, d.nguoc)), hieu(l.bo), h('span', null, l.tenAnh, h('small', null, tenLa(d)))),
        N.dan.map(x => p(x, 'dl-dan')), l.noiTruoc && !(d.nguoc && l.noiTruocChi) ? p(l.noiTruoc, 'dl-truoc') : null,
        // chủ trang dặn 26/12/2026: nghe là phải đủ, không giấu nghĩa lá và tranh sau nút
        p(N.loi, 'dl-chinh'), p(l.nhacThem, 'dl-nho'),
        h('div', { class: 'dl-vi' }, h('h5', null, N.mo ? 'Bạn nhìn vào lá mà xem' : 'Lá này nghĩa là gì, tranh vẽ gì'), them),
        t.chan ? null : h('div', { class: 'dl-tu-hoi' }, h('h5', null, 'Bạn thử tự hỏi'), p(l.tuHoi))));
  }

  let hienLa = null;
  const thayTua = (i, luon) => { const e = $('la-' + (i + 1)), t = e.querySelector('h3').getBoundingClientRect(); if (luon || t.top < 0 || t.bottom + 100 > innerHeight) e.scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'start' }); };   // đổi lá mà lời đọc nằm ngoài màn thì đưa khách tới đó
  function veKetQua(L) {
    const da = {}, n = L.da.length, t = traLoi(L), chuong = L.da.map((_, i) => chuongLa(L, i, da, t)), cel = L.cach === 'celtic'; hienLa = null;
    const doan = h('section', { class: 'khu doc-bai', id: 'doc-bai', 'aria-labelledby': 'doc-bai-ten' }, h('div', { class: 'khung' }));
    const k = doan.firstChild;
    if (!cel) k.append(...[h('div', { class: 'dau-khu' }, h('h2', { id: 'doc-bai-ten' }, t.chan ? (n === 1 ? 'Cô đọc lá của bạn' : 'Cô đọc từng lá') : 'Vì sao cô nói vậy'), p(CAU.noiThat[0], 'dan')), choNghe('doc-bai'), ...chuong]);
    else {                                                   // mười lá: bày lại hình trải, bấm lá nào đọc lá ấy
      const o = soDo('celtic', (v, i) => h('button', { type: 'button', 'aria-label': KB.viTri('celtic', i) + ' ' + KB.tenLa(L.da[i].thuTu, L.da[i].nguoc), onclick: () => { hienLa(i); thayTua(i, true); } }, anhLa(L.da[i].thuTu, L.da[i].nguoc)), 'sd-la');
      // mười lá bày đủ một lượt, cô đọc lần lượt từ lá đầu tới lá cuối; bấm lá nào trên hình thì tới đúng lá ấy
      hienLa = i => { [...o.children].forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
      k.append(h('div', { class: 'dau-khu' }, h('h2', { id: 'doc-bai-ten' }, t.chan ? 'Cô đọc từng lá' : 'Vì sao cô nói vậy')), choNghe('doc-bai'), h('div', { class: 'muoi' }, h('div', { class: 'mc-ban' }, o, h('p', { class: 'mc-goi' }, 'Bấm vào lá nào, cô đọc lá ấy.')), h('div', { class: 'mc-doc' }, chuong))); hienLa(0);
      // khách đang xem tới lá nào thì lá ấy sáng lên trên hình trải
      const mat = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && hienLa) hienLa(chuong.indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' }); chuong.forEach(c => mat.observe(c));
    }
    const ra = [khuTraLoi(L, t), doan];
    if (n > 1) { const kn = khuNoi(L, t); if (kn) ra.push(kn); } ra.push(khuKet(L, t)); $('ket-qua').replaceChildren(...ra);
  }

  /* ---------- các lá nối với nhau ---------- */
  function khuNoi(L, t) {
    const D = TT.dem(L.da, ND.LA), DIEM = { sang: 2, lung: 1, nang: 0 }, cap = ND.noiCap(L.cach, L.da), goc = ND.NOI_CAP[L.cach], n = L.da.length;
    const dem = h('ul', { class: 'dem dem-' + L.cach }, ['chinh', 'gay', 'coc', 'kiem', 'tien'].filter(b => D[b] || L.cach === 'celtic').map(b => h('li', { class: D[b] ? '' : 'khong' }, hieu(b), h('b', null, String(D[b])), h('span', null, ND.CHAT[b].ten))));
    const cauCap = (t.viTri ? [] : cap).map((c, i) => { const [a, b] = goc[i].la.map(x => L.da[x - 1]), x = DIEM[ND.sacCua(a)], y = DIEM[ND.sacCua(b)]; if ((L.cach === 'baLa' && x === y) || ND.capLa(L.da).slice(0, 4).some(k => goc[i].la.every(v => k.la.includes(v - 1)))) return null; return h('li', null, h('div', { class: 'cap-anh', 'aria-hidden': 'true' }, anhLa(a.thuTu, a.nguoc), anhLa(b.thuTu, b.nguoc)), h('p', doc(KB.noiCap(goc[i], y > x ? 'len' : y < x ? 'xuong' : 'ngang')), suaTen(c.loi))); });
    const doi = (t.viTri ? [] : ND.capLa(L.da)).slice(0, 4).map(c => h('li', null, h('div', { class: 'cap-anh', 'aria-hidden': 'true' }, c.la.map(i => anhLa(L.da[i].thuTu, false))), p(c)));
    const cuoi = L.da[n - 1], lc = ND.LA[cuoi.thuTu], tiep = L.cach === 'celtic' ? h('div', { class: 'them-luot' }, p(L.lan2 ? CAU.hetLuot[0] : lc.hang && lc.hang !== 'at' ? CAU.so10HoangGia[0] : CAU.so10MoHo[0]), L.lan2 ? null : nut('Lấy ' + lc.tenViet + ' làm lá chủ, trải thêm một lượt', () => { const c = cuoi.thuTu; veDauNhe(); batDau('celtic', c, true); }, 'nut nut-phu')) : null;
    const gom = t.viTri ? [] : t.gom, nhin = HB.nhinBan(ND, L.cach, L.da, t);   // chọn giữa hai bên thì hai lá là hai lối riêng, cô chỉ nhìn chung cả bàn chứ không nối lá
    if (!gom.length && !nhin.length && !doi.length && !tiep) return null;   // khách chỉ kể chuyện, cô không có câu gom nào thì đừng để khung trống
    return h('section', { class: 'khu noi-bai', id: 'noi-bai', 'aria-labelledby': 'noi-bai-ten' }, h('div', { class: 'khung' },
      h('div', { class: 'dau-khu' }, h('h2', { id: 'noi-bai-ten' }, n === 3 ? 'Cô gom ba lá lại cho bạn' : 'Cô gom cả bàn lại cho bạn')), choNghe('noi-bai'),
      h('div', { class: 'noi-loi' }, h('div', { class: 'nl-ban' }, gom.length ? h('p', { class: 'nl-gom' }, gom.map((g, i) => [i ? ' ' : null, h('span', doc(), g.loi)])) : null, nhin.map(x => p(x))), h('ul', { class: 'cap' }, doi.slice(0, 2))), h('details', { class: 'nguon cach-dem' }, h('summary', null, 'Cô đếm thế nào'), h('div', { class: 'nguon-ruot' }, h('p', null, ND.TONG_KET.cachDem.loi, D.nguoc ? ` Lá nằm ngược: ${D.nguoc} trên ${n}.` : ''), dem, cauCap.some(Boolean) ? h('ul', { class: 'cap cap-nho' }, cauCap) : null)), tiep));
  }
  function veDauNhe() { const b = luot && luot.ban; luot = null; if (b) b.thuSo(); $('ket-qua').replaceChildren(); $('bam-la').replaceChildren(); $('thiep').replaceChildren(); }

  function khuKet(L, t) {
    return h('section', { class: 'khu ket', id: 'ket', 'aria-labelledby': 'ket-ten' }, h('div', { class: 'khung' },
      h('h2', { id: 'ket-ten' }, 'Việc nhỏ bạn mang về'), choNghe('ket'), t.chan ? null : p(t.nhac, 'ket-nhac'), t.chan ? p(t.viec, 'ket-chot') : h('p', { class: 'ket-chot' }, t.viec.loi),   // việc này cô đã nói ở đầu, ở đây chỉ ghi lại cho nhớ, không đọc lần nữa
      t.chan || L.da.length < 2 ? null : p(CAU.ket[2], 'ket-hoi'),
      h('div', { class: 'ket-duoi' }, h('div', null, t.chan ? null : p(t.ghiChu), p(CAU.ket[1]), p(CAU.dangLo[0])), h('div', null, p(CAU.rutLai[0]), nut('Hỏi chuyện khác', veDau)))));
  }

  /* ================= PHẦN LÚC NÀO CŨNG CÓ ================= */
  function khuBoBai() {
    const BO = ['chinh', 'gay', 'coc', 'kiem', 'tien'], luoi = h('div', { class: 'bb-luoi', id: 'bb-luoi', role: 'tabpanel', tabindex: '-1' }), mo = h('p', { class: 'dan' }), tab = BO.map(b => h('button', { type: 'button', role: 'tab', id: 'tab-' + b, 'aria-controls': 'bb-luoi', onclick: () => chonBo(b) }, hieu(b), h('span', null, ND.CHAT[b].ten)));
    // Lưới bài chiếm sẵn đủ chỗ ngay từ đầu, kẻo cuộn xuống thì trang dài ra giữa chừng và dừng hụt. Chỉ phần hình là đợi khách cuộn gần tới mới dựng.
    let roi = false; const TRONG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22500%22/%3E', oHinh = l => h('img', { src: roi ? LV.anh(l.ma) : TRONG, 'data-ma': l.ma, alt: '', width: 300, height: 500, decoding: 'async', draggable: 'false' });
    const chonBo = b => { tab.forEach((t, i) => { const d = BO[i] === b; t.setAttribute('aria-selected', d); t.tabIndex = d ? 0 : -1; }); mo.textContent = ND.CHAT[b].moTa.loi; luoi.setAttribute('aria-labelledby', 'tab-' + b); luoi.replaceChildren(...ND.LA.filter(l => l.bo === b).map(l => h('button', { type: 'button', class: 'bb-la', onclick: () => moLa(l.thuTu) }, oHinh(l), h('span', null, l.tenAnh, h('small', null, l.tenViet))))); };
    const day = h('div', { class: 'bb-tab', role: 'tablist', 'aria-label': 'Ẩn chính và bốn chất' }, tab); day.addEventListener('keydown', e => { const i = tab.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: BO.length - 1 }[e.key]; if (i < 0 || j == null) return; e.preventDefault(); const q = (j + BO.length) % BO.length; chonBo(BO[q]); tab[q].focus(); });
    const H = Object.values(ND.HANG);
    $('bo-bai').append(h('div', { class: 'khung' }, h('div', { class: 'dau-khu' }, h('h2', { id: 'bo-bai-ten' }, 'Bảy mươi tám lá'), mo), day, luoi, h('dl', { class: 'hang' }, H.map(x => h('div', null, h('dt', null, x.ten), h('dd', null, x.moTa.loi))))));
    chonBo('chinh'); const m = () => { if (!roi) { roi = true; luoi.querySelectorAll('img').forEach(a => { a.src = LV.anh(a.dataset.ma); }); } }; if ('IntersectionObserver' in window) { const o = new IntersectionObserver(d => { if (d[0].isIntersecting) { o.disconnect(); m(); } }, { rootMargin: '900px' }); o.observe($('bo-bai')); } else m();
  }

  const hop = $('hop-la'); let veCho = null, moLuc = 0, hopChieu = 'xuoi';
  function moLa(i) {
    const l = ND.LA[i], bo = ND.LA.filter(x => x.bo === l.bo), q = bo.indexOf(l), sang = d => moLa(bo[(q + d + bo.length) % bo.length].thuTu); if (!hop.open) { veCho = document.activeElement; hopChieu = 'xuoi'; }
    const TEN = { motMinh: 'Tình cảm, đang một mình', coDoi: 'Tình cảm, đang có đôi', viec: 'Công việc', tien: 'Tiền bạc', chung: 'Chuyện khác', khuyen: 'Cô khuyên' };
    const nghia = c => { const O = l.loi[c]; return h('div', { class: 'hl-chieu', 'data-chieu': c, hidden: c !== hopChieu }, p(O.gon, 'dl-chinh'), h('p', { class: 'dl-khoa' }, l.tuKhoa[c].map((x, k) => k ? thuong(x) : x).join(', ') + '.'), p(O.tranh), h('dl', { class: 'hl-muc' }, Object.keys(TEN).map(m => h('div', null, h('dt', null, TEN[m]), h('dd', null, O[m].loi)))), p(l.nhacThem, 'dl-nho')); };
    const doi = ['xuoi', 'nguoc'].map(c => h('button', { type: 'button', 'aria-pressed': String(c === hopChieu), onclick: () => { hopChieu = c; doi.forEach((b, i) => b.setAttribute('aria-pressed', String(['xuoi', 'nguoc'][i] === c))); hop.querySelectorAll('.hl-chieu').forEach(e => { e.hidden = e.dataset.chieu !== c; }); hop.querySelector('.hl-anh').classList.toggle('nguoc', c === 'nguoc'); } }, c === 'xuoi' ? 'Chiều xuôi' : 'Chiều ngược'));
    hop.replaceChildren(h('div', { class: 'hl-ruot' }, chuDep(anhLa(i, hopChieu === 'nguoc', 'hl-anh', l.hinh.loi), l.ma), h('div', { class: 'hl-loi' }, h('h2', { id: 'hop-la-ten', tabindex: '-1' }, l.tenAnh), h('p', { class: 'hl-anh-ten' }, l.tenViet + (l.tenKhac.length ? '. Còn gọi là ' + l.tenKhac.join(', ') : '') + '.'), h('div', { class: 'chon-chuyen hl-doi', role: 'group', 'aria-label': 'Chiều của lá' }, h('div', null, doi)), p(l.noiTruoc, 'dl-truoc'), nghia('xuoi'), nghia('nguoc'))),
      h('div', { class: 'hl-nut' }, nut(mui(true), () => sang(-1), 'nut nut-phu nut-mui', { 'aria-label': 'Lá trước' }), nut('Đóng', () => hop.close(), 'nut'), nut(mui(false), () => sang(1), 'nut nut-phu nut-mui', { 'aria-label': 'Lá sau' })));
    if (!hop.open) { moLuc = performance.now(); hop.showModal(); document.documentElement.classList.add('khoa-cuon'); } hop.scrollTop = 0; $('hop-la-ten').focus({ preventScroll: true });
  }
  hop.addEventListener('close', () => { if (hop.open) return; document.documentElement.classList.remove('khoa-cuon'); hop.replaceChildren(); if (veCho) veCho.focus({ preventScroll: true }); }); hop.addEventListener('click', e => { if (e.target === hop && performance.now() - moLuc > 500) hop.close(); });   // bấm đúp vào lá sát mép: cú thứ hai rơi ra ngoài hộp, bỏ qua kẻo hộp vừa mở đã đóng

  function chan() { $('chan').append(h('div', { class: 'khung' }, h('p', { class: 'chan-loi' }, CAU.chao[0].loi), h('div', { class: 'chan-nut' }, nut('Trải bài', () => { if (san.dataset.trang === 'xong') veDau(); else { scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); form.querySelector('input:checked').focus({ preventScroll: true }); } }), h('a', { href: $('ve-ban-tron').getAttribute('href'), class: 'nut nut-phu', id: 've-cuoi' }, 'Về bàn tròn')), h('p', { class: 'ghi-cong' }, 'Xem bài để vui và để ngẫm, chưa ai chứng minh được lá bài đoán trúng chuyện sắp tới. Chuyện sức khỏe, giấy tờ, tiền lớn thì bạn hỏi người có chuyên môn. Câu bạn hỏi không được lưu lại. Tranh lá bài vẽ lại theo Pamela Colman Smith, 1909.'))); }
  khuBoBai(); chan();

  /* nút nghe chỉ có khi đã thu giọng: có am-thanh/muc-luc.js thì mới nạp giong-doc.js */
  addEventListener('load', () => { const nap = (src, ok) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => s.remove(); document.head.append(s); }; if (document.documentElement.dataset.giong !== 'chua') nap('am-thanh/muc-luc.js', () => { if (window.AM_THANH) nap('giong-doc.js', () => gaNghe()); }); });

  /* ---------- cho khoi-dong.js ---------- */
  window.Trang = {
    giam, get cach() { return luot ? luot.cach : cachChon(); }, get luot() { return luot; }, datBamLa, veDau,
    co3D(b) { xong3D = b; },
    doiBan() { if (!luot || !luot.ban || !luot.b) return; const B = KH.banBai(luot.cach); if (B.hep !== luot.b.hep || B.cung.length !== luot.b.cung.length) { luot.b = B; luot.ban.doiBan(B); } else if (luot.ban === ban2) ban2.doiBan(B); },
    /** Cảnh 3D tắt giữa chừng: chuyển cả ván sang bàn 2D, lá nào ra lá nào vẫn y nguyên. */
    mat3D() { const L = luot; xong3D = false; if (!L || !L.ban || L.ban === ban2) return; const cu = L.ban, b2 = lay2D(); san.dataset.ve = '2d'; const lat = L.da.map(d => ({ ma: ND.LA[d.thuTu].ma, nguoc: d.nguoc })), tr = san.dataset.trang; L.ban = b2; b2.noiTiep(L.b, L.bo.la.length, tr === 'chon' ? 'xoe' : 'xap', lat, L.laChu != null ? ND.LA[L.laChu].ma : null, L.da.map(d => d.k)); void cu; dispatchEvent(new Event('doi-trang')); }
  };
})();
