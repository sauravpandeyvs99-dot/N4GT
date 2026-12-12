import { db, F, esc, configured } from "./firebase.js";
const form = document.getElementById("dform"), box = document.getElementById("dir"), more = document.getElementById("more");
const BATCH = 30, WANT = 12;
let cursor = null, done = false, count = 0, token = 0, busy = false;

// Only ONE condition is sent to Firestore, so it never asks for a composite index.
// The other filters are applied here in the browser on the fetched results.
function plan(d) {
  const q = (d.q || "").trim().toLowerCase();
  if (q) return { c: [F.where("nameLower", ">=", q), F.where("nameLower", "<=", q + "\uf8ff"), F.orderBy("nameLower")], sort: false };
  if (d.province) return { c: [F.where("province", "==", d.province)], sort: true };
  if (d.category) return { c: [F.where("category", "==", d.category)], sort: true };
  return { c: [F.orderBy("nameLower")], sort: false };
}
const card = m => `<article class="card"><h3>${esc(m.name)}</h3><p class="meta">${esc(m.membershipId)}</p><p><span class="tag">${esc(m.category)}</span> <span class="tag">${esc(m.province)}</span></p><p>${esc(m.exam)} ${esc(m.year)}<br>${esc(m.institution)}, ${esc(m.district)}</p><p>${esc(m.bio)}</p></article>`;

async function load(reset) {
  if (!configured) return;
  if (reset) { cursor = null; done = false; count = 0; token++; busy = false; }
  if (busy) return;
  busy = true; more.hidden = true;
  const my = token, d = Object.fromEntries(new FormData(form)), { c, sort } = plan(d), out = [];
  try {
    while (out.length < WANT && !done) {
      const s = await F.getDocs(F.query(F.collection(db, "public_members"), ...c, ...(cursor ? [F.startAfter(cursor)] : []), F.limit(BATCH)));
      if (my !== token) return;
      if (s.docs.length) cursor = s.docs[s.docs.length - 1];
      if (s.size < BATCH) done = true;
      s.docs.forEach(x => { const m = x.data(); if ((!d.province || m.province === d.province) && (!d.category || m.category === d.category)) out.push(m); });
    }
    if (sort) out.sort((a, b) => String(a.nameLower || a.name || "").localeCompare(String(b.nameLower || b.name || "")));
    if (reset) box.innerHTML = "";
    count += out.length;
    box.insertAdjacentHTML("beforeend", out.map(card).join(""));
    if (!count) box.innerHTML = '<p class="empty">No matching members.</p>';
    more.hidden = done;
  } catch (e) {
    console.error("Directory error:", e);
    if (my === token) box.innerHTML = `<p class="empty">The directory could not be loaded${e.code === "permission-denied" ? " (permission denied: check the Firestore rules)" : ""}. Please try again.</p>`;
  } finally { if (my === token) busy = false; }
}
let t; const soon = () => { clearTimeout(t); t = setTimeout(() => load(true), 300); };
form.addEventListener("submit", e => { e.preventDefault(); load(true); });
form.querySelectorAll("select").forEach(s => s.addEventListener("change", () => load(true)));
form.querySelector('input[name="q"]').addEventListener("input", soon);
more.addEventListener("click", e => { e.preventDefault(); load(false); });
load(true);
