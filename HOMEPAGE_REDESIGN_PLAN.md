# Homepage redesign: plan

**Status:** Phase 1 built (uncommitted), phases 2–5 not started
**Last updated:** 2026-12-10
**Scope:** `www.trendbag.in` home (`/`) in `clients/portfolio-app`, plus the new public Atlas (our ontology) and
theme pages. The brand pitch moves fully to `/brands` (already built). No app changes.

---

## 1. Positioning decision

- **Home (`/`) = creative space** for people who get dressed and post about it. Looks, Theme of the
  week, aesthetics, style DNA. Shopping is a quiet layer ("shop this look"), never the headline.
- **`/brands` = UGC marketplace** pitch ("Creator videos that sell, run from your Shopify").
  Reached from a "For brands" link in the nav. Already exists as a kit page; it stays as is.
- **`/creators`** stays the paid-briefs pitch for creators.
- One sentence ties them together: **creators make what sells.**

## 2. What Lekondo does (research, 2026-12-10)

Read from lekondo.com (home, lookbook, pricing, guidelines, privacy, terms, ontology indexes, five
aesthetic pages, three brand pages, three theme pages), a16z Speedrun and Product Hunt.

| Area | Lekondo |
| --- | --- |
| Home | Image grid, one coined term as the hero, a mission line, app-store badges. Almost no copy. Nav: Theme, Ontology (Aesthetics, Brands), Download |
| Ontology: aesthetics | 47 entries, A–Z index, an essay on how they name aesthetics, and a public submission process. Each entry has the same fields: Definition, Visual Grammar (Silhouette, Materials, Construction, Colors, Footwear), Body Logic, Exemplars (dated), Timeline, References, a gallery of about 12 user outfits. No links between entries |
| Ontology: brands | About 3,800 brands, A–Z, 85 index pages. Each page has a rating and user reviews, Description, History, Family (lines and collabs) and an outfit gallery. No buy links |
| Theme of the week | Weekly, 14 issues so far. Each issue has a name, three taglines, a 3-colour palette with hex codes, an "aesthetic composition" of 4 ontology tags, a brief, entries, finalists, votes, a winner and a prize (their hoodie). Entries are matched to the theme from the photo only |
| Outfit model | Daily OOTD calendar, items detected into a closet, aesthetic mix as percentages ("47% Harajuku…"), clickable colours, public or private, ranked by "aura" |
| SEO | Every page in 21 locales. About 66k URLs in the sitemap; most are brand × locale pages |
| Commerce | None. Free. Brands are reviewed, not sold |
| Voice | Academic and editorial ("vestimentary semiotics"), very little copy, lots of photos |

**What to learn from them:**
1. The ontology works as SEO and as a brand at the same time. Public, citable pages about aesthetics
   bring in search traffic and make the product look like an authority.
2. A fixed card per entry, filled with real user photos, turns the community's posts into reference
   content.
3. Theme pages are public, have their own URLs, and keep the archive (palette, results table,
   winner).
4. The home page shows photos and says very little.

**What we don't copy:** their layout, copy, coined terms, aesthetic names they made up (Ridgewick,
Hampden, Minetta…), the "aura" name, or their essay. We already run Theme of the week and our
ontology is our own text (`ml/ontology/ontology.yaml`).

## 3. Where we're ahead

- **Our ontology is bigger and Indian.** `ml/ontology/ontology.yaml` has 11 facets (garment, drape,
  fabric, textile, craft, motif, accessory, colour, occasion, region, aesthetic), 100 aesthetics,
  a hierarchy, `related` edges, `signals` that link aesthetics to garments and crafts, and GI flags.
  Lekondo has 2 flat lists with no links and nothing Indian (no saree, chikankari, Kanjeevaram,
  Nawabi or Bengali). Nobody owns "the Indian fashion ontology" on the web yet.
- **We close the loop.** Look → garments → products from real brands → creator earns. Lekondo stops
  at the diary.
- **We already have the content.** Public aesthetic API (`/api/discovery/aesthetics/:slug`, `/content`,
  `/products`), Theme of the week (`/api/content/themes/*`), style DNA, colour season, and looks with
  garment decomposition.

## 4. New site structure

```
/                         home (creative space)
/theme                    current Theme of the week
/theme/:slug              each past issue
/atlas                    index across facets
/atlas/aesthetics         A–Z, 100 entries
/atlas/aesthetics/:slug
/atlas/crafts/:slug       chikankari, ajrakh, ikat…      (phase 4)
/atlas/textiles/:slug     Kanjeevaram, Banarasi…         (phase 4)
/atlas/garments/:slug     saree, sharara-set…            (phase 4)
/brands, /creators, /platform/*, /find-creators    unchanged
```

Nav: **Theme · Atlas · Looks · For brands · For creators**, CTA **Get the app**. Remove the persona picker
(`hooks/persona.js`, `views/Persona`); "For brands" and "For creators" replace it.

## 5. Home, section by section

