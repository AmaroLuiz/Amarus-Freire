// Hero da mesa na home: entrada → mesa parada com a frase → 1ª rolagem →
// V2 (inclinação) → V3 (loop) + holograma → título e botão.
// A mesma chamada da página de teste (/hero-mesa/teste-hero/), sem o painel.
(() => {
  if (!window.HeroVideos || !document.getElementById('hero')) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // a entrada (/js/portal-a.js) tira html.is-preloading quando termina
  const raizDoc = document.documentElement;
  const visivel = new Promise((ok) => {
    if (!raizDoc.classList.contains('is-preloading')) return ok();
    const obs = new MutationObserver(() => {
      if (!raizDoc.classList.contains('is-preloading')) { obs.disconnect(); ok(); }
    });
    obs.observe(raizDoc, { attributes: true, attributeFilter: ['class'] });
    setTimeout(ok, 7000); // trava de segurança
  });

  window.HeroVideos.criar('#hero', {
    visivel,
    holograma: { el: '#holograma', trilha: '#hero' }
  });
})();
