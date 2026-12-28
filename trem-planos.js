/* Planos oficiais e renderização do cadastro do Gestor/loja. Valores vêm de /api/planos. */
(function(){
  'use strict';
  var DESC={
    vitrine:'Até 10 produtos ativos. Sem entregador vinculado; utilize entregadores parceiros do Trem de Tudo. Teste grátis de 30 dias. Preço promocional de lançamento por tempo limitado.',
    cheia:'Até 25 produtos ativos e 1 entregador vinculado. Teste grátis de 30 dias. Preço promocional de lançamento por tempo limitado.',
    vip:'Produtos e entregadores ilimitados, com destaque VIP na plataforma. Teste grátis de 30 dias. Preço promocional de lançamento por tempo limitado.',
    prof:'Até 5 serviços publicados. Consulte o valor mensal exibido.',
    destaque_serv:'Serviços ilimitados com destaque na vitrine de serviços. Consulte o valor mensal exibido.'
  };
  function dinheiro(centavos){return ((Number(centavos)||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  var pacoteData=[];
  var labels={vitrine:'Vitrine',cheia:'Loja Cheia',vip:'Shopping VIP',prof:'Profissional',destaque_serv:'Destaque'};
  function updateCadastro(){
    var descBox=document.getElementById('c-pacote-descricao'),sel=document.getElementById('c-pacote');
    if(descBox&&sel)descBox.textContent=DESC[sel.value]||'';
    if(!pacoteData.length){if(sel)sel.addEventListener('change',function(){var d=document.getElementById('c-pacote-descricao');if(d)d.textContent=DESC[this.value]||'';});}
    var select=document.getElementById('c-pacote'),tipo=document.getElementById('c-tipo'),hint=document.getElementById('c-pacote-hint');
    if(hint)hint.textContent='Teste grátis de 30 dias. Preço promocional de lançamento por tempo limitado; o preço regular será informado antes da contratação ou renovação.';
    if(!select||!pacoteData.length)return;
    var grupo=tipo&&tipo.value==='agenda'?'agenda':'pedido';
    var aceitos=pacoteData.filter(function(p){return p.tipo===grupo;});
    var atual=select.value;
    select.innerHTML=aceitos.map(function(p){return '<option value="'+p.id+'">'+(labels[p.id]||p.nome)+'</option>';}).join('');
    if(aceitos.some(function(p){return p.id===atual;}))select.value=atual;
    var p=aceitos.find(function(x){return x.id===select.value;})||aceitos[0];
    if(!p)return;
    var nome=document.getElementById('c-pacote-titulo'),preco=document.getElementById('c-pacote-preco'),desc=document.getElementById('c-pacote-descricao');
    if(nome)nome.textContent=labels[p.id]||p.nome;
    if(preco)preco.textContent=dinheiro(p.valor_centavos)+' / mês';
    if(desc)desc.textContent=DESC[p.id]||'Plano mensal.';
  }
  window.cTipoPlano=updateCadastro;
  window.TremPlanos={descricao:function(id){return DESC[id]||'Plano mensal.';},preco:dinheiro};
  window.addEventListener('DOMContentLoaded',function(){
    updateCadastro();
    if(!window.api||!api.on())return;
    api.ir('/api/planos',{semToken:true}).then(function(d){pacoteData=d.pacotes||[];updateCadastro();}).catch(function(){
      // Keep safe preset labels/descriptions visible in localhost/offline demo.
      pacoteData=[{id:'vitrine',tipo:'pedido',nome:'Vitrine',valor_centavos:3990},{id:'cheia',tipo:'pedido',nome:'Loja Cheia',valor_centavos:5990},{id:'vip',tipo:'pedido',nome:'Shopping VIP',valor_centavos:7990},{id:'prof',tipo:'agenda',nome:'Profissional',valor_centavos:1990},{id:'destaque_serv',tipo:'agenda',nome:'Destaque',valor_centavos:2990}];
      updateCadastro();
    });
  });
  window.cTipoPlano=updateCadastro;
})();
