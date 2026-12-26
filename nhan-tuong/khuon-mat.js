/* Khuôn mặt đất nung đổi hình: lưới gốc (khuon-mat-luoi.js) và cách mỗi thanh kéo lưới ấy đi. Chỉ là phép tính, chạy được cả trong node; chất liệu và cảnh nằm ở canh.js.
   Dùng: const m = KhuonMat.tao('ky');            // 'ky' cho máy bàn, 'nhe' cho điện thoại
         m.khoi  = { dau, may, mi, trong, tai }   // mỗi khối { n, chi, goc, dich, khuat }, goc và dich là Float32Array 3 số một đỉnh
         m.nan({ may_cong: .9, ... })             // tính chỗ đứng mới của mọi đỉnh vào khoi.*.dich; thanh không ghi là 0
   Tên và nghĩa từng thanh: NoiDung.THANH. Đơn vị: bề ngang mặt ở gò má bằng 1; mốc dọc ghi ở nguon/nan-mat.cjs. */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports, api = factory(node ? require('./khuon-mat-luoi.js') : root.LUOI_MAT);
  if (node) module.exports = api; root.KhuonMat = api;
})(typeof self !== 'undefined' ? self : globalThis, function (L) {
  'use strict';
  const { sqrt, abs, min, max, exp, hypot, sin, cos, sign, pow, PI } = Math, TAU = PI * 2;
  const G = (d, s) => exp(-(d * d) / (2 * s * s)), kep = (x, a, b) => min(b, max(a, x)), ss = (a, b, x) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const YM = L.YM, MAT = L.mat;
  const giai = s => { if (typeof Buffer !== 'undefined' && Buffer.from) { const b = Buffer.from(s, 'base64'), u = new Uint8Array(b.length); u.set(b); return u; } const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };

  /* ---------- mặt đất quanh mắt và mày: z theo (x, y) ---------- */
  const C = L.cao, Z = new Int16Array(giai(C.z).buffer);
  function cao(x, y) {                                        // nội suy bậc ba cho trơn
    const u = kep((abs(x) - C.X0) / (C.X1 - C.X0) * (C.NX - 1), 0, C.NX - 1.001), v = kep((y - C.Y0) / (C.Y1 - C.Y0) * (C.NY - 1), 0, C.NY - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j;
    const lay = (p, q) => Z[kep(q, 0, C.NY - 1) * C.NX + (p < 0 ? -p : min(p, C.NX - 1))], cr = (p0, p1, p2, p3, t) => p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    const h = [-1, 0, 1, 2].map(k => cr(lay(i - 1, j + k), lay(i, j + k), lay(i + 1, j + k), lay(i + 2, j + k), a)); return cr(h[0], h[1], h[2], h[3], b) / L.co;
  }
  const K8 = giai(C.k); function khuatTai(x, y) { const u = kep((abs(x) - C.X0) / (C.X1 - C.X0) * (C.NX - 1), 0, C.NX - 1.001), v = kep((y - C.Y0) / (C.Y1 - C.Y0) * (C.NY - 1), 0, C.NY - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * C.NX + i; return ((K8[q] * (1 - a) + K8[q + 1] * a) * (1 - b) + (K8[q + C.NX] * (1 - a) + K8[q + C.NX + 1] * a) * b) / 255; }
  const phap = (x, y) => { const e = .006, a = -(cao(x + e, y) - cao(x - e, y)) / (2 * e), b = -(cao(x, y + e) - cao(x, y - e)) / (2 * e), l = hypot(a, b, 1); return [a / l, b / l, 1 / l]; };

  /* ---------- thanh của khối đầu: (x, y, z) gốc -> độ lệch khi thanh bằng 1, ghi vào o ----------
     Công thức lấy từ nguon-cac-mon/nhan-tuong-viec.md mục 7, chỉnh số cho hợp lưới này; thêm phần chặn theo z để nét ở mặt không kéo theo gáy và cổ. */
  const o = [0, 0, 0], ra = (a, b, c) => { o[0] = a; o[1] = b; o[2] = c; }, truoc = z => ss(.02, .30, z), co = y => ss(-1.0, -.66, y);
  const D = {
    mui_song_cao: (x, y, z) => ra(0, 0, .048 * G(x, .044) * ss(.28, .17, y) * ss(-.135, -.03, y) * truoc(z)),
    mui_dau_tron: (x, y, z) => { const g = G(hypot(x, y + .125), .064) * ss(.42, .56, z); ra(x * .46 * g, (y + .125) * .34 * g - .004 * g, .022 * g); },
    mui_canh_rong: (x, y, z) => ra(sign(x) * .038 * G(abs(x) - .092, .036) * G(y + .142, .042) * ss(.40, .52, z), 0, 0),
    mui_hech: (x, y, z) => { const g = G(x, .080) * G(y + .135, .052) * ss(.44, .60, z); ra(0, .056 * g * ss(-.25, -.17, y), -.010 * g); },
    mui_go: (x, y, z) => ra(0, 0, .040 * G(x, .032) * G(y - .040, .036) * truoc(z)),
    mieng_rong: (x, y, z) => ra(x * .40 * ss(.47, .15, abs(x)) * G(y - YM, .075) * truoc(z), 0, -.10 * max(0, abs(x) - .12) * G(y - YM, .05) * ss(.32, .2, abs(x)) * truoc(z)),
    moi_tren: (x, y, z) => { const g = (y > YM - .002 ? G(y - YM, .050) * ss(.212, .13, abs(x)) : 0) * truoc(z); ra(0, (y - YM) * .75 * g, .020 * g * ss(YM, YM + .018, y)); },
    moi_duoi: (x, y, z) => { const g = (y < YM + .002 ? G(y - YM, .058) * ss(.212, .13, abs(x)) : 0) * truoc(z); ra(0, (y - YM) * .70 * g, .022 * g * ss(YM, YM - .018, y)); },
    khoe_mieng: (x, y, z) => { const a = abs(x); ra(0, .046 * ss(.045, .185, a) * ss(.31, .20, a) * G(y - YM, .050) * truoc(z), 0); },
    mieng_goc: (x, y, z) => { const a = abs(x), g = G(a - .150, .030) * ss(.200, .182, a) * truoc(z); ra(0, kep((y - YM) / .012, -1, 1) * .021 * g * G(y - YM, .034), .017 * g * G(y - YM, .03)); },
    tran_rong: (x, y) => ra(x * .13 * G(y - .50, .17), 0, 0),
    tran_tron: (x, y, z) => { const a = abs(x), t = truoc(z); ra(0, -.075 * ss(.12, .34, a) * G(y - .62, .12) * t, .055 * G(x, .26) * G(y - .44, .12) * t); },
    go_ma_cao: (x, y, z) => { const g = G(abs(x) - .315, .078) * G(y + .005, .062) * ss(.05, .25, z); ra(sign(x) * .022 * g, .006 * g, .054 * g); },
    go_ma_rong: (x, y, z) => ra(x * .13 * G(y - .01, .115) * ss(-.35, 0, z), 0, 0),
    cam_rong: (x, y, z) => ra(x * (.42 * G(y + .55, .085) + .10 * G(y + .38, .10)) * ss(.02, .22, z), 0, 0),
    cam_nhon: (x, y, z) => ra(-x * .27 * G(y + .54, .15) * ss(.0, .2, z), -.028 * G(x, .10) * ss(-.50, -.62, y) * ss(.15, .32, z), 0),
    cam_goc: (x, y, z) => { const a = abs(x), m = ss(-.12, .12, z); ra(x * .24 * G(y + .455, .080) * m, -.032 * G(a - .215, .085) * ss(-.38, -.53, y) * m * ss(-.80, -.62, y), 0); },
    cam_dua: (x, y, z) => ra(0, .004 * truoc(z), .064 * G(x, .17) * ss(-.43, -.55, y) * ss(.16, .38, z)),
    dang_dai: (x, y) => ra(-x * .07 * co(y), y * .12 * co(y), 0),
    dang_ham: (x, y, z) => ra(x * .24 * G(y + .40, .14) * ss(-.24, .06, z), 0, 0),
    dang_day: (x, y, z) => { const m = ss(-.24, .06, z); ra(x * .13 * G(y + .27, .15) * m, -.01 * ss(-.5, -.62, y) * co(y), .032 * G(abs(x) - .25, .10) * G(y + .27, .12) * truoc(z)); },
    dinh_tren: (x, y) => ra(0, .105 * ss(.247, .66, y), 0),
    dinh_giua: (x, y) => ra(0, (.052 * ss(-.187, .247, y) - .052 * ss(.247, -.187, y)) * co(y), 0),
    dinh_duoi: (x, y) => ra(0, -.095 * ss(-.187, -.60, y) * co(y), 0)
  };
  const DAY = { moi_tren: 1.42, moi_duoi: 1.42 };            // làm dày môi thì đẩy mạnh hơn làm mỏng, cho môi dày khác hẳn miệng vuông khóe
  const manh = (k, v) => v > 0 && DAY[k] ? v * (1 + (DAY[k] - 1) * ss(.42, .9, v)) : v, DAU = Object.keys(D), RIENG = ['may_cong', 'may_day', 'may_dai', 'may_nghieng', 'may_cach', 'mat_dai', 'mat_mo', 'mat_nghieng', 'mat_cuoi', 'mat_nham', 'tai_dai', 'tai_venh', 'tai_cao', 'tai_to'];

  /* ---------- lông mày: một dải đất đắp nổi ---------- */
  const NM = 44, KM = 9;
  function may(v, P) {
    const Lm = .235 + .070 * v.may_dai, x0 = .105 + .035 * v.may_cach; let n = 0;
    for (const s of [1, -1]) for (let i = 0; i <= NM; i++) {
      const u = i / NM, x = x0 + u * Lm, y = .240 + (.0245 + .028 * v.may_cong) * 4 * pow(u, 1.15) * (1 - u) + .070 * v.may_nghieng * (u - .12);
      const h = (.0165 + .0125 * v.may_day) * pow(min(1, .34 + u * 3.0), .8) * sqrt(min(1, (u + .004) / .05)) * pow(max(0, 1 - pow(u, 3.4)), .75) * (1 - .30 * u) * 1.12, d = .0088 + .0030 * v.may_day;
      const N = phap(x, y), z = cao(x, y);
      for (let k = 0; k < KM; k++) { const q = -1 + 2 * k / (KM - 1), g = d * pow(max(0, 1 - q * q), .6) * min(1, h / .010) - .0012; P[n++] = s * (x + N[0] * g); P[n++] = y + h * q + N[1] * g; P[n++] = z + (cao(x, y + h * q) - z) + N[2] * g; }
    }
  }
  /* ---------- mắt (mat_nham: 1 là nhắm, chỉ cảnh màn đầu dùng, không có trong NoiDung.THANH): mí là một vành đất ôm khe mắt, vành ngoài hoà vào mặt; tròng là mặt cong nằm sau mí ---------- */
  const OX = .158, OY = .104, NG = 56, NR = 11, cau = (x, y) => .394 + .118 * sqrt(max(.02, 1 - ((x - MAT.x) / .170) ** 2 - ((y - MAT.y) / .150) ** 2));
  function mep(v, g) {                                        // một điểm trên mép khe mắt, góc g: 0 là khóe ngoài, PI là khóe trong
    const w = .100 + .020 * v.mat_dai, mo = .0312 + .0195 * v.mat_mo, lo = max(.0045, .58 * mo - .0240 * v.mat_cuoi), u = cos(g), t = sin(g), e = u < 0 ? 1.9 : 2.3;
    const c = pow(max(0, 1 - pow(abs(u), e)), .78);
    return [MAT.x + w * u, MAT.y + .034 * v.mat_nghieng * u + (t >= 0 ? mo * c * (1 + .06 * u) * (1 - v.mat_nham) - .0145 * c * v.mat_nham : -lo * c * (1 + .10 * u)) - .003 * G(u + 1, .16)];
  }
  function mi(v, P) {
    let n = 0;
    for (const s of [1, -1]) for (let r = 0; r <= NR; r++) for (let i = 0; i < NG; i++) {
      const g = i / NG * TAU, [mx, my] = mep(v, g), t = max(0, (r - 1) / (NR - 1)), tren = sin(g), ex = MAT.x + OX * cos(g), ey = MAT.y + OY * tren, k = pow(t, 1.25);
      const x = mx + (ex - mx) * k, y = my + (ey - my) * k; let z;
      if (r === 0) z = cau(mx, my) - .010;                      // mép trong lật vào sát tròng
      else {
        const day = .0135 + .003 * max(0, tren), cach = hypot(x - mx, y - my), b = ss(0, .92, t);
        z = (cau(x, y) + day) * (1 - b) + (cao(x, y) + .0030) * b;
        if (tren > 0) z -= .0085 * G(cach - .021, .0062) * ss(.05, .45, tren) * (1 - b * .6);                                 // nếp mí trên
        else { z += .0200 * v.mat_cuoi * G(cach - .018, .013) * ss(-.05, -.5, tren); z -= .0045 * G(cach - .040, .012) * ss(-.1, -.6, tren) * (.5 + 2 * v.mat_cuoi); }   // bọng dưới mắt
      }
      P[n++] = s * x; P[n++] = y; P[n++] = z;
    }
  }
  const NT = 9;                                               // tròng mắt lấp vừa khe mắt, thừa ra sau mí một chút
  function trong(v, P) { let n = 0; const cx = MAT.x, cy = MAT.y + .004; for (const s of [1, -1]) for (let r = 0; r <= NT; r++) for (let i = 0; i < NG; i++) { const [mx, my] = mep(v, i / NG * TAU), k = r / NT * 1.10, x = cx + (mx - cx) * k, y = cy + (my - cy) * k; P[n++] = s * x; P[n++] = y; P[n++] = cau(x, y); } }

  /* ---------- tai: hệ riêng u ra sau, v lên trên, w ra ngoài ---------- */
  const VT = [[-.004, .035], [.004, .095], [.028, .158], [.078, .200], [.136, .192], [.180, .140], [.192, .064], [.176, -.012], [.143, -.078], [.108, -.128], [.082, -.172], [.045, -.196], [.008, -.182], [-.006, -.140], [-.010, -.085], [-.012, -.025]], GA = 60, RA = 20, TC = [.078, .012];
  const vienTai = (() => { const n = VT.length, F = []; for (let i = 0; i < GA; i++) { const t = i / GA * n, k = t | 0, f = t - k, p = [-1, 0, 1, 2].map(q => VT[(k + q + n) % n]), c = q => p[1][q] + .5 * f * (p[2][q] - p[0][q] + f * (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q] + f * (3 * (p[1][q] - p[2][q]) + p[3][q] - p[0][q]))); F.push([c(0), c(1)]); } return F; })();
  const AT = (() => { const A = []; for (let r = 0; r <= RA; r++) for (let i = 0; i < GA; i++) {
    const k = pow(r / RA, .85), [eu, ev] = vienTai[i], u = TC[0] + (eu - TC[0]) * k, v = TC[1] + (ev - TC[1]) * k, R = hypot(eu - TC[0], ev - TC[1]), d = R * (1 - k);
    const dai = ss(-.085, -.135, v), vanh = (1 - dai) * ss(-.03, .012, u + max(0, v) * .5);                       // chỗ có vành: trừ dái tai và mép dính vào má
    let w = .010 + .026 * G(d - .013, .0135) * vanh - .016 * G(d - .042, .013) * vanh + .017 * G(d - .072, .014) * vanh * ss(-.12, -.04, v);
    w -= .034 * exp(-(((u - .052) / .036) ** 2 + ((v + .012) / .050) ** 2)); w += .018 * exp(-(((u - .004) / .015) ** 2 + ((v + .018) / .026) ** 2)); w += .012 * exp(-(((u - .056) / .022) ** 2 + ((v + .088) / .014) ** 2));
    w += .013 * dai * sqrt(max(0, 1 - pow(k, 4))); w -= .020 * pow(k, 16); A.push([u, v, w, dai]);
  } for (let r = 1; r <= 7; r++) for (let i = 0; i < GA; i++) { const k = 1 - r / 7 * .97, [eu, ev] = vienTai[i], u = TC[0] + (eu - TC[0]) * k, v = TC[1] + (ev - TC[1]) * k; A.push([u, v, -.010 - .030 * sin(min(1, r / 3) * PI / 2) - .012 * (1 - k), ss(-.085, -.135, v)]); } return A; })();
  let BEN = null;                                             // bề mặt bên đầu quanh tai: x theo (y, z), để tai áp sát thì nằm trên mặt da chứ không lún vào trong
  const BY = [-.36, .46, 42], BZ = [-.44, .14, 30];
  function doBen(P) { const D_ = []; for (let i = 0; i < P.length; i += 3) if (P[i] > .15 && P[i + 1] > -.45 && P[i + 1] < .55 && P[i + 2] > -.54 && P[i + 2] < .24) D_.push([P[i], P[i + 1], P[i + 2]]); BEN = new Float32Array(BY[2] * BZ[2]); for (let j = 0; j < BY[2]; j++) for (let i = 0; i < BZ[2]; i++) { const y = BY[0] + (BY[1] - BY[0]) * j / (BY[2] - 1), z = BZ[0] + (BZ[1] - BZ[0]) * i / (BZ[2] - 1); let a = 0, b = 1e-9; for (const p of D_) { const e = (p[1] - y) ** 2 + (p[2] - z) ** 2, w = exp(-e / .0009); a += w * p[0]; b += w; } BEN[j * BZ[2] + i] = a / b; } }
  function ben(y, z) { const v = kep((y - BY[0]) / (BY[1] - BY[0]), 0, .9999) * (BY[2] - 1), u = kep((z - BZ[0]) / (BZ[1] - BZ[0]), 0, .9999) * (BZ[2] - 1), j = v | 0, i = u | 0, a = u - i, b = v - j, q = j * BZ[2] + i; return (BEN[q] * (1 - a) + BEN[q + 1] * a) * (1 - b) + (BEN[q + BZ[2]] * (1 - a) + BEN[q + BZ[2] + 1] * a) * b; }
  function tai(v, P) {
    const ph = (24 + 32 * v.tai_venh) * PI / 180, k = 1 + .28 * v.tai_to, cy = .046 + .070 * v.tai_cao, sp = sin(ph), cp = cos(ph), n8 = .14; let n = 0;
    for (const s of [1, -1]) for (let q = 0; q < AT.length; q++) { const [u0, v0, w0, dai] = AT[q];
      let u = u0, y = v0, w = w0; y -= dai * (.038 * v.tai_dai + .003) * ss(-.10, -.18, v0); u = .045 + (u - .045) * (1 + dai * (u < .045 ? .12 : .62) * v.tai_dai); w += dai * .012 * v.tai_dai;
      const U = (u * cos(n8) + y * sin(n8)) * k, Y = (y * cos(n8) - u * sin(n8) * .6) * k; w *= .5 + .5 * k;
      const z = -.012 - U * cp + w * sp; let x = .452 + U * sp + w * cp;
      if (q < (RA + 1) * GA) { const san = ben(cy + Y, z) + .010 + max(0, w + .012), g = ss(.012, .060, u0), e = san - x; if (e > -.03) x += g * (e > .03 ? e : (e + .03) ** 2 / .12);
        const mep_ = ss(.026, -.008, u0) * ss(-.176, -.120, v0), sau = ben(cy + Y, z) - .006; if (x > sau) x += (sau - x) * mep_; }   // mép trước của tai chìm vào má, kẻo hở ra một cái gai   // chưa đủ cao hơn mặt da thì nâng lên, êm chứ không gãy
      P[n++] = s * x; P[n++] = cy + Y; P[n++] = z;
    }
  }

  /* ---------- nối ô thành tam giác ---------- */
  const T0 = Object.fromEntries(RIENG.map(k => [k, 0]));
  function dai(hang, cot, kin, lech, nguoc, A) { for (let j = 0; j < hang; j++) for (let i = 0; i < cot; i++) { const w = kin ? cot : cot + 1, a = lech + j * w + i, b = lech + j * w + (i + 1) % w, c = a + w, d = b + w; nguoc ? A.push(a, c, b, b, c, d) : A.push(a, b, c, b, d, c); } return A; }

  // da mặt: mỗi ô cắt theo đường chéo ngắn hơn, để gờ cánh mũi, viền môi hai bên đều êm như nhau
  function cheo(NH, W, P) { const A = [], xa = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2; for (let j = 0; j < NH - 1; j++) for (let i = 0; i < W; i++) { const a = j * W + i, b = j * W + (i + 1) % W, c = a + W, d = b + W, u = xa(b, c), v = xa(a, d); (u === v ? i < W / 2 : u < v) ? A.push(a, b, c, b, d, c) : A.push(a, b, d, a, d, c); } return A; }

  function tao(ban) {
    const B = L[ban] || L.ky, { NH, NC } = B, q = new Int16Array(giai(B.v).buffer), kh = giai(B.o), W = 2 * NC - 2, n = NH * W, goc = new Float32Array(n * 3), khuat = new Float32Array(n);
    for (let j = 0; j < NH; j++) for (let i = 0; i < W; i++) { const c = i < NC ? i : W - i, s = i < NC ? 1 : -1, a = (j * NC + c) * 3, b = (j * W + i) * 3; goc[b] = s * q[a] / L.co; goc[b + 1] = q[a + 1] / L.co; goc[b + 2] = q[a + 2] / L.co; khuat[j * W + i] = kh[j * NC + c] / 255; }
    const goc2 = goc.slice();                                 // chỗ dưới vành mí thì lùi vào trong, nhường cho mắt
    for (let i = 0; i < n; i++) { const x = abs(goc[i * 3]), y = goc[i * 3 + 1], z = goc[i * 3 + 2]; if (z < .2) continue; const p = hypot((x - MAT.x) / OX, (y - MAT.y) / OY); if (p < .91) goc2[i * 3 + 2] = z - .10 * ss(.91, .68, p); }   // từ .91 trở ra mặt còn nguyên, để vành mí mờ dần lên trên mà không thấy đường ghép
    if (!BEN) doBen(goc);
    const khoi = { dau: { n, goc: goc2, chi: cheo(NH, W, goc), khuat } };
    const them = (ten, soDinh, ham, chi) => { const g = new Float32Array(soDinh * 3); ham(T0, g); khoi[ten] = { n: soDinh, goc: g, chi, ham }; };
    const nMay = (NM + 1) * KM, nMi = (NR + 1) * NG, nTr = (NT + 1) * NG, nTai = AT.length;
    them('may', 2 * nMay, may, dai(NM, KM - 1, false, nMay, false, dai(NM, KM - 1, false, 0, true, [])));
    them('mi', 2 * nMi, mi, dai(NR, NG, true, nMi, false, dai(NR, NG, true, 0, true, [])));
    them('trong', 2 * nTr, trong, dai(NT, NG, true, nTr, false, dai(NT, NG, true, 0, true, [])));
    them('tai', 2 * nTai, tai, dai(RA + 7, GA, true, nTai, true, dai(RA + 7, GA, true, 0, false, [])));
    for (const k in khoi) khoi[k].dich = khoi[k].goc.slice(); khoi.trong.hoa = khoi.trong.goc.slice();   // hoa: chỗ để vẽ tròng đen, đứng yên khi khe mắt đổi hình

    function nan(v) {
      const dung = DAU.filter(k => v[k]), r = { ...T0 }; for (const k of RIENG) if (v[k]) r[k] = v[k];
      const doi = (P, i, x, y, z) => { let a = 0, b = 0, c = 0; for (const k of dung) { D[k](x, y, z); const h = manh(k, v[k]); a += o[0] * h; b += o[1] * h; c += o[2] * h; } P[i] += a; P[i + 1] += b; P[i + 2] += c; };
      const d = khoi.dau; d.dich.set(d.goc); if (dung.length) for (let i = 0; i < d.n * 3; i += 3) doi(d.dich, i, goc[i], goc[i + 1], goc[i + 2]);
      for (const k of ['may', 'mi', 'trong']) { const b = khoi[k]; b.ham(r, b.dich); if (k === 'trong') b.hoa.set(b.dich); if (dung.length) for (let i = 0; i < b.n * 3; i += 3) doi(b.dich, i, b.dich[i], b.dich[i + 1], b.dich[i + 2]); }
      const t = khoi.tai; t.ham(r, t.dich); if (dung.length) for (let i = 0; i < t.n * 3; i += 3) { const s = sign(t.dich[i]), y0 = t.dich[i + 1], y = .046 + (y0 - .046) * .5; let a = 0, b = 0; for (const k of dung) { D[k](s * .47, y, .0); a += o[0] * v[k]; b += o[1] * v[k]; } t.dich[i] += a; t.dich[i + 1] += b; }   // tai bám theo thái dương và hàm
      return khoi;
    }
    const lui = []; for (let i = 0; i < n; i++) { const a = goc[i * 3 + 2] - goc2[i * 3 + 2]; if (a > 0) lui.push([i * 3 + 2, a]); }   // đỉnh đã lùi: lúc tính hướng sáng phải trả lại chỗ cũ, kẻo quanh mắt hiện đường nối
    return { khoi, nan, gocTron: goc, NH, W, lui };
  }
  /** Độ lệch của một điểm trên mặt gốc khi thanh k bằng 1. */
  const lech = (k, x, y, z) => { D[k](x, y, z); return [o[0], o[1], o[2]]; };
  return { tao, lech, manh, cao, khuatTai, cau, mep, D, DAU, RIENG, MAT, YM, OX, OY, NG, NR, NM, KM, NT, AT };
});
