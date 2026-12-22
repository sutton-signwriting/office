# Sutton SignWriting Office

The public Office at [office.signwriting.org](https://office.signwriting.org/) is a static SvelteKit site. The homepage, contact links and country directory work with JavaScript disabled. A small script adds search and supports links such as `/?country=BR#places`.

## Build and preview

Use Node.js 22.22 or later, npm and Python 3. From a clean checkout, run

```sh
npm ci
npx playwright install chromium
npm run check
npm run build
npm test
```

Use `npm run dev` for live editing. Run `npm run preview` for a local preview on port 7044 when that port is free. A persistent preview serving `build/` picks up changes after `npm run build`. Playwright tests the built site separately on loopback port 4173.

## Content

- Edit the homepage in `src/routes/+page.svelte` and institutional invitations in `src/content/partners.md`.
- Keep topic links in `src/lib/contacts.json` aligned with confirmed email aliases. Check inline email links when changing an address. Browser tests verify the links only.
- The country directory in `src/lib/countries.json` lists associations from the Sutton SignWriting world data snapshot of 4 September 2026. The build uses English region names. Each key is a two-letter country code. The directory is incomplete and welcomes corrections.
- The SIGN and WRITING drawings use Steve Slevinski’s American Sign Language spellings from 19 December 2026, rendered with Sutton SignWriting Line and Fill as on [Steve’s site](https://steveslevinski.me/). The drawings are self-contained SVGs.

## Publishing

The GitHub Actions workflow checks pull requests and pushes to `rewrite` and `main`. Only a successful push to `main` publishes the tested `build/` directory to GitHub Pages. The custom domain and HTTPS are configured in the Pages settings of `sutton-signwriting/office`.
