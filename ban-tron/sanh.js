/* Sảnh bàn tròn: cảnh 3D. Năm thầy ngồi quanh bàn sơn mài, đèn lồng treo giữa, mâm xoay chở đồ nghề. Chữ, nút, bàn phím nằm ở sanh-trang.js.
   Dùng: const sanh = taoSanh({ canvas, giam, nhe });
         sanh.khung({ W, H, tren, duoi, trai, phai, doc });   // vùng trống còn lại cho cảnh, tính bằng điểm ảnh; doc: màn dọc, bàn xoay như vòng quay
         sanh.themNguoi('so');                                // gọi sau khi nguoi/so-nhe.js đã nạp; thiếu tệp thì gọi sanh.themNom('so')
         await sanh.thapDen();                                // vặn đèn lên, cả nhà hiện ra
         sanh.re(i) ngó tới thầy thứ i, sanh.re(i, true) cũng ngó tới nhưng những thầy kia vẫn sáng (lúc mới vào trang), sanh.chon(i) ngồi lại gần, sanh.chon(null) về bàn, sanh.xoay(i) màn dọc xoay sang thầy i
   Đơn vị: thầy ngồi cao khoảng 2,1. Góc đo từ phía sau bàn (−z), thuận chiều kim đồng hồ nhìn từ trên xuống; khách ngồi ở góc 180 độ (+z). */
