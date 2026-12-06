import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import * as S from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import * as CFG from "./portal/firebase-config.js";
const firebaseConfig = CFG.firebaseConfig, ownerEmail = CFG.ownerEmail || "";
export { ownerEmail };
export const configured = !firebaseConfig.apiKey.startsWith("YOUR_");
const app = configured ? initializeApp(firebaseConfig) : null;
export const auth = app && A.getAuth(app), db = app && F.getFirestore(app), storage = app && S.getStorage(app);
export { A, F, S };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const say = (t, ok) => { const m = document.getElementById("msg"); if (m) { m.textContent = t; m.className = ok ? "ok" : "err"; } };
export const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
export const waitUser = () => new Promise(r => { const u = A.onAuthStateChanged(auth, x => { u(); r(x); }); });
export async function getRole(uid) {
  const c = auth.currentUser; // owner email = Super Admin (rules enforce the same thing; this only shows the right screens)
  if (c && c.uid === uid && c.emailVerified && ownerEmail && (c.email || "").toLowerCase() === ownerEmail.toLowerCase()) return "super_admin";
  const s = await F.getDoc(F.doc(db, "admins", uid)); return s.exists() && s.data().active ? s.data().role : null; }
