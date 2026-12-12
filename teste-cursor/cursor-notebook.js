/* Cursor notebook — o mouse vira um notebook que solta código ao andar.
   Uso: incluir cursor-notebook.css + este arquivo. Seções de fundo claro
   podem ganhar data-nbc-light para o código cair em cores escuras. */
(() => {
    'use strict';

    if (!matchMedia('(pointer: fine)').matches) return; // toque: cursor normal
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- o código que vai caindo, na ordem ---------- */
    const SNIPPET = [
        'const site = new Projeto({ cliente: "você", cidade: "Goioerê" });',
        'site.design().codigo().publicar();',
        'if (visitante.gostou) { return "orçamento"; }',
        '<section class="hero"><h1>Amarus Freire</h1></section>',
        'git commit -m "detalhe a detalhe" && git push',
        'npm run build // 100%',
        'function vender() { return site.rapido && site.bonito; }',
        'await automacao.whatsapp("novo lead");',
    ].join('  ');

    const KW = new Set(['const', 'let', 'new', 'if', 'return', 'function', 'await', 'class', 'git', 'npm', 'run', 'commit', 'push', 'build']);
    const RE = /"[^"]*"|\/\/[^\n]*|<\/?[a-z0-9]+|\/?>|\d+%?|[A-Za-zÀ-ÿ_$][\wÀ-ÿ$]*(?:\(\))?|&&|=>|[{}()[\];.,=:!-]/g;

    const tokens = (SNIPPET.match(RE) || []).map(t => {
        let type = 'id';
        if (t[0] === '"') type = 'str';
        else if (t.startsWith('//')) type = 'punct';
        else if (t[0] === '<' || t === '>' || t === '/>') type = 'tag';
        else if (/^\d/.test(t)) type = 'num';
        else if (KW.has(t)) type = 'kw';
        else if (/\($/.test(t) || /\(\)$/.test(t)) type = 'fn';
        else if (/^[{}()[\];.,=:!&-]+$/.test(t) || t === '=>') type = 'punct';
        return { t, type };
    });
    // une pontuação solta ao token anterior ("({", ");") para o rastro ler como código
    const stream = [];
    tokens.forEach(tok => {
        const last = stream[stream.length - 1];
        if (tok.type === 'punct' && last && last.t.length < 6 && last.type === 'punct') last.t += tok.t;
        else stream.push({ ...tok });
    });
    let cursorIdx = 0;
    const nextToken = () => stream[cursorIdx++ % stream.length];

    /* ---------- monta a camada ---------- */
    const root = document.documentElement;
    const layer = document.createElement('div');
    layer.className = 'nbc is-out';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
        <div class="nbc__laptop">
            <svg viewBox="0 0 44 32" xmlns="http://www.w3.org/2000/svg">
                <rect class="nbc__light" x="2" y="1" width="40" height="26" rx="6" filter="url(#nbc-blur)"/>
                <rect class="nbc__lid" x="4" y="1" width="36" height="23" rx="2.5"/>
                <rect class="nbc__screen" x="6.5" y="3.5" width="31" height="18" rx="1"/>
                <g class="nbc__code">
                    <rect x="9" y="6.4" width="14" height="1.7" rx=".8"/>
                    <rect x="11.5" y="10" width="19" height="1.7" rx=".8"/>
                    <rect x="11.5" y="13.6" width="11" height="1.7" rx=".8"/>
                    <rect x="9" y="17.2" width="7" height="1.7" rx=".8"/>
                </g>
                <text class="nbc__glyph" x="22" y="15.4" text-anchor="middle">&lt;/&gt;</text>
                <rect class="nbc__base" x="0" y="25" width="44" height="3.4" rx="1.7"/>
                <rect class="nbc__notch" x="18" y="25" width="8" height="1.2" rx=".6"/>
                <defs><filter id="nbc-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
            </svg>
        </div>`;

    const POOL = reduced ? 0 : 56;
    const parts = [];
    for (let i = 0; i < POOL; i++) {
        const el = document.createElement('span');
        el.className = 'nbc__tok';
        layer.appendChild(el);
        parts.push({ el, alive: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, age: 0, life: 1 });
    }

    const mount = () => {
        document.body.appendChild(layer);
        root.classList.add('nbc-on');
    };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    const laptop = layer.querySelector('.nbc__laptop');

    /* ---------- estado ---------- */
    const CLICKABLE = 'a, button, [role="button"], input, select, textarea, label, summary, [data-cursor]';
    let mx = -200, my = -200;
    let lastX = mx, lastY = my;
    let tilt = 0, scale = 1, scaleTarget = 1;
    let travel = 0;
    let hovering = false, down = false;
    let raf = 0, lastT = 0, idleFrames = 0;

    const isLightAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return !!(el && el.closest('[data-nbc-light]'));
    };

    const spawn = (x, y, vx, vy, light) => {
        const p = parts.find(q => !q.alive);
        if (!p) return;
        const tok = nextToken();
        p.el.textContent = tok.t;
        p.el.className = `nbc__tok nbc__tok--${tok.type}${light ? ' is-light' : ''}`;
        Object.assign(p, {
            alive: true, x, y, vx, vy,
            rot: (Math.random() - 0.5) * 20,
            vr: (Math.random() - 0.5) * 4,
            age: 0,
            life: 900 + Math.random() * 700,
        });
    };

    // ponto de onde o código sai: o centro da tela do notebook
    const screenPoint = () => ({ x: mx + 16, y: my + 10 });

    const frame = t => {
        const dt = Math.min(48, lastT ? t - lastT : 16.7);
        lastT = t;
        const f = dt / 16.7;

        // notebook: fica exatamente no mouse (precisão) e só inclina com a velocidade
        const vx = mx - lastX;
        lastX = mx; lastY = my;
        const tiltTarget = Math.max(-16, Math.min(16, vx * 0.9));
        tilt += (tiltTarget - tilt) * Math.min(1, 0.14 * f);
        scale += (scaleTarget - scale) * Math.min(1, 0.25 * f);
        laptop.style.transform = `translate3d(${mx - 4}px, ${my - 1}px, 0) rotate(${(-6 + tilt).toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        // pedaços de código: sobem um pouco, caem com gravidade e somem
        let alive = 0;
        for (const p of parts) {
            if (!p.alive) continue;
            p.age += dt;
            if (p.age >= p.life) {
                p.alive = false;
                p.el.style.opacity = 0;
                continue;
            }
            alive++;
            p.vy += 0.075 * f;
            p.vx *= Math.pow(0.985, f);
            p.x += p.vx * f;
            p.y += p.vy * f;
            p.rot += p.vr * f;
            const k = p.age / p.life;
            const pop = Math.min(1, p.age / 140);
            p.el.style.opacity = ((1 - k * k) * pop).toFixed(3);
            p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot.toFixed(1)}deg) scale(${(0.6 + 0.4 * pop).toFixed(3)})`;
        }

        // sem nada vivo e o notebook parado: desliga o loop até o próximo movimento
        const settled = Math.abs(tilt - tiltTarget) < 0.05 && Math.abs(scale - scaleTarget) < 0.002;
        idleFrames = !alive && settled ? idleFrames + 1 : 0;
        raf = idleFrames > 3 ? 0 : requestAnimationFrame(frame);
    };

    const wake = () => {
        if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); }
    };

    const setScale = () => { scaleTarget = down ? 0.86 : hovering ? 1.18 : 1; };

    window.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const first = mx < -100;
        const dx = e.clientX - mx, dy = e.clientY - my;
        mx = e.clientX;
        my = e.clientY;
        if (first) { lastX = mx; lastY = my; }
        layer.classList.remove('is-out');

        const h = !!(e.target.closest && e.target.closest(CLICKABLE));
        if (h !== hovering) {
            hovering = h;
            layer.classList.toggle('is-hov', h);
            setScale();
        }

        // um pedaço de código a cada ~26px percorridos (no máximo 3 por evento)
        if (POOL && !first) {
            travel += Math.hypot(dx, dy);
            let n = 0;
            if (travel >= 26) {
                const sp = screenPoint();
                const light = isLightAt(sp.x, sp.y);
                while (travel >= 26 && n < 3) {
                    travel -= 26;
                    n++;
                    spawn(
                        sp.x + (Math.random() - 0.5) * 10,
                        sp.y + (Math.random() - 0.5) * 6,
                        -Math.max(-40, Math.min(40, dx)) * 0.12 + (Math.random() - 0.5) * 1.2,
                        -1.4 - Math.random() * 1.2,
                        light,
                    );
                }
                travel = Math.min(travel, 26);
            }
        }
        wake();
    }, { passive: true });

    // clique: o notebook "aperta" e solta uma rajada de código em leque
    window.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse') return;
        down = true;
        setScale();
        if (POOL) {
            const sp = screenPoint();
            const light = isLightAt(sp.x, sp.y);
            for (let i = 0; i < 8; i++) {
                const a = -Math.PI / 2 + (i / 7 - 0.5) * Math.PI * 0.9;
                const v = 2.6 + Math.random() * 1.4;
                spawn(sp.x, sp.y, Math.cos(a) * v, Math.sin(a) * v, light);
            }
        }
        wake();
    });

    window.addEventListener('pointerup', () => { down = false; setScale(); wake(); });

    document.addEventListener('mouseleave', () => layer.classList.add('is-out'));
    document.addEventListener('mouseenter', () => layer.classList.remove('is-out'));
    window.addEventListener('blur', () => layer.classList.add('is-out'));
})();
