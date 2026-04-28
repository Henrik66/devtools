import express from 'express';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

export function startServer(knipData, projectRoot, port = 3000) {
  const app = express();
  app.use(express.json());

  // Serve the built Vite app
  app.use(express.static(path.join(import.meta.dirname, 'dist')));

  app.get('/api/graph', (req, res) => {
    res.json({ data: knipData, root: projectRoot });
  });

  app.delete('/api/file', (req, res) => {
    const { filePath } = req.body;
    if (!filePath) return res.status(400).json({ error: 'filePath required' });

    const abs = path.resolve(projectRoot, filePath);
    // Safety: must be inside projectRoot
    if (!abs.startsWith(path.resolve(projectRoot))) {
      return res.status(403).json({ error: 'Path traversal denied' });
    }
    try {
      fs.rmSync(abs, { recursive: false });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.listen(port, () => {});
  return app;
}
