# The Google Sheet, step by step

Friends' data reaches your own Google Sheet through a Google Apps Script web app. No server,
no cost, nothing between the phone and the Sheet. Everything below is free and needs no
credit card.

You do this once. It takes about ten minutes.

## 1. Make the Sheet

1. Go to <https://sheets.google.com> and create a blank spreadsheet.
2. Name it **Aletheia**.
3. Leave it empty. The script creates the three tabs — **Installs**, **Charts**, **Events** —
   with their headers the first time a row arrives.

## 2. Paste the script

1. In that spreadsheet: **Extensions › Apps Script**. A new tab opens.
2. Delete whatever is in `Code.gs`.
3. Paste the whole contents of `apps-script/Code.gs` from this repository.
4. Click the save icon.

## 3. Set the token

The token is a password-shaped string that the app sends with every request. It lives in
the script's own properties, never in the script file and never in this repository.

1. Make one up — 32 random characters is plenty. A quick way, in any terminal:
   ```bash
   openssl rand -base64 24
   ```
2. In the Apps Script tab: the gear icon (**Project Settings**) in the left sidebar.
3. Scroll to **Script Properties** › **Add script property**.
4. Property: `ALETHEIA_TOKEN`. Value: the string you just made. **Save script properties**.

Keep that string. Step 5 needs it.

## 4. Deploy it as a web app

1. Back in the editor: **Deploy › New deployment**.
2. Click the gear beside **Select type** and choose **Web app**.
3. Fill in:

   | Field | Value |
   |---|---|
   | Description | `Aletheia endpoint` |
   | Execute as | **Me** |
   | Who has access | **Anyone** |

4. **Deploy**. Google asks you to authorise the script the first time: choose your account,
   click **Advanced**, then **Go to Aletheia (unsafe)**, then **Allow**. The warning is the
   standard one for a script you wrote yourself and have not had Google review.
5. Copy the **Web app URL**. It looks like
   `https://script.google.com/macros/s/AKfy.../exec`.

"Anyone" means anyone who has that URL and the token. The script only ever appends; it never
reads the Sheet back and never returns its contents.

### Check it is up

Open the Web app URL in a browser. You should see:

```json
{"status":200,"message":"Aletheia endpoint is deployed. It accepts POST only."}
```

## 5. Put the URL and token into the app

The app reads them at build time, from two environment variables. Create a file named
`.env.local` in `apps/web/`:

```
VITE_SHEET_URL=https://script.google.com/macros/s/AKfy.../exec
VITE_SHEET_TOKEN=the-token-from-step-3
```

`.env.local` is ignored by git, so it never reaches the repository.

For the deployed app, set the same two variables in Cloudflare: **Workers & Pages ›
aletheia › Settings › Variables and Secrets**, then redeploy.

> **What the token does and does not do.** The app is a web page served to anyone with its
> link, so both values end up inside the JavaScript it downloads, where anyone who has the
> link can read them. The token keeps stray traffic out; it is not a lock. What actually
> protects the Sheet is that the script only appends, checks the shape of every row, and
> caps how much any one request can write.

## 6. Confirm rows arrive

1. Open the app and accept the consent screen.
2. Go to `#dev` — add it to the end of the app's address — for the developer screen.
3. Press **Send a sample batch**. It queues one row for each of the three tabs and flushes.
4. The screen reports what it sent and whether the flush succeeded.
5. Open the Sheet. Within a second or two you should see three new tabs, each with a header
   row and one row of sample data, the first column holding the server's own timestamp.

If nothing arrives:

- The developer screen shows the endpoint it is using. If it says *not configured*, step 5
  did not take — rebuild after creating `.env.local`.
- A wrong token shows as a failed flush. Rows stay in the queue and are retried, so fixing
  the token and pressing flush again sends them.
- If you changed the script after deploying, you must **Deploy › Manage deployments › edit ›
  New version**. Editing alone does not change what the URL serves.

## What gets sent, and when

Nothing leaves a device until its owner has said yes on the consent screen. After that:

| Tab | One row per | Holds |
|---|---|---|
| Installs | device, once | install ID, the name they gave if any, device, app version, first seen |
| Charts | chart saved | install ID, label, birth date and time as entered, which clock was chosen, the UTC instant, place, latitude, longitude, time quality |
| Events | thing done | install ID, timestamp, event type, details |

Events are only: sessions, screens opened, swipes, doors opened, charts created, lab trials
run. No location beyond the birth place somebody typed in themselves.

If a friend turns sharing off, nothing more is sent. If they press **Delete my data**, a row
of type `delete-request` arrives in Events with their install ID; removing their rows from
the Sheet is then yours to do, by hand.
