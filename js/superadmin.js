import { auth, db, A, F, esc } from "./firebase.js";
import { guard } from "./admin.js";
import { csv } from "./csv.js";
const { u } = await guard(["super_admin"]);
const $ = s => document.querySelector(s), msg = (t, ok) => { const m = $("#msg"); m.textContent = t; m.className = ok ? "ok" : "err"; };
const log = (a, t) => F.addDoc(F.collection(db, "activity_logs"), { action: a, target: t, by: u.uid, role: "super_admin", at: F.serverTimestamp() }).catch(() => {});
const ROLES = ["super_admin", "president", "general_secretary", "membership_director", "verification_officer", "academic_director", "communications_director", "content_admin"];
$("#rs").innerHTML = ROLES.map(x => `<option>${x}</option>`).join("");
const load = { admins, members, apps: apps, directory, summit };
document.querySelectorAll("[data-tab]").forEach(a => a.onclick = e => { e.preventDefault(); document.querySelectorAll("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== a.dataset.tab); load[a.dataset.tab]?.(); });
const fail = x => msg("Not allowed or failed: " + (x.code || x.message));
// ---- administrators ----
async function admins() { const s = await F.getDocs(F.collection(db, "admins"));
  $("#al").innerHTML = s.docs.map(d => { const x = d.data(); return `<article class="card" data-id="${esc(d.id)}"><h3>${esc(x.name || "(no name)")} <span class="tag">${esc(x.role)}</span> <span class="tag">${x.active ? "active" : "suspended"}</span></h3><p class="meta">UID ${esc(d.id)}</p><div class="row"><button class="btn sm ghost" data-a="role">Change role</button><button class="btn sm ghost" data-a="tog">${x.active ? "Suspend" : "Activate"}</button><button class="btn sm ghost" data-a="del">Remove</button></div></article>`; }).join("") || '<p class="empty">No administrator records. Your owner email still has full access.</p>'; }
$("#af").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  try { await F.setDoc(F.doc(db, "admins", d.uid.trim()), { name: d.name, role: d.role, active: true, updatedAt: F.serverTimestamp() }, { merge: true }); await log("admin:set:" + d.role, d.uid); e.target.reset(); msg("Administrator saved.", true); admins(); } catch (x) { fail(x); } };
$("#al").onclick = async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id, ref = F.doc(db, "admins", id);
  if (id === u.uid) return msg("You cannot change your own administrator record here.");
  try { const cur = (await F.getDoc(ref)).data(), a = b.dataset.a;
    if (a === "role") { const r = prompt("New role:\n" + ROLES.join("\n"), cur.role); if (!r) return; if (!ROLES.includes(r)) return msg("Unknown role."); await F.updateDoc(ref, { role: r }); }
    if (a === "tog") await F.updateDoc(ref, { active: !cur.active });
    if (a === "del") { if (!confirm("Remove this administrator?")) return; await F.deleteDoc(ref); }
    await log("admin:" + a, id); msg("Done.", true); admins(); } catch (x) { fail(x); } };
// Removes EVERY public profile of a member (by document ID and by membership ID, so stray copies go too).
async function purge(m, id, patch) {
  const b = F.writeBatch(db), seen = new Set([id]); b.delete(F.doc(db, "public_members", id));
  if (m.membershipId) (await F.getDocs(F.query(F.collection(db, "public_members"), F.where("membershipId", "==", m.membershipId)))).docs.forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); b.delete(d.ref); } });
  if (patch) b.update(F.doc(db, "verified_members", id), patch);
  await b.commit();
}
// ---- public directory (exactly what visitors see) ----
let stale = [];
async function directory() {
  const [pub, ver] = await Promise.all([F.getDocs(F.collection(db, "public_members")), F.getDocs(F.query(F.collection(db, "verified_members"), F.limit(500)))]);
  const vm = new Map(ver.docs.map(d => [d.id, d.data()])); stale = [];
  $("#dl").innerHTML = pub.docs.map(d => { const x = d.data(), v = vm.get(d.id), ok = !!v && v.status === "active" && v.listed === true; if (!ok) stale.push(d.id);
    return `<article class="card" data-id="${esc(d.id)}"><h3>${esc(x.name || "(no name)")} <span class="tag">${ok ? "valid" : "stale"}</span></h3><p class="meta">Directory entry ID: ${esc(d.id)} · ${esc(x.membershipId || "no membership ID")}</p><p class="meta">${ok ? "Matches an active member who chose to be listed." : v ? "The member record says: not listed or not active." : "No member record has this ID (a stray entry)."}</p><div class="row"><button class="btn sm ghost">Remove from directory</button></div></article>`; }).join("") || '<p class="empty">The public directory is empty.</p>';
}
$("#dl").onclick = async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id; if (!confirm("Remove this entry from the public directory?")) return;
  try { await F.deleteDoc(F.doc(db, "public_members", id)); await F.updateDoc(F.doc(db, "verified_members", id), { listed: false }).catch(() => {}); await log("directory:remove", id); msg("Removed from the directory.", true); directory(); } catch (x) { fail(x); } };
