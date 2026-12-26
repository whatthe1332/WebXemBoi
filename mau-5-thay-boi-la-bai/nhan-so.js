/* Bộ tính cho bản ghép, theo hệ Pythagoras mà David A. Phillips hệ thống lại
 * và Lê Đỗ Quỳnh Hương giảng trong chuỗi "Thay đổi cuộc sống với Nhân số học".
 * Tệp này chỉ có phép tính. Lời văn nằm ở noi-dung.js (window.NoiDung), nạp trước tệp này.
 *
 *  - Số chủ đạo    : cộng mọi chữ số của ngày sinh dương lịch, rút về 2..11; tổng đúng 22 thì giữ, ghi là 22/4.
 *  - Con số ngày sinh: chỉ lấy ngày trong tháng, 1..11 và 22/4.
 *  - Tâm hồn       : cộng nguyên âm A E I O U Y của tên thường gọi. Trong tên Việt, Y luôn là nguyên âm.
 *  - Thể hiện      : cộng phụ âm của tên thường gọi.
 *  - Tên hoàn chỉnh: Tâm hồn + Thể hiện, cả hai lấy số ĐÃ rút gọn. Ba chỉ số của tên chạy 1..11 và 22/4.
 *  - Năm cá nhân   : ngày + tháng sinh + năm dương lịch đang xem, rút về 1..9. Tác động khép lại sớm hơn cuối năm:
 *                    năm 7 hết tháng 7; năm 2, 5, 8 hết tháng 8; năm 3, 6, 9 hết tháng 9; năm 1, 4 hết tháng 10.
 *  - Bốn đỉnh cao  : tuổi đỉnh đầu = 36 trừ số chủ đạo (22/4 tính là 4), mỗi đỉnh cách 9 năm.
 *                    Đỉnh 1 = tháng + ngày, đỉnh 2 = ngày + năm (rút về 1..9);
 *                    đỉnh 3 = đỉnh 1 + đỉnh 2, đỉnh 4 = tháng + năm (giữ 10 và 11).
 *  - Tuổi tính theo hiệu hai năm dương lịch, nên năm chạm đỉnh luôn là năm cá nhân số 9.
 *
 * Dùng:  const kq = ThanSo.tinh({ hoTen: 'Hoàng Nam', ngaySinh: '25/03/1996' });
 *        if (!kq.ok) hienLoi(kq.loi)   // kq.loi = { hoTen?: '...', ngaySinh?: '...' }
 */
