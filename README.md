# Golden Guild Link Hub · BACKUP

This page is the **backup mirror** of the Executive Office Suite's Ecosystem Command Link Hub (https://executive.goldenguildusa.com/), which is the PRIMARY hub. Categories and link order match the Executive Suite 1:1, grouped by the Golden Guild Holdings subsidiary hierarchy.

Live: https://links.goldenguildusa.com/

A touch-first, tablet-first page with one button for every Golden Guild project link, grouped by category. It has a sticky category filter bar and a search box.

**All links live in one file: [`data/links.json`](data/links.json).** The page reads it on load, so you never need to edit the HTML.

## Add a link

Add one object to the `links` array in `data/links.json`:

```json
{ "id": "my-link", "title": "My link", "url": "https://example.com/", "category": "sites",
  "note": "One short line", "status": "Live", "added": "2026-12-10" }
```

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Unique, lowercase, dashes |
| `title` | yes | Short button label |
| `url` | yes | Full `https://` URL, or a path inside this site (e.g. `previews/gallery.html?set=master`). Use `""` for a "Coming soon" placeholder, which shows as a non-tappable tile. |
| `category` | yes | A category `id` from the `categories` array |
| `note` | no | One-line description under the label |
| `status` | no | Badge: `LIVE`, `SSO`, `PUBLIC`, `DOC`, or `""` for none |
| `icon` | no | Emoji override; defaults to the category icon |
| `added` | yes | Date added, `YYYY-MM-DD` |

Or use the helper script:

```bash
scripts/add-link.sh my-link "My link" https://example.com/ sites "One short line" "Live"
```

## Move a link to another category

Change its `category` field to the other category's `id`. That's the only change needed.

## Add, rename or reorder a category

- **Add:** add `{ "id": "new-cat", "title": "New category", "icon": "⭐", "order": 9 }` to `categories`.
- **Rename:** change the `title` (and `icon` if you like). Keep the `id` the same so existing links stay attached. If you change an `id`, update every link that uses it.
- **Reorder:** change `order` (lowest shows first).
- **Remove:** move its links to another category first. Empty categories are hidden automatically.

## Preview images

Golden Guild's own preview PNGs live in `previews/`. `previews/gallery.html?set=master` and `?set=icons` show them as touch-friendly galleries. Add a new set by editing the `SETS` object in that file.

## Rules for this page

- Never add URLs that contain tokens or credentials.
- Don't copy third-party copyrighted images (for example Olympic or IOC pictograms). Link to their source pages instead.
- Keep copy free of banned words.

## Publish

Hosted on the owned domain https://links.goldenguildusa.com/ as the `gg-links-backup` Cloudflare Worker (static assets, workers.dev disabled, noindex). Commit on `main` and push `main` so git stays in sync as a code backup. GitHub Pages is turned off: Golden Guild names are never hosted on a free `github.io` subdomain.
