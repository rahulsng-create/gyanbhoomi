# Economics & Finance — GyanBhoomi Classic Article Drafts

**Status:** Editorial draft branch only. Nothing in this directory is connected to the approved-article publishing pipeline.

**Design reference:** Approved GyanBhoomi Venus article (`ca4ddd5e-bb40-48dc-8bc7-638ea8eb5dd2`). Every article must retain its classic article identity, subtitle, prose introduction, cover figure and caption, quick-facts grid, lede, properties/characteristics tables, article TOC, numbered chapters, integrated figures, comparison tables, FAQ, glossary and source notes. Subject-specific structures may be added where useful.

## Ten-article series

1. Understanding the Global Economy — Economic Fundamentals
2. Money: History, Evolution and the Modern Financial System — Economic Fundamentals / Banking & Financial Systems
3. Inflation and Deflation: Causes, Effects and Economic Consequences — Economic Fundamentals
4. Stock Markets: How the Global Equity Market Works — Financial Markets
5. Banking and the Financial System — Banking & Financial Systems
6. International Trade and Globalisation — International Economics
7. Personal Finance: Saving, Budgeting and Wealth Management — Personal Finance & Investment
8. Cryptocurrency, Blockchain and the Future of Digital Finance — Digital Finance
9. Government Finance, Taxation and Public Debt — Public Finance & Taxation
10. Economic Development: Poverty, Inequality and Sustainable Growth — Development Economics

## Editorial gates

- Build as GBHTML1 content using the exact class vocabulary already used by GyanBhoomi's classic articles.
- Aim for 10,000+ substantive words per article; no padding or duplicated paragraphs.
- Target 25–30 distinct, relevant, rights-checked images/illustrations per article, integrated at the point of explanation. Do not count decorative repeats.
- Use source-grounded charts and clearly distinguish actual data, estimates and projections. Every chart needs units, period, source and definition.
- Use properties/characteristics tables only where they clarify the subject; use student learning diagrams and comparison tables where relevant.
- Add GIFs and short videos only when they teach something that a static visual cannot; verify rights, stability and relevance.
- Cite authoritative sources in the body and a complete source/media section.
- Verify claims, links, image availability, accessibility, duplicate headings, word count and visual count before proposing publication.
- Preserve the existing article URL scheme and all unrelated website features.
- Do not add records to public.articles or merge this branch into main until the user reviews and approves the finished set.

## Research and content audit — 2 January 2027

The research pass consulted primary institutional sources and regulators across the ten subjects. Numerical charts are tied to named publication vintages and source links in their figure captions. Forecasts and estimates are labelled; explanatory diagrams are explicitly identified as conceptual rather than measured data.

| Article | Sanitized words | Unique images | Chart figures | Animated GIFs | Video resources | Structural IDs / anchors |
|---|---:|---:|---:|---:|---:|---|
| 1. Understanding the Global Economy | 11,552 | 30 | 4 | 1 | 1 | Pass |
| 2. Money: History, Evolution and the Modern Financial System | 10,838 | 30 | 2 | 1 | 1 | Pass |
| 3. Inflation and Deflation | 10,759 | 29 | 2 | 0 | 1 | Pass |
| 4. Stock Markets: How the Global Equity Market Works | 10,602 | 29 | 2 | 0 | 1 | Pass |
| 5. Banking and the Financial System | 10,873 | 29 | 2 | 0 | 1 | Pass |
| 6. International Trade and Globalisation | 10,581 | 29 | 2 | 0 | 1 | Pass |
| 7. Personal Finance: Saving, Budgeting and Wealth Management | 10,889 | 29 | 2 | 0 | 1 | Pass |
| 8. Cryptocurrency, Blockchain and the Future of Digital Finance | 10,862 | 29 | 2 | 0 | 1 | Pass |
| 9. Government Finance, Taxation and Public Debt | 10,820 | 29 | 2 | 0 | 1 | Pass |
| 10. Economic Development: Poverty, Inequality and Sustainable Growth | 10,675 | 30 | 3 | 1 | 1 | Pass |

