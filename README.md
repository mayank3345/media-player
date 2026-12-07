# EXPLAY

A public moving image library with a small, private editor dashboard.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deploying the API on Render and the Vite frontend on Vercel.

## Project layout

```text
frontend/                 React + Vite public library and /admin dashboard
  src/components/         Reusable video player and portrait video card
  src/pages/              Public library and admin pages
  src/App.jsx             Page routing
  src/data.js             Preview collection shown before the API has content
  src/styles.css          Responsive visual system
backend/                  Express API
  src/config/               Database connection
  src/controllers/          Admin login and video handlers
  src/middleware/           JWT protection and thumbnail uploads
  src/routes/               Admin and video route definitions
  src/index.js               API entry point
  database/schema.sql       Database schema
  .env.example              Backend configuration template
```

## Run locally

1. Create a Neon database and run `backend/database/schema.sql` in its SQL editor.
2. Copy `backend/.env.example` to `backend/.env` and add the Neon connection string, admin email, plain admin password, JWT secret, and Cloudinary credentials.
3. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:4000`.
4. From the project root run `npm install`, then `npm run dev`.

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:4000`. The library shows an example collection until the database contains records. Admin login and uploads require configured services.

Categories are stored in their own database table. The admin form lets you choose a saved category or create one in the **New category** tab; saved categories become available for later videos and in the public filters. Run `backend/database/schema.sql` again after this update to create the table and import existing video categories. It also drops the old `description` column.

## API

- `GET /api/videos?search=&category=` and `GET /api/videos/:id` are public.
- `GET /api/categories` is public; `POST /api/categories` requires an admin token and saves a category for future use.
- `POST /api/admin/login` checks the single admin account and returns a 12-hour JWT.
- `POST /api/videos`, `PUT /api/videos/:id`, and `DELETE /api/videos/:id` require `Authorization: Bearer <token>`.
- Uploads accept a multipart `thumbnail` image (up to 8 MB) and send it to Cloudinary.
