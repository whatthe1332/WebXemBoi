/* Kịch bản của trang Chiêm tinh: thầy Sao nói gì, theo thứ tự nào, và những câu trang ghép thêm ngoài noi-dung.js.
 *
 *  - buoiXem(kq) trả về lời thầy nói ngay khi trời quay xong: từng đoạn, mỗi đoạn vài câu, mỗi câu là một tệp tiếng.
 *  - Các khu bên dưới là lúc khách hỏi thêm. Phần tử nào đáng nghe thì mang data-doc; tên mục in cho mắt thì không mang.
 *    data-doc để trống là đọc đúng chữ của nó; có giá trị thì đọc giá trị ấy.
 *  - Mọi câu thuộc một tập hữu hạn để thu sẵn: đầu vào chỉ là số thứ tự cung, pha trăng, sao chủ. Không bao giờ có ngày sinh, giờ sinh, nơi sinh của khách.
 *  - KichBan.tatCa() trả về danh sách mọi câu có thể được đọc, không trùng nhau, mỗi phần tử là đúng một chuỗi đọc. Thêm câu mới trên trang thì thêm vào đây.
 *  - Câu nào nói về môn mà không nằm trong noi-dung.js thì ghi nguồn ngay cạnh, cùng khuôn { loi, nguon, mucTin }. Còn lại là lời dẫn của trang.  */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./noi-dung.js') : root.NoiDung);
  if (node) module.exports = api;
  root.KichBan = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';
  const S12 = Array.from({ length: 12 }, (_, i) => i), ten = i => ND.CUNG[i].ten, ma = i => ND.CUNG[i].ma;
  const NGUON = {
    ptolemy12: { ten: 'Tetrabiblos', tacGia: 'Ptolemy', nam: 'thế kỷ 2', cho: 'quyển I, chương XII', duongDan: 'https://www.gutenberg.org/ebooks/70850' },
    iana: { ten: 'Cơ sở dữ liệu múi giờ IANA', tacGia: 'IANA', nam: '2025', cho: 'phần Việt Nam', duongDan: 'https://github.com/eggert/tz/blob/main/asia' },
    zodiac: { ten: 'Zodiac', tacGia: 'Wikipedia tiếng Anh', nam: 'xem năm 2026', cho: 'bảng ngày mặt trời qua từng chòm sao, mục về tuế sai', duongDan: 'https://en.wikipedia.org/wiki/Zodiac' },
    earthsky: { ten: 'Zodiacal constellations with degrees', tacGia: 'EarthSky, theo Guy Ottewell', nam: '2015', cho: 'bảng kinh độ lúc mặt trời vào từng chòm sao', duongDan: 'https://earthsky.org/constellations/can-i-find-a-list-of-zodiacal-constellations-with-degrees' },
    pcgn: { ten: 'Vietnam Toponymic Factfile', tacGia: 'PCGN, chính phủ Anh', nam: '2025', cho: 'bảng trung tâm các tỉnh', duongDan: 'https://assets.publishing.service.gov.uk/media/6672f2c031a88528d2da7e87/Vietnam_Toponymic_Factfile.pdf' },
    wikidata: { ten: 'Wikidata', tacGia: 'cộng đồng Wikidata', nam: 'xem năm 2026', cho: 'toạ độ các tỉnh lỵ', duongDan: 'https://www.wikidata.org/' }
  };

  // câu có nguồn, trang ghép thêm cho hình hai vòng và chuyện giờ
  const CO_NGUON = {
    theoMua: { loi: 'Cung hoàng đạo ở đây là mười hai phần bằng nhau trên đường mặt trời đi trong một năm, đếm từ ngày xuân phân. Vì đếm từ xuân phân nên cung gắn với mùa: năm nào cũng vậy, mặt trời vào Bạch Dương là lúc ngày và đêm dài bằng nhau.', nguon: [NGUON.ptolemy12], mucTin: 'chac' },
    chomSao: { loi: 'Chòm sao trên trời thì to nhỏ khác nhau, và đường mặt trời đi còn cắt qua cả chòm Xà Phu. Hai nghìn năm trước, cung và chòm cùng tên nằm gần trùng nhau. Trục trái đất lắc rất chậm nên nay hai bên đã lệch gần một cung.', nguon: [NGUON.zodiac, NGUON.earthsky], mucTin: 'chac' },
    hoiVung: { loi: 'Những năm ấy, nơi quân Pháp giữ và vùng tự do chạy hai giờ khác nhau, lệch một tiếng. Với ngày giờ bạn đưa, một tiếng ấy làm đổi kết quả. Bạn hỏi lại nhà xem hồi đó chỗ mình sinh thuộc vùng nào nhé.', nguon: [NGUON.iana], mucTin: 'chac' }
  };

  /* ---------- buổi xem ---------- */
  const BUOI = {
    mo: 'Thầy nói điều rõ nhất trước nhé.',
    troi: i => `Mặt trời hôm ấy đứng bên ${ten(i)}.`,
    trang: i => `Còn mặt trăng thì nằm bên ${ten(i)}.`,
    trangCung: i => `Mặt trăng hôm ấy cũng nằm bên ${ten(i)}.`,
    moc: i => `Lúc bạn sinh, ${ten(i)} đang nhô lên ở phía đông.`,
    hoi: 'Thầy hỏi thật nhé.',
    dan: 'Thầy khuyên bạn thế này.',
    ket: 'Đó mới là nét lớn. Giờ thầy đi từng phần, nói kỹ cho bạn nghe.'
  };

  /* k: kết quả của TinhSao.xem(). troi: số cung mặt trời cần đọc, chỉ đưa vào khi hôm ấy mặt trời đổi cung mà chưa biết giờ, và khách bấm xem cung kia.
     Trả về [{ k: tên đoạn, cau: [từng chuỗi đọc] }]. Đoạn 'giap-ranh' và 'doi-cung' là câu báo trước cho khách biết chỗ nào chưa chắc. */
  function buoiXem(k, troi = k.matTroi.cung) {
    const T = ND.MAT_TROI[troi], tr = k.matTrang.hai ? null : k.matTrang.cung, R = tr === null ? null : ND.MAT_TRANG[tr], c = R && ND.CAP[ma(troi) + '|' + ma(tr)], moc = k.cungMoc && k.cungMoc.cung, ra = [], them = (ten, ...cau) => ra.push({ k: ten, cau: cau.flat() });
    if (k.matTroi.hai) them('giap-ranh', ND.CHUA_BIET.matTroiGiapRanh.loi.loi);
    them('mo', BUOI.mo, c ? c.mo : T.mo.cau);
    them('troi', BUOI.troi(troi), T.canh.cau);
    if (R) { them('trang', tr === troi ? BUOI.trangCung(tr) : BUOI.trang(tr), R.canh.cau); them('noi', c.noi); } else them('doi-cung', ND.CHUA_BIET.matTrangDoiCung.loi.loi);
    if (k.cungMoc) them('moc', BUOI.moc(moc), ND.CUNG_MOC[moc].ngoai.cau);
    them('hoi', BUOI.hoi, T.hoi.cau); them('dan', BUOI.dan, T.dan.cau);
    them('ket', R ? R.ket.cau : [], BUOI.ket);
    return ra;
  }

  /* ---------- những câu không đổi theo ai, ngoài buổi xem ---------- */
  const CAU = {
    chinhMoc: 'Nghe riêng nét của mặt trời thì chưa đủ. Xem thêm mặt trăng với cung mọc rồi, thầy thường phải chỉnh lại khá nhiều.',   // khách có cung mọc
    chinhTrang: 'Nghe riêng nét của mặt trời thì chưa đủ. Xem thêm mặt trăng rồi, thầy thường phải chỉnh lại khá nhiều.',            // khách chưa có cung mọc
    khacNhau: 'Nếu thấy chỗ này nói một đằng, chỗ kia nói một nẻo thì bạn đừng lạ. Một người có thể ngoài mặt hăng mà trong lòng lại thích yên.',
    banDoThieuNoi: 'Chưa đủ giờ và nơi sinh nên thầy chưa kẻ được đường chân trời. Thầy đặt Bạch Dương ở bên trái cho dễ nhìn.',   // có giờ mà thiếu nơi sinh: câu banDoKhongMoc nói "chưa có giờ sinh" nên không dùng được
    haiPha: 'Trong ngày bạn sinh trăng đổi pha, chưa có giờ sinh nên thầy để cả hai.'
  };
  const K = {
    CAU, BUOI, CO_NGUON, NGUON, buoiXem,
    matTroiHai: (a, b) => `Mặt trời bước từ ${ten(a)} sang ${ten(b)}.`,
    matTrangHai: (a, b) => `Mặt trăng bước từ ${ten(a)} sang ${ten(b)}.`,
    // chòm sao chỉ có thể là chòm cùng tên, chòm liền trước, hay Xà Phu: đủ cho mọi năm từ 1912
    nenSao: (i, chom) => chom === ten(i) ? `Ngày bạn sinh, cung và chòm sao tình cờ trùng tên, đều là ${chom}.` : `Ngày bạn sinh, mặt trời ở cung ${ten(i)}, còn nhìn ra trời sao thì nó đứng trước chòm ${chom}.`
  };

  K.tatCa = () => {
    const ds = [], loi = o => { if (o) ds.push(...(o.cau || [typeof o.loi === 'string' ? o.loi : o.loi.loi])); }, cac = (o, ...khoa) => khoa.forEach(k => loi(o[k])), long = o => { if (o.loi && typeof o.loi === 'object') loi(o.loi); else loi(o); };
    // buổi xem
    ds.push(BUOI.mo, BUOI.hoi, BUOI.dan, BUOI.ket); S12.forEach(i => ds.push(BUOI.troi(i), BUOI.trang(i), BUOI.trangCung(i), BUOI.moc(i)));
    Object.values(ND.CAP).forEach(c => ds.push(c.mo, c.noi));
    // hỏi thêm: từng cung
    S12.forEach(i => {
      cac(ND.MAT_TROI[i], 'mo', 'canh', 'hoi', 'dan', 'congViec', 'nguoiThan', 'matDa', 'lonLen', 'sachXua', 'noiChon'); cac(ND.MAT_TRANG[i], 'canh', 'loi', 'ket'); cac(ND.CUNG_MOC[i], 'ngoai', 'loi', 'dang');
      ds.push(K.matTroiHai(i, (i + 1) % 12), K.matTrangHai(i, (i + 1) % 12)); new Set([ten(i), ten((i + 11) % 12), ...([3, 7, 8].includes(i) ? [ten(i - 2)] : []), ...(i === 8 ? ['Xà Phu'] : [])]).forEach(c => ds.push(K.nenSao(i, c)));
    });
    // bản đồ, trăng lúc sinh, nguyên tố, thể, sao chủ, câu mở từng khu (docChung không dùng: buổi xem đã ghép sẵn)
    Object.values(ND.CAU).forEach(c => ds.push(...c)); ds.push(...Object.values(CAU));
    ND.PHA_TRANG.tamPha.forEach(long); [ND.PHA_TRANG.lonKhuyet, ND.NGUYEN_TO, ND.THE, ND.SAO_CHU].forEach(o => Object.values(o).forEach(long)); Object.values(ND.NGUYEN_TO).forEach(o => loi(o.vang));
    Object.keys(ND.Y_NGHIA).filter(k => k !== 'docChung').forEach(k => long(ND.Y_NGHIA[k]));
    // câu báo chỗ chưa biết (chiCanNgay chỉ in, không đọc), ba khu cuối, lời chào và lời dẫn lúc trời đang xoay
    Object.keys(ND.CHUA_BIET).filter(k => k !== 'chiCanNgay' && k !== 'khongLuu').forEach(k => long(ND.CHUA_BIET[k])); Object.values(CO_NGUON).forEach(loi);
     Object.values(ND.LOI_ANH_SAO).forEach(loi);
    return [...new Set(ds.filter(Boolean))];
  };
  return K;
});
