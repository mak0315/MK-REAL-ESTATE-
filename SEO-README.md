# MK Real Estate — SEO implementation notes

This project is the independent SEO identity for **MK Real Estate**. SA Real Estate is a separate, established site and is not modified here except for one contextual sister-brand link on its About Us page.

## Canonical domain

All canonical URLs, Open Graph URLs, sitemap entries and internal links use:

`https://mkrealestate.vercel.app`

If a custom domain is connected later, update `js/data.js` (`SITE.url`), every `<link rel="canonical">`, `og:url`, `sitemap.xml`, `robots.txt` and `llms.txt` in the same change.

## URL map (301 redirects in `vercel.json`)

| Old URL | New canonical URL |
| --- | --- |
| `/index.html` | `/` |
| `/properties.html` | `/properties/` |
| `/about.html` | `/about/` |
| `/contact.html` | `/contact/` |
| `/founders.html` | `/team/` |
| `/property-dealer-havelian/` | `/locations/havelian/` |
| `/real-estate-sultanpur/` | `/locations/sultanpur/` |
| `/property-dealer-abbottabad/` | `/locations/abbottabad/` |
| `/real-estate-hazara/` | `/locations/hazara/` |
| `/real-estate-haripur/` | `/locations/haripur/` |
| `/real-estate-mansehra/` | `/locations/mansehra/` |

Property detail pages keep their `/properties/<slug>.html` URLs so existing links and the Decap CMS workflow are unaffected.

## What is in place

- Unique `<title>` and meta description, canonical URL, Open Graph and Twitter tags on every public page.
- Static, crawlable HTML for home, properties, about, contact, team and all six location guides — header, footer, body copy and FAQ answers are present in the HTML, not injected by JavaScript.
- Original, location-specific copy on each location page (market context, areas, buying checklist, selling advice, FAQs). No city-name-swapped duplicate paragraphs.
- Structured data in `<head>`: `RealEstateAgent`, `WebSite` with `SearchAction`, `WebPage`, `BreadcrumbList` and `FAQPage` on location pages. `js/main.js` only injects fallback schema when a page ships none, so `@id` values are not duplicated.
- `sitemap.xml` lists only canonical, indexable URLs. `404.html`, the test suite and sample demonstration listings are excluded.
- `robots.txt` allows all public pages and disallows only `/admin/`, `/api/` and `/test-pricing.html`. `test-pricing.html` also carries `noindex,nofollow`.
- An SVG favicon/logo at `/logo.svg` replaces the previously missing `logo.png` reference in structured data.
- Descriptive `alt` text, `loading="lazy"` on below-the-fold images, responsive CSS and absolute in-page navigation links.
- One contextual sister-brand link on MK's About Us page pointing to SA Real Estate, and one contextual sister-brand link on SA's About Us page pointing to MK Real Estate. There are no sitewide reciprocal footer links.

## Google Search Console — remaining manual step

A verification token must come from your own Google account, so it cannot be generated here.

1. Open <https://search.google.com/search-console> and add `https://mkrealestate.vercel.app/` as a **Domain** property (DNS TXT record) or a **URL-prefix** property (HTML file / meta tag).
2. If you choose the HTML-file method, upload the exact `google....html` file Google gives you to the repository root and commit it. Do **not** place a guessed or placeholder token.
3. Confirm `https://mkrealestate.vercel.app/robots.txt` and `https://mkrealestate.vercel.app/sitemap.xml` are reachable.
4. In GSC, open **Sitemaps**, submit `sitemap.xml`, and use **URL Inspection → Request indexing** on the home, properties, about and three priority location pages.
5. Add SA Real Estate as a separate GSC property. Keep the two properties separate — do not merge them or duplicate content between them.

## Before launching / after deployment

- Every entry in `data/properties.json` is marked `sample: true` and is demonstration-only. Replace with verified listings before treating those detail pages as real inventory; sample listing URLs are intentionally not in the sitemap.
- Check that the 301 redirects work in the deployed environment (`/about.html` → `/about/`, etc.) and that no old URL returns `200` alongside its new canonical page.
- Check GSC **Coverage/Indexing** after a few days for accidental `noindex` or blocked pages, and use **URL Inspection** on one location page to confirm the static FAQ text is rendered.
- If a real street address becomes available, add `PostalAddress.streetAddress` and `GeoCoordinates` to the `RealEstateAgent` schema in `js/data.js` / the static JSON-LD blocks.
