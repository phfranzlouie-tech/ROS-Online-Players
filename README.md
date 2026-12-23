# ROS Player Tracker

A mobile-first Next.js scoreboard showing online player counts for **ROS Legacy** and **ROS Origin**.

Unofficial fan-made tracker. Not affiliated with Mirae Labs or ROS.

## Test locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local    # optional, ROS Legacy works without it
npm run dev                   # http://localhost:3000
npm test                      # automated tests
npm run build && npm start    # production build
```

Check the API route at `http://localhost:3000/api/online/legacy`.

To try it on your phone, connect it to the same Wi-Fi and open `http://<your-computer-ip>:3000` after `npm run build && npm start`.

## Upload to GitHub

1. Unzip the project.
2. Create an empty repository at <https://github.com/new> (no README or .gitignore).
3. From inside the project folder:

```bash
git init
git add .
git commit -m "Initial commit: ROS Player Tracker"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/ros-player-tracker.git
git push -u origin main
```

Without a terminal, use **uploading an existing file** on the new repository page and drag in the *contents* of the folder, so `package.json` is at the top level. Keep the folder structure. Never upload `node_modules`, `.next` or `.env.local`.

## Connect to Vercel and deploy

1. Sign in at <https://vercel.com> with GitHub.
2. Choose **Add New… → Project** and **Import** your repository (grant Vercel access if asked).
3. Vercel detects Next.js. Keep the default build settings.
4. Add environment variables if needed (below), then click **Deploy**.
5. Open the `*.vercel.app` address and check `/api/online/legacy`.

Every later push to `main` redeploys automatically.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `ROS_LEGACY_API_URL` | No | Overrides the built-in ROS Legacy endpoint |
| `ROS_ORIGIN_API_URL` | No | Overrides the built-in ROS Origin endpoint |
| `ROS_ORIGIN_API_KEY` | No | Sent as a Bearer token, only if that API requires one |

In Vercel: **Project → Settings → Environment Variables**. **Redeploy** after any change. Do not add a `NEXT_PUBLIC_` prefix, which would expose values to browsers.

## ROS Origin data

Read from `https://api.prod-obsidiangames.dev/v1/stats` (`games.ros-origin.online` and `updatedAt`). If the fields change, edit `lib/providers/origin.js`. Set `ROS_ORIGIN_API_URL` to use a different address.

## Peaks

Peaks are saved in an Upstash Redis database whenever the server reads a count.

1. Vercel project → **Storage** → create an **Upstash for Redis** database (free plan) and connect it to this project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Redeploy.
3. So peaks are saved with no visitors, have a scheduler such as cron-job.org open `https://rosonline.vercel.app/api/record` every minute.

Days follow Philippine time and weeks start Monday. "Lifetime" means since recording began.

## ROS Infinity data

Read from `https://api.rosinfinity.com/api/launcher/feed` (`server.players`, `server.online`, `serverTime`). The count is for the one server in the feed. Set `ROS_INFINITY_API_URL` to use a different address.

## Change the logos or site name

Replace `public/logos/legacy.png` or `origin.png` (transparent PNG, same file name). The site name shown on screen is in `lib/site.js`.

## How it works

- Browsers call `/api/online/<game>`; only the server contacts the game API, so there are no CORS problems.
- Upstream requests time out after 8 seconds and responses are validated.
- Results are cached for 10 seconds (in memory and on Vercel's CDN), so many visitors don't mean many upstream requests. Each server instance has its own memory cache.
- The page updates itself every 30 seconds. Visitors can only choose the peak period. A failed refresh keeps the last real count, marked stale. The last reading is also saved in the visitor's browser.
- Data is "stale" when `captured_at` is more than 10 minutes old (change in `lib/site.js`).
- Errors are logged to **Vercel → Project → Logs**.
