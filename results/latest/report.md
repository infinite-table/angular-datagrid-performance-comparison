# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-31T20:02:26.663Z
- Infinite Table 12.2.1 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.8 · NG-ZORRO Table 22.3.0
- 1,000,000 rows (data checksum `1000000:19e5eebe`) × 20 columns, identical data for every grid
- Chrome 136.0.7103.25 · headless · CPU throttling 1× · viewport 1400×1000
- 5 measured runs per grid per scenario (+1 warmup, discarded), interleaved, fresh browser context per run
- Linux 7.0.0-1020-azure x64 · AMD EPYC 9V74 80-Core Processor × 4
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
| Time to first rows painted (lower is better) | 441 ms (±11.6) | 89.7 ms (±6.09) | 629 ms (±6.20) | 284 ms (±2.96) | 93.3 ms (±2.40) | 4.92 × (4.31–5.07) **PrimeNG** | 0.70 × (0.68–0.73) **Infinite** | 1.56 × (1.50–1.62) **TanStack** | 4.73 × (4.50–4.94) **NG-ZORRO** |
| Time until settled (lower is better) | 468 ms (±11.6) | 89.7 ms (±6.09) | 733 ms (±6.51) | 284 ms (±2.96) | 127 ms (±2.30) | 5.22 × (4.60–5.40) **PrimeNG** | 0.64 × (0.62–0.67) **Infinite** | 1.65 × (1.60–1.72) **TanStack** | 3.69 × (3.57–3.82) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.32 ms (±0.13) | 9.90 ms (±0.40) | 6.02 ms (±0.04) | 3.90 ms (±0.06) | 8.14 ms (±0.19) | 0.34 × (0.31–0.35) **Infinite** | 0.55 × (0.52–0.58) **Infinite** | 0.85 × (0.80–0.89) **Infinite** | 0.41 × (0.38–0.43) **Infinite** |
| Main thread: style recalc (lower is better) | 6.98 ms (±0.42) | 5.78 ms (±0.21) | 12.4 ms (±0.23) | 2.24 ms (±0.13) | 7.78 ms (±0.22) | 1.21 × (1.12–1.34) **PrimeNG** | 0.56 × (0.53–0.62) **Infinite** | 3.12 × (2.81–3.46) **TanStack** | 0.90 × (0.86–1.00) **Infinite** |
| Main thread: all tasks (lower is better) | 489 ms (±7.65) | 91.1 ms (±6.19) | 641 ms (±7.99) | 447 ms (±4.64) | 229 ms (±4.87) | 5.37 × (4.73–5.48) **PrimeNG** | 0.76 × (0.75–0.79) **Infinite** | 1.10 × (1.07–1.11) **TanStack** | 2.14 × (2.07–2.20) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 76.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 138 MB (±0.00) | 14.2 MB (±0.00) | 35.4 × (35.4–35.5) **PrimeNG** | 0.38 × (0.38–0.38) **Infinite** | 0.55 × (0.55–0.56) **Infinite** | 5.39 × (5.39–5.40) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 76.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 123 MB (±0.00) | 14.2 MB (±0.00) | 35.5 × (35.5–35.5) **PrimeNG** | 0.38 × (0.38–0.38) **Infinite** | 0.62 × (0.62–0.62) **Infinite** | 5.39 × (5.39–5.40) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.35 × (1.35–1.41) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.93 × (0.92–0.97) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 937 ms (±39.4) | 1575 ms (±88.5) | 3450 ms (±195) | 1367 ms (±20.1) | 1490 ms (±102) | 0.59 × (0.54–0.65) **Infinite** | 0.27 × (0.25–0.29) **Infinite** | 0.69 × (0.66–0.73) **Infinite** | 0.63 × (0.55–0.68) **Infinite** |
| Ascending: click to settled (lower is better) | 939 ms (±39.4) | 1575 ms (±88.5) | 3450 ms (±195) | 1367 ms (±20.1) | 1490 ms (±102) | 0.60 × (0.54–0.65) **Infinite** | 0.27 × (0.25–0.29) **Infinite** | 0.69 × (0.67–0.73) **Infinite** | 0.63 × (0.55–0.69) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 491 ms (±26.6) | 273 ms (±2.84) | 3490 ms (±158) | 1410 ms (±54.4) | 1495 ms (±47.3) | 1.80 × (1.67–1.91) **PrimeNG** | 0.14 × (0.13–0.15) **Infinite** | 0.35 × (0.31–0.37) **Infinite** | 0.33 × (0.30–0.35) **Infinite** |
| Descending: click to settled (lower is better) | 491 ms (±26.6) | 273 ms (±2.84) | 3490 ms (±158) | 1410 ms (±54.4) | 1495 ms (±47.3) | 1.80 × (1.67–1.91) **PrimeNG** | 0.14 × (0.13–0.15) **Infinite** | 0.35 × (0.31–0.37) **Infinite** | 0.33 × (0.30–0.35) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 55.4 ms (±1.74) | – | 153 ms (±2.92) | 15.8 ms (±0.54) | 41.6 ms (±0.67) | – | 0.36 × (0.35–0.38) **Infinite** | 3.50 × (3.34–3.72) **TanStack** | 1.33 × (1.27–1.38) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 280 ms (±0.43) | – | 153 ms (±2.92) | 15.8 ms (±0.54) | 41.6 ms (±0.67) | – | 1.83 × (1.78–1.87) **AG Grid** | 17.7 × (17.2–18.8) **TanStack** | 6.73 × (6.54–6.83) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 994 ms (±36.8) | 1713 ms (±107) | 3696 ms (±187) | 1582 ms (±51.9) | 1556 ms (±106) | 0.58 × (0.52–0.64) **Infinite** | 0.27 × (0.25–0.29) **Infinite** | 0.63 × (0.60–0.68) **Infinite** | 0.64 × (0.56–0.69) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 510 ms (±49.3) | 274 ms (±2.89) | 3493 ms (±158) | 1699 ms (±81.8) | 1496 ms (±47.3) | 1.86 × (1.69–2.09) **PrimeNG** | 0.15 × (0.13–0.17) **Infinite** | 0.30 × (0.27–0.34) **Infinite** | 0.34 × (0.31–0.39) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 68.5 ms (±8.49) | – | 158 ms (±3.15) | 11.2 ms (±0.66) | 42.6 ms (±0.70) | – | 0.43 × (0.41–0.54) **Infinite** | 6.11 × (5.48–7.64) **TanStack** | 1.61 × (1.54–2.01) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 442 ms (±4.14) | 1377 ms (±56.4) | 2962 ms (±92.4) | 1056 ms (±18.0) | 896 ms (±37.4) | 0.32 × (0.31–0.34) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.42 × (0.41–0.43) **Infinite** | 0.49 × (0.49–0.54) **Infinite** |
| Ascending: click to settled (lower is better) | 445 ms (±4.20) | 1377 ms (±56.4) | 2962 ms (±92.4) | 1056 ms (±18.0) | 896 ms (±37.4) | 0.32 × (0.31–0.34) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.42 × (0.41–0.43) **Infinite** | 0.50 × (0.49–0.54) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 401 ms (±43.4) | 437 ms (±2.80) | 3158 ms (±124) | 994 ms (±18.7) | 867 ms (±34.3) | 0.92 × (0.90–1.14) ≈ | 0.13 × (0.12–0.16) **Infinite** | 0.40 × (0.40–0.50) **Infinite** | 0.46 × (0.44–0.57) **Infinite** |
| Descending: click to settled (lower is better) | 401 ms (±43.4) | 437 ms (±2.80) | 3158 ms (±124) | 994 ms (±18.7) | 867 ms (±34.3) | 0.92 × (0.90–1.14) ≈ | 0.13 × (0.12–0.16) **Infinite** | 0.40 × (0.40–0.50) **Infinite** | 0.46 × (0.44–0.57) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 56.7 ms (±2.09) | – | 153 ms (±5.64) | 15.8 ms (±1.61) | 41.3 ms (±0.51) | – | 0.37 × (0.36–0.40) **Infinite** | 3.60 × (2.95–3.85) **TanStack** | 1.37 × (1.33–1.47) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 280 ms (±0.63) | – | 153 ms (±5.64) | 15.8 ms (±1.61) | 41.3 ms (±0.51) | – | 1.83 × (1.75–1.91) **AG Grid** | 17.8 × (14.6–18.4) **TanStack** | 6.78 × (6.61–6.81) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 500 ms (±4.53) | 1509 ms (±63.2) | 3216 ms (±104) | 1065 ms (±18.1) | 1014 ms (±35.5) | 0.33 × (0.32–0.36) **Infinite** | 0.16 × (0.15–0.16) **Infinite** | 0.47 × (0.46–0.48) **Infinite** | 0.49 × (0.48–0.53) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 417 ms (±44.7) | 557 ms (±21.7) | 3414 ms (±171) | 1220 ms (±36.0) | 972 ms (±68.6) | 0.75 × (0.70–0.92) **Infinite** | 0.12 × (0.12–0.15) **Infinite** | 0.34 × (0.33–0.42) **Infinite** | 0.43 × (0.37–0.53) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 78.9 ms (±2.24) | – | 156 ms (±5.92) | 11.9 ms (±1.01) | 42.2 ms (±0.57) | – | 0.51 × (0.48–0.53) **Infinite** | 6.63 × (5.80–7.27) **TanStack** | 1.87 × (1.82–1.94) **NG-ZORRO** |

