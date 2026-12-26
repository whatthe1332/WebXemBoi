/* Phép tính của trang Chiêm tinh: mặt trời, mặt trăng, cung mọc, và giờ đồng hồ Việt Nam theo từng thời. Tính thuần, không đụng tới trang; chạy được cả trong node.
 *
 *   TinhSao.docNgay('5/3/1996')  -> { ngay, thang, nam } hoặc null      TinhSao.docGio('8g30 tối') -> { gio, phut } hoặc null
 *   TinhSao.xem({ ngay, thang, nam, gio: null | { gio, phut }, noi: null | mục trong TinhSao.NOI | { vi, kinh, mien, lech }, mien: null | 'bac' | 'nam', chonLech: null | số })
 *     -> kết quả, ghi ở hàm xem() bên dưới. Kiểm: node nguon/thu-tinh.cjs
 *
 * Nguồn công thức (chép từ mục 4.2 của nguon-cac-mon/hoang-dao.md, đã so với NASA JPL Horizons 1950-2030):
 *   mặt trời: Jean Meeus, Astronomical Algorithms, chương 25, thêm năm số hạng nhiễu loạn ở Astronomical Formulae for Calculators, chương 18;
 *   mặt trăng: Astronomical Algorithms, chương 47, 59 số hạng lớn nhất.
 * Hoàng đạo ở đây là nhiệt đới: 0 độ Bạch Dương là điểm xuân phân. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TinhSao = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const R = Math.PI / 180, mod = x => ((x % 360) + 360) % 360, PHUT = 6e4;

  /* ---------- 1. Bầu trời ---------- */
  // chênh giữa giờ thiên văn và giờ UT, tính bằng giây
  function deltaT(nam) {
    const P = [[1900, -3], [1910, 10], [1920, 21], [1930, 24], [1940, 24], [1950, 29.1], [1960, 33.1], [1970, 40.2],
      [1980, 50.5], [1990, 56.9], [2000, 63.8], [2010, 66.1], [2020, 69.4], [2030, 69.5], [2050, 75]];
    for (let i = 1; i < P.length; i++) if (nam <= P[i][0])
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (nam - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    return 75;
  }
  const ngayJ2000 = ms => ms / 864e5 - 10957.5;             // ms: Date.UTC(...)
  const theKy = d => (d + deltaT(2000 + d / 365.25) / 86400) / 36525;

  function kinhDoMatTroi(ms) {
    const T = theKy(ngayJ2000(ms)), t = T + 0.99997673;
    const M = (357.52911 + 35999.05029 * T) * R;
    return mod(280.46646 + 36000.76983 * T + 0.0003032 * T * T
      + (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M)
      - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * R)
      + 0.00134 * Math.cos((153.23 + 22518.7541 * t) * R) + 0.00154 * Math.cos((216.57 + 45037.5082 * t) * R)
      + 0.00200 * Math.cos((312.69 + 32964.3577 * t) * R) + 0.00179 * Math.sin((350.74 + 445267.1142 * t) * R)
      + 0.00178 * Math.sin((231.19 + 20.20 * t) * R));
  }

  // mỗi số hạng: D, M, M', F, hệ số (phần triệu độ)
  const TRANG = '0 0 1 0 6288774;2 0 -1 0 1274027;2 0 0 0 658314;0 0 2 0 213618;0 1 0 0 -185116;0 0 0 2 -114332;2 0 -2 0 58793;2 -1 -1 0 57066;2 0 1 0 53322;2 -1 0 0 45758;0 1 -1 0 -40923;1 0 0 0 -34720;0 1 1 0 -30383;2 0 0 -2 15327;0 0 1 2 -12528;0 0 1 -2 10980;4 0 -1 0 10675;0 0 3 0 10034;4 0 -2 0 8548;2 1 -1 0 -7888;2 1 0 0 -6766;1 0 -1 0 -5163;1 1 0 0 4987;2 -1 1 0 4036;2 0 2 0 3994;4 0 0 0 3861;2 0 -3 0 3665;0 1 -2 0 -2689;2 0 -1 2 -2602;2 -1 -2 0 2390;1 0 1 0 -2348;2 -2 0 0 2236;0 1 2 0 -2120;0 2 0 0 -2069;2 -2 -1 0 2048;2 0 1 -2 -1773;2 0 0 2 -1595;4 -1 -1 0 1215;0 0 2 2 -1110;3 0 -1 0 -892;2 1 1 0 -810;4 -1 -2 0 759;0 2 -1 0 -713;2 2 -1 0 -700;2 1 -2 0 691;2 -1 0 -2 596;4 0 1 0 549;0 0 4 0 537;4 -1 0 0 520;1 0 -2 0 -487;2 1 0 -2 -399;0 0 2 -2 -381;1 1 1 0 351;3 0 -2 0 -340;4 0 -3 0 330;2 -1 2 0 327;0 2 1 0 -323;1 1 -1 0 299;2 0 3 0 294'
    .split(';').map(s => s.split(' ').map(Number));

  function kinhDoMatTrang(ms) {
    const T = theKy(ngayJ2000(ms)), E = 1 - 0.002516 * T;
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
    const M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
    let s = 3958 * Math.sin((119.75 + 131.849 * T) * R) + 1962 * Math.sin((Lp - F) * R) + 318 * Math.sin((53.09 + 479264.29 * T) * R);
    for (const [d, m, p, f, c] of TRANG) s += c * Math.pow(E, Math.abs(m)) * Math.sin((d * D + m * M + p * Mp + f * F) * R);
    return mod(Lp + s / 1e6 + chuongDong(T).psi);
  }
  function chuongDong(T) {
    const O = (125.04452 - 1934.136261 * T) * R, S = 2 * (280.4665 + 36000.7698 * T) * R;
    return { psi: (-17.2 * Math.sin(O) - 1.32 * Math.sin(S)) / 3600,
      eps: 23.4392911 - 0.0130042 * T + (9.2 * Math.cos(O) + 0.57 * Math.cos(S)) / 3600 };
  }
  // giờ sao tại chỗ (độ) và độ nghiêng của hoàng đạo (radian)
  function gioSao(ms, kinhDo) {
    const d = ngayJ2000(ms), T = d / 36525, { psi, eps } = chuongDong(T), e = eps * R;
    return { sao: 280.46061837 + 360.98564736629 * d + 0.000387933 * T * T + psi * Math.cos(e) + kinhDo, e };
  }
  function kinhDoCungMoc(ms, viDo, kinhDo) {                // vĩ độ bắc, kinh độ đông, tính bằng độ
    const g = gioSao(ms, kinhDo), s = g.sao * R, e = g.e;
    return mod(Math.atan2(Math.cos(s), -(Math.sin(s) * Math.cos(e) + Math.tan(viDo * R) * Math.sin(e))) / R);
  }
  /** Mặt trời đang cao bao nhiêu độ so với chân trời, để biết lúc ấy là ngày hay đêm. */
  function caoMatTroi(ms, viDo, kinhDo) {
    const { sao, e } = gioSao(ms, kinhDo), l = kinhDoMatTroi(ms) * R, x = Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)), y = Math.asin(Math.sin(l) * Math.sin(e));
    return Math.asin(Math.sin(viDo * R) * Math.sin(y) + Math.cos(viDo * R) * Math.cos(y) * Math.cos(sao * R - x)) / R;
  }
  const cungCua = k => Math.floor(mod(k) / 30);             // 0 là Bạch Dương
  /** Lúc f(ms) bước sang cung mới trong khoảng a..b (mili giây), hoặc null. Khoảng phải ngắn hơn một cung. */
  function timDoiCung(f, a, b) {
    const c0 = cungCua(f(a)); if (cungCua(f(b)) === c0) return null;
    while (b - a > 500) { const m = (a + b) / 2; if (cungCua(f(m)) === c0) a = m; else b = m; }
    return b;
  }

  /* ---------- 2. Giờ đồng hồ Việt Nam từng thời, mục 5 của hoang-dao.md ----------
     Nguồn: cơ sở dữ liệu múi giờ IANA, phần Việt Nam, dựa trên Trần Tiến Bình, "Lịch Việt Nam thế kỷ XX-XXI" (2005).
     Trả về mọi cách hiểu có thể có của một mặt đồng hồ, cách hay gặp nhất đứng đầu. lech: số giờ đi trước giờ quốc tế; vung: lý do. */
  function cacLech({ nam, thang, ngay, gio, phut }, mien, muon = true) {   // muon: nơi sinh có thể thuộc vùng tiếp quản muộn, xem TIEP_QUAN_MUON
    const t = (((nam * 100 + thang) * 100 + ngay) * 100 + gio) * 100 + phut, L = (lech, vung) => ({ lech, vung });
    if (t < 191105010000) return [];
    if (t < 194212312300) return [L(7)];
    if (t < 194503142300) return [L(8)];
    if (t < 194509020000) return [L(9)];
    if (t < 194704010000) return [L(7)];
    // từ 1/4/1947: vùng Pháp giữ chạy giờ +8, vùng tự do vẫn +7. Hà Nội đổi trong tháng 10/1954, không rõ ngày; Hải Phòng tới 5/1955.
    // Từ tháng 11/1954, ở miền Bắc quân Pháp chỉ còn ở khu 300 ngày quanh Hải Phòng (Hiệp định Genève), nên nơi khác tính luôn giờ +7
    if (t < 195410010000) return [L(8, 'phap'), L(7, 'tu-do')];
    const bac = t < (muon ? 195506010000 : 195411010000) ? [L(7, 'tiep-quan'), L(8, 'chua-tiep-quan')] : [L(7, 'bac')];
    const nam_ = t < 195507010000 ? L(8, 'nam') : t < 195912312300 ? L(7, 'nam') : t < 197506130000 ? L(8, 'nam') : L(7, 'nam');
    if (mien === 'bac') return bac; if (mien === 'nam') return [nam_];
    if (t < 195506010000) return [L(8, 'nam'), L(7, 'bac')];
    return nam_.lech === 7 ? [L(7)] : [L(7, 'bac'), nam_];
  }

  /* ---------- 3. Nơi sinh: 63 tỉnh thành theo tên trước tháng 7/2025, toạ độ của tỉnh lỵ ----------
     Toạ độ: Wikidata (thuộc tính P625 của tỉnh lỵ), đã so với bảng tỉnh lỵ trong Vietnam Toponymic Factfile của chính phủ Anh, hai bên lệch nhau nhiều nhất khoảng 0,1 độ.
     mien: bên nào của sông Bến Hải trong những năm 1954-1975. Vĩnh Linh tách riêng vì nằm ở bờ bắc. */
  const NOI = `An Giang|10.37|105.42|nam;Bà Rịa - Vũng Tàu|10.40|107.14|nam;Bạc Liêu|9.28|105.72|nam;Bắc Giang|21.27|106.19|bac;Bắc Kạn|22.15|105.84|bac;Bắc Ninh|21.19|106.08|bac;Bến Tre|10.23|106.38|nam;Bình Dương|11.00|106.66|nam;Bình Định|13.77|109.23|nam;Bình Phước|11.52|106.85|nam;Bình Thuận|10.94|108.16|nam;Cà Mau|9.18|105.15|nam;Cao Bằng|22.67|106.25|bac;Cần Thơ|10.04|105.79|nam;Đà Nẵng|16.07|108.21|nam;Đắk Lắk|12.67|108.05|nam;Đắk Nông|11.98|107.70|nam;Điện Biên|21.39|103.02|bac;Đồng Nai|10.95|106.82|nam;Đồng Tháp|10.46|105.63|nam;Gia Lai|13.97|108.01|nam;Hà Giang|22.82|104.98|bac;Hà Nam|20.55|105.91|bac;Hà Nội|21.03|105.83|bac;Hà Tĩnh|18.34|105.91|bac;Hải Dương|20.94|106.33|bac;Hải Phòng|20.86|106.68|bac;Hậu Giang|9.78|105.47|nam;Hòa Bình|20.82|105.34|bac;Hưng Yên|20.65|106.05|bac;Khánh Hòa|12.25|109.19|nam;Kiên Giang|10.01|105.08|nam;Kon Tum|14.34|107.98|nam;Lai Châu|22.39|103.45|bac;Lạng Sơn|21.85|106.76|bac;Lào Cai|22.50|103.99|bac;Lâm Đồng|11.94|108.44|nam;Long An|10.53|106.40|nam;Nam Định|20.42|106.17|bac;Nghệ An|18.67|105.69|bac;Ninh Bình|20.25|105.98|bac;Ninh Thuận|11.56|108.99|nam;Phú Thọ|21.31|105.39|bac;Phú Yên|13.09|109.31|nam;Quảng Bình|17.48|106.60|bac;Quảng Nam|15.57|108.48|nam;Quảng Ngãi|15.12|108.79|nam;Quảng Ninh|20.94|107.11|bac;Quảng Trị|16.81|107.09|nam;Sóc Trăng|9.60|105.97|nam;Sơn La|21.33|103.91|bac;Tây Ninh|11.31|106.10|nam;Thái Bình|20.45|106.34|bac;Thái Nguyên|21.60|105.85|bac;Thanh Hóa|19.81|105.78|bac;Thừa Thiên Huế|16.46|107.58|nam;Tiền Giang|10.36|106.36|nam;TP Hồ Chí Minh|10.78|106.70|nam;Trà Vinh|9.94|106.34|nam;Tuyên Quang|21.83|105.21|bac;Vĩnh Linh (Quảng Trị, bờ bắc sông Bến Hải)|17.07|107.01|bac;Vĩnh Long|10.25|105.97|nam;Vĩnh Phúc|21.31|105.60|bac;Yên Bái|21.71|104.89|bac`
    .split(';').map(s => { const [ten, vi, kinh, mien] = s.split('|'); return { ten, vi: +vi, kinh: +kinh, mien }; });
  const TIEP_QUAN_MUON = ['Hải Phòng', 'Quảng Ninh', 'Hải Dương'];   // khu 300 ngày: Hải Phòng, Kiến An, Quảng Yên, Hòn Gai và vài huyện Hải Dương giáp Hải Phòng

  /* ---------- 4. Chòm sao thật trên đường mặt trời đi ----------
     Kinh độ mặt trời lúc bước vào từng chòm, năm 2015, ranh giới của Hiệp hội Thiên văn Quốc tế:
     https://earthsky.org/constellations/can-i-find-a-list-of-zodiacal-constellations-with-degrees (theo Guy Ottewell, Astronomical Calendar).
     Điểm xuân phân lùi khoảng 1 độ mỗi 72 năm nên các số này cộng trừ theo năm. */
  const CHOM = [['Bạch Dương', 29.03], ['Kim Ngưu', 53.41], ['Song Tử', 90.37], ['Cự Giải', 118.20], ['Sư Tử', 138.13], ['Xử Nữ', 174.10], ['Thiên Bình', 217.75], ['Bọ Cạp', 241.08], ['Xà Phu', 247.98], ['Nhân Mã', 266.55], ['Ma Kết', 299.66], ['Bảo Bình', 327.83], ['Song Ngư', 351.52]];
  const cacChom = nam => CHOM.map(([ten, d], i) => { const l = (nam - 2015) / 71.6, sau = CHOM[(i + 1) % 13][1]; return { ten, tu: mod(d + l), dai: mod(sau - d) }; });
  const chomSao = (k, nam) => cacChom(nam).find(c => mod(k - c.tu) < c.dai).ten;

  /* ---------- 5. Đọc ô ngày và ô giờ ---------- */
  function docNgay(s) {
    s = String(s || '').trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (m) return { ngay: +m[3], thang: +m[2], nam: +m[1] };
    m = s.match(/^(\d{1,2})\s*[/\-. ]\s*(\d{1,2})\s*[/\-. ]\s*(\d{4})$/) || s.match(/^(\d{2})(\d{2})(\d{4})$/);
    return m ? { ngay: +m[1], thang: +m[2], nam: +m[3] } : null;
  }
  /** Tự chèn dấu "/" khi gõ. Nhận cả 18091996, 18/9/1996, 1-9-1996 và ngày dán dạng 1996-09-18. */
  function dinhDangNgay(s) {
    s = String(s || '').trimStart(); const iso = s.trim().match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/);
    if (iso) return [iso[3].padStart(2, '0'), iso[2].padStart(2, '0'), iso[1]].join('/');
    const o = ['', '', '']; let i = 0;
    for (const c of s) {
      if (/\d/.test(c)) { if (i < 2 && o[i].length === 2) i++; if (i === 2 && o[2].length === 4) break; o[i] += c; }
      else if (/[/\-. ]/.test(c) && i < 2 && o[i]) i++;
    }
    return o.slice(0, i + 1).join('/');
  }
  const ngayCo = d => { const t = new Date(Date.UTC(2000, 0, 1)); t.setUTCFullYear(d.nam, d.thang - 1, d.ngay); return t.getUTCFullYear() === d.nam && t.getUTCMonth() === d.thang - 1 && t.getUTCDate() === d.ngay; };
  /** Chuỗi báo lỗi cho khách, rỗng là hợp lệ. */
  function loiNgay(d, chuoi, homNay = new Date()) {
    const so = String(chuoi || '').replace(/\D/g, '').length;
    if (!so && !d) return 'Cho thầy Sao biết ngày sinh dương lịch, ví dụ 18/09/1996.';
    if (!d && /^\s*\d{1,2}\s*[/\-. ]\s*\d{1,2}\s*[/\-. ]\s*\d{2,3}\s*$/.test(chuoi)) return 'Gõ năm sinh đủ bốn chữ số, ví dụ 1996.';
    if (!d) return 'Gõ ngày/tháng/năm cho đủ, ví dụ 05/03/1996.';
    if (!ngayCo(d)) return 'Ngày này không có trong lịch, bạn xem lại giúp nhé.';
    if (new Date(d.nam, d.thang - 1, d.ngay) > homNay) return 'Ngày sinh đang ở tương lai, bạn xem lại giúp nhé.';
    if (d.nam < 1912) return 'Thầy Sao chỉ tính được từ năm 1912 trở lại đây. Trước đó đồng hồ mỗi nơi chạy một kiểu.';
    return '';
  }
  /** 8:30, 8h30, 8 giờ 30, 0830, 8g kém thì không nhận; 8 giờ tối, 2h chiều thì cộng 12. */
  // Người Việt gõ giờ đủ kiểu: 8:30, 8h30, 8 giờ rưỡi tối, tối 8h, 9 giờ kém 10, 2h khuya, 8:30 CH, có dấu hay không dấu đều nhận
  function docGio(s) {
    s = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\b([ap])\.?m\b\.?/g, '$1m').trim().replace(/\s+/g, ' ').replace(/^(?:khoang|chung|tam|luc) (?:luc )?/, ''); if (!s) return null;
    if (/^(luc )?(nua dem|giua dem)$/.test(s)) return { gio: 0, phut: 0 };
    const BUOI = '(?:buoi )?(rang sang|sang som|sang|trua|chieu toi|chieu|toi|dem|khuya|am|pm|sa|ch)', o = s.match(new RegExp(BUOI + '$')) || s.match(new RegExp('^' + BUOI + ' ')); let buoi = o && o[1];
    if (o) s = (o.index ? s.slice(0, o.index) : s.slice(o[0].length === s.length ? s.length : o[0].length)).trim();
    s = s.replace(/\s*ruoi$/, ' 30'); let kem = 0; const k = s.match(/^(\d{1,2}) ?(?:h|g|gio)? ?kem ?(\d{1,2})(?: ?(?:p|phut))?$/); if (k) { kem = +k[2]; s = k[1]; }
    const m = s.match(/^(\d{1,2})\s*(?::|h|g|gio|\.|,|-| )\s*(\d{1,2})?\s*(?:'|p|phut)?$/) || s.match(/^(\d{1,2})(\d{2})$/) || s.match(/^(\d{1,2})$/); if (!m) return null;
    let gio = +m[1]; const phut = +(m[2] || 0); if (gio > 24 || phut > 59 || kem > 59 || (gio === 24 && phut)) return null;
    if (buoi && gio <= 12) {
      if (/^(chieu|toi|pm|ch)/.test(buoi)) gio = gio === 12 ? (buoi === 'toi' ? 0 : 12) : gio + 12; else if (buoi === 'trua') gio = gio < 6 ? gio + 12 : gio;
      else if (/^(dem|khuya)$/.test(buoi)) gio = gio >= 6 && gio < 12 ? gio + 12 : gio % 12; else if (gio === 12) gio = 0;
    }
    const p = (gio * 60 + phut - kem + 1440) % 1440; return { gio: Math.floor(p / 60), phut: p % 60 };
  }
  // giờ 24 đổi ra lời nói thường, để người gõ 8:30 mà ý là buổi tối nhận ra ngay
  const buoiCua = g => g === 0 ? 'đêm' : g < 11 ? 'sáng' : g < 14 ? 'trưa' : g < 18 ? 'chiều' : g < 22 ? 'tối' : 'đêm';
  const noiGio = ({ gio, phut }) => `${gio > 12 ? gio - 12 : gio} giờ${phut ? ' ' + hai(phut) : ''} ${buoiCua(gio)}`;

  /* ---------- 6. Xem trọn một người ---------- */
  const hai = n => String(n).padStart(2, '0'), SAT = 15, SAT_MOC = 10;      // phút: gần mốc đổi cung chừng này thì nói là sát
  /**
   * Trả về:
   *   coGio, coNoi, lech, vung          giờ đồng hồ đang dùng
   *   cacLech: [{ lech, vung }]         các cách hiểu có thể có
   *   canHoi: true                      khi các cách ấy cho kết quả khác nhau: hỏi miền hoặc vùng rồi gọi lại với chonLech
   *   matTroi, matTrang: {
   *     kinhDo, cung, do                do: đã đi được bao nhiêu độ trong cung. Thiếu giờ sinh thì đây là lúc 12 giờ trưa
   *     dau, cuoi                       kinh độ lúc 0 giờ và 24 giờ, chỉ có khi thiếu giờ sinh
   *     hai: { truoc, sau, luc }        thiếu giờ sinh và trong ngày có đổi cung: số hai cung, luc là giờ đồng hồ 'HH:MM'
   *     sat: { cung, phut, luc } }      có giờ sinh mà cách mốc đổi cung dưới 15 phút: cung là cung bên kia mốc
   *   cungMoc: null | { kinhDo, cung, do, sat }       cần đủ giờ và nơi
   *   trang: { goc, lon, pha, haiPha }  goc: trăng đi trước mặt trời bao nhiêu độ; lon: đang lớn dần; pha 0..7; haiPha: pha lúc 0 giờ và 24 giờ nếu khác nhau
   *   caoTroi: null | độ                mặt trời cao hay thấp hơn chân trời
   *   chom                              chòm sao thật đang nằm sau mặt trời
   */
  function xem(o) {
    const g = o.gio || null, noi = o.noi || null, rieng = noi && typeof noi.lech === 'number', mien = (noi && noi.mien) || o.mien || null;
    const goc = Date.UTC(2000, 0, 1) + (new Date(Date.UTC(2000, 0, 1)).setUTCFullYear(o.nam, o.thang - 1, o.ngay) - Date.UTC(2000, 0, 1));
    const muon = !NOI.includes(noi) || TIEP_QUAN_MUON.includes(noi.ten), ds = rieng ? [{ lech: noi.lech }] : cacLech({ ...o, ...(g || { gio: 12, phut: 0 }) }, mien, muon);   // khách tự gõ toạ độ thì không chắc, cứ hỏi
    const mot = l => {
      const ut = ph => goc + ph * PHUT - l.lech * 60 * PHUT, luc = ms => { const p = Math.round((ms + l.lech * 60 * PHUT - goc) / PHUT); return p >= 1440 ? '24:00' : hai(Math.floor(p / 60)) + ':' + hai(p % 60); };
      const phut = g ? g.gio * 60 + g.phut : 720, ms = ut(phut);
      const vi = f => {
        const kinhDo = f(ms), r = { kinhDo, cung: cungCua(kinhDo), do: mod(kinhDo) % 30, hai: null, sat: null };
        if (!g) { const a = ut(0), b = ut(1440), m = timDoiCung(f, a, b); r.dau = f(a); r.cuoi = f(b); if (m) r.hai = { truoc: cungCua(r.dau), sau: cungCua(r.cuoi), luc: luc(m), ms: m }; }
        else r.sat = ganMoc(f, ms, SAT, luc);
        return r;
      };
      const kq = { matTroi: vi(kinhDoMatTroi), matTrang: vi(kinhDoMatTrang), cungMoc: null, caoTroi: null };
      if (g && noi) { const f = x => kinhDoCungMoc(x, noi.vi, noi.kinh), k = f(ms); kq.cungMoc = { kinhDo: k, cung: cungCua(k), do: mod(k) % 30, hai: null, sat: ganMoc(f, ms, SAT_MOC, luc) }; kq.caoTroi = caoMatTroi(ms, noi.vi, noi.kinh); }
      const goc_ = x => mod(kinhDoMatTrang(x) - kinhDoMatTroi(x)), q = goc_(ms), p0 = Math.floor(goc_(ut(0)) / 45), p1 = Math.floor(goc_(ut(1440)) / 45);
      kq.trang = { goc: q, lon: q < 180, pha: Math.floor(q / 45), haiPha: !g && p0 !== p1 ? [p0, p1] : null };
      kq.chom = chomSao(kq.matTroi.kinhDo, o.nam); kq.ms = ms; return kq;
    };
    const chon = ds.find(l => l.lech === o.chonLech) || ds[0], kq = mot(chon);
    // hai cách hiểu giờ có ra cùng một kết quả không: chỉ khác nhau mới phải hỏi khách
    const van = k => [k.matTroi, k.matTrang].map(v => v.hai ? v.hai.truoc + '>' + v.hai.sau + '@' + v.hai.luc : v.cung).concat(k.cungMoc ? k.cungMoc.cung : '').join('|');
    const canHoi = ds.length > 1 && (new Set(ds.map(l => van(mot(l)))).size > 1);
    return { ngay: o.ngay, thang: o.thang, nam: o.nam, gio: g, noi, coGio: !!g, coNoi: !!noi, lech: chon.lech, vung: chon.vung || null, cacLech: ds, canHoi, ...kq };
  }
  // cách mốc đổi cung gần nhất dưới n phút thì trả về cung bên kia mốc
  function ganMoc(f, ms, n, luc) {
    const c = cungCua(f(ms)), a = timDoiCung(f, ms - n * PHUT, ms), b = timDoiCung(f, ms, ms + n * PHUT), m = a && (!b || ms - a < b - ms) ? a : b; if (!m) return null;
    return { cung: m === a ? (c + 11) % 12 : (c + 1) % 12, phut: Math.max(1, Math.round(Math.abs(m - ms) / PHUT)), luc: luc(m) };
  }

  return { kinhDoMatTroi, kinhDoMatTrang, kinhDoCungMoc, caoMatTroi, cungCua, timDoiCung, cacLech, NOI, cacChom, chomSao, docNgay, dinhDangNgay, loiNgay, docGio, noiGio, buoiCua, xem, mod };
});
