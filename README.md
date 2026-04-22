# HRMS SaaS Frontend

React + Vite + Tailwind CSS. Deploy to Vercel.

## Deploy to Vercel

1. Push this folder as a separate GitHub repo
2. Vercel → New Project → Import from GitHub
3. Framework Preset: **Vite**
4. Set environment variable:

```
VITE_API_URL=https://your-backend.up.railway.app
```

5. Deploy — Vercel builds automatically
6. Note your Vercel URL and add it to Railway's `FRONTEND_URL` env var
