/* CHUYỂN CẢNH giữa bàn tròn và phòng riêng của từng thầy. Một cú máy liền, dùng chung cho cả năm trang con.

   Đi:  bàn tròn tiến sát thầy, khung hình cuối được cất tạm -> trang con phủ khung ấy lên ngay lần vẽ đầu -> người hoà sang cảnh mới -> vành đĩa sau lưng
        thầy nở ra, phòng riêng lộ dần bên trong -> máy quay lướt về chỗ ngồi thường, tờ phiếu trượt lên.
   Về:  trang con lướt lại sát thầy, vành đĩa khép vào -> bàn tròn mở ở đúng tư thế ngồi sát ấy rồi lùi ra.

   CÁCH NẠP: thẻ script thường trong <head>, KHÔNG defer, đặt TRƯỚC các thẻ css, nhất là trước thẻ phông của Google:
        <script src="../chung/chuyen-canh.js"></script>
        <link rel="stylesheet" href="https://fonts.googleapis.com/…">  <link rel="stylesheet" href="kieu.css">
   (Trình duyệt giữ script lại cho tới khi mọi css đứng trước nó nạp xong. Để sau thẻ phông thì hôm nào máy chủ phông chậm, khung cũ không lên được. Để trước thì tệp này còn canh giúp:
   phông chậm quá thì cho nạp nền, xong bắn sự kiện 'phong-xong' lên window, ai vẽ chữ bằng canvas thì nghe mà vẽ lại.)
   Chỉ nạp thôi là khung cũ đã được phủ. Tệp này thiếu hay hỏng thì window.ChuyenCanh không có, liên kết vẫn chạy như thường: luôn kiểm trước khi gọi.

   ============ TRANG CON CẦN LÀM GÌ (ví dụ đủ dùng, môn 'tarot') ============

   // 1. Lúc nạp, gọi MỘT lần, càng sớm càng tốt. Vào thẳng trang (không từ bàn tròn) thì c.thay là null và mọi Promise xong ngay.
   const CC = window.ChuyenCanh; let baoSan, baoHong;
   const c = CC && CC.den({
     sanSang: new Promise((ok, hong) => { baoSan = ok; baoHong = hong; }),   // xong khi cảnh 3D đã VẼ khung đầu ở tư thế c.thay; hỏng (reject) thì mở mờ qua ảnh tĩnh
     tam: () => ({ x, y, r }),                                               // chiếc đĩa sau lưng thầy đang ở đâu trên màn (điểm ảnh css)
     nguoi: () => ({ renderer, scene, camera, vat: [nhomNguoi] }),           // tuỳ chọn, nên có: để cắt đúng dáng người khi hoà. Thiếu thì dùng một vùng bầu dục mềm
     tieuDiem: () => document.querySelector('h1'),                           // tuỳ chọn: tiêu điểm bàn phím đặt vào đâu khi phòng đã mở (thẻ không bấm được thì cho tabindex="-1")
   });

   // 2. Cảnh 3D xong: có c.thay và còn đang phủ (c.con) thì BẮT ĐẦU ở đúng ba số ấy, vẽ một khung, báo xong, rồi mới lướt về bố cục của trang.
   if (c && c.thay && c.con) {
     datMayQuay(c.thay);  veMotKhung();  canvas.style.opacity = 1;  baoSan();
     c.batDau.then(() => luotVe(boCucThuong, 1.2));     // batDau: người đã hoà xong, vành đĩa bắt đầu nở. xong: vành đã ra khỏi màn
   } else { datMayQuay(boCucThuong); if (c) baoSan(); }  // vào thẳng, hoặc nạp quá lâu nên màn phủ đã mở rồi
   // không có WebGL, hay dựng cảnh bị lỗi:  baoHong()

   // 3. Nút về bàn tròn. bamThuong(e) sai khi khách giữ Ctrl, Shift, bấm chuột giữa: cứ để trình duyệt mở thẻ mới.
   nutVe.addEventListener('click', e => {
     if (!CC || !CC.bamThuong(e)) return; e.preventDefault();
     const g = CC.tuTheGan();                            // tư thế sát thầy mà bàn tròn cũng dùng: { S, cx, cy, goc, xa, tam: {x,y,r} }
     CC.di(nutVe.href, { mon: 'tarot', thay: g, tam: g.tam,
       cho: luotVe(g, .8),                               // Promise: máy quay của trang đã tới tư thế ấy. Gọi di() NGAY lúc bấm, đừng đợi
       nguoi: () => ({ renderer, scene, camera, vat: [nhomNguoi] }),   // tuỳ chọn, như ở den()
       chup: () => { veMotKhung(); return canvas; },     // CHỈ canvas cảnh 3D. Không có 3D thì bỏ trống chup, lib tự mờ
       hoan: () => luotVe(boCucThuong, 1.2),            // khách bấm Back/Forward quay lại, hoặc không đi được: đưa cảnh về như cũ
       nhaBoNho: true });                               // tuỳ chọn, nên có nếu trang đã lo việc mất rồi có lại WebGL (webglcontextlost, webglcontextrestored): rời trang thì trả bộ nhớ đồ hoạ
   });

   Ý nghĩa ba số của thay (gốc là chỗ thầy ngồi, y hướng lên, z hướng về khách, đơn vị: thầy cao khoảng 2,1):
     điểm (0, 1, 0.1), ngang ngực thầy, nằm ở (cx, cy) trên màn; ở điểm ấy một đơn vị dài S điểm ảnh.
     Muốn khít hẳn thì dùng luôn máy quay của bàn tròn: chúc xuống goc = 10 độ, cách điểm ấy xa = 8.2 đơn vị, fov = 2·atan(H / 2 / (S·xa)), rồi
       camera.position.set(0, 1 + sin(goc)·xa, .1 + cos(goc)·xa); camera.lookAt(0, 1, .1); camera.setViewOffset(W, H, W/2 - cx, H/2 - cy, W, H).
     Đĩa ở bàn tròn: tâm (0, 1.26, -.88), bán kính cả viền 1,09. Lúc chụp thầy ngồi im: nhìn thẳng, đầu nghiêng x = -0,045, tay ở tư thế gốc, không thở; trang con cũng nên
     bắt đầu im như thế rồi mới cho thở dần, kẻo người giật một nhịp.
     Đọc c.thay đúng lúc sắp vẽ khung đầu (như ở bước 2), đừng đọc sớm: trong lúc đợi, khung cũ vẫn nhích vào rất chậm, và nó dừng hẳn ở lần đọc đầu tiên để ba số khớp với hình.
     Kiểm: chụp màn ngay trước và ngay sau lúc người hoà sang cảnh mới, đầu thầy phải lệch dưới 4 điểm ảnh, cỡ chênh dưới 2%.

   CSS (tuỳ chọn): lúc chuyển cảnh thẻ <html> có data-chuyen = "den" (đang phủ), "mo" (vành sắp ra khỏi màn: cho chữ và phiếu trượt vào), "di" (đang rời), xong thì gỡ hẳn.
     [data-chuyen] canvas { transition: none }
     [data-chuyen=den] .phieu, [data-chuyen=di] .phieu { transform: translateY(130%); opacity: 0 }

   CÁC HÀM: den(o), di(url, o), bamThuong(sựKiện), tuTheGan(W, H).
     den trả về { tu: 'ban-tron' | môn vừa rời | null, mon, thay, con (còn đang phủ), phim (khách đi bằng bàn phím), batDau, xong }.
     di nhận thêm phim: true khi khách bấm bằng bàn phím. Gọi di hai lần liền thì lần sau bị bỏ qua.
   AN TOÀN: phủ quá 6 giây thì tự mở; tab bị ẩn giữa chừng thì mở ngay; giảm chuyển động thì chỉ mờ dưới 200 ms; không đi được trong 8 giây thì gọi hoan().
   RIÊNG TƯ: chỉ canvas 3D được chụp, để tạm trong sessionStorage của thẻ này, đọc xong xoá, quá 20 giây thì bỏ. Firefox mở bằng file:// không cho hai tệp dùng chung kho, hoặc kho đã đầy:
     khi ấy báo nhau bằng đuôi địa chỉ #tu-ban (đọc xong gỡ) và phủ bằng chiếc đĩa vẽ ngay tại chỗ. */
