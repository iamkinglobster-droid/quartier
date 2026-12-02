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
      const c = pent(0, 0, 15, 0);
      let o = `<circle r="48" fill="#f7f7f2"/><g clip-path="url(#c${id})">`;
      o += `<polygon points="${pts(c)}" fill="#17181d"/>`;
      for (let i = 0; i < 5; i++) {
        const a = 36 + i * 72, [px, py] = rot(0, -44, a);
        o += `<polygon points="${pts(pent(px, py, 16, a + 180))}" fill="#17181d"/>`;
        const [vx, vy] = c[i], [ex, ey] = rot(0, -30, i * 72);
        o += `<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#17181d" stroke-width="2"/>`;
        const [fx, fy] = rot(0, -48, i * 72);
        o += `<line x1="${ex.toFixed(1)}" y1="${ey.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#17181d" stroke-width="2"/>`;
      }
      return o + `</g>`;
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
    const sh = type === 'rugby' ? '' : `<circle r="48" fill="url(#h${id})"/>`;
    return `<svg class="${cls}" viewBox="-50 -50 100 100" aria-hidden="true">${shade(id)}${inner}${sh}</svg>`;
  }

  // maillot (devant ou dos), avec emplacements de sponsors
  const BODY = 'M140 30C162 46 238 46 260 30L326 54C352 66 374 92 394 130L348 172L318 146L320 434C240 448 160 448 80 434L82 146L52 172L6 130C26 92 48 66 74 54Z';
  function jersey(side) {
    const id = ++uid, front = side === 'front';
    let o = `<defs><clipPath id="j${id}"><path d="${BODY}"/></clipPath>
      <linearGradient id="jg${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
      <pattern id="jp${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#000" opacity=".035"/></pattern></defs>
      <ellipse cx="200" cy="462" rx="150" ry="10" fill="#000" opacity=".45"/>
      <path d="${BODY}" fill="#3a7bff"/>
      <g clip-path="url(#j${id})">
        <rect width="400" height="470" fill="url(#jp${id})"/>
        <path d="M82 146L102 150L100 440L80 440Z M318 146L298 150L300 440L320 440Z" fill="#17181d"/>
        <path d="M394 130L348 172L338 160L384 118Z M6 130L52 172L62 160L16 118Z" fill="#17181d"/>
        <rect width="400" height="470" fill="url(#jg${id})"/>
      </g>`;
    if (front) {
      o += `<path d="M140 30L200 96L260 30L248 26L200 78L152 26Z" fill="#17181d"/>
      <g class="patch" data-p="1">
        <text x="200" y="196" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="13" letter-spacing="3" fill="#fff">BOULANGERIE</text>
        <text x="200" y="244" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="50" fill="#fff">MARTIN</text>
      </g>
      <g class="patch" data-p="2" transform="translate(50 110) rotate(-42)"><rect x="-34" y="-12" width="68" height="24" rx="5" fill="#f4f1ea"/><text y="6" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="#17181d">COIFF'&amp;CO</text></g>
      <g transform="translate(272 110)"><path d="M-18-20H18V2C18 14 0 24 0 24S-18 14-18 2Z" fill="#17181d"/><path d="M-12-14H12V1C12 10 0 17 0 17S-12 10-12 1Z" fill="none" stroke="#3a7bff" stroke-width="2"/><text y="4" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="#f4f1ea">ASQ</text></g>`;
    } else {
      o += `<path d="M140 30C162 46 238 46 260 30L254 24C234 38 166 38 146 24Z" fill="#17181d"/>
      <g class="patch" data-p="3"><rect x="166" y="54" width="68" height="20" rx="4" fill="#17181d"/><text x="200" y="69" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="13" fill="#f4f1ea">LE PRIMEUR</text></g>
      <text x="200" y="124" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" fill="#fff">QUARTIER</text>
      <text x="200" y="300" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="170" fill="#fff">10</text>
      <g class="patch" data-p="4"><rect x="118" y="330" width="164" height="44" rx="8" fill="#17181d"/><text x="200" y="350" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="10" letter-spacing="2.5" fill="#3a7bff">GARAGE</text><text x="200" y="368" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="17" fill="#f4f1ea">DU CENTRE</text></g>`;
    }
    return o;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !reduce && !!window.gsap && !!window.ScrollTrigger;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // logo
  $$('.logo').forEach(l => l.insertAdjacentHTML('beforeend', ball('foot')));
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
