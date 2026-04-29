# context-cannon

Bundle your entire codebase into a single LLM-ready context payload — with a token count, cost estimate, and one-click copy.

## What it does

1. Walks a target directory (respecting `.gitignore`-style exclusions)
2. Concatenates every source file into a structured Markdown document with a file tree header
3. Counts tokens using the `cl100k_base` encoding (GPT-4 / Claude compatible)
4. Writes a self-contained HTML file with a glowing token-count card and a copy button
5. Opens the result in your default browser automatically

## Install & run

```bash
cd context-cannon
npm install
node src/index.js [dir] [options]
```

Or link it globally:

```bash
npm link
cannon [dir] [options]
```

## Options

| Flag | Default | Description |
|------|---------|-------------|
| `[dir]` | `.` | Directory to bundle |
| `-o, --output <file>` | `context.html` | Output HTML path |
| `--no-open` | — | Skip auto-opening browser |
| `--ignore <patterns...>` | — | Extra glob patterns to exclude |

## Output

The generated HTML contains:

- **Token payload card** — color-coded (green < 100k, yellow < 200k, red ≥ 200k) with pulse animation
- **Cost estimate** — rough input-token cost at standard API pricing
- **Copy Station** — one click copies the full Markdown payload to clipboard
- **Preview pane** — first 3 000 chars shown inline

## Architecture

```
src/
├── index.js    # CLI entry — arg parsing, file scanning, progress bar
├── bundler.js  # Markdown builder + ASCII file tree renderer
└── html.js     # Self-contained HTML template generator
```

**Key dependencies:**

| Package | Role |
|---------|------|
| `commander` | CLI argument parsing |
| `globby` | Fast glob-based file discovery |
| `js-tiktoken` | Token counting (cl100k_base) |
| `cli-progress` | Terminal progress bar |
| `chalk` | Terminal color output |
| `open` | Cross-platform browser launch |

## Example output

```
🔫 Context Cannon

Scanning: /Users/you/myproject

Found 84 files

████████████████████ 100% | 84/84 files

──────────────────────────────────────────────────
🟢  Token count: 47,312
   Files bundled: 84
──────────────────────────────────────────────────

✓ Generated: context.html
  Opening in browser...
```
