# Third-Party Asset & Runtime Licenses

This repository preserves required license and provenance records for all public visual and 3D assets.

| Asset / Component | Source | License | Public Location | Notes |
|---|---|---|---|---|
| Google `model-viewer` v4.1.0 | `models/hawker-4000-realistic/model-viewer.min.js` | Apache-2.0 (`public/vendor/MODEL-VIEWER-LICENSE.txt`) | `/vendor/model-viewer.min.js` | Pinned self-hosted runtime |
| `meshoptimizer` Meshopt WASM Decoder | `meshoptimizer` npm package | MIT (`public/vendor/MESHOPT-LICENSE.md`) | `/vendor/meshopt_decoder.js` | Self-hosted same-origin Meshopt GLB decoder (29 KB) |
| `Studio Small 09` HDR environment | Poly Haven (Sergej Majboroda) | CC0 1.0 | `/models/v1/studio-env.hdr` | Downsampled to 512x256 (512 KB raw / 319 KB gzip) for web IBL |
| Generic metal & rubber PBR maps | ambientCG (Lennart Demes) | CC0 1.0 | Embedded inside `/models/v1/*.glb` | Generic surface variation maps, not measured aircraft scans |
| Hawker 4000 3D & WebP renders | `models/hawker-4000-realistic/` | Original procedural project asset | `/models/v1/hawker-4000-*.glb`, `/media/v1/hawker-4000-*.webp` | Photo-referenced high T-tail exterior study; approximate geometry |
| Falcon 2000 Classic 3D & WebP renders | `models/falcon-2000/` | Original procedural project asset | `/models/v1/falcon-2000-*.glb`, `/media/v1/falcon-2000-*.webp` | Original Classic exterior (CFE738-style nacelles, clean wing tips) |
| Atmospheric & Editorial Stills | Project visual production | Proprietary generated illustrative media | `/media/v1/hero-sky-plate.webp`, `helicopter-arrival.webp`, `group-charter-apron.webp` | Replaceable slots for future licensed photography |

Original `.blend` source files, reference photographs, and handoff ZIPs are intentionally excluded from this web repository and from `public/`.

## Fleet Catalogue Wikimedia Commons Attributions

All 27 civil aircraft reference photographs below were sourced from Wikimedia Commons under Creative Commons, Attribution, CC0, or Public Domain licenses (GFDL 1.2 and military/police imagery removed) and self-hosted as optimized WebP and AVIF assets under `public/media/v1/fleet/`.

