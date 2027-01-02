# GyanBhoomi Science Flagship Series

Status: staged editorial production plan  
Target: 19 original flagship articles  
Content target: 10,000+ genuine words per article  
Visual target: 25–30 relevant inline images per article, plus useful original diagrams, charts, GIFs and video clips  
Exclusion: **The Human Brain** article is not part of this series.


Progress as of 2 January 2027:

- **Article 1 — Black Holes:** review-ready staging draft. The recorded article contains 11,637 public-article words, 25 distinct raster visuals including the cover, five explanatory diagram tables, 33 H2 sections, glossary, references, reader-ready `GBHTML1:` output and an itemised visual-credit register. The recorded staging QA passed for the 25-image fetch/decode, heading, SVG, Markdown/HTML image mapping and editorial-note checks. [QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53170168472). [Preview artifact](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53170168472/artifacts/18413637029).
- **Article 2 — The Observable Universe:** review-ready staging draft. The recorded article contains 12,300 public-article words, 25 distinct raster visuals including the cover, five explanatory diagram tables, 37 H2 sections, glossary, references, reader-ready `GBHTML1:` output and an itemised visual-credit register. The recorded staging QA passed for the corresponding image, heading, SVG, mapping and editorial-note checks. [QA run](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53171234924). [Preview artifact](https://github.com/rahulsng-create/gyanbhoomi/actions/runs/53171234924/artifacts/18414277103).
- **Article 3 — Exoplanets: Worlds Beyond Our Solar System:** draft and reader-ready `GBHTML1:` output are present on this branch; the Markdown source currently records 12,206 words and the visual register specifies 26 distinct raster visuals including the cover. The branch includes an Exoplanets-specific QA workflow and validator configuration. Its editorial status field still says `editorial-draft`; do not silently treat the article as approved until the final QA run and asset report are confirmed.
- **Article 4 — Dark Matter and Dark Energy: The Invisible Universe:** next article in production. Begin only after the Article 3 QA record is reconciled and its completion status is recorded accurately.
- Articles 5–19 have not been started. No production database records have been changed and no live deployment has been made.
- Partner-specific image usage terms are recorded in each asset register and must be honoured before commercial publication. None of the articles has been added to the approved Supabase content set, merged or deployed. Actual GyanBhoomi reader integration remains subject to review and approval.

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
