# ASE NMIT — club website

Next.js 16 + TypeScript + Tailwind CSS 4 + Framer Motion + React Three Fiber + Lucide.
Builds to a fully static site (`out/`) that can be hosted on Vercel, Netlify, GitHub Pages or any web server.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Updating content (no UI code needed)

All content lives in `src/data/`:

| File | What it holds |
| --- | --- |
| `site.ts` | Club intro, vision, mission, objectives, social links, email, recruitment note |
| `people.ts` | Every person: name, department, year, roles, and optional `photo`, `bio`, `links` |
| `domains.ts` | The six domains (used on the Team page filters and Join form) |
| `gallery.ts` | Gallery albums and photos (put image files in `public/gallery/`) |
| `events.ts` | Events (I-SOLVE + a placeholder template) and I-SOLVE winners |

**Add a photo:** put the image in `public/team/` and set `photo: "/team/akshat-shaurya.jpg"` on that person.
**Add links:** `links: { linkedin: "https://…", github: "https://…" }`.
**Assign a domain lead:** add `{ "title": "Domain Lead", "domain": "tech" }` to that person's `roles`.
**Add an event:** copy an object in `events.ts`. Set `date: "2027-02-14"` — the site sorts it into Upcoming or Previous automatically.

Anything not filled in shows as a clearly labelled placeholder ("To be announced", "Not provided yet", amber "Placeholder" badges).

## Join form (Supabase)

1. Create a Supabase project, open the SQL editor and run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
3. Rebuild. Applications land in the `applications` table; visitors can insert but never read them.

## Where things are

- `src/components/ParticleField.tsx` — cursor-reactive particle network + light trail + moving gradient (fixed, `pointer-events: none`; lighter on touch devices, static with reduced motion)
- `src/components/HeroScene.tsx` — the Three.js hero object (loaded only on desktop with WebGL; paused when off-screen). `HeroVisual.tsx` picks it or a CSS fallback.
- `src/components/TeamExplorer.tsx`, `LeadershipTree.tsx`, `MemberModal.tsx` — Team page
- `src/components/EventsExplorer.tsx`, `GalleryExplorer.tsx`, `JoinForm.tsx`

## Content notes from the handover doc (v1.0, 21.11.2026)

- Domain leads were given only for Media (Akshat Shaurya) and Documentation (Shreeya Attri). Tech, PR & Marketing, Design and Research show "Lead to be announced".
- Shreeya Attri's department and year were blank.
- "Ananya, ISE, Year 2" appears in both Documentation and Research. They're kept as two entries — merge them in `people.ts` if it's the same person.
- No tagline, branding guidelines, club email, event details, I-SOLVE winners or achievements were provided yet.
- Set `site.url` in `site.ts` to the real domain for SEO metadata.
