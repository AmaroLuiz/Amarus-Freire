// Teste de hero: entrada do texto + vídeo de fundo carregado só depois do texto.
(() => {
  const raiz = document.documentElement;
  raiz.classList.add('js');
  requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('pronto')));

  const video = document.querySelector('.hero__video');
  const pausa = document.querySelector('.hero__pausa');
  if (!video) return;

  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const economia = navigator.connection && navigator.connection.saveData;
  if (calmo || economia) return; // fica só a imagem parada

  // O vídeo entra depois que a página carregou, para o título aparecer primeiro.
  // Se o arquivo ainda não existe, fica a imagem provisória.
  const carregar = async () => {
    const opcoes = [
      ['video/webm', video.dataset.webm],
      ['video/mp4', video.dataset.mp4],
    ].filter(([tipo, src]) => src && video.canPlayType(tipo));

    for (const [, src] of opcoes) {
      try {
        const r = await fetch(src, { method: 'HEAD' });
        if (!r.ok) continue;
        video.src = src;
        await video.play();
        pausa.hidden = false;
        return;
      } catch (e) { /* tenta o próximo */ }
    }
  };

  if (document.readyState === 'complete') carregar();
  else addEventListener('load', carregar, { once: true });

  pausa.addEventListener('click', () => {
    const parar = !video.paused;
    parar ? video.pause() : video.play();
    pausa.setAttribute('aria-label', parar ? 'Tocar vídeo de fundo' : 'Pausar vídeo de fundo');
    pausa.innerHTML = parar
      ? '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/></svg>';
  });

  // Economiza bateria: pausa quando o hero sai da tela.
  new IntersectionObserver(([e]) => {
    if (!video.src || pausa.getAttribute('aria-label').startsWith('Tocar')) return;
    e.isIntersecting ? video.play().catch(() => {}) : video.pause();
  }).observe(video);
})();
