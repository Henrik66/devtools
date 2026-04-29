#!/usr/bin/env node
import { program } from 'commander';
import { globby } from 'globby';
import fs from 'fs/promises';
import path from 'path';
import { getEncoding } from 'js-tiktoken';
import cliProgress from 'cli-progress';
import chalk from 'chalk';
import open from 'open';
import { buildMarkdown } from './bundler.js';
import { generateHTML } from './html.js';

program
  .name('cannon')
  .version('1.0.0')
  .description('Bundle your codebase into a single LLM-ready context payload.\nScans files, counts tokens (cl100k), and opens a copy-ready HTML viewer.')
  .argument('[dir]', 'Directory to bundle', '.')
  .option('-o, --output <file>', 'Output HTML file path', 'context.html')
  .option('--no-open', 'Skip auto-opening the browser')
  .option('--ignore <patterns...>', 'Extra glob patterns to exclude')
  .action(async (dir, opts) => {
    const targetDir = path.resolve(dir);
    console.log(chalk.bold('\n🔫 Context Cannon\n'));
    console.log(chalk.dim(`Scanning: ${targetDir}\n`));

    const defaultIgnore = [
      '**/.git/**',
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.next/**',
      '**/*.lock',
      '**/package-lock.json',
      '**/yarn.lock',
      '**/pnpm-lock.yaml',
      '**/.DS_Store',
      '**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif', '**/*.webp',
      '**/*.svg', '**/*.ico', '**/*.woff', '**/*.woff2', '**/*.ttf',
      '**/*.eot', '**/*.mp4', '**/*.mp3', '**/*.pdf', '**/*.zip',
      '**/*.tar', '**/*.gz', '**/*.exe', '**/*.bin', '**/*.so',
      '**/*.dylib', '**/*.dll', '**/*.class', '**/*.pyc',
    ];

    const ignorePatterns = [...defaultIgnore, ...(opts.ignore || [])];

    const files = await globby(['**/*'], {
      cwd: targetDir,
      ignore: ignorePatterns,
      onlyFiles: true,
      dot: true,
    });

    if (files.length === 0) {
      console.log(chalk.yellow('No files found.'));
      process.exit(0);
    }

    console.log(chalk.cyan(`Found ${files.length} files\n`));

    const bar = new cliProgress.SingleBar({
      format: chalk.green('{bar}') + ' {percentage}% | {value}/{total} files',
      barCompleteChar: '█',
      barIncompleteChar: '░',
      hideCursor: true,
    });

    bar.start(files.length, 0);

    const fileData = [];
    for (const relPath of files) {
      const absPath = path.join(targetDir, relPath);
      try {
        const content = await fs.readFile(absPath, 'utf-8');
        fileData.push({ path: relPath, content });
      } catch {
        // skip unreadable/binary files
      }
      bar.increment();
    }
    bar.stop();

    const enc = getEncoding('cl100k_base');
    const markdown = buildMarkdown(targetDir, fileData);
    const tokens = enc.encode(markdown).length;

    let tokenColor, tokenEmoji, glowClass;
    if (tokens < 100_000) {
      tokenColor = chalk.greenBright;
      tokenEmoji = '🟢';
      glowClass = 'glow-green';
    } else if (tokens < 200_000) {
      tokenColor = chalk.yellow;
      tokenEmoji = '🟡';
      glowClass = 'glow-yellow';
    } else {
      tokenColor = chalk.red;
      tokenEmoji = '🔴';
      glowClass = 'glow-red';
    }

    console.log('\n' + chalk.bold('─'.repeat(50)));
    console.log(tokenEmoji + '  Token count: ' + tokenColor(tokens.toLocaleString()));
    console.log(chalk.dim(`   Files bundled: ${fileData.length}`));
    console.log(chalk.bold('─'.repeat(50)) + '\n');

    const html = generateHTML(markdown, tokens, fileData.length, targetDir, glowClass);
    const outPath = path.resolve(opts.output);
    await fs.writeFile(outPath, html, 'utf-8');

    console.log(chalk.green(`✓ Generated: ${outPath}`));

    if (opts.open !== false) {
      await open(outPath);
      console.log(chalk.dim('  Opening in browser...\n'));
    }
  });

program.parse();
