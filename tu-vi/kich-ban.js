/* Kịch bản của trang Tử Vi: thầy Đẩu nói gì trong buổi xem, theo thứ tự nào, và danh sách mọi câu cần thu giọng.
 *  - buoiXem(r) trả về buổi xem năm nhịp dựng từ lá số r: từng đoạn, mỗi đoạn vài câu, mỗi câu là một tệp tiếng.
 *  - Phần "Hỏi thầy thêm" do doc.js chọn lời, trang.js bày ra. Phần tử nào đáng nghe thì mang data-doc; tên mục in cho mắt thì không mang.
 *    data-doc để trống là đọc đúng chữ của nó; có giá trị thì đọc giá trị ấy.
 *  - KichBan.tatCa() trả về mọi câu có thể được đọc, không trùng nhau, mỗi phần tử đúng một chuỗi đọc. Thêm câu mang data-doc trên trang thì thêm vào đây.
 *  - Không câu nào chứa ngày, giờ, năm sinh hay tuổi của khách.
 *  Chạy được trong trang (window.KichBan) lẫn trong node. */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports, api = factory(node ? require('./noi-dung.js') : root.NoiDung);
  if (node) module.exports = api; root.KichBan = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';
  const B = ND.BAC, M = B.may, cau = ND.cau, theoBac = (d, b) => d.loi || d.cau ? d : d[b];

  /* Trả về [{ k: tên đoạn, o?: mã ô thầy đang chỉ tay vào, cau: [từng chuỗi đọc], mon: [món lời có nguồn, để in phần lấy từ đâu] }] */
  function buoiXem(r) {
    const c = ND.CHON.chon(r), K = B.menh[c.kieu][c.khoa], ra = [], them = (k, o, ...mon) => ra.push({ k, o, cau: mon.filter(Boolean).flatMap(cau), mon: mon.filter(x => x && x.tu) });
    // 1. mở: nét rõ nhất.  2. Mệnh có gì, phần còn lại của nét ấy, rồi bậc sáng tối của đúng sao này (chỉ khi Mệnh có một sao)
    them('mo', 'menh', M.moDau, K.mo);
    them('canh', 'menh', M[{ don: 'menhDon', doi: 'menhDoi', trong: 'menhTrong' }[c.kieu]][c.khoa], K.canh, c.kieu === 'don' ? K[c.bac] : null);
    if (c.kieu === 'trong') ra[1].mon.push({ ...B.menhTrongVi, loi: M.menhTrong[c.khoa] });
    // 3. một hai ô, rồi ô có Thân
    c.o.forEach((x, i) => them('o', x.o, (i ? x.kieu === 'khac' ? M.sangNguoc : M.sangNua : M.sang)[x.o], theoBac(B.saoO[x.sao.ma][x.o], x.sao.bac), (x.sao.muon ? M.muonSao : M.coSao)[x.sao.ma], B.noi[x.o][x.noi]));
    them('than', c.than, B.than[c.than]);
    // 4. câu hỏi.  5. một lời dặn, rồi câu kết
    them('hoi', 'menh', M.hoi, K.hoi); them('dan', null, M.dan, K.dan); them('ket', null, M.ket);
    return ra;
  }

  /* Câu chỉ in, không đọc: thầy nói lúc sao đang rơi vào ô thì chưa có nút nghe */
  const CHI_IN = ['bayBan'];
  function tatCa() {
    const ra = new Set(), di = o => { if (typeof o === 'string') { if (o) ra.add(o.replace(/\s+/g, ' ').trim()); } else if (Array.isArray(o)) o.forEach(di); else if (o && typeof o === 'object') for (const k in o) if (k !== 'tu') di(o[k]); };
    const { chung, may, menhTrongVi, ...con } = B, { muonSao, ...m } = may, { muoiNam, ...khac } = con, { menh: _, ...ke } = muoiNam.ke; di(m); di(khac); di(muoiNam.o); di(muoiNam.sao); di(ke);   // quãng sau không bao giờ là ô Mệnh: vòng đủ mười hai ô thì đã quá tám mươi tuổi
    const muon = new Set(Object.keys(B.menh.trong).flatMap(k => k.split('|'))); for (const s in muonSao) if (muon.has(s)) di(muonSao[s]);   // bốn sao không bao giờ là sao mượn: đối diện ô trống chỉ có mười hai cặp
    for (const k in chung) if (!CHI_IN.includes(k)) di(chung[k]);
    return [...ra];
  }
  return { buoiXem, tatCa };
});
