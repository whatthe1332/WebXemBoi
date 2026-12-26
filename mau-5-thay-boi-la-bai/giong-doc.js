/* Giọng đọc của trang: bấm nút là thầy đọc từ khu ấy trở xuống, có thanh điều khiển ở mép dưới.
 *
 *  - Chỗ đọc được mang thuộc tính data-doc. Để trống thì đọc chữ của chính nó, có giá trị thì đọc giá trị ấy.
 *  - Tiếng lấy từ am-thanh/<khoa>.mp3 (danh sách ở am-thanh/muc-luc.js). Lượt đọc nào thiếu bản thu thì dùng giọng tiếng Việt
 *    của trình duyệt cho cả lượt, để một lần nghe chỉ có một giọng. Không có cả hai thì thanh nói rõ và chỉ cách nghe.
 *  - GiongDoc.nut(khuId, nhan) trả về nút nghe; GiongDoc.dung() tắt; chuan(chữ) đổi số và dấu ra lời nói; khoa(chữ) là tên tệp mp3.
 *    chuan và khoa dùng được cả trong node. Đổi chuan là đổi tên tệp, phải thu lại những câu bị ảnh hưởng.
 *  - Khu nằm trong hộp <dialog>, trong #cac-con-so hoặc trong [data-doc-rieng] thì chỉ đọc riêng khu ấy.
 */
