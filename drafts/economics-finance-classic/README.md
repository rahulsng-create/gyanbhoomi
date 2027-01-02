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

The research pass consulted primary institutional sources and regulators across the ten subjects. Direct source links are included in each article's references. Selected time-sensitive releases were opened and checked against the official publication pages. This is a broad source review, not a claim that every individual sentence or all media rights have passed final editorial verification.

| Article | Visible body words (approx.) | Unique visuals | Statistical / worked chart | Process diagram | Structural IDs / anchors |
|---|---:|---:|---:|---:|---|
| 1. Understanding the Global Economy | 10,917 | 29 | 1 | 1 | Pass |
| 2. Money: History, Evolution and the Modern Financial System | 10,397 | 29 | 1 | 1 | Pass |
| 3. Inflation and Deflation | 10,399 | 29 | 1 | 1 | Pass |
| 4. Stock Markets: How the Global Equity Market Works | 10,200 | 29 | 1 | 1 | Pass |
| 5. Banking and the Financial System | 10,510 | 29 | 1 | 1 | Pass |
| 6. International Trade and Globalisation | 10,207 | 29 | 1 | 1 | Pass |
| 7. Personal Finance: Saving, Budgeting and Wealth Management | 10,513 | 29 | 1 | 1 | Pass |
| 8. Cryptocurrency, Blockchain and the Future of Digital Finance | 10,463 | 29 | 1 | 1 | Pass |
| 9. Government Finance, Taxation and Public Debt | 10,443 | 29 | 1 | 1 | Pass |
| 10. Economic Development: Poverty, Inequality and Sustainable Growth | 10,278 | 29 | 1 | 1 | Pass |

**Latest status:** All ten articles now exceed 10,000 visible body words under the current count method. Counts exclude the article TOC and source section, and include visible prose, headings, tables, FAQ, glossary and figure captions; they are approximate editorial counts, not a publisher word-count certification. Each article now has 29 distinct image sources: 23–26 original chapter-level concept maps, one custom analytical chart, one process diagram and one to four existing lead/cover images. Every image has descriptive alt text. The global-economy chart uses IMF October 2026 WEO projections; the other charts are explicitly labelled illustrative worked examples rather than observed country data. All SVG data URIs decode successfully, and a local Sharp smoke test confirmed the renderer's SVG-to-WebP conversion path. The latest structural audit found no duplicate IDs, duplicate chapter headings, repeated substantive paragraphs, broken in-page anchors, missing image alt text or malformed SVG data URIs. All 29 image sources in each article are distinct.

**Remaining editorial and publication gates:** The 29-visual target is met with original educational diagrams, charts and existing lead imagery; these are not 29 documentary photographs per article. The series still needs more source-backed statistical charts where appropriate, final source-by-source fact checking, external-image provenance/licensing review, and GIFs or short videos only where they materially improve teaching. The full repository `npm run build` and article validator have not yet been executed against this branch, because the available Pages workflow deploys the selected ref and must not be dispatched on this draft branch as that would risk publishing draft content. A full renderer/build validation, desktop/mobile visual review and live URL checks remain before publication. Do not merge or approve these articles until those checks and user review are complete.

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

These remain editorial drafts, not publication-ready final articles. All ten now exceed 10,000 visible body words and contain 29 distinct visuals, including chapter-level concept maps, a chart, a process diagram and lead imagery. Each includes multiple advanced subject-specific modules, worked models and distinct applied case studies. The latest structural check found no duplicate IDs, duplicate chapter headings, repeated substantive paragraphs or broken in-page anchors; all images have alt text and all inline SVG data URIs decode. Full build/validator execution, source-by-source fact checking, external-image rights review, visual review and live URL checks remain outstanding. This branch is intentionally separate from main and has not changed the live website or Supabase approved articles.
