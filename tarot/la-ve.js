/* Lấy mặt bài từ bo-bai.js (window.BoBai = { ve(id), lung() }, mỗi lá là một chuỗi SVG 300 x 500) rồi đưa ra ảnh cho phần chữ và canvas cho cảnh 3D.
   Lá nào chưa vẽ, hay thiếu cả tệp bo-bai.js, thì dùng mặt bài tạm có số, tên và hình hiệu của chất.
     LaVe.anh('chinh-13')            -> địa chỉ ảnh cho thẻ <img>, mỗi lá chỉ dựng một lần
     await LaVe.canvas('chinh-13', 600) -> canvas rộng 600 điểm cho WebGL; 'lung' là lưng bài */
(function () {
  'use strict';
  const kho = new Map(), thoat = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const HIEU = {                                             // bốn chất và mặt trời của Ẩn chính, vẽ quanh gốc, rộng chừng 200
    chinh: '<circle r="46"/>' + Array.from({ length: 16 }, (_, i) => `<path d="M-7-54L0${i % 2 ? '-84' : '-104'} 7-54z" transform="rotate(${i * 22.5})"/>`).join(''),
    gay: '<rect x="-11" y="-104" width="22" height="208" rx="11"/><path d="M11-52q42-6 48-44-44 2-48 44zM-11-8q-42-6-48-44 44 2 48 44zM11 40q42-6 48-44-44 2-48 44z"/>',
    coc: '<path d="M-62-84H62Q62 4 12 18V62H46V84H-46V62H-12V18Q-62 4-62-84z"/>', kiem: '<path d="M0-108L15-78V34H46V54H12V104H-12V54H-46V34H-15V-78z"/>',
    tien: '<path fill-rule="evenodd" d="M0-86A86 86 0 1 0 0 86 86 86 0 0 0 0-86zM0-66L39 54-63-20H63L-39 54z"/>'
  };
  function tam(ma) {
    const N = window.NoiDung, l = N.la(ma), mau = { chinh: '#0d5a42', gay: '#8c2a14', coc: '#1c3c6e', kiem: '#3a2b52', tien: '#7a5410' }[l.bo];
    const ten = l.tenViet.length > 14 ? [l.tenViet.slice(0, l.tenViet.lastIndexOf(' ', 14)), l.tenViet.slice(l.tenViet.lastIndexOf(' ', 14) + 1)] : [l.tenViet];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><rect width="300" height="500" rx="15" fill="#f4e8cc"/><rect x="14" y="14" width="272" height="472" rx="9" fill="${mau}"/><rect x="21" y="21" width="258" height="458" rx="5" fill="none" stroke="#e3b04b" stroke-width="2.5"/><g transform="translate(150 224)" fill="#e9bd62">${HIEU[l.bo]}</g><g font-family="'Times New Roman', serif" text-anchor="middle"><text x="150" y="76" font-size="40" font-weight="700" fill="#f4e8cc">${thoat(l.soTrenBai || (l.hang ? window.NoiDung.HANG[l.hang].ten : l.so))}</text>${ten.map((t, i) => `<text x="150" y="${408 - (ten.length - 1) * 14 + i * 32}" font-size="28" font-weight="700" fill="#f4e8cc">${thoat(t)}</text>`).join('')}<text x="150" y="456" font-size="17" fill="#f0d9a4">${thoat(l.tenAnh)}</text></g></svg>`;
  }
  const lungTam = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><defs><pattern id="t" width="30" height="50" patternUnits="userSpaceOnUse"><path d="M15 0L30 25 15 50 0 25z" fill="none" stroke="#c98f3c" stroke-opacity=".5" stroke-width="1.6"/></pattern></defs><rect width="300" height="500" rx="15" fill="#f4e8cc"/><rect x="13" y="13" width="274" height="474" rx="9" fill="#5b1440"/><rect x="13" y="13" width="274" height="474" rx="9" fill="url(#t)"/><rect x="22" y="22" width="256" height="456" rx="5" fill="none" stroke="#e3b04b" stroke-width="3"/><ellipse cx="150" cy="250" rx="86" ry="118" fill="#0c5a40" stroke="#e3b04b" stroke-width="4"/><g transform="translate(150 250) scale(.72)" fill="#e9bd62">${HIEU.chinh}</g></svg>`;

  // coTen = false: bỏ chữ tên lá, để tự viết bằng phông của trang
  function svg(ma, coTen = true) {
    let x = null; try { const B = window.BoBai; if (B) x = ma === 'lung' ? B.lung() : B.ve(ma, coTen); } catch (e) { console.warn('Chưa vẽ được lá', ma, e); }
    if (!x || !/<svg/.test(x)) x = ma === 'lung' ? lungTam() : tam(ma);
    if (coTen && ma !== 'lung') x = x.replace(/(<text[^>]*class="ten-la"[^>]*>)[^<]*/, (_, d) => d + thoat(window.NoiDung.la(ma).tenViet));   // tên trên tranh luôn là tên dùng trong lời đọc
    if (!/xmlns=/.test(x.slice(0, 400))) x = x.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    return x;
  }
  // Firefox cần bề rộng, bề cao ghi rõ trên thẻ svg thì mới vẽ được vào canvas
  const coCo = (x, w) => x.replace(/<svg([^>]*)>/, (_, t) => `<svg${t.replace(/\s(width|height)="[^"]*"/g, '')} width="${w}" height="${Math.round(w / .6)}">`);
  const diaChi = x => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x);
  function anh(ma) { if (!kho.has(ma)) kho.set(ma, URL.createObjectURL(new Blob([coCo(svg(ma), 300)], { type: 'image/svg+xml' }))); return kho.get(ma); }
  async function canvas(ma, w) {
    const O = window.BoBai && window.BoBai.TEN, tuViet = !!O && ma !== 'lung', phong = tuViet && (cx => (O.kieu || '600') + ' ' + cx + 'px ' + O.phong), i = new Image(), h = Math.round(w / .6); await new Promise((ok, hong) => { i.onload = ok; i.onerror = () => hong(new Error('Không dựng được ảnh lá ' + ma)); i.src = diaChi(coCo(svg(ma, !tuViet), w)); });
    if (i.decode) await i.decode().catch(() => {});
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(i, 0, 0, w, h);
    if (tuViet) {                                            // ảnh SVG không thấy phông của trang, nên tên lá viết thẳng lên canvas
      const ten = window.NoiDung.la(ma).tenViet, k = w / 300; let co = O.co; if (document.fonts) await Promise.race([document.fonts.load(phong(20), ten), new Promise(q => setTimeout(q, 700))]).catch(() => {});
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = O.mau; x.font = phong(co * k); const rong = x.measureText(ten).width; if (rong > 246 * k) x.font = phong(co * k * 246 * k / rong); x.fillText(ten, O.x * k, O.y * k);
    }
    return c;
  }
  /** Ảnh cỡ lớn có tên lá đúng phông của trang, dựng một lần cho mỗi lá. Không có phông hay không vẽ được thì trả về null. */
  const khoNet = new Map();
  function anhNet(ma) {
    if (!khoNet.has(ma)) khoNet.set(ma, !(window.BoBai && window.BoBai.TEN) ? Promise.resolve(null) : canvas(ma, 600).then(c => new Promise(ok => c.toBlob(b => ok(b ? URL.createObjectURL(b) : null), 'image/webp', .92))));
    return khoNet.get(ma);
  }
  window.LaVe = { anh, anhNet, canvas, svg, HIEU };
})();
