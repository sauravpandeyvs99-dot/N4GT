import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
import { csv } from "./csv.js";
const { u } = await guard(["super_admin", "communications_director", "content_admin", "academic_director", "general_secretary"]);
const $ = i => document.getElementById(i), f = $("cform"), box = $("clist"), say = (t, ok) => { const m = $("msg"); m.textContent = t; m.className = ok ? "ok" : "err"; };
const COLS = ["articles", "events", "initiatives", "resources", "opportunities", "team", "member_content"], TXT = ["title", "summary", "body", "image", "link", "category", "date", "dateBs"];
const groups = () => f.querySelectorAll("[data-g]").forEach(g => (g.hidden = g.dataset.g !== f.col.value)); f.col.onchange = groups; groups();
const log = (a, t) => F.addDoc(F.collection(db, "activity_logs"), { action: a, target: t, by: u.uid, role: "content", at: F.serverTimestamp() }).catch(() => {});
function reset() { f.reset(); f.id.value = ""; f.col.disabled = false; $("sv").textContent = "Save as draft"; $("cancel").hidden = true; groups(); }
$("cancel").onclick = reset;
async function show() { box.innerHTML = "";
  for (const col of COLS) { let s; try { s = await F.getDocs(F.query(F.collection(db, col), F.orderBy("createdAt", "desc"), F.limit(40))); } catch (e) { continue; }
    box.insertAdjacentHTML("beforeend", s.docs.map(d => { const x = d.data(); return `<div class="card" data-c="${col}" data-id="${d.id}"><strong>${esc(x.title)}</strong> <span class="tag">${col}</span> <span class="tag">${esc(x.status)}</span><div class="row"><button class="btn sm ghost" data-a="edit">Edit</button><button class="btn sm" data-a="published">Publish</button><button class="btn sm ghost" data-a="draft">Unpublish</button><button class="btn sm ghost" data-a="archived">Archive</button><button class="btn sm ghost" data-a="del">Delete</button>${col === "events" ? '<button class="btn sm ghost" data-a="regs">Registrations</button>' : ""}</div></div>`; }).join("")); } }
f.addEventListener("submit", async e => { e.preventDefault(); if (!f.title.value.trim()) return say("A title is required.");
  const col = f.col.value, d = {}; TXT.forEach(k => (d[k] = f[k].value.trim()));
  if (col === "events") { d.endDate = f.endDate.value; d.venue = f.venue.value.trim(); d.regOpen = f.regOpen.checked; }
  if (col === "team") { d.position = f.position.value.trim(); d.department = f.department.value.trim(); d.province = f.province.value; d.order = f.order.value ? Number(f.order.value) : null; }
  if (col === "member_content") d.type = f.type.value;
  try { if (f.id.value) { await F.updateDoc(F.doc(db, col, f.id.value), { ...d, updatedAt: F.serverTimestamp(), updatedBy: u.uid }); await log("content:edit", col + "/" + f.id.value); say("Changes saved.", true); }
    else { const r = await F.addDoc(F.collection(db, col), { ...d, status: "draft", createdBy: u.uid, createdAt: F.serverTimestamp() }); await log("content:create", col + "/" + r.id); say("Saved as a draft. Click Publish below when ready.", true); }
    reset(); show(); } catch (x) { console.error(x); say("Not allowed or failed: " + (x.code || x.message)); } });
box.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b) return; const p = b.closest("[data-id]"), col = p.dataset.c, id = p.dataset.id, r = F.doc(db, col, id), a = b.dataset.a;
  try {
    if (a === "edit") { const x = (await F.getDoc(r)).data(); f.col.value = col; groups(); [...TXT, "endDate", "venue", "position", "department", "province", "type"].forEach(k => { if (f[k] && x[k] !== undefined) f[k].value = x[k]; }); f.order.value = x.order ?? ""; f.regOpen.checked = !!x.regOpen; f.id.value = id; f.col.disabled = true; $("sv").textContent = "Save changes"; $("cancel").hidden = false; f.scrollIntoView({ behavior: "smooth" }); return; }
    if (a === "regs") return regs(id);
    if (a === "del") { if (!confirm("Delete permanently?")) return; await F.deleteDoc(r); } else await F.updateDoc(r, { status: a, updatedAt: F.serverTimestamp() });
    await log("content:" + a, col + "/" + id); show(); } catch (x) { console.error(x); say("Not allowed or failed: " + (x.code || x.message)); } });
async function regs(id) { const s = await F.getDocs(F.query(F.collection(db, "registrations"), F.where("eventId", "==", id))), rows = s.docs.map(d => d.data()).sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
  $("regs").innerHTML = `<div class="card"><h3>${rows.length} registration(s)</h3>${rows.map(r => `<p class="meta">${esc(r.name)} · ${esc(r.email)}${r.note ? " · " + esc(r.note) : ""}</p>`).join("")}<p><button class="btn sm ghost" id="rc">Download CSV</button></p></div>`; $("rc").onclick = () => csv("registrations-" + id + ".csv", rows, ["name", "email", "note", "eventTitle", "createdAt"]); $("regs").scrollIntoView({ behavior: "smooth" }); }
$("svr").onclick = () => regs("summit-interest").catch(x => say("Not allowed: " + (x.code || x.message)));
show();
