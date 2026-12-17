# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-17T22:19:42.737Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
- 1,000,000 rows (data checksum `1000000:19e5eebe`) × 20 columns, identical data for every grid
- Chrome 136.0.7103.25 · headless · CPU throttling 1× · viewport 1400×1000
- 5 measured runs per grid per scenario (+1 warmup, discarded), interleaved, fresh browser context per run
- Linux 7.0.0-1020-azure x64 · AMD EPYC 9V45 96-Core Processor × 4
- Served from http://localhost:5580/
- Grid body: 759-760 px high, with the same number of rows in view in every grid (to get there, the setup made the boxes taller: Infinite +24 px, AG Grid +3 px, TanStack +2 px)

The "Infinite vs ..." columns compare Infinite Table with one other grid: the ratio of the medians (Infinite / other, so < 1 means Infinite has the lower value), its 95% bootstrap confidence interval, and the grid that does better. A grid is only named when the interval excludes 1; "≈" means no significant difference. When the other grid has zeros among its values (e.g. 0% blank samples) a ratio means nothing, so the difference of the medians (Infinite − other) and its interval are shown instead, and a grid is only named when that interval excludes 0.

# 1,000,000 rows

Scroll range - browsers cap element sizes (Chrome ~16.7M-33.5M px, depending on the version), so a grid has to map the scrollbar onto the rows when the content is taller than that. One that doesn't can't reach its last rows: its scrolling results are for the rows it can reach, and the same wheel gesture goes over fewer rows in it.

| | Infinite | PrimeNG | AG Grid | TanStack | NG-ZORRO |
|---|---:|---:|---:|---:|---:|
| Last row reachable with the scrollbar | yes (1,000,000) | **no** - stops at row 838,881 | yes (1,000,000) | **no** - stops at row 838,860 | **no** - stops at row 838,861 |
| Native scroll range | 31,999,240 px | 33,553,632 px | 31,999,240 px | 33,553,630 px | 33,553,668 px |
| Content px per scrollbar px | 1.250 | 1.000 | 1.250 | 1.000 | 1.000 |

## mount - 1,000,000 rows

