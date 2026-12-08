# CLAUDE.md

## Project overview
Custom JavaScript for a Webflow page, published to npm as `@aw-webflow/2026-product-updates` and consumed via the jsDelivr CDN.

## Code style
All code in `script.js` must use `var` and ES5 syntax for browser compatibility (no let/const, arrow functions, or template literals).

## Deployment
1. Push to GitHub
2. Bump version in `package.json`, then `npm publish --access public`
3. jsDelivr serves it at `https://cdn.jsdelivr.net/npm/@aw-webflow/2026-product-updates@<version>/script.min.js`