$("#clean").onclick = async () => { if (!stale.length) return msg("No stale entries.", true); if (!confirm("Remove " + stale.length + " stale entries from the public directory?")) return;
  try { for (const id of stale) await F.deleteDoc(F.doc(db, "public_members", id)); await log("directory:clean", stale.length + " entries"); msg("Stale entries removed.", true); directory(); } catch (x) { fail(x); } };
// ---- members ----
let mem = [];
async function members() { const s = await F.getDocs(F.query(F.collection(db, "verified_members"), F.limit(300))); mem = s.docs.map(d => ({ id: d.id, ...d.data() })); draw(); }
const canPublish = m => m.status === "active" && m.publicConsent === true && (!m.minor || m.guardianConsent === true);
const draw = () => { const q = ($("#mq").value || "").toLowerCase();
  $("#ml").innerHTML = mem.filter(m => [m.name, m.email, m.membershipId].join(" ").toLowerCase().includes(q)).map(m => {
    const eligible = canPublish(m);
    const consent = m.publicConsent === true ? (m.minor ? (m.guardianConsent === true ? "Public + guardian consent recorded" : "Guardian consent missing") : "Public consent recorded") : "Public consent not granted";
    const visibility = m.listed ? '<span class="tag">publicly listed</span>' : '<span class="tag">not listed</span>';
    const visibilityDisabled = !m.listed && !eligible ? "disabled" : "";
    return `<article class="card" data-id="${esc(m.id)}"><h3>${esc(m.name)} <span class="tag">${esc(m.status)}</span> ${visibility}</h3>
      <p class="meta">${esc(m.membershipId)} · ${esc(m.email)} · Category ${esc(m.category)}</p>
      <p>${esc(m.institution)}, ${esc(m.district)}, ${esc(m.province)}</p>
      <p class="meta">Consent: ${esc(consent)}</p>
      <div class="row"><button class="btn sm" data-a="vis" ${visibilityDisabled}>${m.listed ? "Disable public visibility" : "Enable public visibility"}</button>
      <button class="btn sm ghost" data-a="edit">Edit</button><button class="btn sm ghost" data-a="tog">${m.status === "active" ? "Suspend" : "Reactivate"}</button>
      <button class="btn sm ghost" data-a="reset">Send password reset</button><button class="btn sm ghost" data-a="del">Delete</button></div></article>`;
  }).join("") || '<p class="empty">No members.</p>'; };
$("#mq").oninput = draw;
$("#ml").onclick = async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id, m = mem.find(x => x.id === id), ref = F.doc(db, "verified_members", id), pub = F.doc(db, "public_members", id), a = b.dataset.a;
  try {
    if (a === "vis") {
      if (m.listed) {
        if (!confirm("Disable this member's public visibility and remove their public directory profile?")) return;
        await purge(m, id, { listed: false, visibilityUpdatedAt: F.serverTimestamp(), visibilityUpdatedBy: u.uid });
        await log("member:public_visibility_disabled", id);
        msg("Public visibility disabled and directory profile removed.", true);
      } else {
        if (!canPublish(m)) return msg("Cannot enable visibility: the member must be active and have the required public-directory consent recorded.");
        if (!confirm("Enable public visibility? This will publish the member's name, membership ID, category, exam, year, institution, district, province and bio in the public directory.")) return;
        await F.runTransaction(db, async t => {
          const fresh = await t.get(ref);
          if (!fresh.exists()) throw new Error("Member record no longer exists.");
          const current = fresh.data();
          if (current.status !== "active" || current.publicConsent !== true || (current.minor && current.guardianConsent !== true)) {
            throw new Error("Required consent is missing or the member is not active.");
          }
          t.update(ref, { listed: true, visibilityUpdatedAt: F.serverTimestamp(), visibilityUpdatedBy: u.uid });
          t.set(pub, {
            name: current.name || "",
            nameLower: String(current.name || "").toLowerCase(),
            membershipId: current.membershipId || "",
            category: current.category || "",
            exam: current.exam || "",
            year: current.year || "",
            institution: current.institution || "",
            district: current.district || "",
            province: current.province || "",
            bio: String(current.bio || "").slice(0, 500)
          });
        });
        await log("member:public_visibility_enabled", id);
        msg("Public visibility enabled. The member is now listed in the directory.", true);
      }
      await members();
      return;
    }
    if (a === "edit") { const p = {}; for (const k of ["name", "institution", "district", "province", "category"]) { const v = prompt("Edit " + k + " (Cancel to keep)", m[k] || ""); if (v !== null && v !== m[k]) p[k] = v; } if (!Object.keys(p).length) return; await F.updateDoc(ref, p); if (m.listed) { const q = { ...p }; if (p.name) q.nameLower = p.name.toLowerCase(); await F.updateDoc(pub, q).catch(() => {}); } }
    if (a === "tog") { const st = m.status === "active" ? "suspended" : "active"; await F.updateDoc(ref, { status: st, ...(st === "suspended" ? { listed: false } : {}) }); if (st === "suspended") await purge(m, id); if (m.membershipId) await F.setDoc(F.doc(db, "verify_ids", m.membershipId), { status: st }, { merge: true }).catch(() => {}); }
    if (a === "reset") { await A.sendPasswordResetEmail(auth, m.email); msg("Password reset email sent to " + m.email, true); await log("member:reset", id); return; }
    if (a === "del") { if (!confirm("Delete this member's records? This cannot be undone. Their login must be deleted separately in Firebase Authentication.")) return; await purge(m, id); if (m.membershipId) await F.deleteDoc(F.doc(db, "verify_ids", m.membershipId)).catch(() => {}); await F.deleteDoc(ref); }
    await log("member:" + a, id); msg("Done.", true); members(); } catch (x) { fail(x); } };
