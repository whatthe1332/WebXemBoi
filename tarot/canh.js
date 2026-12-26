/* Cảnh 3D: phòng nhung mận chín của cô Bài. Cô ngồi sau bàn sơn then, nến cháy, bộ bài 78 lá xáo thật rồi xoè thành vòng cung cho khách tự tay chọn.
   Chỉ lo phần hình; chữ, biểu mẫu và thứ tự lá nằm ở trang.js và tinh.js. Lá úp thứ k trên bàn là lá thứ k trong bộ đã xáo, trang.js cầm sổ, tệp này không biết mặt lá nào cho tới lúc lật.
   Dùng: const canh = taoCanh({ canvas, giam, nhe });  await canh.sanSang;  canh.khung(may, ngay);
     canh.bayBan(ban, soLa)          bày chỗ trải (Khung.banBai), dọn bàn, bộ bài còn soLa lá
     await canh.datChu(mat)          lật lá chủ, đặt ngửa giữa bàn (mat: mã lá như 'chinh-06')
     await canh.xao()                xoa bài: mỗi lá úp đi đúng một đường từ chỗ cũ tới chỗ mới
     await canh.cat(k)               cắt ở lá thứ k, phần trên xuống dưới
     await canh.xoe()                xoè quạt;  canh.ngam(x, y) lá đang ở dưới con trỏ, canh.nhac(k) nhấc lá ấy lên
     await canh.lay(k, v, mat, ngc)  lá k bay lên, lật mặt, nằm vào vị trí v; ngc: lá ngược
     await canh.gom()                thu quạt lại
   Đơn vị: cô ngồi cao khoảng 2,1, gốc ở chỗ ngồi, y hướng lên, z hướng về khách. */
