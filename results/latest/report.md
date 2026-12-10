# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-10T03:25:44.561Z
- Infinite Table 12.0.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 508 ms (±11.4) | 80.3 ms (±1.75) | 597 ms (±15.1) | 648 ms (±9.11) | 84.4 ms (±2.59) | 6.33 × (6.22–6.71) **PrimeNG** | 0.85 × (0.83–0.89) **Infinite** | 0.78 × (0.77–0.81) **Infinite** | 6.03 × (5.91–6.38) **NG-ZORRO** |
| Time until settled (lower is better) | 536 ms (±11.9) | 80.3 ms (±1.75) | 700 ms (±18.9) | 648 ms (±9.11) | 110 ms (±2.54) | 6.67 × (6.52–7.04) **PrimeNG** | 0.77 × (0.73–0.80) **Infinite** | 0.83 × (0.81–0.86) **Infinite** | 4.88 × (4.77–5.07) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.12 ms (±0.20) | 8.55 ms (±0.30) | 6.64 ms (±0.38) | 3.79 ms (±0.07) | 7.59 ms (±0.39) | 0.36 × (0.34–0.41) **Infinite** | 0.47 × (0.43–0.53) **Infinite** | 0.82 × (0.80–0.92) **Infinite** | 0.41 × (0.38–0.46) **Infinite** |
| Main thread: style recalc (lower is better) | 5.85 ms (±0.17) | 4.94 ms (±0.07) | 11.6 ms (±0.36) | 1.46 ms (±0.24) | 6.69 ms (±0.15) | 1.18 × (1.14–1.24) **PrimeNG** | 0.50 × (0.48–0.52) **Infinite** | 4.01 × (3.14–4.31) **TanStack** | 0.87 × (0.84–0.91) **Infinite** |
| Main thread: all tasks (lower is better) | 555 ms (±12.0) | 82.0 ms (±1.49) | 653 ms (±23.3) | 654 ms (±11.6) | 206 ms (±3.19) | 6.76 × (6.59–7.06) **PrimeNG** | 0.85 × (0.82–0.90) **Infinite** | 0.85 × (0.83–0.88) **Infinite** | 2.69 × (2.63–2.81) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.6 MB (±0.04) | 2.17 MB (±0.00) | 201 MB (±0.00) | 304 MB (±0.00) | 14.2 MB (±0.00) | 41.8 × (41.8–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.30 × (0.30–0.30) **Infinite** | 6.38 × (6.38–6.38) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 288 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.03 × (1.02–1.08) **PrimeNG** | 0.05 × (0.05–0.05) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.70 × (0.70–0.74) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1479 ms (±26.2) | 1409 ms (±25.8) | 3493 ms (±187) | 4156 ms (±155) | 1155 ms (±32.3) | 1.05 × (1.01–1.08) **PrimeNG** | 0.42 × (0.41–0.47) **Infinite** | 0.36 × (0.34–0.39) **Infinite** | 1.28 × (1.21–1.31) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1481 ms (±26.2) | 1409 ms (±25.8) | 3493 ms (±187) | 4156 ms (±155) | 1155 ms (±32.3) | 1.05 × (1.01–1.08) **PrimeNG** | 0.42 × (0.41–0.47) **Infinite** | 0.36 × (0.34–0.39) **Infinite** | 1.28 × (1.21–1.32) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 1518 ms (±48.2) | 280 ms (±2.13) | 3452 ms (±190) | 4082 ms (±186) | 1244 ms (±49.8) | 5.41 × (5.23–5.63) **PrimeNG** | 0.44 × (0.42–0.50) **Infinite** | 0.37 × (0.36–0.41) **Infinite** | 1.22 × (1.16–1.30) **NG-ZORRO** |
| Descending: click to settled (lower is better) | 1518 ms (±48.2) | 280 ms (±2.13) | 3452 ms (±190) | 4082 ms (±186) | 1244 ms (±49.8) | 5.41 × (5.23–5.63) **PrimeNG** | 0.44 × (0.42–0.50) **Infinite** | 0.37 × (0.36–0.41) **Infinite** | 1.22 × (1.16–1.30) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1516 ms (±27.8) | 1569 ms (±53.0) | 3685 ms (±166) | 4158 ms (±155) | 1206 ms (±58.1) | 0.97 × (0.94–1.03) ≈ | 0.41 × (0.39–0.44) **Infinite** | 0.36 × (0.35–0.40) **Infinite** | 1.26 × (1.15–1.30) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 1530 ms (±50.5) | 281 ms (±2.08) | 3455 ms (±190) | 4083 ms (±186) | 1245 ms (±49.9) | 5.44 × (5.24–5.66) **PrimeNG** | 0.44 × (0.42–0.50) **Infinite** | 0.37 × (0.36–0.41) **Infinite** | 1.23 × (1.17–1.31) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 556 ms (±7.03) | 1190 ms (±25.8) | 3332 ms (±82.6) | 3667 ms (±123) | 943 ms (±31.8) | 0.47 × (0.45–0.48) **Infinite** | 0.17 × (0.16–0.17) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.59 × (0.57–0.62) **Infinite** |
| Ascending: click to settled (lower is better) | 558 ms (±6.89) | 1190 ms (±25.8) | 3332 ms (±82.6) | 3667 ms (±123) | 943 ms (±31.8) | 0.47 × (0.45–0.48) **Infinite** | 0.17 × (0.16–0.17) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.59 × (0.57–0.62) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 552 ms (±30.4) | 443 ms (±1.77) | 3479 ms (±148) | 3612 ms (±136) | 954 ms (±18.5) | 1.25 × (1.17–1.34) **PrimeNG** | 0.16 × (0.14–0.17) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.58 × (0.54–0.62) **Infinite** |
| Descending: click to settled (lower is better) | 552 ms (±30.4) | 443 ms (±1.77) | 3479 ms (±148) | 3612 ms (±136) | 954 ms (±18.5) | 1.25 × (1.17–1.34) **PrimeNG** | 0.16 × (0.14–0.17) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.58 × (0.54–0.62) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 604 ms (±8.23) | 1307 ms (±35.2) | 3599 ms (±126) | 4057 ms (±141) | 1061 ms (±48.6) | 0.46 × (0.44–0.47) **Infinite** | 0.17 × (0.16–0.17) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.57 × (0.52–0.58) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 563 ms (±29.4) | 586 ms (±44.3) | 3728 ms (±154) | 3613 ms (±136) | 1088 ms (±46.1) | 0.96 × (0.83–1.03) ≈ | 0.15 × (0.14–0.16) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.52 × (0.47–0.56) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 28.2 ms (±1.23) | 36.1 ms (±1.36) | 24.2 ms (±0.18) | 18.7 ms (±0.30) | 17.5 ms (±0.66) | 0.78 × (0.72–0.85) **Infinite** | 1.16 × (1.14–1.27) **AG Grid** | 1.51 × (1.47–1.64) **TanStack** | 1.61 × (1.49–1.75) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 42.8 ms (±4.50) | 47.6 ms (±2.03) | 52.1 ms (±2.33) | 45.3 ms (±2.75) | 25.2 ms (±1.55) | 0.90 × (0.83–1.07) ≈ | 0.82 × (0.75–0.98) **Infinite** | 0.94 × (0.87–1.15) ≈ | 1.70 × (1.55–2.08) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 28.2 ms (±1.23) | 36.1 ms (±1.36) | 24.2 ms (±0.18) | 18.7 ms (±0.30) | 17.5 ms (±0.66) | 0.78 × (0.72–0.85) **Infinite** | 1.16 × (1.14–1.27) **AG Grid** | 1.51 × (1.47–1.64) **TanStack** | 1.61 × (1.49–1.75) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 421 ms (±9.83) | 474 ms (±2.75) | 444 ms (±6.78) | 450 ms (±10.6) | 276 ms (±3.54) | 0.89 × (0.85–0.90) **Infinite** | 0.95 × (0.91–0.97) **Infinite** | 0.93 × (0.89–0.97) **Infinite** | 1.53 × (1.46–1.56) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 65.0 % (±4.73) | 59.6 % (±0.46) | 55.7 % (±3.23) | 61.9 % (±5.22) | 50.8 % (±0.37) | 1.09 × (1.03–1.24) **Infinite** | 1.17 × (1.10–1.32) **Infinite** | 1.05 × (0.99–1.29) ≈ | 1.28 × (1.20–1.45) **Infinite** |
| Frames presented without main-thread update (lower is better) | 34.9 % (±4.52) | 40.4 % (±0.46) | 43.7 % (±3.24) | 37.8 % (±5.25) | 49.2 % (±0.37) | 0.86 × (0.65–0.94) **Infinite** | 0.80 × (0.60–0.87) **Infinite** | 0.93 × (0.70–1.01) ≈ | 0.71 × (0.54–0.77) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.40) | 0.00 % (±0.00) | 0.28 % (±0.22) | 0.34 % (±0.03) | 0.00 % (±0.00) | 0.00 (0.00 to +0.85) ≈ | -0.28 (-0.62 to +0.57) ≈ | 0.00 × (0.00–2.50) ≈ | 0.00 (0.00 to +0.85) ≈ |
| Main thread frame rate (rAF) (higher is better) | 55.8 fps (±1.73) | 43.6 fps (±0.35) | 60.0 fps (±0.14) | 60.0 fps (±0.00) | 60.0 fps (±0.15) | 1.28 × (1.24–1.34) **Infinite** | 0.93 × (0.90–0.97) **AG Grid** | 0.93 × (0.90–0.97) **TanStack** | 0.93 × (0.90–0.97) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±7.38) | 33.4 ms (±0.00) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 0.50 × (0.50–1.00) **Infinite** | 1.00 × (1.00–1.98) **AG Grid** | 1.00 × (1.00–1.99) **TanStack** | 1.01 × (1.00–1.99) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±41.5) | 83.3 ms (±0.05) | 16.8 ms (±7.42) | 16.8 ms (±0.00) | 16.8 ms (±7.42) | 1.40 × (0.40–1.40) ≈ | 6.94 × (1.99–6.95) **AG Grid** | 6.94 × (1.99–6.95) **TanStack** | 6.94 × (1.99–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 2.89 % (±1.41) | 34.3 % (±0.58) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.24) | 0.08 × (0.08–0.17) **Infinite** | +2.89 (+2.35 to +5.99) **AG Grid** | +2.89 (+2.76 to +5.99) **TanStack** | +2.89 (+2.35 to +5.99) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 69.4 ms (±2.84) | 117 ms (±1.37) | 320 ms (±4.50) | 69.7 ms (±4.76) | 153 ms (±1.73) | 0.59 × (0.56–0.62) **Infinite** | 0.22 × (0.20–0.23) **Infinite** | 0.99 × (0.87–1.03) ≈ | 0.45 × (0.43–0.47) **Infinite** |
| Main thread: style recalc (lower is better) | 209 ms (±8.00) | 158 ms (±1.04) | 97.8 ms (±5.59) | 36.2 ms (±3.90) | 192 ms (±5.45) | 1.33 × (1.27–1.38) **PrimeNG** | 2.14 × (1.92–2.26) **AG Grid** | 5.78 × (4.85–6.31) **TanStack** | 1.09 × (1.02–1.14) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1395 ms (±52.0) | 1244 ms (±14.3) | 1225 ms (±51.1) | 932 ms (±62.2) | 1257 ms (±34.2) | 1.12 × (1.07–1.18) **PrimeNG** | 1.14 × (1.04–1.20) **AG Grid** | 1.50 × (1.32–1.59) **TanStack** | 1.11 × (1.05–1.17) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.0 % (±3.09) | 96.8 % (±0.04) | 100 % (±0.00) | 100 % (±0.00) | 82.2 % (±5.20) | 0.92 × (0.92–0.99) **PrimeNG** | 0.89 × (0.89–0.96) **AG Grid** | 0.89 × (0.89–0.96) **TanStack** | 1.08 × (1.08–1.26) **Infinite** |
| Frames presented without main-thread update (lower is better) | 11.0 % (±3.09) | 3.23 % (±0.04) | 0.00 % (±0.00) | 0.00 % (±0.00) | 17.8 % (±5.20) | 3.40 × (1.27–3.47) **PrimeNG** | +11.0 (+4.11 to +11.2) **AG Grid** | +11.0 (+4.11 to +11.2) **TanStack** | 0.62 × (0.23–0.62) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.05) | 1.00 × (1.00–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.01 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 10.6 ms (±0.20) | 0.00 ms (±0.00) | 60.4 ms (±2.48) | 44.7 ms (±3.41) | 0.00 ms (±0.00) | +10.6 (+10.4 to +10.9) **PrimeNG** | 0.18 × (0.17–0.19) **Infinite** | 0.24 × (0.22–0.27) **Infinite** | +10.6 (+10.4 to +10.9) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 25.3 ms (±1.02) | 0.00 ms (±0.00) | 31.1 ms (±0.84) | 14.7 ms (±1.03) | 3.90 ms (±0.28) | +25.3 (+23.9 to +26.1) **PrimeNG** | 0.81 × (0.76–0.85) **Infinite** | 1.72 × (1.62–1.98) **TanStack** | 6.49 × (6.03–7.30) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 312 ms (±11.6) | 204 ms (±10.6) | 408 ms (±14.3) | 412 ms (±21.4) | 172 ms (±9.94) | 1.53 × (1.37–1.58) **PrimeNG** | 0.76 × (0.72–0.80) **Infinite** | 0.76 × (0.72–0.83) **Infinite** | 1.81 × (1.65–1.93) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.03 % (±0.60) | 2.56 % (±0.70) | 14.8 % (±0.86) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 10.1 % (±3.01) | 12.8 % (±3.50) | 90.4 % (±0.41) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±36.6) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+31.6 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 83.6 % (±2.26) | 11.5 % (±1.39) | 18.5 % (±4.80) | 97.3 % (±0.74) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 57.8 % (±2.45) | 6.34 % (±0.92) | 7.29 % (±1.50) | 59.6 % (±0.80) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 17.0 rows (±1.92) | 18.0 rows (±3.29) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 72.0 (±1.22) | 74.0 (±0.84) | 62.0 (±0.55) | 62.0 (±3.00) | 74.0 (±0.00) | 0.97 × (0.95–0.99) **PrimeNG** | 1.16 × (1.13–1.20) **Infinite** | 1.16 × (1.11–1.24) **Infinite** | 0.97 × (0.95–0.99) **NG-ZORRO** |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 424 ms (±28.5) | 22.1 ms (±0.51) | 104 ms (±1.48) | 498 ms (±6.63) | 27.8 ms (±0.46) | 19.2 × (17.0–20.3) **PrimeNG** | 4.09 × (3.61–4.32) **AG Grid** | 0.85 × (0.75–0.90) **Infinite** | 15.2 × (13.5–16.1) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 512 ms (±23.0) | 30.3 ms (±0.55) | 113 ms (±1.57) | 689 ms (±8.08) | 32.7 ms (±4.50) | 16.9 × (15.7–17.7) **PrimeNG** | 4.53 × (4.18–4.66) **AG Grid** | 0.74 × (0.69–0.77) **Infinite** | 15.7 × (12.1–16.2) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 424 ms (±28.5) | 22.1 ms (±0.51) | 104 ms (±1.48) | 498 ms (±6.63) | 27.8 ms (±0.46) | 19.2 × (17.0–20.3) **PrimeNG** | 4.09 × (3.61–4.32) **AG Grid** | 0.85 × (0.75–0.90) **Infinite** | 15.2 × (13.5–16.1) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.50 ms (±0.12) | 20.4 ms (±0.72) | 3.09 ms (±0.09) | 3.85 ms (±0.19) | 7.72 ms (±3.11) | 0.12 × (0.11–0.13) **Infinite** | 0.81 × (0.74–0.87) **Infinite** | 0.65 × (0.58–0.67) **Infinite** | 0.32 × (0.17–0.35) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.36 ms (±0.01) | 9.70 ms (±0.35) | 1.57 ms (±0.08) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.04 × (0.04–0.04) **Infinite** | 0.23 × (0.22–0.25) **Infinite** | +0.36 (+0.35 to +0.37) **TanStack** | +0.36 (+0.35 to +0.37) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 2224 ms (±119) | 205 ms (±1.85) | 671 ms (±8.42) | 2701 ms (±17.1) | 239 ms (±8.95) | 10.8 × (9.72–11.1) **PrimeNG** | 3.32 × (2.98–3.39) **AG Grid** | 0.82 × (0.74–0.84) **Infinite** | 9.31 × (8.35–9.62) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 552 ms (±28.6) | 1467 ms (±78.8) | 3908 ms (±207) | 3922 ms (±260) | 1133 ms (±43.6) | 0.38 × (0.34–0.41) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.49 × (0.45–0.53) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 683 ms (±49.1) | 1545 ms (±103) | 4004 ms (±188) | 4370 ms (±240) | 1157 ms (±52.0) | 0.44 × (0.40–0.50) **Infinite** | 0.17 × (0.15–0.19) **Infinite** | 0.16 × (0.14–0.18) **Infinite** | 0.59 × (0.54–0.67) **Infinite** |
| Update to settled (median of updates) (lower is better) | 552 ms (±28.6) | 1467 ms (±78.8) | 3908 ms (±207) | 3922 ms (±260) | 1133 ms (±43.6) | 0.38 × (0.34–0.41) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.49 × (0.45–0.53) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 9.23 ms (±0.89) | 21.5 ms (±0.72) | 13.7 ms (±0.47) | 9.98 ms (±5.17) | 12.2 ms (±0.18) | 0.43 × (0.40–0.50) **Infinite** | 0.67 × (0.63–0.78) **Infinite** | 0.92 × (0.43–1.11) ≈ | 0.76 × (0.71–0.88) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.44 ms (±0.04) | 16.9 ms (±11.4) | 0.15 ms (±0.01) | 0.00 ms (±0.00) | 7.15 ms (±0.70) | 0.03 × (0.01–0.03) **Infinite** | 2.84 × (2.34–3.00) **AG Grid** | +0.44 (+0.36 to +0.46) **TanStack** | 0.06 × (0.05–0.07) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2869 ms (±133) | 7725 ms (±351) | 19607 ms (±1061) | 20965 ms (±1501) | 5975 ms (±244) | 0.37 × (0.35–0.41) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.48 × (0.45–0.52) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 338 ms (±12.9) | 72.0 ms (±1.55) | 229 ms (±3.65) | 1477 ms (±19.0) | 54.7 ms (±1.06) | 4.69 × (4.47–4.94) **PrimeNG** | 1.47 × (1.41–1.55) **AG Grid** | 0.23 × (0.22–0.24) **Infinite** | 6.17 × (5.89–6.51) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 391 ms (±15.5) | 104 ms (±1.38) | 262 ms (±2.45) | 1651 ms (±22.4) | 59.2 ms (±1.35) | 3.76 × (3.66–4.07) **PrimeNG** | 1.49 × (1.46–1.61) **AG Grid** | 0.24 × (0.23–0.26) **Infinite** | 6.60 × (6.42–7.14) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 341 ms (±12.0) | 79.4 ms (±1.26) | 229 ms (±3.65) | 1477 ms (±19.0) | 54.7 ms (±1.06) | 4.30 × (4.08–4.49) **PrimeNG** | 1.49 × (1.42–1.55) **AG Grid** | 0.23 × (0.22–0.24) **Infinite** | 6.23 × (5.93–6.51) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.20 ms (±0.11) | 24.0 ms (±0.50) | 4.68 ms (±0.28) | 5.26 ms (±0.36) | 7.74 ms (±0.80) | 0.18 × (0.17–0.18) **Infinite** | 0.90 × (0.82–0.98) **Infinite** | 0.80 × (0.70–0.82) **Infinite** | 0.54 × (0.49–0.64) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.60 ms (±0.02) | 16.8 ms (±0.44) | 3.33 ms (±0.17) | 0.72 ms (±0.04) | 0.53 ms (±0.04) | 0.04 × (0.03–0.04) **Infinite** | 0.18 × (0.17–0.20) **Infinite** | 0.84 × (0.75–0.89) **Infinite** | 1.14 × (1.07–1.31) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1749 ms (±68.7) | 476 ms (±8.86) | 1280 ms (±19.1) | 6933 ms (±63.5) | 479 ms (±20.3) | 3.68 × (3.54–3.94) **PrimeNG** | 1.37 × (1.32–1.46) **AG Grid** | 0.25 × (0.24–0.27) **Infinite** | 3.65 × (3.42–3.91) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 922 ms (±14.2) | 1955 ms (±35.5) | 0.47 × (0.45–0.48) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1096 ms (±37.9) | 2289 ms (±33.5) | 0.48 × (0.46–0.50) **Infinite** |
| Update to settled (median of updates) (lower is better) | 922 ms (±14.2) | 1955 ms (±35.5) | 0.47 × (0.45–0.48) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.48 ms (±0.12) | 2.24 ms (±0.16) | 0.66 × (0.57–0.73) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.54 ms (±0.03) | 0.00 ms (±0.00) | +0.54 (+0.48 to +0.55) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4711 ms (±115) | 10185 ms (±164) | 0.46 × (0.45–0.48) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 541 ms (±104) | 39.0 ms (±5.21) | 114 ms (±22.9) | 889 ms (±47.2) | 39.0 ms (±43.1) | 13.9 × (11.6–20.3) **PrimeNG** | 4.76 × (3.46–6.34) **AG Grid** | 0.61 × (0.52–0.79) **Infinite** | 13.9 × (4.10–21.0) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 413 ms (±30.8) | 22.7 ms (±1.34) | 95.5 ms (±1.84) | 606 ms (±15.6) | 47.3 ms (±10.5) | 18.2 × (16.1–20.3) **PrimeNG** | 4.32 × (3.98–4.82) **AG Grid** | 0.68 × (0.64–0.76) **Infinite** | 8.72 × (7.54–14.3) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.39 fps (±0.14) | 46.0 fps (±1.16) | 9.76 fps (±0.09) | 1.85 fps (±0.02) | 40.4 fps (±1.16) | 0.05 × (0.05–0.06) **PrimeNG** | 0.25 × (0.22–0.25) **AG Grid** | 1.29 × (1.15–1.34) **Infinite** | 0.06 × (0.05–0.06) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 507 ms (±22.5) | 31.5 ms (±1.20) | 122 ms (±4.92) | 717 ms (±12.6) | 35.5 ms (±4.47) | 16.1 × (14.8–16.9) **PrimeNG** | 4.15 × (3.83–4.39) **AG Grid** | 0.71 × (0.66–0.74) **Infinite** | 14.3 × (12.0–16.5) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 520 ms (±26.1) | 55.5 ms (±5.80) | 207 ms (±5.39) | 733 ms (±16.6) | 111 ms (±9.99) | 9.38 × (7.77–10.2) **PrimeNG** | 2.51 × (2.36–2.68) **AG Grid** | 0.71 × (0.67–0.77) **Infinite** | 4.67 × (4.07–5.23) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3805 ms (±112) | 0.00 ms (±0.00) | 2043 ms (±21.5) | 4376 ms (±46.4) | 90.6 ms (±30.2) | +3805 (+3719 to +4007) **PrimeNG** | 1.86 × (1.82–1.96) **AG Grid** | 0.87 × (0.85–0.92) **Infinite** | 42.0 × (35.8–124) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.11 ms (±0.30) | 582 ms (±3.43) | 21.3 ms (±1.09) | 6.32 ms (±0.20) | 197 ms (±3.66) | 0.01 × (0.01–0.01) **Infinite** | 0.24 × (0.22–0.26) **Infinite** | 0.81 × (0.74–0.87) **Infinite** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.38 ms (±0.04) | 277 ms (±5.54) | 10.9 ms (±0.24) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.04 × (0.03–0.04) **Infinite** | +0.38 (+0.32 to +0.41) **TanStack** | +0.38 (+0.32 to +0.41) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4527 ms (±103) | 4006 ms (±6.68) | 4093 ms (±22.7) | 4871 ms (±52.8) | 4047 ms (±79.3) | 1.13 × (1.11–1.17) **PrimeNG** | 1.11 × (1.09–1.15) **AG Grid** | 0.93 × (0.91–0.96) **Infinite** | 1.12 × (1.08–1.16) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1082 ms (±154) | 2324 ms (±71.0) | 8010 ms (±1974) | 8140 ms (±215) | 2087 ms (±82.9) | 0.47 × (0.33–0.49) **Infinite** | 0.14 × (0.10–0.25) **Infinite** | 0.13 × (0.09–0.14) **Infinite** | 0.52 × (0.37–0.56) **Infinite** |
| Update delay, p95 (lower is better) | 580 ms (±86.0) | 1514 ms (±20.7) | 3782 ms (±199) | 3780 ms (±25.6) | 1161 ms (±21.3) | 0.38 × (0.36–0.48) **Infinite** | 0.15 × (0.14–0.19) **Infinite** | 0.15 × (0.14–0.19) **Infinite** | 0.50 × (0.46–0.63) **Infinite** |
| Frames committed per second (higher is better) | 1.58 fps (±0.05) | 0.63 fps (±0.01) | 0.16 fps (±0.03) | 0.25 fps (±0.00) | 0.82 fps (±0.01) | 2.49 × (2.45–2.66) **Infinite** | 9.92 × (9.48–14.9) **Infinite** | 6.39 × (6.19–6.81) **Infinite** | 1.92 × (1.88–2.05) **Infinite** |
| Gap between frames, p95 (lower is better) | 732 ms (±78.6) | 1642 ms (±22.2) | 8241 ms (±675) | 4195 ms (±91.6) | 1287 ms (±18.2) | 0.45 × (0.43–0.53) **Infinite** | 0.09 × (0.08–0.11) **Infinite** | 0.17 × (0.17–0.21) **Infinite** | 0.57 × (0.55–0.67) **Infinite** |
| Longest gap between frames (lower is better) | 749 ms (±98.9) | 1656 ms (±22.9) | 8241 ms (±608) | 4204 ms (±93.5) | 1312 ms (±19.1) | 0.45 × (0.44–0.56) **Infinite** | 0.09 × (0.08–0.11) **Infinite** | 0.18 × (0.17–0.22) **Infinite** | 0.57 × (0.55–0.71) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4477 ms (±152) | 6005 ms (±70.5) | 11840 ms (±1947) | 11943 ms (±214) | 5753 ms (±82.9) | 0.75 × (0.69–0.76) **Infinite** | 0.38 × (0.35–0.55) **Infinite** | 0.37 × (0.35–0.39) **Infinite** | 0.78 × (0.72–0.79) **Infinite** |
| Main thread: layout (lower is better) | 13.9 ms (±16.0) | 26.6 ms (±1.42) | 11.3 ms (±1.79) | 6.51 ms (±0.28) | 16.9 ms (±1.70) | 0.52 × (0.48–1.70) ≈ | 1.23 × (0.99–4.19) ≈ | 2.14 × (1.99–6.93) **TanStack** | 0.83 × (0.68–2.68) ≈ |
| Main thread: style recalc (lower is better) | 0.37 ms (±0.03) | 15.7 ms (±1.17) | 0.07 ms (±0.02) | 0.00 ms (±0.00) | 7.99 ms (±0.20) | 0.02 × (0.02–0.03) **Infinite** | 5.55 × (5.01–10.0) **AG Grid** | +0.37 (+0.35 to +0.44) **TanStack** | 0.05 × (0.04–0.05) **Infinite** |
| Main thread: all tasks (lower is better) | 5065 ms (±155) | 6312 ms (±71.0) | 11992 ms (±1918) | 12122 ms (±215) | 6071 ms (±84.0) | 0.80 × (0.75–0.82) **Infinite** | 0.42 × (0.40–0.60) **Infinite** | 0.42 × (0.39–0.43) **Infinite** | 0.83 × (0.78–0.85) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 444 ms (±122) | 97.7 ms (±27.4) | 312 ms (±68.9) | 1151 ms (±135) | 69.5 ms (±14.4) | 4.54 × (2.55–6.67) **PrimeNG** | 1.42 × (0.89–1.98) ≈ | 0.39 × (0.29–0.56) **Infinite** | 6.39 × (4.17–8.85) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 320 ms (±26.3) | 70.6 ms (±1.52) | 223 ms (±3.18) | 1416 ms (±39.2) | 51.6 ms (±2.65) | 4.53 × (4.11–5.02) **PrimeNG** | 1.43 × (1.30–1.59) **AG Grid** | 0.23 × (0.20–0.25) **Infinite** | 6.20 × (5.58–7.08) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.00 fps (±0.18) | 13.6 fps (±0.09) | 4.02 fps (±0.07) | 0.78 fps (±0.02) | 19.0 fps (±0.81) | 0.22 × (0.21–0.24) **PrimeNG** | 0.75 × (0.70–0.80) **AG Grid** | 3.85 × (3.59–4.20) **Infinite** | 0.16 × (0.14–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 415 ms (±26.8) | 81.9 ms (±1.20) | 307 ms (±11.2) | 1562 ms (±43.3) | 61.0 ms (±3.12) | 5.07 × (4.69–5.52) **PrimeNG** | 1.35 × (1.25–1.49) **AG Grid** | 0.27 × (0.24–0.29) **Infinite** | 6.81 × (6.27–7.62) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 461 ms (±24.9) | 123 ms (±3.47) | 589 ms (±5.62) | 1577 ms (±48.6) | 82.6 ms (±8.15) | 3.73 × (3.43–3.97) **PrimeNG** | 0.78 × (0.72–0.83) **Infinite** | 0.29 × (0.27–0.31) **Infinite** | 5.58 × (4.67–5.99) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3512 ms (±141) | 598 ms (±19.5) | 3390 ms (±44.9) | 4895 ms (±136) | 80.6 ms (±20.9) | 5.88 × (5.61–6.42) **PrimeNG** | 1.04 × (1.01–1.10) **AG Grid** | 0.72 × (0.69–0.77) **Infinite** | 43.6 × (33.8–65.7) **NG-ZORRO** |
| Main thread: layout (lower is better) | 10.8 ms (±0.44) | 221 ms (±4.41) | 13.3 ms (±0.37) | 4.14 ms (±0.40) | 94.7 ms (±5.67) | 0.05 × (0.05–0.05) **Infinite** | 0.81 × (0.75–0.86) **Infinite** | 2.61 × (2.17–2.72) **TanStack** | 0.11 × (0.11–0.13) **Infinite** |
| Main thread: style recalc (lower is better) | 1.07 ms (±0.08) | 117 ms (±3.11) | 6.69 ms (±0.14) | 0.44 ms (±0.06) | 2.14 ms (±0.26) | 0.01 × (0.01–0.01) **Infinite** | 0.16 × (0.14–0.17) **Infinite** | 2.45 × (2.04–2.89) **TanStack** | 0.50 × (0.42–0.56) **Infinite** |
| Main thread: all tasks (lower is better) | 4430 ms (±121) | 4089 ms (±26.7) | 4293 ms (±69.6) | 5132 ms (±131) | 4048 ms (±14.2) | 1.08 × (1.05–1.12) **PrimeNG** | 1.03 × (0.99–1.07) ≈ | 0.86 × (0.83–0.91) **Infinite** | 1.09 × (1.07–1.14) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1669 ms (±147) | 2033 ms (±773) | 0.82 × (0.45–0.90) **Infinite** |
| Update delay, p95 (lower is better) | 853 ms (±23.6) | 1918 ms (±20.1) | 0.44 × (0.43–0.46) **Infinite** |
| Frames committed per second (higher is better) | 1.06 fps (±0.03) | 0.50 fps (±0.01) | 2.10 × (2.04–2.20) **Infinite** |
| Gap between frames, p95 (lower is better) | 1100 ms (±37.2) | 2118 ms (±26.6) | 0.52 × (0.49–0.53) **Infinite** |
| Longest gap between frames (lower is better) | 1138 ms (±44.8) | 2144 ms (±26.2) | 0.53 × (0.49–0.54) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5270 ms (±147) | 5849 ms (±749) | 0.90 × (0.70–0.93) **Infinite** |
| Main thread: layout (lower is better) | 1.57 ms (±0.07) | 1.28 ms (±0.25) | 1.23 × (0.88–1.38) ≈ |
| Main thread: style recalc (lower is better) | 0.40 ms (±0.05) | 0.00 ms (±0.00) | +0.40 (+0.31 to +0.43) **TanStack** |
| Main thread: all tasks (lower is better) | 5660 ms (±148) | 6014 ms (±773) | 0.94 × (0.73–0.97) **Infinite** |
