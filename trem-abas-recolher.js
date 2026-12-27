/* Abas de painel podem recolher o conteúdo sem perder os controles dinâmicos. */
(function () {
  function prepararAbas() {
    document.querySelectorAll('section[id^="tab-"]').forEach(function (sec) {
      if (sec.querySelector(':scope > details.tab-expansivel')) return;
      var heading = sec.querySelector(':scope > h1, :scope > h2, :scope > h3');
      var label = heading ? heading.textContent.trim() : (sec.getAttribute('aria-label') || sec.id.replace(/^tab-/, '').replace(/-/g, ' '));
      var details = document.createElement('details');
      details.className = 'tab-expansivel';
      details.open = true;
      var summary = document.createElement('summary');
      summary.className = 'tab-expansivel-titulo';
      summary.innerHTML = '<span>' + label + '</span><span class="tab-expansivel-acao">Recolher <i class="fa-solid fa-chevron-down"></i></span>';
      var body = document.createElement('div');
      body.className = 'tab-expansivel-corpo';
      while (sec.firstChild) body.appendChild(sec.firstChild);
      details.appendChild(summary);
      details.appendChild(body);
      sec.appendChild(details);
      details.addEventListener('toggle', function () {
        var acao = summary.querySelector('.tab-expansivel-acao');
        if (acao) acao.innerHTML = details.open ? 'Recolher <i class="fa-solid fa-chevron-down"></i>' : 'Expandir <i class="fa-solid fa-chevron-right"></i>';
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prepararAbas);
  else prepararAbas();
})();
