// injeta a abertura comum (_hero.html) no lugar de <!--HERO--> em cada entrada
import fs from 'fs';
const hero = fs.readFileSync(new URL('./_hero.html', import.meta.url), 'utf8');
for (const d of ['1-mare', '2-cortina', '3-portal', '4-galeria', '5-particulas', '6-codigo', '7-persiana', '8-contador', '9-colunas']) {
  const f = new URL(`./${d}/index.html`, import.meta.url);
  if (!fs.existsSync(f)) continue;
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<!--HERO-->[\s\S]*?<!--\/HERO-->|<!--HERO-->/, '<!--HERO-->\n' + hero + '<!--/HERO-->');
  fs.writeFileSync(f, s);
  console.log('ok', d);
}
