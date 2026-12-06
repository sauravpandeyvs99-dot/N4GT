# N4GT website

Static HTML/CSS/vanilla JS site with Firebase (Auth, Firestore, Storage). No build step. Deploy on Vercel.

## Setup: see SETUP_GUIDE.md for the full guide (short version below)
1. **Firebase**: console.firebase.google.com > Add project "N4GT". Build > Authentication > Get started > enable **Email/Password**. Build > Firestore Database > Create (production mode, choose a region near Nepal such as asia-south1). Build > Storage > Get started.
2. **Web app**: Project settings > Your apps > Web `</>`. Copy the config into `js/config/firebase-config.js`.
3. **Rules**: Firestore > Rules: paste `firebase/firestore.rules`, Publish. Storage > Rules: paste `firebase/storage.rules`, Publish.
4. **First Super Admin (manual, no public admin signup)**: create your own account by applying on `apply.html` once, or Authentication > Users > Add user. Copy that user's UID. Firestore > Start collection `admins` > Document ID = that UID > fields: `role` (string) = `super_admin`, `active` (boolean) = true, `name` (string).
   Other roles: president, general_secretary, membership_director, verification_officer, academic_director, communications_director, content_admin. Add them the same way.
5. **Test locally**: ES modules need a server. In the folder run `python3 -m http.server 8000` and open http://localhost:8000. Add `localhost` under Authentication > Settings > Authorized domains if needed.
6. **GitHub**: create a private repo `N4GT`, upload the folder contents (not the zip), commit to `main`.
7. **Vercel**: Add New > Project > import the repo. Framework: Other. Build command: none. Output directory: `.`. Deploy.
8. **Authorized domains**: Firebase > Authentication > Settings > add your `*.vercel.app` production domain and custom domain.
9. Replace `YOUR-DOMAIN` in `sitemap.xml`, `robots.txt` and canonical tags with your real domain.
10. **Indexes**: the first time the directory or admin pages are used with filters, the browser console shows a link that creates the needed Firestore composite index. Click it.
11. Turn on **App Check** (Firebase console) and set a Firestore backup/export schedule. GitHub does not back up Firebase data.

## How it works
- Applicants create an account on `apply.html`; files go to private `evidence/{uid}/`.
- An admin opens Portal > Applications, views evidence, then approves. A transaction issues the next membership ID and creates `verified_members/{uid}`.
- Members sign in, and may tick "show me in the directory". This only works if they gave public consent (and guardian consent if under 18).
- Public pages read only documents with `status == "published"`.

## Not built yet (be honest with your committee)
Dedicated pages for departments, provinces, districts, member events/opportunities/resources, administrator management UI, article detail pages, per-pathway checklists, CSV export, mentorship and research modules, and status emails (Firebase only sends its own auth emails; others need a provider). Roles are data in `admins`; add or change them in the Firebase console. Policies and wording on privacy and terms are drafts for your review. Activity logs are client-written and not tamper-proof.
