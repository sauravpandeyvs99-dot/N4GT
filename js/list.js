import { db, F, esc, safeUrl, configured } from "./firebase.js";
document.querySelectorAll("[data-list]").forEach(async el => {
  if (!configured) return;
  try {
    const q = F.query(F.collection(db, el.dataset.list), F.where("status", "==", "published"), F.orderBy("createdAt", "desc"), F.limit(+el.dataset.limit || 12));
    const s = await F.getDocs(q); if (s.empty) return;
    el.innerHTML = s.docs.map(d => { const x = d.data(), l = safeUrl(x.link);
      return `<article class="card"><h3>${esc(x.title)}</h3>${x.date ? `<p class="meta">${esc(x.date)}</p>` : ""}<p>${esc(x.summary)}</p>${l ? `<a href="${esc(l)}" rel="noopener">Read more</a>` : ""}</article>`; }).join("");
  } catch (e) { console.error(e); }
});
