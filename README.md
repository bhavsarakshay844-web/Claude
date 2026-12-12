# Call Diary: a service call app

A mobile web-app (PWA) for logging computer, laptop and printer service calls.
It works offline and can be added to your phone's home screen like a normal app.

The app lives in [`call-diary/`](call-diary/). It is a single HTML file. Two libraries are bundled in `call-diary/lib/`: jsPDF (PDF bills) and Firebase (team mode, loaded only when team mode is switched on).

## Features

| Part | What it does |
|---|---|
| **Call entry** | Name, mobile, address, area, machine (computer/laptop/printer/other), brand and model, problem, date, and whether the call is yours or your friend's |
| **Status** | New, Pending, Waiting for part, Done, Cancelled. Tap the status on a card to change it, or tap "Done" |
| **Today's work** | Today's calls grouped **by area**. Every call has **Call** and **WhatsApp** buttons |
| **Old pending calls** | Calls older than 7 days turn yellow, older than 30 days turn red. A big count is always at the top, e.g. "8 calls pending, 2 older than a month". You can set a "next visit" date |
| **Customer history** | Type a mobile number (or its last 4-5 digits) to see all of that customer's calls, total received and money due. Entering a known number on a new call fills in the name and address |
| **Money** | Charges, received and due for each call. Part payments can be added with "Got paid" |
| **Reports** | Calls received, completed and earnings for today and for each month, split by you and your friend, by machine and by day |
| **WhatsApp bill and reminder** | "Bill" on a completed call sends a neat bill on WhatsApp (service charge, parts, total, paid, due, warranty, your UPI ID). In Money, "Remind" sends a polite payment reminder |
| **Parts and profit** | Add parts to a call: name, supplier, your cost, customer price, expected date, arrived. Late parts are flagged. When every part has arrived, a "Waiting for part" call moves back to Pending. Reports show parts cost and profit |
| **Warranty and AMC** | Set a warranty (30 days to 1 year) on each call. A returning customer's number shows "Under warranty till…". AMC contracts with regular visits: the app reminds you when a visit is due or a contract ends within 30 days, and "Renew" sends a WhatsApp message |
| **PDF bill** | "Bill" on a completed call makes a PDF bill on the phone (shop name, address, GSTIN, items, total, paid, due, warranty, UPI ID) and opens the share menu to send it on WhatsApp. A plain WhatsApp text bill is still there as a fallback |
| **Work photos** | Before and after photos on every call, as proof of the work. Photos are shrunk to save space and stay on the phone (they are not in the backup file) |
| **Cash / UPI, Map, Excel** | Payments are recorded as cash or UPI. Every call has a Google Maps button. Download all calls, or one month, as a CSV file for Excel or Google Sheets |
| **More reports** | This week, average days to finish a call, calls by area, pending work per person, and a "do you need more people?" check over the last 3 months |
| **Backup** | Send a backup file to WhatsApp or Drive and restore it later. Restoring your friend's backup merges their calls into yours |
| **Customer signature** | "Done" opens a signature box: the customer signs with a finger as proof the work is done (or tap Skip). The signature is shown on the call and printed on the PDF bill |
| **Team mode (Firebase)** | Optional. All calls live on a server, so a lost phone loses nothing. The owner signs in and adds engineers (name, email, password). Each engineer signs in on his own phone and sees **only his own calls**; the owner sees everything, gives each call to an engineer (new calls go by default to the engineer with the fewest open calls) and sees each person's work in Reports. Call numbers come from the server (SR-1001, SR-1002, …). Works offline and syncs when the internet is back. Calls saved on the phone before team mode can be uploaded in one tap |

The first time you open it, **sample data** shows how the app works. Remove it with "Remove sample" before adding your own calls.

## Using it on your phone

The app needs a web address (URL). That is free:

1. **GitHub Pages** (free, because this repo is public): in the repo's *Settings → Pages*, choose this branch.
   The app then opens at `https://<username>.github.io/Claude/call-diary/`.
   Other free options: Netlify Drop (drag and drop the `call-diary` folder) or Cloudflare Pages.
2. Open that address in **Chrome** on your phone.
3. From Chrome's menu (⋮), tap **"Add to Home screen" / "Install app"**.
4. A "Call Diary" icon appears on your home screen. It opens like a normal app and works without internet.

> **Important:** all data is stored only on that phone and never goes to a server.
> If the phone is lost or changed, or Chrome's data is cleared, your calls can be lost.
> So **once a week** open ⚙ Settings → "Send / save backup" and send the file to yourself on WhatsApp or save it to Drive.
> If you have 3 or more calls and have not backed up for 7 days, the app reminds you.

## Team mode setup (Firebase)

See [`firebase/README.md`](firebase/README.md): create a free Firebase project, switch on Email/Password sign-in and Firestore, paste the security rules, and put the web config into `call-diary/firebase-config.js` (or paste it in the app under ⚙ Settings → Team mode).

## Putting it on the Play Store

| Item | Details |
|---|---|
| Google Play developer account | **One-time $25** (about ₹2,100–2,200). No yearly fee |
| Personal account rule | New personal accounts must run a closed test with **at least 12 testers for 14 days in a row** before publishing |
| Organization account | No testing rule, but it needs a D-U-N-S number (can take a few weeks) |
| Other | ID verification, a privacy policy page and the Data safety form |
| Google's commission | None for a free app. It applies only when you sell the app or things inside it |
| This app on the Play Store | Because it is a PWA, a free tool like [PWABuilder](https://www.pwabuilder.com) can turn it into an Android package. The app first has to be online (HTTPS) as described above |

**Advice:** if only you and your friend will use it, you do not need the Play Store.
"Add to Home screen" makes it work just like an app, for ₹0.
