// CNU Solutions — Founder Command Center (admin.js)

document.addEventListener('DOMContentLoaded', () => {
  const WORKSPACE_PIN = '2026';
  const SESSION_KEY = 'cnu_admin_unlocked';
  const LEADS_KEY = 'cnu_agency_leads';
  const LEADS_SEEDED_KEY = 'cnu_agency_leads_seeded';
  const DEMOS_KEY = 'cnu_client_demos';

  const SAMPLE_LEADS = [
    {
      id: 'sample_lead_1',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      name: 'Dr. Kavya Nair',
      whatsapp: '+91 98450 22119',
      website: 'https://auradentalstudio.in',
      industry: 'Healthcare / Dental / Clinics',
      estimatorSnapshot: '6,500 monthly visitors · ACV ₹45,000 · Not Listed · Est. Leak ₹9,36,000/mo',
      status: 'New Audit',
      isSample: true,
    },
    {
      id: 'sample_lead_2',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
      name: 'Marcus Vance',
      whatsapp: '+1 415 890 3412',
      website: 'https://northstarcloudops.com',
      industry: 'B2B SaaS & Tech',
      estimatorSnapshot: '12,000 monthly visitors · ACV $4,500 · Google Only · Est. Leak $124,200/mo',
      status: 'Demo Sent',
      isSample: true,
    },
    {
      id: 'sample_lead_3',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 74).toISOString(),
      name: 'Siddharth Rao',
      whatsapp: '+91 99001 77432',
      website: 'https://solariscommercial.in',
      industry: 'Home Services & Solar',
      estimatorSnapshot: '4,000 monthly visitors · ACV ₹1,20,000 · Not Listed · Est. Leak ₹15,36,000/mo',
      status: 'Call Booked',
      isSample: true,
    },
  ];

  const SAMPLE_DEMOS = [
    {
      id: 'demo_1',
      folder: 'client-demos/aura-dental',
      url: 'https://auradental-demo.netlify.app',
      llmsTxt: true,
      jsonLd: true,
      calculator: true,
      lastCheck: '2026-11-28',
    },
    {
      id: 'demo_2',
      folder: 'client-demos/solaris-commercial',
      url: 'https://solaris-roi-demo.netlify.app',
      llmsTxt: true,
      jsonLd: true,
      calculator: false,
      lastCheck: '2026-11-29',
    },
  ];

  const OUTREACH_TEMPLATES = [
    {
      id: 'tpl_1',
      title: '01 / AI Visibility Audit Drop',
      body: 'Hi {{Name}}, I ran a quick AI-search & conversion diagnostic on {{Website}}. Right now ChatGPT and Gemini miss your core offer because /llms.txt and Service JSON-LD are missing. I put together a 1-page teardown + quick-win plan—want me to send the link here?',
    },
    {
      id: 'tpl_2',
      title: '02 / Interactive Calculator Demo Pitch',
      body: 'Hey {{Name}}, instead of sending prospects to a static Contact Us page on {{Website}}, I built a working 60-second ROI/Cost Calculator preview tailored to your pricing model. It captures name + WhatsApp right before showing the breakdown. Want to preview the live demo link?',
    },
    {
      id: 'tpl_3',
      title: '03 / 72-Hour Follow-Up Nudge',
      body: 'Hi {{Name}}, circling back on the AI visibility teardown for {{Website}}. Happy to walk through the 3 schema + funnel fixes in a 12-minute call this week—does Thursday afternoon work, or should I close the file for now?',
    },
  ];

  let adminCurrency = 'INR';
  let statusFilter = 'All';
  let searchQuery = '';

  // Storage helpers
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures
    }
  }

  function initSeedData() {
    if (!localStorage.getItem(LEADS_SEEDED_KEY)) {
      const existing = readJson(LEADS_KEY, []);
      const existingIds = new Set(existing.map((l) => l.id));
      const merged = [...existing];
      SAMPLE_LEADS.forEach((sample) => {
        if (!existingIds.has(sample.id)) merged.push(sample);
      });
      writeJson(LEADS_KEY, merged);
      localStorage.setItem(LEADS_SEEDED_KEY, '1');
    }

    if (!localStorage.getItem(DEMOS_KEY)) {
      writeJson(DEMOS_KEY, SAMPLE_DEMOS);
    }
  }

  // Escape HTML safely for table rendering
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatShortDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  }

  function buildWhatsAppUrl(lead) {
    const digits = String(lead.whatsapp || '').replace(/\D/g, '');
    const msg = `Hi ${lead.name}, I reviewed ${lead.website} for AI search visibility (llms.txt + JSON-LD) and conversion leaks. Want me to share your 1-page CNU Solutions audit summary?`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  }

  // PIN Gate logic
  const pinGate = document.getElementById('pin-gate');
  const dashboardShell = document.getElementById('dashboard-shell');
  const pinForm = document.getElementById('pin-form');
  const pinInput = document.getElementById('pin-input');
  const pinError = document.getElementById('pin-error');
  const lockBtn = document.getElementById('lock-btn');

  function unlockDashboard() {
    initSeedData();
    pinGate.classList.add('hidden');
    dashboardShell.classList.remove('hidden');
    renderAll();
  }

  function lockDashboard() {
    sessionStorage.removeItem(SESSION_KEY);
    pinInput.value = '';
    pinError.classList.add('hidden');
    dashboardShell.classList.add('hidden');
    pinGate.classList.remove('hidden');
    pinInput.focus();
  }

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockDashboard();
  } else {
    setTimeout(() => pinInput && pinInput.focus(), 50);
  }

  if (pinForm) {
    pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (pinInput.value.trim() === WORKSPACE_PIN) {
        sessionStorage.setItem(SESSION_KEY, '1');
        pinError.classList.add('hidden');
        unlockDashboard();
      } else {
        pinError.classList.remove('hidden');
        pinInput.select();
      }
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener('click', lockDashboard);
  }

  // Currency toggle
  const adminCurrencyBtns = document.querySelectorAll('.admin-currency-btn');
  adminCurrencyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      adminCurrency = btn.dataset.adminCurrency;
      adminCurrencyBtns.forEach((b) => {
        const active = b.dataset.adminCurrency === adminCurrency;
        b.classList.toggle('bg-ink', active);
        b.classList.toggle('text-paper', active);
        b.classList.toggle('text-ink/70', !active);
      });
      renderKpis();
    });
  });

  // KPI calculation
  function renderKpis() {
    const leads = readJson(LEADS_KEY, []);
    const demos = readJson(DEMOS_KEY, []);

    const newCount = leads.filter((l) => l.status === 'New Audit').length;
    const openPipelineCount = leads.filter((l) => l.status !== 'Closed Won').length;
    const wonCount = leads.filter((l) => l.status === 'Closed Won').length;
    const readyDemosCount = demos.filter((d) => d.llmsTxt && d.jsonLd && d.calculator).length;

    // Conservative agency deal value per active pipeline item
    const dealValueInr = 125000;
    const dealValueUsd = 2500;
    const pipelineValue = openPipelineCount * (adminCurrency === 'INR' ? dealValueInr : dealValueUsd);
    const formattedPipeline = adminCurrency === 'INR'
      ? `₹${pipelineValue.toLocaleString('en-IN')}`
      : `$${pipelineValue.toLocaleString('en-US')}`;

    document.getElementById('kpi-total-leads').textContent = String(leads.length);
    document.getElementById('kpi-new-leads').textContent = `${newCount} awaiting review`;
    document.getElementById('kpi-active-demos').textContent = String(demos.length);
    document.getElementById('kpi-demos-ready').textContent = `${readyDemosCount} fully deployed`;
    document.getElementById('kpi-pipeline-value').textContent = formattedPipeline;
    document.getElementById('kpi-retainers').textContent = String(wonCount);
  }

  // Status badge style helper
  function getStatusSelectClasses(status) {
    if (status === 'Closed Won') return 'bg-ink text-paper border-ink';
    if (status === 'Call Booked') return 'bg-wine text-paper border-wine';
    if (status === 'Demo Sent') return 'bg-plum text-paper border-plum';
    return 'bg-mist text-ink border-mist';
  }

  // Leads Table render
  function renderLeadsTable() {
    const tbody = document.getElementById('leads-table-body');
    const emptyState = document.getElementById('leads-empty-state');
    const leads = readJson(LEADS_KEY, []);

    const filtered = leads.filter((lead) => {
      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery = !q ||
        (lead.name || '').toLowerCase().includes(q) ||
        (lead.website || '').toLowerCase().includes(q) ||
        (lead.industry || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    const statuses = ['New Audit', 'Demo Sent', 'Call Booked', 'Closed Won'];

    filtered.forEach((lead) => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-mist/25 transition-colors align-top';

      const sampleBadge = lead.isSample
        ? '<span class="ml-1.5 font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-mist text-ink/60">Sample</span>'
        : '';

      const optionsHtml = statuses
        .map((st) => `<option value="${st}" ${lead.status === st ? 'selected' : ''}>${st}</option>`)
        .join('');

      tr.innerHTML = `
        <td class="py-3.5 px-4 font-mono text-xs text-ink/65 whitespace-nowrap">${escapeHtml(formatShortDate(lead.createdAt))}</td>
        <td class="py-3.5 px-4 font-semibold text-ink whitespace-nowrap">${escapeHtml(lead.name)}${sampleBadge}</td>
        <td class="py-3.5 px-4 text-xs font-mono">
          <a href="${escapeHtml(lead.website)}" target="_blank" rel="noopener noreferrer" class="text-wine hover:text-plum underline underline-offset-4">${escapeHtml(lead.website)}</a>
        </td>
        <td class="py-3.5 px-4 text-xs text-ink/80">${escapeHtml(lead.industry)}</td>
        <td class="py-3.5 px-4 whitespace-nowrap">
          <div class="text-xs font-mono text-ink/80">${escapeHtml(lead.whatsapp)}</div>
          <a href="${buildWhatsAppUrl(lead)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 mt-1 rounded-full bg-plum/10 text-plum hover:bg-plum hover:text-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors">
            Quick Pitch ↗
          </a>
        </td>
        <td class="py-3.5 px-4 text-xs text-ink/70 max-w-xs">${escapeHtml(lead.estimatorSnapshot || 'Direct audit request')}</td>
        <td class="py-3.5 px-4 whitespace-nowrap">
          <select data-lead-id="${escapeHtml(lead.id)}" class="lead-status-select whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] font-semibold focus:outline-none cursor-pointer ${getStatusSelectClasses(lead.status)}">
            ${optionsHtml}
          </select>
        </td>
        <td class="py-3.5 px-2 text-right">
          <button type="button" data-delete-lead="${escapeHtml(lead.id)}" class="text-xs font-mono text-ink/45 hover:text-wine px-2 py-1" title="Delete lead">✕</button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    // Attach status change handlers
    tbody.querySelectorAll('.lead-status-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const id = e.target.dataset.leadId;
        const nextStatus = e.target.value;
        const current = readJson(LEADS_KEY, []);
        const updated = current.map((item) => (item.id === id ? { ...item, status: nextStatus } : item));
        writeJson(LEADS_KEY, updated);
        renderAll();
      });
    });

    // Attach delete handlers
    tbody.querySelectorAll('[data-delete-lead]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteLead;
        const current = readJson(LEADS_KEY, []);
        writeJson(LEADS_KEY, current.filter((item) => item.id !== id));
        renderAll();
      });
    });
  }

  // Filters & Search
  const filterButtons = document.querySelectorAll('.status-filter-btn');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.statusFilter;
      filterButtons.forEach((b) => {
        const active = b.dataset.statusFilter === statusFilter;
        b.classList.toggle('bg-ink', active);
        b.classList.toggle('text-paper', active);
        b.classList.toggle('bg-mist/60', !active);
        b.classList.toggle('text-ink/80', !active);
      });
      renderLeadsTable();
    });
  });

  const searchInput = document.getElementById('lead-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderLeadsTable();
    });
  }

  // Clear Sample Data
  const clearSamplesBtn = document.getElementById('clear-samples-btn');
  if (clearSamplesBtn) {
    clearSamplesBtn.addEventListener('click', () => {
      const current = readJson(LEADS_KEY, []);
      writeJson(LEADS_KEY, current.filter((item) => !item.isSample));
      renderAll();
    });
  }

  // Export CSV
  const exportCsvBtn = document.getElementById('export-csv-btn');
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      const leads = readJson(LEADS_KEY, []);
      const headers = ['ID', 'CreatedAt', 'Name', 'Website', 'Industry', 'WhatsApp', 'EstimatorSnapshot', 'Status'];
      const escapeCsv = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
      const rows = [
        headers.join(','),
        ...leads.map((l) => [l.id, l.createdAt, l.name, l.website, l.industry, l.whatsapp, l.estimatorSnapshot, l.status].map(escapeCsv).join(',')),
      ];

      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cnu-audit-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // Add Manual Lead Modal
  const addLeadModal = document.getElementById('add-lead-modal');
  const openAddLeadBtn = document.getElementById('open-add-lead-btn');
  const closeAddLeadModal = document.getElementById('close-add-lead-modal');
  const cancelAddLead = document.getElementById('cancel-add-lead');
  const manualLeadForm = document.getElementById('manual-lead-form');

  function toggleAddLeadModal(show) {
    addLeadModal.classList.toggle('hidden', !show);
  }

  openAddLeadBtn?.addEventListener('click', () => toggleAddLeadModal(true));
  closeAddLeadModal?.addEventListener('click', () => toggleAddLeadModal(false));
  cancelAddLead?.addEventListener('click', () => toggleAddLeadModal(false));

  manualLeadForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('m-name').value.trim();
    const whatsapp = document.getElementById('m-whatsapp').value.trim();
    const rawSite = document.getElementById('m-website').value.trim();
    const industry = document.getElementById('m-industry').value.trim();
    const note = document.getElementById('m-note').value.trim();

    if (!name || !whatsapp || !rawSite || !industry) return;
    const website = /^https?:\/\//i.test(rawSite) ? rawSite : `https://${rawSite}`;

    const leads = readJson(LEADS_KEY, []);
    leads.unshift({
      id: `lead_${Date.now()}`,
      createdAt: new Date().toISOString(),
      name,
      whatsapp,
      website,
      industry,
      estimatorSnapshot: note || 'Manual entry',
      status: 'New Audit',
      isSample: false,
    });
    writeJson(LEADS_KEY, leads);
    manualLeadForm.reset();
    toggleAddLeadModal(false);
    renderAll();
  });

  // Import / Sync JSON Modal
  const syncModal = document.getElementById('sync-json-modal');
  const openSyncBtn = document.getElementById('open-sync-json-btn');
  const closeSyncBtn = document.getElementById('close-sync-modal');
  const syncTextarea = document.getElementById('sync-json-textarea');
  const syncMsg = document.getElementById('sync-json-msg');
  const downloadJsonBtn = document.getElementById('download-json-btn');
  const mergeJsonBtn = document.getElementById('merge-json-btn');
  const replaceJsonBtn = document.getElementById('replace-json-btn');

  openSyncBtn?.addEventListener('click', () => {
    syncTextarea.value = JSON.stringify(readJson(LEADS_KEY, []), null, 2);
    syncMsg.classList.add('hidden');
    syncModal.classList.remove('hidden');
  });

  closeSyncBtn?.addEventListener('click', () => syncModal.classList.add('hidden'));

  downloadJsonBtn?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(readJson(LEADS_KEY, []), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cnu-agency-leads-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  function applyJsonImport(mode) {
    try {
      const parsed = JSON.parse(syncTextarea.value);
      if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of leads');
      if (mode === 'replace') {
        writeJson(LEADS_KEY, parsed);
      } else {
        const existing = readJson(LEADS_KEY, []);
        const map = new Map(existing.map((item) => [item.id, item]));
        parsed.forEach((item) => {
          if (item && item.name) {
            const id = item.id || `lead_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
            map.set(id, { ...item, id });
          }
        });
        writeJson(LEADS_KEY, Array.from(map.values()));
      }
      syncMsg.textContent = `Synced (${mode}) successfully.`;
      syncMsg.classList.remove('hidden');
      renderAll();
    } catch (err) {
      syncMsg.textContent = `Invalid JSON: ${err.message}`;
      syncMsg.classList.remove('hidden');
    }
  }

  mergeJsonBtn?.addEventListener('click', () => applyJsonImport('merge'));
  replaceJsonBtn?.addEventListener('click', () => applyJsonImport('replace'));

  // Client Demos & Watchdog Tracker
  const toggleAddDemoBtn = document.getElementById('toggle-add-demo-btn');
  const addDemoForm = document.getElementById('add-demo-form');
  const cancelDemoBtn = document.getElementById('cancel-demo-btn');

  toggleAddDemoBtn?.addEventListener('click', () => addDemoForm.classList.toggle('hidden'));
  cancelDemoBtn?.addEventListener('click', () => addDemoForm.classList.add('hidden'));

  addDemoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const folder = document.getElementById('demo-slug-input').value.trim();
    const rawUrl = document.getElementById('demo-url-input').value.trim();
    if (!folder || !rawUrl) return;
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const demos = readJson(DEMOS_KEY, []);
    demos.unshift({
      id: `demo_${Date.now()}`,
      folder,
      url,
      llmsTxt: false,
      jsonLd: false,
      calculator: false,
      lastCheck: new Date().toISOString().slice(0, 10),
    });
    writeJson(DEMOS_KEY, demos);
    addDemoForm.reset();
    addDemoForm.classList.add('hidden');
    renderAll();
  });

  function renderDemosList() {
    const container = document.getElementById('demos-list');
    const demos = readJson(DEMOS_KEY, []);
    container.innerHTML = '';

    demos.forEach((demo) => {
      const card = document.createElement('div');
      card.className = 'rounded-2xl border border-mist bg-mist/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4';

      const pill = (key, label, active) => `
        <button type="button" data-demo-toggle="${escapeHtml(demo.id)}:${key}" class="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold border transition-colors ${active ? 'bg-plum text-paper border-plum' : 'bg-paper text-ink/60 border-mist hover:border-wine'}">
          ${active ? '✓ ' : ''}${label}
        </button>
      `;

      card.innerHTML = `
        <div class="min-w-0">
          <div class="font-mono text-xs font-bold text-ink truncate">${escapeHtml(demo.folder)}</div>
          <a href="${escapeHtml(demo.url)}" target="_blank" rel="noopener noreferrer" class="font-mono text-[11px] text-wine hover:text-plum underline underline-offset-4 truncate block mt-0.5">${escapeHtml(demo.url)}</a>
          <div class="font-mono text-[10px] text-ink/50 mt-1">Watchdog checked: ${escapeHtml(demo.lastCheck || 'Pending')}</div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
          ${pill('llmsTxt', 'llms.txt', demo.llmsTxt)}
          ${pill('jsonLd', 'JSON-LD', demo.jsonLd)}
          ${pill('calculator', 'Calculator', demo.calculator)}
          <button type="button" data-delete-demo="${escapeHtml(demo.id)}" class="ml-1 text-xs font-mono text-ink/40 hover:text-wine px-1.5 py-1" title="Remove demo">✕</button>
        </div>
      `;
      container.appendChild(card);
    });

    container.querySelectorAll('[data-demo-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [demoId, field] = btn.dataset.demoToggle.split(':');
        const demosList = readJson(DEMOS_KEY, []);
        const updated = demosList.map((d) => (d.id === demoId ? { ...d, [field]: !d[field], lastCheck: new Date().toISOString().slice(0, 10) } : d));
        writeJson(DEMOS_KEY, updated);
        renderAll();
      });
    });

    container.querySelectorAll('[data-delete-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const demoId = btn.dataset.deleteDemo;
        const demosList = readJson(DEMOS_KEY, []);
        writeJson(DEMOS_KEY, demosList.filter((d) => d.id !== demoId));
        renderAll();
      });
    });
  }

  // Outreach Templates render
  function renderTemplates() {
    const container = document.getElementById('templates-list');
    container.innerHTML = '';

    OUTREACH_TEMPLATES.forEach((tpl) => {
      const box = document.createElement('div');
      box.className = 'rounded-2xl bg-plum/30 border border-mist/15 p-4 space-y-2.5';
      box.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-semibold text-paper">${escapeHtml(tpl.title)}</span>
          <button type="button" data-copy-tpl="${escapeHtml(tpl.id)}" class="rounded-full bg-paper text-ink px-3 py-1 font-mono text-[10px] font-bold hover:bg-mist transition-colors">
            Copy Template
          </button>
        </div>
        <p class="text-xs text-mist/80 leading-relaxed">${escapeHtml(tpl.body)}</p>
      `;
      container.appendChild(box);
    });

    container.querySelectorAll('[data-copy-tpl]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tpl = OUTREACH_TEMPLATES.find((t) => t.id === btn.dataset.copyTpl);
        if (!tpl) return;
        try {
          await navigator.clipboard.writeText(tpl.body);
          btn.textContent = 'Copied ✓';
          setTimeout(() => {
            btn.textContent = 'Copy Template';
          }, 1800);
        } catch {
          btn.textContent = 'Copy Failed';
        }
      });
    });
  }

  function renderAll() {
    renderKpis();
    renderLeadsTable();
    renderDemosList();
    renderTemplates();
  }
});
