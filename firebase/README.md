# Team mode: Firebase setup

Team mode keeps all calls on Google Firebase so the owner and the engineers share them.
The owner sees every call; each engineer sees only the calls given to him.
Without this setup the app keeps working as before, saving everything on the phone.

## 1. Create the project (owner, once, about 15 minutes)

1. Open <https://console.firebase.google.com> with your Google account → **Create a project** (any name, e.g. `call-diary`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.**
3. **Build → Firestore Database → Create database.** Location: `asia-south1 (Mumbai)`. Start in **production mode**.
4. Firestore → **Rules** tab: delete what is there, paste the whole of [`firestore.rules`](firestore.rules), **Publish**.
5. **Project settings (⚙) → General → Your apps → Web (`</>`)**: give it a name, do not tick Hosting, **Register app**.
   Copy the `firebaseConfig = { … }` block that is shown.
6. Put that config into the app, either:
   - **for everybody:** paste it into [`call-diary/firebase-config.js`](../call-diary/firebase-config.js) as `window.FIREBASE_CONFIG = { … };` and publish; or
   - **on one phone only:** in the app, ⚙ Settings → Team mode → *Connect to the team server* → paste → Connect.

   The web config is not a password: it only says which project to talk to. The security rules decide who can read what.

## 2. First sign-in

1. Open the app. On the sign-in screen type your email and a password, open **"Setting up for the first time?"** and tap **Create the owner account**.
2. Type your name and tap **I am the owner**. The first person to do this becomes the owner; nobody can take it over later.
3. ⚙ Settings → **Team** → add each engineer: name, email, a password. Send him the app link, email and password.
4. If this phone had calls saved before team mode, a blue banner offers **Upload**: choose which engineer the "Friend" calls belong to and upload.

## 3. Daily backup on the server

Firestore keeps the data on Google's servers, so a lost phone loses nothing. For protection against mistakes (for example a wrongly deleted call), switch on daily backups once:

- Firebase console → Firestore Database → **Disaster recovery / Backups** → create a **daily** schedule, keep for 7 days (the project must be on the **Blaze** pay-as-you-go plan), or
- with the Google Cloud CLI: `gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=7d --project=YOUR_PROJECT_ID`

The owner can also download a full backup file any time: ⚙ Settings → *Download full backup*.

## What it costs

For a small shop (a few hundred calls a month) Firestore stays inside the free daily quota. On the Blaze plan you pay only for what goes over it, normally ₹0. Backups are charged by storage, a few rupees a month for this amount of data. Set a budget alert in Google Cloud Billing to be safe.

## Who can do what (enforced by `firestore.rules`)

| | Owner | Engineer |
|---|---|---|
| See calls | all | only his own |
| Add / edit calls | all, and choose the engineer | only his own |
| Delete calls | yes | no |
| Shop details, warranty default | change | read |
| Team | add / remove | read names |
| AMC contracts | add / edit / delete | see, and log a visit |

## Testing locally

`firebase emulators:start --only auth,firestore --project demo-calldiary` in this folder starts a local Auth and Firestore with these rules.
In the browser, set `localStorage['callDiary.fb']` to a config with `"projectId":"demo-calldiary"` and `"_emu":"127.0.0.1"` and reload.
