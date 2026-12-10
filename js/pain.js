(function () {
    "use strict";

    var section = document.getElementById("pain");
    var track = document.getElementById("pain-track");
    if (!section || !track) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rows = Array.prototype.slice.call(track.querySelectorAll(".pain__row"));
    var reveals = section.querySelectorAll("[data-reveal]");

    /* ---------- entrada dos blocos ---------- */
    function revealAll() {
        reveals.forEach(function (el) { el.classList.add("is-in"); });
    }

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealAll();
        track.style.setProperty("--p", 1);
        rows.forEach(function (r) { r.classList.add("is-active"); });
        return;
    }

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.25, rootMargin: "0px 0px -10% 0px" });

    reveals.forEach(function (el) { io.observe(el); });

    /* ---------- linha que se desenha ao rolar ---------- */
    var ticking = false;

    function update() {
        ticking = false;
        var vh = window.innerHeight;
        var head = vh * 0.6; /* altura da tela até onde a linha "chega" */
        var box = track.getBoundingClientRect();
        var p = (head - box.top) / box.height;
        p = Math.max(0, Math.min(1, p));
        track.style.setProperty("--p", p.toFixed(4));

        rows.forEach(function (row) {
            var node = row.querySelector(".pain__node");
            var r = node.getBoundingClientRect();
            var center = r.top + r.height / 2;
            row.classList.toggle("is-active", center < head);
        });
    }

    function requestUpdate() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
})();
