# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-20T21:49:57.955Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.3 · NG-ZORRO Table 22.2.1
- 1,000,000 rows (data checksum `1000000:19e5eebe`) × 20 columns, identical data for every grid
- Chrome 136.0.7103.25 · headless · CPU throttling 1× · viewport 1400×1000
- 5 measured runs per grid per scenario (+1 warmup, discarded), interleaved, fresh browser context per run
- Linux 7.0.0-1020-azure x64 · AMD EPYC 7763 64-Core Processor × 4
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
| Time to first rows painted (lower is better) | 652 ms (±36.9) | 132 ms (±5.27) | 767 ms (±11.9) | 876 ms (±15.1) | 124 ms (±2.61) | 4.93 × (4.69–5.58) **PrimeNG** | 0.85 × (0.83–0.95) **Infinite** | 0.74 × (0.74–0.83) **Infinite** | 5.26 × (5.21–5.95) **NG-ZORRO** |
| Time until settled (lower is better) | 695 ms (±36.4) | 132 ms (±5.27) | 879 ms (±11.8) | 876 ms (±15.1) | 164 ms (±2.43) | 5.26 × (5.00–5.91) **PrimeNG** | 0.79 × (0.78–0.88) **Infinite** | 0.79 × (0.79–0.88) **Infinite** | 4.23 × (4.15–4.68) **NG-ZORRO** |
| Main thread: layout (lower is better) | 4.56 ms (±0.10) | 12.8 ms (±0.38) | 8.08 ms (±0.55) | 4.70 ms (±0.20) | 10.4 ms (±0.15) | 0.36 × (0.34–0.37) **Infinite** | 0.56 × (0.52–0.62) **Infinite** | 0.97 × (0.90–1.01) ≈ | 0.44 × (0.43–0.45) **Infinite** |
| Main thread: style recalc (lower is better) | 9.73 ms (±0.53) | 7.72 ms (±0.20) | 17.6 ms (±0.44) | 2.10 ms (±0.48) | 10.9 ms (±0.18) | 1.26 × (1.21–1.39) **PrimeNG** | 0.55 × (0.53–0.61) **Infinite** | 4.63 × (3.12–5.11) **TanStack** | 0.90 × (0.87–0.99) **Infinite** |
| Main thread: all tasks (lower is better) | 724 ms (±36.8) | 134 ms (±5.42) | 786 ms (±11.6) | 895 ms (±12.7) | 290 ms (±3.62) | 5.40 × (5.13–6.05) **PrimeNG** | 0.92 × (0.90–1.02) ≈ | 0.81 × (0.80–0.89) **Infinite** | 2.50 × (2.48–2.76) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 304 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.30 × (0.30–0.30) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.6 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.00) | 288 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.31 × (0.31–0.31) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.34 × (1.34–1.40) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.96) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 2252 ms (±73.3) | 2078 ms (±105) | 3967 ms (±109) | 5184 ms (±130) | 1829 ms (±106) | 1.08 × (1.03–1.21) **PrimeNG** | 0.57 × (0.54–0.60) **Infinite** | 0.43 × (0.42–0.46) **Infinite** | 1.23 × (1.10–1.31) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 2256 ms (±73.4) | 2078 ms (±105) | 3967 ms (±109) | 5184 ms (±130) | 1829 ms (±106) | 1.09 × (1.04–1.21) **PrimeNG** | 0.57 × (0.54–0.60) **Infinite** | 0.44 × (0.42–0.46) **Infinite** | 1.23 × (1.10–1.31) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 878 ms (±26.3) | 388 ms (±18.4) | 4020 ms (±96.8) | 5101 ms (±114) | 1886 ms (±118) | 2.26 × (2.11–2.41) **PrimeNG** | 0.22 × (0.21–0.23) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.47 × (0.43–0.51) **Infinite** |
| Descending: click to settled (lower is better) | 878 ms (±26.3) | 388 ms (±18.4) | 4020 ms (±96.8) | 5101 ms (±114) | 1886 ms (±118) | 2.26 × (2.11–2.41) **PrimeNG** | 0.22 × (0.21–0.23) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.47 × (0.43–0.51) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 597 ms (±53.2) | – | 197 ms (±1.75) | 15.7 ms (±0.21) | 51.3 ms (±1.21) | – | 3.03 × (2.45–3.12) **AG Grid** | 38.1 × (30.8–39.2) **TanStack** | 11.6 × (9.41–12.1) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 778 ms (±56.0) | – | 197 ms (±1.75) | 15.7 ms (±0.21) | 51.3 ms (±1.21) | – | 3.95 × (3.36–4.05) **AG Grid** | 49.7 × (42.3–51.1) **TanStack** | 15.2 × (12.9–16.0) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 2338 ms (±76.4) | 2219 ms (±111) | 4309 ms (±97.5) | 5186 ms (±130) | 1950 ms (±116) | 1.05 × (1.00–1.16) ≈ | 0.54 × (0.52–0.57) **Infinite** | 0.45 × (0.43–0.48) **Infinite** | 1.20 × (1.08–1.28) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 899 ms (±28.7) | 389 ms (±18.6) | 4023 ms (±96.8) | 5102 ms (±115) | 1887 ms (±118) | 2.31 × (2.16–2.47) **PrimeNG** | 0.22 × (0.21–0.23) **Infinite** | 0.18 × (0.17–0.18) **Infinite** | 0.48 × (0.44–0.53) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 616 ms (±54.4) | – | 200 ms (±1.58) | 15.9 ms (±0.94) | 52.3 ms (±1.24) | – | 3.08 × (2.50–3.17) **AG Grid** | 38.8 × (31.5–43.8) **TanStack** | 11.8 × (9.56–12.2) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 783 ms (±27.9) | 1647 ms (±72.8) | 3451 ms (±65.6) | 4148 ms (±133) | 1107 ms (±44.5) | 0.48 × (0.44–0.49) **Infinite** | 0.23 × (0.21–0.23) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.71 × (0.66–0.73) **Infinite** |
| Ascending: click to settled (lower is better) | 786 ms (±28.3) | 1647 ms (±72.8) | 3451 ms (±65.6) | 4148 ms (±133) | 1107 ms (±44.5) | 0.48 × (0.45–0.50) **Infinite** | 0.23 × (0.21–0.24) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.71 × (0.66–0.73) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 776 ms (±64.6) | 517 ms (±6.19) | 3488 ms (±129) | 3982 ms (±76.0) | 1112 ms (±32.0) | 1.50 × (1.40–1.72) **PrimeNG** | 0.22 × (0.21–0.25) **Infinite** | 0.19 × (0.18–0.22) **Infinite** | 0.70 × (0.64–0.80) **Infinite** |
| Descending: click to settled (lower is better) | 776 ms (±64.6) | 517 ms (±6.19) | 3488 ms (±129) | 3982 ms (±76.0) | 1112 ms (±32.0) | 1.50 × (1.40–1.72) **PrimeNG** | 0.22 × (0.21–0.25) **Infinite** | 0.19 × (0.18–0.22) **Infinite** | 0.70 × (0.64–0.80) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 504 ms (±79.3) | – | 198 ms (±8.43) | 15.0 ms (±0.69) | 50.3 ms (±1.11) | – | 2.55 × (2.27–3.23) **AG Grid** | 33.5 × (29.9–42.4) **TanStack** | 10.0 × (8.93–12.7) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 695 ms (±78.9) | – | 198 ms (±8.43) | 15.0 ms (±0.69) | 50.3 ms (±1.11) | – | 3.52 × (3.22–4.19) **AG Grid** | 46.2 × (42.0–55.0) **TanStack** | 13.8 × (12.8–16.4) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 857 ms (±29.3) | 1884 ms (±129) | 3781 ms (±109) | 4283 ms (±239) | 1271 ms (±85.3) | 0.46 × (0.43–0.50) **Infinite** | 0.23 × (0.21–0.24) **Infinite** | 0.20 × (0.18–0.21) **Infinite** | 0.67 × (0.59–0.70) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 792 ms (±68.8) | 666 ms (±48.1) | 3850 ms (±112) | 3983 ms (±75.9) | 1265 ms (±34.7) | 1.19 × (1.00–1.37) **PrimeNG** | 0.21 × (0.19–0.24) **Infinite** | 0.20 × (0.19–0.23) **Infinite** | 0.63 × (0.58–0.72) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 526 ms (±83.2) | – | 201 ms (±10.4) | 14.4 ms (±0.53) | 51.3 ms (±1.01) | – | 2.62 × (2.36–3.33) **AG Grid** | 36.4 × (32.7–46.3) **TanStack** | 10.3 × (9.22–13.0) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 45.8 ms (±1.04) | 53.9 ms (±1.09) | 37.9 ms (±1.08) | 31.5 ms (±0.59) | 24.0 ms (±1.01) | 0.85 × (0.81–0.87) **Infinite** | 1.21 × (1.15–1.26) **AG Grid** | 1.46 × (1.40–1.52) **TanStack** | 1.91 × (1.76–1.96) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 62.4 ms (±1.57) | 75.9 ms (±2.45) | 71.2 ms (±1.55) | 71.8 ms (±3.43) | 34.7 ms (±0.72) | 0.82 × (0.76–0.85) **Infinite** | 0.88 × (0.85–0.92) **Infinite** | 0.87 × (0.81–0.92) **Infinite** | 1.80 × (1.74–1.91) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 45.8 ms (±1.04) | 53.9 ms (±1.09) | 37.9 ms (±1.08) | 31.5 ms (±0.59) | 24.0 ms (±1.01) | 0.85 × (0.81–0.87) **Infinite** | 1.21 × (1.15–1.26) **AG Grid** | 1.46 × (1.40–1.52) **TanStack** | 1.91 × (1.76–1.96) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 611 ms (±7.98) | 678 ms (±7.80) | 618 ms (±8.62) | 644 ms (±6.44) | 370 ms (±7.85) | 0.90 × (0.89–0.92) **Infinite** | 0.99 × (0.96–1.01) ≈ | 0.95 × (0.94–0.98) **Infinite** | 1.65 × (1.59–1.70) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 66.3 % (±3.20) | 49.8 % (±1.56) | 49.6 % (±0.12) | 50.1 % (±0.31) | 58.8 % (±5.27) | 1.33 × (1.26–1.44) **Infinite** | 1.34 × (1.28–1.43) **Infinite** | 1.32 × (1.27–1.41) **Infinite** | 1.13 × (0.97–1.25) ≈ |
| Frames presented without main-thread update (lower is better) | 33.7 % (±3.20) | 50.2 % (±1.56) | 48.9 % (±0.16) | 49.3 % (±0.32) | 40.6 % (±5.48) | 0.67 × (0.58–0.73) **Infinite** | 0.69 × (0.60–0.75) **Infinite** | 0.68 × (0.59–0.74) **Infinite** | 0.83 × (0.68–1.07) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 1.41 % (±0.24) | 0.55 % (±0.63) | 0.55 % (±0.30) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | -0.55 (-0.56 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 31.3 fps (±2.21) | 33.6 fps (±0.72) | 58.7 fps (±0.27) | 59.7 fps (±0.73) | 58.4 fps (±0.61) | 0.93 × (0.86–1.02) ≈ | 0.53 × (0.49–0.58) **AG Grid** | 0.52 × (0.48–0.57) **TanStack** | 0.54 × (0.49–0.59) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 50.1 ms (±7.19) | 50.1 ms (±0.00) | 16.8 ms (±0.05) | 16.7 ms (±0.05) | 16.8 ms (±0.04) | 1.00 × (1.00–1.33) ≈ | 2.98 × (2.98–3.97) **AG Grid** | 3.00 × (2.98–3.99) **TanStack** | 2.98 × (2.98–3.97) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 150 ms (±13.9) | 117 ms (±9.17) | 33.4 ms (±0.04) | 33.4 ms (±22.3) | 33.4 ms (±28.9) | 1.29 × (1.14–1.67) **PrimeNG** | 4.49 × (3.99–4.99) **AG Grid** | 4.49 × (1.80–5.00) **TanStack** | 4.49 × (1.50–4.99) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 64.9 % (±10.2) | 44.2 % (±1.11) | 2.21 % (±0.47) | 0.54 % (±0.51) | 2.76 % (±0.79) | 1.47 × (1.15–1.69) **PrimeNG** | 29.4 × (20.0–39.4) **AG Grid** | 120 × (38.8–135) **TanStack** | 23.5 × (18.4–59.8) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±4.29) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to +8.28) ≈ | 0.00 (0.00 to +8.28) ≈ | 0.00 (0.00 to +8.28) ≈ | 0.00 (0.00 to +8.28) ≈ |
| Main thread: layout (lower is better) | 91.0 ms (±4.54) | 190 ms (±4.08) | 529 ms (±4.50) | 111 ms (±2.57) | 240 ms (±3.09) | 0.48 × (0.44–0.51) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.82 × (0.75–0.86) **Infinite** | 0.38 × (0.35–0.40) **Infinite** |
| Main thread: style recalc (lower is better) | 305 ms (±9.47) | 245 ms (±2.83) | 170 ms (±5.64) | 57.4 ms (±1.36) | 310 ms (±4.13) | 1.24 × (1.20–1.30) **PrimeNG** | 1.79 × (1.71–1.92) **AG Grid** | 5.30 × (5.09–5.55) **TanStack** | 0.98 × (0.95–1.04) ≈ |
| Main thread: all tasks (lower is better) | 1942 ms (±27.3) | 1753 ms (±9.95) | 1929 ms (±12.5) | 1522 ms (±19.0) | 1947 ms (±17.4) | 1.11 × (1.08–1.12) **PrimeNG** | 1.01 × (0.98–1.02) ≈ | 1.28 × (1.25–1.30) **TanStack** | 1.00 × (0.97–1.02) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 90.7 % (±1.85) | 96.7 % (±0.02) | 80.7 % (±4.29) | 80.3 % (±4.84) | 82.6 % (±10.7) | 0.94 × (0.90–0.94) **PrimeNG** | 1.12 × (1.07–1.27) **Infinite** | 1.13 × (1.08–1.30) **Infinite** | 1.10 × (0.91–1.29) ≈ |
| Frames presented without main-thread update (lower is better) | 9.30 % (±1.85) | 3.28 % (±0.02) | 18.5 % (±4.05) | 19.0 % (±4.35) | 17.4 % (±10.7) | 2.84 × (2.80–4.05) **PrimeNG** | 0.50 × (0.34–0.72) **Infinite** | 0.49 × (0.33–0.70) **Infinite** | -8.06 (-20.1 to +9.30) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.74 % (±0.24) | 0.70 % (±0.50) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 59.5 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 0.99 × (0.99–0.99) **PrimeNG** | 0.99 × (0.99–0.99) **AG Grid** | 0.99 × (0.99–0.99) **TanStack** | 0.99 × (0.99–0.99) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 33.4 ms (±0.09) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.99 × (1.98–1.99) **PrimeNG** | 1.99 × (1.98–1.99) **AG Grid** | 1.99 × (1.98–1.99) **TanStack** | 1.99 × (1.98–1.99) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 0.81 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | +0.81 (+0.81 to +0.82) **PrimeNG** | +0.81 (+0.81 to +0.82) **AG Grid** | +0.81 (+0.81 to +0.82) **TanStack** | +0.81 (+0.81 to +0.82) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 12.2 ms (±0.29) | 0.00 ms (±0.00) | 85.1 ms (±3.50) | 59.3 ms (±1.61) | 0.00 ms (±0.00) | +12.2 (+12.0 to +12.8) **PrimeNG** | 0.14 × (0.13–0.15) **Infinite** | 0.21 × (0.20–0.22) **Infinite** | +12.2 (+12.0 to +12.8) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 31.8 ms (±0.39) | 0.00 ms (±0.00) | 44.7 ms (±3.43) | 18.5 ms (±0.40) | 4.16 ms (±0.35) | +31.8 (+31.1 to +32.1) **PrimeNG** | 0.71 × (0.62–0.74) **Infinite** | 1.72 × (1.67–1.77) **TanStack** | 7.64 × (6.90–8.42) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 436 ms (±4.73) | 310 ms (±3.58) | 587 ms (±24.1) | 623 ms (±7.57) | 252 ms (±13.0) | 1.41 × (1.37–1.44) **PrimeNG** | 0.74 × (0.68–0.76) **Infinite** | 0.70 × (0.70–0.72) **Infinite** | 1.73 × (1.63–1.86) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 1.59 % (±1.25) | 2.37 % (±1.10) | 15.8 % (±0.78) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 7.94 % (±6.27) | 11.9 % (±5.48) | 90.1 % (±0.67) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+100 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 94.4 % (±0.51) | 46.3 % (±5.14) | 50.0 % (±3.97) | 97.1 % (±0.97) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 89.0 % (±0.63) | 19.9 % (±3.47) | 22.5 % (±3.32) | 78.7 % (±4.80) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 63.0 (±2.17) | 73.0 (±1.48) | 37.0 (±2.00) | 42.0 (±1.92) | 73.0 (±2.49) | 0.86 × (0.79–0.89) **PrimeNG** | 1.70 × (1.51–1.75) **Infinite** | 1.50 × (1.35–1.54) **Infinite** | 0.86 × (0.79–0.93) **NG-ZORRO** |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 467 ms (±35.2) | 31.5 ms (±1.72) | 90.7 ms (±0.77) | 636 ms (±13.0) | 38.0 ms (±0.70) | 14.8 × (13.5–17.2) **PrimeNG** | 5.15 × (4.71–5.66) **AG Grid** | 0.74 × (0.67–0.82) **Infinite** | 12.3 × (11.2–13.6) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 589 ms (±18.4) | 43.7 ms (±1.47) | 104 ms (±1.82) | 923 ms (±18.9) | 54.8 ms (±12.3) | 13.5 × (13.1–14.7) **PrimeNG** | 5.64 × (5.44–5.95) **AG Grid** | 0.64 × (0.61–0.67) **Infinite** | 10.7 × (8.16–13.6) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 467 ms (±35.2) | 31.5 ms (±1.72) | 90.7 ms (±0.77) | 636 ms (±13.0) | 38.0 ms (±0.70) | 14.8 × (13.5–17.2) **PrimeNG** | 5.15 × (4.71–5.66) **AG Grid** | 0.74 × (0.67–0.82) **Infinite** | 12.3 × (11.2–13.6) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 3.07 ms (±0.40) | 29.0 ms (±0.81) | 3.84 ms (±0.24) | 5.74 ms (±0.42) | 11.8 ms (±6.75) | 0.11 × (0.09–0.12) **Infinite** | 0.80 × (0.69–1.00) **Infinite** | 0.53 × (0.47–0.63) **Infinite** | 0.26 × (0.12–0.33) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.21 ms (±0.03) | 14.4 ms (±0.47) | 1.85 ms (±0.13) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.01 × (0.01–0.02) **Infinite** | 0.12 × (0.09–0.14) **Infinite** | +0.21 (+0.17 to +0.25) **TanStack** | +0.21 (+0.17 to +0.25) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 2470 ms (±131) | 271 ms (±6.16) | 647 ms (±4.97) | 3453 ms (±49.3) | 318 ms (±5.51) | 9.10 × (8.33–9.56) **PrimeNG** | 3.81 × (3.49–4.02) **AG Grid** | 0.72 × (0.65–0.75) **Infinite** | 7.76 × (7.10–8.24) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 747 ms (±34.9) | 1919 ms (±33.7) | 4291 ms (±102) | 5411 ms (±316) | 1584 ms (±40.4) | 0.39 × (0.38–0.42) **Infinite** | 0.17 × (0.17–0.19) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.47 × (0.46–0.51) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 935 ms (±48.3) | 2018 ms (±44.5) | 4380 ms (±119) | 5610 ms (±429) | 1671 ms (±58.1) | 0.46 × (0.44–0.51) **Infinite** | 0.21 × (0.20–0.23) **Infinite** | 0.17 × (0.14–0.18) **Infinite** | 0.56 × (0.53–0.61) **Infinite** |
| Update to settled (median of updates) (lower is better) | 747 ms (±34.9) | 1919 ms (±33.7) | 4291 ms (±102) | 5411 ms (±316) | 1584 ms (±40.4) | 0.39 × (0.38–0.42) **Infinite** | 0.17 × (0.17–0.19) **Infinite** | 0.14 × (0.12–0.15) **Infinite** | 0.47 × (0.46–0.51) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 14.3 ms (±1.71) | 31.1 ms (±14.4) | 21.3 ms (±1.01) | 15.2 ms (±0.68) | 18.0 ms (±0.60) | 0.46 × (0.23–0.51) **Infinite** | 0.67 × (0.55–0.77) **Infinite** | 0.94 × (0.78–1.06) ≈ | 0.79 × (0.66–0.90) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.27 ms (±0.04) | 30.9 ms (±5.55) | 0.14 ms (±0.03) | 0.00 ms (±0.00) | 9.64 ms (±1.23) | 0.01 × (0.01–0.01) **Infinite** | 1.90 × (1.32–2.08) **AG Grid** | +0.27 (+0.21 to +0.30) **TanStack** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 3960 ms (±108) | 9965 ms (±77.9) | 21701 ms (±540) | 29320 ms (±1489) | 8305 ms (±242) | 0.40 × (0.38–0.41) **Infinite** | 0.18 × (0.17–0.19) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.48 × (0.45–0.50) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 363 ms (±9.29) | 91.1 ms (±0.93) | 317 ms (±11.2) | 2013 ms (±35.2) | 61.4 ms (±1.17) | 3.98 × (3.90–4.16) **PrimeNG** | 1.15 × (1.09–1.22) **AG Grid** | 0.18 × (0.18–0.19) **Infinite** | 5.91 × (5.68–6.18) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 474 ms (±8.20) | 142 ms (±6.05) | 364 ms (±9.92) | 2093 ms (±14.9) | 65.3 ms (±1.75) | 3.34 × (3.07–3.47) **PrimeNG** | 1.30 × (1.27–1.37) **AG Grid** | 0.23 × (0.22–0.23) **Infinite** | 7.26 × (6.86–7.48) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 368 ms (±12.5) | 102 ms (±0.63) | 317 ms (±11.2) | 2013 ms (±35.2) | 61.4 ms (±1.17) | 3.63 × (3.58–3.88) **PrimeNG** | 1.16 × (1.10–1.24) **AG Grid** | 0.18 × (0.18–0.20) **Infinite** | 6.00 × (5.76–6.41) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 9.89 ms (±3.57) | 35.8 ms (±1.03) | 5.52 ms (±0.47) | 7.23 ms (±1.32) | 9.55 ms (±1.02) | 0.28 × (0.14–0.40) **Infinite** | 1.79 × (0.93–2.57) ≈ | 1.37 × (0.63–1.96) ≈ | 1.03 × (0.54–1.48) ≈ |
| Main thread: style recalc (all updates) (lower is better) | 0.41 ms (±1.34) | 24.3 ms (±1.03) | 4.05 ms (±0.39) | 0.81 ms (±0.04) | 0.57 ms (±0.06) | 0.02 × (0.02–0.14) **Infinite** | 0.10 × (0.09–0.84) **Infinite** | 0.51 × (0.46–4.22) ≈ | 0.72 × (0.60–5.96) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 2110 ms (±30.1) | 620 ms (±7.23) | 1757 ms (±37.6) | 9038 ms (±91.7) | 550 ms (±46.7) | 3.40 × (3.34–3.48) **PrimeNG** | 1.20 × (1.15–1.22) **AG Grid** | 0.23 × (0.23–0.24) **Infinite** | 3.84 × (3.77–4.73) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 1184 ms (±28.1) | 2113 ms (±39.1) | 0.56 × (0.54–0.58) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1488 ms (±83.3) | 2584 ms (±59.1) | 0.58 × (0.55–0.63) **Infinite** |
| Update to settled (median of updates) (lower is better) | 1184 ms (±28.1) | 2113 ms (±39.1) | 0.56 × (0.54–0.58) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.73 ms (±0.12) | 2.69 ms (±0.13) | 0.64 × (0.57–0.69) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.30 ms (±0.04) | 0.00 ms (±0.00) | +0.30 (+0.23 to +0.33) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 6651 ms (±237) | 11596 ms (±406) | 0.57 × (0.52–0.60) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 593 ms (±128) | 46.6 ms (±4.32) | 96.9 ms (±24.8) | 1125 ms (±91.2) | 53.0 ms (±10.3) | 12.7 × (10.6–17.3) **PrimeNG** | 6.12 × (3.98–8.26) **AG Grid** | 0.53 × (0.44–0.72) **Infinite** | 11.2 × (9.07–18.8) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 504 ms (±17.4) | 33.5 ms (±1.38) | 73.8 ms (±0.39) | 808 ms (±64.4) | 59.6 ms (±3.77) | 15.0 × (14.4–16.5) **PrimeNG** | 6.83 × (6.55–7.14) **AG Grid** | 0.62 × (0.56–0.71) **Infinite** | 8.45 × (7.49–8.84) **NG-ZORRO** |
| Frames committed per second (higher is better) | 1.97 fps (±0.08) | 30.7 fps (±0.63) | 12.8 fps (±0.11) | 1.37 fps (±0.02) | 27.2 fps (±0.18) | 0.06 × (0.06–0.07) **PrimeNG** | 0.15 × (0.15–0.17) **AG Grid** | 1.44 × (1.37–1.54) **Infinite** | 0.07 × (0.07–0.08) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 633 ms (±16.2) | 40.9 ms (±2.64) | 119 ms (±13.0) | 945 ms (±50.3) | 52.6 ms (±6.87) | 15.4 × (13.7–16.1) **PrimeNG** | 5.31 × (4.91–6.40) **AG Grid** | 0.67 × (0.60–0.69) **Infinite** | 12.0 × (10.5–15.1) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 666 ms (±22.2) | 62.3 ms (±1.67) | 173 ms (±5.14) | 952 ms (±73.9) | 157 ms (±27.1) | 10.7 × (9.99–11.0) **PrimeNG** | 3.86 × (3.60–3.94) **AG Grid** | 0.70 × (0.60–0.72) **Infinite** | 4.25 × (3.30–4.97) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3896 ms (±119) | 0.00 ms (±0.00) | 1417 ms (±26.7) | 4710 ms (±94.9) | 174 ms (±34.1) | +3896 (+3805 to +4112) **PrimeNG** | 2.75 × (2.65–2.90) **AG Grid** | 0.83 × (0.81–0.88) **Infinite** | 22.3 × (18.7–30.3) **NG-ZORRO** |
| Main thread: layout (lower is better) | 4.92 ms (±0.43) | 622 ms (±4.57) | 33.5 ms (±0.28) | 6.77 ms (±15.7) | 198 ms (±7.28) | 0.01 × (0.01–0.01) **Infinite** | 0.15 × (0.14–0.17) **Infinite** | 0.73 × (0.12–0.85) **Infinite** | 0.02 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.18 ms (±0.01) | 296 ms (±8.12) | 16.6 ms (±0.27) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.18 (+0.17 to +0.20) **TanStack** | +0.18 (+0.17 to +0.20) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4576 ms (±127) | 4023 ms (±4.22) | 4076 ms (±24.6) | 5106 ms (±95.5) | 4030 ms (±10.4) | 1.14 × (1.11–1.19) **PrimeNG** | 1.12 × (1.10–1.17) **AG Grid** | 0.90 × (0.88–0.94) **Infinite** | 1.14 × (1.11–1.19) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1379 ms (±328) | 1994 ms (±757) | 4693 ms (±123) | 7197 ms (±653) | 2600 ms (±97.9) | 0.69 × (0.38–0.95) **Infinite** | 0.29 × (0.23–0.40) **Infinite** | 0.19 × (0.15–0.27) **Infinite** | 0.53 × (0.42–0.73) **Infinite** |
| Update delay, p95 (lower is better) | 751 ms (±50.2) | 1945 ms (±50.1) | 3946 ms (±79.3) | 5248 ms (±235) | 1598 ms (±43.3) | 0.39 × (0.38–0.44) **Infinite** | 0.19 × (0.19–0.22) **Infinite** | 0.14 × (0.13–0.16) **Infinite** | 0.47 × (0.45–0.54) **Infinite** |
| Frames committed per second (higher is better) | 1.24 fps (±0.07) | 0.50 fps (±0.01) | 0.12 fps (±0.00) | 0.18 fps (±0.01) | 0.61 fps (±0.01) | 2.45 × (2.34–2.65) **Infinite** | 10.7 × (10.2–11.6) **Infinite** | 6.90 × (6.28–7.55) **Infinite** | 2.03 × (1.94–2.20) **Infinite** |
| Gap between frames, p95 (lower is better) | 974 ms (±78.2) | 2070 ms (±58.7) | 8673 ms (±123) | 5794 ms (±290) | 1758 ms (±52.5) | 0.47 × (0.42–0.52) **Infinite** | 0.11 × (0.10–0.12) **Infinite** | 0.17 × (0.15–0.19) **Infinite** | 0.55 × (0.49–0.61) **Infinite** |
| Longest gap between frames (lower is better) | 978 ms (±105) | 2080 ms (±61.9) | 8673 ms (±123) | 5811 ms (±287) | 1785 ms (±57.3) | 0.47 × (0.43–0.56) **Infinite** | 0.11 × (0.10–0.13) **Infinite** | 0.17 × (0.15–0.20) **Infinite** | 0.55 × (0.49–0.65) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4770 ms (±301) | 5716 ms (±725) | 8573 ms (±123) | 11054 ms (±653) | 6312 ms (±98.1) | 0.83 × (0.65–0.93) **Infinite** | 0.56 × (0.53–0.62) **Infinite** | 0.43 × (0.40–0.50) **Infinite** | 0.76 × (0.72–0.84) **Infinite** |
| Main thread: layout (lower is better) | 16.3 ms (±0.57) | 35.2 ms (±29.0) | 17.2 ms (±3.04) | 6.23 ms (±1.03) | 19.9 ms (±0.19) | 0.46 × (0.17–0.54) **Infinite** | 0.95 × (0.88–1.52) ≈ | 2.61 × (2.02–2.81) **TanStack** | 0.82 × (0.77–0.84) **Infinite** |
| Main thread: style recalc (lower is better) | 0.23 ms (±0.02) | 18.8 ms (±3.12) | 0.03 ms (±0.00) | 0.00 ms (±0.00) | 9.60 ms (±0.52) | 0.01 × (0.01–0.01) **Infinite** | 7.73 × (6.28–8.96) **AG Grid** | +0.23 (+0.20 to +0.25) **TanStack** | 0.02 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (lower is better) | 5361 ms (±329) | 5982 ms (±754) | 8833 ms (±55.0) | 11178 ms (±653) | 6582 ms (±98.0) | 0.90 × (0.70–0.98) **Infinite** | 0.61 × (0.57–0.67) **Infinite** | 0.48 × (0.45–0.55) **Infinite** | 0.81 × (0.77–0.89) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 456 ms (±97.3) | 175 ms (±45.2) | 511 ms (±52.5) | 3014 ms (±59.7) | 87.9 ms (±5.68) | 2.61 × (1.89–4.18) **PrimeNG** | 0.89 × (0.72–1.23) ≈ | 0.15 × (0.12–0.21) **Infinite** | 5.19 × (4.20–7.13) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 406 ms (±12.4) | 90.9 ms (±8.55) | 308 ms (±11.4) | 1932 ms (±20.3) | 57.2 ms (±1.37) | 4.47 × (3.77–4.68) **PrimeNG** | 1.32 × (1.23–1.38) **AG Grid** | 0.21 × (0.20–0.22) **Infinite** | 7.10 × (6.80–7.44) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.48 fps (±0.05) | 10.4 fps (±0.58) | 2.89 fps (±0.13) | 0.57 fps (±0.00) | 16.7 fps (±0.12) | 0.24 × (0.23–0.27) **PrimeNG** | 0.86 × (0.82–0.94) **AG Grid** | 4.34 × (4.18–4.43) **Infinite** | 0.15 × (0.14–0.15) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 518 ms (±7.77) | 112 ms (±16.7) | 506 ms (±28.2) | 2067 ms (±24.2) | 67.9 ms (±2.29) | 4.64 × (3.49–4.81) **PrimeNG** | 1.02 × (0.91–1.05) ≈ | 0.25 × (0.25–0.26) **Infinite** | 7.62 × (7.15–7.81) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 548 ms (±15.4) | 168 ms (±9.68) | 786 ms (±30.3) | 2078 ms (±25.8) | 113 ms (±2.13) | 3.26 × (2.92–3.35) **PrimeNG** | 0.70 × (0.65–0.72) **Infinite** | 0.26 × (0.25–0.27) **Infinite** | 4.83 × (4.61–4.97) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3615 ms (±95.2) | 1189 ms (±159) | 3789 ms (±72.4) | 6746 ms (±65.6) | 253 ms (±16.1) | 3.04 × (2.35–3.19) **PrimeNG** | 0.95 × (0.92–1.00) ≈ | 0.54 × (0.52–0.56) **Infinite** | 14.3 × (13.1–15.5) **NG-ZORRO** |
| Main thread: layout (lower is better) | 10.7 ms (±0.53) | 266 ms (±15.5) | 12.4 ms (±0.41) | 5.47 ms (±0.21) | 116 ms (±3.00) | 0.04 × (0.04–0.05) **Infinite** | 0.86 × (0.82–0.95) **Infinite** | 1.95 × (1.88–2.13) **TanStack** | 0.09 × (0.09–0.10) **Infinite** |
| Main thread: style recalc (lower is better) | 0.71 ms (±0.04) | 136 ms (±2.59) | 5.97 ms (±0.14) | 0.58 ms (±0.02) | 2.11 ms (±0.12) | 0.01 × (0.00–0.01) **Infinite** | 0.12 × (0.10–0.12) **Infinite** | 1.22 × (1.06–1.31) **TanStack** | 0.33 × (0.29–0.38) **Infinite** |
| Main thread: all tasks (lower is better) | 4440 ms (±99.1) | 4174 ms (±96.5) | 4492 ms (±52.5) | 6995 ms (±59.7) | 4066 ms (±5.73) | 1.06 × (1.02–1.11) **PrimeNG** | 0.99 × (0.97–1.03) ≈ | 0.63 × (0.62–0.66) **Infinite** | 1.09 × (1.07–1.14) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 2377 ms (±666) | 2550 ms (±86.8) | 0.93 × (0.54–1.11) ≈ |
| Update delay, p95 (lower is better) | 1232 ms (±128) | 2213 ms (±57.8) | 0.56 × (0.53–0.68) **Infinite** |
| Frames committed per second (higher is better) | 0.74 fps (±0.03) | 0.46 fps (±0.01) | 1.61 × (1.56–1.71) **Infinite** |
| Gap between frames, p95 (lower is better) | 1552 ms (±102) | 2400 ms (±52.8) | 0.65 × (0.58–0.70) **Infinite** |
| Longest gap between frames (lower is better) | 1588 ms (±106) | 2438 ms (±57.8) | 0.65 × (0.59–0.70) **Infinite** |
| Long tasks: total blocking time (lower is better) | 6014 ms (±637) | 6364 ms (±86.7) | 0.94 × (0.80–1.02) ≈ |
| Main thread: layout (lower is better) | 1.34 ms (±0.13) | 1.38 ms (±0.06) | 0.98 × (0.84–1.08) ≈ |
| Main thread: style recalc (lower is better) | 0.20 ms (±0.03) | 0.00 ms (±0.00) | +0.20 (+0.13 to +0.21) **TanStack** |
| Main thread: all tasks (lower is better) | 6776 ms (±721) | 6531 ms (±86.8) | 1.04 × (0.82–1.04) ≈ |
