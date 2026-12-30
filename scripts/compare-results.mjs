/**
 * Compares two benchmark `results.json` files (candidate vs baseline) and
 * outputs a Markdown diff report for Infinite Table.
 *
 * Automatically adapts to two workflows:
 *   1. Cross-run comparison (e.g. candidate ref run vs `results/latest/results.json`),
 *      showing raw medians/deltas plus runner-normalized ratios (`Inf/AG`, `Inf/TS`)
 *      to cancel out differences in GitHub Actions CPU models.
 *   2. Same-runner Infinite-only A/B comparison (e.g. `baseline_ref` vs `infinite_ref`
 *      with `BENCH_GRIDS=infinite`), showing medians, standard deviations, and
 *      95% bootstrap confidence intervals directly between the two Infinite runs.
 *
 * Env vars / CLI:
 *   node scripts/compare-results.mjs [candidate.json] [baseline.json] [--out file.md] [--title "..."]
 *   BENCH_COMPARE_CANDIDATE   default: benchmark-results/${BENCH_RUN_ID || 'ci'}/results.json
 *   BENCH_COMPARE_BASELINE    default: results/latest/results.json
 *   BENCH_COMPARE_OUT         optional output Markdown file path
 *   BENCH_COMPARE_TITLE       optional report heading
 */
import fs from 'node:fs';
import path from 'node:path';

const GRID_SHORT_LABELS = {
  'ag-grid': 'AG',
  tanstack: 'TS',
  mui: 'MUI',
  primevue: 'PV',
  'element-plus': 'EP',
  primeng: 'PN',
  'ng-zorro': 'NZ',
};

const PREFERRED_ANCHORS = ['ag-grid', 'tanstack'];

function parseArgs(argv) {
  const runId = process.env.BENCH_RUN_ID || 'ci';
  const opts = {
    candidate:
      process.env.BENCH_COMPARE_CANDIDATE ||
      `benchmark-results/${runId}/results.json`,
    baseline: process.env.BENCH_COMPARE_BASELINE || 'results/latest/results.json',
    out: process.env.BENCH_COMPARE_OUT || '',
    title: process.env.BENCH_COMPARE_TITLE || '',
    quiet: false,
  };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--title' && argv[i + 1]) {
      opts.title = argv[++i];
    } else if (arg === '--quiet' || arg === '-q') {
      opts.quiet = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        `Usage: node scripts/compare-results.mjs [candidate.json] [baseline.json] [--out file.md] [--title "..."]`,
      );
      process.exit(0);
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (positional[0]) opts.candidate = positional[0];
  if (positional[1]) opts.baseline = positional[1];
  return opts;
}

