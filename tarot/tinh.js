/* Phép tính của môn Tarot: xáo, cắt, xuôi ngược, và mấy phép đếm trên bàn. Không đụng tới hình hay chữ, chạy được cả trong node.
 *
 *  - Ngẫu nhiên lấy từ crypto.getRandomValues, bỏ số lẻ để không lá nào được lợi (hàm soNguyen).
 *  - Xáo kiểu Fisher–Yates. Xuôi hay ngược mỗi bên một nửa, tung riêng cho từng lá. Đây là quy ước của trang, Waite không nói tỉ lệ.
 *  - chuanBi() định xong thứ tự và chiều của MỌI lá trước khi khách được chọn. Lá úp thứ i trên bàn chính là la[i], chạm lá nào ra lá đó.
 *  - Mười lá: lá chủ lấy ra trước, xáo 77 lá còn lại rồi cắt ba lần (Waite, Phần III, mục 7).
 *
 * TinhTarot.chuanBi('celtic', { laChu: 10, laNguoc: true }) -> { cach, laChu, la: [{ thuTu, nguoc }, ...] }
 * TinhTarot.cat(la, k)     cắt ở lá thứ k: phần trên xuống dưới
 * TinhTarot.dem(ds, LA)    đếm trên bàn: từng chất, Ẩn chính, lá ngược, và các số ra nhiều lần
 */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(root.crypto || (node ? require('node:crypto').webcrypto : null));
  if (node) module.exports = api;
  root.TinhTarot = api;
})(typeof self !== 'undefined' ? self : globalThis, function (mat) {
  'use strict';
  const SO_LA = 78, CACH = { motLa: 1, baLa: 3, celtic: 10 };

  // số ngẫu nhiên của máy, mỗi lần xin một nắm cho nhanh; dùng số nào xoá số ấy
  const nam = new Uint32Array(256); let con = 0;
  function so32() { if (!con) { mat.getRandomValues(nam); con = nam.length; } const x = nam[--con]; nam[con] = 0; return x; }

  // số nguyên từ 0 tới n - 1, mọi số có cơ hội như nhau
  function soNguyen(n) {
    if (!(n > 0 && n <= 4294967296)) throw new RangeError('soNguyen cần n từ 1 tới 2^32.');
    if (!mat || !mat.getRandomValues) throw new Error('Trình duyệt không có crypto.getRandomValues, không xáo công bằng được.');
    const tran = 4294967296 - (4294967296 % n); let x; do x = so32(); while (x >= tran);
    return x % n;
  }
  function xao(ds) { const a = ds.slice(); for (let i = a.length - 1; i > 0; i--) { const j = soNguyen(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cat(ds, k) { return ds.slice(k).concat(ds.slice(0, k)); }
  // chỗ cắt: đâu cũng được, chỉ chừa hai đầu cho ra một xấp bài thật
  const choCat = n => 8 + soNguyen(n - 16);

  function chuanBi(cach, { laChu = null, laNguoc = true } = {}) {
    if (!CACH[cach]) throw new Error('Không có cách trải: ' + cach);
    if (cach !== 'celtic') laChu = null;
    const bo = []; for (let i = 0; i < SO_LA; i++) if (i !== laChu) bo.push(i);
    return { cach, laChu, la: xao(bo).map(thuTu => ({ thuTu, nguoc: laNguoc && soNguyen(2) === 1 })) };
  }

  function dem(ds, LA) {
    const d = { chinh: 0, gay: 0, coc: 0, kiem: 0, tien: 0, nguoc: 0, lap: [] }, so = {};
    for (const r of ds) { const l = LA[r.thuTu]; d[l.bo]++; if (r.nguoc) d.nguoc++; if (l.bo !== 'chinh') (so[l.so] = so[l.so] || []).push(r); }
    for (const k in so) if (so[k].length > 1) d.lap.push({ so: +k, la: so[k], xuoi: so[k].filter(r => !r.nguoc).length, nguoc: so[k].filter(r => r.nguoc).length });
    d.lap.sort((a, b) => b.la.length - a.la.length || b.so - a.so); return d;
  }
  return { SO_LA, CACH, soNguyen, xao, cat, choCat, chuanBi, dem };
});
