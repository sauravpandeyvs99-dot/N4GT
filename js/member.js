import { auth, db, A, F, esc, waitUser, say, getRole } from "./firebase.js";
import { makeCard } from "./card.js";
const u = await waitUser(); if (!u) { location.href = "../login.html"; await new Promise(() => {}); }
const ref = F.doc(db, "verified_members", u.uid), s = await F.getDoc(ref);
if (!s.exists() || s.data().status !== "active") {
  if (await getRole(u.uid)) location.href = "../admin/dashboard.html"; // administrators without a member record go back to admin
  else { await A.signOut(auth); location.href = "../login.html"; }
  await new Promise(() => {});
}
const m = s.data(), $ = i => document.getElementById(i);
$("me").innerHTML = `<h3>${esc(m.name)}</h3><p>Membership ID: <strong>${esc(m.membershipId)}</strong><br>Category: ${esc(m.category)}<br>Status: ${esc(m.status)}</p>`;
// ---- membership card ----
let cardCv = null; const logo = new URL("../../assets/images/logo.png", location.href).href;
makeCard(m, logo).then(c => { cardCv = c; c.className = "cardcv"; $("cardbox").append(c); }).catch(e => console.error(e));
$("dl").onclick = () => { if (!cardCv) return; cardCv.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "N4GT-card-" + m.membershipId + ".png"; a.click(); }); };
// ---- profile and directory listing ----
const f = $("prof"); f.bio.value = m.bio || ""; f.listed.checked = !!m.listed;
const canList = !!m.publicConsent && (!m.minor || !!m.guardianConsent);
async function save(want, bio) {
  const b = F.writeBatch(db); b.update(ref, { bio, listed: want });
  const old = await F.getDocs(F.query(F.collection(db, "public_members"), F.where("membershipId", "==", m.membershipId)));
  old.docs.forEach(d => { if (!(want && d.id === u.uid)) b.delete(d.ref); });
  if (want) b.set(F.doc(db, "public_members", u.uid), { name: m.name, nameLower: String(m.name).toLowerCase(), membershipId: m.membershipId, category: m.category, exam: m.exam, year: m.year, institution: m.institution, district: m.district, province: m.province, bio });
  await b.commit();
}
f.addEventListener("submit", async e => { e.preventDefault();
  const want = f.listed.checked, bio = f.bio.value.slice(0, 500), btn = f.querySelector(".btn"); btn.disabled = true;
  try {
    if (want && !canList) { f.listed.checked = false; return say("You did not give public-directory consent when you applied (or a guardian has not consented), so you cannot be listed. Contact the committee to change this."); }
    await save(want, bio);
    say(want ? "Saved. You are now visible in the public directory." : "Saved. You are no longer in the public directory.", true);
  } catch (x) { console.error(x); say("Could not save: " + (x.code || x.message)); }
  finally { btn.disabled = false; } });
// ---- privacy requests ----
const pm = (t, ok) => { const e = $("pmsg"); e.textContent = t; e.className = ok ? "ok" : "err"; };
async function sendReq(type, message) { await F.addDoc(F.collection(db, "privacy_requests"), { uid: u.uid, membershipId: m.membershipId, name: m.name, email: m.email || u.email || "", type, message, status: "New", createdAt: F.serverTimestamp() }); }
async function myReqs() { try { const s = await F.getDocs(F.query(F.collection(db, "privacy_requests"), F.where("uid", "==", u.uid))); $("pl").innerHTML = s.docs.map(d => d.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(x => `<div class="card"><strong>${esc(x.type)}</strong> <span class="tag">${esc(x.status)}</span><p class="meta">${esc(x.message)}</p>${x.note ? `<p class="meta">Reply: ${esc(x.note)}</p>` : ""}</div>`).join(""); } catch (e) { console.error(e); } }
$("pr").addEventListener("submit", async e => { e.preventDefault(); const p = $("pr");
  try { await sendReq(p.type.value, p.message.value.trim()); p.reset(); pm("Request sent. The committee will respond.", true); myReqs(); } catch (x) { console.error(x); pm("Could not send: " + (x.code || x.message)); } });
$("wd").onclick = async () => { if (!confirm("Remove you from the public directory right now?")) return;
  try { await save(false, f.bio.value.slice(0, 500)); f.listed.checked = false; await sendReq("Withdraw consent to publish my details", "I removed my public listing myself."); pm("You are no longer in the public directory.", true); myReqs(); } catch (x) { console.error(x); pm("Could not remove: " + (x.code || x.message)); } };
myReqs();
$("out").onclick = async () => { await A.signOut(auth); location.href = "../login.html"; };
