import { db, F, esc, safeUrl, configured, say } from "./firebase.js";
import { protect } from "./spam.js";
const q = new URLSearchParams(location.search), c = q.get("c"), id = q.get("id"), art = document.getElementById("art");
const BACK = { articles: "news", events: "events", initiatives: "initiatives", resources: "resources", opportunities: "opportunities" };
const para = t => esc(t).split(/\n{2,}/).map(p => "<p>" + p.replace(/\n/g, "<br>") + "</p>").join("");
const nf = () => (art.innerHTML = '<p class="empty">This page was not found, or it is not published.</p><p><a class="btn ghost" href="index.html">Back to home</a></p>');
(async () => {
  if (!configured || !BACK[c] || !id) return nf();
  let x; try { const s = await F.getDoc(F.doc(db, c, id)); if (!s.exists()) return nf(); x = s.data(); } catch (e) { return nf(); }
  document.title = x.title + " | N4GT";
  const img = safeUrl(x.image), link = safeUrl(x.link), d = [x.date, x.endDate && x.endDate !== x.date ? "to " + x.endDate : "", x.dateBs ? "(" + x.dateBs + " B.S.)" : ""].filter(Boolean).join(" ");
  art.innerHTML = `<p><a href="${BACK[c]}.html">← Back</a></p>${x.category ? `<p class="kicker">${esc(x.category)}</p>` : ""}<h1>${esc(x.title)}</h1><p class="meta">${esc(d)}${x.venue ? " · " + esc(x.venue) : ""}</p>${img ? `<img class="cover" src="${esc(img)}" alt="" loading="lazy">` : ""}${x.summary ? `<p class="lead">${esc(x.summary)}</p>` : ""}<div class="body">${x.body ? para(x.body) : ""}</div>${link ? `<p><a class="btn" href="${esc(link)}" target="_blank" rel="noopener">Open link</a></p>` : ""}`;
  if (c === "events" && x.regOpen) { art.insertAdjacentHTML("beforeend", `<h2>Register</h2><form id="rg" class="form"><label>Full name<input name="name" required maxlength="100"></label><label>Email<input name="email" type="email" required></label><label>Note (optional)<textarea name="note" maxlength="500"></textarea></label><button class="btn">Register</button><p id="msg" role="status"></p></form>`);
    const f = document.getElementById("rg"), chk = protect(f, "reg");
    f.addEventListener("submit", async e => { e.preventDefault(); if (!f.checkValidity()) return say("Please complete the form."); const bad = chk(); if (bad) return say(bad);
      try { await F.addDoc(F.collection(db, "registrations"), { eventId: id, eventTitle: String(x.title).slice(0, 150), name: f.name.value.trim(), email: f.email.value.trim(), note: f.note.value.trim(), createdAt: F.serverTimestamp() }); f.reset(); say("You are registered. We will contact you if there are updates.", true); } catch (er) { console.error(er); say("Could not register. Please try again."); } }); }
})();
