/* trem-sino.js v2: sino da loja, entregador e gestor, igual ao do index */
(function () {
  'use strict';
  var pg = location.pathname.toLowerCase();
  var papel = pg.indexOf('loja') >= 0 ? 'loja' : pg.indexOf('entregador') >= 0 ? 'entregador' : pg.indexOf('gestor') >= 0 ? 'gestor' : '';
  if (!papel) return;
  var K = 'tt:sino-lidas-' + papel, itens = [], conhecidos = null, aberto = false, abertoId = null, btn, ponto;

  function $(id) { return document.getElementById(id); }
  function logado() { return !!(window.api && api.temToken && api.temToken()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function midia(f) {
    if (/^(https?:|data:|blob:)/i.test(f)) return f;
    var base = typeof API_URL !== 'undefined' ? API_URL : (window.API_URL || '');
    return base + (f.charAt(0) === '/' ? '' : '/') + f;
  }
  function data(s) {
    var t = String(s || ''), p = t.slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] + ' às ' + t.slice(11, 16) : t;
  }
  function lidas() { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch (_) { return []; } }
  function marcar(ids) {
    var l = lidas();
    ids.forEach(function (i) { if (l.indexOf(i) < 0) l.push(i); });
    try { localStorage.setItem(K, JSON.stringify(l.slice(-100))); } catch (_) {}
  }
  function aviso(a) { return { id: 'a' + a.id, titulo: a.titulo || 'Aviso', texto: a.texto, imagem: a.imagem, quando: a.criado_em }; }

  function buscar() {
    if (papel === 'loja') return api.ir('/api/comerciante/avisos').then(function (d) {
      var lista = (d.avisos || []).slice(0, 7).map(aviso), n = Number(d.mensagens_nao_lidas) || 0;
      if (n) lista.unshift({ id: 'msg' + n, titulo: 'Mensagem do gestor', texto: n + (n > 1 ? ' mensagens novas' : ' mensagem nova') + '. Toque para abrir.', conversa: true, nova: true });
      return lista;
    });
    if (papel === 'gestor') return api.ir('/api/gestor/mensagens').then(function (d) {
      return (d.conversas || []).filter(function (c) { return Number(c.nao_lidas) > 0; }).map(function (c) {
        return { id: 'c' + c.loja_id + '-' + c.ultima_em + '-' + c.nao_lidas, titulo: c.loja_nome, texto: c.ultima, quando: c.ultima_em, conversa: true, nova: true };
      });
    });
    return api.ir('/api/entregador/avisos').then(function (d) { return (d.avisos || []).map(aviso); });
  }
  function nova(n) { return n.nova || lidas().indexOf(n.id) < 0; }
  function pintarPonto() { ponto.classList.toggle('hidden', !itens.some(nova)); }
  function popup(n) {
    if (document.getElementById('tt-sino-pop')) return;
    var p = document.createElement('div'); p.id = 'tt-sino-pop';
    p.setAttribute('role', 'dialog');
    p.style.cssText = 'position:fixed;inset:0;z-index:29000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:18px';
    p.innerHTML = '<div style="width:100%;max-width:420px;max-height:90vh;overflow:auto;border-radius:20px;padding:18px;background:var(--bg,#fff);color:var(--ink,#111)">' +
      (n.imagem ? '<img src="' + esc(midia(n.imagem)) + '" alt="" style="width:100%;max-height:46vh;object-fit:contain">' : '') +
      '<h2>' + esc(n.titulo) + '</h2><p style="margin:8px 0 14px">' + esc(n.texto) + '</p>' +
      '<button type="button" class="btn btn-primary btn-block">' + (n.conversa ? 'Abrir conversa' : 'Entendi') + '</button></div>';
    p.onclick = function (ev) {
      ev.stopPropagation();
      var botao = ev.target.tagName === 'BUTTON';
      if (!botao && ev.target !== p) return;
      p.remove();
      if (!n.conversa) { marcar([n.id]); pintarPonto(); return; }
      if (botao) abrirConversa();
    };
    document.body.appendChild(p);
  }
  function abrirConversa() {
    fechar();
    if (papel === 'loja' && window.lxMensagens) window.lxMensagens();
    else if (window.trocarTab) window.trocarTab('msg');
    setTimeout(conferir, 2000);
  }
  function conferir() {
    if (!logado()) { itens = []; conhecidos = null; pintarPonto(); return Promise.resolve(); }
    return buscar().then(function (l) { return window.TremPush && TremPush.juntar ? TremPush.juntar(l) : l.slice(0, 5); }).then(function (lista) {
      var novos = conhecidos ? lista.filter(function (n) { return !n._push && conhecidos.indexOf(n.id) < 0 && nova(n); }) : [];
      itens = lista;
      conhecidos = (conhecidos || []).concat(lista.map(function (n) { return n.id; }));
      if (novos.length) {
        if (window.TremPush) window.TremPush.apitoTrem();
        popup(novos[0]);
      }
      pintarPonto();
      if (aberto) desenhar();
    }).catch(function (e) { try { console.warn('[sino]', e && e.message); } catch (_) {} });
  }

  var css = document.createElement('style');
  css.textContent =
    '#tt-sino{position:relative}' +
    '#tt-sino-lista{position:fixed;z-index:11000;width:min(380px,calc(100vw - 16px));max-height:72vh;overflow:auto;padding:12px;border:1px solid var(--line,#e5e5e5);border-radius:16px;background:var(--bg,#fff);color:var(--ink,#111);box-shadow:0 18px 50px rgba(0,0,0,.28)}' +
    '#tt-sino-lista .m{border:1px solid var(--line,#e5e5e5);border-radius:12px;padding:8px 10px;margin-top:8px;cursor:pointer;background:var(--surface,#f7f7f7)}' +
    '#tt-sino-lista .m.nova{border-color:var(--brand,#00C853);background:var(--brand-soft,#E6F9EE)}' +
    '#tt-sino-lista b,#tt-sino-lista span{display:block}' +
    '#tt-sino-lista span{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#tt-sino-lista .m.open span{white-space:normal}' +
    '#tt-sino-lista small{opacity:.65}' +
    '#tt-sino-lista img{width:44px;height:44px;object-fit:cover;border-radius:10px;margin-top:6px}' +
    '#tt-sino-lista .m.open img{width:100%;height:auto;max-height:260px;object-fit:contain}';
  document.head.appendChild(css);

  function fechar() { var c = $('tt-sino-lista'); if (c) c.remove(); aberto = false; }
  function desenhar() {
    var c = $('tt-sino-lista');
    if (!c) { c = document.createElement('div'); c.id = 'tt-sino-lista'; document.body.appendChild(c); }
    var r = btn.getBoundingClientRect();
    c.style.top = (r.bottom + 8) + 'px';
    c.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    c.innerHTML = '<b>Mensagens e avisos</b>' + (itens.length ? itens.map(function (n) {
      return '<div class="m' + (nova(n) ? ' nova' : '') + (abertoId === n.id ? ' open' : '') + '" data-id="' + esc(n.id) + '"><b>' + esc(n.titulo) + '</b><span>' + esc(n.texto) + '</span><small>' + esc(data(n.quando)) + '</small>' +
        (n.imagem ? '<img src="' + esc(midia(n.imagem)) + '" alt="">' : '') + '</div>';
    }).join('') : '<div class="m">Você não tem mensagens recentes.</div>') +
      (papel === 'entregador' ? '' : '<button type="button" class="btn btn-primary btn-block" style="margin-top:10px">Abrir conversas</button>');
    var b = c.querySelector('button'); if (b) b.onclick = abrirConversa;
    Array.prototype.forEach.call(c.querySelectorAll('.m[data-id]'), function (el) {
      el.onclick = function (ev) {
        ev.stopPropagation();
        var id = el.getAttribute('data-id'), item = itens.filter(function (n) { return n.id === id; })[0];
        if (item && item.conversa) return abrirConversa();
        abertoId = abertoId === id ? null : id;
        marcar([id]); desenhar(); pintarPonto();
      };
    });
  }
  function clicar(ev) {
    ev.stopPropagation();
    if (aberto) return fechar();
    if (!logado()) { if (window.toast) toast('Entre na sua conta para ver as mensagens.'); return; }
    aberto = true; desenhar();
    conferir().then(function () {
      marcar(itens.filter(function (n) { return !n.conversa; }).map(function (n) { return n.id; }));
      pintarPonto();
    });
  }
  function iniciar() {
    var acoes = document.querySelector('#topbar .brand-actions');
    if (!acoes) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'iconbtn'; btn.id = 'tt-sino';
    btn.setAttribute('aria-label', 'Mensagens');
    btn.innerHTML = '<i class="fa-solid fa-bell"></i><span class="dot-new hidden" style="position:absolute;top:6px;right:6px;width:10px;height:10px;border-radius:50%;background:#e53935"></span>';
    ponto = btn.lastChild;
    btn.onclick = clicar;
    acoes.insertBefore(btn, acoes.lastElementChild);
    document.addEventListener('click', function (ev) { var c = $('tt-sino-lista'); if (c && !c.contains(ev.target)) fechar(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (ev) {
      if (ev.data && ev.data.tipo === 'trem-push') setTimeout(conferir, 800);
    });
    conferir();
    var antesLogado = logado();
    setInterval(function () { var l = logado(); if (l && !antesLogado) conferir(); antesLogado = l; }, 3000);
    setInterval(function () { if (!document.hidden) conferir(); }, 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
