(() => {
  'use strict';

  const CONTACTS = {
    phone: '+7 904 937-44-68',
    maxUrl: '',
    vkUrl: 'https://vk.com/id676177011'
  };

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.hidden = false;
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  async function openMaxChannel(prefillText = '') {
    if (prefillText) {
      await copyText(prefillText);
      if (CONTACTS.maxUrl) {
        showToast('Текст скопирован! Открываем чат MAX…');
        window.open(CONTACTS.maxUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast(`Заявка скопирована! Найдите нас в MAX по номеру ${CONTACTS.phone}`);
        window.open('https://web.max.ru/', '_blank', 'noopener,noreferrer');
      }
      return;
    }

    if (CONTACTS.maxUrl) {
      window.open(CONTACTS.maxUrl, '_blank', 'noopener,noreferrer');
    } else {
      await copyText(CONTACTS.phone);
      showToast(`Номер MAX скопирован (${CONTACTS.phone}) — открываем MAX`);
      window.open('https://web.max.ru/', '_blank', 'noopener,noreferrer');
    }
  }

  document.querySelectorAll('.js-max-action').forEach((btn) => {
    btn.addEventListener('click', () => openMaxChannel());
  });

  /* ---------------- WEB AUDIO TACTILE SYNTH ENGINE (SFX) ---------------- */
  let sfxEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!sfxEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSfx(type = 'tick') {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'tick') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (type === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (type === 'scan') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.22);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {}
  }

  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const mobileSfxBtn = document.getElementById('mobileSfxBtn');
  function setSfx(on) {
    sfxEnabled = on;
    if (sfxToggleBtn) {
      sfxToggleBtn.classList.toggle('is-on', on);
      sfxToggleBtn.setAttribute('aria-pressed', String(on));
      sfxToggleBtn.textContent = on ? '🔊' : '🔇';
    }
    if (mobileSfxBtn) mobileSfxBtn.textContent = on ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';
    if (on) playSfx('pop');
    showToast(on ? '🔊 Тактильные звуки интерфейса включены' : '🔇 Звуки интерфейса выключены');
  }
  if (sfxToggleBtn) sfxToggleBtn.addEventListener('click', () => setSfx(!sfxEnabled));
  if (mobileSfxBtn) mobileSfxBtn.addEventListener('click', () => setSfx(!sfxEnabled));

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, .wheel-chip, .b-chip, .b-theme-btn, .filter-pill, .calc-type-btn, .t-chip, .cmd-item');
    if (btn && btn.id !== 'sfxToggleBtn' && btn.id !== 'mobileSfxBtn') {
      playSfx('tick');
    }
  }, { passive: true });

  /* ---------------- AMBIENT WINTER SNOWFALL CANVAS + SANTA HAT SPARK BURST ---------------- */
  const snowCanvas = document.getElementById('snowCanvas');
  const snowToggleBtn = document.getElementById('snowToggleBtn');
  const mobileSnowBtn = document.getElementById('mobileSnowBtn');
  let snowEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snowFlakes = [];
  const sparkBurst = [];
  let snowWind = 0;

  if (snowCanvas) {
    const sCtx = snowCanvas.getContext('2d');
    let sw = 0, sh = 0;

    function resizeSnow() {
      sw = window.innerWidth;
      sh = window.innerHeight;
      snowCanvas.width = sw;
      snowCanvas.height = sh;
      if (snowFlakes.length === 0) {
        const count = sw < 700 ? 24 : 44;
        for (let i = 0; i < count; i++) {
          snowFlakes.push({
            x: Math.random() * sw,
            y: Math.random() * sh,
            r: Math.random() * 2.1 + 0.9,
            vy: Math.random() * 0.65 + 0.3,
            vx: (Math.random() - 0.5) * 0.35,
            a: Math.random() * 0.38 + 0.14,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }

    function spawnFestiveBurst(x, y) {
      const cols = ['#BAFF29', '#38BDF8', '#FFFFFF', '#FF6B2B'];
      for (let i = 0; i < 26; i++) {
        const ang = (Math.PI * 2 * i) / 26 + Math.random() * 0.3;
        const spd = 2.2 + Math.random() * 4.5;
        sparkBurst.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.5,
          r: Math.random() * 2.8 + 1.5,
          life: 1,
          col: cols[i % cols.length]
        });
      }
      playSfx('success');
    }

    const brandHat = document.getElementById('brandMarkHatTrigger');
    if (brandHat) {
      brandHat.addEventListener('click', (e) => {
        const rect = brandHat.getBoundingClientRect();
        spawnFestiveBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
        brandHat.classList.remove('is-wiggle');
        void brandHat.offsetWidth;
        brandHat.classList.add('is-wiggle');
        showToast('🎄 С наступающим Новым годом от SHIFT STUDIO! Пробник за 0 ₽ ждёт вас');
      });
    }

    const passHat = document.getElementById('passSantaHat');
    if (passHat) {
      passHat.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = passHat.getBoundingClientRect();
        spawnFestiveBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      });
    }

    function renderSnow() {
      sCtx.clearRect(0, 0, sw, sh);
      if (snowEnabled) {
        for (let i = 0; i < snowFlakes.length; i++) {
          const f = snowFlakes[i];
          f.phase += 0.015;
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.phase) * 0.28 + snowWind * 0.04;
          if (f.y > sh + 8) { f.y = -8; f.x = Math.random() * sw; }
          if (f.x > sw + 8) f.x = -8;
          if (f.x < -8) f.x = sw + 8;

          sCtx.beginPath();
          sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          sCtx.fillStyle = `rgba(226, 240, 255, ${f.a})`;
          sCtx.fill();
        }
      }

      for (let i = sparkBurst.length - 1; i >= 0; i--) {
        const p = sparkBurst[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.024;
        if (p.life <= 0) {
          sparkBurst.splice(i, 1);
          continue;
        }
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        sCtx.fillStyle = p.col;
        sCtx.globalAlpha = p.life;
        sCtx.fill();
      }
      sCtx.globalAlpha = 1;
      snowWind *= 0.94;
      window.requestAnimationFrame(renderSnow);
    }

    resizeSnow();
    window.addEventListener('resize', resizeSnow);
    renderSnow();
  }

  function setSnow(on) {
    snowEnabled = on;
    document.body.classList.toggle('no-winter', !on);
    if (snowToggleBtn) {
      snowToggleBtn.classList.toggle('is-on', on);
      snowToggleBtn.setAttribute('aria-pressed', String(on));
    }
    if (mobileSnowBtn) mobileSnowBtn.textContent = on ? '❄ Снег: ВКЛ' : '❄ Снег: ВЫКЛ';
    showToast(on ? '❄ Зимний режим включён' : 'Зимний режим выключен');
  }
  if (snowToggleBtn) snowToggleBtn.addEventListener('click', () => setSnow(!snowEnabled));
  if (mobileSnowBtn) mobileSnowBtn.addEventListener('click', () => setSnow(!snowEnabled));

  /* ---------------- AMBIENT CURSOR GLOW + RIPPLE ---------------- */
  const cursorGlow = document.getElementById('cursorGlow');
  const hudXY = document.getElementById('hudXY');
  let curMx = -400, curMy = -400, lastCurX = 0;

  window.addEventListener('pointermove', (e) => {
    snowWind = Math.max(-18, Math.min(18, (e.clientX - lastCurX) * 0.45));
    lastCurX = e.clientX;
    curMx = e.clientX;
    curMy = e.clientY;
    if (cursorGlow) {
      cursorGlow.style.transform = `translate3d(${curMx - 220}px, ${curMy - 220}px, 0)`;
    }
    if (hudXY && document.body.classList.contains('is-xray')) {
      hudXY.textContent = `${Math.round(curMx)}, ${Math.round(curMy)}`;
    }
  }, { passive: true });

  document.querySelectorAll('.ripple-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'btn-ripple';
      wave.style.left = `${e.clientX - rect.left}px`;
      wave.style.top = `${e.clientY - rect.top}px`;
      btn.appendChild(wave);
      window.setTimeout(() => wave.remove(), 600);
    });
  });

  /* ---------------- TOP LASER SCROLL PROGRESS + VELOCITY + CHAPTER RAIL ---------------- */
  const scrollBar = document.getElementById('scrollProgress');
  const hudVel = document.getElementById('hudVel');
  const marqueeTrack = document.querySelector('.marquee__track');
  const chapterDots = Array.from(document.querySelectorAll('#chapterRail .cr-dot'));
  let lastScrollY = window.scrollY;
  let lastScrollTs = performance.now();
  let scrollSkew = 0;

  function updateScrollBar() {
    const now = performance.now();
    const dy = Math.abs(window.scrollY - lastScrollY);
    const dt = Math.max(16, now - lastScrollTs);
    const vel = Math.round((dy / dt) * 1000);
    if (hudVel && document.body.classList.contains('is-xray')) {
      hudVel.textContent = `${vel} px/s`;
    }
    scrollSkew = Math.max(-7, Math.min(7, (window.scrollY - lastScrollY) * 0.08));
    if (marqueeTrack) {
      marqueeTrack.style.setProperty('--m-skew', `${scrollSkew.toFixed(2)}deg`);
      window.clearTimeout(updateScrollBar._skewT);
      updateScrollBar._skewT = window.setTimeout(() => {
        marqueeTrack.style.setProperty('--m-skew', '0deg');
      }, 110);
    }
    lastScrollY = window.scrollY;
    lastScrollTs = now;

    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollBar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(2)}%`;

    // Chapter Rail spy
    const probe = window.scrollY + window.innerHeight * 0.35;
    let currentId = 'heroSection';
    chapterDots.forEach((dot) => {
      const sec = document.getElementById(dot.getAttribute('data-sec'));
      if (sec && sec.offsetTop <= probe) currentId = sec.id;
    });
    chapterDots.forEach((dot) => dot.classList.toggle('is-active', dot.getAttribute('data-sec') === currentId));
  }
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  /* ---------------- X-RAY CODE INSPECTOR MODE + LIVE FPS HUD ---------------- */
  const xrayToggleBtn = document.getElementById('xrayToggleBtn');
  const xrayHud = document.getElementById('xrayHud');
  const xrayBeam = document.getElementById('xrayScanBeam');
  const hudFps = document.getElementById('hudFps');
  const hudLoad = document.getElementById('hudLoad');
  let xrayActive = false;
  let fpsFrames = 0;
  let fpsLast = performance.now();

  try {
    const navTiming = performance.getEntriesByType('navigation')[0];
    const ms = navTiming && navTiming.domContentLoadedEventEnd > 0
      ? Math.round(navTiming.domContentLoadedEventEnd)
      : 240;
    if (hudLoad) hudLoad.textContent = `${Math.min(990, Math.max(95, ms))}ms`;
  } catch {}

  function tickFps(now) {
    fpsFrames++;
    if (now - fpsLast >= 500) {
      const fps = Math.min(144, Math.round((fpsFrames * 1000) / (now - fpsLast)));
      if (hudFps) hudFps.textContent = String(fps);
      fpsFrames = 0;
      fpsLast = now;
    }
    if (xrayActive) window.requestAnimationFrame(tickFps);
  }

  function setXray(on) {
    xrayActive = on;
    document.body.classList.toggle('is-xray', on);
    if (xrayToggleBtn) {
      xrayToggleBtn.classList.toggle('is-on', on);
      xrayToggleBtn.setAttribute('aria-pressed', String(on));
    }
    if (xrayHud) xrayHud.hidden = !on;
    if (on) {
      playSfx('scan');
      if (xrayBeam) {
        xrayBeam.classList.remove('is-scanning');
        void xrayBeam.offsetWidth;
        xrayBeam.classList.add('is-scanning');
      }
      fpsFrames = 0;
      fpsLast = performance.now();
      window.requestAnimationFrame(tickFps);
      showToast('⚡ X-RAY включён: видно инженерную сетку, реальный FPS и чистый код');
    }
  }

  if (xrayToggleBtn) xrayToggleBtn.addEventListener('click', () => setXray(!xrayActive));
  const heroXrayBtn = document.getElementById('heroXrayBtn');
  if (heroXrayBtn) heroXrayBtn.addEventListener('click', () => setXray(!xrayActive));
  const mobileXrayBtn = document.getElementById('mobileXrayBtn');
  if (mobileXrayBtn) mobileXrayBtn.addEventListener('click', () => setXray(!xrayActive));
  const xrayHudClose = document.getElementById('xrayHudClose');
  if (xrayHudClose) xrayHudClose.addEventListener('click', () => setXray(false));

  /* ---------------- ACCENT PALETTE SWITCHER ---------------- */
  const ACCENT_HEX = { volt: '#BAFF29', ice: '#38BDF8', ember: '#FF6B2B' };
  let activeAccent = 'volt';

  function setAccent(pick) {
    activeAccent = pick || 'volt';
    document.documentElement.setAttribute('data-accent', activeAccent);
    document.querySelectorAll('#accentSwitcher .accent-dot').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-accent-pick') === activeAccent);
    });
  }

  document.querySelectorAll('#accentSwitcher .accent-dot').forEach((btn) => {
    btn.addEventListener('click', () => setAccent(btn.getAttribute('data-accent-pick')));
  });

  /* ---------------- MOBILE MENU ---------------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener('click', () => {
      const hidden = mobileMenu.hasAttribute('hidden');
      if (hidden) {
        mobileMenu.removeAttribute('hidden');
        burgerBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileMenu.setAttribute('hidden', '');
        burgerBtn.setAttribute('aria-expanded', 'false');
      }
    });
    mobileMenu.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileMenu.setAttribute('hidden', '');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- INTERACTIVE HERO KINETIC CANVAS ---------------- */
  const heroCanvas = document.getElementById('heroCanvas');
  const heroSection = document.getElementById('heroSection');
  if (heroCanvas && heroSection && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = heroCanvas.getContext('2d');
    let cw = 0, ch = 0;
    const mouse = { x: -999, y: -999 };
    const nodes = [];
    const pulses = [];

    function resizeCanvas() {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = rect.width;
      ch = rect.height;
      heroCanvas.width = cw * dpr;
      heroCanvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes.length = 0;
      const count = Math.min(58, Math.max(26, Math.floor((cw * ch) / 16500)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.7 + 1
        });
      }
    }

    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    heroSection.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, #directPass')) return;
      const rect = heroSection.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      pulses.push({ x: cx, y: cy, r: 8, a: 0.75 });
      nodes.forEach((n) => {
        const dx = n.x - cx;
        const dy = n.y - cy;
        const dist = Math.max(18, Math.hypot(dx, dy));
        if (dist < 220) {
          const force = (1 - dist / 220) * 5.2;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }
      });
      playSfx('pop');
    });

    heroSection.addEventListener('pointerleave', () => {
      mouse.x = -999;
      mouse.y = -999;
    });

    function drawCanvas() {
      ctx.clearRect(0, 0, cw, ch);
      const col = ACCENT_HEX[activeAccent] || '#BAFF29';

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r += 5.5;
        p.a -= 0.024;
        if (p.a <= 0) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.globalAlpha = p.a;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.992;
        n.vy *= 0.992;
        if (Math.abs(n.vx) < 0.16) n.vx += (Math.random() - 0.5) * 0.08;
        if (Math.abs(n.vy) < 0.16) n.vy += (Math.random() - 0.5) * 0.08;
        if (n.x < 0 || n.x > cw) n.vx *= -1;
        if (n.y < 0 || n.y > ch) n.vy *= -1;

        const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (dm < 185) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = col;
          ctx.globalAlpha = (1 - dm / 185) * 0.4;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = '#FFFFFF';
            ctx.globalAlpha = (1 - d / 130) * 0.085;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dm < 185 ? col : '#FFFFFF';
        ctx.globalAlpha = dm < 185 ? 0.9 : 0.25;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      window.requestAnimationFrame(drawCanvas);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    drawCanvas();
  }

  /* ---------------- CYBER-DECODE HERO MORPHING TEXT ---------------- */
  const morphEl = document.getElementById('heroMorphText');
  const MORPH_PHRASES = ['приносят заявки', 'продают 24/7', 'обходят конкурентов', 'окупаются за день'];
  const SCRAMBLE_CHARS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789/#';
  let morphIndex = 0;

  function scrambleTo(target) {
    let frame = 0;
    const totalFrames = 20;
    const timer = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / totalFrames) * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') out += ' ';
        else if (i < revealed) out += target[i];
        else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      morphEl.textContent = out;
      if (frame >= totalFrames) {
        morphEl.textContent = target;
        window.clearInterval(timer);
      }
    }, 30);
  }

  if (morphEl) {
    window.setInterval(() => {
      morphIndex = (morphIndex + 1) % MORPH_PHRASES.length;
      scrambleTo(MORPH_PHRASES[morphIndex]);
    }, 3400);
  }

  /* ---------------- SCROLL REVEAL, COUNT-UP, SPOTLIGHT, 3D TILT & MAGNETIC ---------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute('data-target') || 0);
        const suffix = el.getAttribute('data-suffix') || '';
        const t0 = performance.now();
        const dur = 900;
        function step(now) {
          const p = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * ease)}${suffix}`;
          if (p < 1) window.requestAnimationFrame(step);
        }
        window.requestAnimationFrame(step);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.3 }
  );
  document.querySelectorAll('.count-up').forEach((el) => countObserver.observe(el));

  function bindSpotlights(root = document) {
    root.querySelectorAll('.spotlight-card').forEach((card) => {
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = '1';
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  function bindTiltCards(root = document) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('.tilt-card').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('pointermove', (e) => {
        if (window.innerWidth < 900) return;
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  bindSpotlights();
  bindTiltCards();

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 9;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  /* ---------------- HERO FEATURE WHEEL ---------------- */
  const wheelChips = Array.from(document.querySelectorAll('#heroWheel .wheel-chip'));
  let wheelIdx = 0;
  let wheelTimer = null;

  function setWheel(idx) {
    wheelIdx = idx % wheelChips.length;
    wheelChips.forEach((c, i) => c.classList.toggle('is-active', i === wheelIdx));
  }
  function startWheel() {
    wheelTimer = window.setInterval(() => setWheel(wheelIdx + 1), 2400);
  }
  wheelChips.forEach((chip, i) => {
    chip.addEventListener('click', () => {
      window.clearInterval(wheelTimer);
      setWheel(i);
      startWheel();
    });
  });
  startWheel();

  /* ---------------- 3D SPRING PHYSICS HOLOGRAPHIC PASS ---------------- */
  const passEl = document.getElementById('directPass');
  const passGlare = document.getElementById('passGlare');
  const passHolo = document.getElementById('passHolo');
  const cordLeft = document.getElementById('cordLeft');
  const cordRight = document.getElementById('cordRight');
  const shakeBtn = document.getElementById('shakePassBtn');

  let px = 0, py = 0, vx = 0, vy = 0;
  let dragging = false;
  let startX = 0, startY = 0;

  function updateCords() {
    const cx = 180 + px * 0.9;
    const cy = 124 + py * 0.8;
    const lx = cx - 26;
    const rx = cx + 26;
    cordLeft.setAttribute('d', `M 135 0 Q ${(135 + lx) / 2 + px * 0.15} ${cy * 0.55} ${lx.toFixed(1)} ${cy.toFixed(1)}`);
    cordRight.setAttribute('d', `M 225 0 Q ${(225 + rx) / 2 + px * 0.15} ${cy * 0.55} ${rx.toFixed(1)} ${cy.toFixed(1)}`);
  }

  function tickPhysics() {
    if (!dragging) {
      const k = 0.095;
      const damp = 0.86;
      vx = (vx - px * k) * damp;
      vy = (vy - py * k) * damp;
      px += vx;
      py += vy;
    }

    const rotZ = Math.max(-18, Math.min(18, px * 0.14));
    const rotY = Math.max(-18, Math.min(18, px * 0.2));
    const rotX = Math.max(-12, Math.min(12, -py * 0.14));

    passEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) perspective(800px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    passGlare.style.background = `radial-gradient(circle at ${50 + px * 0.6}% ${28 + py * 0.4}%, rgba(255,255,255,0.22), transparent 56%)`;
    passHolo.style.backgroundPosition = `${50 + px}% 0%`;
    updateCords();
    window.requestAnimationFrame(tickPhysics);
  }

  passEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX - px;
    startY = e.clientY - py;
    passEl.setPointerCapture(e.pointerId);
  });
  passEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    px = Math.max(-95, Math.min(95, e.clientX - startX));
    py = Math.max(-45, Math.min(65, e.clientY - startY));
  });
  function stopDrag() { dragging = false; }
  passEl.addEventListener('pointerup', stopDrag);
  passEl.addEventListener('pointercancel', stopDrag);

  shakeBtn.addEventListener('click', () => {
    vx += (Math.random() > 0.5 ? 1 : -1) * 30;
    vy += 15;
  });
  tickPhysics();

  /* ---------------- 01 · SHIFT LIVE ENGINE 2.0 (RANDOMIZER + LIVE MINI-ADMIN) ---------------- */
  const SIM_DATA = {
    auto: {
      domain: 'turbo-service.ru',
      live: '● Свободный бокс сегодня в 15:00',
      kicker: 'ЧЕСТНЫЙ АВТОСЕРВИС · ГАРАНТИЯ 12 МЕС',
      headline: 'Ремонт и обслуживание авто с точной ценой до заезда в бокс',
      sub: 'Выберите услугу ниже — сразу покажем стоимость без скрытых доплат на месте.',
      rangeLabel: 'Класс авто',
      scales: ['Седан', 'Кроссовер', 'Внедорожник'],
      mult: [1, 1.25, 1.5],
      opts: [
        { name: 'ТО + масла', price: 3200 },
        { name: 'Ходовая', price: 4500 },
        { name: 'Автосвет / Bi-LED', price: 14900 },
        { name: 'Чип-тюнинг', price: 9500 }
      ]
    },
    mebel: {
      domain: 'mebel-atelier.ru',
      live: '● Бесплатный 3D-замер завтра',
      kicker: 'СОБСТВЕННОЕ ПРОИЗВОДСТВО · БЕЗ НАЦЕНКИ САЛОНОВ',
      headline: 'Кухни и шкафы на заказ точно в размер вашего помещения',
      sub: 'Прикиньте бюджет за 15 секунд и отправьте размеры сразу в MAX.',
      rangeLabel: 'Длина, м',
      scales: ['2.4 м', '3.6 м', '4.8 м'],
      mult: [1, 1.45, 1.9],
      opts: [
        { name: 'ЛДСП Egger', price: 78000 },
        { name: 'Эмаль / МДФ', price: 112000 },
        { name: 'Шкаф-купе', price: 37000 },
        { name: 'Диван на заказ', price: 35400 }
      ]
    },
    repair: {
      domain: 'master-remont.ru',
      live: '● Свободная бригада с понедельника',
      kicker: 'ДОГОВОР · ФИКСИРОВАННАЯ СМЕТА · ФОТООТЧЁТ',
      headline: 'Ремонт квартир и отделка под ключ точно в срок по договору',
      sub: 'Отметьте тип работ и площадь — сразу увидите ориентир бюджета.',
      rangeLabel: 'Площадь',
      scales: ['до 40 м²', '40–70 м²', '70+ м²'],
      mult: [1, 1.55, 2.2],
      opts: [
        { name: 'Натяжные потолки', price: 24000 },
        { name: 'Под ключ', price: 320000 },
        { name: 'Санузел', price: 95000 },
        { name: 'Электрика', price: 42000 }
      ]
    },
    tour: {
      domain: 'ural-drive.ru',
      live: '● Погода: -8 °C · Трасса идеальна',
      kicker: 'ПРОКАТ 2-МЕСТНОЙ ТЕХНИКИ · ГИД ВКЛЮЧЁН',
      headline: 'Маршруты на снегоходах и квадроциклах — права не нужны',
      sub: 'Выберите длительность и число машин — бронь уйдёт напрямую гиду.',
      rangeLabel: 'Техника',
      scales: ['1 машина', '2 машины', '3 машины'],
      mult: [1, 2, 3],
      opts: [
        { name: 'Тур 1 час', price: 3000 },
        { name: 'Тур 2 часа', price: 6000 },
        { name: 'Тур 3 часа', price: 8000 },
        { name: 'Сертификат', price: 6000 }
      ]
    },
    shop: {
      domain: 'market-store.ru',
      live: '● В наличии 120+ позиций · Доставка сегодня',
      kicker: 'ОНЛАЙН-ВИТРИНА · СКИДКА 10% ПРИ ЗАКАЗЕ С САЙТА',
      headline: 'Быстрый выбор товаров по категориям без долгих переписок',
      sub: 'Соберите корзину в 2 клика — заявка сразу придёт менеджеру.',
      rangeLabel: 'Объём',
      scales: ['1 шт', 'Набор ×2', 'Опт ×5'],
      mult: [1, 1.9, 4.4],
      opts: [
        { name: 'Хит продаж', price: 2490 },
        { name: 'Премиум-набор', price: 4990 },
        { name: 'Расходники', price: 1290 },
        { name: 'Подарочный бокс', price: 3490 }
      ]
    },
    services: {
      domain: 'pro-master24.ru',
      live: '● Мастер выезжает через 35 минут',
      kicker: 'СРОЧНЫЙ ВЫЕЗД · ОПЛАТА ПОСЛЕ РЕЗУЛЬТАТА',
      headline: 'Выездные услуги с честным прайсом и гарантией по чеку',
      sub: 'Укажите задачу — мастер сразу назовёт точную сумму до выезда.',
      rangeLabel: 'Срочность',
      scales: ['Сегодня', 'Срочно 1ч', 'Ночь / Вых.'],
      mult: [1, 1.25, 1.4],
      opts: [
        { name: 'Химчистка дивана', price: 2500 },
        { name: 'Стандарт', price: 2900 },
        { name: 'Комплекс', price: 4800 },
        { name: 'Экспресс', price: 3600 }
      ]
    }
  };

  const RANDOM_PRESETS = [
    { biz: 'Детейлинг APEX · Казань', niche: 'auto', theme: 'ember' },
    { biz: 'Кухни NORD · Самара', niche: 'mebel', theme: 'light' },
    { biz: 'Прокат снегоходов УРАЛ', niche: 'tour', theme: 'ice' },
    { biz: 'Химчистка ЧИСТО · Тюмень', niche: 'services', theme: 'volt' },
    { biz: 'Потолки PRO · Уфа', niche: 'repair', theme: 'light' },
    { biz: 'Автозвук BASS · Тольятти', niche: 'auto', theme: 'volt' }
  ];
  let randCursor = 0;

  let simNiche = 'auto';
  let simTheme = 'volt';
  let simOptIdx = 0;

  const simBizInput = document.getElementById('simBizName');
  const simSite = document.getElementById('simSite');
  const simCalcOpts = document.getElementById('simCalcOpts');
  const simRangeInput = document.getElementById('simRangeInput');
  const simInnerToast = document.getElementById('simInnerToast');
  const simAdminDrawer = document.getElementById('simAdminDrawer');
  const simAdminPriceInput = document.getElementById('simAdminPriceInput');

  function slugifyRu(str) {
    const map = {
      а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',
      н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',
      ы:'y',э:'e',ю:'yu',я:'ya'
    };
    const raw = (str || '').toLowerCase().split('').map((ch) => map[ch] ?? ch).join('');
    const clean = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22);
    return clean || SIM_DATA[simNiche].domain.replace('.ru', '');
  }

  function renderSim() {
    const cfg = SIM_DATA[simNiche];
    const bizRaw = simBizInput.value.trim() || 'ВАШ БИЗНЕС';
    const scaleIdx = Number(simRangeInput.value) - 1;
    const chosenOpt = cfg.opts[simOptIdx] || cfg.opts[0];
    const calcPrice = Math.round((chosenOpt.price * cfg.mult[scaleIdx]) / 100) * 100;

    document.getElementById('simLogoOut').textContent = bizRaw.toUpperCase();
    document.getElementById('simDomainText').textContent = `https://${slugifyRu(bizRaw)}.ru`;
    document.getElementById('simLivePill').textContent = cfg.live;
    document.getElementById('simKickerOut').textContent = cfg.kicker;
    document.getElementById('simHeadlineOut').textContent = cfg.headline;
    document.getElementById('simSubOut').textContent = cfg.sub;
    document.getElementById('simRangeLabel').textContent = cfg.rangeLabel;
    document.getElementById('simRangeVal').textContent = cfg.scales[scaleIdx];
    document.getElementById('simCalcPriceOut').textContent = `${calcPrice.toLocaleString('ru-RU')} ₽`;

    simSite.setAttribute('data-simtheme', simTheme);

    document.getElementById('simCalcBlock').hidden = !document.getElementById('simModCalc').checked;
    document.getElementById('simLivePill').hidden = !document.getElementById('simModBadge').checked;
    document.getElementById('simTestAdminBtn').hidden = !document.getElementById('simModAdmin').checked;
    if (!document.getElementById('simModAdmin').checked) simAdminDrawer.hidden = true;

    document.getElementById('simTestLeadBtn').textContent = document.getElementById('simModMax').checked
      ? 'Отправить расчёт в MAX →'
      : 'Оставить заявку на сайте →';

    simCalcOpts.innerHTML = cfg.opts
      .map((o, idx) => `<button type="button" class="sim-opt-btn ${idx === simOptIdx ? 'is-active' : ''}" data-sopt="${idx}">${o.name}</button>`)
      .join('');

    simCalcOpts.querySelectorAll('.sim-opt-btn').forEach((b) => {
      b.addEventListener('click', () => {
        simOptIdx = Number(b.getAttribute('data-sopt'));
        if (!simAdminDrawer.hidden) simAdminPriceInput.value = cfg.opts[simOptIdx].price;
        renderSim();
      });
    });
  }

  function flashSimToast(text) {
    simInnerToast.textContent = text;
    simInnerToast.hidden = false;
    window.clearTimeout(flashSimToast._t);
    flashSimToast._t = window.setTimeout(() => { simInnerToast.hidden = true; }, 3200);
  }

  simBizInput.addEventListener('input', renderSim);
  simRangeInput.addEventListener('input', renderSim);

  document.getElementById('simRandomBtn').addEventListener('click', () => {
    const preset = RANDOM_PRESETS[randCursor % RANDOM_PRESETS.length];
    randCursor++;
    simBizInput.value = preset.biz;
    simNiche = preset.niche;
    simTheme = preset.theme;
    simOptIdx = 0;
    document.querySelectorAll('#simNiches .b-chip').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-niche') === simNiche));
    document.querySelectorAll('#simThemes .b-theme-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-simtheme') === simTheme));
    simSite.classList.remove('is-pulse-swap');
    void simSite.offsetWidth;
    simSite.classList.add('is-pulse-swap');
    renderSim();
  });

  document.querySelectorAll('#simNiches .b-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#simNiches .b-chip').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      simNiche = btn.getAttribute('data-niche');
      simOptIdx = 0;
      renderSim();
    });
  });

  document.querySelectorAll('#simThemes .b-theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#simThemes .b-theme-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      simTheme = btn.getAttribute('data-simtheme');
      renderSim();
    });
  });

  ['simModCalc', 'simModBadge', 'simModAdmin', 'simModMax'].forEach((id) => {
    document.getElementById(id).addEventListener('change', renderSim);
  });

  document.querySelectorAll('.sim-vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sim-vp-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('simViewportWrap').classList.toggle('is-mobile', btn.getAttribute('data-simvp') === 'mobile');
    });
  });

  document.getElementById('simTestLeadBtn').addEventListener('click', () => {
    const price = document.getElementById('simCalcPriceOut').textContent;
    flashSimToast(`✓ Заявка (${price}) сформирована и готова к отправке клиентом в ваш MAX!`);
  });

  // REAL MINI-ADMIN INSIDE THE SIMULATED SITE!
  document.getElementById('simTestAdminBtn').addEventListener('click', () => {
    const open = simAdminDrawer.hidden;
    simAdminDrawer.hidden = !open;
    if (open) {
      simAdminPriceInput.value = SIM_DATA[simNiche].opts[simOptIdx].price;
      simAdminPriceInput.focus();
    }
  });

  document.getElementById('simAdminClose').addEventListener('click', () => {
    simAdminDrawer.hidden = true;
  });

  document.getElementById('simAdminSaveBtn').addEventListener('click', () => {
    const val = Number(simAdminPriceInput.value);
    if (val > 0) {
      SIM_DATA[simNiche].opts[simOptIdx].price = val;
      renderSim();
      simAdminDrawer.hidden = true;
      flashSimToast(`⚙ Цена обновлена вживую на ${val.toLocaleString('ru-RU')} ₽ — точно так же вы меняете цены на готовом сайте!`);
    }
  });

  document.getElementById('simOrderBtn').addEventListener('click', () => {
    const biz = simBizInput.value.trim() || 'Мой бизнес';
    const activeNicheName = document.querySelector('#simNiches .b-chip.is-active')?.textContent || simNiche;
    const msg = [
      'Здравствуйте! Собрал пример в симуляторе SHIFT STUDIO:',
      `• Бизнес: ${biz}`,
      `• Ниша: ${activeNicheName}`,
      `• Стиль: ${simTheme}`,
      'Хочу получить бесплатный живой пробник такого сайта за 0 ₽!'
    ].join('\n');
    openMaxChannel(msg);
  });

  /* ---------------- 02 · PORTFOLIO CASES (REAL SCREENSHOTS + 3D TILT) ---------------- */
  const CASES = [
    {
      id: 'gubaha',
      tier: 'prem',
      tierLabel: 'Ультра · Эталон',
      price: '8 500 – 12 000 ₽',
      niche: 'Туризм · Прокат снегоходов · Губаха',
      title: 'ЭСКАРП · Снегоходные туры',
      desc: 'Живая погода Губахи через API, живой снегопад, 11 реальных фото с лайтбоксом, конструктор именных PNG-сертификатов, 2-местные тарифы, MAX + ВК и админка цен.',
      tags: ['Погода API', 'PNG-сертификат', '11 фото + снег', 'MAX + ВК'],
      url: 'https://ord1nary19.github.io/gubaha-snegohod/?v=6',
      shortUrl: 'ord1nary19.github.io/gubaha-snegohod',
      thumb: 'case-gubaha.jpg'
    },
    {
      id: 'magnat',
      tier: 'opt',
      tierLabel: 'Средний · Новинка',
      price: '5 000 – 7 500 ₽',
      niche: 'Мебельный салон · Пермь',
      title: 'МАГНАТ · Интерактивный шоурум',
      desc: 'Полноэкранный Hero с 3 живыми сценами, виртуальный шоурум с точками прямо на фото мебели, каталог с выбором оттенков, 3D-подбор ткани, рассрочка, статус 2 салонов и ПИН-админка.',
      tags: ['Шоурум с точками', '3D-ткани', 'Рассрочка', 'Админка ПИН'],
      url: 'https://ord1nary19.github.io/magnat-mebel-perm/?v=5',
      shortUrl: 'ord1nary19.github.io/magnat-mebel-perm',
      thumb: 'case-magnat.jpg'
    },
    {
      id: 'hameleon',
      tier: 'opt',
      tierLabel: 'Средний · Эталон',
      price: '5 000 – 7 500 ₽',
      niche: 'Мебель и кухни на заказ · Оренбург',
      title: 'Салон кухонь «Хамелеон»',
      desc: 'Брендовый шоурум: живой переключатель «Эффект Хамелеона» (4 цветовые палитры), калькулятор кухни с загрузкой фото помещения и управление ценами с телефона.',
      tags: ['4 живые палитры', 'Калькулятор + фото', 'Админка ПИН', 'Домен .ru'],
      url: 'https://ord1nary19.github.io/hameleon-kuhni/',
      shortUrl: 'ord1nary19.github.io/hameleon-kuhni',
      thumb: 'case-hameleon.jpg'
    },
    {
      id: 'bankrotstvo',
      tier: 'opt',
      tierLabel: 'Средний',
      price: '5 000 – 7 500 ₽',
      niche: 'Юридические услуги · ФЗ-127',
      title: 'Спокойный выход · Банкротство',
      desc: 'Мягкий квиз на 5 шагов с личным PDF-планом, симулятор «До / После», тренажёр ответов коллекторам, расчёт прожиточного минимума и ночной режим.',
      tags: ['Квиз + PDF-план', 'Тренажёр ФЗ-230', 'Ночной режим', 'MAX'],
      url: 'https://ord1nary19.github.io/bankrotstvo-74/?v=6',
      shortUrl: 'ord1nary19.github.io/bankrotstvo-74',
      thumb: 'case-bankrotstvo.jpg'
    },
    {
      id: 'zoomir',
      tier: 'opt',
      tierLabel: 'Средний',
      price: '5 000 – 7 500 ₽',
      niche: 'Розничный магазин · Орск',
      title: 'ЗООМИР · Витрина магазина',
      desc: 'Удобный каталог-витрина по категориям и готовым наборам, сборщик заказа со скидкой 10% прямо в ВК и мобильная админка товаров, цен и наличия.',
      tags: ['Каталог', 'Корзина -10%', 'Админка товаров'],
      url: 'https://ord1nary19.github.io/zoomir-orsk/',
      shortUrl: 'ord1nary19.github.io/zoomir-orsk',
      thumb: 'case-zoomir.jpg'
    },
    {
      id: 'travla',
      tier: 'base',
      tierLabel: 'Базовый · Эталон',
      price: '2 500 – 4 000 ₽',
      niche: 'Срочные выездные услуги · Челябинск',
      title: 'Дезинфекция и обработка 74',
      desc: 'Чистый рабочий лендинг под горячий спрос: понятный прайс по комнатам, расчёт стоимости с прикреплением фото, памятка подготовки и быстрые заявки.',
      tags: ['Прайс-лист', 'Расчёт + фото', 'Быстрый старт'],
      url: 'https://ord1nary19.github.io/travla-klopov-74/?v=7',
      shortUrl: 'ord1nary19.github.io/travla-klopov-74',
      thumb: 'case-travla.jpg'
    },
    {
      id: 'gladiator',
      tier: 'base',
      tierLabel: 'Базовый',
      price: '2 500 – 4 000 ₽',
      niche: 'Спортивный клуб · Магнитогорск',
      title: 'Клуб самбо «Гладиатор»',
      desc: 'Чёткий одностраничник для спортивной секции: направления тренировок, расписание групп, блок тренеров и быстрая запись на пробную тренировку.',
      tags: ['Расписание', 'Запись онлайн', 'Визитка'],
      url: 'https://ord1nary19.github.io/gladiator-sambo/',
      shortUrl: 'ord1nary19.github.io/gladiator-sambo',
      thumb: 'case-gladiator.jpg'
    }
  ];

  let activeFilter = 'all';
  const casesGrid = document.getElementById('casesGrid');

  function renderCases() {
    const list = activeFilter === 'all' ? CASES : CASES.filter((c) => c.tier === activeFilter);
    casesGrid.innerHTML = list
      .map((c, idx) => {
        const pillCls = c.tier === 'prem' ? 'case-tier-pill--prem' : c.tier === 'opt' ? 'case-tier-pill--opt' : '';
        return `
          <article class="case-card spotlight-card tilt-card ${c.tier === 'prem' ? 'case-card--prem' : ''}" style="animation-delay:${idx * 55}ms">
            <div class="case-preview-top js-open-live" data-cid="${c.id}" role="button" tabindex="0" title="Открыть живой предпросмотр ${c.title}">
              <img src="${c.thumb}" alt="Превью сайта ${c.title}" class="case-thumb-img" loading="lazy" />
              <div class="case-preview-top__row">
                <span class="case-tier-pill ${pillCls}">${c.tierLabel}</span>
                <span class="case-price-tag">${c.price}</span>
              </div>
              <div class="case-mockup-bar">
                <span class="pulse-dot" aria-hidden="true"></span>
                <span>${c.shortUrl}</span>
              </div>
            </div>
            <div class="case-body">
              <span class="case-niche mono">${c.niche}</span>
              <h3>${c.title}</h3>
              <p>${c.desc}</p>
              <div class="case-tags">
                ${c.tags.map((t) => `<span>${t}</span>`).join('')}
              </div>
              <div class="case-actions">
                <button type="button" class="btn btn--accent btn--sm js-open-live" data-cid="${c.id}">Открыть LIVE</button>
                <a href="${c.url}" class="btn btn--ghost btn--sm" target="_blank" rel="noopener noreferrer" aria-label="Открыть ${c.title} в новой вкладке">↗</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    bindSpotlights(casesGrid);
    bindTiltCards(casesGrid);
    casesGrid.querySelectorAll('.js-open-live').forEach((btn) => {
      btn.addEventListener('click', () => openLiveModal(btn.getAttribute('data-cid')));
    });
  }

  document.querySelectorAll('#caseFilter .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#caseFilter .filter-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      activeFilter = btn.getAttribute('data-filter');
      renderCases();
    });
  });

  /* ---------------- 03 · LASER COMPARATOR + 3-YEAR ROI SAVINGS TRACKER ---------------- */
  const compareShell = document.getElementById('compareShell');
  const compareBefore = document.getElementById('compareBefore');
  const compareHandle = document.getElementById('compareHandle');
  let cmpDrag = false;
  let cmpPct = 50;

  function setCompare(pct) {
    cmpPct = Math.max(8, Math.min(92, pct));
    compareBefore.style.clipPath = `inset(0 ${(100 - cmpPct).toFixed(1)}% 0 0)`;
    compareHandle.style.left = `${cmpPct.toFixed(1)}%`;
    compareHandle.setAttribute('aria-valuenow', String(Math.round(cmpPct)));
  }

  function updateCompareFromEvent(e) {
    const rect = compareShell.getBoundingClientRect();
    setCompare(((e.clientX - rect.left) / rect.width) * 100);
  }

  compareShell.addEventListener('pointerdown', (e) => {
    cmpDrag = true;
    compareShell.setPointerCapture(e.pointerId);
    updateCompareFromEvent(e);
  });
  compareShell.addEventListener('pointermove', (e) => { if (cmpDrag) updateCompareFromEvent(e); });
  compareShell.addEventListener('pointerup', () => { cmpDrag = false; });
  compareShell.addEventListener('pointercancel', () => { cmpDrag = false; });
  compareHandle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setCompare(cmpPct - 5);
    if (e.key === 'ArrowRight') setCompare(cmpPct + 5);
  });

  // LIVE SPEED RACE DUEL (PURE CODE 0.31s VS TILDA 4.18s)
  const runSpeedRaceBtn = document.getElementById('runSpeedRaceBtn');
  let raceRaf = null;
  if (runSpeedRaceBtn) {
    runSpeedRaceBtn.addEventListener('click', () => {
      window.cancelAnimationFrame(raceRaf);
      const barFast = document.getElementById('raceBarFast');
      const barSlow = document.getElementById('raceBarSlow');
      const timeFast = document.getElementById('raceTimeFast');
      const timeSlow = document.getElementById('raceTimeSlow');
      const statusFast = document.getElementById('raceStatusFast');
      const statusSlow = document.getElementById('raceStatusSlow');

      const fastDur = 310;
      const slowDur = 4180;
      let fastDone = false;
      const t0 = performance.now();
      runSpeedRaceBtn.disabled = true;
      runSpeedRaceBtn.textContent = '⏱ Идёт замер 4G…';
      statusFast.textContent = '⚡ Загрузка HTML + CSS (45 КБ)...';
      statusSlow.textContent = '⏳ Подгрузка jQuery, виджетов, шрифтов Тильды (3.8 МБ)...';

      function stepRace(now) {
        const elapsed = now - t0;
        const pFast = Math.min(1, elapsed / fastDur);
        const pSlow = Math.min(1, elapsed / slowDur);
        barFast.style.width = `${(pFast * 100).toFixed(1)}%`;
        barSlow.style.width = `${(Math.pow(pSlow, 0.82) * 100).toFixed(1)}%`;

        if (pFast >= 1 && !fastDone) {
          fastDone = true;
          timeFast.textContent = '0.31 сек · ГОТОВО ✓';
          statusFast.textContent = '✓ Сайт уже открылся — клиент изучает прайс и жмёт MAX!';
          playSfx('success');
        } else if (!fastDone) {
          timeFast.textContent = `${(elapsed / 1000).toFixed(2)} сек…`;
        }

        if (pSlow < 1) {
          timeSlow.textContent = `${(elapsed / 1000).toFixed(2)} сек · грузится…`;
          if (elapsed > 2600) {
            statusSlow.textContent = '⚠ 3-я секунда — половина клиентов с рекламы уже нажала «Назад»!';
          }
          raceRaf = window.requestAnimationFrame(stepRace);
        } else {
          timeSlow.textContent = '4.18 сек · 43/100';
          statusSlow.textContent = '✕ Конструктор наконец загрузился — в 13× медленнее чистого кода';
          runSpeedRaceBtn.disabled = false;
          runSpeedRaceBtn.textContent = '↻ Повторить гонку';
        }
      }
      raceRaf = window.requestAnimationFrame(stepRace);
    });
  }

  // ROI Tracker
  const roiYearsEl = document.getElementById('roiYears');
  const roiRateEl = document.getElementById('roiTildaRate');

  function updateRoi() {
    const years = Number(roiYearsEl.value);
    const rate = Number(roiRateEl.value);
    const badTotal = years * rate;
    const goodTotal = 6000 + years * 250; // one-time middle tier + .ru renewal
    const saved = Math.max(0, badTotal - goodTotal);

    const yWord = years === 1 ? 'год' : years < 5 ? 'года' : 'лет';
    document.getElementById('roiYearsVal').textContent = `${years} ${yWord}`;
    document.getElementById('roiTildaRateVal').textContent = `${rate.toLocaleString('ru-RU')} ₽/год`;
    document.getElementById('roiBadTotal').textContent = `${badTotal.toLocaleString('ru-RU')} ₽`;
    document.getElementById('roiGoodTotal').textContent = `${goodTotal.toLocaleString('ru-RU')} ₽`;
    document.getElementById('roiSaveOut').textContent = `+${saved.toLocaleString('ru-RU')} ₽`;
    document.getElementById('roiGoodFill').style.width = `${Math.max(8, Math.min(100, (goodTotal / badTotal) * 100)).toFixed(1)}%`;
  }

  roiYearsEl.addEventListener('input', updateRoi);
  roiRateEl.addEventListener('input', updateRoi);
  updateRoi();

  /* ---------------- 06 · INTERACTIVE ROADMAP PROGRESS ---------------- */
  const roadSteps = document.querySelectorAll('#roadmapSteps .road-step');
  const roadLineFill = document.getElementById('roadmapLineFill');
  roadSteps.forEach((stepEl) => {
    stepEl.addEventListener('mouseenter', () => {
      const idx = Number(stepEl.getAttribute('data-step') || 1);
      roadSteps.forEach((s) => s.classList.toggle('is-active', Number(s.getAttribute('data-step')) <= idx));
      if (roadLineFill) roadLineFill.style.width = `${idx * 25}%`;
    });
  });

  /* ---------------- COMMAND PALETTE (⌘K / Ctrl+K) ---------------- */
  const cmdModal = document.getElementById('cmdModal');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');

  const CMD_ITEMS = [
    ...CASES.map((c) => ({
      title: `Открыть LIVE: ${c.title}`,
      meta: `${c.tierLabel} · ${c.price}`,
      keywords: `${c.title} ${c.niche} ${c.id} live кейс`,
      action: () => openLiveModal(c.id)
    })),
    {
      title: 'Включить / выключить X-RAY инспектор кода',
      meta: 'Клавиша X',
      keywords: 'xray рентген код fps инспектор',
      action: () => setXray(!xrayActive)
    },
    {
      title: 'Включить / выключить зимний снег ❄',
      meta: 'Новогодний режим',
      keywords: 'снег зима новый год шапка snow',
      action: () => setSnow(!snowEnabled)
    },
    {
      title: 'Включить / выключить звуки интерфейса 🔊',
      meta: 'Web Audio SFX',
      keywords: 'звук sfx клик audio',
      action: () => setSfx(!sfxEnabled)
    },
    {
      title: 'Запустить гонку скорости (Чистый код vs Тильда)',
      meta: 'Стресс-тест 4G',
      keywords: 'скорость тест гонка тильда speed',
      action: () => {
        document.getElementById('compare').scrollIntoView({ behavior: 'smooth' });
        window.setTimeout(() => document.getElementById('runSpeedRaceBtn')?.click(), 450);
      }
    },
    {
      title: 'Стиль: Volt Lime (Кислотный лайм)',
      meta: 'Тема сайта',
      keywords: 'тема цвет volt лайм зеленый',
      action: () => setAccent('volt')
    },
    {
      title: 'Стиль: Ice Cyber (Холодный ледяной)',
      meta: 'Тема сайта',
      keywords: 'тема цвет ice синий голубой',
      action: () => setAccent('ice')
    },
    {
      title: 'Стиль: Ember Turbo (Горячий графит)',
      meta: 'Тема сайта',
      keywords: 'тема цвет ember оранжевый огонь',
      action: () => setAccent('ember')
    },
    {
      title: 'Перейти в живой симулятор сайта',
      meta: 'Блок 01',
      keywords: 'симулятор генератор примерить',
      action: () => document.getElementById('live-builder').scrollIntoView({ behavior: 'smooth' })
    },
    {
      title: 'Рассчитать бюджет в калькуляторе',
      meta: 'Блок 05',
      keywords: 'калькулятор цена бюджет тариф',
      action: () => document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' })
    },
    {
      title: 'Запросить бесплатный пробник за 0 ₽ в MAX',
      meta: 'Промокод SHIFT-0₽',
      keywords: 'пробник бесплатно max написать заявка',
      action: () => openMaxChannel('Здравствуйте! Через команду ⌘K на SHIFT STUDIO — хочу бесплатный живой пробник за 0 ₽!')
    }
  ];

  let cmdFiltered = [];
  let cmdActiveIdx = 0;

  function renderCmdList(query = '') {
    const q = query.trim().toLowerCase();
    cmdFiltered = q
      ? CMD_ITEMS.filter((it) => `${it.title} ${it.meta} ${it.keywords}`.toLowerCase().includes(q))
      : CMD_ITEMS;
    cmdActiveIdx = 0;

    cmdList.innerHTML = cmdFiltered.length
      ? cmdFiltered
          .map(
            (it, idx) => `
              <button type="button" class="cmd-item ${idx === 0 ? 'is-selected' : ''}" data-cidx="${idx}">
                <strong>${it.title}</strong>
                <span class="mono">${it.meta}</span>
              </button>
            `
          )
          .join('')
      : '<div class="cmd-empty mono">Ничего не найдено…</div>';

    cmdList.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cidx'));
        closeCmd();
        cmdFiltered[idx].action();
      });
    });
  }

  cmdInput.addEventListener('keydown', (e) => {
    if (!cmdFiltered.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      cmdActiveIdx = (cmdActiveIdx + (e.key === 'ArrowDown' ? 1 : -1) + cmdFiltered.length) % cmdFiltered.length;
      cmdList.querySelectorAll('.cmd-item').forEach((el, i) => {
        el.classList.toggle('is-selected', i === cmdActiveIdx);
        if (i === cmdActiveIdx) el.scrollIntoView({ block: 'nearest' });
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = cmdFiltered[cmdActiveIdx];
      if (target) {
        closeCmd();
        target.action();
      }
    }
  });

  function openCmd() {
    cmdModal.hidden = false;
    cmdInput.value = '';
    renderCmdList('');
    window.setTimeout(() => cmdInput.focus(), 40);
  }

  function closeCmd() {
    cmdModal.hidden = true;
  }

  document.getElementById('cmdOpenBtn').addEventListener('click', openCmd);
  const mobileCmdBtn = document.getElementById('mobileCmdBtn');
  if (mobileCmdBtn) mobileCmdBtn.addEventListener('click', openCmd);
  document.getElementById('cmdCloseBtn').addEventListener('click', closeCmd);
  document.getElementById('cmdBackdrop').addEventListener('click', closeCmd);
  cmdInput.addEventListener('input', (e) => renderCmdList(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal.hidden) openCmd();
      else closeCmd();
      return;
    }
    if (e.key === 'Escape') {
      if (!cmdModal.hidden) closeCmd();
      if (!liveModal.hidden) closeLiveModal();
      return;
    }
    if (
      e.key.toLowerCase() === 'x' &&
      !e.ctrlKey && !e.metaKey && !e.altKey &&
      !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')
    ) {
      setXray(!xrayActive);
    }
  });

  /* ---------------- LIVE PREVIEW MODAL ---------------- */
  const liveModal = document.getElementById('liveModal');
  const liveIframe = document.getElementById('liveIframe');
  const liveFrameWrap = document.getElementById('liveFrameWrap');
  let currentLiveCase = null;

  function openLiveModal(caseId) {
    const found = CASES.find((c) => c.id === caseId);
    if (!found) return;
    currentLiveCase = found;
    document.getElementById('liveModalTitle').textContent = found.title;
    document.getElementById('liveModalTier').textContent = `${found.tierLabel} · ${found.price}`;
    document.getElementById('liveExternalLink').setAttribute('href', found.url);
    liveIframe.src = found.url;
    liveFrameWrap.classList.remove('is-mobile');
    document.querySelectorAll('.vp-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-vp') === 'desktop'));
    liveModal.hidden = false;
  }

  function closeLiveModal() {
    liveModal.hidden = true;
    liveIframe.src = 'about:blank';
  }

  document.getElementById('liveCloseBtn').addEventListener('click', closeLiveModal);
  document.getElementById('liveBackdrop').addEventListener('click', closeLiveModal);

  document.querySelectorAll('.vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-vp');
      document.querySelectorAll('.vp-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      liveFrameWrap.classList.toggle('is-mobile', mode === 'mobile');
    });
  });

  document.getElementById('liveWantSimilar').addEventListener('click', () => {
    const refTitle = currentLiveCase ? currentLiveCase.title : 'ваш пример';
    closeLiveModal();
    document.getElementById('briefBiz').value = `Хочу похожий на «${refTitle}»`;
    updateBrief();
    document.getElementById('brief').scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('[data-open-live]').forEach((btn) => {
    btn.addEventListener('click', () => openLiveModal(btn.getAttribute('data-open-live')));
  });

  /* ---------------- 05 · CALCULATOR WITH ODOMETER ROLL ---------------- */
  const BASE_TYPES = {
    landing: { label: 'Сайт услуг / визитка', price: 2500, days: '1 день' },
    quiz: { label: 'Сайт с квизом / расчётом', price: 3500, days: '1–2 дня' },
    catalog: { label: 'Витрина / магазин товаров', price: 4500, days: '2 дня' },
    flagship: { label: 'Ультра-флагман с эксклюзивом', price: 7500, days: '2–3 дня' }
  };

  let calcType = 'quiz';
  let currentRecBenchmarkId = 'hameleon';
  let lastCalcSummary = '';
  let displayedPrice = 6500;
  let priceAnimId = null;

  function animatePriceTo(target) {
    const el = document.getElementById('recPrice');
    const startVal = displayedPrice;
    const diff = target - startVal;
    if (diff === 0) {
      el.textContent = `${target.toLocaleString('ru-RU')} ₽`;
      return;
    }
    const startTime = performance.now();
    const dur = 320;
    window.cancelAnimationFrame(priceAnimId);

    function step(now) {
      const t = Math.min(1, (now - startTime) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const current = Math.round((startVal + diff * ease) / 50) * 50;
      displayedPrice = t === 1 ? target : current;
      el.textContent = `${displayedPrice.toLocaleString('ru-RU')} ₽`;
      if (t < 1) priceAnimId = window.requestAnimationFrame(step);
    }
    priceAnimId = window.requestAnimationFrame(step);
  }

  function setCheck(optKey, val) {
    const el = document.querySelector(`#calcChecks input[data-opt="${optKey}"]`);
    if (el) el.checked = val;
  }

  document.querySelectorAll('.js-pick-tier').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-tier');
      if (t === 'base') {
        calcType = 'landing';
        setCheck('admin', false); setCheck('calc', false); setCheck('palette', false); setCheck('domain', true); setCheck('ultra', false);
      } else if (t === 'opt') {
        calcType = 'quiz';
        setCheck('admin', true); setCheck('calc', true); setCheck('palette', true); setCheck('domain', true); setCheck('ultra', false);
      } else {
        calcType = 'flagship';
        setCheck('admin', true); setCheck('calc', true); setCheck('palette', true); setCheck('domain', true); setCheck('ultra', true);
      }
      document.querySelectorAll('#calcTypes .calc-type-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-ctype') === calcType);
      });
      updateCalc();
      document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
    });
  });

  function updateCalc() {
    const base = BASE_TYPES[calcType];
    let total = base.price;
    const features = [base.label, 'Бесплатный живой пробник за 0 ₽ до оплаты', '0 ₽/мес хостинг (HTTPS) + исходники'];
    let hasUltra = false;

    document.querySelectorAll('#calcChecks input[type="checkbox"]').forEach((cb) => {
      if (cb.checked) {
        total += Number(cb.getAttribute('data-add') || 0);
        features.push(cb.getAttribute('data-label'));
        if (cb.getAttribute('data-opt') === 'ultra') hasUltra = true;
      }
    });

    if (total > 12000) total = 12000;

    let tierName = 'БАЗОВЫЙ (2.5–4к)';
    let levelText = `Базовый · ${base.days}`;
    let fillPct = 34;
    let benchId = 'travla';
    let benchName = 'Дезинфекция 74 (Базовый)';

    if (calcType === 'flagship' || hasUltra || total >= 8500) {
      tierName = 'УЛЬТРА · ФЛАГМАН (8.5–12к)';
      levelText = 'Ультра · 2–3 дня';
      fillPct = 96;
      benchId = 'gubaha';
      benchName = 'Снегоходы Губаха · ЭСКАРП (Ультра)';
    } else if (total >= 4500 || calcType === 'quiz' || calcType === 'catalog') {
      tierName = 'СРЕДНИЙ · ВСЁ ВКЛЮЧЕНО (5–7.5к)';
      levelText = 'Средний · 1–2 дня';
      fillPct = 66;
      benchId = 'hameleon';
      benchName = 'Кухни «Хамелеон» (Средний)';
    }

    currentRecBenchmarkId = benchId;

    document.getElementById('recTierBadge').textContent = `КЛАСС: ${tierName}`;
    animatePriceTo(total);
    document.getElementById('recLevelText').textContent = levelText;
    document.getElementById('recMeterFill').style.width = `${fillPct}%`;
    document.getElementById('recBenchmarkName').textContent = benchName;
    document.getElementById('recFeaturesList').innerHTML = features.map((f) => `<li>✓ ${f}</li>`).join('');

    lastCalcSummary = [
      'Здравствуйте! Рассчитал сайт на SHIFT STUDIO:',
      `• Формат: ${base.label}`,
      `• Класс: ${tierName}`,
      `• Ориентировочный бюджет: ${total.toLocaleString('ru-RU')} ₽ (под ключ, без абонентки)`,
      `• Опции: ${features.slice(3).join(', ') || 'базовый набор'}`,
      'Хочу получить бесплатный живой пробник за 0 ₽.'
    ].join('\n');
  }

  document.getElementById('recBenchmarkBtn').addEventListener('click', () => openLiveModal(currentRecBenchmarkId));
  document.querySelectorAll('#calcTypes .calc-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#calcTypes .calc-type-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      calcType = btn.getAttribute('data-ctype');
      if (calcType === 'flagship') setCheck('ultra', true);
      updateCalc();
    });
  });
  document.querySelectorAll('#calcChecks input[type="checkbox"]').forEach((cb) => cb.addEventListener('change', updateCalc));
  document.getElementById('copyCalcBtn').addEventListener('click', () => openMaxChannel(lastCalcSummary));

  /* ---------------- 07 · COUPON & BRIEF TERMINAL ---------------- */
  const couponBanner = document.getElementById('couponBanner');
  function triggerCoupon() {
    openMaxChannel('Здравствуйте! Промокод SHIFT-0₽ — хочу получить бесплатный живой пробник сайта под свой бизнес.');
  }
  couponBanner.addEventListener('click', triggerCoupon);
  couponBanner.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerCoupon(); }
  });

  let briefNiche = 'Мебель / Кухни / Ремонт';
  const briefBiz = document.getElementById('briefBiz');
  const briefLink = document.getElementById('briefLink');
  const briefOutput = document.getElementById('briefOutput');

  function buildBriefText() {
    return [
      'Здравствуйте! Пишу с сайта SHIFT STUDIO — нужен бесплатный пробник за 0 ₽:',
      `• Ниша: ${briefNiche}`,
      `• Компания / город: ${briefBiz.value.trim() || 'уточним в чате'}`,
      briefLink.value.trim() ? `• Ссылка на ВК / 2ГИС: ${briefLink.value.trim()}` : null
    ]
      .filter(Boolean)
      .join('\n');
  }

  function updateBrief() { briefOutput.textContent = buildBriefText(); }

  document.querySelectorAll('#briefPresets .t-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#briefPresets .t-chip').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      briefNiche = btn.getAttribute('data-niche');
      updateBrief();
    });
  });

  briefBiz.addEventListener('input', updateBrief);
  briefLink.addEventListener('input', updateBrief);
  document.getElementById('sendBriefMax').addEventListener('click', () => openMaxChannel(buildBriefText()));
  document.getElementById('sendBriefVk').addEventListener('click', async () => {
    await copyText(buildBriefText());
    showToast('Текст брифа скопирован — просто вставьте в диалог ВК!');
  });

  /* ---------------- INIT ---------------- */
  renderSim();
  renderCases();
  setCompare(50);
  updateCalc();
  updateBrief();
})();