Mount the grid with all the rows (data already in memory). "Visible" = from setState to the end of the first frame committed with the whole viewport (first/last visible row and column) showing the right content. "Settled" = until the first frame committed after the grid's last DOM mutation. Memory = what the grid retains after GC: the JS heap and the ArrayBuffers it adds (after mount - before mount), plus all of the page's WebAssembly memory - nothing but a grid would use WebAssembly on these pages, so it is all the grid's, rows it copied before the mount included.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Time to first rows painted (lower is better) | 436 ms (±7.66) | 77.2 ms (±2.20) | 471 ms (±7.37) | 512 ms (±15.8) | 76.8 ms (±3.00) | 5.65 × (5.49–5.97) **PrimeNG** | 0.93 × (0.90–0.94) **Infinite** | 0.85 × (0.80–0.87) **Infinite** | 5.68 × (5.52–6.16) **NG-ZORRO** |
| Time until settled (lower is better) | 459 ms (±8.17) | 77.2 ms (±2.20) | 575 ms (±7.42) | 512 ms (±15.8) | 102 ms (±4.65) | 5.95 × (5.78–6.29) **PrimeNG** | 0.80 × (0.78–0.82) **Infinite** | 0.90 × (0.84–0.91) **Infinite** | 4.51 × (4.37–4.95) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.00 ms (±0.11) | 8.25 ms (±0.14) | 5.21 ms (±0.14) | 3.33 ms (±0.20) | 6.84 ms (±0.13) | 0.36 × (0.35–0.39) **Infinite** | 0.58 × (0.55–0.62) **Infinite** | 0.90 × (0.80–0.97) **Infinite** | 0.44 × (0.43–0.47) **Infinite** |
| Main thread: style recalc (lower is better) | 5.80 ms (±0.22) | 4.88 ms (±0.04) | 10.5 ms (±0.14) | 1.85 ms (±0.30) | 7.00 ms (±0.63) | 1.19 × (1.15–1.26) **PrimeNG** | 0.55 × (0.53–0.59) **Infinite** | 3.13 × (2.64–4.00) **TanStack** | 0.83 × (0.70–0.89) **Infinite** |
| Main thread: all tasks (lower is better) | 477 ms (±7.31) | 78.6 ms (±2.07) | 482 ms (±8.30) | 528 ms (±17.0) | 177 ms (±2.25) | 6.07 × (5.87–6.32) **PrimeNG** | 0.99 × (0.96–1.01) ≈ | 0.90 × (0.85–0.92) **Infinite** | 2.69 × (2.60–2.73) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 304 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.8–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.30 × (0.30–0.30) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 288 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.34 × (1.34–1.40) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.96) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1409 ms (±51.6) | 1419 ms (±125) | 2950 ms (±63.8) | 3750 ms (±94.9) | 1289 ms (±53.1) | 0.99 × (0.93–1.18) ≈ | 0.48 × (0.46–0.51) **Infinite** | 0.38 × (0.36–0.40) **Infinite** | 1.09 × (1.02–1.16) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1411 ms (±51.6) | 1419 ms (±125) | 2950 ms (±63.8) | 3750 ms (±94.9) | 1289 ms (±53.1) | 0.99 × (0.93–1.18) ≈ | 0.48 × (0.46–0.51) **Infinite** | 0.38 × (0.36–0.40) **Infinite** | 1.09 × (1.02–1.17) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 578 ms (±40.7) | 252 ms (±4.65) | 3067 ms (±128) | 3832 ms (±119) | 1308 ms (±78.6) | 2.29 × (2.08–2.49) **PrimeNG** | 0.19 × (0.17–0.21) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.44 × (0.39–0.48) **Infinite** |
| Descending: click to settled (lower is better) | 578 ms (±40.7) | 252 ms (±4.65) | 3067 ms (±128) | 3832 ms (±119) | 1308 ms (±78.6) | 2.29 × (2.08–2.49) **PrimeNG** | 0.19 × (0.17–0.21) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.44 × (0.39–0.48) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 285 ms (±54.0) | – | 136 ms (±3.69) | 15.8 ms (±0.31) | 32.5 ms (±0.23) | – | 2.10 × (1.88–2.92) **AG Grid** | 18.0 × (16.2–25.0) **TanStack** | 8.79 × (7.86–12.2) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 497 ms (±56.7) | – | 136 ms (±3.69) | 15.8 ms (±0.31) | 32.5 ms (±0.23) | – | 3.66 × (3.42–4.52) **AG Grid** | 31.5 × (29.4–38.8) **TanStack** | 15.3 × (14.3–18.9) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1454 ms (±55.3) | 1520 ms (±128) | 3173 ms (±97.0) | 3752 ms (±94.8) | 1352 ms (±54.4) | 0.96 × (0.90–1.14) ≈ | 0.46 × (0.43–0.49) **Infinite** | 0.39 × (0.37–0.41) **Infinite** | 1.08 × (1.01–1.14) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 592 ms (±44.5) | 253 ms (±4.62) | 3070 ms (±128) | 3833 ms (±119) | 1308 ms (±78.7) | 2.34 × (2.09–2.54) **PrimeNG** | 0.19 × (0.17–0.21) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.45 × (0.40–0.49) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 290 ms (±55.6) | – | 139 ms (±3.67) | 10.1 ms (±0.43) | 33.4 ms (±0.23) | – | 2.09 × (1.90–2.93) **AG Grid** | 28.8 × (26.4–40.3) **TanStack** | 8.70 × (7.89–12.2) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 479 ms (±33.1) | 1138 ms (±43.3) | 2631 ms (±33.1) | 3093 ms (±273) | 804 ms (±51.1) | 0.42 × (0.40–0.48) **Infinite** | 0.18 × (0.18–0.21) **Infinite** | 0.15 × (0.13–0.17) **Infinite** | 0.60 × (0.53–0.67) **Infinite** |
| Ascending: click to settled (lower is better) | 481 ms (±33.2) | 1138 ms (±43.3) | 2631 ms (±33.1) | 3093 ms (±273) | 804 ms (±51.1) | 0.42 × (0.40–0.48) **Infinite** | 0.18 × (0.18–0.21) **Infinite** | 0.16 × (0.13–0.18) **Infinite** | 0.60 × (0.53–0.68) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 504 ms (±35.1) | 361 ms (±4.23) | 2741 ms (±60.1) | 2905 ms (±84.7) | 829 ms (±94.0) | 1.40 × (1.28–1.52) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.17 × (0.16–0.19) **Infinite** | 0.61 × (0.50–0.69) **Infinite** |
| Descending: click to settled (lower is better) | 504 ms (±35.1) | 361 ms (±4.23) | 2741 ms (±60.1) | 2905 ms (±84.7) | 829 ms (±94.0) | 1.40 × (1.28–1.52) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.17 × (0.16–0.19) **Infinite** | 0.61 × (0.50–0.69) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 343 ms (±47.9) | – | 135 ms (±5.92) | 15.8 ms (±0.32) | 32.2 ms (±1.71) | – | 2.54 × (1.92–2.80) **AG Grid** | 21.7 × (16.5–23.9) **TanStack** | 10.6 × (8.07–11.7) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 548 ms (±45.4) | – | 135 ms (±5.92) | 15.8 ms (±0.32) | 32.2 ms (±1.71) | – | 4.05 × (3.55–4.35) **AG Grid** | 34.7 × (30.4–37.1) **TanStack** | 17.0 × (14.6–18.3) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 525 ms (±39.7) | 1223 ms (±30.2) | 2856 ms (±77.0) | 3443 ms (±279) | 917 ms (±63.3) | 0.43 × (0.41–0.49) **Infinite** | 0.18 × (0.18–0.21) **Infinite** | 0.15 × (0.14–0.19) **Infinite** | 0.57 × (0.51–0.67) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 511 ms (±37.9) | 455 ms (±41.4) | 2954 ms (±52.4) | 2906 ms (±84.8) | 914 ms (±137) | 1.12 × (0.94–1.25) ≈ | 0.17 × (0.16–0.19) **Infinite** | 0.18 × (0.16–0.20) **Infinite** | 0.56 × (0.43–0.63) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 358 ms (±51.1) | – | 138 ms (±2.17) | 10.1 ms (±0.27) | 33.3 ms (±1.68) | – | 2.59 × (1.99–2.91) **AG Grid** | 35.4 × (27.3–39.8) **TanStack** | 10.7 × (8.28–12.1) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 24.8 ms (±1.16) | 32.9 ms (±0.71) | 21.6 ms (±0.64) | 16.7 ms (±0.44) | 16.2 ms (±0.38) | 0.75 × (0.71–0.81) **Infinite** | 1.14 × (1.05–1.22) **AG Grid** | 1.48 × (1.40–1.60) **TanStack** | 1.53 × (1.44–1.63) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 34.2 ms (±4.55) | 44.9 ms (±1.63) | 38.8 ms (±1.91) | 43.0 ms (±2.73) | 21.7 ms (±1.27) | 0.76 × (0.71–0.97) **Infinite** | 0.88 × (0.81–1.13) ≈ | 0.80 × (0.76–1.02) ≈ | 1.57 × (1.48–2.01) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 24.8 ms (±1.16) | 32.9 ms (±0.71) | 21.6 ms (±0.64) | 16.7 ms (±0.44) | 16.2 ms (±0.38) | 0.75 × (0.71–0.81) **Infinite** | 1.14 × (1.05–1.22) **AG Grid** | 1.48 × (1.40–1.60) **TanStack** | 1.53 × (1.44–1.63) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 347 ms (±12.8) | 414 ms (±4.95) | 379 ms (±21.6) | 382 ms (±14.1) | 236 ms (±4.87) | 0.84 × (0.81–0.89) **Infinite** | 0.91 × (0.82–0.97) **Infinite** | 0.91 × (0.87–0.98) **Infinite** | 1.47 × (1.43–1.56) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 64.3 % (±9.27) | 60.0 % (±0.15) | 56.2 % (±2.69) | 62.0 % (±17.0) | 53.9 % (±21.3) | 1.07 × (1.04–1.40) **Infinite** | 1.14 × (1.11–1.50) **Infinite** | 1.04 × (0.64–1.36) ≈ | 1.19 × (0.64–1.56) ≈ |
| Frames presented without main-thread update (lower is better) | 35.1 % (±9.27) | 40.0 % (±0.15) | 43.3 % (±2.72) | 37.6 % (±16.8) | 46.1 % (±21.3) | 0.88 × (0.38–0.92) **Infinite** | 0.81 × (0.35–0.85) **Infinite** | -2.51 (-22.4 to +35.1) ≈ | -11.0 (-30.9 to +35.1) ≈ |
| Frames dropped (lower is better) | 0.56 % (±0.00) | 0.00 % (±0.00) | 0.31 % (±0.22) | 0.34 % (±0.15) | 0.00 % (±0.00) | +0.56 (+0.56 to +0.56) **PrimeNG** | +0.25 (-0.06 to +0.56) ≈ | +0.22 (+0.22 to +0.56) **TanStack** | +0.56 (+0.56 to +0.56) **NG-ZORRO** |
| Main thread frame rate (rAF) (higher is better) | 57.1 fps (±0.67) | 44.2 fps (±0.04) | 60.0 fps (±0.14) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.29 × (1.28–1.32) **Infinite** | 0.95 × (0.95–0.97) **AG Grid** | 0.95 × (0.95–0.97) **TanStack** | 0.95 × (0.95–0.97) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.04) | 33.4 ms (±0.00) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 0.50 × (0.50–0.50) **Infinite** | 1.01 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 66.5 ms (±14.0) | 66.7 ms (±0.04) | 16.8 ms (±7.38) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (0.75–1.25) ≈ | 3.96 × (2.00–4.96) **AG Grid** | 3.96 × (2.97–4.96) **TanStack** | 3.96 × (2.97–4.96) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 2.27 % (±1.12) | 33.6 % (±0.22) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.07 × (0.07–0.14) **Infinite** | +2.27 (+1.73 to +4.55) **AG Grid** | +2.27 (+2.21 to +4.55) **TanStack** | +2.27 (+2.21 to +4.55) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 77.3 ms (±2.68) | 119 ms (±1.07) | 331 ms (±10.9) | 80.3 ms (±4.13) | 168 ms (±7.42) | 0.65 × (0.62–0.68) **Infinite** | 0.23 × (0.22–0.24) **Infinite** | 0.96 × (0.89–1.03) ≈ | 0.46 × (0.42–0.48) **Infinite** |
| Main thread: style recalc (lower is better) | 232 ms (±5.81) | 160 ms (±3.84) | 117 ms (±6.37) | 42.1 ms (±2.09) | 214 ms (±11.5) | 1.46 × (1.39–1.55) **PrimeNG** | 1.98 × (1.91–2.21) **AG Grid** | 5.51 × (5.16–5.85) **TanStack** | 1.08 × (0.98–1.15) ≈ |
| Main thread: all tasks (lower is better) | 1469 ms (±17.1) | 1207 ms (±23.9) | 1505 ms (±126) | 987 ms (±63.8) | 1405 ms (±60.3) | 1.22 × (1.18–1.25) **PrimeNG** | 0.98 × (0.94–1.18) ≈ | 1.49 × (1.36–1.63) **TanStack** | 1.05 × (0.97–1.07) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 88.7 % (±5.09) | 96.7 % (±0.00) | 100 % (±0.00) | 82.6 % (±9.94) | 82.2 % (±0.79) | 0.92 × (0.84–0.99) **PrimeNG** | 0.89 × (0.81–0.96) **AG Grid** | 1.07 × (0.88–1.16) ≈ | 1.08 × (0.99–1.17) ≈ |
| Frames presented without main-thread update (lower is better) | 11.1 % (±4.65) | 3.28 % (±0.00) | 0.00 % (±0.00) | 16.7 % (±9.42) | 17.8 % (±0.79) | 3.39 × (1.28–5.28) **PrimeNG** | +11.1 (+4.20 to +17.3) **AG Grid** | -5.56 (-12.5 to +11.3) ≈ | 0.62 × (0.24–0.97) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.71) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.71 % (±0.59) | 0.00 % (±0.00) | 0.00 (0.00 to +1.30) ≈ | 0.00 (0.00 to +1.30) ≈ | -0.71 (-1.42 to +1.28) ≈ | 0.00 (0.00 to +1.30) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.8 ms (±0.05) | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 0.99 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.6 ms (±0.51) | 0.00 ms (±0.00) | 71.5 ms (±2.02) | 52.1 ms (±2.70) | 0.00 ms (±0.00) | +11.6 (+10.9 to +12.3) **PrimeNG** | 0.16 × (0.15–0.17) **Infinite** | 0.22 × (0.20–0.24) **Infinite** | +11.6 (+10.9 to +12.3) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 26.5 ms (±1.04) | 0.00 ms (±0.00) | 33.6 ms (±0.49) | 16.8 ms (±0.50) | 4.21 ms (±0.35) | +26.5 (+24.6 to +27.4) **PrimeNG** | 0.79 × (0.73–0.81) **Infinite** | 1.57 × (1.46–1.63) **TanStack** | 6.29 × (5.55–6.79) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 332 ms (±16.9) | 222 ms (±18.3) | 473 ms (±15.0) | 453 ms (±26.5) | 191 ms (±12.4) | 1.50 × (1.33–1.67) **PrimeNG** | 0.70 × (0.63–0.73) **Infinite** | 0.73 × (0.66–0.77) **Infinite** | 1.73 × (1.56–1.86) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.31 % (±0.42) | 3.04 % (±0.81) | 14.0 % (±0.57) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 11.5 % (±2.12) | 15.2 % (±4.04) | 89.3 % (±1.03) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 38.9 % (±22.3) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +61.1 (+38.9 to +100) **Infinite** |

