# Deploy Glen portfolio (GitHub + Render)

This app is one **Flask** service: it serves the static site (`index.html`, `css/`, `js/`) and JSON APIs from `backend/server.py`. SQLite (`backend/portfolio.db`) is created on first run.

## 1. Push to GitHub

1. Create a new repository on GitHub (empty, no README required).
2. In your project folder (`glen`), run:

```powershell
git init
git add .
git commit -m "Initial portfolio with Flask backend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO` with your values.

## 2. Create a Web Service on Render

1. Sign in at [render.com](https://render.com) and connect your GitHub account.
2. **New +** → **Web Service** → select this repository.
3. Configure:

| Setting | Value |
|--------|--------|
| **Root Directory** | *(leave empty)* — keep repo root so `index.html`, `css/`, `js/` are visible to the app. |
| **Environment** | **Python 3** |
| **Build Command** | `pip install -r backend/requirements.txt` |
| **Start Command** | `gunicorn --chdir backend --bind 0.0.0.0:$PORT server:app` |

4. **Advanced** (optional): set **Health Check Path** to `/api/health`.
5. Deploy. When it is live, open your Render URL — same app serves `/`, `/admin`, and `/api/*`.

### If Render Root Directory is set to `backend`

If you already set **Root Directory** to `backend`, Render will look for `backend/requirements.txt` inside `backend/` (so it becomes `backend/backend/requirements.txt`).

In that case, use these values instead:

- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn --bind 0.0.0.0:$PORT server:app`

### Optional: Blueprint

Instead of filling the form by hand, use **Blueprints** → **New Blueprint Instance** and point at `render.yaml` in the repo.

## 3. After deploy

- **Site:** `https://your-service.onrender.com`
- **Admin:** `https://your-service.onrender.com/admin`

The frontend uses `window.location.origin`, so API calls work on Render without changing code.

## Notes

- **SQLite on free web services:** data may reset if the instance sleeps or redeploys. For permanent storage later, use [Render PostgreSQL](https://render.com/docs/databases) or another managed DB.
- **Cold starts:** the first request after idle can take ~30–60 seconds on the free tier.
