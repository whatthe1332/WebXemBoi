/* Kịch bản cho giọng đọc: mọi câu cô Bài có thể đọc thành tiếng, là một tập hữu hạn để thu âm sẵn.
 *  - Lời của môn lấy nguyên từ noi-dung.js. Tệp này chỉ ghép những câu ngắn báo chỗ đặt và tên lá.
 *  - Câu nối hai lá trên trang có tên lá thật; bản đọc gọi "lá thứ nhất", "lá thứ ba" để không phải thu 78 x 78 câu.
 *  - Không câu nào có câu hỏi của khách.
 *  KichBan.tatCa() trả về mọi câu, không trùng nhau. Chạy được trong node.
 */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? (() => { const n = require('./noi-dung.js'); return n && n.LA ? n : globalThis.NoiDung; })() : root.NoiDung);
  if (node) module.exports = api;
  root.KichBan = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';
  const THU = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'], hoa = t => t.charAt(0).toUpperCase() + t.slice(1);
  const K = {
    THU, hoa,
    laThu: k => 'lá thứ ' + THU[k],                                                        // k tính từ 0
    viTri: (cach, k) => cach === 'motLa' ? ND.CACH_TRAI[cach].viTri[k].ten + '.' : hoa(K.laThu(k)) + ': ' + ND.CACH_TRAI[cach].viTri[k].ten + '.',
    viTriChon: k => hoa(K.laThu(k)) + ': ' + ND.TRA_LOI.chon.viTri[k] + '.',
    tenLa: (thuTu, nguoc) => ND.LA[thuTu].tenViet + (nguoc ? ', nằm ngược.' : '.'),
    laChu: thuTu => 'Lá chủ là ' + ND.LA[thuTu].tenViet + '.',
    // câu nối hai lá: c là một mục của NOI_CAP, chieu là 'len' | 'ngang' | 'xuong'
    noiCap(c, chieu) { const [a, b] = c.la.map(n => K.laThu(n - 1)), t = c[chieu].loi.replace(/\{a\}/g, a).replace(/\{b\}/g, b); return hoa(t).replace(/([.!?]\s+)(lá thứ)/g, (_, x, y) => x + hoa(y)); }
  };
  K.tatCa = () => {
    const ra = new Set(), them = o => { if (!o) return; if (typeof o === 'string') { if (o.trim()) ra.add(o); } else if (Array.isArray(o)) o.forEach(them); else if (typeof o.loi === 'string') ra.add(o.loi); };
    Object.values(ND.CAU).forEach(them);
    for (const c in ND.CACH_TRAI) { const t = ND.CACH_TRAI[c]; them(t.hopKhi); t.viTri.forEach((v, k) => { them(K.viTri(c, k)); them([v.nghia, v.luuY]); }); }
    ND.LA.forEach((l, i) => { them([K.tenLa(i, false), K.tenLa(i, true), K.laChu(i)]); them([Object.values(l.loi.xuoi), Object.values(l.loi.nguoc), l.noiTruoc, l.nhacThem, l.tuHoi]); for (const ch of ['xuoi', 'nguoc']) [l.tra, l.rieng, l.oDi, l.them, l.theoCanh || {}].forEach(x => Object.values(x[ch] || {}).forEach(o => { them(o); them(o.viec); })); });
    { const di = o => { if (o && typeof o.loi === 'string') them(o); else if (o && typeof o === 'object') Object.values(o).forEach(di); }, { kieu, ...con } = ND.TRA_LOI; di(con); di(Object.values(ND.TINH_HUONG).map(x => [x.nghe, x.ngheRieng || [], x.dau, x.viSao])); [0, 1, 2].forEach(k => them(K.viTriChon(k))); }   // kieu chỉ là tên nút, không đọc
    them(ND.CAP_LA.map(x => x.loi));
    for (const c in ND.NOI_CAP) ND.NOI_CAP[c].forEach(m => ['len', 'ngang', 'xuong'].filter(d => c !== 'baLa' || d !== 'ngang').forEach(d => them(K.noiCap(m, d))));
    them(ND.TONG_KET.cachDem); ND.TONG_KET.dong.forEach(d => them(d.loi));

    return [...ra];
  };
  return K;
});
