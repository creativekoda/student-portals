# Armitage Hall — Student Portal

A student registration + dashboard site. No PHP, no SQL server — it runs
entirely on **Firebase** (Google's backend-as-a-service) plus plain
HTML/CSS/JavaScript. Everything is free on Firebase's Spark (no billing
card required) plan for a small/student project.

## What's inside

```
student-portal/
├── index.html          Landing page
├── register.html       Registration form (with photo upload)
├── login.html           Sign-in page
├── dashboard.html       Student dashboard (protected)
├── css/style.css        All styling
└── js/
    ├── firebase-config.js   <- you paste your Firebase keys here
    ├── auth.js               shared login-guard + logout
    ├── register.js           registration logic
    ├── login.js               login logic
    └── dashboard.js           loads & displays the student's record
```

How data is stored:
- **Firebase Authentication** — handles email/password accounts (this is
  your "users" system — no password ever touches your own database).
- **Cloud Firestore** — a NoSQL database. Every student gets one
  **document** in a **collection** called `students`, keyed by their
  account ID. Think of the `students` collection as your "table," and
  each student's document as a "row."
- **Photos** — resized in the browser to a small thumbnail and stored as
  text (base64) directly inside the student's Firestore document. This
  avoids needing to set up Firebase Storage, which now requires a billing
  account even for free usage. If you'd rather use real file storage
  later, see "Optional: switch to Firebase Storage" at the bottom.

---

## Step 1 — Create your Firebase project

1. Go to **https://console.firebase.google.com** and sign in with any
   Google account.
2. Click **Add project**, give it a name (e.g. `armitage-hall`), and
   finish the wizard (you can disable Google Analytics — not needed).
3. Once inside your project, click the **`</>`** (web) icon to register a
   web app. Give it a nickname and click **Register app**.
4. Firebase will show you a `firebaseConfig` object that looks like this:

   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "armitage-hall.firebaseapp.com",
     projectId: "armitage-hall",
     storageBucket: "armitage-hall.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef123456"
   };
   ```

5. Copy that whole object and paste it into **`js/firebase-config.js`**,
   replacing the placeholder values.

## Step 2 — Turn on Email/Password sign-in

1. In the left sidebar, go to **Build → Authentication**.
2. Click **Get started**.
3. Under **Sign-in method**, click **Email/Password**, toggle it **on**,
   and click **Save**.

## Step 3 — Create the Firestore database

1. In the left sidebar, go to **Build → Firestore Database**.
2. Click **Create database**.
3. Choose **Start in production mode** (we'll set secure rules next),
   pick a location close to your students, and click **Enable**.
4. You do **not** need to manually create the `students` collection —
   it's created automatically the first time someone registers.

## Step 4 — Set your security rules

Still in **Firestore Database**, click the **Rules** tab, replace the
contents with this, and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /students/{studentId} {
      // A signed-in student can only read and write their OWN record.
      allow read, write: if request.auth != null && request.auth.uid == studentId;
    }
  }
}
```

This means each student can only ever see or edit their own row — nobody
else's data is exposed.

## Step 4b — Set up the admin records page (optional)

`admin.html` lets a staff member search and view every student's record
in one place. It reuses the same login system — there's no separate
admin password — access is controlled by a second Firestore collection
called `admins`.

**Update your Firestore rules** (Firestore Database → Rules) to the
version below, which adds an exception letting anyone listed in
`admins` read every student record, while everyone else can still only
read their own:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /students/{studentId} {
      allow read, write: if request.auth != null && (
        request.auth.uid == studentId ||
        exists(/databases/$(database)/documents/admins/$(request.auth.uid))
      );
    }

    match /admins/{adminId} {
      // Someone can check whether THEY are an admin, but nobody can
      // grant themselves admin rights from the browser.
      allow read: if request.auth != null && request.auth.uid == adminId;
      allow write: if false;
    }
  }
}
```

**Promote an account to admin:**
1. Have the staff member register normally at `register.html` (this
   also creates a student-style record for them, which is harmless).
2. In the Firebase Console, go to **Build → Authentication → Users**
   and copy that account's **User UID**.
3. Go to **Build → Firestore Database → Data**, click **Start
   collection**, name it exactly `admins`.
4. For the document ID, paste the UID you copied. You can leave the
   document with a single field like `role: "admin"` (the value doesn't
   matter — only the document's existence is checked).
5. That account can now sign in at `login.html` and then visit
   `admin.html` directly to search and view every student's record.
   Everyone else who visits `admin.html` sees an "Access Restricted"
   screen.

Add more admins later by repeating steps 2–4 for each new UID.

## Step 5 — Run the site

No build step, no server needed:

- **Easiest:** double-click `index.html` to open it in your browser.
  (Some browsers restrict local file access slightly — if things behave
  oddly, use the option below instead.)
- **Recommended:** serve the folder locally, e.g. with VS Code's
  "Live Server" extension, or from a terminal in the project folder:
  ```
  python3 -m http.server 8000
  ```
  then visit `http://localhost:8000`.

## Step 6 — Put it online (optional, still free)

Firebase Hosting deploys this exact folder in a couple of commands:

```
npm install -g firebase-tools
firebase login
firebase init hosting     # choose your project, public dir = "." (this folder)
firebase deploy
```

You'll get a live `https://your-project.web.app` URL you can share with
students.

---

## How the pieces fit together

- **register.html** collects the form + photo, then:
  1. Creates the account with `auth.createUserWithEmailAndPassword(...)`.
  2. Resizes the photo on a hidden `<canvas>` and converts it to base64.
  3. Writes one document to `students/{uid}` in Firestore with all the
     form fields.
  4. Redirects to `dashboard.html`.
- **login.html** simply calls `auth.signInWithEmailAndPassword(...)` and
  redirects to the dashboard on success.
- **dashboard.html** is "protected": `auth.js`'s `requireAuth()` checks
  whether anyone is signed in. If not, it bounces to `login.html`. If so,
  `dashboard.js` fetches `students/{uid}` from Firestore and fills in the
  page.

## Adding more fields later

Add an `<input>` to `register.html`, read it in `register.js` when
building the object passed to `.set(...)`, then display it in
`dashboard.html` / `dashboard.js` the same way the existing fields work.
No database migration needed — Firestore documents are flexible.

## Optional: switch to Firebase Storage for photos

If you'd rather store full-resolution photos as real files (requires
upgrading to Firebase's pay-as-you-go "Blaze" plan, which still has a
generous free quota):

1. In the console, go to **Build → Storage → Get started**, and follow
   the upgrade prompt.
2. Add this script tag to `register.html` and `dashboard.html`, next to
   the other Firebase scripts:
   `<script src="https://www.gstatic.com/firebasejs/10.13.0/firebase-storage-compat.js"></script>`
3. In `register.js`, instead of converting to base64, upload the raw
   `file` to `firebase.storage().ref('photos/' + uid)`, then save the
   resulting download URL string into the student's Firestore document
   as `photoURL` instead of `photoBase64`.
