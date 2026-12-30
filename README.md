# Space site

## Run locally
    npm install
    npm run dev

## Publish
1. Push these files (including `.github`) to the `main` branch of a GitHub repo.
2. In the repo: Settings > Pages > Source: **GitHub Actions**.
3. Every push to `main` rebuilds and deploys. If the first run started before step 2, re-run it.

## Edit content
**data/planets.csv** (one row per planet and page)
- `slug`: page address (a-z, 0-9, hyphens)
- `name`, `title`, `description`: text shown
- `color`: hex color; `size`: pixels
- `x`, `y`: position from -100 to 100, with 0,0 at the center
- `ring`: `yes` or `no`

**data/content.csv** (one row per section)
- `planet`: a slug from planets.csv
- `heading`, `body`, `link`, `linkLabel`: link fields are optional

Wrap any value containing a comma in double quotes.
