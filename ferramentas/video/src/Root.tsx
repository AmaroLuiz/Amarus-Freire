import React from 'react';
import { Composition } from 'remotion';
import { VideoProjeto } from './Video';
import { PROJETOS } from '../projetos';

// Uma composição por projeto e versão: "<slug>-pc" e "<slug>-celular".
export const Root: React.FC = () => (
  <>
    {PROJETOS.flatMap((p) =>
      (['pc', 'celular'] as const).map((versao) => (
        <Composition
          key={`${p.slug}-${versao}`}
          id={`${p.slug}-${versao}`}
          component={VideoProjeto}
          defaultProps={{ projeto: p, versao }}
          durationInFrames={Math.round(p.duracao * p.fps)}
          fps={p.fps}
          width={p[versao].largura}
          height={p[versao].altura}
        />
      )),
    )}
  </>
);
