/* =================================================================
   ENTRADA 6 · CÓDIGO — GSAP + ScrambleText + DrawSVG + CustomEase.
   1. O terminal digita o comando que cria o projeto do cliente.
   2. Uma automação se desenha e trabalha: pulsos de luz correm do
      lead ao WhatsApp/e-mail, ao CRM, à venda. O terminal acompanha
      o carregamento.
   3. Tudo some e o esqueleto do site aparece exatamente sobre os
      elementos da página real (medidos na hora), com etiquetas.
   4. A noite sobe; cada caixa se enche de azul e, ao esvaziar, deixa
      o conteúdo real no lugar — o site foi "renderizado".
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("codigo");
  function acabar() { if (raiz.parentNode) raiz.parentNode.removeChild(raiz); }
  if (!window.gsap || !window.ScrambleTextPlugin || !window.DrawSVGPlugin || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }
  gsap.registerPlugin(ScrambleTextPlugin, DrawSVGPlugin, CustomEase);
  CustomEase.create("af", "M0,0 C0.8,0 0.12,1 1,1");

  var term = raiz.querySelector("[data-term]");
  var num = raiz.querySelector("[data-n]");
  /* há um fluxo horizontal e um vertical (celular): usa o que está visível */
  var fluxo = Array.prototype.find.call(raiz.querySelectorAll(".cd__fluxo"), function (el) { return getComputedStyle(el).display !== "none"; });
  var nos = fluxo.querySelectorAll(".no");
  var ligs = fluxo.querySelectorAll(".lig");
  var pulsos = fluxo.querySelectorAll(".pulso");
  var termBox = raiz.querySelector(".cd__term");
  var base = raiz.querySelector(".cd__base");
  var noite = raiz.querySelector(".cd__noite");
  var CHARS = "01<>/{}[]=+*#";

  /* ---------- o terminal ---------- */
  function linha(html) {
    var div = document.createElement("div");
    div.innerHTML = html;
    term.appendChild(div);
    return div;
  }
  var cursor = document.createElement("span");
  cursor.className = "cd__cursor";

  function digitar(el, txt, dur) {
    var o = { n: 0 };
    el.appendChild(cursor);
    return gsap.to(o, {
      n: txt.length, duration: dur, ease: "none",
      onUpdate: function () { el.firstChild.textContent = txt.slice(0, Math.round(o.n)); }
    });
  }

  var l1 = linha('<span class="ps">~/amarus-freire</span> $ <span></span>');
  var cmd = l1.lastChild;
  cmd.appendChild(document.createTextNode(""));

  var tl = gsap.timeline();
  tl.add(digitar(cmd, 'af novo-projeto --cliente "sua-empresa"', 1.0), 0.3);

  /* ---------- a automação se desenha ---------- */
  gsap.set(nos, { autoAlpha: 0, y: 14 });
  gsap.set(ligs, { drawSVG: "0%" });
  gsap.set(pulsos, { drawSVG: "0% 0%", autoAlpha: 0 });
  tl.to(nos[0], { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, 1.3)
    .to([ligs[0], ligs[1]], { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" }, 1.5)
    .to([nos[1], nos[2]], { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.08 }, 1.85)
    .to([ligs[2], ligs[3]], { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" }, 2.1)
    .to(nos[3], { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, 2.45)
    .to(ligs[4], { drawSVG: "100%", duration: 0.4, ease: "power2.inOut" }, 2.7)
    .fromTo(nos[4], { autoAlpha: 0, y: 14, scale: 0.9, transformOrigin: "50% 50%" }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(2)" }, 2.95);

  /* os pulsos de luz correm pelas ligações, em ondas */
  function onda() {
    var o = gsap.timeline();
    [[0, 1], [2, 3], [4]].forEach(function (grupo, i) {
      grupo.forEach(function (k) {
        o.fromTo(pulsos[k], { drawSVG: "0% 0%", autoAlpha: 1 },
          { drawSVG: "75% 100%", duration: 0.5, ease: "power1.in" }, i * 0.42)
         .to(pulsos[k], { drawSVG: "100% 100%", duration: 0.12, ease: "none" }, i * 0.42 + 0.5);
      });
      o.fromTo(nos[i === 0 ? 1 : i === 1 ? 3 : 4].querySelector("rect"),
        { attr: { "stroke-width": 1 } }, { attr: { "stroke-width": 3 }, duration: 0.12, yoyo: true, repeat: 1 }, i * 0.42 + 0.55);
      if (i === 0) o.fromTo(nos[2].querySelector("rect"), { attr: { "stroke-width": 1 } }, { attr: { "stroke-width": 3 }, duration: 0.12, yoyo: true, repeat: 1 }, 0.55);
    });
    return o;
  }
  var ondas = gsap.timeline({ repeat: -1, repeatDelay: 0.15, delay: 3.1 });
  ondas.add(onda());

  /* ---------- o carregamento conduz o terminal ---------- */
  var ditas = 0, l4 = null, pct = null;
  var passos = [
    [0.12, "→ lendo a marca ................ "],
    [0.38, "→ conectando automações ........ "],
    [0.62, "→ gerando o site ............... "]
  ];
  var carregado = E.progresso(4200, function (p) {
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
    if (tl.time() < 1.35) return;
    while (ditas < passos.length && p >= passos[ditas][0]) {
      var ultima = ditas === passos.length - 1;
      var el = linha('<span class="az"></span>' + (ultima ? '<span class="az"></span>' : '<span class="ok"></span>'));
      el.appendChild(cursor);
      gsap.to(el.firstChild, { duration: 0.5, scrambleText: { text: passos[ditas][1], chars: CHARS, speed: 0.6 } });
      if (!ultima) gsap.to(el.children[1], { delay: 0.45, duration: 0.3, scrambleText: { text: "ok", chars: CHARS } });
      else { l4 = el; pct = el.children[1]; }
      ditas++;
    }
    if (pct) pct.textContent = Math.round(Math.max(0, (p - 0.62) / 0.38) * 100) + "%";
  });

  Promise.all([carregado, new Promise(function (r) { tl.eventCallback("onComplete", r); })]).then(function () {
    if (pct) pct.textContent = "100%";
    var fim = linha('<span class="ok"></span>');
    fim.appendChild(cursor);
    gsap.to(fim.firstChild, { duration: 0.6, scrambleText: { text: "✓ pronto. abrindo amarusfreire.com.br", chars: CHARS, speed: 0.5 } });
    setTimeout(esqueleto, 900);
  });

  /* ---------- 3. o esqueleto do site, sobre a página real ---------- */
  function esqueleto() {
    var hero = document.querySelector(".hero");
    var alvos = [];
    function add(el, rot) { if (el && el.getBoundingClientRect().width > 0) alvos.push({ el: el, rot: rot }); }
    add(hero.querySelector(".hero__brand"), "<a> logo");
    hero.querySelectorAll(".hero__links a").forEach(function (a, i) { add(a, i === 0 ? "<nav>" : ""); });
    add(hero.querySelector(".hero__kicker"), "<p> kicker · 15px");
    hero.querySelectorAll(".hero__title .line > span").forEach(function (s, i) {
      add(s, i === 0 ? "<h1> Space Grotesk 600" : "h1 · linha " + (i + 1));
    });
    hero.querySelectorAll(".hero__foot p").forEach(function (p, i) { add(p, i === 0 ? "<p> Inter 17px" : ""); });

    /* o conteúdo real fica escondido até a sua caixa "renderizar" */
    alvos.forEach(function (a) { a.el.style.opacity = "0"; });

    var caixas = alvos.map(function (a) {
      var r = a.el.getBoundingClientRect();
      var pad = 4;
      var d = document.createElement("div");
      d.className = "wf";
      d.style.cssText = "left:" + (r.left - pad) + "px;top:" + (r.top - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + "px";
      d.innerHTML = '<div class="wf__borda"></div><div class="wf__fill"></div>' + (a.rot ? '<span class="wf__rot"></span>' : "");
      raiz.appendChild(d);
      return { box: d, a: a };
    });
    var bordas = caixas.map(function (c) { return c.box.querySelector(".wf__borda"); });
    var rots = caixas.map(function (c) { return c.box.querySelector(".wf__rot"); }).filter(Boolean);

    var s = gsap.timeline({ onComplete: terminar });
    s.add(function () { ondas.kill(); })
      .to([termBox, fluxo, base], { autoAlpha: 0, scale: 0.97, filter: "blur(8px)", duration: 0.6, ease: "power2.in", stagger: 0.06 }, 0)
      .fromTo(bordas, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "af", stagger: 0.06 }, 0.35);
    rots.forEach(function (r, i) {
      s.to(r, { duration: 0.6, scrambleText: { text: caixas.filter(function (c) { return c.a.rot; })[i].a.rot, chars: CHARS, speed: 0.7 } }, 0.5 + i * 0.06);
    });

    /* ---------- 4. a noite sobe e cada caixa "renderiza" ---------- */
    /* o cabeçalho e o rodapé da abertura saem do modo "entrando";
       o que está dentro deles continua escondido, caixa por caixa */
    s.add(function () { document.documentElement.classList.remove("is-entering"); }, 1.6)
      .to(noite, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.0, ease: "af" }, 1.6)
      .to(raiz.querySelector(".grao"), { autoAlpha: 0, duration: 0.6 }, 1.6)
      .to(bordas, { borderColor: "#155EE7", duration: 0.4 }, 1.9)
      .to(rots, { backgroundColor: "#155EE7", color: "#F5F7FA", duration: 0.4 }, 1.9);

    caixas.forEach(function (c, i) {
      var fill = c.box.querySelector(".wf__fill");
      var borda = c.box.querySelector(".wf__borda");
      var rot = c.box.querySelector(".wf__rot");
      var t0 = 2.35 + i * 0.075;
      s.set(fill, { transformOrigin: "0% 50%" }, t0)
        .to(fill, { scaleX: 1, duration: 0.42, ease: "power3.inOut" }, t0)
        .add(function () { c.a.el.style.opacity = "1"; }, t0 + 0.42)
        .set([borda, rot].filter(Boolean), { autoAlpha: 0 }, t0 + 0.42)
        .set(fill, { transformOrigin: "100% 50%" }, t0 + 0.42)
        .to(fill, { scaleX: 0, duration: 0.5, ease: "power3.inOut" }, t0 + 0.44);
    });

    function terminar() {
      alvos.forEach(function (a) { a.el.style.opacity = ""; });
      document.documentElement.classList.remove("is-entering");
      acabar();
    }
  }
})();
