import { db, F, say, configured } from "./firebase.js";
import { protect } from "./spam.js";
const f = document.getElementById("contact"), chk = protect(f, "contact");
f.addEventListener("submit", async e => { e.preventDefault(); if (!configured) return say("Site not connected to Firebase yet.");
  if (!f.checkValidity()) return say("Please complete all fields."); const bad = chk(); if (bad) return say(bad);
  const d = Object.fromEntries(new FormData(f)); delete d.website;
  try { await F.addDoc(F.collection(db, "submissions"), { ...d, status: "New", createdAt: F.serverTimestamp() }); f.reset(); say("Message sent. Thank you.", true); }
  catch (x) { console.error(x); say("Could not send. Please try again."); } });
