# AccessGuard — Domain Security Portal

Next.js (App Router) + MongoDB domain security platform that detects unusual logins from unrecognized IP addresses, foreign locations, and impossible-travel patterns.

## Deploying to Vercel

### 1. Provision a Cloud MongoDB Database
Vercel serverless functions cannot connect to `127.0.0.1`. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas):
1. Create a cluster and database user.
2. Under **Network Access**, allow access from Vercel serverless functions (`0.0.0.0/0`).
3. Copy your SRV connection string (e.g. `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/accessguard?retryWrites=true&w=majority`).

### 2. Configure Environment Variables in Vercel
In your Vercel Project → **Settings → Environment Variables**, add:

| Variable | Value |
| :--- | :--- |
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A strong random secret (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `NEXT_PUBLIC_APP_URL` | Your Vercel URL (e.g. `https://your-app.vercel.app`) |

### 3. Deploy
Push this repository to GitHub/GitLab/Bitbucket and import it in [Vercel](https://vercel.com/new), or deploy directly with the Vercel CLI:

```bash
npx vercel --prod
```

### 4. Verify Production Health
Once deployed, open:
```text
https://your-app.vercel.app/api/health
```
You should see `{"status":"ok","database":"connected"}`.
