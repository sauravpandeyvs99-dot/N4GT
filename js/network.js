import { db, F, esc, configured } from "./firebase.js";
const P = { Koshi: "Bhojpur,Dhankuta,Ilam,Jhapa,Khotang,Morang,Okhaldhunga,Panchthar,Sankhuwasabha,Solukhumbu,Sunsari,Taplejung,Terhathum,Udayapur", Madhesh: "Parsa,Bara,Rautahat,Sarlahi,Mahottari,Dhanusha,Siraha,Saptari", Bagmati: "Sindhuli,Ramechhap,Dolakha,Sindhupalchok,Kavrepalanchok,Lalitpur,Bhaktapur,Kathmandu,Nuwakot,Rasuwa,Dhading,Makwanpur,Chitwan", Gandaki: "Gorkha,Lamjung,Tanahun,Syangja,Kaski,Manang,Mustang,Myagdi,Parbat,Baglung,Nawalpur", Lumbini: "Parasi,Rupandehi,Kapilvastu,Palpa,Arghakhanchi,Gulmi,Pyuthan,Rolpa,Eastern Rukum,Banke,Bardiya,Dang", Karnali: "Western Rukum,Salyan,Dolpa,Humla,Jumla,Kalikot,Mugu,Surkhet,Dailekh,Jajarkot", Sudurpashchim: "Kailali,Kanchanpur,Dadeldhura,Baitadi,Darchula,Bajhang,Bajura,Achham,Doti" };
const box = document.getElementById("pv"); let team = [];
const draw = (n, cnt) => { const ds = P[n].split(","), co = team.filter(t => t.province === n);
  return `<article class="card"><h3>${n}</h3><p class="meta">${ds.length} districts${cnt != null ? " · " + cnt + " listed in the directory" : ""}</p>
  <p>${co.length ? co.map(t => `<strong>${esc(t.title)}</strong>, ${esc(t.position || "Coordinator")}`).join("<br>") : "No coordinator appointed yet."}</p><details><summary>Districts</summary><p>${ds.map(d => `<span class="tag">${d}</span>`).join(" ")}</p></details></article>`; };
(async () => { box.innerHTML = Object.keys(P).map(n => draw(n, null)).join("");
  if (!configured) return;
  try { team = (await F.getDocs(F.query(F.collection(db, "team"), F.where("status", "==", "published")))).docs.map(d => d.data()); } catch (e) {}
  const cnt = {}; await Promise.all(Object.keys(P).map(async n => { try { cnt[n] = (await F.getCountFromServer(F.query(F.collection(db, "public_members"), F.where("province", "==", n)))).data().count; } catch (e) { cnt[n] = null; } }));
  box.innerHTML = Object.keys(P).map(n => draw(n, cnt[n])).join(""); })();
