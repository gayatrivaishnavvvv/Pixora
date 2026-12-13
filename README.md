# PIXORA

**Remove backgrounds. Create possibilities.**

PIXORA is a full-stack AI background removal and image editing web application. Upload an image directly to Cloudinary using signed uploads, remove its background via `remove.bg`, customize the transparent cutout in the editor, and manage your cloud-backed image history.

## Features

- **Direct signed Cloudinary uploads:** Originals upload directly from the browser to Cloudinary using backend-generated signatures (no Multer).
- **AI background removal:** Backend-controlled `remove.bg` integration produces transparent PNGs and stores them in Cloudinary.
- **Image editor (`/editor`):** Customize the transparent cutout with solid colors, preset gradients, or custom background images, adjust scale and position, reset edits, and export as PNG, JPG, or WebP without re-running AI.
- **Cloud-backed History Previewer (`/history`):** Search, filter, sort, paginate, preview before/after, reopen in the workspace/editor, download, or delete both Cloudinary assets and MongoDB records.
- **Authentication & Dashboard:** Email/password registration and login (`bcryptjs` + `HttpOnly` JWT cookies), Google Sign-In (Google Identity Services), protected dashboard (`/dashboard`) and profile (`/profile`), plus automatic claiming of unexpired guest history on sign-in.
- **Guest mode:** Guests get a 30-day `HttpOnly` guest session with up to 2 background-removed images and automatic hourly cleanup of expired guest assets.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React (`frontend/`)
- **Backend:** Node.js, Express 5, Mongoose, Helmet, Express Rate Limit, `bcryptjs`, `jsonwebtoken`, `google-auth-library` (`backend/`)
- **Database:** MongoDB Atlas
- **Storage & AI:** Cloudinary (signed uploads & asset management), `remove.bg` (background removal)

## Environment Variables

Never commit `.env` or `.env.local` files. Use `.env.example` as templates.

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No (default `5000`) | Express server port (`10000` on Render) |
| `NODE_ENV` | In prod (`production`) | Enables `SameSite=None; Secure` cookies and `trust proxy` |
| `FRONTEND_URL` | Yes | Comma-separated allowed CORS origins (e.g. `https://your-app.vercel.app`) |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `UPLOAD_SESSION_SECRET` | Yes | Random secret (>= 32 chars) for guest session cookies |
| `AUTH_SESSION_SECRET` | Yes | Separate random secret (>= 32 chars) for user auth cookies |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth 2.0 Web Client ID |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret (backend only) |
| `CLOUDINARY_UPLOAD_PRESET` | Yes | Signed Cloudinary upload preset name (e.g. `pixora_signed`) |
| `REMOVE_BG_API_KEY` | For AI removal | `remove.bg` API key (backend only) |

Generate session secrets locally in PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### Frontend (`frontend/.env.local` or Vercel Environment Variables)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Backend API base URL (e.g. `http://localhost:5000/api/v1` or `https://your-api.onrender.com/api/v1`) |
| `VITE_GOOGLE_CLIENT_ID` | Yes | Same Google OAuth 2.0 Web Client ID as `GOOGLE_CLIENT_ID` |

## Run Locally (Windows PowerShell)

Open two PowerShell terminals from the project root.

### 1. Backend

```powershell
cd .\backend
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm run dev
```

Health check: `http://localhost:5000/api/v1/health`

### 2. Frontend

```powershell
cd .\frontend
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
notepad .env.local
npm run dev
```

Open `http://localhost:5173` (use `localhost`, not `127.0.0.1`, so `SameSite=Lax` cookies work with `http://localhost:5000` in development).

## Verification & Checks

Run backend tests:

```powershell
cd .\backend
npm test
```

Run frontend lint and production build:

```powershell
cd .\frontend
npm run lint
npm run build
```

## API Overview

Full route details are documented in [backend/README.md](backend/README.md).

- **Health:** `GET /api/v1/health`
- **Auth:** `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/google`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `GET /api/v1/auth/dashboard`, `PATCH /api/v1/auth/profile`
- **Uploads & AI:** `POST /api/v1/uploads/session`, `POST /api/v1/uploads/signature`, `POST /api/v1/uploads/verify`, `POST /api/v1/uploads/remove-background`, `DELETE /api/v1/uploads/asset`
- **History:** `GET /api/v1/history`, `POST /api/v1/history`, `GET /api/v1/history/:id`, `GET /api/v1/history/:id/assets/:kind`, `PATCH /api/v1/history/:id/processed`, `PATCH /api/v1/history/:id/settings`, `DELETE /api/v1/history/:id`

## Production Deployment

### 1. MongoDB Atlas
1. Create a cluster and database user with read/write permissions.
2. Under **Network Access**, allow connections from your Render service (or `0.0.0.0/0` if using dynamic Render IPs).
3. Copy the connection string into `MONGODB_URI`.

### 2. Cloudinary
1. In **Cloudinary Console → Settings → Upload**, ensure your **signed** preset (`pixora_signed`) allows `JPG`, `PNG`, and `WEBP` up to `10 MB`.
2. Keep `CLOUDINARY_API_SECRET` strictly in Render backend environment variables.

### 3. Backend on Render
A Blueprint file is included at [render.yaml](render.yaml).
1. Create a new **Web Service** (or Blueprint) connected to this repository with **Root Directory** set to `backend`.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **Health Check Path:** `/api/v1/health`
5. Set all environment variables from the Backend table above (`NODE_ENV=production`, `FRONTEND_URL=https://<your-vercel-domain>`).

### 4. Frontend on Vercel
A SPA rewrite configuration is included at [frontend/vercel.json](frontend/vercel.json) so React Router routes work on page refresh.
1. Import the repository in Vercel with **Root Directory** set to `frontend`.
2. **Framework Preset:** `Vite` (**Build Command:** `npm run build`, **Output Directory:** `dist`).
3. Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1` and `VITE_GOOGLE_CLIENT_ID=<your-google-client-id>`.
4. Deploy and copy your production `https://...vercel.app` URL.

### 5. Google OAuth Consent & Origins
1. In **Google Cloud Console → Google Auth Platform → Clients**, add your Vercel production URL (`https://<your-vercel-domain>`) to **Authorized JavaScript origins**.
2. In **Audience**, publish the app (or add testers under **Test users** while in Testing mode).
3. Update `FRONTEND_URL` on Render to include your exact Vercel URL if it changed.
