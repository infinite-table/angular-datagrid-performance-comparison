# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-25T06:36:20.285Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.8 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 563 ms (±63.5) | 98.1 ms (±8.85) | 635 ms (±17.9) | 290 ms (±3.19) | 95.2 ms (±5.07) | 5.74 × (5.12–7.08) **PrimeNG** | 0.89 × (0.84–1.09) ≈ | 1.94 × (1.84–2.39) **TanStack** | 5.91 × (5.47–7.30) **NG-ZORRO** |
| Time until settled (lower is better) | 593 ms (±63.8) | 98.1 ms (±8.85) | 739 ms (±18.1) | 290 ms (±3.19) | 129 ms (±5.75) | 6.04 × (5.42–7.40) **PrimeNG** | 0.80 × (0.77–0.98) **Infinite** | 2.04 × (1.95–2.50) **TanStack** | 4.58 × (4.25–5.62) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.65 ms (±0.09) | 10.4 ms (±0.53) | 6.36 ms (±0.25) | 4.04 ms (±0.13) | 8.58 ms (±0.16) | 0.35 × (0.33–0.38) **Infinite** | 0.57 × (0.53–0.59) **Infinite** | 0.90 × (0.87–0.95) **Infinite** | 0.43 × (0.41–0.44) **Infinite** |
| Main thread: style recalc (lower is better) | 7.30 ms (±0.32) | 6.18 ms (±0.26) | 13.6 ms (±0.44) | 1.84 ms (±0.23) | 8.40 ms (±0.67) | 1.18 × (1.14–1.29) **PrimeNG** | 0.54 × (0.51–0.58) **Infinite** | 3.97 × (3.16–4.36) **TanStack** | 0.87 × (0.76–0.95) **Infinite** |
| Main thread: all tasks (lower is better) | 615 ms (±63.8) | 99.6 ms (±8.57) | 646 ms (±18.8) | 456 ms (±1.87) | 236 ms (±7.89) | 6.17 × (5.58–7.53) **PrimeNG** | 0.95 × (0.91–1.16) ≈ | 1.35 × (1.29–1.65) **TanStack** | 2.60 × (2.49–3.17) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.7 MB (±0.03) | 2.16 MB (±0.00) | 201 MB (±0.00) | 138 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.66 × (0.66–0.66) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.03) | 2.16 MB (±0.00) | 201 MB (±0.00) | 123 MB (±0.00) | 14.2 MB (±0.00) | 42.0 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.74 × (0.74–0.74) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.34 × (1.34–1.40) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.96) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1790 ms (±54.4) | 1633 ms (±62.4) | 3605 ms (±282) | 1471 ms (±60.1) | 1614 ms (±122) | 1.10 × (1.03–1.17) **PrimeNG** | 0.50 × (0.43–0.52) **Infinite** | 1.22 × (1.14–1.29) **TanStack** | 1.11 × (1.01–1.24) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1793 ms (±54.3) | 1633 ms (±62.4) | 3605 ms (±282) | 1471 ms (±60.1) | 1614 ms (±122) | 1.10 × (1.03–1.17) **PrimeNG** | 0.50 × (0.43–0.52) **Infinite** | 1.22 × (1.14–1.30) **TanStack** | 1.11 × (1.01–1.24) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 680 ms (±73.4) | 278 ms (±1.97) | 3683 ms (±278) | 1492 ms (±125) | 1634 ms (±74.5) | 2.45 × (2.20–2.91) **PrimeNG** | 0.18 × (0.16–0.22) **Infinite** | 0.46 × (0.39–0.54) **Infinite** | 0.42 × (0.37–0.50) **Infinite** |
| Descending: click to settled (lower is better) | 680 ms (±73.4) | 278 ms (±1.97) | 3683 ms (±278) | 1492 ms (±125) | 1634 ms (±74.5) | 2.45 × (2.20–2.91) **PrimeNG** | 0.18 × (0.16–0.22) **Infinite** | 0.46 × (0.39–0.54) **Infinite** | 0.42 × (0.37–0.50) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 394 ms (±45.7) | – | 153 ms (±10.4) | 15.7 ms (±0.51) | 41.5 ms (±0.57) | – | 2.58 × (2.18–2.94) **AG Grid** | 25.1 × (21.3–28.1) **TanStack** | 9.50 × (8.08–10.6) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 595 ms (±43.0) | – | 153 ms (±10.4) | 15.7 ms (±0.51) | 41.5 ms (±0.57) | – | 3.89 × (3.42–4.24) **AG Grid** | 37.9 × (34.7–41.3) **TanStack** | 14.3 × (13.1–15.6) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1848 ms (±52.1) | 1773 ms (±56.6) | 3868 ms (±291) | 1782 ms (±80.0) | 1680 ms (±117) | 1.04 × (1.00–1.11) ≈ | 0.48 × (0.41–0.50) **Infinite** | 1.04 × (0.98–1.10) ≈ | 1.10 × (0.99–1.22) ≈ |
| Descending: main thread, all tasks (lower is better) | 688 ms (±78.1) | 279 ms (±1.91) | 3686 ms (±278) | 1771 ms (±148) | 1635 ms (±74.4) | 2.47 × (2.23–2.98) **PrimeNG** | 0.19 × (0.16–0.23) **Infinite** | 0.39 × (0.34–0.49) **Infinite** | 0.42 × (0.38–0.51) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 417 ms (±44.4) | – | 156 ms (±10.5) | 11.9 ms (±0.53) | 42.4 ms (±0.62) | – | 2.67 × (2.25–2.97) **AG Grid** | 35.0 × (29.6–40.5) **TanStack** | 9.81 × (8.29–10.7) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 575 ms (±14.0) | 1364 ms (±56.9) | 3024 ms (±76.9) | 1066 ms (±43.2) | 874 ms (±46.4) | 0.42 × (0.39–0.44) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.54 × (0.50–0.56) **Infinite** | 0.66 × (0.59–0.68) **Infinite** |
| Ascending: click to settled (lower is better) | 578 ms (±14.0) | 1364 ms (±56.9) | 3024 ms (±76.9) | 1066 ms (±43.2) | 874 ms (±46.4) | 0.42 × (0.40–0.44) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.54 × (0.51–0.56) **Infinite** | 0.66 × (0.60–0.68) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 559 ms (±21.4) | 439 ms (±7.49) | 3057 ms (±181) | 1021 ms (±48.5) | 892 ms (±44.5) | 1.27 × (1.23–1.35) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.55 × (0.51–0.59) **Infinite** | 0.63 × (0.57–0.67) **Infinite** |
| Descending: click to settled (lower is better) | 559 ms (±21.4) | 439 ms (±7.49) | 3057 ms (±181) | 1021 ms (±48.5) | 892 ms (±44.5) | 1.27 × (1.23–1.35) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.55 × (0.51–0.59) **Infinite** | 0.63 × (0.57–0.67) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 407 ms (±36.3) | – | 157 ms (±6.17) | 15.9 ms (±0.27) | 41.6 ms (±0.76) | – | 2.59 × (2.27–2.80) **AG Grid** | 25.5 × (22.8–27.8) **TanStack** | 9.78 × (8.75–10.7) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 613 ms (±42.4) | – | 157 ms (±6.17) | 15.9 ms (±0.27) | 41.6 ms (±0.76) | – | 3.90 × (3.55–4.22) **AG Grid** | 38.5 × (35.3–41.6) **TanStack** | 14.8 × (13.5–16.1) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 636 ms (±16.8) | 1500 ms (±93.5) | 3280 ms (±98.3) | 1068 ms (±43.4) | 1004 ms (±42.7) | 0.42 × (0.38–0.44) **Infinite** | 0.19 × (0.18–0.20) **Infinite** | 0.60 × (0.56–0.62) **Infinite** | 0.63 × (0.59–0.66) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 580 ms (±19.2) | 573 ms (±54.7) | 3313 ms (±196) | 1267 ms (±70.6) | 1060 ms (±40.9) | 1.01 × (0.86–1.08) ≈ | 0.18 × (0.16–0.19) **Infinite** | 0.46 × (0.43–0.50) **Infinite** | 0.55 × (0.52–0.59) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 424 ms (±37.5) | – | 160 ms (±6.26) | 12.3 ms (±0.87) | 42.6 ms (±0.91) | – | 2.65 × (2.32–2.86) **AG Grid** | 34.5 × (30.2–41.4) **TanStack** | 9.95 × (8.83–10.9) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 33.7 ms (±1.36) | 43.6 ms (±0.22) | 29.8 ms (±0.90) | 20.6 ms (±0.53) | 20.1 ms (±0.29) | 0.77 × (0.73–0.81) **Infinite** | 1.13 × (1.06–1.21) **AG Grid** | 1.64 × (1.54–1.73) **TanStack** | 1.68 × (1.59–1.75) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 45.9 ms (±0.79) | 61.5 ms (±1.54) | 54.9 ms (±2.41) | 46.9 ms (±1.08) | 27.6 ms (±1.60) | 0.75 × (0.73–0.78) **Infinite** | 0.83 × (0.81–0.91) **Infinite** | 0.98 × (0.96–1.03) ≈ | 1.66 × (1.53–1.77) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 33.7 ms (±1.36) | 43.6 ms (±0.22) | 29.8 ms (±0.90) | 20.6 ms (±0.53) | 20.1 ms (±0.29) | 0.77 × (0.73–0.81) **Infinite** | 1.13 × (1.06–1.21) **AG Grid** | 1.64 × (1.54–1.73) **TanStack** | 1.68 × (1.59–1.75) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 469 ms (±9.04) | 541 ms (±6.56) | 501 ms (±6.40) | 396 ms (±6.77) | 305 ms (±4.65) | 0.87 × (0.85–0.89) **Infinite** | 0.94 × (0.92–0.97) **Infinite** | 1.19 × (1.15–1.22) **TanStack** | 1.54 × (1.50–1.59) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 80.6 % (±2.30) | 59.6 % (±0.19) | 50.6 % (±2.01) | 57.5 % (±3.59) | 54.2 % (±2.15) | 1.35 × (1.31–1.41) **Infinite** | 1.59 × (1.47–1.66) **Infinite** | 1.40 × (1.35–1.61) **Infinite** | 1.49 × (1.44–1.62) **Infinite** |
| Frames presented without main-thread update (lower is better) | 19.0 % (±2.55) | 40.4 % (±0.19) | 49.2 % (±2.84) | 42.1 % (±3.36) | 45.8 % (±2.33) | 0.47 × (0.38–0.55) **Infinite** | 0.39 × (0.32–0.45) **Infinite** | 0.45 × (0.37–0.52) **Infinite** | 0.41 × (0.34–0.48) **Infinite** |
| Frames dropped (lower is better) | 0.58 % (±0.32) | 0.00 % (±0.00) | 0.28 % (±0.84) | 0.32 % (±0.23) | 0.00 % (±0.26) | +0.58 (0.00 to +0.60) ≈ | 2.07 × (0.00–2.13) ≈ | 1.84 × (0.00–1.90) ≈ | +0.58 (-0.00 to +0.60) ≈ |
| Main thread frame rate (rAF) (higher is better) | 50.9 fps (±2.42) | 43.2 fps (±0.42) | 60.0 fps (±0.85) | 60.0 fps (±0.29) | 59.4 fps (±0.35) | 1.18 × (1.10–1.24) **Infinite** | 0.85 × (0.79–0.90) **AG Grid** | 0.85 × (0.79–0.89) **TanStack** | 0.86 × (0.80–0.90) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 33.4 ms (±0.05) | 33.4 ms (±0.00) | 16.8 ms (±0.04) | 16.7 ms (±0.00) | 16.8 ms (±0.05) | 1.00 × (1.00–1.00) ≈ | 1.99 × (1.98–2.00) **AG Grid** | 2.00 × (1.99–2.00) **TanStack** | 1.99 × (1.98–2.00) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 117 ms (±7.48) | 99.9 ms (±9.13) | 16.8 ms (±43.4) | 16.8 ms (±14.8) | 49.9 ms (±14.8) | 1.17 × (1.17–1.40) **PrimeNG** | 6.95 × (1.00–7.94) ≈ | 6.95 × (2.33–7.94) **TanStack** | 2.34 × (2.33–6.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 10.2 % (±3.58) | 34.3 % (±0.34) | 0.00 % (±0.30) | 0.00 % (±0.24) | 0.54 % (±0.46) | 0.30 × (0.19–0.46) **Infinite** | +10.2 (+6.63 to +15.6) **AG Grid** | +10.2 (+6.63 to +15.6) **TanStack** | +9.65 (+6.08 to +15.1) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 83.2 ms (±4.64) | 155 ms (±1.82) | 381 ms (±8.13) | 80.9 ms (±6.81) | 202 ms (±13.6) | 0.54 × (0.52–0.58) **Infinite** | 0.22 × (0.21–0.24) **Infinite** | 1.03 × (0.88–1.14) ≈ | 0.41 × (0.38–0.47) **Infinite** |
| Main thread: style recalc (lower is better) | 263 ms (±18.1) | 189 ms (±1.86) | 113 ms (±2.95) | 44.4 ms (±3.13) | 261 ms (±20.2) | 1.39 × (1.34–1.58) **PrimeNG** | 2.33 × (2.25–2.64) **AG Grid** | 5.93 × (5.26–6.72) **TanStack** | 1.01 × (0.94–1.20) ≈ |
| Main thread: all tasks (lower is better) | 1661 ms (±77.7) | 1451 ms (±19.2) | 1430 ms (±34.0) | 1189 ms (±99.6) | 1705 ms (±146) | 1.14 × (1.11–1.25) **PrimeNG** | 1.16 × (1.11–1.27) **AG Grid** | 1.40 × (1.36–1.71) **TanStack** | 0.97 × (0.89–1.13) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 95.8 % (±0.04) | 96.7 % (±0.03) | 86.6 % (±11.7) | 80.3 % (±6.81) | 83.4 % (±7.87) | 0.99 × (0.99–0.99) **PrimeNG** | 1.11 × (0.96–1.30) ≈ | 1.19 × (1.04–1.32) **Infinite** | 1.15 × (0.96–1.18) ≈ |
| Frames presented without main-thread update (lower is better) | 4.17 % (±0.04) | 3.25 % (±0.03) | 12.6 % (±11.2) | 19.0 % (±6.37) | 16.6 % (±7.87) | 1.28 × (1.26–1.30) **PrimeNG** | -8.43 (-20.7 to +4.20) ≈ | 0.22 × (0.16–0.51) **Infinite** | -12.4 (-14.6 to +4.17) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.73 % (±0.57) | 0.70 % (±0.45) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | -0.73 (-1.34 to 0.00) ≈ | -0.70 (-1.27 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.7 ms (±0.05) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.9 ms (±0.28) | 0.00 ms (±0.00) | 87.1 ms (±2.84) | 58.5 ms (±3.09) | 0.00 ms (±0.00) | +11.9 (+11.4 to +12.2) **PrimeNG** | 0.14 × (0.13–0.14) **Infinite** | 0.20 × (0.19–0.22) **Infinite** | +11.9 (+11.4 to +12.2) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 28.2 ms (±1.21) | 0.00 ms (±0.00) | 40.8 ms (±3.71) | 18.1 ms (±1.76) | 4.19 ms (±0.30) | +28.2 (+27.0 to +29.8) **PrimeNG** | 0.69 × (0.58–0.74) **Infinite** | 1.56 × (1.33–1.72) **TanStack** | 6.73 × (6.45–7.82) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 381 ms (±16.0) | 265 ms (±22.0) | 580 ms (±31.9) | 562 ms (±41.3) | 226 ms (±13.9) | 1.44 × (1.34–1.71) **PrimeNG** | 0.66 × (0.61–0.72) **Infinite** | 0.68 × (0.63–0.80) **Infinite** | 1.69 × (1.57–1.94) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.25 % (±0.53) | 2.60 % (±0.54) | 14.9 % (±0.83) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 11.3 % (±2.63) | 13.0 % (±2.68) | 89.5 % (±2.03) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 0.00 % (±19.3) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +100 (+63.2 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 92.0 % (±2.33) | 15.8 % (±2.24) | 17.7 % (±2.29) | 95.9 % (±0.94) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 80.0 % (±3.42) | 9.16 % (±1.00) | 9.97 % (±2.08) | 61.9 % (±0.83) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±1.79) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 69.0 (±2.28) | 75.0 (±0.84) | 56.0 (±0.84) | 62.0 (±1.73) | 74.0 (±0.55) | 0.92 × (0.89–0.97) **PrimeNG** | 1.23 × (1.19–1.30) **Infinite** | 1.11 × (1.08–1.19) **Infinite** | 0.93 × (0.91–0.99) **NG-ZORRO** |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 380 ms (±30.7) | 25.0 ms (±1.17) | 76.8 ms (±1.23) | 235 ms (±5.02) | 32.7 ms (±1.01) | 15.2 × (13.7–17.0) **PrimeNG** | 4.95 × (4.46–5.53) **AG Grid** | 1.61 × (1.46–1.81) **TanStack** | 11.6 × (10.5–13.0) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 514 ms (±67.9) | 33.0 ms (±0.41) | 92.5 ms (±1.46) | 411 ms (±4.38) | 37.5 ms (±4.50) | 15.6 × (12.9–17.3) **PrimeNG** | 5.56 × (4.61–6.16) **AG Grid** | 1.25 × (1.04–1.39) **TanStack** | 13.7 × (10.7–15.3) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 380 ms (±30.7) | 25.0 ms (±1.17) | 76.8 ms (±1.23) | 235 ms (±5.02) | 32.7 ms (±1.01) | 15.2 × (13.7–17.0) **PrimeNG** | 4.95 × (4.46–5.53) **AG Grid** | 1.61 × (1.46–1.81) **TanStack** | 11.6 × (10.5–13.0) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.62 ms (±0.12) | 23.0 ms (±0.62) | 3.16 ms (±0.21) | 4.48 ms (±0.06) | 9.56 ms (±4.37) | 0.11 × (0.11–0.12) **Infinite** | 0.83 × (0.77–0.93) **Infinite** | 0.58 × (0.55–0.62) **Infinite** | 0.27 × (0.14–0.34) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.16 ms (±0.02) | 10.6 ms (±0.53) | 1.44 ms (±0.11) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.01–0.02) **Infinite** | 0.11 × (0.09–0.13) **Infinite** | +0.16 (+0.13 to +0.19) **TanStack** | +0.16 (+0.13 to +0.19) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 2063 ms (±149) | 220 ms (±4.38) | 546 ms (±9.59) | 1322 ms (±24.7) | 261 ms (±3.22) | 9.37 × (8.31–9.94) **PrimeNG** | 3.78 × (3.35–3.97) **AG Grid** | 1.56 × (1.39–1.64) **TanStack** | 7.92 × (7.05–8.32) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 640 ms (±50.7) | 1845 ms (±149) | 4296 ms (±413) | 1341 ms (±59.7) | 1563 ms (±62.7) | 0.35 × (0.32–0.41) **Infinite** | 0.15 × (0.14–0.19) **Infinite** | 0.48 × (0.45–0.56) **Infinite** | 0.41 × (0.38–0.47) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 861 ms (±69.9) | 1941 ms (±159) | 4431 ms (±429) | 1648 ms (±88.5) | 1608 ms (±40.6) | 0.44 × (0.38–0.54) **Infinite** | 0.19 × (0.16–0.23) **Infinite** | 0.52 × (0.44–0.57) **Infinite** | 0.54 × (0.45–0.57) **Infinite** |
| Update to settled (median of updates) (lower is better) | 640 ms (±50.7) | 1845 ms (±149) | 4296 ms (±413) | 1341 ms (±59.7) | 1563 ms (±62.7) | 0.35 × (0.32–0.41) **Infinite** | 0.15 × (0.14–0.19) **Infinite** | 0.48 × (0.45–0.56) **Infinite** | 0.41 × (0.38–0.47) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 11.6 ms (±0.40) | 26.3 ms (±1.16) | 16.5 ms (±0.78) | 13.2 ms (±0.60) | 15.8 ms (±0.23) | 0.44 × (0.42–0.48) **Infinite** | 0.70 × (0.65–0.75) **Infinite** | 0.88 × (0.84–0.96) **Infinite** | 0.73 × (0.71–0.78) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.22 ms (±0.01) | 20.2 ms (±3.18) | 0.13 ms (±0.01) | 0.00 ms (±0.00) | 7.64 ms (±0.44) | 0.01 × (0.01–0.01) **Infinite** | 1.71 × (1.49–1.75) **AG Grid** | +0.22 (+0.21 to +0.23) **TanStack** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 3406 ms (±185) | 9521 ms (±781) | 20972 ms (±1925) | 7059 ms (±345) | 7940 ms (±273) | 0.36 × (0.34–0.42) **Infinite** | 0.16 × (0.15–0.19) **Infinite** | 0.48 × (0.46–0.55) **Infinite** | 0.43 × (0.40–0.47) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 286 ms (±4.68) | 74.3 ms (±1.07) | 267 ms (±5.33) | 369 ms (±7.08) | 52.7 ms (±0.80) | 3.85 × (3.76–3.94) **PrimeNG** | 1.07 × (1.03–1.10) **AG Grid** | 0.77 × (0.76–0.81) **Infinite** | 5.43 × (5.27–5.56) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 406 ms (±6.13) | 113 ms (±1.63) | 303 ms (±3.79) | 533 ms (±9.23) | 56.9 ms (±0.66) | 3.60 × (3.51–3.70) **PrimeNG** | 1.34 × (1.30–1.36) **AG Grid** | 0.76 × (0.74–0.78) **Infinite** | 7.12 × (6.93–7.23) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 300 ms (±5.11) | 82.5 ms (±1.64) | 267 ms (±5.33) | 369 ms (±7.08) | 52.7 ms (±0.80) | 3.63 × (3.55–3.75) **PrimeNG** | 1.12 × (1.08–1.16) **AG Grid** | 0.81 × (0.80–0.85) **Infinite** | 5.69 × (5.55–5.86) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.63 ms (±1.64) | 28.1 ms (±0.43) | 4.42 ms (±0.17) | 5.83 ms (±0.25) | 7.66 ms (±0.19) | 0.16 × (0.15–0.29) **Infinite** | 1.05 × (0.96–1.85) ≈ | 0.79 × (0.73–1.40) ≈ | 0.60 × (0.55–1.07) ≈ |
| Main thread: style recalc (all updates) (lower is better) | 0.41 ms (±0.02) | 19.1 ms (±1.03) | 3.11 ms (±0.22) | 0.75 ms (±0.03) | 0.47 ms (±0.05) | 0.02 × (0.02–0.02) **Infinite** | 0.13 × (0.11–0.14) **Infinite** | 0.54 × (0.51–0.58) **Infinite** | 0.86 × (0.79–1.04) ≈ |
| Main thread: all tasks (all updates) (lower is better) | 1685 ms (±36.6) | 507 ms (±4.60) | 1491 ms (±16.3) | 1996 ms (±21.4) | 476 ms (±10.9) | 3.33 × (3.22–3.42) **PrimeNG** | 1.13 × (1.09–1.16) **AG Grid** | 0.84 × (0.82–0.87) **Infinite** | 3.54 × (3.41–3.72) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 1010 ms (±13.6) | 807 ms (±11.1) | 1.25 × (1.22–1.27) **TanStack** |
| Update to rows painted (worst update) (lower is better) | 1284 ms (±57.2) | 988 ms (±8.98) | 1.30 × (1.23–1.37) **TanStack** |
| Update to settled (median of updates) (lower is better) | 1010 ms (±13.6) | 807 ms (±11.1) | 1.25 × (1.22–1.27) **TanStack** |
| Main thread: layout (all updates) (lower is better) | 1.39 ms (±0.07) | 2.15 ms (±0.12) | 0.64 × (0.58–0.69) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.26 ms (±0.02) | 0.00 ms (±0.00) | +0.26 (+0.25 to +0.29) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 5560 ms (±199) | 4207 ms (±32.4) | 1.32 × (1.22–1.35) **TanStack** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 450 ms (±53.6) | 42.9 ms (±3.26) | 101 ms (±24.3) | 277 ms (±77.3) | 39.1 ms (±10.9) | 10.5 × (9.56–13.8) **PrimeNG** | 4.46 × (3.20–5.85) **AG Grid** | 1.63 × (1.08–2.33) **TanStack** | 11.5 × (8.03–14.5) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 380 ms (±50.9) | 28.5 ms (±2.02) | 69.2 ms (±2.01) | 308 ms (±11.8) | 44.6 ms (±2.69) | 13.3 × (11.4–15.6) **PrimeNG** | 5.49 × (4.71–6.43) **AG Grid** | 1.23 × (1.06–1.45) **TanStack** | 8.51 × (7.25–9.98) **NG-ZORRO** |
| Frames committed per second (higher is better) | 2.88 fps (±0.36) | 38.6 fps (±0.75) | 13.7 fps (±0.10) | 4.03 fps (±0.04) | 33.1 fps (±0.50) | 0.07 × (0.06–0.08) **PrimeNG** | 0.21 × (0.18–0.23) **AG Grid** | 0.71 × (0.60–0.79) **TanStack** | 0.09 × (0.07–0.10) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 478 ms (±39.5) | 40.5 ms (±2.24) | 103 ms (±5.57) | 416 ms (±6.79) | 34.6 ms (±1.74) | 11.8 × (10.5–13.4) **PrimeNG** | 4.66 × (4.32–5.31) **AG Grid** | 1.15 × (1.07–1.31) **TanStack** | 13.8 × (12.4–15.7) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 497 ms (±41.1) | 56.0 ms (±4.79) | 162 ms (±5.65) | 420 ms (±18.2) | 121 ms (±19.1) | 8.88 × (7.87–10.5) **PrimeNG** | 3.07 × (2.83–3.41) **AG Grid** | 1.18 × (1.08–1.31) **TanStack** | 4.11 × (3.08–4.71) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3651 ms (±114) | 0.00 ms (±0.37) | 1215 ms (±23.2) | 3323 ms (±46.6) | 69.2 ms (±31.0) | +3651 (+3494 to +3761) **PrimeNG** | 3.00 × (2.86–3.09) **AG Grid** | 1.10 × (1.05–1.13) **TanStack** | 52.8 × (27.0–60.0) **NG-ZORRO** |
| Main thread: layout (lower is better) | 6.20 ms (±0.73) | 653 ms (±8.63) | 33.1 ms (±0.23) | 13.7 ms (±0.32) | 203 ms (±6.68) | 0.01 × (0.01–0.01) **Infinite** | 0.19 × (0.16–0.21) **Infinite** | 0.45 × (0.38–0.51) **Infinite** | 0.03 × (0.03–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.17 ms (±0.03) | 301 ms (±6.45) | 15.4 ms (±0.30) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.17 (+0.14 to +0.23) **TanStack** | +0.17 (+0.14 to +0.23) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4432 ms (±54.3) | 4070 ms (±11.3) | 4080 ms (±24.3) | 4257 ms (±90.1) | 4016 ms (±10.5) | 1.09 × (1.08–1.12) **PrimeNG** | 1.09 × (1.08–1.11) **AG Grid** | 1.04 × (1.00–1.07) **TanStack** | 1.10 × (1.10–1.13) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1059 ms (±264) | 3426 ms (±271) | 4718 ms (±1650) | 1615 ms (±192) | 2288 ms (±332) | 0.31 × (0.19–0.40) **Infinite** | 0.22 × (0.13–0.29) **Infinite** | 0.66 × (0.40–0.85) **Infinite** | 0.46 × (0.28–0.60) **Infinite** |
| Update delay, p95 (lower is better) | 645 ms (±57.3) | 1798 ms (±76.0) | 3816 ms (±217) | 1374 ms (±63.2) | 1526 ms (±74.5) | 0.36 × (0.31–0.39) **Infinite** | 0.17 × (0.14–0.18) **Infinite** | 0.47 × (0.40–0.50) **Infinite** | 0.42 × (0.37–0.46) **Infinite** |
| Frames committed per second (higher is better) | 1.51 fps (±0.09) | 0.54 fps (±0.02) | 0.12 fps (±0.02) | 0.71 fps (±0.03) | 0.64 fps (±0.03) | 2.80 × (2.55–3.01) **Infinite** | 12.9 × (9.32–14.2) **Infinite** | 2.12 × (1.93–2.28) **Infinite** | 2.37 × (2.16–2.59) **Infinite** |
| Gap between frames, p95 (lower is better) | 780 ms (±34.1) | 1947 ms (±76.2) | 8519 ms (±480) | 1568 ms (±59.8) | 1668 ms (±62.9) | 0.40 × (0.38–0.43) **Infinite** | 0.09 × (0.08–0.10) **Infinite** | 0.50 × (0.47–0.53) **Infinite** | 0.47 × (0.43–0.50) **Infinite** |
| Longest gap between frames (lower is better) | 824 ms (±40.1) | 1962 ms (±80.4) | 8519 ms (±433) | 1603 ms (±65.5) | 1685 ms (±63.1) | 0.42 × (0.39–0.45) **Infinite** | 0.10 × (0.09–0.10) **Infinite** | 0.51 × (0.47–0.55) **Infinite** | 0.49 × (0.45–0.52) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4441 ms (±249) | 7088 ms (±269) | 8598 ms (±1629) | 5361 ms (±191) | 6006 ms (±326) | 0.63 × (0.58–0.68) **Infinite** | 0.52 × (0.37–0.55) **Infinite** | 0.83 × (0.76–0.89) **Infinite** | 0.74 × (0.67–0.80) **Infinite** |
| Main thread: layout (lower is better) | 16.0 ms (±0.19) | 31.9 ms (±0.32) | 11.3 ms (±2.92) | 10.4 ms (±0.18) | 17.4 ms (±0.86) | 0.50 × (0.49–0.51) **Infinite** | 1.41 × (1.04–1.94) **AG Grid** | 1.54 × (1.50–1.57) **TanStack** | 0.92 × (0.86–0.99) **Infinite** |
| Main thread: style recalc (lower is better) | 0.21 ms (±0.01) | 19.1 ms (±18.5) | 0.03 ms (±0.01) | 0.00 ms (±0.00) | 8.64 ms (±0.42) | 0.01 × (0.00–0.01) **Infinite** | 6.61 × (3.80–8.20) **AG Grid** | +0.21 (+0.20 to +0.22) **TanStack** | 0.02 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (lower is better) | 5043 ms (±226) | 7407 ms (±271) | 8699 ms (±1630) | 5596 ms (±192) | 6269 ms (±332) | 0.68 × (0.66–0.73) **Infinite** | 0.58 × (0.41–0.63) **Infinite** | 0.90 × (0.87–1.01) ≈ | 0.80 × (0.75–0.90) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 481 ms (±198) | 146 ms (±11.5) | 352 ms (±91.3) | 519 ms (±102) | 89.6 ms (±8.16) | 3.30 × (2.30–5.70) **PrimeNG** | 1.37 × (0.84–2.37) ≈ | 0.93 × (0.55–1.60) ≈ | 5.37 × (3.69–9.29) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 329 ms (±59.6) | 78.8 ms (±2.86) | 274 ms (±4.97) | 472 ms (±61.8) | 50.8 ms (±2.23) | 4.18 × (3.93–5.78) **PrimeNG** | 1.20 × (1.15–1.66) **AG Grid** | 0.70 × (0.54–0.97) **Infinite** | 6.48 × (6.03–8.98) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.14 fps (±0.40) | 12.1 fps (±0.23) | 3.23 fps (±0.05) | 2.45 fps (±0.07) | 19.2 fps (±0.20) | 0.26 × (0.19–0.27) **PrimeNG** | 0.97 × (0.71–1.00) ≈ | 1.28 × (0.93–1.33) ≈ | 0.16 × (0.12–0.17) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 442 ms (±55.7) | 92.2 ms (±12.5) | 442 ms (±17.7) | 584 ms (±59.5) | 58.7 ms (±4.29) | 4.80 × (3.70–6.13) **PrimeNG** | 1.00 × (0.97–1.28) ≈ | 0.76 × (0.62–0.97) **Infinite** | 7.53 × (6.60–9.63) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 450 ms (±61.7) | 140 ms (±5.50) | 704 ms (±23.0) | 636 ms (±63.8) | 93.4 ms (±1.72) | 3.21 × (3.05–4.19) **PrimeNG** | 0.64 × (0.61–0.83) **Infinite** | 0.71 × (0.58–0.92) **Infinite** | 4.82 × (4.63–6.29) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3528 ms (±269) | 831 ms (±37.1) | 3579 ms (±71.0) | 3888 ms (±89.8) | 86.0 ms (±13.0) | 4.24 × (4.06–4.88) **PrimeNG** | 0.99 × (0.93–1.13) ≈ | 0.91 × (0.85–1.04) ≈ | 41.0 × (31.5–47.1) **NG-ZORRO** |
| Main thread: layout (lower is better) | 11.1 ms (±0.23) | 278 ms (±5.61) | 12.6 ms (±0.43) | 10.8 ms (±0.40) | 120 ms (±3.51) | 0.04 × (0.04–0.04) **Infinite** | 0.89 × (0.84–0.93) **Infinite** | 1.03 × (0.97–1.08) ≈ | 0.09 × (0.09–0.10) **Infinite** |
| Main thread: style recalc (lower is better) | 0.75 ms (±0.07) | 138 ms (±2.35) | 5.71 ms (±0.25) | 1.36 ms (±0.16) | 2.01 ms (±0.14) | 0.01 × (0.01–0.01) **Infinite** | 0.13 × (0.12–0.15) **Infinite** | 0.55 × (0.48–0.67) **Infinite** | 0.37 × (0.33–0.43) **Infinite** |
| Main thread: all tasks (lower is better) | 4463 ms (±199) | 4145 ms (±10.2) | 4337 ms (±91.6) | 4500 ms (±108) | 4067 ms (±8.22) | 1.08 × (1.04–1.16) **PrimeNG** | 1.03 × (0.99–1.11) ≈ | 0.99 × (0.94–1.07) ≈ | 1.10 × (1.06–1.18) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1476 ms (±445) | 1101 ms (±101) | 1.34 × (1.10–2.18) **TanStack** |
| Update delay, p95 (lower is better) | 1044 ms (±78.4) | 810 ms (±15.6) | 1.29 × (1.23–1.48) **TanStack** |
| Frames committed per second (higher is better) | 0.92 fps (±0.07) | 1.18 fps (±0.02) | 0.78 × (0.66–0.82) **TanStack** |
| Gap between frames, p95 (lower is better) | 1186 ms (±128) | 960 ms (±26.0) | 1.24 × (1.17–1.52) **TanStack** |
| Longest gap between frames (lower is better) | 1195 ms (±126) | 1006 ms (±30.8) | 1.19 × (1.12–1.47) **TanStack** |
| Long tasks: total blocking time (lower is better) | 5121 ms (±446) | 4758 ms (±99.7) | 1.08 × (1.02–1.27) **TanStack** |
| Main thread: layout (lower is better) | 1.26 ms (±0.03) | 2.56 ms (±0.19) | 0.49 × (0.44–0.53) **Infinite** |
| Main thread: style recalc (lower is better) | 0.23 ms (±0.03) | 0.00 ms (±0.00) | +0.23 (+0.18 to +0.25) **TanStack** |
| Main thread: all tasks (lower is better) | 5827 ms (±310) | 5082 ms (±101) | 1.15 × (1.09–1.26) **TanStack** |
