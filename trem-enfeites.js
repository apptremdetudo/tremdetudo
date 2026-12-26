/* =====================================================================
   trem-enfeites.js  -  Trem de Tudo
   1) Degradê verde no topo (no lugar da tarja preta)
   2) Enfeites dos temas sazonais (desenhos próprios em SVG/CSS)
   ===================================================================== */
(function () {
  'use strict';

  /* ===== INÍCIO: Degradê do topo ===== */
  var ALTURA = 340; /* px: mude aqui para o degradê descer mais ou menos */
  var ESCURO = 'html[data-tema="dark"] body,html[data-theme="dark"] body';
  var css =
    'html body{background:linear-gradient(180deg,#00431f 0,#00763b 45%,#3f9d6a 70%,#f3f6f4 100%) top left/100% ' + ALTURA + 'px no-repeat,#f3f6f4!important;min-height:100vh}' +
    ESCURO + '{background:linear-gradient(180deg,#00753a 0,#004d26 45%,#0e120f 100%) top left/100% ' + ALTURA + 'px no-repeat,#0e120f!important}' +
    'body .app{background:transparent!important;box-shadow:none!important}' +
    /* topo sem tarja: rola junto com a página, por isso não precisa de fundo */
    'body #topbar,body #topbar.scrolled{position:relative!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    'body #topbar::before,body #topbar::after{display:none!important}' +
    'body .searchbar{background:transparent!important}' +
    'body .searchbar.te-presa{background:var(--bg)!important}' +
    'body.te-ativo #topbar{padding-top:46px!important}' +
    'body.te-ativo #topbar .brand-actions{top:44px}';
  /* ===== FIM: Degradê do topo ===== */

  /* ===== INÍCIO: CSS dos enfeites ===== */
  css +=
    '#te-enfeites{position:absolute;left:0;right:0;top:0;height:0;z-index:50;pointer-events:none}' +
    '#te-enfeites *{pointer-events:none}' +
    '#te-enfeites .ceu{position:absolute;left:0;top:0;width:100%;height:' + ALTURA + 'px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}' +
    '#te-enfeites .cai{position:absolute;top:-30px;animation:te-cai linear infinite}' +
    '#te-enfeites .sobe{position:absolute;top:' + ALTURA + 'px;animation:te-sobe linear infinite}' +
    '#te-enfeites .estouro{position:absolute;animation:te-estouro 2.6s ease-out infinite}' +
    '#te-enfeites .pendurado{position:absolute;top:0;transform-origin:top center;animation:te-balanca 3.2s ease-in-out infinite}' +
    '#te-enfeites .te-l{animation:te-pisca 1.4s ease-in-out infinite}' +
    '#te-enfeites .canto{position:fixed;left:2px;bottom:66px;display:flex;align-items:flex-end;gap:2px}' +
    '#te-enfeites .tampa{transform-box:fill-box;transform-origin:left bottom;animation:te-abre 4s ease-in-out infinite}' +
    '#te-enfeites .surpresa{transform-box:fill-box;transform-origin:center bottom;animation:te-surpresa 4s ease-in-out infinite}' +
    '#te-enfeites .pula{display:inline-block;animation:te-pula 2.4s ease-in-out infinite}' +
    '.brand-col-v6{position:relative}' +
    '.te-chapeu{position:absolute;left:-13px;top:-12px;width:44px;height:37px;transform:rotate(-24deg);pointer-events:none;z-index:3}' +
    '@keyframes te-pisca{0%,100%{opacity:1}50%{opacity:.12}}' +
    '@keyframes te-balanca{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}' +
    '@keyframes te-cai{to{transform:translate(24px,' + (ALTURA + 40) + 'px) rotate(300deg)}}' +
    '@keyframes te-sobe{to{transform:translate(-18px,-' + (ALTURA + 40) + 'px)}}' +
    '@keyframes te-estouro{0%{transform:scale(.1);opacity:0}30%{opacity:1}100%{transform:scale(1.5);opacity:0}}' +
    '@keyframes te-abre{0%,40%,100%{transform:none}52%,82%{transform:translate(-3px,-9px) rotate(-28deg)}}' +
    '@keyframes te-surpresa{0%,44%,100%{opacity:0;transform:translateY(8px) scale(.2)}60%,80%{opacity:1;transform:translateY(-8px) scale(1)}}' +
    '@keyframes te-pula{0%,70%,100%{transform:none}80%{transform:translateY(-12px) rotate(-8deg)}90%{transform:translateY(0) rotate(6deg)}}';
  var estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.appendChild(estilo);
  /* ===== FIM: CSS dos enfeites ===== */

  /* ===== INÍCIO: Regras de segurança da cena ===== */
  var EMOJI = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D|[\u{1F3FB}-\u{1F3FF}]){1,8}$/u;
  var COR = /^#[0-9a-f]{6}$/i;
  function cor(c, padrao) { return COR.test(c) ? c : padrao; }
  function cores(l, padrao) { var x = (Array.isArray(l) ? l : []).filter(function (c) { return COR.test(c); }); return x.length ? x : padrao; }
  /* ===== FIM: Regras de segurança da cena ===== */

  /* ===== INÍCIO: Desenhos ===== */
  var serie = 0;
  function svg(w, h, corpo, vb) { return '<svg width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 40 40') + '">' + corpo + '</svg>'; }
  function brilho(c) {
    var id = 'te-r' + (++serie);
    return { id: id, def: '<defs><radialGradient id="' + id + '" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient></defs>' };
  }
  function forma(nome, c, t) {
    if (EMOJI.test(nome)) return '<span style="display:block;font-size:' + Math.round(t * .85) + 'px;line-height:1.1;filter:drop-shadow(0 2px 3px #0006)">' + nome + '</span>';
    var g = brilho(c), f = 'url(#' + g.id + ')';
    var d = {
      bola: '<rect x="15" y="1" width="10" height="8" rx="2" fill="#d9b44a"/><circle cx="20" cy="24" r="15" fill="' + f + '"/><path d="M6 23q14 8 28 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>',
      ovo: '<ellipse cx="20" cy="21" rx="13" ry="18" fill="' + f + '"/><path d="M8 20l4-4 4 4 4-4 4 4 4-4 4 4" fill="none" stroke="#fff" stroke-width="2.5"/>',
      balao: '<ellipse cx="20" cy="17" rx="14" ry="17" fill="' + f + '"/><path d="M20 33l-4 6h8z" fill="' + c + '"/>',
      estrela: '<path d="M20 2l5 12 13 1-10 9 3 13-11-7-11 7 3-13L2 15l13-1z" fill="' + f + '"/>',
      coracao: '<path d="M20 36C-6 20 6 0 20 11C34 0 46 20 20 36z" fill="' + f + '"/>',
      lanterna: '<path d="M14 3h12v5H14zM14 33h12v5H14z" fill="#d9b44a"/><ellipse cx="20" cy="21" rx="16" ry="13" fill="' + f + '"/><path d="M20 8v26M11 11q-6 10 0 20M29 11q6 10 0 20" fill="none" stroke="#0004"/>',
      abobora: '<rect x="18" y="3" width="4" height="8" fill="#4d7c2f"/><ellipse cx="20" cy="24" rx="18" ry="14" fill="' + f + '"/><path d="M11 21l5-5 2 6zM22 22l2-6 5 5zM10 28l5 3 5-3 5 3 5-3-5 6H15z" fill="#2b1500"/>',
      floco: '<path d="M20 2v36M4 11l32 18M4 29l32-18M14 5l6 6 6-6M14 35l6-6 6 6" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>',
      confete: '<rect x="13" y="6" width="12" height="26" rx="2" fill="' + c + '"/>',
      flor: '<g fill="' + c + '"><circle cx="20" cy="9" r="8"/><circle cx="31" cy="18" r="8"/><circle cx="27" cy="31" r="8"/><circle cx="13" cy="31" r="8"/><circle cx="9" cy="18" r="8"/></g><circle cx="20" cy="21" r="6" fill="#ffd66b"/>',
      folha: '<path d="M4 36C4 12 18 3 36 4C37 24 26 37 4 36zM6 34L30 10" fill="' + c + '" stroke="#0003" stroke-width="2"/>',
      morcego: '<path d="M20 14l2-5 2 7c5-6 11-7 16-4-5 2-6 6-5 11-4-4-7-3-9 2-2-3-4-2-6 3-2-5-4-6-6-3-2-5-5-6-9-2 1-5 0-9-5-11 5-3 11-2 16 4l2-7z" fill="' + c + '" stroke="#a66bff"/>',
      bolha: '<circle cx="20" cy="20" r="15" fill="none" stroke="' + c + '" stroke-width="2"/><circle cx="14" cy="14" r="3" fill="#fff"/>'
    }[nome];
    return d ? svg(t, t, g.def + d) : svg(t, t, g.def + '<circle cx="20" cy="20" r="12" fill="' + f + '"/>');
  }
  var CHAPEUS = {
    noel: '<path d="M6 30C8 12 22 1 33 4c8 2 11 9 12 17-4-5-9-6-12-4l5 13z" fill="#d3132b"/><g fill="#fff"><rect x="3" y="28" width="38" height="9" rx="4.5"/><circle cx="7" cy="31" r="5"/><circle cx="18" cy="33" r="5"/><circle cx="30" cy="31" r="5.5"/><circle cx="43" cy="23" r="5"/></g>',
    bruxa: '<path d="M10 30L24 2l4 12 8 16z" fill="#2a1640"/><ellipse cx="23" cy="32" rx="23" ry="6" fill="#2a1640"/><path d="M12 26h23l2 5H10z" fill="#f57c00"/>',
    palha: '<path d="M11 28q2-20 13-20t13 20z" fill="#d9a441"/><ellipse cx="24" cy="30" rx="23" ry="6" fill="#c98f2c"/><path d="M12 24h24v5H12z" fill="#c62828"/>',
    coelho: '<g fill="#fff" stroke="#e58aa8" stroke-width="3"><ellipse cx="15" cy="18" rx="6" ry="17" transform="rotate(-12 15 18)"/><ellipse cx="32" cy="18" rx="6" ry="17" transform="rotate(12 32 18)"/></g>',
    cartola: '<path d="M12 6h24v24H12z" fill="#141414"/><path d="M12 23h24v6H12z" fill="#e0a92c"/><ellipse cx="24" cy="31" rx="20" ry="4" fill="#141414"/>'
  };
  function guirlanda(tipo, cs, luzes) {
    if (tipo === 'nenhuma') return '';
    var w = Math.max(320, document.documentElement.clientWidth), vao = w / Math.max(2, Math.round(w / 190)), h = '', por = '', n = 0;
    var passo = tipo === 'bandeirinhas' ? 24 : 4;
    var fio = 'M0 8';
    for (var k = vao; k <= w + 1; k += vao) fio += 'Q' + (k - vao / 2) + ' 48 ' + k + ' 8';
    if (tipo !== 'pinheiro') h += '<path d="' + fio + '" fill="none" stroke="' + (tipo === 'serpentina' ? cs[0] : '#8a7a5a') + '" stroke-width="' + (tipo === 'serpentina' ? 5 : 2) + '"/>';
    for (var x = 2, i = 0; x < w; x += passo, i++) {
      var t = (x % vao) / vao, y = 8 + 80 * t * (1 - t);
      if (tipo === 'pinheiro') h += '<path d="M' + x + ' ' + y + 'l' + (-9 + i % 3 * 2) + ' ' + (8 + i % 4) + 'M' + x + ' ' + y + 'l' + (6 + i % 4) + ' ' + (9 - i % 3) + 'M' + x + ' ' + y + 'l' + (i % 5 - 2) * 3 + ' -8" stroke="' + ['#1f7a3f', '#135c2e', '#2f9450'][i % 3] + '" stroke-width="2.2" stroke-linecap="round"/>';
      if (tipo === 'bandeirinhas') h += '<path d="M' + x + ' ' + y + 'h19v22l-9.5-7-9.5 7z" fill="' + cs[i % cs.length] + '"/>';
      if (tipo === 'serpentina' && i % 4 === 0) h += '<path d="M' + x + ' ' + y + 'q9 7 0 13t0 13" fill="none" stroke="' + cs[(i / 4) % cs.length] + '" stroke-width="3"/>';
      if (luzes.length && x >= n * 30 + 12) {
        var c = luzes[n % luzes.length];
        por += '<g class="te-l" style="animation-delay:-' + (n % 2) * .7 + 's"><circle cx="' + x + '" cy="' + (y + 8) + '" r="10" fill="' + c + '" opacity=".35"/><ellipse cx="' + x + '" cy="' + (y + 8) + '" rx="3.5" ry="5.5" fill="' + c + '"/></g>';
        n++;
      }
    }
    return '<svg style="position:absolute;top:0;left:0;overflow:visible" width="' + w + '" height="48">' + h + por + '</svg>';
  }
  function presente(caixa, fita, t, atraso) {
    var a = ' style="animation-delay:' + atraso + 's"';
    return '<svg width="' + t + '" height="' + (t * 1.4) + '" viewBox="0 -16 40 56" style="overflow:visible">' +
      '<g class="surpresa"' + a + '><path d="M20-10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe27a"/><circle cx="7" cy="6" r="2.5" fill="#fff"/><circle cx="34" cy="4" r="2.5" fill="#fff"/></g>' +
      '<rect x="4" y="18" width="32" height="21" rx="2" fill="' + caixa + '"/><path d="M17 18h6v21h-6z" fill="' + fita + '"/>' +
      '<g class="tampa"' + a + '><rect x="2" y="11" width="36" height="8" rx="2" fill="' + caixa + '" stroke="#0005"/><path d="M17 11h6v8h-6zM20 11C10 1 4 11 20 11C36 11 30 1 20 11" fill="' + fita + '"/></g></svg>';
  }
  /* ===== FIM: Desenhos ===== */

  /* ===== INÍCIO: Temas prontos (mesmo formato que a IA gera) ===== */
  function P(forma, cor) { return { forma: forma, cor: cor }; }
  var TEMAS = {
    natal: { guirlanda: 'pinheiro', luzes: ['#ffdc8a'], pendurados: [P('bola', '#d3132b'), P('bola', '#e0a92c')], caindo: { forma: 'floco', cores: ['#ffffff'], quantidade: 26 }, canto: 'presente', chapeu: 'noel' },
    anonovo: { guirlanda: 'fio', luzes: ['#ffd54a', '#ffffff'], pendurados: [P('estrela', '#e0a92c'), P('bola', '#c9ced6')], caindo: { forma: 'fogos', cores: ['#ffd54a', '#ff5c8a', '#5cc8ff'], quantidade: 9 }, canto: '🥂', chapeu: 'cartola' },
    carnaval: { guirlanda: 'serpentina', cores: ['#ff2d95', '#ffd400', '#00c2ff', '#8b3dff'], pendurados: [P('🎭', '#ff2d95'), P('balao', '#ffd400')], caindo: { forma: 'confete', cores: ['#ff2d95', '#ffd400', '#00c2ff', '#8b3dff', '#00d66b'], quantidade: 40 }, canto: '🥁', chapeu: 'cartola' },
    pascoa: { guirlanda: 'fio', luzes: ['#fff3b0', '#ffc1d9'], pendurados: [P('ovo', '#f27ea9'), P('ovo', '#4fb6e3')], caindo: { forma: 'flor', cores: ['#ffc1d9', '#ffffff'], quantidade: 16 }, canto: '🐰', chapeu: 'coelho' },
    saojoao: { guirlanda: 'bandeirinhas', cores: ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00'], luzes: ['#ffdc8a'], pendurados: [P('lanterna', '#e53935'), P('lanterna', '#fb8c00')], caindo: { forma: 'confete', cores: ['#fdd835', '#fb8c00', '#ffffff'], quantidade: 18 }, canto: '🔥', chapeu: 'palha' },
    independencia: { guirlanda: 'bandeirinhas', cores: ['#009739', '#fedd00'], pendurados: [P('balao', '#009739'), P('estrela', '#fedd00')], caindo: { forma: 'confete', cores: ['#fedd00', '#009739', '#ffffff'], quantidade: 26 }, canto: '🇧🇷' },
    diasdascriancas: { guirlanda: 'bandeirinhas', cores: ['#ff4d4d', '#ffc400', '#2e9bff', '#3ecf6a'], pendurados: [P('estrela', '#ffc400'), P('coracao', '#ff4d4d')], caindo: { forma: 'balao', cores: ['#ff4d4d', '#ffc400', '#2e9bff', '#3ecf6a'], quantidade: 12, sentido: 'sobe' }, canto: 'presente' },
    halloween: { guirlanda: 'fio', luzes: ['#ff8a00', '#a66bff'], pendurados: [P('abobora', '#f57c00'), P('🕷️', '#000000')], caindo: { forma: 'morcego', cores: ['#1b1026'], quantidade: 9, sentido: 'sobe' }, canto: '🎃', chapeu: 'bruxa' },
    blackfriday: { guirlanda: 'fio', luzes: ['#ffd400'], pendurados: [P('🏷️', '#ffd400'), P('estrela', '#ffd400')], caindo: { forma: '💸', quantidade: 14 }, canto: 'presente' }
  };
  var APELIDOS = [['natal', /natal|noel/], ['anonovo', /ano ?novo|reveillon|réveillon/], ['carnaval', /carnaval/], ['pascoa', /p[aá]scoa/],
    ['saojoao', /s[aã]o ?jo[aã]o|junin|julin|arrai/], ['independencia', /setembro|independ/], ['diasdascriancas', /crian[cç]a/],
    ['halloween', /halloween|bruxa/], ['blackfriday', /black ?friday/]];
  /* ===== FIM: Temas prontos ===== */

  /* ===== INÍCIO: Montagem da cena ===== */
  function montar(c) {
    var cs = cores(c.cores, ['#e53935', '#fdd835', '#1e88e5']);
    var h = '', q = c.caindo || {}, qc = cores(q.cores, ['#ffffff']), n = Math.max(0, Math.min(45, Number(q.quantidade) || 20));
    if (q.forma) {
      h += '<div class="ceu">';
      for (var i = 0; i < n; i++) {
        var x = (i * 137.5) % 97, cr = qc[i % qc.length];
        if (q.forma === 'fogos') {
          var raios = '';
          for (var a = 0; a < 12; a++) raios += '<path d="M30 30L' + (30 + 26 * Math.cos(a * Math.PI / 6)) + ' ' + (30 + 26 * Math.sin(a * Math.PI / 6)) + '" stroke="' + cr + '" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7"/>';
          h += '<div class="estouro" style="left:' + x + '%;top:' + (30 + (i * 67) % 200) + 'px;animation-delay:-' + (i * .7) % 2.6 + 's">' + svg(60, 60, raios, '0 0 60 60') + '</div>';
        } else {
          var dur = 9 + i % 7;
          h += '<div class="' + (q.sentido === 'sobe' ? 'sobe' : 'cai') + '" style="left:' + x + '%;animation-duration:' + dur + 's;animation-delay:-' + ((i * 2.3) % dur).toFixed(1) + 's">' + forma(q.forma, cr, 9 + (i % 4) * 4) + '</div>';
        }
      }
      h += '</div>';
    }
    h += guirlanda(c.guirlanda || 'fio', cs, cores(c.luzes, []));
    var itens = (Array.isArray(c.pendurados) ? c.pendurados : []).slice(0, 4);
    if (itens.length) [['50%', 34], ['61%', 16], ['73%', 6], ['86%', 10]].forEach(function (pos, i) {
      var it = itens[i % itens.length] || {};
      h += '<div class="pendurado" style="left:' + pos[0] + ';animation-delay:-' + i * .8 + 's"><div style="width:1px;height:' + pos[1] + 'px;background:#c9a54a;margin:0 auto"></div>' + forma(String(it.forma || 'bola'), cor(it.cor, '#d3132b'), 34) + '</div>';
    });
    if (c.canto === 'presente') h += '<div class="canto">' + presente('#c8102e', '#ffd76a', 46, 0) + presente('#146c38', '#ffffff', 34, -2) + '</div>';
    else if (c.canto) h += '<div class="canto"><span class="pula">' + forma(String(c.canto), '#d3132b', 44) + '</span></div>';
    return h;
  }
  /* ===== FIM: Montagem da cena ===== */

  /* ===== INÍCIO: Aplicação ===== */
  var atual = null;
  function cenaDe(tema) {
    if (!tema) return null;
    var cfg = tema.config || {};
    if (cfg.cena) return cfg.cena;
    if (TEMAS[cfg.enfeite]) return TEMAS[cfg.enfeite];
    var nome = String(tema.nome || '').toLowerCase();
    for (var i = 0; i < APELIDOS.length; i++) if (APELIDOS[i][1].test(nome)) return TEMAS[APELIDOS[i][0]];
    return null;
  }
  function limpar() {
    var el = document.getElementById('te-enfeites'); if (el) el.remove();
    document.body.classList.remove('te-ativo');
    document.querySelectorAll('.te-chapeu').forEach(function (g) { g.remove(); });
  }
  function chapeu() {
    var c = atual && CHAPEUS[atual.chapeu]; if (!c) return;
    document.querySelectorAll('.brand-col-v6').forEach(function (b) { if (!b.querySelector('.te-chapeu')) b.insertAdjacentHTML('beforeend', '<svg class="te-chapeu" viewBox="0 0 48 40">' + c + '</svg>'); });
  }
  function desenhar(cena) {
    atual = cena || null;
    limpar();
    if (!atual) return;
    var el = document.createElement('div');
    el.id = 'te-enfeites'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = montar(atual);
    document.body.appendChild(el);
    document.body.classList.add('te-ativo');
    chapeu();
  }
  function buscar(caminho) {
    if (!window.api || !window.api.ir) return Promise.resolve(null);
    return window.api.ir(caminho, { semToken: true }).then(function (d) { return d && d.tema; }).catch(function () { return null; });
  }
  var pedido = 0;
  function carregar() {
    var meu = ++pedido;
    buscar('/api/tema-ativo?escopo=global').then(function (t) { if (meu === pedido) desenhar(cenaDe(t)); });
  }
  window.TremEnfeites = {
    mostrar: function (chave) { pedido++; desenhar(TEMAS[chave]); },
    mostrarCena: function (cena) { pedido++; desenhar(cena); },
    limpar: function () { pedido++; desenhar(null); },
    carregar: carregar
  };

  /* a busca só ganha fundo quando fica presa no alto da tela */
  window.addEventListener('scroll', function () {
    var s = document.querySelector('.searchbar'); if (s) s.classList.toggle('te-presa', window.scrollY > 0 && s.getBoundingClientRect().top <= 0);
  }, { passive: true });

  function iniciar() {
    carregar();
    setTimeout(chapeu, 1500); /* o logo é desenhado depois do carregamento */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  /* ===== FIM: Aplicação ===== */
})();
