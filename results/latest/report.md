# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-01T02:46:58.198Z
- Infinite Table 11.0.2 · PrimeNG Table 21.1.10 · AG Grid 36.3.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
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

Mount the grid with all the rows (data already in memory). "Visible" = from setState to the end of the first frame committed with the whole viewport (first/last visible row and column) showing the right content. "Settled" = until the first frame committed after the grid's last DOM mutation. Memory is the JS heap retained by the grid after GC (heap after mount - heap before mount).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Time to first rows painted (lower is better) | 525 ms (±9.71) | 83.4 ms (±2.21) | 777 ms (±10.7) | 653 ms (±5.24) | 84.3 ms (±2.13) | 6.29 × (6.04–6.57) **PrimeNG** | 0.68 × (0.65–0.70) **Infinite** | 0.80 × (0.78–0.82) **Infinite** | 6.23 × (5.93–6.34) **NG-ZORRO** |
| Time until settled (lower is better) | 550 ms (±9.99) | 83.4 ms (±2.21) | 880 ms (±10.9) | 653 ms (±5.24) | 112 ms (±2.72) | 6.60 × (6.34–6.89) **PrimeNG** | 0.63 × (0.61–0.64) **Infinite** | 0.84 × (0.82–0.86) **Infinite** | 4.93 × (4.77–5.10) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.06 ms (±0.06) | 8.51 ms (±0.55) | 8.16 ms (±0.79) | 3.73 ms (±0.08) | 7.65 ms (±0.70) | 0.36 × (0.32–0.38) **Infinite** | 0.38 × (0.37–0.48) **Infinite** | 0.82 × (0.78–0.85) **Infinite** | 0.40 × (0.34–0.42) **Infinite** |
| Main thread: style recalc (lower is better) | 6.02 ms (±0.23) | 5.00 ms (±0.05) | 10.5 ms (±0.28) | 1.39 ms (±0.20) | 7.05 ms (±0.32) | 1.20 × (1.15–1.26) **PrimeNG** | 0.57 × (0.54–0.60) **Infinite** | 4.34 × (3.30–4.57) **TanStack** | 0.85 × (0.81–0.92) **Infinite** |
| Main thread: all tasks (lower is better) | 561 ms (±12.3) | 85.2 ms (±2.23) | 786 ms (±11.6) | 655 ms (±7.53) | 207 ms (±2.50) | 6.58 × (6.37–6.93) **PrimeNG** | 0.71 × (0.69–0.74) **Infinite** | 0.86 × (0.83–0.88) **Infinite** | 2.71 × (2.65–2.81) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.15 MB (±0.00) | 212 MB (±0.00) | 288 MB (±0.05) | 14.2 MB (±0.00) | 42.1 × (42.1–42.1) **PrimeNG** | 0.43 × (0.43–0.43) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 637 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1434 ms (±55.3) | 1381 ms (±75.2) | 3319 ms (±92.5) | 3957 ms (±156) | 1171 ms (±44.0) | 1.04 × (0.97–1.14) ≈ | 0.43 × (0.41–0.45) **Infinite** | 0.36 × (0.34–0.38) **Infinite** | 1.22 × (1.15–1.32) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1436 ms (±55.3) | 1381 ms (±75.2) | 3319 ms (±92.5) | 3957 ms (±156) | 1171 ms (±44.0) | 1.04 × (0.98–1.15) ≈ | 0.43 × (0.41–0.45) **Infinite** | 0.36 × (0.34–0.38) **Infinite** | 1.23 × (1.15–1.32) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 1481 ms (±54.5) | 282 ms (±6.23) | 3333 ms (±120) | 3896 ms (±160) | 1178 ms (±41.6) | 5.26 × (5.09–5.60) **PrimeNG** | 0.44 × (0.43–0.47) **Infinite** | 0.38 × (0.35–0.40) **Infinite** | 1.26 × (1.19–1.34) **NG-ZORRO** |
| Descending: click to settled (lower is better) | 1481 ms (±54.5) | 282 ms (±6.23) | 3333 ms (±120) | 3896 ms (±160) | 1178 ms (±41.6) | 5.26 × (5.09–5.60) **PrimeNG** | 0.44 × (0.43–0.47) **Infinite** | 0.38 × (0.35–0.40) **Infinite** | 1.26 × (1.19–1.34) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1468 ms (±60.6) | 1487 ms (±76.0) | 3619 ms (±88.0) | 3958 ms (±156) | 1229 ms (±46.0) | 0.99 × (0.92–1.08) ≈ | 0.41 × (0.38–0.43) **Infinite** | 0.37 × (0.35–0.39) **Infinite** | 1.19 × (1.12–1.30) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 1489 ms (±55.2) | 283 ms (±6.17) | 3337 ms (±120) | 3897 ms (±160) | 1179 ms (±41.6) | 5.27 × (5.12–5.62) **PrimeNG** | 0.45 × (0.43–0.48) **Infinite** | 0.38 × (0.36–0.41) **Infinite** | 1.26 × (1.19–1.35) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 519 ms (±19.3) | 1074 ms (±62.3) | 3018 ms (±91.1) | 3188 ms (±190) | 881 ms (±30.5) | 0.48 × (0.44–0.52) **Infinite** | 0.17 × (0.17–0.19) **Infinite** | 0.16 × (0.15–0.18) **Infinite** | 0.59 × (0.57–0.64) **Infinite** |
| Ascending: click to settled (lower is better) | 521 ms (±19.2) | 1074 ms (±62.3) | 3018 ms (±91.1) | 3188 ms (±190) | 881 ms (±30.5) | 0.49 × (0.44–0.52) **Infinite** | 0.17 × (0.17–0.19) **Infinite** | 0.16 × (0.15–0.18) **Infinite** | 0.59 × (0.57–0.65) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 536 ms (±11.7) | 438 ms (±7.83) | 3071 ms (±121) | 2998 ms (±132) | 898 ms (±62.6) | 1.22 × (1.19–1.27) **PrimeNG** | 0.17 × (0.16–0.18) **Infinite** | 0.18 × (0.17–0.19) **Infinite** | 0.60 × (0.56–0.67) **Infinite** |
| Descending: click to settled (lower is better) | 536 ms (±11.7) | 438 ms (±7.83) | 3071 ms (±121) | 2998 ms (±132) | 898 ms (±62.6) | 1.22 × (1.19–1.27) **PrimeNG** | 0.17 × (0.16–0.18) **Infinite** | 0.18 × (0.17–0.19) **Infinite** | 0.60 × (0.56–0.67) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 561 ms (±21.6) | 1185 ms (±64.7) | 3234 ms (±96.6) | 3399 ms (±344) | 1016 ms (±45.0) | 0.47 × (0.43–0.51) **Infinite** | 0.17 × (0.17–0.19) **Infinite** | 0.17 × (0.15–0.19) **Infinite** | 0.55 × (0.52–0.60) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 543 ms (±14.9) | 580 ms (±40.4) | 3319 ms (±101) | 2999 ms (±132) | 1020 ms (±55.5) | 0.94 × (0.83–0.99) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.18 × (0.17–0.19) **Infinite** | 0.53 × (0.51–0.59) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 27.9 ms (±0.27) | 36.9 ms (±1.17) | 24.1 ms (±0.84) | 19.4 ms (±0.70) | 18.1 ms (±1.14) | 0.76 × (0.73–0.80) **Infinite** | 1.16 × (1.15–1.25) **AG Grid** | 1.44 × (1.41–1.54) **TanStack** | 1.54 × (1.44–1.68) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 50.1 ms (±12.5) | 47.2 ms (±0.68) | 56.3 ms (±4.46) | 44.5 ms (±1.14) | 24.6 ms (±0.91) | 1.06 × (0.87–1.50) ≈ | 0.89 × (0.71–1.28) ≈ | 1.12 × (0.92–1.62) ≈ | 2.03 × (1.64–2.93) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 27.9 ms (±0.27) | 36.9 ms (±1.17) | 24.1 ms (±0.84) | 19.4 ms (±0.70) | 18.1 ms (±1.14) | 0.76 × (0.73–0.80) **Infinite** | 1.16 × (1.15–1.25) **AG Grid** | 1.44 × (1.41–1.54) **TanStack** | 1.54 × (1.44–1.68) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 403 ms (±9.08) | 467 ms (±4.55) | 437 ms (±10.7) | 458 ms (±11.6) | 276 ms (±8.82) | 0.86 × (0.84–0.90) **Infinite** | 0.92 × (0.90–0.98) **Infinite** | 0.88 × (0.87–0.93) **Infinite** | 1.46 × (1.40–1.53) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 61.9 % (±1.13) | 59.9 % (±0.44) | 56.9 % (±0.50) | 61.8 % (±0.17) | 51.4 % (±0.88) | 1.03 × (1.00–1.05) ≈ | 1.09 × (1.05–1.10) **Infinite** | 1.00 × (0.96–1.01) ≈ | 1.20 × (1.16–1.22) **Infinite** |
| Frames presented without main-thread update (lower is better) | 38.1 % (±1.02) | 40.1 % (±0.44) | 42.8 % (±0.51) | 37.8 % (±0.18) | 48.6 % (±0.88) | 0.95 × (0.92–0.99) **Infinite** | 0.89 × (0.87–0.93) **Infinite** | 1.01 × (0.99–1.05) ≈ | 0.78 × (0.76–0.82) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.30) | 0.00 % (±0.00) | 0.32 % (±0.00) | 0.34 % (±0.30) | 0.00 % (±0.00) | 0.00 (0.00 to +0.56) ≈ | 0.00 × (0.00–1.78) ≈ | 0.00 × (0.00–1.64) ≈ | 0.00 (0.00 to +0.56) ≈ |
| Main thread frame rate (rAF) (higher is better) | 58.7 fps (±0.18) | 43.6 fps (±0.17) | 60.0 fps (±0.00) | 60.0 fps (±0.29) | 60.0 fps (±0.00) | 1.35 × (1.34–1.36) **Infinite** | 0.98 × (0.98–0.98) **AG Grid** | 0.98 × (0.98–0.99) **TanStack** | 0.98 × (0.98–0.98) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 33.4 ms (±0.00) | 16.7 ms (±0.00) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 0.50 × (0.50–0.50) **Infinite** | 1.01 × (1.00–1.01) ≈ | 1.00 × (1.00–1.01) ≈ | 1.01 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 33.4 ms (±9.09) | 83.3 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±14.9) | 16.8 ms (±0.00) | 0.40 × (0.40–0.60) **Infinite** | 1.99 × (1.99–2.98) **AG Grid** | 1.99 × (0.67–2.98) ≈ | 1.99 × (1.99–2.98) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 1.66 % (±0.46) | 34.1 % (±0.28) | 0.00 % (±0.00) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.05 × (0.03–0.06) **Infinite** | +1.66 (+1.09 to +2.21) **AG Grid** | +1.66 (+1.09 to +2.21) **TanStack** | +1.66 (+1.09 to +2.21) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 67.1 ms (±2.27) | 109 ms (±0.88) | 332 ms (±2.04) | 64.0 ms (±1.05) | 149 ms (±2.78) | 0.61 × (0.57–0.62) **Infinite** | 0.20 × (0.19–0.20) **Infinite** | 1.05 × (0.97–1.06) ≈ | 0.45 × (0.42–0.46) **Infinite** |
| Main thread: style recalc (lower is better) | 194 ms (±7.04) | 148 ms (±2.17) | 103 ms (±1.75) | 31.9 ms (±3.16) | 184 ms (±5.82) | 1.31 × (1.25–1.37) **PrimeNG** | 1.88 × (1.78–1.96) **AG Grid** | 6.07 × (4.96–6.34) **TanStack** | 1.05 × (1.01–1.13) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1302 ms (±32.8) | 1147 ms (±13.7) | 1289 ms (±10.4) | 880 ms (±8.23) | 1200 ms (±12.7) | 1.14 × (1.11–1.18) **PrimeNG** | 1.01 × (0.98–1.05) ≈ | 1.48 × (1.44–1.53) **TanStack** | 1.09 × (1.06–1.12) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.0 % (±3.67) | 96.8 % (±0.43) | 100 % (±0.00) | 100 % (±0.00) | 82.3 % (±7.89) | 0.92 × (0.91–0.99) **PrimeNG** | 0.89 × (0.88–0.96) **AG Grid** | 0.89 × (0.88–0.96) **TanStack** | 1.08 × (0.89–1.16) ≈ |
| Frames presented without main-thread update (lower is better) | 11.0 % (±3.67) | 3.20 % (±0.43) | 0.00 % (±0.00) | 0.00 % (±0.00) | 17.7 % (±7.89) | 3.42 × (1.30–4.49) **PrimeNG** | +11.0 (+4.17 to +11.6) **AG Grid** | +11.0 (+4.17 to +11.6) **TanStack** | -6.73 (-13.5 to +11.0) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 1.01 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.01 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 8.52 ms (±0.68) | 0.00 ms (±0.00) | 54.7 ms (±2.67) | 37.9 ms (±4.14) | 0.00 ms (±0.00) | +8.52 (+8.33 to +9.71) **PrimeNG** | 0.16 × (0.15–0.19) **Infinite** | 0.22 × (0.21–0.30) **Infinite** | +8.52 (+8.33 to +9.71) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 20.4 ms (±0.82) | 0.00 ms (±0.00) | 29.9 ms (±1.71) | 12.1 ms (±1.34) | 2.94 ms (±0.14) | +20.4 (+19.9 to +21.7) **PrimeNG** | 0.68 × (0.65–0.78) **Infinite** | 1.69 × (1.60–2.14) **TanStack** | 6.95 × (6.49–7.73) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 261 ms (±10.7) | 187 ms (±10.9) | 363 ms (±18.2) | 364 ms (±25.7) | 148 ms (±4.86) | 1.40 × (1.33–1.58) **PrimeNG** | 0.72 × (0.70–0.81) **Infinite** | 0.72 × (0.69–0.86) **Infinite** | 1.77 × (1.66–1.87) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.78 % (±0.61) | 2.56 % (±1.11) | 13.9 % (±1.25) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 13.9 % (±3.04) | 12.8 % (±5.54) | 91.8 % (±1.68) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 38.9 % (±33.7) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +61.1 (+24.2 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.7 % (±2.56) | 11.3 % (±1.51) | 16.7 % (±2.19) | 97.2 % (±1.13) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 52.6 % (±3.44) | 4.79 % (±0.95) | 6.61 % (±0.99) | 59.8 % (±1.33) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 11.0 rows (±3.70) | 18.0 rows (±2.68) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 74.0 (±0.55) | 75.0 (±0.00) | 63.0 (±0.84) | 65.0 (±2.28) | 73.0 (±0.84) | 0.99 × (0.99–1.00) ≈ | 1.17 × (1.16–1.21) **Infinite** | 1.14 × (1.10–1.21) **Infinite** | 1.01 × (1.00–1.04) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 348 ms (±9.60) | 21.3 ms (±0.64) | 127 ms (±8.07) | 482 ms (±9.96) | 26.5 ms (±0.19) | 16.4 × (15.5–17.3) **PrimeNG** | 2.75 × (2.42–2.90) **AG Grid** | 0.72 × (0.70–0.77) **Infinite** | 13.1 × (13.0–13.8) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 423 ms (±9.60) | 30.3 ms (±0.70) | 138 ms (±4.81) | 675 ms (±18.2) | 31.2 ms (±0.67) | 14.0 × (13.7–14.9) **PrimeNG** | 3.07 × (2.86–3.22) **AG Grid** | 0.63 × (0.60–0.66) **Infinite** | 13.6 × (13.3–14.4) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 348 ms (±9.60) | 21.3 ms (±0.64) | 127 ms (±8.07) | 482 ms (±9.96) | 26.5 ms (±0.19) | 16.4 × (15.5–17.3) **PrimeNG** | 2.75 × (2.42–2.90) **AG Grid** | 0.72 × (0.70–0.77) **Infinite** | 13.1 × (13.0–13.8) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.39 ms (±0.09) | 18.8 ms (±0.87) | 2.63 ms (±0.17) | 3.92 ms (±0.18) | 7.74 ms (±0.39) | 0.13 × (0.12–0.13) **Infinite** | 0.91 × (0.83–0.99) **Infinite** | 0.61 × (0.55–0.67) **Infinite** | 0.31 × (0.28–0.34) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.34 ms (±0.01) | 9.20 ms (±0.48) | 1.43 ms (±0.07) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.04 × (0.03–0.04) **Infinite** | 0.24 × (0.22–0.26) **Infinite** | +0.34 (+0.32 to +0.34) **TanStack** | +0.34 (+0.32 to +0.34) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1835 ms (±33.3) | 201 ms (±2.38) | 780 ms (±24.1) | 2620 ms (±50.5) | 233 ms (±14.0) | 9.14 × (8.98–9.43) **PrimeNG** | 2.35 × (2.20–2.42) **AG Grid** | 0.70 × (0.68–0.72) **Infinite** | 7.87 × (7.11–8.20) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 530 ms (±44.2) | 1443 ms (±132) | 3988 ms (±315) | 3667 ms (±327) | 1115 ms (±46.1) | 0.37 × (0.33–0.45) **Infinite** | 0.13 × (0.12–0.17) **Infinite** | 0.14 × (0.12–0.17) **Infinite** | 0.47 × (0.45–0.55) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 654 ms (±72.6) | 1521 ms (±125) | 4015 ms (±267) | 4101 ms (±465) | 1126 ms (±59.3) | 0.43 × (0.38–0.52) **Infinite** | 0.16 × (0.14–0.20) **Infinite** | 0.16 × (0.13–0.19) **Infinite** | 0.58 × (0.52–0.70) **Infinite** |
| Update to settled (median of updates) (lower is better) | 530 ms (±44.2) | 1443 ms (±132) | 3988 ms (±315) | 3667 ms (±327) | 1115 ms (±46.1) | 0.37 × (0.33–0.45) **Infinite** | 0.13 × (0.12–0.17) **Infinite** | 0.14 × (0.12–0.17) **Infinite** | 0.47 × (0.45–0.55) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.1 ms (±0.94) | 21.7 ms (±9.30) | 14.7 ms (±0.40) | 11.0 ms (±0.65) | 12.4 ms (±0.07) | 0.46 × (0.24–0.54) **Infinite** | 0.69 × (0.63–0.79) **Infinite** | 0.91 × (0.84–1.11) ≈ | 0.82 × (0.75–0.94) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.38 ms (±0.07) | 17.3 ms (±2.67) | 0.15 ms (±0.01) | 0.00 ms (±0.00) | 7.34 ms (±0.76) | 0.02 × (0.02–0.03) **Infinite** | 2.55 × (2.25–3.47) **AG Grid** | +0.38 (+0.34 to +0.52) **TanStack** | 0.05 × (0.04–0.07) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2758 ms (±246) | 7557 ms (±645) | 19820 ms (±1450) | 20038 ms (±2301) | 5820 ms (±269) | 0.36 × (0.34–0.45) **Infinite** | 0.14 × (0.13–0.17) **Infinite** | 0.14 × (0.12–0.17) **Infinite** | 0.47 × (0.44–0.56) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 317 ms (±5.97) | 72.7 ms (±1.60) | 257 ms (±4.69) | 1476 ms (±25.1) | 54.6 ms (±0.34) | 4.35 × (4.24–4.54) **PrimeNG** | 1.23 × (1.19–1.28) **AG Grid** | 0.21 × (0.21–0.22) **Infinite** | 5.80 × (5.74–6.02) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 382 ms (±6.90) | 104 ms (±0.98) | 290 ms (±3.45) | 1626 ms (±19.6) | 58.1 ms (±0.49) | 3.68 × (3.59–3.78) **PrimeNG** | 1.32 × (1.29–1.35) **AG Grid** | 0.23 × (0.23–0.24) **Infinite** | 6.58 × (6.43–6.76) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 318 ms (±6.85) | 79.1 ms (±1.22) | 257 ms (±4.69) | 1476 ms (±25.1) | 54.6 ms (±0.34) | 4.02 × (3.94–4.19) **PrimeNG** | 1.24 × (1.20–1.29) **AG Grid** | 0.22 × (0.21–0.23) **Infinite** | 5.83 × (5.75–6.05) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.34 ms (±0.29) | 23.9 ms (±0.23) | 5.79 ms (±0.21) | 5.48 ms (±0.36) | 6.82 ms (±0.67) | 0.18 × (0.16–0.19) **Infinite** | 0.75 × (0.66–0.79) **Infinite** | 0.79 × (0.66–0.84) **Infinite** | 0.64 × (0.52–0.71) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.57 ms (±0.03) | 16.5 ms (±0.24) | 0.68 ms (±0.03) | 0.75 ms (±0.08) | 0.52 ms (±0.04) | 0.03 × (0.03–0.04) **Infinite** | 0.83 × (0.78–0.92) **Infinite** | 0.76 × (0.64–0.85) **Infinite** | 1.08 × (0.94–1.20) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 1672 ms (±25.4) | 474 ms (±1.34) | 1410 ms (±18.9) | 6896 ms (±37.1) | 468 ms (±13.4) | 3.52 × (3.48–3.61) **PrimeNG** | 1.19 × (1.16–1.22) **AG Grid** | 0.24 × (0.24–0.25) **Infinite** | 3.57 × (3.36–3.66) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 808 ms (±34.9) | 1833 ms (±41.6) | 0.44 × (0.42–0.47) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 974 ms (±14.9) | 2197 ms (±29.3) | 0.44 × (0.43–0.46) **Infinite** |
| Update to settled (median of updates) (lower is better) | 808 ms (±34.9) | 1833 ms (±41.6) | 0.44 × (0.42–0.47) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.38 ms (±0.08) | 2.13 ms (±0.19) | 0.65 × (0.59–0.77) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.49 ms (±0.02) | 0.00 ms (±0.00) | +0.49 (+0.47 to +0.52) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4131 ms (±119) | 9735 ms (±180) | 0.42 × (0.41–0.45) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 448 ms (±65.4) | 29.2 ms (±5.89) | 142 ms (±23.5) | 806 ms (±54.9) | 34.5 ms (±7.40) | 15.4 × (11.5–19.1) **PrimeNG** | 3.15 × (2.40–3.98) **AG Grid** | 0.56 × (0.51–0.73) **Infinite** | 13.0 × (9.22–17.7) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 364 ms (±11.6) | 21.5 ms (±0.95) | 121 ms (±3.43) | 583 ms (±15.0) | 49.3 ms (±2.94) | 16.9 × (15.9–17.9) **PrimeNG** | 3.00 × (2.83–3.19) **AG Grid** | 0.62 × (0.60–0.66) **Infinite** | 7.37 × (6.70–7.84) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.66 fps (±0.10) | 46.7 fps (±0.98) | 7.52 fps (±0.15) | 1.88 fps (±0.02) | 41.9 fps (±0.70) | 0.06 × (0.05–0.06) **PrimeNG** | 0.35 × (0.33–0.37) **AG Grid** | 1.41 × (1.32–1.46) **Infinite** | 0.06 × (0.06–0.07) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 459 ms (±16.8) | 31.2 ms (±0.50) | 160 ms (±7.79) | 704 ms (±12.2) | 37.2 ms (±4.37) | 14.7 × (14.1–15.5) **PrimeNG** | 2.86 × (2.61–3.02) **AG Grid** | 0.65 × (0.63–0.69) **Infinite** | 12.3 × (11.5–15.5) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 483 ms (±27.0) | 53.1 ms (±1.30) | 263 ms (±8.92) | 715 ms (±14.4) | 112 ms (±12.0) | 9.09 × (8.74–10.0) **PrimeNG** | 1.84 × (1.71–2.03) **AG Grid** | 0.68 × (0.66–0.75) **Infinite** | 4.30 × (3.70–4.93) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3711 ms (±62.2) | 0.00 ms (±0.00) | 2510 ms (±31.7) | 4293 ms (±55.2) | 89.8 ms (±27.8) | +3711 (+3613 to +3761) **PrimeNG** | 1.48 × (1.42–1.50) **AG Grid** | 0.86 × (0.84–0.89) **Infinite** | 41.3 × (26.0–44.1) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.66 ms (±0.51) | 580 ms (±4.49) | 16.9 ms (±1.65) | 6.29 ms (±0.15) | 179 ms (±12.3) | 0.01 × (0.01–0.01) **Infinite** | 0.33 × (0.28–0.36) **Infinite** | 0.90 × (0.75–0.97) **Infinite** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.37 ms (±0.04) | 280 ms (±5.74) | 8.28 ms (±0.18) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.04 × (0.04–0.05) **Infinite** | +0.37 (+0.31 to +0.40) **TanStack** | +0.37 (+0.31 to +0.40) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4433 ms (±64.6) | 3989 ms (±15.5) | 4122 ms (±23.5) | 4787 ms (±52.1) | 4011 ms (±10.8) | 1.11 × (1.10–1.14) **PrimeNG** | 1.08 × (1.06–1.10) **AG Grid** | 0.93 × (0.91–0.96) **Infinite** | 1.11 × (1.09–1.13) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 946 ms (±230) | 2411 ms (±472) | 7784 ms (±1607) | 7570 ms (±1215) | 1914 ms (±408) | 0.39 × (0.30–0.65) **Infinite** | 0.12 × (0.10–0.22) **Infinite** | 0.12 × (0.10–0.18) **Infinite** | 0.49 × (0.34–0.73) **Infinite** |
| Update delay, p95 (lower is better) | 635 ms (±44.8) | 1521 ms (±117) | 3841 ms (±163) | 3838 ms (±113) | 1187 ms (±61.2) | 0.42 × (0.35–0.47) **Infinite** | 0.17 × (0.14–0.17) **Infinite** | 0.17 × (0.14–0.17) **Infinite** | 0.54 × (0.45–0.57) **Infinite** |
| Frames committed per second (higher is better) | 1.48 fps (±0.11) | 0.63 fps (±0.05) | 0.16 fps (±0.03) | 0.25 fps (±0.02) | 0.81 fps (±0.05) | 2.36 × (2.07–2.68) **Infinite** | 9.10 × (8.36–13.9) **Infinite** | 5.89 × (5.37–7.12) **Infinite** | 1.83 × (1.65–2.08) **Infinite** |
| Gap between frames, p95 (lower is better) | 737 ms (±86.9) | 1648 ms (±120) | 8062 ms (±774) | 4160 ms (±520) | 1305 ms (±62.7) | 0.45 × (0.42–0.57) **Infinite** | 0.09 × (0.08–0.11) **Infinite** | 0.18 × (0.14–0.22) **Infinite** | 0.56 × (0.53–0.70) **Infinite** |
| Longest gap between frames (lower is better) | 769 ms (±96.1) | 1657 ms (±122) | 8272 ms (±677) | 4172 ms (±534) | 1324 ms (±58.2) | 0.46 × (0.43–0.59) **Infinite** | 0.09 × (0.08–0.12) **Infinite** | 0.18 × (0.15–0.23) **Infinite** | 0.58 × (0.54–0.73) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4431 ms (±217) | 6090 ms (±469) | 11611 ms (±1579) | 11375 ms (±1193) | 5585 ms (±386) | 0.73 × (0.68–0.83) **Infinite** | 0.38 × (0.36–0.52) **Infinite** | 0.39 × (0.35–0.47) **Infinite** | 0.79 × (0.72–0.87) **Infinite** |
| Main thread: layout (lower is better) | 13.3 ms (±0.33) | 26.5 ms (±13.6) | 14.1 ms (±9.04) | 6.42 ms (±1.14) | 16.6 ms (±1.21) | 0.50 × (0.23–0.53) **Infinite** | 0.94 × (0.44–1.78) ≈ | 2.07 × (1.86–3.08) **TanStack** | 0.80 × (0.79–0.95) **Infinite** |
| Main thread: style recalc (lower is better) | 0.38 ms (±0.04) | 16.3 ms (±3.90) | 0.06 ms (±0.02) | 0.00 ms (±0.00) | 7.82 ms (±0.61) | 0.02 × (0.02–0.03) **Infinite** | 6.62 × (5.57–13.7) **AG Grid** | +0.38 (+0.36 to +0.46) **TanStack** | 0.05 × (0.05–0.06) **Infinite** |
| Main thread: all tasks (lower is better) | 4943 ms (±198) | 6393 ms (±473) | 11766 ms (±1571) | 11551 ms (±1215) | 5895 ms (±407) | 0.77 × (0.72–0.89) **Infinite** | 0.42 × (0.40–0.57) **Infinite** | 0.43 × (0.39–0.52) **Infinite** | 0.84 × (0.77–0.93) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 399 ms (±62.0) | 140 ms (±17.9) | 435 ms (±46.9) | 1165 ms (±56.4) | 106 ms (±21.3) | 2.85 × (2.40–3.66) **PrimeNG** | 0.92 × (0.78–1.19) ≈ | 0.34 × (0.29–0.43) **Infinite** | 3.77 × (3.20–6.75) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 302 ms (±8.93) | 69.2 ms (±2.37) | 245 ms (±2.98) | 1405 ms (±20.4) | 49.7 ms (±1.40) | 4.36 × (4.13–4.59) **PrimeNG** | 1.23 × (1.20–1.30) **AG Grid** | 0.21 × (0.21–0.23) **Infinite** | 6.08 × (5.75–6.40) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.19 fps (±0.09) | 13.8 fps (±0.27) | 3.62 fps (±0.04) | 0.78 fps (±0.01) | 19.3 fps (±0.20) | 0.23 × (0.22–0.24) **PrimeNG** | 0.88 × (0.83–0.89) **AG Grid** | 4.11 × (3.87–4.17) **Infinite** | 0.17 × (0.16–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 387 ms (±10.3) | 79.9 ms (±1.13) | 358 ms (±3.81) | 1555 ms (±5.25) | 58.6 ms (±1.18) | 4.85 × (4.77–5.14) **PrimeNG** | 1.08 × (1.08–1.14) **AG Grid** | 0.25 × (0.25–0.26) **Infinite** | 6.62 × (6.45–7.01) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 430 ms (±17.5) | 122 ms (±1.70) | 641 ms (±3.03) | 1575 ms (±6.92) | 81.1 ms (±3.37) | 3.52 × (3.44–3.79) **PrimeNG** | 0.67 × (0.66–0.72) **Infinite** | 0.27 × (0.27–0.29) **Infinite** | 5.31 × (4.93–5.73) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3467 ms (±51.2) | 560 ms (±44.2) | 3562 ms (±46.8) | 4922 ms (±56.3) | 65.8 ms (±8.64) | 6.19 × (5.60–6.71) **PrimeNG** | 0.97 × (0.96–1.00) ≈ | 0.70 × (0.69–0.72) **Infinite** | 52.7 × (49.3–67.6) **NG-ZORRO** |
| Main thread: layout (lower is better) | 11.3 ms (±1.05) | 222 ms (±2.78) | 15.2 ms (±0.64) | 4.11 ms (±0.03) | 88.3 ms (±4.50) | 0.05 × (0.04–0.05) **Infinite** | 0.74 × (0.62–0.80) **Infinite** | 2.76 × (2.29–2.95) **TanStack** | 0.13 × (0.11–0.14) **Infinite** |
| Main thread: style recalc (lower is better) | 1.17 ms (±0.13) | 115 ms (±3.13) | 1.89 ms (±0.24) | 0.41 ms (±0.02) | 2.02 ms (±0.13) | 0.01 × (0.01–0.01) **Infinite** | 0.62 × (0.47–0.69) **Infinite** | 2.83 × (2.22–3.20) **TanStack** | 0.58 × (0.45–0.62) **Infinite** |
| Main thread: all tasks (lower is better) | 4385 ms (±62.7) | 4119 ms (±13.1) | 4416 ms (±46.8) | 5148 ms (±56.7) | 4085 ms (±21.3) | 1.06 × (1.05–1.09) **PrimeNG** | 0.99 × (0.98–1.02) ≈ | 0.85 × (0.84–0.87) **Infinite** | 1.07 × (1.06–1.10) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1427 ms (±75.5) | 3623 ms (±755) | 0.39 × (0.38–0.73) **Infinite** |
| Update delay, p95 (lower is better) | 809 ms (±17.3) | 1872 ms (±28.6) | 0.43 × (0.42–0.45) **Infinite** |
| Frames committed per second (higher is better) | 1.11 fps (±0.02) | 0.53 fps (±0.01) | 2.11 × (2.06–2.20) **Infinite** |
| Gap between frames, p95 (lower is better) | 1067 ms (±12.9) | 2051 ms (±44.4) | 0.52 × (0.50–0.54) **Infinite** |
| Longest gap between frames (lower is better) | 1105 ms (±8.67) | 2076 ms (±46.8) | 0.53 × (0.51–0.54) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5038 ms (±78.6) | 7385 ms (±731) | 0.68 × (0.67–0.87) **Infinite** |
| Main thread: layout (lower is better) | 1.57 ms (±0.02) | 1.50 ms (±0.15) | 1.05 × (0.93–1.22) ≈ |
| Main thread: style recalc (lower is better) | 0.39 ms (±0.03) | 0.00 ms (±0.00) | +0.39 (+0.37 to +0.43) **TanStack** |
| Main thread: all tasks (lower is better) | 5417 ms (±76.5) | 7604 ms (±755) | 0.71 × (0.70–0.91) **Infinite** |
