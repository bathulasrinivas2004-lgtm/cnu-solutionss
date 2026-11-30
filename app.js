// CNU Solutions — Interactive Leak Estimator, Navigation & Audit Form Logic

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Estimator state & DOM elements
  const state = {
    currency: 'INR', // 'INR' | 'USD'
    visitors: 4000,
    acv: 50000,
    visibility: 'not-listed', // 'not-listed' | 'google-only' | 'both'
  };

  const currencyConfig = {
    INR: {
      min: 10000,
      max: 300000,
      step: 5000,
      defaultVal: 50000,
      labels: ['₹10k', '₹1.5L', '₹3L+'],
      locale: 'en-IN',
      symbol: '₹',
    },
    USD: {
      min: 500,
      max: 15000,
      step: 250,
      defaultVal: 2500,
      labels: ['$500', '$7.5k', '$15k+'],
      locale: 'en-US',
      symbol: '$',
    },
  };

  const visitorsSlider = document.getElementById('visitors-slider');
  const visitorsDisplay = document.getElementById('visitors-display');
  const acvSlider = document.getElementById('acv-slider');
  const acvDisplay = document.getElementById('acv-display');
  const acvMin = document.getElementById('acv-min');
  const acvMid = document.getElementById('acv-mid');
  const acvMax = document.getElementById('acv-max');

  const currencyButtons = document.querySelectorAll('.currency-btn');
  const visibilityButtons = document.querySelectorAll('.visibility-btn');

  const monthlyLeakDisplay = document.getElementById('monthly-leak-display');
  const annualLeakDisplay = document.getElementById('annual-leak-display');
  const readinessBadge = document.getElementById('readiness-badge');
  const fixesList = document.getElementById('fixes-list');

  const barAi = document.getElementById('bar-ai');
  const barFunnel = document.getElementById('bar-funnel');
  const barFollowup = document.getElementById('bar-followup');
  const labelAi = document.getElementById('label-ai');
  const labelFunnel = document.getElementById('label-funnel');
  const labelFollowup = document.getElementById('label-followup');

  function formatMoney(amount, currency) {
    const cfg = currencyConfig[currency];
    return `${cfg.symbol}${Math.round(amount).toLocaleString(cfg.locale)}`;
  }

  function updateSliderTrack(slider) {
    if (!slider) return;
    const min = Number(slider.min);
    const max = Number(slider.max);
    const val = Number(slider.value);
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.background = `linear-gradient(to right, #642444 0%, #642444 ${pct}%, #E4E4EC ${pct}%, #E4E4EC 100%)`;
  }

  function computeLeakModel() {
    // Grounded, conservative pipeline leak model:
    // Base intent capture gap + AI search discovery multiplier + response delay loss
    const visibilityProfiles = {
      'not-listed': {
        badge: 'High Leak Risk',
        leakRate: 0.0032, // combined missed AI referrals + passive form bounce + slow follow-up
        split: { ai: 45, funnel: 35, followup: 20 },
        fixes: [
          'Deploy structured llms.txt and interconnected Organization, Service & FAQPage JSON-LD so ChatGPT and Gemini can index your offer.',
          'Replace your passive Contact Us form with a niche Cost/ROI Calculator that qualifies visitors before asking for details.',
          'Connect submissions to a 60-second WhatsApp + email rescue sequence so new leads never wait for a manual reply.',
        ],
      },
      'google-only': {
        badge: 'Moderate AI Gap',
        leakRate: 0.0023,
        split: { ai: 35, funnel: 42, followup: 23 },
        fixes: [
          'Add machine-readable llms.txt and 5 citation-ready Q&A blocks synced with FAQPage schema to convert existing SEO authority into AI citations.',
          'Insert a gated ROI estimator on high-traffic service pages to lift visitor-to-lead conversion beyond static forms.',
          'Automate webhook routing to Google Sheets/CRM with instant WhatsApp follow-up and 30-day dead-lead reactivation.',
        ],
      },
      both: {
        badge: 'Funnel Bottleneck',
        leakRate: 0.0014,
        split: { ai: 15, funnel: 55, followup: 30 },
        fixes: [
          'Gate an interactive pricing or payback calculator on top landing pages so high-intent AI traffic converts before bouncing.',
          'Tighten speed-to-lead under 60 seconds with personalized WhatsApp + email breakdowns tied to calculator inputs.',
          'Run weekly automated watchdog checks on live URLs and JSON-LD blocks to protect existing AI rankings from silent regressions.',
        ],
      },
    };

    const profile = visibilityProfiles[state.visibility];
    const monthlyLeak = state.visitors * state.acv * profile.leakRate;
    const annualLeak = monthlyLeak * 12;

    return {
      monthlyLeak,
      annualLeak,
      profile,
    };
  }

  function renderEstimator() {
    visitorsDisplay.textContent = state.visitors.toLocaleString('en-US');
    acvDisplay.textContent = formatMoney(state.acv, state.currency);

    updateSliderTrack(visitorsSlider);
    updateSliderTrack(acvSlider);

    const { monthlyLeak, annualLeak, profile } = computeLeakModel();

    monthlyLeakDisplay.textContent = formatMoney(monthlyLeak, state.currency);
    annualLeakDisplay.textContent = formatMoney(annualLeak, state.currency);
    readinessBadge.textContent = profile.badge;

    barAi.style.width = `${profile.split.ai}%`;
    barFunnel.style.width = `${profile.split.funnel}%`;
    barFollowup.style.width = `${profile.split.followup}%`;

    labelAi.textContent = `AI Gap ${profile.split.ai}%`;
    labelFunnel.textContent = `Funnel ${profile.split.funnel}%`;
    labelFollowup.textContent = `Speed ${profile.split.followup}%`;

    fixesList.innerHTML = '';
    profile.fixes.forEach((fixText, idx) => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5';
      li.innerHTML = `<span class="font-mono text-xs text-wine font-bold mt-0.5">0${idx + 1}</span><span>${fixText}</span>`;
      fixesList.appendChild(li);
    });
  }

  // Event listeners for sliders
  visitorsSlider.addEventListener('input', (e) => {
    state.visitors = Number(e.target.value);
    renderEstimator();
  });

  acvSlider.addEventListener('input', (e) => {
    state.acv = Number(e.target.value);
    renderEstimator();
  });

  // Event listeners for currency switch
  currencyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCurrency = btn.dataset.currency;
      if (nextCurrency === state.currency) return;

      state.currency = nextCurrency;
      const cfg = currencyConfig[nextCurrency];
      acvSlider.min = cfg.min;
      acvSlider.max = cfg.max;
      acvSlider.step = cfg.step;
      acvSlider.value = cfg.defaultVal;
      state.acv = cfg.defaultVal;

      acvMin.textContent = cfg.labels[0];
      acvMid.textContent = cfg.labels[1];
      acvMax.textContent = cfg.labels[2];

      currencyButtons.forEach((b) => {
        const active = b.dataset.currency === nextCurrency;
        b.classList.toggle('bg-ink', active);
        b.classList.toggle('text-paper', active);
        b.classList.toggle('text-ink/70', !active);
      });

      renderEstimator();
    });
  });

  // Event listeners for visibility radio buttons
  visibilityButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.visibility = btn.dataset.visibility;
      visibilityButtons.forEach((b) => {
        const active = b.dataset.visibility === state.visibility;
        b.classList.toggle('bg-plum', active);
        b.classList.toggle('text-paper', active);
        b.classList.toggle('border-wine', active);

        b.classList.toggle('bg-mist/35', !active);
        b.classList.toggle('text-ink', !active);
        b.classList.toggle('border-mist', !active);

        const sub = b.querySelector('div:last-child');
        if (sub) {
          sub.classList.toggle('text-mist/80', active);
          sub.classList.toggle('text-ink/65', !active);
        }
      });

      renderEstimator();
    });
  });

  // 3. Pre-fill Audit Form from Estimator
  const prefillBtn = document.getElementById('prefill-audit-btn');
  const prefillBanner = document.getElementById('prefill-banner');
  const prefillSummaryText = document.getElementById('prefill-summary-text');
  const clearPrefillBtn = document.getElementById('clear-prefill-btn');
  const estimatorContextInput = document.getElementById('estimator-context');
  const auditSection = document.getElementById('audit-form');

  const visibilityLabelMap = {
    'not-listed': 'Not Listed in AI Search',
    'google-only': 'Google Only',
    both: 'Both AI & Google',
  };

  if (prefillBtn) {
    prefillBtn.addEventListener('click', () => {
      const { monthlyLeak } = computeLeakModel();
      const summary = `${state.visitors.toLocaleString('en-US')} monthly visitors · ACV ${formatMoney(state.acv, state.currency)} · ${visibilityLabelMap[state.visibility]} · Est. Leak ${formatMoney(monthlyLeak, state.currency)}/mo`;

      estimatorContextInput.value = summary;
      prefillSummaryText.textContent = summary;
      prefillBanner.classList.remove('hidden');

      auditSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const nameInput = document.getElementById('lead-name');
        if (nameInput) nameInput.focus();
      }, 450);
    });
  }

  if (clearPrefillBtn) {
    clearPrefillBtn.addEventListener('click', () => {
      estimatorContextInput.value = '';
      prefillSummaryText.textContent = '';
      prefillBanner.classList.add('hidden');
    });
  }

  // 4. Audit Request Form Validation, LocalStorage Lead Capture & Netlify Submission
  const auditForm = document.getElementById('lead-audit-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const successDetails = document.getElementById('success-details');
  const resetFormBtn = document.getElementById('reset-form-btn');
  const LEADS_STORAGE_KEY = 'cnu_agency_leads';

  function saveLeadToStorage(leadEntry) {
    try {
      const raw = localStorage.getItem(LEADS_STORAGE_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(leadEntry);
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota or private-browsing storage errors
    }
  }

  if (auditForm) {
    auditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formError.classList.add('hidden');

      const nameInput = document.getElementById('lead-name');
      const whatsappInput = document.getElementById('lead-whatsapp');
      const websiteInput = document.getElementById('lead-url');
      const industryInput = document.getElementById('lead-industry');
      const submitBtn = auditForm.querySelector('button[type="submit"]');

      const name = nameInput.value.trim();
      const whatsapp = whatsappInput.value.trim();
      const rawWebsite = websiteInput.value.trim();
      const industry = industryInput.value.trim();
      const context = estimatorContextInput.value.trim();

      if (!name || !whatsapp || !rawWebsite || !industry) {
        formError.textContent = 'Please complete all required fields (Name, WhatsApp Number, Website URL, and Industry).';
        formError.classList.remove('hidden');
        return;
      }

      let normalizedWebsite = '';
      try {
        const candidate = /^https?:\/\//i.test(rawWebsite) ? rawWebsite : `https://${rawWebsite}`;
        const parsed = new URL(candidate);
        if (!parsed.hostname.includes('.')) throw new Error('Invalid domain');
        normalizedWebsite = parsed.href;
        websiteInput.value = normalizedWebsite;
      } catch {
        formError.textContent = 'Please enter a valid business website URL (e.g., https://yourcompany.com).';
        formError.classList.remove('hidden');
        return;
      }

      const leadRecord = {
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        name,
        whatsapp,
        website: normalizedWebsite,
        industry,
        estimatorSnapshot: context || 'Direct audit request',
        status: 'New Audit',
        isSample: false,
      };

      saveLeadToStorage(leadRecord);

      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-75', 'cursor-wait');
      }

      const encodedPayload = new URLSearchParams(new FormData(auditForm)).toString();
      const isLocalPreview = ['localhost', '127.0.0.1', ''].includes(window.location.hostname) || window.location.protocol === 'file:';

      if (!isLocalPreview) {
        try {
          await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: encodedPayload,
          });
        } catch {
          // Graceful fallback if network/Netlify endpoint is unreachable
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-75', 'cursor-wait');
        submitBtn.innerHTML = originalBtnHtml;
      }

      const contextNote = context ? ` Attached leak profile: ${context}.` : '';
      successDetails.textContent = `Thank you, ${name}. Your AI visibility and conversion audit for ${normalizedWebsite} (${industry}) is queued for WhatsApp delivery to ${whatsapp} within 48 hours.${contextNote}`;

      auditForm.classList.add('hidden');
      prefillBanner.classList.add('hidden');
      formSuccess.classList.remove('hidden');
    });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      auditForm.reset();
      estimatorContextInput.value = '';
      formSuccess.classList.add('hidden');
      auditForm.classList.remove('hidden');
    });
  }

  // Initial render
  renderEstimator();
});
