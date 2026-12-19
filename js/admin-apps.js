import { db, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
import { csv } from "./csv.js";
const { u, r } = await guard(["super_admin", "president", "membership_director", "verification_officer"]); const box = document.getElementById("apps");
const CK = {
  A: ["Name on the document matches the application", "Examination and board are officially recognised", "The document shows exactly 4.00 GPA", "Year and institution match the claim", "Document looks genuine and unaltered", "Age and guardian consent checked (if under 18)"],
  B1: ["Official document shows the national distinction or rank", "Issuing authority or competition is official and national", "Name, year and institution match the claim", "Document looks genuine and unaltered", "Age and guardian consent checked (if under 18)"],
  B2: ["An independent, checkable source confirms the distinction", "The source is credible and can be verified by a second person", "The distinction is national-level and meets N4GT's approved criteria", "Name, year and institution match the claim", "Age and guardian consent checked (if under 18)"] };
let cache = [];
const log = (action, target) => F.addDoc(F.collection(db, "activity_logs"), { action, target, by: u.uid, role: r, at: F.serverTimestamp() });
const ini = n => String(n || "").split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + ".").join(" ");
async function show() {
  const s = await F.getDocs(F.query(F.collection(db, "membership_applications"), F.orderBy("createdAt", "desc"), F.limit(60)));
  cache = s.docs.map(d => ({ id: d.id, ...d.data() }));
  box.innerHTML = '<p><button class="btn sm ghost" id="exp">Download CSV of these applications</button></p>' + (cache.map(a => { const cl = a.checklist || {}, list = CK[a.category] || [];
    return `<article class="card" data-id="${a.id}"><h3>${esc(a.name)} <span class="tag">${esc(a.status)}</span></h3>
    <p class="meta">${esc(a.applicationId)} · Category ${esc(a.category)} · ${esc(a.exam)} ${esc(a.year)} · ${esc(a.province)}, ${esc(a.district)}</p><p>Claim: ${esc(a.claim)} (${esc(a.board)}), ${esc(a.institution)}</p>${a.minor ? '<p class="tag">Minor</p>' : ""}${a.statement ? `<p class="meta">Statement: ${esc(a.statement)}</p>` : ""}${a.note ? `<p>Note: ${esc(a.note)}</p>` : ""}${a.reply ? `<p class="quote">Applicant reply: ${esc(a.reply)}</p>` : ""}
    <div class="ckrow"><strong>Verification checklist</strong>${list.map((t, i) => `<label class="ckl"><input type="checkbox" data-k="c${i}" ${cl["c" + i] ? "checked" : ""}> ${esc(t)}</label>`).join("")}</div>
    <div class="row"><button class="btn sm ghost" data-a="docs">View evidence</button><button class="btn sm ghost" data-a="Under Review">Start review</button><button class="btn sm ghost" data-a="Clarification Required">Ask clarification</button><button class="btn sm" data-a="Approved">Approve</button><button class="btn sm ghost" data-a="Rejected">Reject</button></div></article>`; }).join("") || '<p class="empty">No applications yet.</p>');
}
box.addEventListener("change", async e => { const k = e.target.dataset.k; if (!k) return; const id = e.target.closest("[data-id]").dataset.id;
  try { await F.updateDoc(F.doc(db, "membership_applications", id), { ["checklist." + k]: e.target.checked }); } catch (x) { e.target.checked = !e.target.checked; alert("Not allowed: " + (x.code || x.message)); } });
box.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b) return;
  if (b.id === "exp") return csv("applications.csv", cache, ["applicationId", "name", "email", "category", "exam", "year", "board", "claim", "institution", "province", "district", "status", "minor", "publicConsent", "guardianConsent", "createdAt"]);
  const id = b.closest("[data-id]").dataset.id, ref = F.doc(db, "membership_applications", id), a = (await F.getDoc(ref)).data(), act = b.dataset.a;
  try {
    if (act === "docs") { const s = await F.getDocs(F.collection(db, "membership_applications", id, "evidence")), card = b.closest("[data-id]"); let ev = card.querySelector(".evbox"); if (!ev) { ev = document.createElement("div"); ev.className = "evbox row"; card.append(ev); }
      ev.innerHTML = s.empty ? "<p class='meta'>No evidence files were saved.</p>" : ""; for (const d of s.docs) { const x = d.data(), url = URL.createObjectURL(new Blob([Uint8Array.from(atob(x.data), c => c.charCodeAt(0))], { type: x.type })), l = document.createElement("a"); l.className = "btn sm ghost"; l.href = url; l.target = "_blank"; l.rel = "noopener"; l.textContent = "Open " + x.name; ev.append(l); } return; }
    const note = ["Rejected", "Clarification Required"].includes(act) ? prompt(act === "Rejected" ? "Reason (kept internally, not shown to the applicant):" : "What do you need from the applicant? (They will see this on the Track page)") : ""; if (note === null) return;
    if (act === "Approved") { const need = (CK[a.category] || []).length, done = Object.values(a.checklist || {}).filter(Boolean).length; if (done < need) return alert("Please complete the whole verification checklist first (" + done + " of " + need + " done).");
      if (!confirm("You confirm the documents were checked against the claim. Approve?")) return;
      const cref = F.doc(db, "settings", "counters"); let mid;
      await F.runTransaction(db, async t => { const c = await t.get(cref), n = (c.exists() ? c.data().members : 0) + 1; mid = "N4GT-" + String(n).padStart(5, "0"); t.set(cref, { members: n }, { merge: true });
        t.set(F.doc(db, "verified_members", a.applicantUid), { name: a.name, email: a.email, membershipId: mid, category: a.category, exam: a.exam, year: a.year, institution: a.institution, district: a.district, province: a.province, minor: a.minor, publicConsent: a.publicConsent, guardianConsent: a.guardianConsent, listed: false, status: "active", approvedBy: u.uid, approvedAt: F.serverTimestamp() });
        t.set(F.doc(db, "verify_ids", mid), { status: "active", category: a.category, since: new Date().getFullYear(), initials: ini(a.name) }); });
      await F.updateDoc(ref, { status: "Approved", membershipId: mid, reviewer: u.uid, decidedAt: F.serverTimestamp() }); }
    else await F.updateDoc(ref, { status: act, note: note || "", reviewer: u.uid, decidedAt: F.serverTimestamp() });
    await log("application:" + act, id); show();
  } catch (x) { console.error(x); alert("Not allowed or failed: " + (x.code || x.message)); } });
show();
