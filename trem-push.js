/* Trem de Tudo · Web Push v4
   - Sem botões soltos no topo (nem "Ativar avisos", nem "Gerenciar avisos").
   - Os controles aparecem dentro de um bloco com a classe "tt-push-slot"
     (tela de login e tela "Sua conta").
   - Depois do login, o aparelho é inscrito de novo sozinho: é isso que faz a
     notificação chegar com o app fechado e a tela apagada.
   - Som de apito de trem (fúú fúú) para mensagens novas com o app aberto.
   Substitui o trem-push.js antigo. Vale para as 4 telas. */
(function () {
  'use strict';
  var papel = (location.pathname || '').toLowerCase().endsWith('loja.html') ? 'comerciante' :
    (location.pathname || '').toLowerCase().endsWith('entregador.html') ? 'entregador' :
    (location.pathname || '').toLowerCase().endsWith('gestor.html') ? 'gestor' : 'cliente';
  var eventos = ['mensagens', 'pedidos', 'promocoes', 'reengajamento'];
  /* desligado por perfil: a inscrição do aparelho é a mesma nos 4 apps */
  var CHAVE_OFF = 'tt-push-off-' + papel;
  function desligado() { try { return localStorage.getItem(CHAVE_OFF) === '1'; } catch (_) { return false; } }
  function marcarDesligado(v) { try { v ? localStorage.setItem(CHAVE_OFF, '1') : localStorage.removeItem(CHAVE_OFF); } catch (_) {} }
  var timerCarrinho = null, ultimoToken = false, reativando = false;

  function limite(p, ms, msg) {
    return Promise.race([p, new Promise(function (_, reject) { setTimeout(function () { reject(new Error(msg)); }, ms); })]);
  }
  function b64Bytes(s) {
    var x = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (x.length % 4) x += '=';
    return Uint8Array.from(atob(x), function (c) { return c.charCodeAt(0); });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) { if (typeof window.toast === 'function') window.toast(msg); else alert(msg); }
  function temToken() { return !!(window.api && api.tokenAtual && api.tokenAtual()); }
  function suportado() { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }

  async function regAtual() {
    if (!('serviceWorker' in navigator)) throw new Error('Este navegador não suporta notificações Push.');
    if (!window.isSecureContext) throw new Error('Notificações exigem o app aberto por HTTPS. Abra o endereço oficial do Trem de Tudo no navegador.');
    if (window.top !== window.self) throw new Error('O navegador bloqueou notificações nesta prévia incorporada. Abra o app em uma aba própria e tente novamente.');
    var reg = await limite(navigator.serviceWorker.getRegistration(location.href), 7000, 'O navegador demorou para localizar o serviço de notificações. Atualize a página e tente de novo.');
    var pasta = new URL('./', location.href).href;
    if (reg && reg.scope !== pasta) reg = null; /* registro antigo da raiz */
    if (!reg) reg = await limite(navigator.serviceWorker.register(new URL('sw.js', location.href).href, { updateViaCache: 'none' }), 10000, 'Não consegui preparar as notificações. Verifique a conexão e tente de novo.');
    if (!reg.active) reg = await limite(navigator.serviceWorker.ready, 12000, 'O serviço de notificações ainda não iniciou. Atualize a página e tente de novo.');
    if (!reg || !reg.active) throw new Error('O serviço de notificações não ficou pronto. Atualize a página e tente de novo.');
    return reg;
  }
  function inscricao() {
    return regAtual().then(function (reg) {
      return limite(reg.pushManager.getSubscription(), 7000, 'Não consegui consultar a inscrição deste aparelho.');
    });
  }
  function salvar(sub) {
    return limite(api.pushInscrever({ app: papel, subscription: sub.toJSON(), eventos: eventos }), 10000, 'O servidor demorou para salvar esta inscrição.');
  }

  /* Se as chaves VAPID mudaram, a inscrição antiga não serve mais: descarta. */
  async function conferirChave(sub) {
    if (!sub) return null;
    var pub = await limite(api.pushChavePublica(), 10000, 'O servidor não respondeu ao consultar a chave Push.');
    var atual = sub.options && sub.options.applicationServerKey;
    if (!pub || !pub.chave_publica || !atual) return sub;
    if (new Uint8Array(atual).join() === b64Bytes(pub.chave_publica).join()) return sub;
    await sub.unsubscribe();
    return null;
  }

  /* ---------- ativar (com gesto do usuário) ---------- */
  async function ativar() {
    try {
      if (!window.api || !api.on()) throw new Error('Notificações disponíveis quando o app está conectado ao servidor.');
      if (!suportado()) throw new Error('Este navegador não oferece notificações Push.');
      if (!temToken()) throw new Error('Entre na sua conta para ativar os avisos.');
      var reg = await limite(regAtual(), 14000, 'O serviço de notificações não respondeu. Atualize a página e tente de novo.');
      var sub = await limite(reg.pushManager.getSubscription(), 7000, 'Não consegui consultar a inscrição deste aparelho.');
      sub = await conferirChave(sub);
      if (!sub) {
        var perm = Notification.permission;
        if (perm === 'denied') throw new Error('As notificações estão bloqueadas nas permissões do navegador. Libere-as para este site e tente de novo.');
        if (perm !== 'granted') perm = await limite(Notification.requestPermission(), 60000, 'A permissão não foi respondida. Tente de novo e aceite as notificações do site.');
        if (perm !== 'granted') throw new Error('Permissão não concedida. Você pode liberá-la nas configurações do navegador.');
        var pub = await limite(api.pushChavePublica(), 10000, 'O servidor não respondeu ao consultar a chave Push.');
        if (!pub || !pub.chave_publica) throw new Error('O servidor não está com Push configurado (chave pública ausente).');
        sub = await limite(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64Bytes(pub.chave_publica) }), 15000, 'O navegador não concluiu a inscrição Push. Confira as permissões do site.');
      }
      await salvar(sub);
      marcarDesligado(false);
      toast('Avisos ativados neste aparelho.');
      return true;
    } catch (e) {
      var detalhe = e && (e.name === 'NotAllowedError' || /permission denied|not allowed/i.test(e.message || ''))
        ? 'O navegador bloqueou o registro das notificações. Abra o app em uma aba própria por HTTPS e permita notificações para este site nas configurações do navegador.'
        : (e.message || 'Não consegui configurar as notificações.');
      toast(detalhe);
      return false;
    } finally { pintar(); }
  }

  /* ---------- gerenciar (desligar) ---------- */
  async function gerenciar() {
    try {
      var sub = await inscricao();
      if (!sub || desligado()) { toast('Os avisos ainda não estão ativos neste aparelho.'); return; }
      if (!confirm('Os avisos estão ativos neste aparelho. Deseja desativar?')) return;
      try { if (window.api && api.pushRemover) await api.pushRemover(sub.endpoint); } catch (_) {}
      marcarDesligado(true); /* sem unsubscribe: isso desligaria os outros apps */
      toast('Avisos desativados neste aparelho.');
    } catch (e) { toast(e.message || 'Não foi possível alterar as notificações.'); }
    pintar();
  }

  /* ---------- reativar sozinho depois do login (a peça que faltava) ----------
     Não pede permissão: só age se a pessoa já autorizou. Garante que o servidor
     tem o endereço deste aparelho, inclusive depois de reinstalar o app. */
  async function reativar() {
    if (reativando) return;
    reativando = true;
    try {
      if (!window.api || !api.on() || !suportado() || !temToken()) return;
      if (Notification.permission !== 'granted' || desligado()) return;
      var reg = await limite(regAtual(), 14000, 'Serviço de notificações não respondeu.');
      var sub = await limite(reg.pushManager.getSubscription(), 7000, 'Sem resposta ao consultar a inscrição.');
      sub = await conferirChave(sub);
      if (!sub) {
        var pub = await limite(api.pushChavePublica(), 10000, 'Sem chave pública.');
        if (!pub || !pub.chave_publica) return;
        sub = await limite(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64Bytes(pub.chave_publica) }), 15000, 'Inscrição não concluída.');
      }
      try { await salvar(sub); } catch (_) {}
    } catch (e) { try { console.warn('[push] reativar:', e && e.message); } catch (_) {} }
    finally { reativando = false; pintar(); }
  }

  /* ---------- bloco visual (.tt-push-slot) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.tt-push-slot{margin-top:4px}' +
    '.tt-push-on,.tt-push-off{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--line,#e5e5e5);border-radius:14px;background:var(--surface,#f7f7f7);font-size:13px;line-height:1.35}' +
    '.tt-push-on{border-color:var(--brand-line,#B3EFCB);background:var(--brand-soft,#E6F9EE)}' +
    '.tt-push-on i{color:var(--brand,#00C853)}.tt-push-off i{color:var(--muted,#6E6E6E)}' +
    '.tt-push-on span,.tt-push-off span{flex:1 1 160px;min-width:0}' +
    '.tt-push-on .btn,.tt-push-off .btn{flex:none}';
  document.head.appendChild(css);

  function pintar() {
    var slots = document.querySelectorAll('.tt-push-slot');
    if (!slots.length) return;
    var lista = Array.prototype.slice.call(slots);
    if (!suportado()) {
      lista.forEach(function (s) { s.innerHTML = '<div class="tt-push-off"><span>Este navegador não oferece notificações Push.</span></div>'; });
      return;
    }
    if (!temToken()) {
      lista.forEach(function (s) { s.innerHTML = '<div class="tt-push-off"><span>Entre na sua conta para ativar os avisos no celular.</span></div>'; });
      return;
    }
    inscricao().then(function (sub) {
      if (desligado()) sub = null;
      lista.forEach(function (slot) {
        if (sub && slot.classList.contains('tt-push-painel')) { slot.innerHTML = ''; return; } /* já ativo: some do painel */
        slot.innerHTML = sub
          ? '<div class="tt-push-on"><i class="fa-solid fa-bell"></i><span>Avisos ativos neste aparelho, mesmo com a tela apagada.</span><button type="button" class="btn btn-ghost btn-xs" data-tt="gerenciar">Gerenciar avisos</button></div>'
          : '<div class="tt-push-off"><i class="fa-regular fa-bell"></i><span>Receba avisos no celular, mesmo com a tela apagada.</span><button type="button" class="btn btn-primary btn-xs" data-tt="ativar">Ativar avisos</button></div>';
        var a = slot.querySelector('[data-tt="ativar"]'); if (a) a.onclick = ativar;
        var g = slot.querySelector('[data-tt="gerenciar"]'); if (g) g.onclick = gerenciar;
      });
    }).catch(function (e) {
      lista.forEach(function (s) { s.innerHTML = '<div class="tt-push-off"><span>' + esc(e.message || 'Não foi possível verificar as notificações.') + '</span></div>'; });
    });
  }

  /* ---------- nada de botões no topo ---------- */
  function limparTopo() {
    ['tt-push-btn', 'tt-push-manage'].forEach(function (id) {
      var el = document.getElementById(id); if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }
  /* nas telas de lojista, entregador e gestor o bloco entra no cartão de login */
  function garantirSlotLogin() {
    if (papel === 'cliente') return;
    var wa = document.getElementById('l-wa'); if (!wa) return;
    var card = wa.closest ? wa.closest('.card') : null;
    if (!card || card.querySelector('.tt-push-slot')) return;
    var slot = document.createElement('div'); slot.className = 'tt-push-slot'; card.appendChild(slot);
  }

/* ===== INÍCIO: Convite para ativar avisos já dentro do painel ===== */
  function garantirSlotPainel() {
    if (papel === 'cliente' || !temToken()) return;
    var painel = document.getElementById('painel'); if (!painel || painel.querySelector('.tt-push-painel')) return;
    var slot = document.createElement('div'); slot.className = 'tt-push-slot tt-push-painel'; painel.insertBefore(slot, painel.firstChild);
  }
/* ===== FIM: Convite para ativar avisos já dentro do painel ===== */

/* ===== INÍCIO: Aviso no alto da tela com o app aberto ===== */
  function avisoNoAlto(d) {
    var velho = document.getElementById('tt-aviso'); if (velho) velho.remove();
    var a = document.createElement('a'); a.id = 'tt-aviso';
    var destino = new URL(d.url || location.href, document.baseURI);
    a.href = destino.origin === location.origin ? destino.href : location.href;
    a.setAttribute('role', 'alert');
    a.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:30000;width:min(420px,calc(100% - 20px));display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:#fff;color:#111;box-shadow:0 10px 30px rgba(0,0,0,.45);text-decoration:none';
    a.innerHTML = '<img src="icon-192.png" alt="" style="width:40px;height:40px;border-radius:10px;flex:none"><span style="min-width:0"><b style="display:block;font-size:14px">' + esc(d.title || 'Trem de Tudo') + '</b><span style="display:block;font-size:13px;font-weight:400">' + esc(d.body || '') + '</span></span>';
    if (/^https:/i.test(d.image || '')) {
      var foto = document.createElement('img'); foto.src = d.image; foto.alt = '';
      foto.style.cssText = 'width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none;margin-left:auto';
      a.appendChild(foto);
    }
    document.body.appendChild(a);
    setTimeout(function () { a.remove(); }, 8000);
    apitoTrem();
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (ev) {
    if (ev.data && ev.data.tipo === 'trem-push') avisoNoAlto(ev.data);
  });
/* ===== FIM: Aviso no alto da tela com o app aberto ===== */

  /* ===== INÍCIO: Apito de maria-fumaça (arquivo apito-trem.wav) ===== */
  var audioApito = null;
  /* o navegador só deixa tocar depois do primeiro toque na tela: libera o áudio nesse toque */
  document.addEventListener('pointerdown', function () {
    try {
      audioApito = audioApito || new Audio('apito-trem.wav');
      audioApito.muted = true;
      var t = audioApito.play();
      if (t && t.then) t.then(function () { audioApito.pause(); audioApito.currentTime = 0; audioApito.muted = false; })
        .catch(function () { audioApito.muted = false; });
    } catch (_) {}
  }, { once: true });
  function apitoTrem() {
    try {
      /* para usar outra gravação, basta trocar o arquivo apito-trem.wav */
      audioApito = audioApito || new Audio('apito-trem.wav');
      audioApito.muted = false; audioApito.currentTime = 0; audioApito.volume = 0.8;
      var tocando = audioApito.play(); if (tocando && tocando.catch) tocando.catch(function () {});
      if (navigator.vibrate) navigator.vibrate([140, 90, 260]);
    } catch (_) {}
  }
/* ===== FIM: Apito de maria-fumaça (arquivo apito-trem.wav) ===== */

  /* ---------- carrinho abandonado ---------- */
  function acompanharCarrinho(itens) {
    clearTimeout(timerCarrinho);
    timerCarrinho = setTimeout(async function () {
      if (papel !== 'cliente' || !temToken() || !window.api || !api.on()) return;
      var qtd = (itens || []).reduce(function (n, c) { return n + Math.max(0, Number(c.qty) || 0); }, 0);
      try { await api.pushCarrinho(qtd ? { loja_id: itens[0].storeId, itens: qtd } : { itens: 0 }); } catch (_) {}
    }, 900);
  }

  /* ---------- sino: últimas 5 (servidor + push recebidos neste aparelho) ---------- */
  var PASTA_APP = { cliente: 'cliente', comerciante: 'loja', entregador: 'entregador', gestor: 'gestor' }[papel];
  function hora(s) { var t = Date.parse(String(s || '').replace(' ', 'T') + 'Z'); return isNaN(t) ? 0 : t; }
  function igual(a, b) {
    var x = String(a.texto || '').trim(), y = String(b.texto || '').trim();
    if (x && x.slice(0, 200) === y.slice(0, 200)) return true;
    return !!(a.imagem && b.imagem && String(b.imagem).endsWith(String(a.imagem)));
  }
  async function guardadas() {
    try {
      var caixa = await caches.open('tt-msgs-' + PASTA_APP), chaves = await caixa.keys();
      return await Promise.all(chaves.map(async function (k) { return (await caixa.match(k)).json(); }));
    } catch (_) { return []; }
  }
  async function juntar(servidor) {
    var lista = (servidor || []).slice();
    (await guardadas()).forEach(function (m) {
      var ja = lista.filter(function (n) { var t = hora(n.criado_em || n.quando); return (!t || Math.abs(t - m.ts) < 600000) && igual(n, m); })[0];
      if (ja) { if (!ja.imagem && m.imagem) ja.imagem = m.imagem; return; }
      var quando = new Date(m.ts).toISOString().slice(0, 19).replace('T', ' ');
      lista.push({ id: -m.ts, titulo: m.titulo, texto: m.texto, imagem: m.imagem, criado_em: quando, quando: quando, _push: true, _ts: m.ts });
    });
    return lista.sort(function (a, b) {
      return ((b.conversa ? 1 : 0) - (a.conversa ? 1 : 0)) || ((b._ts || hora(b.criado_em || b.quando)) - (a._ts || hora(a.criado_em || a.quando)));
    }).slice(0, 5);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (ev) {
    var ponto = document.getElementById('tt-messages-dot');
    if (ponto && ev.data && ev.data.tipo === 'trem-push') ponto.classList.remove('hidden');
  });

  /* ---------- mensagem aberta na tela (toque no push ou no sino) ---------- */
  function abrirMensagem(m) {
    var velho = document.getElementById('tt-msg'); if (velho) velho.remove();
    var o = document.createElement('div'); o.id = 'tt-msg'; o.setAttribute('role', 'dialog');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:18px';
    var src = String(m.imagem || '');
    if (src && !/^(https?:|data:|blob:)/i.test(src)) src = (window.api && api.URL ? api.URL() : '') + (src.charAt(0) === '/' ? '' : '/') + src;
    o.innerHTML = '<div style="width:100%;max-width:420px;max-height:90vh;overflow:auto;border-radius:20px;padding:18px;background:var(--bg,#fff);color:var(--ink,#111)">' +
      (src ? '<img src="' + esc(src) + '" alt="" style="width:100%;max-height:50vh;object-fit:contain;border-radius:12px">' : '') +
      '<h2 style="margin:12px 0 6px;font-size:18px">' + esc(m.titulo || 'Aviso') + '</h2>' +
      '<p style="margin:0 0 14px;white-space:pre-wrap">' + esc(m.texto || '') + '</p>' +
      '<button type="button" class="btn btn-primary btn-block">Fechar</button></div>';
    o.addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target === o || ev.target.tagName === 'BUTTON') o.remove(); });
    document.body.appendChild(o);
  }
  /* clique em qualquer mensagem de qualquer sino (conversas seguem como antes) */
  window.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('.t5-msg, .ttv4-msg, #tt-sino-lista .m[data-id]');
    if (!el || ev.target.closest('[data-loja]') || /^(c\d|msg)/.test(el.getAttribute('data-id') || '')) return;
    var t = el.querySelector('b'), x = el.querySelector('.t, span:not(.th)'), img = el.querySelector('img');
    var id = el.getAttribute('data-id');
    try { /* marca como lida */
      var chave = papel === 'cliente' ? '' : 'tt:sino-lidas-' + PASTA_APP;
      if (chave) { var l = JSON.parse(localStorage.getItem(chave) || '[]'); l.push(id); localStorage.setItem(chave, JSON.stringify(l.slice(-100))); }
    } catch (_) {}
    el.classList.remove('nova');
    ev.stopPropagation(); /* evita abrir um segundo modal por baixo */
    var lista = el.closest('#t5-sino, #ttv4-sino, #tt-sino-lista');
    if (lista && lista.id !== 'tt-sino-lista') lista.classList.add('hidden');
    if (lista && lista.id === 't5-sino' && window.closeMessagesApp) window.closeMessagesApp();
    abrirMensagem({ titulo: t && t.textContent, texto: x && x.textContent, imagem: img && img.getAttribute('src') });
  }, true);
  async function abrirPorPush(ts) {
    var m = (await guardadas()).filter(function (g) { return String(g.ts) === String(ts); })[0];
    if (m) abrirMensagem(m);
  }
  var pedido = new URLSearchParams(location.search).get('aviso');
  if (pedido) {
    var limpa = new URL(location.href); limpa.searchParams.delete('aviso');
    history.replaceState(history.state, '', limpa.pathname + limpa.search + limpa.hash);
    abrirPorPush(pedido);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (ev) {
    if (ev.data && ev.data.tipo === 'trem-abrir') abrirPorPush(ev.data.ts);
  });

  window.TremPush = {
    juntar: juntar,
    ativar: ativar, gerenciar: gerenciar, reativar: reativar, pintar: pintar, atualizar: pintar,
    apitoTrem: apitoTrem, acompanharCarrinho: acompanharCarrinho,
    testar: function () { return api.pushTeste(); }
  };

  /* cliente: põe o botão "Ativar avisos" dentro de "Sua conta" */
  function vigiarConta() {
    var corpo = document.getElementById('conta-body');
    if (papel !== 'cliente' || !corpo) return;
    function por() {
      if (!temToken() || !corpo.firstChild || corpo.querySelector('.tt-push-slot')) return;
      var slot = document.createElement('div'); slot.className = 'tt-push-slot'; corpo.insertBefore(slot, corpo.firstChild);
      pintar();
    }
    new MutationObserver(por).observe(corpo, { childList: true });
    por();
  }

  /* desliga o sw antigo da raiz, para não chegar aviso repetido */
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(function (rs) {
    var raiz = new URL('../', location.href).href;
    rs.forEach(function (r) { if (r.scope === raiz) r.unregister(); });
  }).catch(function () {});

  function iniciar() {
    vigiarConta();
    limparTopo(); garantirSlotLogin(); garantirSlotPainel(); pintar();
    var n = 0, vigia = setInterval(function () {
      limparTopo(); garantirSlotLogin(); garantirSlotPainel(); pintar();
      var t = temToken(); if (t && !ultimoToken) reativar(); ultimoToken = t;
      if (++n > 15) clearInterval(vigia);
    }, 2500);
    setInterval(function () { var t = temToken(); if (t && !ultimoToken) { reativar(); garantirSlotPainel(); pintar(); } ultimoToken = t; }, 4000);
    if (temToken()) reativar();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && temToken()) reativar(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
