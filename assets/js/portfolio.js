(() => {
  const introEl = document.getElementById('hadouken-intro');
  const introCanvas = document.getElementById('intro-canvas');
  const ambientCanvas = document.getElementById('ambient-canvas');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const replayMobileBtn = document.getElementById('replay-intro-mobile');
  const hudStageBadge = document.getElementById('hud-stage-badge');
  const hudRoleLabel = document.getElementById('hud-role-label');
  const hudChip1 = document.getElementById('hud-chip-1');
  const hudChip2 = document.getElementById('hud-chip-2');
  const calloutSub = document.getElementById('callout-sub');
  const calloutMain = document.getElementById('callout-main');

  const heroShowcase = document.getElementById('hero-showcase');
  const heroClinician = document.getElementById('hero-sprite-clinician');
  const heroClinicianThrow = document.getElementById('hero-sprite-throw');
  const heroAnalyst = document.getElementById('hero-sprite-analyst');
  const heroLvlBadge = document.getElementById('showcase-lvl');
  const heroStatsRows = document.querySelectorAll('#showcase-stats .stat-row');
  const heroTransformBtn = document.getElementById('hero-transform-btn');
  const formSwitchBtns = document.querySelectorAll('.form-switch-btn');

  const ROLE_SKILLS = {
    clinician: [
      { label: 'Diagnostics & Treatment Planning', val: 98 },
      { label: 'Restorative & Prosthetic Dentistry', val: 96 },
      { label: 'Clinical Docs & Authorisations', val: 95 },
      { label: 'Specialist Referrals & Supervision', val: 94 }
    ],
    analyst: [
      { label: 'Medicaid COB & Payment Integrity', val: 99 },
      { label: 'BRD / FRD & Business Rules', val: 97 },
      { label: 'Gap, Root-Cause & Regulatory Analysis', val: 95 },
      { label: 'Provider Workflows & Coding Fluency', val: 94 }
    ]
  };

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  let heroTimers = [];
  let introRaf = null;
  let particles = [];
  let shockwaves = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function clearHeroTimers() {
    heroTimers.forEach((id) => clearTimeout(id));
    heroTimers = [];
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

  function spawnJetStream(x, y, count) {
    const palette = ['#ffffff', '#67e8f9', '#22d3ee', '#fde047'];
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.42;
      const speed = 9 + Math.random() * 14;
      particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 34,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed,
        size: 1.8 + Math.random() * 3.4,
        alpha: 0.95,
        decay: 0.022 + Math.random() * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)],
        shard: true
      });
    }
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

    hudStageBadge.textContent = 'DENTAL SURGEON';
    hudRoleLabel.textContent = 'ROLE: DENTAL SURGEON (8 YRS CLINICAL)';
    hudChip1?.classList.add('active');
    hudChip2?.classList.remove('active', 'active-gold');
    calloutSub.textContent = 'CLINICAL PRACTICE · 8 YRS';
    calloutMain.textContent = 'DENTAL SURGEON';

    if (!introRaf) {
      introRaf = requestAnimationFrame(renderIntroCanvas);
    }

    const isMobile = window.innerWidth <= 760;

    // Phase 1: Clinician Stance
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-charge');
      spawnBurst(window.innerWidth * (isMobile ? 0.36 : 0.25), window.innerHeight * 0.52, 24, 0.45);
    }, 100));

    // Phase 2: Hadouken Domain Transformation + Propulsive Jet Stream
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-fire');
      hudStageBadge.textContent = 'HADOUKEN // TRANSFORMATION';
      const fireX = window.innerWidth * (isMobile ? 0.42 : 0.36);
      const fireY = window.innerHeight * 0.52;
      spawnBurst(fireX, fireY, 34, 0.8);
      spawnJetStream(fireX, fireY, 36);
    }, 1700));

    timers.push(setTimeout(() => {
      spawnJetStream(window.innerWidth * (isMobile ? 0.56 : 0.48), window.innerHeight * 0.52, 28);
    }, 2050));

    timers.push(setTimeout(() => {
      spawnJetStream(window.innerWidth * (isMobile ? 0.68 : 0.58), window.innerHeight * 0.52, 28);
    }, 2380));

    // Phase 3: Explosion & Transformation
    timers.push(setTimeout(() => {
      introEl.classList.add('phase-explosion', 'shake-impact');
      spawnBurst(window.innerWidth * 0.52, window.innerHeight * 0.52, 95, 1.35);
    }, 2750));

    // Phase 4: Senior Business Analyst Role
    timers.push(setTimeout(() => {
      introEl.classList.remove('phase-fire');
      introEl.classList.add('phase-evolved');
      hudStageBadge.textContent = 'SENIOR BUSINESS ANALYST';
      hudRoleLabel.textContent = 'ROLE: SENIOR BUSINESS ANALYST (7+ YRS IT)';
      hudChip1?.classList.remove('active');
      hudChip2?.classList.add('active', 'active-gold');
      calloutSub.textContent = 'US HEALTHCARE IT · 7+ YRS';
      calloutMain.textContent = 'SENIOR BUSINESS ANALYST';
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.52, 55, 0.85);
    }, 3300));

    // Phase 5: Reveal Full Portfolio
    timers.push(setTimeout(() => {
      finishIntro();
    }, 6200));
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

  // Hero Interactive Role Toggle + Slow Hadouken Transformation
  function setHeroForm(form) {
    const isClinician = form === 'clinician';
    const isThrow = form === 'throw';
    heroClinician?.classList.toggle('active', isClinician);
    heroClinicianThrow?.classList.toggle('active', isThrow);
    heroAnalyst?.classList.toggle('active', !isClinician && !isThrow);
    if (heroLvlBadge) {
      heroLvlBadge.textContent = (isClinician || isThrow) ? '8 YRS CLINICAL (BDS)' : '7+ YRS HEALTHCARE IT';
    }
    const skills = (isClinician || isThrow) ? ROLE_SKILLS.clinician : ROLE_SKILLS.analyst;
    heroStatsRows.forEach((row, idx) => {
      const item = skills[idx];
      if (!item) return;
      const labelEl = row.querySelector('.stat-label');
      const barEl = row.querySelector('.stat-bar');
      const numEl = row.querySelector('.stat-num');
      if (labelEl) labelEl.textContent = item.label;
      if (barEl) barEl.style.setProperty('--w', `${item.val}%`);
      if (numEl) numEl.textContent = String(item.val);
    });
    formSwitchBtns.forEach((btn) => {
      const activeTarget = isThrow ? 'clinician' : form;
      btn.classList.toggle('active', btn.dataset.form === activeTarget);
    });
  }

  function triggerHeroTransformation() {
    if (!heroShowcase) return;
    clearHeroTimers();
    setHeroForm('clinician');
    heroShowcase.classList.remove('is-blasting');
    void heroShowcase.offsetWidth;

    heroTimers.push(setTimeout(() => {
      setHeroForm('throw');
      heroShowcase.classList.add('is-blasting');
    }, 1250));

    heroTimers.push(setTimeout(() => {
      setHeroForm('analyst');
    }, 2150));

    heroTimers.push(setTimeout(() => {
      heroShowcase.classList.remove('is-blasting');
    }, 2950));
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
    btn.addEventListener('click', () => {
      clearHeroTimers();
      heroShowcase?.classList.remove('is-blasting');
      setHeroForm(btn.dataset.form);
    });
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

  // Animated Cosmic Transformation Favicon (Rotating Neutron Star + Bipolar Jets + Supernova Pulse)
  function startCosmicFavicon() {
    const faviconEl = document.getElementById('favicon');
    if (!faviconEl || prefersReducedMotion) return;

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    let pulse = 0;
    let timerId = null;

    function drawFrame() {
      angle += 0.22;
      pulse += 0.14;

      const phaseShift = (Math.sin(pulse * 0.5) + 1) * 0.5; // 0 = cyan clinical, 1 = gold analyst supernova
      const jetColor = phaseShift > 0.5 ? '#fde047' : '#67e8f9';
      const ringColor = phaseShift > 0.5 ? '#f59e0b' : '#22d3ee';
      const burstRadius = 8 + Math.pow(Math.max(0, Math.sin(pulse)), 4) * 14;

      ctx.clearRect(0, 0, 64, 64);

      // Rounded cosmic background
      ctx.fillStyle = '#050812';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(0, 0, 64, 64, 14);
      } else {
        ctx.rect(0, 0, 64, 64);
      }
      ctx.fill();

      ctx.save();
      ctx.translate(32, 32);

      // Supernova / energy flare aura
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      aura.addColorStop(0, '#ffffff');
      aura.addColorStop(0.28, ringColor);
      aura.addColorStop(1, 'rgba(5, 8, 18, 0)');
      ctx.globalAlpha = 0.35 + phaseShift * 0.25;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      // Bipolar relativistic light jets (both directions from rotating poles)
      ctx.save();
      ctx.rotate(angle);
      const jetGrad = ctx.createLinearGradient(-29, 0, 29, 0);
      jetGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      jetGrad.addColorStop(0.32, jetColor);
      jetGrad.addColorStop(0.5, '#ffffff');
      jetGrad.addColorStop(0.68, jetColor);
      jetGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = jetGrad;
      ctx.lineWidth = 4.5 + Math.sin(pulse) * 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-29, 0);
      ctx.lineTo(29, 0);
      ctx.stroke();

      // Rotating tilted accretion disk
      ctx.rotate(Math.PI / 2);
      ctx.scale(1, 0.36);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Supernova shockwave ring pulse
      if (burstRadius > 10) {
        ctx.globalAlpha = Math.max(0, 1 - (burstRadius - 8) / 14);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, burstRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Black hole event horizon + bright singularity core
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#02040a';
      ctx.strokeStyle = jetColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      try {
        faviconEl.type = 'image/png';
        faviconEl.href = canvas.toDataURL('image/png');
      } catch {
        // Ignore if browser restricts favicon updates
      }
    }

    function startLoop() {
      if (timerId) return;
      drawFrame();
      timerId = setInterval(drawFrame, 95);
    }

    function stopLoop() {
      if (!timerId) return;
      clearInterval(timerId);
      timerId = null;
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    startLoop();
  }

  startCosmicFavicon();
  startAmbientCanvas();
  playHadoukenIntro();
})();
