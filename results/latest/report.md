# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-10T23:14:31.214Z
- Infinite Table 12.1.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 503 ms (±17.3) | 92.4 ms (±2.90) | 627 ms (±4.06) | 722 ms (±17.2) | 91.9 ms (±3.67) | 5.44 × (5.24–5.82) **PrimeNG** | 0.80 × (0.78–0.85) **Infinite** | 0.70 × (0.67–0.74) **Infinite** | 5.47 × (5.09–5.78) **NG-ZORRO** |
| Time until settled (lower is better) | 534 ms (±15.8) | 92.4 ms (±2.90) | 737 ms (±5.26) | 722 ms (±17.2) | 125 ms (±3.75) | 5.78 × (5.60–6.16) **PrimeNG** | 0.72 × (0.71–0.76) **Infinite** | 0.74 × (0.72–0.78) **Infinite** | 4.28 × (4.03–4.50) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.38 ms (±0.08) | 10.1 ms (±0.38) | 5.91 ms (±0.11) | 3.97 ms (±0.05) | 8.07 ms (±0.09) | 0.33 × (0.32–0.35) **Infinite** | 0.57 × (0.55–0.59) **Infinite** | 0.85 × (0.82–0.87) **Infinite** | 0.42 × (0.41–0.43) **Infinite** |
| Main thread: style recalc (lower is better) | 6.59 ms (±0.08) | 5.76 ms (±0.03) | 12.8 ms (±0.31) | 1.79 ms (±0.26) | 7.86 ms (±0.26) | 1.15 × (1.14–1.17) **PrimeNG** | 0.52 × (0.51–0.54) **Infinite** | 3.68 × (2.92–4.11) **TanStack** | 0.84 × (0.80–0.87) **Infinite** |
| Main thread: all tasks (lower is better) | 555 ms (±16.8) | 94.0 ms (±3.03) | 639 ms (±4.07) | 733 ms (±13.5) | 223 ms (±5.18) | 5.91 × (5.74–6.35) **PrimeNG** | 0.87 × (0.85–0.92) **Infinite** | 0.76 × (0.74–0.80) **Infinite** | 2.49 × (2.39–2.64) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 304 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.30 × (0.30–0.30) **Infinite** | 6.38 × (6.38–6.38) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 288 MB (±0.00) | 14.2 MB (±0.00) | 42.0 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.08 × (1.02–1.08) **PrimeNG** | 0.05 × (0.05–0.05) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.74 × (0.70–0.74) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1629 ms (±34.0) | 1508 ms (±35.7) | 3357 ms (±64.3) | 4175 ms (±104) | 1426 ms (±20.9) | 1.08 × (1.04–1.13) **PrimeNG** | 0.49 × (0.47–0.50) **Infinite** | 0.39 × (0.37–0.41) **Infinite** | 1.14 × (1.12–1.20) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1631 ms (±34.0) | 1508 ms (±35.7) | 3357 ms (±64.3) | 4175 ms (±104) | 1426 ms (±20.9) | 1.08 × (1.04–1.13) **PrimeNG** | 0.49 × (0.47–0.50) **Infinite** | 0.39 × (0.37–0.41) **Infinite** | 1.14 × (1.13–1.20) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 611 ms (±26.0) | 277 ms (±3.21) | 3336 ms (±33.4) | 4131 ms (±65.8) | 1463 ms (±20.4) | 2.21 × (2.13–2.39) **PrimeNG** | 0.18 × (0.18–0.20) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.42 × (0.40–0.45) **Infinite** |
| Descending: click to settled (lower is better) | 611 ms (±26.0) | 277 ms (±3.21) | 3336 ms (±33.4) | 4131 ms (±65.8) | 1463 ms (±20.4) | 2.21 × (2.13–2.39) **PrimeNG** | 0.18 × (0.18–0.20) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.42 × (0.40–0.45) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 1683 ms (±33.2) | 1624 ms (±49.5) | 3606 ms (±55.2) | 4176 ms (±104) | 1491 ms (±22.3) | 1.04 × (0.98–1.08) ≈ | 0.47 × (0.45–0.48) **Infinite** | 0.40 × (0.39–0.42) **Infinite** | 1.13 × (1.11–1.18) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 627 ms (±26.5) | 277 ms (±3.25) | 3338 ms (±33.4) | 4131 ms (±65.9) | 1464 ms (±20.4) | 2.26 × (2.19–2.45) **PrimeNG** | 0.19 × (0.18–0.20) **Infinite** | 0.15 × (0.15–0.16) **Infinite** | 0.43 × (0.41–0.46) **Infinite** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 531 ms (±10.9) | 1270 ms (±23.0) | 2809 ms (±28.8) | 3330 ms (±96.8) | 803 ms (±5.77) | 0.42 × (0.40–0.43) **Infinite** | 0.19 × (0.18–0.19) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.66 × (0.63–0.67) **Infinite** |
| Ascending: click to settled (lower is better) | 533 ms (±11.0) | 1270 ms (±23.0) | 2809 ms (±28.8) | 3330 ms (±96.8) | 803 ms (±5.77) | 0.42 × (0.40–0.43) **Infinite** | 0.19 × (0.18–0.19) **Infinite** | 0.16 × (0.15–0.17) **Infinite** | 0.66 × (0.64–0.67) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 515 ms (±42.8) | 435 ms (±1.26) | 2897 ms (±42.9) | 3227 ms (±66.4) | 812 ms (±14.3) | 1.19 × (1.16–1.38) **PrimeNG** | 0.18 × (0.17–0.21) **Infinite** | 0.16 × (0.16–0.19) **Infinite** | 0.63 × (0.61–0.74) **Infinite** |
| Descending: click to settled (lower is better) | 515 ms (±42.8) | 435 ms (±1.26) | 2897 ms (±42.9) | 3227 ms (±66.4) | 812 ms (±14.3) | 1.19 × (1.16–1.38) **PrimeNG** | 0.18 × (0.17–0.21) **Infinite** | 0.16 × (0.16–0.19) **Infinite** | 0.63 × (0.61–0.74) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 583 ms (±9.78) | 1417 ms (±32.1) | 3041 ms (±17.7) | 3455 ms (±277) | 913 ms (±38.1) | 0.41 × (0.40–0.43) **Infinite** | 0.19 × (0.19–0.20) **Infinite** | 0.17 × (0.15–0.18) **Infinite** | 0.64 × (0.58–0.65) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 528 ms (±40.9) | 571 ms (±32.3) | 3152 ms (±35.8) | 3228 ms (±64.2) | 930 ms (±31.7) | 0.93 × (0.84–1.07) ≈ | 0.17 × (0.16–0.19) **Infinite** | 0.16 × (0.16–0.19) **Infinite** | 0.57 × (0.53–0.65) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 31.8 ms (±0.67) | 43.0 ms (±1.19) | 28.5 ms (±0.41) | 21.5 ms (±0.51) | 19.6 ms (±0.42) | 0.74 × (0.72–0.78) **Infinite** | 1.12 × (1.09–1.16) **AG Grid** | 1.48 × (1.44–1.54) **TanStack** | 1.62 × (1.60–1.71) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 45.9 ms (±8.55) | 55.1 ms (±0.77) | 53.3 ms (±1.96) | 50.9 ms (±1.94) | 27.5 ms (±2.23) | 0.83 × (0.78–1.17) ≈ | 0.86 × (0.81–1.21) ≈ | 0.90 × (0.84–1.26) ≈ | 1.67 × (1.50–2.34) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 31.8 ms (±0.67) | 43.0 ms (±1.19) | 28.5 ms (±0.41) | 21.5 ms (±0.51) | 19.6 ms (±0.42) | 0.74 × (0.72–0.78) **Infinite** | 1.12 × (1.09–1.16) **AG Grid** | 1.48 × (1.44–1.54) **TanStack** | 1.62 × (1.60–1.71) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 448 ms (±6.60) | 527 ms (±7.33) | 484 ms (±6.36) | 476 ms (±4.61) | 297 ms (±5.46) | 0.85 × (0.83–0.88) **Infinite** | 0.93 × (0.90–0.95) **Infinite** | 0.94 × (0.92–0.96) **Infinite** | 1.51 × (1.46–1.55) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 78.8 % (±6.22) | 59.6 % (±0.40) | 50.8 % (±2.66) | 62.0 % (±1.81) | 53.8 % (±1.22) | 1.32 × (1.10–1.35) **Infinite** | 1.55 × (1.28–1.58) **Infinite** | 1.27 × (1.05–1.36) **Infinite** | 1.46 × (1.21–1.52) **Infinite** |
| Frames presented without main-thread update (lower is better) | 20.6 % (±5.96) | 40.4 % (±0.40) | 48.9 % (±2.67) | 37.6 % (±1.95) | 45.9 % (±1.27) | 0.51 × (0.49–0.84) **Infinite** | 0.42 × (0.40–0.69) **Infinite** | 0.55 × (0.49–0.90) **Infinite** | 0.45 × (0.43–0.74) **Infinite** |
| Frames dropped (lower is better) | 0.58 % (±0.39) | 0.00 % (±0.00) | 0.28 % (±0.01) | 0.34 % (±0.46) | 0.00 % (±0.26) | +0.58 (0.00 to +0.87) ≈ | 2.07 × (0.00–3.10) ≈ | 1.71 × (0.00–2.56) ≈ | +0.58 (-0.01 to +0.87) ≈ |
| Main thread frame rate (rAF) (higher is better) | 53.9 fps (±1.13) | 43.5 fps (±0.28) | 60.0 fps (±0.00) | 60.0 fps (±0.43) | 60.0 fps (±0.00) | 1.24 × (1.19–1.26) **Infinite** | 0.90 × (0.86–0.91) **AG Grid** | 0.90 × (0.86–0.91) **TanStack** | 0.90 × (0.86–0.91) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 33.3 ms (±3.18) | 33.4 ms (±0.00) | 16.7 ms (±0.05) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 1.00 × (0.82–1.00) **Infinite** | 1.99 × (1.64–1.99) **AG Grid** | 1.98 × (1.63–1.99) **TanStack** | 1.99 × (1.64–1.99) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±0.09) | 83.4 ms (±0.04) | 16.8 ms (±0.00) | 16.8 ms (±22.3) | 16.8 ms (±0.00) | 1.40 × (1.40–1.40) **PrimeNG** | 6.95 × (6.93–6.95) **AG Grid** | 6.95 × (1.75–6.95) **TanStack** | 6.95 × (6.93–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 6.02 % (±1.40) | 34.1 % (±0.36) | 0.00 % (±0.00) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.18 × (0.16–0.26) **Infinite** | +6.02 (+5.36 to +8.75) **AG Grid** | +6.02 (+5.36 to +8.75) **TanStack** | +6.02 (+5.36 to +8.75) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 78.9 ms (±1.77) | 148 ms (±1.86) | 371 ms (±8.25) | 81.0 ms (±4.80) | 181 ms (±2.29) | 0.54 × (0.52–0.55) **Infinite** | 0.21 × (0.20–0.22) **Infinite** | 0.97 × (0.87–1.02) ≈ | 0.44 × (0.42–0.45) **Infinite** |
| Main thread: style recalc (lower is better) | 236 ms (±7.57) | 187 ms (±2.26) | 107 ms (±3.40) | 41.5 ms (±0.58) | 221 ms (±9.71) | 1.26 × (1.23–1.34) **PrimeNG** | 2.22 × (2.10–2.33) **AG Grid** | 5.69 × (5.54–6.02) **TanStack** | 1.07 × (0.98–1.13) ≈ |
| Main thread: all tasks (lower is better) | 1588 ms (±25.6) | 1399 ms (±16.0) | 1375 ms (±16.8) | 1028 ms (±22.4) | 1479 ms (±21.3) | 1.13 × (1.11–1.15) **PrimeNG** | 1.15 × (1.13–1.18) **AG Grid** | 1.55 × (1.49–1.58) **TanStack** | 1.07 × (1.05–1.10) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 94.3 % (±3.32) | 96.7 % (±0.02) | 100 % (±7.45) | 100 % (±14.2) | 82.2 % (±1.20) | 0.98 × (0.92–0.98) **PrimeNG** | 0.94 × (0.89–1.13) ≈ | 0.94 × (0.89–1.37) ≈ | 1.15 × (1.07–1.17) **Infinite** |
| Frames presented without main-thread update (lower is better) | 5.67 % (±3.32) | 3.28 % (±0.02) | 0.00 % (±7.11) | 0.00 % (±13.6) | 17.8 % (±1.20) | 1.73 × (1.49–3.41) **PrimeNG** | +5.67 (-10.2 to +11.2) ≈ | +5.67 (-24.3 to +11.2) ≈ | 0.32 × (0.27–0.66) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.34) | 0.00 % (±0.55) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.76 to 0.00) ≈ | 0.00 (-1.20 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.8 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.8 ms (±0.05) | 0.99 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 0.99 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 10.0 ms (±0.10) | 0.00 ms (±0.00) | 64.2 ms (±0.94) | 47.8 ms (±5.43) | 0.00 ms (±0.00) | +10.0 (+10.0 to +10.2) **PrimeNG** | 0.16 × (0.15–0.16) **Infinite** | 0.21 × (0.18–0.22) **Infinite** | +10.0 (+10.0 to +10.2) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 23.0 ms (±0.46) | 0.00 ms (±0.00) | 33.9 ms (±0.42) | 14.6 ms (±0.30) | 2.68 ms (±0.05) | +23.0 (+22.2 to +23.4) **PrimeNG** | 0.68 × (0.65–0.69) **Infinite** | 1.57 × (1.51–1.63) **TanStack** | 8.57 × (8.29–8.90) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 302 ms (±3.21) | 197 ms (±4.12) | 418 ms (±10.2) | 438 ms (±10.2) | 160 ms (±3.38) | 1.53 × (1.49–1.58) **PrimeNG** | 0.72 × (0.69–0.74) **Infinite** | 0.69 × (0.67–0.72) **Infinite** | 1.88 × (1.81–1.92) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 3.01 % (±0.39) | 1.89 % (±0.88) | 14.8 % (±0.77) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 15.1 % (±1.93) | 9.46 % (±4.41) | 90.4 % (±1.50) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±16.9) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+62.1 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 91.9 % (±0.89) | 13.8 % (±1.49) | 20.0 % (±2.87) | 95.9 % (±0.72) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 78.3 % (±1.36) | 8.78 % (±0.56) | 12.0 % (±0.95) | 61.2 % (±0.91) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 71.0 (±2.59) | 74.0 (±0.89) | 57.0 (±0.55) | 59.0 (±2.19) | 73.0 (±0.84) | 0.96 × (0.91–0.99) **PrimeNG** | 1.25 × (1.17–1.28) **Infinite** | 1.20 × (1.14–1.31) **Infinite** | 0.97 × (0.92–1.00) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 303 ms (±3.49) | 24.5 ms (±0.58) | 75.0 ms (±0.69) | 532 ms (±16.4) | 31.1 ms (±0.26) | 12.4 × (12.1–12.9) **PrimeNG** | 4.04 × (3.99–4.13) **AG Grid** | 0.57 × (0.56–0.61) **Infinite** | 9.74 × (9.60–9.95) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 405 ms (±11.3) | 32.1 ms (±0.63) | 89.5 ms (±1.35) | 748 ms (±20.3) | 35.2 ms (±0.41) | 12.6 × (12.4–13.3) **PrimeNG** | 4.52 × (4.39–4.77) **AG Grid** | 0.54 × (0.52–0.57) **Infinite** | 11.5 × (11.3–12.1) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 303 ms (±3.49) | 24.5 ms (±0.58) | 75.0 ms (±0.69) | 532 ms (±16.4) | 31.1 ms (±0.26) | 12.4 × (12.1–12.9) **PrimeNG** | 4.04 × (3.99–4.13) **AG Grid** | 0.57 × (0.56–0.61) **Infinite** | 9.74 × (9.60–9.95) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.39 ms (±0.17) | 22.2 ms (±0.37) | 3.09 ms (±0.12) | 4.08 ms (±0.42) | 8.09 ms (±0.78) | 0.11 × (0.10–0.12) **Infinite** | 0.77 × (0.75–0.89) **Infinite** | 0.59 × (0.49–0.67) **Infinite** | 0.29 × (0.25–0.34) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.28 ms (±0.01) | 11.3 ms (±0.54) | 1.37 ms (±0.08) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.03) **Infinite** | 0.21 × (0.19–0.21) **Infinite** | +0.28 (+0.27 to +0.29) **TanStack** | +0.28 (+0.27 to +0.29) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1614 ms (±15.3) | 212 ms (±2.55) | 537 ms (±4.19) | 2880 ms (±69.9) | 255 ms (±1.92) | 7.60 × (7.45–7.76) **PrimeNG** | 3.01 × (2.98–3.06) **AG Grid** | 0.56 × (0.54–0.58) **Infinite** | 6.34 × (6.29–6.49) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 495 ms (±8.27) | 1541 ms (±17.9) | 3566 ms (±36.8) | 4092 ms (±198) | 1250 ms (±9.59) | 0.32 × (0.32–0.33) **Infinite** | 0.14 × (0.14–0.14) **Infinite** | 0.12 × (0.11–0.12) **Infinite** | 0.40 × (0.39–0.41) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 613 ms (±45.0) | 1565 ms (±15.7) | 3649 ms (±51.7) | 4723 ms (±296) | 1264 ms (±19.7) | 0.39 × (0.38–0.44) **Infinite** | 0.17 × (0.16–0.19) **Infinite** | 0.13 × (0.13–0.15) **Infinite** | 0.49 × (0.47–0.55) **Infinite** |
| Update to settled (median of updates) (lower is better) | 495 ms (±8.27) | 1541 ms (±17.9) | 3566 ms (±36.8) | 4092 ms (±198) | 1250 ms (±9.59) | 0.32 × (0.32–0.33) **Infinite** | 0.14 × (0.14–0.14) **Infinite** | 0.12 × (0.11–0.12) **Infinite** | 0.40 × (0.39–0.41) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.8 ms (±0.63) | 24.9 ms (±0.52) | 16.1 ms (±0.90) | 11.9 ms (±1.03) | 14.8 ms (±1.13) | 0.43 × (0.41–0.48) **Infinite** | 0.67 × (0.63–0.76) **Infinite** | 0.90 × (0.80–1.03) ≈ | 0.73 × (0.63–0.79) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.31 ms (±0.01) | 21.2 ms (±4.16) | 0.13 ms (±0.01) | 0.00 ms (±0.00) | 7.61 ms (±2.03) | 0.01 × (0.01–0.02) **Infinite** | 2.41 × (2.13–2.54) **AG Grid** | +0.31 (+0.29 to +0.32) **TanStack** | 0.04 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2651 ms (±59.6) | 7896 ms (±93.3) | 18100 ms (±238) | 21982 ms (±685) | 6467 ms (±46.1) | 0.34 × (0.32–0.35) **Infinite** | 0.15 × (0.14–0.15) **Infinite** | 0.12 × (0.12–0.13) **Infinite** | 0.41 × (0.40–0.42) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 278 ms (±3.74) | 74.0 ms (±1.14) | 265 ms (±3.82) | 1667 ms (±29.8) | 52.2 ms (±1.26) | 3.76 × (3.65–3.81) **PrimeNG** | 1.05 × (1.02–1.08) **AG Grid** | 0.17 × (0.16–0.17) **Infinite** | 5.33 × (5.07–5.40) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 363 ms (±5.55) | 110 ms (±1.10) | 301 ms (±4.83) | 1783 ms (±75.5) | 55.8 ms (±0.50) | 3.29 × (3.25–3.39) **PrimeNG** | 1.21 × (1.19–1.25) **AG Grid** | 0.20 × (0.19–0.21) **Infinite** | 6.51 × (6.40–6.69) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 285 ms (±5.06) | 82.0 ms (±1.11) | 265 ms (±3.82) | 1667 ms (±29.8) | 52.2 ms (±1.26) | 3.48 × (3.38–3.56) **PrimeNG** | 1.07 × (1.05–1.11) **AG Grid** | 0.17 × (0.17–0.18) **Infinite** | 5.46 × (5.19–5.56) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.31 ms (±0.34) | 28.1 ms (±0.72) | 4.46 ms (±0.20) | 5.24 ms (±0.35) | 7.28 ms (±0.21) | 0.15 × (0.14–0.17) **Infinite** | 0.97 × (0.87–1.09) ≈ | 0.82 × (0.72–0.91) **Infinite** | 0.59 × (0.53–0.66) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.41 ms (±0.01) | 19.0 ms (±0.44) | 3.13 ms (±0.12) | 0.68 ms (±0.03) | 0.48 ms (±0.03) | 0.02 × (0.02–0.02) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.60 × (0.56–0.62) **Infinite** | 0.85 × (0.81–0.97) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1485 ms (±43.9) | 506 ms (±8.66) | 1471 ms (±18.3) | 7552 ms (±103) | 474 ms (±10.1) | 2.94 × (2.86–3.13) **PrimeNG** | 1.01 × (1.00–1.08) ≈ | 0.20 × (0.19–0.21) **Infinite** | 3.14 × (3.10–3.34) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 992 ms (±6.82) | 1836 ms (±16.5) | 0.54 × (0.53–0.55) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1194 ms (±31.8) | 2243 ms (±46.9) | 0.53 × (0.51–0.56) **Infinite** |
| Update to settled (median of updates) (lower is better) | 992 ms (±6.82) | 1836 ms (±16.5) | 0.54 × (0.53–0.55) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.34 ms (±0.09) | 2.20 ms (±0.11) | 0.61 × (0.55–0.66) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.38 ms (±0.02) | 0.00 ms (±0.00) | +0.38 (+0.37 to +0.41) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 5133 ms (±50.1) | 9962 ms (±367) | 0.52 × (0.50–0.54) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 448 ms (±20.3) | 47.2 ms (±5.09) | 113 ms (±22.7) | 708 ms (±45.8) | 44.8 ms (±15.4) | 9.50 × (8.59–11.4) **PrimeNG** | 3.95 × (3.40–5.85) **AG Grid** | 0.63 × (0.61–0.74) **Infinite** | 10.0 × (6.21–13.7) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 319 ms (±3.57) | 27.5 ms (±0.78) | 71.3 ms (±2.46) | 674 ms (±40.5) | 42.3 ms (±4.08) | 11.6 × (11.1–11.9) **PrimeNG** | 4.48 × (4.27–4.68) **AG Grid** | 0.47 × (0.45–0.52) **Infinite** | 7.55 × (6.69–8.51) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.16 fps (±0.01) | 39.2 fps (±0.39) | 13.9 fps (±0.26) | 1.71 fps (±0.02) | 33.5 fps (±0.23) | 0.08 × (0.08–0.08) **PrimeNG** | 0.23 × (0.23–0.24) **AG Grid** | 1.85 × (1.81–1.86) **Infinite** | 0.09 × (0.09–0.10) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 425 ms (±5.71) | 40.4 ms (±1.93) | 96.8 ms (±4.78) | 792 ms (±49.3) | 35.2 ms (±4.68) | 10.5 × (9.92–11.2) **PrimeNG** | 4.39 × (4.14–4.65) **AG Grid** | 0.54 × (0.50–0.58) **Infinite** | 12.1 × (9.48–12.8) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 463 ms (±14.9) | 64.3 ms (±4.65) | 160 ms (±1.55) | 805 ms (±74.9) | 118 ms (±6.87) | 7.20 × (6.87–8.18) **PrimeNG** | 2.89 × (2.77–3.01) **AG Grid** | 0.58 × (0.50–0.63) **Infinite** | 3.91 × (3.59–4.25) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3504 ms (±22.1) | 0.00 ms (±0.83) | 1203 ms (±47.3) | 4246 ms (±63.5) | 90.0 ms (±18.6) | +3504 (+3485 to +3543) **PrimeNG** | 2.91 × (2.70–2.96) **AG Grid** | 0.83 × (0.82–0.85) **Infinite** | 38.9 × (36.0–62.5) **NG-ZORRO** |
| Main thread: layout (lower is better) | 6.42 ms (±0.29) | 645 ms (±25.6) | 33.8 ms (±3.73) | 6.49 ms (±0.25) | 202 ms (±10.8) | 0.01 × (0.01–0.01) **Infinite** | 0.19 × (0.16–0.20) **Infinite** | 0.99 × (0.91–1.04) ≈ | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.30 ms (±0.01) | 302 ms (±5.68) | 15.4 ms (±4.12) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.02 × (0.01–0.02) **Infinite** | +0.30 (+0.30 to +0.31) **TanStack** | +0.30 (+0.30 to +0.31) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4429 ms (±20.3) | 4060 ms (±14.5) | 4092 ms (±21.7) | 4688 ms (±51.4) | 4021 ms (±15.5) | 1.09 × (1.08–1.10) **PrimeNG** | 1.08 × (1.08–1.09) **AG Grid** | 0.94 × (0.94–0.96) **Infinite** | 1.10 × (1.09–1.11) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 983 ms (±250) | 2517 ms (±78.1) | 7235 ms (±128) | 4297 ms (±87.9) | 2495 ms (±55.6) | 0.39 × (0.22–0.43) **Infinite** | 0.14 × (0.08–0.15) **Infinite** | 0.23 × (0.13–0.25) **Infinite** | 0.39 × (0.23–0.43) **Infinite** |
| Update delay, p95 (lower is better) | 576 ms (±20.3) | 1579 ms (±30.8) | 3666 ms (±106) | 3917 ms (±57.4) | 1254 ms (±16.6) | 0.36 × (0.34–0.38) **Infinite** | 0.16 × (0.14–0.16) **Infinite** | 0.15 × (0.14–0.15) **Infinite** | 0.46 × (0.43–0.48) **Infinite** |
| Frames committed per second (higher is better) | 1.78 fps (±0.03) | 0.62 fps (±0.01) | 0.18 fps (±0.00) | 0.24 fps (±0.00) | 0.77 fps (±0.01) | 2.89 × (2.83–2.95) **Infinite** | 9.97 × (9.75–10.2) **Infinite** | 7.35 × (7.26–7.56) **Infinite** | 2.30 × (2.27–2.35) **Infinite** |
| Gap between frames, p95 (lower is better) | 706 ms (±27.2) | 1726 ms (±50.4) | 7219 ms (±96.4) | 4146 ms (±56.3) | 1398 ms (±24.2) | 0.41 × (0.39–0.43) **Infinite** | 0.10 × (0.09–0.10) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.51 × (0.48–0.53) **Infinite** |
| Longest gap between frames (lower is better) | 719 ms (±54.1) | 1747 ms (±57.9) | 7404 ms (±101) | 4147 ms (±57.7) | 1428 ms (±29.1) | 0.41 × (0.40–0.47) **Infinite** | 0.10 × (0.09–0.11) **Infinite** | 0.17 × (0.17–0.20) **Infinite** | 0.50 × (0.48–0.58) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4293 ms (±206) | 6182 ms (±79.1) | 11064 ms (±128) | 8158 ms (±87.1) | 6159 ms (±55.3) | 0.69 × (0.64–0.71) **Infinite** | 0.39 × (0.35–0.40) **Infinite** | 0.53 × (0.48–0.54) **Infinite** | 0.70 × (0.64–0.71) **Infinite** |
| Main thread: layout (lower is better) | 15.9 ms (±1.02) | 31.4 ms (±0.93) | 16.0 ms (±1.81) | 5.30 ms (±0.47) | 18.6 ms (±0.60) | 0.51 × (0.48–0.58) **Infinite** | 0.99 × (0.97–1.38) ≈ | 3.01 × (2.59–3.41) **TanStack** | 0.86 × (0.81–0.97) **Infinite** |
| Main thread: style recalc (lower is better) | 0.33 ms (±0.03) | 18.8 ms (±0.53) | 0.05 ms (±0.00) | 0.00 ms (±0.00) | 8.74 ms (±0.27) | 0.02 × (0.02–0.02) **Infinite** | 6.07 × (5.22–6.76) **AG Grid** | +0.33 (+0.28 to +0.37) **TanStack** | 0.04 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (lower is better) | 4965 ms (±249) | 6504 ms (±79.8) | 11217 ms (±131) | 8855 ms (±346) | 6479 ms (±54.9) | 0.76 × (0.70–0.78) **Infinite** | 0.44 × (0.40–0.45) **Infinite** | 0.56 × (0.51–0.61) **Infinite** | 0.77 × (0.70–0.78) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 380 ms (±27.0) | 126 ms (±27.1) | 410 ms (±51.4) | 1842 ms (±71.4) | 94.7 ms (±16.2) | 3.01 × (2.20–3.81) **PrimeNG** | 0.93 × (0.80–1.11) ≈ | 0.21 × (0.18–0.22) **Infinite** | 4.02 × (3.48–5.20) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 291 ms (±5.77) | 75.3 ms (±0.89) | 262 ms (±3.68) | 1578 ms (±27.1) | 49.3 ms (±1.61) | 3.87 × (3.71–3.92) **PrimeNG** | 1.11 × (1.07–1.13) **AG Grid** | 0.18 × (0.18–0.19) **Infinite** | 5.90 × (5.64–6.19) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.44 fps (±0.02) | 12.7 fps (±0.14) | 3.42 fps (±0.04) | 0.69 fps (±0.01) | 19.5 fps (±0.08) | 0.27 × (0.26–0.27) **PrimeNG** | 1.01 × (0.99–1.02) ≈ | 5.01 × (4.96–5.12) **Infinite** | 0.18 × (0.18–0.18) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 390 ms (±7.77) | 88.1 ms (±3.93) | 398 ms (±5.66) | 1714 ms (±34.5) | 56.1 ms (±0.70) | 4.42 × (4.12–4.62) **PrimeNG** | 0.98 × (0.95–1.00) ≈ | 0.23 × (0.22–0.23) **Infinite** | 6.95 × (6.72–7.11) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 449 ms (±16.1) | 137 ms (±3.38) | 676 ms (±17.5) | 1726 ms (±37.5) | 94.1 ms (±2.16) | 3.27 × (3.09–3.42) **PrimeNG** | 0.66 × (0.63–0.70) **Infinite** | 0.26 × (0.25–0.27) **Infinite** | 4.77 × (4.51–4.99) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3359 ms (±26.1) | 754 ms (±31.9) | 3588 ms (±51.4) | 5582 ms (±71.7) | 76.6 ms (±3.39) | 4.46 × (4.40–4.91) **PrimeNG** | 0.94 × (0.92–0.96) **Infinite** | 0.60 × (0.59–0.61) **Infinite** | 43.8 × (41.4–46.6) **NG-ZORRO** |
| Main thread: layout (lower is better) | 12.0 ms (±0.43) | 254 ms (±3.12) | 13.0 ms (±0.29) | 4.58 ms (±0.12) | 117 ms (±0.63) | 0.05 × (0.04–0.05) **Infinite** | 0.92 × (0.85–0.97) **Infinite** | 2.62 × (2.42–2.67) **TanStack** | 0.10 × (0.09–0.10) **Infinite** |
| Main thread: style recalc (lower is better) | 0.87 ms (±0.03) | 127 ms (±9.15) | 5.91 ms (±0.14) | 0.57 ms (±0.03) | 1.96 ms (±0.04) | 0.01 × (0.01–0.01) **Infinite** | 0.15 × (0.14–0.15) **Infinite** | 1.52 × (1.40–1.71) **TanStack** | 0.44 × (0.41–0.46) **Infinite** |
| Main thread: all tasks (lower is better) | 4363 ms (±27.1) | 4111 ms (±24.3) | 4391 ms (±50.9) | 5823 ms (±70.1) | 4073 ms (±16.3) | 1.06 × (1.05–1.07) **PrimeNG** | 0.99 × (0.98–1.01) ≈ | 0.75 × (0.73–0.76) **Infinite** | 1.07 × (1.06–1.08) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1332 ms (±46.8) | 3570 ms (±83.1) | 0.37 × (0.35–0.38) **Infinite** |
| Update delay, p95 (lower is better) | 1008 ms (±10.7) | 1812 ms (±48.1) | 0.56 × (0.52–0.56) **Infinite** |
| Frames committed per second (higher is better) | 0.94 fps (±0.01) | 0.53 fps (±0.01) | 1.78 × (1.75–1.81) **Infinite** |
| Gap between frames, p95 (lower is better) | 1146 ms (±16.4) | 2012 ms (±53.0) | 0.57 × (0.55–0.58) **Infinite** |
| Longest gap between frames (lower is better) | 1163 ms (±17.5) | 2034 ms (±63.3) | 0.57 × (0.54–0.59) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4973 ms (±46.7) | 7331 ms (±82.9) | 0.68 × (0.67–0.69) **Infinite** |
| Main thread: layout (lower is better) | 1.27 ms (±0.07) | 1.64 ms (±0.07) | 0.78 × (0.73–0.85) **Infinite** |
| Main thread: style recalc (lower is better) | 0.25 ms (±0.01) | 0.00 ms (±0.00) | +0.25 (+0.24 to +0.26) **TanStack** |
| Main thread: all tasks (lower is better) | 5313 ms (±46.9) | 7551 ms (±92.3) | 0.70 × (0.69–0.71) **Infinite** |
