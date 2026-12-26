/* Kịch bản của trang Nhân tướng: bà Nhân nói gì, theo thứ tự nào.
 *
 *  - chon(ds) chọn nét nào nói trước, nét nào nói ngắn. buoiXem(ds, mau) trả về cả buổi xem: từng đoạn, mỗi đoạn vài câu, mỗi câu là một tệp tiếng.
 *    Cách chọn và thứ tự câu phải khớp từng câu với nguon/chon.cjs, vì lời dặn cuối buổi viết theo đúng cách chọn ấy (nguon/thu-tinh.cjs so hai bên).
 *  - Khách chọn 0, 1, vài nét hay đủ mười một nét thì buổi vẫn trọn.
 *  - Phần bên dưới buổi xem là lúc khách hỏi thêm: keNet, chuDe, cachXem, coDung. Phần tử nào đáng nghe thì mang data-doc; tên mục in cho mắt thì không.
 *  - tatCa() trả về mọi câu có data-doc có thể hiện trên trang, không trùng nhau, mỗi phần tử đúng một chuỗi đọc. Không câu nào chứa điều khách nhập.
 */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports, api = factory(node ? require('./noi-dung.js') : root.NoiDung);
  if (node) module.exports = api; root.KichBan = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';
  const { TRUC, CD, RO, NGA } = ND.CHON, G = ND.CHUNG, M = ND.MAY, dang = id => ND.timDang(id), boCua = id => id.split('/')[0], thuTuBo = id => ND.timBo(boCua(id)).thuTu;
  const trucCua = v => Object.keys(TRUC).find(t => TRUC[t].includes(v)), CO = { ngan: 3 };

  /* ---------- chọn nét ---------- */
  /** Hai nét nói gì với nhau: khoa là khoá trong ND.NOI, kieu: khac | giong | them, ro: càng lớn càng đáng nói */
  function doi(a, b) {
    const A = dang(a).nhan, B = dang(b).nhan; let g = null;
    for (const x of A) for (const y of B) if (trucCua(x) === trucCua(y)) { if (x !== y) return { khoa: TRUC[trucCua(x)].join('|'), kieu: 'khac', ro: 3 }; g = x; }
    if (g) return { khoa: g, kieu: 'giong', ro: 1 };
    const [p, q] = [dang(a).chuDe[0], dang(b).chuDe[0]].sort((x, y) => CD.indexOf(x) - CD.indexOf(y)), k = p + '+' + q;
    return p === q ? { khoa: k, kieu: 'giong', ro: 1 } : k === 'long+hoa' ? { khoa: k, kieu: 'them', ro: 1 } : { khoa: k, kieu: NGA.includes(k) ? 'khac' : 'them', ro: NGA.includes(k) ? 2 : 0 };
  }
  function chon(ds) {
    ds = [...new Set(ds)].filter(dang).sort((a, b) => thuTuBo(a) - thuTuBo(b)); const n = ds.length; if (!n) return { n, ds, ngan: [], chuaKe: [] };
    // chủ đề được nhiều nét của khách cùng nói tới nhất, rồi nét dễ thấy nhất trong chủ đề ấy; nét sách có nói thì đi trước nét bà nói riêng
    const diem = {}, chinhCD = {}; ds.forEach(id => dang(id).chuDe.forEach((c, i) => { diem[c] = (diem[c] || 0) + (i ? 1 : 2); if (!i) chinhCD[c] = (chinhCD[c] || 0) + 1; }));
    const ro = id => (dang(id).goc === 'trang' ? 20 : 0) + RO.indexOf(boCua(id)), chuDe = Object.keys(chinhCD).sort((a, b) => diem[b] - diem[a] || chinhCD[b] - chinhCD[a] || CD.indexOf(a) - CD.indexOf(b))[0];
    const chinh = ds.filter(id => dang(id).chuDe[0] === chuDe).sort((a, b) => ro(a) - ro(b))[0], con = ds.filter(x => x !== chinh);
    const hai = con.map(id => ({ id, ...doi(chinh, id) })).sort((a, b) => b.ro - a.ro || ro(a.id) - ro(b.id))[0] || null;
    const du = con.filter(x => !hai || x !== hai.id).sort((a, b) => RO.indexOf(boCua(a)) - RO.indexOf(boCua(b))), ngan = du.slice(0, CO.ngan).sort((a, b) => thuTuBo(a) - thuTuBo(b)), chuaKe = du.slice(CO.ngan);
    const h = ngan.filter(id => dang(id).nhan.includes('kin')).pop() || ngan[ngan.length - 1]; if (h) { ngan.splice(ngan.indexOf(h), 1); ngan.push(h); }   // nét được hỏi thì nói sau cùng
    const so = [...ds.join()].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);   // cùng một khuôn mặt thì lần nào bà cũng nói một lời
    // chủ đề của các nét không nói tới chủ đề chính, để gom cả khuôn mặt lại
    const d2 = {}; ds.filter(id => !dang(id).chuDe.includes(chuDe)).forEach(id => dang(id).chuDe.forEach((x, i) => { d2[x] = (d2[x] || 0) + (i ? 1 : 2); })); const phu = CD.filter(x => d2[x]).sort((a, b) => d2[b] - d2[a])[0] || null;
    return { n, ds, chuDe, phu, chinh, hai, ngan, hoi: h || chinh, chuaKe, so };
  }

  /* ---------- buổi xem ---------- */
  /** ds: mảng id dáng, mau: khách bấm xem thử. Trả về [{ k: tên đoạn, cau: [{ chu, bo: chỗ trên mặt đang nói, hoặc 'ca' }] }] */
  function buoiXem(ds, mau) {
    const c = chon(ds), ra = [], C = (bo, ...v) => v.flat().filter(Boolean).map(x => ({ chu: x.chu || x, bo })), net = (id, ...o) => C(boCua(id), o.map(k => dang(id).loi[k])), mot = v => v[c.so % v.length], them = (k, ...cau) => ra.push({ k, cau: cau.flat() });
    if (mau) them('mau', C('ca', G.xemMau));
    if (!c.n) { them('khong', C('ca', G.khongNet)); them('ket', C('ca', G.ket[0])); return ra; }
    const b1 = boCua(c.chinh);
    them('mot', C(b1, M.bo[b1].truoc), net(c.chinh, 'thay', 'xua', 'khen', 'canh'));
    if (c.hai) { const b2 = boCua(c.hai.id); them('hai', C(b2, M.bo[b2][c.hai.kieu]), net(c.hai.id, 'thay', 'canh'), C('ca', mot(ND.NOI[c.hai.khoa]))); } else them('chi-mot', C('ca', G.motNet));
    if (c.ngan.length) them('ngan', c.ngan.flatMap(id => net(id, 'ngan')));
    if (c.n > 2) {   // gom cả khuôn mặt: chủ đề chính, rồi hai chủ đề ghép lại; câu nào đoạn hai đã nói thì thôi
      const k = c.phu && [c.chuDe, c.phu].sort((x, y) => CD.indexOf(x) - CD.indexOf(y)).join('+'), gop = C('ca', c.hai.khoa !== c.chuDe + '+' + c.chuDe ? ND.GOP[c.chuDe].mo : [], k && k !== c.hai.khoa ? [ND.GOP[c.phu].con, ND.NOI[k][0]] : []);
      if (gop.length) them('gop', gop);
    }
    them('hoi', C(boCua(c.hoi), c.hoi === c.chinh ? M.bo[b1].quayLai : mot(M.hoiThat)), net(c.hoi, 'hoi'));
    const l = [c.chinh, c.hai && c.hai.id, ...c.ngan].find(id => id && dang(id).loi.lech);
    them('that', c.n > 1 && c.n < 5 ? C('ca', G.itNet) : [], l ? net(l, 'lech') : [], C('ca', mot(G.noiThat)));
    them('dan', C(b1, mot(M.danMot)), net(c.chinh, 'dan'));
    them('ket', c.chuaKe.length ? C('ca', G.conNet) : [], C('ca', mot(G.ket)));
    return ra;
  }

  /* ---------- hỏi thêm ---------- */
  /** Kể kỹ một nét. vai: 'chinh' (đã kể hết ở đầu buổi), 'hai' (đã kể một nửa, vẫn gọi tên chỗ ấy trước khi kể tiếp để khách nghe bằng tai biết bà nói về đâu), còn lại là kể đủ. Trả về [{ k, chu, nguon?, mucTin? }] */
  const keNet = (d, vai) => vai === 'chinh' ? [] : [{ k: 'mo', chu: M.bo[boCua(d.id)].themMo }, ...(vai === 'hai' ? ['xua', 'khen', 'lech', 'dan'] : ['thay', 'xua', 'khen', 'canh', 'lech', 'dan']).filter(k => d.loi[k]).map(k => ({ k, ...d.loi[k] }))];
  const RA = { diLam: 'raDiLam', nguoiNha: 'raNguoiNha', lucMet: 'raLucMet' }, chuDe = (c, o) => [...G[RA[o]], ...ND.CHU_DE[c][o]];

  function tatCa() {
    const ds = [], them = (...v) => v.flat(4).forEach(x => x && ds.push(x.chu || x)), cuoiLuot = b => !ND.BO_PHAN.some(x => x.luot === b.luot && x.thuTu > b.thuTu);
    // lời mời, và lời bà nói lúc nặn: câu nối sang chỗ sau chỉ có khi còn chỗ sau
    them(G.chao, G.soiGuong, G.boQua, G.doiY, G.veGoc, G.dangNan, G.nanXong, G.nanLai, G.tamBiet);
    ND.BO_PHAN.forEach(b => { them(b.loiDan, cuoiLuot(b) ? null : b.noiTiep); b.dang.forEach(d => them(d.khiNan, d.loi.chon)); });
    // buổi xem
    them(G.xemMau, G.khongNet, G.motNet, G.itNet, G.conNet, G.noiThat, G.ket, M.hoiThat, M.danMot, Object.values(ND.NOI), Object.values(ND.GOP).map(g => [g.mo, g.con]));
    ND.BO_PHAN.forEach(b => { const m = M.bo[b.id]; them(m.truoc, m.khac, m.giong, m.them, m.quayLai, m.themMo, b.viSao); b.dang.forEach(d => them(Object.keys(d.loi).filter(k => k !== 'chon').map(k => d.loi[k]))); });
    // hỏi thêm
    them(G.raHoiThem, CD.map(c => Object.keys(RA).map(o => chuDe(c, o))), G.sachLech, G.moiThem, G.raCachXem, ND.CACH_XEM.muc.map(m => m.cau), G.raCoDung, ND.KHOA_HOC.doan, ND.KHOA_HOC.sachXua.doan, G.dungXetAi);
    return [...new Set(ds.map(c => c.replace(/\s+/g, ' ').trim()))];
  }
  return { chon, doi, buoiXem, keNet, chuDe, tatCa };
});
