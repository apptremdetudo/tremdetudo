/* trem-sino.js: sino de mensagens da loja, do entregador e do gestor */
(function () {
  'use strict';
  var pg = location.pathname.toLowerCase();
  var papel = pg.indexOf('loja') >= 0 ? 'loja' : pg.indexOf('entregador') >= 0 ? 'entregador' : pg.indexOf('gestor') >= 0 ? 'gestor' : '';
  if (!papel) return;
  var K = 'tt:sino-entregador-visto', avisos = [], antes = null, btn, ponto;

  function logado() { return !!(window.api && api.temToken && api.temToken()); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function maior() { return avisos.reduce(function (m, a) { return Math.max(m, Number(a.id) || 0); }, 0); }
  function visto() { try { return Number(localStorage.getItem(K) || 0); } catch (_) { return 0; } }

  function contar() {
    if (papel === 'loja') return api.ir('/api/comerciante/avisos').then(function (d) { return Number(d.mensagens_nao_lidas) || 0; });
    if (papel === 'gestor') return api.ir('/api/gestor/mensagens').then(function (d) {
      return (d.conversas || []).reduce(function (n, c) { return n + (Number(c.nao_lidas) || 0); }, 0);
    });
    return api.ir('/api/entregador/avisos').then(function (d) {
      avisos = d.avisos || [];
      return avisos.filter(function (a) { return a.id > visto(); }).length;
    });
  }
  function conferir() {
    if (!ponto) return;
    if (!logado()) { ponto.style.display = 'none'; antes = null; return; }
    contar().then(function (n) {
      ponto.style.display = n ? 'block' : 'none';
      if (antes !== null && n > antes && window.TremPush) window.TremPush.apitoTrem();
      antes = n;
    }).catch(function () {});
  }
  function lista() {
    var velho = document.getElementById('tt-sino-lista');
    if (velho) { velho.remove(); return; }
    var c = document.createElement('div'); c.id = 'tt-sino-lista';
    c.style.cssText = 'position:fixed;top:70px;right:8px;z-index:11000;width:min(360px,calc(100vw - 16px));max-height:70vh;overflow:auto;padding:14px;border-radius:14px;border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--ink,#111);box-shadow:0 12px 40px rgba(0,0,0,.25)';
    c.innerHTML = '<b>Mensagens e avisos</b>' + (avisos.length ? avisos.map(function (a) {
      return '<div style="margin-top:12px"><b>' + esc(a.titulo || 'Aviso') + '</b><div>' + esc(a.texto) + '</div></div>';
    }).join('') : '<div style="margin-top:12px">Nenhuma mensagem.</div>');
    document.body.appendChild(c);
    try { localStorage.setItem(K, String(maior())); } catch (_) {}
    ponto.style.display = 'none'; antes = 0;
  }
  function clicar(ev) {
    ev.stopPropagation();
    if (!logado()) { if (window.toast) toast('Entre na sua conta para ver as mensagens.'); return; }
    if (papel === 'loja' && window.lxMensagens) window.lxMensagens();
    else if (papel === 'gestor' && window.trocarTab) window.trocarTab('msg');
    else contar().then(lista).catch(function (e) { if (window.toast) toast(e.message); });
    setTimeout(conferir, 2000);
  }
  function iniciar() {
    var acoes = document.querySelector('#topbar .brand-actions');
    if (!acoes) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'iconbtn'; btn.id = 'tt-sino';
    btn.setAttribute('aria-label', 'Mensagens'); btn.style.position = 'relative';
    btn.innerHTML = '<i class="fa-solid fa-bell"></i><span style="display:none;position:absolute;top:6px;right:6px;width:10px;height:10px;border-radius:50%;background:#e53935"></span>';
    ponto = btn.lastChild;
    btn.onclick = clicar;
    acoes.insertBefore(btn, acoes.lastElementChild);
    document.addEventListener('click', function (ev) {
      var c = document.getElementById('tt-sino-lista');
      if (c && !c.contains(ev.target)) c.remove();
    });
    conferir();
    setInterval(function () { if (!document.hidden) conferir(); }, 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
