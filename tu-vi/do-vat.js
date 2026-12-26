/* Đồ đạc trong thư phòng thầy Đẩu: vách bản đồ sao, đĩa sau lưng, kệ sách, đèn lồng, án thư, và bàn lá số mười hai ô với thẻ sao, kim chỉ, tia sáng.
   window.DoVatTuVi(THREE, { nhe, anh }) trả về các hàm dựng. Chỉ lo hình, chuyển động nằm ở canh.js. Đơn vị giống bàn tròn: thầy ngồi cao khoảng 2,1. */
window.DoVatTuVi = function (T, { nhe = false, anh = {} } = {}) {
  const TAU = Math.PI * 2, V2 = (x, y) => new T.Vector2(x, y), mau = h => new T.Color(h);
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  // chỗ của mười hai chi trên bàn: Tỵ Ngọ Mùi Thân ở hàng trên, Dần Sửu Tý Hợi ở hàng dưới, đúng lối vẽ lá số quen thuộc
  const CHO = [[2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]], O = .56;
  const taiCho = c => ({ x: (CHO[c][0] - 1.5) * O, y: (1.5 - CHO[c][1]) * O });

  const sonMai = (c, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .3 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .4, clearcoat: 1, clearcoatRoughness: .12 }, o));
  const cl = {
    then: sonMai('#1b0b07'), son: sonMai('#9c1910'), cham: sonMai('#12235a'), cot: sonMai('#8a160e'), vang: new T.MeshStandardMaterial({ color: '#dba14a', metalness: 1, roughness: .32 }), dong: new T.MeshStandardMaterial({ color: '#a86a2c', metalness: 1, roughness: .42 }),
    go: new T.MeshStandardMaterial({ color: '#3a1509', roughness: .55 }), goSang: new T.MeshStandardMaterial({ color: '#6b3216', roughness: .6 }), nga: new T.MeshStandardMaterial({ color: '#efe0bd', roughness: .55 }), giay: new T.MeshStandardMaterial({ color: '#e8d6ae', roughness: .9 }), gom: new T.MeshStandardMaterial({ color: '#d9e3df', roughness: .22 }), muc: new T.MeshStandardMaterial({ color: '#120d10', roughness: .35 })
  };
  const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
  const tien = (P, m, n = nhe ? 28 : 44) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
  const hop = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = luoi(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
  function hinhBo(w, h, r) { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; }
  /** Tấm bo góc, mặt trước nhìn về +z ở z = day, uv trải 0..1 theo bề rộng và bề cao. */
  function tam(w, h, day, r, vat = .006) { const g = new T.ExtrudeGeometry(hinhBo(w - vat * 2, h - vat * 2, r), { depth: day - vat, bevelEnabled: true, bevelSize: vat, bevelThickness: vat, bevelSegments: 2, curveSegments: 5 }), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
  // mặt tranh sơn mài: chỗ nào là vàng quỳ thì ánh kim, còn lại là sơn bóng (cùng cách với bàn tròn)
  function matTranh(map, o) {
    const m = new T.MeshStandardMaterial(Object.assign({ map, roughness: .34 }, o));
    m.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kim = 0.; { vec3 c = texture2D(map, vMapUv).rgb; kim = smoothstep(.5, .75, (c.g - c.b) / max(c.g, .02)) * smoothstep(.07, .2, c.g); }').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .72, kim); roughnessFactor = mix(roughnessFactor, .36, kim);'); };
    m.customProgramCacheKey = () => 'tranh-tv'; return m;
  }
  const vai = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const taoAnh = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  let anhVet = null;
  function vetToi(rx, rz, dam) {                               // vệt tối chỗ vật chạm mặt nền
    if (!anhVet) { const c = vai(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); x.fillRect(0, 0, 128, 128); [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhVet = new T.CanvasTexture(c); }
    const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#070308', alphaMap: anhVet, transparent: true, opacity: dam, depthWrite: false })); m.renderOrder = 1; return m;
  }

  /* ═════ căn phòng ═════ */
  function phong() {
    const g = new T.Group(), Z = -1.95;
    const vach = luoi(new T.PlaneGeometry(9, 4.5), matTranh(anh.vach, { roughness: .42, color: '#e9e6ee', envMapIntensity: .75 }), false); vach.position.set(0, 1.9, Z); g.add(vach);
    // xà son và hàng ô hoa chạy trên đầu vách, chân vách gỗ then, hai cột son
    g.add(hop(19, .30, .16, cl.cot, 0, 3.82, Z + .06), hop(19, .03, .18, cl.vang, 0, 3.66, Z + .06), hop(19, .36, .10, cl.then, 0, .10, Z + .05), hop(19, .025, .115, cl.vang, 0, .285, Z + .05));
    const cot = new T.LatheGeometry([[.27, -.03], [.27, .1], [.2, .16], [.165, .3], [.16, 4.6]].map(p => V2(p[0], p[1])), 20), dai = new T.CylinderGeometry(.172, .172, .06, 20, 1, true);
    for (const l of [-1, 1]) { const v = luoi(new T.PlaneGeometry(5, 4.5), cl.cham, false); v.position.set(l * 7, 1.9, Z); g.add(v); for (let i = 0; i < 5; i++) { const n = hop(.05, 4, .05, cl.then, l * (5.1 + i * .95), 2, Z + .03); n.castShadow = false; g.add(n); } for (const y of [1.1, 2.6]) { const n = hop(5, .05, .05, cl.then, l * 7, y, Z + .03); n.castShadow = false; g.add(n); } }
    for (const x of [-4.55, -3.35, 3.35, 4.55]) { const c = luoi(cot, cl.cot); c.position.set(x, 0, Z + .25); const a = luoi(dai, cl.vang, false); a.position.set(x, .36, Z + .25); const b = a.clone(); b.position.y = 2.7; g.add(c, a, b); }
    // sàn ván then và tấm chiếu cạp son
    const c = vai(1024, 512), x = c.getContext('2d'); x.fillStyle = '#1a0a06'; x.fillRect(0, 0, 1024, 512); let hat = 5; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${90 + rd() * 30 | 0},${36 + rd() * 14 | 0},18,${.28 + rd() * .2})`; x.fillRect(0, i * 64, 1024, 62); for (let k = 0; k < 46; k++) { x.fillStyle = `rgba(${rd() < .5 ? '12,4,2' : '150,70,34'},${.05 + rd() * .10})`; x.fillRect(rd() * 900 - 100, i * 64 + rd() * 60, 200 + rd() * 600, 1 + rd() * 2); } x.fillStyle = '#070201'; x.fillRect(0, i * 64 + 61, 1024, 3); x.fillRect(rd() * 1000, i * 64, 3, 62); }
    const mS = taoAnh(c); mS.wrapS = mS.wrapT = T.RepeatWrapping; mS.repeat.set(3, 2.6);
    const san = luoi(new T.PlaneGeometry(19, 9).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: mS, roughness: .42, envMapIntensity: .6 }), false); san.position.set(0, -.012, 2.4); g.add(san);
    const c2 = vai(1024, 768), y = c2.getContext('2d'); y.fillStyle = '#b98f4c'; y.fillRect(0, 0, 1024, 768); for (let i = 0; i < 768; i += 6) { y.fillStyle = `rgba(${rd() < .5 ? '84,54,18' : '238,206,140'},${.10 + rd() * .16})`; y.fillRect(0, i, 1024, 4); y.fillStyle = 'rgba(60,34,10,.35)'; y.fillRect(0, i + 4, 1024, 2); } for (let i = 0; i < 1024; i += 32) { y.fillStyle = 'rgba(70,40,12,.22)'; y.fillRect(i, 0, 3, 768); }
    y.lineWidth = 58; y.strokeStyle = '#16286a'; y.strokeRect(29, 29, 966, 710); y.lineWidth = 5; y.strokeStyle = '#dba14a'; y.strokeRect(62, 62, 900, 644); y.strokeRect(8, 8, 1008, 752); y.fillStyle = '#dba14a'; for (let i = 0; i < 22; i++) for (const b of [35, 733]) { const X = 78 + i * 41.4; y.beginPath(); y.moveTo(X, b - 13); y.lineTo(X + 9, b); y.lineTo(X, b + 13); y.lineTo(X - 9, b); y.fill(); }
    const chieu = luoi(new T.PlaneGeometry(4.9, 3.7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: taoAnh(c2), roughness: .8 }), false); chieu.position.set(0, .002, .95); g.add(chieu);
    return g;
  }

  /* ═════ chiếc đĩa sau lưng bác: đúng đĩa ở bàn tròn ═════ */
  function dia() {
    const g = new T.Group(), h = new T.CircleGeometry(1.04, 56), u = h.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * .985 + .0075, u.getY(k) * .985 + .0075);
    const c = new T.Shape(); c.moveTo(-.78, 0); c.lineTo(.78, 0); c.bezierCurveTo(.8, .1, .62, .1, .56, .2); c.bezierCurveTo(.5, .34, .3, .3, 0, .3); c.bezierCurveTo(-.3, .3, -.5, .34, -.56, .2); c.bezierCurveTo(-.62, .1, -.8, .1, -.78, 0);
    const mC = new T.MeshStandardMaterial({ color: '#2a0f08', roughness: .6 }), mat = luoi(h, matTranh(anh.dia, { roughness: .3 }), false), vien = luoi(new T.TorusGeometry(1.05, .042, 10, 64), cl.vang), sau = luoi(new T.CircleGeometry(1.05, 40).rotateY(Math.PI), mC), chan = luoi(new T.ExtrudeGeometry(c, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.08), mC, false);
    mat.position.z = .02; for (const x of [mat, vien, sau]) x.position.y = 1.26; g.add(mat, vien, sau, chan); g.position.z = -.9; return g;
  }

  /* ═════ kệ sách ═════ */
  function keSach() {
    const g = new T.Group(), W = 1.02, H = 2.12, D = .34, tang = [.10, .66, 1.20, 1.72]; let hat = 11; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) { g.add(hop(.05, H, .05, cl.then, x, H / 2, z)); const q = tien([[0, 0], [.028, .008], [.03, .03], [.012, .06], [0, .075]], cl.vang, 10); q.position.set(x, H, z); g.add(q); }
    for (const y of tang) { g.add(hop(W + .06, .035, D + .05, cl.then, 0, y, 0)); const v = hop(W + .062, .008, .006, cl.vang, 0, y, D / 2 + .026); v.castShadow = false; g.add(v); }
    g.add(hop(W, H - .1, .015, cl.go, 0, H / 2 + .03, -D / 2 - .01));
    const BIA = ['#1d2f70', '#7c1a10', '#5b2c12', '#233a2f', '#a9762c', '#2a1a40', '#8a2a14'], hS = new T.BoxGeometry(1, 1, 1), sach = new T.InstancedMesh(hS, new T.MeshStandardMaterial({ roughness: .62 }), 60), ruot = new T.InstancedMesh(hS, cl.giay, 60), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), z0 = new T.Vector3(0, 0, 1); let n = 0;
    const dat = (x, y, z, w, h, d, a = 0) => { if (n >= 60) return; Q.setFromAxisAngle(z0, a); sach.setMatrixAt(n, M.compose(P.set(x, y, z), Q, S.set(w, h, d))); sach.setColorAt(n, mau(BIA[Math.floor(rd() * BIA.length)])); ruot.setMatrixAt(n, M.compose(P.set(x, y + (a ? 0 : .002), z - .012), Q, S.set(w * .8, h * 1.004, d * .99))); n++; };
    // hai tầng sách đứng, xen chồng sách nằm; tầng trên cùng để cuộn giấy
    for (const [t, x0, x1] of [[0, -.46, .12], [1, -.18, .46], [2, -.46, -.02]]) { let x = x0; while (x < x1) { const w = .045 + rd() * .045, h = .32 + rd() * .11; dat(x + w / 2, tang[t] + .018 + h / 2, .02, w - .004, h, .23 + rd() * .03); x += w; } }
    for (const [t, x, k] of [[0, .32, 4], [1, -.33, 3], [2, .28, 3]]) for (let i = 0, y = tang[t] + .018; i < k; i++) { const h = .05 + rd() * .03; dat(x + (rd() - .5) * .03, y + h / 2, .02, .27 + rd() * .05, h - .004, .22); y += h; }
    sach.count = ruot.count = n; sach.castShadow = sach.receiveShadow = ruot.receiveShadow = true; g.add(sach, ruot);
    for (const [x, y, dx] of [[-.30, .045, .0], [-.20, .045, 0], [-.25, .125, 0], [-.08, .045, 0]]) { const c = luoi(new T.CylinderGeometry(.043, .043, .27, 14).rotateX(Math.PI / 2), cl.nga); c.position.set(x, tang[3] + .018 + y, .04 + dx); const d = luoi(new T.CylinderGeometry(.045, .045, .05, 14).rotateX(Math.PI / 2), cl.son); d.position.copy(c.position); d.position.z += .01; g.add(c, d); }
    const lo = tien([[0, 0], [.075, 0], [.085, .02], [.125, .10], [.12, .19], [.06, .255], [.045, .30], [.07, .335], [.062, .335], [.035, .30]], cl.gom, 26); lo.position.set(.27, tang[3] + .018, .02); g.add(lo); const vong = luoi(new T.TorusGeometry(.123, .006, 6, 26).rotateX(Math.PI / 2), cl.cham, false); vong.position.set(.27, tang[3] + .14, .02); g.add(vong);
    return g;
  }

  /* ═════ đèn lồng lụa đỏ ═════ */
  let mLong = null, mQuang = null;
  function denLong(co = 1, day = 1.6) {
    if (!mLong) {
      const c = vai(1024, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); [[0, '#7d1206'], [.2, '#d43413'], [.48, '#ff8a3c'], [.62, '#ffa552'], [.85, '#d23a16'], [1, '#6f1005']].forEach(([k, m]) => g.addColorStop(k, m)); x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
      for (let i = 0; i < 16; i++) { const X = i * 64; const s = x.createLinearGradient(X, 0, X + 64, 0); s.addColorStop(0, 'rgba(60,4,0,.55)'); s.addColorStop(.16, 'rgba(60,4,0,.06)'); s.addColorStop(.5, 'rgba(255,214,140,.22)'); s.addColorStop(.86, 'rgba(60,4,0,.08)'); s.addColorStop(1, 'rgba(60,4,0,.5)'); x.fillStyle = s; x.fillRect(X, 0, 64, 256); }
      x.strokeStyle = '#ffd98a'; x.fillStyle = '#ffe2a0'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.save(); x.translate(i * 256 + 128, 128); x.beginPath(); x.arc(0, 0, 40, 0, TAU); x.stroke(); for (let k = 0; k < 8; k++) { x.rotate(TAU / 8); x.beginPath(); x.moveTo(0, -36); x.quadraticCurveTo(10, -18, 0, -7); x.quadraticCurveTo(-10, -18, 0, -36); x.fill(); } x.restore(); }
      mLong = new T.MeshBasicMaterial({ map: taoAnh(c), color: new T.Color(1.18, 1.05, .98) });
      const q = vai(128, 128), y = q.getContext('2d'), l = y.createRadialGradient(64, 64, 6, 64, 64, 64); l.addColorStop(0, 'rgba(255,150,66,.55)'); l.addColorStop(.4, 'rgba(255,104,34,.18)'); l.addColorStop(1, 'rgba(255,90,20,0)'); y.fillStyle = l; y.fillRect(0, 0, 128, 128); mQuang = new T.SpriteMaterial({ map: taoAnh(q), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    }
    const g = new T.Group(), P = []; for (let i = 0; i <= 14; i++) { const a = (i / 14 - .5) * Math.PI * .86; P.push([Math.cos(a) * .27, Math.sin(a) * .225]); }
    const than = luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), 48), mLong, false, false), tren = tien([[.07, .205], [.085, .21], [.085, .245], [.05, .26], [.014, .275], [.008, .29], [.008, .29 + day]], cl.then, 18), duoi = tien([[.02, -.275], [.06, -.26], [.085, -.245], [.085, -.21], [.07, -.205]], cl.then, 18); tren.castShadow = duoi.castShadow = false;
    for (const y of [.228, -.228]) { const v = luoi(new T.TorusGeometry(.087, .007, 6, 24).rotateX(Math.PI / 2), cl.vang, false, false); v.position.y = y; g.add(v); }
    const tua = new T.Group(); tua.position.y = -.275; const hat = luoi(new T.SphereGeometry(.026, 14, 10), cl.vang, false, false); hat.position.y = -.05; const soi = tien([[0, -.075], [.022, -.08], [.03, -.12], [.036, -.33], [0, -.33]], new T.MeshStandardMaterial({ color: '#c02414', roughness: .7, emissive: '#3a0602' }), 14); soi.castShadow = false; tua.add(hat, soi); g.add(tua);
    const quang = new T.Sprite(mQuang.clone()); quang.scale.setScalar(1.7); g.add(than, tren, duoi, quang); g.scale.setScalar(co); g.userData = { tua, quang }; return g;
  }

  /* ═════ án thư, đồ viết ═════ */
  const BAN = { w: 4.15, d: 1.95, cao: .36, z: 1.98 };
  function anThu() {
    const g = new T.Group(), { w, d, cao } = BAN, c = vai(1536, 720), x = c.getContext('2d'); let hat = 9; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
    x.fillStyle = '#170906'; x.fillRect(0, 0, 1536, 720); for (let i = 0; i < 90; i++) { const X = rd() * 1536, Y = rd() * 720, r = 40 + rd() * 150, q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${rd() < .7 ? '104,26,12' : '28,40,96'},.20)`); q.addColorStop(1, 'rgba(100,26,12,0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); }
    x.strokeStyle = '#d9a24c'; x.lineWidth = 5; x.strokeRect(26, 26, 1484, 668); x.lineWidth = 2.5; x.strokeRect(74, 74, 1388, 572);
    // hồi văn chạy quanh mép
    const van = (X, Y, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(-16, 13); x.lineTo(-16, -13); x.lineTo(13, -13); x.lineTo(13, 8); x.lineTo(-5, 8); x.lineTo(-5, -3); x.lineTo(4, -3); x.stroke(); x.restore(); }; x.lineWidth = 3.4; for (let i = 0; i < 36; i++) { van(66 + i * 40.1, 50, 0); van(66 + i * 40.1, 670, Math.PI); } for (let i = 0; i < 14; i++) { van(50, 96 + i * 40.6, -Math.PI / 2); van(1486, 96 + i * 40.6, Math.PI / 2); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(216,162,76,${rd() * .5})`; x.fillRect(rd() * 1536, rd() * 720, 1.6, 1.6); }
    const mat = luoi(new T.PlaneGeometry(w - .02, d - .02).rotateX(-Math.PI / 2), matTranh(taoAnh(c), { roughness: .3, envMapIntensity: .85 }), false); mat.position.y = cao + .001; g.add(mat);
    const t = luoi(tam(w, d, .055, .03, .012), cl.then); t.rotation.x = -Math.PI / 2; t.position.y = cao - .055; g.add(t); const v = hop(w + .008, .010, d + .008, cl.vang, 0, cao - .028, 0); v.castShadow = false; g.add(v);
    // diềm son khoét cong và bốn chân quỳ
    const s = new T.Shape(); s.moveTo(-w / 2 + .1, 0); s.lineTo(w / 2 - .1, 0); s.lineTo(w / 2 - .1, -.15); s.bezierCurveTo(w / 2 - .35, -.15, w / 2 - .36, -.075, w / 2 - .7, -.075); s.lineTo(.42, -.075); s.bezierCurveTo(.26, -.075, .2, -.135, 0, -.135); s.bezierCurveTo(-.2, -.135, -.26, -.075, -.42, -.075); s.lineTo(-w / 2 + .7, -.075); s.bezierCurveTo(-w / 2 + .36, -.075, -w / 2 + .35, -.15, -w / 2 + .1, -.15);
    const hD = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 10 }); const dt = luoi(hD, cl.son); dt.position.set(0, cao - .055, d / 2 - .1); g.add(dt); const ds = dt.clone(); ds.position.z = -d / 2 + .07; g.add(ds);
    for (let i = 0; i < 9; i++) { const X = (i - 4) * .42; if (Math.abs(i - 4) < 1) continue; const h = luoi(new T.CircleGeometry(.022, 4), cl.vang, false); h.position.set(X, cao - .092, d / 2 - .068); g.add(h); }
    const chan = new T.Shape(); chan.moveTo(-.08, 0); chan.lineTo(.1, 0); chan.bezierCurveTo(.13, -.1, .05, -.17, .04, -.23); chan.bezierCurveTo(.05, -.27, .09, -.28, .09, -.305); chan.lineTo(-.03, -.305); chan.bezierCurveTo(-.06, -.2, -.05, -.1, -.08, 0); const hC = new T.ExtrudeGeometry(chan, { depth: .12, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 1, curveSegments: 8 });
    for (const [X, Z, l] of [[w / 2 - .22, d / 2 - .2, 1], [-w / 2 + .22, d / 2 - .2, -1], [w / 2 - .22, -d / 2 + .08, 1], [-w / 2 + .22, -d / 2 + .08, -1]]) { const m = luoi(hC, cl.then); m.scale.x = l; m.position.set(X, cao - .055, Z); if (l < 0) m.material = cl.then2 || (cl.then2 = Object.assign(cl.then.clone(), { side: T.DoubleSide })); g.add(m); }
    const vt = vetToi(w * .62, d * .72, .85); vt.position.y = .006; g.add(vt); g.position.z = BAN.z; return g;
  }
  function doViet() {                                          // ống bút, nghiên mực, chồng sách, chén trà
    const but = new T.Group(); but.add(tien([[0, 0], [.105, 0], [.11, .012], [.098, .03], [.092, .15], [.1, .24], [.108, .255], [.095, .255], [.086, .24], [.08, .04], [0, .04]], cl.cham, 28)); for (const y of [.03, .235]) { const v = luoi(new T.TorusGeometry(.099, .006, 6, 28).rotateX(Math.PI / 2), cl.vang, false); v.position.y = y; but.add(v); }
    [[.03, .02, .22, .14, 0], [-.035, .01, -.24, .1, 1], [.0, -.035, .05, -.2, 0], [.02, .045, .12, .32, 1]].forEach(([x, z, rz, rx, dau]) => { const b = new T.Group(), can = luoi(new T.CylinderGeometry(.009, .008, .44, 10), dau ? cl.son : cl.goSang); can.position.y = .22; const ng = luoi(new T.ConeGeometry(.017, .085, 12), dau ? cl.muc : cl.nga); ng.position.y = .485; const dai = luoi(new T.CylinderGeometry(.0125, .0125, .03, 10), cl.vang, false); dai.position.y = .435; b.add(can, ng, dai); b.position.set(x, .05, z); b.rotation.set(rx, 0, -rz); but.add(b); });
    const nghien = new T.Group(); { const t = luoi(tam(.34, .24, .05, .04, .01), cl.muc); t.rotation.x = -Math.PI / 2; const l = luoi(new T.CylinderGeometry(.075, .07, .008, 28), sonMai('#05060c', { roughness: .08 })); l.position.set(.045, .051, 0); const m = hop(.045, .035, .16, cl.son, -.11, .068, .0); nghien.add(t, l, m); }
    const sach = new T.Group(); [['#1d2f70', .5, .36, .07, .06], ['#7c1a10', .46, .34, .055, -.09], ['#2a1a40', .43, .32, .06, .16]].reduce((y, [m, w, d, h, a]) => { const s = new T.Group(), b = new T.MeshStandardMaterial({ color: m, roughness: .55 }); s.add(hop(w, h - .016, d - .015, cl.giay, .006, h / 2, 0), hop(w + .012, .009, d, b, 0, .005, 0), hop(w + .012, .009, d, b, 0, h - .005, 0), hop(.012, h, d, b, -w / 2, h / 2, 0)); const nh = hop(.07, .004, d * .62, cl.nga, w * .28, h + .001, 0); nh.castShadow = false; s.add(nh); s.position.y = y; s.rotation.y = a; sach.add(s); return y + h; }, 0);
    const tra = new T.Group(); tra.add(tien([[0, 0], [.09, 0], [.125, .012], [.13, .02], [.05, .016], [0, .016]], cl.dong, 28), tien([[0, .02], [.032, .02], [.036, .032], [.07, .08], [.078, .115], [.072, .115], [.06, .075], [0, .045]], cl.gom, 28)); const nuoc = luoi(new T.CircleGeometry(.068, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#7b4a12', roughness: .1 }), false); nuoc.position.y = .098; tra.add(nuoc);
    return { but, nghien, sach, tra };
  }

  /* ═════ bàn lá số: mười hai ô, thiên bàn, kim chỉ ═════
     Mặt bàn nhìn về +z của nhóm; x sang phải, y lên trên. */
  const HO = '"Lemonada","Segoe UI",sans-serif', HO2 = '"Asap","Segoe UI",sans-serif';
  function banLa() {
    const g = new T.Group(), R = O * 4, o = [], CO = nhe ? 224 : 320, tranh = vai(CO * 4, CO * 3), anhO = taoAnh(tranh);
    const nen = luoi(tam(R + .16, R + .16, .06, .05, .014), new T.MeshStandardMaterial({ color: '#1b0b07', roughness: .42, envMapIntensity: .5 })); nen.position.z = -.045; g.add(nen);
    { const s = hinhBo(R + .07, R + .07, .035); s.holes.push(hinhBo(R + .045, R + .045, .03)); const v = luoi(new T.ShapeGeometry(s), cl.vang, false); v.position.z = .0165; g.add(v); }
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = luoi(new T.CylinderGeometry(.026, .03, .02, 16).rotateX(Math.PI / 2), cl.vang); q.position.set(x * (R / 2 + .045), y * (R / 2 + .045), .02); g.add(q); }
    const hO = tam(O - .016, O - .016, .034, .03, .007);
    for (let c = 0; c < 12; c++) {
      const h = hO.clone(), u = h.attributes.uv, i = c % 4, j = Math.floor(c / 4); for (let k = 0; k < u.count; k++) u.setXY(k, (u.getX(k) + i) / 4, 1 - (1 - u.getY(k) + j) / 3);
      const m = new T.MeshStandardMaterial({ map: anhO, emissiveMap: anhO, emissive: '#ffd9a0', emissiveIntensity: 0, roughness: .52, envMapIntensity: .22 }), x = luoi(h, m); const p = taiCho(c); x.position.set(p.x, p.y, 0); x.userData = { chi: c, sang: 0, nhac: 0 }; g.add(x); o.push(x);
    }
    // vẽ tên mười hai ô; ten[c]: tên ô ở chi c, menh: ô Mệnh tô son
    function ve(ten, menh, than) {
      const x = tranh.getContext('2d'), k = CO; let hat = 33; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
      for (let c = 0; c < 12; c++) {
        const X = (c % 4) * k, Y = Math.floor(c / 4) * k, M = c === menh; x.save(); x.beginPath(); x.rect(X, Y, k, k); x.clip(); x.translate(X, Y);
        x.fillStyle = M ? '#a51c11' : '#16296a'; x.fillRect(0, 0, k, k); for (let i = 0; i < 16; i++) { const a = rd() * k, b = rd() * k, r = k * (.12 + rd() * .3), q = x.createRadialGradient(a, b, 0, a, b, r), t = M ? (rd() < .5 ? '90,8,4' : '206,52,26') : (rd() < .5 ? '7,12,44' : '44,72,160'); q.addColorStop(0, `rgba(${t},.34)`); q.addColorStop(1, `rgba(${t},0)`); x.fillStyle = q; x.fillRect(a - r, b - r, r * 2, r * 2); }
        const l = k * .055, r = k * .06; x.strokeStyle = M ? '#ffdf94' : '#d8a24c'; x.lineWidth = k * (M ? .016 : .009); x.beginPath(); x.moveTo(l + r, l); x.lineTo(k - l - r, l); x.arc(k - l, l, r, Math.PI, Math.PI / 2, true); x.lineTo(k - l, k - l - r); x.arc(k - l, k - l, r, -Math.PI / 2, Math.PI, true); x.lineTo(l + r, k - l); x.arc(l, k - l, r, 0, -Math.PI / 2, true); x.lineTo(l, l + r); x.arc(l, l, r, Math.PI / 2, 0, true); x.stroke();
        x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = M ? '#fff0c4' : '#f6e6bf'; let co = k * .148; x.font = `700 ${co}px ${HO}`; const w = x.measureText(ten[c]).width; if (w > k * .80) { co *= k * .80 / w; x.font = `700 ${co}px ${HO}`; } x.fillText(ten[c], k / 2, k * .232);
        x.font = `700 ${k * .092}px ${HO2}`; x.fillStyle = M ? '#ffd98a' : '#c99a50'; x.textAlign = 'right'; x.fillText(CHI[c], k * .905, k * .905); if (c === than) { x.textAlign = 'left'; x.font = `700 ${k * .108}px ${HO2}`; x.fillStyle = '#a8f5d8'; x.fillText('Thân', k * .095, k * .905); }
        x.restore();
      }
      anhO.needsUpdate = true;
    }
    // thiên bàn: tấm chàm, vành vỏ trứng, bảy sao Bắc Đẩu
    const c = vai(nhe ? 512 : 768, nhe ? 512 : 768), x = c.getContext('2d'), k = c.width; { let hat = 71; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647, S = k / 2;
      x.fillStyle = '#0d1846'; x.fillRect(0, 0, k, k); for (let i = 0; i < 30; i++) { const a = rd() * k, b = rd() * k, r = k * (.08 + rd() * .2), q = x.createRadialGradient(a, b, 0, a, b, r), t = rd() < .5 ? '5,8,32' : '38,64,150'; q.addColorStop(0, `rgba(${t},.4)`); q.addColorStop(1, `rgba(${t},0)`); x.fillStyle = q; x.fillRect(a - r, b - r, r * 2, r * 2); }
      x.save(); x.beginPath(); x.arc(S, S, S * .86, 0, TAU); x.arc(S, S, S * .70, 0, TAU, true); x.clip(); x.fillStyle = '#6b5836'; x.fillRect(0, 0, k, k); const n = 44, z = k / n, P = (i, j) => { let q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; q -= Math.floor(q); let w = Math.sin(i * 269.5 + j * 183.3) * 43758.5453; w -= Math.floor(w); return [(i + (q - .5) * .7) * z, (j + (w - .5) * .7) * z]; }; for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4, u = rd(); x.fillStyle = `rgb(${232 + u * 18 | 0},${216 + u * 22 | 0},${182 + u * 28 | 0})`; x.beginPath(); for (const p of q) x.lineTo(cx + (p[0] - cx) * .9, cy + (p[1] - cy) * .9); x.fill(); } x.restore();
      x.strokeStyle = '#dba14a'; x.lineWidth = k * .007; for (const r of [.865, .695, .97]) { x.beginPath(); x.arc(S, S, S * r, 0, TAU); x.stroke(); } x.lineWidth = k * .010; x.strokeStyle = '#8a1a10'; for (let i = 0; i < 24; i++) { const a = i * TAU / 24; x.beginPath(); x.moveTo(S + Math.sin(a) * S * .72, S - Math.cos(a) * S * .72); x.lineTo(S + Math.sin(a) * S * (i % 2 ? .75 : .80), S - Math.cos(a) * S * (i % 2 ? .75 : .80)); x.stroke(); }
      const sao = (X, Y, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, l = i % 2 ? R * .44 : R; x.lineTo(X + Math.sin(a) * l, Y - Math.cos(a) * l); } x.fill(); }, BD = [[165.93, 61.75], [165.46, 56.38], [178.46, 53.69], [183.86, 57.03], [193.51, 55.96], [200.98, 54.93], [206.89, 49.31]].map(([ra, de]) => [S - (ra - 186.5) * .56 * k * .0205, S - (de - 55.6) * k * .0205]);
      x.strokeStyle = '#d8a24c'; x.lineWidth = k * .006; x.beginPath(); BD.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.moveTo(...BD[3]); x.lineTo(...BD[0]); x.stroke(); x.fillStyle = '#f3cd84'; BD.forEach((p, i) => sao(p[0], p[1], k * (i === 3 ? .026 : .034))); for (let i = 0; i < 70; i++) { const a = rd() * TAU, r = Math.sqrt(rd()) * S * .66; x.fillStyle = `rgba(243,205,132,${.3 + rd() * .5})`; x.beginPath(); x.arc(S + Math.cos(a) * r, S + Math.sin(a) * r, k * (.0015 + rd() * .0025), 0, TAU); x.fill(); }
      x.fillStyle = '#d8a24c'; for (const [a, b] of [[.07, .07], [.93, .07], [.07, .93], [.93, .93]]) sao(a * k, b * k, k * .04); }
    const giua = luoi(tam(O * 2 - .016, O * 2 - .016, .034, .03, .007), matTranh(taoAnh(c), { roughness: .5, envMapIntensity: .28 })); g.add(giua);
    // kim chỉ: mũi son, thân đồng vàng, chốt giữa
    const kim = new T.Group(); { const s = new T.Shape(); s.moveTo(0, .455); s.lineTo(.040, .30); s.lineTo(.014, .28); s.lineTo(.020, -.20); s.lineTo(0, -.25); s.lineTo(-.020, -.20); s.lineTo(-.014, .28); s.lineTo(-.040, .30); s.lineTo(0, .455); const th = luoi(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1 }), cl.vang); th.position.z = .062; const mu = new T.Shape(); mu.moveTo(0, .452); mu.lineTo(.036, .305); mu.lineTo(-.036, .305); mu.lineTo(0, .452); const m = luoi(new T.ShapeGeometry(mu), new T.MeshStandardMaterial({ color: '#d42a17', roughness: .4, emissive: '#5a0a04' }), false); m.position.z = .0815; const ch = tien([[0, .034], [.05, .034], [.056, .05], [.05, .085], [.03, .10], [0, .104]], cl.vang, 24); ch.rotation.x = Math.PI / 2; kim.add(th, m, ch); } g.add(kim);
    return { nhom: g, o, giua, kim, ve, rong: R + .16 };
  }

  /* ═════ mười bốn thẻ sao lớn, mười bốn hạt sao phụ, bốn đốm Hóa, ba tia ═════ */
  const THE = { w: .222, h: .292 };
  function theSao(ds) {
    const CO = nhe ? 140 : 208, H = Math.round(CO * THE.h / THE.w), c = vai(CO * 7, H * 2), x = c.getContext('2d'), hT = tam(THE.w, THE.h, .02, .022, .005), a = taoAnh(c); let hat = 3; const rd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
    const mCanh = new T.MeshStandardMaterial({ color: '#cbb07a', roughness: .5 }), mMat = new T.MeshStandardMaterial({ map: a, roughness: .6, envMapIntensity: .35 });
    function ve() { ds.forEach((ten, i) => {
      x.save(); x.translate((i % 7) * CO, Math.floor(i / 7) * H); x.beginPath(); x.rect(0, 0, CO, H); x.clip(); const g = x.createLinearGradient(0, 0, CO * .5, H); g.addColorStop(0, '#fbf0d3'); g.addColorStop(1, '#ecd8a9'); x.fillStyle = g; x.fillRect(0, 0, CO, H); for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(150,104,48,${.05 + rd() * .08})`; x.lineWidth = 1; x.beginPath(); const X = rd() * CO; x.moveTo(X, 0); x.lineTo(X + (rd() - .5) * 14, H); x.stroke(); }
      x.strokeStyle = '#a5281a'; x.lineWidth = CO * .018; x.strokeRect(CO * .065, CO * .065, CO * .87, H - CO * .13); x.fillStyle = '#c4922f'; x.beginPath(); for (let k = 0; k < 16; k++) { const q = k * Math.PI / 8, l = CO * (k % 2 ? .035 : k % 4 ? .055 : .085); x.lineTo(CO / 2 + Math.sin(q) * l, H * .185 - Math.cos(q) * l); } x.fill();
      x.fillStyle = '#6d120a'; x.textAlign = 'center'; const tu = ten.split(' '); for (let k = 0; k < 2; k++) { let co = CO * .315; x.font = `700 ${co}px ${HO2}`; const w = x.measureText(tu[k]).width; if (w > CO * .80) x.font = `700 ${co * CO * .80 / w}px ${HO2}`; x.fillText(tu[k], CO / 2, H * (.535 + .27 * k)); } x.restore(); }); a.needsUpdate = true; }
    ve();
    const the = {}; ds.forEach((ten, i) => { const h = hT.clone(), u = h.attributes.uv, cx = i % 7, cy = Math.floor(i / 7); for (let k = 0; k < u.count; k++) u.setXY(k, (u.getX(k) + cx) / 7, 1 - (1 - u.getY(k) + cy) / 2); const m = luoi(h, [mMat, mCanh]); m.visible = false; the[ten] = m; }); return { the, ve };
  }
  /** Khay thẻ: lòng hộp lộ ra khi mặt lá số đã bay lên, có hai chồng thẻ sao vơi dần. Đặt trùng mặt hộp thẻ của thầy. */
  function khayThe() {
    const g = new T.Group(), nam = (w, h, day, r, m, y) => { const x = luoi(tam(w, h, day, r, .004), m); x.rotation.x = -Math.PI / 2; x.position.y = y; g.add(x); return x; };
    nam(.59, .59, .014, .022, cl.then, -.024); nam(.47, .47, .006, .016, new T.MeshStandardMaterial({ color: '#3d0c07', roughness: .7, envMapIntensity: .3 }), -.013);
    const s = hinhBo(.50, .50, .02); s.holes.push(hinhBo(.48, .48, .018)); const v = luoi(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), cl.vang, false); v.position.y = -.0088; g.add(v);
    const canh = new T.MeshStandardMaterial({ color: '#cbb07a', roughness: .5 }), h = new T.BoxGeometry(.150, .0085, .198), the = [];
    for (let i = 0; i < 14; i++) { const c = luoi(h, i > 11 ? cl.nga : canh); c.position.set((i % 2 ? .105 : -.105) + Math.sin(i * 7.3) * .004, -.002 + (i >> 1) * .0092, .01 + Math.sin(i * 3.1) * .005); c.rotation.y = Math.sin(i * 5.7) * .05; g.add(c); the.push(c); }
    return { nhom: g, con: n => the.forEach((c, i) => { c.visible = i < n; }) };
  }
  const hHat = new T.LatheGeometry([[0, 0], [.031, 0], [.029, .012], [.019, .021], [0, .024]].map(p => V2(p[0], p[1])), 18).rotateX(Math.PI / 2);
  const mHat = new T.MeshStandardMaterial({ color: '#f3e6c6', roughness: .28 });
  const hatSao = () => { const m = luoi(hHat, mHat); m.visible = false; return m; };
  const HOA = { 'Hóa Lộc': '#ffc23d', 'Hóa Quyền': '#ff4a2e', 'Hóa Khoa': '#4fd0a0', 'Hóa Kỵ': '#a56bff' };
  function domHoa(ten) {
    const g = new T.Group(), lon = ten === 'Hóa Lộc' || ten === 'Hóa Kỵ', r = lon ? .052 : .012, m = new T.MeshStandardMaterial({ color: HOA[ten], roughness: .25, emissive: HOA[ten], emissiveIntensity: lon ? .75 : .4 }), v = luoi(new T.SphereGeometry(r, 20, 14).scale(1, 1, .7), m); g.add(v);
    if (ten === 'Hóa Lộc') for (let i = 0; i < 6; i++) { const a = i * TAU / 6, c = luoi(new T.SphereGeometry(.03, 12, 8).scale(1, .62, .4), m, false); c.position.set(Math.cos(a) * .066, Math.sin(a) * .066, -.012); c.rotation.z = a; g.add(c); }   // đốm vàng nở thành hoa
    if (ten === 'Hóa Kỵ') for (let i = 0; i < 2; i++) { const c = luoi(new T.TorusGeometry(.062, .011, 8, 26), m, false); c.rotation.set(1.1, i ? .75 : -.75, 0); g.add(c); }                                                                       // đốm tím thành nút dây
    if (ten === 'Hóa Quyền') { const can = luoi(new T.CylinderGeometry(.007, .007, .17, 8), cl.vang, false); can.position.set(-.05, .03, 0); const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.03, .018, .055, 0); s.quadraticCurveTo(.08, -.016, .11, 0); s.lineTo(.11, .075); s.quadraticCurveTo(.08, .06, .055, .075); s.quadraticCurveTo(.03, .09, 0, .075); const co = luoi(new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }), m, false); co.position.set(-.048, .035, -.004); g.add(can, co); }   // đốm đỏ dựng thành lá cờ nhỏ
    if (ten === 'Hóa Khoa') for (const l of [-1, 1]) { const t = luoi(new T.BoxGeometry(.068, .088, .008), cl.nga, false), b = luoi(new T.BoxGeometry(.076, .098, .008), m, false); t.position.set(l * .036, 0, .008); b.position.set(l * .038, 0, 0); const p = new T.Group(); p.add(t, b); p.rotation.y = -l * .35; g.add(p); }                                       // đốm xanh mở ra trang sách
    if (lon) { const q = new T.Sprite(new T.SpriteMaterial({ map: quangTron(), color: HOA[ten], blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: .8 })); q.scale.setScalar(.44); q.position.z = .03; g.add(q); g.userData.quang = q; }
    g.visible = false; return g;
  }
  let anhQ = null; function quangTron() { if (!anhQ) { const c = vai(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.28, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); anhQ = taoAnh(c); } return anhQ; }
  let anhTia = null; function tia() {
    if (!anhTia) { const c = vai(256, 64), x = c.getContext('2d'), d = x.createImageData(256, 64); for (let i = 0; i < 64; i++) for (let j = 0; j < 256; j++) { const v = Math.abs(i - 31.5) / 31.5, a = Math.exp(-v * v * 26) + .30 * Math.exp(-v * v * 5), m = Math.min(1, j / 20, (255 - j) / 20), k = (i * 256 + j) * 4; d.data[k] = 255; d.data[k + 1] = 236; d.data[k + 2] = 186; d.data[k + 3] = 255 * Math.min(1, a) * m * (1 - Math.pow(v, 4)); } x.putImageData(d, 0, 0); anhTia = taoAnh(c); }
    const m = new T.Mesh(new T.PlaneGeometry(1, .12).translate(.5, 0, 0), new T.MeshBasicMaterial({ map: anhTia, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .9, toneMapped: false })); m.visible = false; m.renderOrder = 3; return m;
  }
  const khung = () => { const s = hinhBo(O - .004, O - .004, .034); s.holes.push(hinhBo(O - .05, O - .05, .022)); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: '#ffe6a6', transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 2; return m; };   // viền sáng quanh ô đang chọn

  return { cl, CHO, O, THE, BAN, HOA, taiCho, phong, dia, keSach, denLong, anThu, doViet, banLa, theSao, khayThe, hatSao, domHoa, tia, khung, vetToi, luoi };
};
