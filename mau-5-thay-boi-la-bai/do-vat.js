/* Đồ vật trong cảnh: bình phong, trăng vỏ trứng, sập khảm, chiếu cói, đèn dầu, đĩa xu, ống thẻ, lư hương, cuộn giấy, bộ bài, chữ số.
   Mỗi hàm trả về một THREE.Group đặt gốc ở đáy vật. Đơn vị: thầy cao khoảng 2,1. */
(function () {
  'use strict';
  const T = window.THREE;
  const mau = h => new T.Color(h);
  const V2 = (x, y) => new T.Vector2(x, y);

  /* ---------- chất liệu ---------- */
  const MAU = { son: '#b81f16', sonToi: '#6d120c', then: '#1b0b07', ngoc: '#1f9d78', trung: '#efe2c8', dong: '#c98f3c' };
  function taoChatLieu() {
    const L = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .42, clearcoat: 1, clearcoatRoughness: .12 }, o));
    return {
      then: L(MAU.then, { roughness: .35 }),
      son: L('#a01810', { roughness: .4 }),
      sonToi: L(MAU.sonToi),
      ngoc: L('#12805f', { roughness: .3, clearcoatRoughness: .08 }),
      trung: L('#e4dfc8', { roughness: .5 }),
      sonSo: L('#b3170e', { roughness: .36 }),
      dong: new T.MeshStandardMaterial({ color: '#e0a548', metalness: 1, roughness: .3 }),
      vang: L('#e6a94a', { metalness: .35, roughness: .38, clearcoat: .7 }),
      dongCu: new T.MeshStandardMaterial({ color: '#a86e2c', metalness: 1, roughness: .42 }),
      guoc: new T.MeshStandardMaterial({ color: '#d29a55', roughness: .45 }),
      tre: new T.MeshStandardMaterial({ color: '#c99a55', roughness: .62 }),
      giay: new T.MeshStandardMaterial({ color: '#e6d3ac', roughness: .92, side: T.DoubleSide }),
      tro: new T.MeshStandardMaterial({ color: '#b3a79a', roughness: 1 }),
      kinhDen: new T.MeshPhysicalMaterial({ color: '#ffe9cf', transparent: true, opacity: .16, roughness: .04, clearcoat: 1, side: T.DoubleSide, depthWrite: false }),
    };
  }

  /* ---------- công cụ dựng hình ---------- */
  const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
  const tien = (P, m, n = 56) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
  const hop = (w, h, d, r, m) => luoi(new T.RoundedBoxGeometry(w, h, d, 3, r), m);
  function dat(o, x, y, z, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; return o; }

  // vệt tối chỗ vật chạm mặt chiếu
  let anhBongCham = null;
  function bongCham(rx, rz, dam = .75) {
    if (!anhBongCham) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(255,255,255,${a})`));
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhBongCham = new T.CanvasTexture(c);
    }
    const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: '#160502', alphaMap: anhBongCham, transparent: true, opacity: dam, depthWrite: false}));
    m.renderOrder = 1; return m;
  }

  /* ---------- chữ số khối ---------- */
  const khoSo = {};
  function hinhSo(c, sau = .17) {
    if (khoSo[c]) return khoSo[c];
    const g = window.SO_KHAC[c], k = 1 / 800, ds = g.vien.map(v => { const p = []; for (let i = 0; i < v.length; i += 2) p.push(V2((v[i] - g.rong / 2) * k, (400 - v[i + 1]) * k)); return p; });
    const s = new T.Shape(ds[0]); s.holes = ds.slice(1).map(p => new T.Path(p));
    const e = new T.ExtrudeGeometry(s, { depth: sau, bevelEnabled: true, bevelThickness: .03, bevelSize: .022, bevelOffset: -.022, bevelSegments: 4, curveSegments: 1 });
    e.translate(0, 0, -sau / 2); e.computeVertexNormals();
    // làm mượt pháp tuyến thành bên, giữ mặt trước phẳng
    return khoSo[c] = { hinh: muotCanh(e), rong: g.rong * k };
  }
  function muotCanh(g) {
    const p = g.attributes.position, n = g.attributes.normal, kho = new Map(), key = i => (Math.round(p.getX(i) * 1e4 + 2e4) * 4e4 + Math.round(p.getY(i) * 1e4 + 2e4)) * 4e4 + Math.round(p.getZ(i) * 1e4 + 2e4);
    const phang = i => Math.abs(n.getZ(i)) > .985;
    for (let i = 0; i < p.count; i++) { if (phang(i)) continue; const k = key(i), v = kho.get(k) || new T.Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); kho.set(k, v); }
    for (const v of kho.values()) v.normalize();
    for (let i = 0; i < p.count; i++) { if (phang(i)) continue; const v = kho.get(key(i)); n.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }
  function chuSo(c, mat, canh) {
    const h = hinhSo(c), x = luoi(h.hinh, [mat, canh]); x.userData.rong = h.rong; return x;
  }

  /* ---------- sập khảm ---------- */
  function hoaKhac(r, canh = 4) { // bông bốn cánh khảm vỏ trứng
    const s = new T.Shape();
    for (let i = 0; i <= canh * 24; i++) { const a = i / (canh * 24) * Math.PI * 2, k = r * (.52 + .48 * Math.abs(Math.cos(a * canh / 2))); i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(k, 0); }
    return s;
  }
  function duongXoan(cx, cy, r, vong, chieu, goc) { // dải xoắn chạm nổi
    const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = goc + chieu * t * vong * Math.PI * 2, k = r * (1 - t * .86); P.push(new T.Vector3(cx + Math.cos(a) * k, cy + Math.sin(a) * k, 0)); }
    return new T.CatmullRomCurve3(P);
  }
  function sap(cl) {
    const g = new T.Group(), W = 4.5, S = 2.95, z1 = S / 2;
    const mat = hop(W, .13, S, .045, cl.then); mat.position.y = -.065; g.add(mat);
    const chi = hop(W - .1, .035, S - .1, .015, cl.dongCu); chi.position.y = -.148; g.add(chi);
    const eo = luoi(new T.BoxGeometry(W - .22, .15, S - .22), cl.son); eo.position.y = -.235; g.add(eo);
    // hoa vỏ trứng dọc eo sập
    const hoa = new T.ExtrudeGeometry(hoaKhac(.05), { depth: .006, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
    const thoi = new T.ExtrudeGeometry(new T.Shape([V2(-.075, 0), V2(0, .018), V2(.075, 0), V2(0, -.018)]), { depth: .005, bevelEnabled: false });
    const n = 15, h = new T.InstancedMesh(hoa, cl.trung, n), d = new T.InstancedMesh(thoi, cl.dongCu, n - 1), M = new T.Matrix4();
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .285; h.setMatrixAt(i, M.makeTranslation(x, -.235, z1 - .11)); if (i < n - 1) d.setMatrixAt(i, M.makeTranslation(x + .1425, -.235, z1 - .11)); }
    h.receiveShadow = d.receiveShadow = true; g.add(h, d);
    const gan = hop(W - .06, .05, S - .06, .02, cl.then); gan.position.y = -.335; g.add(gan);
    // diềm chạm: mép dưới lượn sóng, hai đầu bè ra thành chân quỳ
    const s = new T.Shape(), w = W / 2 - .02, y0 = -.36;
    s.moveTo(-w, y0); s.lineTo(w, y0);
    s.bezierCurveTo(w + .05, y0 - .2, w - .02, y0 - .34, w - .1, y0 - .52); s.lineTo(w - .36, y0 - .52);
    s.bezierCurveTo(w - .4, y0 - .4, w - .3, y0 - .3, w - .52, y0 - .24);
    s.bezierCurveTo(w - .78, y0 - .17, w - .84, y0 - .3, w - 1.05, y0 - .27);
    s.bezierCurveTo(w - 1.4, y0 - .22, .7, y0 - .16, .42, y0 - .24);
    s.bezierCurveTo(.25, y0 - .29, .12, y0 - .36, 0, y0 - .36);
    s.bezierCurveTo(-.12, y0 - .36, -.25, y0 - .29, -.42, y0 - .24);
    s.bezierCurveTo(-.7, y0 - .16, -w + 1.4, y0 - .22, -w + 1.05, y0 - .27);
    s.bezierCurveTo(-w + .84, y0 - .3, -w + .78, y0 - .17, -w + .52, y0 - .24);
    s.bezierCurveTo(-w + .3, y0 - .3, -w + .4, y0 - .4, -w + .36, y0 - .52); s.lineTo(-w + .1, y0 - .52);
    s.bezierCurveTo(-w + .02, y0 - .34, -w - .05, y0 - .2, -w, y0);
    const diem = luoi(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 3, curveSegments: 18 }), cl.son);
    diem.position.z = z1 - .16; g.add(diem);
    // vân mây chạm nổi hai bên chân
    for (const b of [-1, 1]) {
      const X = [[w - .3, y0 - .13, .1, 1.5, -1, Math.PI * .9, .016], [w - .62, y0 - .1, .072, 1.4, 1, 0, .013], [w - .95, y0 - .12, .085, 1.5, -1, Math.PI, .014], [w - 1.32, y0 - .09, .06, 1.3, 1, 0, .012]];
      for (const [x, y, r, v, c, a, day] of X) {
        const o = luoi(new T.TubeGeometry(duongXoan(b * x, y, r, v, c * b, b > 0 ? a : Math.PI - a), 60, day, 6), cl.dongCu, false); o.position.z = z1 - .04; o.scale.z = .7; g.add(o);
      }
    }
    return g;
  }

  /* ---------- chiếu cói ---------- */
  function chieu() {
    const w = 1024, h = 704, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = w; c.height = b.height = h;
    const x = c.getContext('2d'), y = b.getContext('2d');
    x.fillStyle = '#b98d4a'; x.fillRect(0, 0, w, h); y.fillStyle = '#808080'; y.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // sợi cói chạy ngang, mỗi sợi đậm nhạt khác nhau
    for (let i = 0; i < h; i += 4) { const k = r(); x.fillStyle = `rgba(${k > .5 ? '236,198,128' : '96,60,24'},${.08 + r() * .22})`; x.fillRect(0, i, w, 4); }
    const dai = (a, e, m) => { x.fillStyle = m; x.fillRect(a, 0, e, h); x.fillRect(w - a - e, 0, e, h); };
    x.globalAlpha = .86; dai(38, 58, '#8e1d12'); dai(104, 9, '#26604a'); dai(20, 9, '#26604a');
    // hoa thoi dệt trong dải đỏ
    x.fillStyle = '#d9b06a'; for (let i = 32; i < h; i += 64) for (const X of [67, w - 67]) { x.beginPath(); x.moveTo(X - 17, i); x.lineTo(X, i - 21); x.lineTo(X + 17, i); x.lineTo(X, i + 21); x.fill(); x.fillStyle = '#8e1d12'; x.fillRect(X - 5, i - 6, 10, 12); x.fillStyle = '#d9b06a'; }
    x.globalAlpha = 1;
    // sợi dọc bắt chéo tạo mặt dệt
    for (let i = 0; i < h; i += 4) for (let j = (i / 4) % 2 * 8; j < w; j += 16) { x.fillStyle = 'rgba(50,22,6,.26)'; x.fillRect(j, i, 3, 4); y.fillStyle = '#404040'; y.fillRect(j, i, 4, 4); y.fillStyle = '#a8a8a8'; y.fillRect(j + 6, i + 1, 8, 2); }
    for (let i = 0; i < h; i += 4) { x.fillStyle = 'rgba(40,18,6,.25)'; x.fillRect(0, i, w, 1); y.fillStyle = 'rgba(0,0,0,.6)'; y.fillRect(0, i, w, 1); }
    const A = new T.CanvasTexture(c), B = new T.CanvasTexture(b); A.colorSpace = T.SRGBColorSpace; A.anisotropy = B.anisotropy = 8;
    const m = new T.MeshStandardMaterial({ map: A, bumpMap: B, bumpScale: 1.6, roughness: .78 });
    const o = luoi(new T.RoundedBoxGeometry(3.7, .022, 2.55, 2, .008), m, false); o.position.y = -.004;
    const g = new T.Group(); g.add(o); return g;
  }

  /* ---------- đèn dầu trên tráp sơn ---------- */
  function denDau(cl) {
    const g = new T.Group();
    const trap = new T.Group(); g.add(trap);
    trap.add(dat(hop(.56, .3, .42, .03, cl.son), 0, .18, 0), dat(hop(.6, .045, .46, .02, cl.then), 0, .35, 0), dat(hop(.6, .04, .46, .02, cl.then), 0, .02, 0));
    const khoa = tien([[0, 0], [.045, 0], [.05, .008], [.03, .014], [0, .016]], cl.dong, 24); khoa.rotation.x = Math.PI / 2; khoa.position.set(0, .24, .211); trap.add(khoa);
    const d = new T.Group(); d.position.y = .372; g.add(d);
    d.add(tien([[0, 0], [.15, 0], [.155, .012], [.13, .028], [.06, .045], [.04, .075], [.05, .1], [.075, .115]], cl.dong));
    d.add(tien([[.06, .112], [.115, .135], [.135, .175], [.125, .215], [.085, .245], [.05, .255]], cl.ngoc));
    d.add(tien([[.05, .25], [.062, .256], [.062, .275], [.078, .283], [.08, .3], [.05, .306], [.02, .31]], cl.dong));
    const nac = tien([[0, 0], [.018, 0], [.02, .01], [0, .014]], cl.dong, 16); nac.rotation.z = -Math.PI / 2; nac.position.set(.062, .268, 0); d.add(nac);
    const ong = tien([[.055, .3], [.07, .33], [.092, .385], [.088, .44], [.062, .5], [.047, .56], [.043, .7], [.046, .72]], cl.kinhDen, 40); ong.castShadow = false; ong.renderOrder = 5; d.add(ong);
    // ngọn lửa: khối giọt nước, lõi sáng viền cam
    const lua = new T.Mesh(new T.LatheGeometry([[0, 0], [.018, .006], [.029, .03], [.028, .055], [.017, .09], [.006, .118], [0, .13]].map(p => V2(p[0], p[1])), 20),
      new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
        vertexShader: 'uniform float t;varying float h;varying vec3 n;varying vec3 v;void main(){vec3 p=position;h=p.y/.13;p.x+=sin(t*7.+h*3.)*.006*h*h;p.z+=cos(t*5.3+h*2.)*.004*h*h;p.y*=1.+.07*sin(t*9.);vec4 m=modelViewMatrix*vec4(p,1.);v=normalize(-m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
        fragmentShader: 'varying float h;varying vec3 n;varying vec3 v;void main(){float k=clamp(dot(n,v),0.,1.);vec3 c=mix(vec3(1.,.42,.08),vec3(1.,.93,.66),smoothstep(.15,.8,k));c=mix(vec3(.35,.4,.9),c,smoothstep(0.,.22,h));gl_FragColor=vec4(c*1.25,smoothstep(0.,.35,k)*(.55+.45*smoothstep(0.,.2,h)));}' }));
    lua.position.y = .335; d.add(lua);
    d.add(dat(luoi(new T.BoxGeometry(.03, .03, .008), cl.tro, false), 0, .32, 0));
    // quầng sáng giả bloom, chỉ quanh ngọn lửa
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 'rgba(255,214,140,.95)'], [.1, 'rgba(255,176,86,.55)'], [.3, 'rgba(255,120,44,.2)'], [.6, 'rgba(255,80,24,.06)'], [1, 'rgba(255,60,10,0)']].forEach(a => gr.addColorStop(a[0], a[1])); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const A = new T.CanvasTexture(c); A.colorSpace = T.SRGBColorSpace;
    const quang = new T.Sprite(new T.SpriteMaterial({ map: A, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .9 })); quang.scale.setScalar(1.15); quang.position.y = .39; quang.renderOrder = 6; d.add(quang);
    // thân đèn không đổ bóng: bóng của nó rơi đúng gối thầy, cắt ngang vạt áo thành mảng nâu
    d.traverse(o => { o.castShadow = false; }); g.add(dat(bongCham(.21, .17, .8), 0, .3735, .015));
    g.userData = { lua, quang, caoLua: .372 + .39 };
    return g;
  }

  /* ---------- đồng xu lỗ vuông và đĩa đồng ---------- */
  function hinhXu(r = .085) {
    const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); const a = r * .26, l = new T.Path([V2(-a, -a), V2(-a, a), V2(a, a), V2(a, -a)]); s.holes = [l];
    const than = new T.ExtrudeGeometry(s, { depth: .009, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 28 }); than.translate(0, 0, -.0045);
    const ds = [than];
    for (const z of [-1, 1]) { // gờ ngoài, gờ lỗ và bốn nét chữ nổi
      const vanh = new T.TorusGeometry(r * .93, r * .062, 6, 36); vanh.translate(0, 0, z * .0065); ds.push(vanh.toNonIndexed());
      for (let i = 0; i < 4; i++) {
        const b = new T.BoxGeometry(a * 2.5, r * .08, .006); b.translate(0, a * 1.15, z * .0075); b.rotateZ(i * Math.PI / 2); ds.push(b.toNonIndexed());
        for (const [w, h, x, y] of [[.3, .06, 0, .7], [.06, .26, 0, .62], [.22, .055, 0, .52]]) { const k = new T.BoxGeometry(r * w, r * h, .004); k.translate(r * x, r * y, z * .0075); k.rotateZ(i * Math.PI / 2); ds.push(k.toNonIndexed()); }
      }
    }
    const g = T.BufferGeometryUtils.mergeGeometries(ds.map(d => { d.deleteAttribute('uv'); return d; })); g.rotateX(-Math.PI / 2); return g;
  }
  function diaXu(cl) {
    const g = new T.Group();
    // đôn thấp ba tầng
    g.add(tien([[0, 0], [.2, 0], [.215, .015], [.19, .03], [.15, .05], [.15, .07], [.2, .09], [.235, .1], [.24, .115], [0, .118]], cl.then, 48));
    const dia = tien([[0, .118], [.21, .12], [.26, .128], [.32, .155], [.365, .172], [.372, .18], [.362, .186], [.315, .17], [.26, .146], [.21, .138], [0, .134]], cl.dong, 72); g.add(dia);
    const h = hinhXu(), xu = [];
    // vị trí nghỉ của từng đồng: x, cao, z, nghiêng x, xoay y, nghiêng z
    [[-.12, .146, .04, 0, .3, 0], [.07, .146, .1, 0, 1.1, 0], [.1, .146, -.07, 0, .7, 0], [-.05, .146, -.12, 0, .1, 0], [-.02, .163, .02, .1, .5, -.06], [.17, .165, .02, -.08, 1.4, .16], [-.16, .163, -.06, .12, .9, .1], [.03, .184, -.03, -.14, .2, .1], [-.09, .17, .13, .2, .6, .02]]
      .forEach((p, i) => { const x = luoi(h, i % 3 === 1 ? cl.dong : cl.dongCu); x.position.set(p[0], p[1], p[2]); x.rotation.set(p[3], p[4], p[5], 'YXZ'); x.userData.nghi = { p: x.position.clone(), q: x.quaternion.clone() }; g.add(x); xu.push(x); });
    g.userData = { xu }; return g;
  }

  /* ---------- ống thẻ ---------- */
  function ongThe(cl) {
    const g = new T.Group();
    g.add(tien([[0, 0], [.15, 0], [.158, .012], [.158, .035], [.146, .05]], cl.dong, 40));
    g.add(tien([[.146, .045], [.15, .06], [.143, .2], [.15, .38], [.156, .4], [.156, .43], [.142, .432], [.135, .4], [.13, .1], [0, .08]], cl.son, 48));
    g.add(tien([[.147, .372], [.162, .378], [.162, .396], [.15, .402]], cl.dong, 40));
    // ô tròn vỏ trứng khảm mặt trước
    const o = luoi(new T.ExtrudeGeometry(hoaKhac(.062, 5), { depth: .012, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }), cl.trung); o.position.set(0, .215, .134); g.add(o);
    const s = new T.Shape(); s.moveTo(-.016, 0); s.lineTo(.016, 0); s.lineTo(.021, .5); s.absarc(0, .5, .021, 0, Math.PI); s.lineTo(-.016, 0);
    const h = new T.ExtrudeGeometry(s, { depth: .007, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 10 });
    const d = new T.Shape(); d.moveTo(-.0215, .435); d.lineTo(.0215, .435); d.lineTo(.022, .5); d.absarc(0, .5, .022, 0, Math.PI); d.lineTo(-.0215, .435);
    const dau = new T.ExtrudeGeometry(d, { depth: .0105, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 10 }); dau.translate(0, 0, -.0018);
    const n = 17, A = new T.InstancedMesh(h, cl.tre, n), B = new T.InstancedMesh(dau, cl.son, n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
    let r = 3; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const a = i * 2.4, k = .1 * Math.sqrt((i + .5) / n); E.set(Math.sin(a) * k * 2.6, rd() * 1.2 - .6 + a * .1, -Math.cos(a) * k * 2.6, 'ZXY'); Q.setFromEuler(E); M.compose(new T.Vector3(Math.cos(a) * k, .1 + rd() * .09, Math.sin(a) * k), Q, new T.Vector3(1, 1, 1)); A.setMatrixAt(i, M); B.setMatrixAt(i, M); }
    A.castShadow = B.castShadow = A.receiveShadow = B.receiveShadow = true; g.add(A, B); return g;
  }

  /* ---------- lư hương và khói ---------- */
  function luHuong(cl) {
    const g = new T.Group();
    g.add(tien([[0, .07], [.1, .075], [.15, .11], [.165, .16], [.15, .21], [.125, .235], [.13, .25], [.16, .262], [.16, .275], [.125, .275], [.115, .25], [0, .245]], cl.dongCu, 48));
    g.add(dat(luoi(new T.SphereGeometry(.112, 24, 10, 0, 7, 0, 1.2).scale(1, .22, 1), cl.tro), 0, .243, 0));
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, c = tien([[0, 0], [.022, 0], [.026, .01], [.017, .03], [.026, .07], [.038, .1], [0, .11]], cl.dongCu, 14); c.position.set(Math.cos(a) * .1, 0, Math.sin(a) * .1); g.add(c); }
    for (const b of [-1, 1]) { const t = luoi(new T.TorusGeometry(.045, .011, 8, 22, Math.PI * 1.25), cl.dongCu); t.position.set(b * .165, .27, 0); t.rotation.z = b > 0 ? -.95 : .95 + Math.PI * .75; g.add(t); }
    const dau = [];
    [[0, 0, .02], [.03, .02, -.1], [-.03, .015, .13]].forEach(([x, z, n]) => {
      const q = luoi(new T.CylinderGeometry(.0045, .0045, .32, 6), cl.sonToi); q.position.set(x - Math.sin(n) * .16, .24 + .15, z); q.rotation.z = n; g.add(q);
      const d = new T.Mesh(new T.SphereGeometry(.008, 8, 6), new T.MeshBasicMaterial({ color: '#ff7a33' })); d.position.set(x - Math.sin(n) * .32, .24 + .31, z); g.add(d); dau.push(d.position);
    });
    // khói: một dải mảnh luôn quay mặt về máy quay
    const n = 48, p = new T.PlaneGeometry(1, 1, 1, n);
    const khoi = new T.Mesh(p, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, cao: { value: 1.75 }, manh: { value: 1 } },
      vertexShader: 'uniform float t,cao;varying vec2 u;void main(){u=uv;float h=uv.y;float x=sin(h*5.2-t*.9)*.085*h+sin(h*11.-t*1.7+1.)*.03*h*h+h*h*.12;vec4 m=modelViewMatrix*vec4(x,h*cao,sin(h*4.-t*.6)*.05*h,1.);m.x+=(uv.x-.5)*(.014+.12*h*h);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform float t,manh;varying vec2 u;void main(){float d=abs(u.x-.5)*2.;float s=sin(u.y*9.-t*1.3)*.32;float a=smoothstep(1.,.1,abs(d-abs(s)*.6))*(1.-d*d);a*=smoothstep(0.,.03,u.y)*pow(1.-u.y,1.35);gl_FragColor=vec4(vec3(.98,.9,.8),a*.4*manh);}' }));
    khoi.position.set(dau[0].x, dau[0].y, dau[0].z); khoi.frustumCulled = false; khoi.renderOrder = 7; g.add(khoi);
    g.userData = { khoi }; return g;
  }

  /* ---------- cuộn giấy trải một đoạn, vẽ ô vuông chín số ---------- */
  function cuonGiay(cl) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d');
    x.fillStyle = '#e8d6b0'; x.fillRect(0, 0, 512, 384);
    let r = 5; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${rd() > .5 ? '120,80,30' : '255,246,220'},${.05 + rd() * .14})`; x.beginPath(); const a = rd() * 512, b = rd() * 384; x.moveTo(a, b); x.quadraticCurveTo(a + rd() * 26, b + rd() * 26 - 13, a + rd() * 44 - 10, b + rd() * 30 - 15); x.stroke(); }
    x.strokeStyle = '#3a1408'; x.lineWidth = 5; x.lineCap = 'round';
    x.strokeRect(150, 42, 300, 300); for (const k of [142, 242]) { x.beginPath(); x.moveTo(150, k); x.lineTo(450, k); x.moveTo(k + 108, 42); x.lineTo(k + 108, 342); x.stroke(); }
    // mực viết chín số theo đúng ngăn của biểu đồ ngày sinh
    x.fillStyle = '#3a1408';
    window.ThanSo.O_BIEU_DO.forEach((n, i) => { const g = window.SO_KHAC[n], k = .082, X = 150 + (i % 3) * 100 + 50 - g.rong * k / 2, Y = 42 + Math.floor(i / 3) * 100 + 17; x.beginPath(); for (const v of g.vien) { for (let j = 0; j < v.length; j += 2) x[j ? 'lineTo' : 'moveTo'](X + v[j] * k, Y + v[j + 1] * k); x.closePath(); } x.fill('evenodd'); });
    x.fillStyle = '#b3201a'; x.fillRect(66, 262, 54, 54); x.strokeStyle = '#f0dcb8'; x.lineWidth = 4; x.strokeRect(76, 272, 34, 34); x.beginPath(); x.moveTo(93, 272); x.lineTo(93, 306); x.stroke();
    const A = new T.CanvasTexture(c); A.colorSpace = T.SRGBColorSpace; A.anisotropy = 8;
    const giay = cl.giay.clone(); giay.color.set('#ffffff'); giay.map = A;
    // mặt cắt: phẳng rồi cuộn xoắn vào ở mỗi đầu
    const W = .92, D = .66, P = [], N = 70, R = .045;
    const phang = W / 2;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 4.4, k = R * (1 - .45 * i / N); P.push([-phang - Math.sin(a) * k, R - Math.cos(a) * k + .004]); }
    P.reverse(); for (let i = 1; i < 12; i++) P.push([-phang + W * i / 12, .004 + .004 * Math.sin(i * 1.3)]);
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 3.2, k = R * .8 * (1 - .4 * i / N); P.push([phang + Math.sin(a) * k, R * .8 - Math.cos(a) * k + .004]); }
    const g = new T.BufferGeometry(), v = [], u = [], idx = [];
    P.forEach((p, i) => { const s = T.MathUtils.clamp((p[0] + phang) / W, 0, 1), t = i > N && i < N + 12 ? s : (i <= N ? .01 : .99); v.push(p[0], p[1], -D / 2, p[0], p[1], D / 2); u.push(t, 1, t, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeVertexNormals();
    const o = new T.Group(); o.add(luoi(g, giay));
    // trục gỗ hai đầu
    for (const z of [-1, 1]) { const t = tien([[0, 0], [.016, 0], [.016, .02], [.024, .028], [.024, .045], [.012, .055], [0, .056]], cl.then, 16); t.rotation.x = z * Math.PI / 2; t.position.set(-phang, R + .004, z * D / 2 - z * .005); o.add(t); }
    return o;
  }

  /* ---------- chén trà ---------- */
  function chenTra(cl) {
    const g = new T.Group();
    g.add(tien([[0, 0], [.1, .003], [.135, .02], [.14, .028], [.132, .03], [.09, .014], [0, .012]], cl.then, 40));
    g.add(tien([[0, .014], [.035, .014], [.038, .026], [.06, .05], [.072, .09], [.074, .115], [.069, .115], [.062, .085], [.045, .045], [0, .035]], cl.trung, 40));
    const nuoc = luoi(new T.CircleGeometry(.066, 28).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#6a3208', roughness: .05, clearcoat: 1 }), false); nuoc.position.y = .097; g.add(nuoc);
    return g;
  }

  /* ---------- bộ bài sơn mài ---------- */
  // Mỗi lá là một tấm dày bo góc: cạnh sơn then, viền vỏ trứng, tranh dán hai mặt. Mặt tranh hướng +z, đầu lá hướng +y. Góc bo bằng góc bo của lá bài trên trang (5% bề rộng).
  const LA = { rong: .39, cao: .65, day: .0175, vat: .0024, so: 11 };
  function chatLieuMat(anh) {
    const m = new T.MeshPhysicalMaterial({ map: anh, roughness: .5, clearcoat: .8, clearcoatRoughness: .16, envMapIntensity: .5 });
    // phang: 0 là mặt sơn ăn đèn trong phòng, 1 là đúng từng màu của tranh, để lúc trang thế lá thật vào thì không đổi sắc. vet: vệt sáng lướt chéo qua mặt lá, dam: độ đậm của vệt
    const u = m.userData.u = { phang: { value: 0 }, vet: { value: -1 }, dam: { value: 0 } };
    m.onBeforeCompile = x => {
      Object.assign(x.uniforms, u);
      x.fragmentShader = 'uniform float phang, vet, dam;\n' + x.fragmentShader.replace('#include <colorspace_fragment>',
        `gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(map, vMapUv, -.7).rgb, phang);
        { float k = (vMapUv.x * .5 + vMapUv.y * .86 - vet) / .11; gl_FragColor.rgb += vec3(1., .86, .62) * (exp(-k * k) * .5 + exp(-pow(k * 3.2 - 3.4, 2.)) * .3) * dam; }
        #include <colorspace_fragment>`);
    };
    m.customProgramCacheKey = () => 'mat-la'; return m;
  }
  function hinhLa(w, h, r) {
    const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
  }
  function boBai(cl) {
    const { rong: W, cao: H, day: D, vat: b, so: N } = LA, R = W * .05;
    const than = new T.ExtrudeGeometry(hinhLa(W - 2 * b, H - 2 * b, R - b), { depth: D - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 }); than.translate(0, 0, -D / 2 + b); muotCanh(than);
    const mat = new T.ShapeGeometry(hinhLa(W - 2 * b, H - 2 * b, R - b), 6), uv = mat.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / W + .5, uv.getY(i) / H + .5); mat.translate(0, 0, D / 2 + .0003);
    const lung = mat.clone().rotateY(Math.PI);
    const trang = document.createElement('canvas'); trang.width = trang.height = 4; { const x = trang.getContext('2d'); x.fillStyle = '#f6ebd3'; x.fillRect(0, 0, 4, 4); }
    const anhTam = () => { const a = new T.CanvasTexture(trang); a.colorSpace = T.SRGBColorSpace; return a; };
    const mMat = chatLieuMat(anhTam()), mLung = chatLieuMat(anhTam()), mChong = chatLieuMat(mLung.map), canh = cl.then, bia = cl.trung;
    // chồng bài: lá nào cũng hơi lệch, như vừa được xóc rồi vỗ xuống chiếu
    const g = new T.Group(), M = new T.Matrix4(), q0 = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI));
    let r = 29; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647 - .5, cho = [];
    for (let i = 0; i < N; i++) {
      const tren = i / (N - 1), a = rd() * .10 + (i === N - 1 ? .11 : 0) + (i === 2 ? -.09 : 0), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a).multiply(q0);
      cho.push({ p: new T.Vector3(rd() * .035 + (i === 2 ? .03 : 0), D / 2 + i * (D + .0011), rd() * .035 - tren * .008), q });
    }
    const chong = new T.InstancedMesh(than, [bia, canh], N - 1); for (let i = 0; i < N - 1; i++) chong.setMatrixAt(i, M.compose(cho[i].p, cho[i].q, new T.Vector3(1, 1, 1)));
    chong.castShadow = chong.receiveShadow = true; g.add(chong);
    const ke = luoi(lung, mChong, false); ke.position.copy(cho[N - 2].p); ke.quaternion.copy(cho[N - 2].q); g.add(ke);
    // lá trên cùng rời hẳn ra để rút
    const la = new T.Group(), canhLa = cl.then.clone(); la.add(luoi(than, [bia, canhLa]), luoi(mat, mMat, false), luoi(lung, mLung, false));
    g.userData = { la, cho: cho[N - 1], mMat, mLung, mChong, canhLa, cao: N * (D + .0011) }; return g;
  }

  /* ---------- nền gạch nung và đôi guốc mộc để trước sập (điện thoại nhìn thấy khi gieo) ---------- */
  function nenGach() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let r = 11; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#2c0f08'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#8a3a20' : '#74301a'; x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(${rd() > .5 ? '190,96,56' : '50,16,8'},${.05 + rd() * .14})`; x.beginPath(); x.arc(i * 128 + 8 + rd() * 112, j * 128 + 8 + rd() * 112, 1 + rd() * 9, 0, 7); x.fill(); } }
    const A = new T.CanvasTexture(c); A.colorSpace = T.SRGBColorSpace; A.wrapS = A.wrapT = T.RepeatWrapping; A.repeat.set(13, 6.5); A.anisotropy = 8;
    return luoi(new T.PlaneGeometry(14, 7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: A, roughness: .42 }), false);
  }
  function guoc(cl) {
    const g = new T.Group(), s = new T.Shape(); s.moveTo(0, -.2); s.bezierCurveTo(.075, -.2, .07, -.08, .062, -.02); s.bezierCurveTo(.06, .06, .1, .1, .092, .17); s.bezierCurveTo(.08, .25, -.06, .25, -.082, .17); s.bezierCurveTo(-.09, .1, -.052, .05, -.056, -.02); s.bezierCurveTo(-.06, -.08, -.07, -.2, 0, -.2);
    const de = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 2, curveSegments: 14 }).rotateX(Math.PI / 2);   // mũi guốc quay về +z
    const p = de.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .085 + .05 * Math.pow(Math.max(0, .05 - p.getZ(i)) / .25, 1.5)); de.computeVertexNormals();
    const go = luoi(de, cl.guoc), got = luoi(new T.CylinderGeometry(.045, .038, .11, 18), cl.guoc), mui = luoi(new T.CylinderGeometry(.06, .052, .05, 18), cl.guoc); got.position.set(0, .055, -.135); mui.position.set(.004, .026, .1);
    const quai = luoi(new T.TorusGeometry(.082, .011, 8, 24, Math.PI).scale(1, .72, 3.2), cl.then); quai.position.set(.004, .078, .085); quai.rotation.x = -.18;
    g.add(go, got, mui, quai, dat(bongCham(.14, .26, .9), 0, .004, 0)); return g;
  }

  /* ---------- bình phong gấp, tranh sơn mài chạy liền các cánh ---------- */
  const BP = { giua: 3.3, canh: 1.38, so: 3, day: -.95, cao: 5.1 };           // số liệu dùng chung với nguon/tranh.py
  BP.dai = BP.giua + 2 * BP.so * BP.canh;
  function binhPhong(cl, matTranh) {
    const g = new T.Group(), goc = [.36, -.36, .36];
    const canh = (w, u0, u1) => {
      const n = new T.Group(), h = new T.PlaneGeometry(w - .07, BP.cao), uv = h.attributes.uv; const e = .035 / BP.dai;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) ? u1 - e : u0 + e);
      const m = luoi(h, matTranh, false); m.position.y = BP.day + BP.cao / 2; n.add(m);
      for (const b of [-1, 1]) { const k = luoi(new T.BoxGeometry(.05, BP.cao, .07), cl.then, false); k.position.set(b * (w / 2 - .02), BP.day + BP.cao / 2, .01); n.add(k); }
      return n;
    };
    const k = x => .5 + x / BP.dai;
    g.add(canh(BP.giua, k(-BP.giua / 2), k(BP.giua / 2)));
    for (const b of [-1, 1]) {
      let x = BP.giua / 2, z = 0, s = BP.giua / 2;
      for (let i = 0; i < BP.so; i++) {
        const a = goc[i], w = BP.canh, dx = Math.cos(a) * w, dz = Math.sin(a) * w;
        const c = canh(w, b > 0 ? k(s) : k(-s - w), b > 0 ? k(s + w) : k(-s)); c.position.set(b * (x + dx / 2), 0, z + dz / 2); c.rotation.y = -b * a; g.add(c);
        x += dx; z += dz; s += w;
      }
    }
    return g;
  }
  function trang(cl, matTrang, r) {
    const g = new T.Group(), s = .05;
    const d = luoi(new T.CircleGeometry(r, 128), matTrang, false); d.position.z = s; g.add(d);
    const v = tien([[r - .004, s + .001], [r + .012, s + .006], [r + .03, s - .004], [r + .034, 0]], cl.then, 160); v.rotation.x = Math.PI / 2; v.scale.set(1, 1, 1); g.add(v);
    return g;
  }

  window.DoVat = { MAU, BP, LA, taoChatLieu, luoi, dat, bongCham, chuSo, sap, chieu, denDau, diaXu, ongThe, luHuong, cuonGiay, chenTra, boBai, nenGach, guoc, binhPhong, trang };
})();
