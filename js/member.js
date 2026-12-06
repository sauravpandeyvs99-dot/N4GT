import { auth, db, A, F, esc, waitUser, say } from "./firebase.js";
const u = await waitUser(); if (!u) location.href = "../login.html";
const ref = F.doc(db, "verified_members", u.uid), s = await F.getDoc(ref);
if (!s.exists() || s.data().status !== "active") { await A.signOut(auth); location.href = "../login.html"; }
const m = s.data(); document.getElementById("me").innerHTML = `<h3>${esc(m.name)}</h3><p>Membership ID: <strong>${esc(m.membershipId)}</strong><br>Category: ${esc(m.category)}<br>Status: ${esc(m.status)}</p>`;
const f = document.getElementById("prof"); f.bio.value = m.bio || ""; f.listed.checked = !!m.listed;
f.addEventListener("submit", async e => { e.preventDefault();
  try { await F.updateDoc(ref, { bio: f.bio.value.slice(0, 500), listed: f.listed.checked });
    const p = F.doc(db, "public_members", u.uid);
    if (f.listed.checked && m.publicConsent && (!m.minor || m.guardianConsent)) await F.setDoc(p, { name: m.name, nameLower: m.name.toLowerCase(), membershipId: m.membershipId, category: m.category, exam: m.exam, year: m.year, institution: m.institution, district: m.district, province: m.province, bio: f.bio.value.slice(0, 500) });
    else await F.deleteDoc(p).catch(() => {});
    say("Profile saved.", true); } catch (x) { console.error(x); say("Could not save. You may not have given public consent at application."); } });
document.getElementById("out").onclick = async () => { await A.signOut(auth); location.href = "../login.html"; };
