/**
 * Builds and installs an unreleased `@infinite-table/infinite-{react,vue,angular}`
 * package into this benchmark repo without modifying `package.json` or
 * `package-lock.json`.
 *
 * Driven by environment variables (or equivalent CLI flags) so refs are never
 * hardcoded:
 *
 *   INFINITE_REF            git branch, tag, or commit SHA in INFINITE_REPO,
 *                           or `npm:<version>` (e.g. `npm:12.2.0`, `npm:latest`)
 *   INFINITE_LOCAL_DIR      path to an existing local checkout/worktree of
 *                           infinite-react (skips cloning; leaves it clean)
 *   INFINITE_REPO           git clone URL (default: https://github.com/infinite-table/infinite-react.git)
 *   INFINITE_SKIP_BUILD     `1` to pack the existing dist output in INFINITE_LOCAL_DIR
 *   INFINITE_SKIP_INSTALL   `1` to skip `pnpm install` in INFINITE_LOCAL_DIR
 *   INFINITE_FRESH_INSTALL  `1` to force `pnpm install` even if node_modules exists
 *   INFINITE_PACKAGE_LABEL  optional version suffix override (default: `ref.<short-sha>`)
 *
 * Usage:
 *   INFINITE_REF=perf/my-branch node scripts/use-infinite-ref.mjs
 *   INFINITE_LOCAL_DIR=../infinite-react node scripts/use-infinite-ref.mjs
 *   node scripts/use-infinite-ref.mjs --ref npm:12.2.0
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_REPO = 'https://github.com/infinite-table/infinite-react.git';

const TARGETS = {
  '@infinite-table/infinite-react': {
    buildScript: 'build:react',
    distDir: 'source/dist',
  },
  '@infinite-table/infinite-vue': {
    buildScript: 'build:vue',
    distDir: 'source/dist-vue',
  },
  '@infinite-table/infinite-angular': {
    buildScript: 'build:angular',
    distDir: 'source/dist-angular',
  },
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const benchRoot = path.resolve(__dirname, '..');

function detectTarget() {
  const pkgPath = path.join(benchRoot, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const [pkgName, config] of Object.entries(TARGETS)) {
    if (pkgName in deps) {
      return { pkgName, ...config };
    }
  }
  throw new Error(
    `Could not find an @infinite-table/infinite-* dependency in ${pkgPath}`,
  );
}

function parseArgs(argv) {
  const opts = {
    ref: (process.env.INFINITE_REF || '').trim(),
    localDir: (process.env.INFINITE_LOCAL_DIR || '').trim(),
    repo: (process.env.INFINITE_REPO || DEFAULT_REPO).trim(),
    skipBuild: process.env.INFINITE_SKIP_BUILD === '1',
    skipInstall: process.env.INFINITE_SKIP_INSTALL === '1',
    freshInstall: process.env.INFINITE_FRESH_INSTALL === '1',
    label: (process.env.INFINITE_PACKAGE_LABEL || '').trim(),
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--ref' && argv[i + 1]) {
      opts.ref = argv[++i].trim();
    } else if (arg === '--local-dir' && argv[i + 1]) {
      opts.localDir = argv[++i].trim();
    } else if (arg === '--repo' && argv[i + 1]) {
      opts.repo = argv[++i].trim();
    } else if (arg === '--label' && argv[i + 1]) {
      opts.label = argv[++i].trim();
    } else if (arg === '--skip-build') {
      opts.skipBuild = true;
    } else if (arg === '--skip-install') {
      opts.skipInstall = true;
    } else if (arg === '--fresh-install') {
      opts.freshInstall = true;
    } else if (arg === '--help' || arg === '-h') {
      printUsage();
      process.exit(0);
    } else if (!arg.startsWith('-') && !opts.ref && !opts.localDir) {
      opts.ref = arg.trim();
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function printUsage() {
  console.log(
    `Usage:
  INFINITE_REF=<branch|tag|sha|npm:ver> node scripts/use-infinite-ref.mjs
  INFINITE_LOCAL_DIR=/path/to/infinite-react node scripts/use-infinite-ref.mjs

Options:
  --ref <ref>           Git ref in INFINITE_REPO, or npm:<version>
  --local-dir <path>    Use an existing local infinite-react checkout
  --repo <url>          Git repo URL (default: ${DEFAULT_REPO})
  --skip-build          Pack existing dist in --local-dir without rebuilding
  --skip-install        Skip pnpm install in --local-dir
  --fresh-install       Force pnpm install even if node_modules exists
  --label <suffix>      Override version suffix (default: ref.<short-sha>)`,
  );
}

function run(cmd, args, cwd, extraEnv = {}) {
  console.log(`> ${cmd} ${args.join(' ')}  (in ${cwd})`);
  execFileSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });
}

function runCapture(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function clearBundlerCaches() {
  for (const rel of ['.next', '.angular/cache', 'node_modules/.vite']) {
    const full = path.join(benchRoot, rel);
    if (fs.existsSync(full)) {
      fs.rmSync(full, { recursive: true, force: true });
    }
  }
}

function ensurePnpm(repoDir) {
  const probe = spawnSync('pnpm', ['--version'], {
    cwd: repoDir,
    stdio: 'ignore',
  });
  if (probe.status === 0) {
    return;
  }
  const rootPkg = JSON.parse(
    fs.readFileSync(path.join(repoDir, 'package.json'), 'utf8'),
  );
  const pm = rootPkg.packageManager || '';
  const pnpmSpec = pm.startsWith('pnpm@') ? pm : 'pnpm';
  console.log(`pnpm not found on PATH - installing ${pnpmSpec} globally...`);
  run('npm', ['install', '-g', pnpmSpec], repoDir);
}

function checkoutRef(repoUrl, ref, targetDir) {
  // Fast shallow fetch works for branches, tags, and full commit SHAs on GitHub
  run('git', ['init', targetDir], os.tmpdir());
  run('git', ['remote', 'add', 'origin', repoUrl], targetDir);
  const shallow = spawnSync(
    'git',
    ['fetch', '--depth', '1', 'origin', ref],
    { cwd: targetDir, stdio: 'inherit' },
  );
  if (shallow.status === 0) {
    run('git', ['checkout', '--detach', 'FETCH_HEAD'], targetDir);
    return;
  }

  // Fallback for abbreviated commit SHAs that the remote won't serve shallowly
  console.log(
    `Shallow fetch of "${ref}" failed; falling back to full clone...`,
  );
  fs.rmSync(targetDir, { recursive: true, force: true });
  run('git', ['clone', '--no-checkout', repoUrl, targetDir], os.tmpdir());
  run('git', ['checkout', '--detach', ref], targetDir);
}

function readInstalledVersion(pkgName) {
  const installedPkg = path.join(benchRoot, 'node_modules', pkgName, 'package.json');
  if (!fs.existsSync(installedPkg)) {
    return 'unknown';
  }
  return JSON.parse(fs.readFileSync(installedPkg, 'utf8')).version;
}

const target = detectTarget();
const opts = parseArgs(process.argv.slice(2));

if (!opts.ref && !opts.localDir) {
  printUsage();
  process.exit(1);
}

// Mode 1: npm:<version>
if (!opts.localDir && opts.ref.startsWith('npm:')) {
  const version = opts.ref.slice(4).trim() || 'latest';
  run(
    'npm',
    ['install', '--no-save', '--no-package-lock', `${target.pkgName}@${version}`],
    benchRoot,
  );
  clearBundlerCaches();
  console.log(
    `Installed ${target.pkgName}@${readInstalledVersion(target.pkgName)} from npm`,
  );
  process.exit(0);
}

// Mode 2: git ref or local checkout
let tmpCloneDir = '';
let tmpPackDir = '';
let distPkgPath = '';
let originalDistPkgRaw = null;

try {
  let repoDir;
  if (opts.localDir) {
    repoDir = path.resolve(opts.localDir);
    if (!fs.existsSync(repoDir)) {
      throw new Error(`INFINITE_LOCAL_DIR does not exist: ${repoDir}`);
    }
  } else {
    tmpCloneDir = fs.mkdtempSync(path.join(os.tmpdir(), 'infinite-ref-clone-'));
    checkoutRef(opts.repo, opts.ref, tmpCloneDir);
    repoDir = tmpCloneDir;
  }

  if (!opts.skipBuild) {
    ensurePnpm(repoDir);
    const hasRootModules = fs.existsSync(path.join(repoDir, 'node_modules'));
    const hasSourceModules = fs.existsSync(
      path.join(repoDir, 'source', 'node_modules'),
    );
    if (!opts.skipInstall && (opts.freshInstall || !hasRootModules)) {
      run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], repoDir);
    }
    if (!opts.skipInstall && (opts.freshInstall || !hasSourceModules)) {
      run(
        'pnpm',
        ['--dir', 'source', 'install', '--frozen-lockfile'],
        repoDir,
      );
    }
    run('pnpm', ['run', target.buildScript], repoDir);
  }

  const distDir = path.join(repoDir, target.distDir);
  distPkgPath = path.join(distDir, 'package.json');
  if (!fs.existsSync(distPkgPath)) {
    throw new Error(
      `Built package not found at ${distPkgPath}. Run without INFINITE_SKIP_BUILD=1 first.`,
    );
  }

  let sha = 'local';
  try {
    sha = runCapture('git', ['rev-parse', '--short', 'HEAD'], repoDir);
  } catch {
    // non-git directory
  }

  originalDistPkgRaw = fs.readFileSync(distPkgPath, 'utf8');
  const distPkg = JSON.parse(originalDistPkgRaw);
  const baseVersion = String(distPkg.version).split('-')[0];
  const suffix = opts.label || `ref.${sha}`;
  distPkg.version = `${baseVersion}-${suffix}`;
  fs.writeFileSync(distPkgPath, JSON.stringify(distPkg, null, 2) + '\n');

  tmpPackDir = fs.mkdtempSync(path.join(os.tmpdir(), 'infinite-ref-pack-'));
  const tgzName = runCapture(
    'npm',
    ['pack', '--silent', '--pack-destination', tmpPackDir],
    distDir,
  )
    .split('\n')
    .filter(Boolean)
    .pop();

  // Restore dist/package.json immediately after packing so local worktrees stay clean
  fs.writeFileSync(distPkgPath, originalDistPkgRaw);
  originalDistPkgRaw = null;

  const tgzPath = path.join(tmpPackDir, tgzName);
  run(
    'npm',
    ['install', '--no-save', '--no-package-lock', tgzPath],
    benchRoot,
  );
  clearBundlerCaches();

  const sourceDesc = opts.localDir
    ? `${repoDir} (${sha})`
    : `${opts.ref} (${sha})`;
  console.log(
    `Installed ${target.pkgName}@${readInstalledVersion(target.pkgName)} from ${sourceDesc}`,
  );
} finally {
  if (originalDistPkgRaw !== null && distPkgPath) {
    try {
      fs.writeFileSync(distPkgPath, originalDistPkgRaw);
    } catch {
      // best-effort restore
    }
  }
  if (tmpPackDir) {
    fs.rmSync(tmpPackDir, { recursive: true, force: true });
  }
  if (tmpCloneDir) {
    fs.rmSync(tmpCloneDir, { recursive: true, force: true });
  }
}
