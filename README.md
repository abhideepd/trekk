# Trekk

A **Steam-inspired platform for hiking and trekking**, unifying verified expeditions, independent certified guides, escrow-protected bookings, live trail intelligence, and altitude-gated hiker logbooks.

- **Frontend:** Angular 19 (standalone components + signals)
- **Backend:** Java 21 + Spring Boot 3.4 + Gradle 8.10 + H2 (file-persisted SQL database)
- **Port:** `http://localhost:2000` (unified frontend + `/api/*` backend)

## Quick Start

```bash
chmod +x scripts/start.sh
./scripts/start.sh
```

Or run backend Gradle commands directly:

```bash
cd backend
./gradlew bootJar    # builds build/libs/trekk-server.jar with Java 21 toolchain
./gradlew bootRun    # runs on http://localhost:2000
```

Then open **http://localhost:2000**.

## Key Flows Included

- **Discover Storefront (`/`):** Featured expeditions, corridor tabs (Western Ghats, Uttarakhand, Himachal, International), indie certified guide filter, live trust telemetry, and altitude unlock badges.
- **Expedition Details (`/trek/:slug`):** Procedural topographic banner, elevation profile chart, audited Trust & Safety breakdown, permit & red-tape bundler, live trail reports, and escrow booking with standardized digital waiver.
- **Community & Workshop (`/community`):** Timestamped trail condition feed (submit + verify upvotes), offline GPX Workshop routes, and verified-completion gear reviews.
- **Hiker Logbook & Library (`/library`):** Altitude progression unlock tree (`Base → 2,500m → 3,500m → 4,500m → 5,000m+`), escrow bookings with safe-return summit logging and instant weather/injury refunds, and interactive gear checklist with total pack weight.
- **Guide OS / Steamworks (`/guide-os`):** Departure batch publisher, weather/safety broadcast alerts, escrow payout ledger, digital waiver tracking, and audited operator directory.
- **Trust & Refunds (`/trust`):** Interactive refund calculator implementing the "2-hour refund" equivalent for trekking, non-bribeable Trust Score rubric, and 24/7 SOS protocol.
