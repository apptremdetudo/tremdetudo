/* trem-onibus.js: horários da Transnova dentro do app.
   Fonte: onibus.online/empresas/transnova (prints de 26/12/2026).
   Ordem de cada sentido: [dias úteis, sábados, domingos e feriados]. */
(function () {
  'use strict';
  var L = [
    ['01', 'Novo Horizonte / Cidade Nova via São Geraldo', [
      ['Cidade Nova', '00:05 05:30 05:45 05:50 05:55 06:05 07:00 07:30 08:10 08:45 09:20 10:20 11:00 11:50 12:05 12:40 13:25 14:20 15:00 15:40 16:45 17:30 18:00 18:05 18:10 18:40 19:10 21:00', '05:55 07:00 08:00 09:05 10:10 11:10 12:10 13:10 14:10 15:10 16:10 17:10 18:10 20:00', '05:55 07:45 09:40 11:35 13:25 15:20 17:15 19:10'],
      ['Novo Horizonte (E. Frei Anselmo)', '05:15 05:40 06:20 07:00 07:25 08:10 09:15 09:55 10:30 11:10 11:30 12:05 12:30 13:10 13:50 14:35 15:35 16:10 16:45 16:55 17:00 18:00 18:05 19:05 20:00 21:00 22:25 22:35', '05:10 05:55 07:00 08:05 09:05 10:10 11:10 12:10 13:10 14:10 15:10 16:10 17:10 19:05', '05:10 06:50 08:40 10:40 12:30 14:25 16:20']]],
    ['02', 'Romeu Duarte / Gamas via Capão', [
      ['Gamas', '05:20 05:35 05:40 05:45 05:55 06:20 07:30 08:10 09:20 10:00 10:50 11:20 12:00 12:05 12:45 13:30 14:05 14:45 15:15 16:05 16:40 17:00 18:00 19:00 19:55 21:40', '05:35 05:55 07:30 08:10 09:00 10:00 11:00 11:55 13:00 13:55 14:50 16:00 18:00 19:50', '05:50 07:25 09:15 11:00 12:40 14:15 16:00 18:00 19:50'],
      ['Romeu Duarte', '06:40 07:20 08:30 09:10 10:00 10:20 10:50 11:50 12:00 12:20 13:15 13:50 14:30 15:10 15:45 16:00 16:45 17:00 17:40 18:05 19:05 21:00 22:10', '06:40 07:20 08:00 08:30 09:10 10:05 11:00 12:00 13:00 14:00 15:10 17:00 19:00', '06:40 08:15 10:15 11:50 13:25 15:10 17:00 19:00']]],
    ['03', 'Romeu Duarte / Concesso Elias via Planalto', [
      ['Concesso Elias', '05:35 06:15 06:50 07:35 08:30 09:40 10:40 11:55 12:00 12:15 12:55 13:55 14:55 16:00 17:25 18:10 19:15 22:20', '05:50 06:50 08:30 09:40 10:40 11:40 13:40 15:40 17:40', '06:10 08:30 12:15 13:55 17:40'],
      ['Romeu Duarte', '06:40 07:25 08:35 09:35 10:45 11:25 11:55 12:55 13:55 15:00 15:55 16:55 17:00 17:25 18:20 19:00 20:05 22:25', '07:40 09:35 10:40 11:40 12:40 14:40 16:40', '07:20 11:25 13:05 16:45']]],
    ['04', 'Sunset / Maria Luiza / Santa Sara / Maria Rita', [
      ['Maria Rita', '05:55 06:00 07:15 13:30 15:50 18:10', '06:00', ''],
      ['Sunset', '12:05 14:45 17:00 17:10 18:00 22:00 22:25', '12:00', '']]],
    ['05', 'Boa Vista / Veredas da Serra via Jardim do Lago', [
      ['Boa Vista', '05:30 05:55 06:00 06:05 07:15 08:20 09:15 10:15 11:15 12:05 13:30 14:45 15:45 16:45 18:05 18:55 19:45 21:00', '05:50 07:30 08:30 09:30 10:30 11:45 12:45 14:40 17:00 18:45', '06:10 08:10 09:45 11:50 14:45 17:00 18:45'],
      ['Veredas da Serra', '05:20 06:15 07:20 08:15 09:15 10:15 11:15 12:10 13:45 14:45 15:55 16:50 17:00 18:00 19:00 20:20 22:00', '06:45 07:30 08:30 09:30 10:45 11:45 12:45 13:45 16:10 18:00', null]]],
    ['07', 'Concesso Elias / São José', [
      ['Concesso Elias', '06:30 11:25 12:20 14:35 18:20 22:25', '', ''],
      ['São José', '07:40 13:35 16:10 17:30 22:30', '', '']]],
    ['08', 'Rodoviária / Areias via Jardim do Lago', [
      ['Areias', '05:50 05:55 12:20 13:20 15:45 18:15', '06:00 12:00 15:40', '10:40 15:40'],
      ['Rodoviária', '05:15 11:10 12:10 14:45 17:00 17:25 22:00', '05:20 11:30 14:50', '10:00 15:00']]],
    ['09', 'Cafezal / Barretos via Pouso Alegre', [
      ['Barretos', '05:40 05:50 11:50 13:10 16:00 18:10', '08:00 13:20 16:50', ''],
      ['Cafezal', '05:15 11:20 12:10 15:00 17:00 22:25', '07:10 12:30 16:00', '']]],
    ['10', 'Dona Zeli / Cafezal / São José', [
      ['Cafezal', '06:20 10:45 11:25 15:50 17:00 18:00 22:30', '', ''],
      ['São José', '05:55 06:50 12:10 16:50 18:30', '', '']]]
  ];
  var DIAS = ['Dias úteis', 'Sábados', 'Dom. e feriados'];
  var linha = 0, dia = 0;

  function hoje() { var d = new Date().getDay(); return d === 0 ? 2 : d === 6 ? 1 : 0; }
  function agora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function desenhar(c) {
    var l = L[linha], h = agora();
    var html = '<label class="small bold">Linha</label><select style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--ink,#111);font:inherit;margin:4px 0 10px">' +
      L.map(function (x, i) { return '<option value="' + i + '"' + (i === linha ? ' selected' : '') + '>' + x[0] + ' - ' + x[1] + '</option>'; }).join('') + '</select>' +
      '<div style="display:flex;gap:6px">' + DIAS.map(function (n, i) {
        return '<button type="button" data-dia="' + i + '" class="btn btn-xs ' + (i === dia ? 'btn-primary' : 'btn-ghost') + '" style="flex:1">' + n + '</button>';
      }).join('') + '</div>';
    l[2].forEach(function (s) {
      var bruto = s[dia + 1], lista = bruto ? bruto.split(' ') : [];
      /* 00:05 é depois da meia-noite: não conta como próximo durante o dia */
      var prox = dia === hoje() ? lista.filter(function (t) { return t >= h; }).sort()[0] : null;
      html += '<h4 style="margin:16px 0 8px">Partidas ' + s[0] + '</h4>';
      if (bruto === null) html += '<div class="small muted">Horário não disponível. Consulte a empresa.</div>';
      else if (!lista.length) html += '<div class="small muted">Sem horários informados para este dia.</div>';
      else html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px">' + lista.map(function (t) {
        return '<span style="text-align:center;padding:7px 0;border-radius:8px;font-variant-numeric:tabular-nums;border:1px solid var(--line,#ddd);' +
          (t === prox ? 'background:var(--brand,#00C853);color:#fff;font-weight:700' : '') + '">' + t + '</span>';
      }).join('') + '</div>';
      if (prox) html += '<div class="xs muted" style="margin-top:4px">Próxima saída: ' + prox + '</div>';
    });
    c.innerHTML = html;
    c.querySelector('select').onchange = function () { linha = Number(this.value); desenhar(c); };
    Array.prototype.forEach.call(c.querySelectorAll('[data-dia]'), function (b) {
      b.onclick = function () { dia = Number(b.getAttribute('data-dia')); desenhar(c); };
    });
  }
  window.verHorariosOnibus = function () {
    var c = document.getElementById('tt-onibus');
    if (!c) return;
    if (c.innerHTML) { c.innerHTML = ''; return; }
    dia = hoje();
    desenhar(c);
  };
})();
