import { auth, db, A, F, esc, waitUser, say, getRole } from "./firebase.js";
const u = await waitUser(); if (!u) { location.href = "../login.html"; await new Promise(() => {}); }
const ref = F.doc(db, "verified_members", u.uid), s = await F.getDoc(ref);
if (!s.exists() || s.data().status !== "active") {
  if (await getRole(u.uid)) location.href = "../admin/dashboard.html"; // administrators without a member record go back to admin
  else { await A.signOut(auth); location.href = "../login.html"; }
  await new Promise(() => {});
}
const m = s.data(); document.getElementById("me").innerHTML = `<h3>${esc(m.name)}</h3><p>Membership ID: <strong>${esc(m.membershipId)}</strong><br>Category: ${esc(m.category)}<br>Status: ${esc(m.status)}</p>`;
const f = document.getElementById("prof"); f.bio.value = m.bio || ""; f.listed.checked = !!m.listed;
const canList = !!m.publicConsent && (!m.minor || !!m.guardianConsent);
f.addEventListener("submit", async e => { e.preventDefault();
  const want = f.listed.checked, bio = f.bio.value.slice(0, 500), btn = f.querySelector(".btn"); btn.disabled = true;
  try {
    if (want && !canList) { f.listed.checked = false; return say("You did not give public-directory consent when you applied (or a guardian has not consented), so you cannot be listed. Contact the committee to change this."); }
    const b = F.writeBatch(db);
    b.update(ref, { bio, listed: want });
    // remove every public profile that carries this membership ID (also stray ones), then re-create it if wanted
    const old = await F.getDocs(F.query(F.collection(db, "public_members"), F.where("membershipId", "==", m.membershipId)));
    old.docs.forEach(d => { if (!(want && d.id === u.uid)) b.delete(d.ref); });
    if (want) b.set(F.doc(db, "public_members", u.uid), { name: m.name, nameLower: String(m.name).toLowerCase(), membershipId: m.membershipId, category: m.category, exam: m.exam, year: m.year, institution: m.institution, district: m.district, province: m.province, bio });
    await b.commit();
    say(want ? "Saved. You are now visible in the public directory." : "Saved. You are no longer in the public directory.", true);
  } catch (x) { console.error(x); say("Could not save: " + (x.code || x.message)); }
  finally { btn.disabled = false; } });
document.getElementById("out").onclick = async () => { await A.signOut(auth); location.href = "../login.html"; };
