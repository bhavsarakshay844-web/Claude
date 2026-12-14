# Call Diary: a service call app

A mobile web-app (PWA) for logging computer, laptop and printer service calls.
It works offline and can be added to your phone's home screen like a normal app.

The app lives in [`call-diary/`](call-diary/). It is a single HTML file. Two libraries are bundled in `call-diary/lib/`: jsPDF (PDF bills) and Firebase (team mode, loaded only when team mode is switched on).

## Features

| Part | What it does |
|---|---|
| **Call entry** | "New call" only registers the call: name, mobile, address, area, machine (desktop/laptop/All-in-One/printer/monitor/other), brand and model, problem, visit date, and who it is given to. Everything else happens on the call page, step by step |
| **Call page and steps** | Tap a call to open it. A step bar shows where it is (Registered → Visit → Waiting for part → Work finished → Done) and the "Next step" buttons show only what can happen now: start the visit (repair at the customer's place or take the machine to the shop), part needed, part arrived, finish the work, cancel with a reason. "Edit" changes only the details. Every call keeps a **history** of who did what and when |
| **Machine pickup** | Taking a machine to the shop records the date, a checklist for that machine type (e.g. desktop: SMPS, motherboard, RAM, SSD/HDD, graphics card…; laptop: RAM, SSD, battery, charger, screen…; printer: cartridges, drum, cables…), its condition, and the **customer's signature at pickup**. A pickup receipt PDF can be sent on WhatsApp as proof if there is a dispute later |
| **Finishing and Done** | "Finish work" records the charge, money received, warranty, after photos and the **customer's signature** (at drop-off the customer also confirms the machine came back with everything listed). Only the admin can mark a call Done, cancel it or reopen it; an engineer's finished call waits as "Work finished" until the admin marks it Done |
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
| **Customer signature** | Signatures at pickup and at finish (or drop-off) are shown on the call and printed on the pickup receipt and the PDF bill |
| **Customer list (import)** | Settings → Import customers: choose an Excel (.xlsx / .xls) or CSV file, e.g. the party report exported from Vyapar, or a contacts file (.vcf). The app finds the name, mobile and address columns (you can change them), merges duplicates and skips rows without a mobile number. In team mode the list is on the server and only admins see it |
| **Customers tab** | Two parts. *Customers*: everyone you have served or saved, A to Z, with Add customer; tap one for their details, Call / WhatsApp / Map, New call and all their calls. *Call history*: every call with the status filter. On a new call the name comes first, and typing a name or part of a number lists matching customers to fill in |
| **Shop details for customers** | Settings → Your business: shop address, Google Maps link of the shop and email, with phone, UPI and GSTIN. GS TechCare shows them to customers (Contact, and Visit our workshop with Get directions) and updates as soon as you change them |
| **GS TechCare (customer app)** | Team mode only. A separate app for customers, in navy and gold (`call-diary/customer/`, and an Android app from `android-customer/`) where customers book a service: name, mobile, address, current location, machine, problem, up to 2 photos, preferred day and time. They see each request's progress, the engineer's name, the bill with a UPI pay button, and can rate the service when it is done. No login: the phone remembers its requests. The admin gets a "new service request" banner, accepts a request into a call (or rejects it with a reason the customer sees), and Reports show requests and ratings. Settings has the link, "Send link on WhatsApp" and a printable QR poster |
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
