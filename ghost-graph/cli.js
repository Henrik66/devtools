#!/usr/bin/env node
import { execSync, spawnSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import chalk from 'chalk';
import open from 'open';
import { startServer } from './server.js';

const projectRoot = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();

console.log(chalk.bold('\n👻 Ghost Graph\n'));
console.log(chalk.dim(`Analyzing: ${projectRoot}\n`));

// Run knip with JSON reporter
let knipOutput;
try {
  const result = spawnSync(
    'npx', ['knip', '--reporter', 'json', '--no-exit-code'],
    { cwd: projectRoot, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
  );
  knipOutput = JSON.parse(result.stdout || '{}');
} catch (err) {
  console.log(chalk.yellow('knip not found or failed — using empty analysis'));
  knipOutput = {};
}

// Collect all project files for sizing
function walk(dir, base, results = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return results; }
  for (const e of entries) {
    if (['.git', 'node_modules', 'dist', 'build', '.next'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    const rel = path.relative(base, full);
    if (e.isDirectory()) walk(full, base, results);
    else {
      try {
        const stat = fs.statSync(full);
        results.push({ path: rel, size: stat.size });
      } catch {}
    }
  }
  return results;
}

const allFiles = walk(projectRoot, projectRoot);

// Build deadness map from knip output
const unusedFiles = new Set((knipOutput.files || []).map(f => path.relative(projectRoot, path.resolve(projectRoot, f))));
const unusedExports = {};
for (const [file, exports] of Object.entries(knipOutput.exports || {})) {
  const rel = path.relative(projectRoot, path.resolve(projectRoot, file));
  unusedExports[rel] = exports;
}

// Compute deadness score per file (0 = alive, 1 = fully dead)
const nodes = allFiles.map(({ path: p, size }) => {
  const isUnusedFile = unusedFiles.has(p);
  const unusedExp = unusedExports[p] || [];
  let deadness;
  if (isUnusedFile) {
    deadness = 1.0;
  } else if (unusedExp.length > 0) {
    deadness = 0.4;
  } else {
    deadness = 0.0;
  }
  return {
    id: p,
    path: p,
    size: Math.max(size, 100),
    deadness,
    unusedExports: unusedExp,
    isGhost: isUnusedFile,
  };
});

const ghostCount = nodes.filter(n => n.isGhost).length;
const partialCount = nodes.filter(n => !n.isGhost && n.deadness > 0).length;

console.log(chalk.cyan(`Files scanned: ${nodes.length}`));
console.log(chalk.red(`Ghost files (fully unused): ${ghostCount}`));
console.log(chalk.yellow(`Haunted files (partial): ${partialCount}`));
console.log(chalk.green(`Clean files: ${nodes.length - ghostCount - partialCount}\n`));

const PORT = 3000;
startServer({ nodes }, projectRoot, PORT);

console.log(chalk.bold(`\n✓ Star Map ready at `) + chalk.cyan(`http://localhost:${PORT}`) + '\n');
console.log(chalk.dim('Press Ctrl+C to stop\n'));

await open(`http://localhost:${PORT}`);
