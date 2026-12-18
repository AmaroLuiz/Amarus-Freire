import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Freeze,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { loadFont } from '@remotion/google-fonts/SpaceGrotesk';
import { MARCA, type Projeto, type Trecho, type Versao } from './tipos';

const { fontFamily } = loadFont('normal', { weights: ['500', '600'], subsets: ['latin', 'latin-ext'] });

const suave = Easing.inOut(Easing.sin);

/** Um trecho gravado, com o zoom lento e o enquadramento da versão. */
const Cena: React.FC<{ t: Trecho; v: Versao; fps: number; quadros: number }> = ({ t, v, fps, quadros }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, Math.max(1, quadros - 1)], t.zoom, {
    easing: suave,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const esc = Math.max(v.largura / v.fonte.largura, v.altura / v.fonte.altura);
  const w = v.fonte.largura * esc;
  const h = v.fonte.altura * esc;
  const left = (v.largura - w) * 0.5;
  const top = (v.altura - h) * (t.recorte ?? 0.5);
  const [fx, fy] = t.foco ?? [50, 50];
  return (
    <AbsoluteFill style={{ backgroundColor: MARCA.fundo, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fx}% ${fy}%` }}>
        <OffthreadVideo
          src={staticFile(t.arquivo)}
          trimBefore={Math.round(t.de * fps)}
          muted
          style={{ position: 'absolute', left, top, width: w, height: h }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Texto do fechamento: cada item entra sozinho (no máximo 2 palavras). */
const Fechamento: React.FC<{ palavras: string[]; quadros: number; v: Versao }> = ({ palavras, quadros, v }) => {
  const f = useCurrentFrame();
  const vertical = v.altura > v.largura;
  const tam = vertical ? 150 : 132;
  const cada = quadros / palavras.length;
  const entra = 8;
  const sai = 5;
  const linha = interpolate(f, [0, 12], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      {palavras.map((p, i) => {
        const a = i * cada;
        const b = a + cada;
        const ultima = i === palavras.length - 1;
        const op = interpolate(
          f,
          ultima ? [a, a + entra] : [a, a + entra, b - sai, b],
          ultima ? [0, 1] : [0, 1, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
        const y = interpolate(f, [a, a + entra], [18, 0], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <div
            key={p}
            style={{
              position: 'absolute',
              fontFamily,
              fontWeight: 600,
              fontSize: tam,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: MARCA.texto,
              opacity: op,
              transform: `translateY(${y}px)`,
              whiteSpace: 'nowrap',
            }}
          >
            {p}
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          marginTop: tam * 0.78,
          width: (vertical ? 96 : 84) * linha,
          height: vertical ? 6 : 5,
          borderRadius: 3,
          backgroundColor: MARCA.azul,
        }}
      />
    </AbsoluteFill>
  );
};

export const VideoProjeto: React.FC<{ projeto: Projeto; versao: 'pc' | 'celular' }> = ({ projeto, versao }) => {
  const v = projeto[versao];
  const { fps } = projeto;
  const total = Math.round(projeto.duracao * fps);
  const f = useCurrentFrame();

  // trechos em sequência, com cortes secos
  let cursor = 0;
  const cenas = v.trechos.map((t) => {
    const q = Math.round(t.dura * fps);
    const el = (
      <Sequence key={t.nome} from={cursor} durationInFrames={q} name={t.nome}>
        <Cena t={t} v={v} fps={fps} quadros={q} />
      </Sequence>
    );
    cursor += q;
    return el;
  });

  const inicioFecho = cursor;
  const qEntrada = Math.round(projeto.fechamento.entrada * fps);
  const qVolta = Math.round(projeto.fechamento.volta * fps);
  const qTexto = total - inicioFecho - qEntrada - qVolta;

  // o fundo da marca cobre o último trecho e fica até a volta
  const fundo = interpolate(f, [inicioFecho, inicioFecho + qEntrada], [0, 1], {
    easing: suave,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // o último trecho continua rodando por baixo do dissolve
  const ultimo = v.trechos[v.trechos.length - 1];
  const qUltimo = Math.round(ultimo.dura * fps);
  const primeiro = v.trechos[0];
  const qPrimeiro = Math.round(primeiro.dura * fps);
  const volta = interpolate(f, [total - qVolta, total - 1], [0, 1], {
    easing: suave,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: MARCA.fundo }}>
      {cenas}
      <Sequence from={inicioFecho} durationInFrames={qEntrada} name="ultimo-continua">
        <Cena
          t={{ ...ultimo, de: ultimo.de + ultimo.dura, zoom: [ultimo.zoom[1], ultimo.zoom[1]] }}
          v={v}
          fps={fps}
          quadros={qEntrada}
        />
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: MARCA.fundo, opacity: f >= inicioFecho ? fundo : 0 }} />
      <Sequence from={inicioFecho + qEntrada} durationInFrames={qTexto} name="fechamento">
        <Fechamento palavras={projeto.fechamento.palavras} quadros={qTexto} v={v} />
      </Sequence>
      <Sequence from={total - qVolta} durationInFrames={qVolta} name="volta-ao-inicio">
        <AbsoluteFill style={{ opacity: volta }}>
          <Freeze frame={0}>
            <Cena t={primeiro} v={v} fps={fps} quadros={qPrimeiro} />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
