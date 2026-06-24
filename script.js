/* ── Anniversary Surprise — script.js ── */

// ── Password / Lock Screen ──────────────────────────────────────────────────
const PASSWORD = 'love';          // Change this to your actual password
const ANNIVERSARY_YEAR = 2022;    // Change to the year your relationship started

const lockScreen   = document.getElementById('lock-screen');
const mainSite     = document.getElementById('main-site');
const passwordInput = document.getElementById('password-input');
const unlockBtn    = document.getElementById('unlock-btn');
const errorMsg     = document.getElementById('error-msg');

function unlock() {
  const val = passwordInput.value.trim().toLowerCase();
  if (val === PASSWORD || val === String(ANNIVERSARY_YEAR)) {
    lockScreen.classList.add('unlocking');
    setTimeout(() => {
      lockScreen.classList.add('hidden');
      mainSite.classList.remove('hidden');
      document.body.style.overflow = 'auto';
      initSite();
    }, 800);
  } else {
    errorMsg.textContent = 'Not quite — try again 💔';
    passwordInput.classList.add('shake');
    setTimeout(() => {
      passwordInput.classList.remove('shake');
      errorMsg.textContent = '';
    }, 600);
  }
}

unlockBtn.addEventListener('click', unlock);
passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });

// Tiny shake animation via JS (avoids needing CSS keyframe in stylesheet)
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}
  }
  .shake { animation: shake .35s ease; }
`;
document.head.appendChild(shakeStyle);

// ── Floating Hearts Canvas ──────────────────────────────────────────────────
const canvas = document.getElementById('hearts-canvas');
const ctx    = canvas.getContext('2d');

let hearts = [];
let animRunning = false;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function spawnHeart(x, y) {
  hearts.push({
    x: x ?? Math.random() * canvas.width,
    y: y ?? canvas.height + 20,
    size:  10 + Math.random() * 18,
    vx:   (Math.random() - .5) * 1.5,
    vy:  -(1.5 + Math.random() * 2.5),
    alpha: 1,
    spin:  (Math.random() - .5) * .06,
    angle: 0,
    color: ['#c0395e','#e07090','#ff8fab','#ffb3cc','#ffc8d8'][Math.floor(Math.random()*5)]
  });
}

function drawHeart(x, y, size, color, alpha, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle   = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * .3);
  ctx.bezierCurveTo( size * .6, -size,  size * 1.1, size * .2, 0, size * .8);
  ctx.bezierCurveTo(-size * 1.1, size * .2, -size * .6, -size, 0, -size * .3);
  ctx.fill();
  ctx.restore();
}

function animHearts() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hearts = hearts.filter(h => h.alpha > 0);
  hearts.forEach(h => {
    h.x     += h.vx;
    h.y     += h.vy;
    h.angle += h.spin;
    h.alpha -= .004;
    drawHeart(h.x, h.y, h.size, h.color, Math.max(0, h.alpha), h.angle);
  });
  requestAnimationFrame(animHearts);
}
animHearts();

// Spawn a few ambient hearts periodically
setInterval(() => {
  if (mainSite.classList.contains('hidden')) return;
  spawnHeart();
}, 1200);

// Burst on confetti button
document.getElementById('confetti-btn').addEventListener('click', () => {
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      spawnHeart(
        canvas.width  / 2 + (Math.random() - .5) * 200,
        canvas.height / 2
      );
    }, i * 60);
  }
});

// Burst on click anywhere in site
document.addEventListener('click', e => {
  if (mainSite.classList.contains('hidden')) return;
  for (let i = 0; i < 5; i++) {
    spawnHeart(e.clientX + (Math.random()-0.5)*30, e.clientY + (Math.random()-0.5)*30);
  }
});


// ── Site Initialisation (runs after unlock) ─────────────────────────────────
function initSite() {
  setYearsCount();
  initNav();
  initLetter();
  initTimeline();
  initGallery();
  initReasons();
  initCarousel();
  setFooterDate();
}

// ── Years badge ─────────────────────────────────────────────────────────────
function setYearsCount() {
  const years = new Date().getFullYear() - ANNIVERSARY_YEAR;
  document.getElementById('years-count').textContent = years > 0 ? years : '∞';
}

// ── Nav scroll shadow ────────────────────────────────────────────────────────
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ── Love Letter envelope reveal ──────────────────────────────────────────────
function initLetter() {
  const envelope = document.getElementById('letter-envelope');
  const front    = envelope.querySelector('.envelope-front');
  const back     = envelope.querySelector('.envelope-back');

  front.addEventListener('click', () => {
    front.classList.add('hidden');
    back.classList.remove('hidden');
  });
}

// ── Timeline scroll animation ────────────────────────────────────────────────
function initTimeline() {
  const items = document.querySelectorAll('.timeline-item[data-aos]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.25 });
  items.forEach(el => obs.observe(el));
}

// ── Gallery scroll animation ─────────────────────────────────────────────────
function initGallery() {
  const cards = document.querySelectorAll('.gallery-card[data-aos]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  cards.forEach(el => obs.observe(el));
}

// ── Flip cards ───────────────────────────────────────────────────────────────
function initReasons() {
  const cards = document.querySelectorAll('.reason-card');
  cards.forEach(card => {
    const back = card.querySelector('.card-back');
    back.textContent = card.dataset.reason;
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });
}

// ── Wishes carousel ──────────────────────────────────────────────────────────
function initCarousel() {
  const wishCards  = Array.from(document.querySelectorAll('.wish-card'));
  const dotsWrap   = document.getElementById('wish-dots');
  let current = 0;

  wishCards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'wish-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Wish ${i+1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(idx) {
    wishCards[current].classList.remove('active');
    dotsWrap.children[current].classList.remove('active');
    current = (idx + wishCards.length) % wishCards.length;
    wishCards[current].classList.add('active');
    dotsWrap.children[current].classList.add('active');
  }

  document.getElementById('prev-wish').addEventListener('click', () => goTo(current - 1));
  document.getElementById('next-wish').addEventListener('click', () => goTo(current + 1));

  // Auto-advance every 5 s
  setInterval(() => goTo(current + 1), 5000);
}

// ── Footer date ──────────────────────────────────────────────────────────────
function setFooterDate() {
  const el = document.getElementById('footer-date');
  el.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}
