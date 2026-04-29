# devtools

A collection of CLI developer tools built to make working with large codebases and LLMs faster.

---

## Tools

### [context-cannon](./context-cannon) — codebase bundler for LLM prompting

Scans a directory, bundles every source file into a single Markdown payload, counts tokens (cl100k), and opens a polished HTML interface with a one-click copy button. Built for dropping an entire codebase into Claude, GPT-4, or Gemini in one paste.

```
npx context-cannon [dir] [options]
```

**Stack:** Node.js · ES modules · commander · globby · js-tiktoken · Tailwind CSS (HTML output)

---

### [ghost-graph](./ghost-graph) — dead-code star map

Runs [knip](https://knip.dev) under the hood, scores every file by "deadness" (ghost = fully unreferenced, haunted = partial unused exports), and renders the result as an interactive force-directed bubble graph. Click any node to inspect stats; exorcise ghost files with one button.

```
npx ghost-hunter [dir]
```

**Stack:** Node.js · React 19 · Vite · react-force-graph-2d · framer-motion · Express · knip

---

## Quick start

```bash
# context-cannon
cd context-cannon && npm install
node src/index.js /path/to/your/project

# ghost-graph
cd ghost-graph && npm install && npm run build
node cli.js /path/to/your/project
```
