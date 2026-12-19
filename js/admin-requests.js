import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
const { u } = await guard(["super_admin", "president", "membership_director", "general_secretary"]); const box = document.getElementById("rq"), msg = t => (document.getElementById("msg").textContent = t);
async function show() { const s = await F.getDocs(F.query(F.collection(db, "privacy_requests"), F.orderBy("createdAt", "desc"), F.limit(100)));
  box.innerHTML = s.docs.map(d => { const x = d.data(); return `<article class="card" data-id="${d.id}"><h3>${esc(x.type)} <span class="tag">${esc(x.status)}</span></h3><p class="meta">${esc(x.name)} · ${esc(x.membershipId)} · ${esc(x.email)}</p><p>${esc(x.message)}</p>${x.note ? `<p class="meta">Note: ${esc(x.note)}</p>` : ""}<div class="row"><button class="btn sm ghost" data-s="In progress">In progress</button><button class="btn sm" data-s="Done">Mark done</button></div></article>`; }).join("") || '<p class="empty">No privacy requests.</p>'; }
box.onclick = async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id, note = prompt("Note for the record (optional):") ; if (note === null) return;
  try { await F.updateDoc(F.doc(db, "privacy_requests", id), { status: b.dataset.s, note, handledBy: u.uid, handledAt: F.serverTimestamp() }); await F.addDoc(F.collection(db, "activity_logs"), { action: "privacy:" + b.dataset.s, target: id, by: u.uid, role: "admin", at: F.serverTimestamp() }); show(); } catch (x) { msg("Not allowed: " + (x.code || x.message)); } };
show();
