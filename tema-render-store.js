/* Load approved themes for home, manager, store dashboard and customer store modal. */
(function(){
  function use(data){
    if(!window.TremTemas||!data)return;
    var themes=data.temas||[];
    if(themes.length){var merged={};themes.slice().reverse().forEach(function(t){Object.assign(merged,t.config||{});});window.TremTemas.apply(merged,{persist:false});}
    else window.TremTemas.undo();
  }
  window.TremTemaLoja={load:function(storeId){
    if(!window.api||!api.on())return Promise.resolve();
    var q='/api/temas/ativos'+(storeId?'?alvo_id='+encodeURIComponent(storeId):'');
    return api.ir(q,{semToken:!storeId}).then(use).catch(function(){});
  }};
  if(/index\.html$/.test(location.pathname))window.addEventListener('DOMContentLoaded',function(){window.TremTemaLoja.load(0);});
  if(/gestor\.html$/.test(location.pathname))window.addEventListener('tt:gestor-login',function(){window.TremTemaLoja.load(0);});
  if(/loja\.html$/.test(location.pathname))window.addEventListener('tt:loja-login',function(ev){var id=ev.detail&&Number(ev.detail.id);if(id)window.TremTemaLoja.load(id);});
  window.addEventListener('tt:store-open',function(ev){var id=ev.detail&&Number(ev.detail.id);if(id)window.TremTemaLoja.load(id);});
  window.addEventListener('tt:theme-global-changed',function(){window.TremTemaLoja.load(0);});
  if(/loja\.html$/.test(location.pathname)){
    var tentar=function(n){if(!window.api||!api.temToken||!api.temToken()){if(n<24)setTimeout(function(){tentar(n+1);},500);return;}api.ir('/api/comerciante/loja').then(function(d){var id=Number(d.loja&&d.loja.id)||0;if(id)window.TremTemaLoja.load(id);}).catch(function(){});};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){tentar(0);});else tentar(0);
  }
})();
