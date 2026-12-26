/* Khuôn mặt vẽ bằng nét bút lông, lấy thẳng từ khối đất của khuon-mat.js nên dáng nào cũng khớp với hình 3D.
   Dùng cho hình nhỏ lúc chọn, bản đồ khuôn mặt, và cả khuôn mặt chính khi máy không dựng được 3D. Chạy được trong node.
     NetVe.ve(thanh, { nhin: 'thang' | 'nghieng', khung: [x, y, rộng, cao], boc: id bộ phận cần tô rõ }) -> chuỗi <svg>
     NetVe.hinhNho(id bộ phận, thanh) -> chuỗi một hoặc hai <svg> cắt sát bộ phận ấy
   Trục y của svg hướng xuống nên mọi y đổi dấu. Nhìn nghiêng thì mũi quay sang phải. */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports, api = factory(node ? require('./khuon-mat.js') : root.KhuonMat);
  if (node) module.exports = api; root.NetVe = api;
})(typeof self !== 'undefined' ? self : globalThis, function (KM) {
  'use strict';
  const { abs, max, min, exp, cos, sin, hypot, pow, atan2, PI } = Math, TAU = PI * 2, G = (d, s) => exp(-(d * d) / (2 * s * s));
  const YM = KM.YM, MW = .186, so = x => (Math.round(x * 2e3) / 2e3).toString();
  const khep = x => { const a = abs(x) / MW, t = max(0, min(1, (a - .30) / .76)); return YM - .0055 * G(x, .030) + .0035 * G(a - .42, .2) + .028 * t * t * (3 - 2 * t); };
  const moiTren = x => khep(x) + .047 * pow(max(0, 1 - pow(abs(x) / MW, 1.75)), .9) * (1 - .20 * G(x, .020)) + .0035 * G(abs(x) - .042, .016);
  const moiDuoi = x => khep(x) - .061 * pow(max(0, 1 - pow(abs(x) / MW / .97, 2.1)), .78);

  /* ---------- lấy nét từ khối đất ---------- */
  let M = null; const kho = new Map();
  function layNet(v) {
    const khoa = JSON.stringify(v); if (kho.has(khoa)) return kho.get(khoa); if (!M) M = KM.tao('nhe'); M.nan(v);
    const { dau, may, mi, tai } = M.khoi, W = M.W, NH = M.NH, d = dau.dich, NC = W / 2 + 1, hang = j => j / (NH - 1) * 112;
    // dời một điểm trên mặt gốc theo các thanh, như lưới 3D
    const day = Object.keys(v).filter(k => KM.D[k] && v[k]), o = [0, 0, 0];
    const dich = (x, y, z) => { let a = x, b = y, c = z; for (const k of day) { const r = KM.lech(k, x, y, z), h = KM.manh(k, v[k]); a += r[0] * h; b += r[1] * h; c += r[2] * h; } return [a, b, c]; };
    // đường viền nhìn thẳng: đỉnh xa nhất theo từng hướng quanh giữa mặt
    const NB = 96, R = new Float64Array(NB), CY = .14; for (let j = 0; j < NH; j++) { if (hang(j) < 17) continue; for (let i = 0; i < W; i++) { const q = (j * W + i) * 3, x = d[q], y = d[q + 1] - CY, b = ((Math.round((atan2(y, x) + PI) / TAU * NB) % NB) + NB) % NB, r = hypot(x, y); if (r > R[b]) R[b] = r; } }
    for (let b = 0; b < NB; b++) if (!R[b]) { let p = b, q = b; while (!R[(p + NB) % NB]) p--; while (!R[q % NB]) q++; R[b] = (R[(p + NB) % NB] + R[q % NB]) / 2; }
    const vien = []; for (let b = 0; b < NB; b++) { const r = (R[(b + NB - 1) % NB] + 2 * R[b] + R[(b + 1) % NB]) / 4, a = b / NB * TAU - PI; vien.push([cos(a) * r, CY + sin(a) * r]); }
    const cot = (i, tu) => { const P = []; for (let j = tu; j < NH; j++) { const q = (j * W + i) * 3; P.push([d[q + 2], d[q + 1]]); } return P; };
    const vong = (k, n, r, buoc = 1) => [0, 1].map(s => { const P = [], b = M.khoi[k].dich, w = k === 'tai' ? 60 : KM.NG; for (let i = 0; i < w; i += buoc) { const q = (s * n + r * w + i) * 3; P.push([b[q], b[q + 1], b[q + 2]]); } return P; });
    const nMay = may.n / 2, nMi = mi.n / 2, nTai = tai.n / 2;
    const mayV = [0, 1].map(s => { const T = [], D_ = []; for (let i = 0; i <= KM.NM; i += 2) for (const [k, A] of [[KM.KM - 1, T], [0, D_]]) { const q = (s * nMay + i * KM.KM + k) * 3; A.push([may.dich[q], may.dich[q + 1], may.dich[q + 2]]); } return [T, D_]; });
    const kq = { v, dich, vien, truoc: cot(0, 0), sau: cot(NC - 1, 0), may: mayV, mat: vong('mi', nMi, 1, 2), nep: vong('mi', nMi, 4, 2), tai: vong('tai', nTai, 20, 2), taiTrong: vong('tai', nTai, 13, 2), taiLong: vong('tai', nTai, 6, 3), hang };
    if (kho.size > 90) kho.delete(kho.keys().next().value); kho.set(khoa, kq); return kq;
  }

  /* ---------- nét bút ---------- */
  const muot = (P, S = 5) => { const n = P.length - 1, L = []; for (let i = 0; i < n; i++) { const a = P[max(i - 1, 0)], b = P[i], c = P[i + 1], e = P[min(i + 2, n)]; for (let k = 0; k < S; k++) { const t = k / S, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t); L.push([f(0), f(1)]); } } L.push(P[n]); return L; };
  const noi = (P, kin) => 'M' + P.map(p => so(p[0]) + ' ' + so(-p[1])).join('L') + (kin ? 'Z' : '');
  // nét có đầu đậm, giữa phình, đuôi vuốt nhọn; r là nửa bề dày nét
  function net(P, r, dau = .55, duoi = .14, lop = 'n1', S = 4) {
    const L = muot(P, S), A = [], B = [], n = L.length - 1; if (n < 1) return '';
    L.forEach((p, i) => { const a = L[max(i - 1, 0)], b = L[min(i + 1, n)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, w = r * (dau + (1 - dau) * sin(min(t * 2.4, 1) * PI / 2)) * (duoi + (1 - duoi) * sin(min((1 - t) * 2.2, 1) * PI / 2)); A.push([p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]); B.unshift([p[0] + (b[1] - a[1]) / l * w, p[1] - (b[0] - a[0]) / l * w]); });
    return `<path class="${lop}" d="${noi(A.concat(B), true)}"/>`;
  }
  const to = (P, lop) => `<path class="${lop}" d="${noi(P, true)}"/>`, lat = P => P.map(p => [-p[0], p[1]]), hai = (P, ...k) => net(P, ...k) + net(lat(P), ...k);
  let dem = 0;

  function thang(N, day) {
    const { v, dich } = N, m = (x, y, z) => dich(x, y, z), g = k => v[k] || 0; let s = '';
    // tai nằm sau mặt
    N.tai.forEach((P, i) => { s += to(P, 'da') + net([...P, P[0]], day * .85, .8, .7, 'n1', 2) + net(N.taiTrong[i].slice(2, 17), day * .5, .5, .2, 'n2', 2); });
    const TD = [[0, .67, .54], [.10, .682, .53], [.20, .668, .49], [.30, .636, .42], [.362, .575, .36], [.405, .47, .29], [.436, .34, .21], [.455, .22, .10]].map(p => m(...p)), toc = [...lat(TD).reverse(), ...TD.slice(1)];
    const duoi = TD[TD.length - 1][1], n = N.vien.length, phai = N.vien.map((p, i) => i).filter(i => N.vien[i][0] > 0 && N.vien[i][1] < duoi).sort((a, b) => N.vien[b][1] - N.vien[a][1]).map(i => N.vien[i]), trai = N.vien.filter(p => p[0] <= 0 && p[1] < duoi).sort((a, b) => a[1] - b[1]);
    s += to(N.vien, 'toc') + to([...toc, ...phai, ...trai], 'da');
    // sợi tóc
    for (let i = 0; i < 9; i++) { const x = .03 + i * .042, a = m(x, .69 - 1.55 * pow(max(0, x - .13), 2), .5); s += hai([a, [a[0] * 1.02 + .004, a[1] + .09 - i * .004], [a[0] * .86 + .01, a[1] + .20 - i * .012]], day * .42, .4, .1, 'n3', 3); }
    s += net([...trai.slice().reverse().slice(0, 1), ...trai.slice().reverse(), ...phai.slice().reverse()].filter((p, i, A) => !i || hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > .004), day * 1.05, .6, .6, 'n1 vien-mat', 2) + net(toc, day * .8, .5, .5, 'n1', 3);
    // mày, mắt gói chung một cụm: hình nhỏ của mũi cất cụm này đi, kẻo hai con mắt bị khung cắt đôi
    s += '<g class="cum-mat">'; N.may.forEach(([T, D]) => { s += to([...T, ...D.slice().reverse()], 'may'); });
    // mắt
    N.mat.forEach((P, i) => { const h = P.length / 2, id = 'mv' + (++dem), k = i ? -1 : 1, c = m(k * .232, .128, .5), tren = P.slice(0, h + 1), dq = [...P.slice(h), P[0]];
      s += `<clipPath id="${id}"><path d="${noi(P, true)}"/></clipPath>` + to(P, 'trong') + `<g clip-path="url(#${id})"><circle class="den" cx="${so(c[0])}" cy="${so(-c[1])}" r=".042"/><circle class="sang" cx="${so(c[0] - .013)}" cy="${so(-c[1] - .013)}" r=".0075"/></g>` + net(tren, day * 1.05, .9, .8, 'n1', 2) + net(dq, day * .55, .5, .5, 'n1', 2) + net(N.nep[i].slice(3, h - 2), day * .42, .3, .3, 'n2', 2);
      if (g('mat_cuoi') > .1) s += net(N.nep[i].slice(h + 4, 2 * h - 3), day * .5, .2, .2, 'n2', 2); });
    s += '</g>';
    // mũi
    const go = y => .016 * g('mui_go') * G(y - .045, .030), song = max(0, .55 + .45 * g('mui_song_cao')), hech = max(0, g('mui_hech'));
    s += `<g opacity="${so(min(1, .35 + song * .6))}">` + net([m(.052, .165, .50), m(.036, .09, .56), [m(.032, .045, .58)[0] + go(.045), .045], m(.034, -.03, .60), m(.047, -.085, .60)], day * .55, .3, .1, 'n2') + '</g>';
    if (g('mui_go') > .2) s += net([[-.026, .078], [-.004, .058 + .004], [.024, .072]], day * .5, .3, .3, 'n2');
    s += hai([m(.092, -.082, .57), m(.114, -.106, .56), m(.119, -.140, .56), m(.104, -.167, .56), m(.080, -.170, .58)], day * .8, .3, .5, 'n1') + hai([m(.080, -.170, .58), m(.058, -.183 + .018 * hech, .60), m(.034, -.178 + .010 * hech, .62), m(.020, -.186, .62)], day * .75, .5, .4, 'n1') + net([m(-.022, -.186, .62), m(0, -.196, .62), m(.022, -.186, .62)], day * .7, .6, .6, 'n1');
    for (const k of [1, -1]) { const c = m(k * .046, -.170, .62); s += `<ellipse class="lo" cx="${so(c[0])}" cy="${so(-c[1] + .004)}" rx=".0165" ry="${so(.0050 + .0085 * hech)}" transform="rotate(${k * 14} ${so(c[0])} ${so(-c[1])})"/>`; }
    if (g('mui_dau_tron') > .2 || g('mui_canh_rong') > .3) s += hai([m(.040, -.080, .62), m(.056, -.108, .62), m(.048, -.146, .62)], day * .42, .3, .2, 'n2');
    // miệng
    const X = Array.from({ length: 21 }, (_, i) => -MW + i / 20 * 2 * MW), T = X.map(x => m(x, moiTren(x), .56)), D = X.map(x => m(x, moiDuoi(x), .56)), K = X.map(x => m(x, khep(x), .56));
    s += to([...T, ...K.slice().reverse()], 'moi') + to([...K, ...D.slice().reverse()], 'moi') + net(K, day * .95, .35, .35, 'n1', 2) + net(T, day * .5, .2, .2, 'n1', 2) + net(D, day * .6, .25, .25, 'n1', 2);
    s += hai([m(.014, -.215, .58), m(.018, -.272, .58)], day * .34, .3, .3, 'n3') + net([m(-.05, -.438, .52), m(0, -.446, .52), m(.05, -.438, .52)], day * .45, .2, .2, 'n2');
    // gò má, hàm
    const cao = max(0, g('go_ma_cao')); s += `<g opacity="${so(min(1, .16 + cao * .9))}">` + hai([m(.405, .045, .28), m(.372, -.030, .36), m(.318, -.082, .42), m(.258, -.108, .46)], day * .7, .2, .1, 'n2') + '</g>';
    if (g('cam_dua') > .2) s += net([m(-.075, -.505, .5), m(0, -.488, .5), m(.075, -.505, .5)], day * .5, .2, .2, 'n2'); 
    return s;
  }

  function nghieng(N, day) {
    const { dich, truoc, sau, hang } = N, z = (x, y, c) => { const r = dich(x, y, c); return [r[2], r[1]]; }; let s = '';
    const co = truoc.map((p, j) => p).filter(p => p[1] > -.9), lung = sau.filter(p => p[1] > -.9), vong = [...co, ...lung.slice().reverse()];
    s += to(vong, 'da');
    const chan = [[0, .67, .545], [.22, .655, .47], [.345, .59, .36], [.42, .42, .25], [.455, .24, .16], [.47, .205, .04], [.47, .15, -.08], [.44, -.05, -.17], [.36, -.30, -.27]].map(p => z(...p));
    // tóc: từ chân tóc trước trán, vòng qua đỉnh xuống gáy
    const iT = co.findIndex(p => p[1] >= chan[0][1] && p[0] > .2), tren = [...co.slice(iT), ...lung.slice().reverse().filter(p => p[1] > -.33)];
    s += to([...tren, ...chan.slice().reverse()], 'toc') + net(chan, day * .8, .5, .4, 'n1', 3);
    for (let i = 0; i < 8; i++) { const t = i / 8, a = [chan[2][0] + (chan[5][0] - chan[2][0]) * t, chan[2][1] + (chan[5][1] - chan[2][1]) * t], e = [-.28, .86]; s += net([a, [a[0] + (e[0] - a[0]) * .5 + .02, a[1] + (e[1] - a[1]) * .5 + .05 * (1 - t)], [a[0] + (e[0] - a[0]) * .9, a[1] + (e[1] - a[1]) * .9]], day * .42, .3, .1, 'n3', 4); }
    s += net(co.filter((p, i) => i % 1 === 0), day * 1.1, .7, .7, 'n1', 1) + net(lung, day * 1.0, .7, .7, 'n1', 1);
    // hàm
    s += net([z(.44, -.17, -.02), z(.40, -.30, .03), z(.32, -.43, .13), z(.20, -.535, .30)], day * .6, .2, .1, 'n2');
    // tai
    { const P = N.tai[0].map(p => [p[2], p[1]]), T = N.taiTrong[0].map(p => [p[2], p[1]]), L = N.taiLong[0].map(p => [p[2], p[1]]); s += to(P, 'da') + net([...P, P[0]], day * .95, .7, .6, 'n1', 2) + net(T.slice(1, 19), day * .6, .5, .2, 'n2', 2) + net(L.slice(5, 18), day * .6, .3, .3, 'n2', 3); }
    // mày, mắt
    { const [T, D] = N.may[0]; s += to([...T, ...D.slice().reverse()].map(p => [p[2], p[1]]), 'may'); const P = N.mat[0].map(p => [p[2], p[1]]), h = P.length / 2; const tr = P.slice(0, 11), du = [P[0], ...P.slice(h + 4).reverse()]; s += to(P.slice(0, 11).concat(P.slice(h + 4)), 'trong') + `<ellipse class="den" cx="${so(P[8][0] - .016)}" cy="${so(-.128 - .002)}" rx=".013" ry=".033"/>` + net(tr, day, .8, .6, 'n1', 2) + net(du, day * .55, .5, .4, 'n1', 2) + net(N.nep[0].slice(1, 10).map(p => [p[2], p[1]]), day * .45, .3, .2, 'n2', 2); }
    // cánh mũi, miệng
    s += net([z(.095, -.082, .555), z(.116, -.110, .530), z(.119, -.144, .530), z(.104, -.170, .555), z(.082, -.172, .590)], day * .8, .3, .4, 'n1') + net([z(.05, -.176, .605), z(.040, -.170, .630)], day * .8, .6, .4, 'n1');
    const gan = y => co.reduce((a, p) => abs(p[1] - y) < abs(a[1] - y) && p[0] > .3 ? p : a, [0, 99]), K = z(.184, khep(.184), .46), F = gan(z(0, YM, .56)[1]);
    { const Mt = [z(.150, moiTren(.150), .49), z(.10, moiTren(.10), .55), z(.05, moiTren(.05), .58)], Md = [z(.150, moiDuoi(.150), .48), z(.10, moiDuoi(.10), .54), z(.05, moiDuoi(.05), .57)]; s += to([K, ...Mt, F], 'moi') + to([K, ...Md, F], 'moi') + net([K, z(.10, khep(.10), .545), [F[0] - .006, F[1]]], day * .9, .3, .7, 'n1', 4) + net([K, ...Mt], day * .4, .2, .3, 'n2', 3) + net([K, ...Md], day * .45, .2, .3, 'n2', 3); }
    return s;
  }

  const CA_MAT = [-.66, -.82, 1.32, 1.96], CA_NGHIENG = [-.86, -.82, 1.72, 1.96];
  /** Trả về chuỗi svg. khung tính theo thước khuôn mặt (y hướng lên): [trái, dưới, rộng, cao]. */
  function ve(v, { nhin = 'thang', khung, day = .0085, lop = '', them = '' } = {}) {
    const N = layNet(v || {}), k = khung || (nhin === 'thang' ? CA_MAT : CA_NGHIENG);
    return `<svg class="net-ve ${lop}" viewBox="${so(k[0])} ${so(-k[1] - k[3])} ${so(k[2])} ${so(k[3])}" aria-hidden="true" focusable="false">${nhin === 'thang' ? thang(N, day) : nghieng(N, day)}${them}</svg>`;
  }
  // chỗ cắt cho từng bộ phận: [góc nhìn, khung, nửa bề dày nét]
  const CAT = {
    'long-may': [['thang', [-.385, .045, .77, .355], .0060]], mat: [['thang', [-.37, -.02, .74, .40], .0062]],
    mui: [['thang', [-.21, -.28, .42, .50], .0062], ['nghieng', [.36, -.28, .42, .50], .0062]], mieng: [['thang', [-.28, -.505, .56, .285], .0052]],
    tai: [['thang', [-.72, -.42, 1.44, .96], .0105], ['nghieng', [-.42, -.33, .62, .74], .0075]], tran: [['thang', [-.56, .06, 1.12, 1.02], .0095], ['nghieng', [-.10, .06, .82, 1.02], .0095]],
    'an-duong': [['thang', [-.33, .02, .66, .40], .0062]], 'go-ma': [['thang', [-.60, -.66, 1.20, 1.10], .0095]], cam: [['thang', [-.50, -.76, 1.0, .72], .0085], ['nghieng', [.0, -.76, .80, .72], .0085]],
    'dang-mat': [['thang', [-.62, -.70, 1.24, 1.78], .0125]], 'tam-dinh': [['thang', [-.62, -.76, 1.24, 1.84], .0125]]
  };
  const vachDinh = v => { const N = layNet(v), y = [.247, -.187].map(q => N.dich(0, q, .5)[1]), a = [N.dich(0, .68, .5)[1], ...y, N.dich(0, -.62, .4)[1]]; return a; };
  function hinhNho(id, v) {
    return CAT[id].map(([nhin, khung, day]) => { let them = ''; if (id === 'tam-dinh') them = vachDinh(v).map(y => `<path class="vach" d="M-.6 ${so(-y)}H.6"/>`).join(''); return ve(v, { nhin, khung, day, lop: (khung[2] < .8 ? 'nho sat' : 'nho') + (id === 'mieng' ? ' giau-vien' : id === 'mui' ? ' giau-mat' : ''), them }); }).join('');
  }
  return { ve, hinhNho, vachDinh, CAT, layNet };
});
