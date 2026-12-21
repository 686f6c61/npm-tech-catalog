# Browser demo

Use Node.js 26 and run `npm ci && npm run build && npm start` in this directory. Open http://localhost:8080 to see the catalog, browse categories and try typo-tolerant search (for example `recat` or `phyton`). Exact matches come first.

The build generates a static site in `dist/` from the exact published @sparring/tech-catalog version recorded in the lockfile. Only generated static files go into the production Nginx image. If no public `GLITCHTIP_DSN` is set at build time, the site does not load an error-reporting SDK.
