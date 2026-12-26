/* trem-loja-capa-metricas.js — capa de fundo da loja e aba Métricas.
   Incluir no loja.html depois do trem-loja-pagamento.js. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '#hero-loja.com-capa{position:relative;border-radius:22px;padding:14px;overflow:hidden;background-size:cover;background-position:center;color:#fff}' +
    '#hero-loja.com-capa .muted,#hero-loja.com-capa>.row .btn{color:#e8e8e8}' +
    '#hero-loja.com-capa>.card{background:rgba(0,0,0,.55);border-color:rgba(255,255,255,.14);color:#fff;backdrop-filter:blur(6px)}' +
    '#hero-loja.com-capa>.row:first-child{position:absolute;top:0;left:0;right:0;z-index:3;padding:12px 14px;background:linear-gradient(180deg,rgba(0,0,0,.58),transparent);min-height:0}' +
    '#hero-loja.com-capa>.row:first-child .avatar{width:44px;height:44px;border:2px solid rgba(255,255,255,.75)}' +
    '#hero-loja.com-capa #status{position:relative;margin-top:88px;z-index:1}' +
    '#hero-loja:not(.com-capa)>.row:first-child{position:relative;padding:0;background:none}' +
    '#hero-loja:not(.com-capa) #status{margin-top:0}' +
    '.store-hero-cover{position:relative;min-height:230px;padding:82px 16px 18px;color:#fff;background-size:cover;background-position:center;overflow:hidden}' +
    '.store-hero-cover::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.38),rgba(0,0,0,.75));pointer-events:none}' +
    '.store-hero-cover>*{position:relative;z-index:1}' +
    '.store-hero-cover .store-cover-meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}' +
    '.store-hero-cover .store-cover-meta span{background:rgba(0,0,0,.55);padding:6px 10px;border-radius:999px;font-size:12px;font-weight:700}' +
    '.store-hero-cover .store-cover-badges{margin-top:10px}' +
    '.capa-editor{display:grid;gap:10px}.capa-editor-preview{width:100%;aspect-ratio:3/1;border-radius:14px;overflow:hidden;background:var(--surface);position:relative;touch-action:none}.capa-editor-preview img{width:100%;height:100%;object-fit:cover;display:block;touch-action:none}.capa-editor-preview::after{content:"Prévia 3:1";position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.58);color:#fff;padding:4px 8px;border-radius:8px;font-size:11px}'+
    '.capa-editor-actions{display:flex;gap:8px;flex-wrap:wrap}' +
    '.capa-editor-actions .btn{flex:1 1 120px}' +
    '#hero-loja:not(.com-capa){background:linear-gradient(180deg,rgba(0,200,83,.14),transparent 68%);padding:14px;border-radius:20px}' +
    '@media(max-width:480px){.store-hero-cover{min-height:220px;padding-top:76px}}' +
    '#hero-loja.com-capa>.row{min-height:84px;align-items:flex-start}#hero-loja.com-capa>.row>.btn{background:rgba(0,0,0,.6)}' +
    '.capa-box{width:100%;aspect-ratio:3/1;border:1.5px dashed var(--line);border-radius:14px;background:var(--card) center/cover;color:var(--muted);cursor:pointer;font:inherit}' +
    '.mt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mt-grid .kpi b{font-size:20px}.mt-var{font-size:11px;font-weight:700}' +
    '.mt-up{color:var(--brand)}.mt-down{color:var(--bad)}' +
    '.mt-cols{display:flex;align-items:flex-end;gap:2px;height:110px}.mt-cols i{flex:1;min-width:2px;background:var(--brand);border-radius:4px 4px 0 0}' +
    '.mt-eixo{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:4px}' +
    '.mt-l{margin-top:10px;font-size:13px}.mt-l div{display:flex;justify-content:space-between;gap:8px}' +
    '.mt-l i{display:block;height:7px;border-radius:9px;background:var(--brand);margin-top:4px}';
  document.head.appendChild(css);

  var R = function (c) { return brl((Number(c) || 0) / 100); };

  /* ---------- capa ---------- */
  var editor = { image:null, file:null, zoom:1, dx:0, dy:0, start:null, dragging:false };
  function pintarPreviewEditor(){
    var host=$('capa-editor-preview'); if(!host)return;
    if(!editor.image){host.innerHTML='';return;}
    host.innerHTML=''; var img=document.createElement('img'); img.src=editor.image.src; img.alt='Prévia da capa';
    var scale=editor.zoom; img.style.transform='scale('+scale+') translate('+editor.dx+'px,'+editor.dy+'px)';
    host.appendChild(img);
  }
  function pintarCapa() {
    var url = LOJA && LOJA.capa ? midia(LOJA.capa) : '';
    var hero = $('hero-loja'), box = $('capa-box');
    hero.classList.toggle('com-capa', !!url);
    hero.style.backgroundImage = url ? 'linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.65)),url("' + url + '")' : '';
    box.style.backgroundImage = url ? 'url("' + url + '")' : '';
    box.innerHTML = url ? '' : '<i class="fa-solid fa-panorama"></i> Enviar capa';
    $('capa-remover').classList.toggle('hidden', !url);
  }
  var pintarAntes = window.pintarLoja;
  window.pintarLoja = function () { pintarAntes.apply(this, arguments); if (LOJA) pintarCapa(); };
  if (LOJA) pintarCapa();

  /* corta no formato 12x5, usando zoom e deslocamento escolhidos no editor */
  function prepararCapa(arquivo, opts) {
    opts = opts || {};
    return new Promise(function (ok, falha) {
      var img = new Image(), url = URL.createObjectURL(arquivo);
      img.onerror = function () { URL.revokeObjectURL(url); falha(new Error('Imagem inválida.')); };
      img.onload = function () {
        URL.revokeObjectURL(url);
        var tentativas = [[1200, .82], [1200, .68], [960, .68], [960, .52], [720, .5]];
        (function tentar(i) {
          if (i >= tentativas.length) return falha(new Error('A imagem ficou grande. Tente outra.'));
          var w = tentativas[i][0], h = Math.round(w / 3), cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          var base = Math.max(w / img.width, h / img.height);
          var zoom = Math.max(1, Math.min(2.5, Number(opts.zoom) || 1));
          var k = base * zoom;
          var dx = (Number(opts.dx) || 0) * (w / 280);
          var dy = (Number(opts.dy) || 0) * (h / 116);
          var sx = (w - img.width * k) / 2 + dx;
          var sy = (h - img.height * k) / 2 + dy;
          // impede que a imagem deixe uma faixa vazia no enquadramento.
          sx = Math.min(0, Math.max(w - img.width * k, sx));
          sy = Math.min(0, Math.max(h - img.height * k, sy));
          cv.getContext('2d').drawImage(img, sx, sy, img.width * k, img.height * k);
          cv.toBlob(function (b) { if (b && b.size <= 145 * 1024) ok(b); else tentar(i + 1); }, 'image/jpeg', tentativas[i][1]);
        })(0);
      };
      img.src = url;
    });
  }
  function fecharEditor(){
    editor.image=null; editor.file=null; var box=$('capa-editor'); if(box)box.classList.add('hidden');
  }
  window.capaMover = function(ev){
    if(!editor.dragging || !editor.image) return;
    var r=$('capa-editor-preview').getBoundingClientRect();
    var mx=(ev.clientX||0)-editor.start.x, my=(ev.clientY||0)-editor.start.y;
    editor.dx=editor.start.dx+mx; editor.dy=editor.start.dy+my; pintarPreviewEditor();
  };
  window.capaSoltar = function(){ editor.dragging=false; };

  async function gravarCapa(capa) {
    if (!modoVitrine) await tremIr('/api/comerciante/capa', { method: 'POST', body: { capa: capa } });
    LOJA.capa = capa; pintarCapa();
    if (window.TremTemaLoja && window.TremTemaLoja.load) window.TremTemaLoja.load(LOJA.id);
  }
  $('capa-box').onclick = function () { $('capa-input').click(); };
  $('capa-input').onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { toast('Escolha uma imagem.'); return; }
    if (f.size > 10 * 1024 * 1024) { toast('A imagem é muito grande. Use até 10 MB.'); this.value=''; return; }
    var url=URL.createObjectURL(f), im=new Image();
    im.onload=function(){ editor.file=f; editor.image=im; editor.zoom=1; editor.dx=0; editor.dy=0; $('capa-zoom').value=1; $('capa-editor').classList.remove('hidden'); pintarPreviewEditor(); $('capa-info').textContent='Arraste a imagem e ajuste o zoom. Depois clique em Aplicar enquadramento.'; };
    im.onerror=function(){ URL.revokeObjectURL(url); toast('Arquivo de imagem inválido.'); };
    im.src=url; this.value='';
  };
  if ($('capa-zoom')) $('capa-zoom').oninput = function(){ editor.zoom=Number(this.value)||1; pintarPreviewEditor(); };
  if ($('capa-editor-preview')) {
    $('capa-editor-preview').onpointerdown=function(ev){ if(!editor.image)return; editor.dragging=true; editor.start={x:ev.clientX,y:ev.clientY,dx:editor.dx,dy:editor.dy}; try{this.setPointerCapture(ev.pointerId)}catch(_){} };
    $('capa-editor-preview').onpointermove=window.capaMover;
    $('capa-editor-preview').onpointerup=window.capaSoltar;
    $('capa-editor-preview').onpointercancel=window.capaSoltar;
  }
  if ($('capa-cancelar')) $('capa-cancelar').onclick=function(){ fecharEditor(); $('capa-info').textContent=''; };
  if ($('capa-aplicar')) $('capa-aplicar').onclick=async function(){
    if(!editor.file)return;
    $('capa-info').textContent='Enviando capa...';
    try {
      var blob = await prepararCapa(editor.file, editor), url;
      if (modoVitrine) url = URL.createObjectURL(blob);
      else { var up = await tremIr('/api/fotos', { method: 'POST', body: blob, headers: { 'Content-Type': blob.type } }); url = up.url; }
      await gravarCapa(url); toast('Capa publicada.'); fecharEditor();
    } catch (e) { toast(e.message || 'Não consegui enviar a capa.'); }
    $('capa-info').textContent = '';
  };
  $('capa-remover').onclick = function () {
    gravarCapa(null).then(function () { toast('Capa removida.'); }).catch(function (e) { toast(e.message); });
  };

  /* ---------- métricas ---------- */
  var dias = 30, pedido = 0;

  function variacao(a, b, inverso) {
    if (!b) return '<div class="mt-var muted">sem base anterior</div>';
    var p = Math.round((a - b) / b * 100), bom = inverso ? p <= 0 : p >= 0;
    return '<div class="mt-var ' + (bom ? 'mt-up' : 'mt-down') + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '% vs. período anterior</div>';
  }
  function cartao(titulo, corpo) { return '<div class="card"><b>' + titulo + '</b>' + corpo + '</div>'; }
  function colunas(valores, dicas, eixo) {
    var max = Math.max.apply(null, valores.concat(1));
    return '<div class="mt-cols" style="margin-top:12px">' + valores.map(function (v, i) {
      return '<i title="' + esc(dicas[i]) + '" style="height:' + (v ? Math.max(4, v / max * 100) : 1) + '%;opacity:' + (v ? 1 : .25) + '"></i>';
    }).join('') + '</div><div class="mt-eixo">' + eixo.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>';
  }
  function linhas(itens) {
    if (!itens.length) return '<p class="small muted">Sem dados no período.</p>';
    var max = Math.max.apply(null, itens.map(function (x) { return x.v; }).concat(1));
    return itens.map(function (x) {
      return '<div class="mt-l"><div><span>' + esc(x.n) + '</span><b>' + esc(x.t) + '</b></div><i style="width:' + (x.v / max * 100) + '%"></i></div>';
    }).join('');
  }
  var dataBR = function (s) { return s.slice(8) + '/' + s.slice(5, 7); };

  function desenhar(d) {
    var a = d.atual, b = d.anterior, c = d.clientes;
    var kpi = function (t, v, extra) { return '<div class="kpi"><span>' + t + '</span><b>' + v + '</b>' + (extra || '') + '</div>'; };
    var html = '<div class="mt-grid">' +
      kpi('Faturado', R(a.faturado), variacao(a.faturado, b.faturado)) +
      kpi('Pedidos', a.pedidos, variacao(a.pedidos, b.pedidos)) +
      kpi('Ticket médio', R(a.ticket), variacao(a.ticket, b.ticket)) +
      kpi('Cancelados', a.cancelados, variacao(a.cancelados, b.cancelados, true)) +
      kpi('Clientes', c.total, '<div class="mt-var muted">' + c.recorrentes + ' voltaram a comprar</div>') +
      kpi('Nota', d.avaliacao.total ? d.avaliacao.media.toFixed(1).replace('.', ',') + ' ★' : '-', '<div class="mt-var muted">' + d.avaliacao.total + ' avaliações</div>') +
      '</div>';
    if (d.dias > 1) html += cartao('Vendas por dia', colunas(
      d.por_dia.map(function (x) { return x.valor; }),
      d.por_dia.map(function (x) { return dataBR(x.dia) + ': ' + R(x.valor); }),
      [dataBR(d.por_dia[0].dia), dataBR(d.por_dia[d.por_dia.length - 1].dia)]));
    html += cartao('Horários com mais pedidos', colunas(d.horas, d.horas.map(function (n, h) { return h + 'h: ' + n; }), ['0h', '6h', '12h', '18h', '23h']));
    html += cartao('Dias da semana', linhas(['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map(function (n, i) { return { n: n, v: d.semana[i], t: d.semana[i] }; })));
    html += cartao('Mais vendidos', linhas(d.produtos.map(function (p) { return { n: p.nome, v: p.qtd, t: p.qtd + ' un · ' + R(p.valor) }; })));
    html += cartao('Formas de pagamento', linhas(Object.keys(d.pagamentos).map(function (k) { return { n: k, v: d.pagamentos[k], t: d.pagamentos[k] }; })));
    html += cartao('Entrega ou retirada', linhas(Object.keys(d.entregas).map(function (k) { return { n: k === 'retirada' ? 'Retirada' : 'Entrega', v: d.entregas[k], t: d.entregas[k] }; })));
    if (d.agenda) html += cartao('Agendamentos', linhas(d.agenda.map(function (x) { return { n: x.status, v: x.n, t: x.n + ' · ' + R(x.valor) }; })));
    $('mt-corpo').innerHTML = html;
  }

  window.carregarMetricas = async function () {
    var el = $('mt-corpo'), n = ++pedido;
    if (modoVitrine) { el.innerHTML = '<p class="small muted">As métricas aparecem com a loja conectada ao servidor.</p>'; return; }
    el.innerHTML = '<p class="small muted">Carregando...</p>';
    try {
      var d = await tremIr('/api/comerciante/metricas?dias=' + dias);
      if (n === pedido) desenhar(d);
    } catch (e) { if (n === pedido) el.innerHTML = '<p class="small muted">' + esc(e.message || 'Não foi possível carregar.') + '</p>'; }
  };
  $('mt-periodo').onclick = function (ev) {
    var btn = ev.target.closest('button'); if (!btn) return;
    dias = Number(btn.dataset.dias);
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === btn); });
    window.carregarMetricas();
  };
})();
