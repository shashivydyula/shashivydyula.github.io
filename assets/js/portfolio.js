(() => {
  const introEl = document.getElementById('hadouken-intro');
  const introCanvas = document.getElementById('intro-canvas');
  const ambientCanvas = document.getElementById('ambient-canvas');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const replayMobileBtn = document.getElementById('replay-intro-mobile');
  const hudStageBadge = document.getElementById('hud-stage-badge');
  const hudRoleLabel = document.getElementById('hud-role-label');
  const calloutSub = document.getElementById('callout-sub');
  const calloutMain = document.getElementById('callout-main');
  const comboPills = document.querySelectorAll('.combo-pill');

  const heroShowcase = document.getElementById('hero-showcase');
  const heroClinician = document.getElementById('hero-sprite-clinician');
  const heroAnalyst = document.getElementById('hero-sprite-analyst');
  const heroModeBadge = document.getElementById('showcase-mode-badge');
  const heroTransformBtn = document.getElementById('hero-transform-btn');
  const formSwitchBtns = document.querySelectorAll('.form-switch-btn');

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  let introRaf = null;
  let particles = [];
  let shockwaves = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function setComboStep(step) {
    comboPills.forEach((pill) => {
      pill.classList.toggle('active', Number(pill.dataset.step) <= step);
    });
  }

  // Particle + Shockwave Canvas Engine for the Hadouken Intro
  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function spawnBurst(x, y, count, speedScale = 1) {
    const palette = ['#22d3ee', '#5eead4', '#fde047', '#f59e0b', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.5 + Math.random() * 9.5) * speedScale;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 4.2,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)],
        shard: Math.random() > 0.55
      });
    }
    shockwaves.push({
      x,
      y,
      radius: 18,
      maxRadius: Math.max(window.innerWidth, window.innerHeight) * 0.58,
      alpha: 0.9,
      color: '#22d3ee'
    });
  }

  function renderIntroCanvas() {
    if (!introCanvas || introEl.classList.contains('is-hidden')) {
      introRaf = null;
      return;
    }
    const ctx = setupCanvas(introCanvas);
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Subtle ambient energy motes while intro plays
    if (particles.length < 48 && Math.random() < 0.45) {
      particles.push({
        x: Math.random() * w,
        y: h + 10,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(1.2 + Math.random() * 2.2),
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.65,
        decay: 0.005,
        color: Math.random() > 0.35 ? '#22d3ee' : '#f59e0b',
        shard: false
      });
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.radius += (s.maxRadius - s.radius) * 0.1 + 10;
      s.alpha -= 0.028;
      if (s.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy *= 0.97;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.shard) {
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.size * 1.8, -p.size * 0.5, p.size * 3.6, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    introRaf = requestAnimationFrame(renderIntroCanvas);
  }

  function finishIntro() {
    clearTimers();
    introEl.classList.add('is-hidden');
    document.body.classList.remove('intro-active');
    if (introRaf) {
      cancelAnimationFrame(introRaf);
      introRaf = null;
    }
  }

  function playHadoukenIntro() {
    if (prefersReducedMotion) {
      finishIntro();
      return;
    }

    clearTimers();
    particles = [];
    shockwaves = [];
    document.body.classList.add('intro-active');
    introEl.classList.remove('is-hidden', 'phase-charge', 'phase-fire', 'phase-explosion', 'phase-evolved', 'shake-impact');

    hudStageBadge.textContent = 'STAGE 01 // CLINICAL ORIGIN';
    hudRoleLabel.textContent = 'CLASS: DENTAL SURGEON (8 YRS CLINICAL)';
    calloutSub.textContent = 'CLINICIAN TO HEALTHCARE IT';
    calloutMain.textContent = 'HADOUKEN!';
    setComboStep(1);

    if (!introRaf) {
      introRaf = requestAnimationFrame(renderIntroCanvas);
    }

    // Phase 1: Clinician Charges
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-charge');
      spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.52, 24, 0.45);
    }, 80));

    // Phase 2: Fire Hadouken!
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-fire');
      hudStageBadge.textContent = 'STAGE 02 // HADOUKEN SURGE';
      setComboStep(2);
      spawnBurst(window.innerWidth * 0.38, window.innerHeight * 0.5, 45, 0.9);
    }, 1250));

    // Phase 3: Explosion & Metamorphosis
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-explosion', 'shake-impact');
      spawnBurst(window.innerWidth * 0.54, window.innerHeight * 0.5, 95, 1.35);
    }, 2050));

    // Phase 4: Senior Business Analyst Emerges
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-evolved');
      hudStageBadge.textContent = 'TRANSFORMATION COMPLETE';
      hudRoleLabel.textContent = 'CLASS: SENIOR BUSINESS ANALYST (7+ YRS IT)';
      calloutSub.textContent = 'LEVEL UP // DR. SHASHIKANTH';
      calloutMain.textContent = 'BUSINESS ANALYST!';
      setComboStep(3);
      spawnBurst(window.innerWidth * 0.72, window.innerHeight * 0.48, 55, 0.85);
    }, 2480));

    // Phase 5: Reveal Full Portfolio
    timers.push(setTimeout(() => {
      finishIntro();
    }, 4400));
  }

  // Ambient Background Particles for Portfolio
  function startAmbientCanvas() {
    if (!ambientCanvas || prefersReducedMotion) return;
    let ctx = setupCanvas(ambientCanvas);
    const dots = Array.from({ length: 34 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      color: Math.random() > 0.35 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(245, 158, 11, 0.28)'
    }));

    window.addEventListener('resize', () => {
      ctx = setupCanvas(ambientCanvas);
    });

    function tick() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x = (d.x + d.vx + w) % w;
        d.y = (d.y + d.vy + h) % h;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Hero Interactive Fighter Toggle + Mini Hadouken Blast
  function setHeroForm(form) {
    const isClinician = form === 'clinician';
    heroClinician.classList.toggle('active', isClinician);
    heroAnalyst.classList.toggle('active', !isClinician);
    heroModeBadge.textContent = isClinician ? 'FORM I // DENTAL SURGEON' : 'FORM II // SENIOR BUSINESS ANALYST';
    formSwitchBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.form === form);
    });
  }

  function triggerHeroTransformation() {
    if (!heroShowcase) return;
    setHeroForm('clinician');
    heroShowcase.classList.remove('is-blasting');
    void heroShowcase.offsetWidth;
    setTimeout(() => {
      heroShowcase.classList.add('is-blasting');
    }, 320);
    setTimeout(() => {
      setHeroForm('analyst');
    }, 620);
    setTimeout(() => {
      heroShowcase.classList.remove('is-blasting');
    }, 1050);
  }

  skipBtn?.addEventListener('click', finishIntro);
  replayBtn?.addEventListener('click', playHadoukenIntro);
  replayMobileBtn?.addEventListener('click', () => {
    mobileDrawer?.classList.remove('open');
    playHadoukenIntro();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !introEl.classList.contains('is-hidden')) {
      finishIntro();
    }
  });

  heroTransformBtn?.addEventListener('click', triggerHeroTransformation);
  formSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => setHeroForm(btn.dataset.form));
  });

  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  copyEmailBtn?.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email || 'dr.vskanth@gmail.com';
    const labelSpan = copyEmailBtn.querySelector('span');
    try {
      await navigator.clipboard.writeText(email);
      if (labelSpan) labelSpan.textContent = 'Copied!';
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = 'Copy Email';
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });

  startAmbientCanvas();
  playHadoukenIntro();
})();
