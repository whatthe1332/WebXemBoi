/* Phần chữ của trang Chiêm tinh: biểu mẫu, bảng ba cung, các khu đọc kỹ. Không phụ thuộc 3D: có cảnh 3D thì gọi window.canh để diễn, không có thì mở kết quả luôn.
   Lời của môn đều lấy từ noi-dung.js và kich-ban.js lúc chạy, tệp này chỉ giữ nhãn nút và câu báo lỗi.
   Ngày, giờ, nơi sinh của khách chỉ nằm trong biến dau và kq bên dưới: không cất vào bộ nhớ trình duyệt, không lên địa chỉ, không gửi đi đâu. */
(function () {
  'use strict';
  const TS = window.TinhSao, ND = window.NoiDung, KB = window.KichBan, V = window.VeHinh, $ = id => document.getElementById(id);
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAU = { ngay: '15/10/1995', gio: '20:30', noi: 'Hà Nội' };                    // ngày mẫu cho người muốn xem thử

  /* ---------- dựng phần tử: chữ luôn đi vào bằng textContent ---------- */
  function h(the, thuoc, ...con) {
    const e = document.createElement(the);
    for (const k in thuoc || {}) { const v = thuoc[k]; if (v == null || v === false) continue; k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); }
    con.flat(9).forEach(c => c != null && c !== false && e.append(c)); return e;
  }
  const thay = (e, ...con) => e.replaceChildren(...con.flat(9).filter(c => c != null && c !== false));
  const DOC = { 'data-doc': '' }, doc = cau => ({ 'data-doc': cau });
  const ten = i => ND.CUNG[i].ten.replace(' ', '\u00a0'), so = x => Math.floor(x + 1e-9);
  const gioChu = l => l === '24:00' || l === '00:00' ? 'nửa đêm' : TS.noiGio({ gio: +l.split(':')[0], phut: +l.split(':')[1] }).replace(/ /g, '\u00a0');
  function nutNghe(khu, nhan = 'Nghe từ đây') { try { const n = window.GiongDoc && window.GiongDoc.nut(khu, nhan); return n ? h('div', { class: 'cho-nghe' }, n) : null; } catch (e) { return null; } }
  const imLang = () => { try { window.GiongDoc && window.GiongDoc.dung(); } catch (e) { /* không có giọng đọc thì thôi */ } };
  // mỗi chuỗi là một tệp tiếng, nên mỗi chuỗi nằm trong một thẻ riêng; mắt vẫn đọc thành một đoạn liền
  const loiLien = ds => ds.flatMap((c, i) => [i ? ' ' : null, h('span', DOC, c)]);
  const doan = (o, lop) => h('p', { class: lop }, loiLien(o.cau || [o.loi]));
  const ngayNay = o => o.cachHieuNay ? h('span', { class: 'nhan-nay' }, ND.TEN_PHAN.cachHieuNay) : null;   // ý của người thời nay, không phải sách cổ
  const link = (u, chu, them) => h('a', { href: u, target: '_blank', rel: 'noopener', ...them }, chu);

  /* nguồn sách của từng phần */
  const nguonCua = () => null;   // chủ trang dặn 26/12/2026: thầy bói không kể mình đọc sách nào, nên trang không in nguồn. Nguồn từng câu vẫn nằm trong nguon/noi-dung.json

  /* ---------- trạng thái ---------- */
  let dau = null, kq = null, dangDien = false;             // dau: những gì khách đã điền; kq: kết quả tính
  const san = $('san-khau'), oNgay = $('ngay-sinh'), oGio = $('gio-sinh'), oNoi = $('noi-sinh');
  const trangThai = t => { san.dataset.trang = t; window.dispatchEvent(new CustomEvent('doi-trang', { detail: t })); };
  function baoLoi(o, chu) { const p = $('loi-' + o.id); if (p && p.textContent !== (chu || '')) p.textContent = chu || ''; chu ? o.setAttribute('aria-invalid', 'true') : o.removeAttribute('aria-invalid'); }

  /* ---------- ô nơi sinh và ô tự gõ toạ độ, dùng cho cả phiếu đầu trang lẫn chỗ bổ sung ---------- */
  function lapNoi(sel) { thay(sel, h('option', { value: '' }, 'Không rõ, để trống'), h('optgroup', { label: 'Tỉnh thành, tên trước tháng 7/2025' }, TS.NOI.map((n, i) => h('option', { value: i }, n.ten))), h('option', { value: 'khac' }, 'Nơi khác, tự gõ kinh vĩ độ')); }
  const MUI = [-12, -11, -10, -9.5, -9, -8, -7, -6, -5, -4, -3.5, -3, -2, -1, 0, 1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 5.75, 6, 6.5, 7, 8, 9, 9.5, 10, 10.5, 11, 12, 13, 14];
  const tenMui = m => m === 0 ? 'Đúng giờ quốc tế, UTC' : `${m > 0 ? 'Sớm' : 'Muộn'} hơn giờ quốc tế ${String(Math.abs(m)).replace('.', ',')} tiếng, UTC${m > 0 ? '+' : '-'}${Math.floor(Math.abs(m))}${m % 1 ? ':' + (Math.abs(m) % 1) * 60 : ''}`;
  function veToaDo(hop, duoi) {
    const o = (id, nhan, vd, them) => h('div', { class: 'o-nhap' }, h('label', { for: id + duoi }, nhan), h('input', { id: id + duoi, type: 'text', autocomplete: 'off', placeholder: vd, maxlength: 12, 'aria-describedby': 'loi-' + id + duoi, ...them }), h('p', { class: 'loi', id: 'loi-' + id + duoi, role: 'alert' }));
    thay(hop, o('vi-do', 'Vĩ độ, bắc bán cầu là số dương', 'ví dụ 48.85'), o('kinh-do', 'Kinh độ, phía đông là số dương', 'ví dụ 2.35'),
      h('div', { class: 'o-nhap' }, h('label', { for: 'mui' + duoi }, 'Đồng hồ nơi ấy lúc đó'), h('select', { id: 'mui' + duoi, autocomplete: 'off' }, h('option', { value: 'bac' }, 'Giờ miền Bắc Việt Nam'), h('option', { value: 'nam' }, 'Giờ miền Nam Việt Nam'), MUI.map(m => h('option', { value: m }, tenMui(m))))),
      h('p', { class: 'goi-o' }, 'Tra kinh vĩ độ bằng cách nhấn giữ một điểm trên bản đồ của điện thoại. Lúc ấy nơi đó đang dùng giờ mùa hè thì chọn múi sớm hơn một tiếng.'));
  }
  const soThuc = v => { const m = String(v).trim().replace(',', '.').match(/^-?\d{1,3}(\.\d+)?$/); return m ? +m[0] : NaN; };
  /* đọc ô nơi sinh: null là không rõ, false là gõ sai (đã báo lỗi) */
  function docNoi(sel, duoi) {
    if (!sel.value) return null; if (sel.value !== 'khac') return TS.NOI[+sel.value];
    const a = $('vi-do' + duoi), b = $('kinh-do' + duoi), vi = soThuc(a.value), kinh = soThuc(b.value), m = $('mui' + duoi).value;
    baoLoi(a, !(Math.abs(vi) <= 90) ? 'Gõ một số từ -66 tới 66, ví dụ 48.85.' : Math.abs(vi) > 66 ? 'Nơi quá gần hai cực thì cách tính cung mọc này không dùng được.' : ''); baoLoi(b, Math.abs(kinh) <= 180 ? '' : 'Gõ một số từ -180 tới 180, ví dụ 2.35.');
    const sai = [a, b].find(o => o.hasAttribute('aria-invalid')); if (sai) { sai.focus(); return false; }
    return { ten: 'nơi bạn tự gõ', vi, kinh, ...(m === 'bac' || m === 'nam' ? { mien: m } : { lech: +m }) };
  }

  /* gõ 8:30 mà không nói sáng hay tối thì ghi ngay bên cạnh trang đang hiểu là buổi nào */
  function keBuoi(o) { const g = TS.docGio(o.value), p = $('buoi-' + o.id), chu = g && !/[a-zđà-ỹ]{2}/i.test(o.value.replace(/giờ|gio|phút|phut/gi, '')) ? (g.gio === 0 ? 'ban đêm' : 'buổi ' + TS.buoiCua(g.gio).replace('đêm', 'khuya')) : ''; if (p.textContent !== chu) p.textContent = chu; }

  /* ---------- bảng kết quả: ba cung, rồi buổi xem, rồi hỏi thêm ---------- */
  const luc = k => `Bầu trời ngày ${k.ngay}/${k.thang}/${k.nam}` + (k.coGio ? `, lúc ${TS.noiGio(k.gio).replace(/ /g, '\u00a0')}` : '') + (k.coNoi ? `, ${k.noi.ten.replace(/ \(.*/, '')}` : '');
  const tenHai = v => v.hai ? [ten(v.hai.truoc), h('span', { class: 'hoac' }, ' hoặc '), ten(v.hai.sau)] : ten(v.cung);
  function hang(ma, nhan, v, phu) {                        // một ô: miếng vàng mang hình cung, tên cung; bấm vào thì tới khu nói kỹ
    const hinh = !v ? V.cungTron(null) : v.hai ? [V.cungTron(v.hai.truoc), V.cungTron(v.hai.sau)] : V.cungTron(v.cung);
    return h('a', { class: 'kq-hang ' + ma + (v && v.hai ? ' doi' : '') + (v ? '' : ' trong'), href: '#' + ma }, h('span', { class: 'kq-hinh' }, hinh),
      h('span', { class: 'kq-chu' }, h('span', { class: 'kq-nhan' }, nhan), h('b', { class: 'kq-ten' }, v ? tenHai(v) : 'Chưa tính được'), phu ? h('span', { class: 'kq-phu' }, phu) : null));
  }
  function hoiGio(k) {                                     // hai cách hiểu mặt đồng hồ cho ra hai kết quả: hỏi khách
    if (!k.canHoi) return null; const vung = k.cacLech.some(l => ['phap', 'tiep-quan'].includes(l.vung)), NHAN = { bac: 'Miền Bắc', nam: 'Miền Nam', phap: 'Nơi quân Pháp giữ', 'tu-do': 'Vùng tự do', 'tiep-quan': 'Vùng tự do hoặc nơi đã tiếp quản', 'chua-tiep-quan': 'Nơi quân Pháp còn giữ' };
    const c = ND.CHUA_BIET.hoiMien; return h('div', { class: 'kq-hoi' }, vung ? h('p', DOC, KB.CO_NGUON.hoiVung.loi) : [h('h3', null, c.tieuDe), h('p', DOC, c.loi.loi)],
      h('div', { class: 'nhom-nut', role: 'group', 'aria-label': vung ? 'Chọn vùng' : 'Chọn miền' }, k.cacLech.map(l => h('button', { class: 'nut nut-phu nut-nho', type: 'button', 'aria-pressed': String(dau.chonLech === l.lech), onclick: () => { const n = l.lech; capNhat({ chonLech: n }); const b = $('ket-qua').querySelector('.kq-hoi [aria-pressed=true]'); if (b) b.focus({ preventScroll: true }); } }, NHAN[l.vung] || 'Giờ +' + l.lech))),
      dau.chonLech == null ? h('p', { class: 'kq-phu' }, `Chưa chọn thì thầy đang tính theo ${(NHAN[k.vung] || 'giờ +' + k.lech).toLowerCase().replace('miền bắc', 'miền Bắc').replace('miền nam', 'miền Nam').replace('pháp', 'Pháp')}.`) : null);
  }

  /* Buổi xem: mỗi đoạn một ý. Câu báo chỗ chưa chắc có vạch bên trái, lời khuyên nằm trên tờ giấy. */
  const veDoan = d => d.k === 'dan' ? h('div', { class: 'giay-khuyen bn-giay' }, h('div', { class: 'gk-ruot' }, h('h3', null, 'Thầy khuyên'), h('p', null, loiLien(d.cau))))
    : h('p', { class: 'bn bn-' + d.k }, loiLien(d.cau));
  function veBuoi(k) {
    const v = k.matTroi, ve = i => KB.buoiXem(k, i).filter(d => d.k !== 'giap-ranh').map(veDoan);
    const o = h('div', { class: 'buoi-noi' }, v.hai ? [veDoan(KB.buoiXem(k)[0]), haiCung(v, ve)] : ve(v.cung));
    return o;
  }
  function nguonBuoi(k) {                                  // buổi xem lấy ý từ đâu: từng bên một, chỗ ghép hai bên thì nói rõ là trang ghép
    const v = k.matTroi, t = (v.hai ? [v.hai.truoc, v.hai.sau] : [v.cung]).map(i => ND.MAT_TROI[i]), R = k.matTrang.hai ? null : ND.MAT_TRANG[k.matTrang.cung];
    return nguonCua([...t.flatMap(x => [['Mặt trời', x.canh], ['Mặt trời', x.mo], ['Mặt trời', x.hoi]]), ...(R ? [['Mặt trăng', R.canh]] : []), ...(k.cungMoc ? [['Cung mọc', ND.CUNG_MOC[k.cungMoc.cung].ngoai]] : []), ['Lời khuyên', t[0].dan]],
      R ? 'Chỗ nói hai bên hợp nhau hay kéo nhau là trang tự ghép từ hai phần mặt trời và mặt trăng ở trên, không thêm nét nào ngoài sách.' : null);
  }
  function veKetQua(k) {
    const t = k.matTroi, m = k.matTrang, c = k.cungMoc;
    // mép trái của bảng là một khúc vành hỗn thiên nghi, có vạch chia độ
    const vanh = V.s('svg', { class: 'kq-vanh', viewBox: '0 0 100 1000', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, V.s('path', { class: 'v-nen', d: 'M100 0C-12 240 -12 760 100 1000Z' }), V.s('path', { class: 'v-vien', d: 'M100 0C-12 240 -12 760 100 1000' }), V.s('path', { class: 'v-vach', d: 'M106 0C-6 240 -6 760 106 1000' }));
    thay($('ket-qua'), vanh, h('div', { class: 'kq-ruot' },
      h('h2', { id: 'kq-tieu-de', tabindex: -1 }, luc(k)),
      h('div', { class: 'kq-ba' }, hang('mat-troi', 'Mặt trời ở', t), hang('mat-trang', 'Mặt trăng ở', m), hang('cung-moc', 'Đang mọc là', c, c ? null : `Cần thêm ${[!k.coGio && 'giờ sinh', !k.coNoi && 'nơi sinh'].filter(Boolean).join(' và ')}.`)),
      hoiGio(k), nutNghe('ket-qua', 'Nghe thầy Sao nói'), veBuoi(k),
      nguonBuoi(k), h('div', { class: 'kq-nut' }, h('button', { class: 'nut-chu', type: 'button', onclick: xemKhac }, 'Xem ngày khác'))));
  }

  /* ---------- bản đồ trời ---------- */
  function veBanDo(k) {
    const t = k.matTroi, m = k.matTrang, c = k.cungMoc, ghi = [], CB = ND.CHUA_BIET;
    if (t.sat || m.sat) ghi.push(CB.satGio); if (c && c.sat) ghi.push(CB.cungMocSatGio);   // hôm ấy đổi cung thì buổi xem đã báo; thiếu giờ, thiếu nơi thì khu cung mọc nói, ngay cạnh ô điền thêm
    const ta = `Bản đồ trời${k.coGio ? '' : ' trưa hôm bạn sinh'}: mặt trời ở ${ND.CUNG[t.cung].ten}, mặt trăng ở ${ND.CUNG[m.cung].ten}` + (c ? `, ${ND.CUNG[c.cung].ten} đang mọc ở phía đông.` : '.');
    const dong = (hinh, nhan, v, cung) => h('li', null, hinh, h('span', null, nhan + ' ', h('b', null, v.hai ? `${ten(v.hai.truoc)}, rồi ${ten(v.hai.sau)}` : `${v.dau != null ? 'khoảng ' : ''}${so(v.do)}\u00a0độ ${ten(cung)}`), v.hai ? ` từ ${gioChu(v.hai.luc)}` : ''));
    const troi = k.caoTroi == null ? null : k.caoTroi > -.8 ? 'Lúc ấy mặt trời đang ở trên chân trời, bạn sinh ban ngày.' : k.caoTroi > -12 ? `Lúc ấy mặt trời ở ngay dưới chân trời, trời đang ${k.gio.gio < 12 ? 'tờ mờ sáng' : 'chạng vạng'}.` : 'Lúc ấy mặt trời đã khuất sâu dưới chân trời, bạn sinh ban đêm.';
    thay($('ban-do'), h('div', { class: 'khung bd-khung' }, h('div', { class: 'bd-hinh' }, V.banDo(k, false, ta), V.banDo(k, true, ta)), h('div', { class: 'bd-chu' },
      h('h2', { id: 'bd-tieu-de' }, 'Bản đồ trời của\u00a0bạn'), nutNghe('ban-do'), h('p', { class: 'dan' }, loiLien(ND.CAU.banDo)), h('p', null, loiLien(c ? ND.CAU.banDoMoc : k.coGio ? [KB.CAU.banDoThieuNoi] : ND.CAU.banDoKhongMoc)),
      h('ul', { class: 'bd-ke' }, dong(V.matTroi(), 'Mặt trời:', t, t.cung), dong(V.trangNho(k.trang.goc), 'Mặt trăng:', m, m.cung), c ? dong(h('span', { class: 'bd-moc', 'aria-hidden': 'true' }), 'Cung mọc:', c, c.cung) : null),
      troi ? h('p', null, troi) : null, h('p', null, loiLien([c ? KB.CAU.chinhMoc : KB.CAU.chinhTrang, KB.CAU.khacNhau])))),
      ghi.length ? h('div', { class: 'khung bd-ghi' }, ghi.map(g => h('div', { class: 'ghi' }, h('h3', null, g.tieuDe), doan(g.loi)))) : null,
      h('div', { class: 'khung' }, k.coGio ? null : h('p', { class: 'bd-chung' }, h('b', null, CB.chiCanNgay.tieuDe + '. '), CB.chiCanNgay.loi.loi),
        nguonCua([...(k.coGio ? [] : [[CB.chiCanNgay.tieuDe, CB.chiCanNgay.loi]]), ...ghi.map(g => [g.tieuDe, g.loi]), ['Vị trí trên bản đồ', ND.LAY_TU_DAU.cachTinh]])));
  }

  /* ---------- hai cung cùng có thể đúng: đổi qua lại bằng hai nút ---------- */
  function haiCung(v, ve, cau) {                           // ve(cung) trả về phần đọc; đặt trong một chỗ, đổi nút thì vẽ lại. cau: câu đọc báo trước là có hai cung, chỉ đưa vào ở chỗ nào trong lượt đọc ấy chưa ai báo
    const cho = h('div', { class: 'doi-ruot' }), ds = v.hai ? [[v.hai.truoc, `Sinh trước ${gioChu(v.hai.luc)}`], [v.hai.sau, `Sinh từ ${gioChu(v.hai.luc)}`]] : v.sat ? [[v.cung, 'Theo giờ bạn đưa'], [v.sat.cung, `Lệch chừng ${v.sat.phut} phút thì sang`]] : null;
    const dat = i => thay(cho, ...[ve(i)].flat().filter(Boolean)); dat(ds ? ds[0][0] : v.cung); if (!ds) return cho.childNodes.length ? [...cho.childNodes] : [];
    const nhom = h('div', { class: 'doi-cung', role: 'group', 'aria-label': 'Hai cung có thể đúng', ...(v.hai && cau ? doc(cau) : null) }, ds.map(([i, nhan], j) => h('button', { type: 'button', 'aria-pressed': String(!j), onclick: e => { nhom.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); imLang(); dat(i); } }, V.cungTron(i), h('span', null, h('span', { class: 'kq-phu' }, nhan), h('b', null, ten(i))))));
    return [nhom, cho];
  }

  /* ---------- mặt trời ---------- */
  // miếng tròn lớn, vòng ngoài là 30 độ của cung, mặt trời đứng đúng độ đã đi được
  function cungLon(i, v) {
    const s = V.s, g = s('svg', { viewBox: '-150 -150 300 300', class: 'cung-lon', 'aria-hidden': 'true' }), G = d => (135 + d * 9) * Math.PI / 180, P = (d, r) => `${(Math.cos(G(d)) * r).toFixed(1)} ${(Math.sin(G(d)) * r).toFixed(1)}`;
    g.append(s('circle', { r: 112, class: 'ct-nen' }), s('circle', { r: 105, class: 'ct-vien' }), s('g', { transform: 'translate(-86 -86) scale(.86)' }, V.tho(window.Hinh.cung(i))));
    let v1 = ''; for (let d = 0; d <= 30; d++) v1 += `M${P(d, 121)}L${P(d, d % 5 ? 128 : 135)}`; g.append(s('path', { d: v1, class: 'cl-vach' }));
    if (v) { g.append(s('path', { d: `M${P(0, 121)}A121 121 0 ${v.do > 20 ? 1 : 0} 1 ${P(v.do, 121)}`, class: 'cl-di' })); const t = V.matTroi(); t.setAttribute('x', Math.cos(G(v.do)) * 128 - 17); t.setAttribute('y', Math.sin(G(v.do)) * 128 - 17); t.setAttribute('width', 34); t.setAttribute('height', 34); g.append(t); }
    return g;
  }
  const phan = (o, k, id) => h('div', { class: 'phan', id: id ? 'mt-' + k : null }, h('h3', null, ND.TEN_PHAN[k]), doan(o[k]));
  // dùng cho cả khu mặt trời lẫn khu mười hai cung. rieng: khu mặt trời của khách, buổi xem đã nói phần con người và lời khuyên rồi nên ở đây chỉ nói tiếp. coMo: buổi xem mở bằng câu ghép hai cung nên câu mở của riêng mặt trời chưa ai nói, đọc ở đây
  function docMatTroi(i, the, v, rieng, coMo = !rieng) {
    const t = ND.MAT_TROI[i], c = ND.CUNG[i], [k1, ...k2] = t.tuKhoa;
    return [h('div', { class: 'mt-dau' }, cungLon(i, v), h('div', null, h(the, { class: 'mt-ten' }, 'Mặt trời ở\u00a0', h('span', null, ten(i))), h('p', { class: 'danh' }, t.danhXung), h('p', { class: 'tu-khoa' }, [k1, ...k2.map(x => x.charAt(0).toLowerCase() + x.slice(1))].join(', ')),
        coMo ? doan(t.mo, 'tom') : null, h('p', { class: 'kq-phu' }, v ? `${v.dau != null ? 'Trưa hôm' : 'Lúc'} bạn sinh, mặt trời đã đi được ${v.dau != null ? 'khoảng ' : ''}${so(v.do)} độ trong 30 độ của cung này.` : `Mặt trời vào cung này khoảng ngày ${c.vaoCung}.` + (c.tenKhac.length ? ` Nơi khác gọi là ${c.tenKhac.join(' hay ')}.` : '')))),
      rieng ? null : h('div', { class: 'phan lon' }, h('h3', null, ND.TEN_PHAN.conNguoi), doan(t.canh)), h('div', { class: 'bon-phan' }, ['congViec', 'nguoiThan', 'matDa', 'lonLen'].map(k => phan(t, k, rieng))),
      rieng ? null : h('div', { class: 'giay-khuyen' }, h('div', { class: 'gk-ruot' }, h('h3', null, ND.TEN_PHAN.viecLam), doan(t.dan))),
      h('div', { class: 'sach-xua' }, h('div', null, h('h3', null, ND.TEN_PHAN.sachXua), doan(t.sachXua)), h('div', null, h('h3', null, ND.TEN_PHAN.noiChon), doan(t.noiChon))),
      nguonCua([...(rieng ? [] : [['Câu mở', t.mo], [ND.TEN_PHAN.conNguoi, t.canh]]), ...['congViec', 'nguoiThan', 'matDa', 'lonLen'].map(k => [ND.TEN_PHAN[k], t[k]]), ...(rieng ? [] : [[ND.TEN_PHAN.viecLam, t.dan]]), ...['sachXua', 'noiChon'].map(k => [ND.TEN_PHAN[k], t[k]]), ...(rieng ? [[ND.Y_NGHIA.matTroi.ten, ND.Y_NGHIA.matTroi.loi]] : [])])];
  }
  const nghia = (k, lop) => doan(ND.Y_NGHIA[k].loi, 'nghia ' + (lop || ''));
  function veMatTroi(k) {
    const v = k.matTroi; thay($('mat-troi'), h('div', { class: 'khung' }, h('div', { class: 'dau-khu' }, h('h2', { id: 'mt-tieu-de' }, ND.Y_NGHIA.matTroi.ten), h('div', null, nghia('matTroi'), nutNghe('mat-troi'))), haiCung(v, i => docMatTroi(i, 'h3', v.hai || i !== v.cung ? null : v, true, !k.matTrang.hai), v.hai ? KB.matTroiHai(v.hai.truoc, v.hai.sau) : null)));
  }

  /* ---------- mặt trăng ---------- */
  // rieng: khu mặt trăng của khách; ở khu mười hai cung thì có thêm câu tả và câu gói lại, vì người ấy chưa nghe buổi xem
  const docMatTrang = (i, the, rieng) => { const t = ND.MAT_TRANG[i]; return [h(the, { class: 'mt-ten' }, 'Mặt trăng ở\u00a0', h('span', null, ten(i))), rieng ? null : doan(t.canh, 'than'), doan(t.loi, 'than'), rieng ? null : doan(t.ket, 'tom'), nguonCua([...(rieng ? [] : [['Câu tả', t.canh], ['Câu gói lại', t.ket]]), ['Lời đọc', t.loi], [ND.Y_NGHIA.matTrang.ten, ND.Y_NGHIA.matTrang.loi]])]; };
  function veMatTrang(k) {
    const P = ND.PHA_TRANG, lon = P.lonKhuyet[k.trang.lon ? 'lon-dan' : 'khuyet-dan'], cac = k.trang.haiPha || [k.trang.pha], co = goc => Math.round((1 - Math.cos(goc * Math.PI / 180)) / 2 * 100);
    const doiLon = k.trang.haiPha && (k.trang.haiPha[0] === 7 && k.trang.haiPha[1] === 0 || k.trang.haiPha[0] === 3 && k.trang.haiPha[1] === 4);     // trong ngày trăng vừa tròn hoặc vừa non: chưa có giờ thì chưa nói được lớn hay khuyết
    thay($('mat-trang'), h('div', { class: 'khung' }, h('div', { class: 'mg-tren' }, h('div', { class: 'mg-hinh' }, V.vangTrang(k.trang.goc), h('p', { class: 'kq-phu' }, `Mặt trăng ${k.coGio ? 'lúc' : 'trưa hôm'} bạn sinh, sáng khoảng ${co(k.trang.goc)} phần trăm.`)),
      h('div', { class: 'mg-chu' }, h('h2', { id: 'mg-tieu-de' }, ND.Y_NGHIA.matTrang.ten), nghia('matTrang'), nutNghe('mat-trang'), haiCung(k.matTrang, i => docMatTrang(i, 'h3', true), k.matTrang.hai ? KB.matTrangHai(k.matTrang.hai.truoc, k.matTrang.hai.sau) : null))),
      h('div', { class: 'pha', id: 'trang-sinh' }, h('div', null, h('h3', { class: 'pha-dau' }, ND.Y_NGHIA.phaTrang.ten), nghia('phaTrang')),
        h('div', { class: 'pha-xua' }, doiLon ? h('p', null, k.trang.haiPha[1] === 4 ? 'Đúng ngày bạn sinh, trăng tròn hẳn rồi bắt đầu khuyết. Có giờ sinh thì thầy mới nói được lúc ấy trăng còn đang lớn hay đã khuyết.' : 'Đúng ngày bạn sinh, trăng khuyết hết rồi bắt đầu lớn lại. Có giờ sinh thì thầy mới nói được lúc ấy trăng còn đang khuyết hay đã lớn.') : [h('h4', null, lon.ten), doan(lon.loi)]),
        h('ol', { class: 'pha-day', 'aria-label': 'Tám pha của mặt trăng' }, P.tamPha.map((p, i) => h('li', { class: cac.includes(i) ? 'cua-ban' : null, 'aria-current': cac.includes(i) ? 'true' : null }, V.trangNho(i * 45 + 22.5), h('span', null, p.ten)))),
        k.trang.haiPha ? h('p', { class: 'pha-hai', ...DOC }, KB.CAU.haiPha) : null, h('div', { class: 'pha-nay' }, cac.map(i => { const p = P.tamPha[i]; return h('div', null, ngayNay(p.loi), h('h4', null, p.ten), doan(p.loi)); })),
        nguonCua([...(doiLon ? [] : [[lon.ten, lon.loi]]), ...cac.map(i => [P.tamPha[i].ten, P.tamPha[i].loi]), [ND.Y_NGHIA.phaTrang.ten, ND.Y_NGHIA.phaTrang.loi]]))));
  }

  /* ---------- cung mọc, và chỗ bổ sung giờ, nơi sinh ---------- */
  const docCungMoc = (i, the, nhan = 'Cung mọc', rieng) => { const c = ND.CUNG_MOC[i]; return [h(the, { class: 'mt-ten' }, nhan + '\u00a0', h('span', null, ten(i))), rieng ? null : h('p', { class: 'than' }, loiLien([KB.BUOI.moc(i), ...c.ngoai.cau])), doan(c.loi, 'than'), h('div', { class: 'dang' }, h('h4', null, ND.TEN_PHAN.dang), doan(c.dang)),
    nguonCua([...(rieng ? [] : [['Người ngoài nhìn vào', c.ngoai]]), ['Lời đọc', c.loi], [ND.TEN_PHAN.dang, c.dang], [ND.Y_NGHIA.cungMoc.ten, ND.Y_NGHIA.cungMoc.loi]])]; };
  function phieuThem(k) {                                  // thiếu giờ hoặc nơi: bổ sung ngay tại chỗ, không phải làm lại từ đầu
    const g = h('input', { id: 'gio-them', type: 'text', autocomplete: 'off', placeholder: 'ví dụ 8:30 tối', maxlength: 24, 'aria-describedby': 'loi-gio-them', oninput: () => { keBuoi(g); if (g.hasAttribute('aria-invalid')) baoLoi(g); } }), n = h('select', { id: 'noi-them', autocomplete: 'off', 'aria-describedby': 'loi-noi-them' }), td = h('div', { class: 'toa-do', hidden: '' }); lapNoi(n); veToaDo(td, '-them'); n.addEventListener('change', () => { td.hidden = n.value !== 'khac'; baoLoi(n); });
    if (k.coGio) g.value = `${k.gio.gio}:${String(k.gio.phut).padStart(2, '0')}`; if (k.coNoi) { const i = TS.NOI.indexOf(k.noi); n.value = i < 0 ? 'khac' : i; }
    return h('form', { class: 'them', novalidate: '', autocomplete: 'off', 'aria-label': 'Bổ sung giờ và nơi sinh', onsubmit: e => {
      e.preventDefault(); const gio = TS.docGio(g.value), noi = docNoi(n, '-them'); baoLoi(g, gio ? '' : 'Gõ giờ sinh, ví dụ 8:30 tối hoặc 20:30.'); if (noi === false) return; baoLoi(n, noi ? '' : 'Chọn nơi bạn sinh ra.'); if (!gio) return g.focus(); if (!noi) return n.focus();
      capNhat({ gio, noi, chonLech: null }); const t = $('cm-tieu-de'); t.focus({ preventScroll: true }); $('cung-moc').scrollIntoView({ behavior: giam ? 'auto' : 'smooth' }); } },
      h('div', { class: 'o-nhap' }, h('label', { for: 'gio-them' }, 'Giờ sinh'), h('div', { class: 'o-buoi' }, g, h('span', { class: 'buoi', id: 'buoi-gio-them', role: 'status' })), h('p', { class: 'loi', id: 'loi-gio-them', role: 'alert' })), h('div', { class: 'o-nhap' }, h('label', { for: 'noi-them' }, 'Nơi sinh'), n, h('p', { class: 'loi', id: 'loi-noi-them', role: 'alert' })), td, h('button', { class: 'nut', type: 'submit' }, 'Tính cung mọc'));
  }
  function veCungMoc(k) {
    const c = k.cungMoc, dauKhu = h('div', { class: 'dau-khu' }, h('h2', { id: 'cm-tieu-de', tabindex: -1 }, ND.Y_NGHIA.cungMoc.ten), h('div', null, nghia('cungMoc'), nutNghe('cung-moc')));
    if (c) { thay($('cung-moc'), h('div', { class: 'cm-canh' }, V.chanTroi(k, false), V.chanTroi(k, true)), h('div', { class: 'khung' }, dauKhu, h('div', { class: 'cm-doc' }, haiCung(c, i => docCungMoc(i, 'h3', 'Lúc ấy đang mọc:', true))))); return; }
    const t = ND.CHUA_BIET[k.coGio ? 'thieuNoi' : 'thieuGio'], tim = ND.CHUA_BIET.timGio;
    thay($('cung-moc'), h('div', { class: 'khung' }, dauKhu, h('div', { class: 'cm-thieu' }, h('div', null, h('h3', null, t.tieuDe), doan(t.loi), k.coGio ? null : [h('h3', null, tim.tieuDe), doan(tim.loi)]), phieuThem(k)), nguonCua([[ND.Y_NGHIA.cungMoc.ten, ND.Y_NGHIA.cungMoc.loi], [t.tieuDe, t.loi]])));
  }

  /* ---------- nguyên tố, thể, sao chủ ---------- */
  function veNguyenTo(k) {
    const N = ND.NGUYEN_TO, m = k.matTrang, c = k.cungMoc;
    // i: cung mặt trời đang xét. Nhóm của khách gồm nhóm của mặt trời, mặt trăng và cung mọc; mặt trăng đổi cung mà chưa có giờ thì chưa tính vào
    const ve = i => {
      const cua = [['mặt trời', i], ...(m.hai ? [] : [['mặt trăng', m.cung]]), ...(c ? [['cung mọc', c.cung]] : [])], nhom = [...new Set(cua.map(([, x]) => ND.CUNG[x].nguyenTo))], moiTrang = m.hai ? [m.hai.truoc, m.hai.sau].map(x => ND.CUNG[x].nguyenTo) : [], vang = Object.keys(N).filter(g => !nhom.includes(g) && !moiTrang.includes(g)), C = ND.CUNG[i], the = ND.THE[C.the], sao = ND.SAO_CHU[C.saoChu], moi = C.saoChuMoi && ND.SAO_CHU[C.saoChuMoi];
      return [h('div', { class: 'nt-bon nt-' + nhom.length }, nhom.map(g => h('div', { class: 'nt-cot co ' + g }, h('div', { class: 'nt-ten' }, hinhNguyenTo(g), h('h3', null, N[g].ten), h('span', null, N[g].tinhXua)),
          h('ul', null, [...new Set(cua.filter(([, x]) => ND.CUNG[x].nguyenTo === g).map(([, x]) => x))].map(x => h('li', { class: 'cua-ban' }, V.cungTron(x), h('span', null, ten(x), h('span', { class: 'nt-ai' }, cua.filter(([, y]) => y === x).map(([n]) => n).join(', ')))))), doan(N[g].loi)))),
        m.hai ? h('p', { class: 'kq-phu nt-ghi' }, 'Hôm ấy mặt trăng đổi cung nên thầy chưa tính vào đây.') : null,
        vang.length ? h('div', { class: 'phan nt-vang' }, h('h3', null, 'Những nhóm còn lại'), vang.map(g => doan(N[g].vang))) : null,
        h('div', { class: 'hai-phan' }, h('div', { class: 'phan', id: 'the' }, h('h3', null, ND.Y_NGHIA.the.ten), nghia('the'), h('div', { class: 'nt-the' }, h('h4', null, `${ten(i)}: ${the.ten.toLowerCase()}`), doan(the.loi))),
          h('div', { class: 'phan', id: 'sao-chu' }, h('h3', null, ND.Y_NGHIA.saoChu.ten), nghia('saoChu'), h('div', { class: 'nt-the' }, h('h4', null, `${ten(i)}: ${sao.ten}`), doan(sao.loi), moi ? [ngayNay({ cachHieuNay: true }), h('h4', null, moi.ten), doan(moi.loi)] : null))),
        nguonCua([...nhom.map(g => [`Nhóm ${N[g].ten}`, N[g].loi]), [ND.Y_NGHIA.nguyenTo.ten, ND.Y_NGHIA.nguyenTo.loi], [ND.Y_NGHIA.the.ten, ND.Y_NGHIA.the.loi], ['Thể ' + the.ten.toLowerCase(), the.loi], [ND.Y_NGHIA.saoChu.ten, ND.Y_NGHIA.saoChu.loi], [sao.ten, sao.loi], ...(moi ? [[moi.ten, moi.loi]] : [])])];
    };
    thay($('nguyen-to'), h('div', { class: 'khung' }, h('div', { class: 'dau-khu' }, h('h2', { id: 'nt-tieu-de' }, 'Lửa, Đất, Khí, Nước'), h('div', null, nghia('nguyenTo'), nutNghe('nguyen-to'))), haiCung(k.matTroi, ve)));
  }
  const hinhNguyenTo = m => V.s('svg', { viewBox: '0 0 60 60', class: 'nt-hinh', 'aria-hidden': 'true' }, V.s('path', { d: { lua: 'M30 4C36 16 48 22 48 38A18 18 0 0 1 12 38C12 29 17 25 19 17C24 20 26 24 26 28C30 22 31 13 30 4ZM30 52A9 9 0 0 0 39 43C39 37 34 34 32 29C31 34 21 36 21 43A9 9 0 0 0 30 52Z', dat: 'M4 48L20 18L30 34L38 22L56 48ZM4 53H56V57H4Z', khi: 'M4 22H36A7 7 0 1 0 29 15H24A12 12 0 1 1 36 27H4ZM4 32H48A8 8 0 1 1 40 40H45A3 3 0 1 0 48 37H4ZM4 43H26A7 7 0 1 1 19 50H24A2 2 0 1 0 26 48H4Z', nuoc: 'M2 20C10 10 18 10 26 18S42 26 58 14V22C44 34 34 32 24 24S10 20 2 30ZM2 36C10 26 18 26 26 34S42 42 58 30V38C44 50 34 48 24 40S10 36 2 46ZM2 52C10 42 18 42 26 50L30 53C20 58 12 50 2 60Z' }[m], fill: 'currentColor', 'fill-rule': 'evenodd' }));

  /* ---------- cung theo mùa, chòm sao thật ---------- */
  function veTheoMua(k) {
    const kd = k ? k.matTroi.kinhDo : 0, nam = k ? k.nam : new Date().getFullYear(), C = KB.CO_NGUON, chom = k ? k.chom : TS.chomSao(0, nam), ta = `Hai cây thước đặt song song. Thước trên chia đều mười hai cung, thước dưới là mười ba chòm sao to nhỏ khác nhau. ${!k ? 'Ngày xuân phân' : k.coGio ? 'Lúc bạn sinh' : 'Trưa hôm bạn sinh'} mặt trời ở cung ${ND.CUNG[TS.cungCua(kd)].ten}, chòm sao ${chom}.`;
    const v = k && k.matTroi, cau = v && (v.hai ? KB.matTroiHai(v.hai.truoc, v.hai.sau) : KB.nenSao(v.cung, chom)), dai = v && v.hai ? ` Còn nhìn ra trời sao thì trưa hôm ấy nó đứng trước chòm ${chom}.` : '';
    thay($('theo-mua'), h('div', { class: 'khung' }, h('div', { class: 'dau-khu' }, h('h2', { id: 'tm-tieu-de' }, 'Cung tính theo mùa, chòm sao thì đã trôi\u00a0đi'), h('div', null, h('p', { class: 'nghia', ...DOC }, C.theoMua.loi), nutNghe('theo-mua')))),
      h('div', { class: 'khung tm-hinh' }, h('p', { class: 'tm-nhan' }, 'Thước trên: mười hai cung, tính theo mùa. Thước dưới: các chòm sao thật, theo ranh giới của Hiệp hội Thiên văn Quốc tế.'), V.haiThuoc(kd, nam, false, ta), V.haiThuoc(kd, nam, true, ta)),
      h('div', { class: 'khung tm-duoi' }, h('p', { class: 'tm-ban', ...(k ? doc(cau) : {}) }, k ? (cau + dai).replace(/ (?=Dương|Ngưu|Tử|Giải|Nữ|Bình|Cạp|Mã|Kết|Ngư|Phu)/g, '\u00a0') : 'Vạch sáng là mặt trời đúng ngày xuân phân. Xem trời của bạn rồi, vạch ấy sẽ dời tới ngày bạn sinh.'), doan(C.chomSao, 'than'), nguonCua([['Cung theo mùa', C.theoMua], ['Chòm sao', C.chomSao]])));
  }

  /* ---------- mười hai cung để tra ---------- */
  let mhCung = 0, mhMuc = 'troi';
  const MUC = [['troi', 'Mặt trời'], ['trang', 'Mặt trăng'], ['moc', 'Cung mọc']];
  function veMuoiHai() {
    thay($('muoi-hai-cung'), h('div', { class: 'khung' }, h('div', { class: 'dau-khu' }, h('h2', { id: 'mh-tieu-de' }, 'Mười hai cung'), h('p', { class: 'nghia' }, 'Chọn một cung để đọc cho người nhà, bạn bè. Mỗi cung có ba bài: đọc theo cung mặt trời, cung mặt trăng hay cung mọc của người ấy. Cung mà mọi người hay hỏi nhau là cung mặt trời.')),
      h('div', { class: 'mh-chon', role: 'group', 'aria-label': 'Chọn một cung' }, ND.CUNG.map((c, i) => h('button', { type: 'button', 'data-cung': i, 'aria-pressed': 'false', onclick: () => chonCung(i) }, V.cungTron(i), h('span', null, ten(i))))),
      h('div', { class: 'mh-muc', role: 'group', 'aria-label': 'Đọc theo' }, MUC.map(([m, t]) => h('button', { type: 'button', 'data-muc': m, 'aria-pressed': 'false', onclick: () => { mhMuc = m; chonCung(mhCung); } }, t))), h('div', { class: 'mh-doc', id: 'mh-doc' })));
    chonCung(mhCung);
  }
  function chonCung(i) {
    imLang(); mhCung = i; const o = $('muoi-hai-cung'); o.querySelectorAll('[data-cung]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cung === i))); o.querySelectorAll('[data-muc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.muc === mhMuc)));
    thay($('mh-doc'), ...[mhMuc === 'troi' ? docMatTroi(i, 'h3') : h('div', { class: 'mh-gon' }, V.cungTron(i), h('div', null, mhMuc === 'trang' ? docMatTrang(i, 'h3') : docCungMoc(i, 'h3')))].flat().filter(Boolean));
  }

  /* ---------- xem, bổ sung, làm lại ---------- */
  const phuDe = t => { $('phu-de').textContent = t; if (!t) $('dem-nam').textContent = ''; };
  function veChiTiet(k) { veBanDo(k); veMatTroi(k); veMatTrang(k); veCungMoc(k); veNguyenTo(k); veTheoMua(k); }
  function veHet(k) { veKetQua(k); veChiTiet(k); $('chan-loi').textContent = ND.LOI_ANH_SAO.tamBiet.loi; $('chan-loi').setAttribute('data-doc', ''); $('chan-nut').textContent = 'Xem ngày khác'; const q = $('bo-qua'); q.textContent = 'Tới kết quả'; q.setAttribute('href', '#kq-tieu-de'); }
  const tomChu = k => { const c = v => v.hai ? `${ND.CUNG[v.hai.truoc].ten} hoặc ${ND.CUNG[v.hai.sau].ten}` : ND.CUNG[v.cung].ten; return `Mặt trời ở ${c(k.matTroi)}, mặt trăng ở ${c(k.matTrang)}${k.cungMoc ? ', cung mọc ' + c(k.cungMoc) : ''}.`; };

  async function xem() {
    if (dangDien) return; const d = TS.docNgay(oNgay.value), loi = TS.loiNgay(d, oNgay.value), gio = TS.docGio(oGio.value), saiGio = oGio.value.trim() && !gio;
    baoLoi(oNgay, loi); baoLoi(oGio, saiGio ? 'Gõ giờ như 8:30, 20:30 hoặc 8 giờ tối. Không nhớ thì để trống.' : ''); if (loi) return oNgay.focus(); if (saiGio) return oGio.focus();
    const noi = docNoi(oNoi, '-dau'); if (noi === false) return;
    dangDien = true; imLang(); document.activeElement && document.activeElement.blur(); dau = { ...d, gio, noi, chonLech: null }; kq = TS.xem(dau);
    window.scrollTo({ top: 0, behavior: 'instant' }); const L = ND.LOI_ANH_SAO, c = window.canh;
    if (c && !giam) {
      trangThai('dien'); const bo = $('nut-qua'); bo.hidden = false; setTimeout(() => { if (dangDien && !document.activeElement.closest('dialog')) bo.focus({ preventScroll: true }); }, 60);
      let demNam = true;                                   // hết phần đếm năm thì dòng trên chỉ còn nói tên cung, đổi cùng nhịp với lời kể
      try { await Promise.race([c.dien(kq, b => { const k = { quay: L.dangDung.loi, troi: L.raMatTroi.loi, trang: L.raMatTrang.loi, moc: L.raCungMoc.loi }[b], v = { 'da-troi': ['Mặt trời ở ', kq.matTroi], 'da-trang': ['Mặt trăng ở ', kq.matTrang], 'da-moc': ['Đang mọc là ', kq.cungMoc] }[b], sap = { trang: 'Mặt trăng', moc: 'Cung đang mọc' }[b]; if (k) phuDe(k); if (sap) $('dem-nam').textContent = sap; if (v) demNam = false, $('dem-nam').textContent = v[0] + (v[1].hai ? ten(v[1].hai.truoc) + ' hoặc ' + ten(v[1].hai.sau) : ten(v[1].cung)); }, n => { if (demNam) $('dem-nam').textContent = n === kq.nam ? luc(kq).replace('Bầu trời ngày ', '') : 'Năm ' + n; }), new Promise(r => { bo.onclick = () => { c.boQua(); r(); }; setTimeout(r, 16000); })]); } catch (e) { console.warn('Màn xoay trời dừng giữa chừng.', e); }
      bo.hidden = true; phuDe('');
    }
    const conThay = san.getBoundingClientRect().bottom > 0;   // khách lỡ cuộn xuống một chút lúc chờ: đưa về đầu cảnh cho thấy kết quả, kẻo trình duyệt giữ chỗ cũ mà nhảy xuống cuối phần đọc kỹ. Đang đọc hẳn một khu bên dưới thì để yên
    veHet(kq); $('ket-qua').hidden = false; $('ket-qua').classList.remove('yen'); $('chi-tiet').hidden = false; trangThai('xong'); if (c) c.datSan(kq); void $('ket-qua').offsetWidth; $('ket-qua').classList.add('mo'); dangDien = false; if (conThay) window.scrollTo({ top: 0, behavior: 'instant' });
    $('bao-tin').textContent = tomChu(kq); $('kq-tieu-de').focus({ preventScroll: true });
  }
  /* thêm giờ, nơi, hay chọn miền: tính lại và vẽ lại tại chỗ */
  function capNhat(them) { imLang(); $('ket-qua').classList.add('yen');   // vẽ lại tại chỗ thì đừng hiện dần lại từ đầu
    Object.assign(dau, them); kq = TS.xem(dau); veHet(kq); if (window.canh) window.canh.datSan(kq); $('bao-tin').textContent = tomChu(kq); }
  function xemKhac() {
    imLang(); dau = kq = null; oNgay.value = oGio.value = ''; keBuoi(oGio); oNoi.value = ''; $('toa-do').hidden = true; veToaDo($('toa-do'), '-dau'); $('bao-tin').textContent = '';
    $('ket-qua').hidden = true; $('ket-qua').classList.remove('mo'); $('ket-qua').replaceChildren(); $('chi-tiet').hidden = true; ['ban-do', 'mat-troi', 'mat-trang', 'cung-moc', 'nguyen-to'].forEach(i => $(i).replaceChildren()); veTheoMua(null); chuaXem(); if (window.canh) window.canh.thuVong();
    trangThai('cho'); window.scrollTo({ top: 0, behavior: 'instant' }); oNgay.focus({ preventScroll: true });
  }
  function chuaXem() { $('chan-loi').textContent = ND.LOI_ANH_SAO.chao.loi; $('chan-nut').textContent = 'Xem trời của tôi'; const q = $('bo-qua'); q.textContent = 'Tới ô nhập ngày sinh'; q.setAttribute('href', '#bieu-mau'); }

  // chỉ định dạng khi con trỏ ở cuối, để sửa giữa chừng không bị nhảy
  oNgay.addEventListener('input', () => { const v = oNgay.value; if (oNgay.selectionStart === v.length) oNgay.value = TS.dinhDangNgay(v.replace(/ /g, '/')); if (oNgay.hasAttribute('aria-invalid')) baoLoi(oNgay); });
  oGio.addEventListener('input', () => { keBuoi(oGio); if (oGio.hasAttribute('aria-invalid')) baoLoi(oGio); });
  oNoi.addEventListener('change', () => { $('toa-do').hidden = oNoi.value !== 'khac'; if (oNoi.value === 'khac') { $('vi-do-dau').focus({ preventScroll: true }); $('toa-do').scrollIntoView({ block: 'nearest', behavior: giam ? 'auto' : 'smooth' }); } });
  $('bieu-mau').addEventListener('submit', e => { e.preventDefault(); xem(); });
  $('xem-thu').addEventListener('click', () => { if (dangDien) return; oNgay.value = MAU.ngay; oGio.value = MAU.gio; keBuoi(oGio); oNoi.value = TS.NOI.findIndex(n => n.ten === MAU.noi); $('toa-do').hidden = true; xem(); });
  $('chan-nut').addEventListener('click', () => { if (dangDien) return; if (kq) return xemKhac(); window.scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); oNgay.focus({ preventScroll: true }); });

  lapNoi(oNoi); veToaDo($('toa-do'), '-dau'); $('goi-them').textContent = ND.LOI_ANH_SAO.xinGio.loi; chuaXem(); veTheoMua(null); veMuoiHai();
  window.Trang = { giam, get kq() { return kq; }, get dangDien() { return dangDien; } };
})();
