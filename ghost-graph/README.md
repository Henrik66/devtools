# ghost-graph

An interactive dead-code visualizer. Runs [knip](https://knip.dev) on any JS/TS project, scores every file by how "dead" it is, and renders the result as a real-time force-directed bubble graph you can explore and clean up in the browser.

## What it does

- **Ghost files** (purple, glowing) — fully unreferenced; nothing imports them
- **Haunted files** (amber) — partially dead; some exports go unused
- **Clean files** (green) — fully referenced

Click any node to open a detail panel showing file size, deadness %, and which specific exports are unused. Ghost files can be **exorcised** (deleted) directly from the UI with a particle animation on removal.

## Quick start

```bash
cd ghost-graph
npm install
npm run build        # compile the React frontend
node cli.js [dir]    # analyze a project (defaults to cwd)
```

Or use the bin alias after `npm link`:

```bash
ghost-hunter [dir]
```

Opens `http://localhost:3000` automatically.

## Filter controls

The top bar lets you switch between views:

| Filter | Shows |
|--------|-------|
| All | Every file |
| Ghosts | Fully dead files only |
| Haunted | Files with unused exports |
| Clean | Fully referenced files |

## Architecture

```
ghost-graph/
├── cli.js          # Entry point — runs knip, builds node graph, starts server
├── server.js       # Express API (/api/graph GET, /api/file DELETE)
└── src/
    ├── App.jsx         # Main canvas — ForceGraph2D + filter state
    ├── Sidebar.jsx     # Node detail panel (stats + exorcise button)
    ├── StatsBar.jsx    # Filter tabs + live counts
    ├── Tooltip.jsx     # Hover tooltip
    └── ParticlePoof.jsx  # Canvas particle animation on node deletion
```

**How deadness is scored:**

```
isGhost  (knip flags file as unused)  → deadness = 1.0
has unusedExports                      → deadness = 0.4
otherwise                              → deadness = 0.0
```

**Key dependencies:**

| Package | Role |
|---------|------|
| `knip` | Static analysis — finds unused files and exports |
| `react-force-graph-2d` | Canvas-rendered force simulation |
| `framer-motion` | Sidebar slide-in and node animations |
| `express` | Local API server (graph data + file deletion) |
| `chalk` | Terminal output |

## Security

The delete endpoint (`DELETE /api/file`) validates that the resolved path is inside `projectRoot` before touching the filesystem — path traversal is rejected with a 403.

## Demo mode

If the server is unreachable (e.g. you open `index.html` directly), the app falls back to a built-in demo dataset of 12 files spanning all three states, so the UI is always explorable.
