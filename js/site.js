/* Quartier — code partagé : ballons, maillot, navigation, animations de base */
window.Q = (() => {
  let uid = 0;
  const rot = (x, y, a) => { const r = a * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
  const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const pent = (cx, cy, r, a0) => Array.from({ length: 5 }, (_, i) => { const a = (a0 + i * 72) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; });

  // ombrage commun : reflet en haut à gauche, ombre en bas à droite
  const shade = id => `<defs><radialGradient id="h${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient><clipPath id="c${id}"><circle r="48"/></clipPath></defs>`;

  const balls = {
    foot(id) {
      // vrai ballon en 3D : icosaèdre tronqué (12 pentagones, 20 hexagones) projeté sur une sphère
      const P = (1 + Math.sqrt(5)) / 2, V = [];
      for (const s of [1, -1]) for (const t of [1, -1]) { V.push([0, s, t * P], [s, t * P, 0], [t * P, 0, s]); }
      const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k);
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(dot(a, a)), nrm = a => mul(a, 1 / len(a));
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const nb = V.map(a => V.map((b, j) => j).filter(j => Math.abs(len(sub(a, V[j])) - 2) < 1e-6));
      const third = (i, j) => add(V[i], mul(sub(V[j], V[i]), 1 / 3));
      const faces = [];
      V.forEach((_, i) => faces.push({ k: 'p', pts: nb[i].map(j => third(i, j)) }));
      for (let i = 0; i < 12; i++) for (const j of nb[i]) for (const k of nb[i]) if (i < j && j < k && nb[j].includes(k))
        faces.push({ k: 'h', pts: [third(i, j), third(j, i), third(j, k), third(k, j), third(k, i), third(i, k)] });
      // orientation propre à chaque ballon
      const g = id * 2.399963, ax = .5 + (g % 1.1), ay = 1.7 * g % 6.283, az = .9 * g % 6.283;
      const R = p => { let [x, y, z] = p, c, s;
        c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
        c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
        c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; return [x, y, z]; };
            const out = [];
      for (const f of faces) {
        const pts = f.pts.map(R), c = nrm(pts.reduce(add, [0, 0, 0]));
        // ordre des sommets autour du centre de la face
        const u = nrm(sub(pts[0], mul(c, dot(pts[0], c)))), w = cross(c, u);
        pts.sort((a, b) => Math.atan2(dot(a, w), dot(a, u)) - Math.atan2(dot(b, w), dot(b, u)));
        if (c[2] < -.25) continue;
        const ring = [];
        pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length];
          for (let s = 0; s < 6; s++) { const q = add(a, mul(sub(b, a), s / 6)); ring.push(nrm(add(mul(q, .968), mul(c, .032 * len(q))))); } });
        const d = 'M' + ring.map(q => (q[0] * 48.6).toFixed(2) + ' ' + (q[1] * 48.6).toFixed(2)).join('L') + 'Z';
        const col = f.k === 'p' ? '#1c1d23' : '#f6f5f0';
        out.push([c[2], `<path d="${d}" fill="${col}" stroke="#00000059" stroke-width=".45" stroke-linejoin="round"/>`]);
      }
      out.sort((a, b) => a[0] - b[0]);
      return `<defs><radialGradient id="fs${id}" cx="33%" cy="27%" r="30%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="fo${id}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#0b1020" stop-opacity=".32"/><stop offset="1" stop-color="#05070f" stop-opacity=".72"/></radialGradient>
        <radialGradient id="fb${id}" cx="70%" cy="82%" r="40%"><stop offset="0" stop-color="#7fb0ff" stop-opacity=".22"/><stop offset="1" stop-color="#7fb0ff" stop-opacity="0"/></radialGradient></defs>
        <circle r="48" fill="#77766f"/><g clip-path="url(#c${id})">${out.map(o => o[1]).join('')}</g><!--L-->
        <circle r="48" fill="url(#fo${id})"/><circle r="48" fill="url(#fb${id})"/><ellipse cx="-14" cy="-20" rx="19" ry="12" transform="rotate(-38 -14 -20)" fill="url(#fs${id})"/>`;
    },
    basket() {
      return `<circle r="48" fill="#e9692c"/><g fill="none" stroke="#2b1206" stroke-width="3.2" stroke-linecap="round"><path d="M0-48V48M-48 0H48"/><path d="M-33-35C-14-14-14 14-33 35M33-35C14-14 14 14 33 35"/></g>`;
    },
    volley(id) {
      let o = `<circle r="48" fill="#f2c21b"/><g clip-path="url(#c${id})">`;
      for (let k = 0; k < 3; k++) o += `<g transform="rotate(${k * 120})"><path d="M-4 0C14-18 20-36 12-56L34-56C40-32 28-10 8 8Z" fill="#1d4fbf"/><path d="M-4 0C14-18 20-36 12-56M8 8C28-10 40-32 34-56M2 4C21-14 30-34 23-56" fill="none" stroke="#10131c" stroke-opacity=".45" stroke-width="1.6"/></g>`;
      return o + `</g>`;
    },
    hand(id) {
      return `<circle r="48" fill="#f4f1ea"/><g clip-path="url(#c${id})"><path d="M-50-34C-18-22-18 22-50 34Z" fill="#1d4fbf"/><path d="M50-34C18-22 18 22 50 34Z" fill="#e8402f"/><path d="M-30-48C-6-30 6-30 30-48M-30 48C-6 30 6 30 30 48" fill="none" stroke="#17181d" stroke-width="5"/><path d="M-44-16C-26-6-26 6-44 16M44-16C26-6 26 6 44 16" fill="none" stroke="#f4f1ea" stroke-width="3"/></g>`;
    },
    rugby() {
      return `<g transform="rotate(-32)"><ellipse rx="49" ry="30" fill="#f2eee4"/><clipPath id="rg${uid}"><ellipse rx="49" ry="30"/></clipPath><g clip-path="url(#rg${uid})"><rect x="-36" y="-40" width="9" height="80" fill="#3a7bff"/><rect x="27" y="-40" width="9" height="80" fill="#3a7bff"/><rect x="-22" y="-40" width="4" height="80" fill="#17181d"/><rect x="18" y="-40" width="4" height="80" fill="#17181d"/></g><path d="M-49 0Q0-6 49 0" fill="none" stroke="#0003" stroke-width="2"/><g stroke="#9a948a" stroke-width="2.4" stroke-linecap="round"><path d="M-12-6V2M-6-6V2M0-6V2M6-6V2M12-6V2"/></g><ellipse rx="49" ry="30" fill="url(#hr${uid})"/><defs><radialGradient id="hr${uid}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient></defs></g>`;
    }
  };
  function ball(type, cls = '') {
    const id = ++uid;
    const inner = balls[type](id);
    const sh = (type === 'rugby' || type === 'foot') ? '' : `<circle r="48" fill="url(#h${id})"/>`;
    const [body, light = ''] = inner.split('<!--L-->');
    return `<svg class="${cls}" viewBox="-50 -50 100 100" aria-hidden="true">${shade(id)}<g class="bp">${body}</g>${light}${sh}</svg>`;
  }

  // maillot (devant ou dos) : manches montées, col en V côte, poignets, panneaux latéraux, tissu jacquard, plis
  const BODY = 'M152 30C172 42 228 42 248 30L298 46C330 56 362 84 392 124L356 170C338 162 322 156 308 154C298 240 300 340 304 440C238 454 162 454 96 440C100 340 102 240 92 154C78 156 62 162 44 170L8 124C38 84 70 56 102 46Z';
  function jersey(side) {
    const id = ++uid, front = side === 'front', J = '#3a7bff', D = '#0f1d45';
    const T = (x, y, s, f, w, txt, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-size="${s}" ${w ? `font-weight="${w}"` : ''} ${extra}>${txt}</text>`;
    let o = `<defs>
      <clipPath id="j${id}"><path d="${BODY}"/></clipPath>
      <linearGradient id="jl${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".18" stop-color="#000" stop-opacity=".12"/><stop offset=".4" stop-color="#fff" stop-opacity=".14"/><stop offset=".58" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
      <linearGradient id="jv${id}" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <pattern id="jp${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="14" height="7" fill="#fff" opacity=".045"/></pattern>
      <pattern id="jm${id}" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#000" opacity=".12"/></pattern>
      <filter id="jb${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="js${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
    </defs>
    <ellipse cx="200" cy="462" rx="150" ry="9" fill="#000" opacity=".5" filter="url(#js${id})"/>
    <path d="${BODY}" fill="${J}"/>
    <g clip-path="url(#j${id})">
      <rect width="400" height="470" fill="url(#jp${id})"/>
      <rect width="400" height="470" fill="url(#jm${id})"/>
      <!-- panneaux latéraux -->
      <path d="M308 152C292 230 290 340 296 446L320 446L320 140Z M92 152C108 230 110 340 104 446L80 446L80 140Z" fill="${D}" opacity=".55"/>
      <path d="M308 152C292 230 290 340 296 446 M92 152C108 230 110 340 104 446" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>
      <!-- poignets -->
      <path d="M396 120L358 174L344 162L382 108Z M4 120L42 174L56 162L18 108Z" fill="${D}"/>
      <path d="M380 112L345 159 M20 112L55 159" stroke="#fff" stroke-width="2" opacity=".9"/>
      <!-- coutures d'emmanchure -->
      <path d="M298 46C292 84 296 124 308 154 M102 46C108 84 104 124 92 154" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.2"/>
      <path d="M296 48C290 86 294 124 305 152 M104 48C110 86 106 124 95 152" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1" stroke-dasharray="2 2"/>
      <!-- plis du tissu -->
      <g filter="url(#jb${id})" fill="none" stroke-linecap="round">
        <path d="M120 170C132 230 128 300 138 420" stroke="#000" stroke-opacity=".22" stroke-width="10"/>
        <path d="M300 158C276 176 262 196 250 226 M100 158C124 176 138 196 150 226" stroke="#000" stroke-opacity=".2" stroke-width="7"/>
        <path d="M226 300C236 340 232 380 240 420" stroke="#000" stroke-opacity=".12" stroke-width="9"/>
        <path d="M282 170C270 240 276 310 266 420" stroke="#000" stroke-opacity=".2" stroke-width="10"/>
        <path d="M150 180C160 250 156 330 162 410" stroke="#fff" stroke-opacity=".1" stroke-width="12"/>
        <path d="M300 160C268 150 250 150 228 160 M100 160C132 150 150 150 172 160" stroke="#000" stroke-opacity=".12" stroke-width="8"/>
        <path d="M110 430C160 420 240 420 290 430" stroke="#000" stroke-opacity=".2" stroke-width="10"/>
        <path d="M330 70C350 92 366 108 380 124 M70 70C50 92 34 108 20 124" stroke="#fff" stroke-opacity=".1" stroke-width="9"/>
      </g>
      <rect width="400" height="470" fill="url(#jl${id})"/>
      <rect width="400" height="470" fill="url(#jv${id})"/>
      <!-- ourlet -->
      <path d="M96 432C162 446 238 446 304 432" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.4" stroke-dasharray="3 2.4"/>
    </g>
    <path d="${BODY}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>`;
    if (front) {
      o += `
      <!-- col en V côtelé, intérieur du dos visible -->
      <path d="M152 30C172 42 228 42 248 30L200 90Z" fill="#1d3b85"/>
      <path d="M156 32C174 41 226 41 244 32" fill="none" stroke="${D}" stroke-width="5"/>
      <path d="M150 29L200 92L250 29" fill="none" stroke="${D}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M157 30L200 83L243 30" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>
      <path d="M150 29L200 92L250 29" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="11" stroke-dasharray="1 2" stroke-linejoin="round"/>
      <!-- marque de l'équipementier (fictive) -->
      <g transform="translate(146 128)" fill="#fff" opacity=".95"><path d="M-12 4L-2-6L2-2L-8 8Z M-2 4L8-6L12-2L2 8Z"/></g>
      <!-- écusson du club -->
      <g transform="translate(254 126)">
        <path d="M-15-17H15V1C15 12 0 20 0 20S-15 12-15 1Z" fill="${D}" stroke="#fff" stroke-width="1.6"/>
        <path d="M-15-17H15V-9H-15Z" fill="#fff" opacity=".95"/>
        ${T(0, -10.6, 6.2, 'Inter,sans-serif', 800, 'AS Q', 'fill="' + D + '" letter-spacing=".6"')}
        <circle cy="3" r="6.5" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M0-1.5L3.6 1.2L2.2 5.4H-2.2L-3.6 1.2Z" fill="#fff"/>
      </g>
      <!-- 1 : poitrine -->
      <g class="patch" data-p="1">
        ${T(200, 196, 11.5, 'Inter,sans-serif', 700, 'BOULANGERIE', 'fill="#fff" letter-spacing="4"')}
        ${T(200, 240, 46, 'Anton,Impact,sans-serif', 0, 'MARTIN', 'fill="#fff" letter-spacing="1.5"')}
        <path d="M150 250H250" stroke="#fff" stroke-width="2" opacity=".85"/>
      </g>
      <!-- 2 : manche (horizontal, dans la manche) -->
      <g class="patch" data-p="2"><rect x="322" y="96" width="40" height="15" rx="3" fill="#f4f1ea"/>${T(342, 107, 8.6, 'Anton,Impact,sans-serif', 0, "COIFF'&amp;CO", 'fill="#17181d" letter-spacing=".3"')}</g>
      <!-- badge de ligue sur l'autre manche -->
      <g transform="translate(60 104)"><circle r="9" fill="#f4f1ea"/><circle r="6.6" fill="none" stroke="${J}" stroke-width="1.6"/><path d="M0-3.6L1 -1H3.6L1.5.6 2.3 3.4 0 1.8-2.3 3.4-1.5.6-3.6-1H-1Z" fill="${D}"/></g>
      <!-- étiquette au bas du maillot -->
      <g transform="translate(122 414)"><rect x="-13" y="-7" width="26" height="14" rx="2" fill="${D}"/>${T(0, 3, 6.4, 'Inter,sans-serif', 800, 'AS Q', 'fill="#fff" letter-spacing=".8"')}</g>`;
    } else {
      o += `
      <!-- col rond du dos -->
      <path d="M150 29C170 43 230 43 250 29" fill="none" stroke="${D}" stroke-width="11" stroke-linecap="round"/>
      <path d="M156 33C174 44 226 44 244 33" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>
      <!-- 3 : nuque -->
      <g class="patch" data-p="3"><rect x="170" y="52" width="60" height="16" rx="3" fill="${D}"/>${T(200, 64, 10, 'Anton,Impact,sans-serif', 0, 'LE PRIMEUR', 'fill="#f4f1ea" letter-spacing=".6"')}</g>
      <!-- nom et numéro -->
      ${T(200, 122, 27, 'Anton,Impact,sans-serif', 0, 'QUARTIER', 'fill="#fff" letter-spacing="3"')}
      ${T(203, 296, 168, 'Anton,Impact,sans-serif', 0, '10', 'fill="#000" opacity=".22" filter="url(#js' + id + ')"')}
      ${T(200, 292, 168, 'Anton,Impact,sans-serif', 0, '10', 'fill="#fff" stroke="' + D + '" stroke-width="3" paint-order="stroke"')}
      <!-- 4 : bas du dos -->
      <g class="patch" data-p="4"><rect x="132" y="330" width="136" height="40" rx="7" fill="${D}"/>${T(200, 347, 9.5, 'Inter,sans-serif', 700, 'GARAGE', 'fill="#7fb0ff" letter-spacing="3"')}${T(200, 364, 16, 'Anton,Impact,sans-serif', 0, 'DU CENTRE', 'fill="#f4f1ea" letter-spacing="1"')}</g>`;
    }
    return o;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !reduce && !!window.gsap && !!window.ScrollTrigger;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // logo
  $$('.logo').forEach(l => l.insertAdjacentHTML('beforeend', '<i class="dot" aria-hidden="true"></i>'));
  // navigation : page courante + fond au scroll
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('nav ul a').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
  const nav = $('nav');
  const solid = () => nav && nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();
  // bandeau des sports
  $$('.marq div').forEach(d => d.innerHTML = Array(4).fill('Foot<b>●</b>Basket<b>●</b>Rugby<b>●</b>Handball<b>●</b>Volley<b>●</b>').join(''));
  // curseur
  const cur = $('#cur');
  if (cur) {
    addEventListener('pointermove', e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
    $$('a,button,input,summary').forEach(a => { a.addEventListener('pointerenter', () => cur.classList.add('on')); a.addEventListener('pointerleave', () => cur.classList.remove('on')); });
  }

  let lenis = null;
  if (!motion) document.documentElement.classList.add('static');
  else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (window.Lenis) {
      try {
        lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
        $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); } }));
      } catch (e) { lenis = null; }
    }
    gsap.to('#bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });
    const later = () => {
    $$('[data-r]').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    $$('.marq div').forEach(d => gsap.fromTo(d, { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.cnt').forEach(el => {
      const to = +el.dataset.to, o = { v: 0 }; el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('fr-FR') }) });
    });
      ScrollTrigger.refresh();
    };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', later); else later();
    addEventListener('load', () => ScrollTrigger.refresh());
  }
  const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
  return { ball, jersey, motion, $, $$, eur };
})();
