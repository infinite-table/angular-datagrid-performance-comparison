# Infinite Table vs PrimeNG Table vs AG Grid vs TanStack Table vs NG-ZORRO Table — benchmark report

- Run: `ci` · 2026-12-30T19:47:22.654Z
- Infinite Table 12.2.1 · PrimeNG Table 21.1.10 · AG Grid 37.0.0 · TanStack Table 9.3.8 · NG-ZORRO Table 22.2.1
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
| Time to first rows painted (lower is better) | 361 ms (±296) | 70.6 ms (±2.97) | 490 ms (±31.7) | 219 ms (±4.01) | 75.4 ms (±7.54) | 5.11 × (4.88–14.2) **PrimeNG** | 0.74 × (0.65–2.05) ≈ | 1.65 × (1.59–4.67) **TanStack** | 4.79 × (4.21–13.6) **NG-ZORRO** |
| Time until settled (lower is better) | 383 ms (±297) | 70.6 ms (±2.97) | 593 ms (±31.7) | 219 ms (±4.01) | 101 ms (±9.53) | 5.42 × (5.18–14.5) **PrimeNG** | 0.65 × (0.58–1.74) ≈ | 1.75 × (1.69–4.78) **TanStack** | 3.79 × (3.39–10.4) **NG-ZORRO** |
| Main thread: layout (lower is better) | 2.93 ms (±0.18) | 8.24 ms (±0.48) | 5.36 ms (±0.17) | 3.31 ms (±0.18) | 6.75 ms (±0.96) | 0.36 × (0.34–0.41) **Infinite** | 0.55 × (0.52–0.61) **Infinite** | 0.89 × (0.79–0.99) **Infinite** | 0.43 × (0.33–0.49) **Infinite** |
| Main thread: style recalc (lower is better) | 6.10 ms (±299) | 4.93 ms (±0.16) | 10.9 ms (±0.18) | 1.84 ms (±0.35) | 6.99 ms (±0.61) | 1.24 × (1.13–137) **PrimeNG** | 0.56 × (0.51–62.1) ≈ | 3.31 × (2.32–308) **TanStack** | 0.87 × (0.74–96.6) ≈ |
| Main thread: all tasks (lower is better) | 399 ms (±294) | 71.9 ms (±3.13) | 500 ms (±31.3) | 347 ms (±7.26) | 179 ms (±18.1) | 5.55 × (5.28–14.2) **PrimeNG** | 0.80 × (0.71–2.07) ≈ | 1.15 × (1.10–3.04) **TanStack** | 2.23 × (1.87–5.88) **NG-ZORRO** |
| Memory retained by grid: total (lower is better) | 76.7 MB (±0.00) | 2.17 MB (±0.00) | 201 MB (±0.00) | 138 MB (±0.00) | 14.2 MB (±0.00) | 35.4 × (35.4–35.4) **PrimeNG** | 0.38 × (0.38–0.38) **Infinite** | 0.55 × (0.55–0.55) **Infinite** | 5.40 × (5.40–5.40) **NG-ZORRO** |
| JS heap retained by grid (lower is better) | 76.7 MB (±0.00) | 2.16 MB (±0.00) | 201 MB (±0.00) | 123 MB (±0.00) | 14.2 MB (±0.00) | 35.5 × (35.5–35.5) **PrimeNG** | 0.38 × (0.38–0.38) **Infinite** | 0.62 × (0.62–0.62) **Infinite** | 5.40 × (5.40–5.40) **NG-ZORRO** |
| ArrayBuffers retained by grid (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.06 MB (±0.00) | 15.3 MB (±0.00) | 0.00 MB (±0.00) | 1.35 × (1.34–1.35) **PrimeNG** | 0.06 × (0.06–0.06) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.92 × (0.92–0.93) **Infinite** |
| WebAssembly memory (lower is better) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 MB (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| DOM elements in grid (lower is better) | 609 (±0.00) | 1068 (±0.00) | 634 (±0.00) | 352 (±0.00) | 797 (±0.00) | 0.57 × (0.57–0.57) **Infinite** | 0.96 × (0.96–0.96) **Infinite** | 1.73 × (1.73–1.73) **TanStack** | 0.76 × (0.76–0.76) **Infinite** |

## sort-string - 1,000,000 rows

Click the "code" column header (string column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 799 ms (±66.7) | 1318 ms (±141) | 2777 ms (±175) | 1099 ms (±82.9) | 1357 ms (±85.4) | 0.61 × (0.51–0.69) **Infinite** | 0.29 × (0.25–0.33) **Infinite** | 0.73 × (0.63–0.82) **Infinite** | 0.59 × (0.52–0.67) **Infinite** |
| Ascending: click to settled (lower is better) | 801 ms (±67.2) | 1318 ms (±141) | 2777 ms (±175) | 1099 ms (±82.9) | 1357 ms (±85.4) | 0.61 × (0.51–0.69) **Infinite** | 0.29 × (0.25–0.33) **Infinite** | 0.73 × (0.64–0.83) **Infinite** | 0.59 × (0.52–0.67) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 412 ms (±18.5) | 255 ms (±22.6) | 3162 ms (±362) | 1123 ms (±140) | 1240 ms (±103) | 1.62 × (1.39–1.74) **PrimeNG** | 0.13 × (0.12–0.16) **Infinite** | 0.37 × (0.29–0.39) **Infinite** | 0.33 × (0.28–0.36) **Infinite** |
| Descending: click to settled (lower is better) | 412 ms (±18.5) | 255 ms (±22.6) | 3162 ms (±362) | 1123 ms (±140) | 1240 ms (±103) | 1.62 × (1.39–1.74) **PrimeNG** | 0.13 × (0.12–0.16) **Infinite** | 0.37 × (0.29–0.39) **Infinite** | 0.33 × (0.28–0.36) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 46.3 ms (±1.87) | – | 135 ms (±4.22) | 16.2 ms (±0.20) | 33.0 ms (±0.90) | – | 0.34 × (0.32–0.36) **Infinite** | 2.86 × (2.68–2.98) **TanStack** | 1.40 × (1.31–1.47) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 281 ms (±7.47) | – | 135 ms (±4.22) | 16.2 ms (±0.20) | 33.0 ms (±0.90) | – | 2.08 × (1.99–2.21) **AG Grid** | 17.3 × (17.0–18.4) **TanStack** | 8.50 × (8.20–9.00) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 841 ms (±75.3) | 1403 ms (±168) | 3020 ms (±143) | 1275 ms (±100) | 1395 ms (±68.9) | 0.60 × (0.49–0.69) **Infinite** | 0.28 × (0.25–0.32) **Infinite** | 0.66 × (0.55–0.76) **Infinite** | 0.60 × (0.55–0.70) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 493 ms (±21.1) | 256 ms (±22.6) | 3166 ms (±363) | 1363 ms (±161) | 1241 ms (±103) | 1.93 × (1.65–1.99) **PrimeNG** | 0.16 × (0.14–0.19) **Infinite** | 0.36 × (0.29–0.39) **Infinite** | 0.40 × (0.34–0.41) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 53.8 ms (±3.90) | – | 137 ms (±4.41) | 10.0 ms (±0.52) | 34.4 ms (±0.91) | – | 0.39 × (0.37–0.44) **Infinite** | 5.36 × (4.99–6.22) **TanStack** | 1.57 × (1.50–1.77) **NG-ZORRO** |

## sort-number - 1,000,000 rows

Click the "salary" column header (number column, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 349 ms (±6.43) | 1144 ms (±59.6) | 2719 ms (±164) | 830 ms (±20.1) | 788 ms (±65.6) | 0.31 × (0.29–0.34) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.42 × (0.41–0.44) **Infinite** | 0.44 × (0.39–0.48) **Infinite** |
| Ascending: click to settled (lower is better) | 351 ms (±6.40) | 1144 ms (±59.6) | 2719 ms (±164) | 830 ms (±20.1) | 788 ms (±65.6) | 0.31 × (0.29–0.34) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.42 × (0.41–0.44) **Infinite** | 0.45 × (0.39–0.48) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 353 ms (±32.5) | 370 ms (±8.85) | 2781 ms (±271) | 727 ms (±20.2) | 819 ms (±76.9) | 0.95 × (0.87–1.09) ≈ | 0.13 × (0.11–0.16) **Infinite** | 0.49 × (0.44–0.56) **Infinite** | 0.43 × (0.37–0.51) **Infinite** |
| Descending: click to settled (lower is better) | 353 ms (±32.5) | 370 ms (±8.85) | 2781 ms (±271) | 727 ms (±20.2) | 819 ms (±76.9) | 0.95 × (0.87–1.09) ≈ | 0.13 × (0.11–0.16) **Infinite** | 0.49 × (0.44–0.56) **Infinite** | 0.43 × (0.37–0.51) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 46.9 ms (±1.02) | – | 143 ms (±7.64) | 16.1 ms (±0.16) | 32.6 ms (±1.00) | – | 0.33 × (0.30–0.34) **Infinite** | 2.92 × (2.80–2.97) **TanStack** | 1.44 × (1.35–1.48) **NG-ZORRO** |
| Unsort: click to settled (lower is better) | 281 ms (±7.33) | – | 143 ms (±7.64) | 16.1 ms (±0.16) | 32.6 ms (±1.00) | – | 1.96 × (1.81–2.07) **AG Grid** | 17.5 × (17.1–18.5) **TanStack** | 8.61 × (8.18–9.11) **NG-ZORRO** |
| Ascending: main thread, all tasks (lower is better) | 383 ms (±10.3) | 1230 ms (±59.2) | 2950 ms (±149) | 832 ms (±20.2) | 895 ms (±65.6) | 0.31 × (0.30–0.34) **Infinite** | 0.13 × (0.12–0.14) **Infinite** | 0.46 × (0.45–0.49) **Infinite** | 0.43 × (0.39–0.48) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 423 ms (±52.2) | 484 ms (±35.8) | 2979 ms (±299) | 933 ms (±24.5) | 923 ms (±78.0) | 0.87 × (0.70–1.00) **Infinite** | 0.14 × (0.11–0.17) **Infinite** | 0.45 × (0.37–0.51) **Infinite** | 0.46 × (0.37–0.54) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 59.5 ms (±2.68) | – | 147 ms (±8.10) | 9.78 ms (±0.44) | 33.9 ms (±1.01) | – | 0.40 × (0.36–0.43) **Infinite** | 6.09 × (5.47–6.30) **TanStack** | 1.75 × (1.58–1.82) **NG-ZORRO** |

## sort-value-getter - 1,000,000 rows

Click the "code" column header (string column computed with each grid's valueGetter / accessorFn, unique-ish values) three times - the first click sorts ascending (cold), the second one descending, and the third one removes the sort. Measured from pointerdown to the end of the first frame committed with all visible rows sorted - or, for the third click, back in the order of the data (and each row consistent: its cells belong to the same data row). PrimeNG Table has no unsorted state: its headers go on reversing the order, so it only gets the first two clicks.

| Metric | Infinite median (sd) | AG Grid median (sd) | TanStack median (sd) | Infinite vs AG Grid | Infinite vs TanStack |
|---|---:|---:|---:|---:|---:|
| Ascending: click to sorted rows painted (lower is better) | 854 ms (±57.5) | 3756 ms (±245) | 1314 ms (±134) | 0.23 × (0.19–0.26) **Infinite** | 0.65 × (0.56–0.81) **Infinite** |
| Ascending: click to settled (lower is better) | 856 ms (±57.5) | 3756 ms (±245) | 1314 ms (±134) | 0.23 × (0.20–0.26) **Infinite** | 0.65 × (0.56–0.81) **Infinite** |
| Descending: click to sorted rows painted (lower is better) | 592 ms (±43.3) | 3790 ms (±253) | 1269 ms (±105) | 0.16 × (0.14–0.19) **Infinite** | 0.47 × (0.42–0.56) **Infinite** |
| Descending: click to settled (lower is better) | 592 ms (±43.3) | 3790 ms (±253) | 1269 ms (±105) | 0.16 × (0.14–0.19) **Infinite** | 0.47 × (0.42–0.56) **Infinite** |
| Unsort: click to unsorted rows painted (lower is better) | 47.1 ms (±1.87) | 135 ms (±5.06) | 15.7 ms (±1.96) | 0.35 × (0.32–0.37) **Infinite** | 2.99 × (2.71–3.89) **TanStack** |
| Unsort: click to settled (lower is better) | 281 ms (±8.37) | 135 ms (±5.06) | 15.7 ms (±1.96) | 2.07 × (1.94–2.19) **AG Grid** | 17.8 × (16.1–23.2) **TanStack** |
| Ascending: main thread, all tasks (lower is better) | 902 ms (±62.7) | 3927 ms (±232) | 1571 ms (±173) | 0.23 × (0.19–0.25) **Infinite** | 0.57 × (0.49–0.73) **Infinite** |
| Descending: main thread, all tasks (lower is better) | 674 ms (±64.2) | 4100 ms (±305) | 1515 ms (±114) | 0.16 × (0.13–0.19) **Infinite** | 0.45 × (0.36–0.52) **Infinite** |
| Unsort: main thread, all tasks (lower is better) | 63.3 ms (±6.51) | 139 ms (±5.42) | 10.4 ms (±0.45) | 0.46 × (0.38–0.51) **Infinite** | 6.08 × (5.07–6.77) **TanStack** |

## scroll-jump - 1,000,000 rows

Programmatic jumps to 10 far-away scroll positions (like dragging the scrollbar thumb). Measured from setting scrollTop to the end of the first frame committed with the first and last visible rows showing the right content, at the right position.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jump to rows painted (median of jumps) (lower is better) | 24.5 ms (±0.92) | 33.6 ms (±0.96) | 22.8 ms (±0.60) | 16.7 ms (±1.11) | 16.3 ms (±1.57) | 0.73 × (0.70–0.78) **Infinite** | 1.07 × (1.03–1.14) **AG Grid** | 1.46 × (1.38–1.65) **TanStack** | 1.50 × (1.25–1.59) **NG-ZORRO** |
| Jump to rows painted (worst jump) (lower is better) | 34.1 ms (±2.41) | 45.0 ms (±6.64) | 42.2 ms (±6.79) | 35.3 ms (±2.22) | 21.3 ms (±1.34) | 0.76 × (0.58–0.81) **Infinite** | 0.81 × (0.59–0.84) **Infinite** | 0.97 × (0.83–1.01) ≈ | 1.60 × (1.40–1.68) **NG-ZORRO** |
| Jump to settled (median of jumps) (lower is better) | 24.5 ms (±0.92) | 33.6 ms (±0.96) | 22.8 ms (±0.60) | 16.7 ms (±1.11) | 16.3 ms (±1.57) | 0.73 × (0.70–0.78) **Infinite** | 1.07 × (1.03–1.14) **AG Grid** | 1.46 × (1.38–1.65) **TanStack** | 1.50 × (1.25–1.59) **NG-ZORRO** |
| Main thread, all tasks (all jumps) (lower is better) | 349 ms (±13.4) | 422 ms (±10.2) | 391 ms (±13.1) | 318 ms (±13.6) | 241 ms (±7.66) | 0.83 × (0.79–0.89) **Infinite** | 0.89 × (0.84–0.96) **Infinite** | 1.10 × (1.04–1.20) **TanStack** | 1.45 × (1.40–1.56) **NG-ZORRO** |

## scroll-vertical - 1,000,000 rows

Wheel-scroll down 24000px at 8000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 63.6 % (±10.7) | 59.9 % (±0.23) | 56.0 % (±0.15) | 100 % (±22.9) | 53.0 % (±1.35) | 1.06 × (1.05–1.43) **Infinite** | 1.13 × (1.12–1.53) **Infinite** | 0.64 × (0.63–1.36) ≈ | 1.20 × (1.18–1.61) **Infinite** |
| Frames presented without main-thread update (lower is better) | 36.4 % (±10.8) | 40.1 % (±0.23) | 43.7 % (±0.15) | 0.00 % (±22.7) | 47.0 % (±1.35) | 0.91 × (0.35–0.92) **Infinite** | 0.83 × (0.32–0.84) **Infinite** | +36.4 (-21.1 to +36.6) ≈ | 0.78 × (0.30–0.79) **Infinite** |
| Frames dropped (lower is better) | 0.56 % (±0.25) | 0.00 % (±0.00) | 0.31 % (±0.00) | 0.00 % (±0.17) | 0.00 % (±0.00) | +0.56 (0.00 to +0.57) ≈ | 1.83 × (0.00–1.85) ≈ | +0.56 (0.00 to +0.57) ≈ | +0.56 (0.00 to +0.57) ≈ |
| Main thread frame rate (rAF) (higher is better) | 56.5 fps (±1.09) | 44.0 fps (±0.25) | 60.0 fps (±0.15) | 60.0 fps (±0.00) | 60.0 fps (±0.14) | 1.28 × (1.26–1.33) **Infinite** | 0.94 × (0.92–0.97) **AG Grid** | 0.94 × (0.92–0.97) **TanStack** | 0.94 × (0.92–0.97) **NG-ZORRO** |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.00) | 33.4 ms (±0.00) | 16.7 ms (±0.04) | 16.7 ms (±0.04) | 16.7 ms (±0.05) | 0.50 × (0.50–0.50) **Infinite** | 1.01 × (1.00–1.01) **AG Grid** | 1.01 × (1.00–1.01) **TanStack** | 1.01 × (1.00–1.01) **NG-ZORRO** |
| Worst rAF frame interval (lower is better) | 83.4 ms (±20.4) | 66.7 ms (±0.05) | 16.8 ms (±7.38) | 16.8 ms (±0.00) | 16.8 ms (±7.42) | 1.25 × (0.75–1.50) ≈ | 4.96 × (2.50–5.95) **AG Grid** | 4.96 × (2.98–5.95) **TanStack** | 4.96 × (2.50–5.95) **NG-ZORRO** |
| rAF intervals > 25ms (lower is better) | 2.86 % (±1.22) | 34.3 % (±0.47) | 0.00 % (±0.24) | 0.00 % (±0.00) | 0.00 % (±0.24) | 0.08 × (0.06–0.14) **Infinite** | +2.86 (+2.20 to +4.65) **AG Grid** | +2.86 (+2.20 to +4.65) **TanStack** | +2.86 (+2.20 to +4.65) **NG-ZORRO** |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 75.3 ms (±9.00) | 121 ms (±4.60) | 312 ms (±33.8) | 81.7 ms (±9.77) | 154 ms (±15.9) | 0.62 × (0.53–0.72) **Infinite** | 0.24 × (0.19–0.28) **Infinite** | 0.92 × (0.73–1.11) ≈ | 0.49 × (0.38–0.56) **Infinite** |
| Main thread: style recalc (lower is better) | 217 ms (±25.0) | 166 ms (±6.90) | 96.1 ms (±19.2) | 43.2 ms (±8.33) | 208 ms (±17.9) | 1.31 × (1.20–1.60) **PrimeNG** | 2.26 × (1.66–2.76) **AG Grid** | 5.01 × (3.65–6.14) **TanStack** | 1.04 × (0.93–1.28) ≈ |
| Main thread: all tasks (lower is better) | 1345 ms (±143) | 1251 ms (±65.1) | 1395 ms (±148) | 997 ms (±123) | 1266 ms (±147) | 1.08 × (0.96–1.27) ≈ | 0.96 × (0.86–1.26) ≈ | 1.35 × (1.07–1.60) **TanStack** | 1.06 × (0.90–1.26) ≈ |

## scroll-horizontal - 1,000,000 rows

Wheel-scroll right/left over all columns, 4 sweeps at 4000px/s (Input.synthesizeScrollGesture - real input pipeline, same gesture for every grid). Frame outcomes come from Chrome's compositor (PipelineReporter): "partial" = frame shown without the main thread's update, "dropped" = no new frame. rAF frame intervals and Long Animation Frames come from the page.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frames fully presented (higher is better) | 89.6 % (±3.62) | 96.7 % (±0.01) | 100 % (±6.59) | 100 % (±0.00) | 83.6 % (±7.86) | 0.93 × (0.91–0.98) **PrimeNG** | 0.90 × (0.88–1.05) ≈ | 0.90 × (0.88–0.95) **TanStack** | 1.07 × (0.90–1.16) ≈ |
| Frames presented without main-thread update (lower is better) | 10.4 % (±3.62) | 3.28 % (±0.01) | 0.00 % (±6.24) | 0.00 % (±0.00) | 16.4 % (±7.86) | 3.18 × (1.48–3.65) **PrimeNG** | +10.4 (-3.54 to +12.0) ≈ | +10.4 (+4.86 to +12.0) **TanStack** | -6.02 (-13.5 to +10.4) ≈ |
| Frames dropped (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.35) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (-0.78 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread frame rate (rAF) (higher is better) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 60.0 fps (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| p95 rAF frame interval (lower is better) | 16.8 ms (±0.05) | 16.8 ms (±0.05) | 16.7 ms (±0.00) | 16.8 ms (±0.05) | 16.7 ms (±0.04) | 1.00 × (0.99–1.01) ≈ | 1.01 × (1.00–1.01) ≈ | 1.00 × (0.99–1.01) ≈ | 1.01 × (1.00–1.01) ≈ |
| Worst rAF frame interval (lower is better) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 16.8 ms (±0.00) | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ | 1.00 × (1.00–1.00) ≈ |
| rAF intervals > 25ms (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Long animation frames: total blocking (lower is better) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Main thread: layout (lower is better) | 11.0 ms (±0.45) | 0.00 ms (±0.00) | 65.3 ms (±6.21) | 50.8 ms (±3.60) | 0.00 ms (±0.00) | +11.0 (+10.2 to +11.4) **PrimeNG** | 0.17 × (0.15–0.20) **Infinite** | 0.22 × (0.20–0.25) **Infinite** | +11.0 (+10.2 to +11.4) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 24.2 ms (±1.31) | 0.00 ms (±0.00) | 31.8 ms (±1.84) | 16.1 ms (±1.09) | 3.75 ms (±0.64) | +24.2 (+22.9 to +26.4) **PrimeNG** | 0.76 × (0.71–0.84) **Infinite** | 1.50 × (1.40–1.72) **TanStack** | 6.45 × (5.51–8.97) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 289 ms (±18.3) | 194 ms (±17.1) | 438 ms (±40.8) | 399 ms (±23.9) | 171 ms (±20.7) | 1.49 × (1.28–1.65) **PrimeNG** | 0.66 × (0.62–0.81) **Infinite** | 0.73 × (0.68–0.82) **Infinite** | 1.69 × (1.54–2.18) **NG-ZORRO** |

## correctness-vertical - 1,000,000 rows

Same kind of vertical wheel gesture, faster (20000px/s). After every painted frame, samples points across the body and checks the cell there is the one that should be there for the current scroll position: "blank" = no cell, "wrong" = a cell for another row/column (stale content, or position lagging behind the scroll). This is the main thread's view of the frame; it reads layout, so it is never combined with the timing passes.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Blank samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 2.40 % (±0.98) | 3.08 % (±0.31) | 13.7 % (±0.89) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Wrong/stale samples (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 % (±0.00) | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ | 0.00 (0.00 to 0.00) ≈ |
| Frames with any blank/wrong sample (lower is better) | 0.00 % (±0.00) | 0.00 % (±0.00) | 12.0 % (±4.91) | 15.4 % (±1.54) | 89.7 % (±1.34) | 0.00 (0.00 to 0.00) ≈ | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: correct samples (higher is better) | 100 % (±0.00) | 100 % (±0.00) | 80.0 % (±0.00) | 80.0 % (±0.00) | 36.8 % (±26.9) | 1.00 × (1.00–1.00) ≈ | 1.25 × (1.25–1.25) **Infinite** | 1.25 × (1.25–1.25) **Infinite** | +63.2 (+24.2 to +100) **Infinite** |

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
| Captured frames with blank rows (lower is better) | 0.00 % (±0.00) | 82.7 % (±4.20) | 9.23 % (±1.52) | 10.3 % (±1.77) | 97.3 % (±1.23) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Blank body area (avg over frames) (lower is better) | 0.00 % (±0.00) | 54.9 % (±6.29) | 4.64 % (±1.13) | 3.27 % (±0.54) | 58.9 % (±2.07) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Worst frame: blank rows (lower is better) | 0.00 rows (±0.00) | 18.0 rows (±0.00) | 18.0 rows (±2.68) | 12.0 rows (±4.15) | 18.0 rows (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** | 0.00 × (0.00–0.00) **Infinite** |
| Captured frames (higher is better) | 73.0 (±1.14) | 75.0 (±0.71) | 65.0 (±1.10) | 65.0 (±2.77) | 74.0 (±0.55) | 0.97 × (0.95–0.99) **PrimeNG** | 1.12 × (1.09–1.16) **Infinite** | 1.12 × (1.04–1.18) **Infinite** | 0.99 × (0.96–1.00) ≈ |

## updates-low - 1,000,000 rows

Live updates, low frequency. The grid shows the rows in the order of the data. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 51.4 ms (±2.65) | 19.0 ms (±0.46) | 69.0 ms (±0.74) | 183 ms (±3.28) | 24.5 ms (±0.43) | 2.70 × (2.54–2.93) **PrimeNG** | 0.74 × (0.71–0.80) **Infinite** | 0.28 × (0.26–0.30) **Infinite** | 2.10 × (1.98–2.26) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 56.6 ms (±2.15) | 25.6 ms (±0.60) | 83.9 ms (±4.01) | 287 ms (±11.8) | 27.5 ms (±1.43) | 2.21 × (2.17–2.37) **PrimeNG** | 0.67 × (0.62–0.73) **Infinite** | 0.20 × (0.19–0.21) **Infinite** | 2.06 × (1.91–2.23) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 51.4 ms (±2.65) | 19.0 ms (±0.46) | 69.0 ms (±0.74) | 183 ms (±3.28) | 24.5 ms (±0.43) | 2.70 × (2.54–2.93) **PrimeNG** | 0.74 × (0.71–0.80) **Infinite** | 0.28 × (0.26–0.30) **Infinite** | 2.10 × (1.98–2.26) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 2.39 ms (±0.16) | 18.1 ms (±0.56) | 2.93 ms (±0.37) | 4.01 ms (±0.26) | 7.92 ms (±0.42) | 0.13 × (0.12–0.14) **Infinite** | 0.82 × (0.67–0.92) **Infinite** | 0.60 × (0.52–0.62) **Infinite** | 0.30 × (0.28–0.32) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.14 ms (±0.01) | 8.75 ms (±0.17) | 1.48 ms (±0.16) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.02 × (0.01–0.02) **Infinite** | 0.09 × (0.08–0.11) **Infinite** | +0.14 (+0.13 to +0.16) **TanStack** | +0.14 (+0.13 to +0.16) **NG-ZORRO** |
| Main thread: all tasks (all updates) (lower is better) | 362 ms (±6.00) | 166 ms (±5.09) | 483 ms (±8.85) | 1028 ms (±15.0) | 278 ms (±44.9) | 2.19 × (2.08–2.25) **PrimeNG** | 0.75 × (0.73–0.78) **Infinite** | 0.35 × (0.34–0.36) **Infinite** | 1.30 × (1.25–1.82) **NG-ZORRO** |

## updates-low-sorted - 1,000,000 rows

Live updates, low frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 236 ms (±22.8) | 1479 ms (±194) | 3705 ms (±483) | 955 ms (±125) | 1227 ms (±131) | 0.16 × (0.13–0.19) **Infinite** | 0.06 × (0.06–0.08) **Infinite** | 0.25 × (0.20–0.30) **Infinite** | 0.19 × (0.17–0.23) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 350 ms (±51.2) | 1545 ms (±220) | 3761 ms (±448) | 1246 ms (±160) | 1252 ms (±159) | 0.23 × (0.19–0.30) **Infinite** | 0.09 × (0.08–0.12) **Infinite** | 0.28 × (0.23–0.37) **Infinite** | 0.28 × (0.24–0.37) **Infinite** |
| Update to settled (median of updates) (lower is better) | 236 ms (±22.8) | 1479 ms (±194) | 3705 ms (±483) | 955 ms (±125) | 1227 ms (±131) | 0.16 × (0.13–0.19) **Infinite** | 0.06 × (0.06–0.08) **Infinite** | 0.25 × (0.20–0.30) **Infinite** | 0.19 × (0.17–0.23) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 10.0 ms (±0.62) | 22.3 ms (±1.78) | 14.4 ms (±2.93) | 11.1 ms (±1.40) | 14.2 ms (±2.86) | 0.45 × (0.41–0.52) **Infinite** | 0.70 × (0.49–0.78) **Infinite** | 0.90 × (0.72–1.01) ≈ | 0.71 × (0.51–0.85) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.18 ms (±0.01) | 17.6 ms (±1.90) | 0.15 ms (±0.00) | 0.00 ms (±0.00) | 7.23 ms (±0.47) | 0.01 × (0.01–0.01) **Infinite** | 1.18 × (1.11–1.31) **AG Grid** | +0.18 (+0.17 to +0.20) **TanStack** | 0.02 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 1291 ms (±131) | 7652 ms (±1001) | 18664 ms (±2216) | 5077 ms (±608) | 6304 ms (±772) | 0.17 × (0.14–0.21) **Infinite** | 0.07 × (0.06–0.09) **Infinite** | 0.25 × (0.21–0.31) **Infinite** | 0.20 × (0.17–0.26) **Infinite** |

## updates-low-filtered - 1,000,000 rows

Live updates, low frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 132 ms (±17.8) | 63.0 ms (±1.50) | 247 ms (±7.46) | 299 ms (±9.76) | 46.0 ms (±1.25) | 2.10 × (2.02–2.72) **PrimeNG** | 0.53 × (0.52–0.69) **Infinite** | 0.44 × (0.42–0.57) **Infinite** | 2.87 × (2.72–3.73) **NG-ZORRO** |
| Update to rows painted (worst update) (lower is better) | 169 ms (±3.72) | 96.2 ms (±3.10) | 272 ms (±9.96) | 444 ms (±7.14) | 51.4 ms (±17.0) | 1.76 × (1.65–1.84) **PrimeNG** | 0.62 × (0.60–0.66) **Infinite** | 0.38 × (0.37–0.40) **Infinite** | 3.29 × (1.90–3.47) **NG-ZORRO** |
| Update to settled (median of updates) (lower is better) | 146 ms (±12.1) | 71.8 ms (±2.22) | 247 ms (±7.46) | 299 ms (±9.76) | 46.0 ms (±1.25) | 2.04 × (1.93–2.39) **PrimeNG** | 0.59 × (0.57–0.69) **Infinite** | 0.49 × (0.46–0.57) **Infinite** | 3.18 × (3.01–3.73) **NG-ZORRO** |
| Main thread: layout (all updates) (lower is better) | 5.01 ms (±0.49) | 28.3 ms (±0.48) | 4.83 ms (±0.26) | 6.45 ms (±0.39) | 9.26 ms (±1.23) | 0.18 × (0.17–0.21) **Infinite** | 1.04 × (0.95–1.24) ≈ | 0.78 × (0.73–0.93) **Infinite** | 0.54 × (0.47–0.68) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.49 ms (±0.04) | 17.9 ms (±1.28) | 3.46 ms (±0.14) | 0.87 ms (±0.04) | 0.59 ms (±0.03) | 0.03 × (0.02–0.03) **Infinite** | 0.14 × (0.13–0.16) **Infinite** | 0.56 × (0.51–0.64) **Infinite** | 0.83 × (0.76–0.97) **Infinite** |
| Main thread: all tasks (all updates) (lower is better) | 785 ms (±36.4) | 446 ms (±11.0) | 1360 ms (±20.4) | 1633 ms (±23.6) | 419 ms (±23.0) | 1.76 × (1.68–1.93) **PrimeNG** | 0.58 × (0.56–0.63) **Infinite** | 0.48 × (0.47–0.53) **Infinite** | 1.87 × (1.72–2.05) **NG-ZORRO** |

## updates-low-grouped - 1,000,000 rows

Live updates, low frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. 5 updates of 1,000 random rows each, one at a time: each update is sent 500 ms after the previous one is painted. An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. Measured from sending the update to the end of the first frame committed with the viewport showing it (the right rows, with the new values, in the right order).

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Update to rows painted (median of updates) (lower is better) | 541 ms (±11.0) | 774 ms (±23.6) | 0.70 × (0.65–0.71) **Infinite** |
| Update to rows painted (worst update) (lower is better) | 685 ms (±28.8) | 995 ms (±49.1) | 0.69 × (0.67–0.77) **Infinite** |
| Update to settled (median of updates) (lower is better) | 541 ms (±11.0) | 774 ms (±23.6) | 0.70 × (0.65–0.71) **Infinite** |
| Main thread: layout (all updates) (lower is better) | 1.48 ms (±0.06) | 2.43 ms (±0.16) | 0.61 × (0.56–0.67) **Infinite** |
| Main thread: style recalc (all updates) (lower is better) | 0.28 ms (±0.05) | 0.00 ms (±0.00) | +0.28 (+0.19 to +0.31) **TanStack** |
| Main thread: all tasks (all updates) (lower is better) | 2852 ms (±56.8) | 4046 ms (±131) | 0.70 × (0.66–0.72) **Infinite** |

## updates-high - 1,000,000 rows

Live updates, high frequency. The grid shows the rows in the order of the data. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 81.3 ms (±7.58) | 24.1 ms (±6.82) | 124 ms (±29.9) | 215 ms (±24.2) | 37.2 ms (±5.38) | 3.38 × (2.07–3.62) **PrimeNG** | 0.65 × (0.47–0.89) **Infinite** | 0.38 × (0.32–0.47) **Infinite** | 2.18 × (1.80–2.63) **NG-ZORRO** |
| Update delay, p95 (lower is better) | 42.8 ms (±2.04) | 20.2 ms (±1.25) | 63.7 ms (±0.64) | 254 ms (±4.22) | 59.4 ms (±9.11) | 2.12 × (1.88–2.31) **PrimeNG** | 0.67 × (0.65–0.73) **Infinite** | 0.17 × (0.16–0.18) **Infinite** | 0.72 × (0.69–1.08) ≈ |
| Frames committed per second (higher is better) | 22.6 fps (±0.39) | 49.5 fps (±1.15) | 14.9 fps (±0.17) | 5.01 fps (±0.14) | 40.6 fps (±0.81) | 0.46 × (0.44–0.47) **PrimeNG** | 1.52 × (1.47–1.54) **Infinite** | 4.51 × (4.22–4.58) **Infinite** | 0.56 × (0.54–0.57) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 51.0 ms (±6.53) | 31.9 ms (±1.61) | 79.7 ms (±7.74) | 325 ms (±7.27) | 40.4 ms (±4.09) | 1.60 × (1.54–2.03) **PrimeNG** | 0.64 × (0.57–0.81) **Infinite** | 0.16 × (0.15–0.20) **Infinite** | 1.26 × (1.20–1.75) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 71.5 ms (±2.32) | 49.4 ms (±1.27) | 149 ms (±14.8) | 354 ms (±8.54) | 149 ms (±6.08) | 1.45 × (1.37–1.52) **PrimeNG** | 0.48 × (0.40–0.51) **Infinite** | 0.20 × (0.19–0.21) **Infinite** | 0.48 × (0.45–0.50) **Infinite** |
| Long tasks: total blocking time (lower is better) | 0.00 ms (±6.69) | 0.00 ms (±0.00) | 995 ms (±39.2) | 3025 ms (±45.7) | 139 ms (±32.2) | 0.00 (0.00 to +15.3) ≈ | 0.00 × (0.00–0.02) **Infinite** | 0.00 × (0.00–0.01) **Infinite** | 0.00 × (0.00–0.11) **Infinite** |
| Main thread: layout (lower is better) | 43.6 ms (±3.06) | 602 ms (±8.55) | 35.2 ms (±0.70) | 17.1 ms (±12.0) | 246 ms (±6.56) | 0.07 × (0.07–0.08) **Infinite** | 1.24 × (1.19–1.43) **AG Grid** | 2.54 × (0.99–2.95) ≈ | 0.18 × (0.17–0.21) **Infinite** |
| Main thread: style recalc (lower is better) | 0.21 ms (±0.02) | 308 ms (±7.89) | 17.3 ms (±0.16) | 0.00 ms (±0.00) | 0.00 ms (±0.00) | 0.00 × (0.00–0.00) **Infinite** | 0.01 × (0.01–0.01) **Infinite** | +0.21 (+0.20 to +0.24) **TanStack** | +0.21 (+0.20 to +0.24) **NG-ZORRO** |
| Main thread: all tasks (lower is better) | 4061 ms (±7.63) | 3926 ms (±33.0) | 4103 ms (±31.0) | 4197 ms (±18.5) | 4016 ms (±5.81) | 1.03 × (1.02–1.05) **PrimeNG** | 0.99 × (0.98–1.00) **Infinite** | 0.97 × (0.96–0.97) **Infinite** | 1.01 × (1.01–1.01) **NG-ZORRO** |

## updates-high-sorted - 1,000,000 rows

Live updates, high frequency. The grid shows sorted by salary, highest first - the updates change the salaries, so rows move. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 495 ms (±106) | 2627 ms (±439) | 4868 ms (±1647) | 1517 ms (±399) | 2128 ms (±336) | 0.19 × (0.11–0.23) **Infinite** | 0.10 × (0.05–0.12) **Infinite** | 0.33 × (0.18–0.42) **Infinite** | 0.23 × (0.14–0.32) **Infinite** |
| Update delay, p95 (lower is better) | 278 ms (±24.0) | 1607 ms (±108) | 3786 ms (±179) | 1071 ms (±73.9) | 1325 ms (±115) | 0.17 × (0.16–0.20) **Infinite** | 0.07 × (0.07–0.09) **Infinite** | 0.26 × (0.23–0.30) **Infinite** | 0.21 × (0.19–0.24) **Infinite** |
| Frames committed per second (higher is better) | 3.35 fps (±0.27) | 0.61 fps (±0.04) | 0.12 fps (±0.03) | 0.91 fps (±0.06) | 0.73 fps (±0.07) | 5.54 × (5.15–6.75) **Infinite** | 27.2 × (18.1–32.2) **Infinite** | 3.68 × (3.46–4.56) **Infinite** | 4.61 × (4.16–5.71) **Infinite** |
| Gap between frames, p95 (lower is better) | 421 ms (±28.9) | 1725 ms (±107) | 8126 ms (±708) | 1221 ms (±85.9) | 1432 ms (±115) | 0.24 × (0.21–0.27) **Infinite** | 0.05 × (0.04–0.06) **Infinite** | 0.34 × (0.29–0.36) **Infinite** | 0.29 × (0.25–0.32) **Infinite** |
| Longest gap between frames (lower is better) | 458 ms (±48.9) | 1735 ms (±104) | 8126 ms (±626) | 1269 ms (±86.1) | 1436 ms (±109) | 0.26 × (0.22–0.30) **Infinite** | 0.06 × (0.05–0.06) **Infinite** | 0.36 × (0.30–0.41) **Infinite** | 0.32 × (0.27–0.36) **Infinite** |
| Long tasks: total blocking time (lower is better) | 3412 ms (±139) | 6307 ms (±440) | 8748 ms (±1620) | 5212 ms (±398) | 5854 ms (±315) | 0.54 × (0.47–0.58) **Infinite** | 0.39 × (0.29–0.43) **Infinite** | 0.65 × (0.57–0.70) **Infinite** | 0.58 × (0.54–0.65) **Infinite** |
| Main thread: layout (lower is better) | 30.6 ms (±9.98) | 28.3 ms (±3.59) | 11.0 ms (±2.71) | 11.5 ms (±0.27) | 15.9 ms (±0.78) | 1.08 × (0.85–1.87) ≈ | 2.78 × (2.23–4.82) **AG Grid** | 2.66 × (2.54–4.61) **TanStack** | 1.92 × (1.78–3.09) **NG-ZORRO** |
| Main thread: style recalc (lower is better) | 0.21 ms (±0.03) | 17.4 ms (±3.96) | 0.03 ms (±0.02) | 0.00 ms (±0.00) | 8.21 ms (±0.61) | 0.01 × (0.01–0.02) **Infinite** | 6.32 × (3.16–7.76) **AG Grid** | +0.21 (+0.19 to +0.26) **TanStack** | 0.03 × (0.02–0.03) **Infinite** |
| Main thread: all tasks (lower is better) | 4480 ms (±107) | 6613 ms (±438) | 8849 ms (±1587) | 5503 ms (±398) | 6113 ms (±336) | 0.68 × (0.60–0.73) **Infinite** | 0.51 × (0.38–0.55) **Infinite** | 0.81 × (0.73–0.87) **Infinite** | 0.73 × (0.69–0.81) **Infinite** |

## updates-high-filtered - 1,000,000 rows

Live updates, high frequency. The grid shows filtered to a salary of at least 115,000 (about half of the rows) - the updates change the salaries, so rows go in and out of the filter. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | PrimeNG median (sd) | AG Grid median (sd) | TanStack median (sd) | NG-ZORRO median (sd) | Infinite vs PrimeNG | Infinite vs AG Grid | Infinite vs TanStack | Infinite vs NG-ZORRO |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 173 ms (±33.4) | 114 ms (±26.7) | 374 ms (±76.7) | 382 ms (±52.5) | 124 ms (±31.5) | 1.52 × (1.23–2.61) **PrimeNG** | 0.46 × (0.38–0.71) **Infinite** | 0.45 × (0.37–0.61) **Infinite** | 1.40 × (0.97–1.88) ≈ |
| Update delay, p95 (lower is better) | 124 ms (±7.01) | 61.3 ms (±2.45) | 228 ms (±8.35) | 363 ms (±14.0) | 45.2 ms (±4.15) | 2.03 × (1.86–2.17) **PrimeNG** | 0.55 × (0.50–0.60) **Infinite** | 0.34 × (0.31–0.37) **Infinite** | 2.75 × (2.39–3.02) **NG-ZORRO** |
| Frames committed per second (higher is better) | 8.42 fps (±0.18) | 15.6 fps (±0.30) | 3.95 fps (±0.15) | 3.21 fps (±0.10) | 22.3 fps (±0.46) | 0.54 × (0.51–0.55) **PrimeNG** | 2.13 × (2.03–2.29) **Infinite** | 2.63 × (2.50–2.80) **Infinite** | 0.38 × (0.36–0.39) **NG-ZORRO** |
| Gap between frames, p95 (lower is better) | 174 ms (±5.68) | 79.4 ms (±6.19) | 312 ms (±36.9) | 459 ms (±17.6) | 52.0 ms (±4.10) | 2.19 × (2.05–2.52) **PrimeNG** | 0.56 × (0.44–0.58) **Infinite** | 0.38 × (0.35–0.40) **Infinite** | 3.35 × (3.01–3.66) **NG-ZORRO** |
| Longest gap between frames (lower is better) | 251 ms (±12.6) | 109 ms (±3.63) | 563 ms (±30.5) | 531 ms (±19.3) | 207 ms (±32.3) | 2.31 × (2.12–2.49) **PrimeNG** | 0.45 × (0.41–0.49) **Infinite** | 0.47 × (0.43–0.50) **Infinite** | 1.22 × (1.05–1.55) **NG-ZORRO** |
| Long tasks: total blocking time (lower is better) | 1901 ms (±35.0) | 169 ms (±38.7) | 3452 ms (±73.6) | 3601 ms (±54.8) | 193 ms (±33.0) | 11.3 × (8.80–17.0) **PrimeNG** | 0.55 × (0.54–0.58) **Infinite** | 0.53 × (0.52–0.55) **Infinite** | 9.87 × (8.93–13.7) **NG-ZORRO** |
| Main thread: layout (lower is better) | 25.9 ms (±0.72) | 269 ms (±8.85) | 14.7 ms (±0.56) | 13.1 ms (±0.16) | 140 ms (±8.74) | 0.10 × (0.09–0.10) **Infinite** | 1.76 × (1.65–1.86) **AG Grid** | 1.98 × (1.96–2.10) **TanStack** | 0.19 × (0.17–0.20) **Infinite** |
| Main thread: style recalc (lower is better) | 1.73 ms (±0.15) | 142 ms (±3.09) | 6.99 ms (±0.19) | 1.99 ms (±0.16) | 2.62 ms (±0.14) | 0.01 × (0.01–0.01) **Infinite** | 0.25 × (0.23–0.28) **Infinite** | 0.87 × (0.78–0.99) **Infinite** | 0.66 × (0.61–0.75) **Infinite** |
| Main thread: all tasks (lower is better) | 4155 ms (±32.5) | 4100 ms (±26.6) | 4355 ms (±76.5) | 4362 ms (±52.5) | 4110 ms (±31.4) | 1.01 × (1.01–1.03) **PrimeNG** | 0.95 × (0.94–0.98) **Infinite** | 0.95 × (0.94–0.97) **Infinite** | 1.01 × (1.00–1.03) ≈ |

## updates-high-grouped - 1,000,000 rows

Live updates, high frequency. The grid shows grouped by department (10 collapsed groups), with the sum of the salaries of each group - the updates change the salaries, so the sums change. A feed of 50 updates a second, of 100 random rows each, for 4 s (200 updates). An update changes salary, bonus, hours, score (by up to ±1%) in new copies of the rows: random rows, plus all the rows in the viewport, so that every update changes what is on screen. Every grid gets the same updates, through the API it documents for changing rows. The page hands the grid the updates once per animation frame: all the ones that arrived since the previous frame, as one update - so a grid that keeps the main thread busy gets them later, and more at once. "Lag at the end" = from the arrival of the last update to the end of the first frame committed with the viewport showing it. "Update delay" = from the arrival of an update to the frame that hands it to the grid. Frames, gaps and blocking time come from the trace, from the first update until the last one is painted: the frames the main thread committed, and the part over 50 ms of every task.

| Metric | Infinite median (sd) | TanStack median (sd) | Infinite vs TanStack |
|---|---:|---:|---:|
| Lag at the end: last update to painted (lower is better) | 1258 ms (±157) | 872 ms (±63.3) | 1.44 × (1.09–1.59) **TanStack** |
| Update delay, p95 (lower is better) | 540 ms (±10.7) | 778 ms (±28.2) | 0.69 × (0.65–0.72) **Infinite** |
| Frames committed per second (higher is better) | 1.70 fps (±0.04) | 1.24 fps (±0.02) | 1.38 × (1.31–1.41) **Infinite** |
| Gap between frames, p95 (lower is better) | 746 ms (±19.5) | 917 ms (±36.2) | 0.81 × (0.76–0.86) **Infinite** |
| Longest gap between frames (lower is better) | 811 ms (±34.0) | 950 ms (±44.2) | 0.85 × (0.79–0.91) **Infinite** |
| Long tasks: total blocking time (lower is better) | 4681 ms (±134) | 4532 ms (±63.0) | 1.03 × (0.98–1.06) ≈ |
| Main thread: layout (lower is better) | 2.28 ms (±0.08) | 2.59 ms (±0.07) | 0.88 × (0.84–0.94) **Infinite** |
| Main thread: style recalc (lower is better) | 0.25 ms (±0.01) | 0.00 ms (±0.00) | +0.25 (+0.24 to +0.26) **TanStack** |
| Main thread: all tasks (lower is better) | 5250 ms (±157) | 4853 ms (±63.5) | 1.08 × (1.02–1.10) **TanStack** |
