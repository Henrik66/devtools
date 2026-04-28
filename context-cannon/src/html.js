import path from 'path';

export function generateHTML(markdown, tokens, fileCount, targetDir, glowClass) {
  const dirName = path.basename(targetDir);
  const escaped = markdown.replace(/`/g, '\\`').replace(/\$/g, '\\$');

  const tokenLabel =
    tokens < 100_000 ? 'Standard Context' :
    tokens < 200_000 ? 'Heavy Load' :
    'Exceeds Standard Context';

  const pulseColor =
    glowClass === 'glow-green' ? '#22c55e' :
    glowClass === 'glow-yellow' ? '#f59e0b' :
    '#ef4444';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Context Cannon — ${dirName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    * { font-family: 'Inter', sans-serif; }
    code, pre, .mono { font-family: 'JetBrains Mono', monospace; }
    body { background: #0a0a0a; }

    .glass-card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(148,163,184,0.12);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 20px 2px ${pulseColor}33, 0 0 40px 4px ${pulseColor}1a; }
      50% { box-shadow: 0 0 30px 6px ${pulseColor}55, 0 0 60px 12px ${pulseColor}22; }
    }
    .token-card { animation: pulse-glow 2.5s ease-in-out infinite; border-color: ${pulseColor}44 !important; }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .fade-in { animation: fadeInUp 0.5s ease both; }
    .fade-in-2 { animation: fadeInUp 0.5s 0.1s ease both; }
    .fade-in-3 { animation: fadeInUp 0.5s 0.2s ease both; }

    @keyframes copy-flash {
      0% { background: rgba(34,197,94,0.25); }
      100% { background: rgba(255,255,255,0.04); }
    }
    .copy-success { animation: copy-flash 0.8s ease; }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: #111; }
    ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
  </style>
</head>
<body class="min-h-screen text-slate-300 p-6 md:p-10">

  <div class="max-w-4xl mx-auto space-y-6">

    <!-- Header -->
    <div class="fade-in flex items-center gap-3 mb-8">
      <span class="text-2xl">🔫</span>
      <div>
        <h1 class="text-xl font-bold text-white tracking-tight">Context Cannon</h1>
        <p class="text-xs text-slate-500 mono">${dirName}/</p>
      </div>
    </div>

    <!-- Token Payload Card -->
    <div class="fade-in-2 glass-card token-card rounded-2xl p-8 text-center space-y-2">
      <p class="text-xs font-semibold uppercase tracking-widest text-slate-500">Token Payload</p>
      <p class="text-6xl font-bold tracking-tight" style="color: ${pulseColor}">
        ${tokens.toLocaleString()}
      </p>
      <p class="text-sm font-medium" style="color: ${pulseColor}99">${tokenLabel}</p>
      <div class="flex justify-center gap-6 pt-4 text-xs text-slate-500">
        <span><span class="text-slate-300 font-semibold">${fileCount}</span> files bundled</span>
        <span><span class="text-slate-300 font-semibold">${(tokens / 1000).toFixed(1)}k</span> tokens</span>
        <span><span class="text-slate-300 font-semibold">~$${((tokens / 1_000_000) * 3).toFixed(4)}</span> est. input cost</span>
      </div>
    </div>

    <!-- Copy Station -->
    <div class="fade-in-3 glass-card rounded-2xl p-6 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-semibold text-white">Copy Station</h2>
          <p class="text-xs text-slate-500 mt-0.5">Paste directly into Claude, GPT, or Gemini</p>
        </div>
        <div class="flex gap-2">
          <button
            id="copyBtn"
            onclick="copyPayload()"
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-black transition-all duration-150 active:scale-95"
            style="background: ${pulseColor};"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
            </svg>
            Copy to Clipboard
          </button>
        </div>
      </div>

      <!-- Preview -->
      <div class="rounded-xl bg-black/40 border border-slate-800 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-2.5 border-b border-slate-800/60">
          <div class="w-2.5 h-2.5 rounded-full bg-red-500/60"></div>
          <div class="w-2.5 h-2.5 rounded-full bg-yellow-500/60"></div>
          <div class="w-2.5 h-2.5 rounded-full bg-green-500/60"></div>
          <span class="ml-2 text-xs text-slate-600 mono">context.md — preview</span>
        </div>
        <pre id="preview" class="mono text-xs text-slate-400 p-4 overflow-auto max-h-64 leading-relaxed whitespace-pre-wrap break-words"></pre>
      </div>
    </div>

    <!-- Footer -->
    <div class="text-center text-xs text-slate-700 pb-4">
      context-cannon • built for humans who talk to AIs
    </div>

  </div>

  <textarea id="payload" class="sr-only" readonly></textarea>

  <script>
    const raw = \`${escaped}\`;

    document.getElementById('payload').value = raw;

    // Show first 3000 chars in preview
    const preview = document.getElementById('preview');
    const previewText = raw.slice(0, 3000) + (raw.length > 3000 ? '\\n\\n[... truncated for preview ...]' : '');
    preview.textContent = previewText;

    async function copyPayload() {
      const btn = document.getElementById('copyBtn');
      const card = btn.closest('.glass-card');
      try {
        await navigator.clipboard.writeText(raw);
        btn.textContent = '✓ Copied!';
        card.classList.add('copy-success');
        setTimeout(() => {
          btn.innerHTML = \`<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy to Clipboard\`;
          card.classList.remove('copy-success');
        }, 2000);
      } catch (err) {
        // fallback for older browsers
        const ta = document.getElementById('payload');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.select();
        document.execCommand('copy');
        ta.style.position = '';
        ta.style.opacity = '';
        btn.textContent = '✓ Copied!';
        setTimeout(() => {
          btn.innerHTML = \`<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012 2v1"/></svg> Copy to Clipboard\`;
        }, 2000);
      }
    }
  </script>
</body>
</html>`;
}
