# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-15T14:15:32.265Z
- Infinite Table 12.1.1 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 511 ms (±7.72) | 82.4 ms (±1.86) | 599 ms (±9.29) | 644 ms (±3.99) | 84.8 ms (±1.40) | 6.20 × (6.01–6.41) **PrimeNG** | 0.85 × (0.83–0.87) **Infinite** | 0.79 × (0.78–0.81) **Infinite** | 6.02 × (5.88–6.19) **NG-ZORRO** |
| Time until settled (lower is better) | 535 ms (±8.21) | 82.4 ms (±1.86) | 702 ms (±9.67) | 644 ms (±3.99) | 111 ms (±10.3) | 6.50 × (6.30–6.73) **PrimeNG** | 0.76 × (0.74–0.78) **Infinite** | 0.83 × (0.81–0.85) **Infinite** | 4.82 × (4.05–5.06) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.10 ms (±0.17) | 8.38 ms (±0.15) | 6.90 ms (±0.72) | 3.65 ms (±0.04) | 7.95 ms (±0.61) | 0.37 × (0.36–0.41) **Infinite** | 0.45 × (0.40–0.53) **Infinite** | 0.85 × (0.83–0.95) **Infinite** | 0.39 × (0.37–0.45) **Infinite** |
| Main thread: style recalc (lower is better) | 6.12 ms (±0.32) | 4.96 ms (±0.06) | 11.6 ms (±0.37) | 1.46 ms (±0.08) | 6.74 ms (±0.31) | 1.23 × (1.16–1.33) **PrimeNG** | 0.53 × (0.50–0.57) **Infinite** | 4.21 × (3.91–4.53) **TanStack** | 0.91 × (0.81–0.98) **Infinite** |
| Main thread: all tasks (lower is better) | 549 ms (±5.97) | 83.9 ms (±1.88) | 657 ms (±27.8) | 646 ms (±3.92) | 206 ms (±3.53) | 6.54 × (6.36–6.75) **PrimeNG** | 0.84 × (0.82–0.91) **Infinite** | 0.85 × (0.84–0.86) **Infinite** | 2.67 × (2.58–2.71) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.6 MB (±0.05) | 2.16 MB (±0.00) | 201 MB (±0.00) | 304 MB (±0.06) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.30 × (0.30–0.30) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.6 MB (±0.05) | 2.16 MB (±0.00) | 201 MB (±0.00) | 288 MB (±0.06) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.34 × (1.34–1.40) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.96) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1449 ms (±71.9) | 1394 ms (±106) | 3466 ms (±338) | 4234 ms (±214) | 1204 ms (±73.3) | 1.04 × (0.94–1.15) ≈ | 0.42 × (0.37–0.46) **Infinite** | 0.34 × (0.32–0.38) **Infinite** | 1.20 × (1.13–1.38) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1451 ms (±72.0) | 1394 ms (±106) | 3466 ms (±338) | 4234 ms (±214) | 1204 ms (±73.3) | 1.04 × (0.95–1.15) ≈ | 0.42 × (0.37–0.46) **Infinite** | 0.34 × (0.32–0.38) **Infinite** | 1.21 × (1.13–1.38) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 602 ms (±27.1) | 280 ms (±4.61) | 3419 ms (±305) | 4066 ms (±250) | 1260 ms (±95.3) | 2.15 × (2.00–2.24) **PrimeNG** | 0.18 × (0.16–0.20) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.48 × (0.44–0.56) **Infinite** |
| Descending: click to settled (lower is better) | 602 ms (±27.1) | 280 ms (±4.61) | 3419 ms (±305) | 4066 ms (±250) | 1260 ms (±95.3) | 2.15 × (2.00–2.24) **PrimeNG** | 0.18 × (0.16–0.20) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.48 × (0.44–0.56) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 1494 ms (±81.0) | 1501 ms (±126) | 3664 ms (±349) | 4235 ms (±214) | 1235 ms (±89.9) | 0.99 × (0.86–1.08) ≈ | 0.41 × (0.35–0.45) **Infinite** | 0.35 × (0.33–0.40) **Infinite** | 1.21 × (1.12–1.42) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 611 ms (±27.2) | 281 ms (±4.68) | 3423 ms (±305) | 4066 ms (±250) | 1261 ms (±95.3) | 2.18 × (2.03–2.28) **PrimeNG** | 0.18 × (0.16–0.20) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.48 × (0.45–0.57) **Infinite** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 570 ms (±19.2) | 1200 ms (±47.4) | 3312 ms (±126) | 3580 ms (±102) | 931 ms (±54.8) | 0.47 × (0.44–0.51) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.61 × (0.56–0.66) **Infinite** |
| Ascending: click to settled (lower is better) | 572 ms (±19.3) | 1200 ms (±47.4) | 3312 ms (±126) | 3580 ms (±102) | 931 ms (±54.8) | 0.48 × (0.45–0.51) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.61 × (0.56–0.66) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 562 ms (±42.7) | 441 ms (±4.87) | 3325 ms (±98.7) | 3607 ms (±158) | 997 ms (±62.0) | 1.27 × (1.18–1.43) **PrimeNG** | 0.17 × (0.16–0.19) **Infinite** | 0.16 × (0.14–0.18) **Infinite** | 0.56 × (0.52–0.66) **Infinite** |
| Descending: click to settled (lower is better) | 562 ms (±42.7) | 441 ms (±4.87) | 3325 ms (±98.7) | 3607 ms (±158) | 997 ms (±62.0) | 1.27 × (1.18–1.43) **PrimeNG** | 0.17 × (0.16–0.19) **Infinite** | 0.16 × (0.14–0.18) **Infinite** | 0.56 × (0.52–0.66) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 621 ms (±21.3) | 1310 ms (±71.9) | 3507 ms (±123) | 4022 ms (±114) | 1065 ms (±64.1) | 0.47 × (0.43–0.51) **Infinite** | 0.18 × (0.16–0.18) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.58 × (0.53–0.64) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 572 ms (±44.7) | 588 ms (±42.2) | 3523 ms (±103) | 3608 ms (±158) | 1138 ms (±79.9) | 0.97 × (0.87–1.13) ≈ | 0.16 × (0.15–0.18) **Infinite** | 0.16 × (0.15–0.18) **Infinite** | 0.50 × (0.47–0.59) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 29.5 ms (±0.41) | 37.8 ms (±0.85) | 24.8 ms (±0.19) | 19.5 ms (±0.46) | 18.0 ms (±0.89) | 0.78 × (0.76–0.80) **Infinite** | 1.19 × (1.16–1.21) **AG Grid** | 1.52 × (1.48–1.59) **TanStack** | 1.64 × (1.50–1.69) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 50.4 ms (±4.17) | 48.9 ms (±1.99) | 56.3 ms (±2.61) | 47.7 ms (±2.91) | 26.1 ms (±1.36) | 1.03 × (0.88–1.10) ≈ | 0.90 × (0.76–0.97) **Infinite** | 1.06 × (0.89–1.12) ≈ | 1.93 × (1.64–2.14) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 29.5 ms (±0.41) | 37.8 ms (±0.85) | 24.8 ms (±0.19) | 19.5 ms (±0.46) | 18.0 ms (±0.89) | 0.78 × (0.76–0.80) **Infinite** | 1.19 × (1.16–1.21) **AG Grid** | 1.52 × (1.48–1.59) **TanStack** | 1.64 × (1.50–1.69) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 424 ms (±5.37) | 476 ms (±6.84) | 450 ms (±2.30) | 453 ms (±3.13) | 286 ms (±7.30) | 0.89 × (0.87–0.90) **Infinite** | 0.94 × (0.92–0.95) **Infinite** | 0.94 × (0.91–0.95) **Infinite** | 1.48 × (1.42–1.52) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 79.4 % (±0.75) | 59.3 % (±0.26) | 50.1 % (±2.64) | 61.8 % (±0.54) | 53.6 % (±1.39) | 1.34 × (1.32–1.35) **Infinite** | 1.58 × (1.42–1.60) **Infinite** | 1.28 × (1.26–1.29) **Infinite** | 1.48 × (1.46–1.57) **Infinite** |
| Frames presented without main-thread update (lower is better) | 20.3 % (±0.82) | 40.7 % (±0.26) | 49.4 % (±2.63) | 37.6 % (±0.42) | 46.4 % (±1.39) | 0.50 × (0.49–0.54) **Infinite** | 0.41 × (0.40–0.47) **Infinite** | 0.54 × (0.53–0.58) **Infinite** | 0.44 × (0.41–0.47) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.26) | 0.00 % (±0.00) | 0.28 % (±0.12) | 0.34 % (±0.18) | 0.00 % (±0.00) | 0.00 (0.00 to +0.58) ≈ | 0.00 × (0.00–2.08) ≈ | 0.00 × (0.00–1.68) ≈ | 0.00 (0.00 to +0.58) ≈ |
| Main thread frame rate (rAF) (higher is better) | 54.5 fps (±0.83) | 43.2 fps (±0.18) | 60.0 fps (±0.14) | 60.0 fps (±0.18) | 60.0 fps (±0.15) | 1.26 × (1.24–1.28) **Infinite** | 0.91 × (0.89–0.92) **AG Grid** | 0.91 × (0.89–0.92) **TanStack** | 0.91 × (0.89–0.92) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±9.04) | 33.4 ms (±0.00) | 16.7 ms (±0.00) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 0.50 × (0.50–1.00) **Infinite** | 1.01 × (1.01–1.99) **AG Grid** | 1.01 × (1.00–1.99) **TanStack** | 1.01 × (1.00–1.99) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±0.04) | 83.3 ms (±0.04) | 16.8 ms (±7.42) | 16.8 ms (±9.06) | 16.8 ms (±7.38) | 1.40 × (1.40–1.40) **PrimeNG** | 6.95 × (3.49–6.95) **AG Grid** | 6.95 × (3.49–6.95) **TanStack** | 6.95 × (3.50–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 4.76 % (±1.30) | 35.1 % (±0.23) | 0.00 % (±0.24) | 0.00 % (±0.30) | 0.00 % (±0.24) | 0.14 × (0.10–0.19) **Infinite** | +4.76 (+3.51 to +6.63) **AG Grid** | +4.76 (+3.51 to +6.63) **TanStack** | +4.76 (+3.51 to +6.63) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 75.9 ms (±2.63) | 123 ms (±0.36) | 340 ms (±3.78) | 85.4 ms (±3.15) | 164 ms (±3.71) | 0.62 × (0.61–0.66) **Infinite** | 0.22 × (0.22–0.24) **Infinite** | 0.89 × (0.83–0.96) **Infinite** | 0.46 × (0.45–0.50) **Infinite** |
| Main thread: style recalc (lower is better) | 221 ms (±9.79) | 163 ms (±1.01) | 112 ms (±5.59) | 42.0 ms (±0.66) | 218 ms (±4.03) | 1.35 × (1.31–1.44) **PrimeNG** | 1.97 × (1.88–2.15) **AG Grid** | 5.26 × (5.05–5.62) **TanStack** | 1.02 × (0.98–1.09) ≈ |
| Main thread: all tasks (lower is better) | 1527 ms (±43.6) | 1352 ms (±9.30) | 1392 ms (±21.3) | 1071 ms (±18.4) | 1437 ms (±29.2) | 1.13 × (1.10–1.17) **PrimeNG** | 1.10 × (1.06–1.14) **AG Grid** | 1.43 × (1.36–1.48) **TanStack** | 1.06 × (1.02–1.11) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 95.2 % (±3.21) | 96.8 % (±0.33) | 100 % (±0.00) | 100 % (±3.94) | 82.6 % (±0.40) | 0.98 × (0.92–0.99) **PrimeNG** | 0.95 × (0.89–0.96) **AG Grid** | 0.95 × (0.89–1.04) ≈ | 1.15 × (1.08–1.17) **Infinite** |
| Frames presented without main-thread update (lower is better) | 4.79 % (±3.21) | 3.20 % (±0.33) | 0.00 % (±0.00) | 0.00 % (±3.58) | 17.4 % (±0.40) | 1.50 × (1.29–3.47) **PrimeNG** | +4.79 (+4.14 to +11.1) **AG Grid** | +4.79 (-3.21 to +11.1) ≈ | 0.28 × (0.23–0.64) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.36) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.80 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.00) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 1.00 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.01 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.0 ms (±0.35) | 0.00 ms (±0.00) | 67.5 ms (±3.24) | 48.8 ms (±1.62) | 0.00 ms (±0.00) | +11.0 (+10.4 to +11.4) **PrimeNG** | 0.16 × (0.15–0.17) **Infinite** | 0.23 × (0.21–0.24) **Infinite** | +11.0 (+10.4 to +11.4) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 25.7 ms (±0.82) | 0.00 ms (±0.00) | 32.1 ms (±0.89) | 15.8 ms (±0.33) | 4.59 ms (±0.29) | +25.7 (+24.8 to +26.8) **PrimeNG** | 0.80 × (0.75–0.83) **Infinite** | 1.63 × (1.56–1.70) **TanStack** | 5.61 × (5.28–6.29) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 322 ms (±10.2) | 236 ms (±6.93) | 449 ms (±21.0) | 439 ms (±8.58) | 198 ms (±8.16) | 1.36 × (1.28–1.41) **PrimeNG** | 0.72 × (0.66–0.76) **Infinite** | 0.73 × (0.70–0.77) **Infinite** | 1.62 × (1.55–1.76) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 1.56 % (±1.07) | 2.08 % (±0.47) | 14.9 % (±0.42) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 7.79 % (±5.36) | 10.4 % (±2.35) | 89.2 % (±1.81) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±17.9) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+60.0 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 85.1 % (±2.33) | 14.5 % (±0.75) | 17.5 % (±4.49) | 97.3 % (±1.12) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 61.1 % (±2.79) | 5.64 % (±1.24) | 9.05 % (±0.85) | 59.8 % (±1.05) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 13.0 rows (±2.88) | 18.0 rows (±1.34) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.14) | 75.0 (±1.48) | 62.0 (±0.45) | 59.0 (±2.19) | 73.0 (±0.55) | 0.97 × (0.95–1.00) ≈ | 1.18 × (1.15–1.20) **Infinite** | 1.24 × (1.16–1.28) **Infinite** | 1.00 × (0.97–1.01) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 400 ms (±9.08) | 22.2 ms (±0.40) | 104 ms (±1.14) | 511 ms (±9.93) | 28.1 ms (±0.36) | 18.0 × (17.3–18.5) **PrimeNG** | 3.84 × (3.68–3.92) **AG Grid** | 0.78 × (0.75–0.81) **Infinite** | 14.2 × (13.6–14.5) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 508 ms (±9.74) | 30.7 ms (±0.78) | 115 ms (±0.70) | 694 ms (±10.1) | 32.0 ms (±0.34) | 16.5 × (15.9–17.1) **PrimeNG** | 4.41 × (4.25–4.47) **AG Grid** | 0.73 × (0.70–0.74) **Infinite** | 15.9 × (15.3–16.1) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 400 ms (±9.08) | 22.2 ms (±0.40) | 104 ms (±1.14) | 511 ms (±9.93) | 28.1 ms (±0.36) | 18.0 × (17.3–18.5) **PrimeNG** | 3.84 × (3.68–3.92) **AG Grid** | 0.78 × (0.75–0.81) **Infinite** | 14.2 × (13.6–14.5) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.22 ms (±0.24) | 19.8 ms (±0.47) | 2.79 ms (±0.26) | 3.97 ms (±0.09) | 8.31 ms (±0.72) | 0.11 × (0.11–0.13) **Infinite** | 0.79 × (0.75–1.00) ≈ | 0.56 × (0.53–0.66) **Infinite** | 0.27 × (0.24–0.34) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.00 ms (±0.00) | 9.40 ms (±0.40) | 1.50 ms (±0.11) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 2149 ms (±45.6) | 205 ms (±1.36) | 668 ms (±5.29) | 2723 ms (±40.7) | 240 ms (±9.89) | 10.5 × (10.1–10.7) **PrimeNG** | 3.22 × (3.10–3.28) **AG Grid** | 0.79 × (0.76–0.80) **Infinite** | 8.96 × (8.33–9.25) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 551 ms (±19.7) | 1538 ms (±74.7) | 4086 ms (±202) | 4065 ms (±138) | 1149 ms (±22.3) | 0.36 × (0.34–0.38) **Infinite** | 0.13 × (0.13–0.14) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.48 × (0.46–0.51) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 695 ms (±17.0) | 1581 ms (±76.5) | 4145 ms (±156) | 4555 ms (±170) | 1186 ms (±31.6) | 0.44 × (0.40–0.46) **Infinite** | 0.17 × (0.15–0.17) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.59 × (0.55–0.61) **Infinite** |
| Update to settled (median of updates) (lower is better) | 551 ms (±19.7) | 1538 ms (±74.7) | 4086 ms (±202) | 4065 ms (±138) | 1149 ms (±22.3) | 0.36 × (0.34–0.38) **Infinite** | 0.13 × (0.13–0.14) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.48 × (0.46–0.51) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.1 ms (±0.85) | 22.5 ms (±4.13) | 14.3 ms (±1.06) | 10.7 ms (±19.4) | 12.6 ms (±0.40) | 0.45 × (0.30–0.48) **Infinite** | 0.71 × (0.59–0.80) **Infinite** | 0.94 × (0.19–1.03) ≈ | 0.80 × (0.67–0.83) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.00 ms (±0.00) | 18.2 ms (±12.7) | 0.16 ms (±0.01) | 0.00 ms (±0.00) | 6.86 ms (±0.80) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2867 ms (±82.4) | 7918 ms (±369) | 20697 ms (±941) | 22003 ms (±722) | 6060 ms (±139) | 0.36 × (0.34–0.38) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.47 × (0.46–0.50) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 304 ms (±10.4) | 71.3 ms (±0.67) | 229 ms (±4.67) | 1452 ms (±26.9) | 53.8 ms (±0.71) | 4.26 × (4.16–4.50) **PrimeNG** | 1.33 × (1.28–1.41) **AG Grid** | 0.21 × (0.20–0.22) **Infinite** | 5.66 × (5.49–5.98) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 400 ms (±5.24) | 104 ms (±3.27) | 262 ms (±2.64) | 1614 ms (±31.0) | 57.3 ms (±1.19) | 3.83 × (3.64–3.97) **PrimeNG** | 1.53 × (1.50–1.56) **AG Grid** | 0.25 × (0.24–0.26) **Infinite** | 6.99 × (6.72–7.11) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 318 ms (±6.50) | 78.3 ms (±1.11) | 229 ms (±4.67) | 1452 ms (±26.9) | 53.8 ms (±0.71) | 4.06 × (3.97–4.20) **PrimeNG** | 1.39 × (1.34–1.43) **AG Grid** | 0.22 × (0.21–0.23) **Infinite** | 5.92 × (5.69–6.07) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.14 ms (±0.12) | 24.1 ms (±0.28) | 4.32 ms (±0.24) | 5.47 ms (±0.11) | 6.89 ms (±0.64) | 0.17 × (0.17–0.18) **Infinite** | 0.96 × (0.93–1.07) ≈ | 0.76 × (0.73–0.79) **Infinite** | 0.60 × (0.50–0.64) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.27 ms (±0.01) | 17.0 ms (±0.55) | 3.11 ms (±0.11) | 0.77 ms (±0.03) | 0.58 ms (±0.04) | 0.02 × (0.01–0.02) **Infinite** | 0.09 × (0.08–0.09) **Infinite** | 0.35 × (0.32–0.36) **Infinite** | 0.47 × (0.43–0.54) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1722 ms (±59.4) | 471 ms (±13.1) | 1275 ms (±17.6) | 6747 ms (±98.0) | 482 ms (±9.86) | 3.66 × (3.42–3.75) **PrimeNG** | 1.35 × (1.26–1.39) **AG Grid** | 0.26 × (0.24–0.26) **Infinite** | 3.57 × (3.34–3.70) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 844 ms (±23.2) | 1978 ms (±39.8) | 0.43 × (0.41–0.44) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1061 ms (±31.6) | 2282 ms (±62.2) | 0.46 × (0.44–0.48) **Infinite** |
| Update to settled (median of updates) (lower is better) | 844 ms (±23.2) | 1978 ms (±39.8) | 0.43 × (0.41–0.44) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.43 ms (±0.04) | 2.04 ms (±0.20) | 0.70 × (0.60–0.75) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 4592 ms (±174) | 10430 ms (±194) | 0.44 × (0.41–0.46) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 412 ms (±87.5) | 33.4 ms (±6.37) | 121 ms (±28.0) | 880 ms (±31.0) | 36.6 ms (±52.3) | 12.3 × (9.66–18.9) **PrimeNG** | 3.41 × (2.37–5.01) **AG Grid** | 0.47 × (0.41–0.64) **Infinite** | 11.2 × (2.66–15.8) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 397 ms (±12.1) | 24.4 ms (±3.90) | 94.4 ms (±1.84) | 586 ms (±10.8) | 50.6 ms (±6.53) | 16.3 × (12.4–18.1) **PrimeNG** | 4.21 × (4.00–4.40) **AG Grid** | 0.68 × (0.64–0.70) **Infinite** | 7.84 × (7.44–10.7) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.52 fps (±0.08) | 46.3 fps (±1.16) | 9.78 fps (±0.06) | 1.85 fps (±0.01) | 40.6 fps (±1.44) | 0.05 × (0.05–0.06) **PrimeNG** | 0.26 × (0.25–0.27) **AG Grid** | 1.36 × (1.31–1.43) **Infinite** | 0.06 × (0.06–0.07) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 510 ms (±12.0) | 32.2 ms (±0.94) | 127 ms (±7.15) | 698 ms (±9.77) | 38.0 ms (±5.50) | 15.8 × (15.0–16.4) **PrimeNG** | 4.01 × (3.75–4.32) **AG Grid** | 0.73 × (0.71–0.75) **Infinite** | 13.4 × (11.6–17.0) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 523 ms (±23.3) | 55.2 ms (±15.9) | 208 ms (±3.29) | 710 ms (±10.6) | 117 ms (±8.39) | 9.48 × (5.71–10.2) **PrimeNG** | 2.52 × (2.41–2.72) **AG Grid** | 0.74 × (0.71–0.79) **Infinite** | 4.47 × (3.99–4.82) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3656 ms (±71.4) | 0.00 ms (±14.5) | 2041 ms (±16.3) | 4368 ms (±30.3) | 91.7 ms (±19.0) | +3656 (+3618 to +3773) **PrimeNG** | 1.79 × (1.77–1.85) **AG Grid** | 0.84 × (0.83–0.87) **Infinite** | 39.9 × (29.5–51.4) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.48 ms (±0.23) | 579 ms (±23.6) | 22.0 ms (±0.40) | 6.42 ms (±0.18) | 204 ms (±8.36) | 0.01 × (0.01–0.01) **Infinite** | 0.25 × (0.23–0.26) **Infinite** | 0.85 × (0.79–0.91) **Infinite** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.00 ms (±0.00) | 280 ms (±5.12) | 10.8 ms (±0.18) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: all tasks (lower is better) | 4396 ms (±89.1) | 3985 ms (±7.12) | 4104 ms (±27.6) | 4861 ms (±28.2) | 4021 ms (±54.6) | 1.10 × (1.09–1.14) **PrimeNG** | 1.07 × (1.05–1.11) **AG Grid** | 0.90 × (0.89–0.94) **Infinite** | 1.09 × (1.06–1.13) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 783 ms (±136) | 2563 ms (±261) | 8059 ms (±2069) | 7921 ms (±1585) | 2052 ms (±165) | 0.31 × (0.29–0.47) **Infinite** | 0.10 × (0.09–0.21) **Infinite** | 0.10 × (0.09–0.17) **Infinite** | 0.38 × (0.33–0.52) **Infinite** |
| Update delay, p95 (lower is better) | 552 ms (±16.9) | 1570 ms (±70.6) | 3839 ms (±157) | 3780 ms (±101) | 1161 ms (±34.6) | 0.35 × (0.34–0.39) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.48 × (0.45–0.51) **Infinite** |
| Frames committed per second (higher is better) | 1.68 fps (±0.05) | 0.61 fps (±0.03) | 0.16 fps (±0.03) | 0.25 fps (±0.01) | 0.83 fps (±0.02) | 2.75 × (2.47–2.77) **Infinite** | 10.6 × (9.80–14.5) **Infinite** | 6.80 × (6.30–7.16) **Infinite** | 2.03 × (1.92–2.14) **Infinite** |
| Gap between frames, p95 (lower is better) | 701 ms (±10.7) | 1691 ms (±58.5) | 8090 ms (±337) | 4148 ms (±172) | 1305 ms (±32.4) | 0.41 × (0.41–0.44) **Infinite** | 0.09 × (0.08–0.09) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.54 × (0.52–0.56) **Infinite** |
| Longest gap between frames (lower is better) | 708 ms (±9.87) | 1696 ms (±55.9) | 8287 ms (±231) | 4158 ms (±174) | 1329 ms (±33.0) | 0.42 × (0.41–0.44) **Infinite** | 0.09 × (0.08–0.09) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.53 × (0.52–0.55) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4196 ms (±136) | 6243 ms (±261) | 11889 ms (±2042) | 11727 ms (±1561) | 5722 ms (±164) | 0.67 × (0.66–0.75) **Infinite** | 0.35 × (0.34–0.52) **Infinite** | 0.36 × (0.34–0.50) **Infinite** | 0.73 × (0.69–0.78) **Infinite** |
| Main thread: layout (lower is better) | 13.6 ms (±0.45) | 26.2 ms (±0.74) | 11.8 ms (±0.78) | 6.72 ms (±0.96) | 17.1 ms (±0.33) | 0.52 × (0.49–0.55) **Infinite** | 1.16 × (1.04–1.24) **AG Grid** | 2.03 × (1.98–2.97) **TanStack** | 0.80 × (0.77–0.85) **Infinite** |
| Main thread: style recalc (lower is better) | 0.00 ms (±0.00) | 15.8 ms (±2.18) | 0.07 ms (±0.02) | 0.00 ms (±0.00) | 8.32 ms (±0.29) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** |
| Main thread: all tasks (lower is better) | 4766 ms (±136) | 6545 ms (±261) | 12046 ms (±1984) | 11902 ms (±1585) | 6035 ms (±165) | 0.73 × (0.72–0.81) **Infinite** | 0.40 × (0.38–0.57) **Infinite** | 0.40 × (0.38–0.56) **Infinite** | 0.79 × (0.75–0.84) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 404 ms (±47.5) | 109 ms (±21.9) | 267 ms (±14.4) | 1274 ms (±73.8) | 99.2 ms (±20.4) | 3.72 × (2.91–5.28) **PrimeNG** | 1.51 × (1.37–1.84) **AG Grid** | 0.32 × (0.29–0.39) **Infinite** | 4.08 × (3.61–7.13) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 305 ms (±4.19) | 68.6 ms (±1.67) | 224 ms (±2.31) | 1427 ms (±18.7) | 51.5 ms (±0.46) | 4.45 × (4.29–4.59) **PrimeNG** | 1.36 × (1.34–1.40) **AG Grid** | 0.21 × (0.21–0.22) **Infinite** | 5.93 × (5.87–6.11) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.19 fps (±0.03) | 13.7 fps (±0.10) | 4.00 fps (±0.01) | 0.76 fps (±0.01) | 19.1 fps (±0.27) | 0.23 × (0.23–0.24) **PrimeNG** | 0.80 × (0.78–0.80) **AG Grid** | 4.19 × (4.08–4.25) **Infinite** | 0.17 × (0.16–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 418 ms (±7.37) | 80.6 ms (±1.62) | 308 ms (±2.51) | 1604 ms (±23.2) | 61.4 ms (±1.78) | 5.18 × (5.02–5.34) **PrimeNG** | 1.35 × (1.32–1.38) **AG Grid** | 0.26 × (0.25–0.27) **Infinite** | 6.80 × (6.62–7.16) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 427 ms (±5.24) | 123 ms (±1.73) | 589 ms (±5.13) | 1628 ms (±26.2) | 81.3 ms (±0.83) | 3.48 × (3.39–3.55) **PrimeNG** | 0.72 × (0.71–0.74) **Infinite** | 0.26 × (0.26–0.27) **Infinite** | 5.24 × (5.17–5.35) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3466 ms (±46.7) | 569 ms (±22.5) | 3345 ms (±14.4) | 5018 ms (±78.7) | 66.8 ms (±15.8) | 6.10 × (5.85–6.52) **PrimeNG** | 1.04 × (1.03–1.06) **AG Grid** | 0.69 × (0.68–0.71) **Infinite** | 51.9 × (38.2–65.1) **NG-ZORRO** |
| Main thread: layout (lower is better) | 11.0 ms (±0.42) | 225 ms (±2.26) | 13.5 ms (±0.57) | 4.09 ms (±0.18) | 98.3 ms (±3.80) | 0.05 × (0.05–0.05) **Infinite** | 0.82 × (0.75–0.85) **Infinite** | 2.69 × (2.51–2.87) **TanStack** | 0.11 × (0.10–0.12) **Infinite** |
| Main thread: style recalc (lower is better) | 0.83 ms (±0.01) | 118 ms (±1.82) | 6.56 ms (±0.11) | 0.43 ms (±0.01) | 2.26 ms (±0.14) | 0.01 × (0.01–0.01) **Infinite** | 0.13 × (0.12–0.13) **Infinite** | 1.91 × (1.88–2.02) **TanStack** | 0.37 × (0.34–0.40) **Infinite** |
| Main thread: all tasks (lower is better) | 4387 ms (±47.5) | 4102 ms (±20.3) | 4250 ms (±14.6) | 5255 ms (±77.9) | 4078 ms (±20.3) | 1.07 × (1.06–1.09) **PrimeNG** | 1.03 × (1.02–1.05) **AG Grid** | 0.83 × (0.82–0.86) **Infinite** | 1.08 × (1.07–1.10) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1352 ms (±48.8) | 3582 ms (±824) | 0.38 × (0.35–0.73) **Infinite** |
| Update delay, p95 (lower is better) | 818 ms (±18.1) | 1883 ms (±40.9) | 0.43 × (0.42–0.45) **Infinite** |
| Frames committed per second (higher is better) | 1.13 fps (±0.01) | 0.52 fps (±0.01) | 2.18 × (2.10–2.20) **Infinite** |
| Gap between frames, p95 (lower is better) | 1029 ms (±12.6) | 2049 ms (±48.0) | 0.50 × (0.48–0.52) **Infinite** |
| Longest gap between frames (lower is better) | 1041 ms (±17.8) | 2077 ms (±52.8) | 0.50 × (0.48–0.52) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4962 ms (±43.7) | 7345 ms (±801) | 0.68 × (0.65–0.87) **Infinite** |
| Main thread: layout (lower is better) | 1.55 ms (±0.04) | 1.54 ms (±0.11) | 1.01 × (0.97–1.18) ≈ |
| Main thread: style recalc (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ |
| Main thread: all tasks (lower is better) | 5342 ms (±48.4) | 7563 ms (±824) | 0.71 × (0.68–0.92) **Infinite** |
