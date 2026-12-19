import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
await guard(["super_admin", "president"]);
const s = await F.getDocs(F.query(F.collection(db, "activity_logs"), F.orderBy("at", "desc"), F.limit(150)));
document.getElementById("lg").innerHTML = s.docs.map(d => { const x = d.data(); return `<div class="card logr"><strong>${esc(x.action)}</strong> <span class="meta">${esc(x.target || "")}</span><br><span class="meta">${x.at && x.at.toDate ? esc(x.at.toDate().toLocaleString()) : ""} · ${esc(x.role || "")} · ${esc(String(x.by || "").slice(0, 8))}</span></div>`; }).join("") || '<p class="empty">No activity recorded yet.</p>';
