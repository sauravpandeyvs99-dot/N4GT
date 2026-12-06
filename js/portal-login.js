import { auth, db, A, F, getRole, say, configured } from "./firebase.js";
import { ownerEmail } from "./config/firebase-config.js";
const f = document.getElementById("login");
f.addEventListener("submit", async e => { e.preventDefault(); if (!configured) return say("Site not connected to Firebase yet.");
  try { const { user } = await A.signInWithEmailAndPassword(auth, f.email.value, f.password.value);
    if (!user.emailVerified && ownerEmail && (user.email || "").toLowerCase() === ownerEmail.toLowerCase()) { await A.sendEmailVerification(user); await A.signOut(auth); return say("We sent a verification link to your email. Click it, then sign in again.", true); }
    if (await getRole(user.uid)) return location.href = "admin/dashboard.html";
    const m = await F.getDoc(F.doc(db, "verified_members", user.uid));
    if (m.exists() && m.data().status === "active") return location.href = "member/dashboard.html";
    await A.signOut(auth); say("Your account is not an active member yet. Applications are reviewed manually.");
  } catch (x) { say("Sign in failed. Check your email and password."); } });
document.getElementById("reset").addEventListener("click", async () => { if (!f.email.value) return say("Enter your email first.");
  try { await A.sendPasswordResetEmail(auth, f.email.value); say("If that account exists, a reset email was sent.", true); } catch { say("Could not send reset email."); } });