// ---- all applications ----
async function apps() { const s = await F.getDocs(F.query(F.collection(db, "membership_applications"), F.orderBy("createdAt", "desc"), F.limit(100)));
  $("#pl").innerHTML = s.docs.map(d => { const x = d.data(); return `<article class="card" data-id="${d.id}"><h3>${esc(x.name)} <span class="tag">${esc(x.status)}</span></h3><p class="meta">${esc(x.applicationId)} · ${esc(x.email)} · ${esc(x.province)}</p><div class="row"><button class="btn sm ghost">Delete application and documents</button></div></article>`; }).join("") || '<p class="empty">No applications.</p>'; }
$("#pl").onclick = async e => { const b = e.target.closest("button"); if (!b) return; const id = b.closest("[data-id]").dataset.id; if (!confirm("Delete this application and its documents permanently?")) return;
  try { const ev = await F.getDocs(F.collection(db, "membership_applications", id, "evidence")); for (const d of ev.docs) await F.deleteDoc(d.ref); await F.deleteDoc(F.doc(db, "membership_applications", id)); await log("application:delete", id); msg("Deleted.", true); apps(); } catch (x) { fail(x); } };
// ---- backup ----
$("#ex").onclick = async () => { msg("Preparing backup…", true); const out = { exportedAt: new Date().toISOString() };
  for (const c of ["admins", "verified_members", "public_members", "membership_applications", "submissions", "articles", "events", "initiatives", "resources", "opportunities", "team", "activity_logs"]) { try { out[c] = (await F.getDocs(F.collection(db, c))).docs.map(d => ({ id: d.id, ...d.data() })); } catch (x) { out[c] = "not readable: " + (x.code || ""); } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" })); a.download = "n4gt-backup-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); msg("Backup downloaded. Keep it somewhere safe.", true); };
admins();

// ---- CSV exports, verification records, summit settings ----
const ini = n => String(n || "").split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + ".").join(" ");
$("#csvm").onclick = async () => { try { const s = await F.getDocs(F.collection(db, "verified_members")); csv("members.csv", s.docs.map(d => d.data()), ["membershipId", "name", "email", "category", "exam", "year", "institution", "district", "province", "status", "listed"]); } catch (x) { fail(x); } };
$("#csva").onclick = async () => { try { const s = await F.getDocs(F.collection(db, "membership_applications")); csv("applications.csv", s.docs.map(d => d.data()), ["applicationId", "name", "email", "category", "exam", "year", "institution", "province", "district", "status", "createdAt"]); } catch (x) { fail(x); } };
$("#sync").onclick = async () => { try { const s = await F.getDocs(F.collection(db, "verified_members")); let n = 0; for (const d of s.docs) { const m = d.data(); if (!m.membershipId) continue; await F.setDoc(F.doc(db, "verify_ids", m.membershipId), { status: m.status === "active" ? "active" : "suspended", category: m.category, since: m.approvedAt?.toDate ? m.approvedAt.toDate().getFullYear() : new Date().getFullYear(), initials: ini(m.name) }); n++; } await log("verify:sync", n + " records"); msg("Verification records updated for " + n + " members.", true); } catch (x) { fail(x); } };
async function summit() { const d = await F.getDoc(F.doc(db, "settings", "summit")), x = d.exists() ? d.data() : {}, f = $("#sf");
  f.venue.value = x.venue || ""; f.note.value = x.note || ""; f.date.value = x.date ? new Date(new Date(x.date).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ""; }
$("#sf").onsubmit = async e => { e.preventDefault(); const f = e.target;
  try { await F.setDoc(F.doc(db, "settings", "summit"), { date: f.date.value ? new Date(f.date.value).toISOString() : "", venue: f.venue.value.trim(), note: f.note.value.trim() }); await log("summit:update", "settings/summit"); msg("Summit details saved.", true); } catch (x) { fail(x); } };
