# THE UNEXPECTED — 2027

A personalised New Year experience built as a static GitHub Pages site, with access-code verification handled by a Supabase Edge Function.

## Architecture

- `index.html`, `style.css`, and `script.js` are the public frontend.
- Supabase Edge Function `verify-newyear-access` verifies each name/code pair.
- Recipient names, salted SHA-256 code hashes, and private messages are stored in a table with RLS enabled and direct access revoked from `anon` and `authenticated`.
- The frontend contains only the Supabase project URL and publishable key. No access codes or server secret keys belong in this repository.

## Deploy

GitHub Actions deploys the repository root to GitHub Pages on every push to `main`. In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** if it is not already selected.

The Edge Function allows the production origin `https://devthapa169-dotcom.github.io` and local Live Server origins on port 5500.
