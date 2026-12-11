# Jayant Charter — Complete Site Architecture & Internal Link Map

Visual map of every public page, cross-linking cluster, interactive drawer/modal, dynamic CMS endpoint, and SEO/AI discovery surface across the platform (`93` indexed canonical URLs across `110` App Router routes; maximum click depth `2`; `0` orphan pages).

---

## 1. Global Navigation, Drawers & Top-Level Hubs

```mermaid
flowchart TD
    USER["Visitor Browser"] --> HEADER["SiteHeader (Sticky Light/Dark Theme)"]
    USER --> FOOTER["SiteFooter (Always Present)"]
    USER --> FLOAT["CallbackDrawerProvider (Floating Pill on Home / Global Drawer)"]

    HEADER --> HOME["/ (Home Showcase)"]
    HEADER --> SRV_MENU["Services Mega-Menu"]
    HEADER --> FLEET["/fleet (17-Aircraft Directory & Comparator)"]
    HEADER --> OPTIONS["/options (Charter Arrangements & Missions)"]
    HEADER --> PRICING["/pricing (Hourly Bands & GST Structure)"]
    HEADER --> MEMBERSHIP["/membership (Jayant Prive 50 / 100 / 200)"]
    HEADER --> FAQ["/faq (75 Categorized Buyer FAQs)"]
    HEADER --> ABOUT["/about (Founder & Desk Accountability)"]
    HEADER --> SEARCH["Cmd+K Search & Advisor Modal"]

    SRV_MENU --> SERVICES_HUB["/services (18 Charter Disciplines)"]
    SRV_MENU --> DEST_HUB["/destinations (18 Global Aviation Hubs)"]
    SRV_MENU --> ROUTE_HUB["/routes (16 Flagship Corridors)"]
    SRV_MENU --> AIRCRAFT_HUB["/aircraft (3D Exterior Showroom)"]
    SRV_MENU --> CONTACT["/contact (24/7 Charter Desk)"]

    FOOTER --> SERVICES_HUB
    FOOTER --> FLEET
    FOOTER --> OPTIONS
    FOOTER --> PRICING
    FOOTER --> MEMBERSHIP
    FOOTER --> FAQ
    FOOTER --> CONTACT
    FOOTER --> DEST_HUB
    FOOTER --> ROUTE_HUB
    FOOTER --> AIRCRAFT_HUB
    FOOTER --> HOW["/how-it-works (5-Stage Process)"]
    FOOTER --> GLOSSARY["/glossary (24 Aviation Terms)"]
    FOOTER --> ABOUT
    FOOTER --> INQUIRE["/inquire (Inquiry Center)"]
    FOOTER --> LEGAL["/privacy | /terms | /cancellation"]

    FLOAT -->|"Opens Slide-Up Form"| INQUIRY_API["POST /api/inquiries (Drizzle SQLite + Netlify Forms Mirror)"]
    SEARCH -->|"Query & Decide"| SEARCH_API["GET /api/search & POST /api/advisor"]
    SEARCH -->|"1-Click Prefill"| FLOAT
```

---

## 2. 17-Aircraft Fleet Directory, Dedicated Dossiers & Admin CMS Data Flow

