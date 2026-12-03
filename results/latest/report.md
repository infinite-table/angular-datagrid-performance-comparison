# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-03T07:57:14.398Z
- Infinite Table 11.1.0 · PrimeNG Table 21.1.10 · AG Grid 36.3.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 555 ms (±13.8) | 86.6 ms (±3.55) | 779 ms (±5.49) | 646 ms (±10.5) | 88.1 ms (±2.80) | 6.40 × (6.04–6.79) **PrimeNG** | 0.71 × (0.69–0.73) **Infinite** | 0.86 × (0.82–0.88) **Infinite** | 6.30 × (6.05–6.70) **NG-ZORRO** |
| Time until settled (lower is better) | 581 ms (±16.6) | 86.6 ms (±3.55) | 883 ms (±6.12) | 646 ms (±10.5) | 114 ms (±5.01) | 6.70 × (6.34–7.13) **PrimeNG** | 0.66 × (0.64–0.69) **Infinite** | 0.90 × (0.86–0.94) **Infinite** | 5.08 × (4.86–5.52) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.25 ms (±0.38) | 8.53 ms (±0.11) | 7.48 ms (±0.78) | 3.84 ms (±0.25) | 8.21 ms (±0.24) | 0.38 × (0.36–0.48) **Infinite** | 0.43 × (0.36–0.54) **Infinite** | 0.85 × (0.79–1.06) ≈ | 0.40 × (0.38–0.49) **Infinite** |
| Main thread: style recalc (lower is better) | 5.89 ms (±0.19) | 5.03 ms (±0.15) | 10.7 ms (±0.12) | 1.44 ms (±0.26) | 7.35 ms (±0.67) | 1.17 × (1.11–1.25) **PrimeNG** | 0.55 × (0.54–0.59) **Infinite** | 4.09 × (2.93–4.38) **TanStack** | 0.80 × (0.70–0.88) **Infinite** |
| Main thread: all tasks (lower is better) | 597 ms (±15.1) | 88.9 ms (±3.50) | 788 ms (±5.82) | 648 ms (±10.6) | 216 ms (±5.29) | 6.72 × (6.33–7.08) **PrimeNG** | 0.76 × (0.73–0.78) **Infinite** | 0.92 × (0.87–0.94) **Infinite** | 2.77 × (2.66–2.88) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.15 MB (±0.00) | 212 MB (±0.00) | 288 MB (±0.06) | 14.2 MB (±0.00) | 42.1 × (42.1–42.1) **PrimeNG** | 0.43 × (0.43–0.43) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 637 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1365 ms (±33.2) | 1345 ms (±84.2) | 3344 ms (±200) | 3962 ms (±177) | 1151 ms (±62.2) | 1.01 × (0.94–1.12) ≈ | 0.41 × (0.37–0.44) **Infinite** | 0.34 × (0.32–0.36) **Infinite** | 1.19 × (1.10–1.26) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1367 ms (±33.2) | 1345 ms (±84.2) | 3344 ms (±200) | 3962 ms (±177) | 1151 ms (±62.2) | 1.02 × (0.94–1.12) ≈ | 0.41 × (0.37–0.44) **Infinite** | 0.35 × (0.32–0.36) **Infinite** | 1.19 × (1.10–1.27) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 1453 ms (±55.5) | 278 ms (±4.15) | 3240 ms (±127) | 3835 ms (±173) | 1200 ms (±39.9) | 5.23 × (5.08–5.62) **PrimeNG** | 0.45 × (0.42–0.48) **Infinite** | 0.38 × (0.35–0.41) **Infinite** | 1.21 × (1.14–1.30) **NG-ZORRO** |
| Descending: click to settled (lower is better) | 1453 ms (±55.5) | 278 ms (±4.15) | 3240 ms (±127) | 3835 ms (±173) | 1200 ms (±39.9) | 5.23 × (5.08–5.62) **PrimeNG** | 0.45 × (0.42–0.48) **Infinite** | 0.38 × (0.35–0.41) **Infinite** | 1.21 × (1.14–1.30) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1405 ms (±33.2) | 1478 ms (±60.9) | 3564 ms (±249) | 3964 ms (±177) | 1202 ms (±62.9) | 0.95 × (0.90–1.00) ≈ | 0.39 × (0.35–0.42) **Infinite** | 0.35 × (0.33–0.37) **Infinite** | 1.17 × (1.08–1.24) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 1461 ms (±56.3) | 278 ms (±4.21) | 3244 ms (±127) | 3835 ms (±173) | 1201 ms (±40.0) | 5.25 × (5.10–5.64) **PrimeNG** | 0.45 × (0.42–0.48) **Infinite** | 0.38 × (0.35–0.41) **Infinite** | 1.22 × (1.15–1.31) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 543 ms (±10.9) | 1109 ms (±23.0) | 3102 ms (±103) | 3186 ms (±145) | 874 ms (±21.7) | 0.49 × (0.48–0.52) **Infinite** | 0.18 × (0.16–0.18) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.62 × (0.60–0.64) **Infinite** |
| Ascending: click to settled (lower is better) | 546 ms (±10.9) | 1109 ms (±23.0) | 3102 ms (±103) | 3186 ms (±145) | 874 ms (±21.7) | 0.49 × (0.48–0.52) **Infinite** | 0.18 × (0.17–0.18) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.62 × (0.60–0.65) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 540 ms (±31.5) | 436 ms (±2.05) | 3297 ms (±76.8) | 3126 ms (±149) | 893 ms (±38.9) | 1.24 × (1.18–1.35) **PrimeNG** | 0.16 × (0.16–0.18) **Infinite** | 0.17 × (0.16–0.19) **Infinite** | 0.60 × (0.55–0.66) **Infinite** |
| Descending: click to settled (lower is better) | 540 ms (±31.5) | 436 ms (±2.05) | 3297 ms (±76.8) | 3126 ms (±149) | 893 ms (±38.9) | 1.24 × (1.18–1.35) **PrimeNG** | 0.16 × (0.16–0.18) **Infinite** | 0.17 × (0.16–0.19) **Infinite** | 0.60 × (0.55–0.66) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 587 ms (±15.1) | 1227 ms (±35.2) | 3431 ms (±100.0) | 3540 ms (±317) | 1017 ms (±28.5) | 0.48 × (0.46–0.50) **Infinite** | 0.17 × (0.17–0.18) **Infinite** | 0.17 × (0.15–0.19) **Infinite** | 0.58 × (0.56–0.62) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 554 ms (±33.1) | 572 ms (±45.3) | 3566 ms (±92.0) | 3127 ms (±150) | 1007 ms (±47.2) | 0.97 × (0.84–1.07) ≈ | 0.16 × (0.14–0.17) **Infinite** | 0.18 × (0.16–0.19) **Infinite** | 0.55 × (0.50–0.60) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 29.6 ms (±1.00) | 36.5 ms (±1.22) | 24.0 ms (±0.46) | 19.3 ms (±0.40) | 18.2 ms (±0.80) | 0.81 × (0.77–0.87) **Infinite** | 1.23 × (1.16–1.28) **AG Grid** | 1.53 × (1.43–1.60) **TanStack** | 1.63 × (1.49–1.76) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 51.4 ms (±13.4) | 49.4 ms (±1.11) | 52.9 ms (±2.71) | 42.2 ms (±3.17) | 25.5 ms (±1.08) | 1.04 × (0.88–1.50) ≈ | 0.97 × (0.82–1.41) ≈ | 1.22 × (1.03–1.76) **TanStack** | 2.01 × (1.70–2.90) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 29.6 ms (±1.00) | 36.5 ms (±1.22) | 24.0 ms (±0.46) | 19.3 ms (±0.40) | 18.2 ms (±0.80) | 0.81 × (0.77–0.87) **Infinite** | 1.23 × (1.16–1.28) **AG Grid** | 1.53 × (1.43–1.60) **TanStack** | 1.63 × (1.49–1.76) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 415 ms (±13.2) | 461 ms (±6.45) | 426 ms (±4.25) | 445 ms (±7.01) | 282 ms (±14.7) | 0.90 × (0.86–0.94) **Infinite** | 0.97 × (0.94–1.02) ≈ | 0.93 × (0.90–0.99) **Infinite** | 1.47 × (1.33–1.54) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 65.7 % (±7.23) | 59.3 % (±0.27) | 50.3 % (±2.57) | 61.9 % (±0.11) | 50.8 % (±0.95) | 1.11 × (1.09–1.35) **Infinite** | 1.31 × (1.17–1.59) **Infinite** | 1.06 × (1.05–1.29) **Infinite** | 1.29 × (1.24–1.57) **Infinite** |
| Frames presented without main-thread update (lower is better) | 34.3 % (±7.36) | 40.7 % (±0.27) | 49.4 % (±2.73) | 37.8 % (±0.11) | 49.2 % (±0.95) | 0.84 × (0.50–0.86) **Infinite** | 0.69 × (0.41–0.79) **Infinite** | 0.91 × (0.53–0.93) **Infinite** | 0.70 × (0.41–0.73) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.26) | 0.00 % (±0.00) | 0.28 % (±0.16) | 0.34 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to +0.57) ≈ | 0.00 × (0.00–2.08) ≈ | 0.00 × (0.00–1.70) ≈ | 0.00 (0.00 to +0.57) ≈ |
| Main thread frame rate (rAF) (higher is better) | 55.2 fps (±0.74) | 43.2 fps (±0.14) | 60.0 fps (±0.15) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.28 × (1.25–1.30) **Infinite** | 0.92 × (0.90–0.94) **AG Grid** | 0.92 × (0.90–0.94) **TanStack** | 0.92 × (0.90–0.94) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±4.81) | 33.4 ms (±0.00) | 16.7 ms (±0.00) | 16.8 ms (±0.04) | 16.7 ms (±0.00) | 0.50 × (0.50–0.82) **Infinite** | 1.01 × (1.00–1.65) **AG Grid** | 1.00 × (1.00–1.64) ≈ | 1.01 × (1.00–1.65) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±0.05) | 83.3 ms (±0.05) | 16.8 ms (±7.38) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.40 × (1.40–1.40) **PrimeNG** | 6.95 × (3.50–6.95) **AG Grid** | 6.95 × (6.94–6.95) **TanStack** | 6.95 × (6.94–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 3.51 % (±1.11) | 35.1 % (±0.43) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.10 × (0.08–0.15) **Infinite** | +3.51 (+2.89 to +5.36) **AG Grid** | +3.51 (+2.89 to +5.36) **TanStack** | +3.51 (+2.89 to +5.36) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 75.6 ms (±1.75) | 120 ms (±2.00) | 352 ms (±5.87) | 78.5 ms (±3.42) | 167 ms (±7.52) | 0.63 × (0.62–0.65) **Infinite** | 0.21 × (0.21–0.22) **Infinite** | 0.96 × (0.91–1.03) ≈ | 0.45 × (0.44–0.50) **Infinite** |
| Main thread: style recalc (lower is better) | 228 ms (±5.21) | 162 ms (±2.26) | 119 ms (±4.83) | 40.5 ms (±4.25) | 217 ms (±10.1) | 1.41 × (1.35–1.45) **PrimeNG** | 1.91 × (1.82–2.04) **AG Grid** | 5.63 × (4.58–5.79) **TanStack** | 1.05 × (1.01–1.17) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1513 ms (±34.4) | 1313 ms (±31.0) | 1519 ms (±64.6) | 1000 ms (±40.6) | 1426 ms (±56.8) | 1.15 × (1.11–1.19) **PrimeNG** | 1.00 × (0.96–1.08) ≈ | 1.51 × (1.41–1.56) **TanStack** | 1.06 × (1.03–1.16) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.0 % (±3.40) | 96.8 % (±0.44) | 100 % (±0.00) | 100 % (±8.82) | 81.8 % (±5.27) | 0.92 × (0.91–0.98) **PrimeNG** | 0.89 × (0.89–0.95) **AG Grid** | 0.89 × (0.89–1.11) ≈ | 1.09 × (1.07–1.26) **Infinite** |
| Frames presented without main-thread update (lower is better) | 11.0 % (±3.40) | 3.20 % (±0.44) | 0.00 % (±0.00) | 0.00 % (±8.50) | 18.2 % (±5.27) | 3.42 × (1.48–4.52) **PrimeNG** | +11.0 (+4.79 to +11.1) **AG Grid** | +11.0 (-8.06 to +11.1) ≈ | 0.60 × (0.26–0.64) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.31) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.70 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 16.7 ms (±0.03) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 1.01 × (1.00–1.01) **PrimeNG** | 1.01 × (0.99–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.01 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.0 ms (±1.70) | 0.00 ms (±0.00) | 66.4 ms (±3.50) | 48.9 ms (±5.55) | 0.00 ms (±0.00) | +11.0 (+9.87 to +14.3) **PrimeNG** | 0.17 × (0.15–0.22) **Infinite** | 0.22 × (0.20–0.29) **Infinite** | +11.0 (+9.87 to +14.3) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 26.3 ms (±1.64) | 0.00 ms (±0.00) | 32.5 ms (±1.37) | 16.1 ms (±1.46) | 4.19 ms (±0.83) | +26.3 (+22.6 to +26.5) **PrimeNG** | 0.81 × (0.70–0.85) **Infinite** | 1.63 × (1.39–2.02) **TanStack** | 6.26 × (5.05–8.40) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 323 ms (±18.4) | 228 ms (±19.6) | 430 ms (±22.1) | 450 ms (±36.4) | 182 ms (±22.3) | 1.41 × (1.24–1.67) **PrimeNG** | 0.75 × (0.66–0.81) **Infinite** | 0.72 × (0.63–0.87) **Infinite** | 1.77 × (1.51–2.02) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 1.89 % (±0.52) | 2.28 % (±0.86) | 14.2 % (±0.52) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 9.46 % (±2.61) | 11.4 % (±4.29) | 89.5 % (±0.47) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 37.9 % (±26.6) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +62.1 (+40.0 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 83.8 % (±1.48) | 12.9 % (±0.80) | 19.4 % (±3.77) | 97.3 % (±0.95) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 58.0 % (±2.15) | 4.69 % (±0.86) | 8.06 % (±1.51) | 60.4 % (±0.43) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 12.0 rows (±3.39) | 18.0 rows (±2.68) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 72.0 (±1.14) | 74.0 (±0.55) | 62.0 (±1.14) | 60.0 (±2.17) | 74.0 (±0.55) | 0.97 × (0.96–1.00) ≈ | 1.16 × (1.13–1.19) **Infinite** | 1.20 × (1.13–1.24) **Infinite** | 0.97 × (0.96–1.00) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 380 ms (±10.1) | 21.8 ms (±0.49) | 127 ms (±1.51) | 491 ms (±6.30) | 27.9 ms (±0.83) | 17.5 × (17.0–18.4) **PrimeNG** | 2.99 × (2.94–3.14) **AG Grid** | 0.77 × (0.76–0.81) **Infinite** | 13.6 × (13.4–14.8) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 446 ms (±8.78) | 30.2 ms (±3.15) | 137 ms (±2.11) | 675 ms (±8.39) | 32.5 ms (±0.74) | 14.8 × (12.1–15.5) **PrimeNG** | 3.26 × (3.16–3.38) **AG Grid** | 0.66 × (0.65–0.69) **Infinite** | 13.7 × (13.5–14.6) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 380 ms (±10.1) | 21.8 ms (±0.49) | 127 ms (±1.51) | 491 ms (±6.30) | 27.9 ms (±0.83) | 17.5 × (17.0–18.4) **PrimeNG** | 2.99 × (2.94–3.14) **AG Grid** | 0.77 × (0.76–0.81) **Infinite** | 13.6 × (13.4–14.8) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.40 ms (±0.14) | 20.6 ms (±2.95) | 2.95 ms (±0.36) | 4.28 ms (±0.31) | 8.59 ms (±1.00) | 0.12 × (0.09–0.13) **Infinite** | 0.81 × (0.69–0.95) **Infinite** | 0.56 × (0.48–0.61) **Infinite** | 0.28 × (0.24–0.35) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.35 ms (±0.01) | 9.28 ms (±0.53) | 1.47 ms (±0.07) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.04 × (0.03–0.04) **Infinite** | 0.24 × (0.22–0.25) **Infinite** | +0.35 (+0.33 to +0.36) **TanStack** | +0.35 (+0.33 to +0.36) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1989 ms (±36.7) | 204 ms (±1.61) | 778 ms (±7.63) | 2685 ms (±34.6) | 235 ms (±9.56) | 9.75 × (9.64–10.1) **PrimeNG** | 2.56 × (2.50–2.65) **AG Grid** | 0.74 × (0.73–0.77) **Infinite** | 8.46 × (7.86–8.76) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 564 ms (±6.93) | 1519 ms (±23.9) | 4166 ms (±95.9) | 4114 ms (±68.3) | 1140 ms (±24.6) | 0.37 × (0.36–0.38) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.49 × (0.47–0.51) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 661 ms (±6.85) | 1568 ms (±28.0) | 4281 ms (±104) | 4597 ms (±72.5) | 1165 ms (±25.0) | 0.42 × (0.42–0.44) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.14 × (0.14–0.15) **Infinite** | 0.57 × (0.56–0.59) **Infinite** |
| Update to settled (median of updates) (lower is better) | 564 ms (±6.93) | 1519 ms (±23.9) | 4166 ms (±95.9) | 4114 ms (±68.3) | 1140 ms (±24.6) | 0.37 × (0.36–0.38) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.49 × (0.47–0.51) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 9.24 ms (±0.65) | 21.5 ms (±1.30) | 14.5 ms (±0.65) | 10.8 ms (±1.75) | 12.4 ms (±0.38) | 0.43 × (0.38–0.49) **Infinite** | 0.64 × (0.60–0.72) **Infinite** | 0.86 × (0.65–1.01) ≈ | 0.75 × (0.70–0.85) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.46 ms (±0.02) | 15.9 ms (±0.68) | 0.16 ms (±0.01) | 0.00 ms (±0.00) | 6.37 ms (±0.64) | 0.03 × (0.03–0.03) **Infinite** | 2.84 × (2.63–3.02) **AG Grid** | +0.46 (+0.43 to +0.48) **TanStack** | 0.07 × (0.06–0.08) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2917 ms (±51.3) | 7825 ms (±109) | 21039 ms (±553) | 22068 ms (±471) | 5992 ms (±127) | 0.37 × (0.36–0.38) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.13 × (0.13–0.13) **Infinite** | 0.49 × (0.46–0.50) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 338 ms (±9.77) | 74.0 ms (±1.54) | 259 ms (±1.01) | 1490 ms (±25.1) | 53.5 ms (±0.93) | 4.56 × (4.34–4.75) **PrimeNG** | 1.30 × (1.24–1.34) **AG Grid** | 0.23 × (0.22–0.23) **Infinite** | 6.31 × (6.01–6.49) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 403 ms (±16.9) | 103 ms (±1.47) | 291 ms (±6.35) | 1699 ms (±45.5) | 58.7 ms (±0.91) | 3.89 × (3.70–4.15) **PrimeNG** | 1.38 × (1.31–1.47) **AG Grid** | 0.24 × (0.22–0.25) **Infinite** | 6.86 × (6.51–7.30) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 339 ms (±14.0) | 80.7 ms (±1.50) | 259 ms (±1.01) | 1490 ms (±25.1) | 53.5 ms (±0.93) | 4.21 × (4.01–4.47) **PrimeNG** | 1.31 × (1.25–1.39) **AG Grid** | 0.23 × (0.22–0.24) **Infinite** | 6.35 × (6.05–6.74) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.20 ms (±0.23) | 24.2 ms (±0.54) | 5.73 ms (±0.11) | 5.44 ms (±0.23) | 7.57 ms (±0.54) | 0.17 × (0.17–0.19) **Infinite** | 0.73 × (0.70–0.80) **Infinite** | 0.77 × (0.73–0.86) **Infinite** | 0.55 × (0.52–0.64) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.64 ms (±0.02) | 17.1 ms (±0.55) | 0.64 ms (±0.03) | 0.73 ms (±0.04) | 0.56 ms (±0.04) | 0.04 × (0.04–0.04) **Infinite** | 0.99 × (0.92–1.04) ≈ | 0.87 × (0.80–0.93) **Infinite** | 1.15 × (1.08–1.33) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1771 ms (±39.0) | 479 ms (±1.51) | 1426 ms (±15.2) | 6955 ms (±49.3) | 474 ms (±8.85) | 3.70 × (3.53–3.73) **PrimeNG** | 1.24 × (1.19–1.25) **AG Grid** | 0.25 × (0.24–0.26) **Infinite** | 3.74 × (3.57–3.85) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 898 ms (±15.7) | 1948 ms (±32.8) | 0.46 × (0.45–0.48) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1070 ms (±22.2) | 2358 ms (±28.9) | 0.45 × (0.44–0.47) **Infinite** |
| Update to settled (median of updates) (lower is better) | 898 ms (±15.7) | 1948 ms (±32.8) | 0.46 × (0.45–0.48) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.45 ms (±0.08) | 2.23 ms (±0.15) | 0.65 × (0.59–0.71) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.51 ms (±0.02) | 0.00 ms (±0.00) | +0.51 (+0.49 to +0.53) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4656 ms (±56.1) | 10193 ms (±160) | 0.46 × (0.44–0.46) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 541 ms (±101) | 36.2 ms (±5.81) | 193 ms (±46.7) | 840 ms (±56.0) | 37.4 ms (±42.7) | 14.9 × (10.8–22.9) **PrimeNG** | 2.80 × (2.04–4.39) **AG Grid** | 0.64 × (0.47–0.77) **Infinite** | 14.5 × (4.13–20.3) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 416 ms (±9.24) | 24.7 ms (±1.06) | 119 ms (±4.79) | 579 ms (±8.13) | 44.1 ms (±10.7) | 16.8 × (15.7–17.6) **PrimeNG** | 3.49 × (3.34–3.76) **AG Grid** | 0.72 × (0.69–0.74) **Infinite** | 9.43 × (7.41–14.1) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.38 fps (±0.08) | 45.3 fps (±1.00) | 7.72 fps (±0.11) | 1.87 fps (±0.02) | 39.4 fps (±0.80) | 0.05 × (0.05–0.05) **PrimeNG** | 0.31 × (0.29–0.32) **AG Grid** | 1.27 × (1.21–1.31) **Infinite** | 0.06 × (0.06–0.06) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 504 ms (±11.2) | 32.6 ms (±0.55) | 161 ms (±2.67) | 691 ms (±8.92) | 36.1 ms (±5.88) | 15.5 × (15.0–16.0) **PrimeNG** | 3.14 × (3.05–3.26) **AG Grid** | 0.73 × (0.71–0.76) **Infinite** | 14.0 × (11.4–16.6) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 540 ms (±14.0) | 56.0 ms (±8.48) | 264 ms (±3.80) | 703 ms (±13.6) | 114 ms (±9.16) | 9.65 × (7.26–10.1) **PrimeNG** | 2.05 × (1.97–2.12) **AG Grid** | 0.77 × (0.74–0.79) **Infinite** | 4.75 × (4.09–5.00) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3800 ms (±75.5) | 0.00 ms (±4.32) | 2494 ms (±43.5) | 4327 ms (±49.6) | 81.2 ms (±18.1) | +3800 (+3715 to +3902) **PrimeNG** | 1.52 × (1.48–1.57) **AG Grid** | 0.88 × (0.86–0.90) **Infinite** | 46.8 × (33.1–53.2) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.39 ms (±0.35) | 580 ms (±5.24) | 17.3 ms (±0.59) | 6.22 ms (±0.31) | 210 ms (±12.9) | 0.01 × (0.01–0.01) **Infinite** | 0.31 × (0.28–0.33) **Infinite** | 0.87 × (0.75–0.91) **Infinite** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.35 ms (±0.08) | 282 ms (±4.21) | 8.72 ms (±0.42) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.04 × (0.03–0.05) **Infinite** | +0.35 (+0.28 to +0.48) **TanStack** | +0.35 (+0.28 to +0.48) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4526 ms (±99.9) | 3995 ms (±17.3) | 4173 ms (±47.6) | 4832 ms (±57.4) | 4035 ms (±74.0) | 1.13 × (1.10–1.16) **PrimeNG** | 1.08 × (1.05–1.11) **AG Grid** | 0.94 × (0.90–0.96) **Infinite** | 1.12 × (1.08–1.15) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1187 ms (±177) | 2062 ms (±250) | 8157 ms (±306) | 7168 ms (±1533) | 1916 ms (±113) | 0.58 × (0.39–0.77) **Infinite** | 0.15 × (0.10–0.15) **Infinite** | 0.17 × (0.11–0.27) **Infinite** | 0.62 × (0.43–0.71) **Infinite** |
| Update delay, p95 (lower is better) | 538 ms (±8.46) | 1452 ms (±72.8) | 3900 ms (±159) | 3754 ms (±323) | 1122 ms (±26.9) | 0.37 × (0.36–0.41) **Infinite** | 0.14 × (0.13–0.14) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.48 × (0.47–0.50) **Infinite** |
| Frames committed per second (higher is better) | 1.73 fps (±0.04) | 0.66 fps (±0.03) | 0.16 fps (±0.00) | 0.26 fps (±0.02) | 0.85 fps (±0.02) | 2.61 × (2.39–2.70) **Infinite** | 10.5 × (10.1–11.0) **Infinite** | 6.70 × (6.42–7.63) **Infinite** | 2.04 × (1.96–2.11) **Infinite** |
| Gap between frames, p95 (lower is better) | 692 ms (±16.4) | 1581 ms (±73.5) | 7835 ms (±260) | 4006 ms (±324) | 1256 ms (±24.7) | 0.44 × (0.43–0.49) **Infinite** | 0.09 × (0.08–0.09) **Infinite** | 0.17 × (0.15–0.18) **Infinite** | 0.55 × (0.54–0.58) **Infinite** |
| Longest gap between frames (lower is better) | 717 ms (±31.2) | 1591 ms (±75.4) | 8035 ms (±273) | 4011 ms (±334) | 1275 ms (±25.9) | 0.45 × (0.43–0.50) **Infinite** | 0.09 × (0.08–0.10) **Infinite** | 0.18 × (0.16–0.19) **Infinite** | 0.56 × (0.54–0.60) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4532 ms (±149) | 5745 ms (±248) | 11985 ms (±307) | 10974 ms (±1514) | 5586 ms (±113) | 0.79 × (0.74–0.87) **Infinite** | 0.38 × (0.35–0.38) **Infinite** | 0.41 × (0.38–0.54) **Infinite** | 0.81 × (0.76–0.85) **Infinite** |
| Main thread: layout (lower is better) | 14.9 ms (±0.79) | 25.8 ms (±0.43) | 13.5 ms (±2.60) | 6.15 ms (±13.6) | 17.0 ms (±0.29) | 0.58 × (0.53–0.62) **Infinite** | 1.10 × (0.97–1.54) ≈ | 2.42 × (0.41–2.91) ≈ | 0.88 × (0.81–0.94) **Infinite** |
| Main thread: style recalc (lower is better) | 0.42 ms (±0.05) | 15.0 ms (±0.41) | 0.07 ms (±0.01) | 0.00 ms (±0.00) | 8.20 ms (±0.39) | 0.03 × (0.02–0.03) **Infinite** | 5.73 × (4.63–7.38) **AG Grid** | +0.42 (+0.34 to +0.47) **TanStack** | 0.05 × (0.04–0.06) **Infinite** |
| Main thread: all tasks (lower is better) | 5169 ms (±176) | 6044 ms (±250) | 12143 ms (±307) | 11149 ms (±1410) | 5897 ms (±112) | 0.86 × (0.79–0.94) **Infinite** | 0.43 × (0.39–0.43) **Infinite** | 0.46 × (0.43–0.60) **Infinite** | 0.88 × (0.81–0.91) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 397 ms (±85.4) | 112 ms (±24.1) | 380 ms (±55.0) | 1119 ms (±621) | 88.9 ms (±13.2) | 3.53 × (2.81–5.33) **PrimeNG** | 1.04 × (0.83–1.51) ≈ | 0.35 × (0.16–0.49) **Infinite** | 4.46 × (3.55–6.41) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 301 ms (±7.46) | 68.4 ms (±1.07) | 243 ms (±3.88) | 1375 ms (±39.2) | 48.6 ms (±1.89) | 4.40 × (4.23–4.54) **PrimeNG** | 1.24 × (1.19–1.28) **AG Grid** | 0.22 × (0.21–0.22) **Infinite** | 6.19 × (5.93–6.68) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.20 fps (±0.08) | 14.1 fps (±0.27) | 3.67 fps (±0.05) | 0.78 fps (±0.02) | 19.7 fps (±0.60) | 0.23 × (0.22–0.24) **PrimeNG** | 0.87 × (0.85–0.91) **AG Grid** | 4.08 × (3.95–4.27) **Infinite** | 0.16 × (0.15–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 384 ms (±14.6) | 80.0 ms (±1.66) | 353 ms (±2.47) | 1552 ms (±38.8) | 55.6 ms (±2.63) | 4.80 × (4.67–5.12) **PrimeNG** | 1.09 × (1.06–1.16) **AG Grid** | 0.25 × (0.24–0.26) **Infinite** | 6.90 × (6.40–7.37) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 438 ms (±13.4) | 126 ms (±5.96) | 645 ms (±6.69) | 1582 ms (±46.8) | 80.2 ms (±6.81) | 3.49 × (3.27–3.72) **PrimeNG** | 0.68 × (0.65–0.71) **Infinite** | 0.28 × (0.26–0.29) **Infinite** | 5.45 × (4.59–5.66) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3473 ms (±70.1) | 500 ms (±55.2) | 3507 ms (±54.9) | 4864 ms (±599) | 44.9 ms (±13.8) | 6.95 × (5.74–7.46) **PrimeNG** | 0.99 × (0.96–1.02) ≈ | 0.71 × (0.56–0.74) **Infinite** | 77.3 × (46.4–83.9) **NG-ZORRO** |
| Main thread: layout (lower is better) | 10.4 ms (±0.43) | 222 ms (±5.35) | 14.7 ms (±0.32) | 4.18 ms (±0.27) | 90.3 ms (±4.42) | 0.05 × (0.05–0.05) **Infinite** | 0.71 × (0.68–0.77) **Infinite** | 2.49 × (2.18–2.69) **TanStack** | 0.12 × (0.11–0.13) **Infinite** |
| Main thread: style recalc (lower is better) | 0.99 ms (±0.09) | 116 ms (±4.14) | 2.00 ms (±0.13) | 0.48 ms (±0.09) | 2.17 ms (±0.13) | 0.01 × (0.01–0.01) **Infinite** | 0.49 × (0.45–0.58) **Infinite** | 2.06 × (1.51–2.49) **TanStack** | 0.46 × (0.43–0.54) **Infinite** |
| Main thread: all tasks (lower is better) | 4382 ms (±84.3) | 4097 ms (±24.3) | 4361 ms (±55.4) | 5100 ms (±621) | 4068 ms (±13.3) | 1.07 × (1.05–1.10) **PrimeNG** | 1.00 × (0.99–1.04) ≈ | 0.86 × (0.68–0.89) **Infinite** | 1.08 × (1.06–1.11) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1550 ms (±241) | 1983 ms (±728) | 0.78 × (0.43–0.99) **Infinite** |
| Update delay, p95 (lower is better) | 839 ms (±46.1) | 2007 ms (±97.8) | 0.42 × (0.40–0.48) **Infinite** |
| Frames committed per second (higher is better) | 1.09 fps (±0.05) | 0.50 fps (±0.02) | 2.15 × (1.99–2.27) **Infinite** |
| Gap between frames, p95 (lower is better) | 1124 ms (±43.3) | 2195 ms (±98.4) | 0.51 × (0.47–0.55) **Infinite** |
| Longest gap between frames (lower is better) | 1158 ms (±50.2) | 2232 ms (±104) | 0.52 × (0.48–0.56) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5146 ms (±238) | 5799 ms (±705) | 0.89 × (0.69–0.96) **Infinite** |
| Main thread: layout (lower is better) | 1.58 ms (±0.07) | 1.18 ms (±0.24) | 1.34 × (0.97–1.56) ≈ |
| Main thread: style recalc (lower is better) | 0.36 ms (±0.06) | 0.00 ms (±0.00) | +0.36 (+0.32 to +0.47) **TanStack** |
| Main thread: all tasks (lower is better) | 5532 ms (±241) | 5964 ms (±728) | 0.93 × (0.73–1.00) **Infinite** |
