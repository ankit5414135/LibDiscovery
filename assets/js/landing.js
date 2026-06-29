// =========================================
// LibDiscovery – Landing Page JS
// =========================================

// Splash Screen
window.addEventListener('load', () => {
  const fill = document.getElementById('splashFill');
  const pct = document.getElementById('splashPercent');
  let p = 0;
  const timer = setInterval(() => {
    p += Math.random() * 18 + 4;
    if (p >= 100) { p = 100; clearInterval(timer); }
    fill.style.width = p + '%';
    pct.textContent = Math.floor(p) + '%';
    if (p >= 100) {
      setTimeout(() => document.getElementById('splash').classList.add('hidden'), 400);
    }
  }, 80);
});

// Navbar scroll
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 40) nav.style.borderBottomColor = 'var(--border)';
  else nav.style.borderBottomColor = 'transparent';
});

// Animate hero numbers
function animateCounters() {
  document.querySelectorAll('.hnum').forEach(el => {
    const target = parseInt(el.dataset.target);
    let curr = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      curr = Math.min(curr + step, target);
      el.textContent = curr + (target >= 100 ? '+' : '');
      if (curr >= target) clearInterval(timer);
    }, 35);
  });
}

// Intersection Observer for counters
const heroObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); heroObs.disconnect(); } });
}, { threshold: 0.3 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObs.observe(heroStats);

// Animate feature cards on scroll
const cardObs = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.style.opacity = '1', i * 80);
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('[data-aos]').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  cardObs.observe(el);
});

// Theme toggle
function toggleTheme() {
  const body = document.getElementById('body');
  body.classList.toggle('light-mode');
  const icon = document.getElementById('themeIcon');
  icon.className = body.classList.contains('light-mode') ? 'fas fa-sun' : 'fas fa-moon';
}

// Mobile menu toggle
let menuOpen = false;
function toggleMenu() {
  const links = document.querySelector('.nav-links');
  menuOpen = !menuOpen;
  links.style.display = menuOpen ? 'flex' : '';
  if (menuOpen) {
    links.style.flexDirection = 'column';
    links.style.position = 'absolute';
    links.style.top = '64px';
    links.style.left = '0';
    links.style.right = '0';
    links.style.background = 'var(--bg2)';
    links.style.padding = '20px';
    links.style.borderBottom = '1px solid var(--border)';
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); window.location.href = 'login.html'; }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});