```mermaid
flowchart LR
    FLEET_HUB["/fleet Directory & 2-3 Aircraft Comparator"]

    subgraph FIXED_WING["Business Jets, Regional Jets, Airliners & Turboprop (11)"]
        F1["/fleet/cessna-citation-cj2-plus (Light Jet)"]
        F2["/fleet/hawker-850xp (Midsize Jet)"]
        F3["/fleet/hawker-4000 (Super-Midsize)"]
        F4["/fleet/bombardier-challenger-350"]
        F5["/fleet/dassault-falcon-2000lx"]
        F6["/fleet/embraer-legacy-emb-135bj"]
        F7["/fleet/bombardier-global-6000 (Ultra-Long)"]
        F8["/fleet/pilatus-pc-12-47e (Turboprop)"]
        F9["/fleet/embraer-erj-135lr (37 Seats)"]
        F10["/fleet/atr-72-600 (72 Seats)"]
        F11["/fleet/airbus-a320-charter (180 Seats)"]
    end

    subgraph SINGLE_HELI["Single-Engine Helicopters (3)"]
        H1["/fleet/bell-206l-4-longranger"]
        H2["/fleet/bell-407"]
        H3["/fleet/airbus-as350-b3-ecureuil"]
    end

    subgraph TWIN_HELI["Twin & Heavy Helicopters (9)"]
        T1["/fleet/dauphin-2-sa365n"]
        T2["/fleet/airbus-as365-n3-dauphin"]
        T3["/fleet/sikorsky-s-76d"]
        T4["/fleet/hal-dhruv-alh"]
        T5["/fleet/mil-mi-172 (26 Seats)"]
        T6["/fleet/leonardo-aw139"]
        T7["/fleet/agustawestland-a109s-grand"]
        T8["/fleet/hal-dhruv-ng (Verification Pending)"]
        T9["/fleet/bell-412-family (Verification Pending)"]
    end

    FLEET_HUB --> FIXED_WING
    FLEET_HUB --> SINGLE_HELI
    FLEET_HUB --> TWIN_HELI

    AIRCRAFT_3D["/aircraft & /aircraft/hawker-4000 | /aircraft/falcon-2000-classic"]
    FIXED_WING <-->|"Related 3D Showcase Link"| AIRCRAFT_3D

    INQUIRE_PAGE["/inquire & Callback Drawer (?aircraft=id)"]
    FIXED_WING -->|"Pre-fills Selected Model"| INQUIRE_PAGE
    SINGLE_HELI -->|"Pre-fills Selected Model"| INQUIRE_PAGE
    TWIN_HELI -->|"Pre-fills Selected Model"| INQUIRE_PAGE

    CMS["/admin/fleet (noindex Admin CMS)"] -->|"HMAC Cookie Auth"| CMS_API["/api/admin/fleet/[slug] & /upload"]
    CMS_API -->|"Saves Overrides"| STORE["SQLite Local / Netlify Blobs Prod"]
    STORE -->|"Revalidates ISR + Merges Baseline JSON"| FLEET_HUB
    STORE -->|"Disclosure Modes: hidden | drawer | open + 3D Toggle"| FIXED_WING
    STORE --> SINGLE_HELI
    STORE --> TWIN_HELI
```

---

## 3. Service Topic Clusters, Global Network & Search/AI Discovery Surface

```mermaid
flowchart TD
    HOME_PAGE["/ (8-Chapter Editorial Experience)"] --> SVC_PJ["/services/private-jets"]
    HOME_PAGE --> SVC_GC["/services/group-charter"]
    HOME_PAGE --> SVC_HL["/services/helicopters"]
    HOME_PAGE --> SVC_ALL["/services (All 18 Services)"]

    SVC_PJ -->|"Cross-Links Fixed-Wing Dossiers"| FLEET_JETS["Falcon 2000LX, Legacy 600/650, Challenger 350, PC-12/47E"]
    SVC_GC -->|"Cross-Links Group & Heavy Platforms"| FLEET_GRP["ERJ-135LR (37 Seats), Legacy EMB-135BJ, Mil Mi-172"]
    SVC_HL -->|"Cross-Links All 11 Rotorcraft Dossiers"| FLEET_HELI["Bell 206L-4, Bell 407, AS350 B3e, Dauphin, S-76D, Dhruv, AW139, A109S, Mi-172, 412"]
    SVC_ALL -->|"18 Service Detail Pages /services/[slug]"| SVC_OTHER["Air Ambulance, Cargo/AOG, Diplomatic, Weddings, Oil & Gas, Empty Legs, etc."]

    SVC_PJ <-->|"Bidirectional Hub & Route Links"| HUBS_18["/destinations/[slug] (18 Global Cities)"]
    SVC_PJ <-->|"Bidirectional Hub & Route Links"| ROUTES_16["/routes/[slug] (16 Global Corridors)"]
    HUBS_18 <-->|"Origin / Destination Pairing"| ROUTES_16

    subgraph SEO_SURFACE["Search Engines & AI Crawlers"]
        SITEMAP["/sitemap.xml (89 Canonical URLs + ImageObject locs)"]
        ROBOTS["/robots.txt (Allow Search/AI Bots; Disallow /admin/ & /api/)"]
        LLMS["/llms.txt & /llms-full.txt (100% Route Coverage)"]
        INDEXNOW["/indexnow-key.txt (Bing / Copilot Instant Submit)"]
        JSONLD["Schema.org JSON-LD (Organization, WebSite, Service, Vehicle, CollectionPage, FAQPage, OfferCatalog, Product)"]
    end
```

