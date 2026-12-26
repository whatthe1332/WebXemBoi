/* Cảnh 3D: gác xem sao ban đêm. Thầy Sao ngồi trên bục trước chiếc đĩa vàng của mình, bên cạnh là hỗn thiên nghi; mười hai miếng vàng mang hình cung xếp quanh đĩa.
   Lúc xem, trời xoay ngược, mười hai miếng bay ra thành vòng hoàng đạo quanh thầy Sao, mặt trời và mặt trăng chạy về đúng kinh độ đã tính, đường chân trời kẻ ngang ở cung đang mọc.
   Chỉ lo phần hình; phép tính ở tinh.js, chữ và biểu mẫu ở trang.js.
   Dùng: const canh = taoCanh({ canvas, giam, nhe });  await canh.sanSang;  canh.khung({ S, cx, cy, goc });
         await canh.dien(kq, buoc => {...});   // kq của TinhSao.xem(); buoc: 'quay', 'troi', 'da-troi', 'trang', 'da-trang', 'moc', 'da-moc'
         canh.boQua();  canh.datSan(kq);  canh.thuVong();
   Đơn vị: thầy Sao ngồi cao khoảng 2,1; gốc là chỗ ngồi, y hướng lên, z hướng về khách. */
(function () {
  'use strict';
  const T = window.THREE, H = window.Hinh, TAU = Math.PI * 2, DO = Math.PI / 180;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t)), khuc = (t, a, b) => mem((t - a) / (b - a)), ra3 = t => 1 - Math.pow(1 - kep(t, 0, 1), 3);
  const TAM = new T.Vector3(0, 1, .1), XA = 8.2;           // điểm ngắm và khoảng cách máy quay, chung cho mọi trang con
  /* vòng hoàng đạo lúc bung ra: tâm, bán kính trong, giữa, ngoài, độ nghiêng của mặt vòng so với mặt đứng. Lúc chờ: mười hai miếng nằm quanh chiếc đĩa, bán kính r0. */
  const VONG = { tam: new T.Vector3(0, 1.5, .25), trong: 1.47, giua: 1.72, ngoai: 1.97, nghieng: -48 * DO, sao: 2.09, r0: 1.27, tam0: new T.Vector3(0, 1.26, -.9) };
  const CHU = '"Asap", "Segoe UI", sans-serif', CHU_LON = 'Lemonada, "Segoe UI", sans-serif';

  window.taoCanh = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = !!window.__SOI; r.setClearColor('#0a1230'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 60), cho = [], V2 = (x, y) => new T.Vector2(x, y);

    /* ---------- môi trường phản chiếu: đèn vàng trên cao như ở bàn tròn, bốn phía là trời chàm ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.05,.014,.008),vec3(.07,.09,.24),smoothstep(-.25,.35,h));gl_FragColor=vec4(c,1.);}' })));
      o(new T.CircleGeometry(4.6, 32), '#ffdcb0', 6, 0, 11, 2.5); o(new T.PlaneGeometry(8, 3), '#ffb978', 2.2, -5, 6, 10); o(new T.PlaneGeometry(4, 6), '#7f9fe8', 2, 9, 7, -7); o(new T.PlaneGeometry(4, 6), '#7f9fe8', 1.6, -9, 7, -7);
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .01, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong(); s.environmentIntensity = .6;

    /* ---------- chất liệu, theo ../ban-tron/sanh.js ---------- */
    const sonMai = (c, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .3 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .4, clearcoat: 1, clearcoatRoughness: .12 }, o));
    const cl = { then: sonMai('#1b0b07'), son: sonMai('#8a160e'), vang: new T.MeshStandardMaterial({ color: '#dba14a', metalness: 1, roughness: .32 }), go: new T.MeshStandardMaterial({ color: '#2b1009', roughness: .55, envMapIntensity: .7 }) };
    const nap = khoa => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; cho.push(new Promise(ok => { i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { t.needsUpdate = true; ok(); }); i.onerror = ok; })); i.src = window.TRANH_SANH[khoa]; return t; };
    // mặt tranh sơn mài: chỗ nào là vàng quỳ thì ánh kim, còn lại là sơn bóng
    function matTranh(anh, o, them = '', dau = '') {
      const kim = o.kim || .72; delete o.kim; const m = new T.MeshStandardMaterial(Object.assign({ map: anh, roughness: .34 }, o));
      m.onBeforeCompile = x => { m.userData.sh = x; x.uniforms.uToi = { value: 0 }; x.vertexShader = 'varying float vCaoTG;\n' + x.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCaoTG = (modelMatrix * vec4(transformed, 1.)).y;');
        x.fragmentShader = 'uniform float uToi; varying float vCaoTG;\n' + dau + x.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kim = 0.; { vec3 c = texture2D(map, vMapUv).rgb; kim = smoothstep(.5, .75, (c.g - c.b) / max(c.g, .02)) * smoothstep(.07, .2, c.g); }')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, ' + kim.toFixed(2) + ', kim); roughnessFactor = mix(roughnessFactor, .36, kim);').replace('#include <opaque_fragment>', them + '\n#include <opaque_fragment>'); };
      m.customProgramCacheKey = () => 'tranh' + kim + them + dau; return m;
    }

    /* ---------- công cụ dựng hình ---------- */
    const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
    const tien = (P, m, n = 48) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
    const vongVang = (R, y, t, n = 72) => { const x = luoi(new T.TorusGeometry(R, t, 6, n).rotateX(Math.PI / 2), cl.vang, false); x.position.y = y; return x; };
    let anhVet = null;
    function vetToi(rx, rz, dam) {                           // vệt tối chỗ vật chạm mặt nền
      if (!anhVet) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); x.fillRect(0, 0, 128, 128); [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhVet = new T.CanvasTexture(c); }
      const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0d0301', alphaMap: anhVet, transparent: true, opacity: dam, depthWrite: false })); m.renderOrder = 1; return m;
    }
    let anhQuang = null;
    function quang(mau, co, dam) {                           // quầng sáng
      if (!anhQuang) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.2, .62], [.45, .22], [.75, .05], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhQuang = new T.CanvasTexture(c); }
      const p = new T.Sprite(new T.SpriteMaterial({ map: anhQuang, color: mau, transparent: true, opacity: dam, blending: T.AdditiveBlending, depthWrite: false })); p.scale.setScalar(co); return p;
    }

    /* ---------- trời: một tấm nền tô bằng công thức, sao xoay quanh tâm nằm ngay sau chiếc đĩa ---------- */
    const uTroi = { uXoay: { value: .6 }, uVet: { value: 0 }, uNgay: { value: 0 }, uChang: { value: 0 }, uGio: { value: 0 } };
    {
      const m = new T.ShaderMaterial({ uniforms: uTroi, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 p; void main(){ p = position.xy + vec2(0., 5.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
        varying vec2 p; uniform float uXoay, uVet, uNgay, uChang, uGio; const float TAU = 6.2831853;
        float n1(float x){ return fract(sin(x * 91.345) * 47453.5453); } vec2 n2(vec2 x){ return fract(sin(vec2(dot(x, vec2(127.1, 311.7)), dot(x, vec2(269.5, 183.3)))) * 43758.5453); }
        float mo(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(n2(i).x, n2(i + vec2(1, 0)).x, f.x), mix(n2(i + vec2(0, 1)).x, n2(i + vec2(1, 1)).x, f.x), f.y); }
        float may(vec2 x){ return mo(x) * .55 + mo(x * 2.3 + 7.) * .3 + mo(x * 5.1 + 3.) * .15; }
        // một lớp sao: chia trời thành các vành đồng tâm, mỗi vành chia ô theo góc, mỗi ô một ngôi. uVet kéo sao thành vệt cung tròn
        vec2 lop(float rr, float a, float w, float day, float co, float hat){
          float i = floor(rr / w), N = max(5., floor((i + .5) * w * TAU / day)), u = (a / TAU + n1(i + hat)) * N, j = mod(floor(u), N); vec2 h = n2(vec2(i + hat * 3., j)); if (h.x < .42) return vec2(0.);
          float dr = (fract(rr / w) - (.25 + .5 * h.y)) * w, dai = TAU / N * rr, v = min(.92, uVet * N / TAU), c = co * (.45 + .9 * n1(h.x * 57.)), x = fract(u) - .04, dx = x < 0. ? -x * dai : max(0., x - v) * dai;
          float hinh = 1. - (sqrt(abs(dx) / c) + sqrt(abs(dr) / c)), vet = v > .002 && x > 0. && x < v ? (1. - smoothstep(0., c * .34, abs(dr))) * (1. - x / v) : 0.;
          return vec2(clamp(hinh * 3., 0., 1.) * (1. - smoothstep(.0, .5, v)) + vet, h.y * .6 + .5 + .3 * sin(uGio * (1. + h.x * 2.) + h.y * 40.)); }
        void main(){
          float rr = length(p), a = atan(p.y, p.x) + uXoay; vec2 q = vec2(cos(a), sin(a)) * rr; float cao = clamp((p.y - .6) / 7., 0., 1.), van = may(p * .55), van2 = may(p * 2.2 + 11.);
          vec3 dem = mix(vec3(.0085, .024, .108), vec3(.0020, .0060, .034), smoothstep(.0, .8, cao)); dem *= .58 + .80 * van; dem += vec3(.0022, .0045, .013) * smoothstep(.5, .72, van2);
          dem += vec3(.030, .019, .014) * exp(-max(0., p.y - 1.) * .8);                                  // hơi đèn phố hắt lên chân trời
          float ngan = exp(-pow((q.y + 3.6 + sin(q.x * .35) * .7) / 1.25, 2.)); dem += vec3(.026, .022, .022) * ngan * (.15 + 1.1 * may(q * 1.3));    // dải Ngân Hà rắc bột vàng
          vec3 ngay = mix(vec3(.52, .50, .36), vec3(.060, .165, .47), smoothstep(-.05, .62, cao)) * (.82 + .36 * van), chieu = mix(vec3(.62, .235, .065), vec3(.050, .070, .235), smoothstep(-.02, .55, cao)) * (.80 + .40 * van);
          vec3 c = mix(mix(dem, chieu, uChang), ngay, uNgay);
          float sang = (1. - uNgay * .93) * (1. - uChang * .45); vec2 s1 = lop(rr, a, .62, 1.15, .15, 1.), s2 = lop(rr, a, .36, .62, .072, 5.), s3 = lop(rr, a, .21, .36, .040, 9.);
          float bui = step(.985, n2(floor(q * 26.)).x) * ngan * .5 * (1. - smoothstep(0., .3, uVet)); vec3 vang = vec3(.92, .66, .30);
          c += sang * (mix(vang, vec3(1., .93, .78), .55) * s1.x * s1.y * 1.15 + vang * s2.x * s2.y * .85 + vang * s3.x * s3.y * .5 + vang * bui);
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` }), troi = new T.Mesh(new T.PlaneGeometry(64, 34), m);
      troi.position.set(0, 4.7, -17); troi.renderOrder = -5; s.add(troi);
    }

    /* ---------- xa xa dưới gác: núi, mái ngói, vài ô cửa còn đèn ---------- */
    const mNui = new T.MeshBasicMaterial({ color: '#142456' }), mNui2 = new T.MeshBasicMaterial({ color: '#0f1c46' }), mMai = [new T.MeshBasicMaterial({ color: '#0c1637' }), new T.MeshBasicMaterial({ color: '#080f28' })], mDen = new T.MeshBasicMaterial({ color: '#ffb65c' }), mNep = new T.MeshBasicMaterial({ color: '#8c6a34' });
    {
      const nui = (z, y, cao, hat, m) => { const c = new T.Shape(); c.moveTo(-26, -8); for (let i = 0; i <= 90; i++) { const x = -26 + i * 52 / 90, k = Math.sin(x * .21 + hat) * .5 + Math.sin(x * .53 + hat * 2) * .3 + Math.sin(x * 1.17 + hat * 3) * .12; c.lineTo(x, y + cao * (.55 + k * .6)); } c.lineTo(26, -8); const x = new T.Mesh(new T.ShapeGeometry(c), m); x.position.z = z; s.add(x); };
      nui(-15.5, -1.15, 1.5, 1.3, mNui); nui(-14.5, -1.75, 1.1, 4.1, mNui2);
      const nep = [], den = [];
      const nha = (x, y, z, w, m) => {                       // một nếp nhà mái cong
        const c = new T.Shape(), h = w * .36; c.moveTo(-w * .8, -5); c.lineTo(-w * .8, 0); c.quadraticCurveTo(-w * .98, .02 * w, -w * 1.12, h * .52); c.quadraticCurveTo(-w * .74, h * .32, -w * .5, h); c.lineTo(w * .5, h); c.quadraticCurveTo(w * .74, h * .32, w * 1.12, h * .52); c.quadraticCurveTo(w * .98, .02 * w, w * .8, 0); c.lineTo(w * .8, -5); const g = new T.Mesh(new T.ShapeGeometry(c, 8), m); g.position.set(x, y, z); s.add(g);
        nep.push([x, y + h + w * .012, z + .02, w * 1.08, w * .035], [x, y + .01, z + .02, w * 1.66, w * .018]); for (let i = 0; i < 3; i++) if ((x * 7.3 + i * 3.1 + 50) % 3 < 1.5) den.push([x + (i - 1) * w * .46, y - w * .30, z + .03, w * .17, w * .26]); };
      [[-9.6, -.75, 1.4], [-7.0, -.42, 1.05], [-4.3, -.7, 1.2], [-1.6, -.6, 1.0], [1.4, -.7, 1.1], [4.0, -.40, 1.05], [6.6, -.72, 1.3], [9.4, -.45, 1.1]].forEach(([x, y, w]) => nha(x, y, -10.5, w, mMai[0]));
      [[-7.9, -.86, 1.25], [-5.2, -.72, 1.05], [-2.6, -.95, 1.1], [.2, -.9, 1.0], [2.9, -.84, 1.1], [5.4, -.70, 1.15], [8.1, -.9, 1.2]].forEach(([x, y, w]) => nha(x, y, -8.2, w, mMai[1]));
      const M = new T.Matrix4(), dan = (ds, m) => { const g = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, ds.length); ds.forEach(([x, y, z, w, h], i) => g.setMatrixAt(i, M.makeScale(w, h, 1).setPosition(x, y, z))); s.add(g); }; dan(nep, mNep); dan(den, mDen);
    }

    /* ---------- gác gỗ: sàn, bục tròn, chiếu cói, lan can con tiện, cột son đai vàng ---------- */
    const SAN = -.2;
    {
      // sàn gỗ then: ván dài chạy về phía lan can, tô bằng công thức
      const mSan = new T.MeshStandardMaterial({ color: '#33130b', roughness: .42, envMapIntensity: .8 }); mSan.onBeforeCompile = x => { x.vertexShader = 'varying vec2 vS;\n' + x.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvS = position.xy;'); x.fragmentShader = 'varying vec2 vS; float ng(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + x.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float i = floor(vS.x / .46), f = fract(vS.x / .46), h = ng(vec2(i, 1.)); float tho = sin(vS.y * 1.7 + h * 40. + sin(vS.x * 34. + h * 9.) * 1.6) * .5 + .5; float khe = smoothstep(.0, .02, f) * smoothstep(1., .98, f); diffuseColor.rgb *= (.62 + .5 * h + .20 * tho) * mix(.16, 1., khe); }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor += .16 * ng(floor(vS.xx / .46));'); };
      const san = luoi(new T.PlaneGeometry(16, 8.4), mSan, false); san.rotation.x = -Math.PI / 2; san.position.set(0, SAN, 1.55); s.add(san); const mep = luoi(new T.BoxGeometry(16, .2, .14), cl.then, false); mep.position.set(0, SAN - .06, -2.66); s.add(mep);
      const buc = tien([[2.02, SAN], [2.06, SAN + .02], [2.06, SAN + .05], [1.97, SAN + .075], [1.97, SAN + .125], [2.0, SAN + .15], [2.0, -.022], [1.9, -.012]], cl.then, 80); s.add(buc, vongVang(2.062, SAN + .035, .011), vongVang(2.004, -.036, .009));
      const mChieu = new T.MeshStandardMaterial({ map: nap('chieu'), roughness: .82 }); mChieu.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 q = (vMapUv - .5) * 3.9; float r = length(q) / .026, v = floor(r), f = fract(r), w = fwidth(r), a = atan(q.y, q.x) * (v + .5) * .42 + v * 2.4; float soi = sin(f * 3.14159), xoan = .5 + .5 * sin(a * 2. + f * 2.2); diffuseColor.rgb *= mix(1., (.55 + .62 * soi) * (.82 + .3 * xoan), clamp(1.35 - w * 2.2, 0., 1.)); }'); };
      const chieu = luoi(new T.CircleGeometry(1.93, 80).rotateX(-Math.PI / 2), mChieu, false); chieu.position.y = -.004; s.add(chieu); const v = vetToi(2.5, 2.5, .8); v.position.y = SAN + .004; s.add(v); const v2 = vetToi(1.6, 1.24, .9); v2.position.set(0, .004, .05); s.add(v2);
      // lan can
      const ZL = -2.5, n = nhe ? 26 : 40, B = .3, M = new T.Matrix4(), ctien = new T.InstancedMesh(new T.LatheGeometry([[.055, 0], [.06, .03], [.035, .06], [.03, .1], [.062, .2], [.066, .27], [.036, .37], [.026, .42], [.05, .455], [.026, .49], [.036, .55], [.05, .6], [.05, .64]].map(p => V2(p[0], p[1])), nhe ? 8 : 12), cl.son, n);
      for (let i = 0; i < n; i++) ctien.setMatrixAt(i, M.makeTranslation((i - (n - 1) / 2) * B, SAN + .1, ZL)); ctien.castShadow = !nhe; s.add(ctien);
      for (const [y, h, d, m] of [[SAN + .06, .09, .14, cl.son], [SAN + .77, .08, .17, cl.son], [SAN + .817, .014, .12, cl.vang], [SAN + .11, .012, .1, cl.vang]]) { const x = luoi(new T.BoxGeometry(13, h, d), m); x.position.set(0, y, ZL); s.add(x); }
      // cột son, xà trên, đèn lồng trống nhỏ cùng dáng với chiếc đèn lớn giữa bàn tròn
      const hCot = new T.LatheGeometry([[.25, SAN], [.25, SAN + .12], [.19, SAN + .18], [.155, SAN + .32], [.15, 8.2]].map(p => V2(p[0], p[1])), 20), hDai = new T.CylinderGeometry(.163, .163, .06, 20, 1, true);
      for (const x of [-2.98, 2.98, -5.6, 5.6]) { const c = luoi(hCot, cl.son); c.position.set(x, 0, ZL + .02); s.add(c); for (const y of [.86, 2.6, 4.34]) { const d = luoi(hDai, cl.vang, false); d.position.set(x, y, ZL + .02); s.add(d); } }
      const xa = luoi(new T.BoxGeometry(14, .24, .2), cl.son, false); xa.position.set(0, 6.3, ZL + .02); s.add(xa); const chi = luoi(new T.BoxGeometry(14, .02, .21), cl.vang, false); chi.position.set(0, 6.22, ZL + .02); s.add(chi); const tren = new T.Mesh(new T.PlaneGeometry(16, 3), new T.MeshStandardMaterial({ color: '#160604', roughness: .9 })); tren.position.set(0, 7.9, ZL); s.add(tren);
    }
    const mVaiDen = new T.MeshBasicMaterial({ color: '#ffffff' }), denLong = [];
    {
      const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#e98f39'); g.addColorStop(.5, '#ffd596'); g.addColorStop(1, '#ffdfa8'); x.fillStyle = g; x.fillRect(0, 0, 512, 160);
      for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(150,70,20,.42)'; x.fillRect(i * 32 - 1, 0, 2.5, 160); } x.fillStyle = '#9a2216'; for (let i = 0; i < 32; i++) for (const [y, d] of [[10, 1], [150, -1]]) { x.beginPath(); x.moveTo(i * 16, y); x.lineTo(i * 16 + 8, y + d * 15); x.lineTo(i * 16 + 16, y); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; mVaiDen.map = t;
      for (const [x0, y0, z0, k] of [[-3.75, 2.32, -1.7, 1], [3.75, 2.32, -1.7, 1], [-5.2, 1.9, -1.2, .8], [5.2, 1.9, -1.2, .8]]) { const d = new T.Group(), R = .34, h = .36; const than = new T.Mesh(new T.CylinderGeometry(R, R * .96, h, 28, 1, true), mVaiDen); d.add(than); for (const y of [-h / 2, h / 2]) { const a = new T.Mesh(new T.TorusGeometry(R + .004, .018, 6, 28).rotateX(Math.PI / 2), cl.then); a.position.y = y; d.add(a); const b = new T.Mesh(new T.TorusGeometry(R + .016, .006, 5, 28).rotateX(Math.PI / 2), cl.vang); b.position.y = y; d.add(b); } const n = tien([[R, h / 2], [R * .7, h / 2 + .05], [.06, h / 2 + .14], [.012, h / 2 + .2], [.012, h / 2 + 2.5]], cl.then, 24); d.add(n, quang('#ff9c45', 1.9, .32)); d.position.set(x0, y0, z0); d.scale.setScalar(k); s.add(d); denLong.push(d); }
    }

    /* ---------- chiếc đĩa của thầy Sao: đúng tấm, đúng cỡ, đúng chỗ như ở bàn tròn ---------- */
    const lung = new T.Group(); lung.position.z = -.9; s.add(lung);
    {
      const h = new T.CircleGeometry(1.04, 56), u = h.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (u.getX(k) * .985 + .0075) / 3, (u.getY(k) * .985 + .0075) / 2);
      const dia = luoi(h, matTranh(nap('dia'), { roughness: .3 }), false), vien = luoi(new T.TorusGeometry(1.05, .042, 10, 64), cl.vang), sau = luoi(new T.CircleGeometry(1.05, 40).rotateY(Math.PI), cl.go); dia.position.z = .02; for (const x of [dia, vien, sau]) x.position.y = 1.26; lung.add(dia, vien, sau);
      const c = new T.Shape(); c.moveTo(-.78, 0); c.lineTo(.78, 0); c.bezierCurveTo(.8, .1, .62, .1, .56, .2); c.bezierCurveTo(.5, .34, .3, .3, 0, .3); c.bezierCurveTo(-.3, .3, -.5, .34, -.56, .2); c.bezierCurveTo(-.62, .1, -.8, .1, -.78, 0); lung.add(luoi(new T.ExtrudeGeometry(c, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.08), cl.go, false));
    }

    /* ---------- thầy Sao và hỗn thiên nghi ---------- */
    const N = (window.NGUOI || {})['hoang-dao'] || (window.NGUOI || {})['hoang-dao-nhe'], nguoi = N.tao(T), doNghe = N.doNghe(T), nut = {}, dong = [];
    if (nhe) { const doi = new Map(), d = m => { if (!m.isMeshPhysicalMaterial || m.transmission > 0) return m; if (!doi.has(m)) { const n = new T.MeshStandardMaterial(); for (const k of ['color', 'emissive']) n[k].copy(m[k]); for (const k of ['map', 'alphaMap', 'bumpMap', 'bumpScale', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'roughness', 'metalness', 'vertexColors', 'envMapIntensity', 'side', 'transparent', 'opacity', 'alphaTest', 'depthWrite', 'flatShading', 'emissiveIntensity']) n[k] = m[k]; if (m.clearcoat > .5) n.roughness = Math.min(n.roughness, .24); doi.set(m, n); } return doi.get(m); }; for (const g of [nguoi, doNghe]) g.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(d) : d(x.material); }); }
    s.add(nguoi); nguoi.traverse(x => { if (['than', 'dau', 'tayPhai', 'tayTrai', 'daiToc', 'ngoiSao'].includes(x.name) && !x.isMesh) { nut[x.name] = x; x.userData.goc0 = x.rotation.clone(); } }); doNghe.traverse(x => { if (/^vong[123]$/.test(x.name) && !x.isMesh) { dong.push(x); x.userData.goc0 = x.rotation.clone(); } });
    {
      const caoKy = .17, p = nguoi.userData.choDoNghe ? nguoi.userData.choDoNghe(caoKy) : { x: .44, y: caoKy, z: 1.04 }, ky = new T.Group(); ky.position.set(p.x, 0, p.z); ky.add(tien([[.24, 0], [.27, .012], [.265, .035], [.22, .05], [.205, .09], [.24, .125], [.31, .14], [.31, .163], [0, .165]], cl.then, 48), vongVang(.312, .152, .006, 48), vongVang(.268, .024, .005, 48)); const v = vetToi(.44, .38, .8); v.position.y = .006; ky.add(v); s.add(ky); doNghe.position.set(p.x, caoKy, p.z); s.add(doNghe);
    }

    /* ---------- vài món quanh chỗ ngồi: chum bản đồ sao cuộn, chồng sách, đĩa đèn dầu ---------- */
    const lua = new T.Group();
    {
      const chum = new T.Group(), men = sonMai('#dfe4ea', { roughness: .25 }), xanh = new T.MeshStandardMaterial({ color: '#223f8e', roughness: .3 }), giay = new T.MeshStandardMaterial({ color: '#d9c493', roughness: .8 });
      chum.add(tien([[0, 0], [.17, 0], [.2, .02], [.29, .2], [.3, .32], [.24, .47], [.2, .52], [.225, .56], [.2, .565], [.17, .5]], men, 40)); for (const [R, y, t] of [[.302, .3, .013], [.272, .42, .008], [.225, .07, .008], [.216, .55, .01]]) { const x = luoi(new T.TorusGeometry(R, t, 6, 44).rotateX(Math.PI / 2), xanh, false); x.position.y = y; chum.add(x); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05, g = new T.Group(), dai = .62 + (i % 3) * .13, o = luoi(new T.CylinderGeometry(.045, .045, dai, 14), giay); o.position.y = dai / 2; const n = luoi(new T.CylinderGeometry(.047, .047, .03, 14), cl.son); n.position.y = dai * .72; const t1 = luoi(new T.CylinderGeometry(.018, .018, .06, 8), cl.then); t1.position.y = dai + .025; g.add(o, n, t1); g.position.set(Math.cos(a) * .09, .22, Math.sin(a) * .09); g.rotation.set(Math.sin(a) * .2, 0, -Math.cos(a) * .24); chum.add(g); }
      chum.position.set(-2.42, SAN, .25); const v = vetToi(.5, .44, .8); v.position.set(-2.42, SAN + .006, .25); s.add(chum, v);
      const sach = new T.Group(), bia = ['#1d3172', '#7c130b', '#1d3172', '#5a3a14']; bia.forEach((m, i) => { const w = .62 - i * .03, q = luoi(new T.BoxGeometry(w, .07, .44), giay), b1 = luoi(new T.BoxGeometry(w + .03, .012, .47), new T.MeshStandardMaterial({ color: m, roughness: .5 })), b2 = b1.clone(); b1.position.y = .04; b2.position.y = -.04; const g = new T.Group(); g.add(q, b1, b2); g.position.y = .05 + i * .094; g.rotation.y = [.1, -.16, .22, .02][i]; sach.add(g); });
      const den = new T.Group(); den.add(tien([[0, 0], [.12, 0], [.125, .012], [.05, .03], [.035, .1], [.06, .13], [.15, .16], [.155, .185], [.13, .18], [0, .165]], cl.vang, 36)); const ngon = new T.Mesh(new T.SphereGeometry(.03, 12, 14).scale(1, 2.3, 1), new T.MeshBasicMaterial({ color: '#ffb52e', toneMapped: false })), loi_ = new T.Mesh(new T.SphereGeometry(.016, 10, 10).scale(1, 2, 1), new T.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false, depthTest: false })); ngon.position.y = .05; loi_.position.set(0, .035, .02); loi_.renderOrder = 3; lua.add(loi_); lua.add(ngon, quang('#ff9a3c', .95, .55)); lua.position.set(.115, .185, .03); den.add(lua); den.position.y = .43; sach.add(den); sach.position.set(2.42, SAN, .32); const v2 = vetToi(.62, .5, .8); v2.position.set(2.42, SAN + .006, .32); s.add(sach, v2);
    }

    /* ---------- vòng hoàng đạo ---------- */
    const mCung = [], vong = new T.Group(), vanhG = new T.Group(); s.add(vong); vong.add(vanhG);
    let mVanh, uHe = { value: 0 }, vanh, day0;
    {
      // mặt vành: sơn chàm, vạch chia độ và chữ bằng vàng quỳ, 0 độ Bạch Dương nằm bên phải, kinh độ tăng ngược chiều kim đồng hồ
      const n = nhe ? 1024 : 2048, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), k = n / 2 / VONG.ngoai, R1 = VONG.trong * k, R2 = VONG.ngoai * k; x.translate(n / 2, n / 2); x.fillStyle = '#122052'; x.fillRect(-n / 2, -n / 2, n, n);
      for (let i = 0; i < 2600; i++) { const a = i * 2.39996, q = noi(R1, R2, ((i * 73) % 101) / 101); x.fillStyle = `rgba(${i % 3 ? '40,66,140' : '8,14,40'},.16)`; x.fillRect(Math.cos(a) * q, Math.sin(a) * q, n * .012 * ((i % 5) + 1) / 4, n * .003); }
      const vg = '#dca548'; x.strokeStyle = vg; for (const [q, w] of [[R2 - n * .0035, .007], [R1 + n * .0035, .007], [R2 - n * .019, .0016]]) { x.lineWidth = n * w; x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); }
      for (let d = 0; d < 360; d++) { if (nhe && d % 5) continue; const a = -d * DO, b = d % 30 ? R2 - n * (d % 5 ? .0165 : .0165) : R1, e = R2 - n * .006; x.lineWidth = n * (d % 30 ? d % 5 ? .0011 : .0022 : .0036); x.beginPath(); x.moveTo(Math.cos(a) * (d % 30 ? R2 - n * (d % 5 ? .013 : .019) : b), Math.sin(a) * (d % 30 ? R2 - n * (d % 5 ? .013 : .019) : b)); x.lineTo(Math.cos(a) * e, Math.sin(a) * e); x.stroke(); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      const g = new T.RingGeometry(VONG.trong, VONG.ngoai, nhe ? 96 : 144, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / VONG.ngoai / 2, .5 + p.getY(i) / VONG.ngoai / 2);
      mVanh = matTranh(t, { roughness: .6, envMapIntensity: .5, side: T.DoubleSide, transparent: true }, 'outgoingLight *= mix(.42, 1., kim); float gocV = atan(vP2.y, vP2.x) / 6.2831853 + .5; if (gocV > uHe) discard; outgoingLight *= mix(1., .42, uToi * (1. - smoothstep(1.47, 1.53, vCaoTG))); outgoingLight += vec3(.9, .5, .15) * (1. - smoothstep(0., .03, uHe - gocV)) * step(uHe, .999);', 'uniform float uHe; varying vec2 vP2;\n');
      const cu = mVanh.onBeforeCompile; mVanh.onBeforeCompile = z => { cu(z); z.uniforms.uHe = uHe; z.vertexShader = 'varying vec2 vP2;\n' + z.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP2 = position.xy;'); };
      vanh = luoi(g, mVanh, false, false); vanhG.add(vanh); day0 = new T.Group(); for (const [R, q] of [[VONG.ngoai, .02], [VONG.trong, .016]]) day0.add(luoi(new T.TorusGeometry(R, q, 8, nhe ? 72 : 120), cl.vang, false, false)); vanhG.add(day0);
    }
    // mặt mười hai miếng: vẽ hình cung từ hinh.js vào một tấm chung 4 x 3 ô
    const oCung = nhe ? 192 : 288, tamCung = document.createElement('canvas'); tamCung.width = oCung * 4; tamCung.height = oCung * 3; const anhCung = new T.CanvasTexture(tamCung); anhCung.colorSpace = T.SRGBColorSpace; anhCung.anisotropy = 8;
    cho.push(Promise.all(Array.from({ length: 12 }, (_, i) => new Promise(ok => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => ok(null); a.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(H.svgCung(i, `width="${oCung}" height="${oCung}"`)); }))).then(ds => {
      const x = tamCung.getContext('2d'); ds.forEach((a, i) => { const X = (i % 4) * oCung, Y = Math.floor(i / 4) * oCung, o = oCung; x.save(); x.beginPath(); x.rect(X, Y, o, o); x.clip(); x.fillStyle = '#c9953f'; x.fillRect(X, Y, o, o); for (let k = 0; k < 90; k++) { const q = (k * 97 + i * 31) % 100 / 100, w = (k * 57 + i * 13) % 100 / 100; x.fillStyle = k % 4 ? `rgba(255,220,140,${.03 + .05 * q})` : 'rgba(110,52,20,.35)'; k % 4 ? x.fillRect(X + q * o, Y + w * o, o * .3, o * .3) : x.fillRect(X + q * o, Y + w * o, o * .008, o * .006); }
        x.strokeStyle = '#131f47'; x.lineWidth = o * .009; x.beginPath(); x.arc(X + o / 2, Y + o / 2, o * .455, 0, TAU); x.stroke(); if (a) x.drawImage(a, X + o * .115, Y + o * .115, o * .77, o * .77); x.restore(); }); anhCung.needsUpdate = true; }));
    const RC = .238, hMat = Array.from({ length: 12 }, (_, i) => { const g = new T.CircleGeometry(RC, 40), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (u.getX(k) * .97 + .015 + i % 4) / 4, 1 - (1 - (u.getY(k) * .97 + .015) + Math.floor(i / 4)) / 3); return g; }), hRia = new T.LatheGeometry([[0, -.022], [RC + .008, -.022], [RC + .022, -.012], [RC + .022, .014], [RC + .010, .024], [RC - .002, .018]].map(p => V2(p[0], p[1])), 44).rotateX(Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const g = new T.Group(), m = matTranh(anhCung, { kim: .34, roughness: .5, envMapIntensity: .55, emissive: new T.Color('#ffb84d'), emissiveMap: anhCung, emissiveIntensity: 0 }), v = cl.vang.clone(), mat = luoi(hMat[i], m, false, false), ria = luoi(hRia, v, true, false); mat.position.z = .019; g.add(mat, ria); const q = quang('#ffc466', 1.25, 0); q.position.z = -.05; g.add(q); s.add(g); mCung.push({ g, m, v, q, noi: 0, sang: 1, k: 0 });
    }

    /* mặt trời: mười sáu tia vàng quanh hòn son; mặt trăng: đĩa vỏ trứng, phần sáng vẽ theo góc với mặt trời */
    const matTroi = new T.Group(), matTrang = new T.Group(), tia_ = new T.Group(); s.add(matTroi, matTrang);
    {
      const c = new T.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + .5) / 16 * TAU, R = i % 2 ? .225 : .27; c[i ? 'lineTo' : 'moveTo'](Math.sin(a - .13) * .145, Math.cos(a - .13) * .145); c.quadraticCurveTo(Math.sin(a - .10) * R * .74, Math.cos(a - .10) * R * .74, Math.sin(a) * R, Math.cos(a) * R); c.quadraticCurveTo(Math.sin(a + .10) * R * .74, Math.cos(a + .10) * R * .74, Math.sin(b - .06) * .145, Math.cos(b - .06) * .145); } c.closePath();
      const mT = new T.MeshStandardMaterial({ color: '#f0b64f', metalness: .75, roughness: .3, emissive: '#c96a12', emissiveIntensity: .9 }), mS = new T.MeshStandardMaterial({ color: '#4a0a04', emissive: '#c92c10', emissiveIntensity: 1, roughness: .3 });
      tia_.add(luoi(new T.ExtrudeGeometry(c, { depth: .02, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -.01), mT, false, false)); const hon = luoi(new T.SphereGeometry(.125, 28, 18).scale(1, 1, .45), mS, false, false), dai = luoi(new T.TorusGeometry(.13, .012, 8, 40), cl.vang, false, false); hon.position.z = dai.position.z = .02; const q = quang('#ff9a35', 1.5, .75); q.position.z = -.06; matTroi.add(tia_, hon, dai, q);
    }
    const veT = document.createElement('canvas'); veT.width = veT.height = 256; const anhT = new T.CanvasTexture(veT); anhT.colorSpace = T.SRGBColorSpace; let gocTrang = -1;
    function veTrang(goc) {
      if (Math.abs(goc - gocTrang) < .01) return; gocTrang = goc; const x = veT.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 256, 256); x.translate(128, 128); x.fillStyle = '#2b3d80'; x.beginPath(); x.arc(0, 0, 126, 0, TAU); x.fill(); const p = new Path2D(H.trang(goc, 122)); x.fillStyle = '#fbf0d6'; x.fill(p); x.save(); x.clip(p);
      for (const [a, b, c] of [[-40, -38, 27], [20, -56, 15], [44, 4, 22], [-26, 34, 32], [28, 64, 15]]) { x.fillStyle = 'rgba(190,160,105,.42)'; x.beginPath(); x.arc(a, b, c, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(120,92,48,.5)'; x.lineWidth = 1.6; for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 17 * Math.sqrt(i), b = a + 1.1, w = 17 * Math.sqrt(i + 3); x.beginPath(); x.moveTo(Math.cos(a) * q, Math.sin(a) * q); x.lineTo(Math.cos(b) * w, Math.sin(b) * w); x.stroke(); } x.restore(); anhT.needsUpdate = true;
    }
    const mTr = new T.MeshBasicMaterial({ map: anhT, transparent: true });
    { const d = new T.Mesh(new T.CircleGeometry(.175, 44), mTr), v = luoi(new T.TorusGeometry(.18, .013, 8, 44), cl.vang, false, false), q = quang('#9fb9ff', 1.15, .5); d.position.z = .012; q.position.z = -.06; matTrang.add(d, v, q); veTrang(120); }

    /* chân trời: một vòng dây vàng nằm ngang, hai đầu đông tây có mũi */
    const chanT = new T.Group(), mChan = new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, depthWrite: false }); s.add(chanT); chanT.position.copy(VONG.tam);
    { const R = 2.32, g = new T.TorusGeometry(R, .010, 6, 90, Math.PI).rotateX(-Math.PI / 2); chanT.add(new T.Mesh(g, mChan)); for (const d of [-1, 1]) { const l = new T.Mesh(new T.BoxGeometry(R - VONG.trong + .1, .016, .016), mChan); l.position.x = d * (R + VONG.trong - .1) / 2; chanT.add(l); const m = new T.Mesh(new T.ConeGeometry(.055, .16, 4).rotateZ(d < 0 ? Math.PI / 2 : -Math.PI / 2), mChan); m.position.x = d * (R + .05); if (d < 0) chanT.add(m); } }

    /* bảng tên nhỏ đi theo mặt trời, mặt trăng, cung mọc. Chữ là kết quả của khách nên thu vòng là xoá luôn. */
    const bang = {}; for (const k of ['troi', 'trang', 'moc']) { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const p = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); p.renderOrder = 20; p.visible = false; s.add(p); bang[k] = { p, c, t, rong: 0, hien: 0, dich: 0 }; }
    function vietBang(k, nhan, ten) {
      const b = bang[k], x = b.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1024, 128); if (!ten) { b.t.needsUpdate = true; b.p.visible = false; b.rong = 0; return; }
      x.font = `600 48px ${CHU_LON}`; const w2 = x.measureText(ten).width; x.font = `500 42px ${CHU}`; const w1 = nhan ? x.measureText(nhan + ' ').width : 0, W = Math.min(1020, w1 + w2 + 56), X = (1024 - W) / 2; x.fillStyle = 'rgba(8,14,38,.88)'; x.beginPath(); x.roundRect(X, 22, W, 84, 42); x.fill(); x.lineWidth = 3; x.strokeStyle = '#e6b45a'; x.stroke(); x.textBaseline = 'middle'; x.fillStyle = '#e6d3a4'; x.fillText(nhan, X + 28, 66); x.font = `600 48px ${CHU_LON}`; x.fillStyle = '#fff3d8'; x.fillText(ten, X + 28 + w1, 65); b.rong = W; b.t.needsUpdate = true;
    }

    /* ---------- ánh sáng: đèn vàng từ trên xuống như ở bàn tròn, viền xanh đêm từ ngoài lan can ---------- */
    const chinh = new T.SpotLight('#ffe9cd', 62, 16, .72, .8, 1.7); chinh.position.set(-.7, 4.9, 3.7); chinh.target.position.set(0, .6, .1); chinh.castShadow = true;
    { const k = nhe ? 1024 : 2048; chinh.shadow.mapSize.set(k, k); chinh.shadow.camera.near = 2; chinh.shadow.camera.far = 10; chinh.shadow.radius = 5; chinh.shadow.bias = -.0006; chinh.shadow.normalBias = .03; }
    const lap = new T.PointLight('#ffd5a3', 15, 9, 1.6), vien = new T.DirectionalLight('#a9c2ff', 1.5), truoc = new T.DirectionalLight('#ffe6c8', .8), nen = new T.HemisphereLight('#dfe4ff', '#5a2415', .5), denTroi = new T.PointLight('#ffb257', 0, 4.5, 1.8), denTrang = new T.PointLight('#b9ccff', 0, 4, 1.8);
    lap.position.set(.3, 2.8, 2.1); vien.position.set(3.4, 5.2, -5); truoc.position.set(-2, 3.2, 8); s.add(chinh, chinh.target, lap, vien, truoc, nen, denTroi, denTrang);

    /* ---------- trạng thái ---------- */
    // mo: vòng bung ra tới đâu (0..1); goc: kinh độ nằm bên trái (phía đông); troi, trang: kinh độ đang đứng; hien*: hiện tới đâu; chan: đường chân trời
    const V = { mo: 0, goc: 0, troi: 0, trang: 0, hienTroi: 0, hienTrang: 0, chan: 0, toi: 0, ngay: 0, chang: 0, xoay: .6, vet: 0 }, toi_ = { ...V }; let kq = null, dien = null, t = 0, sat = 0, may = null;
    const cungSang = new Set(); let choPhepTroi = 0, choPhepTrang = 0;
    const K = { S: 214, cx: 720, cy: 480, goc: 10 }, D = { ...K }; let W = 1440, C = 900, net = 1;
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.6 : 2) * net);
    function kichThuoc(w, h) { W = w; C = h; r.setDrawingBufferSize(W, C, tiLe()); }
    const nhin = { x: 0, y: -.1, dx: 0, dy: -.1 }, chuot = { x: 0, y: 0, coi: 0 }, p0 = new T.Vector3(), p1 = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), eu = new T.Euler(), mat = new T.Vector3();
    function datMay() {
      const a = K.goc * DO; cam.fov = 2 * Math.atan(C / 2 / (K.S * XA)) / DO; cam.aspect = W / C; cam.near = 2; cam.far = 40; const b = giam ? 0 : lia.x * .035 * (1 - sat), c = giam ? 0 : lia.y * -.10 * (1 - sat);
      cam.position.set(TAM.x + Math.sin(b) * Math.cos(a) * XA, TAM.y + Math.sin(a) * XA + c, TAM.z + Math.cos(b) * Math.cos(a) * XA); cam.lookAt(TAM); cam.setViewOffset(W, C, W / 2 - K.cx, C / 2 - K.cy, W, C); cam.updateMatrixWorld();
    }
    const lia = { x: 0, y: 0 };
    // điểm trên vòng: kinh độ k, bán kính rr; nâng: nhô khỏi mặt vòng về phía khách
    const huong = new T.Euler(VONG.nghieng, 0, 0), qVong = new T.Quaternion().setFromEuler(huong);
    function trenVong(k, rr, nang, ra) { const a = (180 + k - V.goc) * DO; return ra.set(Math.cos(a) * rr, Math.sin(a) * rr, nang).applyQuaternion(qVong).add(VONG.tam); }

    /* ---------- mỗi khung hình ---------- */
    const lapGiu = (dt, v) => giam ? 1 : 1 - Math.exp(-dt * v), vongNgan = a => a - 360 * Math.round(a / 360);
    function chayMay(dt) {
      if (!may) { for (const k of ['S', 'cx', 'cy', 'goc']) K[k] = noi(K[k], D[k], lapGiu(dt, dien ? 2.6 : 3.4)); return; }
      may.t += dt; const u = kep((may.t - may.tre) / may.dai, 0, 1), k = may.nhip(u), d = may.dich || D; for (const x of ['S', 'cx', 'cy', 'goc']) K[x] = x === 'S' ? Math.exp(noi(Math.log(may.K0.S), Math.log(d.S), k)) : noi(may.K0[x], d[x], k); sat = noi(may.k0, may.k1, k);
      if (u >= 1) { const x = may.xong; may = null; if (x) x(); }
    }
    function capNhat(dt) {
      t += dt; const nhip = giam ? 0 : 1; if (dien) chayDien(dt); else { const l = lapGiu(dt, 3.2); for (const k of ['mo', 'hienTroi', 'hienTrang', 'chan', 'toi', 'ngay', 'chang']) V[k] = Math.abs(toi_[k] - V[k]) < .0005 ? toi_[k] : noi(V[k], toi_[k], k === 'mo' ? lapGiu(dt, 4) : l); for (const k of ['goc', 'troi', 'trang']) V[k] += vongNgan(toi_[k] - V[k]) * l; V.vet = noi(V.vet, 0, l); if (!kq && !toi_.mo && nhip) { V.goc += dt * 2.2; toi_.goc = V.goc; } }
      if (nhip) V.xoay += dt * .006; uTroi.uXoay.value = V.xoay; uTroi.uVet.value = V.vet; uTroi.uNgay.value = V.ngay; uTroi.uChang.value = V.chang; uTroi.uGio.value = t;
      chayMay(dt); datMay();

      // vành và mười hai miếng
      const hv = khuc(V.mo, .35, 1); uHe.value = hv >= 1 ? 1.1 : hv; vanhG.visible = hv > .001; vong.position.copy(VONG.tam); vong.quaternion.copy(qVong); vong.rotateZ((180 - V.goc) * DO); day0.visible = hv > .9; day0.scale.setScalar(1); if (mVanh.userData.sh) mVanh.userData.sh.uniforms.uToi.value = V.toi;
      let coSang = cungSang.size > 0;
      for (let i = 0; i < 12; i++) {
        const o = mCung[i], tre = i * .028, k = mem((V.mo - tre) / (1 - 12 * .028)), a = (180 + i * 30 + 15 - V.goc) * DO, r0 = VONG.r0 * noi(1, .70, sat);
        p0.set(Math.cos(a) * r0, Math.sin(a) * r0, -.05).add(VONG.tam0); trenVong(i * 30 + 15, VONG.giua, .05, p1); const phong = Math.sin(k * Math.PI); o.g.position.lerpVectors(p0, p1, k); o.g.position.x += Math.cos(a) * phong * .75; o.g.position.y += phong * .35;
        // lúc nằm trên vòng, miếng đứng dựng lên cho dễ nhìn, chỉ ngả theo vòng một chút
        q0.identity(); eu.set(VONG.nghieng * .30, 0, 0); q1.setFromEuler(eu); o.g.quaternion.slerpQuaternions(q0, q1, k); if (phong > .01) o.g.rotateY(phong * .9);
        const la = coSang && cungSang.has(i); o.noi = noi(o.noi, la ? 1 : 0, lapGiu(dt, 5)); const chim = (coSang && !la ? .62 : 1) * (1 - .30 * mem((o.g.position.y - 1.5) / 1.3)), duoi = V.toi * k * mem((VONG.tam.y - .06 - o.g.position.y) / .1), sg = chim * noi(1, .5, duoi * (1 - o.noi)); o.sang = noi(o.sang, sg, lapGiu(dt, 5));
        o.g.scale.setScalar(noi(.78, 1.02, k) * (1 + o.noi * .24) * noi(1, .7, sat) * (1 + phong * .15)); o.g.position.addScaledVector(mat.copy(cam.position).sub(o.g.position).normalize(), k * .27 + o.noi * .14);
        o.m.color.setScalar(o.sang); o.v.color.set('#dba14a').multiplyScalar(o.sang); o.m.emissiveIntensity = o.noi * .10; o.q.material.opacity = o.noi * .55;
      }
      // mặt trời, mặt trăng
      const quay = g => g.quaternion.copy(cam.quaternion);
      const gan = Math.abs(vongNgan(V.troi - V.trang)), xaT = V.hienTroi * V.hienTrang * mem(1 - gan / 13);
      matTroi.visible = V.hienTroi > .01; trenVong(V.troi, VONG.sao, .1, matTroi.position); quay(matTroi); matTroi.scale.setScalar(V.hienTroi * noi(1, .92, xaT)); tia_.rotation.z = t * .12 * nhip;
      matTrang.visible = V.hienTrang > .01; trenVong(V.trang, VONG.sao + xaT * .36, .1, matTrang.position); quay(matTrang); matTrang.scale.setScalar(V.hienTrang);
      denTroi.position.copy(matTroi.position); denTroi.intensity = V.hienTroi * 2.6; denTrang.position.copy(matTrang.position); denTrang.intensity = V.hienTrang * .7;
      chanT.visible = V.chan > .005; mChan.opacity = V.chan; chanT.scale.set(noi(.55, 1, V.chan), 1, noi(.55, 1, V.chan));
      // bảng tên: thử mười sáu hướng quanh chỗ cần chỉ, ưu tiên phía ngoài vòng, tránh nhất là nằm lên đồng của cung khác vì khách sẽ đọc nhầm cung
      const caoB = W < 700 ? 50 : D.bien && D.bien[1] < 780 ? D.bien[1] < 560 ? 43 : 46 : 54, nuaCao = caoB * .34, daDat = [], [BT, BP, BD = C] = D.bien || [0, W];
      if (!nheBang && ['troi', 'trang', 'moc'].some(k => bang[k].rong && (bang[k].hien > .02 || bang[k].dich))) {
        const diem = (o, r) => { p1.copy(o).project(cam); return { x: (p1.x + 1) / 2 * W, y: (1 - p1.y) / 2 * C, r: r * XA * K.S / cam.position.distanceTo(o) }; };
        const giua = diem(VONG.tam, 1), dong = mCung.map(o => diem(o.g.position, .245 * o.g.scale.x)), matNguoi = { ...diem(mat.set(0, 1.72, .1), .32), nang: 5 }, sao = { troi: { ...diem(matTroi.position, .2), nang: 6 }, trang: { ...diem(matTrang.position, .17), nang: 7 } };
        for (const k of ['troi', 'trang', 'moc']) {
          const b = bang[k]; b.hien = noi(b.hien, b.dich, lapGiu(dt, 6)); b.p.visible = b.rong > 0 && b.hien > .02; if (!b.p.visible) { b.lech = null; continue; } b.p.material.opacity = b.hien;
          const cua = b.cung; p0.copy(k === 'moc' ? mCung[cua[0]].g.position : k === 'troi' ? matTroi.position : matTrang.position);
          const { x: X, y: Y } = diem(p0, 1), nua = b.rong / 256 * caoB, ban = (k === 'moc' ? .27 : k === 'troi' ? .27 : .19) * K.S, raX = X - giua.x, raY = Y - giua.y, ra = Math.hypot(raX, raY) || 1; let hay = null;
          for (let j = 0; j < 48; j++) {
            const g = j * TAU / 16, hx = Math.cos(g), hy = Math.sin(g), xa = ban + 3 + (j >> 4) * .14 * K.S, cx = X + hx * xa + kep(hx * 1.6, -1, 1) * nua, cy = Y + hy * xa + kep(hy * 1.6, -1, 1) * nuaCao, x = kep(cx, BT + nua + 8, BP - nua - 8), y = kep(cy, 74, BD - nuaCao - 6);
            const lan = v => v.r - Math.hypot(Math.max(0, Math.abs(v.x - x) - nua), Math.max(0, Math.abs(v.y - y) - nuaCao));   // bảng lấn vào hình tròn v bao nhiêu điểm ảnh
            let gia = (k === 'moc' ? 1 - hx * raX / ra + Math.abs(hy) * 2 : 1 - (hx * raX + hy * raY) / ra) * 10 + (j >> 4) * 9 + (Math.abs(x - cx) + Math.abs(y - cy)) * .5 - (b.huong === j ? 12 : 0);
            for (const v of [matNguoi, sao.troi, sao.trang]) { const du = lan(v); if (du > 0) gia += du * v.nang; }
            dong.forEach((v, i) => { const du = lan(v); if (cua.includes(i)) gia += Math.max(0, du) * 1.5; else if (du > -12) gia += (du + 12) * 1.2 + Math.max(0, du) * 2 + Math.max(0, du - v.r * .2) * 9; });   // đồng của cung khác: đứng sát đã hơi dở, chạm mép còn được, lấn vào hình thì không
            for (const o of daDat) { const du = Math.min(o.nua + nua + 6 - Math.abs(o.x - x), nuaCao * 2 + 6 - Math.abs(o.y - y)); if (du > 0) gia += du * 12; }
            if (!hay || gia < hay.gia) hay = { gia, x, y, j };
          }
          b.huong = hay.j; const l = b.lech ? lapGiu(dt, 7) : 1; b.lech = b.lech || { x: 0, y: 0 }; b.lech.x = noi(b.lech.x, hay.x - X, l); b.lech.y = noi(b.lech.y, hay.y - Y, l); daDat.push({ x: hay.x, y: hay.y, nua });
          const co = cam.position.distanceTo(p0) / XA / K.S; b.p.scale.set(caoB * 8 * co, caoB * co, 1); b.p.position.copy(p0).addScaledVector(mat.setFromMatrixColumn(cam.matrixWorld, 0), b.lech.x * co).addScaledVector(mat.setFromMatrixColumn(cam.matrixWorld, 1), -b.lech.y * co);
        }
      } else for (const k in bang) { bang[k].hien = noi(bang[k].hien, bang[k].dich, lapGiu(dt, 6)); bang[k].p.visible = false; bang[k].lech = null; }

      // trời sáng tối theo giờ sinh thì cảnh ngoài lan can cũng sáng theo, trong gác vẫn là ánh đèn
      const sn = V.ngay, sc = V.chang; mNui.color.set('#142456').lerp(mat3('#5877a8'), sn).lerp(mat3('#4a2f52'), sc * .7); mNui2.color.set('#0f1c46').lerp(mat3('#3f5f94'), sn).lerp(mat3('#33244a'), sc * .7); mMai[0].color.set('#0c1637').lerp(mat3('#22386a'), sn).lerp(mat3('#1d1838'), sc * .7); mMai[1].color.set('#080f28').lerp(mat3('#182a54'), sn).lerp(mat3('#140f26'), sc * .7); mDen.color.set('#ffb65c').multiplyScalar(1 - sn * .75); nen.intensity = .5 + sn * .55 + sc * .15; vien.intensity = 1.5 + sn * .7; vien.color.set('#a9c2ff').lerp(mat3('#ffd9a8'), Math.max(sn * .6, sc * .8));

      // thầy Sao: thở, đầu theo việc đang diễn ra, tay giơ xoay nhẹ như đang quay trời
      const thA = nhip * Math.sin(t * 1.35) * (1 - sat), thB = nhip * Math.sin(t * .77 + 1) * (1 - sat); nut.than && nut.than.scale.set(1 + thA * .003, 1 + thA * .005, 1 + thA * .006);
      if (dien || !chuot.coi) { nhin.dx = coi.x; nhin.dy = coi.y; } else { nhin.dx = chuot.x; nhin.dy = chuot.y; } nhin.x = noi(nhin.x, nhin.dx, lapGiu(dt, 3.6)); nhin.y = noi(nhin.y, nhin.dy, lapGiu(dt, 3.6)); lia.x = noi(lia.x, chuot.coi ? chuot.x : 0, lapGiu(dt, 2)); lia.y = noi(lia.y, chuot.coi ? chuot.y : 0, lapGiu(dt, 2)); const yaw = kep(nhin.x, -1, 1) * .28 * (1 - sat);
      if (nut.dau) { const g = nut.dau.userData.goc0; nut.dau.rotation.set(g.x + noi(kep(nhin.y, -1, 1) * .13, -.045, sat) + thA * .009, g.y + yaw, g.z - yaw * .12 + thB * .016); }
      if (nut.tayPhai) { const g = nut.tayPhai.userData.goc0, q = quayTay * (1 - sat); nut.tayPhai.rotation.set(g.x - q * .06 + thA * .010, g.y + Math.sin(t * 2.6) * .07 * q + thB * .010, g.z + Math.cos(t * 2.6) * .05 * q); } if (nut.tayTrai) { const g = nut.tayTrai.userData.goc0; nut.tayTrai.rotation.set(g.x + thB * .008, g.y, g.z + thA * .006); }
      if (nut.daiToc) { const g = nut.daiToc.userData.goc0; nut.daiToc.rotation.x = g.x + (.05 + Math.sin(t * 1.1) * .04) * nhip * (1 - sat); } if (nut.ngoiSao) { const g = nut.ngoiSao.userData.goc0; nut.ngoiSao.rotation.y = g.y + Math.sin(t * .9) * .5 * nhip * (1 - sat); }
      const nhanh = 1 + quayTay * 9; tDo += dt * nhanh; dong.forEach((x, i) => { x.rotation.y = x.userData.goc0.y + nhip * tDo * [.10, -.16, .24][i % 3]; });
      if (nguoi.userData.nhin) { mat.copy(cam.position); if (!sat) mat.x += nhin.x * 2.4, mat.y -= nhin.y * 1.6; nguoi.updateMatrixWorld(); nguoi.userData.nhin(mat); }
      denLong.forEach((d, i) => { d.rotation.z = Math.sin(t * .8 + i * 1.7) * .02 * nhip; }); const l = 1 + (Math.sin(t * 11.3) * .05 + Math.sin(t * 7.1 + 1) * .06) * nhip; lua.scale.set(1, l, 1); mVaiDen.color.setScalar(1.05 + Math.sin(t * 3.1) * .02 * nhip);
    }
    const mTam = new T.Color(), mat3 = h => mTam.set(h); let quayTay = 0, tDo = 0; const coi = { x: 0, y: -.1 };

    /* ---------- màn xoay trời ----------
       0 tới 1,3 giây: vòng bung ra. 0,2 tới 3,2: trời quay ngược. Rồi mặt trời (2,9 tới 4,3), mặt trăng (4,9 tới 6,4), chân trời (6,9 tới 8,2). */
    function dichCua(k) {                                    // trạng thái cuối cùng ứng với một kết quả
      const c = k.caoTroi, ngay = c == null ? 0 : khuc(c, -1, 9), chang = c == null ? 0 : khuc(c, -14, -3) * (1 - khuc(c, 3, 12));
      return { mo: 1, goc: k.cungMoc ? k.cungMoc.kinhDo : 0, troi: k.matTroi.kinhDo, trang: k.matTrang.kinhDo, hienTroi: 1, hienTrang: 1, chan: k.cungMoc ? 1 : 0, toi: k.cungMoc ? 1 : 0, ngay: ngay * .86, chang };
    }
    const cungCua = v => v ? v.hai ? [v.hai.truoc, v.hai.sau] : [v.cung] : [], tenCung = v => cungCua(v).map(i => window.NoiDung.CUNG[i].ten).join(' hoặc ');
    function choSang(...vs) { cungSang.clear(); vs.forEach(v => cungCua(v).forEach(i => cungSang.add(i))); }
    const ganCung = k => { bang.troi.cung = cungCua(k.matTroi); bang.trang.cung = cungCua(k.matTrang); bang.moc.cung = cungCua(k.cungMoc); };   // bảng nào nói về đồng nào, để biết đồng nào là của cung khác
    function vietHet(k) { ganCung(k); vietBang('troi', 'Mặt trời', tenCung(k.matTroi)); vietBang('trang', 'Mặt trăng', tenCung(k.matTrang)); vietBang('moc', 'Mọc', k.cungMoc ? tenCung(k.cungMoc) : ''); }
    // xong màn diễn thì bảng kết quả bên phải đã ghi tên cung, bảng trong cảnh chỉ còn nói cái nào là mặt trời, cái nào là mặt trăng
    function vietGon(k) { ganCung(k); [['troi', 'Mặt trời', 1], ['trang', 'Mặt trăng', 1], ['moc', 'Đang mọc', k.cungMoc]].forEach(([m, t, co]) => { vietBang(m, '', co ? t : ''); bang[m].hien = 0; bang[m].lech = null; }); }
    function chayDien(dt) {
      const o = dien, u = (o.t += dt), z = o.dich; V.mo = noi(o.dau.mo, 1, khuc(u, 0, 1.5));
      const q = khuc(u, .15, 3.3); V.xoay = o.dau.xoay + q * TAU * 1.35; const tocDo = Math.max(0, q > 0 && q < 1 ? 6 * ((u - .15) / 3.15) * (1 - (u - .15) / 3.15) / 1.5 : 0); V.vet = tocDo * .34; quayTay = kep(tocDo * 1.4, 0, 1);
      const goc0 = o.gocTam; V.goc = noi(o.dau.goc, goc0 - 720, ra3((u - .2) / 3.1)); if (u > 3.3) V.goc = goc0;
      V.ngay = noi(o.dau.ngay, z.ngay, khuc(u, 2.2, 3.6)); V.chang = noi(o.dau.chang, z.chang, khuc(u, 2.2, 3.6)); V.toi = V.chan = 0;
      // mặt trời đi giật lùi theo vòng về đúng ngày sinh, mặt trăng chạy nhanh hơn, hơn một vòng
      V.hienTroi = khuc(u, 2.9, 3.4); V.troi = z.troi + 200 * (1 - ra3((u - 2.9) / 1.5)); V.hienTrang = khuc(u, 4.9, 5.3); V.trang = z.trang + 430 * (1 - ra3((u - 4.9) / 1.6));
      if (o.moc && u > 6.9) { const k = khuc(u, 6.9, 8.2); V.goc = goc0 + vongNgan(z.goc - goc0) * k; V.chan = khuc(u, 7.4, 8.3); V.toi = khuc(u, 7.2, 8.3); }
      const nac = (n, tu, f) => { if (o.nac < n && u >= tu) { o.nac = n; f(); } };
      nac(1, 0, () => { o.bao('quay'); coi.x = -.35; coi.y = -.7; }); nac(2, 2.9, () => { o.bao('troi'); }); nac(3, 4.25, () => { o.bao('da-troi'); choSang(kq.matTroi); bang.troi.dich = 1; }); nac(4, 4.9, () => { o.bao('trang'); }); nac(5, 6.35, () => { o.bao('da-trang'); choSang(kq.matTroi, kq.matTrang); bang.trang.dich = 1; });
      if (o.moc) { nac(6, 6.9, () => { o.bao('moc'); }); nac(7, 8.15, () => { o.bao('da-moc'); choSang(kq.matTroi, kq.matTrang, kq.cungMoc); bang.moc.dich = 1; }); }
      if (u > 2.9 && u < 4.9) { coi.x = kep(matTroi.position.x / 1.9, -1, 1); coi.y = kep((1.6 - matTroi.position.y) / 1.3, -1, 1); } else if (u >= 4.9 && u < 6.9) { coi.x = kep(matTrang.position.x / 1.9, -1, 1); coi.y = kep((1.6 - matTrang.position.y) / 1.3, -1, 1); } else if (o.moc && u >= 6.9) { coi.x = -.9; coi.y = 0; }
      if (o.bao && Math.abs(q) < 1 && o.nam) o.nam(Math.round(noi(o.namDau, kq.nam, mem(q)))); if (u >= (o.moc ? 9.4 : 7.6)) ketDien();
    }
    let nheBang = false;
    function ketDien() { const o = dien; if (!o) return; dien = null; Object.assign(toi_, o.dich); Object.assign(V, o.dich, { vet: 0, xoay: V.xoay }); quayTay = 0; coi.x = 0; coi.y = -.1; choSang(kq.matTroi, kq.matTrang, kq.cungMoc); for (const k in bang) bang[k].dich = bang[k].rong ? 1 : 0; if (o.nam) o.nam(kq.nam); o.xong(); }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }, do_ = []; let truocDo = 0, idKhung = 0, dem = 0, nhipDo = [], tongDo = 0, chinhTu = 0;
    /* Cứ 45 khung lại xem nhịp: trung bình quá 18,4 ms thì hạ bóng đổ rồi độ nét; hạ hết mà vẫn dưới 7 khung một giây thì báo cho trang về ảnh tĩnh. */
    function tuChinh(n, ms) {
      if (n < chinhTu) { nhipDo = []; tongDo = 0; return; } nhipDo.push(ms); tongDo += ms; if (nhipDo.length < 45 && (tongDo < 2000 || nhipDo.length < 8)) return;
      const d = nhipDo.sort((x, y) => x - y).slice(0, Math.ceil(nhipDo.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhipDo = []; tongDo = 0; if (a < 18.4 || a > 600) return;
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); if (chinh.shadow.map) chinh.shadow.map.dispose(); chinh.shadow.map = null; } else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(W, C); } else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    function ve(n) {
      idKhung = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return;
      const dt = Math.min(dien ? .1 : .05, (n - truocDo) / 1000 || .016); if (truocDo) { do_.push(n - truocDo); if (do_.length > 240) do_.shift(); if (!giam) tuChinh(n, n - truocDo); if (!dang.san) return; } truocDo = n;
      capNhat(dt); r.shadowMap.needsUpdate = !!dien || (dem++ & 1) === 0; r.render(s, cam); if (!giam || may) idKhung = requestAnimationFrame(ve);
    }
    const chay = () => { if (!idKhung && dang.san) { truocDo = 0; idKhung = requestAnimationFrame(ve); } };
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; if (!dang.tab) ketDien(); chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; ketDien(); if (may) { const x = may.xong; may = null; if (x) x(); } api.khiMat && api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); chay(); api.khiLai && api.khiLai(); });

    /* Cất hết những gì là kết quả của khách: vòng khép về quanh đĩa, mặt trời, mặt trăng, bảng tên biến mất. ngay: xong liền trong khung hình này. */
    function cat(ngay) { const o = dien; dien = null; kq = null; cungSang.clear(); quayTay = 0; coi.x = 0; coi.y = -.1; Object.assign(toi_, { mo: 0, goc: V.goc, hienTroi: 0, hienTrang: 0, chan: 0, toi: 0, ngay: 0, chang: 0 }); for (const k in bang) { bang[k].dich = 0; if (ngay) { bang[k].hien = 0; vietBang(k); } } if (ngay) { Object.assign(V, { ...toi_, troi: 0, trang: 0, xoay: V.xoay, vet: 0 }); Object.assign(toi_, { troi: 0, trang: 0 }); mCung.forEach(c => { c.noi = 0; c.sang = 1; }); veTrang(120); } if (o) o.xong(); }

    const dung = () => ({ t: 0, tre: 1e9, dai: 1, K0: { ...K }, dich: { ...K }, k0: 1, k1: 1, nhip: x => x, xong: null });   // máy đứng yên ở tư thế ngồi sát tới khi có luiRa
    const api = {
      scene: s, camera: cam, renderer: r, nguoi, K, D, V, VONG,
      kichThuoc(w, h) { kichThuoc(w, h); nheBang = w < 700; chay(); },
      khung(o, ngay) { Object.assign(D, o); if ((ngay || giam) && !may) Object.assign(K, D); chay(); },
      nhin(x, y) { chuot.x = kep(x, -1, 1); chuot.y = kep(y, -1, 1); chuot.coi = 1; }, thoiNhin() { chuot.coi = 0; },
      nghieng(b) { coi.y = b ? .55 : -.1; },                 // khách đang điền phiếu: thầy Sao nhìn xuống tờ phiếu
      hien(b) { dang.hien = b; if (b) chay(); },
      /** Diễn màn xoay trời cho một kết quả. Promise xong khi mọi thứ đã đứng yên đúng chỗ. */
      dien(k, bao, nam) {
        cat(true); kq = k; veTrang(k.trang.goc); vietHet(k); return new Promise(xong => { dien = { t: 0, nac: 0, dau: { ...V, goc: ((V.goc % 360) + 360) % 360 }, dich: dichCua(k), gocTam: 0, moc: !!k.cungMoc, bao: bao || (() => {}), nam, namDau: new Date().getFullYear(), xong }; if (giam || dang.mat || !dang.tab) ketDien(); else chay(); });
      },
      boQua() { ketDien(); chay(); },
      /** Đặt thẳng vào kết quả, không diễn: dùng khi đã xem rồi mà khách bổ sung giờ, nơi, hay chọn miền. */
      datSan(k) { if (dien) ketDien(); kq = k; veTrang(k.trang.goc); vietGon(k); Object.assign(toi_, dichCua(k)); if (giam || !dang.hien) Object.assign(V, toi_); choSang(k.matTroi, k.matTrang, k.cungMoc); for (const x in bang) bang[x].dich = bang[x].rong ? 1 : 0; chay(); },
      thuVong(ngay) { cat(ngay || giam); chay(); },
      /** Bắt đầu ở tư thế ngồi sát g = { S, cx, cy, goc }, khớp khung hình cuối của bàn tròn: mười hai miếng còn nằm khuất sau đĩa. Vẽ luôn một khung. */
      datSat(g) { cat(true); Object.assign(K, { S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }); sat = 1; may = dung(); chinhTu = performance.now() + 4000; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); chay(); },
      luiRa(dai = 1.25, tre = .16) { may = { t: 0, tre, dai, K0: { ...K }, dich: null, k0: sat, k1: 0, nhip: mem, xong: null }; chay(); },
      /** Ngược lại: máy quay lướt tới tư thế ngồi sát, kết quả của khách cất hết. Promise xong khi máy đã dừng và trong khung không còn gì của khách. */
      tienSat(g, dai = .82) { cat(false); return new Promise(xong => { const het = () => { cat(true); V.goc = toi_.goc = 0; Object.assign(K, { S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }); sat = 1; may = dung(); xong(); }; may = { t: 0, tre: 0, dai, K0: { ...K }, dich: { S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }, k0: sat, k1: 1, nhip: mem, xong: het }; dang.hien = true; if (dang.mat || !dang.san) het(); chay(); }); },
      veNgay() { capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); },
      dangNguoi() { return { renderer: r, scene: s, camera: cam, vat: [nguoi] }; },
      /** Thôi hẳn cảnh 3D: dừng vẽ, chờ trang mờ sang ảnh tĩnh xong thì trả bộ nhớ cho máy. */
      thoi() { ketDien(); dang.san = false; setTimeout(() => r.forceContextLoss(), 900); },
      doKhung() { const a = [...do_].sort((x, y) => x - y), n = a.length; return n ? { soKhung: n, trungBinh: +(a.reduce((x, y) => x + y, 0) / n).toFixed(2), p95: +a[Math.floor(n * .95)].toFixed(2), diemAnh: +r.getPixelRatio().toFixed(2), tamGiac: r.info.render.triangles, lenhVe: r.info.render.calls } : null; },
      /** Chỉ dùng khi chụp ảnh tĩnh: vẽ đúng một khung ở thời điểm cho trước. */
      chup(tg) { t = tg; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); }
    };

    api.sanSang = (async () => {
      await Promise.all(cho); if (document.fonts && document.fonts.load) await Promise.race([Promise.all([document.fonts.load('600 46px Lemonada'), document.fonts.load('500 38px Asap')]).catch(() => {}), new Promise(k => setTimeout(k, 1500))]);
      Object.assign(K, D); V.mo = .8; V.hienTroi = V.hienTrang = V.chan = .5; capNhat(.016); if (r.compileAsync) await r.compileAsync(s, cam);   // bung thử một lần để mọi thứ lên card đồ hoạ trước, lúc diễn khỏi khựng
      const an = []; s.traverse(x => { if (x.frustumCulled) { an.push(x); x.frustumCulled = false; } }); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.render(s, cam); an.forEach(x => { x.frustumCulled = true; }); cat(true); V.goc = toi_.goc = 0; capNhat(.016); r.render(s, cam);
      // vẽ thử trước khi cho hiện: khung đầu còn lo nạp nên bỏ, ba khung sau khung nào cũng quá 150 ms thì máy đang vẽ 3D bằng CPU, giữ ảnh tĩnh
      const gl = r.getContext(), px = new Uint8Array(4), doi = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); doi();
      for (let i = 0; ; i++) { await new Promise(k => setTimeout(k)); const b = performance.now(); r.shadowMap.needsUpdate = true; r.render(s, cam); doi(); if (performance.now() - b < 150) break; if (i > 1) { api.thoi(); throw new Error('Máy vẽ 3D quá chậm.'); } }
      dang.san = true; chinhTu = performance.now() + 1500; chay();
    })();
    return api;
  };
})();
