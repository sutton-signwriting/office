# Sutton SignWriting Office

This independent specification candidate serves the welcome, three steward profiles, four invitations to collaborate eight public contact topics and Around SignWriting. Missing paths serve a static 404 with links home and to Contact.

## Start

Use Node.js 22 and npm. Run these commands in the worktree root in each shell to keep caches and temporary output local.

```sh
mkdir -p .scratch/tmp
export TMPDIR="$PWD/.scratch/tmp" npm_config_cache="$PWD/.scratch/npm"
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.scratch/browsers"
```

Install the locked dependencies and Chromium once, then start local development.

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

## Review

Run the checks and build the static site. After installation the build uses only local files.

```sh
npm run check
npm run build
npm run preview
```

Open http://127.0.0.1:7045/. For simultaneous trusted LAN review, start the preview with your trusted interface address, for example `OFFICE_LAN_IP=192.168.0.87 npm run preview`. Only use a trusted network. Leave existing previews alone if the port is occupied.

Rebuild with `npm run build` and reload. The preview reads directly from `build/`. To verify the served homepage from another shell, run `curl -fsS http://127.0.0.1:7045/ | cmp - build/index.html`. Repeat with the LAN address.

## Test

Run `npm test` for the full suite or `npm test -- tests/office.spec.ts` for the Office journey. Playwright serves a fresh static build from `work/test-build/` on reserved loopback port 17045. It checks desktop and phone with scripting disabled and enables scripting separately for axe and retired URL checks. No mail is sent.

## Opening artwork

The circular S and the SIGN and WRITING drawings come unchanged from the approved
[rewrite at f68d532](https://github.com/sutton-signwriting/office/tree/f68d532/static).
Steve Slevinski supplied the December 19, 2026 American Sign Language spellings.
The drawings use Sutton SignWriting Line and Fill outlines as on
[Steve’s site](https://steveslevinski.me/). The SVG paths retain the individual
symbol positions and white fills. Both drawings scale together from their
original 45 × 69 and 34 × 63 view boxes.

To reproduce the local assets from the approved commit, run

```sh
for asset in favicon sign writing; do
  git show "f68d532:static/$asset.svg" > "static/$asset.svg"
done
```

The build bundles Public Sans and Source Serif 4 from Fontsource.
Their licenses are in `static/licenses/`.