(function () {
  'use strict';
  const T = window.THREE, TAU = Math.PI * 2, DO = Math.PI / 180;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t));
  const V2 = (x, y) => new T.Vector2(x, y), mau = h => new T.Color(h);
  const nhipVao = u => { u = 1 - Math.pow(1 - kep(u, 0, 1), 2.1); return u * u * (3 - 2 * u); };   // tiến sát thầy: nhích ngay từ khung đầu, về cuối gần như đứng
  const vongNgan = a => a - TAU * Math.round(a / TAU);        // góc về khoảng −180..180 độ

  // thứ tự trái sang phải, trùng với thứ tự năm nút trên trang và các ô trong tranh
  const TEN = ['tarot', 'tu-vi', 'so', 'hoang-dao', 'nhan-tuong'];
  const BAN = { r: 2.0, cao: .38, mam: 1.735, doNghe: .92 };  // mặt bàn, mâm xoay, bán kính vòng đồ nghề
  const GHE = 2.86;                                           // từ tâm bàn tới chỗ ngồi: gối vừa chạm mép bàn
  const CO_QUAY = { tarot: .36, 'tu-vi': .36, so: .6, 'hoang-dao': .30, 'nhan-tuong': .34 };   // cổ mỗi người quay được tới đâu (radian) mà không hở cổ áo; thiếu bao nhiêu thì cả thân xoay thêm

  window.taoSanh = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = !!window.__SOI; r.setClearColor('#0d0403'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06; r.info.autoReset = true;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 60);
    s.fog = new T.Fog('#1a0705', 14, 26);

    /* ---------- môi trường phản chiếu: phòng tối ấm, một vầng đèn trên cao, khe cửa sổ xanh đêm ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: mau(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.012,.006),vec3(.26,.06,.03),smoothstep(-.4,.5,h)),1.);}' })));
      o(new T.CircleGeometry(4.6, 32), '#ffdcb0', 6, 0, 11, 2.5); o(new T.PlaneGeometry(8, 3), '#ffb978', 2.2, -5, 6, 10); o(new T.PlaneGeometry(3, 5), '#6f8fd8', 1.3, 9, 8, -7); o(new T.PlaneGeometry(3, 5), '#6f8fd8', 1.1, -9, 8, -7);
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .01, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong();

    /* ---------- chất liệu ---------- */
    const sonMai = (c, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .3 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .4, clearcoat: 1, clearcoatRoughness: .12 }, o));
    const cl = { then: sonMai('#1b0b07'), son: sonMai('#9c1910'), vang: new T.MeshStandardMaterial({ color: '#dba14a', metalness: 1, roughness: .32 }), cot: sonMai('#8a160e') };
    const nap = khoa => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const x = new Promise(ok => { i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { t.needsUpdate = true; ok(); }); i.onerror = ok; }); cho.push(x); i.src = window.TRANH_SANH[khoa]; return t; };
    const cho = [];
    // mặt tranh sơn mài: chỗ nào là vàng quỳ thì ánh kim, còn lại là sơn bóng. Nhận ra vàng bằng chính sắc của tranh nên khỏi cần thêm tấm ảnh
    function matTranh(anh, o, them = '') {
      const m = new T.MeshStandardMaterial(Object.assign({ map: anh, roughness: .34 }, o));
      m.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kim = 0.; { vec3 c = texture2D(map, vMapUv).rgb; kim = smoothstep(.5, .75, (c.g - c.b) / max(c.g, .02)) * smoothstep(.07, .2, c.g); }')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .72, kim); roughnessFactor = mix(roughnessFactor, .36, kim);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + them); };
      m.customProgramCacheKey = () => 'tranh' + them; return m;
    }

    /* ---------- công cụ dựng hình ---------- */
    const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
    const tien = (P, m, n = 48) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
    function diaPhang(R0, R1, n, RT) {                         // hình vành khăn nằm ngang, uv theo tấm tranh có bán kính RT
      const g = R0 ? new T.RingGeometry(R0, R1, n, 1) : new T.CircleGeometry(R1, n), p = g.attributes.position, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / RT / 2, .5 + p.getY(i) / RT / 2);
      return g.rotateX(-Math.PI / 2);
    }
    let anhVet = null;
    function vetToi(rx, rz, dam) {                             // vệt tối chỗ vật chạm mặt nền
      if (!anhVet) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); x.fillRect(0, 0, 128, 128);   // nền đen đặc: alphaMap đọc kênh lục chứ không đọc độ trong, thiếu lớp này thì vệt thành mảng đen viền răng cưa
      [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhVet = new T.CanvasTexture(c); }
      const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0d0301', alphaMap: anhVet, transparent: true, opacity: dam, depthWrite: false })); m.renderOrder = 1; return m;
    }

    /* ---------- gian nhà ---------- */
    const phong = new T.Group(); s.add(phong);
    const mVach = matTranh(nap('vach'), { roughness: .5, color: new T.Color(.5, .42, .38) }, `{ vec3 c = texture2D(map, vMapUv).rgb; vec2 u = vMapUv; float o = step(.539, u.x) * step(u.x, .961) * step(.355, u.y) * step(u.y, .815); totalEmissiveRadiance += c * vec3(1.5, 1.6, 1.9) * diffuse.r * o * max(step(c.r * 1.02, c.b), smoothstep(.3, .5, c.g)); }`), mSan = new T.MeshStandardMaterial({ color: '#240b05', roughness: .8, envMapIntensity: .5 }), mChieu = new T.MeshStandardMaterial({ map: nap('chieu'), roughness: .82 });
    // sợi cói vẽ thẳng trong bộ tô màu, nhìn sát vẫn thấy từng sợi mà tranh khỏi phải to; ở xa sợi nhỏ hơn điểm ảnh thì tự nhạt đi
    mChieu.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 q = (vMapUv - .5) * 8.5; float r = length(q) / .034, v = floor(r), f = fract(r), w = fwidth(r), a = atan(q.y, q.x) * (v + .5) * .42 + v * 2.4; float soi = sin(f * 3.14159), xoan = .5 + .5 * sin(a * 2. + f * 2.2); diffuseColor.rgb *= mix(1., (.55 + .62 * soi) * (.82 + .3 * xoan), clamp(1.35 - w * 2.2, 0., 1.)); }'); }; mChieu.customProgramCacheKey = () => 'chieu';
    {
      const san = luoi(new T.CircleGeometry(9, 40).rotateX(-Math.PI / 2), mSan, false); san.position.y = -.03; phong.add(san);
      const chieu = luoi(diaPhang(0, 4.25, 64, 4.25), mChieu, false); chieu.position.y = -.004; phong.add(chieu);
      const v = vetToi(2.5, 2.5, .85); v.position.y = .002; phong.add(v);
      // sáu gian vách xếp vòng quanh, gian cửa sổ xen gian bức bàn; giữa hai gian là một cột son
      const R = 5.7, w = 2 * R * Math.sin(18 * DO), cao = w * 1024 / 768, d = R * Math.cos(18 * DO), gian = [0, 1].map(k => { const g = new T.PlaneGeometry(w, cao); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) + k) / 2); return g; });
      for (let i = 1; i < 7; i++) { const a = (i - 3.5) * 36 * DO, m = luoi(gian[i % 2 ? (i < 4 ? 1 : 0) : (i < 4 ? 0 : 1)], mVach, false); m.position.set(Math.sin(a) * d, cao / 2 - 1.05, -Math.cos(a) * d); m.rotation.y = -a; phong.add(m); }
      // trăng chỉ có một, ở cửa sổ bên phải đèn: miếng tranh nhỏ dán sát vách, đúng chỗ chừa cho các thanh song
      { const a = 18 * DO, dv = w / 768, m = new T.Mesh(new T.PlaneGeometry(160 * dv, 160 * dv), new T.MeshBasicMaterial({ map: nap('trang'), color: new T.Color(1.15, 1.08, .92), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set((586 - 384) * dv, (512 - 318) * dv + cao / 2 - 1.05, -d + .012).applyAxisAngle(new T.Vector3(0, 1, 0), -a); m.rotation.y = -a; phong.add(m); }
      // xà son và mảng tối trên đầu vách, cho màn hình nào thấy cao hơn vách vẫn là gian nhà
      const hXa = new T.BoxGeometry(w + .1, .26, .2), hTren = new T.PlaneGeometry(w, 4), mToi = new T.MeshStandardMaterial({ color: '#1c0704', roughness: .9 });
      for (let i = 1; i < 7; i++) { const a = (i - 3.5) * 36 * DO, y = cao - 1.05, xa = luoi(hXa, cl.cot, false), tren = luoi(hTren, mToi, false); xa.position.set(Math.sin(a) * (d - .06), y + .08, -Math.cos(a) * (d - .06)); tren.position.set(Math.sin(a) * d, y + 2.1, -Math.cos(a) * d); xa.rotation.y = tren.rotation.y = -a; phong.add(xa, tren); }
      const cot = new T.InstancedMesh(new T.LatheGeometry([[.27, -.03], [.27, .1], [.2, .16], [.165, .3], [.16, 4.6]].map(p => V2(p[0], p[1])), 18), cl.cot, 7), dai = new T.InstancedMesh(new T.CylinderGeometry(.172, .172, .06, 18, 1, true), cl.vang, 14), M = new T.Matrix4();
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 36 * DO, x = Math.sin(a) * R * .985, z = -Math.cos(a) * R * .985; cot.setMatrixAt(i, M.makeTranslation(x, 0, z)); dai.setMatrixAt(i, M.makeTranslation(x, .36, z)); dai.setMatrixAt(i + 7, M.makeTranslation(x, 2.7, z)); }
      phong.add(cot, dai);
    }

    /* ---------- bàn và mâm xoay ---------- */
    const mBan = matTranh(nap('ban'), { roughness: .3, envMapIntensity: .8, color: '#cfc6bd' }), ban = new T.Group(), mam = new T.Group(); s.add(ban);
    {
      const h = BAN.cao;
      ban.add(tien([[1.5, 0], [1.56, .015], [1.56, .05], [1.42, .085], [1.36, .13], [1.46, .18], [1.78, .235], [1.93, .262], [1.93, .275]], cl.son, 72), tien([[1.9, .272], [1.99, .278], [2.012, .30], [2.012, .35], [1.996, .374], [1.985, h]], cl.then, 72));
      for (const [R, y, t] of [[1.945, .268, .011], [2.012, .325, .009], [1.565, .032, .012]]) { const x = luoi(new T.TorusGeometry(R, t, 6, 72).rotateX(Math.PI / 2), cl.vang, false); x.position.y = y; ban.add(x); }
      const vanh = luoi(diaPhang(1.72, BAN.r - .01, 72, BAN.r), mBan, false); vanh.position.y = h; ban.add(vanh);
      mam.position.y = h; ban.add(mam);
      const mat = luoi(diaPhang(0, BAN.mam, 64, BAN.r), mBan, false); mat.position.y = .034; mam.add(mat);
      const canh = luoi(new T.CylinderGeometry(BAN.mam + .004, BAN.mam + .004, .034, 72, 1, true), cl.vang, false); canh.position.y = .017; mam.add(canh);
      const bong = luoi(new T.CylinderGeometry(1.98, 1.7, .3, 40), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); bong.position.y = .2; ban.add(bong);   // khối thay mặt bàn để đổ bóng cho rẻ
    }

    /* ---------- đèn lồng lớn treo giữa bàn: lời mời viết ngay trên thân đèn ---------- */
    const den = new T.Group(), DEN = { r: 1.5, day: 3.1, cao: .90 }; s.add(den);
    const vaiDen = document.createElement('canvas'); vaiDen.width = nhe ? 1536 : 2048; vaiDen.height = vaiDen.width * .208 | 0;
    const anhDen = new T.CanvasTexture(vaiDen); anhDen.colorSpace = T.SRGBColorSpace; anhDen.anisotropy = 8; anhDen.wrapS = T.RepeatWrapping; anhDen.repeat.set(2, 1); anhDen.offset.x = .5;
    const mLua = new T.MeshBasicMaterial({ map: anhDen }), mTren = new T.MeshBasicMaterial({ color: '#ffb35e' });
    function veDen() {
      const c = vaiDen, x = c.getContext('2d'), W = c.width, H = c.height; x.save();
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f3a64c'); g.addColorStop(.45, '#ffd99a'); g.addColorStop(1, '#ffe6b8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const l = x.createRadialGradient(W / 2, H * .62, 0, W / 2, H * .62, W * .3); l.addColorStop(0, 'rgba(255,248,222,.85)'); l.addColorStop(1, 'rgba(255,230,180,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${i % 2 ? '255,250,230' : '170,84,24'},.07)`; x.fillRect((i * 389) % W, (i * 137) % H, 30 + (i * 53) % 90, 1.5); }   // thớ giấy dó
      for (let i = 0; i <= 16; i++) { x.fillStyle = 'rgba(150,70,20,.30)'; x.fillRect(i / 16 * W - 1.5, 0, 3, H); }       // nan tre
      x.fillStyle = '#8a1a10'; for (const y of [H * .045, H * .925]) x.fillRect(0, y, W, H * .03);
      x.fillStyle = '#a5281a'; const n = 44, k = W / n; for (let i = 0; i < n; i++) for (const [y, d] of [[H * .1, 1], [H * .9, -1]]) { x.beginPath(); x.moveTo(i * k, y); x.lineTo((i + .5) * k, y + d * H * .055); x.lineTo((i + 1) * k, y); x.fill(); }
      const co = H * .285; x.font = `700 ${co}px Lemonada, "Segoe UI", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
      const dong = [['Mời ngồi,', .455, 1], ['bạn muốn xem gì?', .775, 1]];
      for (const [t, y, m] of dong) { x.font = `700 ${co * m}px Lemonada, "Segoe UI", sans-serif`; x.strokeStyle = 'rgba(255,240,205,.9)'; x.lineWidth = co * .16; x.strokeText(t, W / 2, H * y); x.fillStyle = '#74130b'; x.fillText(t, W / 2, H * y); }
      x.restore(); anhDen.needsUpdate = true;
    }
    veDen();
    {
      const { r: R, day, cao } = DEN;
      const than = luoi(new T.CylinderGeometry(R, R * .985, cao, 64, 1, true), mLua, false, false); than.position.y = day + cao / 2; den.add(than);
      for (const [y, t] of [[day, .034], [day + cao, .04]]) { const a = luoi(new T.TorusGeometry(R + .008, t, 8, 64).rotateX(Math.PI / 2), cl.then, false, false); a.position.y = y; den.add(a); const b = luoi(new T.TorusGeometry(R + .02 + t * .55, .009, 6, 64).rotateX(Math.PI / 2), cl.vang, false, false); b.position.y = y; den.add(b); }
      const nap_ = tien([[R, day + cao], [R * .8, day + cao + .1], [.5, day + cao + .24], [.16, day + cao + .34], [.13, day + cao + .5], [.05, day + cao + .54], [.02, day + cao + 6]], cl.then, 48); nap_.castShadow = false; den.add(nap_);
      const day_ = new T.Mesh(new T.CircleGeometry(R * .97, 48).rotateX(Math.PI / 2), mTren); day_.position.y = day + .01; den.add(day_);
      const hat = new T.InstancedMesh(new T.SphereGeometry(.026, 8, 6), cl.son, 40), M = new T.Matrix4(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; hat.setMatrixAt(i, M.makeTranslation(Math.sin(a) * (R + .005), day - .055, Math.cos(a) * (R + .005))); } den.add(hat);
    }

    /* ---------- ánh sáng: một đèn đổ bóng ở chỗ ngọn đèn, một đèn lấp không bóng, viền xanh đêm từ cửa sổ ---------- */
    const chinh = new T.SpotLight('#ffe9cd', 1, 14, 1.08, .75, 1.7); chinh.position.set(0, 4.9, 1.0); chinh.target.position.set(0, .4, -.35); chinh.castShadow = true;
    { const k = nhe ? 1024 : 2048; chinh.shadow.mapSize.set(k, k); chinh.shadow.camera.near = 1.6; chinh.shadow.camera.far = 9; chinh.shadow.radius = 5; chinh.shadow.bias = -.0006; chinh.shadow.normalBias = .03; }
    const lap = new T.PointLight('#ffd5a3', 1, 9, 1.6), vien = new T.DirectionalLight('#a9c2ff', 1), truoc = new T.DirectionalLight('#ffe6c8', 1), nenSang = new T.HemisphereLight('#fff0dd', '#5a2415', 1);
    lap.position.set(0, 2.7, .35); s.add(chinh, chinh.target, lap, vien, truoc, nenSang);
    const SANG = { chinh: 62, lap: 17, vien: .6, truoc: .85, nen: .5, moi: .6 };
    let van = 0;                                               // ngọn đèn đang vặn tới đâu, 0..1

    /* ---------- năm chỗ ngồi: đĩa sơn mài dựng sau lưng, người, đồ nghề trên mâm ---------- */
    const anhDia = nap('dia'), hDia = new T.CircleGeometry(1.04, 56), hVien = new T.TorusGeometry(1.05, .042, 10, 64), hLung = new T.CircleGeometry(1.05, 40).rotateY(Math.PI);
    const hChan = (() => { const c = new T.Shape(); c.moveTo(-.78, 0); c.lineTo(.78, 0); c.bezierCurveTo(.8, .1, .62, .1, .56, .2); c.bezierCurveTo(.5, .34, .3, .3, 0, .3); c.bezierCurveTo(-.3, .3, -.5, .34, -.56, .2); c.bezierCurveTo(-.62, .1, -.8, .1, -.78, 0); return new T.ExtrudeGeometry(c, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.08); })();
    const ghe = TEN.map((ten, i) => {
      const g = new T.Group(), lung = new T.Group(), dv = new T.Group(); s.add(g, lung); mam.add(dv);
      const h = hDia.clone(), u = h.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (u.getX(k) * .985 + .0075 + i % 3) / 3, (u.getY(k) * .985 + .0075 + (i < 3 ? 1 : 0)) / 2);
      const mDia = matTranh(anhDia, { roughness: .3 }), mV = cl.vang.clone(), mC = new T.MeshStandardMaterial({ color: '#2a0f08', roughness: .6 });
      const dia = luoi(h, mDia, false), vienD = luoi(hVien, mV), sau = luoi(hLung, mC), chan = luoi(hChan, mC, false); dia.position.z = .02; for (const x of [dia, vienD, sau]) x.position.y = 1.26; lung.add(dia, vienD, sau, chan);
      const vet = vetToi(1.62, 1.24, .9); vet.position.set(0, .004, .05); g.add(vet);
      const vetDo = vetToi(.46, .4, .6); vetDo.position.y = .037; dv.add(vetDo);
      const o = { ten, i, g, lung, dong: [], nhin: null, dv, vetDo, nut: {}, than: null, do_: null, mau: [], sang: 0, ngo: 0, gan: 0, yaw: 0, goc: 0, hienTu: 9, uNguoi: { value: new T.Color(0, 0, 0) }, uDo: { value: new T.Color(0, 0, 0) } }; vetDo.visible = false; riengSang(lung, o.uNguoi); return o;
    });
    /* Sáng tối riêng từng người: nhân thẳng vào màu cuối của mọi vật liệu người ấy, nên bóng láng cũng chìm theo mà không cần thêm đèn. */
    function riengSang(goc, u) {
      goc.traverse(x => { if (!x.isMesh || !x.material) return; for (const m of [].concat(x.material)) {
        if (m.isShaderMaterial || m.isRawShaderMaterial || m.userData.coSang) continue; m.userData.coSang = true;
        const cu = m.onBeforeCompile, khoa = m.customProgramCacheKey() + '|sang';
        m.onBeforeCompile = function (c, rr) { cu.call(m, c, rr); c.uniforms.uSang = u; c.fragmentShader = 'uniform vec3 uSang;\n' + c.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= uSang;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => khoa; m.needsUpdate = true;
      } });
    }
    function nheHoa(goc) {                                    // điện thoại: đổi vật liệu nhiều lớp sang loại thường cho nhẹ
      if (!nhe) return; const doi = new Map();
      const d = m => { if (!m.isMeshPhysicalMaterial || m.transmission > 0) return m; if (!doi.has(m)) { const n = new T.MeshStandardMaterial(); for (const k of ['color', 'emissive']) n[k].copy(m[k]); for (const k of ['map', 'alphaMap', 'bumpMap', 'bumpScale', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'roughness', 'metalness', 'vertexColors', 'envMapIntensity', 'side', 'transparent', 'opacity', 'alphaTest', 'depthWrite', 'flatShading', 'emissiveIntensity']) n[k] = m[k]; if (m.clearcoat > .5) n.roughness = Math.min(n.roughness, .24); doi.set(m, n); } return doi.get(m); };
      goc.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(d) : d(x.material); });
    }
    /* Đồ vật tự động đậy nhè nhẹ: nến lung linh, hỗn thiên nghi quay, sao xoay, hoa tai đung đưa. Tên nút theo từng tệp người. */
    const DONG = {
      lua: (x, r0, t) => { const k = Math.sin(t * 11.3) * .05 + Math.sin(t * 7.1 + 1) * .06; x.scale.set(1 - k * .4, 1 + k, 1 - k * .4); x.rotation.z = r0.z + Math.sin(t * 2.3) * .06; },
      vong1: (x, r0, t) => { x.rotation.y = r0.y + t * .10; }, vong2: (x, r0, t) => { x.rotation.y = r0.y - t * .16; }, vong3: (x, r0, t) => { x.rotation.y = r0.y + t * .24; },
      mam: (x, r0, t) => { x.rotation.y = r0.y + t * .05; }, sao: (x, r0, t) => { x.rotation.y = r0.y + t * .7; }, ngoiSao: (x, r0, t) => { x.rotation.y = r0.y + Math.sin(t * .9) * .5; },
      hoaTaiPhai: (x, r0, t) => { x.rotation.z = r0.z + Math.sin(t * 1.9) * .07; }, hoaTaiTrai: (x, r0, t) => { x.rotation.z = r0.z + Math.sin(t * 1.9 + .6) * .07; }, daiToc: (x, r0, t) => { x.rotation.x = r0.x + .05 + Math.sin(t * 1.1) * .04; },
    };
    function gan(i, than, doNghe) {
      const o = ghe[i]; nheHoa(than); if (doNghe) nheHoa(doNghe);
      than.traverse(x => { if (x.name && ['than', 'dau', 'tayPhai', 'tayTrai', 'rau'].includes(x.name)) { o.nut[x.name] = x; x.userData.goc0 = x.rotation.clone(); } });
      o.than = than; o.nhin = than.userData.nhin || null; o.sao = than.getObjectByName('ngoiSao') || null; o.g.add(than); riengSang(than, o.uNguoi);
      for (const goc of [than, doNghe]) if (goc) goc.traverse(x => { if (DONG[x.name] && !x.isMesh) o.dong.push([x, DONG[x.name], x.rotation.clone()]); });
      if (doNghe) { doNghe.position.y = .036; if (o.ten === 'hoang-dao') doNghe.scale.setScalar(.84);   /* hỗn thiên nghi cao nhất mâm: thu lại cho khỏi che tay thầy ngồi phía sau */ o.do_ = doNghe; o.dv.add(doNghe); o.vetDo.visible = true; riengSang(doNghe, o.uDo); }
      o.hienTu = 9;
      if (sapThap) {                                           // tới muộn, đèn đã thắp: chờ biên dịch xong rồi mới hiện dần, cảnh khỏi khựng
        than.visible = o.dv.visible = false; Promise.all([o.g, o.dv].map(g => r.compileAsync(g, cam, s))).catch(() => {}).then(() => { than.visible = o.dv.visible = true; o.hienTu = 0; chay(); });
      }
      chay();
    }
    function nom(i) {                                          // tượng gỗ thế chỗ khi thiếu tệp người
      const M = [['#6b2140', '#6b2140'], ['#b8812e', '#a81f13'], ['#262d42', '#1e2334'], ['#1c2a55', '#141c38'], ['#6d4526', '#1a1210']][i], k = [1, 1.16, 1, .92, .82][i], g = new T.Group(), than = new T.Group(), dau = new T.Group(); than.name = 'than'; dau.name = 'dau';
      const ao = sonMai(M[0], { roughness: .5 }), kh = sonMai(M[1], { roughness: .5 }), go = sonMai('#c98d5c', { roughness: .45 });
      const t = tien([[0, 0], [1.02, .02], [1.06, .12], [.9, .3], [.55, .5], [.5, .8], [.42, 1.02], [.2, 1.16], [0, 1.18]], ao, 32); t.scale.set(k, 1, k * .72); than.add(t);
      const d = luoi(new T.SphereGeometry(.36, 28, 20).scale(.94, 1.1, .96), go), h = luoi(new T.SphereGeometry(.39, 28, 12, 0, TAU, 0, 1.25).scale(.96, 1, 1), kh); d.position.y = .4; h.position.y = .5; dau.position.y = 1.18; dau.add(d, h);
      than.add(dau); g.add(than); return g;
    }

    /* ---------- đặt chỗ ---------- */
    const tt = { doc: false, pha: 2, phaDich: 2, ngo: null, ngoNhe: false, chon: null, mam: 0, mamDich: 0, len: 0, keo: false };
    const gocNgoi = u => { const m = Math.abs(u); return (tt.doc ? 45 * u : Math.sign(u) * (m < 1 ? m * 49 : 49 + (m - 1) * 58)) * DO; }, viTri = i => { if (!tt.doc) return i - 2; let u = i - tt.pha; u -= 5 * Math.round(u / 5); return u; };
    const tamNhin = new T.Vector3(), mat = new T.Vector3(), mat2 = new T.Vector3();
    function datCho() {
      for (const o of ghe) {
        const u = viTri(o.i), a = gocNgoi(u), chan = Math.max(0, Math.cos(vongNgan(Math.PI - a - K.az)) - .1), xa = GHE + (tt.doc ? Math.max(0, Math.abs(u) - 2) * 6 : tt.len * chan * 3), x = Math.sin(a) * xa, z = -Math.cos(a) * xa;
        o.goc = a; o.chan = chan; o.g.position.set(x, 0, z);
        tamNhin.set(Math.sin(K.az) * 7, 0, Math.cos(K.az) * 7); const v = Math.atan2(tamNhin.x - x, tamNhin.z - z), g = vongNgan(v + a), du = Math.max(0, 1 - CO_QUAY[o.ten] / Math.max(.001, Math.abs(g))), nen = o.ten === 'tu-vi' && !tt.doc ? .24 : .55, q = -a + g * noi(noi(nen, Math.max(nen, du), o.ngo), Math.max(.6, du), o.gan); // nửa quay vào bàn, nửa quay ra khách; được ngó tới thì thân xoay thêm cho cổ khỏi vặn. Bác Đẩu quay vào bàn nhiều hơn để thẻ trên tay không khuất sau khăn cô Bài
        const sat = satAi === o.i ? satK : 0, q1 = q + vongNgan(K.az - q) * sat;
        o.quay = q1; o.toiKhach = vongNgan(v - q1) * (1 - sat); o.g.rotation.y = q1;
        const l0 = -a + vongNgan(v + a) * .8, l = l0 + vongNgan(K.az - l0) * sat; o.lung.position.set(x - Math.sin(l) * .9, 0, z - Math.cos(l) * .9); o.lung.rotation.y = l;
      }
    }
    function datMam() {
      mam.rotation.y = tt.mam;
      for (const o of ghe) { const a = (o.i - 2) * TAU / 5, k = o.nhay || 0; o.dv.position.set(Math.sin(a) * BAN.doNghe, 0, -Math.cos(a) * BAN.doNghe); o.dv.rotation.y = K.az - tt.mam; if (o.do_) { o.do_.position.y = .036 + k * .05; o.do_.rotation.y = Math.sin(k * 5) * k * .05; } o.vetDo.material.opacity = .6 * (1 - k * .35); }
    }
    // góc mâm để đồ nghề thứ i nằm về phía máy quay
    function mamTruoc(i, az) { const m = (i - 2) * TAU / 5 - Math.PI + az; return tt.mamDich + vongNgan(m - tt.mamDich); }
    const gocChon = c => tt.doc ? 0 : [38, 14, 0, -20, -38][c] * DO;   // ngồi lại gần thầy ngồi lệch thì máy quay vòng sang phía đối diện chừng này

    /* ---------- khung hình ---------- */
    // S: điểm ảnh cho một đơn vị ở điểm ngắm; cx, cy: điểm ngắm rơi vào đâu trên khung; az: góc vòng quanh bàn; goc: độ chúc; xa: khoảng cách; py, pz: điểm ngắm
    const K = { S: 160, cx: 720, cy: 400, az: 0, goc: 14, xa: 13, py: 1.5, pf: 0, px: 0, pz: 0 }, D = { ...K }; let W = 1440, H = 900, vung = null, net = 1, lanDau = true;
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.6 : 2) * net);
    const kichThuoc = () => r.setDrawingBufferSize(W, H, tiLe());
    function tinhKhung() {
      if (!vung) return; const v = vung, w = v.W - v.trai - v.phai, h = v.H - v.tren - v.duoi, c = tt.chon;
      if (c === null) {
        if (tt.doc) Object.assign(D, { S: Math.min(h / 4.1, w / 2.95), az: 0, goc: 15, xa: 12.5, py: 1.5, pf: 0 }); else Object.assign(D, { S: Math.min(h / 4.15, w / 7.5), az: 0, goc: 15, xa: 13, py: 1.5, pf: 0 });
        D.cx = v.trai + w / 2; const du = h - D.S * 4.15; D.cy = v.tren + D.S * 2.40 + Math.max(0, du) * (tt.doc ? .42 : .5);
      } else {
        Object.assign(D, { S: Math.min(h / 3.16, w / (tt.doc ? 2.9 : 4.9)), az: gocChon(c), goc: 14, xa: 9.2, py: 1.18, pf: -.9 });
        const ngoai = c === 0 || c === 4 ? Math.max(.5, 3.6 - w / 2 / D.S) : c === 2 ? 0 : .12;   // thầy ngồi ngoài cùng: kéo cả cảnh vào cho khỏi bị mép màn hình hay tờ giấy che
        D.cx = v.trai + w / 2 + (tt.doc ? 0 : ngoai * Math.sign(2 - c) * D.S); const du = h - D.S * 3.16; D.cy = v.tren + D.S * 1.44 + Math.max(0, du) * .55;
      }
    }
    /* ---------- chuyển cảnh: tiến sát một thầy trước khi sang phòng riêng, và lùi ra lúc trở về ---------- */
    let may = null, satK = 0, satAi = null;                    // may: cú máy đang chạy { t, dai, K0, dich, k0, k1, nhip, xong }; satK: 1 là đang ngồi sát thầy satAi, 0 là bàn tròn bình thường
    function theSat(i, g) { const a = tt.doc ? 0 : gocNgoi(i - 2); return { S: g.S, cx: g.cx, cy: g.cy, az: gocChon(i), goc: g.goc, xa: g.xa, py: 1, pf: .1, px: Math.sin(a) * GHE, pz: -Math.cos(a) * GHE }; }
    function chayMay(dt) {
      const m = may; m.t += dt; const u = kep(m.t / m.dai, 0, 1), e = m.nhip(u), D1 = m.dich || D;
      for (const k in D) K[k] = k === 'S' ? m.K0.S * Math.pow(D1.S / m.K0.S, e) : noi(m.K0[k], D1[k], e); satK = noi(m.k0, m.k1, e); if (m.mam0 !== undefined) tt.mam = noi(m.mam0, tt.mamDich, e);
      if (u >= 1) { if (!m.dich) { may = null; satAi = null; } if (m.xong) { const x = m.xong; m.xong = null; x(); } }
    }

    const P = new T.Vector3();
    function datMay(t) {
      const a = K.goc * DO, b = K.az + (giam ? 0 : lia.x * .03 * (1 - satK)), ca = Math.cos(a) * K.xa;
      P.set(Math.sin(K.az) * K.pf + K.px, K.py, Math.cos(K.az) * K.pf + K.pz);
      cam.fov = 2 * Math.atan(H / 2 / (K.S * K.xa)) / DO; cam.aspect = W / H; cam.near = 1; cam.far = 40;
      cam.position.set(P.x + Math.sin(b) * ca, P.y + Math.sin(a) * K.xa + (giam ? 0 : lia.y * -.12 * (1 - satK)), P.z + Math.cos(b) * ca); cam.lookAt(P); cam.setViewOffset(W, H, W / 2 - K.cx, H / 2 - K.cy, W, H);
    }

    /* ---------- mỗi khung hình ---------- */
    const lia = { x: 0, y: 0, dx: 0, dy: 0 }; let t = 0, thap = null, sapThap = false, nenPhong = 1; const uPhong = { value: new T.Color(1, 1, 1) }, uBan = { value: new T.Color(1, 1, 1) }; riengSang(phong, uPhong); riengSang(ban, uBan);
    const lapGiu = (dt, v) => giam ? 1 : 1 - Math.exp(-dt * v);
    function toMau(o, k) { o.uNguoi.value.setRGB(k, k * noi(.86, 1, Math.min(1, k)), k * noi(.80, 1, Math.min(1, k))); const q = noi(k, 1, .30) * kep(k * 5, 0, 1) * (o.ten === 'tu-vi' ? .74 : 1); o.uDo.value.setRGB(q, q, q); }
    function capNhat(dt) {
      t += dt; for (const k in D) K[k] = noi(K[k], D[k], lapGiu(dt, tt.chon === null ? 3 : 2.7));
      if (thap) { thap.t += dt; const k = thap.t / 1.9; if (api.khiThap && (k >= .5 || giam)) { api.khiThap(); api.khiThap = null; }   /* đèn sáng được một nửa rồi mới báo cho trang cất dòng "Đang thắp đèn" */ van = giam ? 1 : mem(k) * (1 + .1 * Math.sin(kep(k, 0, 1) * Math.PI) * Math.sin(k * 26) * (1 - kep(k, 0, 1))); if (k >= 1 || giam) { van = 1; thap.xong(); thap = null; } }
      lia.x = noi(lia.x, lia.dx, lapGiu(dt, 2.4)); lia.y = noi(lia.y, lia.dy, lapGiu(dt, 2.4));
      if (tt.doc) { if (!tt.keo) tt.pha = noi(tt.pha, tt.phaDich, lapGiu(dt, 5)); if (Math.abs(tt.pha - tt.phaDich) < .0008 && !tt.keo) tt.pha = tt.phaDich; }
      if (may) chayMay(dt); if (!may || may.mam0 === undefined) tt.mam = noi(tt.mam, tt.mamDich, lapGiu(dt, tt.doc ? 4.2 : 2.5));
      datCho(); datMam();
      const chinhDien = satK > .4 ? satAi : tt.chon !== null ? tt.chon : tt.ngo, nhip = giam ? 0 : 1 - satK, im = satK;   // im: thầy ngồi yên dần, để khung hình cuối khớp với khung đầu của phòng riêng
      let gx = 0, gz = 0, manh = 0;
      for (const o of ghe) {
        const cd = o.i === chinhDien, u = Math.abs(viTri(o.i));
        o.ngo = noi(o.ngo, cd ? 1 : 0, lapGiu(dt, 5)); o.gan = noi(o.gan, tt.chon === o.i ? 1 : 0, lapGiu(dt, 3)); o.hienTu += dt;
        const nay = o.nhayTu === undefined ? 9 : (o.nhayTu += dt); o.nhay = noi(o.nhay || 0, cd && tt.chon === null ? .55 : 0, lapGiu(dt, 7)); if (nhip && nay < .5) o.nhay = Math.max(o.nhay, Math.sin(nay / .5 * Math.PI));
        if (o.i === 2) o.g.scale.setScalar(tt.doc ? 1 : noi(1.1, 1, Math.max(satK, o.gan)));   // thầy Số ngồi xa nhất mà là môn chính: cho to thêm một chút; lại gần hay sang phòng riêng thì trở về cỡ thật
        // độ sáng riêng của từng người
        let k = 1; if (tt.chon !== null) k = cd ? 1.06 : o.chan > .1 ? .04 : .075; else if (tt.doc) k = noi(1.06, .30, mem(Math.min(u, 1.6) / 1.1)); else if (tt.ngo !== null) k = cd ? 1.16 : tt.ngoNhe ? .60 : .46;
        if (tt.doc && tt.chon === null) k *= 1 - mem((u - 2.05) / .3);
        if (satK > 0) k = noi(k, o.i === satAi ? 1.06 : .045, satK);   // các thầy khác chìm hẳn vào tối
        o.sang = noi(o.sang, k, lapGiu(dt, 5)); toMau(o, o.sang * mem(o.hienTu / .9));
        gx += Math.sin(o.goc) * o.ngo; gz -= Math.cos(o.goc) * o.ngo; manh = Math.max(manh, o.ngo);
        // thở, gật, ngẩng lên nhìn khách
        const f = o.i * 1.7, th = nhip * Math.sin(t * 1.35 + f), th2 = nhip * Math.sin(t * .77 + f * 2), n = o.nut;
        if (o.than) o.than.scale.set(1 + th * .003, 1 + th * .005, 1 + th * .006);
        if (n.dau) { const liec = nhip * Math.sin(Math.floor(t / 5 + o.i * .37) * 91.7 + o.i * 7) * .16; o.yaw = noi(o.yaw, cd ? kep(o.toiKhach, -CO_QUAY[o.ten], CO_QUAY[o.ten]) : kep(o.toiKhach * .25, -.2, .2) + liec, lapGiu(dt, cd ? 4.5 : 1.6)); const g0 = n.dau.userData.goc0; const sat = o.i === satAi ? satK : 0, yaw = o.yaw * (1 - sat); n.dau.rotation.set(g0.x + noi(noi(.13, -.045, o.ngo), -.045, sat) + th * .009, g0.y + yaw, g0.z - yaw * .12 + th2 * .016); }
        if (nhip) for (const [x, f_, r0] of o.dong) f_(x, r0, t + o.i);
        if (o.nhin) { if (o.sao && n.dau) { n.dau.getWorldPosition(mat); o.sao.getWorldPosition(mat2).sub(mat); mat.addScaledVector(mat2, 5); } else mat.set(0, .5, 0); mat.lerp(cam.position, mem(o.ngo)); o.nhin(mat); }   // mắt nhìn đồ nghề giữa bàn (anh Sao thì ngắm ngôi sao trên tay), được ngó tới thì liếc lên khách
        if (n.rau) n.rau.rotation.set(-noi(.05, -.02, o.ngo) + th * .02, 0, th2 * .03);
        if (n.tayPhai) { const g0 = n.tayPhai.userData.goc0; n.tayPhai.rotation.set(g0.x - o.ngo * .07 + th * .010, g0.y + th2 * .010, g0.z); }
        if (n.tayTrai) { const g0 = n.tayTrai.userData.goc0; n.tayTrai.rotation.set(g0.x - o.ngo * .03 + th2 * .010, g0.y, g0.z + th * .008); }
        if (im > 0) { if (n.rau) n.rau.rotation.x *= 1 - im; for (const x of [n.tayPhai, n.tayTrai]) if (x) x.rotation.x = noi(x.rotation.x, x.userData.goc0.x, im); }
      }
      // đèn: hơi đung đưa, ngả về phía người đang được ngó tới; ngồi lại gần thì kéo đèn lên cao cho thoáng
      vien.position.set(Math.sin(K.az + 2.75) * 6, 9, Math.cos(K.az + 2.75) * 6); truoc.position.set(Math.sin(K.az - .3) * 8, 3.2, Math.cos(K.az - .3) * 8);   // viền sáng luôn ở phía sau người, dù máy quay đứng đâu
      const lac = nhip * .006; tt.len = noi(tt.len, tt.chon !== null ? 1 : 0, lapGiu(dt, 2.6)); den.position.y = tt.len * .75 + satK * 1.9; den.rotation.set(Math.sin(t * .7) * lac + (tt.doc ? 0 : -gz * .012), 0, Math.cos(t * .55) * lac + (tt.doc ? 0 : gx * .016));
      const run = !giam ? 1 + Math.sin(t * 9.3) * .006 + Math.sin(t * 3.1) * .012 : 1, e = van * run;
      chinh.target.position.set(gx * .8, .4, -.35 + gz * .5); chinh.intensity = SANG.chinh * e; lap.position.set(gx * .5, 2.7, .35 + gz * .35); lap.intensity = SANG.lap * e * (1 + manh * .12);
      vien.intensity = SANG.vien * noi(.35, 1, van); truoc.intensity = SANG.truoc * e; nenSang.intensity = SANG.nen * noi(.12, 1, van); s.environmentIntensity = SANG.moi * noi(.10, 1, van);
      const toi = tt.chon !== null ? .34 : tt.ngo !== null && !tt.doc ? tt.ngoNhe ? .84 : .66 : 1; nenPhong = noi(nenPhong, noi(toi, .13, satK), lapGiu(dt, 4)); uPhong.value.setScalar(nenPhong); uBan.value.setScalar(noi(.62, 1, nenPhong));
      const l = noi(.16, 1.12, van) * run * noi(1, .55, tt.len); mLua.color.setRGB(l, l * noi(.62, .97, van), l * noi(.35, .92, van)); mTren.color.set('#ffb35e').multiplyScalar(l);
      datMay(t);
    }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }; let truocDo = 0, idKhung = 0, dem = 0, nhipDo = [], tongDo = 0, chinhTu = 0;
    /* Cứ 45 khung lại xem nhịp: trung bình quá 18,4 ms thì hạ độ nét, rồi bóng đổ; hạ hết mà vẫn dưới 7 khung một giây thì báo cho trang về ảnh tĩnh. */
    function tuChinh(n, ms) {
      if (thap || may || n < chinhTu) { nhipDo = []; tongDo = 0; if (thap || may) chinhTu = n + 800; return; }
      nhipDo.push(ms); tongDo += ms; if (nhipDo.length < 45 && (tongDo < 2000 || nhipDo.length < 8)) return;
      const d = nhipDo.sort((x, y) => x - y).slice(0, Math.ceil(nhipDo.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhipDo = []; tongDo = 0; if (a < 18.4 || a > 600) return;
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); if (chinh.shadow.map) chinh.shadow.map.dispose(); chinh.shadow.map = null; }
      else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(); }
      else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    function ve(n) {
      idKhung = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return;
      const dt = Math.min(.05, (n - truocDo) / 1000 || .016); if (thap && truocDo) thap.t += Math.max(0, Math.min(.25, (n - truocDo) / 1000) - dt);   // đèn sáng theo giờ thật: máy khựng vài khung đầu thì đèn vẫn lên đúng lúc
      if (truocDo && !giam) { api.nhip.push(n - truocDo); if (api.nhip.length > 240) api.nhip.shift(); tuChinh(n, n - truocDo); if (!dang.san) return; } truocDo = n;
      capNhat(dt); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = (dem++ & 1) === 0 || giam || !!thap; r.render(s, cam);
      if (!giam) idKhung = requestAnimationFrame(ve);
    }
    function chay() { if (!idKhung && dang.san) { truocDo = 0; idKhung = requestAnimationFrame(ve); } }
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; if (api.khiMat) api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); chay(); if (api.khiLai) api.khiLai(); });

    /* ---------- chỉ vào ai ---------- */
    const tia = new T.Raycaster(), diem = new T.Vector2(), cau = new T.Sphere(), dau_ = new T.Vector3();
    function taiDiem(x, y) {
      diem.set(x / W * 2 - 1, 1 - y / H * 2); tia.setFromCamera(diem, cam); let tot = null, ganNhat = 1e9;
      for (const o of ghe) {
        const p = o.g.position, L = [[p.x, 1.66, p.z, .56], [p.x, .85, p.z, .72], [p.x + Math.sin(o.quay) * .3, .32, p.z + Math.cos(o.quay) * .3, .95]]; o.dv.getWorldPosition(dau_); L.push([dau_.x, dau_.y + .14, dau_.z, .42]);
        for (const [a, b, c, d] of L) { cau.center.set(a, b, c); cau.radius = d; const q = tia.ray.intersectSphere(cau, dau_); if (q) { const kc = q.distanceTo(cam.position); if (kc < ganNhat) { ganNhat = kc; tot = o.i; } } }
      }
      return tot;
    }

    /* Vẽ thử một lần mọi thứ, kể cả thứ đang nằm ngoài khung: hình và tranh lên card đồ hoạ hết từ lúc đèn còn tối, lần chọn thầy đầu tiên khỏi khựng. */
    function veThu() { const L = []; s.traverse(x => { if (x.frustumCulled) { L.push(x); x.frustumCulled = false; } }); r.shadowMap.needsUpdate = true; r.render(s, cam); for (const x of L) x.frustumCulled = true; }

    const api = {
      TEN, K, D, tt, ghe, renderer: r, scene: s, camera: cam, nhip: [], SANG, den, chinh, lap, vien, truoc, nenSang,
      khung(v) { const doiCo = v.W !== W || v.H !== H || lanDau, doiKieu = v.doc !== tt.doc; vung = v; W = v.W; H = v.H; tt.doc = !!v.doc; if (doiCo) kichThuoc(); if (doiKieu) { if (tt.doc) { tt.pha = tt.phaDich = tt.chon !== null ? tt.chon : tt.ngo !== null ? tt.ngo : 2; tt.mamDich = mamTruoc(((Math.round(tt.phaDich) % 5) + 5) % 5, 0); } else tt.mamDich = tt.chon === null ? tt.mam + vongNgan(-tt.mam) : mamTruoc(tt.chon, gocChon(tt.chon)); } tinhKhung(); if (doiCo || lanDau) { Object.assign(K, D); lanDau = false; } chay(); },
      /** Người thật vào chỗ. Trả về false nếu tệp chưa có. */
      themNguoi(ten) { const N = (window.NGUOI || {})[ten + '-nhe'] || (window.NGUOI || {})[ten], i = TEN.indexOf(ten); if (!N || i < 0 || ghe[i].than) return false; let doDung = null; const nguoi = N.tao(T); try { doDung = N.doNghe && N.doNghe(T); } catch (e) { console.warn('Đồ nghề của', ten, 'lỗi:', e); } gan(i, nguoi, doDung); return true; },
      themNom(ten) { const i = TEN.indexOf(ten); if (!ghe[i].than) gan(i, nom(i), null); },
      /** Vặn đèn lên. Chờ ảnh giải nén và chương trình tô màu biên dịch xong rồi mới bắt đầu, để khỏi khựng giữa chừng. */
      async sanSang() { await Promise.all(cho); capNhat(.001); if (r.compileAsync) await r.compileAsync(s, cam); dang.san = true; chay(); },
      async thapDen() { sapThap = true; if (r.compileAsync) await r.compileAsync(s, cam).catch(() => {}); for (const o of ghe) o.hienTu = 9; if (dang.mat || !dang.san) { if (api.khiThap) api.khiThap(); return; } veThu(); return new Promise(ok => { thap = { t: 0, xong: ok }; chay(); }); },
      veLaiDen() { veDen(); chay(); },
      re(i, nhe = false) { if (tt.ngo === i && tt.ngoNhe === nhe) return; const moi = tt.ngo !== i; tt.ngo = i; tt.ngoNhe = nhe; if (moi && i !== null && tt.chon === null) ghe[i].nhayTu = 0; chay(); },
      chon(i) { if (tt.chon === i) return; tt.chon = i; if (i !== null) { if (tt.doc) api.xoay(i); else tt.mamDich = mamTruoc(i, gocChon(i)); } else if (!tt.doc) tt.mamDich = tt.mam + vongNgan(-tt.mam); tinhKhung(); chay(); },
      /** Màn dọc: xoay cả bàn để thầy i ngồi chính giữa, mâm đưa đồ nghề của thầy ấy ra trước. */
      xoay(i, ngay) { const c = tt.phaDich; let u = i - c; u -= 5 * Math.round(u / 5); tt.phaDich = c + u; tt.mamDich = mamTruoc(i, 0); ghe[i].nhayTu = -.35; if (ngay) { tt.pha = tt.phaDich; tt.mam = tt.mamDich; } chay(); },
      /** Màn dọc: kéo ngón tay. dp tính bằng số chỗ ngồi, null là buông tay. */
      keo(dp) { if (dp === null) { tt.keo = false; chay(); return; } tt.keo = true; tt.pha = tt.phaDich + kep(dp, -1.2, 1.2); chay(); },
      nhinTheo(x, y) { lia.dx = kep(x, -1, 1); lia.dy = kep(y, -1, 1); },
      nhayToi() { Object.assign(K, D); tt.pha = tt.phaDich; tt.mam = tt.mamDich; for (const o of ghe) o.sang = -1; tt.len = tt.chon !== null ? 1 : 0; const g = giam; giam = true; capNhat(.001); giam = g; chay(); },
      taiDiem,
      /** Một cú máy tiến sát thầy i, tới tư thế g = ChuyenCanh.tuTheGan(). Promise xong khi máy đã dừng; cảnh giữ nguyên tư thế ấy cho tới khi gọi luiRa. */
      tienSat(i, g, dai = .92) { if (thap) thap.t = Math.max(thap.t, 1.4); if (tt.doc && tt.chon === null) api.xoay(i); satAi = i; return new Promise(xong => { may = { t: 0, dai, K0: { ...K }, dich: theSat(i, g), k0: satK, k1: 1, nhip: nhipVao, xong }; dang.hien = true; chay(); }); },
      /** Vào thẳng tư thế sát thầy i, đèn đã sáng: dùng khi từ phòng riêng trở về. */
      datSat(i, g) { van = 1; thap = null; for (const o of ghe) o.hienTu = 9; if (tt.doc) api.xoay(i, true); else tt.mam = tt.mamDich = mamTruoc(i, gocChon(i)); const dich = theSat(i, g); satAi = i; satK = 1; may = { t: 1, dai: 1, K0: dich, dich, k0: 1, k1: 1, nhip: x => x, xong: null }; const cu = giam; giam = true; tt.len = 1; capNhat(.001); capNhat(.001); giam = cu; veThu(); },
      /** Lùi ra khỏi thầy: về cả bàn, hoặc về chỗ đang chọn nếu trang đã gọi chon(i). */
      luiRa(dai = 1.35) { if (satAi === null) return Promise.resolve(); dang.hien = true; if (tt.chon === null && !tt.doc) tt.mamDich = tt.mam + vongNgan(-tt.mam); tinhKhung(); return new Promise(xong => { may = { t: 0, dai, K0: { ...K }, dich: null, k0: satK, k1: 0, mam0: tt.mam, nhip: mem, xong }; chay(); }); },
      /** Vẽ một khung ngay bây giờ rồi nghỉ, để chụp và để nhường máy cho trang sau. */
      khungCuoi() { capNhat(.001); r.shadowMap.needsUpdate = true; r.render(s, cam); dang.hien = false; return canvas; },
      /** Cho ChuyenCanh cắt đúng dáng người. */
      dangNguoi(i) { return { renderer: r, scene: s, camera: cam, vat: [ghe[i].g] }; },
      /** Chỗ của đầu thầy i trên khung, để trang tránh đè chữ lên mặt. */
      choDau(i) { const p = ghe[i].g.position; dau_.set(p.x, 1.65, p.z).project(cam); return { x: (dau_.x + 1) / 2 * W, y: (1 - dau_.y) / 2 * H, r: .5 * K.S }; },
      hien(b) { dang.hien = b; if (b) chay(); },
      veNgay() { capNhat(.016); r.shadowMap.needsUpdate = true; r.render(s, cam); },
      thoi() { dang.san = false; cancelAnimationFrame(idKhung); idKhung = 0; r.dispose(); },
    };
    /* Trang được hỏi trước khi vặn đèn (sự kiện 'thap-den' trên canvas): từ phòng riêng trở về thì đèn sáng sẵn, trang chặn lại và tự lo bằng datSat, luiRa. */
    const thapThuong = api.thapDen; api.thapDen = () => { const e = new CustomEvent('thap-den', { cancelable: true, detail: {} }); return canvas.dispatchEvent(e) ? thapThuong() : e.detail.xong; };
    return api;
  };
})();
