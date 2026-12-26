/* Kịch bản của thầy Số: mọi câu thầy nói thành tiếng, và cách ghép một buổi xem liền mạch từ các câu ấy.
 *
 *  - buoiXem(kq) trả về lời thầy nói ngay khi khách ngồi xuống: từng đoạn, mỗi đoạn vài câu, mỗi câu là một tệp tiếng.
 *  - Các khu bên dưới là lúc khách hỏi thêm. Phần tử nào đáng nghe thì mang data-doc; nhãn in cho mắt thì không mang.
 *  - Câu nào cũng thuộc một tập hữu hạn để thu âm sẵn. Không bao giờ có tên, ngày sinh hay năm dương lịch của người xem.
 *  - KichBan.tatCa() trả về mọi câu có thể được đọc, không trùng nhau. Thêm câu mới trên trang thì thêm vào đây.
 *
 * Con số, phép cộng và 22/4 viết như trên giấy; giong-doc.js lo đổi ra chữ để đọc.
 */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./noi-dung.js') : root.NoiDung, node ? require('./nhan-so.js') : root.ThanSo);
  if (node) module.exports = api;
  root.KichBan = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND, TS) {
  'use strict';
  const day = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const S9 = day(1, 9), S11 = day(1, 11), S12 = [...S11, 22], CHU_DAO = TS.DANH_SACH_CHU_DAO;
  const so = n => n === 22 ? '22/4' : String(n);
  const thuong = t => t.charAt(0).toLowerCase() + t.slice(1);
  const LAN = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám'], THU = ['nhất', 'hai', 'ba', 'tư'];

  // tên các phần của lời nói kỹ, theo thứ tự nói. Chỉ in làm tiêu đề, thầy không đọc tiêu đề.
  const PHAN = { conNguoi: 'Con người bạn', congViec: 'Trong công việc', ngheHop: 'Nghề hợp', nguoiThan: 'Với người thân', matDa: 'Những lúc mất đà', lonLen: 'Để lớn lên', mucDich: 'Hướng để đi' };
  const MAT_DINH = { 4: 'tiền bạc và thành quả', 7: 'bản lĩnh' };   // hai đỉnh có tên nghe chưa ra mặt nào của đời
  const TRUC = { theChat: 'thể chất', tinhThan: 'tinh thần', triNao: 'trí não' };
  const trucCua = n => n === 22 ? 'theChat' : ['theChat', 'tinhThan', 'triNao'][(n - 1) % 3];

  /* ---------- buổi xem ---------- */
  const TIEN = ['Nãy giờ thầy mới nói nét lớn thôi. Giờ thầy đi từng phần, nói kỹ cho bạn nghe.', 'Đó là nói gọn. Bạn ngồi nghe tiếp nhé, thầy nói kỹ từng phần một.'];
  const BUOI = {
    chiSo: n => `Bạn nhìn mấy con số này mà xem. Cộng cả ngày, tháng, năm sinh thì ra số ${so(n)}.`,
    cungNgay: n => `Lấy riêng cái ngày sinh thôi, cũng số ${so(n)}.`,
    cungPhuAm: n => `Phụ âm trong tên cộng lại, cũng số ${so(n)}.`,
    cungCaHai: n => `Phụ âm trong tên, rồi cả cái ngày sinh, cũng đều ra số ${so(n)}.`,
    trongTen: { keo: n => `Nhưng nguyên âm trong tên bạn lại ra số ${so(n)}.`, thuan: n => `Nguyên âm trong tên bạn thì ra số ${so(n)}.`, trung: n => `Tới nguyên âm trong tên cũng lại ra số ${so(n)}.` },
    riengNgay: n => `Còn lấy riêng cái ngày sinh thì ra số ${so(n)}.`,
    khay: 'Thầy chỉ thêm một chỗ trong khay số của bạn.',
    conDinh: (k, dau) => k === 1 ? `Sang năm là bạn tới đỉnh ${dau ? 'đầu tiên' : 'kế tiếp'} của đời mình.` : `Còn ${k} năm nữa là bạn tới đỉnh ${dau ? 'đầu tiên' : 'kế tiếp'} của đời mình.`,
    dungDinh: 'Năm nay bạn đang đứng ngay trên một đỉnh của đời mình.',
    quaDinh: 'Đời người có bốn quãng lên cao, bạn đi qua đủ cả bốn rồi. Vốn ấy còn nguyên, giờ là lúc dùng theo ý mình.',
    conTre: 'Bạn còn đang lớn, nên chuyện đỉnh cao với nhịp từng năm cứ để đó, chưa vội.',
    namNay: n => `Còn riêng năm nay, ${ND.NAM_CA_NHAN[n].gan}`,
    namToi: n => `Còn từ nay sang năm, ${ND.NAM_CA_NHAN[n].gan}`,
    dan: 'Thầy dặn một việc thôi.'
  };
  const VUA = n => n < 3 ? 2 : 1;
  /* chỗ đáng chỉ nhất trong khay: một hàng còn trống cả ba, rồi tới số dồn quá nhiều, rồi tới một hàng đủ */
  function choKhay(kq) {
    const khoa = m => m.so.join(''), trong = kq.muiTenTrong.filter(m => !m.tenPha), g = kq.bieuDoGop, bu = kq.soBu && kq.soBu.so;
    const du = S9.map(n => [n, g[n] - VUA(n)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || kq.bieuDo[b[0]] - kq.bieuDo[a[0]])[0], hang = kq.muiTen[0] || kq.tenThem.muiTen[0];
    const boi = trong.find(m => m.so.includes(bu)) || trong[0];
    if (du && du[1] > 2) return { loai: 'nhieu', so: [du[0]], y: ND.KHAY_NHIEU[du[0]] };
    if (boi) return { loai: 'trong', so: boi.so, y: ND.KHAY_TRONG[khoa(boi)] };
    if (du && du[1] > 1) return { loai: 'nhieu', so: [du[0]], y: ND.KHAY_NHIEU[du[0]] };
    if (hang) return { loai: 'du', so: hang.so, y: ND.KHAY_DU[khoa(hang)] };
    return du ? { loai: 'nhieu', so: [du[0]], y: ND.KHAY_NHIEU[du[0]] } : null;
  }
  const ban = kq => (kq.ngay + kq.thang) % 2;              // mỗi con số có hai bản lời, người này nghe bản này, người kia nghe bản kia
  function buoiXem(kq) {
    const n = kq.chuDao.so, c = ND.CHU_DAO[n], v = ban(kq), th = kq.tamHon && kq.tamHon.so, bh = kq.theHien && kq.theHien.so, ns = kq.ngaySinhSo.so, ra = [], them = (k, ...cau) => ra.push({ k, cau: cau.filter(Boolean) });
    them('mo', c.mo[v]);
    them('so', BUOI.chiSo(n), bh === n && ns === n ? BUOI.cungCaHai(n) : bh === n ? BUOI.cungPhuAm(n) : ns === n ? BUOI.cungNgay(n) : null, c.canh[v]);
    if (th) {
      const x = ND.CAP[n][th];
      them('ten', BUOI.trongTen[x.qh](th), ns === th && th !== n ? BUOI.cungNgay(th) : null, ND.TAM_HON_TRONG[th]);
      them('cap', x.noi); them('hoi', x.hoi);
    } else them('ten', BUOI.riengNgay(ns), ND.NGAY_SINH[ns]);
    const k = choKhay(kq); if (k) { them('khay', BUOI.khay, k.y); ra[ra.length - 1].so = k.so; }
    if (kq.tuoi < 18) them('gio', BUOI.conTre);
    else {
      const i = kq.dinhCao.findIndex(d => kq.tuoi <= d.tuoi), d = kq.dinhCao[i], nam = kq.namCaNhan;
      them('gio', !d ? BUOI.quaDinh : d.tuoi === kq.tuoi ? BUOI.dungDinh : BUOI.conDinh(d.tuoi - kq.tuoi, !i), d ? ND.DINH_CAO[d.so].gan : null, nam.giaoThoi ? BUOI.namToi(nam.soToi) : BUOI.namNay(nam.so));
    }
    them('dan', BUOI.dan, c.dan[v]);
    them('ket', c.ket[v], TIEN[(kq.ngay + kq.nam) % 2]);
    return ra;
  }

  /* ---------- những câu không đổi theo ai ---------- */
  const CAU = {
    baViec: 'Thầy viết sẵn ba việc ra giấy đây. Bạn chọn lấy một việc mà thử, xong rồi hãy tính việc sau.',
    trungChuDao: 'Lại đúng số chủ đạo, nên nét ấy ở bạn càng đậm.',
    tamHonTrong: 'Tên này không có nguyên âm nào để cộng, nên lá tâm hồn, thầy để úp.',
    theHienTrong: 'Tên này không có phụ âm nào để cộng, nên lá thể hiện, thầy để úp.',
    tenGoi: 'Giờ nói tới cái tên.',
    tenGoiDan: 'Ngày sinh thì có sẵn rồi, còn tên là tiếng người ta gọi bạn mỗi ngày, nên nó cũng góp vào tính nết. Thầy đổi từng chữ ra số, cộng lại thì được ba con số.',
    bieuDo: 'Còn đây là cái khay số của bạn.',
    bieuDoDan: 'Chữ số nào trong ngày sinh, chữ cái nào trong tên cũng rơi vào đúng ngăn của nó. Bạn nhìn xem, ngăn nào đầy, ngăn nào còn trống.',
    muiSan: 'Ba ngăn thẳng hàng mà cùng có số thì thành một mũi tên. Mũi tên này bạn có sẵn từ ngày sinh.',
    coSan: 'Trong mấy ngăn ngày sinh cho sẵn, thầy để ý chỗ này nhất.',
    tenThem: 'Giờ thầy thả thêm cái tên vào khay.',
    tenBu: 'Tên của bạn rơi đúng vào chỗ ngày sinh để trống, thế là đỡ được một phần.',
    tenKhongBu: 'Mấy chữ trong tên rơi vào những ngăn đã có số rồi, nên chỗ trống vẫn còn trống.',
    tenLamDoi: 'Tên bạn không lấp ngăn trống nào, nhưng lại làm đủ đôi cho một ngăn đang có.',
    tenMui: 'Nhờ có tên, bạn được thêm một hàng đủ ba ngăn.',
    doi1: 'Ngày sinh cho bạn một số 1, tên góp thêm một số nữa là đủ đôi. Có đôi số 1 thì chuyện trong lòng dễ nói ra hơn.',
    doi2: 'Ngày sinh cho bạn một số 2, tên góp thêm một số nữa là đủ đôi. Có đôi số 2 thì linh cảm vừa đủ nhạy mà không bị quá tải.',
    tenDu: 'Cũng có ngăn được tên dồn vào hơi nhiều.',
    tenDuDan: 'Ngăn nào cũng có một mức vừa. Số 1 với số 2 thì đẹp nhất là có đôi, mấy số kia thì một là đủ. Nhiều hơn thì nét ấy đậm lên, biết mà dùng cho khéo là được.',
    muiKep: 'Có hàng còn được nhân đôi.',
    muiKepDan: 'Cả ba ngăn trên một hàng đều có từ hai số trở lên thì sức nhân đôi, mà cũng dễ quá đà.',
    choTrong: 'Giờ thầy quay lại mấy ngăn mà ngày sinh để trống.',
    choTrongDan: 'Số chủ đạo thì cố định, chứ ngăn trống thì điền được. Một cách là tên gọi có chữ mang số ấy. Cách kia là tập một thói quen hợp với nó mỗi ngày.',
    tenDienRoi: 'Ngăn nào tên đã điền thì nét ấy có rồi, dùng tới mới rõ, nên tập thêm vẫn tốt.',
    thieuMot: 'Cả ngày sinh lẫn tên bạn đều chưa có số 1. Số này giúp mình nói ra điều trong lòng, nên thầy khuyên điền nó trước.',
    dam: 'Nét này vốn có từ ngày sinh, thêm cái tên nữa thì càng đậm.',
    nhieu5: 'Tên người Việt hay có chữ E với chữ N, đều là số 5, nên nhiều số 5 là chuyện thường gặp. Cảm xúc của bạn dễ dâng đầy. Mỗi ngày tìm cho nó một lối ra, viết, hát hay kể với người thân đều được.',
    khongMui: 'Ngày sinh của bạn không có mũi tên nào, đủ cũng không mà trống cũng không. Thế là bài học của bạn vừa sức, muốn bồi thêm số nào cũng dễ.',
    hetTrong: 'Tính cả tên thì không còn hàng nào trống cả ba ngăn nữa.', khongTrong: 'Ngày sinh của bạn không để trống hàng nào.',
    muiTrong: 'Hàng nào cả ba ngăn đều trống thì gọi là mũi tên trống.', muiDaDo: 'Nếu chỉ tính ngày sinh thì bạn có hàng trống cả ba ngăn. Tên đỡ cho một phần rồi, nhưng nét gốc vẫn còn, nên thầy kể luôn.',
    gocDaNoi: 'Tên bạn có số ở ngăn kề bên, nên góc này không còn đứng một mình.',
    dinhCao: 'Giờ nói chuyện đỉnh cao của đời người.',
    dinhDan: 'Ai cũng có bốn đỉnh. Mỗi đỉnh là quãng một mặt trong đời lên cao nhất. Đó là dịp tốt, còn nắm được hay không là ở mình.',
    quaBonDinh: 'Bạn đã đi qua cả bốn đỉnh rồi. Nghe lại xem khúc nào giống mình, rồi dùng vốn sống ấy theo cách mình thích.',
    chuaToiDinh: 'Bạn chưa tới đỉnh đầu tiên, nên cứ nghe trước cho biết.',
    het: 'Thầy nói hết phần của bạn rồi đấy. Muốn nghe lại chỗ nào thì bạn kéo lên chỗ ấy, bấm nút nghe là thầy nói lại.',
    duoi18: 'Nhịp chín năm này rõ dần từ khoảng 18 tuổi, trước đó nghe cho biết là đủ.',
    so1: 'Số 1 không đứng làm số chủ đạo, nhưng bạn có thể gặp nó ở cái ngày sinh, ở tên, hay trên hai đỉnh cao đầu.'
  };
  const VAI = {
    ngaySinhSo: n => `Còn lấy riêng cái ngày sinh thì ra số ${so(n)}. Số này tô thêm nét thôi, số chủ đạo vẫn đứng trước.`,
    tamHon: n => `Nguyên âm trong tên cộng lại ra số ${so(n)}. Số này nói về điều bạn muốn trong lòng.`,
    theHien: n => `Phụ âm trong tên cộng lại ra số ${so(n)}. Số này là điều người ngoài nhìn thấy ở bạn.`,
    tenHoanChinh: n => `Gộp hai phần của tên lại thì thành số ${so(n)}. Thầy đem số này so với số chủ đạo, xem tên kéo bạn về phía nào.`
  };

  const K = {
    CAU, PHAN, BUOI, buoiXem, choKhay, ban,
    khamPha: n => n === 1 ? CAU.so1 : `Ai mang số chủ đạo ${so(n)} thì thầy hay thấy thế này.`,
    laChuDao: n => `Lá này là số ${so(n)}, số chủ đạo của bạn.`,
    docKy: n => `Giờ thầy nói kỹ hơn về người mang số ${so(n)} nhé.`,
    /* phép tính: t là tổng các chữ số của ngày sinh */
    phepTinh: t => {
      let n = t, c = ''; while (n > 11 && n !== 22) { const q = String(n).split(''), m = q.reduce((a, b) => a + +b, 0); c += q[1] === '0' ? `, rồi ${q[0]} cộng số 0 vẫn là ${m}` : `, rồi ${q.join(' + ')} = ${m}`; n = m; }
      return `Con số ấy ở đâu ra thì bạn nhìn mấy đồng xu này. Thầy cộng từng chữ số trong ngày sinh của bạn, được ${t}${c}. ` + (n === 22 ? 'Tổng đúng 22 thì giữ nguyên, gọi là 22/4.' : n > 9 ? `Tới ${n} thì dừng, vì đây là một số đứng riêng.` : 'Còn một chữ số thì dừng.');
    },
    vai: (k, n) => VAI[k](n),
    lapLai: n => `Riêng số ${so(n)} ra hơn một lần, nên nét ấy ở bạn khá đậm.`,
    khacTruc: (n, truc) => `Số chủ đạo ${so(n)} ngả về ${TRUC[trucCua(n)]}, còn tên gọi lại ngả về ${TRUC[truc]}.`,
    /* khay số: khoa là ba số của mũi tên viết liền, ví dụ '147' */
    doGiup: n => `Chỗ này thì số chủ đạo ${so(n)} đỡ cho bạn rồi.`,
    conTrong: con => `Tính cả tên thì còn ${LAN[con]} hàng trống cả ba ngăn.`,
    tapSo: n => `Trong mấy ngăn trống, bạn điền số ${n} trước đi. ${ND.SO_AO[n]}`,
    /* bốn đỉnh cao: i từ 0 tới 3 */
    cachRaDinh: n => `Lấy 36 trừ ${n === 22 ? '4, vì 22/4 tính là 4,' : n} thì ra tuổi của đỉnh đầu tiên, rồi cứ chín năm một đỉnh.`,
    trenDinh: i => `Năm nay bạn đang đứng ngay trên đỉnh thứ ${THU[i]}.`,
    giuaDinh: i => `Bạn đang ở quãng giữa đỉnh thứ ${THU[i]} và đỉnh thứ ${THU[i + 1]}.`,
    dinh: (i, tuoi) => `Năm bạn ${tuoi} tuổi là đỉnh thứ ${THU[i]}.`,
    giaiDoan: i => `Tính theo tuổi thì bạn đang ở quãng ${thuong(ND.GIAI_DOAN[i].ten)}.`,
    quayLai: n => `Đỉnh này lại cao về ${MAT_DINH[n] || thuong(ND.DINH_CAO[n].ten)}, giống một đỉnh thầy đã kể. Có điều lần này bạn từng trải hơn nhiều.`,
    /* ba hay bốn đỉnh cùng một số: lần thứ ba, thứ tư nói câu khác, kẻo hai câu y nhau */
    lanBa: 'Lại thêm một đỉnh nữa về đúng mặt ấy. Chuyện này đi với bạn lâu rồi, nên tới đây chắc bạn đã quen tay.',
    lanTu: 'Vậy là cả bốn đỉnh của bạn cùng một con số, ít người như vậy lắm. Bạn cứ đi cho đều theo hướng ấy, đừng vội.',
    /* năm cá nhân */
    namSo: n => `Năm nay với bạn là năm số ${n}.`,
    nhipNam: n => `Nhịp của năm số ${n} đi tới hết tháng ${TS.HET_THANG[n]}. Từ tháng ${TS.HET_THANG[n] + 1} thì nghiêng dần sang năm số ${n % 9 + 1}. Cứ chín năm là đi hết một vòng.`,
    khepNam: n => `Có điều nhịp của năm số ${n} khép lại từ cuối tháng ${TS.HET_THANG[n]} rồi. Từ đó tới hết năm, năm số ${n % 9 + 1} mỗi ngày một rõ hơn, nên thầy nói luôn cho bạn.`,
    sangNam: n => `Sang năm là năm số ${n} của bạn.`,
    tatCa
  };

  function tatCa() {
    const ra = new Set(), them = (...ds) => ds.flat(9).forEach(x => x && ra.add(x)), moi = (ds, ...ham) => ds.forEach(n => ham.forEach(f => them(f(n))));
    const chu = v => typeof v === 'string' ? [v] : Object.values(v).flatMap(chu);
    them(Object.values(CAU), TIEN, Object.values(BUOI).filter(x => typeof x === 'string'));
    moi(S12, BUOI.cungNgay, BUOI.cungPhuAm, BUOI.cungCaHai, BUOI.riengNgay, BUOI.trongTen.keo, BUOI.trongTen.thuan, BUOI.trongTen.trung, K.lapLai);
    moi(CHU_DAO, BUOI.chiSo, K.khamPha, K.laChuDao, K.docKy, K.doGiup, K.cachRaDinh, n => chu(Object.values(ND.CAP[n]).map(x => [x.noi, x.hoi])), n => Object.keys(TRUC).filter(t => t !== trucCua(n)).map(t => K.khacTruc(n, t)));
    S12.forEach(n => { const c = ND.CHU_DAO[n], k = ND.CHI_TIET[n]; them(c.mo, c.canh, c.dan, c.ket, c.manh, c.can, c.mucDich, c.ngheHop, k.conNguoi, k.congViec, k.nguoiThan, k.matDa, k.lonLen, k.viecLam); });
    moi(day(4, 48), K.phepTinh);                             // từ 01/01/2000 tới 29/09/1999
    Object.keys(VAI).forEach(k => moi(S12, VAI[k]));
    them(chu([ND.NGAY_SINH, ND.TAM_HON_TRONG, ND.TAM_HON, ND.THE_HIEN, ND.TEN_HOAN_CHINH, ND.NGAY_SINH_KY, ND.TAM_HON_KY, ND.THE_HIEN_KY, ND.TEN_HOAN_CHINH_KY, ND.OC_DAO, ND.BIEU_DO, ND.SO_AO, ND.SO_AO_THEM, ND.KHAY_NHIEU, ND.KHAY_TRONG, ND.KHAY_DU, ND.MUI_TEN_KEP, ND.DINH_NAM]));
    moi([1, 2, 3, 4, 5, 6, 8, 9], K.tapSo); moi(day(1, 7), K.conTrong);
    them(Object.values(ND.MUI_TEN).map(m => [m.y, m.them]), Object.values(ND.MUI_TEN_TRONG).map(m => [m.y, m.buBang]));
    day(1, 16).forEach(k => them(BUOI.conDinh(k, true), BUOI.conDinh(k, false)));
    moi([0, 1, 2, 3], K.trenDinh, i => day(25, 34).map(t => K.dinh(i, t + 9 * i))); moi([0, 1, 2], K.giuaDinh, K.giaiDoan, i => ND.GIAI_DOAN[i].y); moi(S11, n => chu([ND.DINH_CAO[n].y, ND.DINH_CAO[n].don, ND.DINH_CAO[n].gan])); moi(S11, K.quayLai); moi([0], () => K.lanBa); moi([0], () => K.lanTu);
    moi(S9, BUOI.namNay, BUOI.namToi, K.namSo, K.nhipNam, K.khepNam, K.sangNam, n => [ND.NAM_CA_NHAN[n].y, ND.NAM_CA_NHAN[n].nen, ND.NAM_CA_NHAN[n].them]);
    return [...ra];
  }
  return K;
});
