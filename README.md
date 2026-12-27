# Click Nail Supply

Static website: plain HTML, CSS and JavaScript, no build step.

```bash
python3 -m http.server 4173
```

Open http://localhost:4173/. Add `?welcome` to replay the welcome page, which otherwise shows once per browser.

- `index.html` home, `shop.html` categories and search, `info.html` help pages
- `js/categories.js`, `js/products.js`, `js/shades.js` data read from the previous site
- `js/site.js` menu, cart and product cards shared by every page
