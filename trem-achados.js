/* trem-achados.js — envio de achados e perdidos.
   Morador (cliente/index.html): botão "Enviar achado ou perdido" junto da sub-aba Achados e Perdidos.
   Gestor (gestor/gestor.html): lista "Recebidos dos moradores" no topo da aba Achados.
   Incluir nos dois antes de </body>:  <script src="../trem-achados.js"></script> */
(function () {
  'use strict';
  if (window.TremAchados) return;
  var ROTA = '/api/gestor/achados/envios';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function avisar(m) { if (typeof window.toast === 'function') window.toast(m); else window.alert(m); }
  function ir(rota, opcoes) { return window.api.ir(rota, opcoes); }
  var CAMPO = 'width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--ink,#111);font:inherit;margin:4px 0 10px';

  /* ===== INÍCIO: MORADOR ===== */
  /* reduz a foto no celular para caber no limite do servidor (150 KB) */
  function reduzirFoto(file) {
    return new Promise(function (ok, falha) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); falha(new Error('Não consegui abrir essa foto.')); };
      img.onload = function () {
        var lado = 1000, q = 0.8, dados = '';
        for (var i = 0; i < 10; i++) {
          var e = Math.min(1, lado / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * e)); c.height = Math.max(1, Math.round(img.height * e));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          dados = c.toDataURL('image/jpeg', q);
          if (dados.length < 185000) break;
          if (q > 0.55) q -= 0.08; else lado = Math.round(lado * 0.8);
        }
        URL.revokeObjectURL(url); ok(dados);
      };
      img.src = url;
    });
  }

  function abrirEnvio() {
    if (!window.api || !api.temToken()) { avisar('Entre na sua conta para enviar um achado ou perdido.'); return; }
    if ($('tt-ach-ov')) return;
    var o = document.createElement('div');
    o.id = 'tt-ach-ov';
    o.style.cssText = 'position:fixed;inset:0;z-index:12000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:14px';
    o.innerHTML = '<form style="width:100%;max-width:420px;max-height:92vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#111);border-radius:20px;padding:16px">' +
      '<b style="font-size:17px">Achados e Perdidos</b><div class="small muted" style="margin:4px 0 10px">O gestor analisa antes de publicar.</div>' +
      '<label class="small bold">O que aconteceu?</label><select name="tipo" style="' + CAMPO + '"><option value="achado">Achei um item</option><option value="perdido">Perdi um item</option></select>' +
      '<label class="small bold">Item</label><input name="item" maxlength="110" required placeholder="Ex.: chaveiro com 3 chaves" style="' + CAMPO + '">' +
      '<label class="small bold">Local</label><input name="local" maxlength="180" required placeholder="Onde achou ou perdeu" style="' + CAMPO + '">' +
      '<label class="small bold">Seu WhatsApp com DDD</label><input name="telefone" type="tel" inputmode="tel" maxlength="20" required style="' + CAMPO + '">' +
      '<div class="xs muted" style="margin:-6px 0 10px">Se o aviso for publicado, este número aparece para todos.</div>' +
      '<label class="small bold">Mensagem para o gestor (opcional)</label><textarea name="mensagem" maxlength="500" rows="3" style="' + CAMPO + '"></textarea>' +
      '<label class="small bold">Foto (obrigatória se você achou)</label><input name="foto" type="file" accept="image/*" style="' + CAMPO + '">' +
      '<div role="alert" style="color:#c62828;font-size:13px;margin-bottom:8px"></div>' +
      '<button type="submit" class="btn btn-primary btn-block">Enviar</button>' +
      '<button type="button" class="btn btn-ghost btn-block" data-fechar style="margin-top:6px">Cancelar</button></form>';
    document.body.appendChild(o);
    var f = o.querySelector('form'), erro = o.querySelector('[role=alert]'), botao = o.querySelector('[type=submit]');
    o.querySelector('[data-fechar]').onclick = function () { o.remove(); };
    f.onsubmit = function (ev) {
      ev.preventDefault();
      erro.textContent = '';
      var el = f.elements, arquivo = el.foto.files[0];
      if (el.tipo.value === 'achado' && !arquivo) { erro.textContent = 'Envie uma foto do item encontrado.'; return; }
      botao.disabled = true; botao.textContent = 'Enviando...';
      (arquivo ? reduzirFoto(arquivo) : Promise.resolve('')).then(function (foto) {
        return ir('/api/utilidade/achados/enviar', { method: 'POST', body: { tipo: el.tipo.value, item: el.namedItem('item').value, local: el.local.value, telefone: el.telefone.value, mensagem: el.mensagem.value, foto: foto } });
      }).then(function () {
        o.remove(); avisar('Enviado! O gestor vai analisar.');
      }).catch(function (e) {
        erro.textContent = e.message || 'Não foi possível enviar.';
        botao.disabled = false; botao.textContent = 'Enviar';
      });
    };
  }

  /* coloca o botão junto da sub-aba "Achados e Perdidos" */
  function colocarBotao() {
    if ($('tt-ach-btn')) return;
    var alvo = document.querySelector('[data-tt-achados-envio]'), dentro = !!alvo;
    if (!alvo) {
      alvo = Array.prototype.filter.call(document.querySelectorAll('button,summary,h2,h3,h4,h5,b,[role=tab]'), function (e) {
        var t = e.textContent.trim();
        return t.length < 40 && /^\W*achados\s*(e|&)\s*perdidos/i.test(t);
      })[0];
      if (!alvo) return;
      if (alvo.tagName === 'B' && alvo.parentElement && /^(BUTTON|SUMMARY)$/.test(alvo.parentElement.tagName)) alvo = alvo.parentElement;
    }
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'tt-ach-btn'; b.className = 'btn btn-primary btn-block';
    b.style.margin = '10px 0';
    b.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Enviar achado ou perdido';
    b.onclick = abrirEnvio;
    if (dentro) { alvo.appendChild(b); return; }
    /* se for uma fileira de sub-abas, o botão vai abaixo da fileira inteira */
    var pai = alvo.parentElement, est = pai && getComputedStyle(pai);
    var fileira = est && pai.children.length > 1 && (est.display === 'grid' || (est.display === 'flex' && est.flexDirection.indexOf('row') === 0));
    (fileira ? pai : alvo).insertAdjacentElement('afterend', b);
  }
  /* ===== FIM: MORADOR ===== */

  /* ===== INÍCIO: GESTOR ===== */
  var carregando = false;
  function foto(f) { return /^https?:/i.test(f) ? f : api.URL() + f; }
  function carregar() {
    var box = $('tt-ach-envios');
    if (!box || carregando || !window.api || !api.temToken()) return;
    carregando = true;
    ir(ROTA).then(function (d) {
      var l = d.envios || [];
      box.innerHTML = '<div class="row between"><b>Recebidos dos moradores (' + l.length + ')</b><button type="button" class="btn btn-soft btn-xs" data-atualizar>Atualizar</button></div>' +
        (l.length ? l.map(function (x) {
          var wa = x.telefone.length <= 11 ? '55' + x.telefone : x.telefone;
          return '<div class="card stack" style="margin-top:10px">' +
            (x.foto ? '<img src="' + esc(foto(x.foto)) + '" alt="" style="width:100%;max-height:220px;object-fit:contain;border-radius:12px">' : '') +
            '<div><span class="tag">' + (x.tipo === 'perdido' ? 'Perdido' : 'Achado') + '</span> <b>' + esc(x.item) + '</b></div>' +
            '<div class="small">Local: ' + esc(x.local) + '</div>' +
            '<div class="xs muted">' + esc(x.morador || 'Morador') + ' · ' + esc(x.telefone) + '</div>' +
            (x.mensagem ? '<div class="small">' + esc(x.mensagem) + '</div>' : '') +
            '<a class="btn btn-soft btn-xs" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + '">Chamar no WhatsApp</a>' +
            (x.foto ? '<button type="button" class="btn btn-primary btn-xs" data-acao="publicar" data-id="' + Number(x.id) + '">Publicar</button>' : '') +
            '<button type="button" class="btn btn-ghost btn-xs" data-acao="arquivar" data-id="' + Number(x.id) + '">Arquivar</button></div>';
        }).join('') : '<p class="small muted">Nenhum envio novo.</p>');
    }).catch(function (e) {
      box.innerHTML = '<p class="small muted">' + esc(e.message || 'Falha ao carregar envios.') + '</p><button type="button" class="btn btn-soft btn-xs" data-atualizar>Tentar de novo</button>';
    }).then(function () { carregando = false; });
  }
  function clicarGestor(ev) {
    if (ev.target.closest('[data-atualizar]')) { carregar(); return; }
    var b = ev.target.closest('[data-acao]');
    if (!b) return;
    var acao = b.getAttribute('data-acao');
    if (!window.confirm(acao === 'publicar' ? 'Publicar este item para todos, com o telefone do morador?' : 'Arquivar este envio? A foto será apagada.')) return;
    b.disabled = true;
    ir(ROTA + '/' + acao, { method: 'POST', body: { envio_id: Number(b.getAttribute('data-id')) } }).then(function () {
      avisar(acao === 'publicar' ? 'Publicado.' : 'Arquivado.');
      carregar();
      if (acao === 'publicar' && typeof window.carregarAchadosGestor === 'function') window.carregarAchadosGestor();
    }).catch(function (e) { b.disabled = false; avisar(e.message || 'Falha.'); });
  }
  var visivel = false;
  function prepararGestor(secao) {
    var box = $('tt-ach-envios');
    if (!box) {
      box = document.createElement('div');
      box.id = 'tt-ach-envios'; box.className = 'card stack';
      box.addEventListener('click', clicarGestor);
      secao.insertBefore(box, secao.firstChild);
      visivel = false;
    }
    var agora = !secao.classList.contains('hidden');
    if (agora && !visivel && window.api && api.temToken()) { visivel = true; carregar(); }
    else if (!agora) visivel = false;
  }
  /* ===== FIM: GESTOR ===== */

  var pendente = false;
  function conferir() {
    pendente = false;
    var secao = $('tab-achados');
    if (secao) prepararGestor(secao); else colocarBotao();
  }
  function iniciar() {
    conferir();
    new MutationObserver(function () { if (!pendente) { pendente = true; setTimeout(conferir, 150); } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  window.TremAchados = { abrirEnvio: abrirEnvio };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
