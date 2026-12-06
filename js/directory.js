
import { db, F, esc, configured } from "./firebase.js";

const form = document.getElementById("dform");
const box = document.getElementById("dir");
const more = document.getElementById("more");

let last = null;
let first = true;

async function load(reset) {
  if (!configured) return;

  if (reset) {
    last = null;
    first = true;
  }

  const d = Object.fromEntries(new FormData(form));
  const c = [];

  if (d.province) {
    c.push(F.where("province", "==", d.province));
  }

  if (d.category) {
    c.push(F.where("category", "==", d.category));
  }

  if (d.q) {
    const q = d.q.trim().toLowerCase();
    c.push(
      F.where("nameLower", ">=", q),
      F.where("nameLower", "<=", q + "\uf8ff")
    );
  }

  c.push(F.orderBy("nameLower"));

  if (last) c.push(F.startAfter(last));

  c.push(F.limit(12));

  try {
    const s = await F.getDocs(
      F.query(F.collection(db, "public_members"), ...c)
    );

    const h = s.docs.map(x => {
      const m = x.data();

      return `<article class="card">
        <h3>${esc(m.name)}</h3>
        <p class="meta">${esc(m.membershipId)}</p>
        <p>
          <span class="tag">${esc(m.category)}</span>
          <span class="tag">${esc(m.province)}</span>
        </p>
        <p>${esc(m.exam)} ${esc(m.year)}<br>
        ${esc(m.institution)}, ${esc(m.district)}</p>
        <p>${esc(m.bio)}</p>
      </article>`;
    }).join("");

    if (first) {
      box.innerHTML = h || '<p class="empty">No matching members.</p>';
    } else {
      box.insertAdjacentHTML("beforeend", h);
    }

    first = false;
    last = s.docs[s.docs.length - 1] || null;
    more.hidden = s.size < 12;

  } catch (e) {
    console.error("DIRECTORY FIRESTORE ERROR:", e);

    box.innerHTML = `
      <p class="empty">
        Error: ${esc(e.code || "unknown")}<br>
        ${esc(e.message || "Unknown Firestore error")}
      </p>
    `;
  }
}

// These listeners must be OUTSIDE the load() function.
form.addEventListener("submit", e => {
  e.preventDefault();
  load(true);
});

more.addEventListener("click", e => {
  e.preventDefault();
  load(false);
});

load(true);
