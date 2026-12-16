/* Gera as imagens de compartilhamento (1200 x 630) a partir de og.html.
   Uso: node ferramentas/og/render.mjs   (precisa do Chrome e do ffmpeg)
   Saída: os .jpg direto nos lugares que as páginas usam. Para mudar um
   texto, edite a lista abaixo e rode de novo. */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const AQUI = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const itens = {
  home: { t: 'Sua empresa merece <em>tecnologia de grande empresa.</em>', l: 'Sites, marketing e automação feitos sob medida.', p: 'Pedir orçamento' },
  servicos: { t: 'Tudo o que sua empresa precisa para <em>avançar.</em>', l: 'Software, marketing e automação para empresas de Goioerê e região.', p: 'Ver os serviços', s: 'Serviços' },
  software: { t: 'Sua empresa merece ir <em>além do possível.</em>', l: 'Sites, sistemas web, 3D, landing pages, dashboards e plataformas.', p: 'Pedir orçamento', s: 'Software' },
  marketing: { t: 'Sua marca merece ser <em>lembrada.</em>', l: 'Vídeos motion, redes sociais, identidade visual, tráfego pago e Google.', p: 'Pedir orçamento', s: 'Marketing' },
  automacao: { t: 'Menos esforço, <em>mais resultado.</em>', l: 'WhatsApp, leads, processos e integrações automáticos com n8n.', p: 'Pedir orçamento', s: 'Automação' },
  projetos: { t: 'Feito em <em>Goioerê.</em>', l: 'Sites, marcas, sistemas e automação para empresas de Goioerê e região.', p: 'Ver os projetos', s: 'Projetos' },
  comecar: { t: 'Monte o seu <em>projeto.</em>', l: 'Escolha o que sua empresa precisa e leve tudo pronto para o WhatsApp.', p: 'Começar agora', s: 'Começar projeto' },
};
const DESTINO = {
  home: 'imagens/og-home.jpg', comecar: 'imagens/og-comecar.jpg', projetos: 'projetos/img/og-projetos.jpg',
  servicos: 'servicos/midia/og-servicos.jpg', software: 'servicos/midia/og-software.jpg',
  marketing: 'servicos/midia/og-marketing.jpg', automacao: 'servicos/midia/og-automacao.jpg'
};
const RAIZ = path.join(AQUI, '..', '..');
for (const [nome, o] of Object.entries(itens)) {
  const url = 'file:///' + path.join(AQUI, 'og.html').replace(/\\/g, '/') + '?' + new URLSearchParams(o);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=6000', '--screenshot=' + path.join(AQUI, nome + '.png'), url], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(AQUI, nome + '.png'), '-q:v', '3', path.join(RAIZ, DESTINO[nome])]);
  fs.unlinkSync(path.join(AQUI, nome + '.png'));
  console.log('ok', DESTINO[nome]);
}
