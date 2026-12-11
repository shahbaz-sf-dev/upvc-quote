// Shared code for every page: Firebase, helpers, defaults, window sketches.
import {firebaseConfig, ADMIN_EMAIL, LOGIN_DOMAIN} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth, initializeAuth, inMemoryPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, orderBy, limit, serverTimestamp, writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export let db;
try { db = initializeFirestore(app, {localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})}); }
catch (e) { db = initializeFirestore(app, {}); }
export {firebaseConfig, ADMIN_EMAIL, LOGIN_DOMAIN, initializeApp, initializeAuth, inMemoryPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, orderBy, limit, serverTimestamp, writeBatch};

/* ---------- helpers ---------- */
export const $ = s => document.querySelector(s);
// full-page loader, shown until the page calls hideLoader()
const LD = document.createElement('div'); LD.className = 'loader'; LD.id = 'loader'; LD.setAttribute('role', 'status');
LD.innerHTML = '<span class="spinner"></span><span>Loading…</span>'; document.body.append(LD);
export const hideLoader = () => { LD.hidden = true; };
export const showLoader = () => { LD.hidden = false; };
// button spinner
export function busy(b, on) { if (!b) return; b.setAttribute('aria-busy', on ? 'true' : 'false'); b.disabled = !!on; }
export const loadingHTML = (t = 'Loading…') => `<div class="loading"><span class="spinner"></span><span>${t}</span></div>`;
export const pause = () => new Promise(r => setTimeout(r, 40));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt = n => Math.round(+n || 0).toLocaleString('en-IN');
export const inr = n => '₹' + fmt(n);
export const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
export const dmy = iso => (iso || '').split('-').reverse().join('-');
export const addD = (iso, n) => { const [y,m,d] = (iso || today()).split('-').map(Number), t = new Date(y, m-1, d + (+n || 0)); return t.getFullYear() + '-' + String(t.getMonth()+1).padStart(2,'0') + '-' + String(t.getDate()).padStart(2,'0'); };
export const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
export const setP = (o, p, v) => { const ks = p.split('.'), l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v; };
export const clone = o => JSON.parse(JSON.stringify(o));
export const units = unit => ({
  len: mm => unit === 'in' ? +(mm/25.4).toFixed(1) + '"' : Math.round(mm) + ' mm',
  toU: mm => unit === 'in' ? +(mm/25.4).toFixed(2) : Math.round(mm),
  fromU: v => unit === 'in' ? v * 25.4 : v,
  name: unit === 'in' ? 'inch' : 'mm'
});
let tmr;
export function toast(msg, act) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.append(t); }
  t.innerHTML = `<span>${esc(msg)}</span>` + (act ? '<button>Undo</button>' : ''); t.hidden = false;
  if (act) t.querySelector('button').onclick = () => { act(); t.hidden = true; };
  clearTimeout(tmr); tmr = setTimeout(() => t.hidden = true, 4500);
}
export const authMsg = e => ({
  'auth/invalid-credential':'Wrong username or password.','auth/wrong-password':'Wrong username or password.','auth/user-not-found':'Wrong username or password.',
  'auth/email-already-in-use':'That username is already taken.','auth/weak-password':'Password must be at least 6 characters.',
  'auth/network-request-failed':'No internet connection.','auth/too-many-requests':'Too many tries. Wait a minute and try again.',
  'auth/requires-recent-login':'Please sign out and sign in again, then retry.','permission-denied':'You do not have access to this.'
}[e && e.code] || (e && e.message) || String(e));
export const isAdminUser = u => !!u && (u.email || '').toLowerCase() === String(ADMIN_EMAIL).trim().toLowerCase();
export const cleanUser = u => String(u || '').trim().toLowerCase();
export const validUser = u => /^[a-z0-9][a-z0-9._-]{2,29}$/.test(u);

