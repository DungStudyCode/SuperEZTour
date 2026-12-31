# WEB-PQ-SIGNATURE-10 — Final Visual & Motion Polish (Phú Quốc Mobile)

- **Status:** `WEB_PQ_SIGNATURE_10_DEPLOYED_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-30
- **Commit SHA (`origin/main`):** `180bf9cad42bb9de41af4bd1a45af0647f5a66fa` (15 files, `+646/-118`)
- **Production Release (`https://superez.site`):** `/var/www/superez/releases/20261230-161435-180bf9c-a323abea`
- **Entry Bundle Hash:** `index-CTwDLSN-.js` (`384.76 kB` / `126.09 kB` gzip) · `PhuQuocIslandUniverseScene-B-cOQP3b.js` (`492.66 kB`) · `HonThomWorld-D78Xm_JN.js` (`79.70 kB`)
- **Rollback Target:** `/var/www/superez/releases/20261230-132438-8e473dc-dd5cdb85`
- **Backup Tarball:** `/opt/superez/backups/web-pre-180bf9c-20261230-132438-8e473dc-dd5cdb85.tar.gz` (`189M`)

## 1. Kết quả 7 hạng mục

| Mã lỗi | Kết quả | Nguyên nhân gốc & cách xử lý |
|---|---|---|
| **PQ10-01** | **PASS** | All 6 SVG glyphs shared 1 `<mask>` where `I` (`sw=113.7`, `strokeWidth=164.9px`) bled over `e` and snapped `opacity: 0→1` creating stray gold sliver at `p=0.38` and cut arc at `p=0.40`. Rebuilt `IslandHandwrittenSignature.jsx` with **strictly isolated per-glyph `<mask>` + slanted cursive feathered gradient sweep** (`~19°`). Verified `BEFORE`/`AFTER`/`LIVE` + videos. |
| **PQ10-02** | **PASS** | Tightened signature lockup on Mobile `<= 767px` (`-0.22rem` to `-0.68rem`, clearing Vietnamese under-dot on `CỤM 3 ĐẢO`), scaled signature `+6–8%`, softened black shadow (`stdDeviation="2.8"`, `floodOpacity="0.46"`). |
| **PQ10-03** | **PASS** | Balanced 2-line KO/VI heading on `trung-tam-tay` (`320×568`, `360×640`, `390×844`), widened single-line signature (`94%`), focal point `40% 58%` + warm localized sunset contrast. |
| **PQ10-04** | **PASS** | **Đông đảo:** shifted glare rightward (`object-position: 32% 54%`) + soft localized radial feather. **Nam đảo:** lifted lockup into emerald green hillside (`margin-top: -16svh`, `object-position: 48% 36%`) above bright sand & red roofs. Zero dark full-screen overlay/box. |
| **PQ10-05** | **PASS** | Collapsed Hon Thom mobile topbar from **`108px` (19% of `320×568`)** to **`56px` (9.9%)** single row `[← 지도] [01/10 · 도착 ▾] [상품 ↗]` with integrated slim cable-car rail + golden bead marker. Unified Korean name **`혼똠`/`혼똠섬`/`혼톰` → canonical `혼똔`/`혼똔 섬`** across `islandSignature.config.js`, `HonThomWorld.jsx`, `honThom.data.js`, `WorldExperienceStage.jsx`. |
| **PQ10-06** | **PASS** | Added mobile-only atmospheric `.isig-exit-veil` (`p = 0.80 → 1.00`, hidden on Desktop/Tablet `>= 768px`) tinted per world + Chapter 02 top feather on `WestCoastWorld.css`, `EastIslandWorld.css`, `HonThomWorld.css`. Removed razor-sharp horizontal edge (`pq1006-dong-dao-p105.png`). |
| **PQ10-07** | **PASS** | Caught real root cause: `hashchange`/`EXIT_TO_GATEWAY` incremented reducer `transitionToken` without syncing `transitionTokenRef`, silently dropping `FINISH_RETURN_TO_MAP` forever; `.isig-progress-bar { pointer-events: auto }` intercepted clicks over the map; `.has-preview` locked pins with `pointer-events: none`. Fixed token sync + fail-safe effect + immediate `previewWorldId: null` on `RETURN_TO_MAP` + `950ms` hover/focus cooldown + `pointer-events: none !important` on exiting bars. Verified **`60/60`** round-trips (`10×` × 6 worlds, including mid-animation exit). |

## 2. QA Matrix & Verification

- **Unit & Governance:** PQ suite **`29/29` PASS**, Performance/Governance (`GOV-01..12`) **`25/25` PASS**, ESLint **`0` errors** (`5` pre-existing hook-deps warnings).
- **Dual Production Build:** `VITE_MARKETPLACE_ENABLED=false` PASS & `true` PASS (`11.82s`).
- **Mobile QA Matrix (6 worlds × 8 viewports × KO/VI):** **`96/96` PASS**, `0` failures, `0` console/page errors.
- **Desktop & Tablet Regression Lock (`768×1024` → `2560×1440`):** **`9/9` PASS**, `.isig-exit-veil: none`, Desktop/Tablet Hon Thom topbar & labels 100% preserved.
- **Map Return Stress Test (`390×844` KO touch):** **`60/60` PASS**, final `6개 권역 전체 보기 (6/6)`.
- **CPU 4× Throttling Scroll Perf (`Three Islands`):** `scrollCls: 0`, `avgFrameMs: 54.6ms` (`~18.3 FPS` headless software Chromium across 41 frames with full SVG `feDropShadow` filter).
- **Live Production (`https://superez.site`):** `8/8` routes HTTP `200`, Catalog API `200`, ViVu `200/200`, `index-CTwDLSN-.js` confirmed live, `12/12` Hero KO/VI + `PQ10-01..07` live evidence captured with `0` errors.

## 3. Direct Production URLs (6 Worlds)

- `01 Bắc đảo`: https://superez.site/destinations/phu-quoc#north-island
- `02 Trung tâm & Tây đảo`: https://superez.site/destinations/phu-quoc#west-coast
- `03 Đông đảo`: https://superez.site/destinations/phu-quoc#east-island
- `04 Nam đảo`: https://superez.site/destinations/phu-quoc#south-island
- `05 Hòn Thơm`: https://superez.site/destinations/phu-quoc#hon-thom
- `06 Cụm 3 đảo`: https://superez.site/destinations/phu-quoc#three-islands

## 4. Honest Limitations

- Physical iOS Safari / Android Chrome hardware verification pending Product Owner real-device check (never marked `OWNER_ACCEPTED`).
- WebKit automated engine not run in this round; Chromium emulation with `hasTouch: true, isMobile: true` used for all `96/96` + `60/60` runs.
- Monitoring log (`monitor_15m.log`) tracks 5 health intervals across 15+ minutes post-deploy (outside repo in evidence bundle).