function median(values) {
  const s = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return NaN;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function sd(values) {
  const v = values.filter(Number.isFinite);
  if (v.length < 2) return 0;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const variance =
    v.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (v.length - 1);
  return Math.sqrt(variance);
}

function percentile(values, p) {
  const s = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return NaN;
  const idx = (p / 100) * (s.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return lo === hi ? s[lo] : s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

function bootstrapRatioCI(a, b, iterations = 2000) {
  const A = a.filter(Number.isFinite);
  const B = b.filter(Number.isFinite);
  if (A.length < 2 || B.length < 2) return [NaN, NaN];
  let seed = 1234567;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const resample = (v) => v.map(() => v[Math.floor(random() * v.length)]);
  const ratios = [];
  for (let i = 0; i < iterations; i++) {
    const ma = median(resample(A));
    const mb = median(resample(B));
    if (ma !== 0) ratios.push(mb / ma);
  }
  return [percentile(ratios, 2.5), percentile(ratios, 97.5)];
}

function bootstrapDiffCI(a, b, iterations = 2000) {
  const A = a.filter(Number.isFinite);
  const B = b.filter(Number.isFinite);
  if (A.length < 2 || B.length < 2) return [NaN, NaN];
  let seed = 7654321;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const resample = (v) => v.map(() => v[Math.floor(random() * v.length)]);
  const diffs = [];
  for (let i = 0; i < iterations; i++) {
    diffs.push(median(resample(B)) - median(resample(A)));
  }
  return [percentile(diffs, 2.5), percentile(diffs, 97.5)];
}

function fmt(n, unit = '') {
  if (!Number.isFinite(n)) return '–';
  const abs = Math.abs(n);
  const s =
    abs >= 100
      ? Math.round(n).toString()
      : abs >= 10
        ? n.toFixed(1)
        : n.toFixed(2);
  return unit ? `${s} ${unit}` : s;
}

function fmtDiff(n) {
  if (!Number.isFinite(n)) return '–';
  const sign = n > 0 ? '+' : '';
  return `${sign}${fmt(n)}`;
}

function fmtPct(deltaRatio) {
  if (!Number.isFinite(deltaRatio)) return '–';
  const pct = deltaRatio * 100;
  if (Math.abs(pct) < 0.05) return '0.0%';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

function extractValues(scenarioData, grid, key) {
  const list = scenarioData?.samples?.[grid];
  if (!Array.isArray(list)) return [];
  return list.map((s) => s?.[key]).filter(Number.isFinite);
}

function compareSamples(metric, baseVals, candVals) {
  const baseMed = median(baseVals);
  const candMed = median(candVals);
  if (!Number.isFinite(baseMed) || !Number.isFinite(candMed)) return null;

  const hasZero = baseVals.some((v) => v === 0) || baseMed === 0;
  if (!hasZero) {
    const ratio = candMed / baseMed;
    const ci = bootstrapRatioCI(baseVals, candVals);
    let winner = null;
    if (Number.isFinite(ci[0]) && Number.isFinite(ci[1])) {
      if (ci[1] < 1) {
        winner = metric.better === 'lower' ? 'candidate' : 'baseline';
      } else if (ci[0] > 1) {
        winner = metric.better === 'lower' ? 'baseline' : 'candidate';
      }
    }
    return { useRatio: true, ratio, diff: candMed - baseMed, ci, winner };
  }

  const diff = candMed - baseMed;
  const ci = bootstrapDiffCI(baseVals, candVals);
  let winner = null;
  if (Number.isFinite(ci[0]) && Number.isFinite(ci[1])) {
    if (ci[1] < 0) {
      winner = metric.better === 'lower' ? 'candidate' : 'baseline';
    } else if (ci[0] > 0) {
      winner = metric.better === 'lower' ? 'baseline' : 'candidate';
    }
  }
  return { useRatio: false, ratio: NaN, diff, ci, winner };
}

function formatComparison(c) {
  if (!c) return '–';
  const main = c.useRatio
    ? `${c.ratio.toFixed(2)}× (${fmtPct(c.ratio - 1)})`
    : fmtDiff(c.diff);
  const ci =
    Number.isFinite(c.ci[0]) && Number.isFinite(c.ci[1])
      ? c.useRatio
        ? ` [${c.ci[0].toFixed(2)}–${c.ci[1].toFixed(2)}]`
        : ` [${fmtDiff(c.ci[0])} to ${fmtDiff(c.ci[1])}]`
      : '';
  const verdict =
    c.winner === 'candidate'
      ? ' **Candidate**'
      : c.winner === 'baseline'
        ? ' **Baseline**'
        : ' ≈';
  return `${main}${ci}${verdict}`;
}

function isImprovement(better, delta) {
  if (!Number.isFinite(delta) || delta === 0) return null;
  return better === 'lower' ? delta < 0 : delta > 0;
}

function sharedAnchors(baseScenario, candScenario) {
  if (!baseScenario || !candScenario) return [];
  const baseGrids = new Set(
    Object.keys(baseScenario.samples || {}).filter(
      (g) => g !== 'infinite' && baseScenario.samples[g]?.length,
    ),
  );
  const candGrids = new Set(
    Object.keys(candScenario.samples || {}).filter(
      (g) => g !== 'infinite' && candScenario.samples[g]?.length,
    ),
  );
  const shared = [...candGrids].filter((g) => baseGrids.has(g));
  const preferred = PREFERRED_ANCHORS.filter((g) => shared.includes(g));
  if (preferred.length) return preferred;
  return shared.slice(0, 2);
}

const opts = parseArgs(process.argv.slice(2));
const candPath = path.resolve(opts.candidate);
const basePath = path.resolve(opts.baseline);

if (!fs.existsSync(candPath)) {
  console.error(`Candidate results not found: ${candPath}`);
  process.exit(1);
}
if (!fs.existsSync(basePath)) {
  console.error(`Baseline results not found: ${basePath}`);
  process.exit(1);
}

const cand = JSON.parse(fs.readFileSync(candPath, 'utf8'));
const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));

const baseVer = base.environment?.versions?.infinite || 'baseline';
const candVer = cand.environment?.versions?.infinite || 'candidate';
const sameCpu =
  Boolean(base.environment?.cpu) &&
  base.environment?.cpu === cand.environment?.cpu;

const sizeKeys = Object.keys(cand.sizes || {});

// Determine whether this is an Infinite-only A/B comparison (no shared competitors across scenarios)
let anySharedCompetitors = false;
for (const size of sizeKeys) {
  const candResults = cand.sizes[size]?.results || {};
  const baseResults = base.sizes?.[size]?.results || {};
  for (const scId of Object.keys(candResults)) {
    if (sharedAnchors(baseResults[scId], candResults[scId]).length > 0) {
      anySharedCompetitors = true;
      break;
    }
  }
}

const out = [];
out.push(
  `# ${opts.title || `Infinite Table comparison: \`${baseVer}\` → \`${candVer}\``}`,
);
out.push('');
out.push(
  `- **Baseline**: Infinite Table \`${baseVer}\` · ${base.environment?.cpu || 'unknown CPU'} · ${base.environment?.runs ?? '?'} runs · ${base.environment?.date || ''}`,
);
out.push(
  `- **Candidate**: Infinite Table \`${candVer}\` · ${cand.environment?.cpu || 'unknown CPU'} · ${cand.environment?.runs ?? '?'} runs · ${cand.environment?.date || ''}`,
);
if (sameCpu) {
  out.push(
    '- **Runner match**: same CPU model — raw medians and bootstrap 95% CIs are directly comparable.',
  );
} else {
  out.push(
    '- **Runner mismatch**: different CPU models — rely on the runner-normalized `Inf/AG` and `Inf/TS` ratios alongside raw medians.',
  );
}

const highlights = [];
const sectionBlocks = [];

for (const size of sizeKeys) {
  const candSize = cand.sizes[size];
  const baseSize = base.sizes?.[size];
  const candResults = candSize?.results || {};
  const baseResults = baseSize?.results || {};
  const rowLabel = (candSize?.rowCount || 0).toLocaleString('en-US');

  const lines = [];
  lines.push('');
  lines.push(`## ${rowLabel} rows (\`${size}\`)`);

  for (const [scId, candSc] of Object.entries(candResults)) {
    const baseSc = baseResults[scId];
    const anchors = sharedAnchors(baseSc, candSc);

    lines.push('');
    lines.push(`### \`${scId}\``);
    lines.push('');

    if (!anySharedCompetitors) {
      lines.push(
        `| Metric | Baseline (\`${baseVer}\`) median (sd) | Candidate (\`${candVer}\`) median (sd) | Candidate / Baseline (95% CI) |`,
      );
      lines.push('|---|---:|---:|---:|');

      for (const metric of candSc.metrics || []) {
        const candVals = extractValues(candSc, 'infinite', metric.key);
        const baseVals = extractValues(baseSc, 'infinite', metric.key);
        const candMed = median(candVals);
        const baseMed = median(baseVals);
        const cmp = compareSamples(metric, baseVals, candVals);

        const baseCell = baseVals.length
          ? `${fmt(baseMed, metric.unit)} (±${fmt(sd(baseVals))})`
          : '–';
        const candCell = candVals.length
          ? `${fmt(candMed, metric.unit)} (±${fmt(sd(candVals))})`
          : '–';

        lines.push(
          `| ${metric.label} (${metric.better} is better) | ${baseCell} | ${candCell} | ${formatComparison(cmp)} |`,
        );

        if (cmp && cmp.winner) {
          const magnitude = cmp.useRatio
            ? Math.abs(cmp.ratio - 1)
            : Math.abs(cmp.diff);
          if (!cmp.useRatio || magnitude >= 0.03) {
            highlights.push({
              size,
              scenario: scId,
              metric: metric.label,
              base: fmt(baseMed, metric.unit),
              cand: fmt(candMed, metric.unit),
              change: formatComparison(cmp),
              sortScore: cmp.useRatio ? magnitude : 0.05,
            });
          }
        }
      }
    } else {
      const anchorHeaders = anchors.map(
        (g) => `Inf/${GRID_SHORT_LABELS[g] || g} (base → cand)`,
      );
      lines.push(
        `| Metric | Baseline (\`${baseVer}\`) | Candidate (\`${candVer}\`) | Raw Δ |${
          anchorHeaders.length ? ` ${anchorHeaders.join(' | ')} |` : ''
        }`,
      );
      lines.push(
        `|---|---:|---:|---:|${anchorHeaders.map(() => '---:|').join('')}`,
      );

      for (const metric of candSc.metrics || []) {
        const candVals = extractValues(candSc, 'infinite', metric.key);
        const baseVals = extractValues(baseSc, 'infinite', metric.key);
        const candMed = median(candVals);
        const baseMed = median(baseVals);

        const rawDeltaRatio =
          Number.isFinite(baseMed) && baseMed !== 0 && Number.isFinite(candMed)
            ? candMed / baseMed - 1
            : NaN;
        const rawCell = Number.isFinite(rawDeltaRatio)
          ? fmtPct(rawDeltaRatio)
          : Number.isFinite(baseMed) && Number.isFinite(candMed)
            ? fmtDiff(candMed - baseMed)
            : '–';

        const anchorCells = [];
        const normMoves = [];
        for (const anchor of anchors) {
          const baseOther = median(extractValues(baseSc, anchor, metric.key));
          const candOther = median(extractValues(candSc, anchor, metric.key));
          if (
            Number.isFinite(baseMed) &&
            Number.isFinite(candMed) &&
            Number.isFinite(baseOther) &&
            Number.isFinite(candOther) &&
            baseOther !== 0 &&
            candOther !== 0
          ) {
            const rBase = baseMed / baseOther;
            const rCand = candMed / candOther;
            const relChange = rBase !== 0 ? rCand / rBase - 1 : NaN;
            const improved = isImprovement(metric.better, relChange);
            const tag =
              Number.isFinite(relChange) && Math.abs(relChange) >= 0.05
                ? improved
                  ? ' **better**'
                  : ' **worse**'
                : '';
            anchorCells.push(
              `${rBase.toFixed(2)}× → ${rCand.toFixed(2)}× (${fmtPct(relChange)})${tag}`,
            );
            if (Number.isFinite(relChange)) {
              normMoves.push({
                anchor: GRID_SHORT_LABELS[anchor] || anchor,
                rBase,
                rCand,
                relChange,
                improved,
              });
            }
          } else {
            anchorCells.push('–');
          }
        }

        lines.push(
          `| ${metric.label} (${metric.better} is better) | ${fmt(baseMed, metric.unit)} | ${fmt(candMed, metric.unit)} | ${rawCell} |${
            anchorCells.length ? ` ${anchorCells.join(' | ')} |` : ''
          }`,
        );

        // Only highlight when all measured anchors agree on direction (reduces single-competitor variance noise)
        if (normMoves.length) {
          const allBetter = normMoves.every((m) => m.improved === true);
          const allWorse = normMoves.every((m) => m.improved === false);
          if (allBetter || allWorse) {
            const minAbs = Math.min(
              ...normMoves.map((m) => Math.abs(m.relChange)),
            );
            if (minAbs >= 0.08) {
              const summary = normMoves
                .map(
                  (m) =>
                    `Inf/${m.anchor} ${m.rBase.toFixed(2)}×→${m.rCand.toFixed(2)}× (${fmtPct(m.relChange)})`,
                )
                .join(', ');
              highlights.push({
                size,
                scenario: scId,
                metric: metric.label,
                base: fmt(baseMed, metric.unit),
                cand: fmt(candMed, metric.unit),
                change: `${summary}${allBetter ? ' **better**' : ' **worse**'}`,
                sortScore: minAbs,
              });
            }
          }
        }
      }
    }
  }

  sectionBlocks.push(lines.join('\n'));
}

if (highlights.length) {
  highlights.sort((a, b) => b.sortScore - a.sortScore);
  const top = highlights.slice(0, 15);
  out.push('');
  out.push('## Highlights');
  out.push('');
  out.push(
    `| Scenario | Metric | Baseline | Candidate | Change |`,
  );
  out.push('|---|---|---:|---:|---:|');
  for (const h of top) {
    out.push(
      `| \`${h.scenario}\` (${h.size}) | ${h.metric} | ${h.base} | ${h.cand} | ${h.change} |`,
    );
  }
}

out.push(...sectionBlocks);

const markdown = out.join('\n') + '\n';
if (opts.out) {
  const outPath = path.resolve(opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, markdown);
}
if (!opts.quiet) {
  process.stdout.write(markdown);
}
