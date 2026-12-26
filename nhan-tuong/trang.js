/* Phần chữ của trang: tờ phiếu, bảng chọn nét, buổi xem, phần hỏi bà thêm, bản đồ khuôn mặt và các khu đọc thêm. Mọi câu lấy từ noi-dung.js, thứ tự nói ở kich-ban.js; tệp này không viết lời nào của môn.
   Chỗ nào bà nói thành tiếng thì mang data-doc. Mỗi khu nghe được là một khối riêng (data-doc-rieng): nghe hết khối ấy thì dừng, không tự đọc sang khối khác.
   Lựa chọn của khách chỉ nằm trong bộ nhớ của trang đang mở: không cất lại, không lên thanh địa chỉ, không gửi đi đâu. Đóng trang là hết.
   Cảnh 3D (khoi-dong.js) nghe sự kiện doi-trang và đọc window.Trang; không có 3D thì khuôn mặt vẽ bằng nét (net-ve.js) thế chỗ. */
(function () {
  'use strict';
  const N = window.NoiDung, TN = window.TinhNet, NV = window.NetVe, KB = window.KichBan, C = N.CHU, G = N.CHUNG, $ = id => document.getElementById(id);
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches, san = $('san'), SVGNS = 'http://www.w3.org/2000/svg';
  function h(ten, tt, ...con) { const e = document.createElement(ten); for (const k in tt || {}) { const v = tt[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...con.flat(3).filter(x => x != null && x !== false)); return e; }
  const hinh = (lop, chuoi) => { const e = h('span', { class: lop, 'aria-hidden': 'true' }); e.innerHTML = chuoi; return e; };   // chuoi luôn do net-ve.js sinh từ các con số, không có chữ của ai trong đó
  const doan = (d, tt, the = 'p') => h(the, { 'data-doc': '', ...tt }, d.chu), chuIn = (d, tt, the = 'p') => h(the, tt, d.chu), dien = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const bieu = (d, co = 22) => { const s = document.createElementNS(SVGNS, 'svg'), p = document.createElementNS(SVGNS, 'path'); for (const [k, v] of [['viewBox', '0 0 24 24'], ['width', co], ['height', co], ['aria-hidden', 'true']]) s.setAttribute(k, v); p.setAttribute('d', d); s.append(p); s.classList.add('bieu'); return s; };
  const TRAI = 'M14.5 5L8 12l6.5 7', PHAI = 'M9.5 5L16 12l-6.5 7';
  function nutNghe(khu, nhan) { try { const n = window.GiongDoc && window.GiongDoc.nut(khu, nhan); return n ? h('div', { class: 'cho-nghe' }, n) : null; } catch (e) { return null; } }

  /* ---------- trạng thái ---------- */
  const S = { trang: 'cho', bo: null, luot: 1, chon: {}, mau: false, nghieng: false, tuKetQua: false };
  const nghe = () => dispatchEvent(new Event('doi-trang'));
  const thanhLucChon = () => TN.ghep(TN.daChon(S.chon)), thanhKetQua = () => TN.ghep(TN.daChon(S.chon), TN.HE_SO);
  const im = () => { try { window.GiongDoc && window.GiongDoc.dung && window.GiongDoc.dung(); } catch (e) { /* chưa có giọng đọc */ } };
  // Khách bấm tắt hay tạm dừng giọng, hoặc nặn khuôn mặt khác, thì bà im cho tới khi khách tự bấm nghe lại.
  let daNghe = false;
  document.addEventListener('click', e => { const n = e.target.closest && e.target.closest('.gd-nut, .gd-tat, .gd-choi'); if (!n) return; const t = n.closest('.gd-thanh'); daNghe = !n.classList.contains('gd-tat') && (n.dataset.tt || (t && t.dataset.tt)) !== 'doc'; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.closest && e.target.closest('.gd-thanh')) daNghe = false; }, true);
  function hoiThem(id) {                                       // bấm một nút hỏi: tới chỗ bà trả lời; khách đang nghe bằng tiếng thì bà nói luôn
    im(); bayHet(); const o = $(id); if (!o) return; o.scrollIntoView({ behavior: giam ? 'instant' : 'smooth', block: 'start' }); const t = o.querySelector('h2, h3, h4'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
    try { const n = daNghe && o.querySelector('[data-doc]') && window.GiongDoc && window.GiongDoc.nut(id); if (n) n.click(); } catch (e) { /* không có giọng thì khách đọc bằng mắt */ }
  }
  function datTrang(t, bo) { S.trang = t; S.bo = bo || null; san.dataset.trang = t; if (bo) san.dataset.bo = bo; else delete san.dataset.bo; document.body.dataset.trang = t; ghiBuoc(); chanTrang(); }
  function chanTrang() { const x = S.trang === 'xong' && !S.mau; $('ct-loi').textContent = (x ? G.tamBiet[0] : N.CHAN_TRANG.loi).chu; x ? $('ct-loi').setAttribute('data-doc', '') : $('ct-loi').removeAttribute('data-doc'); $('ct-nut').textContent = x ? C.nanLai : S.trang === 'xong' ? C.nanCuaToi : C.batDau; }

  /* Nút Quay lại của trình duyệt lùi một bước trong trang thay vì rời trang. Lịch sử chỉ ghi { nt: 1 }, nghĩa là "đang soi": không ghi khách chọn gì, địa chỉ không đổi. */
  const dangSoi = () => { try { return !!(history.state && history.state.nt); } catch (e) { return false; } };
  function ghiBuoc() { if (S.trang !== 'cho' && !dangSoi()) try { history.pushState({ nt: 1 }, ''); } catch (e) { /* mở bằng file:// có trình duyệt không cho, khi ấy nút Quay lại rời trang như thường */ } }
  let neo = location.hash;
  addEventListener('popstate', () => {
    const doiNeo = neo !== location.hash; neo = location.hash; if (doiNeo || S.trang === 'cho' || dangSoi()) return;   // nhảy tới một khu bên dưới cũng gọi popstate, bỏ qua
    const t = S.trang === 'nan' && !S.tuKetQua && TN.ke(S.bo, -1); if (t) vaoBo(t, 'mo'); else if (S.trang === 'nan' && (S.tuKetQua || S.luot === 2)) xemKe(); else veManDau();
    // xong popstate trình duyệt mới cuộn về chỗ lúc khách bấm Bắt đầu, có khi là cuối trang: giữ câu hỏi trên màn thêm vài khung hình
    let n = 5; (function giu() { scrollTo({ top: san.getBoundingClientRect().top + scrollY, behavior: 'instant' }); if (--n) requestAnimationFrame(giu); })();
  });
  function veManDau() { im(); daNghe = false; luotLo++; clearTimeout(hen); S.nghieng = S.tuKetQua = false; datTrang('cho'); bang.replaceChildren(); $('ket-qua').replaceChildren(); $('ket-qua').hidden = true; noi(); veDau(true); nghe(); ve2D(); $('bat-dau').focus({ preventScroll: true }); }
  const veDau = ngay => { const y = san.getBoundingClientRect().top + scrollY; if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: ngay || giam ? 'instant' : 'smooth' }); };

  /* lời bà nói: một dòng ở chân khung hình, máy đọc màn hình cũng nghe được */
  let hen = 0; const loiBa = $('loi-ba');
  function noi(...ds) {                                       // nhiều câu thì hiện lần lượt, câu trước đủ lâu để đọc xong
    clearTimeout(hen); ds = ds.flat().filter(Boolean); if (!ds.length) { loiBa.hidden = true; loiBa.replaceChildren(); return; }
    (function mot(i) { loiBa.replaceChildren(doan(ds[i])); loiBa.hidden = false; if (ds[i + 1]) hen = setTimeout(() => mot(i + 1), 1600 + ds[i].chu.length * 34); })(0);
  }

  /* ---------- khuôn mặt vẽ bằng nét, chỉ dùng khi không có 3D ---------- */
  let co3D = false, sap3D = true, daBao = false;
  function capBao() { $('bao-2d').hidden = co3D || sap3D || daBao || S.trang !== 'nan'; }   // chỉ nhắc một lần, chọn nét đầu tiên xong là thôi
  function ve2D() {
    const o = $('mat-2d'); if (co3D || sap3D || S.trang === 'cho') { o.replaceChildren(); return; }
    const v = S.trang === 'xong' || S.trang === 'lo' ? thanhKetQua() : thanhLucChon(), dinhBa = S.bo === 'tam-dinh', them = dinhBa && !S.nghieng ? NV.vachDinh(v).map(y => `<path class="vach" d="M-.62 ${-y}H.62"/>`).join('') : '';
    o.innerHTML = NV.ve(v, { nhin: S.nghieng ? 'nghieng' : 'thang', day: .0085, them });
  }

  /* ---------- màn đầu ---------- */
  $('bat-dau').addEventListener('click', () => batDau()); $('xem-mau').addEventListener('click', () => xemMau());
  function batDau(luot = 1, bo) { S.luot = luot; if (S.mau) { S.chon = {}; S.mau = false; } vaoBo(bo || TN.LUOT[luot][0], luot === 1 && !bo ? 'dau' : 'mo'); }
  function xemMau() { S.chon = Object.fromEntries(N.MAU.map(id => [TN.boCua(id), id])); S.mau = true; S.luot = 1; dotLo(); }

  /* ---------- bảng chọn nét ---------- */
  const bang = $('bang-chon'); let lucBay = 0;
  function vaoBo(id, kieu) {
    im(); const doi = S.trang !== 'nan', truoc = S.bo; S.nghieng = false; datTrang('nan', id); veBang(); $('ket-qua').replaceChildren(); $('ket-qua').hidden = true; if (doi) veDau(true);
    const b = N.timBo(id); if (kieu === 'tiep' && truoc) noi(N.timBo(truoc).noiTiep, b.loiDan); else if (kieu === 'bo') noi(G.boQua, b.loiDan); else if (kieu === 'doi') noi(G.nanLai, b.loiDan); else noi(kieu === 'dau' && G.chao[0], b.loiDan);   // khách vừa ngồi xuống thì bà chào một câu đã
    nghe(); ve2D(); $('bc-hoi').focus({ preventScroll: true });
  }
  function veBang() {
    lucBay = performance.now(); bang.style.pointerEvents = 'none'; setTimeout(() => { bang.style.pointerEvents = ''; }, 450);   // như trên, cho cú bấm đúp vào nút ở màn đầu
    const b = N.timBo(S.bo), { i, n, luot } = TN.viTri(b.id), dang = S.chon[b.id], het = !TN.ke(b.id, 1);
    const the = b.dang.map(d => h('label', { class: 'dang' }, h('input', { type: 'radio', name: 'dang', value: d.id, ...(d.id === dang ? { checked: true } : {}), onchange: () => chonDang(d.id) }), hinh('dang-hinh', NV.hinhNho(b.id, d.hinh)), h('span', { class: 'dang-chu' }, h('b', null, d.ten), h('span', { class: 'dang-ta' }, d.nhanRa.chu), d.tuyChon ? h('small', null, C.tuyChon) : null)));
    bang.replaceChildren(
      h('div', { class: 'bc-dau' },
        h('p', { class: 'bc-tien' }, h('span', { class: 'bc-cham', 'aria-hidden': 'true' }, TN.LUOT[luot].map((k, j) => h('i', { class: (j + 1 === i ? 'nay' : '') + (S.chon[k] ? ' co' : S.chon[k] === null ? ' trong' : '') }))), dien(C.tienDo, { i, n })),
        h('h2', { id: 'bc-hoi', tabindex: '-1' }, b.cauHoi.chu),
        i === 1 && luot === 1 ? doan(G.soiGuong[0], { class: 'bc-dan' }) : null,
        h('details', { class: 'bc-soi' }, h('summary', null, C.cachSoi), h('p', null, b.cachSoi.chu), i === 1 && luot === 1 ? doan(G.soiGuong[1]) : null)),
      h('p', { class: 'bc-vuot' }, bieu(TRAI, 18), dien(C.vuotNgang, { n: b.dang.length }), bieu(PHAI, 18)),
      h('div', { class: 'bc-dang', role: 'radiogroup', 'data-n': b.dang.length, 'aria-labelledby': 'bc-hoi', 'data-bo': b.id, tabindex: '-1' }, the),
      h('div', { class: 'bc-nut' }, nutBang(b, dang, het)));
    giuaThe(true);
  }
  // điện thoại: đưa thẻ đang chọn về giữa hàng
  function giuaThe(ngay) { const c = bang.querySelector('input:checked'); if (c && Khung.hep()) requestAnimationFrame(() => { const l = c.closest('.dang'), o = l.parentElement; o.scrollTo({ left: l.offsetLeft - (o.clientWidth - l.offsetWidth) / 2, behavior: ngay || giam ? 'instant' : 'smooth' }); }); }
  function nutBang(b, dang, het) {
    const truoc = TN.ke(b.id, -1), sangTiep = kieu => het ? xemKe() : vaoBo(TN.ke(b.id, 1), kieu), voi = () => S.bo !== b.id || performance.now() - lucBay < 450;   // bấm đúp thì cú thứ hai rơi trúng nút của câu sau: bỏ qua cú ấy, kẻo khách mất một câu
    return [
      truoc && !S.tuKetQua ? h('button', { class: 'nut nut-phu nut-lui', type: 'button', onclick: () => { if (!voi()) vaoBo(truoc, 'mo'); }, 'aria-label': C.truoc, title: C.truoc }, bieu(TRAI)) : null,
      dang ? h('button', { class: 'nut-chu', type: 'button', onclick: traGoc }, C.veGoc) : S.tuKetQua ? null : h('button', { class: 'nut nut-phu bc-bo', type: 'button', onclick: () => { if (voi()) return; S.chon[b.id] = null; sangTiep('bo'); } }, C.boQua),
      S.tuKetQua ? h('button', { class: 'nut', type: 'button', onclick: xemKe }, C.xemKe) : dang ? h('button', { class: 'nut bc-tiep', type: 'button', onclick: () => { if (!voi()) sangTiep('tiep'); } }, het ? C.xemKe : C.tiep, het ? null : bieu(PHAI)) : null,
      S.luot === 2 && !S.tuKetQua && !(het && dang) ? h('button', { class: 'nut-chu', type: 'button', onclick: xemKe }, C.duRoi) : null
    ];
  }
  let daDoi = false;
  function chonDang(id) {
    if (S.trang !== 'nan' || TN.boCua(id) !== S.bo) return;   // bảng đang trượt đi mà còn chạm trúng
    const b = N.timBo(S.bo), cu = S.chon[b.id], d = N.timDang(id); S.chon[b.id] = id;
    if (cu && cu !== id && !daDoi) { daDoi = true; noi(G.doiY, d.khiNan, d.loi.chon); } else noi(d.khiNan, d.loi.chon);   // câu đổi ý chỉ nói một lần; nặn xong bà buột miệng một câu
    capNut(); giuaThe(); nghe(); dispatchEvent(new CustomEvent('nan-net', { detail: { id, bo: b.id, lanDau: cu !== id } })); ve2D();
  }
  function traGoc() { if (S.trang !== 'nan') return; const b = N.timBo(S.bo); S.chon[b.id] = undefined; const c = bang.querySelector('input:checked'); if (c) c.checked = false; noi(G.veGoc); capNut(); nghe(); dispatchEvent(new CustomEvent('nan-net', { detail: { id: null, bo: b.id } })); ve2D(); bang.querySelector('.bc-dang').focus({ preventScroll: true }); }
  function capNut() { const b = N.timBo(S.bo); bang.querySelector('.bc-nut').replaceChildren(...nutBang(b, S.chon[b.id], !TN.ke(b.id, 1)).filter(Boolean)); const j = TN.viTri(b.id).i - 1, k = bang.querySelectorAll('.bc-cham i')[j]; if (k) k.className = 'nay' + (S.chon[b.id] ? ' co' : ''); }
  const xemKe = () => dotLo();

  /* ---------- đem nung, rồi ra kết quả ---------- */
  let luotLo = 0;
  async function dotLo() {
    im(); daNghe = false; const l = ++luotLo; S.tuKetQua = false; S.nghieng = false; $('ket-qua').hidden = true; datTrang('lo'); veDau(true); noi(G.dangNan); nghe(); ve2D(); loiBa.focus({ preventScroll: true });
    if (window.canh && co3D) await window.canh.chuyenLo(thanhKetQua()); else await new Promise(ok => setTimeout(ok, giam ? 200 : 2600));
    if (l !== luotLo || S.trang !== 'lo') return; noi(S.mau ? null : G.nanXong); veKetQua();   // xem mẫu thì khách chưa chọn nét nào, bỏ câu nói tới lúc chọn
    datTrang('xong', 'ca'); nghe(); ve2D(); $('kq-tieu-de').focus({ preventScroll: true }); theoDoiThe();
  }

  /** Thẻ của một dáng. o.id: khối nghe riêng; o.vai: 'chinh' | 'hai' nếu buổi xem đã kể rồi; o.doiNet: có nút đổi nét; o.the: thẻ tiêu đề h3 hay h4 */
  function theNet(d, o = {}) {
    const b = N.timBo(TN.boCua(d.id)), H = o.the || 'h3', ke = KB.keNet(d, o.vai), co = k => ke.filter(c => k.includes(c.k)), p = (lop, ds, ...con) => ds.length ? h('div', { class: 'tn-phan ' + lop }, ...con, h('p', null, lien(ds))) : null;
    return h('article', { class: 'the-net', 'data-bo': b.id, id: o.id || null },
      h('div', { class: 'tn-dau' }, hinh('tn-hinh', NV.hinhNho(b.id, d.hinh)), h('div', null, h(H, null, d.ten), h('p', { class: 'tn-ten' }, b.ten + ', tên xưa: ' + b.tenSach), h('p', { class: 'tn-ta' }, d.nhanRa.chu))),
      ke.length ? [nutNghe(o.id, C.ngheKe), p('tn-xua', co(['mo', 'thay', 'xua', 'khen'])), p('tn-manh', co(['canh'])), p('tn-lech', co(['lech'])), p('tn-dan', co(['dan']), h('span', { class: 'nhan' }, C.nhanDan))] : h('p', { class: 'tn-phan' }, C.daKe),
      o.doiNet ? h('div', { class: 'tn-chan' }, h('button', { class: 'nut-chu', type: 'button', 'aria-label': C.doiNet + ': ' + b.ten, onclick: () => { S.tuKetQua = !S.mau; if (S.mau) { S.mau = false; } vaoBo(b.id, 'doi'); } }, C.doiNet)) : null);
  }
  const lien = ds => ds.map((c, i) => [i ? ' ' : null, h('span', { 'data-doc': '', 'data-net': c.bo || null }, c.chu)]);   // mấy câu liền một đoạn, mỗi câu là một tệp tiếng

  /* Màn kết quả: buổi xem trước, nghe hết thì dừng. Rồi tới hỏi bà thêm, mỗi câu trả lời là một khối nghe riêng. */
  function veKetQua() {
    const ds = TN.daChon(S.chon), K = N.KET_QUA, kq = $('ket-qua'), luot2 = TN.LUOT[2].some(k => S.chon[k]), hoiHet = [...TN.LUOT[1], ...(luot2 ? TN.LUOT[2] : [])], trong = hoiHet.filter(k => !S.chon[k]).map(k => N.timBo(k)), them = !luot2 && !S.mau;
    const c = KB.chon(ds), vai = id => id === c.chinh ? 'chinh' : c.hai && id === c.hai.id ? 'hai' : '', cac = ds.map(id => N.timDang(id)), coLech = cac.filter(d => d.loi.lech);
    const veDoan = d => d.k === 'dan' ? h('div', { class: 'bn-dan' }, h('span', { class: 'nhan' }, C.nhanDan), h('p', null, lien(d.cau))) : h('p', { class: 'bn bn-' + d.k }, lien(d.cau));
    const nut = (chu, id) => h('button', { class: 'nut-hoi', type: 'button', 'data-toi': id, onclick: () => hoiThem(id) }, chu), O = ['diLam', 'nguoiNha', 'lucMet'];
    const khoi = (id, ten, ...con) => h('article', { class: 'the-net kq-khoi', 'data-bo': 'ca', id }, h('h4', null, ten), nutNghe(id, C.ngheKe), con);
    kq.replaceChildren(...[
      h('div', { class: 'kq-mo', 'data-bo': 'ca' },
        S.mau ? h('p', { class: 'kq-mau' }, C.dangMau, ' ', h('button', { class: 'nut-chu', type: 'button', onclick: () => batDau() }, C.nanCuaToi)) : null,
        h('h2', { id: 'kq-tieu-de', tabindex: '-1' }, K.tieuDe), S.mau ? null : chuIn(K.khongPhaiBan, { class: 'kq-khong' }),
        h('div', { class: 'kq-gom giay', id: 'buoi-xem', 'aria-labelledby': 'kq-tieu-de' }, nutNghe('buoi-xem', C.nghe), h('div', { class: 'buoi-noi' }, KB.buoiXem(ds, S.mau).map(veDoan)),
          h('div', { class: 'hoi-them', role: 'group', 'aria-labelledby': 'hoi-de' }, h('h3', { id: 'hoi-de' }, C.hoiThem), doan(G.raHoiThem[0], { 'data-doc-keo': '.hoi-chon' }),
            h('div', { class: 'hoi-chon' }, ds.length ? O.map(o => nut(C[o], 'hd-' + o)) : null, cac.filter(d => vai(d.id) !== 'chinh').map(d => nut(N.timBo(TN.boCua(d.id)).ten, 'net-' + TN.boCua(d.id))), ds.length ? nut(C.viSao, 'vi-sao') : nut(C.moDang, 'kham-pha'), coLech.length ? nut(C.sachLech, 'sach-lech') : null, nut(C.nguoiXua, 'cach-xem'), nut(C.coDung, 'noi-thang'), them ? nut(C.themNet, 'them-net') : null)))),
      ds.length ? h('div', { class: 'kq-the' }, O.map(o => khoi('hd-' + o, C[o], h('p', { class: 'tn-phan' }, lien(KB.chuDe(c.chuDe, o)))))) : null,
      ds.length ? h('div', { class: 'kq-the' }, h('h3', { class: 'kq-doc', id: 'doc-ky' }, C.keTiep), cac.map(d => theNet(d, { id: 'net-' + TN.boCua(d.id), vai: vai(d.id), doiNet: true, the: 'h4' }))) : null,
      trong.length ? h('ul', { class: 'kq-trong' }, trong.map(b => h('li', null, h('b', null, b.ten), h('span', null, C.nhanBoTrong), h('button', { class: 'nut-chu', type: 'button', 'aria-label': C.batDau + ': ' + b.ten, onclick: () => { S.tuKetQua = true; vaoBo(b.id, 'mo'); } }, 'Soi chỗ này')))) : null,
      ds.length ? h('div', { class: 'kq-the' }, khoi('vi-sao', C.viSao, cac.map(d => N.timBo(TN.boCua(d.id))).map(b => h('div', { class: 'tn-phan' }, h('span', { class: 'nhan' }, b.ten), doan(b.viSao, { 'data-net': b.id })))),
        coLech.length ? khoi('sach-lech', C.sachLech, h('p', { class: 'tn-phan' }, lien(G.sachLech))) : null) : null,
      h('div', { class: 'kq-them', 'data-bo': 'ca', id: 'them-net' }, them ? [h('h3', null, C.themNet), nutNghe('them-net', C.ngheKe), h('p', null, lien(G.moiThem))] : null,
        h('div', { class: 'hang-nut' }, S.mau ? h('button', { class: 'nut', type: 'button', onclick: () => batDau() }, C.nanCuaToi) : luot2 ? null : h('button', { class: 'nut', type: 'button', onclick: () => batDau(2) }, C.themSau), S.mau ? null : h('button', { class: 'nut nut-phu', type: 'button', onclick: nanLai }, C.nanLai)))].filter(Boolean));
    kq.hidden = false;
  }
  function nanLai() { S.chon = {}; S.mau = false; S.tuKetQua = false; dispatchEvent(new CustomEvent('nan-net', { detail: { id: null } })); batDau(); }

  // đọc tới thẻ nào thì khuôn mặt quay cho xem chỗ ấy
  let mat = null, dangNoi = false;
  function doiBo(b) { if (S.trang !== 'xong' || san.dataset.bo === b) return; S.bo = b; san.dataset.bo = b; S.nghieng = false; nghe(); ve2D(); }
  addEventListener('doc-toi', e => { const o = e.detail, r = o && o.closest('#ket-qua'), cu = dangNoi; dangNoi = !!r; if (r) doiBo(o.dataset.net || o.closest('[data-bo]').dataset.bo || 'ca'); else if (cu) doiBo('ca'); });   // bà nói tới nét nào thì khuôn mặt quay cho xem nét ấy
  function theoDoiThe() {
    if (mat) mat.disconnect(); const ds = [...$('ket-qua').querySelectorAll('[data-bo]')], thay = new Map();
    mat = new IntersectionObserver(es => { es.forEach(e => thay.set(e.target, e.isIntersecting ? e.intersectionRatio * e.boundingClientRect.height : 0)); let a = null, m = 0; for (const e of ds) { const k = thay.get(e) || 0; if (k > m) { m = k; a = e; } } if (a && !dangNoi && S.trang === 'xong' && san.dataset.bo !== a.dataset.bo) { ds.forEach(e => e.classList.toggle('dang-xem', e === a && a.classList.contains('the-net'))); doiBo(a.dataset.bo); } }, { rootMargin: Khung.hep() ? '-45% 0px -8% 0px' : '-18% 0px -18% 0px', threshold: [0, .1, .25, .5, .75, 1] });
    ds.forEach(e => mat.observe(e));
  }

  /* ---------- nhìn thẳng, quay nghiêng ---------- */
  for (const [id, b] of [['nhin-thang', false], ['nhin-nghieng', true]]) $(id).addEventListener('click', () => { S.nghieng = b; dispatchEvent(new Event('doi-huong')); capHuong(); ve2D(); });
  let huongThat = null;   // cảnh 3D báo khuôn mặt đang quay nghiêng thật hay không, nút sáng theo đó
  function capHuong() { const n = co3D && huongThat !== null ? huongThat : S.nghieng; $('nhin-thang').setAttribute('aria-pressed', String(!n)); $('nhin-nghieng').setAttribute('aria-pressed', String(n)); }
  addEventListener('doi-trang', capHuong);

  /* ---------- bản đồ khuôn mặt ---------- */
  const DIEM = { tai: [[-.505, .05], [.505, .05]], 'long-may': [[-.225, .272], [.225, .272]], mat: [[-.232, .128], [.232, .128]], mui: [[0, -.118]], mieng: [[0, -.335]], tran: [[0, .49]], cam: [[0, -.55]], 'go-ma': [[-.315, -.012], [.315, -.012]], 'an-duong': [[0, .235]] };
  function banDo(m) {
    if (m.id === 'nam-hinh') { const b = N.timBo('dang-mat'); return h('div', { class: 'bd-nam' }, b.dang.map(d => h('figure', null, hinh('bd-hinh', NV.hinhNho('dang-mat', d.hinh)), h('figcaption', null, d.ten)))); }
    const K = [-.70, -.78, 1.40, 1.92], ty = (x, y) => `left:${((x - K[0]) / K[2] * 100).toFixed(2)}%;top:${((K[1] + K[3] - y) / K[3] * 100).toFixed(2)}%`, o = h('div', { class: 'bd-mat' });
    o.append(hinh('bd-hinh', NV.ve({}, { khung: K, them: m.id === 'tam-dinh' ? NV.vachDinh({}).map(y => `<path class="vach" d="M-.68 ${-y}H.68"/>`).join('') : '' })));
    if (m.id === 'tam-dinh') { const y = NV.vachDinh({}); C.vach.forEach((t, i) => o.append(h('span', { class: 'bd-vach', style: ty(.70, (y[i] + y[i + 1]) / 2) }, t))); }
    else m.diem.forEach(([k], i) => DIEM[k].forEach(p => o.append(h('span', { class: 'bd-diem', style: ty(...p), 'aria-hidden': 'true' }, String(i + 1)))));
    return o;
  }
  function veCachXem() {
    const X = N.CACH_XEM, khu = $('cach-xem-ruot'), trai = h('div', { class: 'cx-hinh giay' }), tab = [], muc = [];
    const mo = (i, tieu, bam) => { if (bam) im(); tab.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; muc[j].hidden = i !== j; }); trai.replaceChildren(banDo(X.muc[i])); if (tieu) tab[i].focus(); };
    X.muc.forEach((m, i) => { tab.push(h('button', { type: 'button', role: 'tab', id: 'cx-t-' + m.id, 'aria-controls': 'cx-m-' + m.id, onclick: () => mo(i, false, true), onkeydown: e => { const b = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (b) { e.preventDefault(); mo((i + b + X.muc.length) % X.muc.length, true, true); } } }, m.ten));
      muc.push(h('div', { class: 'cx-muc', role: 'tabpanel', id: 'cx-m-' + m.id, 'aria-labelledby': 'cx-t-' + m.id }, h('p', null, lien(m.cau)), m.id === 'nam-hinh' || m.id === 'tam-dinh' ? null : h('ol', { class: 'cx-diem' }, m.diem.map(([k, t]) => h('li', null, h('b', null, N.timBo(k).ten), h('span', null, t)))))); });
    khu.replaceChildren(h('div', { class: 'cx-chu' }, h('h2', null, X.tieuDe), chuIn(X.dan, { class: 'dan' }), nutNghe('cach-xem', C.ngheKe), doan(G.raCachXem[0]), h('div', { class: 'cx-tab', role: 'tablist', 'aria-label': X.tieuDe }, tab), muc, chuIn(X.nhac, { class: 'cx-nhac' })), trai); mo(0);
  }

  /* ---------- năm mươi mốt dáng nét ---------- */
  function veKhamPha() {
    const X = N.KHAM_PHA, khu = $('kham-pha-ruot'), luoi = h('div', { class: 'kp-luoi' }), doc = h('div', { class: 'kp-doc' }), nut = [];
    const moDang = (d, cuon) => { if (cuon) im(); luoi.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === d.id))); doc.replaceChildren(theNet(d, { the: 'h3', id: 'kp-the' })); if (cuon && Khung.hep()) doc.scrollIntoView({ behavior: giam ? 'instant' : 'smooth', block: 'nearest' }); };
    const moBo = (b, i, bam) => { if (bam) im(); nut.forEach((n, j) => n.setAttribute('aria-pressed', String(i === j))); $('kp-y').replaceChildren(doan(b.viSao)); luoi.replaceChildren(...b.dang.map(d => h('button', { type: 'button', class: 'kp-dang', 'data-id': d.id, onclick: () => moDang(d, true) }, hinh('dang-hinh', NV.hinhNho(b.id, d.hinh)), h('span', null, d.ten)))); moDang(b.dang[0]); };
    const hang = h('div', { class: 'kp-bo', role: 'group', 'aria-label': X.tieuDe }, N.BO_PHAN.map((b, i) => { const n = h('button', { type: 'button', onclick: () => moBo(b, i, true) }, b.ten); nut.push(n); return n; }));
    khu.replaceChildren(h('div', { class: 'kp-dau' }, h('h2', null, X.tieuDe), chuIn(X.dan, { class: 'dan' })), hang, h('div', { class: 'kp-hai' }, h('div', null, h('div', { id: 'kp-y', class: 'kp-y' }), luoi), doc)); moBo(N.BO_PHAN[0], 0);
  }

  /* ---------- nói thẳng, chân trang ---------- */
  function veKhoaHoc() {
    const X = N.KHOA_HOC, d = x => h('div', { class: 'kh-doan' }, doan(x));
    $('noi-thang-ruot').replaceChildren(h('h2', null, X.tieuDe), nutNghe('noi-thang', C.ngheKe) || '', doan(G.raCoDung[0]), h('div', { class: 'kh-cot' }, X.doan.map(d)), h('div', { class: 'kh-xua giay' }, h('h3', null, X.sachXua.tieuDe), X.sachXua.doan.map(d)), doan(G.dungXetAi[0], { class: 'kh-dan' }));
  }
  /* hai tấm nền vẽ tại chỗ: giấy dó có sợi, và đất nung có vết ngón tay miết */
  (function () {
    let hat = 5; const ngau = () => (hat = hat * 16807 % 2147483647) / 2147483647, W = 420, nen = (ten, ve) => { const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); for (const [dx, dy] of [[0, 0], [W, 0], [0, W], [W, W]]) { hat = 5; x.save(); x.translate(-dx, -dy); ve(x); x.restore(); } document.documentElement.style.setProperty(ten, `url(${c.toDataURL('image/webp', .7)})`); };
    const vet = (x, n, dai, day, mau) => { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = ngau() * W * 1.5, b = ngau() * W * 1.5, g = ngau() * 6.28, d = dai * (.3 + ngau()); x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * d * .5 + (ngau() - .5) * d * .7, b + Math.sin(g) * d * .5 + (ngau() - .5) * d * .7, a + Math.cos(g) * d, b + Math.sin(g) * d); x.strokeStyle = mau(i, ngau()); x.lineWidth = day * (.5 + ngau()); x.stroke(); } };
    nen('--anh-giay', x => { vet(x, 260, 46, 1, (i, k) => i % 3 ? `rgba(134,92,44,${.05 + k * .10})` : `rgba(255,252,236,${.15 + k * .25})`); vet(x, 26, 9, 2, () => 'rgba(96,58,24,.16)'); });
    nen('--anh-dat', x => { vet(x, 120, 190, 13, (i, k) => i % 2 ? `rgba(30,10,4,${.03 + k * .05})` : `rgba(255,176,120,${.02 + k * .035})`); vet(x, 260, 2, 2, (i, k) => i % 2 ? 'rgba(20,6,2,.22)' : 'rgba(255,190,140,.12)'); });
  })();

  // chữ của màn đầu: sẵn trong index.html (nguon/ghep-trang.cjs ghi vào), đặt lại ở đây để lỡ quên ghép thì khách vẫn thấy lời mới nhất
  { const M = N.MAN_DAU, d = (id, t) => { const e = $(id); if (e && e.textContent.trim() !== t) e.textContent = t; }; document.title = N.TRANG.tieuDe; $('loi-moi').replaceChildren(...M.loiMoi.flatMap((t, i) => [i ? ' ' : '', h('span', null, t)])); d('ph-tieu-de', M.phieuTieuDe); d('ph-dan', G.chao[1].chu); d('ph-nam', M.namNet.chu); d('ph-khong', M.khongAnh.chu); d('ph-thang', M.noiThang.chu); d('bat-dau', C.batDau); d('xem-mau', C.xemThu); d('nhin-thang', C.nhinThang); d('nhin-nghieng', C.nhinNghieng); d('ct-ghi', N.CHAN_TRANG.chiThamKhao.chu); d('bo-qua', N.TRANG.boQua); document.querySelectorAll('[data-chu]').forEach(e => { e.textContent = C[e.dataset.chu]; }); }
  $('ph-ve').innerHTML = NV.ve({}, { khung: [-.62, -.70, 1.24, 1.86], day: .010 });
  $('ct-nut').addEventListener('click', () => nanLai());
  $('bo-qua').addEventListener('click', e => { e.preventDefault(); if (S.trang === 'cho') $('bat-dau').focus(); else (bang.querySelector('input') || $('kq-tieu-de') || loiBa).focus(); });

  // các khu ở dưới nặng hình vẽ: đợi khung đầu hiện xong rồi mới bày, và chỉ bày khi sắp tới
  const khu = [['cach-xem', veCachXem], ['kham-pha', veKhamPha], ['noi-thang', veKhoaHoc]], xongKhu = new Set(), bay = i => { if (!xongKhu.has(i)) { xongKhu.add(i); khu[i][1](); } };
  const bayHet = () => khu.forEach((_, i) => bay(i)); (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { let i = 0; (function mot() { if (i < khu.length) { bay(i++); setTimeout(mot, 60); } else if (location.hash.length > 1) { const e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); } })(); }, { timeout: 1500 });
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', bayHet));

  window.Trang = { S, giam, thanhLucChon, thanhKetQua, get trang() { return S.trang; },
    /** khoi-dong.js báo: sẽ có 3D không, và 3D đang hiện hay không */
    baoHuong(n) { huongThat = n; capHuong(); },
    co3D(b, chac) { co3D = b; if (b || chac) sap3D = false; document.documentElement.classList.toggle('co-3d', b); capBao(); ve2D(); },
    ve2D, vaoBo, dotLo, xemMau, nanLai, bayLai() { xongKhu.forEach(i => khu[i][1]()); if (S.trang === 'xong') { veKetQua(); theoDoiThe(); } } };
  addEventListener('doi-trang', capBao); addEventListener('nan-net', e => { if (e.detail.id && !co3D) { daBao = true; capBao(); } });
  $('bao-2d').textContent = C.khong3d; datTrang('cho'); capHuong();
})();
