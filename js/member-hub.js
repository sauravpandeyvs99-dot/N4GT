import { auth, db, A, F, esc, safeUrl, waitUser } from "./firebase.js";
const u = await waitUser(); if (!u) { location.href = "../login.html"; await new Promise(() => {}); }
const m = await F.getDoc(F.doc(db, "verified_members", u.uid)); if (!m.exists() || m.data().status !== "active") { location.href = "../login.html"; await new Promise(() => {}); }
const T = [["announcement", "Announcements"], ["event", "Events"], ["opportunity", "Opportunities"], ["resource", "Resources"]], tabs = document.getElementById("ht"), list = document.getElementById("hl");
let items = [], cur = "announcement";
const para = t => esc(t).split(/\n{2,}/).map(p => "<p>" + p.replace(/\n/g, "<br>") + "</p>").join("");
const draw = () => { tabs.innerHTML = T.map(([k, l]) => `<a href="#" data-k="${k}" ${k === cur ? 'aria-current="page"' : ""}>${l}</a>`).join("");
  const r = items.filter(x => x.type === cur); list.innerHTML = r.map(x => { const l = safeUrl(x.link); return `<article class="card"><h3>${esc(x.title)}</h3>${x.date ? `<p class="meta">${esc(x.date)}${x.dateBs ? " (" + esc(x.dateBs) + " B.S.)" : ""}</p>` : ""}<p>${esc(x.summary)}</p>${x.body ? `<div class="body">${para(x.body)}</div>` : ""}${l ? `<p><a class="btn sm" href="${esc(l)}" target="_blank" rel="noopener">Open link</a></p>` : ""}</article>`; }).join("") || '<p class="empty">Nothing here yet.</p>'; };
tabs.onclick = e => { const a = e.target.closest("[data-k]"); if (!a) return; e.preventDefault(); cur = a.dataset.k; draw(); };
try { items = (await F.getDocs(F.query(F.collection(db, "member_content"), F.where("status", "==", "published"), F.orderBy("createdAt", "desc"), F.limit(80)))).docs.map(d => d.data()); draw(); } catch (e) { console.error(e); list.innerHTML = '<p class="empty">Could not load. A Firestore index may be needed (see UPDATE_GUIDE.md).</p>'; }