(function () {
  'use strict';
  const T = window.THREE, TAU = Math.PI * 2, DO = Math.PI / 180, { LA, BAN } = window.Khung;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t)), doan = (t, a, b) => mem((t - a) / (b - a));
  const V2 = (x, y) => new T.Vector2(x, y), mau = h => new T.Color(h), ngau = i => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  const NGHI = { x: -.47, z: 1.28, yaw: 13 * DO, co: 1.12 };   // bộ bài nằm trên khăn lúc chờ, tới lúc xáo thì ra giữa bàn (Khung.banBai().giua)

  window.taoCanh = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = !!window.__SOI; r.setClearColor('#1b0713'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 40);

    /* ---------- môi trường phản chiếu: cùng vầng đèn với bàn tròn, tường nhuốm sắc mận ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: mau(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.010,.018),vec3(.23,.05,.07),smoothstep(-.4,.5,h)),1.);}' })));
      o(new T.CircleGeometry(4.6, 32), '#ffdcb0', 6, 0, 11, 2.5); o(new T.PlaneGeometry(8, 3), '#ffb978', 2.2, -5, 6, 10); o(new T.PlaneGeometry(3, 5), '#c98bb0', .45, 9, 8, -7); o(new T.PlaneGeometry(3, 5), '#6f8fd8', .5, -9, 8, -7);
      for (const x of [-7, 7]) o(new T.CircleGeometry(.5, 16), '#ffb35c', 12, x, 2.6, -4);
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .01, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong(); s.environmentIntensity = .6;

    /* ---------- chất liệu, cùng thứ then, son, vàng với bàn tròn ---------- */
    const sonMai = (c, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .3 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .4, clearcoat: 1, clearcoatRoughness: .12 }, o));
    const vai = (c, sang, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: mau(c).multiplyScalar(1.25), roughness: .85, envMapIntensity: .8 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .82, sheen: 1, sheenRoughness: .36, sheenColor: mau(sang), envMapIntensity: .7 }, o));
    const cl = { then: sonMai('#1b0b07'), son: sonMai('#8a160e'), vang: new T.MeshStandardMaterial({ color: '#dba14a', metalness: 1, roughness: .32 }), nhung: vai('#3a0d3d', '#a04a9a', { side: T.DoubleSide }), sap: new T.MeshStandardMaterial({ color: '#f1dfbb', roughness: .55, emissive: '#5c2408', emissiveIntensity: .55 }) };
    const cho = [], nap = khoa => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; cho.push(new Promise(ok => { i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { t.needsUpdate = true; ok(); }); i.onerror = ok; })); i.src = window.TRANH[khoa]; return t; };
    // chỗ nào trong tranh là vàng quỳ thì ánh kim, còn lại là sơn bóng: nhận ra vàng bằng chính sắc của tranh (cách của bàn tròn)
    function matTranh(anh, o) {
      const m = new T.MeshStandardMaterial(Object.assign({ map: anh, roughness: .34 }, o));
      m.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kim = 0.; { vec3 c = texture2D(map, vMapUv).rgb; kim = smoothstep(.5, .75, (c.g - c.b) / max(c.g, .02)) * smoothstep(.07, .2, c.g); }')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .72, kim); roughnessFactor = mix(roughnessFactor, .36, kim);'); };
      m.customProgramCacheKey = () => 'tranh'; return m;
    }

    /* ---------- công cụ dựng hình ---------- */
    const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
    const tien = (P, m, n = 32) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
    let anhVet = null;
    function vetToi(rx, rz, dam) {                           // vệt tối chỗ vật chạm nền
      if (!anhVet) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); x.fillRect(0, 0, 128, 128); [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhVet = new T.CanvasTexture(c); }
      const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0d0301', alphaMap: anhVet, transparent: true, opacity: dam, depthWrite: false })); m.renderOrder = 1; return m;
    }

    /* ---------- gian phòng: màn nhung sau lưng, diềm rủ kết hạt vàng như mép khăn của cô, hai cột son, ngoài cột là vách nhà ---------- */
    const phong = new T.Group(); s.add(phong);
    {
      const R = 3.3, seg = nhe ? 220 : 420, g = new T.PlaneGeometry(2 * R, 5.6, seg, 10), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {                    // nếp nhung: rộng hẹp không đều, càng xuống càng sâu
        const x = p.getX(i), y = p.getY(i) + 2.55, u = x * 5.4 + Math.sin(x * 1.7) * 1.1 + Math.sin(x * .6 + 1) * .8, sau = .75 + .25 * kep(1 - y / 3.4, 0, 1);
        const nep = Math.sin(u) * .66 + Math.sin(u * 2 + .7) * .20 + Math.sin(u * 3.1 + x) * .10; p.setXYZ(i, x + Math.cos(u) * .035, y, -1.86 + nep * .125 * sau + x * x * .022);
      }
      g.computeVertexNormals(); phong.add(luoi(g, cl.nhung, false));
      // diềm rủ năm múi
      const n = 5, W = 2 * R - .1, sx = n * (nhe ? 14 : 26), sy = 12, d = new T.PlaneGeometry(1, 1, sx, sy), q = d.attributes.position, day = u => 2.76 - .36 * Math.pow(Math.abs(Math.sin(Math.PI * u * n)), .75);
      for (let i = 0; i < q.count; i++) { const u = q.getX(i) + .5, v = .5 - q.getY(i), m = Math.abs(Math.sin(Math.PI * u * n)), y = noi(3.3, day(u), v), x = (u - .5) * W; q.setXYZ(i, x, y, -1.50 + x * x * .022 + Math.sin((v * (1.6 + 1.5 * m) + m * .35) * TAU) * .035 * (.35 + m) + .05 * m * v); }
      d.computeVertexNormals(); phong.add(luoi(d, cl.nhung, false));
      const hat = nhe ? 110 : 190, H = new T.InstancedMesh(new T.SphereGeometry(.021, 8, 6), cl.vang, hat), M = new T.Matrix4(); for (let i = 0; i < hat; i++) { const u = (i + .5) / hat, x = (u - .5) * W, m = Math.abs(Math.sin(Math.PI * u * n)); H.setMatrixAt(i, M.makeTranslation(x, day(u) - .012, -1.48 + x * x * .022 + Math.sin((1.6 + 1.5 * m + m * .35) * TAU) * .035 * (.35 + m) + .05 * m)); } phong.add(H);
      for (let i = 1; i < n; i++) { const u = i / n, x = (u - .5) * W, t = tien([[.001, .09], [.03, .08], [.036, .045], [.02, .02], [.03, 0], [.042, -.16], [.001, -.165]], cl.vang, 12); t.position.set(x, day(u) - .06, -1.44 + x * x * .022); t.castShadow = false; phong.add(t); }   // tua vàng giữa hai múi
      // cột son, đai vàng, xà ngang: gỗ của gian nhà bàn tròn
      const cot = [[.2, 0], [.2, .1], [.16, .15], [.14, .28], [.135, 3.4]], xa = luoi(new T.BoxGeometry(12, .3, .24), cl.son, false); xa.position.set(0, 3.42, -1.36); phong.add(xa); const chi = luoi(new T.BoxGeometry(12, .022, .25), cl.vang, false); chi.position.set(0, 3.29, -1.355); phong.add(chi);
      const tren = luoi(new T.PlaneGeometry(12, 3), new T.MeshStandardMaterial({ color: '#1c0610', roughness: .9 }), false); tren.position.set(0, 5.05, -1.5); phong.add(tren);
      for (const k of [-1, 1]) { const c = tien(cot, cl.son, 24); c.position.set(k * 3.28, 0, -1.32); c.castShadow = false; phong.add(c); for (const y of [.34, 2.86]) { const b = luoi(new T.CylinderGeometry(.145, .145, .055, 24, 1, true), cl.vang, false); b.position.set(k * 3.28, y, -1.32); phong.add(b); } }
      const mV = matTranh(nap('vach'), { roughness: .5, color: new T.Color(.62, .5, .46) }), hV = new T.PlaneGeometry(2.7, 3.6); for (const k of [-1, 1]) { const v = luoi(hV, mV, false); v.position.set(k * 4.6, 1.55, -1.15); v.rotation.y = -k * .32; phong.add(v); }
      const san = luoi(new T.CircleGeometry(8, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1d0713', roughness: .86, envMapIntensity: .4 }), false); san.position.y = -.03; phong.add(san);
      const chieu = luoi(new T.CircleGeometry(3.5, 56).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: nap('chieu'), roughness: .82 }), false); chieu.position.set(0, -.004, 1.7); phong.add(chieu);
      const v = vetToi(1.62, 1.24, .9); v.position.set(0, .004, .05); phong.add(v); const b = vetToi(3.1, 2.0, .85); b.position.set(0, .003, BAN.z); phong.add(b);
    }

    /* ---------- chiếc đĩa sau lưng: đúng tranh, đúng cỡ, đúng chỗ như ở bàn tròn ---------- */
    {
      const lung = new T.Group(), mC = new T.MeshStandardMaterial({ color: '#2a0f08', roughness: .6 }), dia = luoi(new T.CircleGeometry(1.04, 64), matTranh(nap('dia'), { roughness: .3 }), false), vien = luoi(new T.TorusGeometry(1.05, .042, 10, 72), cl.vang), sau = luoi(new T.CircleGeometry(1.05, 40).rotateY(Math.PI), mC);
      const u = dia.geometry.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * .985 + .0075, u.getY(k) * .985 + .0075);
      const c = new T.Shape(); c.moveTo(-.78, 0); c.lineTo(.78, 0); c.bezierCurveTo(.8, .1, .62, .1, .56, .2); c.bezierCurveTo(.5, .34, .3, .3, 0, .3); c.bezierCurveTo(-.3, .3, -.5, .34, -.56, .2); c.bezierCurveTo(-.62, .1, -.8, .1, -.78, 0);
      const chan = luoi(new T.ExtrudeGeometry(c, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.08), mC, false);
      dia.position.z = .02; for (const x of [dia, vien, sau]) x.position.y = 1.26; lung.position.z = -.9; lung.add(dia, vien, sau, chan); s.add(lung);
    }

    /* ---------- bàn sơn then, vành khảm vàng; chỗ đặt từng lá là nét vàng khảm trên mặt bàn ---------- */
    const duongBan = (k, n = 96) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), d = Math.sin(a), e = 2 / BAN.mu; return [Math.sign(c) * Math.pow(Math.abs(c), e) * (BAN.rx - k), Math.sign(d) * Math.pow(Math.abs(d), e) * (BAN.rz - k)]; });
    const cvBan = document.createElement('canvas'), KB = nhe ? 300 : 440; cvBan.width = Math.round(BAN.rx * 2 * KB); cvBan.height = Math.round(BAN.rz * 2 * KB);
    const anhBan = new T.CanvasTexture(cvBan); anhBan.colorSpace = T.SRGBColorSpace; anhBan.anisotropy = 8;
    function veBan(ban) {
      const c = cvBan.getContext('2d'), X = x => (x + BAN.rx) * KB, Z = z => (z - BAN.z + BAN.rz) * KB; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#150805'; c.fillRect(0, 0, cvBan.width, cvBan.height);
      for (let i = 0; i < 90; i++) { const x = ngau(i) * cvBan.width, y = ngau(i + 200) * cvBan.height, q = (60 + ngau(i + 400) * 190) * KB / 440, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, i % 3 ? 'rgba(58,18,20,.30)' : 'rgba(60,14,42,.42)'); g.addColorStop(1, 'rgba(40,10,14,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, 2 * q, 2 * q); }
      for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(224,169,78,${.12 + ngau(i + 900) * .5})`; const q = (.8 + ngau(i + 1700) * 1.5) * KB / 440; c.fillRect(ngau(i + 2500) * cvBan.width, ngau(i + 3300) * cvBan.height, q, q); }   // vụn vàng rắc
      const V = '#dba14a', duong = (k, w, dut) => { c.beginPath(); duongBan(k, 160).forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Z(z + BAN.z))); c.closePath(); c.setLineDash((dut || []).map(q => q * KB)); c.strokeStyle = V; c.lineWidth = w * KB; c.stroke(); c.setLineDash([]); };
      duong(.055, .014); duong(.215, .007);
      // giữa hai nét: trăng khuyết trăng tròn và sao bốn cánh, như vành đĩa sau lưng cô
      const P = duongBan(.135, 720), dai = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; dai.push(dai[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); }
      const N = 44; for (let i = 0, j = 0; i < N; i++) { const d = (i + .5) / N * dai[P.length]; while (dai[j + 1] < d) j++; const [x, z] = P[j % P.length], a = Math.atan2(P[(j + 1) % P.length][1] - z, P[(j + 1) % P.length][0] - x); c.save(); c.translate(X(x), Z(z + BAN.z)); c.rotate(a); c.scale(KB, KB); c.fillStyle = V; c.beginPath(); const k = i % 4;
        if (k === 0) c.arc(0, 0, .026, 0, TAU); else if (k === 2) { const h = i % 8 === 2 ? 1 : -1; c.arc(0, 0, .029, 0, TAU); c.fill(); c.fillStyle = '#1a0a0a'; c.beginPath(); c.arc(h * .014, 0, .024, 0, TAU); } else for (let q = 0; q < 8; q++) { const l = q % 2 ? .0085 : .031, g = q * TAU / 8; c.lineTo(Math.cos(g) * l, Math.sin(g) * l); } c.fill(); c.restore(); }
      if (ban) ban.cho.forEach((o, i) => {                   // ô khảm cho từng lá
        const k = ban.k, w = (LA.rong * k + .03), h = (LA.cao * k + .03); c.save(); c.translate(X(o.x), Z(o.z)); c.rotate(-o.yaw); c.scale(KB, KB); c.strokeStyle = V; c.lineWidth = .006; if (o.tang === 2) c.setLineDash([.02, .014]);
        c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, .022 * k); c.stroke(); c.setLineDash([]); c.rotate(o.yaw); if (ban.cho.length > 1 && !o.tang) { c.fillStyle = V; c.font = `700 ${.13 * Math.min(k, 1.3)}px Lemonada, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.scale(.01, .01); c.font = `700 ${13 * Math.min(k, 1.3)}px Lemonada, Georgia, serif`; c.fillText(i + 1, 0, 1); c.restore(); } c.restore();
      });
      anhBan.needsUpdate = true;
    }
    veBan(null);
    {
      const hinh = k => { const c = new T.Shape(); duongBan(k).forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](x, z)); c.closePath(); return c; }, ban = new T.Group(); ban.position.z = BAN.z; s.add(ban);
      const g = new T.ShapeGeometry(hinh(.012), 1), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + p.getX(i) / BAN.rx / 2, .5 + p.getY(i) / BAN.rz / 2); g.rotateX(-Math.PI / 2);
      const mat = luoi(g, matTranh(anhBan, { roughness: .4, envMapIntensity: .7, color: '#e6dcd6' }), false); mat.position.y = BAN.y; ban.add(mat);
      const than = luoi(new T.ExtrudeGeometry(hinh(.03), { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .018, bevelSegments: 3, curveSegments: 1 }).rotateX(Math.PI / 2), cl.then); than.position.y = BAN.y - .0195; ban.add(than);
      const duoi = luoi(new T.ExtrudeGeometry(hinh(.16), { depth: .16, bevelEnabled: false }).rotateX(Math.PI / 2), cl.son, false); duoi.position.y = BAN.y - .09; ban.add(duoi);
      const D = duongBan(-.004, 120).map(([x, z]) => new T.Vector3(x, 0, z)), day = new T.CatmullRomCurve3(D, true); for (const [y, t] of [[BAN.y - .05, .010]]) { const x = luoi(new T.TubeGeometry(day, 160, t, 6, true), cl.vang, false); x.position.y = y; ban.add(x); }
      for (const [x, z] of [[-1.8, -.7], [1.8, -.7], [-1.8, .8], [1.8, .8]]) { const c = tien([[.12, 0], [.14, .03], [.08, .08], [.1, .16]], cl.then, 16); c.position.set(x, 0, z); ban.add(c); }
    }

    /* ---------- nến ---------- */
    const lua = []; const hLua = (a, h) => new T.LatheGeometry([[.0001, 0], [.62, .10], [1, .28], [.86, .46], [.46, .70], [.16, .88], [.0001, 1]].map(p => V2(p[0] * a, p[1] * h)), 12);
    const loang = (g, h, m1, m2) => { const p = g.attributes.position, a = mau(m1), b = mau(m2), t = new T.Color(), ds = []; for (let i = 0; i < p.count; i++) { t.copy(a).lerp(b, Math.pow(Math.min(p.getY(i) / h, 1), 1.3)); ds.push(t.r, t.g, t.b); } g.setAttribute('color', new T.Float32BufferAttribute(ds, 3)); return g; };
    const hNgoai = loang(hLua(.026, .125), .125, '#ffd27a', '#ff6a12'), hTrong = loang(hLua(.017, .08), .08, '#fffbe6', '#ffc24a'), mNgoai = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, toneMapped: false, depthWrite: false }), mTrong = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), mBac = new T.MeshBasicMaterial({ color: '#1c0d08' });
    const anhQuang = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,196,104,.62)'); g.addColorStop(.3, 'rgba(255,146,60,.20)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
    const mQuang = new T.SpriteMaterial({ map: anhQuang, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
    function nen(cao, chan) {                                // chan: cao của chân đồng, 0 thì chỉ có đĩa đồng
      const g = new T.Group(), y = chan + .03; if (chan) g.add(tien([[.17, 0], [.18, .02], [.07, .05], [.026, .10], [.022, chan * .45], [.045, chan * .48], [.022, chan * .52], [.022, chan - .06], [.05, chan - .02], [.11, chan + .02], [.115, chan + .035], [.001, chan + .03]], cl.vang, 20)); else g.add(tien([[.085, 0], [.10, .012], [.115, .034], [.108, .034], [.09, .018], [.001, .014]], cl.vang, 24));
      const R = .044, t = tien([[.001, 0], [R * 1.1, 0], [R, .03], [R * .97, cao - .02], [R * 1.05, cao], [R * .8, cao - .004], [.001, cao - .02]], cl.sap, 18); t.position.y = y - .015; g.add(t);
      for (let i = 0; i < 3; i++) { const a = i * 2.3 + cao * 9, d = luoi(new T.CapsuleGeometry(.010, .05 + ngau(i + cao * 77) * .07, 3, 6), cl.sap); d.position.set(Math.sin(a) * R, y + cao - .07 - i * .012, Math.cos(a) * R); g.add(d); }
      const b = new T.Mesh(new T.CylinderGeometry(.004, .004, .035, 5), mBac), l = new T.Group(), n = new T.Mesh(hNgoai, mNgoai), tr = new T.Mesh(hTrong, mTrong), q = new T.Sprite(mQuang); n.renderOrder = 3; tr.position.y = .003; q.scale.setScalar(.95); q.position.y = .05; b.position.y = y + cao - .015; l.position.y = y + cao - .006; l.add(tr, n, q); g.add(b, l); lua.push(l); s.add(g); return g;
    }
    const NEN = [[nen(.30, 0), -1.44, 1.12, -1.02, .93], [nen(.20, 0), -1.70, 1.26, -1.24, 1.02], [nen(.24, 0), 1.44, 1.12, 1.04, .93], [nen(.34, 0), 1.68, 1.24, 1.26, 1.03]], CHAN = [nen(.30, 1.36), nen(.24, 1.06), nen(.30, 1.36), nen(.24, 1.06)];
    [[-1.66, -.72], [-2.12, -.42], [1.66, -.72], [2.12, -.42]].forEach(([x, z], i) => CHAN[i].position.set(x, 0, z));
    const vetNen = NEN.map(() => { const v = vetToi(.2, .2, .7); s.add(v); return v; });

    /* ---------- ánh sáng: cùng ngọn đèn vàng từ trên xuống như bàn tròn, thêm hơi lửa nến hai bên ---------- */
    const chinh = new T.SpotLight('#ffe9cd', 62, 14, 1.08, .75, 1.7); chinh.position.set(0, 4.9, 3.2); chinh.target.position.set(0, .4, 1.1); chinh.castShadow = true;
    { const k = nhe ? 1024 : 2048; chinh.shadow.mapSize.set(k, k); chinh.shadow.camera.near = 1.6; chinh.shadow.camera.far = 9; chinh.shadow.radius = 5; chinh.shadow.bias = -.0005; chinh.shadow.normalBias = .02; }
    const lap = new T.PointLight('#ffd5a3', 15, 9, 1.6), vien = new T.DirectionalLight('#ffb9d6', .34), truoc = new T.DirectionalLight('#ffe6c8', .85), nenSang = new T.HemisphereLight('#fff0dd', '#4a1430', .5), nenT = new T.PointLight('#ffa553', 3, 5, 1.9), nenP = new T.PointLight('#ffa553', 3, 5, 1.9), mang = new T.PointLight('#ff9a52', 4.4, 5, 1.6);
    lap.position.set(0, 2.7, 2.6); vien.position.set(2.4, 9, -5.6); truoc.position.set(-2.4, 3.2, 8); nenT.position.set(-1.6, 1.75, -.35); nenP.position.set(1.6, 1.75, -.35); mang.position.set(0, 1.9, -1.1); s.add(chinh, chinh.target, lap, vien, truoc, nenSang, nenT, nenP, mang);

    /* ---------- cô Bài và đồ nghề ---------- */
    const N = window.NGUOI['tarot'] || window.NGUOI['tarot-nhe'];
    function nheHoa(goc) {                                   // điện thoại: vật liệu nhiều lớp đổi sang loại thường, như ở bàn tròn
      if (!nhe) return; const doi = new Map(), d = m => { if (!m.isMeshPhysicalMaterial || m.transmission > 0) return m; if (!doi.has(m)) { const n = new T.MeshStandardMaterial(); for (const k of ['color', 'emissive']) n[k].copy(m[k]); for (const k of ['map', 'alphaMap', 'bumpMap', 'bumpScale', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'roughness', 'metalness', 'vertexColors', 'envMapIntensity', 'side', 'transparent', 'opacity', 'alphaTest', 'depthWrite', 'flatShading', 'emissiveIntensity']) n[k] = m[k]; if (m.clearcoat > .5) n.roughness = Math.min(n.roughness, .24); doi.set(m, n); } return doi.get(m); };
      goc.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(d) : d(x.material); });
    }
    const co = (window.NGUOI[nhe ? 'tarot-nhe' : 'tarot'] || N).tao(T), nut = co.userData.nut, goc0 = {}; nheHoa(co); s.add(co); for (const k of ['dau', 'tayPhai', 'tayTrai', 'hoaTaiPhai', 'hoaTaiTrai']) if (nut[k]) goc0[k] = nut[k].rotation.clone();
    const doNghe = (window.NGUOI[nhe ? 'tarot-nhe' : 'tarot'] || N).doNghe(T); nheHoa(doNghe); s.add(doNghe); doNghe.traverse(x => { if (x.name === 'boBai' || /^laTrai/.test(x.name)) x.visible = false; });   // bộ bài của trang nằm đúng chỗ bộ bài ấy
    const luaDo = doNghe.getObjectByName('lua'), nenDo = doNghe.getObjectByName('nen');
    /* Ngọn nến trên khăn đứng trước vạt áo cô. Lúc hoà cảnh với bàn tròn, dáng cô hiện trước cả phòng, nến mà còn đó thì lòi ra một nửa: nên nó tắt lúc ấy, vành đĩa quét qua rồi mới thắp lại. */
    let nenCo = 1, nenDich = 1, nenDoi = 0; const NEN_X = .23, NEN_Y = .021, NEN_Z = -.17; const hienNen = (den, sau = 0) => { nenDich = den; nenDoi = sau; };
    function datNen(dt) {
      if (nenDoi > 0) nenDoi -= dt; else if (nenCo !== nenDich) nenCo = giam ? nenDich : kep(nenCo + Math.sign(nenDich - nenCo) * dt / .16, 0, 1);
      const k = mem(nenCo); for (const x of [nenDo, luaDo]) if (x) { x.visible = k > .01; x.userData.g = x.userData.g || x.position.clone(); x.position.set(noi(NEN_X, x.userData.g.x, k), noi(NEN_Y, x.userData.g.y, k), noi(NEN_Z, x.userData.g.z, k)); if (x === nenDo) x.scale.setScalar(Math.max(k, .001)); else x.userData.k = Math.max(k, .001); }
    }
    let don = 0, donDich = 0;   // 1: khăn và nến đã dọn đi, chừa mặt bàn

    /* ---------- bộ bài ---------- */
    const hLa = (() => {                                     // tấm bìa bo góc nằm ngang: mặt tranh quay lên, đầu lá hướng −z
      const pos = [], nor = [], uv = [], idx = [], w = LA.rong / 2, h = LA.cao / 2, R = .0135, P = []; for (const [cx, cz, a0] of [[w - R, h - R, 0], [-w + R, h - R, 1], [-w + R, -h + R, 2], [w - R, -h + R, 3]]) for (let i = 0; i <= 4; i++) { const a = (a0 + i / 4) * Math.PI / 2; P.push([cx + Math.cos(a) * R, cz + Math.sin(a) * R]); }
      const n = P.length, y = LA.day * .5, them = (x, yy, z, nx, ny, nz, u, v) => { pos.push(x, yy, z); nor.push(nx, ny, nz); uv.push(u, v); return pos.length / 3 - 1; }, g = new T.BufferGeometry();
      for (const k of [1, -1]) { const c = them(0, k * y, 0, 0, k, 0, .5, .5), d = c + 1; for (const [x, z] of P) them(x, k * y, z, 0, k, 0, .5 + k * x / LA.rong, .5 - z / LA.cao); for (let i = 0; i < n; i++) { const a = d + i, b = d + (i + 1) % n; k > 0 ? idx.push(c, b, a) : idx.push(c, a, b); } }
      const d = pos.length / 3; P.forEach(([x, z]) => { const l = Math.hypot(x, z); them(x, y, z, x / l, 0, z / l, .5, .5); them(x, -y, z, x / l, 0, z / l, .5, .5); }); for (let i = 0; i < n; i++) { const a = d + i * 2, b = d + ((i + 1) % n) * 2; idx.push(a, b, b + 1, a, b + 1, a + 1); }
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.addGroup(0, n * 3, 0); g.addGroup(n * 3, n * 3, 1); g.addGroup(n * 6, n * 6, 2); return g;
    })();
    const giayLa = o => nhe ? new T.MeshStandardMaterial(Object.assign({ roughness: .5 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ roughness: .7, clearcoat: .14, clearcoatRoughness: .5 }, o));
    const mMat = giayLa({ color: '#f0e3c6' }), mLung = giayLa({ color: '#a8a29d' }), mCanh = new T.MeshStandardMaterial({ color: '#c99a4c', roughness: .5, metalness: .35 });
    const mLungBay = mLung.clone(), mCanhBay = mCanh.clone(); mLungBay.emissive.set('#fff'); mLungBay.emissiveIntensity = 0; mCanhBay.emissive.set('#a8742c');   // lá đang bay tự sáng một chút, kẻo lúc quay ngang chỉ còn một vệt đen
    const LAO = 78, im = new T.InstancedMesh(hLa, [mMat, mLung, mCanh], LAO); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.add(im);
    /* Tư thế một lá: x, y, z; yaw quay trên mặt bàn, pitch, roll quanh trục dọc của lá (π là úp), co: cỡ. */
    const tuThe = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: Math.PI, co: 1 }), chep = (a, b) => { a.x = b.x; a.y = b.y; a.z = b.z; a.yaw = b.yaw; a.pitch = b.pitch; a.roll = b.roll; a.co = b.co; return a; };
    const tron = (a, b, e, ra) => { for (const k in ra) ra[k] = noi(a[k], b[k], e); return ra; };
    const bo = Array.from({ length: LAO }, (_, i) => ({ i, p: tuThe(), a: tuThe(), nhac: 0, an: false })); let soLa = LAO, ban = null, che = 'xap', xap = { ...NGHI }, tay = null;
    const Y0 = BAN.y + .002, OY = new T.Vector3(0, 1, 0), OX = new T.Vector3(1, 0, 0), OZ = new T.Vector3(0, 0, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion(), M4 = new T.Matrix4(), P3 = new T.Vector3(), S3 = new T.Vector3();
    const quay = (yaw, pitch, roll, ra) => ra.setFromAxisAngle(OY, yaw).multiply(q2.setFromAxisAngle(OX, pitch)).multiply(q2.setFromAxisAngle(OZ, roll));
    const trongXap = (k, o, x = xap) => { o.x = x.x + (ngau(k) - .5) * .010 * x.co; o.z = x.z + (ngau(k + 99) - .5) * .010 * x.co; o.y = Y0 + (x.y || 0) + (k + .5) * LA.day * x.co; o.yaw = x.yaw + (ngau(k + 199) - .5) * .035; o.pitch = 0; o.roll = Math.PI; o.co = x.co; return o; };

    /* quạt bài úp: đi theo cung bầu dục, chia đều theo độ dài cung. d là quãng đường tính từ lá đầu */
    let duongCung = null;
    function doCung() {
      let tong = 0; const H = ban.cung, moi = Math.ceil(soLa / H.length); duongCung = H.map((c, hang) => { const n = 240, D = [0], A = i => -c.a + 2 * c.a * i / n, X = a => [Math.sin(a) * c.rx, c.zc + Math.cos(a) * c.rz]; for (let i = 1; i <= n; i++) { const p = X(A(i - 1)), q = X(A(i)); D.push(D[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); } const o = { c, D, n, dai: D[n], dau: tong, tu: hang * moi, den: Math.min(soLa, (hang + 1) * moi) }; tong += D[n]; return o; }); duongCung.tong = tong;
    }
    function trenCung(h, d, o) {                             // chỗ trên hàng h, cách đầu hàng d
      const { D, n, c } = h; d = kep(d, 0, h.dai); let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; D[m] <= d ? a = m : b = m; } const t = -c.a + 2 * c.a * (a + (d - D[a]) / Math.max(1e-6, D[b] - D[a])) / n;
      o.x = Math.sin(t) * c.rx; o.z = c.zc + Math.cos(t) * c.rz; o.yaw = Math.atan2(Math.sin(t) / c.rx, Math.cos(t) / c.rz); return o;
    }
    const hangCua = k => duongCung.find(h => k < h.den) || duongCung[duongCung.length - 1], buoc = h => h.dai / Math.max(1, h.den - h.tu - 1), choD = (k, h) => (k - h.tu) * buoc(h);
    function trongQuat(k, o, dich = 0, nhac = 0) {
      const h = hangCua(k), nghieng = Math.asin(kep(LA.day * 1.5 / buoc(h), 0, .35)); trenCung(h, choD(k, h) + dich, o); const rx = Math.sin(o.yaw), rz = Math.cos(o.yaw), ha = duongCung.indexOf(h);
      o.x += rx * nhac * .16 * ban.coXoe; o.z += rz * nhac * .16 * ban.coXoe; o.y = Y0 + .004 + ha * .012 + Math.sin(nghieng) * LA.rong * ban.coXoe / 2 + (k - h.tu) * .00012 + nhac * .055; o.pitch = -nhac * .10; o.roll = Math.PI + nghieng * (1 - nhac * .6); o.co = ban.coXoe * (1 + nhac * .06); return o;
    }

    /* ---------- màn diễn: mỗi màn là một hàm cho biết lá k ở đâu lúc t ---------- */
    let dien = null; const chup = () => { for (const l of bo) chep(l.a, l.p); };
    function chayDien(dai, f, sau, khac) { ketDien(); chup(); return new Promise(ok => { dien = { t: 0, dai, f, xong: () => { if (sau) sau(); ok(); }, khac }; if (giam || !dang.tab || dang.mat) ketDien(); chay(); }); }
    function ketDien() { if (!dien) return; const d = dien; dien = null; for (let k = 0; k < soLa; k++) if (!bo[k].an) d.f(k, d.dai, bo[k].p); if (d.khac) d.khac(d.dai, 0); d.xong(); }
    const tam = tuThe(), tam2 = tuThe();

    /* ---------- lá đã lật: mỗi lá một lưới riêng với mặt tranh thật ---------- */
    const that = []; let doiGL = 0;
    const layMat = m => typeof m === 'string' ? window.LaVe.canvas(m, nhe ? 420 : 600) : m, taoAnh = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return x; };
    const oTrang = () => Object.assign(document.createElement('canvas'), { width: 3, height: 5 });   // tranh tạm: lá rời quạt ngay, tranh thật kịp về trước lúc lật (chưa về thì lá đợi ở lưng chừng)
    function taoLaThat(anh, nguoc) {
      const m = nhe ? new T.MeshStandardMaterial({ map: anh, emissiveMap: anh, emissive: '#fff', emissiveIntensity: 0, roughness: .74 }) : new T.MeshPhysicalMaterial({ map: anh, emissiveMap: anh, emissive: '#fff', emissiveIntensity: 0, roughness: .74, clearcoat: .12, clearcoatRoughness: .5 }), g = new T.Mesh(hLa, [m, mLungBay, mCanhBay]); g.castShadow = g.receiveShadow = true; s.add(g);
      const o = { g, m, nguoc: !!nguoc, tu: tuThe(), den: tuThe(), t: 0, nhanh: false, xong: null, dai: 2.5 }; that.push(o); return o;
    }
    const QCAM = new T.Quaternion(), QF = new T.Quaternion(), QT = new T.Quaternion(), QD = new T.Quaternion(), PC = new T.Vector3();
    /* Bay: rút khỏi quạt, bay lên trước mặt khách, lật ngửa, dừng cho kịp nhìn, rồi hạ vào chỗ. */
    const MOC = { len: .85, dung: 1.75, ha: 2.4 };
    function datLaThat(o, dt) {
      if (o.t < MOC.ha) { o.t += dt; if (o.doi && o.t > .5) o.t = .5; else if (o.nhanh && o.t > MOC.len && o.t < MOC.dung) o.t = MOC.dung; if (o.t >= MOC.ha) { o.t = MOC.ha; if (o.xong) { const x = o.xong; o.xong = null; x(); } } }
      if (o.ma && o.t > .82) { const ma = o.ma; o.ma = null; dispatchEvent(new CustomEvent('lat-la', { detail: ma })); }   // mặt tranh vừa hiện: trang.js mới xướng tên lá
      const t = o.t, len = doan(t, .04, MOC.len), ha = doan(t, MOC.dung, MOC.ha), a = o.tu, b = o.den; quay(a.yaw, a.pitch, 0, QT); quay(b.yaw, 0, 0, QD);
      // chỗ dừng trước máy quay: khung.js tính sao cho lá nằm gọn trên khay
      const xa = 4.6, B = Khung.bay, tiLe = K.S * K.xa, co = B.cao * (o.nho || 1) * xa / tiLe / LA.cao; PC.set((B.x - K.cx) / tiLe * xa, (K.cy - B.y) / tiLe * xa, -xa).applyMatrix4(cam.matrixWorld); QF.copy(cam.quaternion).multiply(q2.setFromAxisAngle(OX, Math.PI / 2)).multiply(q2.setFromAxisAngle(OY, (1 - doan(t, .5, 1.3)) * -.12));
      const g = o.g; g.position.set(noi(a.x, PC.x, len), noi(a.y, PC.y, len), noi(a.z, PC.z, len)); g.quaternion.copy(QT).slerp(QF, len); let c = noi(a.co, co, len);
      if (ha > 0) { P3.set(b.x, b.y, b.z); g.position.lerp(P3, ha); g.position.y += Math.sin(Math.PI * ha) * .10; g.quaternion.slerp(QD, ha); c = noi(c, b.co, ha); }
      g.quaternion.multiply(q2.setFromAxisAngle(OZ, noi(a.roll, 0, doan(t, .30, .98)) + Math.sin(kep((t - .98) / .5, 0, 1) * Math.PI) * -.05)); if (o.nguoc) g.quaternion.multiply(q2.setFromAxisAngle(OY, Math.PI)); g.scale.setScalar(c);
      o.m.color.setScalar(noi(nhe ? .82 : .9, .44, ha)); o.m.emissiveIntensity = .22 * Math.sin(Math.PI * kep((t - .1) / 1.0, 0, 1)); g.renderOrder = t > .1 && t < MOC.ha - .15 ? 2 : 0;
    }

    /* ---------- máy quay ---------- */
    const K = { S: 240, cx: 720, cy: 440, goc: 10, xa: 8.2, px: 0, py: 1, pz: .1 }, D = { ...K }; let W = 1440, H = 900, net = 1, may = null, sat = 0;
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.6 : 2) * net);
    function kichThuoc(w, h) { W = w; H = h; r.setDrawingBufferSize(w, h, tiLe()); }
    function chayMay(dt) {
      const m = may; if ((m.tre -= dt) > 0) return; m.t += dt; const u = kep(m.t / m.dai, 0, 1), e = m.nhip(u), D1 = m.dich || D;
      for (const k in D) K[k] = k === 'S' ? m.K0.S * Math.pow(D1.S / m.K0.S, e) : noi(m.K0[k], D1[k], e); sat = noi(m.k0, m.k1, e); if (u >= 1) { if (!m.dich) may = null; if (m.xong) { const x = m.xong; m.xong = null; x(); } }
    }
    const chuot = { x: 0, y: 0, coi: 0 }, nhin = { x: 0, y: 0 }, dau = { x: 0, y: 0, z: 0 }, mat = new T.Vector3(0, 1.5, 5), matDich = new T.Vector3(); let nghieng = 0;
    function datMay() {
      const a = K.goc * DO, b = giam ? 0 : nhin.x * .03 * (1 - sat); cam.fov = 2 * Math.atan(H / 2 / (K.S * K.xa)) / DO; cam.aspect = W / H; cam.near = Math.max(.5, K.xa - 7); cam.far = 30;
      cam.position.set(K.px + Math.sin(b) * Math.cos(a) * K.xa, K.py + Math.sin(a) * K.xa, K.pz + Math.cos(b) * Math.cos(a) * K.xa); P3.set(K.px, K.py, K.pz); cam.lookAt(P3); cam.setViewOffset(W, H, W / 2 - K.cx, H / 2 - K.cy, W, H); cam.updateMatrixWorld();
    }

    /* ---------- mỗi khung hình ---------- */
    let t = 0, xoaTu = 0, bayTu = 9;
    function boTri(hep) { if (boTri.cu === hep) return; boTri.cu = hep; NEN.forEach(([g, x, z, xh, zh], i) => { g.position.set(hep ? xh : x, Y0, hep ? zh : z); vetNen[i].position.set(g.position.x, Y0 + .001, g.position.z); }); }
    boTri(false);
    function capNhat(dt) {
      t += dt; const e = 1 - Math.exp(-dt * 3.2), im1 = 1 - sat, th = giam ? 0 : Math.sin(t * 1.45) * im1, th2 = giam ? 0 : Math.sin(t * .83 + 1) * im1;
      if (may) chayMay(dt); else { const l = giam ? 1 : 1 - Math.exp(-dt * 2.7); for (const k in D) K[k] = noi(K[k], D[k], l); }
      datMay();
      // bộ bài
      if (dien) { dien.t = Math.min(dien.dai, dien.t + dt); const d = dien; for (let k = 0; k < soLa; k++) if (!bo[k].an) d.f(k, d.t, bo[k].p); if (d.khac) d.khac(d.t, dt); if (d.t >= d.dai) { dien = null; d.xong(); } }
      else if (che === 'xoe') {
        const h = tay === null ? null : hangCua(tay), W1 = h ? LA.rong * ban.coXoe * .52 : 0; for (let k = 0; k < soLa; k++) { const l = bo[k]; if (l.an) continue; l.nhac = noi(l.nhac, k === tay ? 1 : 0, giam ? 1 : 1 - Math.exp(-dt * 13)); let d = 0; if (h && k !== tay && k >= h.tu && k < h.den) { const x = k - tay, b = buoc(h); d = Math.sign(x) * W1 * Math.exp(-Math.abs(x) * b / (LA.rong * .55)); } l.dich = noi(l.dich || 0, d, giam ? 1 : 1 - Math.exp(-dt * 11)); trongQuat(k, l.p, l.dich, l.nhac); }
      } else if (che === 'xap') for (let k = 0; k < soLa; k++) trongXap(k, bo[k].p);
      for (let k = 0; k < LAO; k++) { const l = bo[k], p = l.p, an = l.an || k >= soLa; P3.set(p.x, p.y, p.z); quay(p.yaw, p.pitch, p.roll, q1); S3.setScalar(an ? 0 : p.co); im.setMatrixAt(k, M4.compose(P3, q1, S3)); } im.instanceMatrix.needsUpdate = true;
      let bay = null; for (const o of that) { datLaThat(o, dt); if (o.t < MOC.dung + .2 && o.t > .05) bay = o; }
      // khăn và nến nhỏ lùi về phía cô khi cần mặt bàn trống
      don = noi(don, donDich, giam ? 1 : 1 - Math.exp(-dt * 6)); doNghe.visible = don < .985; doNghe.scale.setScalar(2 * (1 - don * .75)); doNghe.position.set(0, Y0 + .002, 1.55 - don * .75);
      // cô nhìn: lúc chờ thì theo con trỏ, đang xáo thì nhìn bàn, lá bay lên thì nhìn lá
      let nx = chuot.x, ny = chuot.y; if (!chuot.coi) { const k = Math.floor(t / 4.6), f = n => { const v = Math.sin(n * 91.7) * 43758.5; return (v - Math.floor(v)) * 2 - 1; }; nx = f(k) * .45; ny = f(k + 50) * .25; } if (nghieng && che === 'xap' && !dien) { nx = boTri.cu ? 0 : -.75; ny = .35; } if (dien && dien.nhinBan) { nx = Math.sin(t * 1.6) * .25; ny = 1; }
      nhin.x = noi(nhin.x, nx, giam ? 0 : e); nhin.y = noi(nhin.y, ny, giam ? 0 : e); const ngang = kep((K.goc - 10) / 38, 0, 1), xuong = dien && dien.nhinBan ? 1 : 0; dau.x = noi(dau.x, noi(-.02 + nhin.y * .10, -.30 + nhin.y * .10 + xuong * .34, ngang), giam ? 1 : e); dau.y = nhin.x * .32;
      if (nut.dau) { nut.dau.rotation.set(goc0.dau.x + noi(dau.x + th * .009, -.045, sat), goc0.dau.y + dau.y * im1, goc0.dau.z + (-nhin.x * .05 + th2 * .014) * im1); }
      if (bay) matDich.copy(bay.g.position); else if (xuong) matDich.set(nhin.x, BAN.y, 1.8); else matDich.copy(cam.position); mat.lerp(sat > .5 ? cam.position : matDich, giam || sat > .5 ? 1 : 1 - Math.exp(-dt * 7)); co.userData.nhin(mat);
      co.scale.set(1 + th * .003, 1 + th * .005, 1 + th * .006);
      const xoa = dien && dien.xoa ? doan(dien.t, .2, .6) * (1 - doan(dien.t, dien.dai - 1.1, dien.dai - .6)) : 0; bayTu += dt; const vay = giam ? 0 : Math.exp(-bayTu * 2.6) * Math.sin(Math.min(bayTu * 5, Math.PI));
      if (nut.tayPhai) nut.tayPhai.rotation.set(goc0.tayPhai.x + th * .010 - vay * .10, goc0.tayPhai.y + th2 * .010 + xoa * Math.sin(t * 5.2) * .05, goc0.tayPhai.z + vay * .06);
      if (nut.tayTrai) nut.tayTrai.rotation.set(goc0.tayTrai.x + th2 * .010 + xoa * (Math.cos(t * 5.2) * .06 - .04), goc0.tayTrai.y + xoa * Math.sin(t * 5.2) * .16, goc0.tayTrai.z + th * .008);
      const tai = giam ? 0 : im1; if (nut.hoaTaiPhai) nut.hoaTaiPhai.rotation.z = goc0.hoaTaiPhai.z + Math.sin(t * 1.9) * .06 * tai; if (nut.hoaTaiTrai) nut.hoaTaiTrai.rotation.z = goc0.hoaTaiTrai.z + Math.sin(t * 1.9 + .6) * .06 * tai;
      // lửa
      lua.forEach((x, i) => { const k = giam ? 0 : Math.sin(t * 11.3 + i * 2) * .05 + Math.sin(t * 7.1 + i) * .06; x.scale.set(1 - k * .4, 1 + k, 1 - k * .4); x.rotation.z = giam ? 0 : Math.sin(t * 2.3 + i) * .05; }); datNen(dt); if (luaDo) { const k = giam ? 0 : Math.sin(t * 9.7) * .06, m = luaDo.userData.k; luaDo.scale.set((1 - k * .4) * m, (1 + k) * m, (1 - k * .4) * m); }
      const n = giam ? 1 : 1 + Math.sin(t * 9.3) * .03 + Math.sin(t * 23.7) * .02 + Math.sin(t * 3.1) * .04; nenT.intensity = 3 * n; nenP.intensity = 3 * (2 - n); mang.intensity = 4.4 * (giam ? 1 : 1 + Math.sin(t * 2.3) * .03);
    }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }, do_ = []; let khTruoc = 0, idKhung = 0, dem = 0, nhip = [], tongNhip = 0, chinhTu = 0;
    /* Cứ 45 khung lại xem nhịp: trung bình quá 18,4 ms thì hạ độ nét, rồi bóng đổ; hạ hết mà vẫn dưới 7 khung một giây thì báo cho trang về ảnh tĩnh. Không đổi gì trong lúc diễn. */
    function tuChinh(n, ms) {
      if (dien || may || that.some(o => o.t < MOC.ha) || api.khoaNet) chinhTu = n + 1000; if (n < chinhTu) { nhip = []; tongNhip = 0; return; }
      nhip.push(ms); tongNhip += ms; if (nhip.length < 45 && (tongNhip < 2000 || nhip.length < 8)) return; const d = nhip.sort((x, y) => x - y).slice(0, Math.ceil(nhip.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhip = []; tongNhip = 0; if (a < 18.4 || a > 600) return;
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); if (chinh.shadow.map) chinh.shadow.map.dispose(); chinh.shadow.map = null; } else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(W, H); } else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    function ve(n) {
      idKhung = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return; const dt = Math.min(dien ? .1 : .05, (n - khTruoc) / 1000 || .016); if (khTruoc) { do_.push(n - khTruoc); if (do_.length > 240) do_.shift(); if (!giam) tuChinh(n, n - khTruoc); if (!dang.san) return; } khTruoc = n;
      capNhat(dt); r.shadowMap.needsUpdate = !!dien || giam || (dem++ & 1) === 0; r.render(s, cam); if (!giam) idKhung = requestAnimationFrame(ve);
    }
    const chay = () => { if (!idKhung && dang.san) { khTruoc = 0; idKhung = requestAnimationFrame(ve); } };
    function khepNgay() { ketDien(); for (const o of that) if (o.t < MOC.ha) { o.t = MOC.ha; if (o.xong) { const x = o.xong; o.xong = null; x(); } } }   // khuất tab hay mất WebGL: nhảy thẳng tới khung cuối, để phần chữ không phải đợi
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; if (!dang.tab) khepNgay(); chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; doiGL++; khepNgay(); if (api.khiMat) api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); chay(); if (api.khiLai) api.khiLai(); });

    /* ---------- con trỏ trên bàn ---------- */
    const tia = new T.Raycaster(), diem = V2(0, 0), matBan = new T.Plane(new T.Vector3(0, 1, 0), -BAN.y - .02), cham = new T.Vector3();
    function trenBan(x, y) { diem.set(x / W * 2 - 1, 1 - y / H * 2); tia.setFromCamera(diem, cam); return tia.ray.intersectPlane(matBan, cham); }
    function ngam(x, y) {                                    // lá úp nằm trên cùng dưới con trỏ; các lá đã lấy thì bỏ qua
      if (che !== 'xoe' || dien || !trenBan(x, y)) return null; let tot = null, gan = 1e9; const w = LA.rong * ban.coXoe, h2 = LA.cao * ban.coXoe / 2;
      duongCung.forEach((h, i) => { for (let k = h.tu; k < h.den; k++) { if (bo[k].an) continue; trongQuat(k, tam); const dx = cham.x - tam.x, dz = cham.z - tam.z, c = Math.cos(tam.yaw), d = Math.sin(tam.yaw), u = dx * c - dz * d, v = dx * d + dz * c; if (v > h2 + .10 || v < -h2 - .04 || u < -w / 2 - .02 || u > w / 2 + .02) continue; const l = Math.abs(u + w / 2 - buoc(h) / 2) + (v > h2 ? .5 : 0) - i * 10; if (l < gan) { gan = l; tot = k; } } }); return tot;
    }
    const khungCua = o => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const w = LA.rong * o.co / 2, h = LA.cao * o.co / 2, c = Math.cos(o.yaw), d = Math.sin(o.yaw); for (const [a, b] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { P3.set(o.x + a * c + b * d, o.y, o.z - a * d + b * c).project(cam); const x = (P3.x + 1) / 2 * W, y = (1 - P3.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x: x0, y: y0, rong: x1 - x0, cao: y1 - y0 }; };

    let daGom = false; const choGom = () => ban.hep ? { x: 0, z: ban.dayTrai + .42, yaw: 90 * DO, co: ban.coXoe } : { x: Math.min(1.9, ban.rong / 2 + .34), z: ban.dayTrai - .24, yaw: -12 * DO, co: ban.coXoe };   // xấp bài còn lại, sau khi chọn xong
    const api = {
      scene: s, camera: cam, renderer: r, K, D, co, bo, that, lua, chinh, lap, get che() { return che; }, get dangDien() { return !!dien; },
      kichThuoc(w, h) { kichThuoc(w, h); chay(); },
      khung(o, ngay) { Object.assign(D, o); if ((ngay || giam) && !may) Object.assign(K, D); chay(); },
      boTri(hep) { boTri(hep); }, nhin(x, y) { chuot.x = kep(x, -1, 1); chuot.y = kep(y, -1, 1); chuot.coi = 1; }, thoiNhin() { chuot.coi = 0; }, nghieng(b) { nghieng = b ? 1 : 0; },
      hien(b) { if (dang.hien && !b) khepNgay(); dang.hien = b; if (b) chay(); },
      /** Dọn bàn cho một lượt mới. b: kết quả Khung.banBai; n: số lá úp (77 khi đã lấy lá chủ ra). */
      bayBan(b, n) { ketDien(); api.cat_(); ban = b; soLa = LAO; che = 'xap'; tay = null; daGom = false; veBan(b); donDich = 1; doCung(); const dau = { ...xap }, cuoi = { ...b.giua, yaw: 0, co: b.coXoe }; xap = cuoi; return chayDien(.75, (k, u, o) => { const e = mem(u / .75); trongXap(k, tam, dau); trongXap(k, tam2, cuoi); tron(tam, tam2, e, o); o.y += Math.sin(Math.PI * e) * .22; }, () => { soLa = n; if (n < LAO) bo[LAO - 1].an = false; }); },
      /** Bàn đổi hình (xoay điện thoại, đổi cỡ cửa sổ) giữa chừng: tính lại chỗ, lá đã lật nằm lại đúng ô. */
      doiBan(b) { if (!ban) return; ban = b; doCung(); veBan(b); for (const o of that) if (o.v !== undefined) datDich(o); if (che === 'xap' && !dien) xap = daGom ? choGom() : { ...b.giua, yaw: 0, co: b.coXoe }; chay(); },
      async datChu(mat) { const c = await layMat(mat), o = taoLaThat(taoAnh(c), false); o.ma = mat; o.v = -1; o.nho = .74; datDich(o); trongXap(soLa, o.tu); chay(); return bayLen(o); },
      /** Xoa bài: úp cả bộ xuống bàn, hai tay xoa tròn, rồi vun lại. Lá nào về chỗ nào đã định từ trước, đường đi trên bàn là đường thật từ chỗ cũ tới chỗ mới. */
      xao(cu) {
        const n = soLa, dai = 3.6, R = ban.hep ? .60 : 1.12, RZ = .56, z0 = ban.giua.z, x0 = xap;
        const v = Array.from({ length: n }, (_, k) => ({ q: Math.sqrt(ngau(k + 11)) * .96 + .04, g: ngau(k + 313) * TAU, y: ngau(k + 71) * TAU, h: ngau(k + 517), nua: ngau(k + 29) < .5 ? -1 : 1 })); ketDien(); for (let k = 0; k < n; k++) trongXap(cu ? cu[k] : k, bo[k].p, x0); xoaTu = 0;
        const hua = chayDien(dai, (k, u, o) => {
          const l = v[k], ra = doan(u, .05 + l.h * .28, .85 + l.h * .2), ve = doan(u, 2.55 + (k / n) * .45, 3.15 + (k / n) * .42), xoay = (doan(u, .5, 1.9) * 2.3 - doan(u, 1.75, 2.9) * 1.5) * (1.25 - l.q * .7), g = l.g + xoay * l.nua * (l.q > .5 ? 1 : -1), bien = .06 * Math.sin(u * 5 + l.g * 3);
          tam.x = Math.cos(g) * (l.q + bien) * R; tam.z = z0 + Math.sin(g) * (l.q + bien) * RZ; tam.y = Y0 + .003 + l.h * .062; tam.yaw = l.y + xoay * 1.35 * l.nua; tam.pitch = 0; tam.roll = Math.PI; tam.co = ban.coXoe;
          tron(bo[k].a, tam, ra, o); o.y += Math.sin(Math.PI * ra) * .10; if (ve > 0) { trongXap(k, tam2); tam2.yaw += Math.round((o.yaw - tam2.yaw) / Math.PI) * Math.PI; tron(chep(tam, o), tam2, ve, o); o.y += Math.sin(Math.PI * ve) * .07; }
        }); if (dien) dien.nhinBan = dien.xoa = true; return hua;
      },
      cat(k) {
        const n = soLa, dai = .95, kc = LA.rong * ban.coXoe * 1.25, hua = chayDien(dai, (i, u, o) => {
          chep(o, bo[i].a); if (i >= k) { const e = doan(u, 0, .36), f = doan(u, .58, dai); trongXap(i - k, tam2); o.x += kc * e * (1 - f); o.y = noi(o.y, tam2.y, doan(u, .10, .40)) + Math.sin(Math.PI * e) * .12; o.z = noi(o.z, tam2.z, f); }
          else { const e = doan(u, .34, .80), f = doan(u, .58, dai); trongXap(i + n - k, tam2); o.x += kc * e * (1 - f); o.y = noi(o.y, tam2.y, e) + Math.sin(Math.PI * e) * .16; o.z = noi(o.z, tam2.z, f); }
        }); if (dien) dien.nhinBan = true; return hua;
      },
      /** Xoè: cả xấp trượt theo vòng cung, để lại từng lá. */
      xoe() {
        const tong = duongCung.tong, D1 = .42, dai = D1 + 1.25 + (ban.hep ? .5 : 0), quang = duongCung.map(h => h.dau); che = 'xoe'; tay = null; for (const l of bo) { l.nhac = 0; l.dich = 0; }
        const hua = chayDien(dai, (k, u, o) => {
          const h = hangCua(k), dk = quang[duongCung.indexOf(h)] + choD(k, h), di = tong * mem((u - D1) / (dai - D1 - .12)), toi = mem(u / D1);
          if (dk <= di) trongQuat(k, tam); else { let i = duongCung.length - 1; while (i > 0 && quang[i] > di) i--; const g = duongCung[i]; trenCung(g, di - quang[i], tam); tam.y = Y0 + .01 + (k + 1) * LA.day * ban.coXoe; tam.pitch = 0; tam.roll = Math.PI; tam.co = ban.coXoe; }
          tron(bo[k].a, tam, toi, o); o.y += Math.sin(Math.PI * toi) * .10;
        }); if (dien) dien.nhinBan = true; return hua;
      },
      ngam, nhac(k) { if (tay === k) return; tay = k; chay(); }, get dangNhac() { return tay; }, conLai: k => k >= 0 && k < soLa && !bo[k].an, soUp: () => soLa,
      /** Lá úp thứ k rời quạt vào vị trí v. mat là mã lá, lá bay lên ngay, mặt tranh vẽ xong rồi mới lật. */
      async lay(k, v, mat, nguoc) {
        const l = bo[k]; for (const o of that) o.nhanh = true; const tu = chep(tuThe(), l.p); if (tay === k) tay = null; const o = taoLaThat(taoAnh(oTrang()), nguoc); o.ma = mat; o.doi = true; l.an = true;
        layMat(mat).then(c => { if (!that.includes(o)) return; const x = taoAnh(c), cu = o.m.map; if (r.initTexture && !dang.mat) r.initTexture(x); o.m.map = o.m.emissiveMap = x; cu.dispose(); }).catch(e => console.warn('Chưa vẽ được mặt lá.', e)).then(() => { o.doi = false; chay(); });
        chep(o.tu, tu); o.v = v; datDich(o); bayTu = 0; chay(); return bayLen(o);
      },
      gom() { const L = duongCung.tong, dai = 1.1, dich = choGom(); daGom = true; che = 'xap'; tay = null; xap = dich; return chayDien(dai, (k, u, o) => { trongXap(k, tam2); const e = doan(u, .30 * (1 - k / soLa), .62 + .45 * (1 - k / soLa)); tron(bo[k].a, tam2, e, o); o.y += Math.sin(Math.PI * e) * .06; }); },
      /** Về lúc chờ: cất hết lá đã lật, bộ bài trở lại khăn. */
      thuSo() { ketDien(); api.cat_(); soLa = LAO; che = 'xap'; tay = null; donDich = 0; ban = null; veBan(null); const dau = { ...xap }; xap = { ...NGHI }; return chayDien(.7, (k, u, o) => { const e = mem(u / .7); trongXap(k, tam, dau); trongXap(k, tam2); tron(tam, tam2, e, o); o.y += Math.sin(Math.PI * e) * .18; }); },
      cat_() { for (const o of that.splice(0)) { if (o.xong) { const x = o.xong; o.xong = null; x(); } s.remove(o.g); o.m.map.dispose(); o.m.dispose(); } for (const l of bo) l.an = false; },
      /** Bày thẳng kết quả, không diễn: khi cảnh 3D dựng xong muộn hơn khách. ds: [{ ma, nguoc }], chu: mã lá chủ hoặc null. */
      async bayKetQua(b, ds, chu) { ketDien(); api.cat_(); ban = b; soLa = LAO - ds.length - (chu ? 1 : 0); veBan(b); donDich = don = 1; doCung(); const lay = async (mat, v, ng) => { const o = taoLaThat(taoAnh(await layMat(mat)), ng); o.v = v; datDich(o); o.t = MOC.ha; }; if (chu) await lay(chu, -1, false); for (let i = 0; i < ds.length; i++) await lay(ds[i].ma, i, ds[i].nguoc); await api.gom(); ketDien(); chay(); },
      /** Khung chữ nhật của lá ở vị trí v trên màn (điểm ảnh CSS), để trang đặt nút trong suốt lên. Tính theo khung hình máy quay đang nhắm tới. */
      choCua(v) { const cu = { ...K }; Object.assign(K, D); const n = nhin.x; nhin.x = 0; datMay(); const o = that.find(x => x.v === v), k = o && khungCua(o.den); Object.assign(K, cu); nhin.x = n; datMay(); return k || null; },
      /** Tâm và bán kính chiếc đĩa sau lưng cô trên màn. */
      diaTrenMan() { P3.set(0, 1.26, -.88).project(cam); const x = (P3.x + 1) / 2 * W, y = (1 - P3.y) / 2 * H; P3.set(1.09, 1.26, -.88).project(cam); return { x, y, r: Math.abs((P3.x + 1) / 2 * W - x) }; },
      /* ---------- chuyển cảnh với bàn tròn (../chung/chuyen-canh.js) ---------- */
      datSat(g) { const dich = { ...D, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc, xa: g.xa, px: 0, py: 1, pz: .1 }; may = { t: 1, tre: 0, dai: 1, K0: dich, dich, k0: 1, k1: 1, nhip: x => x, xong: null }; sat = 1; nenCo = 0; hienNen(0); nhin.x = nhin.y = 0; mat.set(0, 2.4, 8); chinhTu = performance.now() + 4000; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); chay(); },
      luiRa(dai = 1.25, tre = .16) { hienNen(1, .16); may = { t: 0, tre, dai, K0: { ...K }, dich: null, k0: sat, k1: 0, nhip: mem, xong: null }; chay(); },
      tienSat(g, dai = .72) { khepNgay(); hienNen(0, .66); return new Promise(xong => { may = { t: 0, tre: 0, dai, K0: { ...K }, dich: { ...D, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc, xa: g.xa, px: 0, py: 1, pz: .1 }, k0: sat, k1: 1, nhip: u => { u = 1 - Math.pow(1 - u, 1.9); return u * u * (3 - 2 * u); }, xong }; dang.hien = true; chay(); }); },
      veNgay() { capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); }, dangNguoi() { return { renderer: r, scene: s, camera: cam, vat: [co] }; },
      thoi() { khepNgay(); dang.san = false; setTimeout(() => r.forceContextLoss(), 900); },
      doKhung() { const a = [...do_].sort((x, y) => x - y), n = a.length; return n ? { soKhung: n, trungBinh: +(a.reduce((x, y) => x + y, 0) / n).toFixed(2), p95: +a[Math.floor(n * .95)].toFixed(2), diemAnh: +r.getPixelRatio().toFixed(2), tamGiac: r.info.render.triangles, lenhVe: r.info.render.calls } : null; },
      /** Chỉ dùng khi chụp ảnh tĩnh: vẽ đúng một khung ở thời điểm cho trước. */
      chup(tg) { t = tg; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); },
    };
    function datDich(o) { const c = o.v < 0 ? ban.chu : ban.cho[o.v]; Object.assign(o.den, { x: c.x, z: c.z, y: Y0 + .003 + (c.tang || 0) * .0045, yaw: c.yaw, pitch: 0, roll: 0, co: ban.k }); }
    const bayLen = o => new Promise(ok => { o.xong = ok; if (giam || !dang.tab || dang.mat) { o.t = MOC.ha; o.xong = null; ok(); } });

    api.sanSang = (async () => {
      const lung = window.LaVe.canvas('lung', nhe ? 360 : 520).then(c => { mLung.map = mLungBay.map = mLungBay.emissiveMap = taoAnh(c); mLungBay.emissiveIntensity = .3; mLung.needsUpdate = mLungBay.needsUpdate = true; }).catch(e => console.warn('Chưa có lưng bài.', e));
      await Promise.all([...cho, lung]); Object.assign(K, D); capNhat(.016); if (r.compileAsync) await r.compileAsync(s, cam);
      { const L = []; s.traverse(x => { if (x.frustumCulled) { L.push(x); x.frustumCulled = false; } }); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.render(s, cam); for (const x of L) x.frustumCulled = true; }   // mọi hình và tranh lên card đồ hoạ hết từ đầu, khỏi khựng giữa màn diễn
      // ba khung liền khung nào cũng quá 150 ms thì máy đang vẽ 3D bằng CPU, giữ ảnh tĩnh
      const gl = r.getContext(), px = new Uint8Array(4), doc = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); doc();
      for (let i = 0; ; i++) { await new Promise(k => setTimeout(k)); const b = performance.now(); r.shadowMap.needsUpdate = true; r.render(s, cam); doc(); if (performance.now() - b < 150) break; if (i > 1) { api.thoi(); throw new Error('Máy vẽ 3D quá chậm.'); } }
      dang.san = true; chinhTu = performance.now() + 1500; chay();
    })();
    return api;
  };
})();
