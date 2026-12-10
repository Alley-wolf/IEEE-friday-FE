# Deploying the FRIDAY site

The site is static. The laptop backend is **not** deployed and does not need to be:
it pushes readings **out** to Supabase, and this page reads them. Nothing on the
internet ever connects to the laptop, so there is no tunnel, no port forwarding and
no firewall rule.

```
  helmet + sensor node  ->  laptop backend  --push-->  Supabase  <--read--  this site
         (LAN)                 (your PC)              (public)            (anywhere)
```

On the exhibition floor nothing changes: visitors on the hotspot open
`http://<laptop-ip>:8001/` and the page talks straight to the laptop as it always has.
The page picks its source from where it is served: a LAN address goes direct, a public
`https://` address reads Supabase.

---

## 1. Supabase

1. Go to https://supabase.com/dashboard and open a project (or create one).
2. **SQL Editor -> New query**, paste all of `supabase/schema.sql`, press **Run**.
   You should see `Success. No rows returned`.
3. **Settings -> API**. Copy two things:
   - **Project URL** -> looks like `https://abcdefghijklm.supabase.co`
   - **anon** / **publishable** key -> the long `eyJ...` one marked *public*
   - and the **service_role** key -> marked *secret*. This one writes.

## 2. The laptop

1. In `backend/`, rename `cloud.local.ps1.example` to `cloud.local.ps1`.
2. Put your **Project URL** and the **service_role** key in it.
3. Run the backend as usual (`.\run_voice.ps1`). You should see:

   ```
   cloud: loaded cloud.local.ps1
   cloud: pushing to friday_live every 5s (history every 30s); first push ~9000 bytes
   ```

   If it instead says `no cloud.local.ps1`, the file name or location is wrong.
4. Check it landed: Supabase -> **Table Editor** -> `friday_live`. One row, id 1,
   with `updated_at` ticking forward every few seconds.

`cloud.local.ps1` is gitignored. The service_role key must never go in this repo or
on the website.

## 3. This site

1. Put your **Project URL** and the **anon** key into `assets/config.js`.
2. Commit and push.

## 4. Vercel

1. https://vercel.com/new -> **Import Git Repository** -> pick `IEEE-friday-FE`.
2. Framework preset: **Other**. Root directory: `./`. Leave build command and output
   directory **empty** -- this is plain static HTML, there is nothing to build.
3. **Deploy**. You get a URL like `ieee-friday-fe.vercel.app`.

Every later `git push` redeploys automatically.

---

## What visitors see

| FRIDAY's state | The dashboard shows |
|---|---|
| Backend running and pushing | **Live** -- real readings, updating every few seconds |
| Backend stopped, or laptop asleep | **Offline** -- the real last readings, with "showing values from X ago" |
| Never pushed, or `config.js` left empty | The built-in demo feed, labelled "Demo feed: FRIDAY isn't connected" |

It switches on its own. If a visitor has the page open while you start the backend,
it moves from the demo feed to live data within about ten seconds -- no refresh.

Remote visitors can **watch**, not **trigger**. "Test FRIDAY live" and the remote
buttons stay on the exhibition LAN, which is deliberate: it would be a bad day if a
stranger could move the servo during a demo.

## Data use

About **1.7 MB per hour** of hotspot data with five sensors, roughly double with ten.
Turn it down in `cloud.local.ps1` if you need to:

```powershell
$env:CLOUD_PUSH_EVERY    = "10"   # seconds between live pushes
$env:CLOUD_HISTORY_EVERY = "60"   # seconds between history pushes
```

## If something looks wrong

- **Page shows the demo feed when FRIDAY is running** -- `assets/config.js` is empty
  or has the wrong URL, or you haven't redeployed since filling it in.
- **Page shows "offline" but the backend is up** -- check the backend console for
  `cloud: push failed`. `http://localhost:8001/health` has a `cloud` section with the
  push count and the last error.
- **Browser console shows 401** -- the key in `config.js` is not the anon key, or
  step 1's `grant select` didn't run.
- **Table Editor shows no row** -- the laptop can't reach Supabase. Check the hotspot.
