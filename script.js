// ===== TRENDING 2026 — Lenis + Framer Motion + Big Photo DOM View =====
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// LENIS SMOOTH SCROLL (disabled if user prefers reduced motion)
let lenis;
if (!prefersReduced) {
  try {
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, smoothTouch: false });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    document.documentElement.classList.add('lenis', 'lenis-smooth');
  } catch (e) {}
}

// NAV TOGGLE
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
toggle?.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});
links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// YEAR
const yEl = document.getElementById('year');
if (yEl) yEl.textContent = new Date().getFullYear();

// TYPED ROLES
const roles = ["Junior Software Developer", "Python Developer", "Python Automation", "Web Developer"];
let ri = 0, ci = 0, del = false;
const typed = document.getElementById('typed');
function tick() {
  if (!typed) return;
  const w = roles[ri];
  if (!del) {
    typed.textContent = w.slice(0, ci + 1); ci++;
    if (ci === w.length) { del = true; return setTimeout(tick, 1400); }
  } else {
    typed.textContent = w.slice(0, ci - 1); ci--;
    if (ci === 0) { del = false; ri = (ri + 1) % roles.length; }
  }
  setTimeout(tick, del ? 32 : 86);
}
tick();

// SCROLL PROGRESS (top bar)
const pBar = document.getElementById('progress');
function onScrollProgress() {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  const p = h > 0 ? window.scrollY / h : 0;
  if (pBar) pBar.style.transform = `scaleX(${p})`;
  const tl = document.getElementById('timeline');
  const tlProg = document.getElementById('timelineProgress');
  if (tl && tlProg) {
    const r = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = r.height + vh * 0.2;
    const entered = vh - r.top;
    const prog = Math.max(0, Math.min(1, entered / total));
    tlProg.style.transform = `scaleY(${prog})`;
  }
}
window.addEventListener('scroll', onScrollProgress, { passive: true });
onScrollProgress();

// ACTIVE NAV
const navAs = [...document.querySelectorAll('.nav__links a')];
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
document.querySelectorAll('section, header').forEach(s => io.observe(s));

// SMOOTH SCROLL OFFSET (use Lenis if available)
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (!id || id === '#') return;
    if (id.length > 1) {
      e.preventDefault();
      const el = document.querySelector(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 72;
        if (lenis) lenis.scrollTo(top, { duration: 1 }); else window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  });
});

// FRAMER MOTION REVEALS — scroll-triggered
function motionReveals() {
  if (prefersReduced) { document.querySelectorAll('[data-reveal],[data-stagger] > *').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; }); const pc = document.getElementById('photoCard'); if (pc) { pc.style.opacity = '1'; pc.style.transform = 'none'; } return; }
  const FM = window.FramerMotion;
  const reveals = document.querySelectorAll('[data-reveal]');
  const staggers = document.querySelectorAll('[data-stagger]');
  if (FM && FM.inView && FM.animate) {
    reveals.forEach(el => {
      el.style.opacity = '0'; el.style.transform = 'translateY(18px)';
      FM.inView(el, () => { FM.animate(el, { opacity: 1, transform: 'translateY(0px)' }, { duration: .6, easing: 'ease-out' }); }, { amount: .18 });
    });
    staggers.forEach(group => {
      const kids = [...group.children];
      kids.forEach(k => { k.style.opacity = '0'; k.style.transform = 'translateY(14px)'; });
      FM.inView(group, () => { kids.forEach((k, i) => { FM.animate(k, { opacity: 1, transform: 'translateY(0px)' }, { duration: .5, delay: i * 0.07, easing: 'ease-out' }); }); }, { amount: .16 });
    });
    const pc = document.getElementById('photoCard');
    if (pc) {
      pc.style.opacity = '0'; pc.style.transform = 'translateY(10px) scale(.98)';
      FM.inView(pc, () => FM.animate(pc, { opacity: 1, transform: 'translateY(0px) scale(1)' }, { duration: .7, easing: [.22, 1, .36, 1] }), { amount: .2 });
    }
  } else {
    const obs = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (en.isIntersecting) { en.target.style.transition = 'opacity .6s ease, transform .6s ease'; en.target.style.opacity = '1'; en.target.style.transform = 'translateY(0)'; }
      });
    }, { threshold: .14 });
    document.querySelectorAll('[data-reveal],[data-stagger] > *').forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateY(14px)'; obs.observe(el); });
    setTimeout(() => document.querySelectorAll('[data-reveal]').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; }), 800);
  }
}
let tries = 0;
const iv = setInterval(() => { if (window.FramerMotion || tries > 30) { clearInterval(iv); motionReveals(); } tries++; }, 180);
setTimeout(motionReveals, 900);

