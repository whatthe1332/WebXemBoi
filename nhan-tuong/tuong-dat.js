/* Tượng đất: khoác chất đất lên lưới của khuon-mat.js và chuyển mượt từ dáng này sang dáng kia.
   Dùng: const t = taoTuongDat(THREE, { ban: 'ky' });  scene.add(t.nhom);
         t.nan(thanh)            // hẹn dáng mới, mỗi khung gọi t.buoc(dt) là đất chảy dần sang dáng ấy
         t.nan(thanh, true)      // đổi ngay
         t.u.nung.value 0..1     // đất ướt -> đất nung;  t.u.lo.value 0..1: hơi nóng lúc ở trong lò */
(function () {
  'use strict';
  const CHUNG = `
varying vec3 vG; varying vec2 vPhu; varying mat3 vNM; uniform float uNung, uLo, uAm;
float bam(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nhieu(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(bam(i), bam(i + vec3(1,0,0)), f.x), mix(bam(i + vec3(0,1,0)), bam(i + vec3(1,1,0)), f.x), f.y), mix(mix(bam(i + vec3(0,0,1)), bam(i + vec3(1,0,1)), f.x), mix(bam(i + vec3(0,1,1)), bam(i + vec3(1,1,1)), f.x), f.y), f.z); }
float mayNhieu(vec3 p){ return nhieu(p) * .55 + nhieu(p * 2.1 + 3.7) * .3 + nhieu(p * 4.3 + 8.1) * .15; }
float chuong(float d, float s){ return exp(-d * d / (2. * s * s)); }
float bienToc(vec3 p){ float a = abs(p.x), g = atan(a, p.z + .02);
  if (g < 1.20) return mix(.690 - 1.55 * pow(max(0., a - .13), 2.) - .020 * chuong(p.x, .05), .60 - (g - .68) / .52 * .37, smoothstep(.46, .84, g));
  if (g < 1.62) return .23 - (g - 1.2) * .10; if (g < 2.) return .19 - (g - 1.62) / .38 * .55; return -.36; }
float khepMoi(float x){ float a = abs(x) / .186; return -.335 - .0055 * chuong(x, .030) + .0035 * chuong(a - .42, .2) + .028 * smoothstep(.30, 1.06, a); }
float cheMoi(vec3 p){ float a = abs(p.x) / .186, k = khepMoi(p.x); float t = k + .047 * pow(max(0., 1. - pow(a, 1.75)), .9) * (1. - .20 * chuong(p.x, .020)) + .0035 * chuong(abs(p.x) - .042, .016), d = k - .061 * pow(max(0., 1. - pow(a / .97, 2.1)), .78);
  return smoothstep(-.002, .006, t - p.y) * smoothstep(-.002, .008, p.y - d) * step(.3, p.z) * smoothstep(1.04, .92, a); }
vec3 veoGo = vec3(0.);   // độ dốc tính thẳng bằng công thức cho nét khép môi và đường lược: mịn, không răng cưa
vec3 dayGo(vec3 N, vec3 V, float h){ vec3 sx = dFdx(V), sy = dFdy(V), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - g); }
`;
  // LOAI: 0 da mặt, 1 lông mày, 2 mí mắt, 3 tròng mắt, 4 tai
  function chat(T, loai, u) {
    const m = loai === 3 ? new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .55, clearcoatRoughness: .2 }) : new T.MeshStandardMaterial({ roughness: .7 });
    if (loai === 1) m.side = T.DoubleSide; if (loai === 2) m.transparent = true; if (loai === 2 || loai === 1) { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; }
    m.onBeforeCompile = c => {
      Object.assign(c.uniforms, { uNung: u.nung, uLo: u.lo, uAm: u.am, uNhin: u.nhin, uTo: u.to });
      c.vertexShader = 'attribute vec3 aGoc; attribute vec2 aPhu; varying vec3 vG; varying vec2 vPhu; varying mat3 vNM;\n' + c.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aGoc; vPhu = aPhu; vNM = normalMatrix;');
      let f = '#define LOAI ' + loai + '\nuniform vec2 uNhin; uniform vec4 uTo;\n' + CHUNG + c.fragmentShader;
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 g0 = vG; float khuat = vPhu.x, dom = mayNhieu(g0 * 5.5), hat = nhieu(g0 * 95.);
        float nung = clamp(uNung * 1.5 - .5 * clamp((g0.y + .93) / 1.9 + (nhieu(g0 * 5.) - .5) * .35, 0., 1.), 0., 1.);   // lửa ăn từ dưới lên
        vec3 uot = vec3(.300, .196, .138), chin = vec3(.560, .188, .088);
        vec3 dat = mix(uot, chin, nung) * (.80 + .42 * dom); dat = mix(dat, dat * vec3(1.16, 1.02, .90), smoothstep(.45, .75, nhieu(g0 * 2.3 + 5.)) * .6);
        dat *= mix(1., .86 + .28 * hat, .5);
        vec3 men = mix(vec3(.040, .026, .020), vec3(.088, .026, .016), nung);   // nước đất sẫm quét lên tóc, mày, viền mắt
        float go = (dom - .5) * .0060 + (nhieu(g0 * 13.) - .5) * mix(.0010, .0015, nung), son = 0., lang = 0.;
        #if LOAI == 0
          float bt = g0.y - bienToc(g0), to = smoothstep(-.004, .012, bt + (nhieu(g0 * 40.) - .5) * .008);
          vec3 B = g0 - vec3(0., .86, -.33), tr = normalize(vec3(0., .82, -.57)); vec3 e1 = vec3(1., 0., 0.), e2 = normalize(cross(tr, e1)); float bx = dot(B, e1), by = dot(B, e2), gt = atan(bx, by);
          float bui = smoothstep(.0, .02, g0.y - .872 + .0 * g0.z) * smoothstep(.17, .15, length(g0.xz - vec2(0., -.345)));
          float pha = gt * 92. + nhieu(g0 * 7.) * 3., phaB = g0.y * 96. + atan(g0.x, g0.z + .345) * 8., thua = clamp(1.6 - fwidth(gt * 92.) * .8, 0., 1.), luoc = mix(sin(pha), sin(phaB), bui); vec3 dB = vec3(8. * (g0.z + .345), 0., -8. * g0.x) / max(.002, g0.x * g0.x + (g0.z + .345) * (g0.z + .345)) + vec3(0., 96., 0.);
          veoGo += to * .0030 * thua * mix(cos(pha) * 92. * (e1 * by - e2 * bx) / max(.01, bx * bx + by * by), cos(phaB) * dB, bui); son = to * (.90 + .05 * luoc * thua); lang = to;
          float mo = cheMoi(g0), kh = g0.y - khepMoi(g0.x), trongMoi = smoothstep(.198, .170, abs(g0.x)) * step(.3, g0.z); { float ro = .0046 + fwidth(kh) * .35, ex = exp(-kh * kh / (ro * ro)); veoGo += vec3(-(khepMoi(g0.x + .002) - khepMoi(g0.x - .002)) / .004, 1., 0.) * (2. * kh / (ro * ro)) * .0040 * ex * trongMoi; khuat *= 1. - .66 * ex * trongMoi; } dat = mix(dat, dat * vec3(.86, .60, .56), mo * .62); lang += mo * .4;
          dat = mix(dat, dat * vec3(1.13, .92, .84), .55 * chuong(length(vec2(abs(g0.x) - .29, (g0.y + .06) * 1.15)), .085) * step(.1, g0.z) * nung);   // má hồng như bôi thêm chút đất đỏ
        #elif LOAI == 1
          float ps = (vPhu.y * 1.0 + vPhu.x * 10.) * 9.5 + nhieu(vec3(vPhu * vec2(30., 3.), 1.)) * 2., soi = sin(ps) * clamp(1.3 - fwidth(ps) * .7, 0., 1.); son = .90 + .07 * soi; lang = .8; khuat = 1.;
        #elif LOAI == 2
          son = vPhu.y;
        #elif LOAI == 3
          vec2 q = vec2(abs(g0.x) - ${'0.232'}, g0.y - .128); q -= vec2(uNhin.x * sign(g0.x), uNhin.y); float r = length(q), ria = fwidth(r) + .0008;
          vec3 trang = mix(vec3(.40, .295, .215), vec3(.80, .56, .37), nung); trang *= 1. - .55 * smoothstep(.035, .12, abs(abs(g0.x) - .232));
          vec3 trongMat = mix(vec3(.026, .014, .010), vec3(.088, .034, .017), smoothstep(.010, .036, r) * .8 + .2 * sin(atan(q.y, q.x) * 26.) * smoothstep(.014, .03, r));
          dat = mix(trongMat, trang, smoothstep(.0425 - ria, .0425 + ria, r)); dat = mix(vec3(.010, .006, .005), dat, smoothstep(.0155 - ria, .0155 + ria, r)); dat = mix(dat, vec3(.02,.01,.008), .75 * chuong(r - .0425, .0022));
          dat *= mix(.38, 1., smoothstep(uTo.x, uTo.x - .030, g0.y - .128 - uTo.y * (abs(g0.x) - .232)));   // bóng mí trên đổ xuống tròng
          dat = mix(dat, vec3(1., .93, .82), (1. - smoothstep(.0062 - ria, .0062 + ria, length(q - vec2(-.013 * sign(g0.x), .013)))) * .95); go = 0.; khuat = 1.;
        #endif
        dat = mix(dat, men * (.8 + .5 * dom), son);
        dat *= mix(vec3(.30, .20, .17), vec3(1.), pow(clamp(khuat, 0., 1.), 1.15));
        diffuseColor.rgb = dat;
        #if LOAI == 2
          diffuseColor.a = smoothstep(1., .93, length(vec2((abs(g0.x) - .232) / .158, (g0.y - .128) / .104)));   // rìa vành mí mờ vào da mặt
        #endif`);
      f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (loai === 3 ? 'roughnessFactor = .38;' : 'roughnessFactor = mix(mix(.50, .72, nung), mix(.50, .55, nung), clamp(lang, 0., 1.)) + (hat - .5) * .10;'));
      f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (loai === 3 ? '' : '{ float mat_ = clamp(dot(normal, normalize(vViewPosition)) * 3. - .35, 0., 1.); normal = dayGo(normal, -vViewPosition / uAm, go * mat_); vec3 vg = normalize(vNM * veoGo + 1e-6) * min(2.2, length(veoGo)); normal = normalize(normal - (vg - dot(vg, normal) * normal) * mat_); }'));
      f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLo * vec3(.92, .118, .006) * (.05 + 2.5 * nung * (1. - nung) + .30 * mayNhieu(vG * 4. + uLo * 2.)) * (.25 + .75 * vPhu.x) * (.42 + .95 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 1.4));');
      c.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'dat' + loai; return m;
  }

  window.taoTuongDat = function (T, { ban = 'ky' } = {}) {
    const K = window.KhuonMat, M = K.tao(ban), nhom = new T.Group(), luoi = {}, u = { nung: { value: 1 }, lo: { value: 0 }, am: { value: 1 }, nhin: { value: new T.Vector2(0, 0) }, to: { value: new T.Vector4(.034, 0, 0, 0) } };
    const LOAI = { dau: 0, may: 1, mi: 2, trong: 3, tai: 4 };
    for (const k in M.khoi) {
      const b = M.khoi[k], g = new T.BufferGeometry(), phu = new Float32Array(b.n * 2); b.vt = b.goc.slice();
      for (let i = 0; i < b.n; i++) {
        let a = b.khuat ? b.khuat[i] : 1, s = 0; const px = b.goc[i * 3], py = b.goc[i * 3 + 1];
        if (k === 'mi') { const j = i % (b.n / 2), r = j / K.NG | 0, t = Math.sin(j % K.NG / K.NG * Math.PI * 2); a = Math.min(1, K.khuatTai(px, py) + .25 * Math.pow(1 - r / K.NR, 2)); s = r === 0 ? (t > -.1 ? .95 : .75) : r === 1 ? (t > 0 ? .92 : .50) : r === 2 ? (t > 0 ? .34 : 0) : 0; }
        if (k === 'may') { const j = i % (b.n / 2); a = (j / K.KM | 0) / K.NM; s = j % K.KM / (K.KM - 1); }
        if (k === 'tai') { const w = K.AT[i % (b.n / 2)][2]; a = Math.min(1, Math.max(.25, .80 + w * 13)); }
        phu[i * 2] = a; phu[i * 2 + 1] = s;
      }
      g.setAttribute('position', new T.BufferAttribute(b.vt, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aGoc', new T.BufferAttribute(k === 'dau' ? M.gocTron : k === 'trong' ? (b.ve = b.goc.slice()) : b.goc, 3)); g.setAttribute('aPhu', new T.BufferAttribute(phu, 2)); g.setIndex(b.chi);
      const m = new T.Mesh(g, chat(T, LOAI[k], u)); m.name = 'dat-' + k; m.castShadow = m.receiveShadow = true; if (k === 'trong') m.castShadow = false; m.frustumCulled = false; luoi[k] = m; nhom.add(m);
    }
    let cu = {}, t = 1, dai = .6; for (const k in M.khoi) { cu[k] = M.khoi[k].goc.slice(); } const cuVe = M.khoi.trong.goc.slice();
    const phapTuyen = () => { const p = M.khoi.dau.vt; for (const [i, a] of M.lui) p[i] += a; for (const k in luoi) luoi[k].geometry.computeVertexNormals(); for (const [i, a] of M.lui) p[i] -= a; };
    phapTuyen();
    function nan(thanh, ngay, giay = .7) {
      for (const k in M.khoi) cu[k].set(M.khoi[k].vt); cuVe.set(M.khoi.trong.ve); M.nan(thanh); t = ngay ? .9999 : 0; dai = giay; const mo = .0312 + .0195 * (thanh.mat_mo || 0); toCu.copy(u.to.value); nhinCu.copy(u.nhin.value); nhinMoi.set(0, thanh.mat_mo < -.6 ? .030 * (thanh.mat_mo + .6) : 0); toMoi.set(mo, .34 * (thanh.mat_nghieng || 0), 0, 0); if (ngay) buoc(1);
    }
    const nhinCu = u.nhin.value.clone(), nhinMoi = u.nhin.value.clone(), toCu = u.to.value.clone(), toMoi = u.to.value.clone();
    /** Trả về true nếu lưới vừa đổi, để cảnh biết phải vẽ lại bóng. */
    function buoc(dt) {
      if (t >= 1) return false; t = Math.min(1, t + dt / dai); const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      for (const k in M.khoi) { const b = M.khoi[k], a = cu[k], d = b.dich, v = b.vt; for (let i = 0, n = v.length; i < n; i++) v[i] = a[i] + (d[i] - a[i]) * e; luoi[k].geometry.attributes.position.needsUpdate = true; }
      { const { ve, hoa } = M.khoi.trong; for (let i = 0; i < ve.length; i++) ve[i] = cuVe[i] + (hoa[i] - cuVe[i]) * e; luoi.trong.geometry.attributes.aGoc.needsUpdate = true; }
      u.to.value.lerpVectors(toCu, toMoi, e); u.nhin.value.lerpVectors(nhinCu, nhinMoi, e); phapTuyen(); return true;
    }
    return { nhom, luoi, u, nan, buoc, dangNan: () => t < 1, M };
  };
})();
