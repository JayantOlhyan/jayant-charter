# Jayant Charter — Aircraft Booking PDF Handoff Guide

Every `/fleet/<slug>` landing page has a dedicated **Booking PDF Dossier** slot (`#booking-pdf`). Until a custom PDF is supplied, visitors can generate an instant printable Route Booking Brief PDF reflecting their selected route, passenger count, and aircraft dossier.

When you create your custom Booking PDFs, attach them using **either** method below:

## Option A — Direct Drop-In (Git / Repository)

Place each PDF file in `public/pdfs/fleet/` using the exact filename below, and set `bookingPdf.url` in `content/fleet-aircraft.json` to `/pdfs/fleet/<slug>.pdf` (plus optional `fileSizeLabel`, e.g. `"1.8 MB"`):

| # | Aircraft | Live Page | Drop-In PDF Path |
|---:|---|---|---|
| 1 | Cesssna Citation CJ2+ | `/fleet/cessna-citation-cj2-plus` | `public/pdfs/fleet/cessna-citation-cj2-plus.pdf` |
| 2 | Hawker 850XP | `/fleet/hawker-850xp` | `public/pdfs/fleet/hawker-850xp.pdf` |
| 3 | Hawker 4000 | `/fleet/hawker-4000` | `public/pdfs/fleet/hawker-4000.pdf` |
| 4 | Bombardier Challenger 350 | `/fleet/bombardier-challenger-350` | `public/pdfs/fleet/bombardier-challenger-350.pdf` |
| 5 | Dassault Falcon 2000LX | `/fleet/dassault-falcon-2000lx` | `public/pdfs/fleet/dassault-falcon-2000lx.pdf` |
| 6 | Embraer Legacy EMB-135BJ | `/fleet/embraer-legacy-emb-135bj` | `public/pdfs/fleet/embraer-legacy-emb-135bj.pdf` |
| 7 | Bombardier Global 6000 | `/fleet/bombardier-global-6000` | `public/pdfs/fleet/bombardier-global-6000.pdf` |
| 8 | Pilatus PC-12/47E | `/fleet/pilatus-pc-12-47e` | `public/pdfs/fleet/pilatus-pc-12-47e.pdf` |
| 9 | Embraer ERJ-135LR (37 Seats) | `/fleet/embraer-erj-135lr` | `public/pdfs/fleet/embraer-erj-135lr.pdf` |
| 10 | ATR 72-600 (68-72 Seats) | `/fleet/atr-72-600` | `public/pdfs/fleet/atr-72-600.pdf` |
| 11 | Airbus A320 (150-180 Seats) | `/fleet/airbus-a320-charter` | `public/pdfs/fleet/airbus-a320-charter.pdf` |
| 12 | Bell 206L-4 LongRanger | `/fleet/bell-206l-4-longranger` | `public/pdfs/fleet/bell-206l-4-longranger.pdf` |
| 13 | Bell 407 | `/fleet/bell-407` | `public/pdfs/fleet/bell-407.pdf` |
| 14 | Airbus AS350 B3 Ecureuil | `/fleet/airbus-as350-b3-ecureuil` | `public/pdfs/fleet/airbus-as350-b3-ecureuil.pdf` |
| 15 | Dauphin 2 / SA365N | `/fleet/dauphin-2-sa365n` | `public/pdfs/fleet/dauphin-2-sa365n.pdf` |
| 16 | Airbus AS365 N3 Dauphin | `/fleet/airbus-as365-n3-dauphin` | `public/pdfs/fleet/airbus-as365-n3-dauphin.pdf` |
| 17 | Sikorsky S-76D | `/fleet/sikorsky-s-76d` | `public/pdfs/fleet/sikorsky-s-76d.pdf` |
| 18 | HAL Dhruv ALH | `/fleet/hal-dhruv-alh` | `public/pdfs/fleet/hal-dhruv-alh.pdf` |
| 19 | Leonardo AW139 | `/fleet/leonardo-aw139` | `public/pdfs/fleet/leonardo-aw139.pdf` |
| 20 | AgustaWestland A109S Grand | `/fleet/agustawestland-a109s-grand` | `public/pdfs/fleet/agustawestland-a109s-grand.pdf` |
| 21 | Mil Mi-172 (26 Seats) | `/fleet/mil-mi-172` | `public/pdfs/fleet/mil-mi-172.pdf` |
| 22 | HAL Dhruv NG (Draft) | `/fleet/hal-dhruv-ng` | `public/pdfs/fleet/hal-dhruv-ng.pdf` |
| 23 | Bell 412 Family (Draft) | `/fleet/bell-412-family` | `public/pdfs/fleet/bell-412-family.pdf` |

## Option B — Upload Live via `/admin/fleet`

1. Sign in to `/admin/fleet`.
2. Select any aircraft and open the **Booking PDF** tab.
3. Upload a `.pdf` file (<= 5 MB) or paste `/pdfs/fleet/<slug>.pdf`, then click **Save & Publish**.
