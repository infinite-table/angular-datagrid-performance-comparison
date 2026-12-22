# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-22T14:26:56.305Z
- Infinite Table 12.2.0 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.6 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 544 ms (±54.3) | 80.7 ms (±3.25) | 529 ms (±34.6) | 455 ms (±26.8) | 87.1 ms (±5.66) | 6.74 × (5.98–7.92) **PrimeNG** | 1.03 × (0.89–1.21) ≈ | 1.19 × (1.07–1.43) **TanStack** | 6.24 × (5.76–7.63) **NG-ZORRO** |
| Time until settled (lower is better) | 571 ms (±54.8) | 80.7 ms (±3.25) | 642 ms (±32.9) | 455 ms (±26.8) | 116 ms (±7.24) | 7.07 × (6.28–8.26) **PrimeNG** | 0.89 × (0.80–1.04) ≈ | 1.25 × (1.12–1.49) **TanStack** | 4.93 × (4.55–5.96) **NG-ZORRO** |
| Main thread: layout (lower is better) | 3.57 ms (±0.16) | 9.25 ms (±0.41) | 6.22 ms (±0.30) | 6.76 ms (±1.36) | 7.82 ms (±0.45) | 0.39 × (0.34–0.41) **Infinite** | 0.57 × (0.53–0.61) **Infinite** | 0.53 × (0.49–0.96) **Infinite** | 0.46 × (0.42–0.49) **Infinite** |
| Main thread: style recalc (lower is better) | 6.63 ms (±0.31) | 5.69 ms (±0.22) | 12.5 ms (±0.51) | 2.69 ms (±0.23) | 8.44 ms (±0.34) | 1.16 × (1.09–1.27) **PrimeNG** | 0.53 × (0.51–0.58) **Infinite** | 2.46 × (2.24–2.86) **TanStack** | 0.78 × (0.76–0.87) **Infinite** |
| Main thread: all tasks (lower is better) | 591 ms (±53.0) | 83.3 ms (±3.21) | 542 ms (±33.6) | 459 ms (±26.6) | 202 ms (±11.0) | 7.09 × (6.33–8.14) **PrimeNG** | 1.09 × (0.95–1.25) ≈ | 1.29 × (1.16–1.51) **TanStack** | 2.92 × (2.68–3.46) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 90.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.01) | 170 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–41.9) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.53 × (0.53–0.53) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 90.7 MB (±0.04) | 2.16 MB (±0.00) | 201 MB (±0.01) | 155 MB (±0.00) | 14.2 MB (±0.00) | 41.9 × (41.9–42.0) **PrimeNG** | 0.45 × (0.45–0.45) **Infinite** | 0.59 × (0.59–0.59) **Infinite** | 6.38 × (6.38–6.39) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.34 × (1.34–1.41) **PrimeNG** | 0.06 × (0.06–0.07) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.97) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 1895 ms (±66.1) | 1798 ms (±26.0) | 3861 ms (±421) | 3742 ms (±303) | 1782 ms (±54.1) | 1.05 × (1.03–1.13) **PrimeNG** | 0.49 × (0.44–0.60) **Infinite** | 0.51 × (0.46–0.58) **Infinite** | 1.06 × (1.02–1.14) **NG-ZORRO** |
| Ascending: click to settled (lower is better) | 1898 ms (±66.1) | 1798 ms (±26.0) | 3861 ms (±421) | 3742 ms (±303) | 1782 ms (±54.1) | 1.06 × (1.04–1.13) **PrimeNG** | 0.49 × (0.44–0.60) **Infinite** | 0.51 × (0.47–0.59) **Infinite** | 1.07 × (1.02–1.14) **NG-ZORRO** |
| Descending: click to sorted rows painted (lower is better) | 671 ms (±33.6) | 271 ms (±13.9) | 3757 ms (±184) | 3639 ms (±463) | 1820 ms (±58.5) | 2.47 × (2.23–2.68) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.18 × (0.17–0.24) **Infinite** | 0.37 × (0.35–0.40) **Infinite** |
| Descending: click to settled (lower is better) | 671 ms (±33.6) | 271 ms (±13.9) | 3757 ms (±184) | 3639 ms (±463) | 1820 ms (±58.5) | 2.47 × (2.23–2.68) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.18 × (0.17–0.24) **Infinite** | 0.37 × (0.35–0.40) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 443 ms (±59.9) | – | 155 ms (±11.6) | 15.6 ms (±0.48) | 37.2 ms (±6.48) | – | 2.87 × (2.24–3.37) **AG Grid** | 28.4 × (23.5–32.5) **TanStack** | 11.9 × (8.72–13.8) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 647 ms (±55.2) | – | 155 ms (±11.6) | 15.6 ms (±0.48) | 37.2 ms (±6.48) | – | 4.18 × (3.45–4.59) **AG Grid** | 41.4 × (35.7–43.6) **TanStack** | 17.4 × (12.7–18.8) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 1942 ms (±62.6) | 1896 ms (±67.6) | 4107 ms (±383) | 3743 ms (±302) | 1820 ms (±59.9) | 1.02 × (0.95–1.09) ≈ | 0.47 × (0.43–0.56) **Infinite** | 0.52 × (0.48–0.60) **Infinite** | 1.07 × (1.00–1.14) **NG-ZORRO** |
| Descending: main thread, all tasks (lower is better) | 688 ms (±32.9) | 272 ms (±13.9) | 3761 ms (±185) | 3641 ms (±463) | 1821 ms (±58.4) | 2.53 × (2.28–2.74) **PrimeNG** | 0.18 × (0.17–0.20) **Infinite** | 0.19 × (0.18–0.25) **Infinite** | 0.38 × (0.36–0.41) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 464 ms (±62.1) | – | 158 ms (±11.8) | 12.1 ms (±1.46) | 38.9 ms (±4.33) | – | 2.94 × (2.30–3.44) **AG Grid** | 38.5 × (29.8–45.7) **TanStack** | 12.0 × (9.82–13.8) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 509 ms (±39.2) | 1242 ms (±85.8) | 2894 ms (±122) | 2636 ms (±105) | 844 ms (±65.7) | 0.41 × (0.36–0.45) **Infinite** | 0.18 × (0.16–0.19) **Infinite** | 0.19 × (0.17–0.21) **Infinite** | 0.60 × (0.50–0.67) **Infinite** |
| Ascending: click to settled (lower is better) | 511 ms (±39.3) | 1242 ms (±85.8) | 2894 ms (±122) | 2636 ms (±105) | 844 ms (±65.7) | 0.41 × (0.36–0.45) **Infinite** | 0.18 × (0.16–0.19) **Infinite** | 0.19 × (0.17–0.21) **Infinite** | 0.61 × (0.50–0.67) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 464 ms (±67.3) | 379 ms (±15.3) | 2996 ms (±141) | 2495 ms (±167) | 828 ms (±58.9) | 1.23 × (1.15–1.58) **PrimeNG** | 0.16 × (0.15–0.20) **Infinite** | 0.19 × (0.17–0.24) **Infinite** | 0.56 × (0.50–0.72) **Infinite** |
| Descending: click to settled (lower is better) | 464 ms (±67.3) | 379 ms (±15.3) | 2996 ms (±141) | 2495 ms (±167) | 828 ms (±58.9) | 1.23 × (1.15–1.58) **PrimeNG** | 0.16 × (0.15–0.20) **Infinite** | 0.19 × (0.17–0.24) **Infinite** | 0.56 × (0.50–0.72) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 347 ms (±29.8) | – | 146 ms (±4.69) | 16.1 ms (±7.49) | 34.3 ms (±0.98) | – | 2.38 × (2.13–2.66) **AG Grid** | 21.6 × (10.6–24.1) **TanStack** | 10.1 × (9.06–11.3) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 547 ms (±27.9) | – | 146 ms (±4.69) | 16.1 ms (±7.49) | 34.3 ms (±0.98) | – | 3.76 × (3.60–4.10) **AG Grid** | 34.0 × (16.7–37.1) **TanStack** | 16.0 × (15.3–17.4) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 567 ms (±45.6) | 1375 ms (±131) | 3105 ms (±155) | 3020 ms (±220) | 934 ms (±69.1) | 0.41 × (0.35–0.46) **Infinite** | 0.18 × (0.16–0.20) **Infinite** | 0.19 × (0.17–0.22) **Infinite** | 0.61 × (0.50–0.67) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 477 ms (±66.1) | 502 ms (±68.5) | 3267 ms (±81.8) | 2496 ms (±167) | 954 ms (±80.6) | 0.95 × (0.78–1.22) ≈ | 0.15 × (0.14–0.19) **Infinite** | 0.19 × (0.17–0.24) **Infinite** | 0.50 × (0.45–0.65) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 361 ms (±31.0) | – | 149 ms (±4.80) | 11.6 ms (±6.88) | 35.6 ms (±1.04) | – | 2.42 × (2.17–2.70) **AG Grid** | 31.0 × (13.4–34.6) **TanStack** | 10.1 × (9.07–11.3) **NG-ZORRO** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 27.0 ms (±1.48) | 34.5 ms (±0.76) | 23.3 ms (±1.94) | 17.5 ms (±0.56) | 17.1 ms (±0.53) | 0.78 × (0.73–0.85) **Infinite** | 1.16 × (0.99–1.24) ≈ | 1.54 × (1.44–1.69) **TanStack** | 1.58 × (1.47–1.69) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 39.8 ms (±7.91) | 46.4 ms (±0.86) | 44.1 ms (±1.38) | 38.6 ms (±2.23) | 21.6 ms (±0.30) | 0.86 × (0.68–1.12) ≈ | 0.90 × (0.71–1.17) ≈ | 1.03 × (0.81–1.34) ≈ | 1.84 × (1.46–2.39) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 27.0 ms (±1.48) | 34.5 ms (±0.76) | 23.3 ms (±1.94) | 17.5 ms (±0.56) | 17.1 ms (±0.53) | 0.78 × (0.73–0.85) **Infinite** | 1.16 × (0.99–1.24) ≈ | 1.54 × (1.44–1.69) **TanStack** | 1.58 × (1.47–1.69) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 368 ms (±19.4) | 428 ms (±5.46) | 404 ms (±12.4) | 341 ms (±10.8) | 247 ms (±7.14) | 0.86 × (0.85–0.96) **Infinite** | 0.91 × (0.87–1.01) ≈ | 1.08 × (1.03–1.20) **TanStack** | 1.49 × (1.42–1.66) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 62.4 % (±7.35) | 60.4 % (±0.26) | 56.1 % (±2.39) | 100 % (±22.5) | 51.1 % (±1.34) | 1.03 × (0.99–1.23) ≈ | 1.11 × (1.07–1.33) **Infinite** | 0.62 × (0.60–1.22) ≈ | 1.22 × (1.15–1.46) **Infinite** |
| Frames presented without main-thread update (lower is better) | 37.1 % (±7.62) | 39.6 % (±0.26) | 43.5 % (±2.43) | 0.00 % (±22.3) | 48.9 % (±1.34) | 0.94 × (0.63–1.01) ≈ | 0.85 × (0.57–0.92) **Infinite** | +37.1 (-14.0 to +39.9) ≈ | 0.76 × (0.51–0.83) **Infinite** |
| Frames dropped (lower is better) | 0.56 % (±0.35) | 0.00 % (±0.00) | 0.31 % (±0.14) | 0.00 % (±0.18) | 0.00 % (±0.00) | +0.56 (0.00 to +0.85) ≈ | 1.81 × (0.00–2.76) ≈ | +0.56 (0.00 to +0.85) ≈ | +0.56 (0.00 to +0.85) ≈ |
| Main thread frame rate (rAF) (higher is better) | 57.7 fps (±1.19) | 44.5 fps (±0.52) | 60.0 fps (±0.14) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.30 × (1.25–1.33) **Infinite** | 0.96 × (0.92–0.98) **AG Grid** | 0.96 × (0.92–0.98) **TanStack** | 0.96 × (0.92–0.98) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±7.39) | 33.4 ms (±0.00) | 16.7 ms (±0.05) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 0.50 × (0.50–1.00) **Infinite** | 1.01 × (1.00–1.99) ≈ | 1.01 × (1.00–1.99) ≈ | 1.01 × (1.00–1.99) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 66.7 ms (±16.7) | 66.6 ms (±0.05) | 16.8 ms (±7.38) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (0.75–1.25) ≈ | 3.97 × (2.00–4.96) **AG Grid** | 3.97 × (2.98–4.96) **TanStack** | 3.97 × (2.98–4.96) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 2.23 % (±1.75) | 33.3 % (±0.64) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.07 × (0.05–0.17) **Infinite** | +2.23 (+1.65 to +5.81) **AG Grid** | +2.23 (+1.65 to +5.81) **TanStack** | +2.23 (+1.65 to +5.81) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 71.9 ms (±2.63) | 116 ms (±6.40) | 320 ms (±13.3) | 71.8 ms (±9.20) | 166 ms (±9.21) | 0.62 × (0.56–0.66) **Infinite** | 0.22 × (0.21–0.24) **Infinite** | 1.00 × (0.79–1.07) ≈ | 0.43 × (0.42–0.48) **Infinite** |
| Main thread: style recalc (lower is better) | 219 ms (±7.66) | 158 ms (±7.73) | 99.3 ms (±5.81) | 38.4 ms (±2.22) | 211 ms (±11.8) | 1.39 × (1.27–1.48) **PrimeNG** | 2.20 × (2.00–2.35) **AG Grid** | 5.69 × (5.05–6.06) **TanStack** | 1.04 × (1.00–1.15) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 1389 ms (±63.2) | 1168 ms (±69.2) | 1266 ms (±98.8) | 975 ms (±31.8) | 1348 ms (±88.0) | 1.19 × (1.07–1.27) **PrimeNG** | 1.10 × (0.96–1.18) ≈ | 1.43 × (1.29–1.49) **TanStack** | 1.03 × (0.93–1.16) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.4 % (±3.30) | 96.7 % (±0.35) | 100 % (±0.00) | 100 % (±0.00) | 83.6 % (±1.03) | 0.92 × (0.91–0.98) **PrimeNG** | 0.89 × (0.88–0.95) **AG Grid** | 0.89 × (0.88–0.95) **TanStack** | 1.07 × (1.05–1.15) **Infinite** |
| Frames presented without main-thread update (lower is better) | 10.6 % (±3.30) | 3.25 % (±0.35) | 0.00 % (±0.00) | 0.00 % (±0.00) | 16.4 % (±1.03) | 3.27 × (1.51–4.29) **PrimeNG** | +10.6 (+4.90 to +11.9) **AG Grid** | +10.6 (+4.90 to +11.9) **TanStack** | 0.65 × (0.30–0.72) **Infinite** |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 16.8 ms (±0.04) | 16.8 ms (±0.05) | 16.8 ms (±0.05) | 1.00 × (1.00–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.00 × (0.99–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 9.52 ms (±0.59) | 0.00 ms (±0.00) | 53.6 ms (±2.82) | 45.4 ms (±7.16) | 0.00 ms (±0.00) | +9.52 (+9.14 to +10.5) **PrimeNG** | 0.18 × (0.16–0.20) **Infinite** | 0.21 × (0.19–0.29) **Infinite** | +9.52 (+9.14 to +10.5) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 20.3 ms (±1.64) | 0.00 ms (±0.00) | 30.7 ms (±2.06) | 14.5 ms (±2.22) | 2.45 ms (±0.73) | +20.3 (+19.2 to +23.3) **PrimeNG** | 0.66 × (0.61–0.77) **Infinite** | 1.39 × (1.26–1.92) **TanStack** | 8.26 × (5.08–9.91) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 242 ms (±19.5) | 155 ms (±4.45) | 340 ms (±20.4) | 386 ms (±41.9) | 121 ms (±25.4) | 1.56 × (1.49–1.81) **PrimeNG** | 0.71 × (0.64–0.82) **Infinite** | 0.63 × (0.59–0.83) **Infinite** | 2.00 × (1.37–2.31) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.03 % (±0.35) | 2.28 % (±0.84) | 14.5 % (±0.55) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 10.1 % (±1.74) | 11.4 % (±4.21) | 88.3 % (±1.06) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 41.1 % (±22.2) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +58.9 (+38.9 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.9 % (±3.02) | 10.9 % (±1.29) | 10.8 % (±2.80) | 97.3 % (±1.47) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 52.6 % (±3.79) | 3.81 % (±1.37) | 4.63 % (±1.01) | 58.8 % (±0.90) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 12.0 rows (±3.91) | 12.0 rows (±1.64) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.67) | 75.0 (±1.22) | 64.0 (±1.58) | 66.0 (±1.14) | 73.0 (±0.55) | 0.97 × (0.93–1.00) ≈ | 1.14 × (1.09–1.18) **Infinite** | 1.11 × (1.06–1.14) **Infinite** | 1.00 × (0.96–1.03) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 263 ms (±27.4) | 19.9 ms (±0.72) | 69.8 ms (±3.40) | 289 ms (±5.44) | 24.0 ms (±0.80) | 13.2 × (12.1–15.7) **PrimeNG** | 3.77 × (3.31–4.45) **AG Grid** | 0.91 × (0.84–1.08) ≈ | 11.0 × (9.78–13.0) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 353 ms (±15.6) | 25.5 ms (±1.21) | 83.6 ms (±3.15) | 424 ms (±43.3) | 28.0 ms (±7.99) | 13.8 × (12.6–14.8) **PrimeNG** | 4.23 × (3.96–4.53) **AG Grid** | 0.83 × (0.73–0.96) **Infinite** | 12.6 × (7.75–13.5) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 263 ms (±27.4) | 19.9 ms (±0.72) | 69.8 ms (±3.40) | 289 ms (±5.44) | 24.0 ms (±0.80) | 13.2 × (12.1–15.7) **PrimeNG** | 3.77 × (3.31–4.45) **AG Grid** | 0.91 × (0.84–1.08) ≈ | 11.0 × (9.78–13.0) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.26 ms (±0.10) | 17.8 ms (±1.36) | 3.00 ms (±0.29) | 4.17 ms (±0.18) | 7.99 ms (±0.65) | 0.13 × (0.11–0.14) **Infinite** | 0.75 × (0.66–0.87) **Infinite** | 0.54 × (0.51–0.60) **Infinite** | 0.28 × (0.27–0.33) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.16 ms (±0.06) | 9.22 ms (±0.42) | 1.45 ms (±0.11) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.02–0.03) **Infinite** | 0.11 × (0.10–0.20) **Infinite** | +0.16 (+0.15 to +0.28) **TanStack** | +0.16 (+0.15 to +0.28) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 1432 ms (±63.1) | 172 ms (±8.12) | 478 ms (±19.1) | 1591 ms (±33.2) | 285 ms (±8.82) | 8.32 × (7.76–8.92) **PrimeNG** | 3.00 × (2.75–3.21) **AG Grid** | 0.90 × (0.86–0.96) **Infinite** | 5.02 × (4.76–5.42) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 480 ms (±13.2) | 1512 ms (±49.2) | 3426 ms (±223) | 3127 ms (±349) | 1227 ms (±74.8) | 0.32 × (0.31–0.34) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.15 × (0.15–0.20) **Infinite** | 0.39 × (0.38–0.44) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 599 ms (±45.1) | 1542 ms (±51.8) | 3671 ms (±225) | 3202 ms (±329) | 1275 ms (±111) | 0.39 × (0.36–0.44) **Infinite** | 0.16 × (0.15–0.20) **Infinite** | 0.19 × (0.17–0.24) **Infinite** | 0.47 × (0.42–0.56) **Infinite** |
| Update to settled (median of updates) (lower is better) | 480 ms (±13.2) | 1512 ms (±49.2) | 3426 ms (±223) | 3127 ms (±349) | 1227 ms (±74.8) | 0.32 × (0.31–0.34) **Infinite** | 0.14 × (0.13–0.15) **Infinite** | 0.15 × (0.15–0.20) **Infinite** | 0.39 × (0.38–0.44) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.5 ms (±0.41) | 22.0 ms (±14.0) | 13.1 ms (±0.38) | 10.9 ms (±0.34) | 12.7 ms (±0.34) | 0.48 × (0.20–0.51) **Infinite** | 0.80 × (0.75–0.83) **Infinite** | 0.96 × (0.90–1.02) ≈ | 0.83 × (0.77–0.86) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.23 ms (±0.02) | 19.8 ms (±4.45) | 0.16 ms (±0.01) | 0.00 ms (±0.00) | 6.66 ms (±0.32) | 0.01 × (0.01–0.01) **Infinite** | 1.42 × (1.23–1.58) **AG Grid** | +0.23 (+0.20 to +0.25) **TanStack** | 0.03 × (0.03–0.04) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 2564 ms (±94.5) | 7707 ms (±290) | 17166 ms (±1007) | 15749 ms (±1694) | 6432 ms (±446) | 0.33 × (0.31–0.36) **Infinite** | 0.15 × (0.14–0.16) **Infinite** | 0.16 × (0.15–0.21) **Infinite** | 0.40 × (0.37–0.45) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 239 ms (±11.7) | 57.9 ms (±2.13) | 225 ms (±4.51) | 371 ms (±9.29) | 43.1 ms (±1.21) | 4.12 × (3.83–4.36) **PrimeNG** | 1.06 × (0.98–1.10) ≈ | 0.64 × (0.59–0.67) **Infinite** | 5.54 × (5.15–5.79) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 344 ms (±12.6) | 87.1 ms (±6.31) | 255 ms (±19.8) | 517 ms (±6.03) | 48.9 ms (±3.50) | 3.94 × (3.45–4.13) **PrimeNG** | 1.35 × (1.18–1.45) **AG Grid** | 0.66 × (0.63–0.69) **Infinite** | 7.03 × (6.35–7.65) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 253 ms (±15.1) | 64.6 ms (±3.22) | 225 ms (±4.51) | 371 ms (±9.29) | 43.1 ms (±1.21) | 3.91 × (3.42–4.12) **PrimeNG** | 1.12 × (0.99–1.15) ≈ | 0.68 × (0.60–0.70) **Infinite** | 5.86 × (5.18–6.11) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 4.36 ms (±0.51) | 23.6 ms (±2.01) | 4.56 ms (±0.18) | 5.44 ms (±0.21) | 7.11 ms (±0.31) | 0.18 × (0.16–0.22) **Infinite** | 0.96 × (0.82–1.13) ≈ | 0.80 × (0.70–0.95) **Infinite** | 0.61 × (0.53–0.72) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.42 ms (±0.01) | 16.0 ms (±1.87) | 3.20 ms (±0.12) | 0.74 ms (±0.01) | 0.52 ms (±0.02) | 0.03 × (0.02–0.03) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.57 × (0.54–0.59) **Infinite** | 0.81 × (0.76–0.85) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1385 ms (±43.1) | 411 ms (±27.0) | 1262 ms (±44.1) | 1990 ms (±33.7) | 387 ms (±14.8) | 3.37 × (3.08–3.62) **PrimeNG** | 1.10 × (1.03–1.16) **AG Grid** | 0.70 × (0.68–0.74) **Infinite** | 3.58 × (3.36–3.78) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 866 ms (±18.5) | 973 ms (±38.7) | 0.89 × (0.85–0.96) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 1035 ms (±43.3) | 1081 ms (±66.3) | 0.96 × (0.85–1.02) ≈ |
| Update to settled (median of updates) (lower is better) | 866 ms (±18.5) | 973 ms (±38.7) | 0.89 × (0.85–0.96) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.35 ms (±0.02) | 2.19 ms (±0.09) | 0.62 × (0.57–0.64) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.31 ms (±0.02) | 0.00 ms (±0.00) | +0.31 (+0.29 to +0.35) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 4840 ms (±187) | 4936 ms (±170) | 0.98 × (0.91–1.03) ≈ |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 476 ms (±113) | 39.8 ms (±7.66) | 108 ms (±21.3) | 517 ms (±91.3) | 37.9 ms (±41.9) | 12.0 × (11.0–21.9) **PrimeNG** | 4.42 × (3.03–6.59) **AG Grid** | 0.92 × (0.63–1.54) ≈ | 12.6 × (3.75–20.4) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 343 ms (±20.4) | 21.0 ms (±2.19) | 62.6 ms (±1.88) | 334 ms (±11.1) | 44.5 ms (±2.43) | 16.3 × (13.8–18.3) **PrimeNG** | 5.48 × (4.83–5.66) **AG Grid** | 1.03 × (0.90–1.07) ≈ | 7.71 × (6.78–8.46) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.03 fps (±0.36) | 52.5 fps (±3.33) | 14.9 fps (±0.40) | 3.31 fps (±0.06) | 41.8 fps (±1.11) | 0.06 × (0.06–0.07) **PrimeNG** | 0.20 × (0.20–0.26) **AG Grid** | 0.92 × (0.89–1.15) ≈ | 0.07 × (0.07–0.09) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 446 ms (±23.6) | 31.6 ms (±1.72) | 74.6 ms (±13.1) | 429 ms (±18.4) | 38.0 ms (±3.62) | 14.1 × (12.5–15.3) **PrimeNG** | 5.98 × (4.45–6.39) **AG Grid** | 1.04 × (0.92–1.08) ≈ | 11.7 × (10.3–13.1) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 472 ms (±28.2) | 57.6 ms (±9.19) | 150 ms (±4.04) | 495 ms (±8.74) | 146 ms (±13.1) | 8.20 × (6.22–9.03) **PrimeNG** | 3.16 × (2.89–3.42) **AG Grid** | 0.95 × (0.87–1.03) ≈ | 3.24 × (2.96–3.96) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3573 ms (±128) | 0.00 ms (±6.11) | 992 ms (±85.2) | 3682 ms (±68.7) | 103 ms (±31.8) | +3573 (+3368 to +3699) **PrimeNG** | 3.60 × (3.10–3.85) **AG Grid** | 0.97 × (0.91–1.02) ≈ | 34.8 × (21.8–42.6) **NG-ZORRO** |
| Main thread: layout (lower is better) | 6.54 ms (±0.64) | 617 ms (±19.3) | 35.2 ms (±0.49) | 11.2 ms (±1.99) | 223 ms (±16.6) | 0.01 × (0.01–0.01) **Infinite** | 0.19 × (0.17–0.21) **Infinite** | 0.59 × (0.42–0.68) **Infinite** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: style recalc (lower is better) | 0.19 ms (±0.01) | 299 ms (±4.67) | 16.8 ms (±0.65) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.19 (+0.19 to +0.21) **TanStack** | +0.19 (+0.19 to +0.21) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4457 ms (±175) | 3883 ms (±55.0) | 4089 ms (±20.2) | 4498 ms (±97.9) | 4014 ms (±44.3) | 1.15 × (1.11–1.23) **PrimeNG** | 1.09 × (1.06–1.17) **AG Grid** | 0.99 × (0.96–1.06) ≈ | 1.11 × (1.07–1.19) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 795 ms (±253) | 2812 ms (±603) | 8062 ms (±1325) | 5932 ms (±1033) | 1489 ms (±297) | 0.28 × (0.22–0.61) **Infinite** | 0.10 × (0.08–0.17) **Infinite** | 0.13 × (0.10–0.27) **Infinite** | 0.53 × (0.39–0.84) **Infinite** |
| Update delay, p95 (lower is better) | 559 ms (±69.1) | 1641 ms (±172) | 3762 ms (±243) | 3205 ms (±340) | 1262 ms (±84.3) | 0.34 × (0.29–0.42) **Infinite** | 0.15 × (0.13–0.18) **Infinite** | 0.17 × (0.15–0.22) **Infinite** | 0.44 × (0.38–0.52) **Infinite** |
| Frames committed per second (higher is better) | 1.68 fps (±0.24) | 0.59 fps (±0.06) | 0.17 fps (±0.02) | 0.30 fps (±0.04) | 0.75 fps (±0.06) | 2.85 × (2.26–3.56) **Infinite** | 10.1 × (7.93–12.6) **Infinite** | 5.55 × (4.32–6.92) **Infinite** | 2.24 × (1.85–2.80) **Infinite** |
| Gap between frames, p95 (lower is better) | 730 ms (±75.5) | 1773 ms (±162) | 7918 ms (±921) | 3380 ms (±341) | 1413 ms (±109) | 0.41 × (0.35–0.52) **Infinite** | 0.09 × (0.08–0.12) **Infinite** | 0.22 × (0.18–0.27) **Infinite** | 0.52 × (0.43–0.62) **Infinite** |
| Longest gap between frames (lower is better) | 745 ms (±63.9) | 1775 ms (±166) | 8128 ms (±949) | 3389 ms (±340) | 1415 ms (±114) | 0.42 × (0.38–0.53) **Infinite** | 0.09 × (0.08–0.12) **Infinite** | 0.22 × (0.20–0.28) **Infinite** | 0.53 × (0.47–0.65) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4154 ms (±279) | 6488 ms (±603) | 11892 ms (±1325) | 9738 ms (±1040) | 5220 ms (±265) | 0.64 × (0.61–0.81) **Infinite** | 0.35 × (0.33–0.44) **Infinite** | 0.43 × (0.41–0.56) **Infinite** | 0.80 × (0.73–0.89) **Infinite** |
| Main thread: layout (lower is better) | 16.5 ms (±5.49) | 29.2 ms (±3.99) | 9.57 ms (±29.2) | 7.42 ms (±7.79) | 14.4 ms (±2.10) | 0.56 × (0.44–0.97) **Infinite** | 1.72 × (0.22–2.97) ≈ | 2.22 × (0.67–3.84) ≈ | 1.14 × (0.86–1.97) ≈ |
| Main thread: style recalc (lower is better) | 0.21 ms (±0.03) | 17.7 ms (±0.88) | 0.06 ms (±0.00) | 0.00 ms (±0.00) | 7.57 ms (±1.10) | 0.01 × (0.01–0.01) **Infinite** | 3.33 × (3.11–4.15) **AG Grid** | +0.21 (+0.20 to +0.26) **TanStack** | 0.03 × (0.02–0.04) **Infinite** |
| Main thread: all tasks (lower is better) | 4777 ms (±253) | 6794 ms (±603) | 12049 ms (±1330) | 9917 ms (±1034) | 5470 ms (±296) | 0.70 × (0.68–0.88) **Infinite** | 0.40 × (0.37–0.50) **Infinite** | 0.48 × (0.46–0.62) **Infinite** | 0.87 × (0.80–0.96) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 354 ms (±61.6) | 125 ms (±20.6) | 320 ms (±39.5) | 537 ms (±54.2) | 139 ms (±66.6) | 2.84 × (2.18–3.90) **PrimeNG** | 1.10 × (0.89–1.41) ≈ | 0.66 × (0.51–0.84) **Infinite** | 2.54 × (1.52–6.33) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 279 ms (±34.6) | 63.6 ms (±0.82) | 238 ms (±8.90) | 504 ms (±17.8) | 43.9 ms (±1.14) | 4.39 × (3.90–5.28) **PrimeNG** | 1.17 × (1.04–1.41) **AG Grid** | 0.55 × (0.49–0.67) **Infinite** | 6.35 × (5.53–7.64) **NG-ZORRO** |
| Frames committed per second (higher is better) | 3.69 fps (±0.38) | 15.5 fps (±0.17) | 3.76 fps (±0.13) | 2.22 fps (±0.08) | 21.8 fps (±0.46) | 0.24 × (0.20–0.27) **PrimeNG** | 0.98 × (0.84–1.10) ≈ | 1.66 × (1.42–1.86) **Infinite** | 0.17 × (0.14–0.19) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 376 ms (±38.8) | 78.1 ms (±2.65) | 348 ms (±23.8) | 612 ms (±21.4) | 53.6 ms (±2.95) | 4.81 × (4.27–5.64) **PrimeNG** | 1.08 × (0.96–1.29) ≈ | 0.61 × (0.55–0.72) **Infinite** | 7.02 × (6.23–8.22) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 392 ms (±49.5) | 109 ms (±2.95) | 603 ms (±32.3) | 644 ms (±29.5) | 89.0 ms (±62.8) | 3.59 × (3.23–4.42) **PrimeNG** | 0.65 × (0.59–0.80) **Infinite** | 0.61 × (0.55–0.75) **Infinite** | 4.41 × (1.83–5.43) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 3279 ms (±130) | 168 ms (±19.6) | 3408 ms (±44.8) | 3966 ms (±45.1) | 60.1 ms (±70.9) | 19.6 × (15.7–20.9) **PrimeNG** | 0.96 × (0.93–1.03) ≈ | 0.83 × (0.80–0.89) **Infinite** | 54.5 × (16.3–78.4) **NG-ZORRO** |
| Main thread: layout (lower is better) | 12.7 ms (±0.58) | 268 ms (±6.11) | 14.8 ms (±1.31) | 9.84 ms (±0.78) | 135 ms (±12.0) | 0.05 × (0.04–0.05) **Infinite** | 0.86 × (0.74–0.92) **Infinite** | 1.29 × (1.13–1.38) **TanStack** | 0.09 × (0.08–0.10) **Infinite** |
| Main thread: style recalc (lower is better) | 1.04 ms (±0.10) | 142 ms (±3.75) | 6.99 ms (±5.97) | 1.40 ms (±0.17) | 2.72 ms (±0.14) | 0.01 × (0.01–0.01) **Infinite** | 0.15 × (0.05–0.16) **Infinite** | 0.74 × (0.62–0.94) **Infinite** | 0.38 × (0.33–0.42) **Infinite** |
| Main thread: all tasks (lower is better) | 4337 ms (±61.0) | 4110 ms (±18.1) | 4301 ms (±39.6) | 4538 ms (±53.4) | 4217 ms (±55.8) | 1.06 × (1.04–1.08) **PrimeNG** | 1.01 × (0.99–1.03) ≈ | 0.96 × (0.94–0.98) **Infinite** | 1.03 × (1.01–1.05) **NG-ZORRO** |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1824 ms (±158) | 1087 ms (±104) | 1.68 × (1.40–1.92) **TanStack** |
| Update delay, p95 (lower is better) | 902 ms (±30.6) | 1021 ms (±103) | 0.88 × (0.75–0.95) **Infinite** |
| Frames committed per second (higher is better) | 1.03 fps (±0.03) | 0.99 fps (±0.02) | 1.05 × (1.00–1.09) **Infinite** |
| Gap between frames, p95 (lower is better) | 1098 ms (±21.8) | 1190 ms (±102) | 0.92 × (0.82–1.01) ≈ |
| Longest gap between frames (lower is better) | 1099 ms (±29.9) | 1245 ms (±128) | 0.88 × (0.77–1.00) **Infinite** |
| Long tasks: total blocking time (lower is better) | 5432 ms (±141) | 4799 ms (±105) | 1.13 × (1.08–1.18) **TanStack** |
| Main thread: layout (lower is better) | 1.58 ms (±0.06) | 2.15 ms (±0.07) | 0.73 × (0.72–0.79) **Infinite** |
| Main thread: style recalc (lower is better) | 0.25 ms (±0.03) | 0.00 ms (±0.00) | +0.25 (+0.24 to +0.30) **TanStack** |
| Main thread: all tasks (lower is better) | 5806 ms (±158) | 5068 ms (±104) | 1.15 × (1.10–1.20) **TanStack** |
