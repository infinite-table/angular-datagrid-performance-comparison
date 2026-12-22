# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-22T00:53:36.714Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.4 · NG-ZORRO Table 22.2.1
- 1,000,000 rows (data checksum `1000000:19e5eebe`) × 20 columns, identical data for every grid
- Chrome 136.0.7103.25 · headless · CPU throttling 1× · viewport 1400×1000
- 5 measured runs per grid per scenario (+1 warmup, discarded), interleaved, fresh browser context per run
- Linux 7.0.0-1018-aws x64 · Intel(R) Xeon(R) 6975P-C × 4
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
| Time to first rows painted (lower is better) | 525 ms (±11.3) | 80.5 ms (±2.28) | 586 ms (±3.60) | 527 ms (±5.13) | 84.2 ms (±3.37) | 6.52 × (6.17–6.68) **PrimeNG** | 0.90 × (0.87–0.91) **Infinite** | 1.00 × (0.96–1.02) ≈ | 6.24 × (5.88–6.52) **NG-ZORRO** |
| Time until settled (lower is better) | 550 ms (±12.0) | 80.5 ms (±2.28) | 692 ms (±26.4) | 527 ms (±5.13) | 109 ms (±3.95) | 6.84 × (6.47–7.01) **PrimeNG** | 0.80 × (0.74–0.81) **Infinite** | 1.04 × (1.01–1.07) **TanStack** | 5.03 × (4.75–5.22) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.18 ms (±0.11) | 8.38 ms (±0.23) | 6.41 ms (±0.49) | 7.59 ms (±3.13) | 7.65 ms (±0.43) | 0.38 × (0.36–0.40) **Infinite** | 0.50 × (0.46–0.56) **Infinite** | 0.42 × (0.27–0.82) **Infinite** | 0.42 × (0.39–0.45) **Infinite** |
| Main thread: style recalc (lower is better) | 6.03 ms (±0.29) | 4.99 ms (±0.06) | 11.7 ms (±0.46) | 2.15 ms (±0.41) | 6.81 ms (±0.29) | 1.21 × (1.18–1.31) **PrimeNG** | 0.52 × (0.49–0.56) **Infinite** | 2.81 × (2.02–3.04) **TanStack** | 0.89 × (0.84–0.99) **Infinite** |
| Main thread: all tasks (lower is better) | 568 ms (±10.0) | 82.1 ms (±2.36) | 643 ms (±9.97) | 529 ms (±5.13) | 204 ms (±7.72) | 6.92 × (6.54–7.04) **PrimeNG** | 0.88 × (0.86–0.90) **Infinite** | 1.07 × (1.04–1.09) **TanStack** | 2.79 × (2.60–2.86) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.8 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.07) | 170 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.53 × (0.53–0.53) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.07) | 155 MB (±0.00) | 14.2 MB (±0.00) | 42.0 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.59 × (0.59–0.59) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.41 × (1.34–1.41) **PrimeNG** | 0.07 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.97 × (0.92–0.97) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1400 ms (±52.9) | 1362 ms (±34.7) | 3246 ms (±75.1) | 3009 ms (±155) | 1122 ms (±57.6) | 1.03 × (0.98–1.09) ≈ | 0.43 × (0.41–0.46) **Infinite** | 0.47 × (0.44–0.51) **Infinite** | 1.25 × (1.19–1.37) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1402 ms (±52.8) | 1362 ms (±34.7) | 3246 ms (±75.1) | 3009 ms (±155) | 1122 ms (±57.6) | 1.03 × (0.98–1.10) ≈ | 0.43 × (0.42–0.46) **Infinite** | 0.47 × (0.44–0.51) **Infinite** | 1.25 × (1.19–1.37) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 573 ms (±27.8) | 273 ms (±5.11) | 3200 ms (±74.6) | 2860 ms (±85.1) | 1199 ms (±40.8) | 2.10 × (2.02–2.32) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.20 × (0.19–0.22) **Infinite** | 0.48 × (0.46–0.53) **Infinite** |
| Descending: click to settled (lower is better) | 573 ms (±27.8) | 273 ms (±5.11) | 3200 ms (±74.6) | 2860 ms (±85.1) | 1199 ms (±40.8) | 2.10 × (2.02–2.32) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.20 × (0.19–0.22) **Infinite** | 0.48 × (0.46–0.53) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 332 ms (±32.6) | – | 164 ms (±3.58) | 14.4 ms (±0.46) | 35.5 ms (±0.59) | – | 2.02 × (1.91–2.42) **AG Grid** | 23.1 × (21.6–27.8) **TanStack** | 9.34 × (8.93–11.2) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 546 ms (±25.1) | – | 164 ms (±3.58) | 14.4 ms (±0.46) | 35.5 ms (±0.59) | – | 3.32 × (3.21–3.62) **AG Grid** | 38.0 × (35.5–41.5) **TanStack** | 15.4 × (14.9–16.8) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1441 ms (±57.9) | 1492 ms (±29.5) | 3484 ms (±94.5) | 3011 ms (±155) | 1162 ms (±64.1) | 0.97 × (0.93–1.03) ≈ | 0.41 × (0.40–0.44) **Infinite** | 0.48 × (0.45–0.52) **Infinite** | 1.24 × (1.17–1.37) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 581 ms (±27.9) | 274 ms (±3.99) | 3204 ms (±74.8) | 2861 ms (±85.1) | 1200 ms (±40.8) | 2.12 × (2.07–2.34) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.20 × (0.20–0.22) **Infinite** | 0.48 × (0.47–0.53) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 341 ms (±33.1) | – | 168 ms (±3.61) | 10.9 ms (±0.45) | 36.3 ms (±0.58) | – | 2.03 × (1.93–2.44) **AG Grid** | 31.2 × (29.8–37.5) **TanStack** | 9.39 × (8.99–11.3) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 558 ms (±18.2) | 1148 ms (±34.9) | 3185 ms (±58.8) | 2702 ms (±78.6) | 939 ms (±23.2) | 0.49 × (0.46–0.52) **Infinite** | 0.18 × (0.17–0.18) **Infinite** | 0.21 × (0.19–0.21) **Infinite** | 0.59 × (0.56–0.62) **Infinite** |
| Ascending: click to settled (lower is better) | 560 ms (±18.3) | 1148 ms (±34.9) | 3185 ms (±58.8) | 2702 ms (±78.6) | 939 ms (±23.2) | 0.49 × (0.46–0.52) **Infinite** | 0.18 × (0.17–0.18) **Infinite** | 0.21 × (0.19–0.21) **Infinite** | 0.60 × (0.56–0.62) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 546 ms (±24.8) | 438 ms (±19.3) | 3243 ms (±82.4) | 2534 ms (±77.8) | 926 ms (±39.8) | 1.25 × (1.14–1.33) **PrimeNG** | 0.17 × (0.16–0.18) **Infinite** | 0.22 × (0.20–0.23) **Infinite** | 0.59 × (0.56–0.65) **Infinite** |
| Descending: click to settled (lower is better) | 546 ms (±24.8) | 438 ms (±19.3) | 3243 ms (±82.4) | 2534 ms (±77.8) | 926 ms (±39.8) | 1.25 × (1.14–1.33) **PrimeNG** | 0.17 × (0.16–0.18) **Infinite** | 0.22 × (0.20–0.23) **Infinite** | 0.59 × (0.56–0.65) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 363 ms (±34.0) | – | 168 ms (±2.83) | 14.9 ms (±0.43) | 35.3 ms (±0.67) | – | 2.16 × (1.94–2.45) **AG Grid** | 24.4 × (22.0–27.8) **TanStack** | 10.3 × (9.27–11.7) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 579 ms (±37.2) | – | 168 ms (±2.83) | 14.9 ms (±0.43) | 35.3 ms (±0.67) | – | 3.44 × (3.15–3.74) **AG Grid** | 39.0 × (35.6–42.5) **TanStack** | 16.4 × (15.0–17.8) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 609 ms (±24.1) | 1266 ms (±60.0) | 3414 ms (±27.8) | 2998 ms (±116) | 1068 ms (±31.1) | 0.48 × (0.44–0.51) **Infinite** | 0.18 × (0.17–0.18) **Infinite** | 0.20 × (0.18–0.21) **Infinite** | 0.57 × (0.52–0.59) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 556 ms (±24.4) | 549 ms (±20.8) | 3496 ms (±80.4) | 2535 ms (±76.4) | 1040 ms (±53.6) | 1.01 × (0.93–1.08) ≈ | 0.16 × (0.15–0.17) **Infinite** | 0.22 × (0.21–0.23) **Infinite** | 0.54 × (0.50–0.57) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 377 ms (±34.7) | – | 172 ms (±2.85) | 11.2 ms (±0.39) | 36.3 ms (±0.73) | – | 2.19 × (1.98–2.48) **AG Grid** | 33.5 × (30.2–38.7) **TanStack** | 10.4 × (9.37–11.7) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 27.7 ms (±1.17) | 34.9 ms (±0.70) | 24.4 ms (±0.82) | 18.7 ms (±0.53) | 17.6 ms (±0.92) | 0.79 × (0.77–0.86) **Infinite** | 1.13 × (1.09–1.23) **AG Grid** | 1.48 × (1.43–1.61) **TanStack** | 1.57 × (1.45–1.71) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 41.9 ms (±0.97) | 48.5 ms (±1.53) | 52.7 ms (±2.27) | 45.7 ms (±2.03) | 25.1 ms (±1.20) | 0.86 × (0.83–0.92) **Infinite** | 0.79 × (0.75–0.84) **Infinite** | 0.92 × (0.88–1.00) **Infinite** | 1.67 × (1.56–1.77) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 27.7 ms (±1.17) | 34.9 ms (±0.70) | 24.4 ms (±0.82) | 18.7 ms (±0.53) | 17.6 ms (±0.92) | 0.79 × (0.77–0.86) **Infinite** | 1.13 × (1.09–1.23) **AG Grid** | 1.48 × (1.43–1.61) **TanStack** | 1.57 × (1.45–1.71) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 416 ms (±5.95) | 458 ms (±5.68) | 434 ms (±5.00) | 386 ms (±5.35) | 273 ms (±9.92) | 0.91 × (0.89–0.93) **Infinite** | 0.96 × (0.93–0.97) **Infinite** | 1.08 × (1.05–1.10) **TanStack** | 1.52 × (1.42–1.56) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 61.1 % (±2.06) | 59.5 % (±0.43) | 56.0 % (±20.5) | 59.4 % (±18.1) | 50.8 % (±1.09) | 1.03 × (0.98–1.07) ≈ | 1.09 × (0.61–1.22) ≈ | 1.03 × (0.61–1.07) ≈ | 1.20 × (1.14–1.25) **Infinite** |
| Frames presented without main-thread update (lower is better) | 38.0 % (±2.08) | 40.5 % (±0.43) | 43.7 % (±20.4) | 40.3 % (±17.9) | 49.2 % (±1.09) | 0.94 × (0.90–1.03) ≈ | -5.66 (-11.6 to +38.0) ≈ | -2.23 (-3.69 to +38.0) ≈ | 0.77 × (0.74–0.85) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.38) | 0.00 % (±0.00) | 0.31 % (±0.14) | 0.32 % (±0.15) | 0.00 % (±0.00) | 0.00 (0.00 to +0.85) ≈ | -0.31 (-0.31 to +0.54) ≈ | -0.32 (-0.33 to +0.52) ≈ | 0.00 (0.00 to +0.85) ≈ |
| Main thread frame rate (rAF) (higher is better) | 56.8 fps (±1.55) | 43.3 fps (±0.33) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.31 × (1.27–1.37) **Infinite** | 0.95 × (0.92–0.99) **AG Grid** | 0.95 × (0.92–0.99) **TanStack** | 0.95 × (0.92–0.99) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 33.4 ms (±0.00) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 16.8 ms (±0.04) | 0.50 × (0.50–0.50) **Infinite** | 1.00 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.00 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 100 ms (±36.1) | 83.3 ms (±0.05) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.20 × (0.40–1.40) ≈ | 5.95 × (1.98–6.95) **AG Grid** | 5.95 × (1.98–6.95) **TanStack** | 5.95 × (1.98–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 2.82 % (±1.16) | 34.8 % (±0.23) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.08 × (0.03–0.12) **Infinite** | +2.82 (+1.09 to +4.09) **AG Grid** | +2.82 (+1.09 to +4.09) **TanStack** | +2.82 (+1.09 to +4.09) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 67.6 ms (±2.62) | 115 ms (±1.36) | 312 ms (±2.64) | 66.8 ms (±1.34) | 149 ms (±2.87) | 0.59 × (0.56–0.62) **Infinite** | 0.22 × (0.21–0.23) **Infinite** | 1.01 × (0.97–1.07) ≈ | 0.45 × (0.44–0.48) **Infinite** |
| Main thread: style recalc (lower is better) | 206 ms (±4.54) | 156 ms (±1.72) | 93.2 ms (±4.44) | 33.0 ms (±0.44) | 187 ms (±4.31) | 1.32 × (1.27–1.35) **PrimeNG** | 2.21 × (2.12–2.40) **AG Grid** | 6.25 × (6.00–6.43) **TanStack** | 1.10 × (1.06–1.14) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1365 ms (±23.8) | 1212 ms (±11.5) | 1194 ms (±19.5) | 851 ms (±12.6) | 1224 ms (±25.7) | 1.13 × (1.09–1.14) **PrimeNG** | 1.14 × (1.10–1.17) **AG Grid** | 1.61 × (1.55–1.64) **TanStack** | 1.12 × (1.08–1.15) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.0 % (±5.19) | 96.8 % (±0.42) | 100 % (±0.00) | 100 % (±0.00) | 81.9 % (±4.93) | 0.92 × (0.87–0.99) **PrimeNG** | 0.89 × (0.84–0.96) **AG Grid** | 0.89 × (0.84–0.96) **TanStack** | 1.09 × (1.02–1.25) **Infinite** |
| Frames presented without main-thread update (lower is better) | 11.0 % (±5.19) | 3.20 % (±0.42) | 0.00 % (±0.00) | 0.00 % (±0.00) | 18.1 % (±4.93) | 3.42 × (1.27–5.06) **PrimeNG** | +11.0 (+4.11 to +16.2) **AG Grid** | +11.0 (+4.11 to +16.2) **TanStack** | 0.61 × (0.22–0.90) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.8 ms (±0.04) | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 0.99 × (0.99–1.00) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 9.61 ms (±0.69) | 0.00 ms (±0.00) | 53.0 ms (±5.10) | 39.3 ms (±4.39) | 0.00 ms (±0.00) | +9.61 (+9.08 to +10.9) **PrimeNG** | 0.18 × (0.15–0.21) **Infinite** | 0.24 × (0.21–0.30) **Infinite** | +9.61 (+9.08 to +10.9) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 22.0 ms (±1.93) | 0.00 ms (±0.00) | 29.2 ms (±1.93) | 12.7 ms (±1.31) | 3.33 ms (±0.40) | +22.0 (+21.3 to +26.1) **PrimeNG** | 0.76 × (0.66–0.90) **Infinite** | 1.73 × (1.46–2.17) **TanStack** | 6.62 × (5.54–7.85) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 273 ms (±23.6) | 185 ms (±10.8) | 365 ms (±31.7) | 368 ms (±27.8) | 156 ms (±14.2) | 1.47 × (1.31–1.74) **PrimeNG** | 0.75 × (0.63–0.88) **Infinite** | 0.74 × (0.65–0.91) **Infinite** | 1.75 × (1.47–2.07) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.08 % (±0.80) | 1.77 % (±0.79) | 14.7 % (±0.73) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 10.4 % (±4.01) | 8.86 % (±3.96) | 89.6 % (±1.96) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±28.6) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+36.8 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.7 % (±1.97) | 11.1 % (±2.80) | 13.2 % (±2.08) | 98.6 % (±0.73) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 52.9 % (±4.33) | 3.70 % (±0.62) | 3.26 % (±1.24) | 59.9 % (±1.19) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 12.0 rows (±3.36) | 7.00 rows (±3.46) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.48) | 74.0 (±0.84) | 63.0 (±0.89) | 67.0 (±1.30) | 73.0 (±0.55) | 0.99 × (0.96–1.01) ≈ | 1.16 × (1.12–1.19) **Infinite** | 1.09 × (1.06–1.12) **Infinite** | 1.00 × (0.97–1.03) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 335 ms (±9.29) | 21.2 ms (±0.39) | 98.1 ms (±2.19) | 357 ms (±12.6) | 26.3 ms (±0.66) | 15.8 × (15.5–16.8) **PrimeNG** | 3.41 × (3.28–3.66) **AG Grid** | 0.94 × (0.89–0.99) **Infinite** | 12.7 × (12.3–13.5) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 444 ms (±12.6) | 28.9 ms (±1.77) | 107 ms (±1.88) | 459 ms (±5.23) | 32.3 ms (±2.20) | 15.3 × (13.5–15.8) **PrimeNG** | 4.13 × (3.94–4.26) **AG Grid** | 0.97 × (0.92–1.00) **Infinite** | 13.7 × (12.3–14.6) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 335 ms (±9.29) | 21.2 ms (±0.39) | 98.1 ms (±2.19) | 357 ms (±12.6) | 26.3 ms (±0.66) | 15.8 × (15.5–16.8) **PrimeNG** | 3.41 × (3.28–3.66) **AG Grid** | 0.94 × (0.89–0.99) **Infinite** | 12.7 × (12.3–13.5) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.53 ms (±0.23) | 19.0 ms (±1.17) | 2.62 ms (±0.20) | 4.13 ms (±0.32) | 9.66 ms (±1.77) | 0.13 × (0.12–0.15) **Infinite** | 0.97 × (0.85–1.09) ≈ | 0.61 × (0.54–0.71) **Infinite** | 0.26 × (0.22–0.36) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.22 ms (±0.03) | 8.90 ms (±0.33) | 1.38 ms (±0.06) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.03) **Infinite** | 0.16 × (0.14–0.19) **Infinite** | +0.22 (+0.20 to +0.27) **TanStack** | +0.22 (+0.20 to +0.27) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1846 ms (±27.8) | 198 ms (±2.76) | 638 ms (±11.3) | 1900 ms (±35.6) | 242 ms (±10.5) | 9.32 × (9.13–9.62) **PrimeNG** | 2.89 × (2.82–2.98) **AG Grid** | 0.97 × (0.94–0.99) **Infinite** | 7.64 × (7.37–8.31) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 514 ms (±12.4) | 1308 ms (±31.3) | 3519 ms (±217) | 2684 ms (±131) | 1050 ms (±27.5) | 0.39 × (0.38–0.41) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.19 × (0.17–0.20) **Infinite** | 0.49 × (0.46–0.50) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 642 ms (±13.3) | 1360 ms (±225) | 3616 ms (±209) | 2813 ms (±87.7) | 1088 ms (±29.5) | 0.47 × (0.35–0.48) **Infinite** | 0.18 × (0.16–0.19) **Infinite** | 0.23 × (0.21–0.23) **Infinite** | 0.59 × (0.57–0.61) **Infinite** |
| Update to settled (median of updates) (lower is better) | 514 ms (±12.4) | 1308 ms (±31.3) | 3519 ms (±217) | 2684 ms (±131) | 1050 ms (±27.5) | 0.39 × (0.38–0.41) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.19 × (0.17–0.20) **Infinite** | 0.49 × (0.46–0.50) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 8.91 ms (±0.60) | 22.1 ms (±14.9) | 13.1 ms (±0.37) | 10.9 ms (±3.87) | 12.2 ms (±0.32) | 0.40 × (0.16–0.44) **Infinite** | 0.68 × (0.62–0.74) **Infinite** | 0.82 × (0.46–0.90) **Infinite** | 0.73 × (0.67–0.80) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.19 ms (±0.05) | 15.9 ms (±0.98) | 0.15 ms (±0.02) | 0.00 ms (±0.00) | 6.74 ms (±0.48) | 0.01 × (0.01–0.02) **Infinite** | 1.28 × (1.02–1.88) **AG Grid** | +0.19 (+0.17 to +0.28) **TanStack** | 0.03 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2748 ms (±54.4) | 6929 ms (±230) | 17583 ms (±1021) | 13545 ms (±649) | 5537 ms (±123) | 0.40 × (0.38–0.42) **Infinite** | 0.16 × (0.14–0.16) **Infinite** | 0.20 × (0.19–0.21) **Infinite** | 0.50 × (0.47–0.51) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 306 ms (±4.25) | 70.5 ms (±0.61) | 231 ms (±5.39) | 983 ms (±9.27) | 54.5 ms (±0.91) | 4.33 × (4.28–4.42) **PrimeNG** | 1.32 × (1.29–1.37) **AG Grid** | 0.31 × (0.31–0.32) **Infinite** | 5.61 × (5.53–5.79) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 406 ms (±11.7) | 104 ms (±1.41) | 263 ms (±6.02) | 1281 ms (±13.0) | 57.6 ms (±1.15) | 3.91 × (3.77–4.08) **PrimeNG** | 1.55 × (1.49–1.61) **AG Grid** | 0.32 × (0.30–0.33) **Infinite** | 7.05 × (6.74–7.33) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 315 ms (±6.46) | 77.1 ms (±0.70) | 231 ms (±5.39) | 983 ms (±9.27) | 54.5 ms (±0.91) | 4.09 × (3.92–4.13) **PrimeNG** | 1.37 × (1.30–1.41) **AG Grid** | 0.32 × (0.31–0.33) **Infinite** | 5.79 × (5.57–5.96) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.15 ms (±0.29) | 23.7 ms (±0.54) | 4.32 ms (±0.17) | 5.56 ms (±0.39) | 8.26 ms (±0.60) | 0.17 × (0.17–0.20) **Infinite** | 0.96 × (0.89–1.08) ≈ | 0.75 × (0.66–0.84) **Infinite** | 0.50 × (0.48–0.62) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.45 ms (±0.02) | 16.2 ms (±0.64) | 3.21 ms (±0.16) | 0.71 ms (±0.04) | 0.55 ms (±0.02) | 0.03 × (0.03–0.03) **Infinite** | 0.14 × (0.13–0.16) **Infinite** | 0.64 × (0.58–0.68) **Infinite** | 0.82 × (0.76–0.88) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1710 ms (±47.3) | 467 ms (±6.76) | 1284 ms (±23.7) | 5365 ms (±35.4) | 460 ms (±2.14) | 3.66 × (3.49–3.76) **PrimeNG** | 1.33 × (1.27–1.39) **AG Grid** | 0.32 × (0.30–0.33) **Infinite** | 3.71 × (3.54–3.81) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 786 ms (±11.5) | 1025 ms (±32.8) | 0.77 × (0.74–0.82) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 978 ms (±11.5) | 1207 ms (±24.1) | 0.81 × (0.79–0.83) **Infinite** |
| Update to settled (median of updates) (lower is better) | 786 ms (±11.5) | 1025 ms (±32.8) | 0.77 × (0.74–0.82) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.37 ms (±0.10) | 2.24 ms (±0.17) | 0.61 × (0.55–0.69) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.34 ms (±0.03) | 0.00 ms (±0.00) | +0.34 (+0.29 to +0.37) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4108 ms (±185) | 5254 ms (±133) | 0.78 × (0.76–0.86) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 456 ms (±90.5) | 30.4 ms (±5.77) | 154 ms (±35.0) | 398 ms (±85.7) | 39.7 ms (±6.95) | 15.0 × (12.0–24.1) **PrimeNG** | 2.96 × (2.27–4.65) **AG Grid** | 1.15 × (0.78–1.54) ≈ | 11.5 × (10.1–18.1) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 369 ms (±17.4) | 21.1 ms (±3.21) | 92.0 ms (±2.27) | 437 ms (±14.8) | 51.4 ms (±4.13) | 17.5 × (13.1–18.8) **PrimeNG** | 4.00 × (3.80–4.30) **AG Grid** | 0.84 × (0.80–0.93) **Infinite** | 7.17 × (6.83–8.58) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.72 fps (±0.07) | 47.7 fps (±1.00) | 10.1 fps (±0.25) | 2.51 fps (±0.05) | 42.7 fps (±1.40) | 0.06 × (0.06–0.06) **PrimeNG** | 0.27 × (0.26–0.28) **AG Grid** | 1.08 × (1.05–1.13) **Infinite** | 0.06 × (0.06–0.07) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 482 ms (±18.2) | 30.7 ms (±2.01) | 116 ms (±3.37) | 559 ms (±22.1) | 29.1 ms (±2.31) | 15.7 × (13.8–16.6) **PrimeNG** | 4.16 × (3.88–4.38) **AG Grid** | 0.86 × (0.83–0.95) **Infinite** | 16.6 × (14.2–17.6) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 525 ms (±24.5) | 54.0 ms (±3.71) | 204 ms (±4.78) | 639 ms (±39.3) | 104 ms (±2.13) | 9.71 × (8.43–10.0) **PrimeNG** | 2.58 × (2.37–2.67) **AG Grid** | 0.82 × (0.76–0.93) **Infinite** | 5.05 × (4.65–5.25) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3661 ms (±72.7) | 0.00 ms (±0.00) | 2017 ms (±66.4) | 3778 ms (±68.5) | 105 ms (±25.5) | +3661 (+3610 to +3764) **PrimeNG** | 1.81 × (1.78–1.95) **AG Grid** | 0.97 × (0.93–1.00) **Infinite** | 34.9 × (26.0–49.0) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.49 ms (±0.32) | 577 ms (±2.41) | 22.1 ms (±3.59) | 7.57 ms (±0.20) | 194 ms (±10.1) | 0.01 × (0.01–0.01) **Infinite** | 0.25 × (0.18–0.27) **Infinite** | 0.72 × (0.70–0.79) **Infinite** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.21 ms (±0.02) | 276 ms (±4.23) | 11.3 ms (±0.24) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.02 × (0.02–0.02) **Infinite** | +0.21 (+0.20 to +0.23) **TanStack** | +0.21 (+0.20 to +0.23) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4437 ms (±93.0) | 3965 ms (±11.5) | 4134 ms (±35.0) | 4412 ms (±78.2) | 4011 ms (±9.24) | 1.12 × (1.11–1.16) **PrimeNG** | 1.07 × (1.06–1.11) **AG Grid** | 1.01 × (0.97–1.04) ≈ | 1.11 × (1.09–1.15) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1135 ms (±182) | 2039 ms (±135) | 7996 ms (±471) | 5190 ms (±342) | 1940 ms (±216) | 0.56 × (0.38–0.64) **Infinite** | 0.14 × (0.10–0.16) **Infinite** | 0.22 × (0.15–0.25) **Infinite** | 0.59 × (0.40–0.65) **Infinite** |
| Update delay, p95 (lower is better) | 547 ms (±15.0) | 1474 ms (±56.7) | 3766 ms (±46.7) | 2957 ms (±151) | 1137 ms (±48.3) | 0.37 × (0.37–0.41) **Infinite** | 0.15 × (0.14–0.15) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.48 × (0.45–0.51) **Infinite** |
| Frames committed per second (higher is better) | 1.75 fps (±0.10) | 0.66 fps (±0.02) | 0.17 fps (±0.01) | 0.33 fps (±0.01) | 0.84 fps (±0.03) | 2.64 × (2.31–2.68) **Infinite** | 10.5 × (9.17–11.2) **Infinite** | 5.36 × (4.68–5.56) **Infinite** | 2.08 × (1.81–2.21) **Infinite** |
| Gap between frames, p95 (lower is better) | 683 ms (±82.8) | 1578 ms (±60.0) | 7685 ms (±294) | 3156 ms (±147) | 1282 ms (±48.0) | 0.43 × (0.42–0.55) **Infinite** | 0.09 × (0.08–0.11) **Infinite** | 0.22 × (0.21–0.27) **Infinite** | 0.53 × (0.51–0.68) **Infinite** |
| Longest gap between frames (lower is better) | 694 ms (±116) | 1586 ms (±64.0) | 7862 ms (±302) | 3171 ms (±150) | 1302 ms (±51.2) | 0.44 × (0.42–0.60) **Infinite** | 0.09 × (0.08–0.12) **Infinite** | 0.22 × (0.21–0.30) **Infinite** | 0.53 × (0.52–0.73) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4482 ms (±166) | 5718 ms (±135) | 11825 ms (±470) | 8994 ms (±342) | 5608 ms (±218) | 0.78 × (0.73–0.82) **Infinite** | 0.38 × (0.35–0.39) **Infinite** | 0.50 × (0.46–0.53) **Infinite** | 0.80 × (0.74–0.83) **Infinite** |
| Main thread: layout (lower is better) | 14.5 ms (±0.62) | 25.4 ms (±1.99) | 12.7 ms (±0.82) | 6.35 ms (±0.04) | 16.7 ms (±2.73) | 0.57 × (0.48–0.59) **Infinite** | 1.14 × (1.05–1.31) **AG Grid** | 2.28 × (2.09–2.35) **TanStack** | 0.87 × (0.64–0.90) **Infinite** |
| Main thread: style recalc (lower is better) | 0.22 ms (±0.03) | 15.0 ms (±0.26) | 0.07 ms (±0.00) | 0.00 ms (±0.00) | 7.79 ms (±0.33) | 0.01 × (0.01–0.02) **Infinite** | 3.30 × (2.98–4.29) **AG Grid** | +0.22 (+0.20 to +0.28) **TanStack** | 0.03 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (lower is better) | 5118 ms (±182) | 6024 ms (±135) | 11977 ms (±471) | 9171 ms (±342) | 5921 ms (±216) | 0.85 × (0.79–0.89) **Infinite** | 0.43 × (0.40–0.44) **Infinite** | 0.56 × (0.52–0.60) **Infinite** | 0.86 × (0.80–0.89) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 406 ms (±61.7) | 116 ms (±14.5) | 315 ms (±82.1) | 1377 ms (±100) | 64.6 ms (±18.2) | 3.51 × (2.89–4.54) **PrimeNG** | 1.29 × (0.89–1.80) ≈ | 0.30 × (0.26–0.38) **Infinite** | 6.29 × (3.87–8.06) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 304 ms (±7.82) | 69.0 ms (±0.95) | 224 ms (±1.90) | 1153 ms (±21.5) | 49.1 ms (±1.27) | 4.40 × (4.29–4.59) **PrimeNG** | 1.36 × (1.32–1.42) **AG Grid** | 0.26 × (0.25–0.27) **Infinite** | 6.18 × (5.98–6.54) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.19 fps (±0.04) | 13.7 fps (±0.14) | 4.01 fps (±0.06) | 0.93 fps (±0.02) | 19.1 fps (±0.38) | 0.23 × (0.23–0.24) **PrimeNG** | 0.80 × (0.77–0.81) **AG Grid** | 3.42 × (3.33–3.55) **Infinite** | 0.17 × (0.16–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 406 ms (±8.90) | 80.2 ms (±3.59) | 308 ms (±10.6) | 1290 ms (±30.0) | 59.0 ms (±1.10) | 5.05 × (4.63–5.30) **PrimeNG** | 1.32 × (1.31–1.43) **AG Grid** | 0.31 × (0.30–0.33) **Infinite** | 6.88 × (6.80–7.25) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 429 ms (±8.76) | 124 ms (±2.80) | 585 ms (±7.46) | 1307 ms (±37.7) | 81.9 ms (±6.63) | 3.46 × (3.34–3.60) **PrimeNG** | 0.73 × (0.71–0.75) **Infinite** | 0.33 × (0.31–0.34) **Infinite** | 5.24 × (4.47–5.38) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3483 ms (±59.1) | 581 ms (±30.4) | 3393 ms (±57.0) | 5078 ms (±100) | 71.5 ms (±15.4) | 6.00 × (5.92–6.76) **PrimeNG** | 1.03 × (1.00–1.06) ≈ | 0.69 × (0.66–0.71) **Infinite** | 48.7 × (38.9–72.0) **NG-ZORRO** |
| Main thread: layout (lower is better) | 10.3 ms (±0.48) | 225 ms (±10.9) | 13.1 ms (±0.20) | 4.77 ms (±0.18) | 95.9 ms (±1.79) | 0.05 × (0.04–0.05) **Infinite** | 0.79 × (0.76–0.85) **Infinite** | 2.16 × (1.99–2.33) **TanStack** | 0.11 × (0.10–0.12) **Infinite** |
| Main thread: style recalc (lower is better) | 0.94 ms (±0.05) | 117 ms (±3.43) | 6.58 ms (±0.10) | 0.66 ms (±0.06) | 2.37 ms (±0.17) | 0.01 × (0.01–0.01) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 1.43 × (1.25–1.63) **TanStack** | 0.40 × (0.37–0.47) **Infinite** |
| Main thread: all tasks (lower is better) | 4389 ms (±61.7) | 4110 ms (±14.1) | 4296 ms (±82.6) | 5358 ms (±105) | 4043 ms (±18.0) | 1.07 × (1.06–1.10) **PrimeNG** | 1.02 × (0.99–1.05) ≈ | 0.82 × (0.79–0.84) **Infinite** | 1.09 × (1.07–1.11) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1349 ms (±26.1) | 1486 ms (±96.3) | 0.91 × (0.83–0.98) **Infinite** |
| Update delay, p95 (lower is better) | 817 ms (±12.4) | 1046 ms (±28.2) | 0.78 × (0.74–0.80) **Infinite** |
| Frames committed per second (higher is better) | 1.13 fps (±0.01) | 0.91 fps (±0.02) | 1.23 × (1.21–1.26) **Infinite** |
| Gap between frames, p95 (lower is better) | 1029 ms (±12.5) | 1208 ms (±34.0) | 0.85 × (0.80–0.86) **Infinite** |
| Longest gap between frames (lower is better) | 1040 ms (±15.7) | 1241 ms (±41.2) | 0.84 × (0.78–0.85) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4949 ms (±30.2) | 5196 ms (±96.2) | 0.95 × (0.93–0.97) **Infinite** |
| Main thread: layout (lower is better) | 1.55 ms (±0.04) | 1.94 ms (±0.09) | 0.80 × (0.76–0.88) **Infinite** |
| Main thread: style recalc (lower is better) | 0.23 ms (±0.03) | 0.00 ms (±0.00) | +0.23 (+0.21 to +0.28) **TanStack** |
| Main thread: all tasks (lower is better) | 5332 ms (±27.9) | 5467 ms (±96.4) | 0.98 × (0.95–1.00) **Infinite** |
