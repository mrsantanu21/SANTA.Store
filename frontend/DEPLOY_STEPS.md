# SANTA Production Deployment (Free Stack)

## 1) Create Firebase project
1. Open [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a project** and name it (example: `santa-store`).
3. Disable Google Analytics if you want (optional), then finish.

## 2) Enable services
1. **Firestore**: Build -> Firestore Database -> Create database -> Start in production mode.
2. **Authentication**: Build -> Authentication -> Get started -> Sign-in method -> enable **Email/Password**.
3. **Storage**: Build -> Storage -> Get started -> choose default rules for now.

## 3) Register your web app + get config
1. Project settings -> General -> Your apps -> click **Web (</>)**.
2. Name the app (example: `santa-web`) and register.
3. Copy the config object values.
4. Open `firebase-config.js` and replace placeholders:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
5. Set `OWNER_EMAIL` in `firebase-config.js` to your real email.

## 4) Create your admin account
1. In Firebase Authentication -> Users -> **Add user**.
2. Add your owner email and password.
3. Open `admin.html` on your site and sign in with this account.

## 5) Find UID and lock rules
1. After logging in to `admin.html`, open browser DevTools Console.
2. Copy the value printed as `Owner UID: ...`.
3. Open Firebase Console -> Firestore -> Rules.
4. Paste contents of `firestore.rules`.
5. Replace `PASTE_YOUR_OWNER_UID_HERE` with your UID.
6. Publish rules.

## 6) Optional Storage Rules (recommended)
Use this in Firebase Storage -> Rules:

```txt
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /products/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == "PASTE_YOUR_OWNER_UID_HERE";
    }
    match /journals/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == "PASTE_YOUR_OWNER_UID_HERE";
    }
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

## 7) Deploy with Netlify drag-and-drop
1. Go to [Netlify](https://app.netlify.com/) and sign in.
2. Click **Add new site** -> **Deploy manually**.
3. Drag and drop your `frontend` folder.
4. Wait for deploy to finish; Netlify gives you a public URL.
5. Open that URL from any device/worldwide to verify browsing works.

## 8) Final production check
1. Visit public URL in private/incognito mode:
   - products and journals are visible.
2. Try opening `admin.html`:
   - wrong account must fail.
   - owner account can add/edit/delete.
3. Confirm Firestore data updates appear live on `index.html`.
