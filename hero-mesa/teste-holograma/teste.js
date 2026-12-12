// Teste do holograma (etapa 12): a logo sobe sozinha e a rolagem conduz os focos.
// A página abre em 7,3 s do hero; em 8,3 s chama holo.iniciar() (rolar antes também inicia).
// ?foco=software|marketing|automacao|livre já abre rolada até lá, ?limpo esconde o painel,
// ?calmo simula "reduzir movimento" e ?plano a versão sem WebGL.
(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('limpo')) document.documentElement.classList.add('sem-painel');

  // A página sempre abre no topo (o navegador não deve lembrar a rolagem antiga).
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const raiz = document.getElementById('holograma');
  const holo = Holograma.criar(raiz, {
    midia: '#fundo',
    trilha: '.holo-trilha',
    calmo: params.has('calmo') ? true : null,
    plano: params.has('plano')
  });
  window.holo = holo; // para mexer pelo console

  const elTempo = document.getElementById('painel-tempo');
  const elFase = document.getElementById('painel-fase');
  const elEvento = document.getElementById('painel-evento');
  const nomes = { software: 'Software', marketing: 'Marketing', automacao: 'Automação', livre: 'livre' };

  const foco = params.get('foco');
  if (foco !== null) {
    // espera o 3D para não mostrar a versão plana no print
    holo.pronto.then(() => {
      holo.iniciar();
      holo.rolarPara(foco || null, true);
    });
  } else {
    scrollTo(0, 0);
    setTimeout(() => holo.iniciar(), 1000);
  }

  document.querySelectorAll('[data-fase]').forEach((b) => {
    b.addEventListener('click', () => holo.rolarPara(b.dataset.fase || null));
  });

  const registrar = (txt) => { elEvento.textContent = txt; };
  raiz.addEventListener('holograma:pronto', (e) => registrar('pronto (' + e.detail.modo + ')'));
  raiz.addEventListener('holograma:inicio', () => registrar('holograma:inicio (a logo sobe)'));
  raiz.addEventListener('holograma:foco', (e) => registrar('holograma:foco → ' + (e.detail.tema || 'nenhum')));
  raiz.addEventListener('holograma:livre', () => registrar('holograma:livre (gancho da etapa 13)'));
  raiz.addEventListener('holograma:preso', () => registrar('holograma:preso (voltou aos focos)'));

  const atualizar = () => {
    elTempo.textContent = Math.round(holo.progresso * 100) + '%';
    elFase.textContent = holo.fase ? nomes[holo.fase] : '';
    requestAnimationFrame(atualizar);
  };
  atualizar();
})();
