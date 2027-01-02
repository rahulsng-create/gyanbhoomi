# Economics & Finance — GyanBhoomi Classic Article Drafts

**Status:** Editorial draft branch only. Nothing in this directory is connected to the approved-article publishing pipeline. The live site and Supabase approved articles have not been changed.

**Design reference:** Approved GyanBhoomi Venus article (`ca4ddd5e-bb40-48dc-8bc7-638ea8eb5dd2`). All ten drafts retain the classic article identity, subtitle, prose introduction, cover and caption, quick-facts grid, lede, properties/characteristics tables, article TOC, numbered chapters, integrated figures, comparison tables, FAQ, glossary and source notes.

## Ten-article series

1. Understanding the Global Economy
2. Money: History, Evolution and the Modern Financial System
3. Inflation and Deflation
4. Stock Markets: How the Global Equity Market Works
5. Banking and the Financial System
6. International Trade and Globalisation
7. Personal Finance: Saving, Budgeting and Wealth Management
8. Cryptocurrency, Blockchain and the Future of Digital Finance
9. Government Finance, Taxation and Public Debt
10. Economic Development: Poverty, Inequality and Sustainable Growth

## Current audit — 2 January 2027

| Check | Current result |
|---|---|
| Articles in draft set | 10 |
| Articles independently counted above 10,000 words | 10/10 |
| Embedded image/diagram assets per article | 29–30 |
| Missing image alt text | 0 |
| Duplicate HTML IDs | 0 |
| Duplicate chapter H2 headings | 0 |
| Broken in-page anchors | 0 |
| Chart figures | 2–4 per article |
| Source-labelled statistical charts | At least 1 in every article |
| Animated GIFs | 3 original GIFs across articles 1, 2 and 10 |
| Video resources | 1 curated external video link per article; no third-party player is embedded |

The current text-count audit excludes the article TOC and non-content markup. The exact sanitizer word counts and production build must be re-run against the latest commit before calling the series fully validated.

## Statistical chart and source work

Every article now contains at least one source-backed statistical chart with the period, unit, source and method identified in its caption. Other charts and chapter diagrams remain clearly labelled as illustrative or conceptual rather than measured data.

- Global economy: IMF October 2026 WEO growth and inflation estimates/projections; WTO October 2026 trade-volume forecasts.
- Money and financial system: BIS 2025 survey (82 of 104 central banks, 79%, exploring retail CBDC, tokenised wholesale central bank money, or both).
- Inflation: IMF October 2026 WEO Table 1.1, World Consumer Prices annual average: 3.5% (2025 estimate), 4.4% (2026 projection) and 3.1% (2027 projection).
- Stock markets: WFE global equity market capitalisation of US$151.94 trillion at end-2025, up 18.5% year on year. The 2024 comparison is explicitly marked as calculated.
- Banking: FSB 2026 NBFI assets of US$298.1 trillion and 52.5% of global financial assets in 2025.
- International trade: WTO October 2026 merchandise and commercial-services trade forecasts.
- Personal finance: World Bank Global Findex account ownership of 51% (2011), 74% (2021) and 79% (2024).
- Cryptocurrency: FATF 2026 VASP licensing/registration requirements versus implementation data.
- Government finance: IMF Fiscal Monitor April 2026 global public debt: just under 94% of GDP in 2025 (estimate), projected to reach 100% by 2029.
- Economic development: UNDP Human Development Report 2026 global HDI increase of 0.001 in 2025 versus an approximate 0.005 annual increase before 2020.

The exact source links, data definitions, vintages and limitations are recorded in [SOURCE-RESEARCH-REGISTER.md](./SOURCE-RESEARCH-REGISTER.md) and in the individual figure captions.

## Media rights and provenance

- Unsplash photographs link to the current Unsplash licence. It permits free commercial and non-commercial use without mandatory attribution, but the licence does not independently clear third-party trademarks, recognisable people or depicted copyrighted works; those still require a visual content review.
- The circular-flow diagram is credited to **Le0t**, not the previously stated author. Its [Wikimedia Commons file record](https://commons.wikimedia.org/wiki/File:Circular_flow_of_income.png) identifies the source and CC BY-SA 3.0 licence; the article links to the licence and states that no changes were made.
- Original GyanBhoomi diagrams and the three animated GIFs are identified as original assets.
- Video resources are external links to the original publisher, not embedded third-party players.

## Remaining publication gates

1. Re-run the draft-specific validator and non-deploying `npm run build` on the latest commit; the previous successful run belongs to an earlier commit and is not proof for the current head.
2. Complete sentence-level fact-checking of the full article text, including country-specific law, tax and regulatory statements; the source register and chart captions do not certify every paragraph.
3. Check external links and media availability, then complete the depicted-content review of all photographs.
4. Render and inspect all ten articles in the actual GyanBhoomi reader on mobile and desktop. The static HTML checks do not replace this visual test.
5. Prepare previews for user review. Do not merge to main, write to `public.articles`, publish article URLs or deploy until the user approves.

## Draft files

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

**Latest automated-check note:** the validator workflow now supports manual runs as well as pushes. Run `Validate Economics & Finance Drafts` from GitHub Actions on branch `draft/economics-finance-classic-articles`; the previous run passed on commit `3c3c3d`. The workflow now uses `actions/checkout@v7` and `actions/setup-node@v7` (Node 24-compatible); this README update triggers a fresh validation run on the latest branch head.
