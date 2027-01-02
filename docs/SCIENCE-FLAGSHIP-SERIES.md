# GyanBhoomi Science Flagship Series

Status: staged editorial production plan  
Target: 19 original flagship articles  
Content target: 10,000+ genuine words per article  
Visual target: 25–30 relevant inline images per article, plus useful original diagrams, charts, GIFs and video clips  
Exclusion: **The Human Brain** article is not part of this series.


Progress as of 2 January 2027:

- **Article 1 — Black Holes:** published on the live GyanBhoomi website. Final QA passed: 11,905 public-article words, 25 distinct raster visuals including the cover, 33 H2 sections, one H1, no SVG, no internal editorial notes, complete Markdown/HTML image mapping, and all 25 assets fetched and decoded. Production build also cached all 25 images locally. [Final QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53244955849).
- **Article 2 — The Observable Universe:** published on the live GyanBhoomi website. Final QA passed: 12,300 public-article words, 25 distinct raster visuals including the cover, 37 H2 sections, one H1, no SVG, no internal editorial notes, complete Markdown/HTML image mapping, and all 25 assets fetched and decoded. Production build also cached all 25 images locally. [Final QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53244960543).
- **Article 3 — Exoplanets: Worlds Beyond Our Solar System:** published on the live GyanBhoomi website. Final QA passed: 12,206 public-article words, 26 distinct raster visuals including the cover, 30 H2 sections, one H1, no SVG, no internal editorial notes, complete Markdown/HTML image mapping, and all 26 assets fetched and decoded. Production build also cached all 26 images locally. [Final QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53244967188).
- The three approved article records have been inserted into the GyanBhoomi Supabase `public.articles` table with status `approved`. The generated IDs are `47721355-21f2-4ac1-9751-051515fc2705` (Black Holes), `f69c3600-2346-4a46-a4f7-553a55f9591e` (Observable Universe), and `73c1ec74-3ed6-4d31-b634-6e7c104f45fe` (Exoplanets).
- The staging build has been hardened to require every flagship image to be cached locally, retry transient image-host rate limits, fail on missing or unsupported image sources, and exclude the `drafts/` source directory from the public site output. The Black Holes Cygnus X-1 X-ray visual now uses the original Chandra-hosted image, with its source and usage policy recorded in the asset register and the approved Supabase HTML updated to match. The staging production preflight generated all three canonical routes with 25, 25 and 26 locally hosted visuals, respectively.
- **Article 4 — Dark Matter and Dark Energy: The Invisible Universe** has passed its automated draft QA and is ready for editorial review. The research draft contains 14,692 words, 41 H2 sections, 24 inline body images plus a cover (25 distinct raster visuals), a reader-ready HTML draft and a 25-item visual-credit register. All 25 distinct images were fetched, decoded and cached successfully; Markdown/HTML image mapping, one-H1 structure, raster-only media and editorial-note checks passed. A blocked NOIRLab image was replaced with a verified CC BY 4.0 Wikimedia Commons source and an oversized ESA/Hubble image was changed to the publication-size raster. [Successful QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53247287983). [Review preview artifact](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53247287983/artifacts/18445415994). Article 4 remains a staging draft and has not been approved in Supabase or published. Articles 5–19 have not been started.
- **Live deployment completed successfully on 2 January 2027.** The merged release is commit `15fba8a0c57eece3602a0ea8e38fb4bdb9d5876e`; [GitHub Pages deployment run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53245617936) completed successfully. The production build generated 73 approved article pages, 4,785 dictionary pages and a sitemap containing 3,052 URLs. Article 4 — Dark Matter and Dark Energy — is next in production. Partner-specific image credits and restrictions remain in force; keep commercial ads off these pages until any ESA/third-party commercial permissions are confirmed. Partner-specific image usage terms and credits must remain attached to the media.

## Editorial source of truth

Follow `docs/GYANBHOOMI-ARTICLE-STANDARD.md` and the existing Venus article's visual hierarchy as the reference for the shared reader. Preserve the existing GyanBhoomi dark-teal, gold and warm-neutral identity, reader navigation, responsive behaviour, canonical URL system and all unrelated site features.

The Venus article is a hierarchy reference, not a literal template to copy. Use subject-appropriate facts, units, comparison tables and section structures. Do not carry over planet-specific facts panels into unrelated subjects.

## Fixed article order

### 1. Space, astronomy and the universe

1. **Black Holes: The Most Mysterious Objects in the Universe** — Event horizons, singularities, types, formation, gravitational effects and what happens inside.
2. **The Observable Universe: Structure, Size and Mysteries** — Cosmic expansion, galaxies, cosmic web, observable limits and the unknown universe.
3. **Exoplanets: Worlds Beyond Our Solar System** — Discovery methods, habitable zones, super-Earths, ocean worlds and possible life.
4. **Dark Matter and Dark Energy: The Invisible Universe** — Evidence, scientific theories, cosmic expansion and unanswered questions.
5. **Neutron Stars, Pulsars and Magnetars** — Stellar collapse, extreme density, magnetic fields and gravitational phenomena.