---

## 4. Complete Route & Endpoint Inventory (`104` Built Routes)

| Group | Routes | Indexable | Max Click Depth | Inbound Link Sources | Primary Outbound Links |
|---|---|---|---:|---|---|
| **Home Showcase** | `/` | Yes | 0 | Logo links sitewide | `/services/*`, `/fleet`, `/options`, `/pricing`, `/membership`, `/aircraft`, `/inquire` |
| **Core Hubs (9)** | `/fleet`, `/services`, `/destinations`, `/routes`, `/aircraft`, `/options`, `/pricing`, `/membership`, `/faq` | Yes | 1 | `SiteHeader`, `SiteFooter`, `/` | Detail pages, `/inquire`, Callback Drawer |
| **Desk & Legal (8)** | `/about`, `/how-it-works`, `/glossary`, `/inquire`, `/contact`, `/privacy`, `/terms`, `/cancellation` | Yes | 1–2 | `SiteHeader` (`/about`), `SiteFooter`, contextual CTAs | `/inquire`, `/pricing`, `/fleet`, `/services` |
| **Fleet Dossiers (23)** | `/fleet/[slug]` (`11` fixed-wing jets/turboprop/airliners, `12` helicopters incl. `hal-dhruv-ng` & `bell-412-family` draft) | Yes (`21` published) | 2 | `/fleet`, `/services/[slug]`, related dossiers (`relatedFleetSlugs`), `⌘K` Search | Related `/fleet/[slug]`, `/aircraft/[slug]` (3D), `/inquire?aircraft=<id>`, `#booking-pdf` |
| **Charter Services (18)** | `/services/[slug]` (Passenger, Mission-Critical, Events/Lifestyle) | Yes | 1–2 | `SiteHeader` Mega-Menu, `/services`, `SiteFooter`, `/routes/[slug]` | Matching `/fleet/[slug]`, `/destinations/[slug]`, `/routes/[slug]`, `/inquire` |
| **Global Aviation Hubs (18)** | `/destinations/[slug]` (Europe, Middle East, North America, South Asia, APAC) | Yes | 2 | `/destinations`, `/services/[slug]`, `/routes/[slug]` | `/routes/[slug]`, `/services/[slug]`, `/inquire` |
| **Flagship Corridors (16)** | `/routes/[slug]` | Yes | 2 | `/routes`, `/services/[slug]`, `/destinations/[slug]` | Origin/Dest `/destinations/[slug]`, `/services/[slug]`, `/inquire` |
| **3D Exterior Studies (2)** | `/aircraft/hawker-4000`, `/aircraft/falcon-2000-classic` | Yes | 2 | `/aircraft`, `/services/private-jets`, matching `/fleet/[slug]` | `/aircraft`, `/fleet`, `/inquire?aircraft=<id>` |
| **Future-Ready Conditional (4)** | `/case-studies`, `/case-studies/[slug]`, `/insights`, `/insights/[slug]` | Hidden until published | — | Navigation auto-enables when published JSON records exist | Showcase & editorial templates |
| **Campaign & System (12+)** | `/charter/[slug]`, `/admin/fleet` (**`noindex`**, `Disallow: /admin/`), `/api/inquiries`, `/api/search`, `/api/advisor`, `/api/health`, `/api/visitor-time`, `/api/admin/*`, `/api/fleet-media/[key]`, `/__forms.html` (**`noindex`**), `/sitemap.xml`, `/robots.txt`, `/indexnow-key.txt` | System / Utility (`noindex` where private) | — | Direct API calls, crawler endpoints, CMS operator portal | Serves data, media streams, and crawler manifests |