/* ---------- defaults ---------- */
export const DRAW = {sliding:'Sliding, 2-track', slmesh:'Sliding, 3-track with mesh', casement:'Casement (side-hung)', fixed:'Fixed glass', louver:'Louvers', vent:'Top-hung ventilator', tilt:'Tilt & turn', cdoor:'Casement door', sdoor:'Sliding door'};
export const TERMS = '1. Rates are per sq.ft of opening size; final billing on actual site measurement.\n2. 50% advance with order, balance before dispatch.\n3. Delivery within 3-4 weeks from order confirmation and final measurement.\n4. Installation includes fixing and silicone sealing. Civil, plaster and scaffolding work by the customer.\n5. Warranty: 10 years on uPVC profile, 1 year on hardware, against manufacturing defects.\n6. GST extra as applicable. Prices valid for the period shown above.';
const P = (id, name, draw, n, rate, desc) => ({id, name, draw, n, rate, desc});
export const defaultSettings = () => ({
  unit: 'mm', gstPct: 18, terms: TERMS, meshR: 60, grillR: 90, prefix: 'Q-' + new Date().getFullYear() + '-',
  glass: [['5mm clear',0],['5mm toughened',60],['8mm toughened',110],['DGU 5-12-5',280],['5mm frosted',40],['5mm reflective',70]],
  cols: [['White',0],['Woodgrain foil',120],['Anthracite grey',150]],
  products: [
    P('p1','2-track sliding window','sliding',2,550,'Lead-free uPVC profile with galvanised steel reinforcement. Two sliding shutters on twin tracks with smooth rollers, EPDM gaskets, interlock and crescent lock.'),
    P('p2','3-track sliding window with mesh','slmesh',3,700,'Three-track uPVC frame: two glass shutters plus a sliding insect-mesh shutter. Steel-reinforced profile, wool-pile weather seals and multi-point lock.'),
    P('p3','Casement window','casement',2,650,'Side-hung opening shutters with friction stays, multi-point locking handle and double EPDM gaskets for a tight seal against dust and rain.'),
    P('p4','Fixed glass window','fixed',1,350,'Non-opening uPVC frame with glazing beads. Maximum light and view; ideal for staircases and large openings.'),
    P('p5','Louvers','louver',1,450,'uPVC frame with adjustable glass louver blades for ventilation in bathrooms and utility areas. Blades tilt with a single lever.'),
    P('p6','Casement door','cdoor',1,850,'Heavy-duty door profile with steel reinforcement, 3D hinges, multi-point lock with cylinder and handle set, and a lower solid panel.'),
    P('p7','Sliding door','sdoor',2,750,'Large sliding door shutters on a low-threshold track with heavy-duty rollers, interlock and key lock. Suited to balconies and terraces.')
  ]
});
export const defaultProfile = name => ({shopName: name || '', tagline: '', addr: '', phone: '', email: '', gst: '', logo: '', logoW: 0, logoH: 0});
/* Firestore can't store nested arrays: glass/cols are [name, rate] pairs in memory, {name, rate} objects in the database. */
const OPT_KEYS = ['glass', 'cols'];
const unpackOpts = (v, d) => Array.isArray(v) && v.length ? v.map(r => Array.isArray(r) ? r : [r && r.name || '', +(r && r.rate) || 0]) : d;
export const packSettings = s => { const o = clone(s); OPT_KEYS.forEach(k => { if (Array.isArray(o[k])) o[k] = o[k].map(r => Array.isArray(r) ? {name: r[0], rate: r[1]} : r); }); return o; };
export const mergeSettings = s => { const d = defaultSettings(), o = Object.assign(d, s || {}, {products: (s && Array.isArray(s.products)) ? s.products : d.products});
  OPT_KEYS.forEach(k => { o[k] = unpackOpts(s && s[k], defaultSettings()[k]); }); return o; };

/* ---------- page guard for business pages ---------- */
export function requireBusiness() {
  return new Promise(res => {
    const stop = onAuthStateChanged(auth, async u => {
      stop();
      if (!u) { location.replace('index.html'); return; }
      if (isAdminUser(u)) { location.replace('admin.html'); return; }
      try {
        const l = await getDoc(doc(db, 'logins', u.uid));
        if (!l.exists()) throw new Error('This login is not linked to any business.');
        const bid = l.data().bid, b = await getDoc(doc(db, 'businesses', bid));
        if (!b.exists() || !b.data().active) throw new Error('inactive');
        res({user: u, bid, biz: b.data()});
      } catch (e) {
        const m = (e.code === 'permission-denied' || e.message === 'inactive') ? 'This business account is inactive. Please contact the administrator.' : authMsg(e);
        await signOut(auth).catch(() => {});
        location.replace('index.html?m=' + encodeURIComponent(m));
      }
    });
  });
}
export function topBar(active, biz) {
  const p = biz.profile || {}, el = document.createElement('header');
  el.className = 'top';
  el.innerHTML = `<div class="wrap"><div class="brand">${p.logo ? `<img src="${esc(p.logo)}" alt="">` : ''}<span>${esc(p.shopName || biz.name || 'My shop')}</span></div>
    <nav class="nav"><a href="quote.html"${active === 'quote' ? ' aria-current="page"' : ''}>Quotation</a><a href="profile.html"${active === 'profile' ? ' aria-current="page"' : ''}>Business profile</a><button id="outB">Sign out</button></nav></div>`;
  document.body.prepend(el);
  el.querySelector('#outB').onclick = () => signOut(auth).then(() => location.replace('index.html'));
}