1. **Hero: a wall of real looks.** A grid of public looks, each labelled with its aesthetic chip.
   One line of copy, e.g. "India's style, catalogued by the people who wear it." (draft; test
   others). App-store buttons. No product grid.
2. **This week's theme.** Name, palette swatches, the aesthetics it draws on, the top entries so far,
   a countdown to voting, and "Enter from the app". Links to `/theme`.
3. **The Atlas, previewed.** About 12 aesthetic cards (Indian ones first: Nawabi, Old Money Desi,
   Handloom Minimal, Desi Streetwear…), each with its user-photo cover. A row of craft and textile
   chips (chikankari, ajrakh, Kanjeevaram). Links to `/atlas` (until phase 3, cards link to the app's aesthetic pages).
4. **Your style, read.** What the app does with one look: garments found, aesthetic mix, colour
   palette, colour season, then "pairs with your wardrobe". A single annotated look, not a feature
   list. This replaces today's Wardrobe, Trip and Aesthetics sections.
5. **Shop the look (quiet).** One look with its tagged products. "Every piece links to the brand.
   Creators earn when you buy." One line, not a section of features.
6. **Theme archive strip.** Past winners with their palettes.
7. **Footer band.** "For brands →" and "For creators →", then the legal links.

Kept from today: Lookbook ring (reused in section 1 or 6), Marquee, the Studio Editorial design
system (`DESIGN.md`). Removed from home: Persona, Wardrobe, Trip, the Brand/Creator views (their
content already lives on `/brands` and `/creators`), Thesis, AboutUs (move to `/about`).

## 6. Atlas pages (the SEO engine)

Our own card per aesthetic, from the YAML fields we already have plus a few more:

| Field | Source |
| --- | --- |
| Name, aliases | `ontology.yaml` |
| Definition, context | `ontology.yaml` (already written; needs an editor pass) |
| What it's made of | `signals`, rendered as linked garment, craft, textile and colour chips |
| Regions | `region` edges (Indian entries) |
| Related aesthetics | `related` edges, linked |
| Looks | public looks tagged with it (`/api/discovery/aesthetics/:slug/content`) |
| Shop it | products tagged with it (`/products`), quiet, below the looks |
| Brands that wear it | brands whose products carry the tag (phase 3) |

- **Built at deploy time.** `scripts/seo-build.js` already prerenders pages. Extend it to read
  `ontology.yaml` and a snapshot of looks and products, and write one static page per entry. No
  runtime API calls from the marketing site.
- **Text accuracy:** the YAML header says the Indian textile text needs review by someone who knows
  the field, and GI flags need checking against the registry. Do this before publishing.
- **Language:** English first. Hindi second (most searched). Don't copy their 21-locale approach
  until the English pages rank.

## 7. Data the site needs

The marketing site is static (Cloudflare assets). Today the theme and look APIs need a guest JWT
(`/api/discovery/themes/*` is `customer`-only).

- **Plan:** a build-time snapshot job: fetch the current theme, the last N issues, top public looks
  per aesthetic and their products, and write JSON into `public/data/`. Rebuild and deploy daily,
  and on theme rollover.
- **Only public looks, with the poster's consent.** Use the same visibility rules as the app. No
  faces of minors. Credit the handle on each look.
- **Built (phase 1):** `npm run snapshot` (`scripts/snapshot-home.js`) writes `public/data/home.json`:
  current theme (or null) with its top entries, and up to 12 public looks from
  `/api/wardrobe/public/ootd/top` + `/api/wardrobe/public/ootd/:contentPostId` (garments, aesthetic mix,
  palette), tagged products from `/api/discovery/content/:id/insights`, handles from
  `/api/user/profiles/:id`. Posters under 18 or without a birthday are skipped. API down = file kept.
- **Later, if daily is too stale:** a small cached `/api/public/site/*` read endpoint behind the
  gateway's `public: true` route.

## 8. Phases

| Phase | What | Size |
| --- | --- | --- |
| 1 | New home layout (sections 1–7) with the snapshot job; remove the persona picker; nav update | M |
| 2 | `/theme` and `/theme/:slug` pages from the snapshot | S |
| 3 | `/atlas` index and 100 aesthetic pages, prerendered, sitemap, internal links | M |
| 4 | Craft, textile and garment pages; brand pages | M |
| 5 | Hindi versions of the Atlas pages | M |

Each phase ships on its own. Phase 1 can use the 9 founder looks in `src/data/looks.js` if the
snapshot isn't ready.

## 9. Open decisions

1. Hero line: test 2–3 options. Keep copy short.
2. Is Theme of the week public enough on prod (memory says no themes exist until a super admin
   creates one)? Phase 2 needs at least 3 past issues to look alive.
3. ~~Ontology URL~~ Decided: **Atlas**, at `/atlas`, nav label "Atlas".
4. Who edits the Indian textile and craft text before it goes public?
5. Do we show prices on the home page at all? Recommend no; prices only on the look and aesthetic
   pages.
