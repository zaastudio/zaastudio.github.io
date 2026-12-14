# Wedding invitation website

Two pages: `index.html` (invitation) and `rsvp.html` (RSVP form + guestbook).
Plain HTML, CSS and JavaScript. No build step. Data is stored in Supabase.

## Files
- `js/config.js`  names, date, venues, map links, Supabase URL and anon key (the only file you must edit)
- `supabase/schema.sql`  database table and security rules (run once in Supabase)
- `assets/`  your prewedding photos: prewedding-1.jpg, prewedding-2.jpg, prewedding-3.jpg
- `vercel.json`  clean URLs and caching

## Setup
1. Supabase: create a project, run `supabase/schema.sql` in the SQL Editor.
2. Copy Project URL and anon public key (Project Settings > API) into `js/config.js`.
3. Edit names, date and venues in `js/config.js`. Add photos to `assets/`.
4. Test locally: `npx serve .` (or `python3 -m http.server`), open http://localhost:3000 (or :8000).
5. Deploy: push to GitHub and import in Vercel (Framework: Other, no build command, output directory blank), or run `npx vercel --prod`.

## Personal links
Add `?to=Guest Name` to the invitation link to greet each guest on the cover, e.g.
`https://your-site.vercel.app/?to=Family%20Santoso`

## Managing the guestbook
Supabase > Table Editor > rsvps. Delete spam rows there. Guests can only read and add rows.
