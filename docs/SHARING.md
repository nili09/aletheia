# Sharing

How a friend's data reaches Nilesh's Google Sheet, and the rules it follows.

Setting the Sheet up is `docs/SETUP-SHEET.md`. This is what the app does.

## The promise

Nothing is written for sending before someone has said yes. Not held back, not queued and
dropped later — never written. The check sits at the single point where a row is created
(`src/share/track.ts`), so no screen has to remember to make it, and
`e2e/share.spec.ts` proves it by using the app with consent refused and reading the outbox
straight out of IndexedDB.

## What is sent

| Tab | One row per | Holds |
|---|---|---|
| Installs | device, once | install ID, the name they gave if any, device kind, app version, first seen |
| Charts | chart saved | install ID, label, birth date and time as entered, the clock chosen, the UTC instant, place, coordinates, time quality |
| Events | thing done | install ID, timestamp, event type, a short detail |

Event types are a closed list: `session`, `screen`, `swipe`, `door`, `chart-created`,
`trial-run`, `delete-request`. Anything outside it is dropped before it reaches the queue, so
the list is the whole truth and the consent screen can name it exactly.

The install ID is a random UUID. It is not derived from anything about the device. The
device label is one of seven broad words, never a fingerprint.

Not sent: the reader's location, anything Aletheia calculates for them, or the contents of a
lab trial. The only place that ever leaves is a birth place somebody typed in themselves.

## How it is sent

- Rows queue in IndexedDB (`outbox`), and flush at 25 waiting, when the device comes back
  online, and when the app is hidden.
- A flush posts as `text/plain`, which avoids the CORS preflight `application/json` would
  trigger, and in `no-cors` mode. **The response therefore cannot be read.** A flush knows
  only that the request left, not that the Sheet accepted it; rows are removed once it
  resolves, and anything that fails outright stays queued for next time.
- No `keepalive`: it caps a body at 64 KB, which a full batch can exceed, and fails silently
  past that.
- Never awaited by a screen, never able to reject into one.
- The queue is capped at 2,000 rows, oldest dropped first, so a device offline for months is
  not unbounded.

## The token

The endpoint URL and token are build-time values. The app is a web page served to anyone
with its link, so both end up inside the JavaScript it downloads and can be read by anyone
who has that link. **The token is a filter against stray traffic, not an authentication.**

What actually protects the Sheet is the Apps Script: it only ever appends, checks every row
against a fixed shape, caps the body at 256 KB and 200 rows, truncates every field, and
prefixes anything starting with `=`, `+`, `-` or `@` so a value can never be read as a
formula. It never reads the Sheet back and never returns its contents.

Both values are gitignored, and belong in `apps/web/.env.local` locally and in Cloudflare's
variables for the deployed app.

## Turning it off, and deletion

**Your data** in the app has the switch, what is waiting, a Send now, and a way to discard
the queue. Turning sharing off stops anything further being written.

**Delete my data** sends a row of type `delete-request` carrying the install ID and turns
sharing off. Removing the rows from the Sheet is then Nilesh's to do by hand, and the screen
says so: the app cannot reach into the Sheet to delete anything, and claiming otherwise
would be a promise it could not keep.

## The developer screen

`#dev`, linked from nowhere. It shows the endpoint in use, whether the token is set, the
install ID, the build, and how many rows are waiting, and it can send a sample batch — one
row per tab, every field marked `sample` so it is obvious in the Sheet and easy to delete.
It is reachable without answering the consent question, which nothing else is.

Because the response is not read, a flush that leaves the device reports success even if the
Sheet refuses it. Confirm in the Sheet itself; `docs/SETUP-SHEET.md` step 6 says how.

## Source

The app is built on the Swiss Ephemeris, which is under the AGPL: section 13 gives anyone it
is served to the right to its Corresponding Source. The repository is private, so the app
carries the source itself — `apps/web/scripts/build-source-archive.mjs` writes an archive of
the deployed commit into the built site at build time, and **Your data** links to it. One
link out; anyone without the app link reaches neither.

The Swiss Ephemeris C sources are not inside the archive — the WebAssembly build fetches them
at a pinned commit — so the notice beside it names that commit and where to get it.
A `NOTICES.md` listing every third-party component and its licence is still outstanding from
Prompt 1.
