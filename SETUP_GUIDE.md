# N4GT: Full setup guide

Time needed: about 45 minutes. Cost: free tiers of Firebase (Spark), GitHub and Vercel are enough to start.

## 0. What you need
A Google account, a GitHub account, a Vercel account (sign in with GitHub), and a computer with Python or VS Code to test locally.

## 1. Test the site on your computer first
1. Unzip `N4GT.zip`. You get a folder `N4GT`.
2. Open a terminal in that folder and run `python3 -m http.server 8000` (Windows: `py -m http.server 8000`).
3. Open http://localhost:8000. The loader, menu, themes and effects work now. Firebase features show empty states until step 2.
   (Double-clicking index.html also shows the design, but Firebase features need a server.)

## 2. Create the Firebase project
1. Go to https://console.firebase.google.com > Add project > name it `N4GT`. Analytics is optional.
2. **Authentication**: Build > Authentication > Get started > Sign-in method > enable **Email/Password**.
3. **Firestore**: Build > Firestore Database > Create database > **Production mode** > pick a region (asia-south1 Mumbai is closest to Nepal).
4. **Storage: skip it.** Firebase now charges for Storage (needs a paid plan). N4GT does not need it: application documents are shrunk in the browser and kept privately in Firestore, which is free on the Spark plan. Do not enable Blaze.
5. **Web app**: Project settings (gear) > Your apps > `</>` Web > register app `n4gt-web`. Copy the `firebaseConfig` values.
6. Open `js/config/firebase-config.js` and paste the values. These are public identifiers, not secrets. Security comes from the rules.

## 3. Publish the security rules (required)
1. Firestore > Rules tab > replace everything with the contents of `firebase/firestore.rules` > Publish.
2. (Storage rules are not needed. Ignore firebase/storage.rules.)
Never leave "test mode" rules on.

## 4. Create your first Super Admin (manual, by design)
1. Authentication > Users > Add user > your email + a strong password. Copy the **User UID**.
2. Firestore > Start collection `admins` > Document ID = that UID. Fields:
   - `role` (string) = `super_admin`
   - `active` (boolean) = `true`
   - `name` (string) = your name
3. Sign in at `/portal/login.html`. You land on the admin dashboard.
Other roles use the same `admins` document with `role` set to one of: `president`, `general_secretary`, `membership_director`, `verification_officer`, `academic_director`, `communications_director`, `content_admin`. Set `active` to `false` to suspend someone.

## 5. Push to GitHub
1. github.com > New repository > name `N4GT` > **Private**.
2. Upload the folder contents (drag the files, not the zip), or use git:
   `git init && git add . && git commit -m "Initial N4GT site" && git branch -M main && git remote add origin <your repo url> && git push -u origin main`
3. Do not commit service-account files or passwords. The web config is fine.

## 6. Deploy on Vercel
1. vercel.com > Add New > Project > import `N4GT`.
2. Framework Preset: **Other**. Build command: leave empty. Output directory: `.` Root: repository root. Deploy.
3. You get `https://n4gt-xxxx.vercel.app`.
4. Every push to `main` redeploys automatically.

## 7. Connect Firebase to your live domain
1. Firebase > Authentication > Settings > Authorized domains > add your `*.vercel.app` domain (and your custom domain later).
2. Custom domain: Vercel > Project > Settings > Domains > add it and follow the DNS steps. Then add it to Firebase authorized domains too.
3. Replace `YOUR-DOMAIN` in `sitemap.xml`, `robots.txt` and the canonical/og tags (search the project for it).

## 8. Create the Firestore indexes
Open each page that lists content once while signed in (news, events, directory with a filter, admin pages). If a query needs an index, the browser console (F12) shows an error with a link. Click it, press Create, wait a minute. Typical ones: `status + createdAt` for articles, events, initiatives, resources, opportunities, team; `province + nameLower` and `category + nameLower` for the directory.

## 9. Test everything (checklist)
- [ ] Apply with a test email, upload a small PDF. Application appears in Admin > Applications.
- [ ] Open the document from the admin screen (View evidence). Try opening the same file URL while signed out: it must fail.
- [ ] Ask for clarification, then approve. A member appears; sign in with the test email at the portal.
- [ ] Tick "show me in the public directory" (only works if public consent was ticked when applying). The member appears at /directory.html. Untick it and it disappears.
- [ ] Admin > Content: create a news item, Publish it. It appears on the homepage. Unpublish it. It disappears.
- [ ] Contact form submission appears in Admin > Enquiries.
- [ ] Try the site on a phone (menu, theme switch, forms).
- [ ] Sign in as a non-admin and try to open /portal/admin/dashboard.html: you must be sent back to login.

## 10. Before real launch
- Replace draft Privacy and Terms with text approved by your committee.
- Enable **App Check** (Firebase console) to reduce abuse of public forms.
- Set Firestore backups/exports (Firebase > Firestore > Disaster recovery, or scheduled exports). GitHub does not back up your data.
- Delete `showcase.html` and its footer link if you do not want the design preview public.
- Add real photos, leadership, and content only after they are confirmed. Do not claim registration or recognition you do not have.

## Troubleshooting
- Blank page or stuck loader: open via http (not file://) or press Skip; the loader always ends after 7 seconds.
- "Missing or insufficient permissions": rules not published, or your `admins` document UID/role is wrong.
- "auth/unauthorized-domain": add the domain in Authentication > Settings > Authorized domains.
- Directory or lists empty: nothing is published yet, or an index is still building.
- Evidence upload fails: use JPG/PNG photos (they are shrunk automatically) or a PDF under 700 KB; check the Firestore rules are published.

## Known limits
No emails are sent except Firebase's own (verification, password reset). Administrator-management screen, departments/provinces/districts pages and mentorship modules are not built yet. Roles are managed in the `admins` collection. Activity logs are client-written and not tamper-proof.

## Evidence storage without Storage
Photos are resized to fit under about 700 KB and saved in `membership_applications/{id}/evidence`. PDFs must be under 700 KB. Max 4 files. Rules let only the applicant create them and only verification staff read them. Firestore free quota (check current Spark limits) is plenty for hundreds of applications. Use image URLs or files in `assets/` (via GitHub) for public pictures.

## Super Admin by email (full control)
1. In `firebase/firestore.rules` replace `OWNER_EMAIL_HERE` with your email in lowercase, then publish the rules.
2. In `js/config/firebase-config.js` set `ownerEmail` to the same email.
3. In Firebase Authentication > Users > Add user, create that email with a strong password. Do this BEFORE the site goes public so nobody else can register your email first.
4. Open /portal/login.html and sign in. The first time, a verification email is sent: click the link, then sign in again.
5. Dashboard shows a Super Admin tab: manage administrators and roles, edit/suspend/delete members, delete applications, download a full backup.
