// Optional Google Analytics. Does nothing until you put your Measurement ID below (looks like G-XXXXXXXXXX).
// It only loads after the visitor accepts, and the choice is remembered.
(function () {
  var ID = ""; if (!ID) return; var c; try { c = localStorage.n4ga; } catch (e) {}
  function load() { var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; document.head.appendChild(s); window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); gtag("config", ID, { anonymize_ip: true }); }
  if (c === "yes") return load(); if (c === "no") return;
  var b = document.createElement("div"); b.className = "ckb"; b.innerHTML = '<p>We use anonymous analytics to see which pages are useful. Allow it?</p><button class="btn sm" data-y>Allow</button> <button class="btn sm ghost" data-n>No thanks</button>';
  b.onclick = function (e) { var y = e.target.hasAttribute("data-y"), n = e.target.hasAttribute("data-n"); if (!y && !n) return; try { localStorage.n4ga = y ? "yes" : "no"; } catch (x) {} b.remove(); if (y) load(); }; document.body.appendChild(b);
})();
