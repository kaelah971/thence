# Feedback board (PleaseNoBugs)

Users report bugs, share ideas and vote, or leave a star review — signed with
the Nimiq wallet they already have. [PleaseNoBugs](https://github.com/lennylenders/PleaseNoBugs)
is free, open source (MIT), and self-hosted: the feedback never leaves
infrastructure we control.

## What is in the app

- `src/ui/lib/feedback.ts` — configuration + lazy loader. With no project or
  server configured, `feedbackConfigured` is false and nothing renders or
  loads.
- `src/ui/screens/home/Home.tsx` — a "Send feedback" row in the Thence sheet
  (the ⓘ in the Home header). It closes the sheet and opens the board as an
  overlay.
- `next.config.ts` — rewrites `/feedback/v1/*` to the board service on
  loopback, so the mini app talks to it on its own origin (no second hostname,
  no CORS).

The widget bundle is imported on demand, so it is not part of Home's first
paint.

## Configuration

Client (baked in at build time):

| Variable | Meaning |
|---|---|
| `NEXT_PUBLIC_PNB_PROJECT` | Project id printed by the board server |
| `NEXT_PUBLIC_PNB_SERVER` | Public base URL of the board, e.g. `https://paywiththence.cv/feedback` |

Server (the Next.js app process):

| Variable | Meaning |
|---|---|
| `THENCE_FEEDBACK_ORIGIN` | Loopback origin of the board service, e.g. `http://127.0.0.1:3300` |

Both client values must be set together, and `THENCE_FEEDBACK_ORIGIN` must be
set for the board's API to answer. Unset everywhere = the row is hidden.

## Running the board service

Node 22.13+ (the VPS has /opt/thence/node v24):

```bash
npx @pleasenobugs/server create-project \
  --name "Thence" \
  --origin https://paywiththence.cv \
  --owner "NQ47 VGR3 VVK0 R49X 98YG CNDY NST3 6CR5 BCKQ"
```

That prints the project id for `NEXT_PUBLIC_PNB_PROJECT`. The service is one
Node process and one SQLite file:

| Variable | Value |
|---|---|
| `PORT` | `3300` (loopback only) |
| `PNB_DB` | `/srv/thence-feedback/data/pleasenobugs.db` |
| `PNB_PROJECT_NAME` | `Thence` |
| `PNB_PROJECT_ORIGINS` | `https://paywiththence.cv` |
| `PNB_PROJECT_OWNER` | the owner Nimiq address that answers |
| `PNB_PROJECT_APPROVE` | `on` — new posts wait for owner approval |
| `PNB_PROJECT_SCREENSHOTS` | `owners` — screenshots stay private |
| `PNB_TELEMETRY` | `off` — no daily counts leave the server |

The database is one file, so a backup is a copy. The owner answers posts by
opening the board in the app with the owner wallet and signing in.

## Security notes

- The service listens on `127.0.0.1` only; the only way in is the Next.js
  rewrite under `https://paywiththence.cv/feedback`.
- Posts are approval-gated and screenshots are owner-only by default.
- `PNB_POSTS_PER_IP_DAY` cannot work behind the rewrite (everything arrives
  from loopback); moderation is the approval gate.
