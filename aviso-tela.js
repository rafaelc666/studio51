/* Aviso de tela — componente único.
   Cada página declara no <body>:
     data-aviso="leitura"      -> "Feita para ler no celular, na vertical." (só rodapé)
     data-aviso="tela-grande"  -> "Melhor numa tela grande, na horizontal." (rodapé + faixa na tela errada) */
(function () {
  var TIPO = document.body && document.body.getAttribute('data-aviso');
  if (!TIPO) return;
  var FRASES = {
    'leitura': 'Feita para ler no celular, na vertical.',
    'tela-grande': 'Melhor numa tela grande, na horizontal.'
  };
  var frase = FRASES[TIPO];
  if (!frase) return;

  // 1) Linha discreta no rodapé (se a página tiver rodapé)
  function poeRodape() {
    var footer = document.querySelector('footer');
    if (!footer || footer.querySelector('.aviso-tela-rodape')) return;
    var p = document.createElement('p');
    p.className = 'aviso-tela-rodape';
    p.setAttribute('data-tipo', TIPO);
    p.textContent = frase;
    footer.appendChild(p);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poeRodape);
  else poeRodape();

  // 2) Faixa fechável só para páginas de tela grande, e só quando a tela é pequena
  if (TIPO !== 'tela-grande') return;
  var CHAVE = 'aviso-tela:fechado';
  var fechado = false;
  try { fechado = localStorage.getItem(CHAVE) === '1'; } catch (e) {}
  var faixa = null;

  function inadequada() {
    return window.innerWidth < 900 || (window.innerHeight > window.innerWidth && window.innerWidth < 1200);
  }
  function tira() {
    if (faixa && faixa.parentNode) faixa.parentNode.removeChild(faixa);
    faixa = null;
  }
  function mostra() {
    if (faixa || !document.body) return;
    faixa = document.createElement('div');
    faixa.className = 'aviso-tela-faixa';
    faixa.setAttribute('role', 'status');
    var p = document.createElement('p');
    p.textContent = frase + ' Abra numa tela maior, se puder.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Entendi';
    btn.addEventListener('click', function () {
      fechado = true;
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      tira();
    });
    faixa.appendChild(p);
    faixa.appendChild(btn);
    document.body.appendChild(faixa);
  }
  function avalia() {
    if (fechado) { tira(); return; }
    if (inadequada()) mostra(); else tira();
  }
  window.addEventListener('load', avalia);
  window.addEventListener('resize', avalia);
  window.addEventListener('orientationchange', avalia);
  if (document.readyState === 'complete') avalia();
})();
