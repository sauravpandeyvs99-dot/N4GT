import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
await guard(["super_admin", "general_secretary", "communications_director", "membership_director"]); const box = document.getElementById("subs");
async function show() { const s = await F.getDocs(F.query(F.collection(db, "submissions"), F.orderBy("createdAt", "desc"), F.limit(50)));
  box.innerHTML = s.empty ? '<p class="empty">No enquiries yet.</p>' : s.docs.map(d => { const x = d.data(); return `<article class="card" data-id="${d.id}"><h3>${esc(x.type)}: ${esc(x.name)} <span class="tag">${esc(x.status)}</span></h3><p class="meta">${esc(x.email)}</p><p>${esc(x.message)}</p><button class="btn sm ghost">Mark resolved</button></article>`; }).join(""); }
box.addEventListener("click", async e => { const b = e.target.closest("button"); if (b) { await F.updateDoc(F.doc(db, "submissions", b.closest("[data-id]").dataset.id), { status: "Resolved" }); show(); } });
show();
