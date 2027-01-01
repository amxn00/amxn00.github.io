import { initHero3D, initOdyssey3D } from './scene3d.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Preloader Curtain
const preloader = document.querySelector('.preloader');
const preCount = document.querySelector('.preloader__count');
const preFill = document.querySelector('.preloader__fill');

function finishPreloader() {
  if (preloader) preloader.classList.add('is-done');
  document.body.classList.add('is-ready');
}

if (reducedMotion || !preloader) {
  finishPreloader();
} else {
  let pct = 0;
  const step = () => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 16) + 10);
    if (preCount) preCount.textContent = String(pct).padStart(3, '0');
    if (preFill) preFill.style.width = `${pct}%`;
    if (pct < 100) {
      setTimeout(step, 38);
    } else {
      setTimeout(finishPreloader, 160);
    }
  };
  requestAnimationFrame(step);
}

// 2. Scroll Progress Rail & Sticky Nav
const scrollBar = document.querySelector('.scroll-rail__bar');
const navEl = document.querySelector('.nav');

window.addEventListener(
  'scroll',
  () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (scrollBar) {
      scrollBar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    }
    if (navEl) {
      navEl.classList.toggle('is-scrolled', window.scrollY > 36);
    }
  },
  { passive: true }
);

// 3. Mobile Drawer
const navToggle = document.querySelector('.nav__toggle');
const drawer = document.querySelector('.mobile-drawer');

if (navToggle && drawer) {
  const toggleDrawer = (open) => {
    const next = typeof open === 'boolean' ? open : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', next);
    navToggle.setAttribute('aria-expanded', String(next));
    document.body.style.overflow = next ? 'hidden' : '';
  };

  navToggle.addEventListener('click', () => toggleDrawer());
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      toggleDrawer(false);
    }
  });
}

// 4. Custom Magnetic Cursor & Magnetic Buttons (Desktop Pointer Only)
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (canHover && !reducedMotion && dot && ring) {
  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;

  window.addEventListener(
    'pointermove',
    (e) => {
      document.body.classList.add('has-cursor');
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    },
    { passive: true }
  );

  const loopCursor = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loopCursor);
  };
  requestAnimationFrame(loopCursor);

  document.querySelectorAll('a, button, .project-card').forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.24;
      const dy = (e.clientY - r.top - r.height / 2) * 0.24;
      btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

// 5. Role Typewriter
const roleText = document.getElementById('role-text');
const roles = [
  'B.Tech AI Student',
  'Interactive 3D & Frontend Builder',
  'AI Agents & Systems Explorer',
  'Open to Internships',
];

if (roleText && !reducedMotion) {
  let rIdx = 0;
  let charIdx = 0;
  let dir = 1;
  const tick = () => {
    const word = roles[rIdx];
    charIdx += dir;
    roleText.textContent = word.slice(0, charIdx);
    let wait = dir > 0 ? 55 : 28;
    if (charIdx === word.length) {
      dir = -1;
      wait = 1600;
    } else if (charIdx === 0) {
      dir = 1;
      rIdx = (rIdx + 1) % roles.length;
      wait = 240;
    }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 700);
}

// 6. Marquee Duplication
const mqTrack = document.querySelector('.marquee__track');
if (mqTrack) {
  mqTrack.innerHTML += mqTrack.innerHTML;
}

// 7. 3D Tilt & Spotlight on Project Cards
document.querySelectorAll('.project-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    const rx = ((0.5 - y / rect.height) * 4.5).toFixed(2);
    const ry = ((x / rect.width - 0.5) * 4.5).toFixed(2);
    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  });
  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
    card.style.setProperty('--mx', '-400px');
  });
});

// 8. Project Category Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    projectCards.forEach((card) => {
      const cats = (card.dataset.category || '').split(' ');
      const show = filter === 'all' || cats.includes(filter);
      card.classList.toggle('is-hidden', !show);
    });
  });
});

// 9. Scroll Reveal Observer
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-visible'));
}

// 10. Copy Email with Toast
const copyBtn = document.getElementById('copy-email');
const toast = document.querySelector('.toast');

if (copyBtn && toast) {
  let toastTimer;
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'aamnku1t077b@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      toast.textContent = `Copied ${email}`;
    } catch {
      toast.textContent = email;
    }
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  });
}

// 11. Boot 3D WebGL Experiences
initHero3D(document.getElementById('hero-3d'), document.querySelector('.hero__stage'));
initOdyssey3D(document.getElementById('odyssey'));
