import { auth, db, A, F, getRole, say, configured, ownerEmail } from "./firebase.js";
const f = document.getElementById("login");
const why = new URLSearchParams(location.search).get("e");
if (why === "noadmin") say("You signed in, but this account has no admin access. Check that the email in firebase-config.js (ownerEmail) and in the Firestore rules matches your login email exactly, in lowercase, and that your email is verified.");
f.addEventListener("submit", async e => {
  e.preventDefault();
  if (!configured) return say("Firebase is not configured. Check js/config/firebase-config.js.");
  const btn = f.querySelector(".btn"); btn.disabled = true; say("Signing in…", true);
  try {
    const { user } = await A.signInWithEmailAndPassword(auth, f.email.value.trim(), f.password.value);
    const owner = ownerEmail && (user.email || "").toLowerCase() === ownerEmail.toLowerCase();
    if (owner && !user.emailVerified) { await A.sendEmailVerification(user); await A.signOut(auth); return say("We sent a verification link to your email. Click it, then sign in again.", true); }
    if (await getRole(user.uid)) { say("Signed in. Opening the admin area…", true); return (location.href = "admin/dashboard.html"); }
    const m = await F.getDoc(F.doc(db, "verified_members", user.uid));
    if (m.exists() && m.data().status === "active") return (location.href = "member/dashboard.html");
    await A.signOut(auth);
    say("Signed in, but this account is not an administrator or an active member. If this is the owner account, ownerEmail in firebase-config.js must match this email.");
  } catch (x) { say("Sign-in failed: " + (x.code || x.message)); }
  finally { btn.disabled = false; }
});
document.getElementById("reset").addEventListener("click", async () => {
  if (!f.email.value) return say("Enter your email first.");
  try { await A.sendPasswordResetEmail(auth, f.email.value.trim()); say("If that account exists, a reset email was sent.", true); } catch (x) { say("Could not send: " + (x.code || x.message)); }
});
