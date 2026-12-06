import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
const { u } = await guard(["super_admin", "communications_director", "content_admin", "academic_director", "general_secretary"]);
const f = document.getElementById("cform"), box = document.getElementById("clist");
async function show() { box.innerHTML = ""; for (const col of ["articles", "events", "initiatives", "resources", "opportunities", "team"]) { const s = await F.getDocs(F.query(F.collection(db, col), F.orderBy("createdAt", "desc"), F.limit(30)));
  box.insertAdjacentHTML("beforeend", s.docs.map(d => { const x = d.data(); return `<div class="card" data-c="${col}" data-id="${d.id}"><strong>${esc(x.title)}</strong> <span class="tag">${col}</span> <span class="tag">${esc(x.status)}</span><div class="row"><button class="btn sm" data-a="published">Publish</button><button class="btn sm ghost" data-a="draft">Unpublish</button><button class="btn sm ghost" data-a="archived">Archive</button><button class="btn sm ghost" data-a="del">Delete</button></div></div>`; }).join("")); } }
f.addEventListener("submit", async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)), col = d.col; delete d.col;
  try { await F.addDoc(F.collection(db, col), { ...d, status: "draft", createdBy: u.uid, createdAt: F.serverTimestamp() }); f.reset(); document.getElementById("msg").textContent = "Saved as draft."; show(); } catch { document.getElementById("msg").textContent = "Not allowed."; } });
box.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b) return; const p = b.closest("[data-id]"), r = F.doc(db, p.dataset.c, p.dataset.id);
  try { if (b.dataset.a === "del") { if (!confirm("Delete permanently?")) return; await F.deleteDoc(r); } else await F.updateDoc(r, { status: b.dataset.a, updatedAt: F.serverTimestamp() });
    await F.addDoc(F.collection(db, "activity_logs"), { action: "content:" + b.dataset.a, target: p.dataset.c + "/" + p.dataset.id, by: u.uid, at: F.serverTimestamp() }); show(); } catch { alert("Not allowed."); } });
show();
