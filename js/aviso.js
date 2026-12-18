/* Aviso de "site em desenvolvimento". Para tirar: apague o <script src="/js/aviso.js"> das páginas (e do servicos/gerar.mjs). */
(function () {
  var CHAVE = 'af-aviso-dev-2';
  try { if (localStorage.getItem(CHAVE)) return; } catch (e) {}

  function montar() {
    var el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:20px', 'transform:translateX(-50%)',
      'z-index:2147483000', 'display:flex', 'align-items:center', 'gap:14px',
      'max-width:calc(100% - 32px)', 'padding:12px 14px 12px 18px',
      'background:#080D15', 'color:#F5F7FA', 'border:1px solid rgba(110,156,245,.35)',
      'border-radius:12px', 'box-shadow:0 12px 40px rgba(0,0,0,.45)',
      'font:14px/1.4 inherit', 'font-family:inherit'
    ].join(';');
    el.innerHTML =
      '<span><strong style="color:#6E9CF5">Site em construção.</strong> ' +
      'Algumas páginas ainda estão sendo finalizadas, e os valores dos serviços ainda não são definitivos: podem mudar até o lançamento.</span>';
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Entendi';
    b.style.cssText = 'flex:none;cursor:pointer;padding:7px 12px;border-radius:8px;border:0;' +
      'background:#155EE7;color:#fff;font:inherit;font-weight:600';
    b.addEventListener('click', function () {
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      el.remove();
    });
    el.appendChild(b);
    document.body.appendChild(el);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
