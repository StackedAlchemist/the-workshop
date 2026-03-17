/* ============================================================
   HOME.JS — index.html specific scripts
   Hero parallax, gear spin, particles
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Scroll Parallax ───────────────────────────────────────
  const heroContent = document.querySelector('.hero-content');
  const gears       = document.querySelectorAll('.gear');

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;

    if (heroContent) {
      heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
    }

    gears.forEach((g, i) => {
      const dir    = i % 2 === 0 ? 1 : -1;
      const speed  = (i + 1) * 0.04;
      g.style.transform = `rotate(${scrolled * speed * dir}deg)`;
    });
  });

  // ── Particle generator ────────────────────────────────────
  // Particles are in the HTML; just let CSS animate them.
  // Optionally, dynamically create more particles:
  const hero = document.querySelector('.hero');
  if (hero) {
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left             = Math.random() * 100 + '%';
      p.style.animationDuration = (7 + Math.random() * 8) + 's';
      p.style.animationDelay   = (Math.random() * 6) + 's';
      p.style.width            = (2 + Math.random() * 3) + 'px';
      p.style.height           = p.style.width;
      hero.appendChild(p);
    }
  }

});
