/* trem-temas.js — temas sazonais controlados por JSON (allowlist).
   A IA não edita HTML/CSS; gera apenas um JSON com tokens permitidos.
   O gestor aprova antes de aplicar; qualquer tema pode ser desfeito.
   Incluir nas páginas: <script src="trem-temas.js"></script>
*/
(function () {
  'use strict';

  // Allowlist: apenas estas chaves são aceitas. Nenhum seletor/HTML pode ser injetado.
  const ALLOWED = [
    'brand', 'brandSoft', 'accent', 'accentSoft',
    'bg', 'surface', 'card', 'line', 'text', 'muted',
    'heroFrom', 'heroTo', 'badgeBg', 'badgeText',
    'banner', 'bannerText', 'badgeLabel'
  ];

  const DEFAULT_THEME = {
    name: 'padrao',
    brand: '#00C853', brandSoft: '#E6F9EE',
    accent: '#FF2E63', accentSoft: '#FFF0F4',
    bg: '#FFFFFF', surface: '#F7F7F7', card: '#FFFFFF', line: '#E8E8E8',
    text: '#111111', muted: '#6E6E6E',
    heroFrom: '#00C853', heroTo: '#FF2E63',
    badgeBg: '#FFFFFF', badgeText: '#007A33',
    banner: '#00C853', bannerText: '#FFFFFF', badgeLabel: null
  };

  const VAR_MAP = {
    brand: '--brand', brandSoft: '--brand-soft',
    accent: '--accent', accentSoft: '--accent-soft',
    bg: '--bg', surface: '--surface', card: '--card', line: '--line',
    text: '--text', muted: '--muted',
    heroFrom: '--hero-from', heroTo: '--hero-to',
    badgeBg: '--badge-bg', badgeText: '--badge-text',
    banner: '--banner-bg', bannerText: '--banner-text'
  };

  // Temas pré-definidos para datas comemorativas brasileiras + Halloween.
  // A IA pode gerar variações; estes servem de fallback e sugestão.
  const PRESETS = {
    natal: {
      name: 'Natal', label: 'Natal',
      brand: '#C41E3A', brandSoft: 'rgba(196,30,58,.12)',
      accent: '#165B33', accentSoft: 'rgba(22,91,51,.12)',
      heroFrom: '#C41E3A', heroTo: '#165B33',
      badgeBg: '#FDE68A', badgeText: '#7F1D1D',
      badgeLabel: 'Feliz Natal', banner: '#C41E3A', bannerText: '#FFFFFF'
    },
    anonovo: {
      name: 'Ano Novo', label: 'Ano Novo',
      brand: '#7C3AED', brandSoft: 'rgba(124,58,237,.12)',
      accent: '#F59E0B', accentSoft: 'rgba(245,158,11,.12)',
      heroFrom: '#7C3AED', heroTo: '#F59E0B',
      badgeBg: '#FEF3C7', badgeText: '#7C2D12',
      badgeLabel: 'Feliz Ano Novo', banner: '#7C3AED', bannerText: '#FFFFFF'
    },
    carnaval: {
      name: 'Carnaval', label: 'Carnaval',
      brand: '#EC4899', brandSoft: 'rgba(236,72,153,.12)',
      accent: '#F59E0B', accentSoft: 'rgba(245,158,11,.12)',
      heroFrom: '#EC4899', heroTo: '#F59E0B',
      badgeBg: '#FDE68A', badgeText: '#9D174D',
      badgeLabel: 'Viva o Carnaval', banner: '#EC4899', bannerText: '#FFFFFF'
    },
    pascoa: {
      name: 'Páscoa', label: 'Páscoa',
      brand: '#8B5CF6', brandSoft: 'rgba(139,92,246,.12)',
      accent: '#F472B6', accentSoft: 'rgba(244,114,182,.12)',
      heroFrom: '#8B5CF6', heroTo: '#F472B6',
      badgeBg: '#FCE7F3', badgeText: '#6D28D9',
      badgeLabel: 'Feliz Páscoa', banner: '#8B5CF6', bannerText: '#FFFFFF'
    },
    saojoao: {
      name: 'São João', label: 'São João',
      brand: '#EA580C', brandSoft: 'rgba(234,88,12,.12)',
      accent: '#0EA5E9', accentSoft: 'rgba(14,165,233,.12)',
      heroFrom: '#EA580C', heroTo: '#0EA5E9',
      badgeBg: '#FEF3C7', badgeText: '#7C2D12',
      badgeLabel: 'São João', banner: '#EA580C', bannerText: '#FFFFFF'
    },
    independencia: {
      name: 'Independência', label: '7 de Setembro',
      brand: '#16A34A', brandSoft: 'rgba(22,163,74,.12)',
      accent: '#DC2626', accentSoft: 'rgba(220,38,38,.12)',
      heroFrom: '#16A34A', heroTo: '#DC2626',
      badgeBg: '#FEF9C3', badgeText: '#14532D',
      badgeLabel: '7 de Setembro', banner: '#16A34A', bannerText: '#FFFFFF'
    },
    diasdascriancas: {
      name: 'Dia das Crianças', label: 'Dia das Crianças',
      brand: '#F97316', brandSoft: 'rgba(249,115,22,.12)',
      accent: '#06B6D4', accentSoft: 'rgba(6,182,212,.12)',
      heroFrom: '#F97316', heroTo: '#06B6D4',
      badgeBg: '#CFFAFE', badgeText: '#155E75',
      badgeLabel: 'Dia das Crianças', banner: '#F97316', bannerText: '#FFFFFF'
    },
    finados: {
      name: 'Finados', label: 'Finados',
      brand: '#6B7280', brandSoft: 'rgba(107,114,128,.12)',
      accent: '#9CA3AF', accentSoft: 'rgba(156,163,175,.12)',
      heroFrom: '#6B7280', heroTo: '#9CA3AF',
      badgeBg: '#F3F4F6', badgeText: '#374151',
      badgeLabel: 'Finados', banner: '#6B7280', bannerText: '#FFFFFF'
    },
    natalreis: {
      name: 'Reis Magos', label: 'Dia de Reis',
      brand: '#D97706', brandSoft: 'rgba(217,119,6,.12)',
      accent: '#7C3AED', accentSoft: 'rgba(124,58,237,.12)',
      heroFrom: '#D97706', heroTo: '#7C3AED',
      badgeBg: '#FEF3C7', badgeText: '#78350F',
      badgeLabel: 'Dia de Reis', banner: '#D97706', bannerText: '#FFFFFF'
    },
    halloween: {
      name: 'Halloween', label: 'Halloween',
      brand: '#7C3AED', brandSoft: 'rgba(124,58,237,.12)',
      accent: '#F97316', accentSoft: 'rgba(249,115,22,.12)',
      heroFrom: '#7C3AED', heroTo: '#F97316',
      badgeBg: '#FED7AA', badgeText: '#4C1D95',
      badgeLabel: 'Halloween', banner: '#1F1F1F', bannerText: '#F97316'
    },
    blackfriday: {
      name: 'Black Friday', label: 'Black Friday',
      brand: '#111827', brandSoft: 'rgba(17,24,39,.12)',
      accent: '#F59E0B', accentSoft: 'rgba(245,158,11,.12)',
      heroFrom: '#111827', heroTo: '#F59E0B',
      badgeBg: '#FDE68A', badgeText: '#111827',
      badgeLabel: 'Black Friday', banner: '#111827', bannerText: '#F59E0B'
    },
    padrao: DEFAULT_THEME
  };

  // Commemorative dates (BR + Halloween). Format: MM-DD.
  const DATES = [
    { date: '01-01', key: 'anonovo', label: 'Ano Novo' },
    { date: '01-06', key: 'natalreis', label: 'Dia de Reis' },
    { date: '02-02', key: null, label: 'Candlemas (Yemanjá)' },
    { date: '02-14', key: null, label: 'Dia dos Namorados (BR: 12/06)' },
    { date: '03-08', key: null, label: 'Dia da Mulher' },
    { date: '04-21', key: 'independencia', label: 'Tiradentes' },
    { date: '05-01', key: null, label: 'Dia do Trabalho' },
    { date: '05-12', key: null, label: 'Dia das Mães (2º dom. de maio)' },
    { date: '06-12', key: null, label: 'Dia dos Namorados' },
    { date: '06-24', key: 'saojoao', label: 'São João' },
    { date: '07-09', key: null, label: 'Revolução Constitucionalista (SP)' },
    { date: '08-11', key: null, label: 'Dia do Estudante' },
    { date: '09-07', key: 'independencia', label: 'Independência do Brasil' },
    { date: '10-12', key: 'diasdascriancas', label: 'Dia das Crianças / Nossa Senhora' },
    { date: '10-31', key: 'halloween', label: 'Halloween' },
    { date: '11-02', key: 'finados', label: 'Finados' },
    { date: '11-15', key: null, label: 'Proclamação da República' },
    { date: '11-20', key: null, label: 'Consciência Negra' },
    { date: '11-29', key: 'blackfriday', label: 'Black Friday (última sex. de nov.)' },
    { date: '12-25', key: 'natal', label: 'Natal' }
  ];

  function sanitize(theme) {
    const out = { name: theme && theme.name ? String(theme.name).slice(0, 40) : 'personalizado' };
    for (const k of ALLOWED) {
      if (theme && theme[k] !== undefined && theme[k] !== null) {
        out[k] = String(theme[k]).slice(0, 120);
      }
    }
    return out;
  }

  function apply(theme, opts) {
    opts = opts || {};
    const t = sanitize(theme || {});
    const root = document.documentElement;
    const aliases = { brand: ['--brand'], brandSoft: ['--brand-soft'], accent: ['--accent','--brand-text'], accentSoft: ['--accent-soft'], bg: ['--bg'], surface: ['--surface'], card: ['--card'], line: ['--line'], text: ['--ink'], muted: ['--muted'], heroFrom: ['--hero-from'], heroTo: ['--hero-to'], badgeBg: ['--badge-bg'], badgeText: ['--badge-text'], banner: ['--banner-bg'], bannerText: ['--banner-text'] };
    for (const k in aliases) {
      if (!Object.prototype.hasOwnProperty.call(theme || {}, k)) continue;
      aliases[k].forEach(function (v) { root.style.setProperty(v, t[k]); });
    }
    root.setAttribute('data-tema-ativo', t.name);
    if (opts.persist !== false) {
      try { localStorage.setItem('trem-tema-ativo', JSON.stringify(t)); } catch (_) {}
    }
    return t;
  }

  async function restore() {
    try {
      if (window.api && api.on()) {
        let globalTheme = null, shopTheme = null;
        const globalRes = await api.ir('/api/tema-ativo?escopo=global', { semToken: true });
        if (globalRes && globalRes.tema) globalTheme = globalRes.tema;
        if (/loja\.html/.test(location.pathname) && api.temToken()) {
          try {
            const d = await api.ir('/api/comerciante/loja');
            const id = Number(d.loja && d.loja.id) || 0;
            if (id) {
              const sr = await api.ir('/api/tema-ativo?escopo=loja&alvo_id=' + encodeURIComponent(id));
              if (sr && sr.tema) shopTheme = sr.tema;
            }
          } catch (_) {}
        }
        if (globalTheme || shopTheme) {
          const merged = Object.assign({}, globalTheme && globalTheme.config || {}, shopTheme && shopTheme.config || {});
          return apply(Object.assign(merged, { name: (shopTheme || globalTheme).nome }), { persist: false });
        }
      }
    } catch (_) {}
    return null;
  }

  function undo() {
    try { localStorage.removeItem('trem-tema-ativo'); } catch (_) {}
    const root = document.documentElement;
    const aliases = ['--brand','--brand-soft','--brand-text','--accent','--accent-soft','--bg','--surface','--card','--line','--ink','--muted','--hero-from','--hero-to','--badge-bg','--badge-text','--banner-bg','--banner-text'];
    for (const k in VAR_MAP) root.style.removeProperty(VAR_MAP[k]);
    aliases.forEach(function (k) { root.style.removeProperty(k); });
    root.removeAttribute('data-tema-ativo');
    const b = document.getElementById('tema-badge');
    if (b) b.classList.add('hidden');
    return DEFAULT_THEME;
  }

  function preset(key) {
    if (!PRESETS[key]) return null;
    return apply(PRESETS[key]);
  }

  function listPresets() {
    return Object.keys(PRESETS).map(k => ({ key: k, label: PRESETS[k].label || k }));
  }

  function suggestForDate(dateStr) {
    // dateStr YYYY-MM-DD
    const mmdd = String(dateStr || '').slice(5, 10);
    const hit = DATES.find(d => d.date === mmdd && d.key);
    return hit ? hit.key : null;
  }

  function upcomingDates(n) {
    n = n || 8;
    const now = new Date();
    const out = [];
    for (const d of DATES) {
      const [mm, dd] = d.date.split('-');
      let y = now.getFullYear();
      let dt = new Date(y, Number(mm) - 1, Number(dd));
      if (dt < now) dt = new Date(y + 1, Number(mm) - 1, Number(dd));
      out.push({ date: dt.toISOString().slice(0, 10), label: d.label, key: d.key });
    }
    out.sort((a, b) => a.date.localeCompare(b.date));
    return out.slice(0, n);
  }

  // Preview without persisting: applies temporarily and returns undo handle.
  function preview(theme) {
    const previous = {};
    const aliases = ['--brand','--brand-soft','--brand-text','--accent','--accent-soft','--bg','--surface','--card','--line','--ink','--muted','--hero-from','--hero-to','--badge-bg','--badge-text','--banner-bg','--banner-text'];
    for (const k in VAR_MAP) previous[VAR_MAP[k]] = document.documentElement.style.getPropertyValue(VAR_MAP[k]);
    aliases.forEach(function (k) { previous[k] = document.documentElement.style.getPropertyValue(k); });
    const priorName = document.documentElement.getAttribute('data-tema-ativo');
    const applied = apply(theme, { persist: false });
    return {
      commit: function () { apply(applied); },
      cancel: function () {
        const root = document.documentElement;
        Object.keys(previous).forEach(function (k) { if (previous[k]) root.style.setProperty(k, previous[k]); else root.style.removeProperty(k); });
        if (priorName) root.setAttribute('data-tema-ativo', priorName);
        else root.removeAttribute('data-tema-ativo');
      }
    };
  }

  window.TremTemas = {
    ALLOWED, DEFAULT_THEME, PRESETS, DATES,
    sanitize, apply, restore, undo, preset, listPresets,
    suggestForDate, upcomingDates, preview
  };

  window.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('temas-presets')) {
      const host = document.getElementById('temas-presets');
      host.innerHTML = listPresets().map(function (p) {
        return '<button class="btn btn-soft" onclick="temaSelecionar(\'' + p.key + '\')">' + p.label + '</button>';
      }).join('');
    }
  });
  if (/gestor\.html$/.test(location.pathname)) {
    window.addEventListener('tt:gestor-login', function () { restore(); });
  }

  // Apply approved server themes only on customer-facing screens.
  if (/index\.html$/.test(location.pathname) || /loja\.html$/.test(location.pathname)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', restore);
    else restore();
  }
})();
