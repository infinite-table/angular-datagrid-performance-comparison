# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-02T03:12:41.583Z
- Infinite Table 11.0.3 · PrimeNG Table 21.1.10 · AG Grid 36.3.0 · TanStack Table 9.3.2 · NG-ZORRO Table 22.2.1
- 1,000,000 rows (data checksum `1000000:19e5eebe`) × 20 columns, identical data for every grid
- Chrome 136.0.7103.25 · headless · CPU throttling 1× · viewport 1400×1000
- 5 measured runs per grid per scenario (+1 warmup, discarded), interleaved, fresh browser context per run
- Linux 7.0.0-1020-azure x64 · Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz × 4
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
| Time to first rows painted (lower is better) | 612 ms (±12.3) | 115 ms (±6.35) | 975 ms (±9.19) | 908 ms (±15.4) | 112 ms (±3.53) | 5.33 × (5.07–5.91) **PrimeNG** | 0.63 × (0.62–0.65) **Infinite** | 0.67 × (0.65–0.70) **Infinite** | 5.49 × (5.13–5.67) **NG-ZORRO** |
| Time until settled (lower is better) | 645 ms (±11.7) | 115 ms (±6.35) | 1081 ms (±9.11) | 908 ms (±15.4) | 150 ms (±3.99) | 5.62 × (5.35–6.23) **PrimeNG** | 0.60 × (0.59–0.62) **Infinite** | 0.71 × (0.68–0.74) **Infinite** | 4.31 × (4.09–4.46) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.86 ms (±0.09) | 10.4 ms (±0.17) | 7.84 ms (±0.22) | 4.57 ms (±0.12) | 8.86 ms (±0.09) | 0.37 × (0.35–0.38) **Infinite** | 0.49 × (0.46–0.51) **Infinite** | 0.84 × (0.79–0.87) **Infinite** | 0.44 × (0.42–0.44) **Infinite** |
| Main thread: style recalc (lower is better) | 7.55 ms (±0.30) | 6.62 ms (±0.05) | 13.6 ms (±0.37) | 2.39 ms (±0.39) | 9.00 ms (±0.33) | 1.14 × (1.13–1.22) **PrimeNG** | 0.55 × (0.53–0.59) **Infinite** | 3.16 × (2.90–4.30) **TanStack** | 0.84 × (0.79–0.92) **Infinite** |
| Main thread: all tasks (lower is better) | 666 ms (±11.7) | 117 ms (±6.50) | 991 ms (±9.53) | 912 ms (±23.9) | 283 ms (±3.24) | 5.70 × (5.43–6.32) **PrimeNG** | 0.67 × (0.66–0.70) **Infinite** | 0.73 × (0.69–0.76) **Infinite** | 2.35 × (2.31–2.44) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.15 MB (±0.00) | 212 MB (±0.00) | 288 MB (±0.00) | 14.2 MB (±0.00) | 42.1 × (42.0–42.1) **PrimeNG** | 0.43 × (0.43–0.43) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.39 × (6.38–6.39) **NG-ZORRO** |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 637 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1848 ms (±7.93) | 1550 ms (±15.8) | 3419 ms (±25.8) | 4466 ms (±41.8) | 1487 ms (±28.8) | 1.19 × (1.18–1.21) **PrimeNG** | 0.54 × (0.53–0.55) **Infinite** | 0.41 × (0.41–0.42) **Infinite** | 1.24 × (1.20–1.26) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1851 ms (±7.98) | 1550 ms (±15.8) | 3419 ms (±25.8) | 4466 ms (±41.8) | 1487 ms (±28.8) | 1.19 × (1.18–1.22) **PrimeNG** | 0.54 × (0.53–0.55) **Infinite** | 0.41 × (0.41–0.42) **Infinite** | 1.25 × (1.20–1.26) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 1903 ms (±37.8) | 267 ms (±5.07) | 3397 ms (±15.0) | 4422 ms (±54.6) | 1497 ms (±28.1) | 7.13 × (6.93–7.43) **PrimeNG** | 0.56 × (0.54–0.57) **Infinite** | 0.43 × (0.42–0.45) **Infinite** | 1.27 × (1.23–1.31) **NG-ZORRO** |
| Descending: click to settled (lower is better) | 1903 ms (±37.8) | 267 ms (±5.07) | 3397 ms (±15.0) | 4422 ms (±54.6) | 1497 ms (±28.1) | 7.13 × (6.93–7.43) **PrimeNG** | 0.56 × (0.54–0.57) **Infinite** | 0.43 × (0.42–0.45) **Infinite** | 1.27 × (1.23–1.31) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1892 ms (±11.7) | 1697 ms (±46.1) | 3737 ms (±22.3) | 4468 ms (±41.7) | 1647 ms (±61.5) | 1.11 × (1.06–1.13) **PrimeNG** | 0.51 × (0.50–0.51) **Infinite** | 0.42 × (0.42–0.43) **Infinite** | 1.15 × (1.07–1.17) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 1915 ms (±38.8) | 267 ms (±5.05) | 3400 ms (±14.9) | 4423 ms (±54.5) | 1498 ms (±28.1) | 7.16 × (6.97–7.46) **PrimeNG** | 0.56 × (0.55–0.58) **Infinite** | 0.43 × (0.42–0.45) **Infinite** | 1.28 × (1.24–1.32) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) - first click sorts ascending (cold), second click descending. Measured from pointerdown to the end of the first frame committed with all visible rows sorted (and each row consistent: its cells belong to the same data row).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 613 ms (±47.1) | 1554 ms (±58.7) | 3535 ms (±68.8) | 3905 ms (±303) | 1012 ms (±101) | 0.39 × (0.37–0.46) **Infinite** | 0.17 × (0.17–0.20) **Infinite** | 0.16 × (0.14–0.18) **Infinite** | 0.61 × (0.51–0.71) **Infinite** |
| Ascending: click to settled (lower is better) | 616 ms (±47.3) | 1554 ms (±58.7) | 3535 ms (±68.8) | 3905 ms (±303) | 1012 ms (±101) | 0.40 × (0.37–0.46) **Infinite** | 0.17 × (0.17–0.20) **Infinite** | 0.16 × (0.14–0.18) **Infinite** | 0.61 × (0.52–0.71) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 649 ms (±62.5) | 477 ms (±2.73) | 3621 ms (±350) | 3620 ms (±323) | 1040 ms (±108) | 1.36 × (1.22–1.56) **PrimeNG** | 0.18 × (0.15–0.21) **Infinite** | 0.18 × (0.15–0.21) **Infinite** | 0.62 × (0.51–0.72) **Infinite** |
| Descending: click to settled (lower is better) | 649 ms (±62.5) | 477 ms (±2.73) | 3621 ms (±350) | 3620 ms (±323) | 1040 ms (±108) | 1.36 × (1.22–1.56) **PrimeNG** | 0.18 × (0.15–0.21) **Infinite** | 0.18 × (0.15–0.21) **Infinite** | 0.62 × (0.51–0.72) **Infinite** |
| Ascending: main thread, all tasks (lower is better) | 660 ms (±47.2) | 1729 ms (±64.4) | 3803 ms (±43.6) | 4224 ms (±416) | 1179 ms (±101) | 0.38 × (0.36–0.44) **Infinite** | 0.17 × (0.17–0.20) **Infinite** | 0.16 × (0.14–0.19) **Infinite** | 0.56 × (0.49–0.66) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 663 ms (±63.6) | 696 ms (±35.2) | 4031 ms (±340) | 3621 ms (±323) | 1215 ms (±92.2) | 0.95 × (0.85–1.10) ≈ | 0.16 × (0.14–0.19) **Infinite** | 0.18 × (0.16–0.21) **Infinite** | 0.55 × (0.46–0.63) **Infinite** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 38.8 ms (±1.44) | 47.8 ms (±0.68) | 31.5 ms (±0.65) | 26.7 ms (±0.42) | 22.2 ms (±0.21) | 0.81 × (0.78–0.86) **Infinite** | 1.23 × (1.18–1.31) **AG Grid** | 1.45 × (1.40–1.54) **TanStack** | 1.74 × (1.67–1.85) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 55.0 ms (±8.94) | 68.9 ms (±1.96) | 66.4 ms (±1.43) | 60.2 ms (±2.25) | 35.8 ms (±2.18) | 0.80 × (0.74–1.06) ≈ | 0.83 × (0.77–1.10) ≈ | 0.91 × (0.84–1.21) ≈ | 1.54 × (1.38–2.04) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 38.8 ms (±1.44) | 47.8 ms (±0.68) | 31.5 ms (±0.65) | 26.7 ms (±0.42) | 22.2 ms (±0.21) | 0.81 × (0.78–0.86) **Infinite** | 1.23 × (1.18–1.31) **AG Grid** | 1.45 × (1.40–1.54) **TanStack** | 1.74 × (1.67–1.85) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 550 ms (±8.87) | 623 ms (±2.40) | 566 ms (±5.36) | 609 ms (±4.89) | 372 ms (±5.84) | 0.88 × (0.88–0.91) **Infinite** | 0.97 × (0.96–1.01) ≈ | 0.90 × (0.90–0.93) **Infinite** | 1.48 × (1.44–1.53) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 83.5 % (±1.79) | 58.4 % (±0.65) | 49.6 % (±0.31) | 61.1 % (±0.49) | 56.6 % (±4.79) | 1.43 × (1.37–1.45) **Infinite** | 1.68 × (1.62–1.70) **Infinite** | 1.37 × (1.31–1.38) **Infinite** | 1.48 × (1.28–1.56) **Infinite** |
| Frames presented without main-thread update (lower is better) | 15.9 % (±1.52) | 41.6 % (±0.65) | 49.0 % (±0.27) | 36.2 % (±0.34) | 43.4 % (±4.79) | 0.38 × (0.36–0.44) **Infinite** | 0.32 × (0.31–0.37) **Infinite** | 0.44 × (0.41–0.50) **Infinite** | 0.37 × (0.33–0.46) **Infinite** |
| Frames dropped (lower is better) | 0.94 % (±0.49) | 0.00 % (±0.00) | 1.41 % (±0.56) | 2.75 % (±0.60) | 0.00 % (±0.00) | +0.94 (+0.61 to +1.89) **PrimeNG** | 0.67 × (0.31–1.34) ≈ | 0.34 × (0.22–0.78) **Infinite** | +0.94 (+0.61 to +1.89) **NG-ZORRO** |
| Main thread frame rate (rAF) (higher is better) | 48.0 fps (±1.97) | 41.8 fps (±0.49) | 58.7 fps (±0.63) | 57.7 fps (±0.56) | 59.0 fps (±0.48) | 1.15 × (1.06–1.17) **Infinite** | 0.82 × (0.76–0.83) **AG Grid** | 0.83 × (0.77–0.85) **TanStack** | 0.81 × (0.75–0.83) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 33.4 ms (±7.39) | 33.4 ms (±7.41) | 16.8 ms (±0.04) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 1.00 × (0.67–1.49) ≈ | 1.99 × (1.98–2.97) **AG Grid** | 1.99 × (1.98–2.97) **TanStack** | 1.99 × (1.98–2.97) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 150 ms (±9.16) | 100 ms (±0.04) | 66.6 ms (±14.9) | 66.7 ms (±11.8) | 49.9 ms (±13.9) | 1.50 × (1.50–1.67) **PrimeNG** | 2.25 × (2.25–4.50) **AG Grid** | 2.25 × (1.80–3.00) **TanStack** | 3.01 × (2.25–4.99) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 10.1 % (±4.63) | 34.9 % (±0.44) | 1.66 % (±0.70) | 1.68 % (±0.40) | 1.11 % (±0.46) | 0.29 × (0.23–0.50) **Infinite** | 6.11 × (3.59–15.7) **AG Grid** | 6.05 × (4.52–10.4) **TanStack** | 9.12 × (5.22–18.8) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±22.4) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.27 ms (±3.85) | 0.00 ms (±0.00) | 0.00 (0.00 to +49.3) ≈ | 0.00 (0.00 to +49.3) ≈ | -0.27 (-8.97 to +49.0) ≈ | 0.00 (0.00 to +49.3) ≈ |
| Main thread: layout (lower is better) | 88.1 ms (±1.52) | 163 ms (±2.02) | 464 ms (±6.81) | 96.1 ms (±1.98) | 196 ms (±7.40) | 0.54 × (0.52–0.55) **Infinite** | 0.19 × (0.18–0.19) **Infinite** | 0.92 × (0.89–0.96) **Infinite** | 0.45 × (0.42–0.46) **Infinite** |
| Main thread: style recalc (lower is better) | 268 ms (±6.76) | 211 ms (±2.74) | 147 ms (±4.77) | 54.0 ms (±1.80) | 254 ms (±9.88) | 1.27 × (1.23–1.32) **PrimeNG** | 1.83 × (1.77–1.96) **AG Grid** | 4.97 × (4.68–5.17) **TanStack** | 1.06 × (0.99–1.10) ≈ |
| Main thread: all tasks (lower is better) | 1809 ms (±33.7) | 1631 ms (±16.6) | 1753 ms (±19.8) | 1255 ms (±32.7) | 1627 ms (±33.1) | 1.11 × (1.10–1.16) **PrimeNG** | 1.03 × (1.03–1.08) **AG Grid** | 1.44 × (1.40–1.51) **TanStack** | 1.11 × (1.07–1.16) **NG-ZORRO** |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 95.8 % (±5.50) | 96.7 % (±0.37) | 100 % (±10.4) | 80.3 % (±5.21) | 84.2 % (±8.93) | 0.99 × (0.87–1.00) **PrimeNG** | 0.96 × (0.84–1.19) ≈ | 1.19 × (1.04–1.20) **Infinite** | 1.14 × (0.96–1.16) ≈ |
| Frames presented without main-thread update (lower is better) | 4.17 % (±5.50) | 3.25 % (±0.37) | 0.00 % (±9.86) | 19.0 % (±4.90) | 15.8 % (±8.93) | 1.28 × (1.08–5.01) **PrimeNG** | +4.17 (-14.8 to +16.3) ≈ | 0.22 × (0.18–0.86) **Infinite** | -11.6 (-13.0 to +4.20) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.66) | 0.70 % (±0.31) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (-1.47 to 0.00) ≈ | -0.70 (-0.70 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) **Infinite** | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.04) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 16.7 ms (±0.00) | 1.00 × (0.99–1.00) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 10.9 ms (±0.25) | 0.00 ms (±0.00) | 72.1 ms (±3.63) | 48.4 ms (±1.17) | 0.00 ms (±0.00) | +10.9 (+10.4 to +11.1) **PrimeNG** | 0.15 × (0.14–0.15) **Infinite** | 0.23 × (0.22–0.24) **Infinite** | +10.9 (+10.4 to +11.1) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 25.5 ms (±0.39) | 0.00 ms (±0.00) | 38.5 ms (±1.43) | 14.4 ms (±0.37) | 2.91 ms (±0.14) | +25.5 (+25.0 to +26.0) **PrimeNG** | 0.66 × (0.62–0.68) **Infinite** | 1.77 × (1.72–1.85) **TanStack** | 8.78 × (8.06–9.06) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 343 ms (±4.91) | 251 ms (±4.72) | 453 ms (±8.66) | 493 ms (±6.51) | 191 ms (±3.13) | 1.36 × (1.31–1.40) **PrimeNG** | 0.76 × (0.73–0.77) **Infinite** | 0.69 × (0.68–0.71) **Infinite** | 1.79 × (1.77–1.87) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.50 % (±1.10) | 2.62 % (±0.60) | 16.2 % (±0.78) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 12.5 % (±5.49) | 13.1 % (±3.01) | 89.0 % (±1.44) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±15.9) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+70.5 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 93.2 % (±0.58) | 32.6 % (±3.08) | 33.3 % (±14.7) | 97.2 % (±1.54) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 87.5 % (±0.93) | 14.9 % (±1.09) | 13.9 % (±4.14) | 67.3 % (±1.17) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 57.0 (±1.14) | 74.0 (±0.55) | 43.0 (±1.00) | 47.0 (±3.21) | 72.0 (±1.00) | 0.77 × (0.76–0.80) **PrimeNG** | 1.33 × (1.30–1.38) **Infinite** | 1.21 × (1.10–1.31) **Infinite** | 0.79 × (0.78–0.82) **NG-ZORRO** |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 387 ms (±4.59) | 27.4 ms (±0.43) | 120 ms (±1.26) | 654 ms (±9.49) | 33.2 ms (±0.57) | 14.1 × (13.8–14.5) **PrimeNG** | 3.22 × (3.17–3.28) **AG Grid** | 0.59 × (0.58–0.60) **Infinite** | 11.7 × (11.4–11.9) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 513 ms (±24.8) | 39.1 ms (±0.29) | 132 ms (±2.02) | 966 ms (±18.5) | 40.8 ms (±17.2) | 13.1 × (12.9–14.5) **PrimeNG** | 3.87 × (3.76–4.27) **AG Grid** | 0.53 × (0.51–0.59) **Infinite** | 12.6 × (6.57–13.9) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 387 ms (±4.59) | 27.4 ms (±0.43) | 120 ms (±1.26) | 654 ms (±9.49) | 33.2 ms (±0.57) | 14.1 × (13.8–14.5) **PrimeNG** | 3.22 × (3.17–3.28) **AG Grid** | 0.59 × (0.58–0.60) **Infinite** | 11.7 × (11.4–11.9) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 3.05 ms (±0.11) | 24.3 ms (±0.79) | 3.49 ms (±0.52) | 4.42 ms (±0.35) | 8.75 ms (±1.29) | 0.13 × (0.12–0.13) **Infinite** | 0.87 × (0.79–1.15) ≈ | 0.69 × (0.61–0.76) **Infinite** | 0.35 × (0.28–0.39) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.21 ms (±0.03) | 12.7 ms (±0.25) | 1.74 ms (±0.23) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.02) **Infinite** | 0.12 × (0.11–0.17) **Infinite** | +0.21 (+0.20 to +0.26) **TanStack** | +0.21 (+0.20 to +0.26) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 2047 ms (±36.8) | 266 ms (±1.97) | 805 ms (±3.47) | 3615 ms (±35.1) | 310 ms (±7.29) | 7.69 × (7.63–8.00) **PrimeNG** | 2.54 × (2.53–2.65) **AG Grid** | 0.57 × (0.56–0.59) **Infinite** | 6.60 × (6.31–6.86) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 549 ms (±8.57) | 1818 ms (±28.5) | 4388 ms (±33.5) | 4433 ms (±50.8) | 1486 ms (±23.4) | 0.30 × (0.30–0.32) **Infinite** | 0.13 × (0.12–0.13) **Infinite** | 0.12 × (0.12–0.13) **Infinite** | 0.37 × (0.36–0.38) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 729 ms (±37.1) | 1862 ms (±58.6) | 4454 ms (±39.9) | 5051 ms (±121) | 1524 ms (±148) | 0.39 × (0.37–0.43) **Infinite** | 0.16 × (0.16–0.18) **Infinite** | 0.14 × (0.14–0.16) **Infinite** | 0.48 × (0.41–0.53) **Infinite** |
| Update to settled (median of updates) (lower is better) | 549 ms (±8.57) | 1818 ms (±28.5) | 4388 ms (±33.5) | 4433 ms (±50.8) | 1486 ms (±23.4) | 0.30 × (0.30–0.32) **Infinite** | 0.13 × (0.12–0.13) **Infinite** | 0.12 × (0.12–0.13) **Infinite** | 0.37 × (0.36–0.38) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 11.5 ms (±1.73) | 26.6 ms (±0.54) | 19.7 ms (±0.69) | 13.9 ms (±8.31) | 15.5 ms (±0.63) | 0.43 × (0.41–0.57) **Infinite** | 0.58 × (0.53–0.77) **Infinite** | 0.83 × (0.35–1.08) ≈ | 0.74 × (0.68–0.97) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.34 ms (±0.01) | 22.7 ms (±2.39) | 0.13 ms (±0.01) | 0.00 ms (±0.00) | 9.39 ms (±0.89) | 0.01 × (0.01–0.02) **Infinite** | 2.53 × (2.22–2.81) **AG Grid** | +0.34 (+0.33 to +0.35) **TanStack** | 0.04 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2955 ms (±23.5) | 9303 ms (±173) | 22097 ms (±98.7) | 23094 ms (±613) | 7879 ms (±267) | 0.32 × (0.31–0.33) **Infinite** | 0.13 × (0.13–0.14) **Infinite** | 0.13 × (0.12–0.13) **Infinite** | 0.38 × (0.36–0.39) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 331 ms (±5.87) | 87.9 ms (±0.84) | 320 ms (±4.73) | 1997 ms (±17.5) | 61.0 ms (±0.75) | 3.77 × (3.71–3.89) **PrimeNG** | 1.04 × (1.01–1.07) **AG Grid** | 0.17 × (0.16–0.17) **Infinite** | 5.43 × (5.35–5.65) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 463 ms (±6.03) | 139 ms (±2.03) | 361 ms (±6.20) | 2131 ms (±40.7) | 64.6 ms (±0.64) | 3.34 × (3.28–3.42) **PrimeNG** | 1.28 × (1.24–1.30) **AG Grid** | 0.22 × (0.21–0.22) **Infinite** | 7.17 × (7.02–7.29) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 338 ms (±5.28) | 96.8 ms (±1.51) | 320 ms (±4.73) | 1997 ms (±17.5) | 61.0 ms (±0.75) | 3.49 × (3.38–3.55) **PrimeNG** | 1.06 × (1.03–1.08) **AG Grid** | 0.17 × (0.16–0.17) **Infinite** | 5.54 × (5.40–5.67) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 5.06 ms (±0.47) | 30.5 ms (±0.49) | 6.20 ms (±0.07) | 6.75 ms (±0.89) | 8.50 ms (±0.57) | 0.17 × (0.14–0.18) **Infinite** | 0.82 × (0.70–0.89) **Infinite** | 0.75 × (0.64–1.03) ≈ | 0.60 × (0.50–0.65) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.42 ms (±0.08) | 22.0 ms (±1.00) | 0.69 ms (±0.04) | 0.71 ms (±0.05) | 0.53 ms (±0.05) | 0.02 × (0.02–0.03) **Infinite** | 0.61 × (0.54–0.84) **Infinite** | 0.60 × (0.52–0.82) **Infinite** | 0.80 × (0.70–1.10) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 1790 ms (±22.4) | 598 ms (±3.79) | 1787 ms (±15.0) | 9083 ms (±50.5) | 439 ms (±1.37) | 2.99 × (2.96–3.06) **PrimeNG** | 1.00 × (0.98–1.02) ≈ | 0.20 × (0.20–0.20) **Infinite** | 4.08 × (4.06–4.17) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 1087 ms (±29.8) | 1948 ms (±15.7) | 0.56 × (0.55–0.58) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1388 ms (±31.0) | 2556 ms (±76.7) | 0.54 × (0.52–0.58) **Infinite** |
| Update to settled (median of updates) (lower is better) | 1087 ms (±29.8) | 1948 ms (±15.7) | 0.56 × (0.55–0.58) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.50 ms (±0.07) | 2.27 ms (±0.19) | 0.66 × (0.56–0.72) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.45 ms (±0.03) | 0.00 ms (±0.00) | +0.45 (+0.38 to +0.46) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 5787 ms (±307) | 11199 ms (±323) | 0.52 × (0.50–0.57) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 650 ms (±148) | 51.4 ms (±7.26) | 183 ms (±36.2) | 1312 ms (±104) | 45.1 ms (±8.90) | 12.7 × (10.5–18.2) **PrimeNG** | 3.54 × (2.77–5.37) **AG Grid** | 0.50 × (0.42–0.71) **Infinite** | 14.4 × (10.3–20.6) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 474 ms (±8.68) | 30.6 ms (±1.72) | 116 ms (±1.73) | 739 ms (±91.9) | 60.9 ms (±3.33) | 15.5 × (13.9–15.8) **PrimeNG** | 4.08 × (3.94–4.17) **AG Grid** | 0.64 × (0.50–0.65) **Infinite** | 7.78 × (7.35–8.61) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.16 fps (±0.07) | 34.1 fps (±0.34) | 8.03 fps (±0.09) | 1.32 fps (±0.03) | 30.4 fps (±0.21) | 0.06 × (0.06–0.07) **PrimeNG** | 0.27 × (0.25–0.28) **AG Grid** | 1.63 × (1.54–1.70) **Infinite** | 0.07 × (0.07–0.07) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 595 ms (±8.98) | 36.7 ms (±2.39) | 183 ms (±6.69) | 971 ms (±59.8) | 38.7 ms (±1.85) | 16.2 × (14.3–16.6) **PrimeNG** | 3.25 × (3.08–3.41) **AG Grid** | 0.61 × (0.54–0.63) **Infinite** | 15.4 × (14.0–15.6) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 636 ms (±34.7) | 60.8 ms (±2.90) | 251 ms (±2.79) | 982 ms (±75.1) | 128 ms (±15.8) | 10.5 × (9.73–11.5) **PrimeNG** | 2.53 × (2.36–2.69) **AG Grid** | 0.65 × (0.56–0.68) **Infinite** | 4.97 × (3.99–5.27) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3922 ms (±144) | 0.00 ms (±0.00) | 2447 ms (±22.5) | 4877 ms (±107) | 181 ms (±19.4) | +3922 (+3832 to +4196) **PrimeNG** | 1.60 × (1.57–1.71) **AG Grid** | 0.80 × (0.77–0.86) **Infinite** | 21.6 × (18.3–24.1) **NG-ZORRO** |
| Main thread: layout (lower is better) | 5.38 ms (±0.31) | 584 ms (±5.34) | 19.1 ms (±0.29) | 5.88 ms (±0.29) | 186 ms (±10.6) | 0.01 × (0.01–0.01) **Infinite** | 0.28 × (0.26–0.30) **Infinite** | 0.91 × (0.83–0.98) **Infinite** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.31 ms (±0.02) | 302 ms (±3.54) | 9.37 ms (±0.26) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.03 × (0.03–0.04) **Infinite** | +0.31 (+0.29 to +0.33) **TanStack** | +0.31 (+0.29 to +0.33) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4636 ms (±147) | 4308 ms (±9.09) | 4163 ms (±37.5) | 5313 ms (±94.8) | 4022 ms (±8.93) | 1.08 × (1.06–1.14) **PrimeNG** | 1.11 × (1.09–1.18) **AG Grid** | 0.87 × (0.84–0.92) **Infinite** | 1.15 × (1.13–1.22) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1234 ms (±95.3) | 2307 ms (±993) | 5645 ms (±436) | 6025 ms (±436) | 2548 ms (±276) | 0.53 × (0.29–0.66) **Infinite** | 0.22 × (0.19–0.25) **Infinite** | 0.20 × (0.18–0.22) **Infinite** | 0.48 × (0.41–0.55) **Infinite** |
| Update delay, p95 (lower is better) | 615 ms (±45.0) | 1900 ms (±92.8) | 4240 ms (±286) | 4939 ms (±131) | 1601 ms (±76.7) | 0.32 × (0.29–0.37) **Infinite** | 0.15 × (0.13–0.16) **Infinite** | 0.12 × (0.11–0.14) **Infinite** | 0.38 × (0.36–0.43) **Infinite** |
| Frames committed per second (higher is better) | 1.53 fps (±0.03) | 0.51 fps (±0.01) | 0.10 fps (±0.00) | 0.20 fps (±0.01) | 0.61 fps (±0.03) | 3.04 × (2.97–3.22) **Infinite** | 14.8 × (13.9–15.6) **Infinite** | 7.68 × (7.33–8.15) **Infinite** | 2.50 × (2.38–2.68) **Infinite** |
| Gap between frames, p95 (lower is better) | 773 ms (±32.5) | 2059 ms (±103) | 9625 ms (±436) | 5156 ms (±139) | 1749 ms (±75.3) | 0.38 × (0.34–0.40) **Infinite** | 0.08 × (0.08–0.09) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.44 × (0.42–0.48) **Infinite** |
| Longest gap between frames (lower is better) | 793 ms (±40.3) | 2073 ms (±109) | 9625 ms (±436) | 5173 ms (±132) | 1770 ms (±79.0) | 0.38 × (0.35–0.41) **Infinite** | 0.08 × (0.08–0.09) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.45 × (0.42–0.48) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4577 ms (±87.7) | 6036 ms (±956) | 9525 ms (±436) | 9883 ms (±434) | 6267 ms (±275) | 0.76 × (0.60–0.82) **Infinite** | 0.48 × (0.46–0.52) **Infinite** | 0.46 × (0.44–0.49) **Infinite** | 0.73 × (0.68–0.77) **Infinite** |
| Main thread: layout (lower is better) | 17.0 ms (±16.6) | 29.7 ms (±16.4) | 8.99 ms (±4.87) | 5.53 ms (±0.85) | 16.9 ms (±0.25) | 0.57 × (0.26–1.81) ≈ | 1.89 × (0.91–5.99) ≈ | 3.07 × (2.36–9.75) **TanStack** | 1.00 × (0.96–3.18) ≈ |
| Main thread: style recalc (lower is better) | 0.33 ms (±0.05) | 20.4 ms (±1.81) | 0.03 ms (±0.00) | 0.00 ms (±0.00) | 8.93 ms (±0.21) | 0.02 × (0.01–0.02) **Infinite** | 11.3 × (9.31–16.1) **AG Grid** | +0.33 (+0.27 to +0.40) **TanStack** | 0.04 × (0.03–0.05) **Infinite** |
| Main thread: all tasks (lower is better) | 5217 ms (±90.4) | 6294 ms (±992) | 9629 ms (±429) | 10006 ms (±436) | 6530 ms (±276) | 0.83 × (0.65–0.89) **Infinite** | 0.54 × (0.51–0.57) **Infinite** | 0.52 × (0.49–0.55) **Infinite** | 0.80 × (0.75–0.84) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 514 ms (±39.3) | 156 ms (±11.7) | 374 ms (±11.5) | 3042 ms (±74.7) | 99.2 ms (±9.98) | 3.29 × (2.90–3.68) **PrimeNG** | 1.37 × (1.21–1.50) **AG Grid** | 0.17 × (0.15–0.18) **Infinite** | 5.18 × (4.74–6.38) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 373 ms (±4.17) | 87.2 ms (±0.59) | 320 ms (±4.49) | 1970 ms (±15.7) | 57.5 ms (±2.11) | 4.28 × (4.22–4.36) **PrimeNG** | 1.16 × (1.14–1.19) **AG Grid** | 0.19 × (0.19–0.19) **Infinite** | 6.48 × (6.20–6.85) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.67 fps (±0.02) | 10.9 fps (±0.03) | 2.76 fps (±0.01) | 0.57 fps (±0.01) | 16.7 fps (±0.21) | 0.25 × (0.24–0.25) **PrimeNG** | 0.97 × (0.96–0.98) **AG Grid** | 4.69 × (4.64–4.79) **Infinite** | 0.16 × (0.16–0.16) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 494 ms (±6.04) | 103 ms (±3.60) | 563 ms (±2.08) | 2110 ms (±21.4) | 66.3 ms (±1.69) | 4.79 × (4.60–5.09) **PrimeNG** | 0.88 × (0.87–0.90) **Infinite** | 0.23 × (0.23–0.24) **Infinite** | 7.46 × (7.07–7.63) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 528 ms (±5.72) | 180 ms (±7.12) | 840 ms (±1.36) | 2124 ms (±23.5) | 121 ms (±2.45) | 2.93 × (2.90–3.21) **PrimeNG** | 0.63 × (0.62–0.64) **Infinite** | 0.25 × (0.24–0.25) **Infinite** | 4.37 × (4.28–4.51) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3654 ms (±36.4) | 1160 ms (±10.5) | 3701 ms (±11.5) | 6778 ms (±76.4) | 260 ms (±28.9) | 3.15 × (3.10–3.21) **PrimeNG** | 0.99 × (0.97–1.00) **Infinite** | 0.54 × (0.53–0.54) **Infinite** | 14.0 × (12.6–16.6) **NG-ZORRO** |
| Main thread: layout (lower is better) | 10.4 ms (±0.32) | 231 ms (±3.58) | 13.4 ms (±0.28) | 4.63 ms (±0.23) | 99.9 ms (±1.42) | 0.04 × (0.04–0.05) **Infinite** | 0.78 × (0.74–0.81) **Infinite** | 2.25 × (2.04–2.36) **TanStack** | 0.10 × (0.10–0.11) **Infinite** |
| Main thread: style recalc (lower is better) | 0.77 ms (±0.04) | 130 ms (±2.49) | 1.51 ms (±0.17) | 0.55 ms (±0.03) | 2.01 ms (±0.21) | 0.01 × (0.01–0.01) **Infinite** | 0.51 × (0.45–0.63) **Infinite** | 1.42 × (1.32–1.58) **TanStack** | 0.38 × (0.36–0.48) **Infinite** |
| Main thread: all tasks (lower is better) | 4503 ms (±39.6) | 4143 ms (±10.2) | 4355 ms (±11.6) | 7023 ms (±74.8) | 4077 ms (±9.99) | 1.09 × (1.07–1.10) **PrimeNG** | 1.03 × (1.02–1.04) **AG Grid** | 0.64 × (0.63–0.65) **Infinite** | 1.10 × (1.09–1.11) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 2221 ms (±85.6) | 2504 ms (±77.4) | 0.89 × (0.83–0.93) **Infinite** |
| Update delay, p95 (lower is better) | 1197 ms (±33.9) | 2287 ms (±49.5) | 0.52 × (0.51–0.55) **Infinite** |
| Frames committed per second (higher is better) | 0.81 fps (±0.01) | 0.46 fps (±0.01) | 1.74 × (1.71–1.79) **Infinite** |
| Gap between frames, p95 (lower is better) | 1361 ms (±39.8) | 2462 ms (±46.4) | 0.55 × (0.54–0.59) **Infinite** |
| Longest gap between frames (lower is better) | 1396 ms (±48.5) | 2512 ms (±50.2) | 0.56 × (0.55–0.60) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5872 ms (±104) | 6319 ms (±76.4) | 0.93 × (0.90–0.95) **Infinite** |
| Main thread: layout (lower is better) | 1.28 ms (±0.06) | 1.24 ms (±0.09) | 1.03 × (0.90–1.13) ≈ |
| Main thread: style recalc (lower is better) | 0.35 ms (±0.03) | 0.00 ms (±0.00) | +0.35 (+0.29 to +0.36) **TanStack** |
| Main thread: all tasks (lower is better) | 6218 ms (±86.3) | 6485 ms (±77.4) | 0.96 × (0.93–0.97) **Infinite** |
