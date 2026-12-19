// Light spam protection: hidden trap field, minimum fill time, and a per-browser rate limit.
// (Real protection against bots is Firebase App Check; see UPDATE_GUIDE.md.)
const t0 = Date.now();
export function protect(form, key) {
  const h = document.createElement("input"); h.name = "website"; h.tabIndex = -1; h.autocomplete = "off"; h.setAttribute("aria-hidden", "true"); h.style.cssText = "position:absolute;left:-9999px;opacity:0;height:0"; form.append(h);
  return () => { if (h.value) return "Could not submit."; if (Date.now() - t0 < 2500) return "Please take a moment to fill in the form, then try again.";
    let a = []; try { a = JSON.parse(localStorage["n4s_" + key] || "[]").filter(x => Date.now() - x < 3600e3); } catch (e) {}
    if (a.length >= 5) return "Too many submissions from this browser. Please try again later.";
    a.push(Date.now()); try { localStorage["n4s_" + key] = JSON.stringify(a); } catch (e) {} return ""; };
}
