// Formato do arquivo de configuração de cada projeto (projetos/<slug>.ts).
// O padrão de todos os vídeos está em PADRAO-VIDEOS.md, na raiz do site.

export type Trecho = {
  /** Nome curto, só para leitura (ex.: "gancho", "talhao"). */
  nome: string;
  /** Arquivo da gravação bruta, relativo à pasta de gravações (ex.: "d/hero.mp4"). */
  arquivo: string;
  /** Segundo da gravação bruta em que o trecho começa. */
  de: number;
  /** Quanto tempo o trecho fica no vídeo, em segundos. */
  dura: number;
  /** Zoom lento do começo ao fim do trecho (o padrão limita a 5%: entre 1 e 1.05). */
  zoom: [number, number];
  /** Ponto para onde o zoom vai, em % da tela [x, y]. Padrão: centro. */
  foco?: [number, number];
  /**
   * Quando a gravação não tem a mesma proporção do vídeo (celular 430×932 → 1080×1920),
   * a imagem cobre o quadro e sobra um pedaço. 0 = mostra o topo, 1 = mostra a base.
   */
  recorte?: number;
};

export type Versao = {
  largura: number;
  altura: number;
  /** Tamanho da gravação bruta, em pixels. */
  fonte: { largura: number; altura: number };
  trechos: Trecho[];
};

export type Projeto = {
  /** Nome da pasta em videos/ (sem acento e sem espaço). */
  slug: string;
  fps: number;
  /** Duração total em segundos (o padrão é 15). */
  duracao: number;
  fechamento: {
    /** Cada item aparece sozinho, um depois do outro. Máximo de 2 palavras por item. */
    palavras: string[];
    /** Segundos do dissolve do último trecho para o fundo da marca. */
    entrada: number;
    /** Segundos do dissolve final de volta ao 1º quadro (loop sem pulo). */
    volta: number;
  };
  pc: Versao;
  celular: Versao;
};

/** Cores e fonte da Amarus Freire (css/home.css). */
export const MARCA = {
  fundo: '#03060B',
  texto: '#F5F7FA',
  azul: '#155EE7',
};
