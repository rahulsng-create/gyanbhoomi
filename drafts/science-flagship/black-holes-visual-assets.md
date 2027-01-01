# Black Holes — visual asset sourcing register

Status: 25 distinct NASA raster-image URLs are now placed inline in the HTML and Markdown staging drafts. Local caching, HTTP/file-integrity checks, final source-credit confirmation and licensing review remain pending before publication.
Policy: raster only (JPG/PNG/GIF/WebP). Do not use SVG. Use original-resolution source files where practical, then create optimised WebP derivatives. Do not count alternate file formats or thumbnails of the same frame as separate visuals.

NASA source collections:
- https://science.nasa.gov/svs/galleries/black-holes/
- https://science.nasa.gov/svs/nasa-black-hole-visualization-takes-viewers-beyond-the-brink/
- https://science.nasa.gov/svs/black-hole-with-accretion-disk-visualization/
- https://science.nasa.gov/svs/nasa-visualization-probes-the-doubly-warped-world-of-binary-black-holes/
- https://science.nasa.gov/svs/massive-black-hole-shreds-passing-star/
- https://science.nasa.gov/svs/nicer-charts-the-area-around-a-new-black-hole/
- https://science.nasa.gov/svs/nasa-led-study-explains-how-black-holes-shine-in-hard-x-rays/
- https://science.nasa.gov/svs/milky-way-center-in-multiple-wavelengths/
- https://science.nasa.gov/svs/radio-telescopes-capture-best-ever-snapshot-of-a-black-holes-jets/

## Embedded raster visuals in the current draft (25 unique URLs)

The current article contains 25 unique external image URLs. The table below records the intended placements and credits. These are not yet locally cached in the repository. The final build should download and optimise them into local WebP/JPEG/PNG assets only after checking source response, dimensions, provenance and use terms.

## Candidate register

| # | Planned placement / purpose | Candidate file | Source page / attribution |
|---:|---|---|---|
| 1 | Horizon-scale ray-bending illustration | Plunge_Rectilinear_Still_03528.jpg | NASA Goddard SVS, camera plunge simulation; J. Schnittman and B. Powell |
| 2 | Photon-ring structure | Plunge_Zoom_Still_03607.jpg | NASA Goddard SVS, plunge zoom simulation; J. Schnittman and B. Powell |
| 3 | Gravitational time comparison | Plunge_Times_Still_03900.jpg | NASA Goddard SVS, plunge time comparison; J. Schnittman and B. Powell |
| 4 | Black-hole flyby overview | 14576_BHFlyBy_360_Still.jpg | NASA Goddard SVS, flyby visualisation; J. Schnittman and B. Powell |
| 5 | Warped background light during flyby | FlyBy_Rectilinear_01787.jpg | NASA Goddard SVS, flyby visualisation; J. Schnittman and B. Powell |
| 6 | Accretion disk approach view | 1-Approaching_a_black_hole-HD-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 7 | Orbiting view and lensed background | 2-Orbiting_a_black_hole-HD-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 8 | Wider disk geometry | 3-Pulling_back_from_a_black_hole-4K-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 9 | Inner-disk close-up | 4-Black_hole_up_close-4K-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 10 | Coordinate-grid explanation of lensing | 5-Black_hole_grid_approach-4K-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 11 | Grid flyover and warped spacetime | 6-Black_hole_grid_flyover-4K-00001_print.jpg | NASA Goddard SVS, accretion-disk visualisation |
| 12 | Accretion flow around a low-mass black-hole system | DwarfBH103024.jpg | NASA Goddard SVS; NASA/Aurore Simonnet, Sonoma State University |
| 13 | Gas dynamics around a binary black-hole system | BinaryBlackHoles_BHBxz_b015_xz_4kStill.jpg | NASA Goddard SVS; F. Goicovic et al. 2016 |
| 14 | Two black holes embedded in gas | TidalBH24.jpg | NASA Goddard SVS; NASA/Aurore Simonnet (Sonoma State University) |
| 15 | Relative scale of supermassive black-hole systems | SMBH_Textless_Still.jpg | NASA Goddard SVS, black-hole size comparison |
| 16 | X-ray observatory hardware context | NICER_on_station_corona.jpg | NASA; NICER instrument on the International Space Station |
| 17 | X-ray view of MAXI J1820+070 | Swift_J1820_X-ray.png | NASA/Swift |
| 18 | Layered dark-matter / black-hole simulation | DMBH_layered.jpg | NASA Goddard Scientific Visualization Studio |
| 19 | High-resolution layered simulation view | DMBH_Layered_Large2.jpg | NASA Goddard Scientific Visualization Studio |
| 20 | Simulated gamma-ray signal | img_tot2.png | NASA Goddard / Jeremy Schnittman |
| 21 | Gamma-ray emission geometry | DMBH_Gamma_Ray_View2.jpg | NASA Goddard / Jeremy Schnittman |
| 22 | Dark-matter particle trajectory visualisation | DMBH_Dark_Matter_View2b.jpg | NASA Goddard Scientific Visualization Studio |
| 23 | Simulated soft X-ray disk emission | image_disk000333.png | NASA Goddard; J. Schnittman, J. Krolik (JHU), S. Noble (RIT) |
| 24 | Simulated hot corona / hard X-ray emission | image_coro000333.png | NASA Goddard; J. Schnittman, J. Krolik (JHU), S. Noble (RIT) |
| 25 | Combined disk and corona simulation | image_both000333.png | NASA Goddard; J. Schnittman, J. Krolik (JHU), S. Noble (RIT) |
| 26 | Radio jet from Centaurus A | Cen_A_Still_1.jpg | NASA Goddard SVS; verify full credit block on source page |

## Integration requirements

1. Download the candidate files and verify successful responses, actual image dimensions and file formats.
2. Check the complete credit and media-use terms on each source page. NASA origin does not automatically clear every third-party contribution or embedded material.
3. Do not use #15 or the gamma-ray/dark-matter visuals unless the adjacent text explains their specific scientific context; avoid implying they are direct photographs.
4. Use only one resolution/format for each identical frame. The list above intentionally avoids counting JPG/PNG duplicates as separate visuals.
5. Add meaningful alt text and concise captions explaining whether each item is a photograph, telescope image, simulation, model or artist's concept.
6. Place visuals beside the relevant discussion, not in a detached gallery. Keep the generated GyanBhoomi cover as a separate conceptual illustration with its own credit.
7. After local download, run duplicate detection (hash and perceptual similarity), convert suitable assets to WebP, and check mobile loading.
8. If any source's licensing, credit or provenance cannot be verified, replace it or omit it. Never force the count with irrelevant imagery.