/* ---------- window sketch: one list of shapes, drawn to SVG and to PDF ---------- */
export function geo(it, bw, bh, len) {
  const k = bw/100, o = [], W = +it.w || 1, H = +it.h || 1, tp = +it.top || 0, hasTop = tp > 0 && tp < H*.8;
  const mL = 12*k, mT = 10*k, mR = (hasTop ? 12 : 3)*k, mB = 3*k, aw = bw-mL-mR, ah = bh-mT-mB, s = Math.min(aw/W, ah/H);
  const fw = W*s, fh = H*s, x0 = mL+(aw-fw)/2, y0 = mT+(ah-fh)/2, lw = .55*k, tl = .25*k, ts = 3.6*k, f = Math.max(1.3*k, Math.min(fw, fh)*.045);
  const R = (x,y,w,h,c,l) => o.push({t:'r', x, y, w:Math.max(.3,w), h:Math.max(.3,h), f:c, lw:l});
  const L = (x1,y1,x2,y2,d,c) => o.push({t:'l', x1, y1, x2, y2, lw: c ? .12*k : tl, d, c});
  const X = (x,y,s,rot) => o.push({t:'x', x, y, s, z:ts, rot});
  const A = (x,y,dx,dy) => { const a = 1.7*k; o.push({t:'p', p:[x, y, x-dx*a-dy*a*.45, y-dy*a-dx*a*.45, x-dx*a+dy*a*.45, y-dy*a+dx*a*.45]}); };
  R(x0, y0, fw, fh, 'fr', lw);
  let my = y0+f, mh = fh-2*f;
  if (hasTop) { const th = tp*s; R(x0+f, y0+f, fw-2*f, th-1.5*f, 'gl', tl); X(x0+fw/2, y0+f+(th-1.5*f)/2, 'F'); my = y0+th+f*.5; mh = fh-th-1.5*f; }
  const n = Math.max(1, Math.min(6, Math.round(+it.n || 1))), mx = x0+f, pw = (fw-2*f)/n, ty = it.draw, door = ty === 'cdoor' || ty === 'sdoor', slide = ['sliding','slmesh','sdoor'].includes(ty);
  for (let i = 0; i < n; i++) {
    const px = mx + i*pw;
    if (ty === 'fixed') { R(px, my, pw, mh, 'gl', tl); X(px+pw/2, my+mh/2, 'F'); continue; }
    if (ty === 'louver') { R(px, my, pw, mh, 'gl', tl); const st = Math.max(2.2*k, mh/9); for (let v = my+st; v < my+mh-st*.4; v += st) { L(px+.8*k, v, px+pw-.8*k, v-st*.3); L(px+.8*k, v+.5*k, px+pw-.8*k, v-st*.3+.5*k, 0, 1); } continue; }
    const sf = Math.min(pw, mh)*.06+.5*k; R(px, my, pw, mh, 'fr', tl);
    const gx = px+sf, gy = my+sf, gw = pw-2*sf, gt = mh-2*sf, gh = door ? gt*.7 : gt;
    R(gx, gy, gw, gh, 'gl', tl); if (door) R(gx, gy+gh+sf*.5, gw, gt-gh-sf*.5, 'so', tl);
    const mesh = ty === 'slmesh' && i === n-1 && n > 1;
    if (mesh) { const st = Math.max(1.4*k, gw/12); for (let v = gx+st; v < gx+gw-.1; v += st) L(v, gy, v, gy+gh, 0, 1); for (let v = gy+st; v < gy+gh-.1; v += st) L(gx, v, gx+gw, v, 0, 1); }
    const d = .9*k;
    if (['casement','cdoor','tilt'].includes(ty)) { const hl = n === 1 || i%2 === 0, hx = hl ? gx : gx+gw, ox = hl ? gx+gw : gx; L(ox, gy, hx, gy+gh/2, d); L(hx, gy+gh/2, ox, gy+gh, d); }
    if (ty === 'tilt') { L(gx, gy, gx+gw/2, gy+gh, d); L(gx+gw/2, gy+gh, gx+gw, gy, d); }
    if (ty === 'vent') { L(gx, gy+gh, gx+gw/2, gy, d); L(gx+gw/2, gy, gx+gw, gy+gh, d); }
    if (slide && !mesh) { const dir = i < n/2 ? 1 : -1, cx = gx+gw/2, cy = gy+gh/2, al = Math.min(gw*.5, 14*k); L(cx-dir*al/2, cy, cx+dir*al/2, cy); A(cx+dir*al/2, cy, dir, 0); }
  }
  const dimH = (xa, xb, y, lab) => { L(xa, y0-1*k, xa, y-1.5*k); L(xb, y0-1*k, xb, y-1.5*k); L(xa, y, xb, y); A(xa, y, -1, 0); A(xb, y, 1, 0); X((xa+xb)/2, y-2.6*k, lab); };
  const dimV = (ya, yb, x, lab, side) => { const e = side*k, bx = x0+(side < 0 ? 0 : fw)+e; L(bx, ya, x+side*1.5*k, ya); L(bx, yb, x+side*1.5*k, yb); L(x, ya, x, yb); A(x, ya, 0, -1); A(x, yb, 0, 1); X(x+side*2.6*k, (ya+yb)/2, lab, 1); };
  dimH(x0, x0+fw, y0-5*k, len(W)); dimV(y0, y0+fh, x0-5*k, len(H), -1);
  if (hasTop) { const th = tp*s; dimV(y0, y0+th, x0+fw+5*k, len(tp), 1); dimV(y0+th, y0+fh, x0+fw+5*k, len(H-tp), 1); }
  return o;
}
const FILL = {fr:'#ffffff', gl:'#cfe6ee', so:'#d3d8dd'}, RGB = {fr:[255,255,255], gl:[207,230,238], so:[211,216,221]};
export function svg(it, len, bw = 100, bh = 72) {
  return `<svg viewBox="0 0 ${bw} ${bh}" role="img" aria-label="Window sketch">` + geo(it, bw, bh, len).map(o =>
    o.t === 'r' ? `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${FILL[o.f]}" stroke="#1b1f24" stroke-width="${o.lw}"/>` :
    o.t === 'l' ? `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${o.c ? '#8a949c' : '#1b1f24'}" stroke-width="${o.lw}"${o.d ? ` stroke-dasharray="${o.d} ${o.d}"` : ''}/>` :
    o.t === 'p' ? `<polygon points="${o.p.join(' ')}" fill="#1b1f24"/>` :
    `<text x="${o.x}" y="${o.y}" font-size="${o.z}" font-family="Inter,Arial,sans-serif" font-weight="500" fill="#1b1f24" text-anchor="middle" dominant-baseline="central"${o.rot ? ` transform="rotate(-90 ${o.x} ${o.y})"` : ''}>${esc(o.s)}</text>`).join('') + '</svg>';
}
export function pdfDraw(d, ops, ox, oy) {
  for (const o of ops) {
    if (o.t === 'r') { d.setLineDashPattern([], 0); d.setDrawColor(27,31,36); d.setLineWidth(o.lw); d.setFillColor(...RGB[o.f]); d.rect(ox+o.x, oy+o.y, o.w, o.h, 'FD'); }
    else if (o.t === 'l') { d.setLineDashPattern(o.d ? [o.d, o.d] : [], 0); o.c ? d.setDrawColor(138,148,156) : d.setDrawColor(27,31,36); d.setLineWidth(o.lw); d.line(ox+o.x1, oy+o.y1, ox+o.x2, oy+o.y2); }
    else if (o.t === 'p') { d.setFillColor(27,31,36); d.triangle(ox+o.p[0], oy+o.p[1], ox+o.p[2], oy+o.p[3], ox+o.p[4], oy+o.p[5], 'F'); }
    else { d.setTextColor(27,31,36); d.setFont('helvetica','normal'); d.setFontSize(o.z*2.835);
      if (o.rot) { const tw = d.getTextWidth(o.s); d.text(o.s, ox+o.x+o.z*.35, oy+o.y+tw/2, {angle:90}); } else d.text(o.s, ox+o.x, oy+o.y, {align:'center', baseline:'middle'}); }
  }
  d.setLineDashPattern([], 0);
}

/* ---------- rupees in words, Indian system ---------- */
const ON = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'], TN = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const w2 = n => n < 20 ? ON[n] : TN[Math.floor(n/10)] + (n%10 ? ' ' + ON[n%10] : ''), w3 = n => (n >= 100 ? ON[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' : '') : '') + (n%100 ? w2(n%100) : '');
export function words(v) { let n = Math.round(v); if (!n) return 'Zero'; const p = [], cr = Math.floor(n/1e7); n %= 1e7; const lk = Math.floor(n/1e5); n %= 1e5; const th = Math.floor(n/1e3); n %= 1e3;
  if (cr) p.push(words(cr) + ' Crore'); if (lk) p.push(w2(lk) + ' Lakh'); if (th) p.push(w2(th) + ' Thousand'); if (n) p.push(w3(n)); return p.join(' '); }