## correctness-horizontal - 1,000,000 rows

Same kind of horizontal wheel gesture. After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 100 % (±0.00) | 100 % (±0.00) | 100 % (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |

## visual-blank-vertical - 1,000,000 rows

Fast vertical wheel gesture (20000px/s) while recording what the compositor actually displays (CDP screencast). Each frame is checked for blank areas: vertical runs of the body with no text where rows should be. Unlike the correctness probe, this also catches the compositor scrolling ahead of the main thread. Screencast capture skips frames under load and adds overhead - compare the grids, not absolute numbers.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.7 % (±3.35) | 9.23 % (±3.19) | 12.5 % (±1.55) | 97.3 % (±1.55) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 53.7 % (±2.65) | 3.48 % (±0.33) | 5.46 % (±1.38) | 59.5 % (±1.05) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 12.0 rows (±2.95) | 12.0 rows (±3.24) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.30) | 75.0 (±0.89) | 65.0 (±0.00) | 65.0 (±1.92) | 73.0 (±0.45) | 0.97 × (0.95–1.00) ≈ | 1.12 × (1.09–1.14) **Infinite** | 1.12 × (1.09–1.20) **Infinite** | 1.00 × (0.97–1.01) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 259 ms (±21.6) | 19.9 ms (±0.53) | 67.6 ms (±1.36) | 378 ms (±7.85) | 23.9 ms (±0.37) | 13.0 × (12.9–15.5) **PrimeNG** | 3.83 × (3.72–4.40) **AG Grid** | 0.68 × (0.66–0.79) **Infinite** | 10.8 × (10.6–12.5) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 391 ms (±28.8) | 26.0 ms (±9.68) | 82.0 ms (±1.45) | 565 ms (±11.1) | 27.8 ms (±1.00) | 15.0 × (8.40–18.7) **PrimeNG** | 4.77 × (4.65–5.50) **AG Grid** | 0.69 × (0.68–0.82) **Infinite** | 14.1 × (13.7–16.2) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 259 ms (±21.6) | 19.9 ms (±0.53) | 67.6 ms (±1.36) | 378 ms (±7.85) | 23.9 ms (±0.37) | 13.0 × (12.9–15.5) **PrimeNG** | 3.83 × (3.72–4.40) **AG Grid** | 0.68 × (0.66–0.79) **Infinite** | 10.8 × (10.6–12.5) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.34 ms (±0.16) | 18.0 ms (±2.23) | 2.70 ms (±0.22) | 3.99 ms (±0.09) | 7.68 ms (±0.25) | 0.13 × (0.11–0.15) **Infinite** | 0.87 × (0.74–0.98) **Infinite** | 0.59 × (0.57–0.66) **Infinite** | 0.30 × (0.29–0.34) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.18 ms (±0.03) | 9.25 ms (±1.07) | 1.30 ms (±0.10) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.03) **Infinite** | 0.14 × (0.12–0.19) **Infinite** | +0.18 (+0.16 to +0.24) **TanStack** | +0.18 (+0.16 to +0.24) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1560 ms (±118) | 167 ms (±11.5) | 477 ms (±8.26) | 2128 ms (±46.3) | 274 ms (±11.5) | 9.33 × (8.18–10.9) **PrimeNG** | 3.27 × (3.22–3.77) **AG Grid** | 0.73 × (0.72–0.86) **Infinite** | 5.69 × (5.33–6.53) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 439 ms (±14.1) | 1370 ms (±29.7) | 3272 ms (±167) | 3951 ms (±348) | 1159 ms (±42.3) | 0.32 × (0.31–0.33) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.11 × (0.10–0.12) **Infinite** | 0.38 × (0.35–0.40) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 564 ms (±23.5) | 1413 ms (±34.8) | 3325 ms (±210) | 4387 ms (±269) | 1219 ms (±30.3) | 0.40 × (0.37–0.41) **Infinite** | 0.17 × (0.15–0.18) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.46 × (0.42–0.49) **Infinite** |
| Update to settled (median of updates) (lower is better) | 439 ms (±14.1) | 1370 ms (±29.7) | 3272 ms (±167) | 3951 ms (±348) | 1159 ms (±42.3) | 0.32 × (0.31–0.33) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.11 × (0.10–0.12) **Infinite** | 0.38 × (0.35–0.40) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 9.86 ms (±0.83) | 20.2 ms (±0.79) | 12.9 ms (±0.29) | 10.9 ms (±17.1) | 12.6 ms (±0.50) | 0.49 × (0.42–0.54) **Infinite** | 0.76 × (0.68–0.85) **Infinite** | 0.90 × (0.20–1.06) ≈ | 0.78 × (0.70–0.87) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.22 ms (±0.00) | 16.4 ms (±4.67) | 0.14 ms (±0.01) | 0.00 ms (±0.00) | 6.47 ms (±0.18) | 0.01 × (0.01–0.01) **Infinite** | 1.58 × (1.46–1.68) **AG Grid** | +0.22 (+0.22 to +0.23) **TanStack** | 0.03 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2395 ms (±162) | 7135 ms (±96.1) | 16511 ms (±802) | 20930 ms (±1062) | 6060 ms (±189) | 0.34 × (0.32–0.37) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.11 × (0.11–0.13) **Infinite** | 0.40 × (0.37–0.43) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 234 ms (±12.1) | 57.0 ms (±1.93) | 220 ms (±6.28) | 1347 ms (±33.6) | 41.5 ms (±0.63) | 4.10 × (3.83–4.57) **PrimeNG** | 1.06 × (1.04–1.18) **AG Grid** | 0.17 × (0.17–0.19) **Infinite** | 5.64 × (5.52–6.28) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 350 ms (±33.7) | 85.2 ms (±3.18) | 238 ms (±15.4) | 1501 ms (±23.7) | 44.2 ms (±0.84) | 4.11 × (3.61–4.66) **PrimeNG** | 1.47 × (1.27–1.66) **AG Grid** | 0.23 × (0.21–0.26) **Infinite** | 7.92 × (7.06–8.98) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 252 ms (±9.78) | 63.5 ms (±1.73) | 220 ms (±6.28) | 1347 ms (±33.6) | 41.5 ms (±0.63) | 3.96 × (3.67–4.15) **PrimeNG** | 1.14 × (1.09–1.21) **AG Grid** | 0.19 × (0.18–0.20) **Infinite** | 6.06 × (5.74–6.35) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.35 ms (±0.22) | 23.8 ms (±1.38) | 4.37 ms (±0.18) | 5.02 ms (±0.16) | 7.24 ms (±0.48) | 0.18 × (0.16–0.20) **Infinite** | 1.00 × (0.93–1.09) ≈ | 0.87 × (0.82–0.95) **Infinite** | 0.60 × (0.56–0.68) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.43 ms (±0.07) | 15.4 ms (±0.49) | 3.10 ms (±0.18) | 0.71 ms (±0.03) | 0.47 ms (±0.03) | 0.03 × (0.02–0.04) **Infinite** | 0.14 × (0.12–0.18) **Infinite** | 0.61 × (0.54–0.80) **Infinite** | 0.92 × (0.80–1.21) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 1384 ms (±38.1) | 397 ms (±8.57) | 1202 ms (±31.7) | 6264 ms (±98.9) | 372 ms (±12.2) | 3.49 × (3.30–3.56) **PrimeNG** | 1.15 × (1.09–1.19) **AG Grid** | 0.22 × (0.21–0.23) **Infinite** | 3.72 × (3.51–3.92) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 847 ms (±48.8) | 1692 ms (±11.4) | 0.50 × (0.49–0.56) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1040 ms (±76.4) | 1967 ms (±66.8) | 0.53 × (0.48–0.59) **Infinite** |
| Update to settled (median of updates) (lower is better) | 847 ms (±48.8) | 1692 ms (±11.4) | 0.50 × (0.49–0.56) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.32 ms (±0.04) | 2.11 ms (±0.08) | 0.63 × (0.59–0.66) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.28 ms (±0.03) | 0.00 ms (±0.00) | +0.28 (+0.28 to +0.34) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4639 ms (±199) | 8707 ms (±189) | 0.53 × (0.51–0.57) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 522 ms (±71.9) | 34.8 ms (±7.32) | 111 ms (±19.0) | 741 ms (±81.9) | 31.4 ms (±7.70) | 15.0 × (12.0–23.1) **PrimeNG** | 4.71 × (3.90–7.09) **AG Grid** | 0.70 × (0.58–0.85) **Infinite** | 16.6 × (11.7–20.8) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 315 ms (±30.1) | 16.3 ms (±1.18) | 59.3 ms (±2.01) | 442 ms (±11.8) | 42.9 ms (±11.6) | 19.3 × (17.1–22.5) **PrimeNG** | 5.32 × (4.84–6.20) **AG Grid** | 0.71 × (0.65–0.83) **Infinite** | 7.35 × (5.14–9.01) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.27 fps (±0.23) | 54.7 fps (±1.30) | 15.7 fps (±0.17) | 2.33 fps (±0.04) | 44.1 fps (±0.75) | 0.06 × (0.05–0.06) **PrimeNG** | 0.21 × (0.18–0.22) **AG Grid** | 1.40 × (1.24–1.51) **Infinite** | 0.07 × (0.07–0.08) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 426 ms (±23.3) | 29.1 ms (±1.09) | 74.2 ms (±2.50) | 596 ms (±26.7) | 34.2 ms (±3.09) | 14.6 × (14.4–16.4) **PrimeNG** | 5.74 × (5.50–6.42) **AG Grid** | 0.71 × (0.66–0.80) **Infinite** | 12.5 × (11.4–14.4) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 446 ms (±44.5) | 48.2 ms (±10.8) | 137 ms (±1.71) | 629 ms (±38.0) | 116 ms (±22.1) | 9.26 × (6.23–11.3) **PrimeNG** | 3.27 × (3.17–3.98) **AG Grid** | 0.71 × (0.63–0.86) **Infinite** | 3.85 × (2.83–4.70) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3551 ms (±71.6) | 0.00 ms (±0.00) | 804 ms (±36.9) | 4096 ms (±83.6) | 96.5 ms (±32.9) | +3551 (+3497 to +3659) **PrimeNG** | 4.42 × (4.03–4.56) **AG Grid** | 0.87 × (0.83–0.89) **Infinite** | 36.8 × (24.7–59.5) **NG-ZORRO** |
| Main thread: layout (lower is better) | 6.80 ms (±0.56) | 592 ms (±5.06) | 36.2 ms (±0.55) | 8.11 ms (±0.27) | 236 ms (±11.9) | 0.01 × (0.01–0.01) **Infinite** | 0.19 × (0.16–0.20) **Infinite** | 0.84 × (0.72–0.90) **Infinite** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.19 ms (±0.01) | 290 ms (±7.09) | 17.1 ms (±0.37) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.19 (+0.18 to +0.20) **TanStack** | +0.19 (+0.18 to +0.20) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4510 ms (±70.1) | 3798 ms (±56.3) | 4089 ms (±19.0) | 4722 ms (±82.0) | 4007 ms (±9.49) | 1.19 × (1.16–1.22) **PrimeNG** | 1.10 × (1.08–1.12) **AG Grid** | 0.96 × (0.93–0.98) **Infinite** | 1.13 × (1.10–1.15) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 759 ms (±150) | 2298 ms (±388) | 6591 ms (±261) | 7817 ms (±1683) | 2235 ms (±262) | 0.33 × (0.30–0.54) **Infinite** | 0.12 × (0.10–0.16) **Infinite** | 0.10 × (0.08–0.16) **Infinite** | 0.34 × (0.30–0.47) **Infinite** |
| Update delay, p95 (lower is better) | 471 ms (±42.0) | 1529 ms (±103) | 3436 ms (±61.0) | 3764 ms (±245) | 1203 ms (±47.1) | 0.31 × (0.30–0.38) **Infinite** | 0.14 × (0.13–0.16) **Infinite** | 0.13 × (0.12–0.15) **Infinite** | 0.39 × (0.38–0.47) **Infinite** |
| Frames committed per second (higher is better) | 2.11 fps (±0.17) | 0.64 fps (±0.04) | 0.19 fps (±0.00) | 0.24 fps (±0.02) | 0.80 fps (±0.04) | 3.31 × (2.58–3.38) **Infinite** | 11.2 × (9.44–11.6) **Infinite** | 8.94 × (7.02–9.12) **Infinite** | 2.62 × (2.17–2.71) **Infinite** |
| Gap between frames, p95 (lower is better) | 597 ms (±28.1) | 1665 ms (±119) | 6876 ms (±145) | 4569 ms (±229) | 1329 ms (±48.8) | 0.36 × (0.35–0.43) **Infinite** | 0.09 × (0.08–0.10) **Infinite** | 0.13 × (0.13–0.15) **Infinite** | 0.45 × (0.44–0.50) **Infinite** |
| Longest gap between frames (lower is better) | 625 ms (±26.4) | 1681 ms (±122) | 7053 ms (±146) | 4596 ms (±222) | 1346 ms (±44.8) | 0.37 × (0.36–0.44) **Infinite** | 0.09 × (0.09–0.10) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.46 × (0.45–0.50) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4046 ms (±187) | 5983 ms (±386) | 10421 ms (±261) | 11623 ms (±1659) | 5908 ms (±263) | 0.68 × (0.66–0.80) **Infinite** | 0.39 × (0.37–0.42) **Infinite** | 0.35 × (0.32–0.47) **Infinite** | 0.68 × (0.66–0.76) **Infinite** |
| Main thread: layout (lower is better) | 16.7 ms (±0.81) | 26.3 ms (±0.64) | 13.2 ms (±27.4) | 6.84 ms (±1.88) | 16.8 ms (±0.48) | 0.63 × (0.57–0.67) **Infinite** | 1.26 × (0.22–1.31) ≈ | 2.44 × (1.74–3.78) **TanStack** | 0.99 × (0.89–1.05) ≈ |
| Main thread: style recalc (lower is better) | 0.23 ms (±0.04) | 15.7 ms (±0.72) | 0.07 ms (±0.01) | 0.00 ms (±0.00) | 8.21 ms (±0.61) | 0.01 × (0.01–0.02) **Infinite** | 3.55 × (2.72–4.26) **AG Grid** | +0.23 (+0.18 to +0.28) **TanStack** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (lower is better) | 4740 ms (±150) | 6279 ms (±442) | 10573 ms (±261) | 11798 ms (±1683) | 6220 ms (±262) | 0.75 × (0.72–0.87) **Infinite** | 0.45 × (0.43–0.48) **Infinite** | 0.40 × (0.37–0.55) **Infinite** | 0.76 × (0.74–0.83) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 380 ms (±56.1) | 98.3 ms (±13.1) | 333 ms (±46.8) | 2321 ms (±545) | 81.6 ms (±19.3) | 3.87 × (3.23–5.29) **PrimeNG** | 1.14 × (0.88–1.37) ≈ | 0.16 × (0.14–0.34) **Infinite** | 4.66 × (3.84–8.41) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 251 ms (±15.6) | 57.7 ms (±0.67) | 217 ms (±6.62) | 1277 ms (±74.2) | 44.7 ms (±8.50) | 4.35 × (3.94–4.57) **PrimeNG** | 1.16 × (1.04–1.23) **AG Grid** | 0.20 × (0.17–0.21) **Infinite** | 5.62 × (4.00–5.94) **NG-ZORRO** |
| Frames committed per second (higher is better) | 4.13 fps (±0.19) | 16.9 fps (±0.18) | 4.17 fps (±0.12) | 0.79 fps (±0.01) | 23.4 fps (±0.51) | 0.24 × (0.23–0.26) **PrimeNG** | 0.99 × (0.91–1.04) ≈ | 5.25 × (4.87–5.50) **Infinite** | 0.18 × (0.16–0.19) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 337 ms (±23.0) | 65.4 ms (±11.8) | 290 ms (±31.2) | 1528 ms (±60.6) | 53.7 ms (±8.42) | 5.15 × (3.68–5.84) **PrimeNG** | 1.16 × (1.00–1.37) **AG Grid** | 0.22 × (0.20–0.25) **Infinite** | 6.27 × (4.94–7.23) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 360 ms (±17.4) | 102 ms (±5.75) | 540 ms (±10.1) | 1557 ms (±73.0) | 178 ms (±28.5) | 3.52 × (3.13–3.79) **PrimeNG** | 0.67 × (0.63–0.72) **Infinite** | 0.23 × (0.22–0.25) **Infinite** | 2.02 × (1.90–2.95) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3226 ms (±66.8) | 78.1 ms (±29.1) | 3361 ms (±56.2) | 6016 ms (±519) | 147 ms (±54.1) | 41.3 × (24.8–55.7) **PrimeNG** | 0.96 × (0.93–1.00) **Infinite** | 0.54 × (0.52–0.66) **Infinite** | 21.9 × (15.1–50.0) **NG-ZORRO** |
| Main thread: layout (lower is better) | 13.0 ms (±0.56) | 264 ms (±7.55) | 14.7 ms (±1.44) | 4.87 ms (±0.32) | 133 ms (±7.10) | 0.05 × (0.05–0.05) **Infinite** | 0.88 × (0.73–0.96) **Infinite** | 2.66 × (2.53–3.04) **TanStack** | 0.10 × (0.09–0.11) **Infinite** |
| Main thread: style recalc (lower is better) | 1.10 ms (±0.09) | 138 ms (±4.87) | 6.94 ms (±0.27) | 0.64 ms (±0.06) | 2.51 ms (±0.18) | 0.01 × (0.01–0.01) **Infinite** | 0.16 × (0.14–0.17) **Infinite** | 1.70 × (1.44–2.02) **TanStack** | 0.44 × (0.38–0.50) **Infinite** |
| Main thread: all tasks (lower is better) | 4363 ms (±56.0) | 4229 ms (±69.5) | 4315 ms (±46.6) | 6303 ms (±541) | 4061 ms (±18.3) | 1.03 × (1.02–1.07) **PrimeNG** | 1.01 × (0.99–1.03) ≈ | 0.69 × (0.68–0.85) **Infinite** | 1.07 × (1.06–1.09) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1592 ms (±74.8) | 2724 ms (±164) | 0.58 × (0.53–0.63) **Infinite** |
| Update delay, p95 (lower is better) | 841 ms (±16.3) | 1590 ms (±84.8) | 0.53 × (0.48–0.55) **Infinite** |
| Frames committed per second (higher is better) | 1.08 fps (±0.01) | 0.60 fps (±0.01) | 1.80 × (1.76–1.87) **Infinite** |
| Gap between frames, p95 (lower is better) | 1074 ms (±35.6) | 1718 ms (±114) | 0.63 × (0.55–0.66) **Infinite** |
| Longest gap between frames (lower is better) | 1089 ms (±48.0) | 1719 ms (±132) | 0.63 × (0.55–0.68) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5184 ms (±72.6) | 6489 ms (±164) | 0.80 × (0.77–0.82) **Infinite** |
| Main thread: layout (lower is better) | 1.53 ms (±0.12) | 1.66 ms (±0.03) | 0.92 × (0.87–1.06) ≈ |
| Main thread: style recalc (lower is better) | 0.22 ms (±0.01) | 0.00 ms (±0.00) | +0.22 (+0.22 to +0.25) **TanStack** |
| Main thread: all tasks (lower is better) | 5584 ms (±77.7) | 6705 ms (±164) | 0.83 × (0.80–0.86) **Infinite** |