| Aircraft Photo | Source | License & Photographer | Public Location | Specs |
|---|---|---|---|---|
| Dassault Falcon 2000LX (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:N542AP_Dassault_Falcon_2000LX_(25598666155).jpg) | CC BY-SA 2.0 (James from Cheltenham, Gloucestershire) | `/media/v1/fleet/dassault-falcon-2000lx-3.webp` | 1400x1050 optimized WebP + AVIF |
| Embraer Legacy EMB-135BJ (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Embraer_Legacy_600_vr.jpg) | CC BY-SA 3.0 (Wikimedia Commons contributor) | `/media/v1/fleet/embraer-legacy-emb-135bj-1.webp` | 1252x597 optimized WebP + AVIF |
| Embraer Legacy EMB-135BJ (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Embraer_Legacy_cockpit.jpg) | CC BY-SA 2.0 (Martin Rottler) | `/media/v1/fleet/embraer-legacy-emb-135bj-2.webp` | 1400x1050 optimized WebP + AVIF |
| Embraer Legacy EMB-135BJ (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Embraer_legacy_600_g-irsh_arp.jpg) | Public domain (Adrian Pingstone ( Arpingstone )) | `/media/v1/fleet/embraer-legacy-emb-135bj-3.webp` | 1400x903 optimized WebP + AVIF |
| Bombardier Challenger 350 (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jetflite,_OH-ADM,_Bombardier_Challenger_350_(29037845314).jpg) | CC BY-SA 2.0 (Anna Zvereva from Tallinn, Estonia) | `/media/v1/fleet/bombardier-challenger-350-1.webp` | 1200x800 optimized WebP + AVIF |
| Bombardier Challenger 350 (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bombardier_Challenger_350_N1980Z.jpg) | CC BY-SA 4.0 (Acroterion) | `/media/v1/fleet/bombardier-challenger-350-2.webp` | 1400x703 optimized WebP + AVIF |
| Bombardier Challenger 350 (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bombardier_BD-100-1A10_Challenger_350_(N90LG,_cn_20917)_(10-20-2022).jpg) | CC BY-SA 4.0 (ZLEA) | `/media/v1/fleet/bombardier-challenger-350-3.webp` | 1400x933 optimized WebP + AVIF |
| Embraer ERJ-135LR (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:City_airline_embraer_erj135_se-raa_arp.jpg) | Public domain (Adrian Pingstone ( Arpingstone )) | `/media/v1/fleet/embraer-erj-135lr-1.webp` | 1400x848 optimized WebP + AVIF |
| Embraer ERJ-135LR (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Embraer_ERJ-135_interior.jpg) | CC BY-SA 3.0 (Ktr101) | `/media/v1/fleet/embraer-erj-135lr-2.webp` | 1400x1050 optimized WebP + AVIF |
| Embraer ERJ-135LR (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Embraer_ERJ_135_Yeovilton_July_12th_2013_(9269675401).jpg) | CC BY 2.0 (Ian Kirk from Broadstone, Dorset, UK) | `/media/v1/fleet/embraer-erj-135lr-3.webp` | 1400x787 optimized WebP + AVIF |
| Pilatus PC-12/47E (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1997_Pilatus_pc_12_N188PC_by_Don_Ramey_Logan.jpg) | CC BY-SA 4.0 (Don Ramey Logan) | `/media/v1/fleet/pilatus-pc-12-47e-1.webp` | 1400x788 optimized WebP + AVIF |
| Pilatus PC-12/47E (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pilatus_PC-12_NG_with_PC-12_in_background.jpg) | CC BY-SA 3.0 (Sbscottw ( talk )) | `/media/v1/fleet/pilatus-pc-12-47e-2.webp` | 1400x1050 optimized WebP + AVIF |
| Pilatus PC-12/47E (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pilatus_PC-12-47E_NG_(N58CA,_1815)_(8-21-2022).jpg) | CC BY-SA 4.0 (ZLEA) | `/media/v1/fleet/pilatus-pc-12-47e-3.webp` | 1400x933 optimized WebP + AVIF |
| Bell 407 (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bell_407_G%C3%B3raszka.JPG) | Attribution (Łukasz Golowanow & Maciek Hypś, Konflikty.pl) | `/media/v1/fleet/bell-407-1.webp` | 1400x728 optimized WebP + AVIF |
| Bell 407 (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bell_407_G%C3%B3raszka_2.JPG) | Attribution (Łukasz Golowanow & Maciek Hypś, Konflikty.pl) | `/media/v1/fleet/bell-407-2.webp` | 1400x805 optimized WebP + AVIF |
| Bell 407 (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bell_407_G%C3%B3raszka_3.JPG) | Attribution (Łukasz Golowanow & Maciek Hypś, Konflikty.pl) | `/media/v1/fleet/bell-407-3.webp` | 1400x721 optimized WebP + AVIF |
| Dauphin 2 / SA365N (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Aerospatiale_SA-365_N_Dauphin_2.jpg) | CC BY-SA 2.0 (Garry Knight) | `/media/v1/fleet/dauphin-2-sa365n-1.webp` | 1400x1050 optimized WebP + AVIF |
| Dauphin 2 / SA365N (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FHUGO_03.JPG) | CC0 (Mariiwakura) | `/media/v1/fleet/dauphin-2-sa365n-3.webp` | 958x616 optimized WebP + AVIF |
| Sikorsky S-76D (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:HeliJet_S76_landing_at_Vancouver_Harbour.jpg) | CC BY-SA 3.0 (MarekW via Wikimedia Commons) | `/media/v1/fleet/sikorsky-s-76d-1.webp` | 1024x681 optimized WebP + AVIF |
| Sikorsky S-76D (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sikorsky_S-76_N155RR_FDK_MD1.jpg) | CC BY-SA 4.0 (Acroterion) | `/media/v1/fleet/sikorsky-s-76d-2.webp` | 1400x708 optimized WebP + AVIF |
| Sikorsky S-76D (#3) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sikorsky_S-76_N155RR_FDK_MD2.jpg) | CC BY-SA 4.0 (Acroterion) | `/media/v1/fleet/sikorsky-s-76d-3.webp` | 1400x755 optimized WebP + AVIF |
| Leonardo AW139 (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Atlantic_Airways_AgustaWestland_AW139.jpg) | CC BY-SA 4.0 (kallerna) | `/media/v1/fleet/leonardo-aw139-1.webp` | 1400x933 optimized WebP + AVIF |
| Leonardo AW139 (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:BSP_AgustaWestland_AW139.jpg) | CC BY-SA 4.0 (DeltaSquad833) | `/media/v1/fleet/leonardo-aw139-2.webp` | 1400x1050 optimized WebP + AVIF |
| AgustaWestland A109S Grand (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:AgustaWestland_A109S_Grand.jpg) | Public domain (Tvabutzku1234) | `/media/v1/fleet/agustawestland-a109s-grand-1.webp` | 1400x1050 optimized WebP + AVIF |
| AgustaWestland A109S Grand (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:G-FRZN_(8512083613).jpg) | CC BY 2.0 (Mark Harkin) | `/media/v1/fleet/agustawestland-a109s-grand-2.webp` | 1024x682 optimized WebP + AVIF |
| Bell 412 family (#1) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Agusta_Bell_412EP_OH-HVK_Malmi_3.JPG) | Public domain (MKFI) | `/media/v1/fleet/bell-412-family-1.webp` | 1400x933 optimized WebP + AVIF |
| Bell 412 family (#2) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bell_412EP_(EC-KMU)_INAER.jpg) | CC BY 2.0 (José A. Montes) | `/media/v1/fleet/bell-412-family-2.webp` | 1024x683 optimized WebP + AVIF |
| Embraer Legacy 600 (EMB-135BJ ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3AEmbraer_Legacy_600.JPG) | CC0 (My another account) | `/media/v1/fleet/embraer-legacy-emb-135bj-ref.webp` | 1400x804 optimized WebP + AVIF |
| Bombardier Challenger 350 (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3A9H-VCB_AIRCRAFT_Bombardier_Challenger_350.jpg) | CC BY-SA 4.0 (Sg1959) | `/media/v1/fleet/bombardier-challenger-350-ref.webp` | 1400x933 optimized WebP + AVIF |
| Bell 407 (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3ABell-407.jpg) | CC BY-SA 4.0 (OriginalR) | `/media/v1/fleet/bell-407-ref.webp` | 1400x933 optimized WebP + AVIF |
| Sikorsky S-76D (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3AN780P_-_KHPN.jpg) | CC BY 4.0 (Dave Montiverdi) | `/media/v1/fleet/sikorsky-s-76d-ref.webp` | 1400x875 optimized WebP + AVIF |
| Cessna Citation CJ2+ (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3ACessna_Citation_CJ2%2B.jpg) | CC BY-SA 3.0 (LG1991) | `/media/v1/fleet/cessna-citation-cj2-plus-ref.webp` | 1400x930 optimized WebP + AVIF |
| Hawker 850XP (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3ARaytheon_hawker_850xp_ei-kjc_arp.jpg) | Public domain (Adrian Pingstone) | `/media/v1/fleet/hawker-850xp-ref.webp` | 1400x930 optimized WebP + AVIF |
| Hawker 4000 (ramp ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3AHawker_4000.jpg) | CC BY 4.0 (Scottst) | `/media/v1/fleet/hawker-4000-ref.webp` | 1271x953 optimized WebP + AVIF |
| Bombardier Global 6000 (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3ABOMBARDIER_GLOBAL_6000.jpg) | CC BY-SA 4.0 (Simon butler) | `/media/v1/fleet/bombardier-global-6000-ref.webp` | 1400x867 optimized WebP + AVIF |
| ATR 72-600 (ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3AAn_ATR_72-600.jpg) | CC0 (9k32Strela) | `/media/v1/fleet/atr-72-600-ref.webp` | 1400x780 optimized WebP + AVIF |
| Airbus A320 (airline livery ref) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File%3AEasyJet_Airbus_A320.jpg) | CC BY 4.0 (RubenVanKuik) | `/media/v1/fleet/airbus-a320-charter-ref.webp` | 1400x788 optimized WebP + AVIF |

## Pass 5 Photo Audit - Record of Exclusions

All remaining files from `/tmp/Jayant_Charter_Photos/` were excluded from integration for the following reasons:

- **Military / State-Insignia Exteriors (5 excluded):**
  - `01-dassault-falcon-2000lx/exterior.jpg` (`F-RAFD`, French Air Force military registration + letterbox bars; existing civil Falcon 2000LX photo retained)
  - `04-embraer-erj-135lr/exterior.jpg` (`145-209`, Hellenic Air Force military roundel/markings; existing civil ERJ-135LR photos retained)
  - `12-hal-dhruv-alh/exterior.jpg` (Indian Air Force military example + GODL India license flagged for review)
  - `13-mil-mi-172/exterior.jpg` (Malawi Defence Force military roundel, civil registration unconfirmed)
  - `14-leonardo-aw139/exterior.jpg` (`G-XXEE`, UK Royal Household state/royal crest; existing 2 civil AW139 photos retained)
- **Uncertain / GFDL / Restricted Rights or Emergency / Public-Service Agency (6 excluded):**
  - `05-pilatus-pc-12-47e/exterior.jpg` (GFDL 1.2; existing 3 CC/BY-SA civil PC-12 photos retained)
  - `06-bell-206l-4-longranger/exterior.jpg` (GFDL 1.2)
  - `08-airbus-as350-b3-ecureuil/exterior.jpg` (GFDL / restricted CC flagged for review)
  - `09-dauphin-2-sa365n/exterior.jpg` (CC BY-SA 3.0 flagged for review, public-service helicopter; existing 2 civil Dauphin photos retained)
  - `10-airbus-as365-n3-dauphin/exterior.jpg` (Indonesia public domain flagged for review, BNPB disaster/emergency agency at Air Force Base)
  - `15-agustawestland-a109s-grand/exterior.jpg` (GFDL 1.2; existing 2 civil A109S photos retained)
- **Interior / Cockpit / Baggage Images Excluded (No Interior Changes, 5 excluded):**
  - `07-bell-407/Cockpit.jpg`, `18-hawker-4000/Cockpit.jpg`, `19-bombardier-global-6000/Cockpit.jpg`, `20-atr-72-600/Cabin.jpg`, `21-airbus-a320-charter/Baggage.jpg`
- **Duplicates Already Self-Hosted (25 excluded):**
  - All 25 existing `*.webp` reference files in `/tmp/Jayant_Charter_Photos/` folders already present under `public/media/v1/fleet/`.