// PARALLAX ORBS (mouse + scroll) — disabled for reduced-motion
if (!prefersReduced) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY * 0.035;
      document.querySelectorAll('.orb').forEach((o, i) => {
        o.style.transform = `translateY(${y * (0.6 + i * 0.4)}px) translateX(${Math.sin(window.scrollY * 0.0006 + i) * 8}px)`;
      });
      ticking = false;
    });
  });
  window.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - .5) * 10;
    const y = (e.clientY / window.innerHeight - .5) * 10;
    const pc = document.getElementById('photoCard');
    if (pc && window.innerWidth > 900) pc.style.transform = `rotateX(${-y * 0.04}deg) rotateY(${x * 0.06}deg)`;
  });
}

// REPO TRACK DRAG
const track = document.getElementById('repoTrack');
if (track) {
  let down = false, startX, scrollLeft;
  track.addEventListener('mousedown', e => { down = true; track.classList.add('dragging'); startX = e.pageX - track.offsetLeft; scrollLeft = track.scrollLeft; });
  track.addEventListener('mouseleave', () => { down = false; track.classList.remove('dragging'); });
  track.addEventListener('mouseup', () => { down = false; track.classList.remove('dragging'); });
  track.addEventListener('mousemove', e => {
    if (!down) return; e.preventDefault();
    const x = e.pageX - track.offsetLeft; const walk = (x - startX) * 1.2; track.scrollLeft = scrollLeft - walk;
  });
}

// CONTACT — wired to formsubmit.co (free, no signup)
window.handleSubmit = async (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const fd = new FormData(form);
  const name = (fd.get('name') || '').toString().trim();
  const email = (fd.get('email') || '').toString().trim();
  const msg = (fd.get('message') || '').toString().trim();
  const honey = ((fd.get('_honey') || fd.get('_gotcha') || '')).toString().trim();
  if (honey) return false;
  if (!name || !email || !msg) { toast('Please fill all fields.'); return false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Please enter a valid email.'); return false; }

  let action = form.getAttribute('action') || '';
  if (!action || action.includes('YOUR_FORM_ID')) {
    toast('Form not configured.');
    return false;
  }
  // formsubmit.co needs /ajax/ prefix for JSON response
  if (action.includes('formsubmit.co') && !action.includes('/ajax/')) {
    action = action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
  }

  const orig = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="ri-loader-4-line" style="animation:spin 1s linear infinite"></i> Sending…'; }

  try {
    const res = await fetch(action, {
      method: 'POST',
      body: fd,
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      form.reset();
      toast('Message sent — check Gmail (click verification link first time) ✓');
    } else {
      const data = await res.json().catch(() => ({}));
      const err = data.errors ? data.errors.map(e => e.message).join(', ') : 'Failed to send. Try again or reach via LinkedIn.';
      toast(err);
    }
  } catch (err) {
    toast('Network error — please try again or contact via LinkedIn.');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
  return false;
};

function toast(m) {
  let t = document.createElement('div');
  t.textContent = m;
  t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#0F172A;color:#EAF0FA;border:1px solid rgba(255,255,255,.12);padding:12px 16px;border-radius:999px;font-size:13px;font-weight:600;z-index:99;box-shadow:0 16px 40px rgba(0,0,0,.45);backdrop-filter:blur(10px);max-width:92vw;text-align:center';
  document.body.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s, transform .3s'; t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(8px)'; }, 2600);
  setTimeout(() => t.remove(), 3000);
}
