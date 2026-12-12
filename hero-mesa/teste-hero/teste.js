// Teste do hero (etapa 11): entrada → mesa parada com a frase → 1ª rolagem →
// V2 (inclinação) → V3 (loop) + holograma. Na home (etapa 17) a chamada a
// HeroVideos.criar é a mesma.
(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('limpo')) document.documentElement.classList.add('sem-painel');
  if (params.has('caixas')) document.documentElement.classList.add('com-caixas');
  scrollTo(0, 0);

  // quando a entrada termina: o /js/portal-a.js tira html.is-preloading
  // (também no "Pular" e no fade de "reduzir movimento")
  const raizDoc = document.documentElement;
  const visivel = new Promise((ok) => {
    if (!raizDoc.classList.contains('is-preloading')) return ok();
    const obs = new MutationObserver(() => {
      if (!raizDoc.classList.contains('is-preloading')) { obs.disconnect(); ok(); }
    });
    obs.observe(raizDoc, { attributes: true, attributeFilter: ['class'] });
    setTimeout(ok, 7000); // trava de segurança
  });

  const formato = params.get('formato');
  const formatos = window.HeroVideos.PADRAO.formatos.filter(([ext]) => !formato || ext === formato);

  const opcoes = {
    visivel,
    formatos,
    holograma: { el: '#holograma', trilha: '#hero' }
  };
  // ?semvideo: uma pasta que não existe (simula a falha no carregamento)
  if (params.has('semvideo')) opcoes.pasta = '/hero-mesa/video/nao-existe/';
  const hero = window.HeroVideos.criar('#hero', opcoes);
  window.heroSeq = hero; // para conferir pelo console

  /* ---------- painel ---------- */
  const $ = (id) => document.getElementById(id);
  const nomes = { software: 'Software', marketing: 'Marketing', automacao: 'Automação', livre: 'livre' };
  const t0 = performance.now();
  let vistos = 0;
  const raiz = $('hero');
  ['hero:rolou', 'hero:v2', 'hero:v3', 'hero:parado'].forEach((ev) => raiz.addEventListener(ev, (e) => console.info('[hero]', ev, e.detail)));

  const atualizar = () => {
    const v = hero.atual;
    const s = ((performance.now() - t0) / 1000).toFixed(1);
    $('painel-estado').textContent = hero.estado.toUpperCase() + ' · ' + s + ' s';
    $('painel-video').textContent = v
      ? v.currentSrc.split('/').pop() + ' · q' + (hero.quadro || '–')
      : hero.estado === 'cima' ? '1-cima.webp (parada, esperando a rolagem)' : '3-frente-fim.webp (parada)';
    const h = hero.holo;
    $('painel-holo').textContent = h ? 'holograma: ' + h.modo + ' · rolagem ' + Math.round(h.progresso * 100) + '%' + (h.fase ? ' · ' + nomes[h.fase] : '') : '';
    while (vistos < hero.registro.length) {
      const r = hero.registro[vistos++];
      const li = document.createElement('li');
      const extra = Object.keys(r).filter((k) => k !== 'evento' && k !== 'ms').map((k) => k + '=' + r[k]).join(' ');
      li.textContent = (r.ms / 1000).toFixed(2) + ' s  ' + r.evento + (extra ? '  ' + extra : '');
      $('painel-registro').appendChild(li);
    }
    requestAnimationFrame(atualizar);
  };
  atualizar();
})();
