// Prepares an evidence file for storage inside Firestore (no paid Storage needed).
// Images are resized and re-encoded as JPEG until they fit; PDFs must already be small.
export const MAX_RAW = 700 * 1024; // base64 adds ~33%, Firestore documents must stay under 1 MiB
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });
const jpeg = (cv, q) => new Promise(ok => cv.toBlob(ok, "image/jpeg", q));
export async function prepFile(file) {
  if (file.type === "application/pdf") {
    if (file.size > MAX_RAW) throw new Error(`"${file.name}" is a PDF over 700 KB. Photograph or scan it as a JPG instead, or use a smaller PDF.`);
    return { name: file.name, type: file.type, data: await b64(file) };
  }
  const bmp = await createImageBitmap(file); let s = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  for (let tries = 0; tries < 8; tries++) {
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    for (const q of [.85, .72, .6, .5]) { const bl = await jpeg(cv, q); if (bl && bl.size <= MAX_RAW) return { name: file.name.replace(/\.\w+$/, "") + ".jpg", type: "image/jpeg", data: await b64(bl) }; }
    s *= .75;
  }
  throw new Error(`Could not shrink "${file.name}". Try a smaller photo.`);
}
