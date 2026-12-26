/* Phần chữ của trang: biểu mẫu, lời giải, các hình 2D. Không phụ thuộc 3D: nếu cảnh 3D có mặt thì window.canh được gọi để diễn. */
(function () {
  'use strict';
  const TS = window.ThanSo, KB = window.KichBan, $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  const MAU_TEN = TS.NGUOI_MAU;
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dựng phần tử: chữ luôn đi vào bằng textContent ---------- */
  function h(the, thuoc, ...con) {
    const e = document.createElement(the);
    for (const k in thuoc || {}) { const v = thuoc[k]; if (v == null || v === false) continue; k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); }
    con.flat(9).forEach(c => c != null && e.append(c)); return e;
  }
  function s(the, thuoc, ...con) { const e = document.createElementNS(NS, the); for (const k in thuoc || {}) e.setAttribute(k, thuoc[k]); con.flat(9).forEach(c => c != null && e.append(c)); return e; }

  // đường viền của một số (kể cả hai chữ số) đặt giữa (x, y), cao c
  function duongSo(so, x, y, c) {
    const k = c / 800, ds = String(so).split('').map(q => window.SO_KHAC[q]), khe = 36, W = ds.reduce((a, g) => a + g.rong, 0) + khe * (ds.length - 1);
    let u = x - W * k / 2, d = ''; const v = y - c / 2;
    for (const g of ds) { for (const p of g.vien) { for (let i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + (u + p[i] * k).toFixed(1) + ' ' + (v + p[i + 1] * k).toFixed(1); d += 'Z'; } u += (g.rong + khe) * k; }
    return { d, rong: W * k };
  }
  const so2 = (so, x, y, c, mau, them) => s('path', { d: duongSo(so, x, y, c).d, fill: mau, 'fill-rule': 'evenodd', ...them });
  const TRUNG = 'url(#kham-trung)', TRUNG_NHO = 'url(#kham-trung-nho)';
  function svgSo(so, lop, mau) { const v = window.svgSo(so, lop); if (mau) v.firstChild.setAttribute('fill', mau); return v; }
  const noi = ds => ds.length < 2 ? ds.join('') : ds.slice(0, -1).join(',\u00a0') + '\u00a0và\u00a0' + ds[ds.length - 1];
  const hien = so => so === 22 ? '22/4' : String(so);        // trong chữ, 22 luôn viết là 22/4
  const LAN = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám'];
  const thuong = t => t.charAt(0).toLowerCase() + t.slice(1);
  const cong = (b, i) => String(b[i - 1]).split('').join('\u00a0+\u00a0') + '\u00a0=\u00a0' + b[i];   // dấu cách cứng để phép tính không gãy dòng
  const chuoiCong = b => b.length < 2 ? String(b[0]) : b[0] + ', rồi ' + b.slice(1).map((_, i) => cong(b, i + 1)).join(', rồi ');

  /* ---------- vài món dùng ở nhiều khu ---------- */
  const DUT = '70 5 24 9 130 4 46 14 8 6 95 7';                                           // nét vàng lá đứt quãng
  const vienVang = () => s('svg', { class: 'vien-vang', 'aria-hidden': 'true' }, s('rect', { width: '100%', height: '100%', rx: 20, fill: 'none', stroke: '#d29a43', 'stroke-width': 2, 'stroke-dasharray': DUT }));
  /* ---------- đọc thành tiếng ----------
     data-doc trên phần tử nào thì phần tử ấy được đọc: để trống là đọc đúng chữ của nó, có giá trị thì đọc giá trị ấy (câu ghép trong kich-ban.js).
     Không có giong-doc.js thì các nút nghe không hiện, trang vẫn đủ mọi thứ khác. */
  const DOC = { 'data-doc': '' }, doc = cau => ({ 'data-doc': cau });
  function nutNghe(khu, nhan, lop) { try { const n = window.GiongDoc && window.GiongDoc.nut(khu, nhan); return n ? h('div', { class: 'cho-nghe' + (lop ? ' ' + lop : '') }, n) : null; } catch (e) { console.warn('Không đặt được nút nghe.', e); return null; } }
  const imLang = () => { try { window.GiongDoc && window.GiongDoc.dung(); } catch (e) { /* không có giọng đọc thì thôi */ } };
  const NGHE = 'Nghe từ đây';                              // đọc từ khu ấy trở xuống; trong hộp và ở khu các con số thì chỉ đọc riêng chỗ đó

  const tuKhoa = c => c.tuKhoa[0] + ', ' + c.tuKhoa.slice(1).map(thuong).join(', ');
  const haiCot = (so, c = TS.CON_SO[so]) => h('div', { class: 'hai-cot' }, h('div', { class: 'manh', ...doc(c.manh) }, h('h3', null, 'Điểm mạnh'), h('ul', null, c.diemManh.map(x => h('li', null, x)))), h('div', { class: 'can', ...doc(c.can) }, h('h3', null, 'Cần để ý'), h('ul', null, c.thuThach.map(x => h('li', null, x)))));
  // mảnh giấy thầy viết trả lại, đóng triện son mang con số
  const trien = so => s('svg', { viewBox: '0 0 60 60', class: 'trien', 'aria-hidden': 'true' }, s('rect', { x: 2, y: 2, width: 56, height: 56, rx: 8, fill: '#a81f13' }), s('rect', { x: 7, y: 7, width: 46, height: 46, rx: 4, fill: 'none', stroke: '#f0e0bd', 'stroke-width': 2, 'stroke-dasharray': '40 3 22 4 60 2' }), so2(so, 30, 30, so > 9 ? 23 : 31, '#f0e0bd'));
  const giayDan = (so, loi, dau = 'Thầy dặn', cau = null, truoc = null, nua = null) => h('div', { class: 'giay-dan' }, h('div', { class: 'giay-ruot' }, nua ? h('p', null, h('span', doc(cau), h('b', null, dau), ' ', loi), ' ', h('span', DOC, nua)) : h('p', cau ? doc(cau) : null, h('b', truoc ? doc(truoc) : null, dau), ' ', cau ? loi : h('span', DOC, loi)), trien(so)));
  // một đoạn lời: mỗi chuỗi là một tệp tiếng, đứng liền nhau thành một đoạn chữ. dam: câu mở đầu in đậm cho người đọc lướt.
  const loiLien = (v, dam) => [].concat(v).flatMap((t, i) => { const m = dam && !i && t.match(/^.+?[.?!](?= )/); return [i ? ' ' : null, h('span', DOC, m ? [h('b', { class: 'cau-dau' }, m[0]), t.slice(m[0].length)] : t)]; });
  // hộp xem lá và khu các con số: ai cũng xem được, nên lấy bản lời của chính khách nếu là số của khách
  const banLoi = so => soCuaBan === so && kqNay ? KB.ban(kqNay) : 0;
  const dauKhu = (khu, id, chu, cau, ...loi) => h('div', { class: 'dau-khu' }, h('div', null, h('h2', { id, ...doc(cau) }, chu), nutNghe(khu, NGHE)), h('p', { class: 'dan' }, ...loi));

  /* ---------- lời đọc kỹ của một con số: khu đầu tiên của phần chi tiết và hộp xem lá cùng dùng ---------- */
  const nhan = (k, the = 'h3') => h(the, { class: 'nhan' }, KB.PHAN[k].replace(/ (?=\S+$)/, '\u00a0'));
  const loiKy = (so, k) => k === 'ngheHop' || k === 'mucDich' ? TS.CON_SO[so][k] : window.NoiDung.CHI_TIET[so][k];
  const doanKy = (so, k) => { const p = h('p', null, loiLien(loiKy(so, k), !!window.NoiDung.CHI_TIET[so][k])); if (k !== 'conNguoi') return p;
    const c = TS.CON_SO[so], v = 1 - banLoi(so); return [p, h('p', null, loiLien([c.mo[v], c.canh[v]]))]; };   // buổi xem mới nói một nửa số nét của con số này, nửa còn lại thầy nói nốt ở đây
  const phanKy = (so, k, the) => [nhan(k, the), doanKy(so, k)];
  // ba việc để thử, viết trên cùng thứ giấy với lời dặn
  const giayBaViec = (so, the = 'h3') => h('div', { class: 'giay-dan giay-ba' }, h('div', { class: 'giay-ruot' }, h(the, doc(KB.CAU.baViec), 'Thầy dặn ba việc'), trien(so),
    h('ol', null, window.NoiDung.CHI_TIET[so].viecLam.map((v, i) => h('li', null, h('span', { class: 'thu', 'aria-hidden': 'true' }, i + 1), h('span', DOC, v))))));

  /* ---------- lá bài ---------- */
  const svgLa = so => { const t = document.createElement('template'); t.innerHTML = window.LaBai.svg(so); return t.content.firstElementChild; };
  const tenLa = so => 'lá số ' + hien(so) + ', ' + thuong(TS.CON_SO[so].ten);
  // một lá có bề dày và bóng đổ; .bong-xa là cái bóng lúc lá còn được nhấc lên
  const la = so => h('span', { class: 'la-bai' }, h('span', { class: 'bong-xa' }), svgLa(so));
  const anhSan = {}, daVe = {};                            // mặt lá vẽ thành ảnh, mỗi lá một lần: cho cảnh 3D và cho những lúc lá chuyển động
  const anhLa = so => anhSan[so] || (anhSan[so] = window.LaBai.canvas(so, window.Khung && window.Khung.nhe ? 800 : 1000).then(c => (daVe[so] = c)).catch(e => { delete anhSan[so]; throw e; }));

  // Bản chụp của mặt lá: chuyển động mượt hơn hẳn tranh vectơ, vì máy không phải vẽ lại nghìn nét giữa đường. Chưa có ảnh thì dùng tranh vectơ.
  function chup(so, W, H) {
    const anh = daVe[so]; if (!anh) return svgLa(so); const d = Math.max(2, Math.min(3, devicePixelRatio || 1)), c = h('canvas', { class: 'la' }), g = (c.width = Math.round(W * d), c.height = Math.round(H * d), c.getContext('2d'));
    g.imageSmoothingQuality = 'high'; g.drawImage(anh, 0, 0, c.width, c.height); return c;
  }

  // Lật lá: nửa vòng đầu thấy mặt lưng, nửa vòng sau thấy mặt tranh. Lá đang úp sẵn (.up) thì dùng lại mặt lưng ấy.
  let dangLat = 0;                                         // số lá đang lật dở
  function lat(the, tre = 0, dai = 860) {
    const lung = the.querySelector('.la-lung') || the.appendChild(svgLa('lung')); lung.classList.add('la-lung');
    const q = (g, n) => `perspective(1500px) translateY(${n}px) rotateY(${g}deg)`, o = { duration: dai, delay: tre, fill: 'backwards' };
    lung.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .5 }, { opacity: 0 }], o);
    the.querySelector('.bong-xa').animate([{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 0 }], o);
    const a = the.animate([{ transform: q(0, 0), easing: 'cubic-bezier(.5,0,.85,.6)' }, { transform: q(90, -16), offset: .5 }, { transform: q(-90, -16), offset: .5, easing: 'cubic-bezier(.15,.5,.3,1)' }, { transform: q(0, 0) }], o);
    const xong = () => { dangLat--; lung.remove(); }; dangLat++; return a.finished.then(xong, xong);
  }

  // Lá HTML thế chỗ lá 3D rồi bay một mạch về ô của nó trong lời giải. tu: { x, y, rong, cao, goc } trên màn đầu
  let dangBay = null;
  function bayVe(tu, o) {
    // đo lúc cánh cửa chưa mở; lá nghiêng quanh tâm nên tâm khung bao cũng là tâm lá
    const kieu = getComputedStyle(o), W = parseFloat(kieu.width), H = parseFloat(kieu.height), GOC = parseFloat(kieu.getPropertyValue('--nga')) || 0, r = o.getBoundingClientRect(), s0 = san.getBoundingClientRect(), x = r.left + r.width / 2 - s0.left, y = r.top + r.height / 2 - s0.top;
    const bay = h('div', { class: 'la-bay', 'aria-hidden': 'true', style: `left:${x - W / 2}px;top:${y - H / 2}px;width:${W}px` }, h('span', { class: 'la-bai' }, h('span', { class: 'bong-xa' }), h('span', { class: 'bong-gan' }), chup(+o.dataset.so, W, H))), gan = bay.querySelector('.bong-gan');
    const D = 1050, N = 40, em = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, k0 = tu.cao / H, ngang = tu.x + (x - tu.x) * .78, cao = tu.y + (y - tu.y) * .12, khung = [];
    for (let i = 0; i <= N; i++) {                         // lướt ngang trên mặt chiếu rồi mới vút lên, khỏi che mặt thầy; lấy mẫu dày để vận tốc liền mạch
      const t = em(i / N), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
      khung.push({ transform: `translate(${(a * tu.x + b * ngang + c * x - x).toFixed(2)}px, ${(a * tu.y + b * cao + c * y - y).toFixed(2)}px) rotate(${((tu.goc || 0) * (1 - t) + GOC * t).toFixed(3)}deg) scale(${(k0 + (1 - k0) * t).toFixed(4)})` });
    }
    o.classList.add('cho-la'); san.append(bay);
    const het = () => { o.classList.remove('cho-la'); bay.remove(); if (dangBay === toi) dangBay = null; }, a = bay.animate(khung, { duration: D, fill: 'both' });
    // lá 3D đứng sát ống kính nên không đổ bóng: bóng của lá HTML hiện lên từ từ, chứ có ngay thì thấy giật
    gan.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, fill: 'both', easing: 'ease-out' }); bay.querySelector('.bong-xa').animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: D, fill: 'both' });
    const toi = { huy() { a.cancel(); het(); } }; dangBay = toi;
    requestAnimationFrame(() => { window.canh && window.canh.giauLa && window.canh.giauLa(); });   // lá HTML đã nằm trên, giờ mới cất lá 3D nên không chớp
    return a.finished.then(() => { o.classList.remove('cho-la'); gan.remove(); return new Promise(r => setTimeout(r, 260)); }).then(het, () => {});   // tranh vectơ hiện bên dưới xong xuôi rồi mới cất bản chụp
  }

  // xoay máy hay kéo cửa sổ giữa lúc lá đang bay: ô của lá đã dời chỗ, nên cho lá hiện luôn ở ô. Điện thoại thu thanh địa chỉ chỉ đổi chiều cao, ô không dời.
  let rongCu = innerWidth, caoCu = innerHeight;
  addEventListener('resize', () => { const doi = innerWidth !== rongCu || (innerWidth >= 900 && innerHeight !== caoCu); rongCu = innerWidth; caoCu = innerHeight; if (doi && dangBay) dangBay.huy(); });

  /* ---------- lời giải số chủ đạo ---------- */
  const LUU_FILE = (() => { try { return matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [new File(['a'], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } })();
  // hình khay chín ngăn nhỏ bằng đầu ngón tay, sáng đúng những ngăn thầy đang chỉ
  const khayNho = (kq, ds) => s('svg', { viewBox: '0 0 96 96', class: 'khay-nho', role: 'img', 'aria-label': 'Khay số, chỗ thầy chỉ: ' + noi(ds) }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const x = 2 + Math.floor((n - 1) / 3) * 31, y = 64 - (n - 1) % 3 * 31, chi = ds.includes(n), co = kq.bieuDoGop[n]; return [s('rect', { x, y, width: 30, height: 30, rx: 5, fill: chi ? '#f0e0bd' : '#3a1409', stroke: '#d29a43', 'stroke-width': chi ? 2.4 : 1.2 }), chi || co ? so2(n, x + 15, y + 15, 19, chi ? '#8e170e' : '#c99a5c') : null]; }));
  function veLoiGiai(kq) {
    const c = kq.chuDao, buoi = KB.buoiXem(kq);
    // mỗi đoạn một ý; lời dặn nằm trên tờ giấy thầy viết; đoạn nói về khay số có hình khay nhỏ chỉ đúng chỗ
    const veDoan = d => d.k === 'dan' ? giayDan(c.so, d.cau[1], 'Thầy dặn', null, d.cau[0])
      : h('p', { class: 'ln ln-' + d.k }, d.k === 'khay' ? khayNho(kq, d.so) : null, loiLien(d.cau));
    $('loi-giai').replaceChildren(vienVang(),
      h('div', { class: 'lg-dau' }, h('p', { class: 'lg-ai' }, h('b', null, kq.hoTen), ', ' + kq.ngaySinhChu),
        h('h2', { id: 'lg-tieu-de', tabindex: '-1', }, 'Số chủ đạo ' + c.hienThi), h('p', { class: 'lg-ten' }, c.ten), h('p', { class: 'lg-khoa' }, tuKhoa(c))),
      h('figure', { class: 'lg-la' }, h('button', { class: 'nut-la', id: 'la-chinh', type: 'button', 'data-so': c.so, 'aria-label': 'Mở lớn ' + tenLa(c.so), onclick: e => moLa(c.so, e.currentTarget) }, la(c.so)), nutNghe('loi-giai', 'Nghe thầy nói', 'to') || h('figcaption', null, window.LaBai.VAT[c.so] + '.')),
      h('div', { class: 'lg-noi' }, buoi.map(veDoan)),
      h('div', { class: 'lg-nut' },
        h('button', { class: 'nut nut-phu', type: 'button', id: 'tai-la', onclick: () => luuLa(kq) }, 'Tải lá bài'),
        LUU_FILE ? h('button', { class: 'nut nut-phu', type: 'button', id: 'chia-se', onclick: () => chiaSe(kq) }, 'Chia sẻ') : null,
        h('button', { class: 'nut-chu', type: 'button', id: 'xem-khac', onclick: xemKhac }, 'Xem cho người khác'),
        h('p', { class: 'lg-bao', id: 'lg-bao', role: 'status' })));
  }

  /* ---------- tải và chia sẻ lá bài ---------- */
  let anhKq = null;                                        // { kq, hua: Promise<{ canvas, blob }> }
  function anhChiaSe(kq) {
    if (anhKq && anhKq.kq === kq) return anhKq.hua;
    const so = kq.chuDao.so, ve = async () => { try { if (window.AnhLa) return await window.AnhLa.tao(kq); } catch (e) { console.warn('Không vẽ được ảnh chia sẻ, dùng riêng lá bài.', e); } return window.LaBai.canvas(so, 1500); };
    const hua = ve().then(async canvas => ({ canvas, blob: await new Promise(r => { try { canvas.toBlob(r, 'image/png'); } catch (e) { r(null); } }) }));
    anhKq = { kq, hua }; hua.catch(() => { anhKq = null; }); return hua;
  }
  let gap = 0;                                             // có người bấm nút và đang chờ ảnh: vẽ luôn, không đợi chuyển động nào nữa
  if (window.AnhLa) window.AnhLa.ban = () => !gap && (dangGieo || !!dangBay || dangLat > 0);
  const tenTep = kq => 'la-bai-so-' + kq.chuDao.so + '.png';
  const TRONG_APP = /FBAN|FBAV|Instagram|Zalo|Line\/|TikTok|musical_ly/i.test(navigator.userAgent);   // trình duyệt trong ứng dụng thường lặng lẽ bỏ qua lệnh tải
  let kqNay = null;                                        // lời giải đang ở trên màn: ảnh vẽ xong muộn, đã tới lượt người khác thì thôi không báo hay mở hộp nữa
  const bao = (kq, ...chu) => { const p = $('lg-bao'); if (p && kq === kqNay) p.replaceChildren(...chu); };
  async function choAnh(nut, kq) {
    const n = $(nut); if (n.getAttribute('aria-disabled')) return null; n.setAttribute('aria-disabled', 'true'); gap++; bao(kq, 'Thầy đang vẽ lá bài, bạn đợi một chút.');
    try { return await anhChiaSe(kq); } catch (e) { bao(kq, 'Chưa vẽ được ảnh lá bài. Bạn bấm lại giúp thầy.'); return null; } finally { gap--; n.removeAttribute('aria-disabled'); }
  }
  async function luuLa(kq) {
    const a = await choAnh('tai-la', kq); if (!a) return;
    if (!a.blob || TRONG_APP) { bao(kq); return moAnh(a, kq); }
    const u = URL.createObjectURL(a.blob), l = h('a', { href: u, download: tenTep(kq) }); document.body.append(l);
    try { l.click(); } catch (e) { l.remove(); bao(kq); return moAnh(a, kq); } l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    bao(kq, 'Lá bài đang được tải về. ', h('button', { class: 'nut-chu', type: 'button', onclick: () => moAnh(a, kq) }, 'Không thấy tệp? Mở ảnh để tự lưu'));
  }
  async function chiaSe(kq) {
    const a = await choAnh('chia-se', kq); if (!a || kq !== kqNay) return; bao(kq); if (!a.blob) return moAnh(a, kq);
    try { await navigator.share({ files: [new File([a.blob], tenTep(kq), { type: 'image/png' })], title: 'Lá bài số ' + kq.chuDao.hienThi + ', ' + thuong(kq.chuDao.ten) }); }
    catch (e) { if (e.name !== 'AbortError') moAnh(a, kq); }
  }
  // không tải được thì đưa hẳn ảnh ra cho người ta tự lưu
  function moAnh(a, kq) {
    if (kq !== kqNay) return; const mt = 'Ảnh ' + tenLa(kq.chuDao.so); let o = a.canvas;
    if (a.blob) o = h('img', { src: URL.createObjectURL(a.blob), alt: mt }); else { o.setAttribute('role', 'img'); o.setAttribute('aria-label', mt); }
    $('ha-anh').replaceChildren(o); moHop($('hop-anh'), $('tai-la'));
  }

  /* ---------- đọc kỹ số chủ đạo ---------- */
  function veDocKy(kq) {
    const c = kq.chuDao, n = c.so, phan = (k, ...them) => h('div', { class: 'dk-phan', id: 'dk-' + k }, nhan(k), h('div', null, doanKy(n, k), them));
    $('doc-ky').replaceChildren(h('div', { class: 'khung' },
      h('div', { class: 'dk-tren' },
        h('figure', { class: 'dk-la' }, h('button', { class: 'nut-la', type: 'button', 'aria-label': 'Mở lớn ' + tenLa(n), onclick: e => moLa(n, e.currentTarget) }, la(n)), h('figcaption', null, window.LaBai.VAT[n] + '.')),
        h('div', { class: 'dk-than' },
          h('div', { class: 'dk-dau' + (n === 22 ? ' dai' : '') }, h('div', { class: 'dk-so', 'aria-hidden': 'true' }, svgSo(n, '', TRUNG)), h('div', null, h('h2', { id: 'dk-tieu-de', ...doc(KB.docKy(n)) }, h('span', null, 'Thầy nói kỹ hơn'), ' ', h('span', null, 'về số ' + c.hienThi)), nutNghe('doc-ky', NGHE))),
          h('div', { class: 'dk-mo' }, phanKy(n, 'conNguoi'), haiCot(n)),
          phan('congViec', h('div', { class: 'dk-nghe' }, phanKy(n, 'ngheHop', 'h4'))), phan('nguoiThan'))),
      // hai cánh cửa sơn son: bên khép là lúc mất đà, bên mở là cách lớn lên
      h('div', { class: 'dk-cua' }, h('div', { class: 'canh-cua khep', id: 'dk-matDa' }, vienVang(), phanKy(n, 'matDa')), h('div', { class: 'canh-cua mo' }, vienVang(), phanKy(n, 'lonLen'))),
      h('div', { class: 'dk-cuoi' }, h('div', { class: 'dk-huong' }, phanKy(n, 'mucDich')), giayBaViec(n))));
  }

  /* ---------- phép tính bằng đồng xu ---------- */
  function xu(n, lop, cuoi) {                              // xu cổ lỗ vuông: chữ số nằm lọt trong lỗ
    const m = cuoi ? ['#04382a', '#0d7a5a', '#0a6249', '#5fd0ab'] : ['#5b3510', '#c08637', '#94601f', '#eec27a'], rong = String(n).length > 1, a = rong ? 60 : 50, net = [];
    for (let i = 0; i < 4; i++) net.push(s('path', { d: 'M-12 -79H12M0 -79V-68M-17 -69H17', transform: `translate(100 98) rotate(${i * 90})`, stroke: m[0], 'stroke-width': 4.5, 'stroke-linecap': 'round', fill: 'none', opacity: .75 }));
    return s('svg', { viewBox: '0 0 200 204', class: 'xu ' + (lop || ''), 'aria-hidden': 'true' },
      s('circle', { cx: 100, cy: 105, r: 98, fill: '#0a0302' }), s('circle', { cx: 100, cy: 100, r: 98, fill: m[0] }), s('circle', { cx: 100, cy: 98, r: 97, fill: m[3] }), s('circle', { cx: 100, cy: 100, r: 96, fill: m[1] }), s('circle', { cx: 100, cy: 98, r: 86, fill: m[2] }), s('circle', { cx: 100, cy: 100, r: 85, fill: m[1] }), net,
      s('rect', { x: 100 - a - 8, y: 98 - a - 8, width: 2 * a + 16, height: 2 * a + 16, rx: 9, fill: m[2] }), s('rect', { x: 100 - a - 7, y: 98 - a - 9, width: 2 * a + 14, height: 2 * a + 14, rx: 9, fill: m[3] }), s('rect', { x: 100 - a, y: 98 - a, width: 2 * a, height: 2 * a, rx: 5, fill: '#150704' }), so2(n, 100, 98, rong ? 66 : 74, TRUNG_NHO));
  }
  function vePhepTinh(kq) {
    const c = kq.chuDao, B = c.buoc, dau = t => h('span', { class: 'dau' }, t), nhom = (n, sau, ra) => h('span', { class: 'xu-nhom' }, xu(n), sau ? dau(sau) : null, ra);
    // ngày, tháng, năm đứng thành từng cụm để thấy chữ số nào từ đâu ra
    const cum = [['ngày', 0, 2], ['tháng', 2, 4], ['năm', 4, 8]].map(([ten, a, b]) => h('div', { class: 'xu-cum' }, h('div', { class: 'xu-day' }, kq.chuSo.slice(a, b).map((n, i) => nhom(n, a + i < 7 ? '+' : ''))), h('span', { class: 'xu-ten' }, ten)));
    // hàng dưới cộng tiếp, khép lại bằng đồng xu ngọc; đồng ấy đi liền dấu bằng nên không rơi một mình xuống dòng
    const ra = xu(c.so, '', true), duoi = h('div', { class: 'xu-day hang-duoi' }, dau('='), B.length < 2 ? ra : B.slice(0, -1).map((b, i) => [nhom(b, 'rồi'), String(b).split('').map((q, k, ds) => k < ds.length - 1 ? nhom(q, '+') : nhom(q, '=', i === B.length - 2 ? ra : null))]));
    $('phep-tinh').replaceChildren(h('div', { class: 'khung' }, h('div', { class: 'pt-trai' }, h('h2', { id: 'pt-tieu-de' }, 'Vì sao ra số ' + c.hienThi), nutNghe('phep-tinh', NGHE),
      h('p', { class: 'dan', ...doc(KB.phepTinh(B[0])) }, 'Thầy lấy từng chữ số của ngày ' + kq.ngaySinhChu + ' cộng lại, được ' + chuoiCong(B) + '. ' + (c.so === 22 ? 'Tổng đúng 22 thì giữ nguyên, viết là 22/4 vì cộng tiếp sẽ ra 4.' : c.so > 9 ? 'Tới ' + c.so + ' thì dừng, vì đây là một số chủ đạo đứng riêng.' : 'Còn một chữ số thì dừng.')),
      h('div', { class: 'xu-bang', 'aria-hidden': 'true' }, h('div', { class: 'xu-hang' }, cum), duoi)), xu(c.so, 'xu-lon', true)), veNgaySinhSo(kq));
  }

  /* ---------- tên gọi: hàng chữ đổi ra số, rồi ba lá ---------- */
  const MA = ['tamHon', 'theHien', 'tenHoanChinh'], PHIA = { theChat: 'thể chất', tinhThan: 'tinh thần', triNao: 'trí não' };
  const TEN_NOI = { tamHon: 'Điều bạn muốn trong lòng', theHien: 'Điều người ngoài thấy', tenHoanChinh: 'Tên kéo bạn về phía nào' };
  // tên gọi khác phía với số chủ đạo thì nói rõ mỗi bên ngả về đâu
  const loiVai = (kq, k) => [k === 'tenHoanChinh' && kq[k].quanHe === 'khacTruc' ? [h('span', doc(KB.khacTruc(kq.chuDao.so, kq[k].truc)), `Số chủ đạo ${kq.chuDao.hienThi} ngả về ${PHIA[kq.chuDao.truc]}, còn tên gọi ngả về ${PHIA[kq[k].truc]}.`), ' '] : null, h('span', DOC, kq[k].y), kq[k].them ? [' ', h('span', DOC, kq[k].them)] : null];
  const trungCD = (kq, k) => k !== 'tenHoanChinh' && kq[k].so === kq.chuDao.so ? [' ', h('span', doc(KB.CAU.trungChuDao), KB.CAU.trungChuDao)] : null;
  // lời kỹ của từng vai; tên hoàn chỉnh thì tuỳ nó đứng cùng hay khác phía với số chủ đạo
  const KY = { ngaySinhSo: 'NGAY_SINH_KY', tamHon: 'TAM_HON_KY', theHien: 'THE_HIEN_KY' };
  const loiVaiKy = (kq, k) => KY[k] ? window.NoiDung[KY[k]][kq[k].so] : window.NoiDung.TEN_HOAN_CHINH_KY[kq[k].quanHe === 'cungTruc' ? kq.chuDao.truc : kq[k].quanHe];
  const nutKy = (kq, k) => h('button', { class: 'nut nut-phu nut-nho', type: 'button', 'aria-label': 'Xem chi tiết ' + thuong(TS.CHI_SO[k].ten) + ' số ' + kq[k].hienThi, onclick: e => moLa(kq[k].so, e.currentTarget, k) }, 'Xem chi tiết');
  // từng chữ cái của tên: số của nguyên âm nằm trên chữ, số của phụ âm nằm dưới chữ
  function hangChu(kq) {
    const tu = []; kq.chuCai.forEach(c => (tu[c.tu] = tu[c.tu] || []).push(c));
    return h('div', { class: 'chu-hang', role: 'img', 'aria-label': kq.chuCai.map(c => c.chu + ' ' + c.so).join(', ') }, tu.filter(Boolean).map(t => h('div', { class: 'chu-tu' }, t.map(c => h('div', { class: 'chu-o' + (c.nguyenAm ? ' na' : ''), 'data-so': c.so }, h('b', null, c.chu), h('span', null, c.so))))));
  }
  // Lá trùng số thì gom thành một xấp xoè như cầm trên tay, mỗi chỉ số vẫn có lời đọc riêng. Chỉ số không tính được là một lá úp.
  function veTenGoi(kq) {
    const nhom = new Map(); MA.forEach(k => { const khoa = kq[k] ? kq[k].so : k; nhom.set(khoa, [...(nhom.get(khoa) || []), k]); });
    // tên hoàn chỉnh chỉ để so với số chủ đạo, nên không tính là nét được nhắc lại
    const dam = [...nhom].find(([, ds]) => ds.includes('tamHon') && ds.includes('theHien'));
    const cacChu = na => kq.chuCai.filter(c => c.nguyenAm === na).map(c => c.chu).join(', ');
    const tu = k => k === 'tenHoanChinh' ? ', gộp hai số của tên rồi so với số chủ đạo' : ', cộng từ ' + (k === 'tamHon' ? 'nguyên âm ' : 'phụ âm ') + cacChu(k === 'tamHon');
    const loi = (k, v) => !v ? h('span', doc(KB.CAU[k + 'Trong']), 'Tên này không có ' + (k === 'tamHon' ? 'nguyên âm' : 'phụ âm') + ' nào để cộng, nên thầy để lá này úp.') : [loiVai(kq, k), trungCD(kq, k)];
    let thu = 0;
    $('ten-goi').replaceChildren(h('div', { class: 'khung' }, dauKhu('ten-goi', 'tg-tieu-de', ['Tên ', h('span', { class: 'tg-ten' }, kq.hoTen), ' nói gì về bạn'], KB.CAU.tenGoi, h('span', doc(KB.CAU.tenGoiDan), KB.CAU.tenGoiDan), dam ? [' ', h('span', doc(KB.lapLai(dam[0])), 'Số\u00a0' + hien(dam[0]) + ' ra ' + LAN[dam[1].length] + ' lần, nên nét ấy ở bạn khá đậm.')] : null),
      hangChu(kq),
      h('div', { class: 'trai' }, [...nhom.values()].map(ds => {
        const v = kq[ds[0]], n = ds.length, cac = ds.map((_, i) => h('span', { class: 'la-xap', style: `--g:${i - (n - 1) / 2};--i:${thu++}` }, v ? la(v.so) : h('span', { class: 'la-bai' }, h('span', { class: 'bong-xa' }), svgLa('lung'))));
        return h('article', { class: 'nhom-la', 'data-n': n }, v ? h('button', { class: 'xap', type: 'button', 'data-so': v.so, 'aria-label': 'Mở lớn ' + tenLa(v.so), onclick: e => moLa(v.so, e.currentTarget) }, cac) : h('div', { class: 'xap' }, cac),
          ds.map(k => h('div', { class: 'loi-la' }, h('h3', null, TEN_NOI[k]), h('p', { class: 'y', ...(v ? doc(KB.vai(k, v.so)) : null) }, TS.CHI_SO[k].ten + (v ? ' số\u00a0' + kq[k].hienThi + tu(k) : '') + '.'), h('p', { class: 'loi-doc' }, loi(k, kq[k])), v ? nutKy(kq, k) : null)));
      }))));
  }
  // con số ngày sinh nói về chính cái ngày, nên đứng cạnh phép cộng ngày sinh
  function veNgaySinhSo(kq) {
    const v = kq.ngaySinhSo;
    return h('div', { class: 'khung pt-ngay' }, h('button', { class: 'nut-la', type: 'button', 'aria-label': 'Mở lớn ' + tenLa(v.so), onclick: e => moLa(v.so, e.currentTarget, 'ngaySinhSo') }, la(v.so)),
      h('div', { class: 'loi-la' }, h('h3', null, 'Ngày ' + kq.ngay + ' tô thêm nét gì'), h('p', { class: 'y', ...doc(KB.vai('ngaySinhSo', v.so)) }, 'Con số ngày sinh là số\u00a0' + v.hienThi + (v.buoc.length > 1 ? ', vì ' + cong(v.buoc, 1) + (v.buoc.length > 2 ? ', rồi ' + cong(v.buoc, 2) : '') : '') + '. Số này tô thêm nét, số chủ đạo vẫn đứng trước.'), h('p', { class: 'loi-doc' }, kq.tamHon ? loiVai(kq, 'ngaySinhSo') : h('span', DOC, window.NoiDung.NGAY_SINH_KY[v.so][0]), trungCD(kq, 'ngaySinhSo')), nutKy(kq, 'ngaySinhSo')));
  }
  // Ba lá nằm úp, cuộn tới thì thầy lật từng lá. Trình duyệt không theo dõi được thì để ngửa sẵn.
  let nhinTrai = null;
  function upTrai() {
    if (nhinTrai) nhinTrai.disconnect(); if (giam || !('IntersectionObserver' in window)) return;
    const xap = [...document.querySelectorAll('#ten-goi button.xap')], co = x => { const l = x.querySelector('.la-xap'); return [l.offsetWidth, l.offsetHeight]; };
    xap.forEach(x => { x.classList.add('up'); x.querySelectorAll('.la-bai').forEach(t => { const l = chup('lung', ...co(x)); l.classList.add('la-lung'); t.append(l); }); });
    const mo = async x => {
      const so = +x.dataset.so; await anhLa(so).catch(() => {}); if (!x.isConnected) return;
      x.querySelectorAll('.la-bai').forEach(t => { t.querySelector('.la:not(.la-lung)').replaceWith(chup(so, ...co(x))); lat(t, 60 + 130 * getComputedStyle(t.parentElement).getPropertyValue('--i')); }); x.classList.remove('up');
    };
    nhinTrai = new IntersectionObserver(ds => ds.forEach(d => { if (d.isIntersecting) { nhinTrai.unobserve(d.target); mo(d.target); } }), { threshold: .3 }); xap.forEach(x => nhinTrai.observe(x));
  }

  /* ---------- hộp xem lá lớn ---------- */
  const hop = $('hop-la'), hlChu = $('hl-doc'); let boLa = [], bo = boLa, oLa = 0, traVe = null;   // boLa: các lá của lần xem này; bo: xấp đang mở trong hộp
  const VAI = { chuDao: 'số chủ đạo', ngaySinhSo: 'con số ngày sinh', tamHon: 'số tâm hồn', theHien: 'số thể hiện', tenHoanChinh: 'số tên hoàn chỉnh' };
  const hoa = t => t.charAt(0).toUpperCase() + t.slice(1);
  function xepBo(kq) {                                     // lá trùng số chỉ tính một, kèm mọi vai của nó
    boLa = []; Object.keys(VAI).forEach(k => { const v = kq[k]; if (!v) return; const co = boLa.find(b => b.so === v.so), vai = { k, kq }; co ? co.vai.push(vai) : boLa.push({ so: v.so, vai: [vai] }); });
  }
  // Lá mang vai nào thì đọc lời kỹ của vai ấy; số chủ đạo thì đọc trọn. Một lá nhiều vai thì mỗi vai một tiêu đề nhỏ.
  function loiHop(so, v, nhieu) {
    const the = nhieu ? 'h4' : 'h3', dau = nhieu ? h('h3', { class: 'hl-ten-vai', ...doc(v.k === 'chuDao' ? (so === 1 ? KB.CAU.so1 : KB.laChuDao(so)) : KB.vai(v.k, so)) }, v.k === 'chuDao' ? 'Số chủ đạo' : TS.CHI_SO[v.k].ten) : null;
    return h('div', { class: 'hl-phan', 'data-vai': v.k }, dau, v.k === 'chuDao'
      ? [h('p', { class: 'hl-tom hl-ngan' }, loiLien([TS.CON_SO[so].mo[banLoi(so)], TS.CON_SO[so].canh[banLoi(so)]])), Object.keys(KB.PHAN).map(k => phanKy(so, k, the)), giayBaViec(so, the)]
      : [h('p', { class: 'hl-tom hl-ngan' }, loiVai(v.kq, v.k)), h('p', { class: 'hl-mo' }, loiLien(loiVaiKy(v.kq, v.k)))]);
  }
  function dienHop() {
    const b = bo[oLa], c = TS.CON_SO[b.so], mot = b.vai.length === 1 ? b.vai[0] : null, cuaBan = !!(b.vai[0].kq || b.so === soCuaBan);
    $('hl-la').replaceChildren(la(b.so));
    // cột chữ dựng lại cả cột: giọng đọc thấy chỗ đang đọc mất đi thì tự dừng. Lá một vai thì dòng đầu nói luôn vai ấy; nhiều vai thì từng vai tự xưng tên bên dưới.
    hlChu.replaceChildren(...[h('p', { class: 'hl-vai', ...(mot ? doc(mot.k !== 'chuDao' ? KB.vai(mot.k, b.so) : cuaBan && b.so !== 1 ? KB.laChuDao(b.so) : KB.khamPha(b.so)) : null) }, b.so === 1 && !cuaBan ? 'Con số đi kèm' : hoa(noi(b.vai.map(v => VAI[v.k]))) + (cuaBan ? ' của bạn' : '')),
      h('h2', { id: 'hl-ten', tabindex: '-1' }, 'Số ' + hien(b.so) + ', ' + thuong(c.ten)),
      h('p', { class: 'hl-khoa' }, tuKhoa(c)), nutNghe('hl-doc', 'Nghe lá này'), b.vai.map(v => loiHop(b.so, v, !mot)), h('p', { class: 'hl-vat' }, window.LaBai.VAT[b.so] + '.')].flat().filter(Boolean));
    $('hl-dem').textContent = 'Lá ' + (oLa + 1) + ' trên ' + bo.length; $('hl-chuyen').hidden = bo.length < 2;
  }
  // hộp cuộn ở cột chữ, điện thoại thì cuộn cả lá lẫn chữ
  const vePhanDau = () => { hlChu.scrollTop = 0; $('hl-cuon').scrollTop = 0; };
  function moHop(d, tu) { traVe = tu; if (!d.open) d.showModal(); document.documentElement.classList.add('co-hop'); d.scrollTop = 0; d.querySelector('h2').focus({ preventScroll: true }); }
  function moBo(ds, so, tu, k) {
    // lá mang nhiều vai mà bấm "Xem chi tiết" ở vai nào thì vai ấy đứng đầu, khỏi phải tìm dưới lời của vai khác
    bo = k ? ds.map(b => b.so === so ? { ...b, vai: [...b.vai].sort((x, y) => (y.k === k) - (x.k === k)) } : b) : ds; oLa = Math.max(0, bo.findIndex(b => b.so === so)); dienHop(); moHop(hop, tu); vePhanDau();
    if (giam) return;
    const a = (tu.querySelector('.la-xap:last-child, .la-bai') || tu).getBoundingClientRect(), t = $('hl-la'), b = t.getBoundingClientRect();
    if (tu.querySelector('.la-bai')) t.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,.8,.3,1)' });
    hlChu.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 140, easing: 'ease-out', fill: 'backwards' });
  }
  const moLa = (so, tu, k) => moBo(boLa, so, tu, k);
  // từ khu Mười một số chủ đạo: xấp là cả bộ, lật tới lá nào thì bảng bên dưới theo lá ấy
  const boDu = TS.DANH_SACH_CHU_DAO.map(so => ({ so, vai: [{ k: 'chuDao' }] }));
  const moSo = (so, tu) => moBo(so === 1 ? [{ so: 1, vai: [{ k: 'chuDao' }] }] : boDu, so, tu);
  function chuyenLa(k) {
    if (bo.length < 2) return; oLa = (oLa + k + bo.length) % bo.length; dienHop(); vePhanDau();
    if (bo === boDu) { $('kp-doc').removeAttribute('aria-live'); chonSo(bo[oLa].so); traVe = $('kp-xem'); }
    if (!giam) $('hl-la').animate([{ transform: `translateX(${k * 70}px) rotate(${k * 5}deg)`, opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  $('hl-truoc').addEventListener('click', () => chuyenLa(-1)); $('hl-sau').addEventListener('click', () => chuyenLa(1));
  hop.addEventListener('keydown', e => { if (e.key === 'ArrowRight') chuyenLa(1); else if (e.key === 'ArrowLeft') chuyenLa(-1); });
  { let x = null, y = 0; const t = $('hl-la');
    t.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; try { t.setPointerCapture(e.pointerId); } catch (_) { /* con trỏ giả lập */ } });
    t.addEventListener('pointerup', e => { if (x === null) return; const dx = e.clientX - x, dy = e.clientY - y; x = null; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) chuyenLa(dx < 0 ? 1 : -1); }); t.addEventListener('pointercancel', () => { x = null; }); }
  [hop, $('hop-anh')].forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.dong')) d.close(); });
    d.addEventListener('close', () => { document.documentElement.classList.remove('co-hop'); if (traVe && traVe.isConnected) traVe.focus({ preventScroll: true }); traVe = null; const i = d.querySelector('#ha-anh img'); if (i) { URL.revokeObjectURL(i.src); i.remove(); } });
  });

  /* ---------- khay chín ngăn ---------- */
  const tamO = n => { const i = TS.O_BIEU_DO.indexOf(n); return [130 + (i % 3) * 170, 130 + Math.floor(i / 3) * 170]; };
  function duongQua(so, ngan) { const a = tamO(so[0]), b = tamO(so[2]), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [a[0] - u[0] * ngan, a[1] - u[1] * ngan, b[0] + u[0] * ngan, b[1] + u[1] * ngan].map(x => +x.toFixed(1)); }
  // Chữ số trong một ngăn: từ ngày sinh thì khảm vỏ trứng, từ tên thì bằng đồng thau, có mấy lần thì mấy chữ số; chưa có thì một nét đứt. Nhiều quá thì viết một số kèm số lần.
  const DONG = '#e3a548', BONG = 'filter:drop-shadow(0 2px 0 #0009)';
  function trongNgan(ngay, ten, n, x, y, net = 2) {
    const k = ngay + ten, mau = i => i < ngay ? { fill: TRUNG_NHO, style: BONG } : { fill: DONG, style: BONG, class: 'so-ten' }; if (!k) return so2(n, x, y, 74, 'none', { stroke: '#8d5a3a', 'stroke-width': net, 'stroke-dasharray': net * 2.5 });
    if (k > 6) return [so2(n, x - 30, y, 88, TRUNG_NHO, mau(0)), s('path', { d: `M${x + 6} ${y + 8}l16 16m0 -16l-16 16`, stroke: '#f6ebd3', 'stroke-width': 5, 'stroke-linecap': 'round' }), so2(k, x + 46, y + 14, 42, TRUNG_NHO, mau(k))];
    const hang = k < 4 ? [k] : [Math.ceil(k / 2), Math.floor(k / 2)], c = k === 1 ? 104 : k === 2 ? 74 : 54, w = duongSo(n, 0, 0, c).rong, khe = 5; let i0 = 0;
    return hang.map((q, i) => Array.from({ length: q }, (_, j) => so2(n, x + (j - (q - 1) / 2) * (w + khe), y + (hang.length > 1 ? (i ? 33 : -33) : 0), c, TRUNG_NHO, mau(i0++))));
  }
  // hình nhỏ đứng đầu mỗi mục: một ngăn của khay, hoặc chín chấm với hàng hay góc đang nói tới
  const nganNho = (kq, n, caTen) => s('svg', { viewBox: '0 0 164 164', 'aria-hidden': 'true' }, s('rect', { x: 4, y: 4, width: 156, height: 156, rx: 24, fill: 'url(#long-ngan)', stroke: '#ae2114', 'stroke-width': 7 }), trongNgan(kq.bieuDo[n], caTen ? kq.bieuDoTen[n] : 0, n, 82, 82, 3.6));
  const cham = kieu => s('svg', { viewBox: '4 4 92 92', 'aria-hidden': 'true' }, TS.O_BIEU_DO.map(n => { const [x, y] = tamO(n); return s('circle', { cx: x / 6, cy: y / 6, r: 8.5, fill: '#5a2416', ...kieu(n) }); }));
  function hangNho(m, du) {                                // du: 'ngay' là mũi tên có sẵn, 'ten' là mũi tên nhờ tên, không có là mũi tên trống
    const [a, b, c, d] = duongQua(m.so, 40).map(x => x / 6), v = cham(n => !m.so.includes(n) ? {} : du ? { fill: '#f6ebd3' } : RONG);
    v.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: du === 'ngay' ? '#35b88f' : du ? DONG : '#d29a43', 'stroke-width': du ? 6 : 4, 'stroke-linecap': 'round', ...(du ? {} : { 'stroke-dasharray': '1 9' }) })); return v;
  }
  const RONG = { r: 7, fill: 'none', stroke: '#a56c49', 'stroke-width': 2 }, gocNho = g => { const [gx, gy] = tamO(g); return cham(n => { const [x, y] = tamO(n); return n === g ? { fill: '#f6ebd3' } : Math.abs(x - gx) < 180 && Math.abs(y - gy) < 180 ? RONG : {}; }); };
  const kem = (ten, phu) => [ten, phu ? h('span', null, ' ' + phu) : null];
  const THEM = DOC;   // chủ trang dặn 26/12/2026: nghe là phải đủ mọi phần, không giấu bớt sau nút
  const muc = (hinh, ten, noiLuon, ...loi) => h('li', null, hinh, h('div', null, h('h4', null, ten), loi.filter(Boolean).map(l => typeof l === 'string' ? h('p', noiLuon ? DOC : THEM, l) : l)));

  // Khay có ba cách xem. ngay: chỉ ngày sinh; ten: chỉ các chữ trong tên; gop: cả hai, mũi tên nhờ tên mà có thì màu đồng.
  const KHAY = { ngay: 'Ngày sinh', ten: 'Tên', gop: 'Gộp lại' };
  function veKhay(kq, kieu) {
    const cua = n => [kieu === 'ten' ? 0 : kq.bieuDo[n], kieu === 'ngay' ? 0 : kq.bieuDoTen[n]], T = kq.tenThem;
    const g = s('svg', { viewBox: '0 0 600 600', class: 'khay-hinh', role: 'img', 'aria-label': 'Biểu đồ, ' + thuong(KHAY[kieu]) + ': ' + TS.O_BIEU_DO.map(n => { const [a, b] = cua(n); return 'số ' + n + (a + b ? [a && ' ngày sinh có ' + a, b && ' tên có ' + b].filter(Boolean).join(',') : ' trống'); }).join('; ') });
    g.append(s('defs', null, s('linearGradient', { id: 'vien-khay', x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#d8432a' }), s('stop', { offset: .5, 'stop-color': '#ae2114' }), s('stop', { offset: 1, 'stop-color': '#6d100a' })), s('linearGradient', { id: 'long-ngan', x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#0b0302' }), s('stop', { offset: 1, 'stop-color': '#3a1710' }))),
      s('rect', { x: 6, y: 10, width: 588, height: 584, rx: 46, fill: '#4a0a05' }), s('rect', { x: 6, y: 4, width: 588, height: 582, rx: 46, fill: 'url(#vien-khay)' }), s('rect', { x: 26, y: 24, width: 548, height: 544, rx: 32, fill: 'none', stroke: '#d29a43', 'stroke-width': 2.5, 'stroke-dasharray': '70 5 24 9 130 4 46 14 8 6 95 7' }));
    TS.O_BIEU_DO.forEach(n => { const [x, y] = tamO(n); g.append(s('rect', { x: x - 78, y: y - 78, width: 156, height: 156, rx: 20, fill: 'url(#long-ngan)' }), s('path', { d: `M${x - 74} ${y + 60}a18 18 0 0 0 18 18h112a18 18 0 0 0 18 -18`, fill: 'none', stroke: '#e8694a', 'stroke-width': 2, opacity: .7 })); });
    const muiTen = (m, mau) => { const [a, b, c, d] = duongQua(m.so, 64), t = Math.atan2(d - b, c - a) * 180 / Math.PI; g.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: mau, 'stroke-width': 15, 'stroke-linecap': 'round' }), s('path', { d: 'M0 -22L30 0L0 22Z', fill: mau, stroke: mau, 'stroke-width': 8, 'stroke-linejoin': 'round', transform: `translate(${c} ${d}) rotate(${t})` })); };
    const trong = kieu === 'ten' ? [] : kq.muiTenTrong.filter(m => kieu === 'ngay' || !m.tenPha), nhoTen = kieu === 'ten' ? T.muiTenRieng : kieu === 'gop' ? T.muiTen : [], san = kieu === 'ten' ? [] : kq.muiTen;
    trong.forEach(m => { const [a, b, c, d] = duongQua(m.so, 58); g.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#d29a43', 'stroke-width': 4, 'stroke-dasharray': '2 13', 'stroke-linecap': 'round' })); });
    nhoTen.forEach(m => muiTen(m, '#8a5a1e')); san.forEach(m => muiTen(m, '#0d7a5a'));
    TS.O_BIEU_DO.forEach(n => g.append(...[trongNgan(...cua(n), n, ...tamO(n))].flat(9)));
    const thieu = TS.O_BIEU_DO.some(n => { const [a, b] = cua(n); return !(a + b); });
    const chuThich = [kieu !== 'ten' && ['so', 'từ ngày sinh'], kieu !== 'ngay' && ['ten', 'từ tên'], thieu && ['khong', 'còn trống'], san.length && ['co', 'mũi tên có sẵn'], nhoTen.length && ['nho', kieu === 'ten' ? 'mũi tên trong tên' : 'mũi tên nhờ tên'], trong.length && ['dut', 'mũi tên trống']].filter(Boolean);
    return [g, h('figcaption', null, h('ul', { class: 'khay-chu' }, chuThich.map(([l, c]) => h('li', { class: l }, c))), h('p', { class: 'khay-hang' }, 'Hàng trên nói về trí não, hàng giữa về tinh thần, hàng dưới về thể chất.'))];
  }
  function khungKhay(kq) {
    const o = h('div', { class: 'khay-o' }), nut = Object.keys(KHAY).map(k => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => dat(k) }, KHAY[k]));
    const dat = k => { o.replaceChildren(...veKhay(kq, k)); nut.forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(KHAY)[i] === k)); }; dat('gop');
    return h('figure', null, h('div', { class: 'khay-kieu', role: 'group', 'aria-label': 'Xem biểu đồ của' }, nut), o);
  }

  const cacSo = ds => (ds.length > 1 ? 'các số ' : 'số ') + noi(ds), chuCua = n => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((_, i) => i % 9 + 1 === n).flatMap(c => c === 'D' ? ['D', 'Đ'] : [c]);
  // Thử một tên gọi khác với cùng ngày sinh. Lời gợi ý xét riêng ngày sinh, vì tên thử sẽ thay tên cũ: ngăn trống thì nên thêm,
  // số đã đủ mức thì nên bớt, số 7 không bao giờ gợi. Phần này không có giọng đọc vì tên thì ai cũng khác.
  function thuTen(kq) {
    const S9 = [1, 2, 3, 4, 5, 6, 7, 8, 9], B = kq.bieuDo, khoa = m => m.so.join('');
    const them = S9.filter(n => n === 1 ? B[1] < 2 : n !== 7 && !B[n]), bot = S9.filter(n => B[n] >= (n < 3 ? 2 : 1));
    const dai = k => h('span', { class: 'dai-so', 'aria-hidden': 'true' }, S9.map(n => h('i', { class: k.bieuDo[n] ? 'co' : k.bieuDoTen[n] ? 'ten' : '' }, n)));
    const tom = k => {
      const T = k.tenThem, con = k.soThieu.filter(o => !o.tenDien && o.so !== 7).map(o => o.so), don = T.du.map(o => o.so), rieng = T.muiTenRieng.map(khoa), lap = k.muiTen.filter(m => rieng.includes(khoa(m)));
      const dien = [k.tenBu.length && 'điền được ' + cacSo(k.tenBu), T.doi.length && 'làm ' + cacSo(T.doi) + ' đủ đôi'].filter(Boolean).join(', ') || 'không điền thêm số nào', ten = ds => noi(ds.map(m => thuong(m.ten)));
      return [dien.charAt(0).toUpperCase() + dien.slice(1), con.length ? 'Còn trống ' + cacSo(con) : '', don.length ? 'Dồn thêm vào ' + cacSo(don) : 'Không dồn thêm vào số nào', T.muiTen.length ? 'Thêm mũi tên ' + ten(T.muiTen) : '', lap.length ? 'Lặp lại mũi tên ' + ten(lap) + ' đã có sẵn' : ''].filter(Boolean).join('. ') + '.';
    };
    const dong = k => h('li', null, h('b', null, k.hoTen), dai(k), h('p', null, tom(k)));
    const chu = (ten, ds) => ds.length ? h('li', null, h('b', null, ten), ds.map(n => h('span', null, chuCua(n).join(', '), h('i', null, ' số\u00a0' + n)))) : null;
    const o = h('input', { type: 'text', id: 'thu-ten', maxlength: 80, autocapitalize: 'words', autocomplete: 'off', spellcheck: 'false', placeholder: 'ví dụ tên ở nhà', 'aria-describedby': 'loi-thu-ten', oninput: () => { if (o.hasAttribute('aria-invalid')) baoLoi(o); } }), ds = h('ul', { class: 'thu-kq', 'aria-live': 'polite' }, dong(kq));
    const thu = e => {
      e.preventDefault(); const k = TS.tinh({ hoTen: o.value, ngaySinh: kq.ngaySinhChu }); if (!k.ok) { baoLoi(o, 'Nhập một tên viết bằng chữ cái, ví dụ Bống.'); o.focus(); return; }
      baoLoi(o); const moi = dong(k); ds.replaceChildren(dong(kq), moi); if (matchMedia('(pointer: coarse)').matches) o.blur();   // cất bàn phím ảo
      moi.scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'nearest' });                                             // màn hẹp: kết quả nằm dưới ô nhập, có khi khuất
    };
    return h('form', { class: 'thu-ten', novalidate: '', onsubmit: thu },
      h('div', null, h('h3', { class: 'nho' }, h('label', { for: 'thu-ten' }, 'Thử một tên gọi khác')), h('p', null, 'Tên ở nhà, biệt danh, hay tên định đặt cho bé cũng được.'),
        h('ul', { class: 'thu-chu' }, chu('Với ngày sinh này, nên có chữ', them), chu('Đã đủ rồi, nên bớt chữ', bot)),
        h('div', { class: 'thu-o' }, o, h('button', { class: 'nut nut-phu', type: 'submit' }, 'Xem thử')), h('p', { class: 'loi', id: 'loi-thu-ten', role: 'alert' }), h('p', { class: 'nhe' }, 'Tên hay trước hết phải dễ gọi và đúng ý gia đình. Không cần sửa giấy tờ.')), ds);
  }

  function veBieuDo(kq) {
    const co = kq.trongBieuDo.filter(o => o.lan), thieu = kq.soThieu, bu = kq.tenBu, trong = kq.muiTenTrong, sb = kq.soBu, T = kq.tenThem;
    const cd = kq.chuDao.so, doDuoc = n => n === (cd === 22 ? 4 : cd) || (n === 3 && kq.chuDao.truc === 'triNao') || (n === 4 && kq.chuDao.truc === 'theChat');   // số chủ đạo đỡ được ngăn trống này
    // cau: lời dẫn, đặt trên tiêu đề nhỏ của nhóm. Trong mỗi nhóm thầy chỉ nói luôn mục đầu, các mục sau để khách bấm nghe hết hoặc đọc bằng mắt.
    const phan = (ten, cau, lop, ds, dan) => ds.length ? [h('h3', { class: 'nho', ...(cau ? doc(cau) : null) }, ten), dan ? h('p', DOC, dan) : null, h('ul', { class: 'muc ' + lop }, ds)] : null, bu1 = (dau, loi, luon, nua) => h('p', { class: 'bu' }, h('b', null, dau), ' ', h('span', luon ? DOC : THEM, loi), nua ? [' ', h('span', DOC, nua)] : null), daNhac = new Set(), them1 = cau => { const moi = !daNhac.has(cau); daNhac.add(cau); return h('p', { class: 'nhe', ...(moi ? THEM : null) }, cau); };   // câu nhắc giống nhau ở nhiều ngăn: thầy chỉ nói một lần

    // có sẵn từ ngày sinh: mũi tên, rồi các số có mặt. Ít mục thì đứng luôn cạnh khay, nhiều thì xuống dưới thành ba cột.
    const nhat = co.slice().sort((a, b) => b.lan - a.lan || a.so - b.so)[0];
    const coSo = [h('h3', doc(KB.CAU.coSan), 'Những số ngày sinh cho sẵn'), h('ul', { class: 'muc' }, co.map(o => muc(nganNho(kq, o.so), 'Số ' + o.so + ', ' + LAN[o.lan] + ' lần', o === nhat, o.y, ...(T.du.some(t => t.so === o.so) ? [them1(KB.CAU.dam)] : []))))], gon = kq.muiTen.length + co.length < 5;

    // tên thêm gì: điền ngăn nào, sinh ra mũi tên nào, dồn thêm vào đâu
    const loiTen = bu.length ? 'Tên ' + kq.hoTen + ' điền được ' + cacSo(bu) + ', đúng ' + (bu.length > 1 ? 'những ' : '') + 'ngăn ngày sinh để trống.' : 'Các chữ trong tên ' + kq.hoTen + ' rơi vào những ngăn đã có số, ' + (T.doi.length ? 'nhưng lại làm đủ đôi ' + cacSo(T.doi) + '.' : 'nên không điền thêm ngăn nào.');
    const them = [h('h3', doc(KB.CAU.tenThem), 'Tên ' + kq.hoTen + ' thêm gì vào khay'), h('p', { class: 'ten-cau', ...doc(bu.length ? KB.CAU.tenBu : T.doi.length ? KB.CAU.tenLamDoi : KB.CAU.tenKhongBu) }, loiTen), T.doi.map(n => h('p', DOC, KB.CAU['doi' + n])),
      phan('Nhờ có tên, bạn thêm ' + LAN[T.muiTen.length] + ' mũi tên', KB.CAU.tenMui, 'ba', T.muiTen.map((m, i) => muc(hangNho(m, 'ten'), kem('Mũi tên ' + thuong(m.ten), 'đủ ' + m.so.join(', ')), !i, m.y, m.them))),
      phan('Số được tên dồn thêm', KB.CAU.tenDu, 'ba', T.du.map((o, i) => muc(nganNho(kq, o.so, true), kem('Số ' + o.so + ', ' + (LAN[o.tong] || o.tong) + ' lần', (o.ngay ? 'ngày sinh ' + o.ngay : 'ngày sinh không có') + ', tên ' + o.ten), !i, o.so === 5 && o.tong > 3 && o.ngay < 4 ? KB.CAU.nhieu5 : o.y)), KB.CAU.tenDuDan),
      phan('Mũi tên kép', KB.CAU.muiKep, 'ba', T.kep.map((m, i) => muc(hangNho(m, 'ten'), 'Mũi tên ' + thuong(m.ten), !i, m.y)), KB.CAU.muiKepDan), thuTen(kq)];

    // số còn thiếu: ngăn chưa ai điền đứng trước, rồi tới ngăn tên đã điền; số nên điền trước thì nằm trên tờ giấy
    const con = trong.filter(m => !m.tenPha).length;
    const loiBu = !sb ? null : sb.so === 1 ? KB.CAU.thieuMot : !con ? 'Tính cả tên thì không còn mũi tên trống nào. Điền thêm số ' + sb.so + ' là bạn có mũi tên đi qua ' + noi(sb.them[0]) + '.'
      : 'Tính cả tên thì còn ' + LAN[con] + ' mũi tên trống' + (con === 1 ? ', và số ' + sb.so + ' là chỗ dễ bắt đầu nhất.' : sb.pha.length === con ? '. Số ' + sb.so + ' nằm trên cả ' + LAN[con] + ', nên điền số này trước.' : '. Số ' + sb.so + ' nằm trên ' + LAN[sb.pha.length] + ' mũi tên trong đó, nên điền số này trước.');
    const cach = o => sb && sb.so === o.so ? h('p', { class: 'nhe' }, 'Nên điền số này trước, cách làm nằm trên tờ giấy phía trên.') : bu1(o.so === 7 ? 'Lời dặn:' : 'Cách điền:', o.cach, false, o.cachThem);
    const ngan = [...thieu.filter(o => !o.tenDien), ...thieu.filter(o => o.tenDien)].map(o => muc(nganNho(kq, o.so, true), kem('Số ' + o.so, o.tenDien ? 'tên đã điền' : 'còn trống'), false, ...[o.tenDien ? null : o.y, !o.tenDien && doDuoc(o.so) ? them1(KB.doGiup(cd)) : null, cach(o)].filter(Boolean)));
    const mui = daDo => trong.filter(m => m.tenPha === daDo).map((m, i) => muc(hangNho(m), kem('Mũi tên ' + thuong(m.ten), 'trống ' + m.so.join(', ') + (daDo ? ', tên có số ' + noi(m.so.filter(n => kq.bieuDoTen[n])) : '')), !i, m.y, bu1('Cách tập:', m.buBang, !i)));
    $('bieu-do').replaceChildren(h('div', { class: 'khung' },
      h('div', { class: 'bd-dau' }, khungKhay(kq),
        h('div', null, h('h2', { id: 'bd-tieu-de', ...doc(KB.CAU.bieuDo) }, 'Khay số của ngày sinh và tên'), nutNghe('bieu-do', NGHE), h('p', { class: 'dan', ...doc(KB.CAU.bieuDoDan) }, KB.CAU.bieuDoDan + ' Chỗ nào nói khác số chủ đạo ' + kq.chuDao.hienThi + ' thì nghe số chủ đạo trước.'),
          kq.muiTen.length ? [h('h3', { class: 'nho', ...doc(KB.CAU.muiSan) }, 'Mũi tên có sẵn từ ngày sinh'), h('ul', { class: 'muc' }, kq.muiTen.map((m, i) => muc(hangNho(m, 'ngay'), kem('Mũi tên ' + thuong(m.ten), 'đủ ' + m.so.join(', ')), !i, m.y, m.them)))] : trong.length ? null : h('p', DOC, KB.CAU.khongMui), gon ? coSo : null)),
      gon ? null : h('div', { class: 'bd-phan ba' }, coSo),
      h('div', { class: 'bd-phan trong' }, them),
      h('div', { class: 'bd-phan trong' }, h('div', { class: 'bd-bu' }, h('div', null, h('h3', doc(KB.CAU.choTrong), 'Số còn thiếu và cách điền'), h('p', DOC, KB.CAU.choTrongDan), bu.length ? h('p', DOC, KB.CAU.tenDienRoi) : null, loiBu ? h('p', doc(sb.so === 1 ? KB.CAU.thieuMot : con ? KB.conTrong(con) : trong.length ? KB.CAU.hetTrong : KB.CAU.khongTrong), loiBu) : null), sb ? giayDan(sb.so, sb.y, 'Điền số ' + sb.so + ' trước', KB.tapSo(sb.so), null, sb.yThem) : null),
        ngan.length ? h('ul', { class: 'muc ba' }, ngan) : null,
        phan('Mũi tên trống', KB.CAU.muiTrong, 'hai', mui(false)), phan('Mũi tên trống, tên bạn đã đỡ một phần', KB.CAU.muiDaDo, 'hai', mui(true)),
        phan('Số đứng riêng một góc', null, 'hai', kq.ocDao.map((o, i) => muc(gocNho(o.so), kem('Số ' + o.so, 'ba ngăn kề bên đều trống'), !i, o.y, ...(o.tenNoi.length ? [h('p', { class: 'bu', ...(i ? THEM : DOC) }, KB.CAU.gocDaNoi)] : [])))))));
  }

  /* ---------- bốn đỉnh núi ---------- */
  function veDinhCao(kq) {
    const DAY = 400, Y = [172, 118, 58, 104], X = [180, 540, 900, 1260], D = kq.dinhCao, chua = D.findIndex(d => kq.tuoi < d.tuoi);
    const net = (d, w, o, dut) => s('path', { d, fill: 'none', stroke: '#d29a43', 'stroke-width': w, opacity: o, 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': dut || '88 6 30 12 150 5 14 9 60 16 210 7 40 20' });
    // dãy núi đá vôi liền mạch: mỗi sườn là những vách dựng xen bậc đá, đỉnh nào cũng xô lệch một chút
    const SUON = [[.09, .012], [.19, .075], [.235, .23], [.36, .29], [.41, .47], [.55, .525], [.60, .68], [.80, .73], [.99, .80]];
    const day = (dinh, rong, hat) => {
      const lac = i => { const v = Math.sin((i + hat) * 127.1) * 43758.5; return v - Math.floor(v) - .5; }; let P = [];
      dinh.forEach(([x, y], n) => { const cao = DAY - y, ve = b => SUON.map(([u, v], i) => [x + b * (u + lac(n * 40 + i + (b > 0 ? 20 : 0)) * .07) * rong, y + (v + lac(n * 40 + i + (b > 0 ? 9 : 31)) * .05) * cao]); const trai = ve(-1).reverse(), phai = ve(1); if (n) trai.shift(); else trai[0][0] = Math.min(trai[0][0], -60); P = P.concat(trai, [[x, y]], phai); }); P.push([Math.max(1520, P[P.length - 1][0] + 40), P[P.length - 1][1]]);
      const p = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1); let d = 'M' + p(P[0]);
      for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c, k = .13; d += 'C' + p([b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k]) + ' ' + p([c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k]) + ' ' + p(c); }
      return { d, P, kin: d + `V${DAY + 4}H${P[0][0].toFixed(1)}Z` };
    };
    // sáng từ bên trái: khối sáng nằm dưới, khối tối đè lên và lệch sang phải
    const veDay = (id, g, toi, sang, lech, day) => [s('clipPath', { id }, s('path', { d: g.kin })), s('path', { d: g.kin, fill: sang }), s('g', { 'clip-path': `url(#${id})` }, s('path', { d: g.kin, fill: toi, transform: `translate(${lech} ${lech * .5})` })), net(g.d, day, day > 2 ? 1 : .6)];
    const xa = day([[20, 210], [350, 196], [722, 150], [1086, 158], [1420, 170]], 182, 3), gan = day(X.map((x, i) => [x, Y[i]]), 180, 11);
    const vach = gan.P.filter(([x, y], i) => i % 3 === 1 && y < 300).map(([x, y], i) => net(`M${(x + 7).toFixed(1)} ${(y + 24).toFixed(1)}q${i % 2 ? 5 : -4} 22 1 ${38 + i * 17 % 34}`, 1.3, .5, '16 5 9 7 24 6'));   // khe nứt trên vách
    const nuoc = [[398, 0, 1440, 2.2, 1]].map(([y, a, b, w, o]) => net(`M${a} ${y}H${b}`, w, o, '120 14 40 10 220 18 26 12'));
    const toi = D.findIndex(d => kq.tuoi <= d.tuoi), THU = ['nhất', 'hai', 'ba', 'tư'];
    const loi = toi < 0 ? KB.CAU.quaBonDinh
      : D[toi].tuoi === kq.tuoi ? 'Năm nay bạn đang đứng ngay trên đỉnh thứ ' + THU[toi] + (toi < 3 ? ', đỉnh kế tiếp vào năm ' + D[toi + 1].nam : '') + '.'
      : toi === 0 ? 'Còn ' + (D[0].tuoi - kq.tuoi) + ' năm nữa là bạn tới đỉnh đầu tiên, vào năm ' + D[0].nam + '.'
      : 'Bạn đang ở quãng giữa đỉnh thứ ' + THU[toi - 1] + ' và đỉnh thứ ' + THU[toi] + ', đỉnh kế tiếp vào năm ' + D[toi].nam + '.';
    // con thuyền đậu đúng chỗ tuổi hiện tại, trên cùng thước đo với bốn đỉnh
    const t0 = D[0].tuoi, xT = kq.tuoi < t0 ? 70 + 110 * kq.tuoi / t0 : Math.min(1370, 180 + (kq.tuoi - t0) * 40);
    const thuyen = h('li', { class: 'thuyen' + (xT > 1300 ? ' sat-phai' : xT < 130 ? ' sat-trai' : ''), style: '--x:' + (xT / 14.4).toFixed(2) + '%' }, s('svg', { viewBox: '0 0 120 100', 'aria-hidden': 'true' },
      s('path', { d: 'M57 12C84 16 98 38 96 68L58 72C61 52 61 32 57 12Z', fill: TRUNG_NHO }), s('path', { d: 'M50 24C32 32 21 48 19 70L49 72C52 56 52 40 50 24Z', fill: TRUNG_NHO }), s('path', { d: 'M59 30C74 33 86 40 93 50M60 50C74 50 86 54 96 62M49 42C40 45 32 51 26 57M50 58C40 58 30 62 21 66M54 6V76', fill: 'none', stroke: '#5a2416', 'stroke-width': 2.4 }),
      s('path', { d: 'M4 70C30 80 88 80 116 66C110 84 98 94 84 94H34C20 94 10 84 4 70Z', fill: '#4a120a' }), s('path', { d: 'M4 70C30 80 88 80 116 66', fill: 'none', stroke: '#eec27a', 'stroke-width': 3, 'stroke-linecap': 'round' })), h('span', null, 'Bạn, ' + kq.tuoi + ' tuổi'));
    // hai đỉnh cùng số thì cùng một lời, đọc một lần là đủ
    const noiDinh = () => true,   // chủ trang dặn nghe là phải đủ, nên cả bốn đỉnh thầy đều nói
      da = d => { const cu = D.find((x, j) => x.so === d.so && noiDinh(j)); return cu === d; };
    const loiDinh = (d, i) => { const cu = D.find(x => x.so === d.so), noi1 = noiDinh(i); return cu === d || (noi1 && da(d)) ? h('p', noi1 ? DOC : null, d.y) : h('p', noi1 ? doc([null, KB.quayLai(d.so), KB.lanBa, KB.lanTu][D.slice(0, i).filter(x => x.so === d.so).length]) : null, `Giống đỉnh năm ${cu.tuoi} tuổi, nhưng lần này bạn đã có thêm ${d.tuoi - cu.tuoi} năm từng trải.`); };
    const tienBac = NoiDung.DINH_NAM[kq.chuDao.so % 2 ? 'le' : 'chan'], dau = d => D.find(x => x.so === d.so) === d;
    const cauDung = toi < 0 ? KB.CAU.quaBonDinh : D[toi].tuoi === kq.tuoi ? KB.trenDinh(toi) : toi === 0 ? KB.CAU.chuaToiDinh : KB.giuaDinh(toi - 1);
    const muc = D.map((d, i) => h('li', { class: 'dinh', style: '--c:' + ((DAY - Y[i]) / DAY).toFixed(3) },
      s('svg', { viewBox: '0 0 120 120', class: 'dinh-so', role: 'img', 'aria-label': 'Số ' + d.so }, s('circle', { cx: 60, cy: 62, r: 57, fill: '#5a0c06' }), s('circle', { cx: 60, cy: 59, r: 57, fill: TRUNG_NHO }), so2(d.so, 60, 59, d.so > 9 ? 54 : 66, '#8e170e')),
      h('div', { class: 'dinh-chu' }, h('span', { class: 'dinh-nam', ...(noiDinh(i) ? doc(KB.dinh(i, d.tuoi)) : null) }, d.tuoi + ' tuổi, năm ' + d.nam), h('h3', null, h('span', null, 'Đỉnh cao '), h('span', null, thuong(d.ten))), loiDinh(d, i), dau(d) && d.so === 5 ? h('p', noiDinh(i) ? DOC : null, tienBac) : null, dau(d) || (noiDinh(i) && da(d)) ? h('p', { class: 'dinh-don', ...(noiDinh(i) ? DOC : null) }, d.don) : null)));
    muc.splice(chua < 0 ? 4 : chua, 0, thuyen);
    $('dinh-cao').replaceChildren(h('div', { class: 'khung' }, dauKhu('dinh-cao', 'dc-tieu-de', 'Bốn đỉnh cao đời người', KB.CAU.dinhCao, h('span', doc(KB.CAU.dinhDan), KB.CAU.dinhDan + ' '), h('span', null, 'Lấy 36 trừ ' + (kq.chuDao.so === 22 ? '4, vì 22/4 tính là 4,' : kq.chuDao.so) + ' ra tuổi của đỉnh đầu tiên, rồi cứ chín năm một đỉnh. Con số trên đỉnh cộng từ ngày, tháng, năm sinh và cho biết đó là đỉnh về mặt nào.'), h('span', { class: 'dc-nay', ...doc(cauDung) }, loi))),
      h('div', { class: 'nui' }, s('svg', { viewBox: '0 0 1440 400', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, veDay('nui-xa', xa, '#7a140c', '#98200f', 14, 1.5), veDay('nui-gan', gan, '#1f0d08', '#5c1c10', 17, 2.4), vach, nuoc), h('ol', { class: 'dinh-hang' }, muc)), veGiaiDoan(kq));
  }

  /* ---------- ba quãng của đời người, nối theo tuổi của các đỉnh ---------- */
  function veGiaiDoan(kq) {
    const o = kq.giaiDoan.map((g, i) => { const nay = kq.tuoi >= g.tu && (!g.den || kq.tuoi < g.den);
      return h('li', { class: nay ? 'nay' : null }, h('h3', nay ? doc(KB.giaiDoan(i)) : null, g.ten), h('p', { class: 'gd-tuoi' }, (!i ? 'tới ' + g.den + ' tuổi' : g.den ? 'từ ' + g.tu + ' tới ' + g.den + ' tuổi' : 'sau ' + g.tu + ' tuổi') + (nay ? ', bạn đang ở đây' : '')), h('p', nay ? DOC : null, g.y)); });
    return h('ol', { class: 'giai-doan' }, o);
  }

  /* ---------- hoa sen chín cánh ---------- */
  function veNam(kq) {
    const c = kq.namCaNhan, g = s('svg', { viewBox: '-300 -300 600 600', class: 'banh-xe', role: 'img', 'aria-label': 'Vòng chín năm, đang ở năm số ' + c.so });
    const canh = (n, i) => { const a = i * 40, nay = i === 0, r = a * Math.PI / 180, k = nay ? 1.13 : 1, R = 188 * k; return s('g', null, s('g', { transform: `rotate(${a}) scale(${k})` },
      s('path', { d: 'M0 -62C52 -104 92 -186 0 -262C-92 -186 -52 -104 0 -62Z', fill: nay ? '#0d7a5a' : '#8e170e' }), s('path', { d: 'M0 -62C52 -104 92 -186 0 -262Z', fill: nay ? '#0a6249' : '#6d100a' }), s('path', { d: 'M0 -62C52 -104 92 -186 0 -262C-92 -186 -52 -104 0 -62Z', fill: 'none', stroke: nay ? '#7fe0c0' : '#d29a43', 'stroke-width': 2.4, 'stroke-dasharray': nay ? 'none' : '60 5 18 9 90 6 30 12' })), so2(n, Math.sin(r) * R, -Math.cos(r) * R, nay ? 84 : 58, nay ? TRUNG_NHO : '#f0dcb4')); };
    for (let i = 0; i < 9; i++) g.append(s('path', { d: 'M0 -58C46 -100 74 -160 0 -236C-74 -160 -46 -100 0 -58Z', transform: `rotate(${i * 40 + 20})`, fill: '#5e0d07', stroke: '#d29a43', 'stroke-width': 1.6, 'stroke-dasharray': '40 7 14 9 70 8', 'stroke-opacity': .6 }));
    for (let i = 8; i >= 0; i--) g.append(canh((c.so - 1 + i) % 9 + 1, i));
    const chu = s('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: '#2b100a', style: 'font:700 30px Lemonada,sans-serif' }); chu.textContent = c.nam;
    g.append(s('circle', { cx: 0, cy: 4, r: 66, fill: '#0c0402' }), s('circle', { cx: 0, cy: 0, r: 66, fill: '#f0e0bd' }), chu);
    const sau = TS.namCaNhan(kq.ngay, kq.thang, c.nam + 1), nhip = 'Nhịp của năm số\u00a0' + c.so, toi = TS.NAM_CA_NHAN[sau.so], nen = v => h('p', { class: 'nn-nen', ...DOC }, v);
    $('nam-ca-nhan').replaceChildren(h('div', { class: 'khung' }, h('div', { class: 'nn-loi' }, h('h2', { id: 'nn-tieu-de', }, 'Năm ' + c.nam + ' của bạn'), nutNghe('nam-ca-nhan', NGHE), h('p', { class: 'nn-ten', ...doc(KB.namSo(c.so)) }, 'Năm cá nhân số\u00a0' + c.so + ', ' + thuong(c.ten)),
      h('p', { class: 'nn-goc' }, 'Cộng từng chữ số của ngày sinh, tháng sinh và năm ' + c.nam + ', được ' + chuoiCong(c.buoc) + '.'), h('p', { class: 'dan', ...DOC }, c.y), c.them ? h('p', DOC, c.them) : null,
      c.giaoThoi ? [h('p', doc(KB.khepNam(c.so)), `${nhip} khép lại từ cuối tháng\u00a0${c.hetThang} rồi. Từ đó tới hết năm, năm số\u00a0${c.soToi} mỗi ngày một rõ hơn, nên thầy nói luôn cho bạn.`), h('h3', doc(KB.sangNam(sau.so)), `Năm ${sau.nam} là năm số\u00a0${sau.so}, ${thuong(toi.ten)}`), h('p', DOC, toi.y), toi.them ? h('p', DOC, toi.them) : null, nen(toi.nen)]
        : [nen(c.nen), h('p', doc(KB.nhipNam(c.so)), `${nhip} đi tới hết tháng\u00a0${c.hetThang}, từ tháng\u00a0${c.hetThang + 1} thì nghiêng dần sang năm số\u00a0${c.soToi}. Trọn năm ${sau.nam} sẽ là năm số\u00a0${sau.so}, ${thuong(toi.ten)}. Cứ chín năm là đi hết một vòng.`)],
      kq.tuoi < 18 ? h('p', { class: 'nn-goc', ...doc(KB.CAU.duoi18) }, 'Nhịp chín năm rõ dần từ khoảng 18 tuổi, trước đó đọc cho biết là đủ.') : null, h('p', { class: 'nn-het', ...doc(KB.CAU.het) }, KB.CAU.het)), g));
  }

  /* ---------- tủ đổi chữ ra số ---------- */
  function veTu() {
    const t = $('tu'); for (let n = 1; n <= 9; n++) { const chu = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((_, i) => i % 9 + 1 === n); t.append(h('button', { class: 'ngan', type: 'button', 'aria-pressed': 'false', 'data-so': n, 'aria-label': 'Số ' + n + ' gồm các chữ ' + noi(chu), onclick: e => { const b = e.currentTarget, bat = b.getAttribute('aria-pressed') !== 'true'; t.querySelectorAll('.ngan').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', bat); toSang(bat ? n : 0); }, onpointerenter: e => e.pointerType === 'mouse' && toSang(n), onpointerleave: () => { const b = t.querySelector('[aria-pressed=true]'); toSang(b ? +b.dataset.so : 0); } }, svgSo(n, '', '#f6ebd3'), h('span', { class: 'chu', 'aria-hidden': 'true' }, chu.join('')), h('span', { class: 'num', 'aria-hidden': 'true' }))); }
  }
  function toSang(n) { document.querySelectorAll('.chu-o').forEach(o => o.classList.toggle('sang', +o.dataset.so === n)); }
  // Như viết trên bảng: số của nguyên âm nằm trên chữ, số của phụ âm nằm dưới chữ, mỗi bên một tổng
  function veTenDoi(kq, mau) {
    const tu = []; kq.chuCai.forEach(c => (tu[c.tu] = tu[c.tu] || []).push(c));
    const tong = (na, v, ten) => { const ds = kq.chuCai.filter(c => c.nguyenAm === na).map(c => c.so), loai = na ? 'guyên âm' : 'hụ âm';
      return h('p', { class: 'tong' + (na ? ' na' : '') }, v ? [(na ? 'N' : 'P') + loai + ': ' + (ds.length > 1 ? ds.join(' + ') + ' = ' : '') + chuoiCong(v.buoc) + '. ', h('b', null, ten + ' số\u00a0' + v.hienThi)] : 'Tên này không có ' + (na ? 'n' : 'p') + loai + ' nào.'); };
    const a = kq.tamHon, b = kq.theHien, hc = kq.tenHoanChinh, le = v => v.so === 22 ? 4 : v.so;
    $('ten-doi').replaceChildren(h('h3', null, (mau ? 'Ví dụ với tên ' : 'Tên của bạn, ') + kq.hoTen), tong(true, a, 'Tâm hồn'),
      h('div', { class: 'chu-hang', role: 'img', 'aria-label': kq.chuCai.map(c => c.chu + ' ' + c.so).join(', ') }, tu.map(t => h('div', { class: 'chu-tu' }, t.map(c => h('div', { class: 'chu-o' + (c.nguyenAm ? ' na' : ''), 'data-so': c.so }, h('b', null, c.chu), h('span', null, c.so)))))),
      tong(false, b, 'Thể hiện'),
      h('p', { class: 'tong ca' }, a && b ? 'Hai bên gộp lại: ' + le(a) + '\u00a0+\u00a0' + le(b) + '\u00a0=\u00a0' + chuoiCong(hc.buoc) + (a.so === 22 || b.so === 22 ? ' (22/4 tính là 4)' : '') + '. ' : (a || b).so === 22 ? 'Chỉ có một bên, 22/4 tính là 4. ' : 'Chỉ có một bên nên giữ luôn số ấy. ', h('b', null, 'Tên hoàn chỉnh số\u00a0' + hc.hienThi)),
      h('p', { class: 'goi-y' }, 'Bấm vào một ngăn tủ để xem những chữ nào trong tên mang số ấy.'));
    const bam = $('tu').querySelector('[aria-pressed=true]'); if (bam) toSang(+bam.dataset.so);
  }

  /* ---------- khám phá mười một con số ---------- */
  let soCuaBan = 0, soBay = false;                         // soBay: cảnh 3D đang chạy, bấm được vào các con số quanh thầy
  const loiChonSo = kq => { $('kp-dan').textContent = kq ? 'Số ' + kq.chuDao.hienThi + ' của bạn thầy đã đọc ở trên. Chọn số khác để hiểu thêm người nhà, bạn bè.' : 'Chọn một con số để đọc.' + (soBay ? ' Bạn cũng có thể bấm thẳng vào những con số đang bay quanh thầy.' : ''); };
  const co3D = b => { soBay = b; if (!soCuaBan) loiChonSo(); };
  const soKe = n => { const ds = TS.DANH_SACH_CHU_DAO; return ds[(ds.indexOf(n) + 1) % ds.length]; };
  function veChonSo() { TS.DANH_SACH_CHU_DAO.forEach(n => $('chon-so').append(h('button', { class: 'o-so', type: 'button', 'aria-pressed': 'false', 'data-so': n, 'aria-label': 'Số ' + hien(n) + ', ' + thuong(TS.CON_SO[n].ten), onclick: () => { $('kp-doc').setAttribute('aria-live', 'polite'); chonSo(n); } }, svgSo(n)))); }
  function chonSo(n, cuon) {
    const c = TS.CON_SO[n]; document.querySelectorAll('.o-so').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.so === n); b.classList.toggle('cua-ban', +b.dataset.so === soCuaBan); });
    $('kp-doc').replaceChildren(vienVang(), h('div', { class: 'kp-so' }, svgSo(n, 'vao', TRUNG)), h('div', { class: 'kp-chu' }, h('h3', doc(KB.khamPha(n)), 'Số ' + hien(n) + ', ' + thuong(c.ten)), h('p', { class: 'tu-khoa' }, tuKhoa(c)),
      n === 1 ? h('p', { class: 'mo' }, 'Số 1 không đứng làm số chủ đạo, nhưng bạn có thể gặp nó ở con số ngày sinh, ở các con số của tên và trên hai đỉnh cao đầu.') : null, h('p', { class: 'mo' }, loiLien([c.mo[0], c.canh[0]])), haiCot(n), giayDan(n, c.dan[0], 'Thầy dặn', null, KB.BUOI.dan),
      h('div', { class: 'kp-nut' }, h('button', { class: 'nut', type: 'button', id: 'kp-xem', 'aria-label': 'Xem chi tiết số ' + hien(n), onclick: e => moSo(n, e.currentTarget) }, 'Xem chi tiết'), nutNghe('kp-doc', 'Nghe số này'))));
    if (cuon) $('cac-con-so').scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- biểu mẫu và các trạng thái ---------- */
  const san = $('san-khau'), oTen = $('ho-ten'), oNgay = $('ngay-sinh'), nut = $('nut-xem');
  const trangThai = t => { san.dataset.trang = t; window.dispatchEvent(new CustomEvent('doi-trang', { detail: t })); };
  function baoLoi(o, chu) { const p = $('loi-' + o.id); if (p.textContent !== (chu || '')) p.textContent = chu || ''; chu ? o.setAttribute('aria-invalid', 'true') : o.removeAttribute('aria-invalid'); }
  // chỉ định dạng khi con trỏ đang ở cuối, để sửa giữa chừng không bị nhảy; dấu cách cũng tính là dấu ngăn
  oNgay.addEventListener('input', () => { const v = oNgay.value; if (oNgay.selectionStart === v.length) oNgay.value = TS.dinhDangNgay(v.replace(/ /g, '/')); if (oNgay.hasAttribute('aria-invalid')) baoLoi(oNgay); });
  oTen.addEventListener('input', () => { if (oTen.hasAttribute('aria-invalid')) baoLoi(oTen); });

  // Diễn màn gieo xu, rút lá. Trả về chỗ lá 3D đang đứng để lá HTML thế vào, hoặc null khi không có lá nào để nối.
  async function dien(so) {
    const c = window.canh; if (!c) return null;
    const mat = anhLa(so), lung = anhLa('lung'), HET = {}; mat.catch(() => {}); lung.catch(() => {});
    const k = await Promise.race([Promise.resolve(c.gieo(so, { mat, lung })).catch(e => { console.warn('Màn gieo dừng giữa chừng.', e); return HET; }), new Promise(r => setTimeout(r, 7000, HET))]);
    if (k === HET) { try { c.thuSo(); c.datSan(so); c.giauLa && c.giauLa(); } catch (e) { /* cảnh hỏng thì bỏ qua, phần chữ vẫn hiện */ } return null; }   // cảnh chậm quá: đặt số xuống luôn
    const cho = c.choLa ? c.choLa() : null; return cho && cho.cao > 20 ? cho : null;
  }

  let dangGieo = false, conLai = [];                        // conLai: các khu chi tiết chưa dựng của lần xem này
  const hienNot = () => { while (conLai.length) conLai.shift()(); };
  async function xem() {
    if (dangGieo) return;
    const kq = TS.tinh({ hoTen: oTen.value, ngaySinh: oNgay.value });
    if (!kq.ok) { baoLoi(oTen, kq.loi.hoTen); baoLoi(oNgay, kq.loi.ngaySinh); (kq.loi.hoTen ? oTen : oNgay).focus(); return; }
    baoLoi(oTen); baoLoi(oNgay); imLang(); dangGieo = true; document.activeElement && document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); trangThai('gieo'); window.LaBai.nap(); kqNay = kq; veLoiGiai(kq); xepBo(kq);
    // trải sẵn tấm lời giải, mờ tới mức không thấy: ảnh nền, chữ và tranh được vẽ xong từ đầu màn gieo, nên lúc cửa mở máy không phải khựng lại
    const a = $('loi-giai'); a.classList.toggle('lot', !giam && !!window.canh); a.inert = true;
    const cho = await dien(kq.chuDao.so); a.classList.remove('lot'); a.inert = false; a.hidden = false; soCuaBan = kq.chuDao.so; loiChan(true); trangThai('xong');
    // các khu bên dưới dựng sau khi lá đã nằm yên, mỗi nhịp một khu
    const khu = ['doc-ky', 'ten-goi', 'phep-tinh', 'bieu-do', 'dinh-cao', 'nam-ca-nhan']; khu.forEach(i => { $(i).hidden = true; }); $('chi-tiet').hidden = false;
    conLai = [veDocKy, k => { veTenGoi(k); upTrai(); }, vePhepTinh, veBieuDo, veDinhCao, veNam].map((ve, i) => () => { $(khu[i]).hidden = false; ve(kq); }).concat(() => { veTenDoi(kq); $('kp-doc').removeAttribute('aria-live'); loiChonSo(kq); chonSo(soKe(soCuaBan)); }, ...(giam ? [] : boLa.map(b => () => { anhLa(b.so).catch(() => {}); })));   // vẽ sẵn mặt các lá sắp lật
    if (giam) { hienNot(); window.canh && window.canh.giauLa && window.canh.giauLa(); }
    else { const o = $('la-chinh'), lan = conLai, tiep = () => { if (conLai !== lan || !lan.length) return; lan.shift()(); setTimeout(tiep, 40); }; (cho ? bayVe(cho, o) : lat(o.firstElementChild, 420, 1000)).then(tiep); }
    a.classList.add('mo'); dangGieo = false;
    $('bao-tin').textContent = 'Số chủ đạo của ' + kq.hoTen + ' là ' + kq.chuDao.hienThi + ', ' + thuong(kq.chuDao.ten) + '.';
    $('lg-tieu-de').focus({ preventScroll: true });
    if (LUU_FILE) setTimeout(() => { if (soCuaBan) anhChiaSe(kq).catch(() => {}); }, 2500);   // bảng chia sẻ của điện thoại chỉ mở ngay sau cú chạm, nên ảnh phải vẽ sẵn
  }
  // chân trang mời xem tiếp, để người đọc tới cuối khỏi phải cuộn ngược lên tìm nút; liên kết nhảy nhanh thì dẫn tới phiếu hoặc lời giải, thứ nào đang có trên màn
  function loiChan(daXem) { $('chan-loi').textContent = daXem ? 'Còn ai muốn xem nữa không?' : 'Chỗ ngồi trước mặt thầy vẫn còn trống.'; $('chan-nut').textContent = daXem ? 'Xem cho người khác' : 'Xem số của tôi';
    const q = $('bo-qua'); q.textContent = daXem ? 'Tới lời giải' : 'Tới ô nhập tên và ngày sinh'; q.setAttribute('href', daXem ? '#lg-tieu-de' : '#bieu-mau'); }
  function xemKhac() {
    imLang(); if (dangBay) dangBay.huy(); if (nhinTrai) nhinTrai.disconnect(); conLai = []; anhKq = kqNay = null;
    $('loi-giai').hidden = true; $('loi-giai').classList.remove('mo'); $('chi-tiet').hidden = true; $('bao-tin').textContent = ''; oTen.value = oNgay.value = ''; soCuaBan = 0; $('kp-doc').removeAttribute('aria-live'); loiChonSo(); chonSo(2); veTenDoi(TS.tinh(MAU_TEN), true); loiChan(false);
    window.canh && window.canh.thuSo(); trangThai('cho'); window.scrollTo({ top: 0, behavior: 'instant' }); void san.offsetWidth; oTen.focus({ preventScroll: true });
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));   // chặn nốt cú cuộn êm còn dở nếu vừa nhảy từ cuối trang lên
  }
  $('bieu-mau').addEventListener('submit', e => { e.preventDefault(); xem(); });
  $('chan-nut').addEventListener('click', () => { if (dangGieo) return; if (!$('loi-giai').hidden) return xemKhac(); window.scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); oTen.focus({ preventScroll: true }); });
  $('xem-thu').addEventListener('click', () => { if (dangGieo) return; oTen.value = MAU_TEN.hoTen; oNgay.value = MAU_TEN.ngaySinh; xem(); });

  veTu(); veTenDoi(TS.tinh(MAU_TEN), true); veChonSo(); chonSo(2);
  // kho tranh và mặt lưng làm lúc máy rảnh, để màn đầu hiện lên trước
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { window.LaBai.nap(); anhLa('lung').catch(() => {}); if (LUU_FILE && window.AnhLa) setTimeout(window.AnhLa.chuanBi, 2500); }, { timeout: 2500 });   // điện thoại sẽ cần ảnh chia sẻ: vẽ nền từ lúc khách còn đang điền phiếu
  // Tập trước một lần lúc chưa ai bấm: tấm lời giải của tên mẫu được vẽ rồi cất đi ngay, nên tới lượt thật máy không còn gì phải dịch hay giải nén
  function trai() {
    const a = $('loi-giai'); if (giam || dangGieo || !a.hidden) return; window.LaBai.nap(); veLoiGiai(TS.tinh(MAU_TEN)); a.inert = true; a.classList.add('lot');
    const la0 = $('la-chinh').getBoundingClientRect(); anhLa('lung').then(() => { if (a.hidden && !dangGieo) a.append(h('div', { class: 'la-bay', style: `left:0;top:0;width:${la0.width}px` }, chup('lung', la0.width, la0.height))); }).catch(() => {});   // cả bản chụp dùng lúc lá bay
    setTimeout(() => { if (dangGieo || !a.hidden) return; a.classList.remove('lot'); a.replaceChildren(); }, 700);
  }
  window.Trang = { chonSo, giam, trai, hien, co3D, get so() { return $('loi-giai').hidden ? 0 : soCuaBan; } };
})();