(function () {
  'use strict';
  const goc = document.documentElement, KHOA = 'chuyen-canh', HAN = 20000, NHAC = 700, LAU = 6000, NANG = 390000;
  const O_BAN = /\/ban-tron[\w-]*\//.test(location.pathname);          // trang này là bàn tròn hay trang con
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), noi = (a, b, t) => a + (b - a) * t, mem = t => (t = kep(t, 0, 1), t * t * (3 - 2 * t));
  const duong = u => { try { const x = new URL(u, location.href); return x.host + decodeURIComponent(x.pathname).replace(/index\.html$/, ''); } catch (e) { return ''; } };
  // Firefox coi mỗi tệp file:// là một nhà riêng, không đọc được kho của nhau
  const TEP = location.protocol === 'file:', KHONG_KHO = TEP && /Firefox\//.test(navigator.userAgent), BAO_DUOI = TEP && !/Chrome\//.test(navigator.userAgent);
  const datMoc = v => { goc.dataset.chuyen = v; goc.style.scrollbarColor = v === 'mo' ? '' : '#23100a #150704'; };   // thanh cuộn chìm theo cảnh trong lúc phủ, bề rộng trang giữ nguyên
  const VANH = .74;                                                     // mép trong của vành đĩa so với cả đĩa

  /* ---------- tư thế ngồi sát thầy, tính theo cỡ cửa sổ: hai bên cùng gọi nên luôn khớp ---------- */
  const kemTam = (g, tam) => ({ S: g.S, cx: g.cx, cy: g.cy, goc: 10, xa: 8.2, tam: tam || { x: g.cx, y: g.cy - g.S * .383, r: g.S * .975 } });
  function tuTheGan(W = innerWidth, H = innerHeight) { const S = Math.min(H / 2.72, W / 1.92); return kemTam({ S, cx: W / 2, cy: H / 2 + S * .12 }); }

  /* ---------- đọc tờ báo của trang trước ---------- */
  let vao = null, da = null;
  (function () {
    const h = /^#tu-(ban|mon)\.([\w-]+)$/.exec(location.hash);
    try { const s = sessionStorage.getItem(KHOA); if (s) { sessionStorage.removeItem(KHOA); const o = JSON.parse(s); if (Math.abs(Date.now() - o.luc) < HAN && o.den === duong(location.href)) vao = o; } } catch (e) { /* kho bị khoá */ }
    if (h) { if (!vao) vao = { tu: h[1] === 'ban' ? 'ban-tron' : h[2], mon: h[2], kieu: 'dia' }; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* để nguyên cũng không sao */ } }
    if (vao && giam) vao.kieu = 'mo';
  })();

  /* ---------- tệp phông ở xa: chậm hay treo thì trình duyệt không vẽ gì cả, khung cũ cũng không lên. Quá hạn thì rút ra khỏi hàng chờ, nạp nền rồi gắn lại ---------- */
  setTimeout(() => {
    for (const l of document.querySelectorAll('link[rel=stylesheet][href*="//fonts."]')) if (!l.sheet) { const m = l.cloneNode(); m.media = 'print'; m.onload = () => { m.onload = null; m.media = 'all'; dispatchEvent(new Event('phong-xong')); }; l.replaceWith(m); }
  }, vao ? 300 : 1500);

  /* ---------- tấm phủ ---------- */
  let phu = null, anhPhu = null, henNhac = 0;
  const the = (ten, kieu, ...con) => { const e = document.createElement(ten); e.style.cssText = kieu; e.append(...con); return e; };
  const PHU = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147480000;overflow:hidden;margin:0;padding:0;border:0;', NEN = '#150704';
  // khung cũ đặt vào cửa sổ này: thường là trùng khít; cửa sổ vừa đổi cỡ thì phóng theo cỡ thầy
  const cungCo = v => Math.abs(v.W - innerWidth) < 1 && Math.abs(v.H - innerHeight) < 1;
  function cho(v) { if (cungCo(v)) return { x: 0, y: 0, k: 1 }; const a = v.thay, b = tuTheGan(), k = b.S / a.S; return { x: b.cx - a.cx * k, y: b.cy - a.cy * k, k }; }
  const theVao = () => vao.kieu === 'anh' && cungCo(vao) ? kemTam(vao.thay, vao.tam) : tuTheGan();
  /* Trong lúc đợi trang nạp, khung cũ vẫn nhích vào rất chậm quanh tâm đĩa cho cú máy khỏi đứng khựng. Trang con đọc c.thay lúc nào thì dừng đúng lúc ấy, nên ba số luôn khớp với hình đang thấy. */
  let troi = null, phong = 1;
  function dungTroi() { if (troi) { try { troi.pause(); phong = 1 + (TROI - 1) * (troi.effect.getComputedTiming().progress || 0); phu.trong_.style.transform = `scale(${phong})`; troi.cancel(); } catch (e) { phong = 1; } troi = null; } const g = theVao(), t = g.tam, q = x => ({ x: t.x + (x.x - t.x) * phong, y: t.y + (x.y - t.y) * phong }), d = q({ x: g.cx, y: g.cy }); return kemTam({ S: g.S * phong, cx: d.x, cy: d.y }, { ...t, r: t.r * phong }); }
  const TROI = 1.03;
  function dungPhu() {
    datMoc('den'); phu = the('div', PHU + 'background:' + NEN); phu.id = 'chuyen-canh';
    if (vao.kieu === 'anh') {
      anhPhu = the('img', `position:absolute;display:block;max-width:none;left:0;top:0;width:${vao.W}px;height:${vao.H}px;transform-origin:0 0`);
      anhPhu.decoding = 'sync'; anhPhu.alt = ''; anhPhu.src = vao.anh; phu.append(phu.trong_ = the('div', 'position:absolute;inset:0', anhPhu));
      const dat = () => { if (!anhPhu || phong !== 1) return; const o = cho(vao), t = theVao().tam; anhPhu.style.transform = `translate(${o.x}px,${o.y}px) scale(${o.k})`; phu.trong_.style.transformOrigin = `${t.x}px ${t.y}px`; if (phu.nhac) phu.nhac[0].style.cssText += datVong(t); }; dat(); addEventListener('resize', dat);   // xoay máy, đổi cỡ cửa sổ lúc đang đợi: khung cũ theo cỡ mới
      try { troi = phu.trong_.animate([{ transform: 'scale(1)' }, { transform: `scale(${TROI})` }], { duration: 2600, easing: 'cubic-bezier(.1,.5,.5,1)', fill: 'forwards' }); } catch (e) { /* đứng yên cũng được */ }
      phu.cu = anhPhu;
    } else if (vao.kieu === 'dia') { const m = manVe(); veKin(m.x, vao.mon, tuTheGan().tam); phu.append(phu.cu = m.c); }
    goc.append(phu); for (const l of ['wheel', 'touchmove']) phu.addEventListener(l, e => e.preventDefault(), { passive: false });   // cuộn trang bên dưới lúc này thì thầy lệch khỏi khung cũ
    if (vao.kieu !== 'mo') nhac();
    const thua = () => { if (!da) moMo(); }; setTimeout(thua, LAU + 200); addEventListener('load', () => setTimeout(thua, 1200));   // tệp chạy của trang hỏng, không ai gọi den(): vẫn phải mở
  }
  // quá 0,7 giây: một vệt sáng lướt qua lại trên vành đĩa và dòng chữ nhỏ. Gắn sẵn từ đầu, giờ hiện do CSS giữ (animation-delay), chỉ dùng transform và opacity: trang có kẹt dựng cảnh từ trước mốc ấy thì biển vẫn lên
  const datVong = (t, q = t.r * 1.02) => `;left:${t.x - q}px;top:${t.y - q}px;width:${2 * q}px;height:${2 * q}px`;
  function nhac() {
    if (!phu) return; const t = theVao().tam, c = document.createElement('style');
    c.textContent = '@keyframes cc-luot{from{transform:rotate(-78deg)}to{transform:rotate(78deg)}}@keyframes cc-hien{from{opacity:0}}@keyframes cc-lua{50%{transform:scale(.88,1.12)}}';
    const vong = the('div', `position:absolute${datVong(t)};animation:cc-hien .5s ease-out ${NHAC}ms backwards`); vong.innerHTML = '<svg viewBox="-100 -100 200 200" style="display:block;width:100%;height:100%;overflow:visible;animation:cc-luot 1.5s cubic-bezier(.45,0,.55,1) infinite alternate"><g fill="none" stroke-linecap="round"><path d="M-37-91.6A98.8 98.8 0 0 1 37-91.6" stroke="#ffb14e" stroke-width="2.4" opacity=".5"/><path d="M-20-96.8A98.8 98.8 0 0 1 20-96.8" stroke="#fff0cc" stroke-width="1.5"/></g></svg>';
    const lua = the('span', 'width:9px;height:14px;border-radius:50% 50% 50% 50%/68% 68% 34% 34%;background:#ffc56a;border:2px solid #f08a2e;box-sizing:border-box;transform-origin:50% 100%;animation:cc-lua .5s ease-in-out infinite');
    const chu = the('p', `position:absolute;left:0;right:0;bottom:max(26px,5vh);margin:0;display:flex;gap:10px;align-items:center;justify-content:center;font:500 17px/1.4 Asap,"Segoe UI",system-ui,sans-serif;color:#ffd9a0;text-shadow:0 1px 3px #000;animation:cc-hien .8s cubic-bezier(.7,0,.7,1) ${NHAC}ms backwards`, lua, 'Đang thắp đèn');
    henNhac = setTimeout(() => chu.setAttribute('role', 'status'), NHAC); (phu.trong_ || phu).append(vong); phu.append(c, chu); phu.nhac = [vong, chu];
  }
  const catNhac = () => { clearTimeout(henNhac); if (phu && phu.nhac) for (const e of phu.nhac) { e.style.opacity = getComputedStyle(e).opacity; e.style.animation = 'none'; void e.offsetWidth; e.style.transition = 'opacity .16s'; e.style.opacity = 0; } };   // tắt từ đúng độ sáng đang có: chưa kịp hiện thì không loé lên

  /* ---------- chiếc đĩa vẽ tại chỗ, chỉ khi trình duyệt không cho chuyền khung hình (canvas 2D) ---------- */
  function manVe() {
    const W = innerWidth, H = innerHeight, k = Math.min(window.devicePixelRatio || 1, 2, 2200 / Math.max(W, H)), c = the('canvas', 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d'); x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); x.imageSmoothingQuality = 'high'; return { c, x, W, H };
  }
  const chang = (g, ...m) => { for (let i = 0; i < m.length; i += 2) g.addColorStop(kep(m[i], 0, 1), m[i + 1]); return g; };
  function veToi(x, t) { x.fillStyle = chang(x.createRadialGradient(t.x, t.y, t.r * .5, t.x, t.y, t.r * 3), 0, '#3d150b', .28, '#230c06', .7, NEN, 1, '#0d0403'); x.fillRect(0, 0, innerWidth, innerHeight); }
  const vangLa = (x, t, r) => chang(x.createLinearGradient(t.x - r * .5, t.y - r, t.x + r * .5, t.y + r), 0, '#ffe7b0', .3, '#e0a850', .62, '#9a6526', 1, '#d9a04a');
  /** Vành sơn then viền vàng, mép trong ở bán kính r, rộng w. */
  function veVanh(x, t, r, w, a, xoay) {
    if (a <= 0) return; x.save(); x.globalAlpha = a; const v = (q, l, m) => { x.beginPath(); x.arc(t.x, t.y, Math.max(.1, q), 0, 7); x.lineWidth = l; x.strokeStyle = m; x.stroke(); };
    const R = r + w, g = chang(x.createRadialGradient(t.x, t.y, r * .86, t.x, t.y, R * 1.16), 0, '#ff9d3c00', .3, '#ffb25a4d', .5, '#ffb25a40', .82, '#ff9d3c2e', 1, '#ff9d3c00'); x.fillStyle = g; x.beginPath(); x.arc(t.x, t.y, R * 1.16, 0, 2 * Math.PI); x.closePath(); x.moveTo(t.x + r * .86, t.y); x.arc(t.x, t.y, r * .86, 0, 2 * Math.PI, true); x.fill();   // quầng đèn
    v(r + w / 2, w, chang(x.createLinearGradient(t.x, t.y - R, t.x, t.y + R), 0, '#4a1c0f', .22, '#23100a', .7, '#140703', 1, '#2a120a'));
    const l = Math.max(2, w * .06); v(r + l / 2, l, vangLa(x, t, R)); v(R - l / 2, l * 1.3, vangLa(x, t, R));
    x.fillStyle = '#f0dfb8'; const m = w * .15; for (let i = 0; i < 18; i++) { const g = (i + .5) * Math.PI / 9 + xoay, q = r + w / 2, k = i % 2 ? .55 : 1; x.save(); x.translate(t.x + Math.sin(g) * q, t.y - Math.cos(g) * q); x.rotate(g); x.beginPath(); x.moveTo(0, -m * 1.5 * k); x.lineTo(m * .62 * k, 0); x.lineTo(0, m * 1.5 * k); x.lineTo(-m * .62 * k, 0); x.fill(); x.restore(); }   // thoi vỏ trứng như trên đĩa
    x.restore();
  }
  /** Chiếc đĩa của từng thầy, vẽ gọn theo tranh ở bàn tròn. */
  function veDia(x, mon, t, a) {
    if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(t.x, t.y); x.scale(t.r, t.r); const TAU = Math.PI * 2, V = '#dba14a', K = VANH, net = (m, l) => { x.strokeStyle = m; x.lineWidth = l; x.stroke(); }, tron = (r, f) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } };
    const N = { tarot: ['#0c5a40', '#0c5a40'], 'tu-vi': ['#132556', '#101f49'], so: ['#1d0c07', '#dccdaa'], 'hoang-dao': ['#c08f3e', '#c99a48'], 'nhan-tuong': ['#1d0c07', '#8d1a11'] }[mon] || ['#1d0c07', '#8d1a11'], XANH = '#16264f';
    tron(1, V); tron(.965, N[0]); tron(K + .015, V); tron(K, N[1]);
    const quay = (n, f) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU); f(i); x.restore(); } };
    if (mon === 'so') { x.save(); tron(K); x.clip(); const o = .115, ngau = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5; return (s - Math.floor(s) - .5) * o * .95; }, P = (i, j) => [i * o + (j & 1) * o / 2 + ngau(i, j, 1), j * o + ngau(i, j, 2)]; x.beginPath(); for (let j = -8; j < 8; j++) for (let i = -8; i < 8; i++) { const p = P(i, j); for (const q of [P(i + 1, j), P(i + (j & 1), j + 1)]) { if (Math.abs(ngau(i, j, 5)) > o * .33) continue; const v = ngau(i, j, 3) * .5, d = ngau(j, i, 4) * .5; x.moveTo(...p); x.quadraticCurveTo((p[0] + q[0]) / 2 + v, (p[1] + q[1]) / 2 + d, ...q); } } x.lineJoin = 'round'; net('#4d2f1a', .011); x.beginPath(); for (let i = -13; i < 13; i++) for (let j = -13; j < 13; j++) { const a = i * .06 + ngau(i, j, 6) * .3, b = j * .06 + ngau(i, j, 7) * .3, g = ngau(i, j, 8) * 40; x.moveTo(a, b); x.lineTo(a + Math.cos(g) * .045, b + Math.sin(g) * .045); } net('#7a563699', .005); x.fillStyle = chang(x.createRadialGradient(-.1, -.15, .1, 0, 0, K), 0, '#fff3d022', .6, '#b98d5a00', 1, '#3a1d0e88'); x.fillRect(-1, -1, 2, 2); x.restore();
      x.fillStyle = V; x.font = '700 .2px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.scale(1 / 100, 1 / 100); x.font = '700 20px Georgia, serif'; for (let n = 1; n < 10; n++) { x.save(); x.rotate((n - 5) * TAU / 9); x.fillText(n, 0, -85); x.rotate(TAU / 18); x.beginPath(); x.moveTo(0, -90); x.lineTo(1.9, -85.5); x.lineTo(0, -81); x.lineTo(-1.9, -85.5); x.fill(); x.restore(); } x.restore(); }
    else if (mon === 'tarot') { x.fillStyle = V; quay(32, i => { x.beginPath(); x.moveTo(-.022, -.3); x.lineTo(0, i % 2 ? -.52 : -.68); x.lineTo(.022, -.3); x.fill(); }); quay(8, () => { x.beginPath(); x.arc(0, -.86, .035, 0, TAU); x.fill(); }); }
    else if (mon === 'tu-vi') { x.beginPath(); quay(12, () => { x.moveTo(.0, -K); x.lineTo(0, -.965); }); net(V, .012); quay(12, () => { x.beginPath(); x.ellipse(0, -.2, .062, .16, 0, 0, TAU); net(V, .012); }); x.beginPath(); quay(12, i => { x.moveTo(0, 0); x.arc(0, -.48, .022, 0, TAU); }); x.fillStyle = '#f0dfb8'; x.fill(); }
    else if (mon === 'hoang-dao') { tron(.6); net(XANH, .012); x.beginPath(); x.ellipse(0, 0, .66, .36, -.5, 0, TAU); net(XANH, .012); x.beginPath(); quay(60, i => { x.moveTo(0, -.95); x.lineTo(0, i % 5 ? -.91 : -.83); }); net(XANH, .01); }
    else { x.beginPath(); x.ellipse(0, -.02, .4, .58, 0, 0, TAU); x.moveTo(-.28, -.22); x.quadraticCurveTo(-.17, -.31, -.07, -.22); x.moveTo(.07, -.22); x.quadraticCurveTo(.17, -.31, .28, -.22); x.moveTo(-.02, -.12); x.lineTo(-.07, .16); x.lineTo(.05, .16); x.moveTo(-.13, .33); x.quadraticCurveTo(0, .38, .13, .33); net(V, .022); }
    x.restore();
  }

  const veKin = (x, mon, t) => { veToi(x, t); veVanh(x, t, t.r * VANH, t.r * (1 - VANH), 1, 0); veDia(x, mon, t, 1); };   // đĩa đậy kín

  /* ---------- tấm màn: một canvas WebGL trong suốt ở chỗ đã mở, một bộ tô màu lo hết: khung cũ, vành sơn then viền vàng, dáng người.
     (Vẽ bằng canvas 2D thì Chromium phải dịch bốn năm bộ tô màu ngay giữa cú chuyển, mỗi lần khựng 0,2 giây.) ---------- */
  const TO = `precision highp float;
uniform vec2 c, m; uniform float k, xoay, coAnh; uniform vec3 t; uniform vec2 v; uniform vec4 a, n, o; uniform sampler2D A, N;
vec3 toi(float d) { vec3 x = mix(vec3(.239, .082, .043), vec3(.137, .047, .024), smoothstep(.5, 1.2, d)); x = mix(x, vec3(.082, .027, .016), smoothstep(1.2, 2.3, d)); return mix(x, vec3(.051, .016, .012), smoothstep(2.3, 3., d)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / k, c.y - gl_FragCoord.y / k), u = (p - a.xy) / a.zw; float d = distance(p, t.xy), px = 1. / k, h = px / v.y, s = (d - v.x) / v.y, y = (p.y - t.y) / (v.x + v.y);
  bool trong_ = u.x >= 0. && u.x <= 1. && u.y >= 0. && u.y <= 1.; vec3 anh = trong_ ? texture2D(A, u).rgb : vec3(0.), x = coAnh > .5 && trong_ ? anh : toi(d / t.z);
  vec3 b = mix(vec3(.29, .11, .06), vec3(.137, .063, .039), smoothstep(-1., -.5, y)); b = mix(b, vec3(.078, .027, .012), smoothstep(-.5, .6, y));
  vec3 g = mix(vec3(1., .9, .69), vec3(.88, .66, .31), smoothstep(-1., -.2, y)); g = mix(g, vec3(.6, .4, .15), smoothstep(-.2, .5, y)); g = mix(g, vec3(.85, .63, .29), smoothstep(.5, 1., y));
  b = mix(b, g, max(1. - smoothstep(.055 - h, .055 + h, s), smoothstep(.925 - h, .925 + h, s)));
  float goc = atan(p.x - t.x, t.y - p.y) - xoay, buoc = 6.2831853 / 18., i = floor(goc / buoc), f = (goc - (i + .5) * buoc) * d, z = (s - .5) * v.y, l = v.y * .15 * (mod(i + 18., 2.) < .5 ? 1. : .55);
  b = mix(b, vec3(.94, .87, .72), 1. - smoothstep(1. - px / l * 1.6, 1. + px / l * 1.6, abs(f) / (l * .62) + abs(z) / (l * 1.5)));
  float dang = texture2D(N, (p - n.xy) / n.zw).r * (1. - smoothstep(m.x, m.y, p.y)), vanh = smoothstep(-h, h, s) * (1. - smoothstep(1. - h, 1. + h, s)) * o.y * (1. - dang * min(1., o.z * 4.));
  x = mix(x, b, vanh) + vec3(1., .6, .22) * .20 * exp(-max(0., d - v.x - v.y) / (t.z * .10)) * step(1., s) * o.y;
  float mep = mix(26., 1.5 * px, o.y), lo = (1. - smoothstep(v.x - mep, v.x + px * .5, d)) * o.x, na = dang * o.z, al = 1. - max(lo, na);
  vec4 r = vec4(x * al + vec3(1., .6, .22) * .16 * exp(-max(0., v.x - d) / (t.z * .07)) * step(d, v.x) * o.y * lo * (1. - na), al);
  gl_FragColor = mix(r, vec4(anh, 1.), o.w);
}`;
  function man() {
    const W = innerWidth, H = innerHeight, k = Math.min(window.devicePixelRatio || 1, 2, 2200 / Math.max(W, H)), c = the('canvas', `position:absolute;left:0;top:0;width:${W}px;height:${H}px`); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) throw new Error('Không có WebGL cho màn phủ.');
    const P = g.createProgram(); for (const [l, ma] of [[g.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [g.FRAGMENT_SHADER, TO]]) { const x = g.createShader(l); g.shaderSource(x, ma); g.compileShader(x); g.attachShader(P, x); }
    g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error('Màn phủ: ' + g.getProgramInfoLog(P));
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const u = ten => g.getUniformLocation(P, ten), U = {}; for (const x of ['c', 'm', 'k', 'xoay', 'coAnh', 't', 'v', 'a', 'n', 'o', 'A', 'N']) U[x] = u(x);
    const hinh = [0, 1].map(i => { g.activeTexture(g.TEXTURE0 + i); const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); return x; });
    g.uniform1i(U.A, 0); g.uniform1i(U.N, 1); g.uniform2f(U.c, W, c.height / k); g.uniform1f(U.k, k); g.uniform4f(U.a, 0, 0, 1, 1); g.uniform4f(U.n, 0, 0, 1, 1); g.uniform2f(U.m, 0, 1); g.viewport(0, 0, c.width, c.height);
    const dat = (i, nguon) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, hinh[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, nguon); };
    return { c, W, H,
      /** Khung cũ, đặt ở (x, y) cỡ w × h. nen: dùng làm cảnh ngoài vành, không thì chỉ để đậy. */
      anh(nguon, x, y, w, h, nen) { dat(0, nguon); g.uniform4f(U.a, x, y, w, h); g.uniform1f(U.coAnh, nen ? 1 : 0); },
      na(nguon, x, y, w, h, y0, y1) { dat(1, nguon); g.uniform4f(U.n, x, y, w, h); g.uniform2f(U.m, y0, y1); },
      /** e: vành nở tới đâu, 0 là khít đĩa, 1 là ra khỏi màn; trong_: lòng đĩa đã lộ cảnh bên dưới tới đâu; na: dáng người; day: đĩa đậy. */
      ve(t, e, trong_, vanh, na = 0, day = 0) { this.lai = () => this.ve(t, e, trong_, vanh, na, day); const r = noi(t.r * VANH, Math.hypot(Math.max(t.x, W - t.x), Math.max(t.y, H - t.y)) + 6, e); g.uniform3f(U.t, t.x, t.y, t.r); g.uniform2f(U.v, r, t.r * (1 - VANH) * (1 + .7 * e)); g.uniform1f(U.xoay, e * .5); g.uniform4f(U.o, trong_, vanh, na, day); g.drawArrays(g.TRIANGLES, 0, 3); },
      bo() { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  }

  /* ---------- dáng người, để hoà đúng chỗ ấy trước khi mở phòng, và để vành đĩa đi SAU lưng thầy ---------- */
  let sonTrang = null;
  function layDang(m, n, g) {
    const y0 = g.cy + .5 * g.S, y1 = g.cy + .78 * g.S;                   // lòng thầy có mép bàn che ở cảnh này mà không che ở cảnh kia: chỗ ấy để vành đĩa quét qua, đừng hoà trước
    if (n && n.renderer && window.THREE) try {                          // vẽ riêng người thành mảng trắng trên nền đen, chép sang màn phủ, rồi vẽ lại cảnh như cũ ngay trong cùng một nhịp
      const T = window.THREE, r = n.renderer, s = n.scene, cam = n.camera, cu = { m: s.overrideMaterial, b: s.background, l: cam.layers.mask, a: r.shadowMap.autoUpdate, n: r.shadowMap.needsUpdate, c: r.getClearColor(new T.Color()), o: r.getClearAlpha() }, doi = [];
      const lop = o => { if (!o.layers.isEnabled(30)) { o.layers.enable(30); doi.push(o); } }; n.vat.forEach(v => v.traverse(lop)); s.traverse(o => { if (o.isLight) lop(o); });
      sonTrang = sonTrang || new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide, toneMapped: false, fog: false }); const e = r.domElement.getBoundingClientRect();
      try { s.overrideMaterial = sonTrang; s.background = null; cam.layers.set(30); r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; r.setClearColor('#000', 1); r.render(s, cam); m.na(r.domElement, e.left, e.top, e.width, e.height, y0, y1); }
      finally { s.overrideMaterial = cu.m; s.background = cu.b; cam.layers.mask = cu.l; r.shadowMap.autoUpdate = cu.a; r.shadowMap.needsUpdate = cu.n; r.setClearColor(cu.c, cu.o); doi.forEach(o => o.layers.disable(30)); r.render(s, cam); }
      return;
    } catch (e) { console.warn('Không lấy được dáng người, dùng vùng mềm.', e); }
    const c = document.createElement('canvas'), k = 256 / Math.max(m.W, m.H); c.width = Math.round(m.W * k); c.height = Math.round(m.H * k); const x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); x.fillStyle = '#000'; x.fillRect(0, 0, m.W, m.H);
    const bau = (cx, cy, a, b) => { x.save(); x.translate(cx, cy); x.scale(a, b); x.fillStyle = chang(x.createRadialGradient(0, 0, .55, 0, 0, 1), 0, '#fff', 1, '#fff0'); x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }; bau(g.cx, g.cy - .62 * g.S, .5 * g.S, .66 * g.S); bau(g.cx, g.cy + .1 * g.S, .86 * g.S, .72 * g.S);
    m.na(c, 0, 0, m.W, m.H, y0, y1);
  }

  /** Lấy lại dáng mỗi khung trong lúc đồ vật còn bay qua vành (các con số của thầy Số), để vành luôn đi đúng sau lưng chúng. Máy chậm thì thôi, giữ dáng đã có. */
  function theoDang(m, n, g) {
    let truoc = 0, cham = 0; return ep => { if (!n || !n.renderer) return; const a = performance.now(); if (truoc && a - truoc > 30) cham++; truoc = a; if (cham > 1 && !ep) return; layDang(m, n, g); if (performance.now() - a > 9) cham += 2; };
  }

  /* ---------- nhịp: chạy theo khung hình, tab ẩn hay máy đứng thì nhảy tới cuối ---------- */
  function chay(dai, f) {
    return new Promise(ok => { let t = 0, truoc = 0, id = 0, het = false; const xong = () => { if (het) return; het = true; cancelAnimationFrame(id); clearTimeout(hen); document.removeEventListener('visibilitychange', an); try { f(dai); } catch (e) { console.warn(e); } ok(); };
      const an = () => { if (document.hidden) xong(); }, hen = setTimeout(xong, dai * 2500 + 600); if (document.hidden) { xong(); return; } document.addEventListener('visibilitychange', an);
      id = requestAnimationFrame(function k(n) { t += truoc ? Math.min(.05, (n - truoc) / 1000) : 0; truoc = n; if (t >= dai) { xong(); return; } try { f(t); } catch (e) { console.warn(e); xong(); return; } id = requestAnimationFrame(k); }); });
  }

  /* ---------- ĐẾN ---------- */
  let anhCu = null, ketThuc = null;                                     // anhCu: khung bàn tròn giữ trong trí nhớ của trang, để lúc về khép vào đúng nó
  function den(o = {}) {
    if (da) return da; Promise.resolve(o.sanSang).catch(() => {});   // vào thẳng trang thì không ai đợi lời hứa này, nó hỏng (máy không có 3D) cũng đừng thành lỗi treo
    let mBat, mXong; const batDau = new Promise(k => { mBat = k; }), xong = new Promise(k => { mXong = k; });
    const coThe = !!(vao && phu && vao.kieu !== 'mo'); let dungLai = null;
    const c = da = { tu: vao ? vao.tu : null, mon: vao ? vao.mon : null, phim: !!(vao && vao.phim), get thay() { return coThe ? (dungLai = dungLai || dungTroi()) : null; }, get con() { return !!phu; }, batDau, xong };
    if (!phu) { mBat(); mXong(); return c; }
    let mo = false; const het = () => { if (phu) { phu.remove(); phu = anhPhu = null; } hienTrang(o); mBat(); mXong(); ketThuc = null; };
    ketThuc = () => { mo = true; het(); };                              // khách bấm đi tiếp khi vành còn đang nở
    const lam = async ok => {
      if (mo) return; mo = true; catNhac(); clearTimeout(hen); document.removeEventListener('visibilitychange', an);
      if (!ok || vao.kieu === 'mo' || document.hidden) { mBat(); await moMo(o); het(); return; }
      try { await moPhong(o, c.thay, mBat); } catch (e) { console.warn('Chuyển cảnh lỗi, mở mờ.', e); mBat(); await moMo(o); } het();
    };
    const an = () => { if (document.hidden) lam(false); }, hen = setTimeout(() => lam(false), vao.kieu === 'mo' ? (giam ? 120 : 900) : Math.max(300, LAU - performance.now())); document.addEventListener('visibilitychange', an);
    Promise.resolve(o.sanSang).then(() => lam(true), () => lam(false)); return c;
  }
  let hienRoi = false;
  function hienTrang(o) {                                               // cho chữ và phiếu vào, đặt tiêu điểm
    if (hienRoi) return; hienRoi = true; datMoc('mo'); setTimeout(() => { if (goc.dataset.chuyen === 'mo') delete goc.dataset.chuyen; }, 1300);
    try { const a = document.activeElement, e = o && o.tieuDiem && o.tieuDiem(); if (e && (!a || a === document.body || a === goc)) e.focus({ preventScroll: true }); } catch (e) { /* không đặt được thì thôi */ }
  }
  // mờ đi thật nhanh: giảm chuyển động, không có 3D, hoặc nạp quá lâu
  function moMo(o) {
    if (!phu) return Promise.resolve(); const p = phu, dai = giam ? 150 : 320; catNhac(); hienTrang(o); p.style.pointerEvents = 'none'; p.style.transition = `opacity ${dai}ms ease-out`; void p.offsetWidth; p.style.opacity = 0;
    return new Promise(ok => setTimeout(() => { p.remove(); if (phu === p) phu = null; ok(); }, dai + 20));
  }
  const HOA = .28, NO = .8;                                             // giây: hoà người, rồi vành đĩa nở ra khỏi màn
  async function moPhong(o, g, mBat) {
    const t0 = g.tam, anh = anhPhu, k = anh && cho(vao), z = phong;
    if (anh && anh.decode) await anh.decode().catch(() => {});
    if (anh && vao.tu === 'ban-tron') anhCu = { src: vao.anh, W: vao.W, H: vao.H, thay: vao.thay, tam: vao.tam, anh };
    if (vao.cung) {                                                     // khung cũ chính là cảnh này (từ bàn tròn đi rồi lại về): hoà nhẹ là đủ
      phu.style.background = 'none'; phu.style.pointerEvents = 'none'; await chay(.18, s => { phu.style.opacity = 1 - mem(s / .18); }); mBat(); return;
    }
    const m = man(); try {
      if (anh) m.anh(anh, t0.x + (k.x - t0.x) * z, t0.y + (k.y - t0.y) * z, vao.W * k.k * z, vao.H * k.k * z, true); else m.anh(phu.cu, 0, 0, m.W, m.H, true);
      let t = t0; try { const q = o.tam && o.tam(); if (q && q.r > 20 && Math.hypot(q.x - t0.x, q.y - t0.y) < t0.r * .5) t = { x: noi(t0.x, q.x, .5), y: noi(t0.y, q.y, .5), r: t0.r }; } catch (e) { /* dùng chỗ chuẩn */ }
      let n = null; try { n = o.nguoi && o.nguoi(); } catch (e) { /* dùng vùng mềm */ } layDang(m, n, g); const theo = theoDang(m, n, g);
      m.ve(t, 0, 0, 0); phu.append(m.c); await chay(.05, () => m.ve(t, 0, 0, 0));   // màn mới đã nằm trên và đã lên màn hình, giờ mới cất ảnh cũ
      phu.cu.remove(); phu.style.background = 'none';
      await chay(HOA, s => { const a = mem(s / HOA); m.ve(t, 0, a, 0, a); }); mBat(); phu.style.pointerEvents = 'none';
      await chay(NO, s => { const u = s / NO; if (s < .36) theo(); m.ve(t, Math.pow(mem(u), 1.2), 1, mem(u / .14), 1); if (u > .5) hienTrang(o); });
    } finally { m.bo(); }
  }

  /* ---------- ĐI ---------- */
  const bamThuong = e => !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
  const KHEP = 1; let dangDi = null, bangPhim = false;                  // bangPhim: Firefox báo Enter trên liên kết y như bấm chuột nên phải tự nhớ
  addEventListener('keydown', () => { bangPhim = true; }, true); addEventListener('pointerdown', () => { bangPhim = false; }, true);
  const gia = x => typeof x === 'function' ? x() : x;
  function catKhung(canvas, tren) {                                     // đúng phần cửa sổ đang thấy, JPEG dưới 400 KB
    const W = innerWidth, H = innerHeight, b = canvas.getBoundingClientRect(); let k = Math.min(canvas.width / b.width, 2, 1920 / Math.max(W, H));
    for (let q = .88, lan = 0; lan < 7; lan++) { const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.fillStyle = NEN; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvas, b.left * k, b.top * k, b.width * k, b.height * k); if (tren) x.drawImage(tren, 0, 0, c.width, c.height);
      const s = c.toDataURL('image/jpeg', q); if (s.length < NANG && s.length > 200) return s; q -= .12; if (q < .55) { q = .8; k *= .75; } } return null;
  }
  function di(url, o = {}) {
    if (dangDi) return dangDi.hua; if (ketThuc) ketThuc();
    const u = new URL(url, location.href), den_ = duong(u.href), tu = O_BAN ? 'ban-tron' : o.mon; o = { ...o, phim: !!o.phim || bangPhim }; dangDi = { o, m: null }; datMoc('di');
    const chup = () => { try { return o.chup(); } catch (e) { console.warn('Không chụp được cảnh.', e); return null; } }, doi = (hua, ms) => Promise.race([Promise.resolve(hua).catch(() => {}), new Promise(k => setTimeout(k, ms))]);
    const cat = v => { try { sessionStorage.setItem(KHOA, JSON.stringify({ ...v, tu, mon: o.mon, den: den_, luc: Date.now(), phim: !!o.phim })); return true; } catch (e) { return false; } };
    const thu = () => { try { sessionStorage.setItem(KHOA, 'x'.repeat(NANG)); sessionStorage.removeItem(KHOA); return true; } catch (e) { return false; } };   // kho còn đủ chỗ cho một khung hình không
    const g = kemTam(gia(o.thay) || tuTheGan(), gia(o.tam)), khung = s => s ? { kieu: 'anh', anh: s, W: innerWidth, H: innerHeight, thay: { S: g.S, cx: g.cx, cy: g.cy }, tam: g.tam } : { kieu: 'dia' };
    dangDi.hua = (async () => {
      let v = { kieu: 'mo' }; const t = g.tam;
      if (giam || !o.chup || document.hidden) { const dai = giam ? 90 : 170, p = dangDi.phu = the('div', PHU + `background:${NEN};opacity:0;transition:opacity ${dai}ms ease-in`); goc.append(p); void p.offsetWidth; p.style.opacity = 1; await new Promise(k => setTimeout(k, dai + 10)); }
      else if (O_BAN && !KHONG_KHO && thu()) { await doi(o.cho, 1700); const c = chup(); v = khung(c && catKhung(c)); }
      else {                                                            // khép vành đĩa: bên ngoài là khung bàn tròn còn nhớ, không có thì là bóng tối quanh ngọn đèn
        const m = dangDi.m = man(), a = O_BAN || KHONG_KHO || !thu() ? null : anhCu, k = a && cho(a), nguoi = o.nguoi && (() => { try { return o.nguoi(); } catch (e) { console.warn(e); return null; } })(), theo = theoDang(m, nguoi, g); let lay = 0; dangDi.t = t;
        if (a) m.anh(a.anh, k.x, k.y, a.W * k.k, a.H * k.k, true); layDang(m, nguoi, g); goc.append(dangDi.phu = the('div', PHU, m.c));
        await Promise.all([doi(o.cho, 1700), chay(KHEP, s => { if (s > .58 && s < .84) theo(); else if (s >= .84 && !lay) { lay = 1; theo(true); } m.ve(t, Math.pow(1 - mem(s / KHEP), 1.15), 1, 1, mem((s - .62) / .1)); })]);
        if (KHONG_KHO || !thu()) { const d = manVe(); veKin(d.x, o.mon, t); m.anh(d.c, 0, 0, m.W, m.H, false); await chay(.2, s => m.ve(t, 0, 1, 1, 1, mem(s / .2))); v = { kieu: 'dia' }; }
        else if (a) { await chay(.2, s => { const e = 1 - mem(s / .2); m.ve(t, 0, e, e, e); }); await chay(.03, () => m.ve(t, 0, 0, 0)); v = { kieu: 'anh', anh: a.src, W: a.W, H: a.H, thay: a.thay, tam: a.tam, cung: 1 }; }
        else { const c = chup(); m.ve(t, 0, 1, 1, 1); v = khung(c && catKhung(c, m.c)); }
      }
      const chung = !KHONG_KHO && (cat(v) || cat({ kieu: 'dia' }));     // kho đầy thì nhờ trang sau vẽ đĩa
      if ((!chung || BAO_DUOI) && v.kieu !== 'mo') u.hash = `tu-${O_BAN ? 'ban' : 'mon'}.${o.mon}`;
      if (!O_BAN && o.nhaBoNho && dangDi.m) try { tha(dangDi, chup); } catch (e) { console.warn(e); }
      sangTrang(u); dangDi.hen = setTimeout(() => khoiPhuc({ tu: null }), 8000);
    })().catch(e => { console.warn('Chuyển cảnh lỗi, đi thẳng.', e); location.href = u.href; }); return dangDi.hua;
  }
  /* Trình duyệt giữ trang vừa rời trong bộ nhớ cùng cả cảnh 3D, vài trăm MB mỗi lượt: đi về năm sáu lượt là đầy card đồ hoạ. Đậy ảnh cuối lên rồi trả phần ấy cho máy, khách bấm Forward thì xin lại. */
  function tha(d, chup) {
    const n = d.o.nguoi && d.o.nguoi(), r = n && n.renderer, m = d.m; if (!r || !r.forceContextLoss) return;
    const c = m.c.cloneNode(), x = c.getContext('2d'), k = c.width / m.W, g = chup(), b = g && g.getBoundingClientRect(); x.fillStyle = NEN; x.fillRect(0, 0, c.width, c.height); if (g) x.drawImage(g, b.left * k, b.top * k, b.width * k, b.height * k);
    m.lai(); x.drawImage(m.c, 0, 0); m.c.replaceWith(c); m.bo(); d.m = null; d.ngu = r; r.forceContextLoss();
  }
  const goiDay = r => new Promise(ok => { const c = r.domElement; let n = 0; const xong = () => { clearInterval(h); c.removeEventListener('webglcontextrestored', xong); setTimeout(ok, 50); }, h = setInterval(() => { if (++n > 25) xong(); else r.forceContextRestore(); }, 120); c.addEventListener('webglcontextrestored', xong); });

  // Trang ngay trước trong lịch sử chính là nơi muốn về thì lùi lại, để trình duyệt lấy trang còn nguyên trong bộ nhớ ra; không thì đi như liên kết thường
  function sangTrang(u) {
    if (!/^#tu-/.test(u.hash)) try { const n = window.navigation, L = n && n.entries ? n.entries() : [], day = duong(location.href), i = n && n.currentEntry ? n.currentEntry.index : -1;
      for (let k = i - 1; k >= 0; k--) { const d = duong(L[k].url || ''); if (d === day) continue; if (d === duong(u.href) && !O_BAN) { const hen = setTimeout(() => { location.href = u.href; }, 1200); addEventListener('pagehide', () => clearTimeout(hen), { once: true }); history.go(k - i); return; } break; }
    } catch (e) { /* đi như liên kết */ }
    location.href = u.href;
  }
  /** Trang này lại hiện ra sau khi đã đóng màn: do Back, Forward, hoặc không đi được. Mở lại từ chính chiếc đĩa ấy. */
  async function khoiPhuc(tin) {
    const d = dangDi; if (!d) return; dangDi = null; clearTimeout(d.hen); datMoc('den'); hienRoi = false;
    try { sessionStorage.removeItem(KHOA); } catch (e) { /* kho bị khoá */ }
    if (d.ngu) { await goiDay(d.ngu); if (dangDi) { d.phu.remove(); return; } }
    try { if (d.o.hoan) d.o.hoan(tin); } catch (e) { console.warn(e); }
    if (d.m && !giam) { await chay(.75, s => { const q = s / .75; d.m.ve(d.t, Math.pow(mem(q), 1.2), 1, 1, 1 - mem(q / .1)); if (q > .5) hienTrang(d.o); }); d.m.bo(); } else if (d.phu) { if (d.ngu) d.phu.style.transition = 'opacity .32s'; d.phu.style.opacity = 0; await new Promise(k => setTimeout(k, d.ngu ? 340 : 180)); }
    if (d.phu) d.phu.remove(); hienTrang(d.o);
  }
  addEventListener('pagehide', () => { if (dangDi) clearTimeout(dangDi.hen); });
  addEventListener('pageshow', e => {
    if (!e.persisted) return; let tin = null; try { const s = sessionStorage.getItem(KHOA); if (s) { sessionStorage.removeItem(KHOA); const o = JSON.parse(s); if (Math.abs(Date.now() - o.luc) < HAN && o.den === duong(location.href)) tin = { tu: o.tu, mon: o.mon, phim: !!o.phim }; } } catch (x) { /* thôi */ }
    khoiPhuc(tin || { tu: null }); setTimeout(() => { if (!dangDi) try { sessionStorage.removeItem(KHOA); } catch (x) { /* thôi */ } }, 1500);   // trang kia có khi cất khung sau lúc đã bị bỏ dở
  });

  window.ChuyenCanh = { den, di, bamThuong, tuTheGan };
  if (vao && !document.hidden) dungPhu();
})();
