/* Cursor notebook — o mouse vira um notebook. Sobre qualquer coisa
   clicável ele encolhe, para não tampar o botão, e a tela acende em azul com "</>".
   Uso: incluir cursor-notebook.css + este arquivo. */
(() => {
    'use strict';

    if (!matchMedia('(pointer: fine)').matches) return; // toque: cursor normal
    // quem pediu "reduzir movimento" no sistema fica com a seta de sempre
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* ---------- monta a camada ---------- */
    const root = document.documentElement;
    const layer = document.createElement('div');
    layer.className = 'nbc is-out';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
        <div class="nbc__laptop">
            <svg viewBox="0 0 44 32" xmlns="http://www.w3.org/2000/svg">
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
            </svg>
        </div>`;

    const mount = () => {
        document.body.appendChild(layer);
        root.classList.add('nbc-on');
    };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    /* Uma janela aberta com showModal() (ex.: o projeto em /projetos/) fica
       numa camada acima de qualquer z-index, escondendo o cursor. Enquanto
       ela estiver aberta, o cursor mora dentro dela. */
    const acompanhaJanela = () => {
        const abertas = [...document.querySelectorAll('dialog[open]')].filter(d => d.matches(':modal'));
        const casa = abertas.length ? abertas[abertas.length - 1] : document.body;
        if (layer.parentNode !== casa) casa.appendChild(layer);
        confereHover();
    };
    new MutationObserver(acompanhaJanela).observe(document.documentElement, {
        subtree: true, attributes: true, attributeFilter: ['open']
    });

    const laptop = layer.querySelector('.nbc__laptop');

    /* ---------- estado ---------- */
    // tudo que dá para clicar ou tocar: links, botões, campos e os
    // controles feitos com role (abas, opções, chaves) ou data-*
    const CLICKABLE = [
        'a[href]', 'button', 'summary', 'label', 'select', 'textarea',
        'input:not([type="hidden"])',
        '[role="button"]', '[role="link"]', '[role="tab"]', '[role="radio"]',
        '[role="checkbox"]', '[role="switch"]', '[role="menuitem"]', '[role="option"]',
        '[onclick]', '[data-cursor]', '[data-open]', '[data-wa]'
    ].join(', ');
    let mx = -200, my = -200;
    let lastX = mx;
    let tilt = 0, scale = 1, scaleTarget = 1;
    let hovering = false, down = false;
    let raf = 0, lastT = 0, idleFrames = 0;

    // campos de digitar: o notebook some e volta o cursor de texto (|)
    const TEXTO = 'textarea, [contenteditable=""], [contenteditable="true"], input:not([type]), ' +
        'input[type="text"], input[type="email"], input[type="tel"], input[type="search"], ' +
        'input[type="url"], input[type="number"], input[type="password"]';
    const marcaTexto = el => {
        const t = !!(el && el.closest && el.closest(TEXTO));
        layer.classList.toggle('is-texto', t);
    };

    const clicavel = el => {
        const alvo = el && el.closest ? el.closest(CLICKABLE) : null;
        return !!(alvo && !alvo.disabled && alvo.getAttribute('aria-disabled') !== 'true');
    };

    // sobre algo clicável o notebook encolhe (não tampa o botão) e a tela
    // acende em azul com </>
    const setScale = () => { scaleTarget = down ? (hovering ? 0.7 : 0.86) : hovering ? 0.82 : 1; };
    const marcaHover = h => {
        if (h === hovering) return;
        hovering = h;
        layer.classList.toggle('is-hov', h);
        setScale();
        wake();
    };
    // o que está debaixo do mouse muda sem o mouse mexer (rolagem, janela
    // abrindo, menu entrando): confere de novo pelo ponto
    const confereHover = () => {
        if (mx < -100) return;
        const el = document.elementFromPoint(mx, my);
        marcaTexto(el);
        marcaHover(clicavel(el));
    };

    const frame = t => {
        const dt = Math.min(48, lastT ? t - lastT : 16.7);
        lastT = t;
        const f = dt / 16.7;

        // notebook: fica exatamente no mouse (precisão) e só inclina com a velocidade
        const vx = mx - lastX;
        lastX = mx;
        const tiltTarget = Math.max(-16, Math.min(16, vx * 0.9));
        tilt += (tiltTarget - tilt) * Math.min(1, 0.14 * f);
        scale += (scaleTarget - scale) * Math.min(1, 0.25 * f);
        laptop.style.transform = `translate3d(${mx - 4}px, ${my - 1}px, 0) rotate(${(-6 + tilt).toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        // notebook parado: desliga o loop até o próximo movimento
        const settled = Math.abs(tilt - tiltTarget) < 0.05 && Math.abs(scale - scaleTarget) < 0.002;
        idleFrames = settled ? idleFrames + 1 : 0;
        raf = idleFrames > 3 ? 0 : requestAnimationFrame(frame);
    };

    function wake() {
        if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); }
    }

    window.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const first = mx < -100;
        mx = e.clientX;
        my = e.clientY;
        if (first) lastX = mx;
        layer.classList.remove('is-out');
        marcaTexto(e.target);
        marcaHover(clicavel(e.target));
        wake();
    }, { passive: true });

    let pedido = false;
    window.addEventListener('scroll', () => {
        if (pedido) return;
        pedido = true;
        requestAnimationFrame(() => { pedido = false; confereHover(); });
    }, { passive: true, capture: true });

    window.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse') return;
        down = true;
        setScale();
        wake();
    });

    window.addEventListener('pointerup', () => {
        down = false;
        setScale();
        wake();
        // o clique pode ter aberto ou fechado algo debaixo do mouse
        setTimeout(confereHover, 60);
    });

    document.addEventListener('mouseleave', () => layer.classList.add('is-out'));
    document.addEventListener('mouseenter', () => layer.classList.remove('is-out'));
    window.addEventListener('blur', () => layer.classList.add('is-out'));
})();
