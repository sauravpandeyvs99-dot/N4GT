import { db, F, esc, configured } from "./firebase.js";
const f = document.getElementById("vf"), out = document.getElementById("vr");
const CAT = { A: "4.00 GPA Member", B1: "National Topper (official)", B2: "National Topper (independently verified)", C: "Founding Member", D: "Honorary / Advisory Member" };
async function check(raw) { const id = String(raw || "").trim().toUpperCase(); f.id.value = id;
  if (!/^N4GT-\d{5}$/.test(id)) return (out.innerHTML = '<p class="empty">Please enter an ID like N4GT-00001.</p>');
  if (!configured) return (out.innerHTML = '<p class="empty">Site not connected yet.</p>'); out.innerHTML = '<p class="empty">Checking…</p>';
  try { const s = await F.getDoc(F.doc(db, "verify_ids", id));
    if (!s.exists()) return (out.innerHTML = '<div class="card vbad"><h3>Not found</h3><p>No N4GT member has this ID. If you were shown this ID, be careful.</p></div>');
    const x = s.data(), ok = x.status === "active";
    out.innerHTML = `<div class="card ${ok ? "vok" : "vbad"}"><h3>${ok ? "Verified N4GT member" : "Membership not active"}</h3><p class="meta">${esc(id)}</p><p><strong>${esc(x.initials || "")}</strong> · ${esc(CAT[x.category] || x.category || "")}</p><p class="meta">${x.since ? "Member since " + esc(x.since) : ""}</p><p class="meta">Only these details are shown to protect members' privacy.</p></div>`;
  } catch (e) { console.error(e); out.innerHTML = '<p class="empty">Could not check right now. Please try again.</p>'; } }
f.addEventListener("submit", e => { e.preventDefault(); history.replaceState(null, "", "?id=" + encodeURIComponent(f.id.value.trim())); check(f.id.value); });
const q = new URLSearchParams(location.search).get("id"); if (q) check(q);
