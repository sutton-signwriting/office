# Sutton SignWriting Office

This independent specification candidate serves the welcome, three steward profiles, four invitations to collaborate, eight public contact topics, the international directory and Around SignWriting. Missing paths serve a static 404 with links home and to Contact.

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

Run `npm test` for the full suite or `npm test -- tests/office.spec.ts` for the Office journey. Playwright serves a fresh static build from `work/test-build/` on reserved loopback port 17045. It checks desktop and phone with scripting disabled and enables scripting separately for country selection, search, axe and retired URL checks. No mail is sent.

## Candidate checks and Pages

Pull requests and pushes to `spec-rewrite` and `main` run a locked install,
`npm run check` and `npm test` on Node.js 22 with Chromium. The test command
builds once before running all Playwright, axe, data and publication checks.
When adding public files, review the inventory in `tests/publication.spec.ts`.
The checks inspect local output without probing external sites or mailboxes.

| Event | Checks | Pages upload and deployment |
| --- | --- | --- |
| Pull request, including one targeting main | Run | Skip |
| Push to spec-rewrite | Run | Skip |
| Push to main with failed checks | Fail | Skip |
| Push to main with passing checks | Pass | Upload `work/test-build/`, then deploy if upload succeeds |

Only the serialized deployment job has write permissions. It uses the
`github-pages` environment and the artifact from the same run. Validate the
workflow locally with `actionlint .github/workflows/pages.yml`.

## International directory

[The directory script](static/directory.js) reads the prerendered names and codes.
Select a country to share a link such as `/?country=IN#places`. Search terms
stay in the page. When refreshing the data, check the reviewed alternatives
against the new display names with `npm test -- tests/countries.spec.ts`.

The build validates and imports the checked-in [world snapshot](data/world/) when it prerenders the homepage. No other checkout is needed.

### Source and local review

The Sutton SignWriting project’s September 4, 2026 world snapshot comes from
`data/ref/world/` in the `sutton-signwriting` repository at commit
`edc89819dd12b6065be121b3925c62aeb138fa54`. The Office keeps the two original
JSON files and a dated credit in [data/world](data/world/).

On December 22, 2026 the initial import checked both files against that revision.
Excluding World (`WO`), the source contains 102 countries, 134 signed associations
and 131 distinct associated English language names. These checks belong to this
revision. They do not measure participation or imply complete coverage.

[The importer](src/lib/server/world.ts) validates the local files during
prerendering. It reads only `language_signed` for associations, checks each
identifier against a signed language and keeps the country code and language ID.
Spoken suggestions and unassociated languages stay in the source. No associations
are inferred. Public records use fixed short English region names where the
source uses longer or historical names. Both countries and languages sort by
their displayed names in English.

ADR [0004](docs/adr/0004-international-directory.md) and ticket 07 govern the initial
presentation. World remains in the source. International Sign (`ils`) has its
own entry. The source links it to Italy (`IT`), but that association awaits
confirmation. Italy therefore displays only Italian Sign Language (`ise`).
The country list has 133 public associations.

### Reproduce the import

With dependencies installed, run `npm run build` to recreate the static page
from local data. Run `npm test -- tests/world.spec.ts tests/international.spec.ts`
to exercise the importer and the no-script page.

To verify the original files independently, set `SUTTON_REPO` to a local
checkout containing the source commit. From the Office repository root run

```sh
set -e
revision=edc89819dd12b6065be121b3925c62aeb138fa54
mkdir -p .scratch/world
for file in countries.json languages.json; do
  git -C "$SUTTON_REPO" show "$revision:data/ref/world/$file" > ".scratch/world/$file"
  cmp ".scratch/world/$file" "data/world/$file"
done
sha256sum data/world/*.json
```

### Corrections and refreshes

1. Review suggestions received through the translations contact with Steve and
   relevant contributors. Record the date, affected identifiers, evidence,
   decision and any pending questions here. Keep correspondence private.
2. Apply accepted presentation changes in `presentDirectory` or `regionNames`
   and test the affected records. Keep the original files intact.
3. For a new snapshot, extract both files as above using the proposed revision
   and replace `cmp` with a diff for review. Check added, removed and renamed
   records and changed associations by ID. Reconcile each local decision,
   including Italy, with the new evidence. Record which decisions carry
   forward and which the new source resolves.
4. After review, copy both files from `.scratch/world/` into `data/world/`.
   Update `source.json`, this history and the revision in the example.
   Check for duplicate keys before any reformatting. The importer requires the
   original two-space JSON format with LF endings and a final newline.
5. Verify the new totals and `sha256sum data/world/*.json` against the reviewed
   files. Update the importer’s expected counts and digests and the tests in
   the same change. Run `npm run check`, `npm run build` and `npm test`.
   Inspect the open directory and the correction link on the local preview.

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

## Complete page review, December 22, 2026

The local static build at http://127.0.0.1:7045/ served the English edition.
The mission, profiles, invitations and contacts have separate source files in
`src/lib`. Page copy, labels and metadata are in `src/lib/english.ts`.
The directory script keeps its live messages together in `static/directory.js`.
The language and direction of the document are set in `src/app.html`.

- Playwright checked 320, 375, 768, 1024 and 1440 CSS pixels. The directory
  opened and closed without scripts. With scripts, axe reported no violations
  in either state at those widths with reduced motion. A test-only RTL page
  with a longer navigation label and 200% text kept the sign pair in order
  and reflowed without horizontal scrolling.
- On 7045, scripted Tab presses in headed Chrome with Orca produced speech
  logs from the skip link through Sutton-SignWriting.io, including all eight
  addresses. Orca reported the collapsed and expanded states, one country
  after selection, two for ASL and the spelling prompt for ASLZ. Clear
  returned focus to search. Browser zoom from 100% to 400% on a 1280-pixel
  window reached 320 CSS pixels with no horizontal overflow.
- Visual review covered the three columns, artwork and Letter PDF. Teal on
  ivory measures 6.37 to 1, navy on ivory 12.48 to 1 and gold on the lightest
  opening background 5.88 to 1. The Clear button now has a teal focus ring.
- A fresh Chromium context transferred 122,614 bytes across eight local
  responses, including 78,214 bytes for the two fonts, below 500,000 bytes.
  This sums DevTools Network.loadingFinished encodedDataLength. Selection
  and search made no further requests. No tracking calls, cookies, local or
  session storage entries, IndexedDB databases, caches or service workers
  were observed.
- The default Letter PDF used two pages with all eight addresses on the
  second page and printed web destinations. Open the directory before
  printing to include the entries on screen. The full list produced six
  pages and the India selection produced two. Controls were omitted.

These checks do not establish WCAG conformance. Physical phone testing and
a human keyboard and screen-reader walkthrough remain open. Check touch
targets, address selection, focus visibility at high zoom and spoken feedback
during rapid searches on a trusted device. The Orca check used speech logs.

The existing server on 7045 returned an empty 404 at `/missing/page`.
Opening `/404.html` directly there produced a PDF with both recovery URLs.
The fresh test server on 17045 served the custom page at the nested path.
