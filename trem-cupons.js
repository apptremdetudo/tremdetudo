/* trem-cupons.js — cupons da loja; no gestor: excluir cupons e trocar senhas */
(function () {
  'use strict';
  var gestor = /gestor/.test(location.pathname.toLowerCase());
  var BASE = '/api/' + (gestor ? 'gestor' : 'comerciante') + '/cupons';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ir = function (rota, corpo) { return window.api.ir(rota, corpo ? { method: 'POST', body: corpo } : undefined); };
  var caixa, lista = [];

  async function carregar() {
    try {
      lista = (await ir(BASE)).cupons || [];
      caixa.innerHTML = lista.map(function (c) {
        var desc = c.tipo === 'percentual' ? c.valor + '%' : 'R$ ' + (c.valor / 100).toFixed(2).replace('.', ',');
        return '<div class="card stack" style="margin-top:8px"><b>' + esc(c.codigo) + ' · ' + desc + (c.ativo ? '' : ' (pausado)') + '</b>' +
          '<div class="small muted">' + esc(c.titulo) + (c.loja_nome ? ' · ' + esc(c.loja_nome) : '') + ' · usos: ' + (c.usados || 0) + (c.fim ? ' · até ' + c.fim.slice(0, 10).split('-').reverse().join('/') : '') + '</div>' +
          '<div class="row" style="gap:8px">' + '<button class="btn btn-soft btn-sm grow" data-a="editar" data-id="' + c.id + '">Editar</button>' +
          '<button class="btn btn-soft btn-sm grow" data-a="pausar" data-id="' + c.id + '">' + (c.ativo ? 'Pausar' : 'Ativar') + '</button>' +
          '<button class="btn btn-perigo btn-sm grow" data-a="excluir" data-id="' + c.id + '">Excluir</button></div></div>';
      }).join('') || '<p class="small muted">Nenhum cupom criado.</p>';
    } catch (e) { caixa.textContent = e.message; }
  }

  async function clicar(ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var c = lista.find(function (x) { return String(x.id) === b.dataset.id; }), a = b.dataset.a;
    try {
      if (a === 'excluir') {
        if (!confirm('Excluir o cupom ' + c.codigo + '?')) return;
        await ir(BASE + '/excluir', { cupom_id: c.id });
      } else if (a === 'pausar') {
        await ir(BASE + (gestor ? '/ativo' : '/editar'), { cupom_id: c.id, titulo: c.titulo, ativo: c.ativo ? 0 : 1 });
      } else {
        return TremCupomEditar.abrir(c, { modo: gestor ? 'gestor' : 'loja', aoSalvar: carregar });
      }
      await carregar();
    } catch (e) { alert(e.message); }
  }

  function novaCaixa() {
    caixa = document.createElement('div'); caixa.id = 'tc-lista'; caixa.onclick = clicar; return caixa;
  }

  function painelGestor() { window.location.href = 'senha-gestor.html'; }
  function criarAtalhoGestor() {
    if (document.getElementById('tc-abrir')) return;
    var b=document.createElement('a');b.id='tc-abrir';b.href='senha-gestor.html';b.textContent='🔑 Senhas e cupons';
    b.style.cssText='position:fixed;left:12px;bottom:12px;z-index:900;background:#00A844;color:#fff;border:0;border-radius:20px;padding:12px 16px;font-weight:700;text-decoration:none';
    document.body.appendChild(b);
  }
  if (gestor) {
    document.addEventListener('DOMContentLoaded',function(){if(window.api&&api.temToken&&api.temToken())criarAtalhoGestor();});
    window.addEventListener('tt:gestor-login',criarAtalhoGestor);
    return;
  }
  var visivel = false;
  setInterval(function () {
    if (!window.api || !api.temToken()) return;
    var aba = document.getElementById('tab-cupons'); if (!aba) return;
    if (!document.getElementById('tc-lista')) aba.appendChild(novaCaixa());
    if (!aba.dataset.tc) {
      aba.dataset.tc = 1;
      aba.addEventListener('click', function (ev) { if (!ev.target.closest('#tc-lista') && ev.target.closest('button')) setTimeout(carregar, 1500); });
    }
    var agora = !aba.classList.contains('hidden');
    if (agora && !visivel) carregar();
    visivel = agora;
  }, 800);
})();
