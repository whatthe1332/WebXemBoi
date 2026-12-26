/* Chọn lời của thầy Đẩu cho một lá số, phần khách hỏi thêm sau buổi xem. Buổi xem nằm ở kich-ban.js. Lời nằm cả ở noi-dung.js (khối BAC), phép tính ở tinh.js, tệp này không viết câu nào.
   Chạy được trong trình duyệt (window.Doc) lẫn trong node, để nguon/thu-tinh.cjs kiểm được là không lá số nào thiếu lời.
     Doc.o(r, tenO)       → { o, ma, i, muon, sao, saoDoi, phu, mo, ds: [{ ten, ma, bac, loi }], hoa: [{ hoa, ma, sao, loi }] } lời của một ô. Ô trống thì ds là hai sao mượn ở ô đối diện
     Doc.bai(r, homNay)   → { menh, than, saoPhu, saoDu, cach, nam, hoa, han } các phần của "Hỏi thầy thêm", đúng thứ tự trên trang
     Doc.cach(r)          → tên các cách cục đáng nói, hiếm hơn đứng trước, tối đa hai */
(function (goc, lam) { if (typeof module === 'object' && module.exports) module.exports = lam(require('./noi-dung.js'), require('./tinh.js')); else goc.Doc = lam(goc.NoiDung, goc.Tinh); })(typeof self !== 'undefined' ? self : this, function (ND, Tinh) {
  'use strict';
  const B = ND.BAC, C = ND.CHON, ten = ds => ds.map(s => s.ten), oCua = (r, t) => r.cung.findIndex(c => c.ten === t);
  const layO = (r, t) => { const i = oCua(r, t), c = r.cung[i], d = r.cung[Tinh.m12(i + 6)]; return { i, c, sao: ten(c.chinhTinh), saoDoi: ten(d.chinhTinh) }; };
  const SAO_DU = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];                       // câu nhắc kể tên bốn sao này, nên chỉ hiện khi Mệnh có một trong bốn
  const NAM_O = ['Quan Lộc', 'Tài Bạch', 'Thiên Di', 'Phúc Đức', 'Phu Thê'], SAU_O = ['Điền Trạch', 'Nô Bộc', 'Huynh Đệ', 'Tử Tức', 'Phụ Mẫu', 'Tật Ách'];
  const theoBac = (d, bac) => d.loi || d.cau ? d : d[bac];                               // món tách ba bậc sáng, tối, vừa thì lấy đúng bậc của sao ở ô ấy
  function cach(r) { return Tinh.cachCuc(r).sort((a, b) => ND.CACH_CUC[a].phanTram - ND.CACH_CUC[b].phanTram).slice(0, 2); }
  const hoaCua = (r, x) => { const o = r.cung[x.cung].ten; return { ...x, o, ma: ND.HOA[x.hoa].ma, loi: B.hoa[ND.HOA[x.hoa].ma][ND.O[o].ma], chung: B.hoaChung[ND.HOA[x.hoa].ma] }; };

  function o(r, t) {
    const x = layO(r, t), ma = ND.O[t].ma, bang = NAM_O.includes(t), ds = t === 'Mệnh' ? [] : C.saoO(r, ma).map(s => ({ ten: ND.THU_TU.sao.find(k => ND.SAO[k].ma === s.ma), ma: s.ma, bac: s.bac, loi: bang ? theoBac(B.saoO[s.ma][ma], s.bac) : B.oKhac[ma][s.ma] }));
    return { o: t, ma, i: x.i, muon: !x.sao.length, sao: x.sao, saoDoi: x.saoDoi, phu: Tinh.phuHien(x.c), mo: B.oMo[ma] || null, ds, hoa: r.tuHoa.filter(h => r.cung[h.cung].ten === t).map(h => hoaCua(r, h)) };
  }

  // nam[].daNoi: ô có một sao mà buổi xem đã đọc lời sao ấy rồi thì có thêm một câu nhắc, kẻo câu vào chuyện đọc xong là cụt
  function bai(r, homNay) {
    const M = o(r, 'Mệnh'), sao = (M.sao.length ? M.sao : M.saoDoi).map(t => ({ ten: t, manh: B.menh.don[ND.SAO[t].ma].manh, deY: B.menh.don[ND.SAO[t].ma].deY })), bac = C.saoO(r, 'menh');
    // ô thầy đã ghé trong buổi xem: Mệnh, ô có Thân, và một hai ô ở nhịp ba. Hóa hay quãng mười năm lại rơi vào đó thì có một câu quay lại, mỗi ô chỉ một lần
    const c = C.chon(r), ghe = new Set(['menh', c.than, ...c.o.map(x => x.o)]), daLai = new Set(), lai = (ma, them) => { const co = ghe.has(ma) && !daLai.has(ma); if (co) daLai.add(ma); if (them) ghe.add(ma); return co ? B.laiGap[ma] : null; };
    const gheBuoi = new Set(ghe), hoa = ['Hóa Lộc', 'Hóa Kỵ', 'Hóa Quyền', 'Hóa Khoa'].map(h => hoaCua(r, r.tuHoa.find(y => y.hoa === h))).map(h => ({ ...h, lai: lai(ND.O[h.o].ma, true) }));
    const h = Tinh.hanDangDi(r, homNay), han = { h, cau: [] };
    if (h.kieu === 'co') {
      const t = r.cung[h.o].ten, ma = ND.O[t].ma, s = C.saoO(r, ma)[0]; Object.assign(han, { o: t, ...layO(r, t), muon: s.muon });
      han.cau = [B.chung.raMuoiNam, gheBuoi.has(ma) ? lai(ma) : null, B.muoiNam.o[ma], s.muon ? B.may.muonSao[s.ma] : null, theoBac(B.muoiNam.sao[s.ma], s.bac), h.ke >= 0 ? B.muoiNam.ke[ND.O[r.cung[h.ke].ten].ma] : null].filter(Boolean);
    } else han.cau = [B.chung[{ chuaToi: 'chuaToiHan', tren80: 'tren80', chuaChon: 'chuaChonHan' }[h.kieu]]];
    const k = cach(r), phu = M.phu.slice(0, 2);
    return {
      menh: { ...M, ds: sao, toi: bac.length === 1 && !bac[0].muon && bac[0].bac === 'toi' ? B.chung.sangToi : null }, than: { o: r.cung[r.than].ten, loi: B.than[ND.O[r.cung[r.than].ten].ma] },
      saoPhu: phu.map(s => ({ ten: s.ten, loi: B.saoPhu[ND.SAO_PHU[s.ten].ma] })), saoDu: phu.some(s => SAO_DU.includes(s.ten)) ? B.chung.saoDu : null,
      cach: k.map(t => ({ ten: t, loi: B.cachCuc[ND.CACH_CUC[t].ma] })), nam: NAM_O.map(t => { const x = o(r, t); return { ...x, daNoi: x.ds.length === 1 && c.o.some(y => y.o === x.ma) ? B.daNoi[x.ma] : null }; }), hoa, han
    };
  }
  return { bai, o, cach, layO, theoBac, NAM_O, SAU_O };
});
