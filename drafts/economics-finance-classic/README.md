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

The research pass consulted primary institutional sources and regulators across the ten subjects. The numerical charts are tied to named publication vintages and source links in their figure captions. Forecasts and estimates are labelled; explanatory diagrams are explicitly identified as conceptual rather than measured data.

| Article | Sanitized words | Unique images | Chart figures | Animated GIFs | Video resources | Structural IDs / anchors |
|---|---:|---:|---:|---:|---:|---|
| 1. Understanding the Global Economy | 11,552 | 30 | 4 | 1 | 1 | Pass |
| 2. Money: History, Evolution and the Modern Financial System | 10,838 | 30 | 2 | 1 | 1 | Pass |
| 3. Inflation and Deflation | 10,778 | 29 | 2 | 0 | 1 | Pass |
| 4. Stock Markets: How the Global Equity Market Works | 10,602 | 29 | 2 | 0 | 1 | Pass |
| 5. Banking and the Financial System | 10,873 | 29 | 2 | 0 | 1 | Pass |
| 6. International Trade and Globalisation | 10,586 | 29 | 2 | 0 | 1 | Pass |
| 7. Personal Finance: Saving, Budgeting and Wealth Management | 10,889 | 29 | 2 | 0 | 1 | Pass |
| 8. Cryptocurrency, Blockchain and the Future of Digital Finance | 10,862 | 29 | 2 | 0 | 1 | Pass |
| 9. Government Finance, Taxation and Public Debt | 10,820 | 29 | 2 | 0 | 1 | Pass |
| 10. Economic Development: Poverty, Inequality and Sustainable Growth | 10,696 | 30 | 3 | 1 | 1 | Pass |

**Content and visual status:** All ten articles exceed 10,000 words after the GyanBhoomi article sanitizer. Every article contains 29–30 unique image sources, with descriptive alt text. The series now includes original chapter-level diagrams, explanatory charts, data-backed charts and worked examples. The global-economy article includes IMF October 2026 growth and inflation outlook charts; the banking article includes the FSB 2025 NBFI asset-share indicator; the trade article includes WTO 2026–2027 merchandise and services trade forecasts; and the development article includes the UNDP 2025 HDI progress comparison. Three original animated GIF learning loops are integrated (global economy, money system and development). Each article has one curated external video-explainer link; these open on the original publisher's platform rather than embedding a third-party player.

**Structural and renderer validation:** A dedicated, non-deploying GitHub Actions workflow now checks word counts, image counts, unique image sources, chart figures, source-markup IDs and anchors, image alt text, SVG-to-WebP conversion and animated GIF decoding. The production renderer explicitly accepts inline SVG data images and converts them to WebP; GIF data is retained as GIF during inline-image materialisation. The latest non-deploying GitHub Actions validation run passed on 2 January 2027: [View validation run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53263917244). It verified post-sanitizer word counts, unique image sources, chart figures, structural IDs and anchors, alt text, SVG-to-WebP conversion and animated GIF decoding. This validates the draft content and asset-conversion path; it is not a production deployment or a full end-to-end Pages publication test.

**Remaining publication gates:** Most visuals are original educational schematics rather than documentary photography; the existing external photo assets still require asset-by-asset provenance and licence review. Video links are external learning resources, not embedded players. Final source-by-source fact checking, external link availability checks, visual QA at desktop and mobile sizes, and full production-renderer review remain required. The Pages deployment workflow must not be dispatched on this draft branch because it deploys to production. No article is publication-ready until the remaining gates pass.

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
