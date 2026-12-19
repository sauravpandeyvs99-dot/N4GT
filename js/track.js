import { auth, db, A, F, esc, say, configured } from "./firebase.js";
import { prepFile } from "./compress.js";
const $ = i => document.getElementById(i), tl = $("tl"), tr = $("tr"), box = $("apps");
const STEP = { Submitted: 0, "Under Review": 1, "Clarification Required": 1, Approved: 2, Rejected: 2, Withdrawn: 2 };
const when = t => t && t.toDate ? t.toDate().toLocaleDateString() : "";
function view(d) { const a = d.data(), s = STEP[a.status] ?? 0, st = ["Received", "Being reviewed", "Decision"];
  let more = "";
  if (a.status === "Submitted" || a.status === "Under Review") more = "<p>We are checking your documents. You do not need to do anything.</p>";
  if (a.status === "Clarification Required") more = `<p><strong>We need a little more from you:</strong></p><p class="quote">${esc(a.note || "Please contact us.")}</p><form class="form reply"><label>Your reply<textarea name="reply" required maxlength="800"></textarea></label><label>Extra documents (optional, up to 3)<input type="file" name="files" accept=".pdf,.jpg,.jpeg,.png" multiple></label><button class="btn">Send reply</button></form>`;
  if (a.status === "Approved") more = `<p>Congratulations! Your membership ID is <strong>${esc(a.membershipId || "")}</strong>.</p><p><a class="btn" href="portal/login.html">Open the member portal</a></p>`;
  if (a.status === "Rejected") more = "<p>Your application was not approved. If you think there is a mistake, please contact us.</p>";
  const canW = ["Submitted", "Under Review", "Clarification Required"].includes(a.status);
  return `<article class="card" data-id="${d.id}"><h3>${esc(a.applicationId)} <span class="tag">${esc(a.status)}</span></h3><p class="meta">${esc(a.name)} · Category ${esc(a.category)} · submitted ${esc(when(a.createdAt))}</p>
  <ol class="steps">${st.map((t, i) => `<li class="${i < s ? "done" : i === s ? "now" : ""}">${t}</li>`).join("")}</ol>${more}${canW ? '<p><button class="btn sm ghost" data-w="1">Withdraw application</button></p>' : ""}</article>`; }
async function load(u) { tl.hidden = true; tr.hidden = false;
  try { const s = await F.getDocs(F.query(F.collection(db, "membership_applications"), F.where("applicantUid", "==", u.uid))); const docs = s.docs.sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));
    box.innerHTML = docs.map(view).join("") || '<p class="empty">No application found for this account. Did you apply with another email?</p>'; } catch (e) { console.error(e); say("Could not load your application: " + (e.code || e.message)); } }
tl.addEventListener("submit", async e => { e.preventDefault(); if (!configured) return say("Site not connected to Firebase yet.");
  try { say("Signing in…", true); await A.signInWithEmailAndPassword(auth, tl.email.value.trim(), tl.password.value); say(""); } catch (x) { say("Sign-in failed: check your email and password."); } });
$("rs").onclick = async () => { if (!tl.email.value) return say("Enter your email first."); try { await A.sendPasswordResetEmail(auth, tl.email.value.trim()); say("If that account exists, a reset email was sent.", true); } catch (x) { say("Could not send reset email."); } };
$("so").onclick = async () => { await A.signOut(auth); tr.hidden = true; tl.hidden = false; };
box.addEventListener("click", async e => { const b = e.target.closest("[data-w]"); if (!b) return; if (!confirm("Withdraw this application?")) return; const id = b.closest("[data-id]").dataset.id;
  try { await F.updateDoc(F.doc(db, "membership_applications", id), { status: "Withdrawn" }); load(auth.currentUser); } catch (x) { say("Could not withdraw: " + (x.code || x.message)); } });
box.addEventListener("submit", async e => { e.preventDefault(); const f = e.target, id = f.closest("[data-id]").dataset.id, files = [...f.files.files], u = auth.currentUser;
  if (files.length > 3) return say("Please attach at most 3 files."); const btn = f.querySelector(".btn"); btn.disabled = true; say("Sending…", true);
  try { for (const x of files) { const p = await prepFile(x); await F.addDoc(F.collection(db, "membership_applications", id, "evidence"), { ...p, uid: u.uid, createdAt: F.serverTimestamp() }); }
    await F.updateDoc(F.doc(db, "membership_applications", id), { reply: f.reply.value.trim().slice(0, 800), status: "Under Review", repliedAt: F.serverTimestamp() }); say("Reply sent. Thank you.", true); load(u); }
  catch (x) { console.error(x); say(x.message && !x.code ? x.message : "Could not send: " + (x.code || x.message)); btn.disabled = false; } });
if (configured) A.onAuthStateChanged(auth, u => { if (u) load(u); });