**Content and visual status:** All ten articles exceed 10,000 words after the GyanBhoomi article sanitizer. Each contains 29–30 unique image sources with descriptive alt text. The series includes original chapter diagrams, explanatory charts, worked models and source-linked statistical charts: IMF October 2026 growth and inflation outlook; FSB 2025 NBFI asset-share indicator; WTO 2026–2027 merchandise and services trade forecasts; and the UNDP 2025 HDI progress comparison. Three original animated GIF learning loops are integrated (global economy, money system and development). Each article has one curated external video resource; these open on the original publisher's platform rather than embedding a third-party player.

**Image rights and attribution:** Ten remaining Unsplash photographs link directly to the Unsplash License in their captions. The Unsplash License permits free commercial and non-commercial use without mandatory attribution, but does not itself grant rights to third-party trademarks, recognisable people or depicted copyrighted works; those depicted-content considerations still require final visual review. The Wikimedia circular-flow image is credited to Jadenze Abia with links to its CC BY-SA 3.0 source and licence. Two people-focused cover photos were replaced with original GyanBhoomi illustrations. All animated GIFs and chapter diagrams are original GyanBhoomi assets.

**Draft validation:** The dedicated non-deploying GitHub Actions workflow passed on 2 January 2027. It checked all ten drafts after sanitization: 10,000+ words each, 25–30 images each, unique image sources, chart figures, structural IDs and anchors, image alt text, SVG decoding, a per-article SVG-to-WebP conversion sample and animated GIF decoding. [View the passing draft validation and build run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53264263023).

**Full site build:** The same non-deploying run also completed `npm run build` successfully. It generated 75 approved article pages, 4,785 dictionary pages (2,956 eligible for indexing) and a sitemap containing 3,054 URLs. The existing editorial review gate flagged 37 of the 76 checked approved article pages for review (for example, low image counts or missing reference sections). Those are existing approved-content review warnings; these ten Economics & Finance drafts remain isolated and were not added to Supabase or the live sitemap. The workflow did not deploy to GitHub Pages.

**Remaining before publication:** The drafts still need a human editorial read for factual nuance, desktop/mobile visual review and link availability checks. The existing external photographs need final depicted-content review (brands, people, artwork) even though their platform licence is linked. Video resources are external links, not embedded players. The full build validates the existing site and the draft-specific workflow validates the new assets, but no production deployment or live article URL test has been performed. Do not merge or approve the drafts until the user has reviewed the previews.

**Research-source families:** IMF WEO and Fiscal Monitor; World Bank WDI and Global Findex; WTO Global Trade Outlook; UNCTAD Trade and Development Report; BIS monetary-system and digital-money research; ECB monetary aggregates; Bank of England money-creation explainer; FSB NBFI monitoring; FATF virtual-asset standards; RBI Financial Stability Report; SEBI investor education; ILOSTAT; UNDP Human Development Report; OPHI MPI methodology; OECD and IOSCO resources.

## Draft files created

- 01 — Understanding the Global Economy
- 02 — Money: History, Evolution and the Modern Financial System
- 03 — Inflation and Deflation
- 04 — Stock Markets: How the Global Equity Market Works
- 05 — Banking and the Financial System
- 06 — International Trade and Globalisation
- 07 — Personal Finance: Saving, Budgeting and Wealth Management
- 08 — Cryptocurrency, Blockchain and the Future of Digital Finance
- 09 — Government Finance, Taxation and Public Debt
- 10 — Economic Development: Poverty, Inequality and Sustainable Growth

These remain editorial drafts, not publication-ready final articles. All ten now exceed 10,000 words after sanitization and contain 29–30 distinct visuals, including chapter-level concept maps, charts, process diagrams, animated GIFs where included and lead imagery. Each includes multiple advanced subject-specific modules, worked models and distinct applied case studies. The latest structural check found no duplicate IDs, duplicate chapter headings, repeated substantive paragraphs or broken in-page anchors; all images have alt text and all inline SVG data URIs decode. Full build/validator execution, source-by-source fact checking, external-image rights review, visual review and live URL checks remain outstanding. This branch is intentionally separate from main and has not changed the live website or Supabase approved articles.
