import { db, F, esc, safeUrl, configured } from "./firebase.js";
const ROOT = new URL("../", import.meta.url).href, DET = ["articles", "events", "initiatives", "resources", "opportunities"];
document.querySelectorAll("[data-list]").forEach(async el => {
  if (!configured) return; const col = el.dataset.list;
  try {
    const s = await F.getDocs(F.query(F.collection(db, col), F.where("status", "==", "published"), F.orderBy("createdAt", "desc"), F.limit(+el.dataset.limit || 12)));
    if (s.empty) return; let items = s.docs.map(d => ({ id: d.id, ...d.data() }));
    if (col === "team") items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.title).localeCompare(String(b.title)));
    el.innerHTML = items.map(x => { const img = safeUrl(x.image), l = DET.includes(col) ? ROOT + "detail.html?c=" + col + "&id=" + x.id : safeUrl(x.link), dt = [x.date, x.dateBs ? "(" + x.dateBs + " B.S.)" : ""].filter(Boolean).join(" ");
      return `<article class="card">${img ? `<img class="thumb" src="${esc(img)}" alt="" loading="lazy">` : ""}${x.position || x.category ? `<p><span class="tag">${esc(x.position || x.category)}</span></p>` : ""}<h3>${esc(x.title)}</h3>${dt ? `<p class="meta">${esc(dt)}${x.venue ? " · " + esc(x.venue) : ""}</p>` : ""}<p>${esc(x.summary)}</p>${l ? `<a href="${esc(l)}">${DET.includes(col) ? "Read more" : "Open"}</a>` : ""}</article>`; }).join("");
  } catch (e) { console.error(e); }
});