(function (root, factory) {
  const nd = typeof module === 'object' && module.exports ? require('./noi-dung.js') : root.NoiDung;
  const api = factory(nd);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ThanSo = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';

  // Tám đường trên biểu đồ 3x3. Đường 1-2-3 không bao giờ trống vì năm sinh luôn có số 1 hoặc số 2.
  const DUONG = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 4, 7], [2, 5, 8], [3, 6, 9], [1, 5, 9], [3, 5, 7]];
  const O_BIEU_DO = [3, 6, 9, 2, 5, 8, 1, 4, 7];              // đọc từ trên xuống, trái sang phải
  const KE_GOC = { 1: [2, 4, 5], 3: [2, 5, 6], 7: [4, 5, 8], 9: [5, 6, 8] };
  const TRUC = { 1: 'theChat', 4: 'theChat', 7: 'theChat', 10: 'theChat', 22: 'theChat', 2: 'tinhThan', 5: 'tinhThan', 8: 'tinhThan', 11: 'tinhThan', 3: 'triNao', 6: 'triNao', 9: 'triNao' };
  const HET_THANG = { 7: 7, 2: 8, 5: 8, 8: 8, 3: 9, 6: 9, 9: 9, 1: 10, 4: 10 };
  const VUA = n => n < 3 ? 2 : 1;                             // mức vừa của mỗi số khi gộp cả tên: số 1 và số 2 hai lần, các số khác một lần
  // Số có thể bồi đắp bằng việc làm. Số 7 thì không cần cố thêm (gắn với mất mát); số 1 xét riêng ở chonSoBu.
  const BU_DUOC = [5, 9, 3, 6, 4, 2, 8];

  const tongChuSo = n => String(n).split('').reduce((t, c) => t + Number(c), 0);
  /** Rút gọn tới khi không quá `tran`; `giu` là các số dừng lại dù lớn hơn. Trả cả các bước. */
  function rutGon(n, tran, giu = []) {
    const buoc = [n];
    while (n > tran && !giu.includes(n)) { n = tongChuSo(n); buoc.push(n); }
    return { so: n, buoc };
  }
  const mot = n => rutGon(n, 9).so;
  const hien = so => so === 22 ? '22/4' : String(so);

  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const giaTri = c => ((c.charCodeAt(0) - 65) % 9) + 1;

  /** '18/09/1996', '18-9-1996', '18.09.1996', '18091996' hoặc '1996-09-18' -> {ngay,thang,nam} | null */
  function docNgay(s) {
    s = String(s || '').trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return { ngay: +m[3], thang: +m[2], nam: +m[1] };
    m = s.match(/^(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})\s*[\/\-. ]\s*(\d{4})$/) || s.match(/^(\d{2})(\d{2})(\d{4})$/);
    return m ? { ngay: +m[1], thang: +m[2], nam: +m[3] } : null;
  }

  /** Tự chèn dấu "/" khi gõ: gắn vào sự kiện input của ô ngày sinh.
   *  Nhận cả 18091996, 18/9/1996, 1-9-1996 và ngày dán dạng 1996-09-18. */
  function dinhDangNgay(s) {
    s = String(s || '').trimStart(); // giữ dấu cách cuối: gõ "1 9 1996" cũng được
    const iso = s.trim().match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
    if (iso) return [iso[3].padStart(2, '0'), iso[2].padStart(2, '0'), iso[1]].join('/');
    const o = ['', '', '']; // ngày, tháng, năm
    let i = 0;
    for (const c of s) {
      if (/\d/.test(c)) {
        if (i < 2 && o[i].length === 2) i++;
        if (i === 2 && o[2].length === 4) break;
        o[i] += c;
      } else if (/[\/\-. ]/.test(c) && i < 2 && o[i]) i++; // người dùng tự gõ dấu ngăn
    }
    return o.slice(0, i + 1).join('/');
  }

  function kiemNgay(d, homNay, chuoi) {
    const soChu = String(chuoi || '').replace(/\D/g, '').length, ngan = String(chuoi || '').match(/^\s*(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})\s*[\/\-. ]\s*(?:\d{2}|[12]\d{2})\s*$/);
    if (!d && ngan && ngan[1] <= 31 && ngan[2] <= 12) return 'Gõ năm sinh đủ bốn chữ số, ví dụ 1996.';   // 18/9/96; còn 1/9/1996 gõ liền thành 19/19/96 thì thiếu số 0
    if (!d && soChu > 0 && soChu < 8) return 'Gõ đủ 8 số, ngày hoặc tháng có một chữ số thì thêm số 0 phía trước, ví dụ 05/03/1996.';
    if (!d) return 'Nhập ngày sinh theo dạng ngày/tháng/năm, ví dụ 18/09/1996.';
    const t = new Date(d.nam, d.thang - 1, d.ngay);
    if (d.nam < 1900) return 'Năm sinh cần từ 1900 trở đi.';
    if (t.getFullYear() !== d.nam || t.getMonth() !== d.thang - 1 || t.getDate() !== d.ngay)
      return 'Ngày này không có trong lịch, bạn xem lại giúp nhé.';
    if (t > homNay) return 'Ngày sinh đang ở tương lai, bạn xem lại giúp nhé.';
    return '';
  }

  const timDuong = (dem, dat) => DUONG.map((so, i) => i).filter(i => DUONG[i].every(s => dat ? dem[s] > 0 : !dem[s]));

  /** Chọn một số còn thiếu đáng bồi đắp nhất. Cả ngày sinh lẫn tên đều không có số 1 thì điền số 1 trước; còn lại thì phá nhiều mũi tên trống nhất, rồi mới tới tạo thêm mũi tên có. */
  function chonSoBu(dem) {
    const trong = timDuong(dem, false), co = timDuong(dem, true);
    let tot = null;
    (dem[1] ? BU_DUOC.filter(n => !dem[n]) : [1]).forEach(n => {
      const sau = { ...dem, [n]: 1 };
      const pha = trong.filter(i => DUONG[i].includes(n)), them = timDuong(sau, true).filter(i => !co.includes(i));
      const diem = pha.length * 10 + them.length;
      if ((diem || n === 1) && (!tot || diem > tot.diem)) tot = { so: n, diem, pha, them };
    });
    return tot && { so: tot.so, pha: tot.pha.map(i => DUONG[i]), them: tot.them.map(i => DUONG[i]) };
  }

  function namCaNhan(ngay, thang, nam) {
    const r = rutGon(tongChuSo(ngay) + tongChuSo(thang) + tongChuSo(nam), 9);
    return { so: r.so, buoc: r.buoc, nam, hetThang: HET_THANG[r.so], soToi: r.so % 9 + 1 };
  }

  function tinh({ hoTen, ngaySinh, homNay }) {
    homNay = homNay || new Date();
    const ten = String(hoTen || '').trim().replace(/\s+/g, ' ').normalize('NFC');
    const cacTu = boDau(ten).toUpperCase().split(' ').map(t => t.replace(/[^A-Z]/g, '')).filter(Boolean);
    const d = typeof ngaySinh === 'object' && ngaySinh ? ngaySinh : docNgay(ngaySinh);
    const loi = {};
    if (!cacTu.length) loi.hoTen = 'Nhập tên mọi người hay gọi bạn.';
    const loiNgay = kiemNgay(d, homNay, typeof ngaySinh === 'string' ? ngaySinh : '');
    if (loiNgay) loi.ngaySinh = loiNgay;
    if (Object.keys(loi).length) return { ok: false, loi };

    // Ngày sinh
    const p2 = n => String(n).padStart(2, '0');
    const chuSo = (p2(d.ngay) + p2(d.thang) + d.nam).split('').map(Number);
    const cd = rutGon(chuSo.reduce((a, b) => a + b, 0), 11, [22]);
    const ns = rutGon(d.ngay, 11, [22]);

    // Tên thường gọi
    const chuCai = [];
    cacTu.forEach((tu, iTu) => tu.split('').forEach(c => chuCai.push({ chu: c, so: giaTri(c), nguyenAm: 'AEIOUY'.includes(c), tu: iTu })));
    const cong = na => { const t = chuCai.filter(c => c.nguyenAm === na).reduce((s, c) => s + c.so, 0); return t ? rutGon(t, 11, [22]) : null; };
    const th = cong(true), bh = cong(false);
    const le = r => !r ? 0 : r.so === 22 ? 4 : r.so;
    const hc = rutGon(le(th) + le(bh), 11, [22]);
    const quanHe = hc.so === cd.so ? 'trung' : TRUC[hc.so] === TRUC[cd.so] ? 'cungTruc' : 'khacTruc';

    // Biểu đồ ngày sinh, và phần tên thường gọi bù được
    const dem = {}, demTen = {}, gop = {};
    for (let i = 1; i <= 9; i++) {
      dem[i] = chuSo.filter(x => x === i).length;
      demTen[i] = chuCai.filter(c => c.so === i).length;
      gop[i] = dem[i] + demTen[i];
    }
    const trong = timDuong(dem, false);
    const loiCua = (i, dat) => ({ so: DUONG[i], ...(dat ? ND.MUI_TEN : ND.MUI_TEN_TRONG)[DUONG[i].join('')] });
    const soBu = chonSoBu(gop);
    // Biểu đồ gộp: tên không thay ngày sinh, chỉ điền chỗ trống hoặc dồn thêm vào chỗ đã có
    const duNgay = timDuong(dem, true), S9 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const tenThem = {
      muiTen: timDuong(gop, true).filter(i => !duNgay.includes(i)).map(i => loiCua(i, true)),
      muiTenRieng: timDuong(demTen, true).map(i => ({ so: DUONG[i] })),
      du: S9.filter(n => demTen[n] && gop[n] > VUA(n)).map(so => ({ so, ngay: dem[so], ten: demTen[so], tong: gop[so], y: ND.BIEU_DO[so][Math.min(gop[so], so === 7 ? 3 : 4)] })),   // lời của bốn số 7 chỉ dành cho ngày sinh
      doi: [1, 2].filter(n => dem[n] === 1 && demTen[n] === 1),   // số 1 và số 2 đẹp nhất khi có đôi
      // hàng 1-2-3 đúng hai-hai-hai thì vẫn đẹp, dày hơn mới gọi là kép
      kep: DUONG.map((so, i) => ({ so, ten: ND.MUI_TEN[so.join('')].ten, y: ND.MUI_TEN_KEP[so.join('')], du: so.every(n => gop[n] > 1) && (i || so.some(n => gop[n] > 2)) })).filter(m => m.du)
    };

    // Bốn đỉnh cao
    const T = mot(d.thang), N = mot(d.ngay), Y = mot(tongChuSo(d.nam));
    const d1 = mot(T + N), d2 = mot(N + Y), d3 = rutGon(d1 + d2, 11).so, d4 = rutGon(T + Y, 11).so;
    const tuoiDau = 36 - (cd.so === 22 ? 4 : cd.so);

    const nam = homNay.getFullYear(), cn = namCaNhan(d.ngay, d.thang, nam);
    const giaoThoi = homNay.getMonth() + 1 > cn.hetThang;

    return {
      ok: true,
      hoTen: ten, ngay: d.ngay, thang: d.thang, nam: d.nam, tuoi: nam - d.nam,
      ngaySinhChu: `${p2(d.ngay)}/${p2(d.thang)}/${d.nam}`,
      chuDao: {
        so: cd.so, buoc: cd.buoc, hienThi: hien(cd.so), truc: TRUC[cd.so],
        phepTinh: chuSo.join(' + ') + ' = ' + cd.buoc.map((n, i) => i === 0 ? n
          : `${String(cd.buoc[i - 1]).split('').join(' + ')} = ${n}`).join(', rồi '),
        ...ND.CHU_DAO[cd.so]
      },
      ngaySinhSo: { so: ns.so, buoc: ns.buoc, hienThi: hien(ns.so), y: ND.NGAY_SINH[ns.so], trungChuDao: ns.so === cd.so },
      tamHon: th && { so: th.so, buoc: th.buoc, hienThi: hien(th.so), y: ND.TAM_HON[th.so] },
      theHien: bh && { so: bh.so, buoc: bh.buoc, hienThi: hien(bh.so), y: ND.THE_HIEN[bh.so] },
      tenHoanChinh: {
        so: hc.so, buoc: hc.buoc, hienThi: hien(hc.so), truc: TRUC[hc.so], quanHe,
        y: quanHe === 'trung' ? ND.TEN_HOAN_CHINH.trung : quanHe === 'cungTruc' ? ND.TEN_HOAN_CHINH.cungTruc : ND.TEN_HOAN_CHINH.khacTruc,
        them: quanHe === 'cungTruc' ? ND.TEN_HOAN_CHINH.cungTrucThem[cd.truc] : null
      },
      chuCai, chuSo, bieuDo: dem, bieuDoTen: demTen,
      trongBieuDo: O_BIEU_DO.slice().sort((a, b) => a - b).map(so => ({ so, lan: dem[so], y: ND.BIEU_DO[so][Math.min(dem[so], 4)] })),
      ocDao: Object.keys(KE_GOC).map(Number).filter(g => dem[g] && KE_GOC[g].every(k => !dem[k])).map(so => ({ so, y: ND.OC_DAO[so], tenNoi: KE_GOC[so].filter(k => demTen[k]) })),
      muiTen: timDuong(dem, true).map(i => loiCua(i, true)),
      muiTenTrong: trong.map(i => ({ ...loiCua(i, false), tenPha: DUONG[i].some(s => demTen[s] > 0) })),
      tenBu: O_BIEU_DO.filter(n => !dem[n] && demTen[n]).sort((a, b) => a - b),
      soBu: soBu && { ...soBu, y: ND.SO_AO[soBu.so], yThem: ND.SO_AO_THEM[soBu.so] },
      bieuDoGop: gop, tenThem,
      soThieu: S9.filter(n => !dem[n]).map(so => ({ so, tenDien: demTen[so] > 0, y: ND.BIEU_DO[so][0], cach: ND.SO_AO[so], cachThem: ND.SO_AO_THEM[so] })),
      giaiDoan: [[0, tuoiDau], [tuoiDau, tuoiDau + 27], [tuoiDau + 27, 0]].map(([tu, den], i) => ({ tu, den, ...ND.GIAI_DOAN[i] })),
      dinhCao: [d1, d2, d3, d4].map((so, i) => ({ so, tuoi: tuoiDau + 9 * i, nam: d.nam + tuoiDau + 9 * i, ...ND.DINH_CAO[so] })),
      namCaNhan: { ...cn, giaoThoi, ...ND.NAM_CA_NHAN[cn.so] }
    };
  }

  // Người mẫu cho nút "Xem thử với tên mẫu": bốn chỉ số đi kèm đều khác nhau, có ba mũi tên.
  const NGUOI_MAU = { hoTen: 'Hoàng Nam', ngaySinh: '25/03/1996' };

  // Bốn con số đi kèm, theo thứ tự bày bài
  const CHI_SO = {
    ngaySinhSo: { ten: 'Ngày sinh', y: 'Lấy từ ngày trong tháng, tô thêm nét cho số chủ đạo.' },
    tamHon: { ten: 'Tâm hồn', y: 'Điều thôi thúc bạn từ bên trong, cộng từ nguyên âm của tên.' },
    theHien: { ten: 'Thể hiện', y: 'Cách bạn bộc lộ ra ngoài, cộng từ phụ âm của tên.' },
    tenHoanChinh: { ten: 'Tên hoàn chỉnh', y: 'Tâm hồn cộng Thể hiện, đem so với số chủ đạo.' }
  };

  return {
    NGUOI_MAU, tinh, namCaNhan, docNgay, dinhDangNgay, boDau, CHI_SO, O_BIEU_DO, DUONG, HET_THANG,
    CON_SO: ND.CHU_DAO, NAM_CA_NHAN: ND.NAM_CA_NHAN,
    DANH_SACH_CHU_DAO: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 22]
  };
});
