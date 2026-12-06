import { db, storage, F, S, esc } from "./firebase.js";
import { guard } from "./admin.js";
const { u, r } = await guard(["super_admin", "president", "membership_director", "verification_officer"]); const box = document.getElementById("apps");
const log = (action, target) => F.addDoc(F.collection(db, "activity_logs"), { action, target, by: u.uid, role: r, at: F.serverTimestamp() });
async function show() {
  const s = await F.getDocs(F.query(F.collection(db, "membership_applications"), F.orderBy("createdAt", "desc"), F.limit(50)));
  box.innerHTML = s.empty ? '<p class="empty">No applications yet.</p>' : s.docs.map(d => { const a = d.data(); return `<article class="card" data-id="${d.id}"><h3>${esc(a.name)} <span class="tag">${esc(a.status)}</span></h3>
  <p class="meta">${esc(a.applicationId)} · Category ${esc(a.category)} · ${esc(a.exam)} ${esc(a.year)} · ${esc(a.province)}, ${esc(a.district)}</p><p>Claim: ${esc(a.claim)} (${esc(a.board)}), ${esc(a.institution)}</p>${a.minor ? '<p class="tag">Minor</p>' : ""}${a.note ? `<p>Note: ${esc(a.note)}</p>` : ""}
  <div class="row"><button class="btn sm ghost" data-a="docs">View evidence</button><button class="btn sm ghost" data-a="Under Review">Start review</button><button class="btn sm ghost" data-a="Clarification Required">Ask clarification</button><button class="btn sm" data-a="Approved">Approve</button><button class="btn sm ghost" data-a="Rejected">Reject</button></div></article>`; }).join("");
}
box.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id, ref = F.doc(db, "membership_applications", id), a = (await F.getDoc(ref)).data(), act = b.dataset.a;
  try {
    if (act === "docs") { const s = await F.getDocs(F.collection(db, "membership_applications", id, "evidence")), card = b.closest("[data-id]"); let box = card.querySelector(".evbox"); if (!box) { box = document.createElement("div"); box.className = "evbox row"; card.append(box); }
      box.innerHTML = s.empty ? "<p class='meta'>No evidence files were saved.</p>" : ""; for (const d of s.docs) { const x = d.data(), u = URL.createObjectURL(new Blob([Uint8Array.from(atob(x.data), c => c.charCodeAt(0))], { type: x.type })); const l = document.createElement("a"); l.className = "btn sm ghost"; l.href = u; l.target = "_blank"; l.rel = "noopener"; l.textContent = "Open " + x.name; box.append(l); } return; }
    const note = ["Rejected", "Clarification Required"].includes(act) ? prompt("Reason (stored internally and shown to applicant if clarification):") : ""; if (note === null) return;
    if (act === "Approved") { if (!confirm("Confirm you checked the documents against the claim. Approve?")) return;
      const cref = F.doc(db, "settings", "counters"); let mid;
      await F.runTransaction(db, async t => { const c = await t.get(cref), n = (c.exists() ? c.data().members : 0) + 1; mid = "N4GT-" + String(n).padStart(5, "0"); t.set(cref, { members: n }, { merge: true });
        t.set(F.doc(db, "verified_members", a.applicantUid), { name: a.name, email: a.email, membershipId: mid, category: a.category, exam: a.exam, year: a.year, institution: a.institution, district: a.district, province: a.province, minor: a.minor, publicConsent: a.publicConsent, guardianConsent: a.guardianConsent, listed: false, status: "active", approvedBy: u.uid, approvedAt: F.serverTimestamp() }); });
      await F.updateDoc(ref, { status: "Approved", membershipId: mid, reviewer: u.uid, decidedAt: F.serverTimestamp() }); }
    else await F.updateDoc(ref, { status: act, note: note || "", reviewer: u.uid, decidedAt: F.serverTimestamp() });
    await log("application:" + act, id); show();
  } catch (x) { console.error(x); alert("Not allowed or failed: " + (x.code || x.message)); } });
show();
