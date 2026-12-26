/* Cảnh 3D: thư phòng thầy Đẩu. Thầy ngồi trước chiếc đĩa của mình, trên án thư là hộp thẻ và bàn lá số. Chữ và biểu mẫu nằm ở trang.js, đồ đạc ở do-vat.js.
   Dùng: const canh = taoCanhTuVi({ canvas, giam, nhe });  await canh.sanSang;  canh.khung({ S, cx, cy, goc, ty, tz });
         await canh.lapBan(la, moc);    // la: { ten[12], menh, than, sao: [{ten, o}], phu: [{ten, o}], hoa: [{ten, o, sao}], ba: [chi], han }; moc(tên) báo từng cảnh để trang hiện câu dẫn
         canh.datSan(la); canh.chonO(chi | null); canh.re(chi | null); canh.viTriO() → chỗ mười hai ô trên màn; canh.dep()  // cất bàn, về lúc ngồi chờ */
(function () {
  'use strict';
  const T = window.THREE, TAU = Math.PI * 2;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t)), doan = (t, a, b) => mem((t - a) / (b - a));
  const XA = 8.2, GOC_DAU = -.045;                          // khoảng cách máy quay; đầu ngẩng chừng này ở khung hình cuối của bàn tròn
  const NGOI = { ty: 1, tz: .1 }, BAY = { y: .835, z: 1.74, nga: -69 * Math.PI / 180 };   // điểm ngắm lúc ngồi thường; chỗ bàn lá số dựng lên

  window.taoCanhTuVi = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = !!window.__SOI; r.setClearColor('#0a0c1c'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 40), A = window.TRANH_TU_VI, cho = [];
    const nap = khoa => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; cho.push(new Promise(ok => { i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { t.needsUpdate = true; ok(); }); i.onerror = ok; })); i.src = A[khoa]; return t; };
    const DV = window.DoVatTuVi(T, { nhe, anh: { vach: nap('vach'), dia: nap('dia') } });

    /* ---------- môi trường phản chiếu và ánh đèn: cùng ngọn đèn vàng từ trên xuống như ở bàn tròn, viền xanh đêm ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.014,.012),vec3(.15,.065,.075),smoothstep(-.4,.5,h)),1.);}' })));
      o(new T.CircleGeometry(4.6, 32), '#ffdcb0', 6, 0, 11, 2.5); o(new T.PlaneGeometry(8, 3), '#ffb978', 2.2, -5, 6, 10); o(new T.PlaneGeometry(3, 5), '#6f8fd8', 1.6, 9, 8, -7); o(new T.PlaneGeometry(3, 5), '#6f8fd8', 1.4, -9, 8, -7);
      for (const a of [-.7, .75]) o(new T.CircleGeometry(.8, 20), '#ff7a3c', 7, Math.sin(a) * 12, 4.4, Math.cos(a) * 12);
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .01, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong(); s.environmentIntensity = .62;
    const chinh = new T.SpotLight('#ffe9cd', 37, 15, .82, .8, 1.7); chinh.position.set(-.9, 5.3, 3.3); chinh.target.position.set(.05, .55, .75); chinh.castShadow = true;
    { const k = nhe ? 1024 : 2048; chinh.shadow.mapSize.set(k, k); chinh.shadow.camera.near = 2; chinh.shadow.camera.far = 9.5; chinh.shadow.radius = 5; chinh.shadow.bias = -.0005; chinh.shadow.normalBias = .025; }
    const lap = new T.PointLight('#ffcf98', 5, 9, 1.6), vien = new T.DirectionalLight('#9db8ff', 1.05), denTruoc = new T.DirectionalLight('#ffe6c8', .82), nen = new T.HemisphereLight('#fff0dd', '#2a2350', .55), lua1 = new T.PointLight('#ff8a45', 5, 4.2, 1.8), lua2 = nhe ? null : new T.PointLight('#ff8a45', 5, 4.2, 1.8);
    lap.position.set(.1, 2.9, 1.9); vien.position.set(3.4, 4.2, -3.6); denTruoc.position.set(1.2, 2.6, 7); s.add(chinh, chinh.target, lap, vien, denTruoc, nen, lua1); if (lua2) s.add(lua2);

    /* ---------- bày phòng ---------- */
    s.add(DV.phong(), DV.dia()); const ke = DV.keSach(); ke.position.set(-2.18, 0, -1.55); ke.rotation.y = .16; s.add(ke); const ban = DV.anThu(); s.add(ban);
    const long = [DV.denLong(1), DV.denLong(.86), DV.denLong(.74)]; long.forEach(l => s.add(l));
    const do_ = DV.doViet(), yB = DV.BAN.cao, dat = (g, x, z, ry, k = 1) => { g.position.set(x, yB, z); g.rotation.y = ry; g.scale.setScalar(k); s.add(g); const v = DV.vetToi(.24 * k, .2 * k, .7); v.position.set(x, yB + .004, z); s.add(v); g.userData.vet = v; return g; };
    dat(do_.but, 1.50, 1.52, .3, 1.15); dat(do_.nghien, 1.62, 2.18, -.35, 1.1); dat(do_.sach, -1.62, 1.44, .22, 1.05).userData.vet.scale.set(1.4, 1, 1.3); dat(do_.tra, -1.20, 2.35, 0, 1.15);

    const NG = window.NGUOI, tenN = nhe && NG['tu-vi-nhe'] ? 'tu-vi-nhe' : NG['tu-vi'] ? 'tu-vi' : 'tu-vi-nhe', bac = NG[tenN].tao(T), nut = bac.userData.nut, hopThe = NG[tenN].doNghe(T), nutH = hopThe.userData.nut;
    function nheHoa(goc) { if (!nhe) return; const doi = new Map(), d = m => { if (!m.isMeshPhysicalMaterial) return m; if (!doi.has(m)) { const n = new T.MeshStandardMaterial(); for (const k of ['color', 'emissive']) n[k].copy(m[k]); for (const k of ['map', 'alphaMap', 'bumpMap', 'bumpScale', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'roughness', 'metalness', 'vertexColors', 'envMapIntensity', 'side', 'transparent', 'opacity', 'alphaTest', 'depthWrite', 'flatShading', 'emissiveIntensity']) n[k] = m[k]; if (m.clearcoat > .5) n.roughness = Math.min(n.roughness, .24); doi.set(m, n); } return doi.get(m); }; goc.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(d) : d(x.material); }); }
    nheHoa(bac); nheHoa(hopThe); s.add(bac); const goc0 = {}; for (const k of ['dau', 'tayPhai', 'tayTrai', 'ria']) if (nut[k]) goc0[k] = nut[k].rotation.clone();
    { const v = DV.vetToi(1.35, .95, .85); v.position.set(0, .006, .08); s.add(v); }
    const HOP = { k: 1.42, cho: { x: 0, z: 1.80 }, ben: { x: -1.60, z: 1.70 } }; hopThe.scale.setScalar(HOP.k); hopThe.position.set(0, yB, HOP.cho.z); s.add(hopThe); const khay = DV.khayThe(); khay.nhom.position.copy(nutH.ban.position); khay.nhom.rotation.copy(nutH.ban.rotation); khay.nhom.visible = false; nutH.ban.parent.add(khay.nhom); const vetHop = DV.vetToi(.58, .5, .7); vetHop.position.set(0, yB + .003, HOP.cho.z); s.add(vetHop);

    const BL = DV.banLa(), bl = BL.nhom; bl.visible = false; s.add(bl);
    const TEN14 = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'], TS = DV.theSao(TEN14), the = TS.the;
    const hat = Array.from({ length: 14 }, DV.hatSao), dom = ['Hóa Quyền', 'Hóa Khoa', 'Hóa Lộc', 'Hóa Kỵ'].map(t => { const d = DV.domHoa(t); d.userData.ten = t; return d; }), tia = [0, 1, 2].map(DV.tia), khungO = DV.khung();
    for (const t of TEN14) bl.add(the[t]); hat.forEach(x => bl.add(x)); dom.forEach(x => bl.add(x)); tia.forEach(x => { x.position.z = .0385; bl.add(x); }); khungO.position.z = .0375; khungO.visible = false; bl.add(khungO);

    // bụi vàng lơ lửng trong ánh đèn
    const bui = (() => { const n = nhe ? 46 : 90, p = new Float32Array(n * 3), g = new T.BufferGeometry(); let h = 4; const rd = () => (h = h * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { p[i * 3] = (rd() - .5) * 5.4; p[i * 3 + 1] = .5 + rd() * 2.7; p[i * 3 + 2] = -1.4 + rd() * 3.4; } g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.PointsMaterial({ color: '#ffd796', size: 2.2, sizeAttenuation: false, transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending }); const o = new T.Points(g, m); s.add(o); return o; })();

    /* ---------- khung hình ---------- */
    // S: số điểm ảnh cho một đơn vị cảnh; cx, cy: chỗ điểm ngắm rơi trên khung; goc: độ chúc máy; ty, tz: điểm ngắm
    const K = { S: 240, cx: 520, cy: 470, goc: 10, ...NGOI }, D = { ...K }; let W = 1440, H = 900, net = 1, hep = null;
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.6 : 2) * net);
    function kichThuoc(w, h) { W = w; H = h; r.setDrawingBufferSize(w, h, tiLe()); }
    let nhip = [], tongNhip = 0, chinhTu = 0;                 // tự hạ độ nét khi máy đuối, không đổi gì trong lúc diễn
    function tuChinh(n, ms) {
      if (dien || may || api.khoaNet) chinhTu = n + 1200; if (n < chinhTu) { nhip = []; tongNhip = 0; return; }
      nhip.push(ms); tongNhip += ms; if (nhip.length < 45 && (tongNhip < 2000 || nhip.length < 8)) return;
      const d = nhip.sort((x, y) => x - y).slice(0, Math.ceil(nhip.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhip = []; tongNhip = 0; if (a < 18.4 || a > 600) return;
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); if (chinh.shadow.map) chinh.shadow.map.dispose(); chinh.shadow.map = null; } else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(W, H); } else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    let may = null, sat = 0;                                 // may: cú máy đang chạy; sat: 1 là khớp khung hình cuối của bàn tròn
    function chayMay(dt) {
      const m = may; if ((m.tre -= dt) > 0) return; m.t += dt; const u = kep(m.t / m.dai, 0, 1), e = m.nhip(u), D1 = m.dich || D;
      for (const k in D) K[k] = k === 'S' ? m.K0.S * Math.pow(D1.S / m.K0.S, e) : noi(m.K0[k], D1[k], e); sat = noi(m.k0, m.k1, e);
      if (u >= 1) { if (!m.dich) may = null; if (m.xong) { const x = m.xong; m.xong = null; x(); } }
    }
    const chuot = { x: 0, y: 0, coi: 0 }, nhin = { x: 0, y: 0 }, tt = { nghieng: 0, dichNghieng: 0 }, tam = new T.Vector3();
    function datMay() {
      const a = K.goc * Math.PI / 180, b = giam ? 0 : nhin.x * .030 * (1 - sat) * (la ? .4 : 1); tam.set(0, K.ty, K.tz);
      cam.fov = 2 * Math.atan(H / 2 / (K.S * XA)) * 180 / Math.PI; cam.aspect = W / H; cam.position.set(tam.x + Math.sin(b) * Math.cos(a) * XA, tam.y + Math.sin(a) * XA, tam.z + Math.cos(b) * Math.cos(a) * XA); cam.lookAt(tam); cam.setViewOffset(W, H, W / 2 - K.cx, H / 2 - K.cy, W, H);
    }
    function boTri(h) {                                       // màn hẹp: đèn, đồ viết kéo lại gần cho lọt khung
      if (hep === h) return; hep = h; const L = h ? [[-1.0, 2.52, .12], [1.08, 2.66, -.1], [2.6, 2.1, 0]] : [[-1.62, 2.30, .10], [1.56, 2.46, -.15], [2.95, 2.12, .1]]; long.forEach((l, i) => { l.position.set(...L[i]); l.userData.x0 = L[i][0]; }); if (h) long[0].scale.setScalar(.72), long[1].scale.setScalar(.62); else long[0].scale.setScalar(1), long[1].scale.setScalar(.86);
      const x = (g, a, b) => { g.position.x = g.userData.vet.position.x = a; g.position.z = g.userData.vet.position.z = b; }; if (h) { x(do_.but, 1.02, 1.42); x(do_.nghien, 1.75, 2.2); x(do_.sach, -1.95, 1.4); x(do_.tra, -.92, 1.62); } else { x(do_.but, 1.50, 1.52); x(do_.nghien, 1.62, 2.18); x(do_.sach, -1.62, 1.44); x(do_.tra, -1.20, 2.35); }
      lua1.position.set(L[0][0] + .1, L[0][1] - .1, L[0][2] + .35); if (lua2) lua2.position.set(L[1][0] - .1, L[1][1] - .1, L[1][2] + .35);
    }

    /* ---------- bàn lá số ---------- */
    let la = null, dien = null, mo = 0, moDich = 0, chon = null, re = null;   // la: lá số đang bày; mo: bàn đã dựng lên tới đâu
    const P0 = new T.Vector3(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), BAY.nga), QL = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), S0 = new T.Vector3(), v = new T.Vector3(), v2 = new T.Vector3();
    const cho3 = c => { const p = DV.taiCho(c); return v2.set(p.x, p.y, 0); };
    function xepCho() {                                       // chỗ cắm của từng thẻ, từng hạt, từng đốm
      const dem = {}, tong = {}; for (const x of la.sao) tong[x.o] = (tong[x.o] || 0) + 1;
      la.cho = {}; for (const x of la.sao) { const i = dem[x.o] = (dem[x.o] || 0) + 1, p = cho3(x.o); la.cho[x.ten] = { x: p.x + (tong[x.o] === 2 ? (i === 1 ? -.121 : .121) : 0), y: p.y - .042, z: .036, o: x.o }; }
      const d2 = {}, t2 = {}; for (const x of la.phu) t2[x.o] = (t2[x.o] || 0) + 1; la.phu.forEach(x => { const i = d2[x.o] = (d2[x.o] || 0) + 1, n = t2[x.o], p = cho3(x.o); la.cho[x.ten] = { x: p.x - .015 + (i - (n + 1) / 2) * .058, y: p.y - .232, z: .034, o: x.o, hat: true }; });
      la.hoa.forEach(h => { const c = la.cho[h.sao]; const doi = tong[c.o] === 2; la.cho[h.ten] = c.hat ? { x: cho3(c.o).x + .195, y: cho3(c.o).y - .03, z: .08, o: c.o, k: doi ? .66 : 1 } : doi ? { x: c.x + (c.x > cho3(c.o).x ? .098 : -.098), y: c.y - .135, z: .085, o: c.o, k: .66 } : { x: c.x + .19, y: c.y - .01, z: .07, o: c.o }; });
    }
    const gocKim = c => { const p = DV.taiCho(c); return Math.atan2(p.y, p.x) - Math.PI / 2; };
    let kim = 0, kimDich = 0;
    // t: giây trong màn diễn; xong thì t = 99
    const M = { ten: .85, sao: 1.7, phu: 2.9, menh: 4.1, ba: 5.5, hoa: 7.0, han: 8.4, het: 9.9 };
    function datBan(t, dt) {
      mo = giam ? moDich : noi(mo, moDich, 1); const e = mo; if (e <= .001 || !la) { bl.visible = khay.nhom.visible = false; if (nutH.ban) nutH.ban.scale.setScalar(1); return; }
      bl.visible = true; hopThe.updateWorldMatrix(true, true); nutH.ban.matrixWorld.decompose(P0, Q0, S0); Q0.multiply(QL); P0.y += .03; const k0 = .6 * HOP.k / BL.rong;
      bl.position.set(noi(P0.x, 0, e), noi(P0.y, BAY.y, e) + Math.sin(Math.PI * e) * .42, noi(P0.z, BAY.z, e)); bl.quaternion.copy(Q0).slerp(Q1, e); bl.scale.setScalar(noi(k0, 1, e));
      nutH.ban.scale.setScalar(kep(1 - e * 8, .001, 1)); khay.nhom.visible = e > .06; khay.con(t > 90 ? 0 : 14 - la.sao.filter((x, i) => t > M.sao + i * .115).length);
      // các ô: tên hiện lần lượt từ Mệnh, đi lùi đúng thứ tự mười hai ô
      const kThe = [.0, 0], xongT = t > 90, rMenh = xongT ? 1 : doan(t, M.menh, M.menh + .5), rBa = xongT ? 1 : doan(t, M.ba, M.ba + .5);
      for (const m of BL.o) {
        const c = m.userData.chi, i = (la.menh - c + 12) % 12, h = xongT ? 1 : doan(t, M.ten + i * .105, M.ten + i * .105 + .34), loe = xongT ? 0 : Math.max(0, 1 - Math.abs(t - (M.ten + i * .105 + .26)) / .3), ch = c === chon, dr = c === re && !ch;
        let sg = noi(0, .10, h) + loe * .55; if (c === la.menh) sg += rMenh * (.34 + (xongT ? .05 * Math.sin(tg * 1.8) : .30 * Math.max(0, 1 - Math.abs(t - M.menh - .35) / .5))); if (la.ba.includes(c)) sg += rBa * .12; if (ch) sg += .30; if (dr) sg += .16;
        m.userData.sang = giam || dt === 0 ? sg : noi(m.userData.sang, sg, 1 - Math.exp(-dt * 14)); m.material.emissiveIntensity = m.userData.sang; m.material.color.setScalar(noi(.30, 1, h));
        const nh = ch ? .05 : dr ? .02 : 0; m.userData.nhac = giam || dt === 0 ? nh : noi(m.userData.nhac, nh, 1 - Math.exp(-dt * 11)); m.position.z = m.userData.nhac;
      }
      const nhac = o => BL.o[o].userData.nhac;
      const bayTu = (x, u, i) => {                             // từ hộp thẻ bay vòng lên rồi cắm xuống ô
        const c = la.cho[x]; if (u >= 1) return c; hopThe.getWorldPosition(v); v.y += .34; bl.worldToLocal(v); const k = mem(u), cao = Math.sin(Math.PI * k) * (.55 + (i % 3) * .12);
        return { x: noi(v.x, c.x, k), y: noi(v.y, c.y, k) + cao * .25, z: noi(v.z, c.z, k) + cao, xoay: (1 - k) * (i % 2 ? 2.6 : -2.6), k };
      };
      la.sao.forEach((x, i) => { const m = the[x.ten], u = xongT ? 1 : kep((t - M.sao - i * .115) / .86, 0, 1), p = bayTu(x.ten, u, i); m.visible = u > 0; if (!m.visible) return; const n = xongT ? 0 : Math.max(0, 1 - Math.abs(t - M.sao - i * .115 - .93) / .12) * .02; m.position.set(p.x, p.y, p.z + (u >= 1 ? nhac(la.cho[x.ten].o) + n : 0)); m.rotation.set(u < 1 ? (1 - p.k) * 1.1 : 0, u < 1 ? p.xoay : 0, u < 1 ? p.xoay * .35 : 0); m.scale.setScalar(u < 1 ? kep(u * 6, .2, 1) : 1); });
      hat.forEach((m, i) => { const x = la.phu[i]; if (!x) { m.visible = false; return; } const u = xongT ? 1 : kep((t - M.phu - i * .06) / .62, 0, 1), p = bayTu(x.ten, u, i + 1); m.visible = u > 0; if (m.visible) m.position.set(p.x, p.y, p.z + (u >= 1 ? nhac(la.cho[x.ten].o) : 0)); });
      dom.forEach((m, i) => { const c = la.cho[m.userData.ten], u = xongT ? 1 : kep((t - M.hoa - i * .16) / .6, 0, 1); m.visible = u > 0 && !!c; if (!m.visible) return; const nay = u < 1 ? 1 - Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - u) : 1; m.position.set(c.x, c.y, noi(1.1, c.z, Math.min(1, nay)) + nhac(c.o)); m.scale.setScalar(kep(u * 3, .01, 1) * .82 * (c.k || 1)); if (!giam) m.rotation.z = m.userData.ten === 'Hóa Kỵ' ? tg * .5 : Math.sin(tg * .8) * .15; if (m.userData.quang) m.userData.quang.material.opacity = giam ? .7 : .62 + .2 * Math.sin(tg * 2.2 + i); });
      const a = DV.taiCho(la.menh); la.ba.forEach((c, i) => { const m = tia[i], b = DV.taiCho(c), dx = b.x - a.x, dy = b.y - a.y, dai = Math.hypot(dx, dy), u = xongT ? 1 : doan(t, M.ba + .1 + i * .22, M.ba + .75 + i * .22); m.visible = u > .01; const lui = .262 / Math.max(Math.abs(dx), Math.abs(dy)); m.position.x = a.x + dx * lui; m.position.y = a.y + dy * lui; m.rotation.z = Math.atan2(dy, dx); m.scale.x = Math.max(.001, dai * (1 - 2 * lui) * u); m.material.opacity = (xongT ? .66 + (giam ? 0 : .1 * Math.sin(tg * 1.6 + i * 1.3)) : .9) * (chon !== null && chon !== la.menh && chon !== c ? .6 : 1); });
      if (la.han !== null) { kimDich = gocKim(t >= M.han ? la.han : la.menh); } else kimDich = gocKim(la.menh); { let d = kimDich - kim; d -= TAU * Math.round(d / TAU); kim += giam || dt === 0 ? d : d * (1 - Math.exp(-dt * 3.4)); } BL.kim.rotation.z = kim + (giam ? 0 : Math.sin(tg * 1.3) * .012); BL.kim.visible = la.han !== null || t < M.han;
      const kc = chon !== null ? chon : -1; khungO.visible = kc >= 0; if (kc >= 0) { const p = DV.taiCho(kc); khungO.position.set(p.x, p.y, .0375 + nhac(kc)); khungO.material.opacity = giam ? 1 : .85 + .15 * Math.sin(tg * 3); }
    }

    /* ---------- mỗi khung hình ---------- */
    let tg = 0, tuDien = 9, vRia = 0, ria = 0, nhinCu = 0;
    function capNhat(dt) {
      tg += dt; const e = 1 - Math.exp(-dt * 3.2);
      if (may) chayMay(dt); else for (const k in D) K[k] = noi(K[k], D[k], giam ? 1 : 1 - Math.exp(-dt * (dien ? 3.0 : 2.8)));
      let tdien = 99;
      if (dien) { dien.t += dt; tdien = dien.t; for (const m of ['ten', 'menh', 'ba', 'hoa', 'han']) if (!dien.da[m] && (m !== 'han' || la.han !== null) && tdien >= (m === 'ten' ? .2 : M[m])) { dien.da[m] = 1; if (dien.moc) dien.moc(m); } moDich = mem(tdien / 1.15); if (tdien >= (la.han === null ? M.han : M.het)) khep(); } else moDich = la ? 1 : Math.max(0, mo - dt * 2.4);
      if (dien) tdien = dien.t;
      const nua = Math.max(moDich, 0), b = mem(nua * 1.2); hopThe.position.x = vetHop.position.x = noi(HOP.cho.x, HOP.ben.x, b); hopThe.position.z = vetHop.position.z = noi(HOP.cho.z, HOP.ben.z, b); hopThe.rotation.y = b * .22; do_.sach.visible = do_.sach.userData.vet.visible = b < .02 || hep; if (!do_.sach.visible) do_.sach.userData.vet.visible = false;
      if (hep) { do_.but.position.x = do_.but.userData.vet.position.x = 1.02 + b * .85; do_.tra.position.x = do_.tra.userData.vet.position.x = -.92 - b * .95; }   // màn hẹp: ống bút và chén trà dạt sang hai bên, kẻo đâm xuyên bàn lá số
      if (nutH.mam && !giam) nutH.mam.rotation.y += dt * .05; if (nutH.sao && !giam) nutH.sao.rotation.y += dt * .7;
      // thầy nhìn theo con trỏ; không có con trỏ thì thỉnh thoảng liếc; lúc bày bàn thì cúi nhìn ô đang nói tới
      let nx = chuot.x, ny = chuot.y; if (!chuot.coi) { const k = Math.floor(tg / 4.2), f = n => { const q = Math.sin(n * 91.7) * 43758.5; return (q - Math.floor(q)) * 2 - 1; }; nx = f(k) * .5; ny = f(k + 50) * .25; }
      if (tt.dichNghieng && !la) { nx = hep ? 0 : .7; ny = .55; } if (la) { const c = chon !== null ? chon : re !== null ? re : dien && dien.t < M.menh ? null : la.menh, p = c === null ? { x: -.6, y: 0 } : DV.taiCho(c); nx = p.x * .55; ny = 1.05 - p.y * .22; }
      nhin.x = noi(nhin.x, nx, giam ? 0 : e); nhin.y = noi(nhin.y, ny, giam ? 0 : e); if (giam && la) { nhin.x = 0; nhin.y = 1; } tt.nghieng = noi(tt.nghieng, la ? 1.2 : tt.dichNghieng, giam ? 0 : e);
      const th = giam ? 0 : Math.sin(tg * 1.45) * (1 - sat), th2 = giam ? 0 : Math.sin(tg * .83 + 1) * (1 - sat); tuDien += dt; const gat = giam ? 0 : Math.exp(-tuDien * 3) * Math.sin(Math.min(tuDien * 7, Math.PI));
      bac.rotation.x = (tt.nghieng * .045 + th * .003) * (1 - sat); bac.scale.set(1 + th * .004, 1 + th * .006, 1 + th * .008);
      const d0 = goc0.dau, d = nut.dau.rotation; d.set(d0.x + .02 + nhin.y * .15 + th * .010 + gat * .14, d0.y + nhin.x * .30, d0.z - nhin.x * .04 + th2 * .016); if (sat > 0) d.set(noi(d.x, d0.x + GOC_DAU, sat), noi(d.y, d0.y, sat), noi(d.z, d0.z, sat));
      if (nut.ria) { const vD = dt > .001 ? (nhin.x - nhinCu) / dt : 0; nhinCu = nhin.x; if (!giam) { vRia += ((-vD * .05 - ria) * 60 - vRia * 6) * dt; ria = kep(ria + vRia * dt, -.05, .05); } nut.ria.rotation.set(goc0.ria.x + th * .012 * (1 - sat), goc0.ria.y, goc0.ria.z + ria * (1 - sat)); }
      const vay = dien ? doan(dien.t, .5, 1.1) * (1 - doan(dien.t, 3.6, 4.2)) : 0, p0 = goc0.tayPhai; nut.tayPhai.rotation.set(p0.x + (th * .012 - vay * (.10 + .05 * Math.sin(tg * 6.2))) * (1 - sat), p0.y + (th2 * .012 + vay * Math.sin(tg * 3.1) * .10) * (1 - sat), p0.z + (vay * (.05 + .04 * Math.sin(tg * 6.2))) * (1 - sat)); const q0 = goc0.tayTrai; nut.tayTrai.rotation.set(q0.x + th2 * .010 * (1 - sat), q0.y, q0.z + th * .008 * (1 - sat));
      // đèn lồng đung đưa, lửa lung linh
      long.forEach((l, i) => { if (giam) return; l.rotation.z = Math.sin(tg * .7 + i * 1.7) * .022; l.userData.tua.rotation.z = Math.sin(tg * .7 + i * 1.7 - .5) * .05; }); const n = giam ? 1 : 1 + Math.sin(tg * 9.1) * .025 + Math.sin(tg * 3.3) * .04; lua1.intensity = 5 * n; if (lua2) lua2.intensity = 5 * (2 - n);
      if (!giam) { bui.rotation.y = Math.sin(tg * .05) * .12; bui.position.y = Math.sin(tg * .13) * .08; }
      datBan(la ? tdien : 99, dt); if (!la && mo > 0) { mo = moDich; } datMay();
    }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }, do2 = []; let truoc = 0, id = 0, dem = 0;
    function ve(n) {
      id = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return; const dt = Math.min(dien ? .1 : .05, (n - truoc) / 1000 || .016); if (truoc) { do2.push(n - truoc); if (do2.length > 240) do2.shift(); tuChinh(n, n - truoc); if (!dang.san) return; } truoc = n;
      capNhat(dt); r.shadowMap.needsUpdate = !!dien || (dem++ & 1) === 0; r.render(s, cam); if (!giam) id = requestAnimationFrame(ve);
    }
    const chay = () => { if (!id && dang.san) { truoc = 0; id = requestAnimationFrame(ve); } };
    function khep() { const g = dien; if (!g) return; dien = null; tuDien = 0; mo = moDich = 1; g.xong(); }
    function khepNgay() { if (!dien) return; khep(); Object.assign(K, D); capNhat(0); }
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; if (!dang.tab) khepNgay(); chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; khepNgay(); if (api.khiMat) api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); chay(); if (api.khiLai) api.khiLai(); });

    const api = {
      scene: s, camera: cam, renderer: r, bac, K, D, boTri, MOC: M,
      kichThuoc(w, h) { kichThuoc(w, h); chay(); },
      khung(o, ngay) { Object.assign(D, NGOI, o); if ((ngay || giam) && !may) Object.assign(K, D); chay(); },
      nhin(x, y) { chuot.x = kep(x, -1, 1); chuot.y = kep(y, -1, 1); chuot.coi = 1; }, thoiNhin() { chuot.coi = 0; }, nghieng(b) { tt.dichNghieng = b ? 1 : 0; },
      hien(b) { if (dang.hien && !b) khepNgay(); dang.hien = b; if (b) chay(); },
      re(c) { if (re !== c) { re = c; chay(); } },
      chonO(c) { chon = c; chay(); },
      /** Khung chữ nhật của mười hai ô trên màn (điểm ảnh CSS), lúc bàn đã bày xong và máy quay đã đứng yên. Trang đặt nút bấm trong suốt lên đó. */
      viTriO() {
        const K0 = { ...K }, s0 = sat, n0 = nhin.x, m = new T.Matrix4().compose(new T.Vector3(0, BAY.y, BAY.z), Q1, new T.Vector3(1, 1, 1)), q = new T.Vector3(); Object.assign(K, D); sat = nhin.x = 0; datMay(); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const ds = Array.from({ length: 12 }, (_, c) => { const p = DV.taiCho(c), k = DV.O / 2, X = [], Y = []; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q.set(p.x + i * k, p.y + j * k, .034).applyMatrix4(m).project(cam); X.push((q.x + 1) / 2 * W); Y.push((1 - q.y) / 2 * H); } const x = Math.min(...X), y = Math.min(...Y); return { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y }; });
        Object.assign(K, K0); sat = s0; nhin.x = n0; datMay(); return ds;
      },
      lapBan(l, moc) {
        khepNgay(); la = l; chon = re = null; xepCho(); BL.ve(l.ten, l.menh, l.than); kim = gocKim(l.menh); if (giam) { mo = moDich = 1; Object.assign(K, D); capNhat(0); r.shadowMap.needsUpdate = true; if (dang.san && !dang.mat) r.render(s, cam); return Promise.resolve(); }
        mo = 0; return new Promise(xong => { dien = { t: 0, da: {}, moc, xong }; if (dang.mat || !dang.tab || !dang.san) khepNgay(); else chay(); });
      },
      /** Bày sẵn, không diễn: đổi phái, xem lá thứ hai, hoặc có kết quả từ trước khi cảnh kịp dựng. */
      datSan(l) { khepNgay(); const cu = la && la.han; la = l; xepCho(); BL.ve(l.ten, l.menh, l.than); mo = moDich = 1; if (cu === undefined || cu === null) kim = gocKim(l.han === null ? l.menh : l.han); chay(); },
      boQua() { khepNgay(); r.shadowMap.needsUpdate = true; chay(); },
      dangDien: () => !!dien,
      dep() { khepNgay(); la = null; chon = re = null; mo = moDich = 0; bl.visible = false; nutH.ban.scale.setScalar(1); chay(); },
      datSat(g) { const dich = { ...D, ...NGOI, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }; may = { t: 1, tre: 0, dai: 1, K0: dich, dich, k0: 1, k1: 1, nhip: x => x, xong: null }; sat = 1; nhin.x = 0; nhin.y = -.3; chinhTu = performance.now() + 4000; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); chay(); },
      luiRa(dai = 1.25, tre = .16) { may = { t: 0, tre, dai, K0: { ...K }, dich: null, k0: sat, k1: 0, nhip: mem, xong: null }; chay(); },
      tienSat(g, dai = .78) { khepNgay(); la = null; chon = re = null; return new Promise(xong => { may = { t: 0, tre: 0, dai, K0: { ...K }, dich: { ...D, ...NGOI, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }, k0: sat, k1: 1, nhip: u => { u = 1 - Math.pow(1 - u, 1.9); return u * u * (3 - 2 * u); }, xong }; dang.hien = true; chay(); }); },
      veNgay() { capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); },
      dangNguoi() { return { renderer: r, scene: s, camera: cam, vat: [bac] }; },
      thoi() { khepNgay(); dang.san = false; setTimeout(() => r.forceContextLoss(), 900); },
      doKhung() { const a = [...do2].sort((x, y) => x - y), n = a.length; return n ? { soKhung: n, trungBinh: +(a.reduce((x, y) => x + y, 0) / n).toFixed(2), p95: +a[Math.floor(n * .95)].toFixed(2), net: +tiLe().toFixed(2), tamGiac: r.info.render.triangles, lenhVe: r.info.render.calls } : null; },
      /** Chỉ để chụp ảnh tĩnh và soát từng khung: vẽ đúng một khung ở giây t của màn diễn (không cho t thì vẽ lúc này). */
      chup(t) { if (dien && t !== undefined) { dien.t = t; } capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); },
      dung(b) { dang.san = !b; if (!b) chay(); }
    };
    api.sanSang = (async () => {
      const chuS = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('700 40px Lemonada', 'Mệnh Điền Trạch Tật Ách Quan Lộc'), document.fonts.load('700 40px Asap', 'Tử Vi Thiên Phủ Phá Quân Thất Sát')]).catch(() => {}), new Promise(k => setTimeout(k, 2500))]) : null;
      await Promise.all([...cho, chuS]); TS.ve(); BL.ve(Array(12).fill(''), -1, -1); boTri(!!hep); Object.assign(K, D);
      // dựng thử cả bàn lá số để card đồ hoạ dịch hết bộ tô màu từ bây giờ, lúc diễn khỏi khựng
      la = { ten: Array(12).fill(''), menh: 0, than: 0, sao: TEN14.map((ten, i) => ({ ten, o: i % 12 })), phu: Array.from({ length: 14 }, (_, i) => ({ ten: 'x' + i, o: i % 12 })), hoa: dom.map((d, i) => ({ ten: d.userData.ten, o: i, sao: TEN14[i] })), ba: [4, 8, 6], han: 2 }; xepCho(); mo = moDich = 1; chon = 1; capNhat(0);
      if (r.compileAsync) await r.compileAsync(s, cam); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.render(s, cam); la = null; chon = null; mo = moDich = 0; capNhat(.016);
      const gl = r.getContext(), px = new Uint8Array(4), doc = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); doc();
      for (let i = 0; ; i++) { await new Promise(k => setTimeout(k)); const b = performance.now(); r.shadowMap.needsUpdate = true; r.render(s, cam); doc(); if (performance.now() - b < 150) break; if (i > 1) { api.thoi(); throw new Error('Máy vẽ 3D quá chậm.'); } }
      dang.san = true; chinhTu = performance.now() + 1500; chay();
    })();
    return api;
  };
})();
