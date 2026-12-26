/* Hiên nhà bà Nhân: bà ngồi trên phản, sau lưng là đúng chiếc đĩa ở bàn tròn, bên cạnh là bàn xoay có khuôn mặt đất đang nặn. Ngoài hiên là vườn chuối dưới trăng.
   Gốc toạ độ là chỗ bà ngồi, y lên trên, z về phía khách, bà cao khoảng 2,1 (cùng cách đo với bàn tròn và mau-5).
   window.taoCanh({ canvas, giam, nhe }) trả về các hàm ghi ở cuối tệp. Khung hình (cỡ, chỗ đặt) do khung.js tính theo chỗ trống trên trang. */
(function () {
  'use strict';
  const T = window.THREE, TAU = Math.PI * 2, DO = Math.PI / 180, V2 = (x, y) => new T.Vector2(x, y), mau = c => new T.Color(c);
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t));

  window.taoCanh = function ({ canvas, giam = false, nhe = false }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__GIU_ANH });
    r.debug.checkShaderErrors = !!window.__SOI; r.setClearColor('#0b1512'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 60); s.fog = new T.Fog('#0d1a16', 11, 22);

    /* ---------- môi trường phản chiếu: ngọn đèn ấm trên cao, vườn đêm xanh ngoài hiên ---------- */
    function moiTruong() {
      const e = new T.Scene(), o = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: mau(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 n=normalize(p);vec3 am=mix(vec3(.05,.022,.012),vec3(.25,.115,.055),smoothstep(-.4,.5,n.y)),dem=mix(vec3(.012,.022,.018),vec3(.05,.105,.095),smoothstep(-.3,.6,n.y));gl_FragColor=vec4(mix(dem,am,smoothstep(-.35,.45,n.z)),1.);}' })));
      o(new T.CircleGeometry(4.4, 32), '#ffdcb0', 6, 0, 11, 3); o(new T.PlaneGeometry(6, 4), '#ffc188', 2.4, -7, 6, 9); o(new T.PlaneGeometry(4, 5), '#9fd0c4', 1.5, 9, 7, -7); o(new T.PlaneGeometry(4, 5), '#9fd0c4', 1.2, -9, 7, -7);
      const p = new T.PMREMGenerator(r), t = p.fromScene(e, .01, .1, 60).texture; p.dispose(); return t;
    }
    s.environment = moiTruong();

    /* ---------- chất liệu và tranh vẽ tại chỗ ---------- */
    let hat = 11; const ngau = () => (hat = hat * 16807 % 2147483647) / 2147483647;
    const cho = [], toTranh = (w, h, ve, lap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (lap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...lap); } return t; };
    const sonMai = (c, o) => nhe ? new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .32 }, o)) : new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .42, clearcoat: 1, clearcoatRoughness: .14 }, o));
    const tho = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o));
    const vanGo = toTranh(512, 256, (x, w, h) => {
      x.fillStyle = '#6d3f22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { const y = ngau() * h, a = 1.5 + ngau() * 5, f = ngau() * 6; x.beginPath(); for (let k = 0; k <= 16; k++) x[k ? 'lineTo' : 'moveTo'](k / 16 * w, y + Math.sin(k / 16 * TAU + f) * a); x.strokeStyle = i % 3 ? `rgba(34,15,7,${.10 + ngau() * .22})` : `rgba(196,120,66,${.05 + ngau() * .13})`; x.lineWidth = .8 + ngau() * 2.4; x.stroke(); }
      for (let i = 0; i < 4; i++) { const X = ngau() * w, Y = ngau() * h; for (let k = 5; k > 0; k--) { x.beginPath(); x.ellipse(X, Y, k * 5, k * 2.2, 0, 0, 7); x.strokeStyle = 'rgba(30,12,6,.28)'; x.lineWidth = 1.4; x.stroke(); } } }, [1, 1]);
    const go = nhe ? tho('#b0744a', { map: vanGo, roughness: .42 }) : new T.MeshPhysicalMaterial({ map: vanGo, color: '#b0744a', roughness: .5, clearcoat: .7, clearcoatRoughness: .22 }), goToi = tho('#5d3520', { map: vanGo, roughness: .5 }), then = sonMai('#1b0b07'), vang = new T.MeshStandardMaterial({ color: '#dba14a', metalness: 1, roughness: .32 }), dong = new T.MeshStandardMaterial({ color: '#a9763a', metalness: 1, roughness: .42 });
    const datNung = tho('#7d3b22', { roughness: .82 }), datToi = tho('#5b2c19', { roughness: .85 }), men = sonMai('#3b5b46', { roughness: .3 }), menNau = sonMai('#4a2a18', { roughness: .3 }), su = sonMai('#d8d6c4', { roughness: .22 });
    const gach = toTranh(512, 512, (x, w) => {               // gạch Bát Tràng lát chéo mạch, mỗi viên một sắc
      x.fillStyle = '#3a1d12'; x.fillRect(0, 0, w, w); const n = 4, o = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = ngau(); x.fillStyle = `hsl(${13 + k * 7},${44 + ngau() * 12}%,${27 + ngau() * 9}%)`; x.fillRect(i * o + 3, j * o + 3, o - 6, o - 6); for (let q = 0; q < 26; q++) { x.fillStyle = q % 2 ? 'rgba(20,8,4,.10)' : 'rgba(236,150,104,.07)'; x.beginPath(); x.ellipse(i * o + ngau() * o, j * o + ngau() * o, 4 + ngau() * 22, 3 + ngau() * 12, ngau() * 3, 0, 7); x.fill(); } } }, [5, 5]);
    const mSan = tho('#b98f7c', { map: gach, roughness: .56 });
    const nap = src => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; cho.push(new Promise(ok => { i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { t.needsUpdate = true; ok(); }); i.onerror = ok; })); i.src = src; return t; };
    // mặt tranh sơn mài, chép cách nhận vàng quỳ từ ban-tron/sanh.js để chiếc đĩa ở hai trang sáng y như nhau
    function matTranh(anh, o) { const m = new T.MeshStandardMaterial(Object.assign({ map: anh, roughness: .34 }, o)); m.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kim = 0.; { vec3 c = texture2D(map, vMapUv).rgb; kim = smoothstep(.5, .75, (c.g - c.b) / max(c.g, .02)) * smoothstep(.07, .2, c.g); }').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .72, kim); roughnessFactor = mix(roughnessFactor, .36, kim);'); }; m.customProgramCacheKey = () => 'tranh'; return m; }

    /* ---------- công cụ ---------- */
    const luoi = (g, m, bong = true, nhan = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = nhan; return x; };
    const tien = (P, m, n = 40) => luoi(new T.LatheGeometry(P.map(p => V2(p[0], p[1])), n), m);
    const hop = (w, h, d, m, x, y, z) => { const b = luoi(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
    const tron = toTranh(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); x.fillRect(0, 0, 128, 128); [[0, 1], [.45, .85], [.68, .42], [.85, .12], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const vetToi = (rx, rz, dam) => { const m = new T.Mesh(new T.PlaneGeometry(2 * rx, 2 * rz).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0d0301', alphaMap: tron, transparent: true, opacity: dam, depthWrite: false })); m.renderOrder = 1; return m; };
    /* Sáng tối riêng từng nhóm, nhân vào màu cuối (cách của ban-tron/sanh.js): lúc nặn thì cả nhà lặng đi, chỉ khuôn mặt đất còn sáng. */
    function riengSang(goc, u) { goc.traverse(x => { if (!x.isMesh && !x.isPoints) return; for (const m of [].concat(x.material)) { if (m.isShaderMaterial || m.userData.coSang) continue; m.userData.coSang = true; const cu = m.onBeforeCompile, khoa = m.customProgramCacheKey() + '|sang'; m.onBeforeCompile = function (c, rr) { cu.call(m, c, rr); c.uniforms.uSang = u; c.fragmentShader = 'uniform vec3 uSang;\n' + c.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= uSang;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => khoa; m.needsUpdate = true; } }); }
    function nheHoa(goc) { if (!nhe) return; const doi = new Map(), d = m => { if (!m.isMeshPhysicalMaterial) return m; if (!doi.has(m)) { const n = new T.MeshStandardMaterial(); for (const k of ['color', 'emissive']) n[k].copy(m[k]); for (const k of ['map', 'alphaMap', 'emissiveMap', 'roughness', 'metalness', 'vertexColors', 'envMapIntensity', 'side', 'transparent', 'opacity', 'depthWrite', 'emissiveIntensity']) n[k] = m[k]; if (m.clearcoat > .5) n.roughness = Math.min(n.roughness, .24); doi.set(m, n); } return doi.get(m); }; goc.traverse(x => { if (x.isMesh) x.material = d(x.material); }); }

    /* ---------- hiên nhà ---------- */
    const SAN = -.36, nha = new T.Group(); s.add(nha);
    { const g = new T.PlaneGeometry(13, 14), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (1 - uv.getY(i)) * 14 / 9); const san = luoi(g, mSan, false); san.rotation.x = -Math.PI / 2; san.position.set(.6, SAN, 5.4); nha.add(san);
      const them = hop(13, .16, .3, datToi, .6, SAN - .06, -1.62); nha.add(them);
      // phản gỗ
      const phan = new T.Group(); nha.add(phan); for (let i = 0; i < 3; i++) { const v = hop(4.2, .085, .835, go, .17, -.0425, -.40 + i * .845); v.material = go; phan.add(v); }
      phan.add(hop(4.34, .13, .07, then, .17, -.075, 1.745), hop(.07, .13, 2.58, then, -1.965, -.075, .45), hop(.07, .13, 2.58, then, 2.305, -.075, .45));
      for (const x of [-1.86, 2.2]) for (const z of [-.7, 1.62]) phan.add(hop(.15, .30, .15, then, x, -.21, z));
      const mep = hop(4.2, .012, .012, vang, .17, -.012, 1.782); phan.add(mep); const v = vetToi(3.1, 2.2, .85); v.position.set(.17, SAN + .004, .5); nha.add(v);
      // cột, xà, lan can con tiện
      const cot = (x, z) => { const c = tien([[0, 0], [.27, 0], [.29, .05], [.27, .12], [.20, .17], [.165, .18]], tho('#6f6a62', { roughness: .9 }), 28), t = luoi(new T.CylinderGeometry(.135, .150, 4.4, 28), then); c.position.set(x, SAN, z); t.position.set(x, SAN + 2.35, z); nha.add(c, t); const v = luoi(new T.CylinderGeometry(.158, .158, .03, 28), vang, false); v.position.set(x, SAN + .24, z); nha.add(v); };
      for (const x of [-2.05, 2.02, 4.7, -4.8]) cot(x, -1.42);
      const xa = hop(12, .30, .17, then, 0, 3.22, -1.42); nha.add(xa, hop(12, .018, .19, vang, 0, 3.09, -1.42), hop(12, .10, .13, goToi, 0, 2.80, -1.42));
      { const tien_ = new T.LatheGeometry([[.022, 0], [.045, .03], [.024, .08], [.052, .20], [.030, .33], [.020, .40], [.034, .44], [.022, .50]].map(p => V2(...p)), 12), n = 46, m = new T.InstancedMesh(tien_, goToi, n), M = new T.Matrix4(); let k = 0; for (let i = 0; i < 60 && k < n; i++) { const x = -4.6 + i * .158; if ([-2.05, 2.02].some(c => Math.abs(x - c) < .2)) continue; m.setMatrixAt(k++, M.makeTranslation(x, SAN + .07, -1.42)); } m.count = k; m.castShadow = true; nha.add(m, hop(9.5, .06, .10, goToi, 0, SAN + .60, -1.42), hop(9.5, .05, .09, goToi, 0, SAN + .05, -1.42)); }
      // mành tre cuốn lưng chừng
      const tre = toTranh(256, 256, (x, w) => { for (let i = 0; i < 32; i++) { const k = ngau(); x.fillStyle = `hsl(${33 + k * 8},${38 + k * 14}%,${30 + ngau() * 16}%)`; x.fillRect(0, i * 8, w, 7); x.fillStyle = 'rgba(20,10,4,.75)'; x.fillRect(0, i * 8 + 7, w, 1.4); } for (const X of [40, 128, 216]) { x.fillStyle = 'rgba(40,20,10,.8)'; x.fillRect(X, 0, 5, w); } });
      const manh = (x, rong, cao) => { const p = luoi(new T.PlaneGeometry(rong, cao), new T.MeshStandardMaterial({ map: tre, roughness: .8, side: T.DoubleSide })); p.position.set(x, 2.76 - cao / 2, -1.34); const o = luoi(new T.CylinderGeometry(.075, .075, rong + .04, 16).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ map: tre, roughness: .7 })); o.position.set(x, 2.76 - cao, -1.32); nha.add(p, o); for (const k of [-.36, .36]) { const d = luoi(new T.CylinderGeometry(.008, .008, .7, 6), datNung, false); d.position.set(x + rong * k, 2.76 - cao + .3, -1.23); nha.add(d); } };
      manh(-3.4, 2.3, .46); manh(3.35, 2.2, .30); }

    /* ---------- vườn chuối dưới trăng ---------- */
    const vuon = new T.Group(); s.add(vuon); const laChuoi = [];
    { const troi = new T.Mesh(new T.PlaneGeometry(30, 14), new T.ShaderMaterial({ depthWrite: false, uniforms: {}, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} void main(){ vec3 c=mix(vec3(.010,.030,.026),vec3(.003,.014,.017),smoothstep(.36,.80,u.y)); vec2 q=(u-vec2(.30,.60))*vec2(30.,14.); float d=length(q); c+=vec3(.045,.080,.066)*exp(-d*.42); c+=vec3(.014,.036,.032)*exp(-d*.14);
      vec2 g=u*vec2(150.,70.); float s=step(.988,h(floor(g))); s*=smoothstep(.085,.02,length(fract(g)-.5)); c+=s*vec3(.55,.58,.48)*smoothstep(.45,.7,u.y); vec2 m=(u-vec2(.574,.452))*vec2(30.,14.); float r=length(m), e=fwidth(r)+.004, v=.5+.5*sin(m.x*7.+sin(m.y*5.)*1.6)*sin(m.y*6.+1.); c+=vec3(.115,.112,.070)*exp(-max(0.,r-.40)*2.4)+vec3(.022,.034,.026)*exp(-r*.6); c=mix(vec3(.86,.72,.42)*(.80+.20*smoothstep(.15,.6,v)),c,smoothstep(.40-e,.40+e,r)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); troi.position.set(0, 2.6, -8); vuon.add(troi);
      const la = toTranh(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const m = w / 2, be = t => m * .92 * Math.pow(Math.sin(Math.PI * Math.pow(t, .72)), .62); x.save(); x.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60; x[i ? 'lineTo' : 'moveTo'](m - be(t), h - t * h); } for (let i = 60; i >= 0; i--) { const t = i / 60; x.lineTo(m + be(t), h - t * h); } x.closePath(); x.clip(); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#3f6a24'); g.addColorStop(.5, '#6c8f33'); g.addColorStop(1, '#2f5520'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) { const y = i / 90 * h * 1.2; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(m, y); x.quadraticCurveTo(m + k * w * .25, y - 22, m + k * w * .5, y - 26); x.strokeStyle = i % 2 ? 'rgba(18,44,16,.45)' : 'rgba(176,204,96,.22)'; x.lineWidth = 1.6; x.stroke(); } } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const k = ngau() < .5 ? -1 : 1, y = h * (.15 + ngau() * .7), d = w * (.18 + ngau() * .22); x.beginPath(); x.moveTo(m + k * w * .52, y - 30); x.lineTo(m + k * (w * .5 - d), y); x.lineTo(m + k * w * .52, y - 14 + ngau() * 12); x.fill(); } x.restore(); x.fillStyle = '#b9c77a'; x.fillRect(m - 3, 0, 6, h); });
      const mLa = new T.MeshStandardMaterial({ map: la, alphaTest: .5, side: T.DoubleSide, roughness: .55, emissive: '#1d4a2c', emissiveMap: la, emissiveIntensity: .55 });
      const hinhLa = (() => { const g = new T.PlaneGeometry(.62, 2.3, 4, 12).translate(0, 1.15, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 2.3, x = p.getX(i); p.setZ(i, 1.45 * Math.pow(y, 1.55) - Math.abs(x) * .30); p.setY(i, 1.75 * y - 1.25 * y * y * y); } g.computeVertexNormals(); return g; })();
      const cay = (x, z, cao, n, f) => { const c = new T.Group(); c.position.set(x, SAN - .3, z); const t = luoi(new T.CylinderGeometry(.085, .13, cao, 10), tho('#3c4a26', { emissive: '#0c1c12' }), false, false); t.position.y = cao / 2; c.add(t); for (let i = 0; i < n; i++) { const l = new T.Mesh(hinhLa, mLa), k = .8 + ngau() * .45; l.position.y = cao - .05; l.rotation.set(0, f + i / n * TAU + ngau() * .5, 0); l.rotateX(-.05 - ngau() * .42); l.scale.set(k, k, k); l.userData.r0 = l.rotation.clone(); c.add(l); laChuoi.push(l); } vuon.add(c); };
      cay(-2.75, -2.7, 1.25, 9, .4); cay(-1.55, -4.3, 2.3, 8, 1.4); cay(2.85, -2.9, 1.15, 9, 0); cay(4.7, -4.0, 1.9, 8, 2); cay(1.35, -4.9, 2.5, 7, .8); if (!nhe) { cay(-4.6, -3.8, 1.8, 8, .2); cay(3.6, -5.4, 2.9, 7, .5); }
      const dat = new T.Mesh(new T.PlaneGeometry(30, 9).rotateX(-Math.PI / 2), tho('#16261a', { roughness: 1 })); dat.position.set(0, SAN - .3, -6); vuon.add(dat);
      const bui = new T.InstancedMesh(new T.IcosahedronGeometry(.5, nhe ? 4 : 8), tho('#0e2016', { roughness: 1 }), 26), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < 26; i++) { const k = .6 + ngau() * .8; M.compose(new T.Vector3(-6.4 + i * .52, SAN - .1 + ngau() * .15, -5.4 + ngau() * .7), q.setFromEuler(e.set(ngau() * 3, ngau() * 3, 0)), new T.Vector3(k, k * .75, k)); bui.setMatrixAt(i, M); } vuon.add(bui); }

    /* ---------- bếp trà, chum vại ---------- */
    const mThan = new T.MeshBasicMaterial({ color: '#ff6a1e' }), bep = new T.Group(); nha.add(bep); 
    { const lo = tien([[.0, .02], [.16, .02], [.20, .05], [.225, .16], [.245, .25], [.225, .27], [.19, .235], [.17, .18], [0, .17]], datNung); const than = luoi(new T.CircleGeometry(.175, 24).rotateX(-Math.PI / 2), mThan, false, false); than.position.y = .205;
      const cua = luoi(new T.CircleGeometry(.062, 20, 0, Math.PI), mThan, false, false); cua.position.set(0, .075, .222); cua.rotation.x = -.13;
      const am = tien([[0, 0], [.13, 0], [.165, .035], [.175, .09], [.15, .15], [.09, .185], [.085, .195], [0, .20]], menNau); am.position.y = .27; const nap_ = tien([[0, .03], [.018, .028], [.022, .012], [.05, .006], [.085, 0]], menNau, 24); nap_.position.y = .465;
      const voi = luoi(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.13, .08, 0), new T.Vector3(.20, .10, 0), new T.Vector3(.235, .17, 0), new T.Vector3(.265, .195, 0)]), 14, .022, 10), menNau); voi.position.y = .27;
      const quai = luoi(new T.TorusGeometry(.135, .013, 8, 24, Math.PI), dong); quai.position.y = .43; quai.rotation.y = .3;
      for (let i = 0; i < 3; i++) { const c = hop(.045, .06, .045, datNung, Math.cos(i * TAU / 3) * .20, .275, Math.sin(i * TAU / 3) * .20); bep.add(c); }
      bep.add(lo, than, cua, am, nap_, voi, quai); const v = vetToi(.42, .36, .8); v.position.y = .003; bep.add(v); bep.children.forEach(x => { if (x !== v) x.position.y += .0; }); }
    const loLua = new T.PointLight('#ff7a30', 1, 2.6, 1.9);  s.add(loLua);
    { const khay = tien([[0, .012], [.20, .012], [.215, .03], [.225, .03], [.225, .0], [0, 0]], then, 36); khay.position.set(-1.10, 0, 1.36); nha.add(khay); for (const [x, z] of [[-1.18, 1.32], [-1.03, 1.36], [-1.12, 1.46]]) { const c = tien([[0, .006], [.026, .006], [.030, .018], [.044, .05], [.047, .058], [.043, .058], [.028, .022], [0, .018]], su, 24); c.position.set(x, .012, z); const n = luoi(new T.CircleGeometry(.040, 20).rotateX(-Math.PI / 2), tho('#7a4a14', { roughness: .1 }), false); n.position.set(x, .058, z); nha.add(c, n); }
      const chum = (x, z, k, m) => { const c = tien([[0, 0], [.17, 0], [.24, .10], [.285, .26], [.27, .42], [.20, .53], [.165, .56], [.19, .60], [.20, .615], [.17, .62], [.15, .57], [.15, .5]], m, 36); c.position.set(x, SAN, z); c.scale.setScalar(k); nha.add(c); const v = vetToi(.5 * k, .45 * k, .8); v.position.set(x, SAN + .006, z); nha.add(v); };
      chum(-2.62, -.55, 1.25, menNau); chum(-3.25, -.2, .85, datNung); chum(2.72, -.75, 1.35, datNung); chum(3.35, -.45, .95, men); chum(3.0, .05, .62, menNau); }

    /* ---------- đèn ---------- */
    const chinh = new T.SpotLight('#ffe9cd', 1, 16, .98, .75, 1.7); chinh.castShadow = true; { const k = nhe ? 1024 : 2048; chinh.shadow.mapSize.set(k, k); chinh.shadow.camera.near = 1; chinh.shadow.camera.far = 9; chinh.shadow.radius = 3; chinh.shadow.bias = -.0005; chinh.shadow.normalBias = .02; }
    const lap = new T.PointLight('#ffd5a3', 1, 9, 1.6), trang = new T.DirectionalLight('#a9e0d2', 1), truoc = new T.DirectionalLight('#ffe6c8', 1), nenSang = new T.HemisphereLight('#fff0dd', '#4a2616', 1), loHong = new T.PointLight('#ff6a22', 0, 5, 1.5);
    s.add(chinh, chinh.target, lap, trang, truoc, nenSang, loHong);

    /* ---------- chiếc đĩa sau lưng bà: cùng số đo với bàn tròn ---------- */
    const lung = new T.Group(); s.add(lung); lung.position.z = -.9;
    { const h = new T.CircleGeometry(1.04, 72), u = h.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * .985 + .0075, u.getY(k) * .985 + .0075);
      const mC = tho('#2a0f08', { roughness: .6 }), dia = luoi(h, matTranh(nap(window.TRANH_DIA), { roughness: .3 }), false), vien = luoi(new T.TorusGeometry(1.05, .042, 12, 72), vang), sau = luoi(new T.CircleGeometry(1.05, 48).rotateY(Math.PI), mC);
      const c = new T.Shape(); c.moveTo(-.78, 0); c.lineTo(.78, 0); c.bezierCurveTo(.8, .1, .62, .1, .56, .2); c.bezierCurveTo(.5, .34, .3, .3, 0, .3); c.bezierCurveTo(-.3, .3, -.5, .34, -.56, .2); c.bezierCurveTo(-.62, .1, -.8, .1, -.78, 0);
      const chan = luoi(new T.ExtrudeGeometry(c, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.08), mC, false); dia.position.z = .02; for (const x of [dia, vien, sau]) x.position.y = 1.26; lung.add(dia, vien, sau, chan); }

    /* ---------- bà Nhân và đồ nghề ---------- */
    const N = window.NGUOI && (nhe ? window.NGUOI['nhan-tuong-nhe'] || window.NGUOI['nhan-tuong'] : window.NGUOI['nhan-tuong'] || window.NGUOI['nhan-tuong-nhe']), ba = new T.Group(), nut = {}; s.add(ba);
    const than = N.tao(T); nheHoa(than); ba.add(than); than.traverse(x => { if (['than', 'dau', 'tayPhai', 'tayTrai'].includes(x.name)) { nut[x.name] = x; x.userData.goc0 = x.rotation.clone(); } });
    { const v = vetToi(1.5, 1.15, .85); v.position.set(0, .004, .05); ba.add(v); }
    const nghe = new T.Group(), doNghe = N.doNghe(T); nheHoa(doNghe); nghe.add(doNghe); s.add(nghe); { const v = vetToi(.5, .4, .55); v.position.y = .004; nghe.add(v); }

    /* ---------- bàn xoay và khuôn mặt đất ---------- */
    const KD = .60, dat = window.taoTuongDat(T, { ban: nhe ? 'nhe' : 'ky' }), xoay = new T.Group(), cho_ = new T.Group(), dau = new T.Group(); s.add(cho_); cho_.add(xoay); xoay.add(dau); dau.add(dat.nhom); dau.scale.setScalar(KD); dat.u.nung.value = 0;
    { const tru = tien([[0, 0], [.255, 0], [.262, .012], [.235, .040], [.20, .05]], goToi, 40), mam = tien([[0, .06], [.33, .06], [.345, .05], [.345, .012], [.33, 0], [0, 0]], go, 56), vien = luoi(new T.TorusGeometry(.345, .008, 8, 64).rotateX(Math.PI / 2), dong, false); mam.position.y = .04; vien.position.y = .07; xoay.add(mam, vien); cho_.add(tru);
      const khuon = tien([[0, .035], [.02, .035], [.205, .034], [.215, .05], [.200, .075], [.176, .088], [.160, .088]], tho('#3a2318', { roughness: .62 }), 40); khuon.position.y = .065; khuon.userData.co = 1; xoay.add(khuon); dat.vanhCo = khuon;   // vòng đất đỡ cổ tượng
      for (let i = 0; i < 5; i++) { const g = new T.SphereGeometry(.03 + ngau() * .022, 12, 8), c = luoi(g, khuon.material), a = 1.9 + i * .33; c.scale.y = .6; c.position.set(Math.sin(a) * .28, .115, Math.cos(a) * .28); xoay.add(c); }
      const bat = tien([[0, .012], [.07, .012], [.08, .03], [.125, .085], [.132, .10], [.122, .10], [.075, .04], [0, .034]], men, 32), nuoc = luoi(new T.CircleGeometry(.112, 28).rotateX(-Math.PI / 2), tho('#5a4534', { roughness: .06 }), false); nuoc.position.y = .078; const b = new T.Group(); b.add(bat, nuoc); b.position.set(-.50, 0, .34); cho_.add(b); cho_.userData.bat = b;
      const v = vetToi(.60, .56, .95); v.position.y = .005; cho_.add(v); const v2 = vetToi(.30, .26, .9); v2.position.set(-.50, .004, .34); cho_.add(v2); b.userData.bong = v2; }
    dau.position.y = .10 + .93 * KD - .012;

    // tàn lửa bay lên lúc nung
    const SO_TAN = 70, tan = (() => { const g = new T.BufferGeometry(), p = new Float32Array(SO_TAN * 3), f = new Float32Array(SO_TAN); for (let i = 0; i < SO_TAN; i++) { p[i * 3] = (ngau() - .5) * 1.1; p[i * 3 + 1] = ngau() * 1.7; p[i * 3 + 2] = (ngau() - .5) * .9; f[i] = ngau() * 9; } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('f', new T.BufferAttribute(f, 1));
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, s: { value: 6 } }, vertexShader: 'attribute float f; uniform float t, s; varying float v; void main(){ vec3 p = position; float k = fract(p.y / 1.7 + t * (.16 + fract(f) * .16)); p.y = k * 1.7; p.x += sin(t * 1.3 + f * 4.) * .07 * k; v = sin(k * 3.1416) * (.55 + .45 * sin(t * 9. + f * 7.)); vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = s * (.5 + fract(f * 3.7)); }', fragmentShader: 'uniform float a; varying float v; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .5, .14) * smoothstep(.5, .0, d) * v * a * 1.6, 1.); }' }), x = new T.Points(g, m); x.frustumCulled = false; x.visible = false; x.position.y = .1; cho_.add(x); return x; })();

    const u = { nha: { value: mau('#fff') }, vuon: { value: mau('#fff') }, ba: { value: mau('#fff') }, dia: { value: mau('#fff') }, nghe: { value: mau('#fff') } };
    riengSang(nha, u.nha); riengSang(vuon, u.vuon); riengSang(ba, u.ba); riengSang(lung, u.dia); riengSang(nghe, u.nghe);

    /* ---------- bày chỗ theo màn ngang hay màn dọc ---------- */
    let hep = null; const CHO = new T.Vector3();
    function boTri(h) { if (h === hep) return; hep = h; if (h) { CHO.set(.80, 0, 1.02); nghe.position.set(-.62, 0, 1.12); nghe.rotation.y = .25; nghe.scale.setScalar(.9); } else { CHO.set(1.50, 0, .78); nghe.position.set(-.34, 0, 1.24); nghe.rotation.y = .16; nghe.scale.setScalar(1); } bep.position.set(h ? -1.5 : .56, 0, h ? .5 : 1.30); loLua.position.set(bep.position.x, .32, bep.position.z + .16); cho_.position.copy(CHO); cho_.userData.bat.visible = cho_.userData.bat.userData.bong.visible = !h; }
    boTri(false);

    /* ---------- máy quay ----------
       S: điểm ảnh cho một đơn vị ở điểm ngắm; cx, cy: điểm ngắm rơi vào đâu; az: máy vòng sang bên (radian); goc: độ chúc; xa: khoảng cách; px, py, pz: điểm ngắm; n: 0 nhìn cả nhà, 1 nhìn khuôn mặt đất */
    const K = { S: 280, cx: 500, cy: 470, az: 0, goc: 8, xa: 9, px: 0, py: 1, pz: .1, n: 0 }, D = { ...K }, SO = Object.keys(K); let W = 1440, H = 900, net = 1, may = null, sat = 0, yaw = -.30, yawDich = -.30, keoGiu = 0, nap2 = 0;
    const tiLe = () => Math.max(.85, Math.min(window.devicePixelRatio || 1, nhe ? 1.6 : 2) * net), kichThuoc = () => { r.setDrawingBufferSize(W, H, tiLe()); tan.material.uniforms.s.value = 7 * tiLe(); };
    const nhin = { x: 0, y: -.1, dx: 0, dy: -.1, tu: 99 }, P = new T.Vector3(), mat = new T.Vector3(), mat2 = new T.Vector3();
    // điểm ngắm trên khuôn mặt đất, y tính theo thước của khuôn mặt
    const diemMat = y => [CHO.x, CHO.y + dau.position.y + y * KD, CHO.z];
    function datMay() {
      const a = K.goc * DO, b = K.az, ca = Math.cos(a) * K.xa; P.set(K.px, K.py, K.pz); cam.fov = 2 * Math.atan(H / 2 / (K.S * K.xa)) / DO; cam.aspect = W / H; cam.near = Math.max(1, K.xa - 7.6); cam.far = 30;
      cam.position.set(P.x + Math.sin(b) * ca, P.y + Math.sin(a) * K.xa, P.z + Math.cos(b) * ca); cam.lookAt(P); cam.setViewOffset(W, H, W / 2 - K.cx, H / 2 - K.cy, W, H);
    }

    /* ---------- lò nung: k chạy 0..1 trong một lượt ---------- */
    let lo = null, loSang = 0;
    const SANG = { chinh: 58, lap: 15, trang: .95, truoc: .8, nen: .46, moi: .58 }; let t = 0, van = 0, thap = null, nghi = 0, bongDoi = true;
    const lapGiu = (dt, v) => giam ? 1 : 1 - Math.exp(-dt * v);
    function capNhat(dt) {
      t += dt; const nhip = giam ? 0 : 1;
      if (may) { may.t += dt; const k = kep((may.t - may.tre) / may.dai, 0, 1), e = may.nhip(k); for (const x of SO) K[x] = x === 'S' || x === 'xa' ? Math.exp(noi(Math.log(may.K0[x]), Math.log((may.dich || D)[x]), e)) : noi(may.K0[x], (may.dich || D)[x], e); sat = noi(may.k0, may.k1, e); if (k >= 1) { const x = may.xong; may = may.giu ? { ...may, xong: null } : null; if (x) x(); } }
      if (thap) { thap.t += dt; const k = thap.t / 1.5; van = giam ? 1 : mem(k); if (k >= 1 || giam) { van = 1; thap = null; } }
      const n = mem(K.n), l = loSang;
      // lửa
      if (lo) { lo.t += dt; const k = kep(lo.t / lo.dai, 0, 1); dat.u.nung.value = giam ? 1 : mem(kep((k - .12) / .60, 0, 1)); loSang = giam ? 0 : mem(kep(k / .16, 0, 1)) * (1 - mem(kep((k - .66) / .34, 0, 1))); if (k >= 1) { dat.u.nung.value = 1; loSang = 0; const x = lo.xong; lo = null; x(); } bongDoi = true; }
      dat.u.lo.value = l * (1 + nhip * .10 * Math.sin(t * 13) + nhip * .07 * Math.sin(t * 7.3)); dat.vanhCo.material.color.set('#3a2318').lerp(mau('#8a4526'), dat.u.nung.value); tan.visible = l > .01; tan.material.uniforms.t.value = t; tan.material.uniforms.a.value = l;
      // khuôn mặt đất xoay theo bàn
      if (!keoGiu) yaw = noi(yaw, yawDich, lapGiu(dt, 4.2)); if (Math.abs(yaw - yawDich) > .0005) bongDoi = true; xoay.rotation.y = yaw + nhip * (1 - n) * Math.sin(t * .35) * .05; if (n < .99) bongDoi = true;
      if (dat.buoc(dt)) bongDoi = true;
      // bà: thở, nhìn khách, lúc nặn thì ngó sang khuôn mặt đất
      if (nhin.tu > 4) { nhin.dx = nhip * Math.sin(Math.floor(t / 5) * 91.7) * .22; nhin.dy = -.1; } nhin.tu += dt; nhin.x = noi(nhin.x, nhin.dx, lapGiu(dt, 3)); nhin.y = noi(nhin.y, nhin.dy, lapGiu(dt, 3));
      const im = 1 - sat, th = nhip * im * Math.sin(t * 1.35), th2 = nhip * im * Math.sin(t * .77); than.scale.set(1 + th * .003, 1 + th * .005, 1 + th * .006);
      const sang = Math.atan2(CHO.x, CHO.z) * .42, ngo = im * noi(.30, 1, n), qy = im * (noi(nhin.x * .30, .34, n)); ba.rotation.y = im * noi(.10, .26, n);
      if (nut.dau) { const g = nut.dau.userData.goc0; nut.dau.rotation.set(g.x + noi(noi(.02 - nhin.y * .06, .10, n), -.045, sat) + th * .009, g.y + qy, g.z - qy * .12 + th2 * .016); }
      if (than.userData.nhin) { mat.copy(cam.position); mat2.set(CHO.x, CHO.y + dau.position.y, CHO.z + .3); mat.lerp(mat2, n * .9); than.userData.nhin(mat); }
      if (nut.tayPhai) { const g = nut.tayPhai.userData.goc0; nut.tayPhai.rotation.set(g.x - im * noi(.05, .10, n) + th * .010, g.y + th2 * .010, g.z); }
      if (nut.tayTrai) { const g = nut.tayTrai.userData.goc0; nut.tayTrai.rotation.set(g.x - im * .03 + th2 * .010, g.y, g.z + th * .008); }
      for (let i = 0; i < laChuoi.length; i++) { const x = laChuoi[i], g = x.userData.r0; x.rotation.x = g.x + nhip * Math.sin(t * .6 + i * 1.3) * .025; x.rotation.z = g.z + nhip * Math.sin(t * .47 + i) * .03; }
      // đèn: ngồi xem thì đèn treo trên đầu bà; nặn thì đèn hạ xuống soi chéo khuôn mặt đất cho thấy rõ khối
      const run = nhip ? 1 + Math.sin(t * 9.3) * .006 + Math.sin(t * 3.1) * .012 : 1, e = van * run, az = K.az, sx = Math.sin(az), cx_ = Math.cos(az), cy = CHO.y + dau.position.y;
      chinh.position.set(noi(.1, CHO.x + sx * 2.1 - cx_ * 1.75, n), noi(4.7, cy + 1.95, n), noi(2.0, CHO.z + cx_ * 2.1 + sx * 1.75, n)); chinh.target.position.set(noi(.35, CHO.x, n), noi(.45, cy, n), noi(-.1, CHO.z, n)); chinh.angle = noi(.98, .36, n); chinh.intensity = noi(SANG.chinh, 18, n) * e * (1 - l * .72); chinh.color.set('#ffe9cd'); chinh.shadow.radius = noi(2.4, 7, n);
      lap.position.set(.1, 2.7, 1.3); lap.intensity = SANG.lap * e * (1 - n * .72) * (1 - l * .5); trang.position.set(CHO.x + sx * -3 + cx_ * 5, 5, CHO.z - cx_ * 6 + 1); trang.target.position.set(noi(0, CHO.x, n), .8, 0); trang.target.updateMatrixWorld(); trang.intensity = SANG.trang * noi(.4, 1, van) * noi(1, 1.35, n) * (1 - l * .6);
      truoc.position.set(sx * 8 + 1.5, 2.6, cx_ * 8); truoc.intensity = noi(SANG.truoc, 1.2, n) * e * (1 - l * .7); nenSang.groundColor.setRGB(noi(.069, .30, n), noi(.019, .125, n), noi(.008, .055, n)); nenSang.intensity = SANG.nen * noi(1, 1.55, n) * noi(.12, 1, van) * (1 - l * .5); s.environmentIntensity = SANG.moi * noi(.12, 1, van) * (1 - l * .45);
      loHong.position.set(CHO.x + sx * 1.3 - cx_ * .9, CHO.y + .75, CHO.z + cx_ * 1.3 + sx * .9); loHong.intensity = l * 1.5 * (1 + nhip * .12 * Math.sin(t * 11)); const than_ = 1 + nhip * (.10 * Math.sin(t * 5.1) + .08 * Math.sin(t * 8.7)); loLua.intensity = 1.5 * than_ * van * (1 - n * .82); mThan.color.setRGB(1.5 * than_, .42 * than_, .10);
      const d = noi(1, .32, n) * (1 - l * .45), c = (x, k) => x.value.setRGB(k, k * noi(.94, 1, Math.min(1, k)), k * noi(.88, 1, Math.min(1, k))); const k0 = noi(1, .5, sat); c(u.nha, d * k0); c(u.vuon, noi(1, .62, n) * (1 - l * .3) * k0); c(u.ba, noi(1.02, .50, n) * (1 - l * .3)); c(u.dia, noi(1, .40, n) * (1 - l * .3)); c(u.nghe, noi(1, .30, n) * k0);
      datMay();
    }

    /* ---------- vòng vẽ, chỉ chạy khi nhìn thấy; máy đuối thì bớt nét (cách của ban-tron/sanh.js) ---------- */
    const dang = { hien: true, tab: !document.hidden, mat: false, san: false }; let truocDo = 0, idKhung = 0, dem = 0, nhipDo = [], tongDo = 0, chinhTu = 0;
    function tuChinh(n, ms) {
      if (n < chinhTu) { nhipDo = []; tongDo = 0; return; } nhipDo.push(ms); tongDo += ms; if (nhipDo.length < 45 && (tongDo < 2000 || nhipDo.length < 8)) return;
      const d = nhipDo.sort((x, y) => x - y).slice(0, Math.ceil(nhipDo.length * .92)), a = d.reduce((x, y) => x + y, 0) / d.length; nhipDo = []; tongDo = 0; if (a < 18.4 || a > 600) return;
      if (chinh.shadow.mapSize.x > 1024 && net < .9) { chinh.shadow.mapSize.set(1024, 1024); if (chinh.shadow.map) chinh.shadow.map.dispose(); chinh.shadow.map = null; } else if (net > .55) { const cu = tiLe(); net *= a > 60 ? .6 : .82; if (tiLe() < cu) kichThuoc(); } else if (a > 150 && api.khiDuoi) api.khiDuoi();
    }
    function veKhung() { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = bongDoi || !!may || (dem++ % 3) === 0; bongDoi = false; r.render(s, cam); }
    function ve(n) {
      idKhung = 0; if (!dang.san || !dang.hien || !dang.tab || dang.mat) return; const dt = Math.min(.05, (n - truocDo) / 1000 || .016); if (truocDo && !giam) { api.nhip.push(n - truocDo); if (api.nhip.length > 240) api.nhip.shift(); tuChinh(n, n - truocDo); if (!dang.san) return; } truocDo = n;
      capNhat(dt); veKhung(); if (!giam || may || lo || thap || dat.dangNan()) idKhung = requestAnimationFrame(ve);
    }
    function chay() { if (!idKhung && dang.san) { truocDo = 0; idKhung = requestAnimationFrame(ve); } }
    document.addEventListener('visibilitychange', () => { dang.tab = !document.hidden; chay(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dang.mat = true; if (api.khiMat) api.khiMat(); });
    canvas.addEventListener('webglcontextrestored', () => { dang.mat = false; chinh.shadow.map = null; s.environment = moiTruong(); bongDoi = true; chay(); if (api.khiLai) api.khiLai(); });

    const luot = (dich, dai, tre, k1, xong, giu) => { may = { t: 0, tre: giam ? 0 : tre || 0, dai: giam ? .001 : dai, K0: { ...K }, dich, k0: sat, k1, nhip: mem, xong, giu }; chinhTu = performance.now() + 2500; chay(); };
    const api = {
      K, nhip: [], KD, diemMat, boTri,
      kichThuoc(w, h) { W = Math.max(2, w); H = Math.max(2, h); kichThuoc(); chay(); },
      /** đặt khung hình; ngay = true thì nhảy tới luôn, không thì lướt tới trong dai giây */
      khung(k, ngay, dai = 1.15) { let doi = false; for (const x of SO) if (k[x] !== undefined) { if (Math.abs(D[x] - k[x]) > 1e-4) doi = true; D[x] = k[x]; } if (may && may.giu) return; if (ngay) { if (!may) Object.assign(K, D); chay(); } else if (doi) luot(null, dai, 0, 0); },
      nan(thanh, ngay, giay) { dat.nan(thanh, ngay || giam, giay); bongDoi = true; chay(); },
      /** quay khuôn mặt đất: goc tính bằng độ so với hướng nhìn thẳng vào máy quay */
      xoay(goc, ngay) { yawDich = D.az + goc * DO; if (ngay || giam) yaw = yawDich; bongDoi = true; chay(); }, xoayNghi() { yawDich = -.30; chay(); },
      keo(dx) { keoGiu = 1; yaw = kep(yaw + dx, D.az - 1.9, D.az + 1.9); yawDich = yaw; bongDoi = true; chay(); }, thaKeo() { keoGiu = 0; }, goc: () => (yawDich - D.az) / DO,
      nung(b) { dat.u.nung.value = b ? 1 : 0; loSang = 0; lo = null; bongDoi = true; chay(); }, daNung: () => dat.u.nung.value > .5,
      dotLo(dai = 4.6) { return new Promise(ok => { lo = { t: 0, dai: giam ? .001 : dai, xong: ok }; chinhTu = performance.now() + dai * 1000 + 1500; chay(); }); },
      nhin(x, y) { nhin.dx = kep(x, -1, 1); nhin.dy = kep(y, -1, 1); nhin.tu = 0; if (giam) chay(); }, thoiNhin() { nhin.tu = 9; },
      hien(b) { dang.hien = b; chay(); }, thoi() { dang.san = false; r.dispose(); },
      /** chỗ của một điểm trên khuôn mặt đất, tính bằng điểm ảnh của canvas; y theo thước của khuôn mặt, x cũng vậy */
      diem(x, y, z = .5) { mat.set(x, y, z).multiplyScalar(KD); mat.y += dau.position.y; mat.applyAxisAngle(new T.Vector3(0, 1, 0), xoay.rotation.y).add(CHO); mat.project(cam); return [(mat.x + 1) / 2 * W, (1 - mat.y) / 2 * H]; },
      /* nối với bàn tròn, xem ../chung/chuyen-canh.js */
      datSat(g) { const dich = { S: g.S, cx: g.cx, cy: g.cy, az: 0, goc: g.goc || 10, xa: g.xa || 8.2, px: 0, py: 1, pz: .1, n: 0 }; Object.assign(K, dich); may = { t: 1, tre: 0, dai: 1, K0: dich, dich, k0: 1, k1: 1, nhip: x => x, xong: null, giu: true }; sat = 1; van = 1; thap = null; chinhTu = performance.now() + 4000; capNhat(.0001); bongDoi = true; veKhung(); chay(); },
      luiRa(dai = 1.35, tre = .1) { luot(null, dai, tre, 0); },
      tienSat(g, dai = .75) { return new Promise(ok => luot({ S: g.S, cx: g.cx, cy: g.cy, az: 0, goc: g.goc || 10, xa: g.xa || 8.2, px: 0, py: 1, pz: .1, n: 0 }, dai, 0, 1, ok, true)); },
      dangNguoi: () => ({ renderer: r, scene: s, camera: cam, vat: [ba] }), veNgay() { capNhat(.0001); bongDoi = true; veKhung(); },
      thapDen() { if (van < 1) thap = { t: 0 }; chay(); }, denSan() { van = 1; thap = null; },
      khiMat: null, khiLai: null, khiDuoi: null, _: { r, s, cam, dat, SANG, D, chinh, u }
    };
    api.sanSang = Promise.all(cho).then(() => { capNhat(.0001); return r.compileAsync(s, cam).catch(() => {}); }).then(() => { dang.san = true; bongDoi = true; chinhTu = performance.now() + 3000; });
    return api;
  };
})();
