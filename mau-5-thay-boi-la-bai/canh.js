/* Cảnh 3D: thầy bói ngồi trên sập, đèn dầu, bộ bài, chữ số bay vòng quanh. Chỉ lo phần hình; chữ và biểu mẫu nằm ở trang.js.
   Dùng: const canh = taoCanh({ canvas, giam, nhe });  await canh.sanSang;  canh.khung({...});
   await canh.gieo('22', { mat, lung });   // mat, lung: canvas (hoặc Promise) mặt lá và lưng lá, tỉ lệ 3:5
   const c = canh.choLa();                 // { x, y, rong, cao, goc } của lá đang đứng, hoặc null nếu không có lá để đón
   canh.giauLa();                          // trang đã đặt lá thật vào đúng chỗ ấy, cất lá 3D đi */
(function () {
  'use strict';
  const T = window.THREE, DV = window.DoVat;
  const TAU = Math.PI * 2, kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t;
  const mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t)), doan = (t, a, b) => mem((t - a) / (b - a));
  const TAM = new T.Vector3(0, 1, .1), XA = 8.2;          // điểm ngắm và khoảng cách máy quay

  async function taiAnh(url, rong) {                       // ảnh nằm trong tệp .js dạng data URI nên mở bằng file:// vẫn dùng được
    const b = await (await new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => r(i)); i.src = url; }));
    if (!rong || b.naturalWidth <= rong) return b;
    const c = document.createElement('canvas'); c.width = rong; c.height = Math.round(b.naturalHeight * rong / b.naturalWidth); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
  }

  window.taoCanh = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = false; r.setClearColor('#8f150e'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.04;   // giữ đúng sắc son, không ngả hồng
    const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 40), cl = DV.taoChatLieu();

    /* ---------- môi trường phản chiếu: phòng đỏ, một ô sáng ấm, dây đèn chợ đêm ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.05,.008,.004),vec3(.34,.05,.026),smoothstep(-.5,.35,h));c=mix(c,vec3(.16,.028,.018),smoothstep(.3,1.,h));gl_FragColor=vec4(c,1.);}' })));
      o(new T.PlaneGeometry(6, 4.5), '#ffc98a', 7, -7, 7, 8); o(new T.PlaneGeometry(9, 1.2), '#ffd9b0', 3.2, 4, 9, 4);
      o(new T.PlaneGeometry(3, 7), '#cfe9dd', 2.6, 11, 4, -5); o(new T.PlaneGeometry(3, 6), '#ffb27a', 1.6, -12, 3, -3);
      for (const [a, y, r] of [[-.62, 4.6, .62], [.12, 5.2, .5], [.8, 4.3, .58]]) o(new T.CircleGeometry(r, 20), '#ffb35c', 13, Math.sin(a) * 12, y, Math.cos(a) * 12);   // ba chiếc đèn lồng: ánh lên mắt kính, viền đồng
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .008, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong(); s.environmentIntensity = .56;

    /* ---------- ánh sáng ---------- */
    const chinh = new T.DirectionalLight('#fff0dc', 3.6); chinh.position.set(-3.1, 4.3, 5.2); chinh.target.position.set(.1, .8, 0); chinh.castShadow = true;
    { const k = nhe ? 1024 : 2048, c = chinh.shadow.camera; chinh.shadow.mapSize.set(k, k); c.left = -3.1; c.right = 3.1; c.top = 2.4; c.bottom = -2.1; c.near = 2; c.far = 13; chinh.shadow.radius = 5; chinh.shadow.bias = -.0005; chinh.shadow.normalBias = .016; }
    const denLua = new T.PointLight('#ffc795', 3.7, 5, 2), ven = new T.DirectionalLight('#d9efe4', 1.7), hat = new T.HemisphereLight('#f6ece0', '#6e2416', .6);
    ven.position.set(3.2, 4, -3.4); s.add(chinh, chinh.target, denLua, ven, hat);

    /* ---------- bày đồ ---------- */
    // hai mặt lớn nhất khung hình dùng chất liệu thường cho nhẹ máy
    const matTranh = new T.MeshStandardMaterial({ color: '#a51a11', roughness: .46, envMapIntensity: .95 });
    const matTrang = new T.MeshStandardMaterial({ color: '#dccba8', roughness: .5, envMapIntensity: .8 });
    const bp = DV.binhPhong(cl, matTranh); bp.position.z = -1.75; s.add(bp);
    const trang = DV.trang(cl, matTrang, 1.22); trang.position.set(0, 1.06, -1.75); s.add(trang);
    const sap = DV.sap(cl); sap.position.set(0, -.016, .28); s.add(sap);
    const chieu = DV.chieu(); chieu.position.z = .28; s.add(chieu);
    const san = DV.nenGach(); san.position.set(0, -.9, 1.4); s.add(san);
    for (const [x, z, ry] of [[-.02, 1.93, .1], [.24, 1.99, -.16]]) { const g = DV.guoc(cl); g.position.set(x, -.9, z); g.rotation.y = ry + Math.PI; s.add(g); }

    const thay = window.taoThayBoi(T), nut = thay.userData.nut, vl = thay.userData.vatLieu; s.add(thay);
    vl.da.color.set('#dfa67e'); vl.kinh.roughness = .05; vl.kinh.envMapIntensity = 1.5; vl.the.color.set('#262d42'); vl.the.sheenColor.set('#7383a8'); vl.khan.color.set('#1e2334'); vl.khan.sheenColor.set('#6a7698'); vl.the.envMapIntensity = vl.khan.envMapIntensity = .8;

    const xep = (o, x, z, ry, bx, bz, dam) => { const n = new T.Group(); n.position.set(x, .0085, z); n.rotation.y = ry; n.add(o, DV.bongCham(bx, bz, dam)); o.position.y = .004; s.add(n); return o; };
    const den = xep(DV.denDau(cl), -1.66, .56, .3, .42, .34, .85), dia = xep(DV.diaXu(cl), -.2, 1.12, .2, .36, .3, .8);
    const giay = xep(DV.cuonGiay(cl), .72, 1.16, -.16, .56, .42, .55), ong = xep(DV.ongThe(cl), 1.4, .82, -.2, .24, .22, .85);
    const lu = xep(DV.luHuong(cl), 1.72, .2, .2, .24, .22, .8), tra = xep(DV.chenTra(cl), 1.8, .8, 0, .2, .18, .7);
    const bai = xep(DV.boBai(cl), -.98, .75, 1.3, .29, .42, .95);   // bộ bài nằm ngang giữa đèn và đĩa xu, ngay dưới bàn tay thầy
    const CHO = { x: .72, z: 1.18, co: .74 };                // chỗ con số hạ xuống: giữa tờ giấy
    const cho = (o, x, z, k = 1) => { o.parent.position.x = x; o.parent.position.z = z; o.parent.scale.setScalar(k); };
    const so = [];
    function boTri(hep) {                                    // màn hẹp: kéo đồ vật sát vào trước mặt thầy
      if (boTri.cu === hep) return; boTri.cu = hep;
      if (hep) { cho(den, -.9, .68, .72); cho(bai, -.64, 1.04, .8); cho(dia, .0, 1.16, .86); cho(giay, .58, 1.32, .7); cho(ong, .95, .98, .78); cho(lu, 1.9, .1); cho(tra, -1.9, 1.2); Object.assign(CHO, { x: .57, z: 1.34, co: .64 }); }
      else { cho(den, -1.7, .54); cho(bai, -.98, .75); cho(dia, -.2, 1.12); cho(giay, .72, 1.16); cho(ong, 1.4, .82); cho(lu, 1.72, .2); cho(tra, 1.8, .8); Object.assign(CHO, { x: .72, z: 1.18, co: .74 }); }
      den.updateWorldMatrix(true, true); den.userData.lua.getWorldPosition(denLua.position); denLua.position.y += .06; denLua.position.z += .02;
    }
    { const b = DV.bongCham(1.25, .78, .8); b.position.set(0, .012, .05); s.add(b); const c = DV.bongCham(2.7, 1.9, .9); c.position.set(0, -.89, .4); s.add(c); }

    /* ---------- chín chữ số bay ---------- */
    const mSo = { // mặt trước và cạnh của từng số; đ là bản thay cho số vỏ trứng khi nền sau lưng cũng là vỏ trứng (màn hẹp)
      d: [cl.vang, cl.dongCu], n: [cl.ngoc, cl.dongCu], t: [cl.then, cl.dong], v: [cl.trung, cl.then], đ: [cl.sonSo, cl.dongCu] };
    const kieu = { 0: 'd', 1: 'd', 2: 'n', 3: 'v', 4: 't', 5: 'd', 6: 'v', 7: 'n', 8: 't', 9: 'd' };
    const taoSo = c => { const k = mSo[kieu[c]].map(m => m.clone()), x = DV.chuSo(c, k[0], k[1]); x.castShadow = false; x.userData = { ...x.userData, so: +c, to: 0, bay: 0, thu: +c - 1 }; s.add(x); return x; };
    for (let i = 1; i <= 9; i++) so.push(taoSo(String(i)));
    let mauHep = null; const doiMau = hep => { if (mauHep === hep) return; mauHep = hep; for (const i of [2, 5]) { const m = so[i], k = mSo[hep ? 'đ' : 'v']; if (gieoSo.includes(m)) continue; /* số đã sà xuống giấy thì giữ màu, máy quay lùi ra cũng không đổi */ m.material.forEach(x => x.dispose()); m.material = k.map(x => x.clone()); } };
    boTri(false);
    const soThem = {};                                      // bản sao cho 0, và số thứ hai của 11, 22

    /* ---------- khung hình ---------- */
    // S: số điểm ảnh cho một đơn vị; cx, cy: chỗ điểm ngắm rơi trên khung; goc: độ chúc máy; co: cỡ chữ số. Đường bay của số tự tính theo khoảng trống hai bên thầy.
    const K = { S: 240, cx: 720, cy: 450, goc: 9, co: .34 }, D = { ...K }; let W = 1440, H = 900;
    let net = 1;                                             // hệ số nét, tự giảm khi máy đuối
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.5 : 2) * net);
    function kichThuoc(w, h) { W = w; H = h; r.setDrawingBufferSize(w, h, tiLe()); }
    /* Cứ 45 khung (máy quá chậm thì cứ 2 giây) lại xem nhịp: trung bình quá 18,4 ms thì hạ độ nét, rồi tới bóng đổ; hạ hết mà vẫn dưới 7 khung một giây thì báo cho trang trở về ảnh tĩnh.
       Không đổi gì trong lúc diễn và 1,2 giây sau đó (lá bài đang bay về ô), vì hình đổi độ nét giữa màn thì trông thấy ngay. */
    let nhip = [], tongNhip = 0, chinhTu = 0;
    function tuChinh(n, ms) {
      if (gieo || may || rut.tt === 'bay' || rut.tt === 'dung' || api.khoaNet) chinhTu = n + 1200;
      if (n < chinhTu) { nhip = []; tongNhip = 0; return; }
      nhip.push(ms); tongNhip += ms; if (nhip.length < 45 && (tongNhip < 2000 || nhip.length < 8)) return;
      const d = nhip.sort((x, y) => x - y).slice(0, Math.ceil(nhip.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhip = []; tongNhip = 0;   // bỏ vài khung giật lẻ
      if (a < 18.4 || a > 600) return;                       // chậm hơn nữa là trình duyệt đang hãm một trang bị che, không phải máy yếu
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); chinh.shadow.map && chinh.shadow.map.dispose(); chinh.shadow.map = null; }
      else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(W, H); }
      else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    /* Chuyển cảnh với bàn tròn (../chung/chuyen-canh.js). may: cú máy đang chạy; sat: 1 là đang ở tư thế ngồi sát, khớp với khung hình cuối của bàn tròn, 0 là ngồi như thường. */
    let may = null, sat = 0; const GOC_DAU = -.045;          // ở bàn tròn thầy ngẩng đầu lên khách chừng này
    function chayMay(dt) {
      const m = may; if ((m.tre -= dt) > 0) return; m.t += dt; const u = kep(m.t / m.dai, 0, 1), e = m.nhip(u), D1 = m.dich || D;
      for (const k in D) K[k] = k === 'S' ? m.K0.S * Math.pow(D1.S / m.K0.S, e) : noi(m.K0[k], D1[k], e); sat = noi(m.k0, m.k1, e);
      if (u >= 1) { if (!m.dich) may = null; if (m.xong) { const x = m.xong; m.xong = null; x(); } }
    }
    /* Chín con số in trên vành đĩa ở bàn tròn: số 5 trên đỉnh, đi thuận chiều kim đồng hồ, mỗi số cách nhau 40 độ. Vào phòng thì chúng rời vành bay ra vòng quanh thầy, lúc về lại nằm vào vành.
       roi: 0 là nằm trên vành, 1 là đang bay vòng như thường; giữa chừng là đang bay ra hoặc bay về. */
    const VANH = { y: 1.26, z: -.86, r: .885, co: .19 }; let soTu = null;   // soTu: { t, ra, dai } lúc các số đang rời hay đang về vành
    function roiVanh(m) {                                    // đặt lại chỗ của số m trong lúc chuyển cảnh, tính từ chỗ nó vừa được đặt
      const u = m.userData, i = u.so - 5, a = i * 40 * Math.PI / 180, tre = Math.abs(i) * .035, e = soTu.ra ? mem((soTu.t - .02 - tre) / soTu.dai) : 1 - mem((soTu.t - (.14 - tre)) / soTu.dai); if (e >= 1) return;
      const x = Math.sin(a) * VANH.r, y = VANH.y + Math.cos(a) * VANH.r, v = Math.sin(Math.PI * e), d = soTu.ra ? null : u.tu;   // lúc về thì bay từ đúng chỗ nó đang ở, kể cả đang nằm trên tờ giấy
      if (d) { m.position.copy(d.p); m.scale.setScalar(d.co); m.rotation.copy(d.r); }
      m.position.set(noi(x, m.position.x, e) * (1 + v * .10), noi(y, m.position.y, e) + v * .06, noi(VANH.z, m.position.z, e) + v * .35);
      const c = noi(VANH.co, m.scale.x, e); m.scale.set(c, c, c * noi(.3, 1, Math.min(1, e * 3))); m.rotation.set(0, noi(0, m.rotation.y, e) + v * (i < 0 ? -.8 : .8), noi(-a, m.rotation.z, e));
    }

    const chuot = { x: 0, y: 0, coi: 0 }, nhin = { x: 0, y: 0 }, tt = { nghieng: 0, dichNghieng: 0, tocDo: 1, chon: null };
    function datMay(t) {
      const a = K.goc * Math.PI / 180, b = giam ? 0 : nhin.x * .035 * (1 - sat);
      cam.fov = 2 * Math.atan(H / 2 / (K.S * XA)) * 180 / Math.PI; cam.aspect = W / H;
      cam.position.set(TAM.x + Math.sin(b) * Math.cos(a) * XA, TAM.y + Math.sin(a) * XA, TAM.z + Math.cos(b) * Math.cos(a) * XA); cam.lookAt(TAM);
      cam.setViewOffset(W, H, W / 2 - K.cx, H / 2 - K.cy, W, H);
    }

    /* ---------- màn gieo quẻ ---------- */
    let gieo = null;                                         // { t, so:[mesh...], xong, tha }
    function layMesh(ds) {
      const dung = {}; return ds.map(c => {
        dung[c] = (dung[c] || 0) + 1; if (c !== '0' && dung[c] === 1) return so[+c - 1];
        const k = c + dung[c]; if (!soThem[k]) { soThem[k] = taoSo(c); soThem[k].userData.phu = true; } soThem[k].userData.thu = +ds[0] - 1; return soThem[k];
      });
    }
    function choHa(ds, i) {
      const co = CHO.co * (ds.length > 1 ? .84 : 1), khe = .05, tong = ds.reduce((a, m) => a + m.userData.rong, 0) * co + khe * (ds.length - 1);
      let x = CHO.x - (ds.length > 1 ? .1 : 0) - tong / 2; for (let j = 0; j < i; j++) x += ds[j].userData.rong * co + khe;
      return { x: x + ds[i].userData.rong * co / 2, y: .016 + co / 2, z: CHO.z, co };
    }
    const bongSo = [0, 1].map(() => { const b = DV.bongCham(.3, .16, .85); b.position.set(0, .03, 0); b.visible = false; s.add(b); return b; });

    /* ---------- mỗi khung hình ---------- */
    /* Chín chỗ đậu xếp thành vòm quanh thầy: đi lên bên trái, khuất sau đầu, đi xuống bên phải, rồi luồn sau lưng về lại bên trái.
       Nhờ vậy số không bao giờ che mặt, tay, đồ vật hay tờ phiếu. Mỗi mốc: [vị trí p, u sang phải, v lên trên, d về phía máy quay];
       u, v tính trên khung hình (đơn vị cảnh, gốc ở điểm ngắm). Có hai bộ, cho khung rộng và khung hẹp; khung ở giữa thì pha hai bộ. */
    const RONG = [2.5, [[0, -2.22, -.44, 1.1], [1, -2.02, .22, .6], [2, -1.55, .78, 0], [3, -.78, .84, -.6], [3.5, -.03, .70, -1.2], [4, .70, .88, -.6], [5, 1.22, .99, -.1], [6, 1.72, .65, .35], [7, 2.06, .15, .8], [8, 2.27, -.45, 1.1], [8.25, 1.9, -.62, -.4], [8.5, 0, -.2, -1.1], [8.75, -1.9, -.62, -.4]]];
    const HEP = [1.06, [[0, -.90, -.19, 1.0], [1, -.915, .22, .6], [2, -.855, .62, 0], [3, -.64, .95, -.6], [3.5, 0, .70, -1.2], [4, .41, 1.02, -.6], [5, .68, .87, -.1], [6, .86, .56, .35], [7, .918, .18, .7], [8, .90, -.21, 1.0], [8.25, .78, -.5, -.4], [8.5, 0, -.25, -1.1], [8.75, -.78, -.5, -.4]]];
    const NANG = { 0: .26, 1: .20, 2: .06, 7: .06, 8: .20, 9: .26 };        // khung vừa vừa: hai chỗ dưới cùng nhích lên cho khỏi chạm đèn và ống thẻ
    const N = HEP[1].length, moc = (i, k, m) => noi(HEP[1][i][k], RONG[1][i][k], m) * (k === 1 && m < 0 ? 1 + m : 1) + (k === 2 && NANG[i] ? NANG[i] * 4 * kep(m, 0, 1) * (1 - kep(m, 0, 1)) : 0);
    let t = 0, pha = 0, phaTu = 0, phaDi = 0, tPha = 9, nghi = 2.6; const tam = new T.Vector3(), q = new T.Quaternion(), uv = { u: 0 };
    function vong(p, ra) {                                   // điểm trên đường bay ở vị trí p (chu kỳ 9), nội suy Hermite qua các mốc
      p = ((p % 9) + 9) % 9; const P = HEP[1], m = Math.min(1.12, (Math.min(K.cx, W - K.cx) / K.S - HEP[0]) / (RONG[0] - HEP[0]));
      let i = N - 1; while (P[i][0] > p) i--;
      const tai = j => P[(j + N) % N][0] + 9 * Math.floor(j / N), t0 = tai(i), t1 = tai(i + 1), h = t1 - t0, x = (p - t0) / h;
      const g = k => { const a = moc((i - 1 + N) % N, k, m), b = moc(i, k, m), c = moc((i + 1) % N, k, m), e = moc((i + 2) % N, k, m), s0 = (b - a) / (t0 - tai(i - 1)), s1 = (c - b) / h, s2 = (e - c) / (tai(i + 2) - t1);
        const doc = (l, r) => l * r <= 0 ? 0 : 2 * l * r / (l + r), m0 = doc(s0, s1) * h, m1 = doc(s1, s2) * h, y = x * x, z = y * x;   // độ dốc điều hoà: không vọt quá mốc
        return (2 * z - 3 * y + 1) * b + (z - 2 * y + x) * m0 + (3 * y - 2 * z) * c + (z - y) * m1; };
      const u = g(1), v = g(2), d = g(3), a = K.goc * Math.PI / 180, k = (XA - d) / XA; uv.u = u;
      return ra.set(TAM.x + u * k, TAM.y + v * k * Math.cos(a) + d * Math.sin(a), TAM.z - v * k * Math.sin(a) + d * Math.cos(a));
    }
    // cứ vài giây cả vòng nhích một chỗ, số đầu đi trước, số sau nối theo
    let phaDai = 1.5, phaTre = .05;
    function choSo(u) { const tre = (8 - (((u.thu + phaTu) % 9) + 9) % 9) * phaTre, e = mem((tPha - tre) / phaDai); u.p = u.thu + phaTu + phaDi * e + (u.du || 0) * (1 - mem(tPha / .7)); return { p: u.p, e: phaDi ? Math.sin(Math.PI * e) : 0 }; }
    function dichPha(n, dai, tre) {                          // đang nhích dở mà gieo thì giữ phần còn thiếu (du) rồi bù dần, không giật
      for (const m of [...so, ...Object.values(soThem)]) { const u = m.userData; u.du = u.phu || u.p === undefined ? 0 : u.p - u.thu - pha; }
      phaTu = pha; phaDi = n; pha += n; tPha = 0; phaDai = dai; phaTre = tre;
    }
    // lúc chờ, cuộn giấy nằm ngoài mép sập (sau tờ phiếu); khi gieo thì đẩy vào trước mặt thầy
    let traiGiay = 0; const datGiay = k => { traiGiay = k; giay.position.z = (1 - k) * .72 / giay.parent.scale.x; giay.parent.children[1].position.z = giay.position.z; giay.parent.visible = k > .002; };
    let gieoTu = 9, raiRau = 0, vRau = 0, nhinCu = 0;
    function capNhat(dt) {
      t += dt; const e = 1 - Math.exp(-dt * 3.2);
      doiMau(Math.min(D.cx, W - D.cx) / D.S < 1.15);
      if (may) chayMay(dt); else for (const k in D) K[k] = noi(K[k], D[k], giam ? 1 : 1 - Math.exp(-dt * 2.6));
      // nhìn theo con trỏ; không có con trỏ thì thỉnh thoảng liếc
      let nx = chuot.x, ny = chuot.y;
      if (!chuot.coi) { const k = Math.floor(t / 4.2), f = n => { const v = Math.sin(n * 91.7) * 43758.5; return (v - Math.floor(v)) * 2 - 1; }; nx = f(k) * .55; ny = f(k + 50) * .3; }
      if (tt.dichNghieng) { nx = .06; ny = .75; } if (gieo) { const l = rut.tt === 'bay' || rut.tt === 'dung'; nx = l ? -.5 : gieo.t < 1.5 ? -.35 : .45; ny = l ? .45 : .7; }   // nhìn đĩa xu, nhìn con số, rồi nhìn lá bài
      nhin.x = noi(nhin.x, nx, giam ? 0 : e); nhin.y = noi(nhin.y, ny, giam ? 0 : e);
      tt.nghieng = noi(tt.nghieng, gieo ? 1.15 : tt.dichNghieng, giam ? 0 : e);
      const th = giam ? 0 : Math.sin(t * 1.45) * (1 - sat), th2 = giam ? 0 : Math.sin(t * .83 + 1) * (1 - sat);
      gieoTu += dt; const gat = giam ? 0 : Math.exp(-gieoTu * 3.2) * Math.sin(Math.min(gieoTu * 7, Math.PI));   // số vừa chạm giấy: thầy gật một cái
      thay.rotation.x = tt.nghieng * .05 + th * .003; thay.scale.set(1 + th * .004, 1 + th * .006, 1 + th * .008);
      nut.dau.rotation.set(.03 + nhin.y * .13 + th * .010 + gat * .16, nhin.x * .33, -nhin.x * .05 + th2 * .016);
      if (sat > 0) { const d = nut.dau.rotation; d.set(noi(d.x, GOC_DAU, sat), noi(d.y, 0, sat), noi(d.z, 0, sat)); thay.rotation.x *= 1 - sat; }
      // râu nặng, theo đầu chậm hơn một nhịp rồi lắc lại
      const vDau = dt > .001 ? (nhin.x - nhinCu) / dt : 0; nhinCu = nhin.x; if (!giam) { vRau += ((-vDau * .10 - raiRau) * 38 - vRau * 5) * dt; raiRau = kep(raiRau + vRau * dt, -.16, .16); }
      nut.rau.rotation.set(-nhin.y * .06 + th * .022 - gat * .10, -nhin.x * .05 + raiRau * .5, th2 * .040 + raiRau + (giam ? 0 : Math.sin(t * 2.1) * .014)); if (sat > 0) { const d = nut.rau.rotation; d.set(d.x * (1 - sat), d.y * (1 - sat), d.z * (1 - sat)); }
      let vx = th * .012, vy = th2 * .012, vz = 0;

      const dg = gieoSo.length ? 1 : 0; if (traiGiay !== dg) datGiay(giam ? dg : Math.abs(dg - traiGiay) < .003 ? dg : noi(traiGiay, dg, 1 - Math.exp(-dt * 4.2)));
      // chữ số bay
      if (soTu) soTu.t += dt; if (sat > 0) nghi = Math.max(nghi, 2.2);
      tPha += dt; if (gieo) chayGieo(dt); else if (!giam && !tt.chon && (nghi -= dt) < 0) { nghi = 6.4; dichPha(1, 1.5, .05); }
      for (const m of [...so, ...Object.values(soThem)]) {
        const u = m.userData, ha = gieoSo.includes(m) ? u.bay : 0;
        if (u.phu) { m.visible = ha > 0 || !!(soTu && !soTu.ra && u.tu); if (!m.visible) continue; }
        const c = choSo(u); vong(c.p + (giam ? 0 : Math.sin(t * .55 + u.so * 2.4) * .035), tam); if (!giam) tam.y += Math.sin(t * .9 + u.so * 1.7) * .028;
        u.to = noi(u.to, tt.chon === m ? 1 : 0, 1 - Math.exp(-dt * 10));
        let co = K.co * (1 + u.to * .22), ry = (giam ? -.2 : Math.sin(t * .35 + u.so) * .38) - uv.u * .10 + (gieo ? 0 : c.e * .7), rz = giam ? 0 : Math.sin(t * .5 + u.so * 2.2) * .08;
        ry = noi(ry, 0, u.to);
        m.castShadow = ha > .3;
        if (ha > 0) {
          const i = gieoSo.indexOf(m), c = choHa(gieoSo, i), k = mem(ha), v = Math.sin(Math.PI * k);
          tam.set(noi(tam.x, c.x, k), noi(tam.y, c.y, k) + v * .75, noi(tam.z, c.z, k) + v * .55);
          co = noi(co, c.co, k) * (u.phu ? kep(ha * 5, 0, 1) : 1); ry = noi(ry, i * .1 - .12, k) + v * (i % 2 ? -1.05 : 1.05) * (giam ? 0 : 1); rz *= 1 - k;
          const n = u.nay || 0; tam.y += n;
          bongSo[i].visible = k > .55; bongSo[i].position.set(c.x, .028, CHO.z); bongSo[i].scale.set(m.userData.rong * c.co * 2, 1, 1); bongSo[i].material.opacity = doan(k, .6, 1) * (.85 - kep(n * 3, 0, .5));
        }
        m.position.copy(tam); m.scale.setScalar(co); m.rotation.set(0, ry, rz); if (soTu) roiVanh(m);
      }
      if (soTu && soTu.ra && soTu.t > soTu.dai + .3) soTu = null;
      // tay phải đưa qua đĩa
      if (gieo) { const g = gieo.t, a = doan(g, .04, .4) * (1 - doan(g, 1.6, 2.2)); vx += a * (-.05 + Math.sin(g * 7.4) * .03); vy += a * Math.sin((g + .05) * 4.6) * .17; vz += a * .03;
        const v = rut.tt === 'bay' ? doan(rut.t, -.1, .22) * (1 - doan(rut.t, .5, 1.2)) : 0; vx += v * -.16; vy += v * -.24; }   // tay gạt lá trên cùng ra khỏi bộ
      nut.tayPhai.rotation.set(vx, vy, vz); nut.tayTrai.rotation.set(th2 * .012, 0, th * .01 + (gieo ? Math.sin(t * 9) * .012 * (1 - doan(gieo.t, 1.5, 2.4)) : 0));

      // lửa và khói
      const n = giam ? 1 : 1 + .45 * Math.exp(-gieoTu * 2.4) + Math.sin(t * 11) * .035 + Math.sin(t * 23.7) * .03 + Math.sin(t * 3.1) * .04;
      denLua.intensity = 3.7 * n; den.userData.quang.material.opacity = Math.min(1, .82 * n); den.userData.lua.material.uniforms.t.value = giam ? 1 : t; lu.userData.khoi.material.uniforms.t.value = giam ? 2 : t;
      datMay(t); datLa(dt);
    }
    let gieoSo = [];

    /* ---------- rút lá bài ---------- */
    /* rut.tt: 'bo' lá nằm trên cùng bộ bài, 'bay' đang rút, 'dung' đứng trước mặt chờ trang đón, 'trang' trang đang giữ (bộ bài mỏng đi một lá).
       Lúc dừng, lá song song với khung hình và để đúng màu tranh, nên trang thế một lá HTML vào cùng chỗ là khít. */
    const bb = bai.userData, la = bb.la, rut = { tt: 'bo', t: 0, nay: 9 }, TRUOT = .3, BAY = 1.36, TONG = 2.1; s.add(la);
    const P = new T.Vector3(), P2 = new T.Vector3(), Q0 = new T.Quaternion(), QF = new T.Quaternion(), QX = new T.Quaternion(), OY = new T.Vector3(0, 1, 0), OZ = new T.Vector3(0, 0, 1), LUI = new T.Quaternion().setFromAxisAngle(OY, -Math.PI);
    const vienThen = bb.canhLa.color.clone(), vienTrung = new T.Color('#f6ebd3');
    function choDung() {                                     // chỗ lá đứng, tính bằng điểm ảnh: bên trái, dưới cằm thầy, chừa con số ở bên phải
      const hep = !!boTri.cu, cao = Math.min((hep ? 1.72 : 1.5) * K.S, H * .56), rong = cao * .6;
      return { cao, x: Math.max(rong / 2 + 14, K.cx - (hep ? .53 : .80) * K.S), y: Math.min(H - cao / 2 - 12, K.cy + (hep ? .95 : .66) * K.S) };
    }
    function datLa(dt) {
      const nay = (rut.nay += dt) < .3 && !giam ? Math.sin(rut.nay / .3 * Math.PI) : 0; bai.position.y = .004 + nay * .022;   // số chạm giấy, cả bộ bài nảy theo
      const cung = bai.parent.scale.x; bai.updateWorldMatrix(true, false); P.copy(bb.cho.p); P.y += nay * .03; P.applyMatrix4(bai.matrixWorld); bai.matrixWorld.decompose(P2, Q0, OX3); Q0.multiply(bb.cho.q);
      la.scale.setScalar(cung); la.visible = rut.tt !== 'trang'; const uM = bb.mMat.userData.u, uL = bb.mLung.userData.u;
      if (rut.tt !== 'bay' && rut.tt !== 'dung') { la.position.copy(P); la.quaternion.copy(Q0); uM.phang.value = uM.dam.value = uL.dam.value = 0; bb.canhLa.color.copy(vienThen); return; }
      if (rut.tt === 'bay' && (rut.t += dt) >= TONG) { rut.tt = 'dung'; rut.t = TONG; }
      const u = rut.t, a = mem(u / .44), b = kep((u - TRUOT) / BAY, 0, 1), e = mem(b);
      // trượt khỏi chồng bài về phía người xem, hơi nhấc lên
      P.x += .10 * a * cung; P.z += .40 * a * cung; P.y += .03 * a * cung;
      // rồi bay tới gần máy quay: tính theo chỗ trên khung hình và độ lớn, nên đường bay không bao giờ quét qua mặt thầy
      cam.updateMatrixWorld(); P.applyMatrix4(cam.matrixWorldInverse);
      const c = choDung(), f = K.S * XA, w = 1 / -P.z, wc = c.cao / (f * DV.LA.cao * cung), lac = u > TRUOT + BAY * .8 ? (tau => Math.sin(tau * 9.5) * Math.exp(-tau * 4.6) * (1 - doan(u, TONG - .22, TONG)))(u - TRUOT - BAY * .8) : 0;
      const W2 = noi(w, wc, Math.pow(e, 1.25)) * (1 + lac * .035), x = noi(P.x * w, (c.x - K.cx) / f, e), y = noi(P.y * w, (K.cy - c.y) / f, e) + Math.sin(Math.PI * Math.pow(e, .8)) * .42 / XA;
      la.position.set(x / W2, y / W2, -1 / W2).applyMatrix4(cam.matrixWorld);
      // dựng dậy, rồi lật đúng một vòng nửa quanh trục dọc: lưng lá quay đi, mặt lá quay lại
      QF.copy(cam.quaternion).multiply(QX.setFromAxisAngle(OZ, .045)); Q0.multiply(LUI).slerp(QF, doan(b, .02, .72));
      la.quaternion.copy(Q0).multiply(QX.setFromAxisAngle(OY, Math.PI * (1 - doan(b, .2, .84)) - lac * .2));
      const ph = doan(u, TONG - .5, TONG - .04); uM.phang.value = .45 * doan(u, TRUOT + BAY * .42, TRUOT + BAY * .62) + .55 * ph; bb.canhLa.color.copy(vienThen).lerp(vienTrung, ph);
      uM.vet.value = noi(-.35, 1.85, kep((u - (TONG - .78)) / .74, 0, 1)); uM.dam.value = u < TONG ? 1 : 0;
      uL.vet.value = noi(1.7, -.3, kep((u - .3) / .6, 0, 1)); uL.dam.value = .8;
    }
    const OX3 = new T.Vector3();
    let doiGL = 0;                                           // mỗi lần mất rồi có lại WebGL là một đời mới, ảnh của đời cũ không phải tự tay xóa
    const boAnh = x => { if (x.userData.doi === doiGL) x.dispose(); };
    const taoAnhLa = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); x.userData.doi = doiGL; if (!dang.mat) r.initTexture(x); return x; };
    let coLung = false;
    const ganLung = c => { coLung = true; const cu = bb.mLung.map; bb.mLung.map = bb.mChong.map = taoAnhLa(c); boAnh(cu); };
    const ganMat = c => { const cu = bb.mMat.map; bb.mMat.map = taoAnhLa(c); boAnh(cu); };
    const xuNghi = () => dia.userData.xu.forEach(x => { x.position.copy(x.userData.nghi.p); x.quaternion.copy(x.userData.nghi.q); });
    function khepNgay() {                                    // khuất tab, cuộn đi chỗ khác, mất WebGL, hay trang chờ quá lâu: nhảy thẳng tới khung cuối rồi báo xong
      const g = gieo; if (!g || g.bao) return; gieo = null; nghi = 5; tPha = 99; xuNghi(); gieoSo.forEach(m => { m.userData.bay = 1; m.userData.nay = 0; });
      if (g.la) { rut.t = TONG; rut.tt = g.la === 'san' && !dang.mat ? 'dung' : 'trang'; }
      Object.assign(K, D); capNhat(.0001); g.xong();
    }
    const SO_DI = 1.3, SO_HA = .95;                          // con số rời vòng lúc nào, sà xuống trong bao lâu (giây)
    function chayGieo(dt) {
      const g = gieo; if (!g.t && g.la === 'cho' && (g.doi += dt) < .3) return;   // vẽ và nạp tranh làm khựng một nhịp: để nhịp ấy rơi vào lúc chưa có gì chuyển động
      g.t += dt; const u = g.t;
      if (!g.quay && u > .06) { g.quay = true; dichPha(g.vongQuay, 1.42, 0); }   // vòng số quay tít, dừng đúng lúc con số cần tìm tới góc trên bên phải rồi mới sà xuống giấy
      // đồng xu bật lên, xoay rồi rơi về đĩa, nảy một nhịp
      dia.userData.xu.forEach((x, i) => {
        const b = .26 + i * .045, T1 = .86 + (i % 3) * .09, k = (u - b) / T1, n = x.userData.nghi;
        if (k <= 0 || k >= 1.42) { x.position.copy(n.p); x.quaternion.copy(n.q); return; }
        const cao = .42 + ((i * 7) % 5) * .055;
        const y = k < 1 ? 4 * cao * k * (1 - k) : .05 * Math.sin(Math.PI * (k - 1) / .42), xoay = (1 - Math.min(k, 1)) * TAU * (2 + i % 3), a = i * 2.1;
        x.position.set(n.p.x + Math.cos(a) * .07 * Math.sin(Math.PI * Math.min(k, 1)), n.p.y + y, n.p.z + Math.sin(a) * .05 * Math.sin(Math.PI * Math.min(k, 1)));
        q.setFromAxisAngle(tam.set(Math.cos(a), .25, Math.sin(a)).normalize(), xoay); x.quaternion.copy(n.q).premultiply(q);
      });
      g.so.forEach((m, i) => {
        const b = SO_DI + i * .16, k = kep((u - b) / SO_HA, 0, 1); m.userData.bay = m.userData.phu ? k : Math.max(k, .0001);
        const l = u - b - SO_HA; if (!i && l > 0 && !g.cham) { g.cham = true; gieoTu = 0; rut.nay = 0; } m.userData.nay = l > 0 && l < .5 ? Math.abs(Math.sin(l * TAU * 2)) * .07 * Math.exp(-l * 6) : 0;
      });
      const ha = SO_DI + (g.so.length - 1) * .16 + SO_HA;      // lúc chữ số cuối chạm giấy: từ đó lá bài mới được rút
      if (g.la && rut.tt === 'bo' && u > ha + .1) { if (g.la === 'san') { rut.tt = 'bay'; rut.t = 0; } else if (u > ha + .9) g.la = null; }   // tranh chưa vẽ kịp thì đợi thêm chút, quá thì thôi
      if (!g.bao && (g.la ? rut.tt === 'dung' : u > ha + .3)) { g.bao = true; g.het = u; g.xong(); }
      if (g.bao && u > g.het + .9) { gieo = null; nghi = 5; }
    }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }, do_ = []; let truoc = 0, idKhung = 0, demKhung = 0;
    function ve(n) {
      idKhung = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return;
      const dt = Math.min(gieo ? .1 : .05, (n - truoc) / 1000 || .016); if (truoc) { do_.push(n - truoc); if (do_.length > 240) do_.shift(); tuChinh(n, n - truoc); if (!dang.san) return; } truoc = n;
      capNhat(dt); r.shadowMap.needsUpdate = !!gieo || (demKhung++ & 1) === 0; r.render(s, cam);   // lúc ngồi yên chỉ vẽ lại bóng cách khung
      if (!giam) idKhung = requestAnimationFrame(ve);
    }
    const chay = () => { if (!idKhung && dang.san) { truoc = 0; idKhung = requestAnimationFrame(ve); } };
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; if (!dang.tab) khepNgay(); chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; doiGL++; khepNgay(); if (rut.tt === 'dung') rut.tt = 'trang'; api.khiMat && api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); chay(); api.khiLai && api.khiLai(); });

    /* ---------- chọn chữ số bằng con trỏ ---------- */
    const v = new T.Vector3(), tia = new T.Vector3(), CHE = [[0, 1.68, .06, .36], [0, 1.0, 0, .50], [0, .45, .05, .62]].map(c => ({ o: new T.Vector3(c[0], c[1], c[2]), r: c[3] }));   // đầu, ngực, lòng thầy
    const khuat = p => { tia.copy(p).sub(cam.position); const xa = tia.length(); tia.divideScalar(xa); return CHE.some(c => { const w = c.o.clone().sub(cam.position), k = w.dot(tia); return k < xa && w.lengthSq() - k * k < c.r * c.r; }); };
    function soTai(x, y) {
      let tot = null, gan = 1e9;
      for (const m of so) {
        v.copy(m.position); if (khuat(v)) continue;           // đang khuất sau đầu hoặc thân thầy
        v.project(cam); const d = Math.hypot((v.x + 1) / 2 * W - x, (1 - v.y) / 2 * H - y) / (K.S * m.scale.x);
        if (d < .62 && v.z < gan) { gan = v.z; tot = m; }
      }
      return tot;
    }

    const api = {
      scene: s, camera: cam, renderer: r, thay, K, D, tt,
      boTri,
      kichThuoc(w, h) { kichThuoc(w, h); chay(); },
      khung(o, ngay) { Object.assign(D, o); if ((ngay || giam) && !may) Object.assign(K, D); chay(); },
      nhin(x, y) { chuot.x = kep(x, -1, 1); chuot.y = kep(y, -1, 1); chuot.coi = 1; },
      thoiNhin() { chuot.coi = 0; },
      nghieng(b) { tt.dichNghieng = b ? 1 : 0; },
      hien(b) { if (dang.hien && !b) khepNgay(); dang.hien = b; if (b) chay(); },
      re(x, y) { const m = x === null ? null : soTai(x, y); tt.chon = m; return m ? m.userData.so : null; },
      /** Diễn màn gieo rồi hạ con số xuống trước mặt thầy. Có anh = { mat, lung } thì rút tiếp lá bài, Promise xong khi lá đã đứng ngửa trước mặt (chừng 4,5 giây);
          không có thì xong khi số vừa chạm giấy. Người dùng chọn giảm chuyển động: bày luôn kết quả, không diễn, choLa() trả về null. */
      gieo(chu, anh) {
        api.thuSo();                                            // lần gieo trước còn dở thì khép lại
        gieoSo = layMesh(String(chu).split(''));
        if (giam) { api.datSan(chu); return Promise.resolve(); }
        const c = (((6 - (+String(chu)[0] - 1) - pha) % 9) + 9) % 9;
        return new Promise(x => {
          const g = gieo = { t: 0, doi: 0, so: gieoSo, xong: x, vongQuay: c + (c > 6 ? 0 : 9), la: anh && anh.mat ? 'cho' : null };
          if (g.la) Promise.all([anh.mat, coLung ? null : anh.lung]).then(([m, l]) => { if (gieo !== g || !g.la) return; if (l) ganLung(l); ganMat(m); g.la = 'san'; }).catch(() => { g.la = null; });
          if (dang.mat || !dang.tab) khepNgay(); else chay();
        });
      },
      /** Đặt con số xuống ngay, không diễn. */
      datSan(chu) { gieoSo = layMesh(String(chu).split('')); gieoSo.forEach(m => { m.userData.bay = 1; m.userData.nay = 0; }); rut.tt = 'trang'; chay(); },
      thuSo() { const g = gieo; gieo = null; if (g && !g.bao) g.xong(); rut.tt = 'bo'; rut.t = 0; const c = gieoSo; bongSo.forEach(b => { b.visible = false; }); c.forEach(m => { m.userData.bay = 0; m.userData.nay = 0; }); gieoSo = []; xuNghi(); chay(); },
      /** Chỗ lá bài đang đứng ngửa, tính theo điểm ảnh CSS trên canvas; goc là độ, quay theo chiều kim đồng hồ như rotate() của CSS. Không có lá thì null. */
      choLa() {
        if (rut.tt !== 'dung' || !dang.san || dang.mat) return null; cam.updateMatrixWorld(); la.updateMatrixWorld();
        const h = DV.LA, z = h.day / 2, chieu = (x, y) => { const p = new T.Vector3(x, y, z).applyMatrix4(la.matrixWorld).project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; };
        const o = chieu(0, 0), a = chieu(h.rong / 2, 0), b = chieu(0, h.cao / 2);
        return { x: o.x, y: o.y, rong: 2 * Math.hypot(a.x - o.x, a.y - o.y), cao: 2 * Math.hypot(b.x - o.x, b.y - o.y), goc: Math.atan2(a.y - o.y, a.x - o.x) * 180 / Math.PI };
      },
      /** Trang đã thế lá thật vào: cất lá 3D ngay trong khung hình này. Gọi giữa chừng thì màn gieo khép lại ở khung cuối. */
      giauLa() {
        if (gieo && gieo.t === 0) return;                       // tiếng gọi muộn của lần gieo trước, lần sau vừa bắt đầu
        khepNgay(); if (rut.tt === 'dung' || rut.tt === 'bay') { rut.tt = 'trang'; la.visible = false; if (dang.san && !dang.mat) r.render(s, cam); } chay();
      },
      /** Bắt đầu ở tư thế ngồi sát g = { S, cx, cy, goc }, khớp khung hình cuối của bàn tròn: chín số còn nằm trên vành đĩa. Vẽ luôn một khung. */
      datSat(g) { const dich = { ...D, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }; may = { t: 1, tre: 0, dai: 1, K0: dich, dich, k0: 1, k1: 1, nhip: x => x, xong: null }; sat = 1; soTu = { t: -99, ra: true, dai: 1 }; nhin.x = 0; nhin.y = -.3; chinhTu = performance.now() + 4000; capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); chay(); },
      /** Các số rời vành bay ra, rồi máy quay lướt về chỗ ngồi thường. */
      luiRa(dai = 1.25, tre = .16) { soTu = { t: 0, ra: true, dai: .95 }; for (const m of [...so, ...Object.values(soThem)]) m.userData.tu = null; may = { t: 0, tre, dai, K0: { ...K }, dich: null, k0: sat, k1: 0, nhip: mem, xong: null }; nghi = 4; chay(); },
      /** Ngược lại: máy quay lướt tới tư thế ngồi sát, các số bay về nằm vào vành đĩa, con số và lá bài vừa gieo cũng cất đi. Promise xong khi máy đã dừng. */
      tienSat(g, dai = .72) {
        for (const m of [...so, ...Object.values(soThem)]) m.userData.tu = m.visible ? { p: m.position.clone(), co: m.scale.x, r: m.rotation.clone() } : null;
        api.thuSo(); soTu = { t: 0, ra: false, dai: .66 }; return new Promise(xong => { may = { t: 0, tre: 0, dai, K0: { ...K }, dich: { ...D, S: g.S, cx: g.cx, cy: g.cy, goc: g.goc }, k0: sat, k1: 1, nhip: u => { u = 1 - Math.pow(1 - u, 1.9); return u * u * (3 - 2 * u); }, xong }; dang.hien = true; chay(); });
      },
      veNgay() { capNhat(.0001); r.shadowMap.needsUpdate = true; r.render(s, cam); },
      dangNguoi() { return { renderer: r, scene: s, camera: cam, vat: [thay, ...so] }; },
      /** Thôi hẳn cảnh 3D: dừng vẽ, chờ trang mờ sang ảnh tĩnh xong thì trả bộ nhớ cho máy. */
      thoi() { khepNgay(); dang.san = false; setTimeout(() => r.forceContextLoss(), 900); },
      doKhung() { const a = [...do_].sort((x, y) => x - y), n = a.length; return n ? { soKhung: n, trungBinh: +(a.reduce((x, y) => x + y, 0) / n).toFixed(2), p95: +a[Math.floor(n * .95)].toFixed(2), diemAnh: +r.getPixelRatio().toFixed(2), tamGiac: r.info.render.triangles, lenhVe: r.info.render.calls } : null; },
      /** Chỉ dùng khi chụp ảnh tĩnh: vẽ đúng một khung ở thời điểm cho trước. */
      chup(tg) { t = tg; capNhat(.0001); r.shadowMap.needsUpdate = (demKhung++ & 1) === 0; r.render(s, cam); },
    };

    api.sanSang = (async () => {
      const A = window.TRANH;
      const lungXong = window.LaBai ? window.LaBai.canvas('lung', nhe ? 800 : 1000).then(ganLung).catch(() => {}) : null;   // lưng bài phải có ngay từ lúc ngồi chờ
      if (A) {
        const [a, b, c, d] = await Promise.all([taiAnh(A.nen, nhe ? 2048 : 0), taiAnh(A.nenChat, nhe ? 1024 : 0), taiAnh(A.trang, nhe ? 1024 : 0), taiAnh(A.trangChat, 1024)]);
        const X = (i, mau) => { const x = new T.Texture(i); if (mau) x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; x.needsUpdate = true; return x; };
        matTranh.color.set('#ece6e1'); matTranh.map = X(a, 1); matTranh.roughnessMap = matTranh.metalnessMap = X(b); matTranh.roughness = matTranh.metalness = 1;
        matTrang.color.set('#e6ebdf'); matTrang.map = X(c, 1); matTrang.bumpMap = matTrang.roughnessMap = X(d); matTrang.roughness = 1; matTrang.bumpScale = 1.2;
      }
      await lungXong; Object.assign(K, D); datMay(0); datGiay(0); capNhat(.016); giay.parent.visible = true;
      if (r.compileAsync) await r.compileAsync(s, cam);      // dịch shader song song; trước lúc này chưa vẽ khung nào để khỏi nghẽn trang
      for (const x of [matTranh.map, matTranh.roughnessMap, matTrang.map, matTrang.bumpMap]) if (x) { r.initTexture(x); await new Promise(k => setTimeout(k)); }
      r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; capNhat(.016); r.render(s, cam); datGiay(traiGiay);
      // vẽ thử trước khi cho hiện: khung đầu còn lo nạp nên bỏ, ba khung sau khung nào cũng quá 150 ms thì máy đang vẽ 3D bằng CPU, giữ ảnh tĩnh
      const gl = r.getContext(), px = new Uint8Array(4), cho = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); cho();
      for (let i = 0; ; i++) { await new Promise(k => setTimeout(k)); const b = performance.now(); r.shadowMap.needsUpdate = true; r.render(s, cam); cho(); if (performance.now() - b < 150) break; if (i > 1) { api.thoi(); throw new Error('Máy vẽ 3D quá chậm.'); } }
      dang.san = true; chinhTu = performance.now() + 1500; chay();
    })();
    return api;
  };
})();