### 2. Physics and fundamental science

6. **Quantum Physics: Understanding the Strange World of Particles** — Superposition, entanglement, uncertainty and quantum experiments.
7. **Einstein's Theory of Relativity Explained** — Special relativity, general relativity, spacetime and time dilation.
8. **Antimatter: The Opposite of Ordinary Matter** — Antiparticles, annihilation, production, experiments and applications.
9. **The Four Fundamental Forces of Nature** — Gravity, electromagnetism, strong nuclear force and weak nuclear force.
10. **The Standard Model of Particle Physics** — Quarks, leptons, bosons, Higgs boson and the limits of current physics.

### 3. Biology, human body and life sciences

11. **DNA and Genetics: The Complete Science of Heredity** — Genes, chromosomes, mutations, inheritance and genetic engineering.
12. **The Human Immune System: How the Body Defends Itself** — White blood cells, antibodies, immunity, vaccines and immune memory.
13. **Human Evolution: The Scientific History of Humanity** — Early hominins, fossils, migration, natural selection and modern humans.
14. **Microbiology: The Invisible World of Microorganisms** — Bacteria, viruses, fungi, archaea, beneficial microbes and disease.

### 4. Earth, climate and future science

15. **Inside Planet Earth: Core, Mantle and Crust** — Earth's internal structure, magnetic field, tectonic plates and geology.
16. **Climate Science: Global Warming and Earth's Changing Climate** — Greenhouse effect, climate systems, evidence, impacts and solutions.
17. **Deep Ocean Science: Exploring Earth's Last Great Frontier** — Ocean zones, extreme pressure, hydrothermal vents and unexplored ecosystems.
18. **Nuclear Fusion: The Science of the Sun on Earth** — Fusion reactions, plasma, tokamaks, energy potential and engineering challenges.
19. **Nanotechnology: Engineering the World at Atomic Scale** — Nanomaterials, nanoparticles, medicine, electronics and future applications.

## Required article structure

1. GyanBhoomi identity and science subcategory.
2. One H1, a compelling subtitle/deck, editorial credit, date and reading time.
3. A distinctive, scientifically responsible cover image with caption and credit.
4. A substantial introduction that explains the subject and why it matters.
5. Topic-specific quick facts or a compact reference panel where useful.
6. A linked contents panel generated by the existing article reader from H2 headings.
7. A coherent, numbered H2/H3 narrative, with definitions and explanations before advanced implications.
8. Relevant images distributed beside the paragraphs they explain; never a detached image dump.
9. Multiple useful characteristics/properties tables and carefully labelled comparisons.
10. Scientific diagrams and charts where they explain mechanisms, scales, relationships or evidence.
11. GIFs and short video clips only when a reliable, relevant source exists and the media adds explanatory value.
12. Evidence, real examples, applications, misconceptions, limitations and open questions.
13. Conclusion and key takeaways.
14. FAQs, essential glossary, references/further reading, media credits and related reading.

## Scientific and visual quality gates

- Minimum 10,000 genuine, topic-specific words per article; no padding, repeated paragraphs or keyword stuffing.
- Aim for 25–30 relevant, distinct, rights-cleared or openly licensed inline images. If fewer suitable images exist, document the limitation rather than using duplicates or irrelevant stock.
- No SVGs in the new article content, diagrams, charts, covers or embedded media. Use raster formats (prefer WebP/PNG/JPEG; GIF only for genuine animation).
- Do not present an illustration as a photograph or a conceptual diagram as measured data.
- Distinguish established observations, accepted models, active hypotheses and speculation.
- Use primary scientific institutions, peer-reviewed research and authoritative datasets. Every factual reference must resolve to the cited source.
- State units, definitions, uncertainty and date context for numerical values.
- Avoid misleading chart scales, unsupported precision and comparisons between unlike quantities.
- Every image requires meaningful alt text and an appropriate caption/credit. Respect source licences and attribution terms.
- Exactly one H1; logical H2/H3 order; contents links must match headings.
- Unique SEO title and meta description; canonical URL and social preview must follow the existing generated reader conventions.
- Preserve the canonical `/reader/articles/<article-name-id>/` URL system.
- Check mobile and desktop layouts, all media URLs, references, heading order, word count and inline-visual count before approval.

## Production and release sequence

Work in small, reviewable batches. The first full article is Black Holes. Complete and quality-check each article before moving it to the approved content set. Do not mark incomplete work as approved and do not deploy placeholder or partially researched articles. The complete series must be reviewed together before any production publishing step.

This branch is a staging workspace. No production database records are changed and no live deployment is triggered by this plan.
