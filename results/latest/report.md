# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-22T23:24:10.066Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.7 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 401 ms (±10.6) | 71.2 ms (±4.23) | 495 ms (±6.13) | 241 ms (±4.33) | 73.8 ms (±3.04) | 5.64 × (5.03–5.86) **PrimeNG** | 0.81 × (0.79–0.84) **Infinite** | 1.66 × (1.60–1.71) **TanStack** | 5.44 × (5.16–5.75) **NG-ZORRO** |
| Time until settled (lower is better) | 424 ms (±10.6) | 71.2 ms (±4.23) | 598 ms (±6.19) | 241 ms (±4.33) | 98.9 ms (±3.34) | 5.96 × (5.32–6.20) **PrimeNG** | 0.71 × (0.69–0.73) **Infinite** | 1.76 × (1.70–1.81) **TanStack** | 4.29 × (4.08–4.47) **NG-ZORRO** |
| Main thread: layout (lower is better) | 2.87 ms (±0.12) | 7.95 ms (±0.30) | 5.13 ms (±1.33) | 3.55 ms (±0.45) | 6.69 ms (±0.28) | 0.36 × (0.34–0.39) **Infinite** | 0.56 × (0.35–0.61) **Infinite** | 0.81 × (0.65–0.88) **Infinite** | 0.43 × (0.40–0.47) **Infinite** |
| Main thread: style recalc (lower is better) | 5.95 ms (±0.38) | 4.77 ms (±0.11) | 10.7 ms (±0.23) | 2.21 ms (±0.31) | 7.09 ms (±0.43) | 1.25 × (1.16–1.39) **PrimeNG** | 0.56 × (0.52–0.61) **Infinite** | 2.68 × (2.38–3.51) **TanStack** | 0.84 × (0.78–0.97) **Infinite** |
| Main thread: all tasks (lower is better) | 446 ms (±11.0) | 72.7 ms (±4.26) | 504 ms (±6.36) | 370 ms (±5.79) | 175 ms (±6.16) | 6.14 × (5.49–6.41) **PrimeNG** | 0.89 × (0.86–0.92) **Infinite** | 1.20 × (1.17–1.25) **TanStack** | 2.54 × (2.42–2.68) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 138 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.8–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.65 × (0.65–0.66) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 123 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.74 × (0.74–0.74) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.35 × (1.34–1.41) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.97) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1290 ms (±29.1) | 1208 ms (±53.0) | 2668 ms (±304) | 1056 ms (±48.0) | 1158 ms (±76.1) | 1.07 × (0.99–1.12) ≈ | 0.48 × (0.39–0.50) **Infinite** | 1.22 × (1.11–1.27) **TanStack** | 1.11 × (0.98–1.16) ≈ |
| Ascending: click to settled (lower is better) | 1292 ms (±29.0) | 1208 ms (±53.0) | 2668 ms (±304) | 1056 ms (±48.0) | 1158 ms (±76.1) | 1.07 × (1.00–1.12) ≈ | 0.48 × (0.39–0.50) **Infinite** | 1.22 × (1.11–1.27) **TanStack** | 1.12 × (0.99–1.16) ≈ |
| Descending: click to sorted rows painted (lower is better) | 533 ms (±25.8) | 248 ms (±45.4) | 2655 ms (±149) | 1022 ms (±125) | 1142 ms (±118) | 2.15 × (1.53–2.33) **PrimeNG** | 0.20 × (0.18–0.22) **Infinite** | 0.52 × (0.42–0.57) **Infinite** | 0.47 × (0.38–0.51) **Infinite** |
| Descending: click to settled (lower is better) | 533 ms (±25.8) | 248 ms (±45.4) | 2655 ms (±149) | 1022 ms (±125) | 1142 ms (±118) | 2.15 × (1.53–2.33) **PrimeNG** | 0.20 × (0.18–0.22) **Infinite** | 0.52 × (0.42–0.57) **Infinite** | 0.47 × (0.38–0.51) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 275 ms (±14.0) | – | 132 ms (±2.05) | 15.9 ms (±0.21) | 32.5 ms (±5.05) | – | 2.08 × (2.00–2.29) **AG Grid** | 17.3 × (16.7–18.9) **TanStack** | 8.45 × (6.35–9.23) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 481 ms (±15.0) | – | 132 ms (±2.05) | 15.9 ms (±0.21) | 32.5 ms (±5.05) | – | 3.64 × (3.56–3.93) **AG Grid** | 30.3 × (29.8–32.4) **TanStack** | 14.8 × (11.1–15.9) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1333 ms (±30.2) | 1324 ms (±53.6) | 2856 ms (±294) | 1296 ms (±45.8) | 1207 ms (±86.6) | 1.01 × (0.93–1.05) ≈ | 0.47 × (0.38–0.49) **Infinite** | 1.03 × (0.96–1.08) ≈ | 1.10 × (0.98–1.15) ≈ |
| Descending: main thread, all tasks (lower is better) | 539 ms (±27.9) | 249 ms (±45.8) | 2658 ms (±149) | 1256 ms (±162) | 1143 ms (±118) | 2.17 × (1.54–2.37) **PrimeNG** | 0.20 × (0.18–0.22) **Infinite** | 0.43 × (0.35–0.47) **Infinite** | 0.47 × (0.39–0.52) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 281 ms (±18.2) | – | 134 ms (±2.34) | 9.80 ms (±0.51) | 33.6 ms (±1.89) | – | 2.09 × (2.00–2.37) **AG Grid** | 28.7 × (26.1–32.6) **TanStack** | 8.35 × (7.59–9.39) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 437 ms (±29.3) | 1035 ms (±77.1) | 2395 ms (±144) | 815 ms (±37.3) | 734 ms (±53.0) | 0.42 × (0.37–0.48) **Infinite** | 0.18 × (0.16–0.21) **Infinite** | 0.54 × (0.51–0.61) **Infinite** | 0.59 × (0.53–0.68) **Infinite** |
| Ascending: click to settled (lower is better) | 439 ms (±29.3) | 1035 ms (±77.1) | 2395 ms (±144) | 815 ms (±37.3) | 734 ms (±53.0) | 0.42 × (0.37–0.48) **Infinite** | 0.18 × (0.16–0.21) **Infinite** | 0.54 × (0.51–0.61) **Infinite** | 0.60 × (0.53–0.68) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 471 ms (±45.2) | 373 ms (±8.91) | 2584 ms (±242) | 700 ms (±27.0) | 748 ms (±53.5) | 1.26 × (1.14–1.45) **PrimeNG** | 0.18 × (0.16–0.21) **Infinite** | 0.67 × (0.59–0.77) **Infinite** | 0.63 × (0.56–0.72) **Infinite** |
| Descending: click to settled (lower is better) | 471 ms (±45.2) | 373 ms (±8.91) | 2584 ms (±242) | 700 ms (±27.0) | 748 ms (±53.5) | 1.26 × (1.14–1.45) **PrimeNG** | 0.18 × (0.16–0.21) **Infinite** | 0.67 × (0.59–0.77) **Infinite** | 0.63 × (0.56–0.72) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 306 ms (±29.0) | – | 136 ms (±2.64) | 16.1 ms (±0.20) | 32.5 ms (±0.93) | – | 2.25 × (2.11–2.64) **AG Grid** | 19.0 × (17.9–22.4) **TanStack** | 9.40 × (8.83–11.0) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 514 ms (±32.4) | – | 136 ms (±2.64) | 16.1 ms (±0.20) | 32.5 ms (±0.93) | – | 3.77 × (3.65–4.26) **AG Grid** | 32.0 × (30.9–36.1) **TanStack** | 15.8 × (15.3–17.8) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 476 ms (±31.7) | 1130 ms (±82.6) | 2630 ms (±136) | 816 ms (±37.3) | 853 ms (±40.7) | 0.42 × (0.37–0.48) **Infinite** | 0.18 × (0.17–0.21) **Infinite** | 0.58 × (0.55–0.67) **Infinite** | 0.56 × (0.52–0.64) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 474 ms (±44.8) | 478 ms (±50.3) | 2808 ms (±248) | 920 ms (±20.8) | 851 ms (±76.7) | 0.99 × (0.83–1.14) ≈ | 0.17 × (0.15–0.19) **Infinite** | 0.52 × (0.46–0.59) **Infinite** | 0.56 × (0.47–0.64) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 313 ms (±31.7) | – | 139 ms (±3.05) | 10.0 ms (±0.35) | 33.6 ms (±1.02) | – | 2.26 × (2.12–2.70) **AG Grid** | 31.3 × (29.4–37.3) **TanStack** | 9.34 × (8.77–11.2) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 25.4 ms (±0.43) | 34.1 ms (±1.01) | 22.9 ms (±0.81) | 17.7 ms (±0.59) | 17.0 ms (±0.68) | 0.75 × (0.72–0.78) **Infinite** | 1.11 × (1.04–1.14) **AG Grid** | 1.43 × (1.37–1.51) **TanStack** | 1.50 × (1.42–1.57) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 32.7 ms (±3.10) | 45.9 ms (±1.58) | 43.1 ms (±0.76) | 34.6 ms (±1.48) | 21.9 ms (±1.01) | 0.71 × (0.67–0.85) **Infinite** | 0.76 × (0.72–0.91) **Infinite** | 0.95 × (0.88–1.13) ≈ | 1.49 × (1.41–1.78) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 25.4 ms (±0.43) | 34.1 ms (±1.01) | 22.9 ms (±0.81) | 17.7 ms (±0.59) | 17.0 ms (±0.68) | 0.75 × (0.72–0.78) **Infinite** | 1.11 × (1.04–1.14) **AG Grid** | 1.43 × (1.37–1.51) **TanStack** | 1.50 × (1.42–1.57) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 360 ms (±4.95) | 416 ms (±7.01) | 391 ms (±2.82) | 321 ms (±9.23) | 239 ms (±2.34) | 0.86 × (0.84–0.88) **Infinite** | 0.92 × (0.90–0.93) **Infinite** | 1.12 × (1.06–1.14) **TanStack** | 1.51 × (1.47–1.54) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 70.9 % (±10.6) | 60.0 % (±0.34) | 55.4 % (±2.52) | 100 % (±23.3) | 53.0 % (±1.33) | 1.18 × (1.02–1.42) **Infinite** | 1.28 × (1.09–1.56) **Infinite** | 0.71 × (0.61–1.37) ≈ | 1.34 × (1.15–1.61) **Infinite** |
| Frames presented without main-thread update (lower is better) | 28.6 % (±10.8) | 40.0 % (±0.34) | 43.5 % (±2.65) | 0.00 % (±23.1) | 47.0 % (±1.33) | 0.71 × (0.35–0.97) **Infinite** | 0.66 × (0.32–0.89) **Infinite** | +28.6 (-21.5 to +38.7) ≈ | 0.61 × (0.30–0.83) **Infinite** |
| Frames dropped (lower is better) | 0.56 % (±0.31) | 0.00 % (±0.00) | 0.31 % (±0.42) | 0.00 % (±0.17) | 0.00 % (±0.00) | +0.56 (0.00 to +0.57) ≈ | 1.83 × (0.00–2.03) ≈ | +0.56 (-0.31 to +0.57) ≈ | +0.56 (0.00 to +0.57) ≈ |
| Main thread frame rate (rAF) (higher is better) | 56.8 fps (±1.50) | 44.2 fps (±0.33) | 60.0 fps (±0.43) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.28 × (1.24–1.32) **Infinite** | 0.95 × (0.91–0.97) **AG Grid** | 0.95 × (0.91–0.97) **TanStack** | 0.95 × (0.91–0.97) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±4.76) | 33.4 ms (±0.00) | 16.7 ms (±0.03) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 0.50 × (0.50–0.77) **Infinite** | 1.01 × (1.00–1.55) ≈ | 1.01 × (1.00–1.55) ≈ | 1.01 × (1.00–1.55) ≈ |
| Worst rAF frame interval (lower is better) | 66.8 ms (±23.6) | 66.7 ms (±0.04) | 16.8 ms (±22.3) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.75) ≈ | 3.98 × (1.00–6.95) **AG Grid** | 3.98 × (3.96–6.95) **TanStack** | 3.98 × (3.96–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 3.41 % (±1.58) | 33.6 % (±0.53) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.10 × (0.05–0.16) **Infinite** | +3.41 (+1.66 to +5.29) **AG Grid** | +3.41 (+1.66 to +5.29) **TanStack** | +3.41 (+1.66 to +5.29) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 75.6 ms (±6.72) | 123 ms (±3.38) | 324 ms (±19.7) | 74.3 ms (±10.4) | 158 ms (±16.6) | 0.61 × (0.57–0.71) **Infinite** | 0.23 × (0.21–0.28) **Infinite** | 1.02 × (0.81–1.19) ≈ | 0.48 × (0.39–0.55) **Infinite** |
| Main thread: style recalc (lower is better) | 239 ms (±22.1) | 166 ms (±6.26) | 99.3 ms (±17.4) | 44.2 ms (±4.08) | 201 ms (±29.2) | 1.44 × (1.26–1.61) **PrimeNG** | 2.41 × (1.82–2.94) **AG Grid** | 5.40 × (4.70–6.51) **TanStack** | 1.19 × (0.88–1.34) ≈ |
| Main thread: all tasks (lower is better) | 1391 ms (±139) | 1156 ms (±84.4) | 1326 ms (±104) | 861 ms (±132) | 1273 ms (±168) | 1.20 × (1.03–1.40) **PrimeNG** | 1.05 × (0.97–1.27) ≈ | 1.62 × (1.26–1.97) **TanStack** | 1.09 × (0.85–1.27) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 88.9 % (±4.22) | 96.7 % (±0.01) | 100 % (±4.17) | 100 % (±8.82) | 82.3 % (±0.44) | 0.92 × (0.88–0.98) **PrimeNG** | 0.89 × (0.85–0.98) **AG Grid** | 0.89 × (0.85–1.11) ≈ | 1.08 × (1.03–1.16) **Infinite** |
| Frames presented without main-thread update (lower is better) | 11.1 % (±4.22) | 3.28 % (±0.01) | 0.00 % (±3.79) | 0.00 % (±8.50) | 17.7 % (±0.44) | 3.39 × (1.49–4.55) **PrimeNG** | +11.1 (+2.64 to +14.9) **AG Grid** | +11.1 (-7.90 to +14.9) ≈ | 0.63 × (0.28–0.84) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.38) | 0.00 % (±0.31) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.85 to 0.00) ≈ | 0.00 (-0.70 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.8 ms (±0.05) | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 0.99 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.9 ms (±0.30) | 0.00 ms (±0.00) | 77.6 ms (±3.48) | 53.7 ms (±1.43) | 0.00 ms (±0.00) | +11.9 (+11.5 to +12.3) **PrimeNG** | 0.15 × (0.14–0.16) **Infinite** | 0.22 × (0.21–0.23) **Infinite** | +11.9 (+11.5 to +12.3) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 27.3 ms (±0.79) | 0.00 ms (±0.00) | 35.3 ms (±0.66) | 17.6 ms (±0.35) | 5.10 ms (±0.06) | +27.3 (+27.0 to +28.9) **PrimeNG** | 0.77 × (0.76–0.82) **Infinite** | 1.54 × (1.51–1.64) **TanStack** | 5.35 × (5.27–5.68) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 338 ms (±12.3) | 247 ms (±6.80) | 507 ms (±10.7) | 460 ms (±14.4) | 224 ms (±4.33) | 1.37 × (1.32–1.47) **PrimeNG** | 0.67 × (0.64–0.71) **Infinite** | 0.73 × (0.70–0.79) **Infinite** | 1.51 × (1.46–1.62) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 1.84 % (±0.65) | 2.78 % (±0.85) | 14.4 % (±0.30) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 9.21 % (±3.27) | 13.9 % (±4.23) | 89.3 % (±1.89) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±6.59) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+85.3 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.4 % (±3.11) | 10.9 % (±0.90) | 14.3 % (±3.92) | 97.3 % (±1.94) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 53.5 % (±3.14) | 3.36 % (±0.39) | 4.51 % (±1.91) | 59.1 % (±0.61) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 12.0 rows (±1.14) | 13.0 rows (±3.51) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.30) | 75.0 (±0.55) | 65.0 (±0.84) | 65.0 (±3.08) | 73.0 (±0.45) | 0.97 × (0.95–1.00) ≈ | 1.12 × (1.09–1.16) **Infinite** | 1.12 × (1.06–1.20) **Infinite** | 1.00 × (0.97–1.01) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 292 ms (±51.9) | 20.4 ms (±0.25) | 69.2 ms (±1.09) | 209 ms (±5.04) | 25.2 ms (±0.79) | 14.4 × (11.7–17.8) **PrimeNG** | 4.22 × (3.47–5.23) **AG Grid** | 1.40 × (1.15–1.76) **TanStack** | 11.6 × (9.52–14.7) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 431 ms (±35.6) | 27.0 ms (±1.20) | 84.7 ms (±2.42) | 356 ms (±23.2) | 28.4 ms (±23.1) | 16.0 × (13.8–17.8) **PrimeNG** | 5.09 × (4.41–5.56) **AG Grid** | 1.21 × (1.05–1.35) **TanStack** | 15.2 × (5.42–16.5) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 292 ms (±51.9) | 20.4 ms (±0.25) | 69.2 ms (±1.09) | 209 ms (±5.04) | 25.2 ms (±0.79) | 14.4 × (11.7–17.8) **PrimeNG** | 4.22 × (3.47–5.23) **AG Grid** | 1.40 × (1.15–1.76) **TanStack** | 11.6 × (9.52–14.7) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.59 ms (±0.15) | 18.8 ms (±0.69) | 3.02 ms (±0.17) | 4.53 ms (±0.97) | 7.51 ms (±7.53) | 0.14 × (0.13–0.15) **Infinite** | 0.86 × (0.80–0.96) **Infinite** | 0.57 × (0.38–0.63) **Infinite** | 0.35 × (0.11–0.38) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.21 ms (±0.04) | 9.15 ms (±0.25) | 1.45 ms (±0.09) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.03) **Infinite** | 0.15 × (0.11–0.18) **Infinite** | +0.21 (+0.16 to +0.26) **TanStack** | +0.21 (+0.16 to +0.26) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1742 ms (±194) | 174 ms (±3.02) | 480 ms (±8.54) | 1176 ms (±13.5) | 298 ms (±14.4) | 10.0 × (8.43–11.0) **PrimeNG** | 3.63 × (3.05–3.96) **AG Grid** | 1.48 × (1.24–1.61) **TanStack** | 5.85 × (4.82–6.61) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 479 ms (±21.0) | 1450 ms (±112) | 3287 ms (±205) | 973 ms (±48.7) | 1155 ms (±64.6) | 0.33 × (0.30–0.37) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.49 × (0.45–0.53) **Infinite** | 0.41 × (0.38–0.45) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 586 ms (±23.0) | 1517 ms (±120) | 3334 ms (±273) | 1210 ms (±43.0) | 1255 ms (±79.1) | 0.39 × (0.36–0.44) **Infinite** | 0.18 × (0.16–0.20) **Infinite** | 0.48 × (0.45–0.51) **Infinite** | 0.47 × (0.45–0.54) **Infinite** |
| Update to settled (median of updates) (lower is better) | 479 ms (±21.0) | 1450 ms (±112) | 3287 ms (±205) | 973 ms (±48.7) | 1155 ms (±64.6) | 0.33 × (0.30–0.37) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.49 × (0.45–0.53) **Infinite** | 0.41 × (0.38–0.45) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.3 ms (±0.44) | 20.7 ms (±0.73) | 13.7 ms (±4.43) | 11.1 ms (±1.77) | 12.8 ms (±0.50) | 0.50 × (0.47–0.54) **Infinite** | 0.75 × (0.44–0.84) **Infinite** | 0.93 × (0.71–1.05) ≈ | 0.81 × (0.78–0.90) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.23 ms (±0.01) | 18.2 ms (±7.50) | 0.14 ms (±0.00) | 0.00 ms (±0.00) | 6.85 ms (±0.75) | 0.01 × (0.01–0.01) **Infinite** | 1.67 × (1.59–1.81) **AG Grid** | +0.23 (+0.23 to +0.25) **TanStack** | 0.03 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2509 ms (±93.0) | 7469 ms (±463) | 16493 ms (±963) | 5152 ms (±103) | 5968 ms (±326) | 0.34 × (0.30–0.36) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.49 × (0.46–0.51) **Infinite** | 0.42 × (0.39–0.46) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 225 ms (±11.1) | 58.4 ms (±1.19) | 221 ms (±8.83) | 298 ms (±17.6) | 42.9 ms (±1.62) | 3.85 × (3.59–4.14) **PrimeNG** | 1.02 × (0.93–1.10) ≈ | 0.75 × (0.70–0.83) **Infinite** | 5.24 × (4.88–5.63) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 340 ms (±22.0) | 86.0 ms (±1.25) | 249 ms (±3.25) | 423 ms (±11.4) | 45.6 ms (±1.31) | 3.95 × (3.76–4.43) **PrimeNG** | 1.37 × (1.30–1.53) **AG Grid** | 0.80 × (0.76–0.90) **Infinite** | 7.46 × (7.10–8.36) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 238 ms (±9.65) | 66.4 ms (±2.04) | 221 ms (±8.83) | 298 ms (±17.6) | 42.9 ms (±1.62) | 3.57 × (3.38–3.79) **PrimeNG** | 1.08 × (0.98–1.14) ≈ | 0.80 × (0.75–0.88) **Infinite** | 5.54 × (5.25–5.89) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.36 ms (±0.38) | 22.8 ms (±0.50) | 4.40 ms (±0.14) | 5.49 ms (±0.48) | 7.29 ms (±0.72) | 0.19 × (0.17–0.21) **Infinite** | 0.99 × (0.90–1.08) ≈ | 0.79 × (0.67–0.88) **Infinite** | 0.60 × (0.50–0.68) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.43 ms (±0.02) | 15.7 ms (±0.82) | 3.17 ms (±0.18) | 0.74 ms (±0.03) | 0.51 ms (±0.02) | 0.03 × (0.02–0.03) **Infinite** | 0.14 × (0.12–0.14) **Infinite** | 0.59 × (0.52–0.62) **Infinite** | 0.85 × (0.78–0.91) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1356 ms (±45.7) | 395 ms (±4.46) | 1226 ms (±30.7) | 1645 ms (±25.0) | 384 ms (±16.8) | 3.44 × (3.25–3.56) **PrimeNG** | 1.11 × (1.04–1.15) **AG Grid** | 0.82 × (0.78–0.85) **Infinite** | 3.53 × (3.34–3.83) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 854 ms (±8.89) | 785 ms (±19.1) | 1.09 × (1.05–1.12) **TanStack** |
| Update to rows painted (worst update) (lower is better) | 1051 ms (±39.0) | 963 ms (±38.2) | 1.09 × (1.01–1.13) **TanStack** |
| Update to settled (median of updates) (lower is better) | 854 ms (±8.89) | 785 ms (±19.1) | 1.09 × (1.05–1.12) **TanStack** |
| Main thread: layout (all updates) (lower is better) | 1.39 ms (±0.09) | 2.27 ms (±8.73) | 0.61 × (0.06–0.66) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.31 ms (±0.02) | 0.00 ms (±0.00) | +0.31 (+0.28 to +0.33) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4508 ms (±189) | 4134 ms (±131) | 1.09 × (1.03–1.16) **TanStack** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 506 ms (±109) | 26.7 ms (±8.13) | 92.2 ms (±11.5) | 496 ms (±80.2) | 35.2 ms (±5.19) | 18.9 × (10.9–22.4) **PrimeNG** | 5.49 × (3.14–6.45) **AG Grid** | 1.02 × (0.59–1.17) ≈ | 14.4 × (8.23–20.7) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 334 ms (±20.8) | 20.0 ms (±1.66) | 62.1 ms (±0.59) | 253 ms (±6.17) | 40.8 ms (±9.53) | 16.7 × (14.5–18.2) **PrimeNG** | 5.37 × (4.89–5.79) **AG Grid** | 1.32 × (1.20–1.42) **TanStack** | 8.18 × (5.52–8.81) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.57 fps (±0.09) | 52.0 fps (±1.44) | 15.2 fps (±0.14) | 4.47 fps (±0.08) | 42.7 fps (±1.05) | 0.07 × (0.07–0.07) **PrimeNG** | 0.23 × (0.23–0.25) **AG Grid** | 0.80 × (0.79–0.84) **TanStack** | 0.08 × (0.08–0.09) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 419 ms (±27.6) | 30.3 ms (±0.90) | 80.8 ms (±1.92) | 390 ms (±22.9) | 35.6 ms (±5.19) | 13.8 × (12.6–15.1) **PrimeNG** | 5.18 × (4.72–5.65) **AG Grid** | 1.07 × (0.98–1.23) ≈ | 11.8 × (10.1–15.4) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 439 ms (±24.2) | 53.0 ms (±2.21) | 143 ms (±2.47) | 403 ms (±17.8) | 143 ms (±26.6) | 8.29 × (7.86–9.15) **PrimeNG** | 3.07 × (2.91–3.37) **AG Grid** | 1.09 × (1.01–1.20) **TanStack** | 3.06 × (2.65–4.30) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3474 ms (±105) | 0.00 ms (±0.00) | 911 ms (±26.5) | 3370 ms (±83.5) | 87.3 ms (±31.7) | +3474 (+3260 to +3510) **PrimeNG** | 3.81 × (3.57–3.95) **AG Grid** | 1.03 × (0.96–1.05) ≈ | 39.8 × (25.0–50.7) **NG-ZORRO** |
| Main thread: layout (lower is better) | 7.21 ms (±0.20) | 608 ms (±6.20) | 42.5 ms (±5.22) | 15.6 ms (±11.1) | 230 ms (±12.3) | 0.01 × (0.01–0.01) **Infinite** | 0.17 × (0.15–0.21) **Infinite** | 0.46 × (0.18–0.49) **Infinite** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.19 ms (±0.01) | 294 ms (±3.64) | 17.1 ms (±0.32) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.19 (+0.18 to +0.20) **TanStack** | +0.19 (+0.18 to +0.20) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4487 ms (±109) | 3869 ms (±30.6) | 4074 ms (±11.6) | 4536 ms (±90.7) | 4011 ms (±5.32) | 1.16 × (1.10–1.18) **PrimeNG** | 1.10 × (1.05–1.11) **AG Grid** | 0.99 × (0.94–1.02) ≈ | 1.12 × (1.06–1.13) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 607 ms (±131) | 1577 ms (±400) | 5432 ms (±313) | 1032 ms (±102) | 1479 ms (±126) | 0.39 × (0.25–0.52) **Infinite** | 0.11 × (0.09–0.15) **Infinite** | 0.59 × (0.45–0.80) **Infinite** | 0.41 × (0.31–0.56) **Infinite** |
| Update delay, p95 (lower is better) | 479 ms (±19.0) | 1329 ms (±65.3) | 3002 ms (±206) | 997 ms (±44.7) | 1051 ms (±35.4) | 0.36 × (0.34–0.39) **Infinite** | 0.16 × (0.14–0.17) **Infinite** | 0.48 × (0.45–0.51) **Infinite** | 0.46 × (0.42–0.48) **Infinite** |
| Frames committed per second (higher is better) | 2.16 fps (±0.07) | 0.73 fps (±0.04) | 0.21 fps (±0.01) | 1.00 fps (±0.02) | 0.92 fps (±0.02) | 2.96 × (2.74–3.16) **Infinite** | 10.1 × (9.53–10.9) **Infinite** | 2.16 × (2.03–2.24) **Infinite** | 2.35 × (2.21–2.45) **Infinite** |
| Gap between frames, p95 (lower is better) | 637 ms (±31.9) | 1466 ms (±79.7) | 5977 ms (±284) | 1165 ms (±40.3) | 1198 ms (±46.1) | 0.43 × (0.40–0.47) **Infinite** | 0.11 × (0.10–0.11) **Infinite** | 0.55 × (0.50–0.57) **Infinite** | 0.53 × (0.48–0.57) **Infinite** |
| Longest gap between frames (lower is better) | 689 ms (±49.6) | 1473 ms (±80.2) | 6120 ms (±301) | 1201 ms (±48.2) | 1216 ms (±54.6) | 0.47 × (0.42–0.52) **Infinite** | 0.11 × (0.10–0.12) **Infinite** | 0.57 × (0.52–0.61) **Infinite** | 0.57 × (0.51–0.63) **Infinite** |
| Long tasks: total blocking time (lower is better) | 3881 ms (±109) | 5247 ms (±376) | 9261 ms (±313) | 4730 ms (±99.9) | 5150 ms (±124) | 0.74 × (0.64–0.78) **Infinite** | 0.42 × (0.39–0.44) **Infinite** | 0.82 × (0.79–0.86) **Infinite** | 0.75 × (0.72–0.79) **Infinite** |
| Main thread: layout (lower is better) | 17.4 ms (±2.61) | 27.5 ms (±9.88) | 12.3 ms (±1.41) | 10.9 ms (±1.80) | 17.0 ms (±3.24) | 0.63 × (0.36–0.81) **Infinite** | 1.42 × (1.26–1.84) **AG Grid** | 1.59 × (1.18–2.04) **TanStack** | 1.03 × (0.72–1.31) ≈ |
| Main thread: style recalc (lower is better) | 0.20 ms (±0.01) | 16.4 ms (±2.87) | 0.06 ms (±0.01) | 0.00 ms (±0.00) | 8.83 ms (±0.31) | 0.01 × (0.01–0.01) **Infinite** | 3.32 × (2.80–3.67) **AG Grid** | +0.20 (+0.18 to +0.21) **TanStack** | 0.02 × (0.02–0.02) **Infinite** |
| Main thread: all tasks (lower is better) | 4589 ms (±130) | 5563 ms (±399) | 9413 ms (±315) | 5013 ms (±102) | 5460 ms (±126) | 0.82 × (0.72–0.86) **Infinite** | 0.49 × (0.46–0.51) **Infinite** | 0.92 × (0.88–0.96) **Infinite** | 0.84 × (0.81–0.88) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 394 ms (±34.0) | 98.0 ms (±36.7) | 396 ms (±37.8) | 403 ms (±111) | 58.9 ms (±17.5) | 4.02 × (2.27–4.86) **PrimeNG** | 1.00 × (0.90–1.22) ≈ | 0.98 × (0.66–1.22) ≈ | 6.70 × (4.24–8.21) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 239 ms (±5.11) | 57.4 ms (±1.54) | 219 ms (±2.01) | 370 ms (±16.6) | 47.0 ms (±4.50) | 4.16 × (3.98–4.27) **PrimeNG** | 1.09 × (1.05–1.11) **AG Grid** | 0.65 × (0.60–0.68) **Infinite** | 5.08 × (4.39–5.67) **NG-ZORRO** |
| Frames committed per second (higher is better) | 4.34 fps (±0.03) | 16.6 fps (±0.13) | 4.11 fps (±0.04) | 3.01 fps (±0.05) | 23.3 fps (±0.28) | 0.26 × (0.26–0.27) **PrimeNG** | 1.06 × (1.04–1.07) **Infinite** | 1.44 × (1.40–1.46) **Infinite** | 0.19 × (0.18–0.19) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 340 ms (±12.7) | 70.1 ms (±5.58) | 290 ms (±5.39) | 479 ms (±16.9) | 52.7 ms (±1.17) | 4.84 × (4.37–5.27) **PrimeNG** | 1.17 × (1.12–1.24) **AG Grid** | 0.71 × (0.68–0.76) **Infinite** | 6.44 × (6.07–6.82) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 362 ms (±15.6) | 103 ms (±7.19) | 547 ms (±10.9) | 556 ms (±36.2) | 185 ms (±16.0) | 3.53 × (3.11–3.77) **PrimeNG** | 0.66 × (0.62–0.71) **Infinite** | 0.65 × (0.60–0.72) **Infinite** | 1.96 × (1.87–2.43) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3171 ms (±28.4) | 84.1 ms (±20.6) | 3424 ms (±37.8) | 3639 ms (±84.5) | 153 ms (±23.2) | 37.7 × (27.0–45.5) **PrimeNG** | 0.93 × (0.92–0.95) **Infinite** | 0.87 × (0.83–0.88) **Infinite** | 20.7 × (18.1–27.6) **NG-ZORRO** |
| Main thread: layout (lower is better) | 14.2 ms (±2.30) | 269 ms (±6.76) | 15.0 ms (±0.21) | 12.0 ms (±0.81) | 134 ms (±6.02) | 0.05 × (0.05–0.07) **Infinite** | 0.95 × (0.90–1.27) ≈ | 1.18 × (1.05–1.58) **TanStack** | 0.11 × (0.10–0.14) **Infinite** |
| Main thread: style recalc (lower is better) | 1.17 ms (±8.27) | 144 ms (±4.13) | 7.04 ms (±0.16) | 1.61 ms (±0.14) | 2.59 ms (±0.08) | 0.01 × (0.01–0.14) **Infinite** | 0.17 × (0.16–2.88) ≈ | 0.73 × (0.63–12.6) ≈ | 0.45 × (0.42–7.80) ≈ |
| Main thread: all tasks (lower is better) | 4494 ms (±73.1) | 4242 ms (±34.3) | 4377 ms (±37.7) | 4383 ms (±111) | 4037 ms (±17.6) | 1.06 × (1.03–1.07) **PrimeNG** | 1.03 × (1.00–1.05) ≈ | 1.03 × (0.97–1.05) ≈ | 1.11 × (1.08–1.13) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1927 ms (±386) | 1021 ms (±93.3) | 1.89 × (1.09–2.25) **TanStack** |
| Update delay, p95 (lower is better) | 906 ms (±34.1) | 802 ms (±42.2) | 1.13 × (1.03–1.21) **TanStack** |
| Frames committed per second (higher is better) | 1.01 fps (±0.02) | 1.20 fps (±0.02) | 0.84 × (0.80–0.86) **TanStack** |
| Gap between frames, p95 (lower is better) | 1134 ms (±19.4) | 942 ms (±46.4) | 1.20 × (1.11–1.26) **TanStack** |
| Longest gap between frames (lower is better) | 1152 ms (±26.0) | 961 ms (±67.1) | 1.20 × (1.05–1.24) **TanStack** |
| Long tasks: total blocking time (lower is better) | 5525 ms (±364) | 4681 ms (±93.1) | 1.18 × (1.02–1.23) **TanStack** |
| Main thread: layout (lower is better) | 1.56 ms (±0.06) | 2.58 ms (±0.16) | 0.61 × (0.55–0.64) **Infinite** |
| Main thread: style recalc (lower is better) | 0.28 ms (±0.04) | 0.00 ms (±0.00) | +0.28 (+0.21 to +0.30) **TanStack** |
| Main thread: all tasks (lower is better) | 5911 ms (±247) | 5002 ms (±93.1) | 1.18 × (1.09–1.23) **TanStack** |