## sort-value-getter - 1,000,000 rows

Click the "code" column header (string column computed with each grid's valueGetter / accessorFn, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | AG Grid median (sd) | TanStack median (sd) | Infinite vs AG Grid | Infinite vs TanStack |
|---|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 981 ms (±15.1) | 4046 ms (±106) | 1483 ms (±52.0) | 0.24 × (0.23–0.25) **Infinite** | 0.66 × (0.63–0.68) **Infinite** |
| Ascending: click to settled (lower is better) | 984 ms (±15.1) | 4046 ms (±106) | 1483 ms (±52.0) | 0.24 × (0.24–0.25) **Infinite** | 0.66 × (0.63–0.69) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 631 ms (±21.9) | 3985 ms (±41.6) | 1481 ms (±32.3) | 0.16 × (0.16–0.17) **Infinite** | 0.43 × (0.41–0.45) **Infinite** |
| Descending: click to settled (lower is better) | 631 ms (±21.9) | 3985 ms (±41.6) | 1481 ms (±32.3) | 0.16 × (0.16–0.17) **Infinite** | 0.43 × (0.41–0.45) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 55.7 ms (±2.40) | 150 ms (±1.97) | 16.0 ms (±0.41) | 0.37 × (0.35–0.39) **Infinite** | 3.48 × (3.23–3.64) **TanStack** |
| Unsort: click to settled (lower is better) | 280 ms (±0.30) | 150 ms (±1.97) | 16.0 ms (±0.41) | 1.86 × (1.83–1.90) **AG Grid** | 17.5 × (17.0–18.2) **TanStack** |
| Ascending: main thread, all tasks (lower is better) | 1035 ms (±14.5) | 4301 ms (±136) | 1746 ms (±88.0) | 0.24 × (0.23–0.25) **Infinite** | 0.59 × (0.56–0.64) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 642 ms (±47.6) | 4246 ms (±74.9) | 1836 ms (±66.3) | 0.15 × (0.15–0.17) **Infinite** | 0.35 × (0.33–0.40) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 71.7 ms (±4.93) | 153 ms (±2.04) | 11.7 ms (±0.21) | 0.47 × (0.44–0.53) **Infinite** | 6.13 × (5.75–6.90) **TanStack** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 32.0 ms (±1.02) | 41.3 ms (±1.65) | 28.6 ms (±0.62) | 20.3 ms (±0.57) | 19.5 ms (±0.77) | 0.78 × (0.71–0.81) **Infinite** | 1.12 × (1.07–1.16) **AG Grid** | 1.58 × (1.50–1.64) **TanStack** | 1.65 × (1.53–1.71) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 43.8 ms (±1.37) | 57.2 ms (±1.64) | 53.3 ms (±0.80) | 45.3 ms (±1.66) | 27.2 ms (±1.53) | 0.77 × (0.71–0.80) **Infinite** | 0.82 × (0.78–0.86) **Infinite** | 0.97 × (0.91–1.02) ≈ | 1.61 × (1.50–1.75) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 32.0 ms (±1.02) | 41.3 ms (±1.65) | 28.6 ms (±0.62) | 20.3 ms (±0.57) | 19.5 ms (±0.77) | 0.78 × (0.71–0.81) **Infinite** | 1.12 × (1.07–1.16) **AG Grid** | 1.58 × (1.50–1.64) **TanStack** | 1.65 × (1.53–1.71) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 450 ms (±4.53) | 518 ms (±11.2) | 482 ms (±5.46) | 388 ms (±5.22) | 296 ms (±1.74) | 0.87 × (0.83–0.88) **Infinite** | 0.93 × (0.91–0.95) **Infinite** | 1.16 × (1.14–1.18) **TanStack** | 1.52 × (1.50–1.55) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 79.6 % (±1.57) | 59.6 % (±0.19) | 50.3 % (±2.97) | 100 % (±18.9) | 53.8 % (±1.57) | 1.34 × (1.30–1.36) **Infinite** | 1.58 × (1.41–1.61) **Infinite** | 0.80 × (0.77–1.37) ≈ | 1.48 × (1.43–1.56) **Infinite** |
| Frames presented without main-thread update (lower is better) | 20.4 % (±1.66) | 40.4 % (±0.19) | 49.4 % (±3.15) | 0.00 % (±18.8) | 46.2 % (±1.57) | 0.50 × (0.45–0.56) **Infinite** | 0.41 × (0.37–0.48) **Infinite** | +20.4 (-21.5 to +22.5) ≈ | 0.44 × (0.39–0.49) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.32) | 0.00 % (±0.00) | 0.28 % (±0.29) | 0.00 % (±0.19) | 0.00 % (±0.00) | 0.00 (0.00 to +0.58) ≈ | 0.00 × (0.00–2.10) ≈ | 0.00 (-0.43 to +0.58) ≈ | 0.00 (0.00 to +0.58) ≈ |
| Main thread frame rate (rAF) (higher is better) | 54.5 fps (±0.90) | 43.6 fps (±0.18) | 60.0 fps (±0.29) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.25 × (1.22–1.27) **Infinite** | 0.91 × (0.89–0.92) **AG Grid** | 0.91 × (0.89–0.92) **TanStack** | 0.91 × (0.89–0.92) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 33.3 ms (±7.22) | 33.4 ms (±0.00) | 16.7 ms (±0.03) | 16.7 ms (±0.04) | 16.8 ms (±0.04) | 1.00 × (0.50–1.00) **Infinite** | 1.99 × (1.01–1.99) **AG Grid** | 1.99 × (1.01–1.99) **TanStack** | 1.98 × (1.00–1.99) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±0.04) | 83.3 ms (±7.46) | 16.8 ms (±7.42) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.40 × (1.17–1.40) **PrimeNG** | 6.94 × (3.49–6.95) **AG Grid** | 6.94 × (6.94–6.95) **TanStack** | 6.94 × (6.94–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 5.92 % (±1.16) | 34.1 % (±0.14) | 0.00 % (±0.49) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.17 × (0.12–0.21) **Infinite** | +5.92 (+4.07 to +7.27) **AG Grid** | +5.92 (+4.07 to +7.27) **TanStack** | +5.92 (+4.07 to +7.27) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 76.2 ms (±1.43) | 142 ms (±1.63) | 363 ms (±1.60) | 75.5 ms (±1.04) | 175 ms (±2.44) | 0.54 × (0.52–0.56) **Infinite** | 0.21 × (0.21–0.22) **Infinite** | 1.01 × (0.98–1.04) ≈ | 0.44 × (0.42–0.45) **Infinite** |
| Main thread: style recalc (lower is better) | 242 ms (±4.43) | 183 ms (±0.55) | 99.7 ms (±1.49) | 40.8 ms (±1.17) | 218 ms (±5.47) | 1.32 × (1.29–1.35) **PrimeNG** | 2.43 × (2.33–2.48) **AG Grid** | 5.93 × (5.62–6.10) **TanStack** | 1.11 × (1.06–1.13) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1501 ms (±15.1) | 1383 ms (±12.3) | 1315 ms (±9.39) | 1067 ms (±100) | 1434 ms (±13.7) | 1.09 × (1.07–1.11) **PrimeNG** | 1.14 × (1.13–1.16) **AG Grid** | 1.41 × (1.36–1.70) **TanStack** | 1.05 × (1.03–1.06) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 88.8 % (±0.09) | 96.7 % (±0.36) | 100 % (±0.00) | 100 % (±8.82) | 83.1 % (±7.76) | 0.92 × (0.91–0.92) **PrimeNG** | 0.89 × (0.89–0.89) **AG Grid** | 0.89 × (0.89–1.11) ≈ | 1.07 × (0.89–1.09) ≈ |
| Frames presented without main-thread update (lower is better) | 11.2 % (±0.09) | 3.28 % (±0.36) | 0.00 % (±0.00) | 0.00 % (±8.50) | 16.9 % (±7.76) | 3.41 × (3.38–4.51) **PrimeNG** | +11.2 (+11.2 to +11.3) **AG Grid** | +11.2 (-7.83 to +11.3) ≈ | -5.70 (-7.05 to +11.2) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.31) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.70 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 1.01 × (0.99–1.01) ≈ | 1.01 × (0.99–1.01) ≈ | 1.01 × (0.99–1.01) ≈ | 1.01 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 9.49 ms (±0.20) | 0.00 ms (±0.00) | 60.8 ms (±4.88) | 42.6 ms (±2.38) | 0.00 ms (±0.00) | +9.49 (+9.37 to +9.87) **PrimeNG** | 0.16 × (0.13–0.16) **Infinite** | 0.22 × (0.20–0.23) **Infinite** | +9.49 (+9.37 to +9.87) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 22.1 ms (±0.56) | 0.00 ms (±0.00) | 33.1 ms (±1.90) | 13.2 ms (±0.89) | 2.50 ms (±0.04) | +22.1 (+21.9 to +23.1) **PrimeNG** | 0.67 × (0.60–0.70) **Infinite** | 1.67 × (1.51–1.81) **TanStack** | 8.85 × (8.59–9.27) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 290 ms (±5.36) | 193 ms (±6.64) | 400 ms (±30.9) | 399 ms (±18.0) | 155 ms (±2.57) | 1.50 × (1.44–1.58) **PrimeNG** | 0.73 × (0.63–0.75) **Infinite** | 0.73 × (0.67–0.75) **Infinite** | 1.87 × (1.83–1.94) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.50 % (±0.79) | 2.34 % (±0.51) | 14.6 % (±0.42) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 12.5 % (±3.95) | 11.7 % (±2.55) | 90.4 % (±1.96) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 17.9 % (±18.0) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +82.1 (+62.1 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 90.5 % (±1.78) | 10.3 % (±2.72) | 19.0 % (±4.16) | 97.3 % (±0.74) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 76.6 % (±3.02) | 7.66 % (±1.23) | 7.77 % (±1.06) | 61.2 % (±0.89) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.45) | 17.0 rows (±1.52) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 68.0 (±1.41) | 74.0 (±0.45) | 59.0 (±0.84) | 63.0 (±1.52) | 73.0 (±0.45) | 0.92 × (0.91–0.96) **PrimeNG** | 1.15 × (1.13–1.20) **Infinite** | 1.08 × (1.06–1.15) **Infinite** | 0.93 × (0.92–0.97) **NG-ZORRO** |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 60.9 ms (±1.38) | 23.4 ms (±0.54) | 74.1 ms (±1.18) | 236 ms (±10.3) | 31.4 ms (±0.53) | 2.60 × (2.47–2.67) **PrimeNG** | 0.82 × (0.79–0.84) **Infinite** | 0.26 × (0.24–0.28) **Infinite** | 1.94 × (1.86–1.99) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 69.0 ms (±0.98) | 32.5 ms (±0.38) | 89.1 ms (±0.83) | 399 ms (±9.37) | 35.2 ms (±2.32) | 2.12 × (2.09–2.19) **PrimeNG** | 0.77 × (0.77–0.80) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 1.96 × (1.71–2.01) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 60.9 ms (±1.38) | 23.4 ms (±0.54) | 74.1 ms (±1.18) | 236 ms (±10.3) | 31.4 ms (±0.53) | 2.60 × (2.47–2.67) **PrimeNG** | 0.82 × (0.79–0.84) **Infinite** | 0.26 × (0.24–0.28) **Infinite** | 1.94 × (1.86–1.99) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.32 ms (±0.17) | 21.8 ms (±0.67) | 3.15 ms (±0.23) | 4.26 ms (±0.15) | 8.97 ms (±2.16) | 0.11 × (0.10–0.12) **Infinite** | 0.74 × (0.67–0.87) **Infinite** | 0.54 × (0.51–0.64) **Infinite** | 0.26 × (0.17–0.30) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.11 ms (±0.01) | 10.4 ms (±0.53) | 1.44 ms (±0.09) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.01 × (0.01–0.01) **Infinite** | 0.08 × (0.06–0.08) **Infinite** | +0.11 (+0.09 to +0.11) **TanStack** | +0.11 (+0.09 to +0.11) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 442 ms (±6.97) | 210 ms (±1.60) | 531 ms (±7.96) | 1301 ms (±32.5) | 259 ms (±3.74) | 2.10 × (2.04–2.13) **PrimeNG** | 0.83 × (0.80–0.84) **Infinite** | 0.34 × (0.32–0.35) **Infinite** | 1.71 × (1.66–1.76) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 267 ms (±3.30) | 1477 ms (±17.6) | 3460 ms (±15.6) | 1144 ms (±4.95) | 1203 ms (±13.0) | 0.18 × (0.18–0.19) **Infinite** | 0.08 × (0.08–0.08) **Infinite** | 0.23 × (0.23–0.24) **Infinite** | 0.22 × (0.22–0.23) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 415 ms (±23.0) | 1540 ms (±27.9) | 3492 ms (±29.5) | 1435 ms (±43.5) | 1227 ms (±18.7) | 0.27 × (0.26–0.30) **Infinite** | 0.12 × (0.12–0.13) **Infinite** | 0.29 × (0.28–0.32) **Infinite** | 0.34 × (0.33–0.38) **Infinite** |
| Update to settled (median of updates) (lower is better) | 267 ms (±3.30) | 1477 ms (±17.6) | 3460 ms (±15.6) | 1144 ms (±4.95) | 1203 ms (±13.0) | 0.18 × (0.18–0.19) **Infinite** | 0.08 × (0.08–0.08) **Infinite** | 0.23 × (0.23–0.24) **Infinite** | 0.22 × (0.22–0.23) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.5 ms (±0.40) | 24.5 ms (±0.43) | 15.3 ms (±0.77) | 12.2 ms (±0.67) | 14.7 ms (±0.51) | 0.43 × (0.42–0.46) **Infinite** | 0.69 × (0.63–0.73) **Infinite** | 0.86 × (0.78–0.94) **Infinite** | 0.72 × (0.67–0.77) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.16 ms (±0.02) | 19.0 ms (±1.13) | 0.14 ms (±0.01) | 0.00 ms (±0.00) | 8.46 ms (±0.84) | 0.01 × (0.01–0.01) **Infinite** | 1.15 × (0.92–1.39) ≈ | +0.16 (+0.13 to +0.16) **TanStack** | 0.02 × (0.01–0.02) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1513 ms (±21.5) | 7772 ms (±108) | 17375 ms (±81.1) | 6027 ms (±47.8) | 6356 ms (±50.5) | 0.19 × (0.19–0.20) **Infinite** | 0.09 × (0.09–0.09) **Infinite** | 0.25 × (0.25–0.26) **Infinite** | 0.24 × (0.23–0.24) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 150 ms (±1.46) | 73.5 ms (±1.16) | 261 ms (±3.29) | 352 ms (±16.7) | 52.4 ms (±0.27) | 2.04 × (1.97–2.06) **PrimeNG** | 0.57 × (0.56–0.59) **Infinite** | 0.43 × (0.41–0.47) **Infinite** | 2.86 × (2.82–2.90) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 199 ms (±3.35) | 111 ms (±2.53) | 292 ms (±4.52) | 520 ms (±6.14) | 55.3 ms (±0.44) | 1.79 × (1.71–1.85) **PrimeNG** | 0.68 × (0.66–0.70) **Infinite** | 0.38 × (0.38–0.39) **Infinite** | 3.59 × (3.54–3.71) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 162 ms (±6.07) | 81.5 ms (±1.91) | 261 ms (±3.29) | 352 ms (±16.7) | 52.4 ms (±0.27) | 1.98 × (1.83–2.02) **PrimeNG** | 0.62 × (0.57–0.63) **Infinite** | 0.46 × (0.42–0.50) **Infinite** | 3.09 × (2.85–3.14) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.28 ms (±0.05) | 27.4 ms (±2.22) | 4.40 ms (±0.12) | 5.55 ms (±0.17) | 8.38 ms (±0.47) | 0.16 × (0.13–0.16) **Infinite** | 0.97 × (0.93–1.01) ≈ | 0.77 × (0.73–0.78) **Infinite** | 0.51 × (0.50–0.58) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.36 ms (±0.01) | 19.1 ms (±2.13) | 3.17 ms (±0.12) | 0.66 ms (±0.04) | 0.46 ms (±0.01) | 0.02 × (0.02–0.02) **Infinite** | 0.11 × (0.11–0.12) **Infinite** | 0.54 × (0.50–0.58) **Infinite** | 0.78 × (0.74–0.81) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 874 ms (±4.33) | 501 ms (±6.95) | 1440 ms (±15.0) | 1927 ms (±16.5) | 457 ms (±10.4) | 1.74 × (1.70–1.77) **PrimeNG** | 0.61 × (0.59–0.61) **Infinite** | 0.45 × (0.45–0.46) **Infinite** | 1.91 × (1.82–1.93) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 624 ms (±6.97) | 767 ms (±4.01) | 0.81 × (0.80–0.82) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 791 ms (±8.63) | 973 ms (±15.7) | 0.81 × (0.80–0.83) **Infinite** |
| Update to settled (median of updates) (lower is better) | 624 ms (±6.97) | 767 ms (±4.01) | 0.81 × (0.80–0.82) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.36 ms (±0.10) | 2.22 ms (±0.14) | 0.61 × (0.54–0.67) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.21 ms (±0.01) | 0.00 ms (±0.00) | +0.21 (+0.19 to +0.22) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 3278 ms (±41.6) | 4026 ms (±30.7) | 0.81 × (0.80–0.83) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 78.4 ms (±8.66) | 50.5 ms (±9.32) | 118 ms (±15.7) | 272 ms (±60.9) | 36.9 ms (±13.2) | 1.55 × (1.29–2.19) **PrimeNG** | 0.67 × (0.59–0.91) **Infinite** | 0.29 × (0.20–0.37) **Infinite** | 2.13 × (1.30–2.90) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 51.1 ms (±1.06) | 27.3 ms (±1.46) | 65.7 ms (±3.04) | 293 ms (±15.2) | 42.4 ms (±4.11) | 1.87 × (1.73–1.99) **PrimeNG** | 0.78 × (0.71–0.79) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 1.20 × (1.03–1.25) **NG-ZORRO** |
| Frames committed per second (higher is better) | 19.5 fps (±0.08) | 39.6 fps (±0.18) | 14.1 fps (±0.13) | 4.23 fps (±0.06) | 33.9 fps (±0.19) | 0.49 × (0.49–0.50) **PrimeNG** | 1.38 × (1.37–1.40) **Infinite** | 4.60 × (4.56–4.72) **Infinite** | 0.58 × (0.57–0.58) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 58.1 ms (±1.16) | 38.7 ms (±1.43) | 92.8 ms (±4.81) | 399 ms (±8.44) | 33.2 ms (±0.84) | 1.50 × (1.41–1.59) **PrimeNG** | 0.63 × (0.58–0.66) **Infinite** | 0.15 × (0.14–0.15) **Infinite** | 1.75 × (1.69–1.85) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 95.2 ms (±3.15) | 54.8 ms (±5.02) | 157 ms (±1.28) | 411 ms (±31.3) | 127 ms (±15.9) | 1.74 × (1.49–1.78) **PrimeNG** | 0.61 × (0.56–0.62) **Infinite** | 0.23 × (0.20–0.24) **Infinite** | 0.75 × (0.64–0.86) **Infinite** |
| Long tasks: total blocking time (lower is better) | 1.90 ms (±7.49) | 0.00 ms (±0.68) | 1141 ms (±29.3) | 3270 ms (±60.8) | 98.6 ms (±18.8) | +1.90 (-0.57 to +18.1) ≈ | 0.00 × (0.00–0.02) **Infinite** | 0.00 × (0.00–0.01) **Infinite** | 0.02 × (0.00–0.18) **Infinite** |
| Main thread: layout (lower is better) | 36.6 ms (±0.40) | 633 ms (±14.7) | 32.9 ms (±0.19) | 13.9 ms (±0.39) | 194 ms (±7.18) | 0.06 × (0.06–0.06) **Infinite** | 1.11 × (1.09–1.13) **AG Grid** | 2.63 × (2.52–2.72) **TanStack** | 0.19 × (0.18–0.20) **Infinite** |
| Main thread: style recalc (lower is better) | 0.17 ms (±0.01) | 299 ms (±2.38) | 15.4 ms (±0.19) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.17 (+0.16 to +0.19) **TanStack** | +0.17 (+0.16 to +0.19) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4058 ms (±8.89) | 4054 ms (±12.1) | 4097 ms (±15.7) | 4272 ms (±61.2) | 4014 ms (±13.2) | 1.00 × (1.00–1.01) ≈ | 0.99 × (0.99–1.00) **Infinite** | 0.95 × (0.92–0.96) **Infinite** | 1.01 × (1.01–1.02) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 682 ms (±189) | 2173 ms (±115) | 6694 ms (±139) | 2098 ms (±36.6) | 2229 ms (±32.7) | 0.31 × (0.13–0.35) **Infinite** | 0.10 × (0.04–0.11) **Infinite** | 0.33 × (0.14–0.36) **Infinite** | 0.31 × (0.13–0.34) **Infinite** |
| Update delay, p95 (lower is better) | 274 ms (±5.69) | 1479 ms (±34.2) | 3508 ms (±115) | 1240 ms (±26.6) | 1194 ms (±8.73) | 0.19 × (0.18–0.19) **Infinite** | 0.08 × (0.07–0.08) **Infinite** | 0.22 × (0.21–0.23) **Infinite** | 0.23 × (0.22–0.24) **Infinite** |
| Frames committed per second (higher is better) | 3.43 fps (±0.05) | 0.65 fps (±0.01) | 0.19 fps (±0.00) | 0.82 fps (±0.00) | 0.81 fps (±0.00) | 5.28 × (5.19–5.49) **Infinite** | 18.3 × (18.0–18.8) **Infinite** | 4.17 × (4.11–4.27) **Infinite** | 4.26 × (4.20–4.36) **Infinite** |
| Gap between frames, p95 (lower is better) | 433 ms (±36.5) | 1608 ms (±44.5) | 6921 ms (±140) | 1405 ms (±21.9) | 1319 ms (±28.1) | 0.27 × (0.22–0.28) **Infinite** | 0.06 × (0.05–0.06) **Infinite** | 0.31 × (0.26–0.32) **Infinite** | 0.33 × (0.27–0.34) **Infinite** |
| Longest gap between frames (lower is better) | 486 ms (±40.3) | 1623 ms (±48.4) | 7093 ms (±148) | 1468 ms (±26.7) | 1342 ms (±35.4) | 0.30 × (0.27–0.34) **Infinite** | 0.07 × (0.06–0.08) **Infinite** | 0.33 × (0.31–0.37) **Infinite** | 0.36 × (0.34–0.41) **Infinite** |
| Long tasks: total blocking time (lower is better) | 3532 ms (±162) | 5837 ms (±116) | 10516 ms (±141) | 5791 ms (±36.4) | 5893 ms (±33.0) | 0.61 × (0.54–0.62) **Infinite** | 0.34 × (0.30–0.34) **Infinite** | 0.61 × (0.55–0.62) **Infinite** | 0.60 × (0.54–0.61) **Infinite** |
| Main thread: layout (lower is better) | 28.6 ms (±0.68) | 31.8 ms (±0.85) | 16.0 ms (±34.1) | 12.2 ms (±0.49) | 20.3 ms (±0.45) | 0.90 × (0.87–0.95) **Infinite** | 1.79 × (0.37–2.26) ≈ | 2.35 × (2.17–2.45) **TanStack** | 1.41 × (1.39–1.48) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 0.16 ms (±0.01) | 18.5 ms (±0.55) | 0.06 ms (±0.00) | 0.00 ms (±0.00) | 9.90 ms (±0.26) | 0.01 × (0.01–0.01) **Infinite** | 2.80 × (2.55–3.27) **AG Grid** | +0.16 (+0.14 to +0.18) **TanStack** | 0.02 × (0.01–0.02) **Infinite** |
| Main thread: all tasks (lower is better) | 4666 ms (±190) | 6154 ms (±118) | 10676 ms (±141) | 6079 ms (±36.6) | 6214 ms (±31.2) | 0.76 × (0.69–0.77) **Infinite** | 0.44 × (0.40–0.45) **Infinite** | 0.77 × (0.70–0.78) **Infinite** | 0.75 × (0.69–0.76) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 180 ms (±49.0) | 96.8 ms (±21.2) | 384 ms (±45.4) | 643 ms (±170) | 78.3 ms (±10.9) | 1.86 × (1.26–2.72) **PrimeNG** | 0.47 × (0.37–0.81) **Infinite** | 0.28 × (0.22–0.72) **Infinite** | 2.30 × (1.68–3.28) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 153 ms (±6.01) | 73.8 ms (±1.68) | 260 ms (±2.39) | 464 ms (±13.1) | 49.6 ms (±0.64) | 2.08 × (1.97–2.18) **PrimeNG** | 0.59 × (0.56–0.62) **Infinite** | 0.33 × (0.31–0.36) **Infinite** | 3.09 × (2.93–3.24) **NG-ZORRO** |
| Frames committed per second (higher is better) | 7.03 fps (±0.06) | 13.0 fps (±0.16) | 3.44 fps (±0.04) | 2.58 fps (±0.03) | 19.5 fps (±0.12) | 0.54 × (0.54–0.56) **PrimeNG** | 2.05 × (2.00–2.07) **Infinite** | 2.73 × (2.69–2.79) **Infinite** | 0.36 × (0.36–0.36) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 210 ms (±2.60) | 84.5 ms (±9.01) | 396 ms (±5.53) | 566 ms (±15.0) | 60.2 ms (±3.65) | 2.48 × (2.01–2.54) **PrimeNG** | 0.53 × (0.52–0.54) **Infinite** | 0.37 × (0.35–0.38) **Infinite** | 3.48 × (3.19–3.76) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 277 ms (±3.35) | 133 ms (±9.04) | 671 ms (±4.68) | 608 ms (±21.7) | 92.5 ms (±1.19) | 2.09 × (1.81–2.13) **PrimeNG** | 0.41 × (0.41–0.42) **Infinite** | 0.46 × (0.43–0.48) **Infinite** | 3.00 × (2.93–3.06) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 2228 ms (±15.8) | 685 ms (±38.0) | 3563 ms (±45.4) | 3948 ms (±146) | 84.9 ms (±11.2) | 3.25 × (2.94–3.34) **PrimeNG** | 0.63 × (0.62–0.64) **Infinite** | 0.56 × (0.56–0.60) **Infinite** | 26.2 × (21.8–31.1) **NG-ZORRO** |
| Main thread: layout (lower is better) | 22.2 ms (±0.45) | 251 ms (±3.32) | 12.4 ms (±0.38) | 10.7 ms (±0.57) | 117 ms (±1.22) | 0.09 × (0.09–0.09) **Infinite** | 1.79 × (1.72–1.86) **AG Grid** | 2.09 × (2.00–2.30) **TanStack** | 0.19 × (0.19–0.20) **Infinite** |
| Main thread: style recalc (lower is better) | 1.13 ms (±0.05) | 127 ms (±3.19) | 5.80 ms (±0.16) | 1.19 ms (±0.19) | 1.88 ms (±0.06) | 0.01 × (0.01–0.01) **Infinite** | 0.19 × (0.18–0.21) **Infinite** | 0.95 × (0.77–1.15) ≈ | 0.60 × (0.55–0.63) **Infinite** |
| Main thread: all tasks (lower is better) | 4163 ms (±48.0) | 4087 ms (±29.8) | 4365 ms (±44.8) | 4632 ms (±163) | 4056 ms (±10.9) | 1.02 × (1.00–1.04) **PrimeNG** | 0.95 × (0.95–0.99) **Infinite** | 0.90 × (0.89–0.97) **Infinite** | 1.03 × (1.02–1.04) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1572 ms (±488) | 804 ms (±29.5) | 1.95 × (0.83–2.03) ≈ |
| Update delay, p95 (lower is better) | 628 ms (±7.78) | 768 ms (±7.79) | 0.82 × (0.81–0.84) **Infinite** |
| Frames committed per second (higher is better) | 1.44 fps (±0.03) | 1.25 fps (±0.01) | 1.15 × (1.14–1.20) **Infinite** |
| Gap between frames, p95 (lower is better) | 898 ms (±74.7) | 932 ms (±8.46) | 0.96 × (0.82–0.98) **Infinite** |
| Longest gap between frames (lower is better) | 960 ms (±86.2) | 984 ms (±11.7) | 0.98 × (0.81–1.00) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5028 ms (±453) | 4462 ms (±30.7) | 1.13 × (0.94–1.14) ≈ |
| Main thread: layout (lower is better) | 1.85 ms (±0.13) | 2.37 ms (±0.12) | 0.78 × (0.68–0.82) **Infinite** |
| Main thread: style recalc (lower is better) | 0.22 ms (±0.02) | 0.00 ms (±0.00) | +0.22 (+0.21 to +0.25) **TanStack** |
| Main thread: all tasks (lower is better) | 5564 ms (±490) | 4785 ms (±29.5) | 1.16 × (0.97–1.17) ≈ |
