# Deploying the FRIDAY site

The site is static. The laptop backend is **not** deployed and does not need to be:
it pushes readings **out**, and this page reads them. Nothing on the internet ever
connects to the laptop, so there is no tunnel, no port forwarding and no firewall
rule.

```
  helmet + sensor node  ->  laptop backend  --push-->  Supabase  <--read--  this site
         (LAN)                 (your PC)              (public)            (anywhere)
```

On the exhibition floor nothing changes: visitors on the hotspot open
`http://<laptop-ip>:8001/` and the page talks straight to the laptop as it always
has. The page picks its source from where it is served -- a LAN address goes direct,
a public `https://` address reads Supabase.

## Already set up

Project **friday** (`fbygthuxiwxpsgzvlsry`, eu-west-1) is live and holds:

- table `friday_live` -- one row: `live`, `history`, `updated_at`
- a trigger that moves `updated_at` only when `live` changes, so the slower history
  push can never make a dead backend look alive
- row level security: anonymous visitors may read this one table and nothing else.
  INSERT, UPDATE and DELETE are revoked for them at the table level too
- Edge Function `push` -- FRIDAY's write endpoint

`assets/config.js` already carries the project URL and the anon key, and
`backend/cloud.local.ps1` already carries the push token.

## Two keys, and why

| | lives in | can do |
|---|---|---|
| **anon key** | `assets/config.js`, public | read row 1. Nothing else, nowhere else |
| **push token** | `backend/cloud.local.ps1`, gitignored | upsert row 1 through the `push` function. Cannot read, cannot touch another table, is not a Supabase key |

The **service_role** key -- the one that bypasses row level security everywhere --
was deliberately never copied onto the laptop. The `push` function reads it from its
own environment inside Supabase. If the push token leaks, the worst anyone can do is
write junk into the dashboard row; rotate it by editing `TOKEN` in the function and
in `cloud.local.ps1`.

## Running it

Start the backend as usual (`.\run_voice.ps1`). Expect:

```
cloud: loaded cloud.local.ps1
cloud: pushing to friday_live via the push endpoint every 5s (history every 30s); first push ~9000 bytes
```

If it says `no cloud.local.ps1`, the file is missing or misnamed.
`http://localhost:8001/health` has a `cloud` section with the push count, the route
in use, and the last error.

## Vercel

1. https://vercel.com/new -> **Import Git Repository** -> `IEEE-friday-FE`.
2. Framework preset **Other**. Root directory `./`. Leave build command and output
   directory **empty** -- this is plain static HTML, there is nothing to build.
3. **Deploy.**

Every later `git push` redeploys automatically.

## What visitors see

| FRIDAY's state | The dashboard shows |
|---|---|
| Backend running and pushing | **Live** -- real readings, updating every few seconds |
| Backend stopped, or laptop asleep | **Offline** -- the real last readings, "showing values from X ago" |
| Never pushed, or `config.js` empty | The built-in demo feed, labelled "Demo feed: FRIDAY isn't connected" |

It switches by itself. A visitor with the page already open sees it move from the
demo feed to live data within about ten seconds of you starting the backend, with no
refresh.

Remote visitors **watch**, they do not **trigger**. "Test FRIDAY live" and the remote
buttons stay on the exhibition LAN, deliberately: a stranger moving the servo
mid-demo would be a bad day.

## Data use

About **1.7 MB per hour** of hotspot data with five sensors, roughly double with ten.
Turn it down in `cloud.local.ps1`:

```powershell
$env:CLOUD_PUSH_EVERY    = "10"
$env:CLOUD_HISTORY_EVERY = "60"
```

## If something looks wrong

- **Demo feed while FRIDAY is running** -- `assets/config.js` empty or wrong, or not
  redeployed since it was filled in.
- **"Offline" but the backend is up** -- look for `cloud: push failed` in the backend
  console, and check `/health`.
- **`401 bad token`** -- `FRIDAY_PUSH_TOKEN` does not match `TOKEN` in the function.
- **Browser console shows 401 from `/rest/v1/`** -- the anon key in `config.js` is
  wrong, or the `grant select` in `supabase/schema.sql` did not run.
- **Table Editor shows a stale row** -- the laptop can't reach Supabase. Check the
  hotspot.
