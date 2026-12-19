import { db, F, esc, configured, say } from "./firebase.js";
import { protect } from "./spam.js";
const cd = document.getElementById("cd"), sv = document.getElementById("sv");
(async () => { if (!configured) return; let s = {}; try { const d = await F.getDoc(F.doc(db, "settings", "summit")); if (d.exists()) s = d.data(); } catch (e) {}
  if (s.venue) sv.textContent = "Venue: " + s.venue + (s.note ? ". " + s.note : ""); else if (s.note) sv.textContent = s.note;
  const t = s.date ? new Date(s.date).getTime() : NaN; if (isNaN(t)) return;
  const tick = () => { const ms = t - Date.now(); if (ms <= 0) { cd.innerHTML = '<p class="soft">The summit date has arrived or passed. Check the news page for updates.</p>'; return clearInterval(iv); }
    const v = [["Days", Math.floor(ms / 864e5)], ["Hours", Math.floor(ms / 36e5) % 24], ["Minutes", Math.floor(ms / 6e4) % 60], ["Seconds", Math.floor(ms / 1e3) % 60]];
    cd.innerHTML = v.map(([l, n]) => `<div class="cdb"><b>${String(n).padStart(2, "0")}</b><span>${l}</span></div>`).join("") + `<p class="soft cdd">${esc(new Date(t).toLocaleString())}</p>`; };
  const iv = setInterval(tick, 1000); tick(); })();
const f = document.getElementById("si"), chk = protect(f, "summit");
f.addEventListener("submit", async e => { e.preventDefault(); if (!configured) return say("Site not connected to Firebase yet."); if (!f.checkValidity()) return say("Please complete the form."); const bad = chk(); if (bad) return say(bad);
  try { await F.addDoc(F.collection(db, "registrations"), { eventId: "summit-interest", eventTitle: "First National Summit (interest)", name: f.name.value.trim(), email: f.email.value.trim(), note: f.note.value.trim(), createdAt: F.serverTimestamp() }); f.reset(); say("Thank you. We will tell you first.", true); } catch (x) { console.error(x); say("Could not save. Please try again."); } });
