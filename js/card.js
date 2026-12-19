// Draws the membership card on a canvas (needs js/vendor/qr.js loaded first).
const CAT = { A: "4.00 GPA Member", B1: "National Topper", B2: "National Topper", C: "Founding Member", D: "Honorary / Advisory" };
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
export async function makeCard(m, logoUrl) {
  await (document.fonts && document.fonts.ready);
  const W = 1011, H = 638, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#175458"); g.addColorStop(.55, "#0F3D3E"); g.addColorStop(1, "#0A0F14"); x.fillStyle = g; rr(x, 0, 0, W, H, 40); x.fill();
  x.save(); rr(x, 0, 0, W, H, 40); x.clip(); const r = x.createRadialGradient(W * .88, 0, 10, W * .88, 0, 560); r.addColorStop(0, "rgba(217,112,42,.5)"); r.addColorStop(1, "rgba(217,112,42,0)"); x.fillStyle = r; x.fillRect(0, 0, W, H); x.restore();
  const img = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = logoUrl; });
  x.fillStyle = "#fff"; x.beginPath(); x.arc(110, 110, 62, 0, 7); x.fill(); if (img) x.drawImage(img, 110 - 44, 110 - 38, 88, 76);
  x.fillStyle = "#EADCC8"; x.font = "600 64px Fraunces, Georgia, serif"; x.fillText("N4GT", 200, 112);
  x.fillStyle = "#9fc5c9"; x.font = "500 20px Manrope, Arial, sans-serif"; x.fillText("Nepal Association of 4.0 GPA Holders", 200, 144); x.fillText("and National Toppers", 200, 170);
  x.fillStyle = "#EADCC8"; x.font = "600 50px Fraunces, Georgia, serif"; let n = String(m.name || ""); while (x.measureText(n).width > 560 && n.length > 3) n = n.slice(0, -2); x.fillText(n + (n.length < String(m.name).length ? "…" : ""), 60, 340);
  x.fillStyle = "#9fc5c9"; x.font = "600 18px Manrope, Arial, sans-serif"; x.fillText("MEMBERSHIP ID", 60, 400); x.fillStyle = "#F29A52"; x.font = "700 44px Manrope, Arial, sans-serif"; x.fillText(m.membershipId || "", 60, 450);
  x.fillStyle = "#EADCC8"; x.font = "600 26px Manrope, Arial, sans-serif"; x.fillText((CAT[m.category] || m.category || "") + "  ·  " + (m.province || ""), 60, 510);
  x.fillStyle = "rgba(53,208,186,.2)"; rr(x, 60, 545, 230, 44, 22); x.fill(); x.fillStyle = "#8ff3e2"; x.font = "700 20px Manrope, Arial, sans-serif"; x.fillText("✓ Verified member", 82, 575);
  const url = location.origin + "/verify.html?id=" + encodeURIComponent(m.membershipId || ""), g2 = window.N4QR ? window.N4QR(url) : null;
  if (g2) { const q = 220, p = 18, bx = W - 60 - q - p * 2, by = H - 70 - q - p * 2; x.fillStyle = "#fff"; rr(x, bx, by, q + p * 2, q + p * 2, 22); x.fill(); const s = q / g2.length; x.fillStyle = "#0A0F14"; g2.forEach((row, i) => row.forEach((v, j) => { if (v) x.fillRect(bx + p + j * s, by + p + i * s, Math.ceil(s), Math.ceil(s)); })); x.fillStyle = "#9fc5c9"; x.font = "600 16px Manrope, Arial, sans-serif"; x.textAlign = "center"; x.fillText("Scan to verify", bx + (q + p * 2) / 2, H - 38); x.textAlign = "left"; }
  return c;
}
