/* Elite Dental Clinic: interactions and GSAP motion.
   Every control works without GSAP; GSAP adds the entrance, scroll scenes and reveals. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // ?static shows the finished page with no motion and every image loaded (used for review screenshots)
  const still = /[?&]static\b/.test(location.search);
  if (still) document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  const reduce = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth < 760;
  const WA = '231771110111';

  /* if the 3D tooth can't start (old phone, blocked CDN), show the still image of it */
  setTimeout(() => { if (!document.documentElement.classList.contains('tooth-ready')) $('#tooth').classList.add('is-fallback'); }, 5000);

  /* ---------- nav ---------- */
  const nav = $('#nav'), menu = $('.nav__menu'), drawer = $('#drawer');
  const solid = () => { nav.classList.toggle('is-solid', scrollY > 40); document.body.classList.toggle('past-hero', scrollY > innerHeight * .6); };
  solid(); addEventListener('scroll', solid, { passive: true });
  const setMenu = open => { menu.setAttribute('aria-expanded', open); drawer.hidden = !open; menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- specialties tabs ---------- */
  const items = $$('.spec__item'), frames = $$('.spec__frame img'), cap = $('.spec__cap');
  function openSpec(i, focus) {
    items.forEach((it, k) => { it.classList.toggle('is-open', k === i); $('button', it).setAttribute('aria-selected', k === i); $('button', it).tabIndex = k === i ? 0 : -1; });
    frames.forEach((f, k) => f.classList.toggle('is-on', k === i));
    cap.textContent = $('button', items[i]).textContent.trim();
    if (focus) $('button', items[i]).focus();
  }
  items.forEach((it, i) => {
    const b = $('button', it);
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => openSpec(i));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); openSpec((i + d + items.length) % items.length, true); }
    });
  });

  /* ---------- treatments: filter + rail ---------- */
  const rail = $('#rail'), cards = $$('.tcard', rail), chips = $$('.svc .chip');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', x === c); });
    const f = c.dataset.f;
    const show = cards.filter(k => f === 'all' || k.dataset.c === f);
    const apply = () => {
      cards.forEach(k => k.classList.toggle('is-out', !show.includes(k)));
      rail.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (window.gsap && !reduce) gsap.fromTo(show, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .04, overwrite: true, clearProps: 'opacity,transform' });
      drawArt(show);
    };
    if (window.gsap && !reduce) gsap.to(cards.filter(k => !k.classList.contains('is-out')), { y: -16, opacity: 0, duration: .25, ease: 'power2.in', stagger: .02, onComplete: apply, overwrite: true });
    else apply();
  }));
  const step = () => (cards.find(k => !k.classList.contains('is-out'))?.offsetWidth || 300) + 16;
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: (b.dataset.rail === 'next' ? 1 : -1) * step(), behavior: reduce ? 'auto' : 'smooth' })));
  // line drawings draw themselves in
  function drawArt(list) {
    if (!window.gsap || reduce) return;
    gsap.fromTo(list.map(k => $('.tcard__art img', k)), { scale: 1.18 }, { scale: 1, duration: 1.4, ease: 'expo.out', stagger: .06, clearProps: 'transform' });
  }


  /* ---------- carousel (coverflow + reviews) ---------- */
  function carousel(root, { slideSel, prev, next, spread, scale, rot, fade, auto }) {
    const slides = $$(slideSel, root), dotsEl = $('.dots', root), n = slides.length;
    let cur = 0, timer = 0;
    const dots = slides.map((_, i) => { const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Show ${i + 1} of ${n}`); b.addEventListener('click', () => go(i, true)); dotsEl.appendChild(b); return b; });
    function layout() {
      slides.forEach((s, i) => {
        let o = i - cur; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        const a = Math.abs(o);
        const tf = `translateX(calc(-50% + ${o * spread}%)) scale(${1 - Math.min(a, 2) * scale}) rotateY(${-o * rot}deg)`;
        const op = a > 2 ? 0 : 1 - a * fade;
        if (window.gsap && !reduce) gsap.to(s, { transform: tf, opacity: op, duration: .9, ease: 'expo.out', overwrite: true });
        else { s.style.transform = tf; s.style.opacity = op; }
        s.style.zIndex = 10 - a; s.classList.toggle('is-on', o === 0);
        s.setAttribute('aria-hidden', o !== 0);
        s.style.pointerEvents = a > 1 ? 'none' : '';
      });
      dots.forEach((d, i) => d.setAttribute('aria-selected', i === cur));
    }
    function go(i, user) { cur = (i + n) % n; layout(); if (user) restart(); }
    $(prev, root).addEventListener('click', () => go(cur - 1, true));
    $(next, root).addEventListener('click', () => go(cur + 1, true));
    slides.forEach((s, i) => s.addEventListener('click', () => { if (i !== cur) go(i, true); }));
    let x0 = null;
    root.addEventListener('pointerdown', e => { x0 = e.clientX; });
    root.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), true); });
    function restart() { clearInterval(timer); if (auto && !reduce) timer = setInterval(() => go(cur + 1), auto); }
    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', () => clearInterval(timer));
    layout(); restart();
    return { layout };
  }
  const flow = carousel($('#flow'), { slideSel: '.slide', prev: '[data-flow="prev"]', next: '[data-flow="next"]', spread: 62, scale: .16, rot: 10, fade: .25, auto: 5200 });
  const quotes = carousel($('#quotes'), { slideSel: '.quote', prev: '[data-q="prev"]', next: '[data-q="next"]', spread: 104, scale: .08, rot: 0, fade: .45, auto: 6500 });
  addEventListener('resize', () => { flow.layout(); quotes.layout(); });

  /* ---------- the clinic's film (Facebook player, loaded only when asked) ---------- */
  const film = $('#film');
  if (film) $('.film__play', film).addEventListener('click', () => {
    const src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent('https://www.facebook.com/reel/3251555395234631/') + '&show_text=false&autoplay=true&width=1280&height=720';
    const f = document.createElement('iframe');
    f.src = src; f.title = 'Elite Dental Clinic introduction video'; f.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'; f.allowFullscreen = true;
    film.appendChild(f); $('.film__play', film).remove();
  });

  /* ---------- FAQ: one open at a time, animated height ---------- */
  const qs = $$('.faq details');
  qs.forEach(d => {
    const sum = $('summary', d), body = $('.faq__a', d);
    sum.addEventListener('click', e => {
      e.preventDefault();
      const opening = !d.open;
      if (opening) qs.filter(o => o !== d && o.open).forEach(close);
      opening ? open(d) : close(d);
    });
    function open(el) {
      el.open = true;
      if (window.gsap && !reduce) gsap.fromTo($('.faq__a', el), { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .6, ease: 'expo.out' });
    }
    function close(el) {
      const b = $('.faq__a', el);
      if (window.gsap && !reduce) gsap.to(b, { height: 0, opacity: 0, duration: .35, ease: 'power2.in', onComplete: () => { el.open = false; b.style.height = ''; b.style.opacity = ''; } });
      else el.open = false;
    }
    d._close = close;
  });

  /* ---------- booking in two steps ---------- */
  const form = $('#booker'), p1 = $('#pane-1'), p2 = $('#pane-2'), bar = $('#bk-bar');
  const needs = $$('#bk-need .chip');
  needs.forEach(c => c.addEventListener('click', () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); $('#bk-err1').textContent = ''; }));
  function toStep(n) {
    const one = n === 1;
    p1.classList.toggle('is-on', one); p2.classList.toggle('is-on', !one);
    p1.disabled = !one; p2.disabled = one;
    bar.style.width = one ? '50%' : '100%';
    $('#bk-step').textContent = `Step ${n} of 2`;
    $('#bk-title').textContent = one ? 'What do you need?' : 'Your details';
    (one ? needs[0] : $('#bk-name')).focus({ preventScroll: true });
  }
  $('#bk-next').addEventListener('click', () => {
    if (!needs.some(c => c.getAttribute('aria-pressed') === 'true')) { $('#bk-err1').textContent = 'Choose at least one treatment, or "Not sure".'; return; }
    toStep(2);
  });
  $('#bk-back').addEventListener('click', () => toStep(1));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#bk-name'), phoneIn = $('#bk-phone'), err = $('#bk-err2');
    name.removeAttribute('aria-invalid'); phoneIn.removeAttribute('aria-invalid');
    if (!name.value.trim()) { name.setAttribute('aria-invalid', 'true'); err.textContent = 'Please add your name so the clinic knows who is booking.'; name.focus(); return; }
    if ((phoneIn.value.match(/\d/g) || []).length < 7) { phoneIn.setAttribute('aria-invalid', 'true'); err.textContent = 'Please add a phone number the clinic can call back.'; phoneIn.focus(); return; }
    err.textContent = '';
    const picked = needs.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent.trim());
    const msg = `Hello Elite Dental Clinic,\nI'd like to book a visit.\nTreatment: ${picked.join(', ')}.\nWhen: ${$('#bk-when').value}.\nName: ${name.value.trim()}\nPhone: ${phoneIn.value.trim()}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  /* ---------- GSAP motion ---------- */
  function motion() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    if (reduce) {
      // reduced motion: everything is shown as is; the tooth redraws on scroll without the pinned scene
      return;
    }

    // hero entrance
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .25 });
    intro.from('.hero__title .line > span', { yPercent: 110, duration: 1.3, stagger: .1 })
      .from('.hero__lede', { y: 24, opacity: 0, filter: 'blur(6px)', duration: 1.1 }, '-=.9')
      .from('.hero__actions > *', { y: 20, opacity: 0, duration: 1, stagger: .08 }, '-=.85')
      .from('.hero__facts > div', { y: 18, opacity: 0, duration: 1, stagger: .08 }, '-=.9')
      .from('.hero__where, .hero__scroll', { y: 16, opacity: 0, duration: 1 }, '-=.8')
      .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0);

    // hero leaves: pinned while the molar comes forward and the copy lifts away
    gsap.timeline({
      scrollTrigger: { trigger: '.hero__stage', start: 'top top', end: '+=70%', pin: true, scrub: .6, onUpdate: s => { window.toothScroll = s.progress; } }
    })
      .to('.hero__copy', { y: -80, opacity: 0, filter: 'blur(8px)', ease: 'none' }, 0)
      .to('.hero__facts', { y: -40, opacity: 0, ease: 'none' }, 0)
      .to('.hero__where, .hero__scroll', { opacity: 0, ease: 'none' }, 0);

    // headings: words rise into place
    $$('.reveal-words').forEach(h => {
      const words = [];
      const walk = node => {
        [...node.childNodes].forEach(ch => {
          if (ch.nodeType === 3) {
            const frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const w = document.createElement('span'); w.className = 'w'; w.textContent = part; frag.appendChild(w); words.push(w);
            });
            ch.replaceWith(frag);
          } else if (ch.nodeType === 1) walk(ch);
        });
      };
      walk(h);
      gsap.from(words, { yPercent: 60, opacity: .15, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    gsap.utils.toArray('.lede').forEach(l => gsap.from(l, { y: 24, opacity: .15, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%', once: true } }));

    // about: photo opens from the bottom, small cards follow
    gsap.fromTo('.about__photo', { clipPath: 'inset(45% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.about__photo', start: 'top 80%', once: true } });
    gsap.from('.about__photo img', { scale: 1.25, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: '.about__photo', start: 'top 80%', once: true } });
    gsap.from('.mini', { y: 40, opacity: .15, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.about__cards', start: 'top 88%', once: true } });

    // specialties: frame rises, tabs stagger in
    gsap.from('.spec__frame', { y: 80, rotate: -2, opacity: .15, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.spec', start: 'top 70%', once: true } });
    gsap.from('.spec__item', { x: 40, opacity: .15, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.spec__list', start: 'top 85%', once: true } });

    // treatments: cards slide in from the right and draw their line art
    ScrollTrigger.create({ trigger: '#rail', start: 'top 85%', once: true, onEnter: () => {
      // only the cards on screen slide in; the rest of the row stays fully visible, so nothing is left faded
      const vis = cards.filter(k => !k.classList.contains('is-out') && k.getBoundingClientRect().left < innerWidth);
      gsap.from(vis, { x: 120, opacity: .15, duration: 1.2, ease: 'expo.out', stagger: .07, clearProps: 'opacity,transform' });
      drawArt(vis);
    } });

    // team + technology: images open like shutters
    ScrollTrigger.batch('.person, .tcell', {
      start: 'top 88%', once: true,
      onEnter: els => {
        gsap.fromTo(els, { clipPath: 'inset(18% 10% 18% 10% round 28px)', opacity: .15, y: 40 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, y: 0, duration: 1.4, ease: 'expo.out', stagger: .12, clearProps: 'clipPath' });
      }
    });
    gsap.utils.toArray('.person__img img, .tcell img').forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));

    // the film frame opens up; the practical notes follow
    gsap.fromTo('.film__frame', { clipPath: 'inset(12% 8% 12% 8% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.film__frame', start: 'top 82%', once: true } });
    gsap.fromTo('.film__poster', { scale: 1.25 }, { scale: 1.02, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: '.film__frame', start: 'top 82%', once: true } });
    gsap.from('.know__grid > div', { y: 40, opacity: .15, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.know__grid', start: 'top 88%', once: true } });

    // carousels and booking arrive
    gsap.from('.flow__track', { y: 80, opacity: .15, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#flow', start: 'top 85%', once: true } });
    gsap.from('.booker', { y: 60, rotate: 1.5, opacity: .15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.booker', start: 'top 88%', once: true } });
    gsap.from('.contact li, .socials', { x: -30, opacity: .15, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.contact', start: 'top 90%', once: true } });
    gsap.from('.quotes__track', { y: 60, opacity: .15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#quotes', start: 'top 88%', once: true } });
    gsap.from('.faq details', { y: 30, opacity: .15, duration: .9, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '.faq__list', start: 'top 88%', once: true } });

    // footer: the giant name rises letter by letter as the page ends
    gsap.from('.foot__mark span', { yPercent: 70, opacity: .15, ease: 'none', stagger: .08, scrollTrigger: { trigger: '.foot__mark', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
    gsap.from('.foot__title, .foot__top .pill', { y: 50, opacity: .15, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.foot', start: 'top 80%', once: true } });

    addEventListener('load', () => ScrollTrigger.refresh());
  }
  if (window.gsap) motion(); else addEventListener('load', motion);
})();
