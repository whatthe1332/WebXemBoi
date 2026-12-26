/* Bộ tính Thần số học dùng chung cho mọi mẫu thiết kế.
 *
 * Quy ước (hệ Pythagoras, theo cách phổ biến ở Việt Nam, số chủ đạo từ 2 đến 11 và 22):
 *  - Số chủ đạo : cộng mọi chữ số của ngày/tháng/năm sinh, rút gọn tới khi còn 2..11 hoặc 22.
 *  - Sứ mệnh    : cộng giá trị mọi chữ cái trong họ tên (bỏ dấu, Đ tính như D), giữ 11 và 22.
 *  - Linh hồn   : chỉ cộng nguyên âm A E I O U; Y là nguyên âm khi không đứng cạnh nguyên âm khác.
 *  - Nhân cách  : chỉ cộng phụ âm.
 *  - Thái độ    : ngày sinh + tháng sinh, rút về 1..9.
 *  - Năm cá nhân: ngày sinh + tháng sinh + năm hiện tại, rút về 1..9.
 *  - Bốn đỉnh cao: tuổi đỉnh đầu = 36 trừ số chủ đạo (22 tính là 4), mỗi đỉnh cách nhau 9 năm;
 *                  đỉnh 3 và 4 giữ lại 10 và 11.
 *
 * Dùng:  const kq = ThanSo.tinh({ hoTen: 'Nguyễn Minh Anh', ngaySinh: '18/09/1996' });
 *        if (!kq.ok) hienLoi(kq.loi)   // kq.loi = { hoTen?: '...', ngaySinh?: '...' }
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ThanSo = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  const CON_SO = {
    1: {
      ten: 'Người khởi xướng', tuKhoa: ['Độc lập', 'Quyết đoán', 'Tiên phong'],
      tomTat: 'Bạn thích tự mở đường hơn là đi theo lối có sẵn.',
      moTa: 'Số 1 mang năng lượng của sự bắt đầu. Bạn muốn tự đứng trên đôi chân mình, có chính kiến rõ và dám là người lên tiếng đầu tiên.',
      diemManh: ['Tự chủ cao', 'Ra quyết định nhanh', 'Không ngại thử điều mới'],
      thuThach: ['Dễ ôm việc một mình', 'Khó nhận mình sai'],
      loiKhuyen: 'Hãy thử nhờ giúp đỡ sớm hơn một chút. Đi trước không có nghĩa là đi một mình.'
    },
    2: {
      ten: 'Người hòa giải', tuKhoa: ['Nhạy cảm', 'Hợp tác', 'Tinh tế'],
      tomTat: 'Bạn cảm được điều người khác chưa kịp nói ra.',
      moTa: 'Số 2 sống bằng trực giác và sự kết nối. Bạn làm tốt nhất khi được đồng hành cùng người mình tin, và thường là chất keo giữ một tập thể lại với nhau.',
      diemManh: ['Lắng nghe sâu', 'Khéo dung hòa', 'Trung thành'],
      thuThach: ['Hay chiều ý người khác', 'Ngại xung đột'],
      loiKhuyen: 'Mỗi ngày nói ra một điều bạn thật sự muốn, dù rất nhỏ.'
    },
    3: {
      ten: 'Người truyền cảm hứng', tuKhoa: ['Sáng tạo', 'Hài hước', 'Biểu đạt'],
      tomTat: 'Có bạn góp chuyện là cả phòng rôm rả hẳn lên.',
      moTa: 'Số 3 có đầu óc nhanh và khiếu biểu đạt. Bạn nhìn ra góc thú vị trong chuyện bình thường và dễ kéo người khác vào niềm vui của mình.',
      diemManh: ['Ăn nói duyên', 'Giàu ý tưởng', 'Lạc quan'],
      thuThach: ['Cả thèm chóng chán', 'Đôi khi phê phán gay gắt'],
      loiKhuyen: 'Chọn một ý tưởng và theo nó tới cùng, trước khi mở ý tưởng tiếp theo.'
    },
    4: {
      ten: 'Người xây nền', tuKhoa: ['Thực tế', 'Kỷ luật', 'Bền bỉ'],
      tomTat: 'Bạn biến lời hứa thành việc đã xong.',
      moTa: 'Số 4 tin vào những gì chạm được: kế hoạch, quy trình, kết quả. Khi mọi thứ rối, người ta tìm tới bạn vì bạn biết bắt đầu từ đâu.',
      diemManh: ['Đáng tin', 'Làm việc có hệ thống', 'Khéo tay'],
      thuThach: ['Dễ cứng nhắc', 'Quên nghỉ ngơi'],
      loiKhuyen: 'Chừa một khoảng trống trong lịch tuần này và đừng lấp nó.'
    },
    5: {
      ten: 'Người tự do', tuKhoa: ['Phóng khoáng', 'Trải nghiệm', 'Cảm xúc'],
      tomTat: 'Bạn học bằng cách bước ra ngoài và tự mình trải nghiệm.',
      moTa: 'Số 5 cần không gian. Bạn giàu cảm xúc, tò mò và héo đi rất nhanh trong khuôn khổ chật hẹp. Có đổi thay, bạn mới thấy mình tràn sức sống.',
      diemManh: ['Thích nghi nhanh', 'Dũng cảm', 'Giàu cảm hứng nghệ thuật'],
      thuThach: ['Khó cam kết lâu dài', 'Quyết định theo cảm xúc'],
      loiKhuyen: 'Giữ một thói quen nhỏ cố định, nó là cái neo để bạn đi xa hơn.'
    },
    6: {
      ten: 'Người chăm sóc', tuKhoa: ['Yêu thương', 'Trách nhiệm', 'Thẩm mỹ'],
      tomTat: 'Bạn biến một chỗ ở thành một mái nhà.',
      moTa: 'Số 6 đặt gia đình và người thân ở trung tâm. Bạn có mắt thẩm mỹ, có lòng bao dung và hay nhận phần nặng về mình.',
      diemManh: ['Tận tâm', 'Sáng tạo trong đời thường', 'Công bằng'],
      thuThach: ['Lo lắng quá mức', 'Dễ tủi thân khi không ai ghi nhận'],
      loiKhuyen: 'Chăm mình bằng đúng sự dịu dàng bạn vẫn dành cho người khác.'
    },
    7: {
      ten: 'Người tìm chân lý', tuKhoa: ['Chiêm nghiệm', 'Độc lập', 'Sâu sắc'],
      tomTat: 'Bạn chỉ tin điều đã tự mình đi qua.',
      moTa: 'Số 7 học từ trải nghiệm thật, kể cả những lần vấp. Bạn cần thời gian một mình để nghĩ, và những gì bạn rút ra thường rất đáng nghe.',
      diemManh: ['Phân tích sâu', 'Tự học giỏi', 'Điềm tĩnh'],
      thuThach: ['Khép mình', 'Bỏ ngoài tai lời khuyên tốt'],
      loiKhuyen: 'Kể cho một người tin cậy nghe điều bạn vừa học được từ lần vấp gần nhất.'
    },
    8: {
      ten: 'Người điều hành', tuKhoa: ['Độc lập', 'Bản lĩnh', 'Hiệu quả'],
      tomTat: 'Bạn nhìn thấy đường đi tới kết quả trước người khác.',
      moTa: 'Số 8 mạnh mẽ và tự chủ, có khiếu tổ chức và quản lý nguồn lực. Bên trong vẻ cứng cỏi là một người rất giàu tình cảm mà ít khi nói ra.',
      diemManh: ['Tầm nhìn kinh doanh', 'Quyết đoán', 'Chịu áp lực tốt'],
      thuThach: ['Khó bộc lộ cảm xúc', 'Dễ thành áp đặt'],
      loiKhuyen: 'Nói lời cảm ơn thành tiếng. Người bên cạnh cần nghe hơn bạn nghĩ.'
    },
    9: {
      ten: 'Người vì cộng đồng', tuKhoa: ['Lý tưởng', 'Rộng lượng', 'Trách nhiệm'],
      tomTat: 'Bạn nghĩ tới việc chung trước phần của mình.',
      moTa: 'Số 9 sống có hoài bão và lòng trắc ẩn. Bạn dễ được tin tưởng giao việc lớn vì mọi người thấy bạn không chỉ làm cho riêng mình.',
      diemManh: ['Bao dung', 'Có lý tưởng', 'Nhớ lâu và hiểu rộng'],
      thuThach: ['Kỳ vọng quá cao', 'Khó buông điều đã cũ'],
      loiKhuyen: 'Chọn một việc tử tế vừa sức và làm đều, thay vì chờ dịp làm việc thật lớn.'
    },
    10: {
      ten: 'Người linh hoạt', tuKhoa: ['Vui tươi', 'Thích ứng', 'Can đảm'],
      tomTat: 'Bạn rơi xuống đâu cũng đứng được bằng hai chân.',
      moTa: 'Số 10 dễ mến, nhanh nhẹn và thích nghi giỏi bậc nhất. Bạn mang sự nhẹ nhõm tới nơi căng thẳng và ít khi để thất bại níu mình lâu.',
      diemManh: ['Hòa nhập nhanh', 'Lạc quan', 'Gu thẩm mỹ tốt'],
      thuThach: ['Dễ hời hợt', 'Thiếu định hướng dài hạn'],
      loiKhuyen: 'Viết ra một điều bạn muốn còn giữ được sau mười năm nữa.'
    },
    11: {
      ten: 'Người trực giác', tuKhoa: ['Tâm linh', 'Nhạy bén', 'Thấu cảm'],
      tomTat: 'Bạn biết trước khi kịp giải thích vì sao mình biết.',
      moTa: 'Số 11 có trực giác mạnh và đời sống nội tâm sâu. Khi sống đúng với giá trị của mình, bạn trở thành nguồn cảm hứng lặng lẽ cho người xung quanh.',
      diemManh: ['Trực giác tốt', 'Tinh tế', 'Chính trực'],
      thuThach: ['Dễ quá tải cảm xúc', 'Lý tưởng hóa mọi thứ'],
      loiKhuyen: 'Dành mười phút yên lặng trước khi trả lời điều quan trọng.'
    },
    22: {
      ten: 'Người kiến tạo lớn', tuKhoa: ['Tầm nhìn', 'Thực thi', 'Trọng trách'],
      tomTat: 'Bạn mơ rất xa và biết cách đặt viên gạch đầu tiên.',
      moTa: 'Số 22 ghép trực giác của 11 với đôi tay của 4. Đây là con số ít gặp, mang tiềm năng dựng nên những điều có ích cho nhiều người và cũng đi kèm áp lực lớn.',
      diemManh: ['Tầm nhìn xa', 'Tổ chức giỏi', 'Bền chí'],
      thuThach: ['Tự gây áp lực', 'Dễ xa cách'],
      loiKhuyen: 'Chia ước mơ lớn thành việc của tuần này. Chỉ tuần này thôi.'
    }
  };

  const NAM_CA_NHAN = {
    1: { ten: 'Gieo hạt', y: 'Bắt đầu chu kỳ mới, hợp để khởi sự và chọn hướng đi.' },
    2: { ten: 'Kết nối', y: 'Chậm lại, chăm các mối quan hệ và chờ điều vừa gieo nảy mầm.' },
    3: { ten: 'Nở hoa', y: 'Biểu đạt, học hỏi và gặp gỡ nhiều người mới.' },
    4: { ten: 'Xây nền', y: 'Sắp xếp lại công việc, sức khỏe và tài chính cho vững.' },
    5: { ten: 'Chuyển động', y: 'Nhiều đổi thay, hợp để dịch chuyển và thử điều lạ.' },
    6: { ten: 'Tổ ấm', y: 'Gia đình, trách nhiệm và những cam kết lâu dài.' },
    7: { ten: 'Lắng lại', y: 'Nhìn vào bên trong, học sâu và buông bớt.' },
    8: { ten: 'Thu hoạch', y: 'Hợp để gặt hái những gì đã gây dựng, nhất là trong công việc và tiền bạc.' },
    9: { ten: 'Khép lại', y: 'Hoàn tất, dọn dẹp và chuẩn bị cho vòng chín năm mới.' }
  };

  // Bốn chỉ số phụ: tên hiển thị + câu giải thích ngắn.
  const CHI_SO = {
    suMenh: { ten: 'Sứ mệnh', y: 'Việc bạn hướng tới trong đời, tính từ cả họ tên.' },
    linhHon: { ten: 'Linh hồn', y: 'Điều bạn khao khát bên trong, tính từ các nguyên âm.' },
    nhanCach: { ten: 'Nhân cách', y: 'Ấn tượng bạn để lại, tính từ các phụ âm.' },
    thaiDo: { ten: 'Thái độ', y: 'Phản ứng đầu tiên của bạn, tính từ ngày và tháng sinh.' }
  };

  // Tám mũi tên trên biểu đồ ngày sinh 3x3.
  const MUI_TEN = [
    { so: [1, 2, 3], ten: 'Kế hoạch', y: 'Bạn thích sắp xếp trước khi bắt tay vào làm.' },
    { so: [4, 5, 6], ten: 'Ý chí', y: 'Đã muốn làm gì thì bạn theo tới nơi tới chốn.' },
    { so: [7, 8, 9], ten: 'Hành động', y: 'Bạn khó ngồi yên, nghĩ xong là muốn làm ngay.' },
    { so: [1, 4, 7], ten: 'Thực tế', y: 'Bạn tin vào thứ chạm được, thường khéo tay.' },
    { so: [2, 5, 8], ten: 'Cân bằng cảm xúc', y: 'Bạn hiểu lòng mình nên dễ thông cảm với người khác.' },
    { so: [3, 6, 9], ten: 'Trí tuệ', y: 'Bạn nhớ tốt, thích phân tích cho ra lẽ.' },
    { so: [1, 5, 9], ten: 'Quyết tâm', y: 'Gặp trở ngại bạn thường bền hơn chứ không bỏ.' },
    { so: [3, 5, 7], ten: 'Tâm linh', y: 'Bạn có niềm tin riêng và giữ nó khá bền.' }
  ];

  // Thứ tự đọc biểu đồ từ trên xuống, trái sang phải.
  const O_BIEU_DO = [3, 6, 9, 2, 5, 8, 1, 4, 7];

  const tongChuSo = n => String(n).split('').reduce((t, c) => t + Number(c), 0);
  function rutGon(n, giu) {
    const buoc = [n];
    while (n > 9 && !giu.includes(n)) { n = tongChuSo(n); buoc.push(n); }
    return { so: n, buoc };
  }

  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const giaTri = c => ((c.charCodeAt(0) - 65) % 9) + 1;
  function laNguyenAm(tu, i) {
    if ('AEIOU'.includes(tu[i])) return true;
    if (tu[i] !== 'Y') return false;
    const canh = (tu[i - 1] || '') + (tu[i + 1] || '');
    return !/[AEIOU]/.test(canh);
  }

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
    const soChu = String(chuoi || '').replace(/\D/g, '').length;
    if (!d && soChu > 0 && soChu < 8) return 'Gõ đủ 8 số, ngày hoặc tháng có một chữ số thì thêm số 0 phía trước, ví dụ 05/03/1996.';
    if (!d) return 'Nhập ngày sinh theo dạng ngày/tháng/năm, ví dụ 18/09/1996.';
    const t = new Date(d.nam, d.thang - 1, d.ngay);
    if (d.nam < 1900) return 'Năm sinh cần từ 1900 trở đi.';
    if (t.getFullYear() !== d.nam || t.getMonth() !== d.thang - 1 || t.getDate() !== d.ngay)
      return 'Ngày này không có trong lịch, bạn xem lại giúp nhé.';
    if (t > homNay) return 'Ngày sinh đang ở tương lai, bạn xem lại giúp nhé.';
    return '';
  }

  function tinh({ hoTen, ngaySinh, homNay }) {
    homNay = homNay || new Date();
    const ten = String(hoTen || '').trim().replace(/\s+/g, ' ').normalize('NFC');
    const cacTu = boDau(ten).toUpperCase().split(' ').map(t => t.replace(/[^A-Z]/g, '')).filter(Boolean);
    const d = typeof ngaySinh === 'object' && ngaySinh ? ngaySinh : docNgay(ngaySinh);
    const loi = {};
    if (!cacTu.length) loi.hoTen = 'Nhập họ và tên trên giấy khai sinh.';
    const loiNgay = kiemNgay(d, homNay, typeof ngaySinh === 'string' ? ngaySinh : '');
    if (loiNgay) loi.ngaySinh = loiNgay;
    if (Object.keys(loi).length) return { ok: false, loi };

    // Họ tên
    const chuCai = [];
    cacTu.forEach((tu, iTu) => tu.split('').forEach((c, i) =>
      chuCai.push({ chu: c, so: giaTri(c), nguyenAm: laNguyenAm(tu, i), tu: iTu })));
    const cong = loc => chuCai.filter(loc).reduce((t, c) => t + c.so, 0);
    const suMenh = rutGon(cong(() => true), [11, 22]);
    const linhHon = rutGon(cong(c => c.nguyenAm), [11, 22]);
    const nhanCach = rutGon(cong(c => !c.nguyenAm), [11, 22]);

    // Ngày sinh
    const p2 = n => String(n).padStart(2, '0');
    const chuSo = (p2(d.ngay) + p2(d.thang) + d.nam).split('').map(Number);
    const tong = chuSo.reduce((a, b) => a + b, 0);
    const cd = rutGon(tong, [10, 11, 22]);
    const thaiDo = rutGon(d.ngay + d.thang, []);
    const namCN = rutGon(tongChuSo(d.ngay) + tongChuSo(d.thang) + tongChuSo(homNay.getFullYear()), []);

    // Biểu đồ ngày sinh
    const dem = {};
    for (let i = 1; i <= 9; i++) dem[i] = chuSo.filter(x => x === i).length;
    const muiTen = MUI_TEN.filter(m => m.so.every(s => dem[s] > 0));
    const muiTenTrong = MUI_TEN.filter(m => m.so.every(s => dem[s] === 0));

    // Bốn đỉnh cao
    const mot = n => rutGon(n, []).so;
    const T = mot(d.thang), N = mot(d.ngay), Y = mot(tongChuSo(d.nam));
    const giu = [10, 11];
    const d1 = mot(T + N), d2 = mot(N + Y), d3 = rutGon(d1 + d2, giu).so, d4 = rutGon(T + Y, giu).so;
    const tuoiDau = 36 - (cd.so === 22 ? 4 : cd.so);
    const dinhCao = [d1, d2, d3, d4].map((so, i) => ({
      so, tuoi: tuoiDau + 9 * i, nam: d.nam + tuoiDau + 9 * i, ten: CON_SO[so].ten
    }));

    let tuoi = homNay.getFullYear() - d.nam;
    if (homNay < new Date(homNay.getFullYear(), d.thang - 1, d.ngay)) tuoi--;

    return {
      ok: true,
      hoTen: ten, ngay: d.ngay, thang: d.thang, nam: d.nam, tuoi,
      ngaySinhChu: `${p2(d.ngay)}/${p2(d.thang)}/${d.nam}`,
      chuDao: {
        so: cd.so, buoc: cd.buoc, hienThi: cd.so === 22 ? '22/4' : String(cd.so),
        phepTinh: chuSo.join(' + ') + ' = ' + cd.buoc.map((n, i) => i === 0 ? n
          : `${String(cd.buoc[i - 1]).split('').join(' + ')} = ${n}`).join(', rồi '),
        ...CON_SO[cd.so]
      },
      suMenh: { so: suMenh.so, buoc: suMenh.buoc, ...CON_SO[suMenh.so] },
      linhHon: linhHon.so ? { so: linhHon.so, buoc: linhHon.buoc, ...CON_SO[linhHon.so] } : null,
      nhanCach: nhanCach.so ? { so: nhanCach.so, buoc: nhanCach.buoc, ...CON_SO[nhanCach.so] } : null,
      thaiDo: { so: thaiDo.so, buoc: thaiDo.buoc, ...CON_SO[thaiDo.so] },
      namCaNhan: { so: namCN.so, nam: homNay.getFullYear(), ...NAM_CA_NHAN[namCN.so] },
      chuCai, chuSo, bieuDo: dem, muiTen, muiTenTrong, dinhCao
    };
  }

  // Người mẫu cho nút "Xem thử với tên mẫu": sáu chỉ số đều khác nhau, có ba mũi tên.
  const NGUOI_MAU = { hoTen: 'Lê Hoàng Nam', ngaySinh: '25/03/1996' };

  return {
    NGUOI_MAU, tinh, docNgay, dinhDangNgay, boDau, CON_SO, NAM_CA_NHAN, CHI_SO, MUI_TEN, O_BIEU_DO,
    DANH_SACH_CHU_DAO: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 22]
  };
});
