// AF 900 — site-modelo de portfólio (https://af900.amarusfreire.com.br).
// Roteiro completo: videos/af900/roteiro.md
// Gravações brutas: "d/<trecho>.mp4" (computador, 1920×1080) e "m/<trecho>.mp4" (celular, 860×1864),
// a 60 fps, na pasta passada em --gravacoes ao renderizar.
import type { Projeto } from '../src/tipos';

export const af900: Projeto = {
  slug: 'af900',
  fps: 30,
  duracao: 15,
  fechamento: {
    palavras: ['AF 900', 'Site modelo'],
    entrada: 0.3,
    volta: 0.3,
  },
  pc: {
    largura: 1920,
    altura: 1080,
    fonte: { largura: 1920, altura: 1080 },
    trechos: [
      { nome: 'gancho', arquivo: 'd/hero.mp4', de: 0.9, dura: 2, zoom: [1, 1.04], foco: [40, 45] },
      { nome: 'talhao', arquivo: 'd/talhao.mp4', de: 1.0, dura: 2, zoom: [1.03, 1], foco: [60, 50] },
      { nome: 'colheita', arquivo: 'd/colheita.mp4', de: 0.5, dura: 2, zoom: [1, 1.04], foco: [55, 65] },
      { nome: 'desmontar', arquivo: 'd/desmontar.mp4', de: 0.3, dura: 2, zoom: [1.04, 1], foco: [55, 45] },
      { nome: 'cores', arquivo: 'd/cores.mp4', de: 0.15, dura: 2, zoom: [1, 1.03], foco: [60, 60] },
      { nome: 'numeros', arquivo: 'd/numeros.mp4', de: 0.5, dura: 3, zoom: [1.05, 1.01], foco: [20, 55] },
    ],
  },
  celular: {
    largura: 1080,
    altura: 1920,
    fonte: { largura: 860, altura: 1864 },
    trechos: [
      { nome: 'gancho', arquivo: 'm/hero.mp4', de: 0.9, dura: 2, zoom: [1, 1.04], foco: [50, 40], recorte: 0.4 },
      { nome: 'talhao', arquivo: 'm/talhao.mp4', de: 1.0, dura: 2, zoom: [1.03, 1], foco: [55, 55], recorte: 0.5 },
      { nome: 'colheita', arquivo: 'm/colheita.mp4', de: 0.5, dura: 2, zoom: [1, 1.04], foco: [50, 60], recorte: 0.45 },
      { nome: 'desmontar', arquivo: 'm/desmontar.mp4', de: 0.3, dura: 2, zoom: [1.04, 1], foco: [50, 45], recorte: 0.7 },
      { nome: 'cores', arquivo: 'm/cores.mp4', de: 0.15, dura: 2, zoom: [1, 1.03], foco: [50, 35], recorte: 0 },
      { nome: 'numeros', arquivo: 'm/numeros.mp4', de: 0.3, dura: 3, zoom: [1.05, 1.01], foco: [20, 40], recorte: 0.15 },
    ],
  },
};
