// O Primeiro Corte (一の太刀) — modelo de portfólio: experiência 3D guiada pela rolagem.
// Roteiro completo: videos/primeiro-corte/roteiro.md
// Gravações brutas: "d/<trecho>.mp4" (computador, 1920×1080) e "m/<trecho>.mp4" (celular, 860×1864),
// a 60 fps, na pasta passada em --gravacoes ao renderizar.
import type { Projeto } from '../src/tipos';

export const primeiroCorte: Projeto = {
  slug: 'primeiro-corte',
  fps: 30,
  duracao: 15,
  fechamento: {
    palavras: ['Primeiro Corte', 'Imersão 3D'],
    entrada: 0.3,
    volta: 0.3,
  },
  pc: {
    largura: 1920,
    altura: 1080,
    fonte: { largura: 1920, altura: 1080 },
    trechos: [
      { nome: 'gancho', arquivo: 'd/gancho.mp4', de: 0, dura: 2, zoom: [1, 1.04], foco: [50, 45] },
      { nome: 'forja', arquivo: 'd/forja.mp4', de: 1.0, dura: 2, zoom: [1.03, 1], foco: [40, 50] },
      { nome: 'torii', arquivo: 'd/torii.mp4', de: 1.0, dura: 2, zoom: [1, 1.04], foco: [60, 55] },
      { nome: 'golpe', arquivo: 'd/golpe.mp4', de: 1.0, dura: 2, zoom: [1.04, 1], foco: [35, 50] },
      { nome: 'katana', arquivo: 'd/katana.mp4', de: 1.0, dura: 2, zoom: [1, 1.03], foco: [50, 50] },
      { nome: 'prova', arquivo: 'd/prova.mp4', de: 0.2, dura: 3, zoom: [1.05, 1.01], foco: [92, 50] },
    ],
  },
  celular: {
    largura: 1080,
    altura: 1920,
    fonte: { largura: 860, altura: 1864 },
    trechos: [
      { nome: 'gancho', arquivo: 'm/gancho.mp4', de: 0, dura: 2, zoom: [1, 1.04], foco: [50, 45], recorte: 0.5 },
      { nome: 'forja', arquivo: 'm/forja.mp4', de: 1.0, dura: 2, zoom: [1.03, 1], foco: [50, 50], recorte: 0.5 },
      { nome: 'torii', arquivo: 'm/torii.mp4', de: 1.0, dura: 2, zoom: [1, 1.04], foco: [50, 55], recorte: 0.5 },
      { nome: 'golpe', arquivo: 'm/golpe.mp4', de: 1.0, dura: 2, zoom: [1.04, 1], foco: [50, 50], recorte: 0.5 },
      { nome: 'katana', arquivo: 'm/katana.mp4', de: 1.0, dura: 2, zoom: [1, 1.03], foco: [50, 45], recorte: 0.5 },
      { nome: 'prova', arquivo: 'm/prova.mp4', de: 0.2, dura: 3, zoom: [1.05, 1.01], foco: [50, 55], recorte: 0.5 },
    ],
  },
};