(function (root) {
  'use strict';

  /* ---------- chữ viết thành lời nói ---------- */
  const CHU_SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  function baSo(n, du) {                                   // 0..999; du: phía trước còn hàng nghìn nên phải đọc cả "không trăm"
    const t = Math.floor(n / 100), c = Math.floor(n % 100 / 10), d = n % 10, r = [];
    if (t || du) r.push(CHU_SO[t], 'trăm');
    if (c > 1) r.push(CHU_SO[c], 'mươi'); else if (c) r.push('mười'); else if (d && r.length) r.push('linh');
    if (d) r.push(d === 1 && c > 1 ? 'mốt' : d === 5 && c ? 'lăm' : CHU_SO[d]);
    return r.join(' ');
  }
  function docSo(s) {                                      // nhận chuỗi chữ số; số 0 đứng đầu hoặc dãy quá dài thì đọc rời từng chữ số
    if (s.length > 12 || (s.length > 1 && s[0] === '0')) return s.split('').map(c => CHU_SO[c]).join(' ');
    let n = Number(s); if (!n) return 'không';
    const nhom = []; while (n) { nhom.push(n % 1000); n = Math.floor(n / 1000); }
    return nhom.map((v, i) => v && baSo(v, i < nhom.length - 1) + ['', ' nghìn', ' triệu', ' tỷ'][i]).filter(Boolean).reverse().join(' ');
  }
  const nhoSo = s => s.replace(/^0+(?=\d)/, '');           // ngày và tháng viết 05 thì đọc là năm

  // Không dùng (?<=...) trong các biểu thức dưới đây: Safari cũ gặp là hỏng cả tệp.
  function chuan(chu) {
    let s = String(chu == null ? '' : chu).normalize('NFC').replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, '').replace(/["“”„«»‘’]/g, '').replace(/\s+/g, ' ').trim();
    s = s.replace(/(^|[\s,(])v\.\s?v\.?/gi, (m, t, o, ca) => t + 'vân vân' + (/^\s*($|\p{Lu})/u.test(ca.slice(o + m.length)) ? '.' : '')).replace(/(…|\.{3,})\s*(\p{Ll})?/gu, (m, _, c) => c ? ', ' + c : '. ');
    // ngày tháng, phân số, danh sách, khoảng, phép tính
    s = s.replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g, (_, a, b, c) => nhoSo(a) + ' tháng ' + nhoSo(b) + ' năm ' + c)
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 trên $2').replace(/và\/hoặc/gi, 'và hoặc').replace(/(\p{L})\s*\/\s*(?=\p{L})/gu, '$1 hoặc ')
      .replace(/(\d)\s*[-−–—]\s*(?=\d+\s*=)/g, '$1 trừ ').replace(/(\d)\s*−\s*(?=\d)|(\d)\s+-\s+(?=\d)/g, (_, a, b) => (a || b) + ' trừ ')
      .replace(/\d+(?:\s?[-–]\s?\d+){2,}/g, m => m.split(/\s?[-–]\s?/).join(', ')).replace(/(\d)\s*[-–—]\s*(?=\d)/g, '$1 tới ')
      .replace(/\s+[-–—−]+\s+|\s*[–—]\s*/g, ', ')
      .replace(/\d+(?:,\d+){2,}/g, m => m.split(',').join(', ')).replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g, m => m.split('.').join(''))
      .replace(/(\d),(?=\d)/g, '$1 phẩy ').replace(/(\d)\.(?=\d)/g, '$1 chấm ')
      .replace(/(\d)\s*[x×*]\s*(?=\d)/g, '$1 nhân ').replace(/\s*÷\s*/g, ' chia ').replace(/\s*\+\s*/g, ' cộng ').replace(/\s*=\s*/g, ' bằng ')
      .replace(/\s*%/g, ' phần trăm').replace(/\s*&\s*/g, ' và ').replace(/[≈~]\s*/g, 'khoảng ').replace(/\s*≤\s*/g, ' tối đa ').replace(/\s*≥\s*/g, ' tối thiểu ')
      .replace(/#\s*(?=\d)/g, 'số ').replace(/\s*[→•·|()[\]]\s*/g, ', ').replace(/[_*#]/g, ' ');
    // thứ tự và tháng tư; "năm 5" thêm chữ "số" để khỏi nghe thành năm năm
    s = s.replace(/(^|[^\p{L}])(thứ|tháng) ([14])(?!\d| (?:cộng|trừ|nhân|chia|trên|phẩy|chấm))/giu, (m, t, a, n) => n === '4' ? t + a + ' tư' : a.toLowerCase() === 'thứ' ? t + a + ' nhất' : m)
      .replace(/(^|[^\p{L}\d]|[^\d] )(năm) 5(?!\d| (?:năm|tháng|tuần|ngày|tuổi|lần|giờ|phút|phẩy|chấm|cộng|trừ|bằng|trên))/giu, '$1$2 số 5');
    s = s.replace(/\d+/g, (m, o, ca) => (/\p{L}/u.test(ca[o - 1] || '') ? ' ' : '') + docSo(m) + (/\p{L}/u.test(ca[o + m.length] || '') ? ' ' : ''));
    return s.replace(/\s+/g, ' ').replace(/ (?=[,.;:!?])/g, '').replace(/[,;:](?=\s*[,.;:!?])/g, '').replace(/([.!?])\s*[,;:]/g, '$1').replace(/([!?])\.|\.{2,}/g, (m, a) => a || '.').replace(/^[\s,;:.]+|[\s,;]+$/g, '');
  }

  // Tên tệp thu sẵn: băm 53 bit của lời đã đổi ra tiếng nói, viết hệ 36 nên chỉ có chữ thường và số
  function khoa(chu) {
    const s = chuan(chu); let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
  }

  // Trình duyệt hay cắt ngang câu nói dài, nên chia ở cuối câu; câu nào vẫn dài thì chia ở dấu phẩy, sau cùng mới tới khoảng trắng
  function catCau(s, toiDa = 150) {
    const ra = [], them = c => { const cuoi = ra[ra.length - 1]; if (cuoi && cuoi.length + c.length < toiDa) ra[ra.length - 1] = cuoi + ' ' + c; else ra.push(c); };
    for (let c of s.split(/([.!?]+)\s+/).reduce((r, x, i) => (i % 2 ? r[r.length - 1] += x : r.push(x), r), [])) {
      while (c.length > toiDa) { const d = c.slice(0, toiDa); let i = Math.max(d.lastIndexOf(', '), d.lastIndexOf('; '), d.lastIndexOf(': ')) + 1; if (i < toiDa * .3) i = d.lastIndexOf(' '); if (i < 1) i = toiDa; them(c.slice(0, i).trim()); c = c.slice(i).trim(); }
      if (c) them(c);
    }
    return ra;
  }

  const GOI = { chuan, khoa, catCau };
  if (typeof module === 'object' && module.exports) module.exports = GOI;
  if (typeof document === 'undefined') return;

  /* ---------- nguồn tiếng: bản thu và giọng của trình duyệt ---------- */
  const GOC = ((document.currentScript && document.currentScript.src) || '').replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  if (!document.querySelector('link[href*="giong-doc.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: GOC + 'giong-doc.css' }));
  if (!window.AM_THANH && !document.querySelector('script[src*="muc-luc.js"]')) document.head.append(Object.assign(document.createElement('script'), { src: GOC + 'am-thanh/muc-luc.js' }));

  const giam = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tepHong = new Set(), giongHong = new Set(), nho = new Map();
  const khoaNho = t => nho.get(t) || (nho.set(t, khoa(t)), nho.get(t));
  const tep = t => { const ds = window.AM_THANH && window.AM_THANH.tep, k = khoaNho(t); return ds && Object.prototype.hasOwnProperty.call(ds, k) && !tepHong.has(k) ? GOC + 'am-thanh/' + k + '.mp3' : ''; };

  const MAY = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  const laNam = v => /nam\s?minh|\bmale\b/i.test(v.name) || /\bAn\b/.test(v.name);
  function timGiong() {                                    // chỉ nhận giọng tiếng Việt, ưu tiên giọng nam rồi tới giọng tự nhiên
    if (!MAY) return null; let ds = []; try { ds = Array.from(MAY.getVoices() || []); } catch (e) { /* máy khoá phần giọng đọc */ }
    const diem = v => (laNam(v) ? 4 : 0) + (/natural|neural|enhanced|premium/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
    return ds.filter(v => /^vie?([-_]|$)/i.test(v.lang || '') && !giongHong.has(v.voiceURI || v.name)).sort((a, b) => diem(b) - diem(a))[0] || null;
  }
  if (MAY) { timGiong(); if (MAY.addEventListener) MAY.addEventListener('voiceschanged', () => { if (T.tt === 'cho') xetGiong(); }); }   // hỏi sớm một lần để danh sách giọng kịp về

  const TOC = { cham: ['Chậm', .72], vua: ['Vừa', 1], nhanh: ['Nhanh', 1.2] };   // bản thu đã nhanh sẵn 1,75 lần, nên 'Vừa' là đúng tốc độ đã chọn
  let toc = 'vua'; try { const v = localStorage.getItem('gd-toc'); if (TOC[v]) toc = v; } catch (e) { /* không cho lưu thì thôi */ }

  /* ---------- chỗ nào đọc được, theo thứ tự nào ---------- */
  const RIENG = 'dialog, #cac-con-so, [data-doc-rieng]';
  const loiCua = e => (e.getAttribute('data-doc') || e.textContent).replace(/\s+/g, ' ').trim();
  const dangHien = e => e.isConnected && !e.closest('[hidden], [inert], details:not([open]) > :not(summary)') && (e.checkVisibility ? e.checkVisibility() : e.getClientRects().length > 0);
  function danhSach() {                                    // hỏi lại mỗi lần cần, vì các khu bên dưới có thể vẽ sau khi đã bấm nghe
    const g = T.rieng, ds = [...(g || document).querySelectorAll('[data-doc]')]; if (g && g.hasAttribute('data-doc')) ds.unshift(g);
    const thay = ds.filter(e => (g || !e.closest(RIENG)) && !(e !== g && e.parentElement.closest('[data-doc]')) && dangHien(e) && /[\p{L}\d]/u.test(loiCua(e)));
    // câu in lại ở nhiều chỗ thì mỗi lượt chỉ đọc một lần, tính từ chỗ khách bấm nghe
    if (!T.dau) return thay; const tu = thay.indexOf(T.dau), co = new Set();
    return thay.filter((e, k) => { if (k < tu) return true; const t = loiCua(e); return !co.has(t) && !!co.add(t); });
  }
  const cacNut = () => [...document.querySelectorAll('.gd-nut')];
  function khuCua(e) {                                     // khu gần nhất: section, article, dialog có id, hoặc chỗ một nút nghe trỏ tới
    const ids = new Set(cacNut().map(b => b.dataset.khu)); let k = e;
    while (k && !(k.id && (ids.has(k.id) || /^(SECTION|ARTICLE|DIALOG)$/.test(k.tagName)))) k = k.parentElement; return k;
  }
  function tenKhu(k) {
    if (!k) return ''; const nhan = k.getAttribute('aria-labelledby'), t = (nhan && document.getElementById(nhan)) || k.querySelector('h1, h2, h3, h4');
    return t ? t.textContent.replace(/\s+/g, ' ').trim() : k.getAttribute('aria-label') || '';
  }

  /* ---------- trạng thái của lượt đọc ---------- */
  // tt: tat | cho (đang tìm giọng) | doc | nghi | het | khong (không có tiếng). Mỗi việc làm mới tăng `luot`, việc cũ thấy số khác thì tự bỏ.
  const T = { tt: 'tat', nguon: '', rieng: null, khuBam: '', dau: null, el: null, loi: '', manh: 0, theo: true, daNghe: false, phat: false, ra: false };
  let luot = 0, hen = 0, henMo = 0, nhip = 0, hongLien = 0, elHong = null, am = null, dem = null, napLuot = 0, chayLuot = 0, giuCau = [], moc = 0, yen = 0, viTri = -1, nhipCu = 0, soManh = 1, baoChu = '';
  const gio = () => performance.now();
  const coTieng = e => T.nguon === 'may' || !!tep(loiCua(e)) || !!timGiong();

  function lan(k) {                                        // đoạn liền sau (1) hoặc liền trước (-1)
    const ds = danhSach().filter(coTieng), i = ds.indexOf(T.el); if (i >= 0) return ds[i + k] || null;
    const phia = k > 0 ? 4 : 2, x = ds.filter(e => T.el.compareDocumentPosition(e) & phia); return x[k > 0 ? 0 : x.length - 1] || null;
  }

  /* ---------- phát ---------- */
  function taoAm() {                                       // một phần tử audio cho cả trang: iPhone chỉ cho phát thứ đã được chạm mở
    if (am) return; am = new Audio(); am.preload = 'auto';
    am.addEventListener('playing', () => { if (T.nguon !== 'tep' || napLuot !== luot || am.paused) return; if (T.tt === 'nghi') { T.tt = 'doc'; T.phat = true; } if (T.tt === 'doc') { chayLuot = luot; raTieng(); napTruoc(); } });
    am.addEventListener('ended', () => { if (T.nguon === 'tep' && napLuot === luot && T.tt === 'doc') xongDoan(luot); });
    am.addEventListener('error', () => { if (T.nguon === 'tep' && napLuot === luot && T.el) hongTep(luot); });
    am.addEventListener('pause', () => { if (T.nguon === 'tep' && T.tt === 'doc' && chayLuot === luot && !am.ended) { T.phat = false; T.tt = 'nghi'; ve(); } });   // tai nghe rút ra, cuộc gọi tới, nút trên màn khoá
  }
  function napTruoc() { const e = lan(1), u = e && tep(loiCua(e)); if (!u) return; if (!dem) { dem = new Audio(); dem.preload = 'auto'; dem.muted = true; } if (dem.src !== u) dem.src = u; }
  const datToc = () => { am.defaultPlaybackRate = am.playbackRate = TOC[toc][1]; };
  function imTieng() { chayLuot = 0; T.phat = false; if (am && !am.paused) am.pause(); if (MAY && (MAY.speaking || MAY.pending)) MAY.cancel(); }
  function raTieng() { T.ra = T.daNghe = true; hongLien = 0; elHong = null; baoChu = ''; moc = gio(); ve(); }

  function toi(el, cham) {                                 // chuyển sang đoạn el, chờ `cham` mili giây rồi cất tiếng
    const t = ++luot; clearTimeout(hen); clearTimeout(henMo); imTieng();
    T.el = el; T.loi = loiCua(el); T.manh = 0; T.tt = 'doc'; T.ra = false; moc = gio();
    if (T.nguon === 'tep' && !tep(T.loi)) T.nguon = 'may';
    if (T.nguon === 'tep') { taoAm(); napLuot = t; am.src = tep(T.loi); datToc(); }
    danhDau(); ve(); if (gio() - nguoi < 300) { const co = thayDoan(); if (co !== T.theo) { T.theo = co; ve(); } clearTimeout(henNhin); henNhin = setTimeout(nhinLai, 320); }   // người xem đang tự đi chỗ khác thì không kéo lại, trang đứng yên rồi mới xét
    else if (T.theo || thayDoan()) { T.theo = true; cuonToi(); }
    if (cham) hen = setTimeout(() => { if (t === luot) phat(t); }, cham); else phat(t);
  }
  function phat(t) {
    T.phat = true; moc = gio(); yen = 0; viTri = -1; nhipCu = moc; if (!nhip) nhip = setInterval(canhChung, 500);
    if (T.nguon === 'may') return phatMay(t);
    const p = am.play(); if (p) p.catch(e => { if (t !== luot || T.tt !== 'doc' || e.name === 'AbortError') return; if (e.name === 'NotAllowedError') { T.phat = false; T.tt = 'nghi'; ve(); } else hongTep(t); });
  }
  function phatMay(t) {
    const g = timGiong(); if (!g) return T.daNghe ? matTieng() : khongCo();
    const nam = laNam(g), ds = catCau(chuan(T.loi)), dau = Math.min(T.manh, ds.length - 1), ban = MAY.speaking || MAY.pending; soManh = ds.length; T.ra = false;
    const noi = () => {
      if (t !== luot) return; if (MAY.paused) MAY.resume(); moc = gio();
      giuCau = ds.slice(dau).map((c, j) => {               // giữ tham chiếu, không thì Chrome dọn mất câu và chẳng bao giờ báo xong
        const u = new SpeechSynthesisUtterance(c), i = dau + j; u.voice = g; u.lang = (g.lang || 'vi-VN').replace('_', '-'); u.rate = 1.35 * TOC[toc][1]; u.pitch = nam ? .88 : .8;
        u.onstart = () => { if (t !== luot) return; T.manh = i; raTieng(); }; u.onboundary = () => { if (t === luot) moc = gio(); };
        u.onend = () => { if (t !== luot) return; T.manh = i + 1; moc = gio(); if (i + 1 >= ds.length) xongDoan(t); };
        u.onerror = e => { if (t === luot && e.error !== 'canceled' && e.error !== 'interrupted') e.error === 'not-allowed' ? matTieng() : hongGiong(t, g); }; return u;
      });
      giuCau.forEach(u => MAY.speak(u));
    };
    if (ban) { MAY.cancel(); setTimeout(noi, 80); } else noi();   // Chrome bỏ rơi câu mới nếu gọi ngay sau cancel
  }
  function xongDoan(t) {
    if (t !== luot || T.tt !== 'doc') return; if (!dangHien(T.el)) return dung(); const cu = khuCua(T.el), ke = lan(1); if (!ke) return het();
    const g = T.nguon === 'may' && timGiong(), san = g && !g.localService ? 1 : 0;    // giọng trực tuyến tự có gần một giây lặng ở đuôi câu và lúc nối mạng
    toi(ke, khuCua(ke) === cu ? (san ? 0 : 350) : (san ? 350 : 900));
  }
  function hongTep(t) {                                    // tệp thiếu hay hỏng thì bỏ qua; hỏng liền ba tệp thì đổi sang giọng của máy, không có nữa thì báo
    if (t !== luot || T.tt !== 'doc') return; tepHong.add(khoaNho(T.loi)); if (!hongLien++) elHong = T.el;
    if (hongLien >= 3) { if (timGiong()) { T.nguon = 'may'; const e = elHong; hongLien = 0; return toi(e, 0); } return matTieng(); }
    const ke = lan(1); if (ke) toi(ke, 0); else if (timGiong()) { T.nguon = 'may'; toi(elHong, 0); } else if (T.daNghe) het(); else matTieng();
  }
  function hongGiong(t, g) { if (t !== luot) return; giongHong.add(g.voiceURI || g.name); if (timGiong()) { imTieng(); T.phat = true; phatMay(++luot); } else matTieng(); }
  function matTieng() { ++luot; imTieng(); clearTimeout(hen); T.tt = 'nghi'; baoChu = 'Tiếng đọc vừa bị ngắt, có thể do mạng. Bấm nút đọc tiếp để thử lại.'; ve(); }

  // Có trình duyệt quên báo đã đọc xong, có lúc mạng nghẽn: cứ nửa giây ngó một lần để không đứng im mãi
  function canhChung() {
    if (T.tt !== 'doc' || !T.phat) return; const n = gio(); if (n - nhipCu > 3000) { moc = n; yen = 0; } nhipCu = n;   // máy vừa ngủ dậy
    if (!T.ra && n - moc > 1200) ve();
    if (T.nguon === 'tep') { if (am.ended) return xongDoan(luot); if (am.currentTime !== viTri) { viTri = am.currentTime; moc = n; } else if (n - moc > (am.readyState < 3 ? 12000 : 5000)) hongTep(luot); return; }
    if (MAY.speaking || MAY.pending) { yen = 0; if (T.ra ? n - moc > 30000 : n - moc > 10000) { if (T.ra) keManh(); else hongGiong(luot, (giuCau[0] && giuCau[0].voice) || {}); } }
    else if (!yen) yen = n; else if (n - yen > 1500) { if (T.ra) keManh(); else hongGiong(luot, (giuCau[0] && giuCau[0].voice) || {}); }
  }
  function keManh() { const t = ++luot; imTieng(); T.phat = true; T.manh++; if (T.manh >= soManh) xongDoan(t); else phatMay(t); }

  /* ---------- các lệnh của người nghe ---------- */
  function batDau(khuId) {
    const khu = document.getElementById(khuId); if (!khu) return; const cu = T.tt; ++luot; imTieng(); clearTimeout(hen); clearTimeout(henMo); tepHong.clear(); giongHong.clear();
    T.rieng = khu.closest(RIENG); if (T.rieng && (khu.hasAttribute('data-doc') || khu.querySelector('[data-doc]'))) T.rieng = khu;
    T.khuBam = khuId; T.nguon = ''; T.daNghe = T.ra = false; T.theo = true; theoLenh(); daGiu = null; hongLien = 0; elHong = null; baoChu = '';
    T.dau = null; const ds = danhSach(), dau = T.rieng ? ds[0] : ds.find(e => khu.contains(e)) || ds.find(e => khu.compareDocumentPosition(e) & 4);
    if (!dau) { if (cu !== 'tat') dung(); return; }
    T.dau = T.el = dau; T.loi = loiCua(dau); theoDoi(); chonNguon(true);
  }
  function chonNguon(cho) {                                // bản thu đủ cho cả lượt thì dùng bản thu, không thì giọng máy cho cả lượt; bản thu thiếu vài câu chỉ dùng khi máy không có giọng
    const ds = danhSach(), loi = ds.slice(Math.max(0, ds.indexOf(T.dau))).map(loiCua), co = loi.filter(tep).length;
    if (co && co === loi.length) T.nguon = 'tep'; else if (timGiong()) T.nguon = 'may';
    else if (cho && MAY && gio() < hanGiong()) {           // giọng có khi về muộn: mở khoá tiếng ngay trong cú chạm rồi đợi một chút
      T.tt = 'cho'; const t = luot; ve(); danhDau(); hen = setTimeout(() => { if (t === luot) chonNguon(false); }, 2500);
      if (co) { taoAm(); napLuot = 0; am.src = LANG; const p = am.play(); if (p) p.catch(() => {}); } try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; MAY.speak(u); } catch (e) { /* không mở được thì thôi */ } return;
    } else if (co) T.nguon = 'tep'; else return khongCo();
    toi(T.nguon === 'tep' && !tep(loiCua(T.dau)) ? lan(1) || T.dau : T.dau, 0);
  }
  const hanGiong = () => (MAY.getVoices().length ? 20000 : Infinity);   // đã có danh sách giọng từ lâu mà không có tiếng Việt thì khỏi đợi
  const xetGiong = () => { if (timGiong()) { clearTimeout(hen); chonNguon(false); } };
  const LANG = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  function khongCo() { ++luot; imTieng(); boDau(); T.tt = 'khong'; baoChu = cachNghe(); ve(); }
  function cachNghe() {
    const u = navigator.userAgent, chua = 'Máy này chưa có giọng đọc tiếng Việt. ';
    if (!MAY || /FBAN|FBAV|Instagram|Zalo|Line\/|TikTok|musical_ly/i.test(u)) return 'Trình duyệt này chưa đọc thành tiếng được. Bạn mở trang bằng Chrome, Safari hoặc Edge rồi bấm nghe lại nhé.';
    if (/iPhone|iPad|iPod/.test(u) || (/Mac OS X/.test(u) && navigator.maxTouchPoints > 1)) return chua + 'Vào Cài đặt, Trợ năng, Nội dung được đọc, Giọng nói để tải giọng Việt, rồi quay lại bấm nghe nhé.';
    if (/Android/.test(u)) return chua + 'Vào Cài đặt, tìm mục chuyển văn bản thành giọng nói, tải giọng Việt rồi quay lại bấm nghe nhé.';
    if (/Edg\//.test(u)) return 'Edge chưa tải được giọng đọc tiếng Việt. Bạn kiểm tra mạng rồi bấm nghe lại sau ít giây nhé.';
    return chua + (/Mac OS X/.test(u) ? 'Vào Cài đặt hệ thống, Trợ năng, Nội dung được đọc để thêm giọng Việt, rồi quay lại bấm nghe nhé.' : 'Bạn mở trang này bằng Microsoft Edge là nghe thầy đọc được ngay.');
  }
  function nghi() { if (T.tt !== 'doc') return; clearTimeout(hen); T.tt = 'nghi'; if (T.nguon === 'may') ++luot; imTieng(); ve(); }
  function tiep() {
    if (T.tt === 'het') { T.theo = true; T.daNghe = false; theoLenh(); return batLai(); } if (T.tt !== 'nghi') return; if (!dangHien(T.el)) return dung();
    if (baoChu) { baoChu = ''; tepHong.clear(); giongHong.clear(); hongLien = 0; T.nguon = tep(T.loi) && T.nguon === 'tep' ? 'tep' : timGiong() ? 'may' : 'tep'; if (!tep(T.loi) && T.nguon === 'tep') return khongCo(); return toi(T.el, 0); }
    T.tt = 'doc'; T.ra = false; const t = ++luot; napLuot = t; ve(); phat(t);
  }
  function batLai() { const ds = danhSach(); toi(dangHien(T.dau) ? T.dau : ds[0], 0); }
  function chuyen(k) { if (!T.el || (T.tt !== 'doc' && T.tt !== 'nghi')) return; baoChu = ''; const e = lan(k); T.theo = true; theoLenh(); if (!e && k > 0) return het(); toi(e || T.el, 160); }   // bấm liền tay thì chỉ cất tiếng ở đoạn cuối cùng
  function doiToc(v) {
    toc = v; try { localStorage.setItem('gd-toc', v); } catch (e) { /* không cho lưu thì thôi */ } ve();
    if (T.nguon === 'tep' && am) datToc(); else if (T.nguon === 'may' && T.tt === 'doc' && T.phat) { const t = ++luot; imTieng(); T.phat = true; clearTimeout(hen); hen = setTimeout(() => { if (t === luot) phat(t); }, 120); }   // đọc lại từ đầu câu đang dở
  }
  function het() {
    ++luot; imTieng(); clearTimeout(hen); boDau(); T.tt = 'het'; baoChu = 'Thầy đọc xong rồi.'; ve(); henDong();
  }
  function henDong() { clearTimeout(henMo); henMo = setTimeout(() => { if (T.tt !== 'het') return; if (thanh.matches(':hover') || thanh.contains(document.activeElement)) henDong(); else dung(); }, 6000); }
  function dung() {
    if (T.tt === 'tat') return; ++luot; clearTimeout(hen); clearTimeout(henMo); clearInterval(nhip); nhip = 0; imTieng(); if (dem) dem.removeAttribute('src'); if (am) { am.removeAttribute('src'); am.load(); } boDau(); nhinDoi.disconnect();
    const trong = thanh && thanh.contains(document.activeElement), id = nutDang(); T.tt = 'tat'; T.nguon = ''; T.el = T.dau = T.rieng = null; giuCau = []; baoChu = ''; ve();
    if (trong) { const b = cacNut().find(b => b.dataset.khu === id && dangHien(b)) || cacNut().find(b => b.dataset.khu === T.khuBam && dangHien(b)); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---------- đánh dấu và cuộn theo ---------- */
  let dangDau = null, tuCuon = 0, nguoi = -1e4, henNhin = 0, daGiu = null;   // tuCuon: tới lúc nào thì trang còn đang tự cuộn theo giọng đọc; nguoi: lần cuối người xem tự làm trang chạy
  const boDau = () => { if (dangDau) dangDau.classList.remove('gd-dang', 'gd-giua'); dangDau = null; };
  function danhDau() { if (dangDau === T.el) return; boDau(); dangDau = T.el; dangDau.classList.toggle('gd-giua', getComputedStyle(dangDau).display === 'inline'); dangDau.classList.add('gd-dang'); }   // gd-giua: một câu nằm giữa đoạn văn
  const hopMo = () => { const ds = [...document.querySelectorAll('dialog[open]')]; return ds[ds.length - 1] || null; };
  const biChe = () => { const d = hopMo(); return !!d && !(T.el && d.contains(T.el)); };   // đang mở một hộp đè lên chỗ đọc
  function khungCuon(e) { for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) return p; return null; }
  function vungDoc(k) {                                    // khoảng trống thật sự nhìn thấy được, trừ thanh đọc và hàng nút dính ở đáy hộp
    const r = k ? k.getBoundingClientRect() : { top: 0, bottom: innerHeight }, hop = hopMo(); let tren = Math.max(0, r.top), day = Math.min(innerHeight, r.bottom);
    if (thanh && !thanh.hidden) day = Math.min(day, (hop ? Math.min(innerHeight, hop.getBoundingClientRect().bottom) : innerHeight) - thanh.offsetHeight);
    const c = hop && hop.querySelector('.hl-chuyen'); if (c && getComputedStyle(c).position === 'sticky' && c.offsetHeight) day = Math.min(day, c.getBoundingClientRect().top);
    return [tren + Math.min(64, (day - tren) * .12), day - 14];
  }
  function thayDoan() { if (!T.el || !dangHien(T.el)) return false; const r = T.el.getBoundingClientRect(), [a, b] = vungDoc(khungCuon(T.el)); return Math.min(r.bottom, b) - Math.max(r.top, a - 40) > Math.min(r.height * .5, 44); }
  function cuonToi() {
    if (!T.el || biChe()) return; const k = khungCuon(T.el), r = T.el.getBoundingClientRect(), [a, b] = vungDoc(k); let d = 0;
    if (r.top < a - 6 || r.bottom > b + 6) d = r.top - (r.height <= b - a ? a + (b - a - r.height) * .3 : a);
    // [data-doc-giu]: hàng nút chính của khu. Lúc bắt đầu đọc khu ấy, nếu hàng nút bị thanh che mà nhích trang một chút là thấy thì nhích; mỗi khu chỉ một lần.
    const khu = khuCua(T.el), giu = khu && khu.querySelector('[data-doc-giu]');
    if (giu && giu !== daGiu) { const che = giu.getBoundingClientRect().bottom - d - b; if (che <= 6) daGiu = giu; else if (r.top - d - che >= a - 6) { d += che; daGiu = giu; } }
    // data-doc-keo="bộ chọn": câu này đang chỉ tay vào một khối nằm dưới nó, nên nhích trang cho khối ấy ló lên khỏi thanh, miễn câu đang đọc vẫn còn thấy
    const keo = T.el.dataset.docKeo && document.querySelector(T.el.dataset.docKeo);
    if (keo) { const che = keo.getBoundingClientRect().bottom - d - b; if (che > 0) d += Math.max(0, Math.min(che, r.top - d - a)); }
    if (Math.abs(d) < 4) return; tuCuon = gio() + 1400;
    (k || window).scrollBy({ top: d, behavior: giam() ? 'instant' : 'smooth' });
  }
  function nhinLai() { if (T.tt !== 'doc' && T.tt !== 'nghi') return; if (biChe()) return; const co = thayDoan(); if (co !== T.theo) { T.theo = co; ve(); } }
  const nguoiCuon = () => { tuCuon = 0; nguoi = gio(); }, theoLenh = () => { nguoi = -1e4; };   // theoLenh: người xem vừa bấm một nút của bộ đọc, trang được phép chạy tới chỗ đọc
  addEventListener('wheel', nguoiCuon, { passive: true }); addEventListener('touchmove', nguoiCuon, { passive: true });
  addEventListener('keydown', e => { if (/^(Page|Arrow(Up|Down)|Home|End| )/.test(e.key) && !cuaBoDoc(e.target)) nguoiCuon(); }, true);
  // bấm liên kết nhảy trong trang, hay một con số quanh thầy, là trang tự chạy tới chỗ khác theo ý người xem
  const cuaBoDoc = e => !!(e && e.closest && e.closest('.gd-nut, .gd-thanh'));
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href^="#"], canvas') && !cuaBoDoc(e.target)) nguoiCuon(); }, true);
  document.addEventListener('scrollend', () => { if (tuCuon) { tuCuon = 0; nhinLai(); } }, true);
  document.addEventListener('scroll', () => { if (T.tt === 'tat' || gio() < tuCuon) return; nguoi = gio(); clearTimeout(henNhin); henNhin = setTimeout(nhinLai, 180); }, { capture: true, passive: true });

  /* ---------- thanh điều khiển ---------- */
  const HINH = {
    choi: '<path d="M8.5 5.6v12.8L18.6 12z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>', nghi: '<path d="M8.6 6.2v11.6M15.4 6.2v11.6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
    truoc: '<path d="M18 6.4v11.2L10 12z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.4 6v12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', sau: '<path d="M6 6.4v11.2l8-5.6z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M17.6 6v12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    loa: '<path d="M4 9.6v4.8h3.3l4.5 3.7V5.9L7.3 9.6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', tat: '<path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', len: '<path d="M12 19V5.5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const hinh = ten => `<svg class="gd-h gd-h-${ten}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${HINH[ten]}</svg>`;
  const dat = (e, thuoc, v) => { if (v == null || v === false) e.removeAttribute(thuoc); else if (e.getAttribute(thuoc) !== String(v)) e.setAttribute(thuoc, v); };
  const chu = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  let thanh = null, P = null, bamCu = 0, doCao = null;
  const chan = f => () => { const n = gio(); if (n - bamCu < 320) return; bamCu = n; f(); };   // hai cú chạm liền nhau tính là một

  function dungThanh() {
    if (thanh) return; thanh = document.createElement('div'); thanh.className = 'gd-thanh'; thanh.hidden = true; thanh.setAttribute('role', 'region'); thanh.setAttribute('aria-label', 'Giọng đọc');
    thanh.innerHTML = `<span class="gd-tien" aria-hidden="true"><i></i></span><div class="gd-ruot">
      <div class="gd-nhom"><button type="button" class="gd-n gd-truoc" aria-label="Đoạn trước" title="Đoạn trước">${hinh('truoc')}</button><button type="button" class="gd-n gd-choi">${hinh('choi') + hinh('nghi')}</button><button type="button" class="gd-n gd-sau" aria-label="Đoạn sau" title="Đoạn sau">${hinh('sau')}</button></div>
      <div class="gd-chu"><b aria-hidden="true"></b><span class="gd-dong" aria-hidden="true"></span><button type="button" class="gd-ve">${hinh('len')}<span>Về chỗ đang đọc</span></button><p class="gd-bao" role="status"></p></div>
      <div class="gd-toc" role="group" aria-label="Tốc độ đọc">${Object.keys(TOC).map(k => `<button type="button" class="gd-t" data-toc="${k}">${TOC[k][0]}</button>`).join('')}</div>
      <button type="button" class="gd-n gd-tat" aria-label="Tắt giọng đọc" title="Tắt giọng đọc">${hinh('tat')}</button></div>`;
    const q = c => thanh.querySelector(c); P = { choi: q('.gd-choi'), truoc: q('.gd-truoc'), sau: q('.gd-sau'), ten: q('.gd-chu b'), dong: q('.gd-dong'), ve: q('.gd-ve'), bao: q('.gd-bao'), tat: q('.gd-tat'), tien: q('.gd-tien i'), toc: [...thanh.querySelectorAll('.gd-t')] };
    P.choi.addEventListener('click', chan(() => T.tt === 'doc' ? nghi() : tiep())); P.truoc.addEventListener('click', () => chuyen(-1)); P.sau.addEventListener('click', () => chuyen(1)); P.tat.addEventListener('click', dung);
    P.toc.forEach(b => b.addEventListener('click', () => { if (b.dataset.toc !== toc) doiToc(b.dataset.toc); }));
    P.ve.addEventListener('click', () => { T.theo = true; theoLenh(); const coTieuDiem = document.activeElement === P.ve; ve(); if (coTieuDiem) P.choi.focus({ preventScroll: true }); cuonToi(); });
    thanh.addEventListener('keydown', e => { if (/^Arrow/.test(e.key)) e.stopPropagation(); if (e.key === 'Escape' && !thanh.closest('dialog')) { e.stopPropagation(); dung(); } });   // mũi tên trong hộp là lệnh chuyển lá, không phải của thanh này
    if ('ResizeObserver' in window) { doCao = new ResizeObserver(canCao); doCao.observe(thanh); }
  }
  function canCao() { const n = thanh.parentElement; if (n) n.style.setProperty('--gd-cao', thanh.offsetHeight + 'px'); if (n === document.body) document.documentElement.style.setProperty('--gd-cao', thanh.offsetHeight + 'px'); }
  function datCho() {                                      // thanh phải nằm trong hộp đang mở, vì mọi thứ ngoài hộp đều không bấm được
    const n = hopMo() || document.body, cu = thanh.parentElement; if (cu === n && n.lastElementChild === thanh) return; const f = thanh.contains(document.activeElement) ? document.activeElement : null;
    if (cu && cu !== n) cu.classList.remove('gd-co'); n.append(thanh); if (f) f.focus({ preventScroll: true });
  }
  const nutDang = () => { if (!T.el) return ''; const k = khuCua(T.el), ids = cacNut().map(b => b.dataset.khu); for (let p = k; p; p = p.parentElement) if (p.id && ids.includes(p.id)) return p.id; return T.khuBam; };

  function ve() {
    dungThanh(); const mo = T.tt !== 'tat', nghe = T.tt === 'doc' || T.tt === 'nghi'; if (mo) datCho(); const n = thanh.parentElement;
    thanh.hidden = !mo; if (n) n.classList.toggle('gd-co', mo); document.documentElement.classList.toggle('gd-co', mo && n === document.body); if (mo) canCao(); cacNut().forEach(veNut); if (!mo) { chu(P.bao, ''); manKhoa(''); return; }
    thanh.dataset.tt = T.tt; thanh.dataset.nguon = T.nguon; const xa = nghe && !T.theo && !biChe(), cham = T.tt === 'doc' && T.phat && !T.ra && gio() - moc > 1000;
    P.truoc.hidden = P.sau.hidden = !nghe; P.choi.hidden = !(nghe || T.tt === 'het'); P.toc[0].parentElement.hidden = !nghe;
    dat(P.choi, 'aria-label', T.tt === 'doc' ? 'Tạm dừng' : T.tt === 'het' ? 'Đọc lại từ đầu' : 'Đọc tiếp'); dat(P.choi, 'title', P.choi.getAttribute('aria-label')); P.toc.forEach(b => dat(b, 'aria-pressed', String(b.dataset.toc === toc)));
    const bao = T.tt === 'cho' ? 'Đang tìm giọng đọc tiếng Việt.' : baoChu; if (P.bao.textContent !== bao) { P.bao.textContent = ''; if (bao) setTimeout(() => { P.bao.textContent = T.tt === 'cho' ? 'Đang tìm giọng đọc tiếng Việt.' : baoChu; }, 30); }
    const ten = nghe ? tenKhu(khuCua(T.el)) : '', veFocus = document.activeElement === P.ve; P.ten.hidden = P.dong.hidden = !nghe || !!bao || xa; P.bao.hidden = !bao || (xa && !baoChu); P.ve.hidden = !xa || !!bao;
    if (P.ve.hidden && veFocus) P.choi.focus({ preventScroll: true });
    if (nghe) { chu(P.ten, ten); const dong = cham ? 'Đợi thầy lấy giọng một chút' : T.loi === ten || ten === T.el.textContent.replace(/\s+/g, ' ').trim() ? '' : T.loi; chu(P.dong, dong); if (!P.dong.hidden) P.dong.hidden = !dong; }
    if (xa) P.ve.classList.toggle('xuong', T.el.getBoundingClientRect().top > innerHeight / 2);
    const ds = nghe ? danhSach() : []; P.tien.style.transform = `scaleX(${T.tt === 'het' ? 1 : nghe && ds.length ? ((Math.max(0, ds.indexOf(T.el)) + 1) / ds.length).toFixed(4) : 0})`;
    manKhoa(ten);
  }
  function manKhoa(ten) {                                  // tên và nút trên màn khoá, tai nghe
    const m = navigator.mediaSession; if (!m) return;
    if (T.nguon !== 'tep') { try { if (m.metadata) { m.metadata = null; m.playbackState = 'none'; } } catch (e) { /* máy không hỗ trợ */ } return; }   // đã tắt, hoặc đổi sang giọng của máy: cất thẻ nhạc trên màn khoá
    try { if (window.MediaMetadata && (!m.metadata || m.metadata.title !== ten) && ten) m.metadata = new MediaMetadata({ title: ten, artist: 'Thần số học' }); m.playbackState = T.tt === 'doc' ? 'playing' : T.tt === 'nghi' ? 'paused' : 'none'; } catch (e) { /* máy không hỗ trợ */ }
    if (manKhoa.xong) return; manKhoa.xong = true; [['play', tiep], ['pause', nghi], ['previoustrack', () => chuyen(-1)], ['nexttrack', () => chuyen(1)], ['stop', dung]].forEach(([k, f]) => { try { m.setActionHandler(k, f); } catch (e) { /* máy không có nút này */ } });
  }

  /* ---------- nút nghe ---------- */
  function veNut(b) {
    const co = (T.tt === 'doc' || T.tt === 'nghi') && nutDang() === b.dataset.khu, tt = !co ? '' : T.tt; dat(b, 'data-tt', tt || 'cho-bam');
    dat(b, 'aria-label', tt === 'doc' ? 'Đang đọc, bấm để tạm dừng' : tt === 'nghi' ? 'Nghe tiếp' : b.dataset.nhan);
    const khu = document.getElementById(b.dataset.khu), t = khu && khu.getAttribute('aria-labelledby'); dat(b, 'aria-describedby', t && document.getElementById(t) ? t : null);
  }
  function nut(khuId, nhan) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gd-nut'; b.dataset.khu = khuId; b.dataset.nhan = nhan || 'Nghe thầy đọc';
    b.innerHTML = `<span class="gd-hinh">${hinh('loa') + hinh('nghi') + hinh('choi')}</span><span class="gd-nhan" aria-hidden="true"><span></span><span>Đang đọc</span><span>Nghe tiếp</span></span>`; b.querySelector('.gd-nhan span').textContent = b.dataset.nhan;
    b.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
    b.addEventListener('click', e => { const n = gio(); if (n - bamCu < 320) return; bamCu = n; const tt = b.dataset.tt; if (tt === 'doc') return nghi(); if (tt === 'nghi') return tiep(); batDau(khuId);
      if (e.detail === 0 && T.tt !== 'tat') (P.choi.hidden ? P.tat : P.choi).focus({ preventScroll: true }); });   // bấm bằng bàn phím: đưa tới ngay nút tạm dừng; tắt thì trả về đây
    veNut(b); setTimeout(() => veNut(b)); return b;
  }

  /* ---------- dừng khi nội dung đổi hoặc người xem rời đi ---------- */
  const nhinDoi = new MutationObserver(ds => {
    if (T.tt === 'tat' || ds.every(d => thanh.contains(d.target))) return; if (T.el && T.tt !== 'het' && T.tt !== 'khong' && !dangHien(T.el)) return dung(); if ((T.rieng && !dangHien(T.rieng)) || (T.dau && !T.dau.isConnected)) return dung();
    if ((hopMo() || document.body) !== thanh.parentElement) { ve(); nhinLai(); } else if (ds.some(d => d.type === 'childList' && [...d.addedNodes].some(e => e.nodeType === 1 && (e.matches('.gd-nut') || e.querySelector('.gd-nut'))))) cacNut().forEach(veNut);
  });
  const theoDoi = () => nhinDoi.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'inert'] });
  addEventListener('pagehide', dung);
  addEventListener('doi-trang', e => { if (e.detail !== 'xong') dung(); });
  document.addEventListener('close', () => { if (T.tt === 'tat') return; if (T.rieng && !dangHien(T.rieng)) dung(); else { ve(); nhinLai(); } }, true);

  root.GiongDoc = Object.assign(GOI, { nut, dung });
})(typeof self !== 'undefined' ? self : globalThis);
