# ASE NMIT — club website & CMS backend

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion + React Three Fiber + Lucide.
Includes a full-stack REST API, image upload service, and `/admin/` CMS dashboard so club content, team members, events, winners, gallery photos, achievements, and join applications can all be updated live without editing code or rebuilding.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (Admin CMS at /admin/)
npm run build      # production build
npm start          # start full-stack Next.js server
```

## Storage backends

### 1. Local storage (zero-config default)
When Supabase environment variables are not set, the backend automatically seeds `data/db.json` from `src/data/*` and stores uploaded images in `data/uploads/` (served via `/api/media/[filename]/`).
On first visit to `/admin/`, you will be prompted to create an admin password (or set `ADMIN_PASSWORD` in `.env.local`).

### 2. Supabase Postgres + Storage (recommended for serverless / Vercel)
1. Create a Supabase project, open the SQL editor and run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
3. Start or deploy the app. All content tables auto-seed on first read, and uploaded media is stored in the `ase-media` Storage bucket.

## Backend API endpoints

| Route | Methods | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/health/` | `GET` | Public | Server health & storage mode (`local` \| `supabase`) |
| `/api/auth/` | `GET`, `POST` | Mixed | Check session, first-time setup, login, logout, change password |
| `/api/content/` | `GET` | Public | Full public website dataset |
| `/api/site/` | `GET`, `PUT` | Admin (`PUT`) | Club copy, vision, mission, objectives, social, recruitment |
| `/api/domains/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage club domains |
| `/api/people/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage team members, faculty, roles, photos, links |
| `/api/events/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage events and placeholders |
| `/api/winners/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage hackathon & event winners |
| `/api/achievements/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage club & member achievements |
| `/api/gallery/` | `GET`, `POST`, `PUT`, `DELETE` | Admin (writes) | Manage gallery albums and photos |
| `/api/applications/` | `GET`, `POST`, `PATCH`, `DELETE` | Public (`POST`), Admin (`GET`/`PATCH`/`DELETE`) | Join form submissions & review workflow |
| `/api/media/` | `POST` | Admin | Upload JPG/PNG/WebP/GIF/AVIF images (up to 10 MB) |
| `/api/media/[filename]/` | `GET` | Public | Serve locally uploaded media files |
