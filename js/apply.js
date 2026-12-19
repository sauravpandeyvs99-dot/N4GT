import { auth, db, A, F, say, configured } from "./firebase.js";
import { prepFile } from "./compress.js";
import { protect } from "./spam.js";
const form = document.getElementById("apply"), chk = protect(document.getElementById("apply"), "apply"), OK = ["application/pdf", "image/jpeg", "image/png"];
form.addEventListener("submit", async e => {
  e.preventDefault(); if (!configured) return say("Site not connected to Firebase yet. See SETUP.md.");
  const f = new FormData(form), v = n => (f.get(n) || "").toString().trim(), files = [...form.files.files];
  if (!form.checkValidity()) return say("Please complete all required fields.");
  const bad = chk(); if (bad) return say(bad);
  if (v("minor") === "yes" && !f.get("guardian")) return say("A guardian must consent for applicants under 18.");
  if (files.length > 4) return say("Please attach at most 4 files.");
  if (files.some(x => !OK.includes(x.type) || x.size > 15 * 1024 * 1024)) return say("Files must be JPG, PNG or a small PDF.");
  const btn = form.querySelector("button"); btn.disabled = true; say("Submitting…", true);
  try {
    const { user } = await A.createUserWithEmailAndPassword(auth, v("email"), v("password"));
    await A.sendEmailVerification(user).catch(() => {});
    const ev = []; say("Preparing your documents…", true); for (const x of files) ev.push(await prepFile(x));
    const appId = "N4GT-APP-" + Date.now().toString(36).toUpperCase();
    const ref = await F.addDoc(F.collection(db, "membership_applications"), {
      applicantUid: user.uid, applicationId: appId, status: "Submitted", name: v("name"), email: v("email"), category: v("category"), exam: v("exam"), year: +v("year"), board: v("board"),
      claim: v("claim"), institution: v("institution"), province: v("province"), district: v("district"), minor: v("minor") === "yes", statement: v("statement"),
      consent: true, publicConsent: !!f.get("publicConsent"), guardianConsent: !!f.get("guardian"), evidenceCount: ev.length, evidenceNames: ev.map(x => x.name), createdAt: F.serverTimestamp() });
    for (const x of ev) await F.addDoc(F.collection(db, "membership_applications", ref.id, "evidence"), { ...x, uid: user.uid, createdAt: F.serverTimestamp() });
    form.reset(); say(`Submitted. Your application ID is ${appId}. We will review it manually.`, true); document.getElementById("msg").insertAdjacentHTML("beforeend", ' <a href="track.html">Track my application</a>');
  } catch (err) { console.error(err); say(err.code === "auth/email-already-in-use" ? "This email already has an account. Sign in at the portal." : (err.message && !err.code ? err.message : "Could not submit. Check your details and try again.")); btn.disabled = false; }
});
