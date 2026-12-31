# Build your own training pack

The drill engine behind this site isn't tied to its topic. Everything topic-specific lives in a **pack**: the site
title, the colors, the course catalog, the courses, the art and the credits. The site ships two packs:

- **math**, the default (this site's courses) \u2014 **AvioWeave Public School is a working codename, not yet
  confirmed by Lewis Moten**
- **starter**, a tiny complete example. Open it with `?pack=starter` in the address, for example
  `https://avioweave.github.io/public-school/?pack=starter`.

This guide is copied from [AvioWeave Ground School](https://github.com/avioweave/ground-school)'s own
`docs/BUILD-YOUR-OWN.md` by way of [AvioWeave Boating School](https://github.com/avioweave/boating-school) and
[AvioWeave Driving School](https://github.com/avioweave/driving-school),
lightly adapted for this repo's pack ids. The engine code is a temporary duplicate across these repos (see this
repo's README, "Files duplicated from the other AvioWeave schools") until it becomes a shared dependency;
this guide applies to any of them today.

This guide shows you how to make your own pack: a different subject, the same drills, breaks, progress tracking
and Progress view. You don't need a build step or a server. It's plain files, and any static web host works.

## 1. Copy the starter pack

```sh
git clone https://github.com/avioweave/public-school.git
cd public-school
cp -r templates/starter-pack packs/knots          # "knots" is your pack id: lowercase letters, digits, dashes
```

Then list it in `packs/index.json`:

```json
{
  "default": "math",
  "packs": {
    "math": "packs/math/pack.json",
    "starter": "templates/starter-pack/pack.json",
    "knots": "packs/knots/pack.json"
  }
}
```

Serve the folder (`python3 -m http.server 8000`) and open `http://localhost:8000/?pack=knots`. To make your pack
the one that opens without `?pack=`, change `"default"`.

## 2. Edit `pack.json`

| Field | What it is |
|---|---|
| `id` | the pack id, the same as its key in `packs/index.json` |
| `title` | the site name in the header, the page title and the footer |
| `brand` | `{ "name", "product" }`: the logo text; `product` is drawn in the accent color |
| `tagline` | one sentence under the title on the landing page |
| `description` | one sentence for search results and link previews |
| `palette` | CSS colors: `--bg`, `--panel`, `--panel-2`, `--line`, `--accent`, `--accent-ink` for the course pages, `--l-bg`, `--l-card`, `--l-line`, `--l-accent` for the landing and catalog pages |
| `catalog` | path to the catalog file (below) |
| `courses` | path to the course registry module (below) |
| `art` | folder holding `640/<id>.webp` and `1280/<id>.webp` card art |
| `voices` | optional: a folder of recorded voice clips with a `manifest.json` (only audio courses need it) |
| `storage` | `{ "id", "format" }`: where progress is kept in the browser, and the name in exported progress files. Pick new names; never change them after people start using your pack, or they lose their progress |
| `about` | a few plain paragraphs for the **How it works** page |
| `credits` | `[{ "what", "who", "license", "url" }]`: who made the art, sounds and data |

Every path is relative to `pack.json` itself.

## 3. Edit the catalog

`catalog.json` is what the landing page, the catalog pages and the Progress view show:

- `statuses`: the labels for each status. Keep the five keys.
- `sections`: at least one section with id `curriculum`. Its courses are the landing-page cards, in teaching order.
- `groups`: display groups for the catalog page (`slug`, `title`, `order`, `line`, `art`).
- `courses`: one entry per course or course idea: `id`, `title`, `section`, `status` (`building`, `planned`,
  `considering` or `bonus`), `group`, `summary` (one line), `cover` (what it teaches), `related`, `sources`, `art`
  (true when both art files exist) and, optionally, `requires` (course ids that should be practiced first).
- `paths`: learning paths on the Progress view: `[{ "id", "title", "line", "courses": [ids] }]`. Courses that
  aren't released yet show as coming soon and don't count against the path's percentage.

**Never type `released`.** A course turns Released by itself when its id is in the course registry.

## 4. Write courses

`courses/index.js` is the registry. It exports `COURSES`, in teaching order:

```js
import knots from './knots/index.js';
export const COURSES = [knots];
export const DEV_COURSES = [];   // shown only with ?dev in the address
```

A course is one module with data plus a few functions: items (one thing to learn each), levels that make prompts,
an intro card per item, and a `renderScene` that draws a picture. The starter course
(`courses/colors/index.js`) is about 150 lines and uses only the two core answer modes:

- `key`: one key press answers (press R for red)
- `choose`: press 1-4 or click an option

The full reference is [docs/COURSE-API.md](COURSE-API.md): prompts, all five answer modes, on-screen tools, scenes,
intro cards and the test hooks. In short:

- `ctx.pick(pool)` gives the item the scheduler wants next. Always use it.
- `ctx.rng()` is the only randomness you use, so `?seed=N` repeats a drill.
- Each prompt carries a `solution` its own `check()` accepts.
- No question may contain its answer. The item's name shows only after the answer.
- **Never rename an item id after release.** Progress is saved under `<course id>:<item id>`.

What the engine does for you: teach-before-test intro cards, spaced repetition (boxes 1-5), untimed questions,
"?" to reveal, rounds with a break card, "All caught up" when nothing is due, the completion stages (Not started,
Learning, Learned, Practiced, Mastered), the Progress view and paths, and export/import of progress.

## 5. Art

- Each card picture is **2:1 WebP** in two sizes: `art/640/<id>.webp` (640x320) and `art/1280/<id>.webp`
  (1280x640). The file name is the course id.
- Keep it decorative: the card already shows the title, so pictures get empty alt text.
- No brand names, logos or real registration numbers. Short real words are fine.
- Keep the total small: WebP quality around 80 for the 1280 px size.
- No art yet? Leave `"art": false`; the card gets a neutral placeholder.

## 6. Run the tests

You need Node.js 20 or newer. Browser tests also need Playwright with Chromium.

```sh
npm test                                         # unit tests: every pack manifest, every course contract
python3 -m http.server 8000 &                    # serve the site (note its process id, stop it with kill <pid>)
node test/pack-browser.mjs http://127.0.0.1:8000/ /tmp/shots    # boots ?pack=starter and plays a round
scripts/suites.sh http://127.0.0.1:8000/ /tmp/suites            # every browser suite
```

`test/pack.test.mjs` checks your pack automatically once it's listed in `packs/index.json`: a valid manifest,
existing paths, its own progress storage. Copy `test/pack-browser.mjs` and change `?pack=starter` to your id for a
browser test of your own pack.

The course screens must fit 1280x700 and 1440x760 without scrolling and work at phone width (390 px);
`test/fit-browser.mjs` and `test/phone-browser.mjs` check that.

## 7. Writing courses with a local AI agent

An AI coding agent running on your own computer can draft a course quickly. To keep the quality up:

1. Give it `docs/COURSE-API.md`, the starter course as an example, and this rules list:
   - teach before test: every item has an intro card
   - untimed by default; nothing is scored without a key press; "?" reveals and counts as learning
   - one-key answers where they fit (`key`, `choose`)
   - no question contains its answer
   - every prompt accepts its own `solution`; all randomness through `ctx.rng`
   - fits 1280x700 and 1440x760 without scrolling, works at 390 px wide
   - plain language, your own words and drawings, no brand names
2. **Review every fact yourself** against a primary source (the official handbook, the regulation, the standard).
   Agents write facts from memory and get some wrong. Name the source in the course's `sources`.
3. **Keep the gates.** Run `npm test` and the browser suites before you publish. Don't loosen a test to make a
   course pass.

## 8. Licensing

- The engine code is **MIT** licensed (see `LICENSE`). You may copy, change and publish it, also commercially, as long
  as the license notice stays.
- **Your content is yours, and so is the responsibility for it.** You're responsible for the facts in your courses
  and for having the rights to every text, picture and sound you add.
- **Credit what you use**: list art, sounds, voices and data in `credits` in `pack.json`, with their licenses.
- Don't assume another pack's art, voices or text come with the code. Check that pack's `credits` and ask the
  author before reusing them.
- A study aid isn't an official training source. Say so if your subject has official training.
