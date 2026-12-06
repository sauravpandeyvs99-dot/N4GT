import { auth, db, A, F, getRole, say, configured, ownerEmail } from "./firebase.js";
const f = document.getElementById("login");

// Sends the signed-in person to the right area, or explains why not.
async function route(user) {
  const owner = ownerEmail && (user.email || "").toLowerCase() === ownerEmail.toLowerCase();
  if (owner && !user.emailVerified) { await A.sendEmailVerification(user); await A.signOut(auth); return say("We sent a verification link to your email. Click it, then sign in again.", true); }
  if (await getRole(user.uid)) { say("Signed in. Opening the admin area…", true); return (location.href = "admin/dashboard.html"); }
  const m = await F.getDoc(F.doc(db, "verified_members", user.uid));
  if (m.exists() && m.data().status === "active") return (location.href = "member/dashboard.html");
  await A.signOut(auth);
  say("Signed in, but this account is not an administrator or an active member. If this is the owner account, ownerEmail in firebase-config.js must match this email.");
}

f.addEventListener("submit", async e => {
  e.preventDefault();
  if (!configured) return say("Firebase is not configured. Check js/config/firebase-config.js.");
  const btn = f.querySelector(".btn"); btn.disabled = true; say("Signing in…", true);
  try { const { user } = await A.signInWithEmailAndPassword(auth, f.email.value.trim(), f.password.value); await route(user); }
  catch (x) { say("Sign-in failed: " + (x.code || x.message)); }
  finally { btn.disabled = false; }
});

document.getElementById("google").addEventListener("click", async () => {
  if (!configured) return say("Firebase is not configured. Check js/config/firebase-config.js.");
  say("Opening Google…", true);
  try {
    const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    const { user } = await A.signInWithPopup(auth, p); await route(user);
  } catch (x) {
    say({ "auth/popup-closed-by-user": "The Google window was closed before finishing.",
          "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
          "auth/unauthorized-domain": "Add this site's address under Firebase, Authentication, Settings, Authorized domains.",
          "auth/account-exists-with-different-credential": "This email already has a password account. Sign in with your password once, then Google will work." }[x.code] || "Google sign-in failed: " + (x.code || x.message));
  }
});

document.getElementById("reset").addEventListener("click", async () => {
  if (!f.email.value) return say("Enter your email first.");
  try { await A.sendPasswordResetEmail(auth, f.email.value.trim()); say("If that account exists, a reset email was sent.", true); } catch (x) { say("Could not send: " + (x.code || x.message)); }
});
