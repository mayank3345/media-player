# EXPLAY deployment

This repository is configured for a Render Node web service and a Vercel Vite frontend.

## 1. Prepare the database

Run `backend/database/schema.sql` in the Neon SQL editor. It creates the video and category tables, imports categories from existing videos, and removes the retired description column.

## 2. Deploy the API to Render

Connect the Git repository to Render and create a Blueprint deployment using the root `render.yaml`, or create a Web Service with:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Set these environment variables in Render:

- `DATABASE_URL`: Neon connection string with SSL enabled (`sslmode=require`)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the admin login credentials
- `JWT_SECRET`: a long random secret
- `CLIENT_ORIGIN`: the exact Vercel production URL, for example `https://explay.vercel.app`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
- `NODE_ENV=production`

Render supplies `PORT` automatically. After deployment, confirm `https://<render-service>.onrender.com/api/health` returns `{"status":"ok"}`.

## 3. Deploy the frontend to Vercel

Import the same Git repository as a Vercel project and set:

- Root directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<render-service>.onrender.com`

Deploy the frontend. Then copy its production URL into Render's `CLIENT_ORIGIN` and redeploy the API so CORS permits the browser requests. `frontend/vercel.json` keeps direct visits to `/admin` working.

## Redeploying

Push changes to the connected Git branch. Render and Vercel will build from their respective root directories. If a Vercel preview uses a different domain, add that exact origin to Render's comma-separated `CLIENT_ORIGIN` value if the preview needs to call the API.
