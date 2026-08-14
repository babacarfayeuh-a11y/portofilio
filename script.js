/* ═══════════════════════════════════════════════════════════
   PORTFOLIO JAVASCRIPT — Interactions, Animations & Logic
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── State ───────────────────────────────────────────── */
  let currentLang = 'fr';
  let isDark = true;
  let particleAnimId;

  /* ── DOM Helpers ─────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ═══════════════════════════════════════════════════════
     PARTICLES CANVAS
  ═══════════════════════════════════════════════════════ */
  function initParticles() {
    const container = $('#particles');
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let particles = [];
    let W, H;

    function resize() {
      W = canvas.width = container.offsetWidth;
      H = canvas.height = container.offsetHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: -Math.random() * 0.5 - 0.1,
        opacity: Math.random() * 0.6 + 0.1,
        life: 0,
        maxLife: Math.random() * 300 + 200,
      };
    }

    function init() {
      resize();
      particles = Array.from({ length: 80 }, createParticle);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      particles.forEach((p, i) => {
        p.x += p.dx;
        p.y += p.dy;
        p.life++;

        const t = p.life / p.maxLife;
        const alpha = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 180, 255, ${p.opacity * alpha})`;
        ctx.fill();

        if (p.life >= p.maxLife || p.y < -10 || p.x < -10 || p.x > W + 10) {
          particles[i] = createParticle();
          particles[i].y = H + 10; // reset from bottom
        }
      });

      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 180, 255, ${(1 - dist / 120) * 0.08})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      particleAnimId = requestAnimationFrame(draw);
    }

    init();
    draw();
    window.addEventListener('resize', init);
  }

  /* ═══════════════════════════════════════════════════════
     DYNAMIC TYPING EFFECT
  ═══════════════════════════════════════════════════════ */
  function initTyping() {
    const el = $('#dynamic-title');
    if (!el) return;

    const phrases = {
      en: ['Web Applications', 'Mobile Apps', 'REST APIs', 'Clean Code', 'Digital Solutions'],
      fr: ['Applications Web', 'Applications Mobile', 'APIs REST', 'Code Propre', 'Solutions Numériques'],
    };

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timeout;

    function type() {
      const lang = currentLang;
      const list = phrases[lang];
      const current = list[phraseIndex % list.length];

      if (isDeleting) {
        charIndex--;
      } else {
        charIndex++;
      }

      el.textContent = current.substring(0, charIndex);

      let delay = isDeleting ? 50 : 90;

      if (!isDeleting && charIndex === current.length) {
        delay = 2000;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex++;
        delay = 400;
      }

      timeout = setTimeout(type, delay);
    }

    type();
  }

  /* ═══════════════════════════════════════════════════════
     NAVBAR — Scroll & Mobile Toggle
  ═══════════════════════════════════════════════════════ */
  function initNavbar() {
    const navbar = $('#navbar');
    const hamburger = $('#hamburger');
    const navLinks = $('#nav-links');
    const links = $$('.nav-link');

    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 30);
      updateActiveLink();
    }, { passive: true });

    hamburger?.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const spans = $$('span', hamburger);
      const isOpen = navLinks.classList.contains('open');
      if (spans[0]) spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
      if (spans[1]) spans[1].style.opacity = isOpen ? '0' : '1';
      if (spans[2]) spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
    });

    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        $$('span', hamburger).forEach(s => { s.style.transform = ''; s.style.opacity = '1'; });
      });
    });

    function updateActiveLink() {
      const sections = $$('section[id]');
      let current = '';
      sections.forEach(s => {
        const top = s.offsetTop - 100;
        if (window.scrollY >= top) current = s.id;
      });
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
    }
  }

  /* ═══════════════════════════════════════════════════════
     THEME TOGGLE (Dark / Light)
  ═══════════════════════════════════════════════════════ */
  function initTheme() {
    const btn = $('#theme-toggle');
    if (!btn) return;

    const saved = localStorage.getItem('portfolio_theme');
    if (saved === 'light') { isDark = false; document.body.classList.add('light'); }

    btn.addEventListener('click', () => {
      isDark = !isDark;
      document.body.classList.toggle('light', !isDark);
      localStorage.setItem('portfolio_theme', isDark ? 'dark' : 'light');
    });
  }

  /* ═══════════════════════════════════════════════════════
     LANGUAGE TOGGLE (EN / FR)
  ═══════════════════════════════════════════════════════ */
  function initLang() {
    const btn = $('#lang-toggle');
    const label = $('#lang-label');
    if (!btn) return;

    const saved = localStorage.getItem('portfolio_lang') || 'fr';
    currentLang = saved;
    label.textContent = saved === 'fr' ? 'EN' : 'FR';
    applyLang(saved);

    btn.addEventListener('click', () => {
      currentLang = currentLang === 'fr' ? 'en' : 'fr';
      label.textContent = currentLang === 'fr' ? 'EN' : 'FR';
      localStorage.setItem('portfolio_lang', currentLang);
      applyLang(currentLang);
    });
  }

  function applyLang(lang) {
    $$('[data-en][data-fr]').forEach(el => {
      const text = el.getAttribute(`data-${lang}`);
      if (text) el.textContent = text;
    });
  }

  /* ═══════════════════════════════════════════════════════
     REVEAL ON SCROLL
  ═══════════════════════════════════════════════════════ */
  function initReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
            animateSkillBars(entry.target);
          }, i * 80);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    $$('.reveal').forEach(el => observer.observe(el));
  }

  /* ═══════════════════════════════════════════════════════
     SKILL BARS ANIMATION
  ═══════════════════════════════════════════════════════ */
  function animateSkillBars(container) {
    $$('.skill-fill', container).forEach(fill => {
      setTimeout(() => fill.classList.add('animated'), 100);
    });

    // Also trigger on skills section
    const skillsSection = $('#skills');
    if (skillsSection) {
      const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          $$('.skill-fill').forEach(fill => fill.classList.add('animated'));
          obs.disconnect();
        }
      }, { threshold: 0.2 });
      obs.observe(skillsSection);
    }
  }

  /* ═══════════════════════════════════════════════════════
     PROJECT FILTER
  ═══════════════════════════════════════════════════════ */
  function initFilter() {
    const btns = $$('.filter-btn');
    const cards = $$('.project-card');

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        cards.forEach((card, i) => {
          const cats = (card.dataset.category || '').split(' ');
          const show = filter === 'all' || cats.includes(filter);

          if (show) {
            card.classList.remove('hidden');
            card.style.animationDelay = `${i * 60}ms`;
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     CONTACT FORM
  ═══════════════════════════════════════════════════════ */
  function initContactForm() {
    const form = $('#contact-form');
    const status = $('#form-status');
    if (!form || !status) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = $('#submit-contact-btn');
      const btnText = $('.btn-text', btn);

      // Validate
      const name = $('#name').value.trim();
      const email = $('#email').value.trim();
      const subject = $('#subject').value.trim();
      const message = $('#message').value.trim();

      if (!name || !email || !subject || !message) {
        status.textContent = currentLang === 'fr'
          ? '⚠️ Veuillez remplir tous les champs.'
          : '⚠️ Please fill in all fields.';
        status.className = 'form-status error';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = currentLang === 'fr'
          ? '⚠️ Adresse email invalide.'
          : '⚠️ Invalid email address.';
        status.className = 'form-status error';
        return;
      }

      // Simulate sending (replace with EmailJS or FormSubmit in production)
      btn.disabled = true;
      btnText.textContent = currentLang === 'fr' ? 'Envoi en cours...' : 'Sending...';

      setTimeout(() => {
        btn.disabled = false;
        btnText.textContent = currentLang === 'fr' ? 'Envoyer le Message' : 'Send Message';
        status.textContent = currentLang === 'fr'
          ? '✅ Message envoyé avec succès ! Je vous répondrai bientôt.'
          : '✅ Message sent successfully! I\'ll get back to you soon.';
        status.className = 'form-status success';
        form.reset();
        setTimeout(() => { status.textContent = ''; }, 6000);
      }, 1500);
    });
  }

  /* ═══════════════════════════════════════════════════════
     FOOTER YEAR
  ═══════════════════════════════════════════════════════ */
  function setYear() {
    const el = $('#year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ═══════════════════════════════════════════════════════
     SMOOTH SCROLL for anchor links
  ═══════════════════════════════════════════════════════ */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     CARD TILT EFFECT
  ═══════════════════════════════════════════════════════ */
  function initTilt() {
    $$('.project-card, .skill-category').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.5s ease';
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     INIT ALL
  ═══════════════════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initTyping();
    initNavbar();
    initTheme();
    initLang();
    initReveal();
    initFilter();
    initContactForm();
    setYear();
    initSmoothScroll();
    setTimeout(initTilt, 500);

    // Animate skill bars when page loads if skills section is visible
    const skillsSection = $('#skills');
    if (skillsSection) {
      const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          $$('.skill-fill').forEach(fill => fill.classList.add('animated'));
          obs.disconnect();
        }
      }, { threshold: 0.15 });
      obs.observe(skillsSection);
    }

    console.log('%c🚀 Portfolio Loaded Successfully!', 'color:#00b4ff;font-size:16px;font-weight:bold;');
    console.log('%c💻 Built with pure HTML, CSS & JS — No frameworks needed!', 'color:#00e5ff;font-size:12px;');
  });
})();
