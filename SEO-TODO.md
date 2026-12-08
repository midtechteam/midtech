# SEO-TODO: manual and off-site tasks for madeby-mid.com

These steps can't be done in code. Do them roughly in this order. Use the exact name **MID Technology Private Limited** everywhere, with **MID Technologies** as the secondary name.

## 1. Facts the site still needs (code placeholders)

All of these live in [frontend/src/lib/seo.ts](frontend/src/lib/seo.ts). Once you fill one in, it shows up automatically in the footer, the contact page, the About "At a glance" list, the JSON-LD and llms-full.txt. Only add facts you can confirm.

- [ ] **Registered address** (`ADDRESS`): street, city, state, PIN. Once set, the Google Maps link on /contact appears. Also mention the city in the Careers meta description ([CareersPage.tsx](frontend/src/pages/CareersPage.tsx)). It was "Bengaluru" before, but nothing on the visible site confirmed that, so I changed it to "India" for now.
- [ ] **Public phone number** (`PHONE`), E.164 format, e.g. `+91-XXXXXXXXXX`.
- [ ] **Incorporation date** (`FOUNDING_DATE`), from the MCA master data.
- [ ] **CIN / GSTIN** (`CIN`), shown in the footer and the schema.
- [ ] **Real social profile URLs** (`SAME_AS`): LinkedIn company page, Instagram, X, Facebook, GitHub org, YouTube, Google Business Profile.
- [ ] Also set the same social URLs in **Admin > Settings**. The footer icons currently point to the bare `https://linkedin.com`, `https://github.com` and `https://twitter.com`, which are placeholders.
- [ ] **TripO app store listings**: once they're live, set `operatingSystem` to "Web, Android, iOS" and add the store URLs. Google only shows the SoftwareApplication rich result when it has `offers` (price, e.g. 0 / INR) or ratings, so add an accurate `offers` block.
- [ ] **Kumaran Elite Travels URL**: add the link in "Selected work" on /services ([ServicesPage.tsx](frontend/src/pages/ServicesPage.tsx)).
- [ ] **Leadership / founders**: if you want them in the About page and the schema (`founder`), send the names and roles.
- [ ] Review the wording of the 4-step "How does a project with MID Technology work?" section on /services.

## 2. CMS content fixes (Admin panel, no code)

- [ ] About > Story, paragraph 2 is cut off: it starts with "platforms that address real-world needs."
- [ ] Home > Showcase cards: the image alt texts don't match the cards anymore. The "Software & Web Development" card says "TripO flagship travel app…" and the "AI, Automation & Cloud" card says "Technology-Driven engineering…". Describe what each image shows.
- [ ] Home hero background image is a **1.56 MB PNG** (Supabase). It's the LCP element. Re-upload it as WebP/AVIF at about 1600 px wide and under 200 KB.
- [ ] **Rebuild after CMS edits.** Prerendered HTML (what Google, Bing and AI crawlers read first) is generated at deploy time. The browser always fetches the latest CMS content, but crawlers only see the new text after a redeploy. Option: add a Cloudflare deploy hook and call it from the admin "Save" action.

## 3. Cloudflare dashboard

- [ ] SSL/TLS > Edge Certificates: turn on **Always Use HTTPS**. The worker also 301s `http://` itself.
- [ ] `www.madeby-mid.com` doesn't resolve at the moment. Either leave it that way, or add a proxied DNS record for `www` and route it to this worker. The worker already 301s `www` to the apex.
- [ ] Speed > Optimization: make sure Brotli is on (it's on by default).
- [ ] After a few weeks on HTTPS with no issues, consider raising HSTS to `max-age=63072000; includeSubDomains; preload` and submitting to hstspreload.org. Only do this if every subdomain is HTTPS.

## 4. Search engines

- [ ] **Google Search Console**: add `https://madeby-mid.com` (Domain property, DNS TXT verification, or the HTML tag). If you use the meta tag, send me the code or paste it into the commented placeholder in [frontend/index.html](frontend/index.html).
- [ ] Submit `https://madeby-mid.com/sitemap.xml`.
- [ ] URL Inspection > **Request indexing** for `/`, `/about`, `/services`, `/products`, `/contact`.
- [ ] **Bing Webmaster Tools**: import from Google Search Console (fastest), or verify with the `msvalidate.01` tag. Submit the sitemap there too, which also covers ChatGPT search and Copilot.
- [ ] Test with the Rich Results Test and validator.schema.org (both pages below).
- [ ] After 2–4 weeks, check Search Console > Performance for the query "mid technology" and the page CTR.

## 5. Google Business Profile

- [ ] Create or claim **MID Technology Private Limited** at business.google.com. Category: "Software company" (secondary: "Website designer", "Mobile app developer").
- [ ] Use exactly the same name, address and phone as the site footer (NAP). Website: `https://madeby-mid.com/`.
- [ ] Verify it, add the logo, cover photo and services, then add the profile URL to `SAME_AS`.

## 6. Brand profiles (exact name, link to https://madeby-mid.com/)

- [ ] LinkedIn company page "MID Technology Private Limited". Put "Software & app development · Creator of TripO" in the tagline.
- [ ] Instagram, X, Facebook, YouTube, GitHub org, as relevant. Use the same logo and the same one-line description everywhere:
  > MID Technology Private Limited is an Indian technology company building digital products, websites and mobile apps, and the creator of the TripO travel platform.
- [ ] Add every profile URL to `SAME_AS` in `seo.ts` and to Admin > Settings.

## 7. Backlinks and citations

- [ ] **TripO** (tripoapp.in): add a footer line "TripO is a product of [MID Technology Private Limited](https://madeby-mid.com/)". TripO's schema should name MID Technology Private Limited as publisher.
- [ ] **Kumaran Elite Travels**: change the existing footer credit to descriptive anchor text, e.g. "Website by [MID Technology Private Limited](https://madeby-mid.com/)". Avoid "Click here" or a bare URL.
- [ ] Ask other client sites for the same credit link.
- [ ] Directory listings, with identical NAP: Clutch, GoodFirms, IndiaMART, JustDial, Crunchbase, LinkedIn, and the company's MCA/Zauba-style records (check they're correct).
- [ ] **Wikidata**: create an item (instance of: business; country: India; official website; inception; LinkedIn ID) once there are independent references (news coverage, directories). Wikidata may delete items without references.

## 8. Analytics

- [ ] GA4 isn't installed. If you want it, send the Measurement ID (`G-XXXXXXX`) and I'll add it with a deferred load so performance isn't affected.

## 9. Verification checklist after deploy

```bash
for p in / /about /services /products /careers /contact /robots.txt /sitemap.xml /llms.txt /llms-full.txt; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "https://madeby-mid.com$p"; done
curl -sI https://madeby-mid.com/about/      # expect 301 -> /about
curl -sI http://madeby-mid.com/about        # expect 301 -> https://madeby-mid.com/about
curl -sI https://madeby-mid.com/nope        # expect 404
curl -sI https://madeby-mid.com/admin/login | grep -i x-robots   # expect noindex
curl -s https://madeby-mid.com/ | grep -c "<h1"                   # expect 1
```
