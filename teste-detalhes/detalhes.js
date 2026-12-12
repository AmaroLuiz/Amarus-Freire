/* Vitrine de detalhes — interações das 50 opções. */
(() => {
    'use strict';

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(pointer: fine)').matches;
    const lerp = (a, b, t) => a + (b - a) * t;

    /* =============================================================
       01 — HOVER
       ============================================================= */

    // H03 — tilt 3D
    $$('[data-tilt]').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
            card.style.setProperty('--rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
            card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
            card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
            card.classList.add('is-active');
        });
        card.addEventListener('pointerleave', () => {
            card.classList.remove('is-active');
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
        });
    });

    // H04 — holofote
    $$('[data-spot]').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--x', (e.clientX - r.left) + 'px');
            card.style.setProperty('--y', (e.clientY - r.top) + 'px');
        });
    });

    // H09 — quebra o texto em letras
    $$('[data-wave]').forEach(el => {
        const text = el.textContent.trim();
        el.setAttribute('aria-label', text);
        el.innerHTML = Array.from(text).map((c, i) => {
            const ch = c === ' ' ? ' ' : c;
            return `<span class="ch" aria-hidden="true"><span data-c="${ch}" style="--i:${i}">${ch}</span></span>`;
        }).join('');
    });

    /* =============================================================
       02 — BOTÕES
       ============================================================= */

    // B03 — magnético: o campo de atração é a área do demo inteiro
    $$('[data-magnet]').forEach(btn => {
        const field = btn.closest('.opt__demo');
        field.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            const reach = r.width * 1.1;
            if (Math.hypot(dx, dy) > reach) return release();
            btn.classList.add('is-near');
            btn.style.setProperty('--mx', (dx * 0.35) + 'px');
            btn.style.setProperty('--my', (dy * 0.35) + 'px');
            btn.style.setProperty('--tx', (dx * 0.18) + 'px');
            btn.style.setProperty('--ty', (dy * 0.18) + 'px');
        });
        const release = () => {
            btn.classList.remove('is-near');
            ['--mx', '--my', '--tx', '--ty'].forEach(p => btn.style.setProperty(p, '0px'));
        };
        field.addEventListener('pointerleave', release);
    });

    // B09 — círculo nasce no ponto de entrada e encolhe no de saída
    $$('[data-ripple]').forEach(btn => {
        const set = e => {
            const r = btn.getBoundingClientRect();
            btn.style.setProperty('--x', (e.clientX - r.left) + 'px');
            btn.style.setProperty('--y', (e.clientY - r.top) + 'px');
        };
        btn.addEventListener('pointerenter', set);
        btn.addEventListener('pointerleave', set);
    });

    /* =============================================================
       03 — CURSOR
       ============================================================= */
    const root = document.documentElement;
    const cur = $('.cur');
    const P = {
        dot: $('.cur__dot', cur),
        ring: $('.cur__ring', cur),
        mag: $('.cur__mag', cur),
        box: $('.cur__box', cur),
        label: $('.cur__label', cur),
        pillText: $('.cur__pill span', cur),
        gem: $('.cur__gem', cur),
        gemIn: $('.cur__gem-in', cur),
        lx: $('.cur__lx', cur),
        ly: $('.cur__ly', cur),
        coord: $('.cur__coord', cur),
        aura: $('.cur__aura', cur),
    };
    const trail = Array.from({ length: 12 }, (_, i) => {
        const d = document.createElement('div');
        d.className = 'cur__trail';
        d.style.opacity = (1 - i / 12).toFixed(2);
        cur.insertBefore(d, P.dot);
        return { el: d, x: -100, y: -100, s: 1 - i / 14 };
    });

    const CLICKABLE = 'a, button, [data-cursor-label], [role="button"], .tilt';
    let mode = null;
    let raf = 0;
    const m = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    const aura = { x: -100, y: -100 };
    const gem = { x: -100, y: -100 };
    const box = { x: -100, y: -100, w: 24, h: 24 };
    const mag = { x: -100, y: -100, w: 36, h: 36 };
    let hoverEl = null;
    let hoverRadius = '50%';
    let spin = 0;
    const k = reduced ? 1 : null; // com movimento reduzido nada fica "atrasado"

    const setHover = t => {
        if (t === hoverEl) return;
        hoverEl = t;
        root.classList.toggle('is-hov', !!t);
        if (t) {
            P.pillText.textContent = t.dataset.cursorLabel || (t.matches('a') ? 'Abrir' : 'Clicar');
            const br = getComputedStyle(t).borderRadius;
            hoverRadius = br && br !== '0px' ? br : '4px';
        }
    };

    const onMove = e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        m.x = e.clientX;
        m.y = e.clientY;
        cur.style.opacity = 1;
        setHover(e.target.closest ? e.target.closest(CLICKABLE) : null);
    };

    const pad = n => String(Math.round(n)).padStart(4, '0');

    const tick = () => {
        raf = requestAnimationFrame(tick);
        const t = f => k || f;
        const T = (x, y) => `translate3d(${x}px, ${y}px, 0)`;

        P.dot.style.transform = T(m.x, m.y);
        P.label.style.transform = T(m.x, m.y);

        ring.x = lerp(ring.x, m.x, t(0.16));
        ring.y = lerp(ring.y, m.y, t(0.16));
        P.ring.style.transform = T(ring.x, ring.y);

        if (mode === 'c04') {
            P.lx.style.transform = T(0, m.y);
            P.ly.style.transform = T(m.x, 0);
            P.coord.style.transform = T(m.x, m.y);
            P.coord.textContent = `X ${pad(m.x)} · Y ${pad(m.y)}`;
        }

        if (mode === 'c05') {
            let tx = m.x - 12, ty = m.y - 12, tw = 24, th = 24;
            if (hoverEl) {
                const r = hoverEl.getBoundingClientRect();
                tx = r.left - 6; ty = r.top - 6; tw = r.width + 12; th = r.height + 12;
            }
            box.x = lerp(box.x, tx, t(0.22));
            box.y = lerp(box.y, ty, t(0.22));
            box.w = lerp(box.w, tw, t(0.22));
            box.h = lerp(box.h, th, t(0.22));
            P.box.style.transform = T(box.x, box.y);
            P.box.style.width = box.w + 'px';
            P.box.style.height = box.h + 'px';
        }

        if (mode === 'c06') {
            let px = m.x, py = m.y;
            trail.forEach(p => {
                p.x = lerp(p.x, px, t(0.42));
                p.y = lerp(p.y, py, t(0.42));
                p.el.style.transform = `${T(p.x, p.y)} scale(${p.s})`;
                px = p.x; py = p.y;
            });
        }

        if (mode === 'c08') {
            let tx = m.x - 18, ty = m.y - 18, tw = 36, th = 36, rad = '50%';
            if (hoverEl) {
                const r = hoverEl.getBoundingClientRect();
                const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                // o anel "puxa" o botão de leve na direção do mouse
                const ox = (m.x - cx) * 0.12, oy = (m.y - cy) * 0.12;
                tx = r.left - 5 + ox; ty = r.top - 5 + oy; tw = r.width + 10; th = r.height + 10;
                rad = hoverRadius;
            }
            mag.x = lerp(mag.x, tx, t(0.2));
            mag.y = lerp(mag.y, ty, t(0.2));
            mag.w = lerp(mag.w, tw, t(0.2));
            mag.h = lerp(mag.h, th, t(0.2));
            P.mag.style.transform = T(mag.x, mag.y);
            P.mag.style.width = mag.w + 'px';
            P.mag.style.height = mag.h + 'px';
            P.mag.style.borderRadius = rad === '50%' ? '999px' : `calc(${rad} + 5px)`;
        }

        if (mode === 'c09') {
            aura.x = lerp(aura.x, m.x, t(0.1));
            aura.y = lerp(aura.y, m.y, t(0.1));
            P.aura.style.transform = T(aura.x, aura.y);
        }

        if (mode === 'c10') {
            gem.x = lerp(gem.x, m.x, t(0.35));
            gem.y = lerp(gem.y, m.y, t(0.35));
            P.gem.style.transform = T(gem.x, gem.y);
        }
    };

    const setCursor = next => {
        mode = next;
        $$('[data-cursor-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cursorMode === mode)));
        if (!mode) {
            delete root.dataset.cursor;
            cancelAnimationFrame(raf);
            raf = 0;
            return;
        }
        root.dataset.cursor = mode;
        // começa todo mundo já no lugar do mouse, sem "voar" do canto
        [ring, aura, gem].forEach(o => { o.x = m.x; o.y = m.y; });
        Object.assign(box, { x: m.x - 12, y: m.y - 12, w: 24, h: 24 });
        Object.assign(mag, { x: m.x - 18, y: m.y - 18, w: 36, h: 36 });
        trail.forEach(p => { p.x = m.x; p.y = m.y; });
        if (!raf && mode !== 'c07') tick();
        if (mode === 'c07') { cancelAnimationFrame(raf); raf = 0; }
    };

    if (finePointer) {
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', () => {
            root.classList.add('is-down');
            spin += 90;
            P.gemIn.style.setProperty('--spin', spin + 'deg');
        });
        window.addEventListener('pointerup', () => root.classList.remove('is-down'));
        document.addEventListener('mouseleave', () => { cur.style.opacity = 0; });
    }

    $$('[data-cursor-mode]').forEach(b => {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', e => {
            if (!finePointer) return;
            m.x = e.clientX; m.y = e.clientY;
            setCursor(mode === b.dataset.cursorMode ? null : b.dataset.cursorMode);
        });
    });

    /* =============================================================
       04 — NAVBAR
       ============================================================= */
    const SECS = [
        { tag: 'Início', title: 'Sites e sistemas que vendem.', term: 'inicio' },
        { tag: 'Projetos', title: 'Trabalhos recentes em Goioerê.', term: 'projetos' },
        { tag: 'Quem somos', title: 'Três pessoas, um estúdio.', term: 'quem-somos' },
        { tag: 'Contato', title: 'Vamos conversar sobre o seu projeto.', term: 'contato' },
    ];
    const fake = SECS.map(s => `
        <section class="fake-sec">
            <span class="fake-sec__tag">${s.tag}</span>
            <p class="fake-sec__title">${s.title}</p>
            <div class="fake-sec__line"></div><div class="fake-sec__line"></div><div class="fake-sec__line"></div>
        </section>`).join('');

    $$('.frame').forEach(frame => {
        const view = $('.frame__view', frame);
        const scroll = $('.frame__scroll', frame);
        scroll.innerHTML = fake;
        const hint = document.createElement('span');
        hint.className = 'frame__hint';
        hint.textContent = 'role aqui ↓';
        view.appendChild(hint);

        const secs = $$('.fake-sec', scroll);
        const spy = $('[data-spy]', frame);
        const spyLinks = spy ? $$('.n10__track a', spy).length ? $$('.n10__track a', spy) : $$('a', spy) : [];
        const term = $('[data-term]', frame);
        let lastY = 0;
        let lastIdx = -1;

        const update = () => {
            const y = scroll.scrollTop;
            const max = scroll.scrollHeight - scroll.clientHeight;
            frame.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
            if (y > 16) frame.dataset.scrolled = ''; else delete frame.dataset.scrolled;
            if (Math.abs(y - lastY) > 4) {
                frame.dataset.dir = y > lastY ? 'down' : 'up';
                lastY = y;
            }
            let idx = 0;
            secs.forEach((s, i) => { if (s.offsetTop - y <= scroll.clientHeight * 0.45) idx = i; });
            if (idx !== lastIdx) {
                lastIdx = idx;
                spyLinks.forEach((a, i) => a.classList.toggle('is-on', i === idx));
                if (term) term.textContent = SECS[idx].term;
            }
        };
        scroll.addEventListener('scroll', update, { passive: true });
        update();

        // os links das janelas não saem do lugar
        $$('a[href="#navbar"]', frame).forEach(a => a.addEventListener('click', e => e.preventDefault()));
    });

    // N01 — fundo que desliza até o link
    const initGlide = () => $$('[data-glide]').forEach(list => {
        const glide = $('.n01__glide', list);
        const links = $$('a', list);
        const moveTo = a => {
            glide.style.width = a.offsetWidth + 'px';
            glide.style.transform = `translateX(${a.offsetLeft}px)`;
        };
        const home = () => moveTo($('.is-on', list) || links[0]);
        glide.style.transition = 'none';
        home();
        requestAnimationFrame(() => { glide.style.transition = ''; });
        links.forEach(a => {
            a.addEventListener('pointerenter', () => moveTo(a));
            a.addEventListener('click', () => {
                links.forEach(l => l.classList.toggle('is-on', l === a));
            });
        });
        list.addEventListener('pointerleave', home);
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(initGlide);

    // N06 — menu em tela cheia
    $$('[data-fullmenu]').forEach(btn => {
        const frame = btn.closest('.frame');
        btn.addEventListener('click', () => {
            const open = frame.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(open));
        });
    });

    // N09 — relógio de Goioerê
    const clocks = $$('[data-clock]');
    if (clocks.length) {
        const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
        const paint = () => clocks.forEach(c => { c.textContent = 'GOIOERÊ ' + fmt.format(new Date()); });
        paint();
        setInterval(paint, 15000);
    }

    /* =============================================================
       05 — BARRA DE ROLAGEM
       ============================================================= */
    const TEXT = `
        <p><strong>A Amarus Freire</strong> cria sites, sistemas web e automações para pequenas e médias empresas de Goioerê e região.</p>
        <p>Cada projeto começa por uma conversa: entender o negócio, quem compra, onde o cliente se perde hoje e o que precisa ser medido.</p>
        <p>Depois vem o protótipo, a identidade aplicada na tela e as primeiras versões navegáveis, sempre aprovadas em etapas curtas.</p>
        <p>No desenvolvimento, o cuidado está nos detalhes: tempo de carregamento, acessibilidade, animações discretas e textos que vendem sem gritar.</p>
        <p>Com o site no ar, entram o tráfego pago, as automações de atendimento e os painéis com os números que importam.</p>
        <p>E o suporte continua: ajustes, novas páginas e melhorias contínuas, com a mesma equipe que construiu tudo.</p>
        <p><strong>Fim do texto.</strong> Role de volta para cima para ver a barra no caminho inverso.</p>`;
    $$('.sb-box').forEach(b => { b.innerHTML = TEXT; });

    // barras desenhadas em JS (S05, S08, S09) — para uma caixa ou para a página
    const makeBar = (kind, scroller, host, isPage) => {
        const metrics = () => isPage
            ? { y: window.scrollY, max: root.scrollHeight - innerHeight, view: innerHeight, total: root.scrollHeight }
            : { y: scroller.scrollTop, max: scroller.scrollHeight - scroller.clientHeight, view: scroller.clientHeight, total: scroller.scrollHeight };
        const scrollTo = y => isPage ? window.scrollTo({ top: y, behavior: 'instant' }) : (scroller.scrollTop = y);
        const target = isPage ? window : scroller;
        let el, thumb, num, timer, update;

        if (kind === 'progress') {
            el = document.createElement('div');
            el.className = 'xb-progress' + (isPage ? ' is-page' : '');
            update = () => {
                const { y, max } = metrics();
                el.style.setProperty('--p', max > 0 ? y / max : 0);
            };
        }

        if (kind === 'rail') {
            el = document.createElement('div');
            el.className = 'xb-rail' + (isPage ? ' is-page' : '');
            thumb = document.createElement('div');
            thumb.className = 'xb-rail__thumb';
            el.appendChild(thumb);
            let th = 0;
            update = (flash = true) => {
                const { y, max, view, total } = metrics();
                const H = el.clientHeight;
                th = Math.max(24, H * view / total);
                thumb.style.height = th + 'px';
                thumb.style.transform = `translateY(${max > 0 ? (H - th) * (y / max) : 0}px)`;
                if (flash === true) {
                    el.classList.add('is-on');
                    clearTimeout(timer);
                    timer = setTimeout(() => el.classList.remove('is-on'), 900);
                }
            };
            thumb.addEventListener('pointerdown', e => {
                e.preventDefault();
                thumb.setPointerCapture(e.pointerId);
                el.classList.add('is-drag');
                const startY = e.clientY, start = metrics().y;
                const move = ev => {
                    const { max } = metrics();
                    const ratio = max / Math.max(1, el.clientHeight - th);
                    scrollTo(start + (ev.clientY - startY) * ratio);
                };
                const up = () => {
                    el.classList.remove('is-drag');
                    thumb.removeEventListener('pointermove', move);
                    thumb.removeEventListener('pointerup', up);
                };
                thumb.addEventListener('pointermove', move);
                thumb.addEventListener('pointerup', up);
            });
            el.addEventListener('pointerdown', e => {
                if (e.target !== el) return;
                const r = el.getBoundingClientRect();
                const { max } = metrics();
                scrollTo(((e.clientY - r.top - th / 2) / Math.max(1, r.height - th)) * max);
            });
        }

        if (kind === 'meter') {
            el = document.createElement('div');
            el.className = 'xb-meter' + (isPage ? ' is-page' : '');
            thumb = document.createElement('div');
            thumb.className = 'xb-meter__thumb';
            num = document.createElement('div');
            num.className = 'xb-meter__num';
            el.append(thumb, num);
            update = () => {
                const { y, max, view, total } = metrics();
                const H = el.clientHeight;
                const th = Math.max(16, H * view / total);
                const top = max > 0 ? (H - th) * (y / max) : 0;
                thumb.style.height = th + 'px';
                thumb.style.transform = `translateY(${top}px)`;
                num.style.top = (top + th / 2) + 'px';
                num.textContent = String(max > 0 ? Math.round(y / max * 100) : 0).padStart(2, '0') + '%';
            };
        }

        host.appendChild(el);
        const onScroll = () => update();
        const onResize = () => update(false);
        target.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize);
        update(false);
        return {
            destroy() {
                target.removeEventListener('scroll', onScroll);
                window.removeEventListener('resize', onResize);
                clearTimeout(timer);
                el.remove();
            },
        };
    };

    $$('[data-xb]').forEach(box => makeBar(box.dataset.xb, box, box.parentElement, false));

    // "Testar" aplica a barra na página inteira
    const JS_BARS = { s05: 'progress', s08: 'rail', s09: 'meter' };
    let pageSb = null;
    let pageBar = null;
    const setPageSb = next => {
        if (pageSb) root.classList.remove('sb-' + pageSb, 'sb-hide');
        if (pageBar) { pageBar.destroy(); pageBar = null; }
        pageSb = next;
        $$('[data-sb-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sbMode === pageSb)));
        if (!pageSb) return;
        if (JS_BARS[pageSb]) {
            root.classList.add('sb-hide');
            pageBar = makeBar(JS_BARS[pageSb], root, document.body, true);
        } else {
            root.classList.add('sb-' + pageSb);
        }
    };
    $$('[data-sb-mode]').forEach(b => {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => setPageSb(pageSb === b.dataset.sbMode ? null : b.dataset.sbMode));
    });

    /* =============================================================
       ESCOLHAS
       ============================================================= */
    const GROUPS = [
        { key: 'hover', label: 'Hover', multi: true },
        { key: 'botao', label: 'Botão', multi: true },
        { key: 'cursor', label: 'Cursor', multi: false },
        { key: 'navbar', label: 'Navbar', multi: false },
        { key: 'rolagem', label: 'Rolagem', multi: false },
    ];
    const STORE = 'af-vitrine-detalhes';
    let picks = {};
    try { picks = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (_) { picks = {}; }
    GROUPS.forEach(g => { if (!Array.isArray(picks[g.key])) picks[g.key] = []; });

    const listEl = $('[data-picks]');
    const render = () => {
        listEl.innerHTML = GROUPS.map(g => {
            const ids = picks[g.key].map(p => p.id);
            return `<span class="picks__item${ids.length ? ' is-set' : ''}">${g.label} <b>${ids.length ? ids.join('+') : '—'}</b></span>`;
        }).join('');
        $$('.pick').forEach(b => {
            const on = picks[b.dataset.group].some(p => p.id === b.dataset.id);
            b.setAttribute('aria-pressed', String(on));
            b.textContent = on ? 'Escolhido' : 'Escolher';
            b.closest('.opt').classList.toggle('is-picked', on);
        });
        try { localStorage.setItem(STORE, JSON.stringify(picks)); } catch (_) { /* modo privado */ }
    };

    $$('.pick').forEach(b => b.addEventListener('click', () => {
        const g = GROUPS.find(x => x.key === b.dataset.group);
        const list = picks[g.key];
        const has = list.some(p => p.id === b.dataset.id);
        if (has) picks[g.key] = list.filter(p => p.id !== b.dataset.id);
        else picks[g.key] = g.multi ? [...list, { id: b.dataset.id, name: b.dataset.name }] : [{ id: b.dataset.id, name: b.dataset.name }];
        render();
    }));

    const copyBtn = $('[data-copy]');
    copyBtn.addEventListener('click', async () => {
        const text = 'Escolhas da vitrine de detalhes:\n' + GROUPS.map(g => {
            const l = picks[g.key];
            return `- ${g.label}: ${l.length ? l.map(p => `${p.id} (${p.name})`).join(', ') : 'nenhuma'}`;
        }).join('\n');
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
            ta.remove();
        }
        copyBtn.textContent = ok ? 'Copiado ✓' : 'Não deu para copiar';
        setTimeout(() => { copyBtn.textContent = 'Copiar escolhas'; }, 1800);
    });

    render();
})();
