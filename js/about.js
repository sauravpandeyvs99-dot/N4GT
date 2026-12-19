(function () {
  var rm = matchMedia("(prefers-reduced-motion:reduce)").matches, d = document;
  var esc = function (t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  function split(el, cls) { var t = el.textContent.trim().replace(/\s+/g, " "), ws = t.split(" ");
    el.innerHTML = '<span class="sr">' + esc(t) + '</span><span aria-hidden="true">' + ws.map(function (w, i) { return '<span class="' + cls + '" style="--i:' + Math.min(i, 40) + '">' + esc(w) + "</span>"; }).join(" ") + "</span>"; return ws.length; }
  // 1) word-by-word reveal (blur, lift, stagger) when scrolled into view
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .25, rootMargin: "0px 0px -6% 0px" }) : null;
  d.querySelectorAll("[data-words]").forEach(function (el) { split(el, "w"); if (io && !rm) io.observe(el); else el.classList.add("in"); });
  // 2) scroll-scrubbed highlight: words light up as you read down the page
  var S = [].map.call(d.querySelectorAll("[data-scrub]"), function (el) { var n = split(el, "scw"); return { el: el, ws: el.querySelectorAll(".scw"), n: n, on: -1 }; });
  var T = [].slice.call(d.querySelectorAll(".tl")), tick = false;
  function upd() { tick = false; var vh = innerHeight;
    S.forEach(function (o) { var r = o.el.getBoundingClientRect(), p = rm ? 1 : Math.max(0, Math.min(1, (vh * .88 - r.top) / (r.height + vh * .38))), k = Math.round(p * o.n); if (k !== o.on) { o.on = k; for (var i = 0; i < o.n; i++) o.ws[i].classList.toggle("on", i < k); } });
    T.forEach(function (t) { var r = t.getBoundingClientRect(); t.style.setProperty("--p", Math.max(0, Math.min(1, (vh * .7 - r.top) / r.height)).toFixed(3)); }); }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  // 3) particle headline: dust assembles into the title and scatters away from the pointer
  var cv = d.getElementById("ph"), wrap = d.getElementById("phw");
  if (!cv || !wrap || !cv.getContext) return;
  var ctx = cv.getContext("2d"), W = 0, H = 0, P = [], mx = -999, my = -999, vis = true, run = false, TXT = "ABOUT N4GT", COL = ["#EADCC8", "#7FB3B8", "#D9702A"];
  function build() { var dpr = Math.min(devicePixelRatio || 1, 2), r = wrap.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var o = d.createElement("canvas"); o.width = W; o.height = H; var c = o.getContext("2d"), fs = H * .9; c.font = "600 " + fs + "px Fraunces,Georgia,serif";
    var w = c.measureText(TXT).width; if (w > W * .96) { fs *= W * .96 / w; c.font = "600 " + fs + "px Fraunces,Georgia,serif"; }
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(TXT, W / 2, H / 2 + fs * .04);
    var px = c.getImageData(0, 0, W, H).data, gap = document.documentElement.classList.contains("low") ? 7 : 4, old = P; P = [];
    for (var y = 0; y < H; y += gap) for (var x = 0; x < W; x += gap) if (px[(y * W + x) * 4 + 3] > 140) { var q = old[P.length], n = Math.random();
      P.push({ x: q ? q.x : Math.random() * W, y: q ? q.y : Math.random() * H, tx: x, ty: y, vx: 0, vy: 0, c: n < .72 ? 0 : n < .9 ? 1 : 2 }); }
    wrap.classList.add("on"); if (rm) { P.forEach(function (p) { p.x = p.tx; p.y = p.ty; }); draw(); } else if (!run) { run = true; requestAnimationFrame(frame); } }
  function draw() { ctx.clearRect(0, 0, W, H); for (var k = 0; k < 3; k++) { ctx.fillStyle = COL[k]; for (var i = 0; i < P.length; i++) if (P[i].c === k) ctx.fillRect(P[i].x - 1.2, P[i].y - 1.2, 2.4, 2.4); } }
  function frame() { if (!vis || d.hidden) { run = false; return; }
    for (var i = 0; i < P.length; i++) { var p = P[i]; p.vx += (p.tx - p.x) * .045; p.vy += (p.ty - p.y) * .045; var dx = p.x - mx, dy = p.y - my, q = dx * dx + dy * dy;
      if (q < 9000) { var f = (1 - q / 9000) * 6.6, s = Math.sqrt(q) || 1; p.vx += dx / s * f; p.vy += dy / s * f; } p.vx *= .84; p.vy *= .84; p.x += p.vx; p.y += p.vy; }
    draw(); requestAnimationFrame(frame); }
  addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  d.documentElement.addEventListener("pointerleave", function () { mx = my = -999; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !run && !rm && P.length) { run = true; requestAnimationFrame(frame); } }).observe(wrap);
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(build); build();
})();
