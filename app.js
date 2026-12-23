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

  /* ---------------- 3D SPRING PHYSICS DIRECT PASS BADGE ---------------- */
  const passEl = document.getElementById('directPass');
  const passGlare = document.getElementById('passGlare');
  const cordLeft = document.getElementById('cordLeft');
  const cordRight = document.getElementById('cordRight');
  const shakeBtn = document.getElementById('shakePassBtn');

  let px = 0, py = 0, vx = 0, vy = 0;
  let dragging = false;
  let startX = 0, startY = 0;

  function updateCords() {
    const cx = 180 + px * 0.9;
    const cy = 122 + py * 0.8;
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
    const rotY = Math.max(-16, Math.min(16, px * 0.18));
    const rotX = Math.max(-12, Math.min(12, -py * 0.14));

    passEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) perspective(800px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    passGlare.style.background = `radial-gradient(circle at ${50 + px * 0.5}% ${30 + py * 0.4}%, rgba(255,255,255,0.18), transparent 58%)`;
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

  function stopDrag() {
    dragging = false;
  }
  passEl.addEventListener('pointerup', stopDrag);
  passEl.addEventListener('pointercancel', stopDrag);

  shakeBtn.addEventListener('click', () => {
    vx += (Math.random() > 0.5 ? 1 : -1) * 26;
    vy += 12;
  });

  tickPhysics();

  /* ---------------- 01 · PORTFOLIO CASES (EXACT BENCHMARKS: TRAVLA -> HAMELEON -> GUBAHA) ---------------- */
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
      gradient: 'linear-gradient(135deg, #162B3A 0%, #24465C 55%, #B84925 100%)'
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
      gradient: 'linear-gradient(135deg, #1E241E 0%, #2E3D28 55%, #84B835 100%)'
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
      url: 'https://ord1nary19.github.io/bankrotstvo-74/?v=5',
      shortUrl: 'ord1nary19.github.io/bankrotstvo-74',
      gradient: 'linear-gradient(135deg, #1E3042 0%, #244943 60%, #3E8E72 100%)'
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
      gradient: 'linear-gradient(135deg, #192E28 0%, #225445 60%, #D1913C 100%)'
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
      gradient: 'linear-gradient(135deg, #132A4A 0%, #1E4B8A 60%, #4C8EE6 100%)'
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
      gradient: 'linear-gradient(135deg, #2A1417 0%, #5B1E24 60%, #C83E3B 100%)'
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
          <article class="case-card ${c.tier === 'prem' ? 'case-card--prem' : ''}">
            <div class="case-preview-top" style="background: ${c.gradient}">
              <div class="case-preview-top__row">
                <span class="case-tier-pill ${pillCls}">${c.tierLabel}</span>
                <span class="case-price-tag">${c.price}</span>
              </div>
              <div class="case-mockup-bar">
                <span class="online-dot" aria-hidden="true"></span>
                <span>${c.shortUrl}</span>
              </div>
            </div>
            <div class="case-body">
              <span class="case-niche">${c.niche}</span>
              <h3>${c.title}</h3>
              <p>${c.desc}</p>
              <div class="case-tags">
                ${c.tags.map((t) => `<span>${t}</span>`).join('')}
              </div>
              <div class="case-actions">
                <button type="button" class="btn btn--coral btn--sm js-open-live" data-cid="${c.id}">Открыть LIVE</button>
                <a href="${c.url}" class="btn btn--dark-outline btn--sm" target="_blank" rel="noopener noreferrer" aria-label="Открыть ${c.title} в новой вкладке">↗</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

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

  /* ---------------- 03 · INTERACTIVE 2-COLUMN CALCULATOR ---------------- */
  const BASE_TYPES = {
    landing: { label: 'Сайт услуг / визитка', price: 2500, days: '1 день' },
    quiz: { label: 'Сайт с квизом / расчётом', price: 3500, days: '1–2 дня' },
    catalog: { label: 'Витрина / магазин товаров', price: 4500, days: '2 дня' },
    flagship: { label: 'Ультра-флагман с эксклюзивом', price: 7500, days: '2–3 дня' }
  };

  let calcType = 'quiz';
  let currentRecBenchmarkId = 'hameleon';
  let lastCalcSummary = '';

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
      tierName = 'УЛЬТРА · ПРЕМИУМ (8.5–12к)';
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
    document.getElementById('recPrice').textContent = `${total.toLocaleString('ru-RU')} ₽`;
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

  /* ---------------- 05 · COUPON & BRIEF TERMINAL ---------------- */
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
  renderCases();
  updateCalc();
  updateBrief();
})();
