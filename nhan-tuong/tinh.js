/* Phép tính của trang: ghép các dáng khách chọn thành số cho từng thanh nặn. Không đụng tới trang, chạy được trong node.
   Cách ghép theo nguon-cac-mon/nhan-tuong-viec.md mục 7: hai dáng cùng kéo một thanh thì lấy bên kéo mạnh hơn, không cộng dồn, kẻo mặt méo.
   Lúc chọn thì nặn đủ mức cho dễ thấy; ra tới màn kết quả thì mọi thanh nhân HE_SO (0,6) cho khuôn mặt hiền lại. */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports, api = factory(node ? require('./noi-dung.js') : root.NoiDung);
  if (node) module.exports = api; root.TinhNet = api;
})(typeof self !== 'undefined' ? self : globalThis, function (ND) {
  'use strict';
  const HE_SO = .6, BO = ND.BO_PHAN.slice().sort((a, b) => a.thuTu - b.thuTu), LUOT = { 1: BO.filter(b => b.luot === 1).map(b => b.id), 2: BO.filter(b => b.luot === 2).map(b => b.id) };

  /** ds: mảng id dáng. Trả về { thanh: giá trị }, thanh không nhắc tới là 0. */
  function ghep(ds, heSo = 1) {
    const r = {};
    for (const id of ds) { const d = ND.timDang(id); if (!d) continue; for (const k in d.hinh) if (!(k in r) || Math.abs(d.hinh[k]) > Math.abs(r[k])) r[k] = d.hinh[k]; }
    for (const k in r) r[k] = Math.round(r[k] * heSo * 1000) / 1000;
    return r;
  }
  /** chon: { id bộ phận: id dáng | null }. Trả về các dáng đã chọn, xếp theo thứ tự soi. */
  const daChon = chon => BO.map(b => chon[b.id]).filter(Boolean);
  const boCua = id => String(id).split('/')[0];
  /** Bộ phận thứ mấy trong lượt của nó, đếm từ 1. */
  const viTri = id => { const l = LUOT[1].includes(id) ? 1 : 2; return { luot: l, i: LUOT[l].indexOf(id) + 1, n: LUOT[l].length }; };
  const ke = (id, buoc) => { const { luot } = viTri(id), ds = LUOT[luot]; return ds[ds.indexOf(id) + buoc] || null; };
  /** Hai góc cần cho xem ở mỗi chỗ: góc đầu là nhìn thẳng, góc sau (nếu có) là nghiêng. */
  const gocNghieng = id => { const g = ND.timBo(id).gocXoay; return g[g.length - 1] || 62; };

  /** Dáng này có cần quay nghiêng mới thấy rõ không: xem thanh kéo mạnh nhất của nó. Bề ngang và độ vểnh thì nhìn thẳng rõ hơn. */
  const RO_KHI_THANG = ['tai_venh', 'mui_canh_rong', 'mui_dau_tron', 'tran_rong', 'dinh_tren', 'go_ma_rong', 'cam_rong', 'cam_goc', 'cam_nhon'];
  const canNghieng = id => { const d = id && ND.timDang(id); if (!d || ND.timBo(boCua(id)).gocXoay.length < 2) return false; const [k] = Object.entries(d.hinh).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0]; return !RO_KHI_THANG.includes(k); };

  return { HE_SO, BO: BO.map(b => b.id), LUOT, ghep, daChon, boCua, viTri, ke, gocNghieng, canNghieng };
});
