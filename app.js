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

  /* ---------------- TOP LASER SCROLL PROGRESS ---------------- */
  const scrollBar = document.getElementById('scrollProgress');
  function updateScrollBar() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollBar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(2)}%`;
  }
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  /* ---------------- ACCENT PALETTE SWITCHER ---------------- */
  const ACCENT_HEX = { volt: '#BAFF29', ice: '#38BDF8', ember: '#FF6B2B' };
  let activeAccent = 'volt';

  document.querySelectorAll('#accentSwitcher .accent-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeAccent = btn.getAttribute('data-accent-pick') || 'volt';
      document.documentElement.setAttribute('data-accent', activeAccent);
      document.querySelectorAll('#accentSwitcher .accent-dot').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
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

    function resizeCanvas() {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = rect.width;
      ch = rect.height;
      heroCanvas.width = cw * dpr;
      heroCanvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes.length = 0;
      const count = Math.min(54, Math.max(24, Math.floor((cw * ch) / 18000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          r: Math.random() * 1.6 + 1
        });
      }
    }

    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    heroSection.addEventListener('pointerleave', () => {
      mouse.x = -999;
      mouse.y = -999;
    });

    function drawCanvas() {
      ctx.clearRect(0, 0, cw, ch);
      const col = ACCENT_HEX[activeAccent] || '#BAFF29';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > cw) n.vx *= -1;
        if (n.y < 0 || n.y > ch) n.vy *= -1;

        const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (dm < 170) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = col;
          ctx.globalAlpha = (1 - dm / 170) * 0.35;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 125) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = '#FFFFFF';
            ctx.globalAlpha = (1 - d / 125) * 0.08;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dm < 170 ? col : '#FFFFFF';
        ctx.globalAlpha = dm < 170 ? 0.85 : 0.25;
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
    const totalFrames = 22;
    const timer = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / totalFrames) * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') {
          out += ' ';
        } else if (i < revealed) {
          out += target[i];
        } else {
          out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      morphEl.textContent = out;
      if (frame >= totalFrames) {
        morphEl.textContent = target;
        window.clearInterval(timer);
      }
    }, 32);
  }

  if (morphEl) {
    window.setInterval(() => {
      morphIndex = (morphIndex + 1) % MORPH_PHRASES.length;
      scrambleTo(MORPH_PHRASES[morphIndex]);
    }, 3400);
  }

  /* ---------------- SCROLL REVEAL & CURSOR SPOTLIGHT & MAGNETIC BUTTONS ---------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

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
  bindSpotlights();

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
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
    vx += (Math.random() > 0.5 ? 1 : -1) * 28;
    vy += 14;
  });

  tickPhysics();

  /* ---------------- 01 · SHIFT LIVE ENGINE (INSTANT MINI-SITE SIMULATOR) ---------------- */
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
        { name: 'Детейлинг', price: 8500 }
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
        { name: 'Шкаф-купе', price: 54000 },
        { name: 'Гардеробная', price: 68000 }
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
        { name: 'Косметический', price: 145000 },
        { name: 'Под ключ', price: 320000 },
        { name: 'Санузел', price: 95000 },
        { name: 'Электрика', price: 42000 }
      ]
    },
    tour: {
      domain: 'ural-drive.ru',
      live: '● Погода: -9 °C · Трасса идеальна',
      kicker: 'ПРОКАТ ТЕХНИКИ И ТУРЫ · ИНСТРУКТОР ВКЛЮЧЁН',
      headline: 'Авторские маршруты на снегоходах и квадроциклах без опыта',
      sub: 'Выберите длительность и число машин — бронь уйдёт напрямую гиду.',
      rangeLabel: 'Техника',
      scales: ['1 машина', '2 машины', '3 машины'],
      mult: [1, 2, 3],
      opts: [
        { name: 'Тур 1 час', price: 3000 },
        { name: 'Тур 2 часа', price: 6000 },
        { name: 'Экспедиция 3ч', price: 7900 },
        { name: 'Сертификат', price: 5000 }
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
        { name: 'Диагностика', price: 1500 },
        { name: 'Стандарт', price: 2900 },
        { name: 'Комплекс', price: 4800 },
        { name: 'Экспресс', price: 3600 }
      ]
    }
  };

  let simNiche = 'auto';
  let simTheme = 'volt';
  let simOptIdx = 0;

  const simBizInput = document.getElementById('simBizName');
  const simSite = document.getElementById('simSite');
  const simCalcOpts = document.getElementById('simCalcOpts');
  const simRangeInput = document.getElementById('simRangeInput');
  const simInnerToast = document.getElementById('simInnerToast');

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
    document.getElementById('simTestLeadBtn').textContent = document.getElementById('simModMax').checked
      ? 'Отправить расчёт в MAX →'
      : 'Оставить заявку на сайте →';

    simCalcOpts.innerHTML = cfg.opts
      .map((o, idx) => `<button type="button" class="sim-opt-btn ${idx === simOptIdx ? 'is-active' : ''}" data-sopt="${idx}">${o.name}</button>`)
      .join('');

    simCalcOpts.querySelectorAll('.sim-opt-btn').forEach((b) => {
      b.addEventListener('click', () => {
        simOptIdx = Number(b.getAttribute('data-sopt'));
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

  document.getElementById('simTestAdminBtn').addEventListener('click', () => {
    flashSimToast('⚙ Мобильная админка: меняйте цены и контакты по ПИН-коду прямо с телефона за 30 сек.');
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

  /* ---------------- 02 · PORTFOLIO CASES ---------------- */
  const CASES = [
    {
      id: 'gubaha',
      tier: 'prem',
      tierLabel: 'Ультра · Эталон',
      price: '8 500 – 12 000 ₽',
      niche: 'Туризм · Прокат снегоходов · Губаха',
      title: 'ЭСКАРП · Снегоходные туры',
      desc: 'Живая погода Губахи через API с автоподбором одежды, 2D-профиль высот хребта с ползунком, конструктор именных PNG-сертификатов, снегопад и калькулятор брони.',
      tags: ['Погода API', '2D-рельеф', 'PNG-сертификат', '30 дн. правок'],
      url: 'https://ord1nary19.github.io/gubaha-snegohod/?v=2',
      shortUrl: 'ord1nary19.github.io/gubaha-snegohod',
      gradient: 'linear-gradient(135deg, #0D1E2E 0%, #163954 58%, #38BDF8 100%)'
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
      url: 'https://ord1nary19.github.io/magnat-mebel-perm/?v=4',
      shortUrl: 'ord1nary19.github.io/magnat-mebel-perm',
      gradient: 'linear-gradient(135deg, #161310 0%, #2D241C 58%, #C99A63 100%)'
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
      gradient: 'linear-gradient(135deg, #121A11 0%, #24391D 58%, #82C91E 100%)'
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
      gradient: 'linear-gradient(135deg, #11202B 0%, #193D38 60%, #10B981 100%)'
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
      gradient: 'linear-gradient(135deg, #13211E 0%, #1D453B 60%, #E09F3E 100%)'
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
      gradient: 'linear-gradient(135deg, #0D1C36 0%, #1A407A 60%, #3B82F6 100%)'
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
      gradient: 'linear-gradient(135deg, #1D1014 0%, #4A1921 60%, #DC2626 100%)'
    }
  ];

  let activeFilter = 'all';
  const casesGrid = document.getElementById('casesGrid');

  function renderCases() {
    const list = activeFilter === 'all' ? CASES : CASES.filter((c) => c.tier === activeFilter);
    casesGrid.innerHTML = list
      .map((c) => {
        const pillCls = c.tier === 'prem' ? 'case-tier-pill--prem' : c.tier === 'opt' ? 'case-tier-pill--opt' : '';
        return `
          <article class="case-card spotlight-card ${c.tier === 'prem' ? 'case-card--prem' : ''}">
            <div class="case-preview-top" style="background: ${c.gradient}">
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

  /* ---------------- 03 · INTERACTIVE BEFORE/AFTER LASER SLIDER ---------------- */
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
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setCompare(pct);
  }

  compareShell.addEventListener('pointerdown', (e) => {
    cmpDrag = true;
    compareShell.setPointerCapture(e.pointerId);
    updateCompareFromEvent(e);
  });

  compareShell.addEventListener('pointermove', (e) => {
    if (!cmpDrag) return;
    updateCompareFromEvent(e);
  });

  compareShell.addEventListener('pointerup', () => { cmpDrag = false; });
  compareShell.addEventListener('pointercancel', () => { cmpDrag = false; });

  compareHandle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setCompare(cmpPct - 5);
    if (e.key === 'ArrowRight') setCompare(cmpPct + 5);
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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !liveModal.hidden) closeLiveModal();
  });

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

  /* ---------------- 05 · INTERACTIVE 2-COLUMN CALCULATOR WITH ANIMATED NUMBER ROLL ---------------- */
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
        setCheck('admin', false);
        setCheck('calc', false);
        setCheck('palette', false);
        setCheck('domain', true);
        setCheck('ultra', false);
      } else if (t === 'opt') {
        calcType = 'quiz';
        setCheck('admin', true);
        setCheck('calc', true);
        setCheck('palette', true);
        setCheck('domain', true);
        setCheck('ultra', false);
      } else {
        calcType = 'flagship';
        setCheck('admin', true);
        setCheck('calc', true);
        setCheck('palette', true);
        setCheck('domain', true);
        setCheck('ultra', true);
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

  document.getElementById('recBenchmarkBtn').addEventListener('click', () => {
    openLiveModal(currentRecBenchmarkId);
  });

  document.querySelectorAll('#calcTypes .calc-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#calcTypes .calc-type-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      calcType = btn.getAttribute('data-ctype');
      if (calcType === 'flagship') setCheck('ultra', true);
      updateCalc();
    });
  });

  document.querySelectorAll('#calcChecks input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', updateCalc);
  });

  document.getElementById('copyCalcBtn').addEventListener('click', () => {
    openMaxChannel(lastCalcSummary);
  });

  /* ---------------- 07 · COUPON & BRIEF TERMINAL ---------------- */
  const couponBanner = document.getElementById('couponBanner');
  function triggerCoupon() {
    openMaxChannel('Здравствуйте! Промокод SHIFT-0₽ — хочу получить бесплатный живой пробник сайта под свой бизнес.');
  }
  couponBanner.addEventListener('click', triggerCoupon);
  couponBanner.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerCoupon();
    }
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

  function updateBrief() {
    briefOutput.textContent = buildBriefText();
  }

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

  document.getElementById('sendBriefMax').addEventListener('click', () => {
    openMaxChannel(buildBriefText());
  });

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
