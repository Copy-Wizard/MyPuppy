# MyPuppy website

trymypuppy.com: the sales page, 12 puppy training guides and the MyPuppy app.

## How it runs

| Part | Where |
|---|---|
| Hosting | Cloudflare Workers (worker `mypuppy`, `worker.js` in front of the static files). Every push to `main` on GitHub deploys automatically. |
| Accounts and saved progress | Supabase project `uirjizztbzorkxychwfb` |
| Checkout | Gumroad, product `mypuppy` ($29). Gumroad's ping calls the `gumroad-ping` function, which unlocks the buyer's account. |
| Sign-in emails | Supabase Auth, sent through Resend from no-reply@trymypuppy.com |
| Visit tracking | `assets/track.js` writes page views and button clicks to the `site_events` table |
| Keep-alive | `.github/workflows/keep-database-awake.yml` pings the database every 2 days so the free plan never pauses it |

## Files

| File | What it is |
|---|---|
| `index.html` | Sales page (also holds the Organization, WebSite and WebApplication schema) |
| `worker.js` | Runs before the static files: 301-redirects www to trymypuppy.com and makes slash redirects permanent |
| `favicon.ico`, `assets/icon-512.png`, `assets/apple-touch-icon.png` | Icons, rendered from `assets/icon.svg` |
| `llms.txt` | Plain-text map of the site for AI assistants |
| `tools/about.html` | Source for /about/ (built by `build_guides.py`); guide bylines link to it |
| `tools/make_og_images.js` | Makes the social card images in `assets/og/` |
| `<guide>/index.html` | Guide pages, built from `tools/guides/*.html` by `tools/build_guides.py` |
| `app/` | The app: `app.js` (screens, rounds, accounts), `content.js` (gremlins, skills, quotes, help steps), `app.css` |
| `assets/art.js` | Every character and the puppy's room, drawn in code. Used by the app and the sales page |
| `config.js` | Supabase address and public key, Gumroad link |
| `_headers` | Security headers |
| `supabase/` | Database tables, rules and the payment function |
| `tools/` | Build scripts, tests and keyword files (not published) |

## Changing things

- A guide: edit `tools/guides/<name>.html`, then run `python3 tools/build_guides.py`, `python3 tools/check_links.py` and `python3 tools/check_keywords.py`.
- The app: edit the files in `app/`, then run `node tools/test.mjs`. There is no build step. Words and quotes are all in `app/content.js`.
- Refunds: Gumroad's ping fires on sales only. After a refund, set `unlocked` to false on the buyer's row in the `profiles` table.
