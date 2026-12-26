/* Bàn bài 2D cho máy không chạy được 3D (hay 3D vừa tắt giữa chừng): nhìn thẳng từ trên xuống, cùng chỗ đặt và cùng cách gọi với canh.js,
   nên trang.js không cần biết đang dùng bàn nào. Chỉ có thẻ HTML và CSS. Lá úp thứ k ở đây cũng đúng là lá thứ k trong bộ đã xáo. */
(function () {
  'use strict';
  const { LA, chieu } = window.Khung, TAU = Math.PI * 2, kep = (x, a, b) => Math.min(b, Math.max(a, x)), ngau = i => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

  window.taoBan2D = function ({ hop, san, khay, giam }) {
    const nghi = ms => giam || document.hidden ? Promise.resolve() : new Promise(k => setTimeout(k, ms)), the = (l, cha) => { const e = document.createElement('div'); e.className = l; cha.append(e); return e; };
    let b = null, n = 78, up = [], that = [], che = 'xap', tay = null, S = 200, cx = 0, cy = 0, z0 = 1, cung = null, W = 0, H = 0, bayDo = 0, doi = 0;
    const lopO = the('b2-o', hop), lopUp = the('b2-up', hop), lopThat = the('b2-that', hop);

    function doCo() {                                        // vừa khung: lúc chọn thì cả quạt, lúc xong thì chỗ trải
      const xong = san.dataset.trang === 'xong', ngang = window.Khung.ngang.matches, hep = b.hep, k = window.Khung.tinh(b.cach); W = k.w; H = k.h; let x0 = 0, x1 = W, y0 = 88, y1 = H - (khay.offsetHeight || 120) - 24, nua = b.nuaXoe + .04, zs = b.tren - .06, ze = b.day + .06;
      if (!xong && ngang) { x1 = W - khay.offsetWidth; y0 = 54; y1 = H - 10; }
      if (xong) { nua = b.rong / 2 + .1; ze = b.dayTrai + .08; if (hep) y1 = parseFloat(getComputedStyle(san).getPropertyValue('--cho-canh')) - 30 || H * .7; else { const t = document.getElementById('thiep'); x0 = t.offsetLeft + t.offsetWidth; y1 = Math.min(H, Math.max(ngang ? 300 : 640, innerHeight)) - (ngang ? 14 : 40); if (ngang) y0 = 60; } }
      S = Math.min((x1 - x0 - 16) / 2 / nua, (y1 - y0) / (ze - zs), xong ? 420 : 460); cx = (x0 + x1) / 2; z0 = zs; cy = y0 + ((y1 - y0) - S * (ze - zs)) / 2;
      hop.style.setProperty('--w', (LA.rong * S).toFixed(2) + 'px'); hop.style.setProperty('--h', (LA.cao * S).toFixed(2) + 'px');
      // mặt bàn: tấm sơn then ôm quanh chỗ trải
      const v = hop.style; v.setProperty('--ban-x', (cx - S * (nua + .12)).toFixed(0) + 'px'); v.setProperty('--ban-y', (cy - S * .10).toFixed(0) + 'px'); v.setProperty('--ban-w', (S * 2 * (nua + .12)).toFixed(0) + 'px'); v.setProperty('--ban-h', (S * (ze - zs + .2)).toFixed(0) + 'px');
    }
    const dat = (e, x, z, yaw, co, them = '') => { e.style.transform = `translate(${(cx + x * S).toFixed(1)}px,${(cy + (z - z0) * S).toFixed(1)}px) translate(-50%,-50%) rotate(${(-yaw * 180 / Math.PI).toFixed(2)}deg) scale(${co.toFixed(3)})${them}`; };
    const GIUA = () => b.giua, trongXap = k => { const g = xap || GIUA(); return [g.x + (ngau(k) - .5) * .012 + k * .0004, g.z + (ngau(k + 99) - .5) * .012 - k * .0006, (ngau(k + 199) - .5) * .04, b.coXoe]; }; let xap = null;
    function doCung() { let tong = 0; const moi = Math.ceil(n / b.cung.length); cung = b.cung.map((c, i) => { const m = 200, D = [0], X = a => [Math.sin(a) * c.rx, Math.cos(a) * c.rz]; for (let j = 1; j <= m; j++) { const p = X(-c.a + 2 * c.a * (j - 1) / m), q = X(-c.a + 2 * c.a * j / m); D.push(D[j - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); } tong += D[m]; return { c, D, m, tu: i * moi, den: Math.min(n, (i + 1) * moi) }; }); }
    const hangCua = k => cung.find(h => k < h.den) || cung[cung.length - 1], buoc = h => h.D[h.m] / Math.max(1, h.den - h.tu - 1);
    function trongQuat(k, dich = 0, nhac = 0) { const h = hangCua(k), { D, m, c } = h, d = kep((k - h.tu) * buoc(h) + dich, 0, D[m]); let a = 0, z = m; while (z - a > 1) { const g = (a + z) >> 1; D[g] <= d ? a = g : z = g; } const t = -c.a + 2 * c.a * (a + (d - D[a]) / Math.max(1e-6, D[z] - D[a])) / m, yaw = Math.atan2(Math.sin(t) / c.rx, Math.cos(t) / c.rz); return [Math.sin(t) * c.rx + Math.sin(yaw) * nhac * .12, c.zc + Math.cos(t) * c.rz + Math.cos(yaw) * nhac * .12, yaw, b.coXoe * (1 + nhac * .06)]; }
    function bayUp() {
      const h = che === 'xoe' && tay !== null ? hangCua(tay) : null; for (let k = 0; k < 78; k++) { const l = up[k]; if (!l) continue; if (l.an || k >= n) { l.e.style.visibility = 'hidden'; continue; } l.e.style.visibility = '';
        if (che === 'xoe') { let d = 0; if (h && k !== tay && k >= h.tu && k < h.den) { const x = k - tay; d = Math.sign(x) * LA.rong * b.coXoe * .5 * Math.exp(-Math.abs(x) * buoc(h) / (LA.rong * .55)); } dat(l.e, ...trongQuat(k, d, k === tay ? 1 : 0)); } else dat(l.e, ...trongXap(k)); }
    }
    const choDich = v => v < 0 ? b.chu : b.cho[v], datThat = o => { const c = choDich(o.v); dat(o.e, c.x, c.z, c.yaw, b.k); o.e.style.zIndex = 10 + (c.tang || 0); };
    function veO() { lopO.textContent = ''; b.cho.forEach((c, i) => { const e = the('b2-cho' + (c.tang === 2 ? ' ngang' : ''), lopO); e.style.width = (LA.rong * b.k + .03) * S + 'px'; e.style.height = (LA.cao * b.k + .03) * S + 'px'; if (b.cho.length > 1 && !c.tang) e.textContent = i + 1; dat(e, c.x, c.z, c.yaw, 1); }); }
    function bayHet(ngay) { hop.classList.toggle('b2-ngay', !!ngay); doCo(); veO(); bayUp(); for (const o of that) if (!o.dang) datThat(o); if (ngay) { hop.offsetWidth; requestAnimationFrame(() => hop.classList.remove('b2-ngay')); } }
    function taoThat(ma, nguoc, v) { const e = the('b2-la', lopThat), r = the('b2-ruot', e), m = the('b2-mat', r), l = the('b2-lung', r), i = new Image(); i.alt = ''; i.src = window.LaVe.anh(ma); if (nguoc) i.className = 'nguoc'; m.append(i); l.style.backgroundImage = `url("${window.LaVe.anh('lung')}")`; const o = { e, v, dang: false }; that.push(o); return o; }
    async function bay(o, tu, ma) { o.dang = true; const luot = doi; o.e.style.transition = 'none'; dat(o.e, ...tu); o.e.style.zIndex = 100 + bayDo++ % 30; o.e.offsetWidth; o.e.style.transition = ''; if (!giam) { const B = window.Khung.tinh(b.cach).bay, co = kep(B.cao * .96 / (LA.cao * S), 1, 5); o.e.classList.add('bay'); o.e.style.transform = `translate(${B.x}px,${B.y}px) translate(-50%,-50%) scale(${co.toFixed(3)})`; await nghi(320); o.e.classList.add('ngua'); await nghi(260); dispatchEvent(new CustomEvent('lat-la', { detail: ma })); await nghi(990); } o.e.classList.add('ngua'); o.e.classList.remove('bay'); if (luot !== doi) return; o.dang = false; datThat(o); await nghi(520); }
    function donBan() { doi++; for (const o of that) o.e.remove(); that = []; for (const l of up) l.an = false; }
    function canUp() { if (up.length) return; const nen = `url("${window.LaVe.anh('lung')}")`; for (let k = 0; k < 78; k++) { const e = the('b2-lau', lopUp); e.style.backgroundImage = nen; e.style.zIndex = k; up.push({ e, an: false }); } }

    const api = {
      hai: true, get che() { return che; }, get dangNhac() { return tay; }, conLai: k => k >= 0 && k < n && !up[k].an, soUp: () => n,
      async bayBan(ban, so) { hop.hidden = false; canUp(); donBan(); b = ban; n = 78; che = 'xap'; xap = null; tay = null; doCung(); bayHet(true); await nghi(250); n = so; doCung(); bayUp(); },
      doiBan(ban) { if (!b) return; b = ban; doCung(); bayHet(true); },
      async datChu(ma) { const o = taoThat(ma, false, -1); return bay(o, trongXap(n), ma); },
      async xao() { const g = GIUA(), R = b.hep ? .62 : 1.05; for (let q = 0; q < 3 && !giam; q++) { for (let k = 0; k < n; k++) { const a = ngau(k + q * 131) * TAU, r = Math.sqrt(ngau(k + q * 77 + 9)); dat(up[k].e, Math.cos(a) * r * R, g.z + Math.sin(a) * r * .5, a * 1.7, b.coXoe); up[k].e.style.zIndex = Math.floor(ngau(k + q * 13) * 78); } await nghi(620); } for (let k = 0; k < n; k++) up[k].e.style.zIndex = k; bayUp(); await nghi(480); },
      async cat(k) { const g = GIUA(), d = LA.rong * b.coXoe * 1.2; for (let i = k; i < n; i++) dat(up[i].e, g.x + d, g.z, 0, b.coXoe); await nghi(360); for (let i = 0; i < k; i++) dat(up[i].e, g.x + d, g.z, 0, b.coXoe); await nghi(360); bayUp(); await nghi(300); },
      async xoe() { che = 'xoe'; tay = null; bayUp(); await nghi(650); },
      ngam(x, y) { if (che !== 'xoe') return null; const X = (x - cx) / S, Z = (y - cy) / S + z0, w = LA.rong * b.coXoe, h2 = LA.cao * b.coXoe / 2; let tot = null, gan = 1e9; cung.forEach((h, i) => { for (let k = h.tu; k < h.den; k++) { if (up[k].an) continue; const [px, pz, yaw] = trongQuat(k), dx = X - px, dz = Z - pz, c = Math.cos(yaw), s = Math.sin(yaw), u = dx * c - dz * s, v = dx * s + dz * c; if (v > h2 + .1 || v < -h2 - .04 || Math.abs(u) > w / 2 + .02) continue; const l = Math.abs(u + w / 2 - buoc(h) / 2) + (v > h2 ? .5 : 0) - i * 10; if (l < gan) { gan = l; tot = k; } } }); return tot; },
      nhac(k) { if (tay === k) return; tay = k; bayUp(); },
      async lay(k, v, ma, nguoc) { const tu = trongQuat(k, 0, 1); up[k].an = true; if (tay === k) tay = null; bayUp(); return bay(taoThat(ma, nguoc, v), tu, ma); },
      async gom() { che = 'xap'; tay = null; xap = b.hep ? { x: 0, z: b.dayTrai + .42 } : { x: Math.min(1.9, b.rong / 2 + .34), z: b.dayTrai - .24 }; bayUp(); await nghi(420); lopUp.classList.add('tan'); await nghi(260); },
      async thuSo() { donBan(); hop.hidden = true; lopUp.classList.remove('tan'); b = null; },
      async bayKetQua(ban, ds, chu) { hop.hidden = false; canUp(); donBan(); b = ban; n = 78 - ds.length - (chu ? 1 : 0); doCung(); che = 'xap'; lopUp.classList.add('tan'); const lay = (ma, v, ng) => { const o = taoThat(ma, ng, v); o.e.classList.add('ngua'); }; if (chu) lay(chu, -1, false); ds.forEach((d, i) => lay(d.ma, i, d.nguoc)); bayHet(true); },
      choCua(v) { const o = that.find(q => q.v === v); if (!o) return null; const c = choDich(v), ngang = Math.abs(Math.sin(c.yaw)) > .5, r = (ngang ? LA.cao : LA.rong) * b.k * S, q = (ngang ? LA.rong : LA.cao) * b.k * S; return { x: cx + c.x * S - r / 2, y: cy + (c.z - z0) * S - q / 2, rong: r, cao: q }; },
      /** Nhận tiếp việc của bàn 3D vừa tắt: ds là các lá đã lật, daLay là chỗ của chúng trong quạt. */
      noiTiep(ban, so, cheCu, ds, chu, daLay) { hop.hidden = false; canUp(); donBan(); b = ban; n = so; che = cheCu; doCung(); lopUp.classList.remove('tan'); daLay.forEach(k => { up[k].an = true; }); const lay = (ma, v, ng) => taoThat(ma, ng, v).e.classList.add('ngua'); if (chu) lay(chu, -1, false); ds.forEach((d, i) => lay(d.ma, i, d.nguoc)); bayHet(true); }
    };
    return api;
  };
})();
