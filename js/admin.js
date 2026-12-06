import { auth, db, A, F, getRole, waitUser } from "./firebase.js";
export async function guard(roles) { const u = await waitUser(); const r = u && await getRole(u.uid); if (!r || (roles && !roles.includes(r))) { location.href = "../login.html"; throw 0; } return { u, r }; }
if (document.getElementById("stats")) {
  const { u, r } = await guard(); if (r === "super_admin") document.querySelector(".tabs")?.insertAdjacentHTML("beforeend", '<a href="superadmin.html">Super Admin</a>'); const c = async (col, ...w) => (await F.getCountFromServer(F.query(F.collection(db, col), ...w))).data().count, st = x => F.where("status", "==", x);
  const rows = { "Pending applications": () => c("membership_applications", st("Submitted")), "Under review": () => c("membership_applications", st("Under Review")), "Approved": () => c("membership_applications", st("Approved")), "Rejected": () => c("membership_applications", st("Rejected")), "Published articles": () => c("articles", st("published")), "Active members": () => c("verified_members", st("active")) };
  for (const [k, fn] of Object.entries(rows)) { let n = "n/a"; try { n = await fn(); } catch {} document.getElementById("stats").insertAdjacentHTML("beforeend", `<div class="card"><p class="meta">${k}</p><h2>${n}</h2></div>`); }
  document.getElementById("out").onclick = async () => { await A.signOut(auth); location.href = "../login.html"; };
}
