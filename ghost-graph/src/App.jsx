import { useState, useEffect, useCallback, useRef } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { motion, AnimatePresence } from 'framer-motion'
import Tooltip from './Tooltip.jsx'
import Sidebar from './Sidebar.jsx'
import StatsBar from './StatsBar.jsx'
import ParticlePoofCanvas from './ParticlePoof.jsx'

export default function App() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] })
  const [allNodes, setAllNodes] = useState([])
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const [deletedIds, setDeletedIds] = useState(new Set())
  const [poofs, setPoofs] = useState([])
  const [filter, setFilter] = useState('all') // all | ghost | haunted | clean
  const graphRef = useRef()

  useEffect(() => {
    fetch('/api/graph')
      .then(r => r.json())
      .then(({ data }) => {
        const nodes = data.nodes || []
        setAllNodes(nodes)
        setGraphData({ nodes, links: [] })
      })
      .catch(() => {
        // dev fallback: generate demo data
        const demo = generateDemoData()
        setAllNodes(demo)
        setGraphData({ nodes: demo, links: [] })
      })
  }, [])

  useEffect(() => {
    const filtered = allNodes.filter(n => {
      if (deletedIds.has(n.id)) return false
      if (filter === 'ghost') return n.isGhost
      if (filter === 'haunted') return !n.isGhost && n.deadness > 0
      if (filter === 'clean') return n.deadness === 0
      return true
    })
    setGraphData({ nodes: filtered, links: [] })
  }, [allNodes, deletedIds, filter])

  const handleExorcise = useCallback(async (node) => {
    try {
      const res = await fetch('/api/file', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath: node.path }),
      })
      if (!res.ok) throw new Error('delete failed')
    } catch {
      // in demo mode deletion is local-only
    }
    setPoofs(p => [...p, { id: Date.now(), x: node.x ?? 400, y: node.y ?? 300 }])
    setTimeout(() => setDeletedIds(d => new Set([...d, node.id])), 400)
    setSelected(null)
    setHovered(null)
  }, [])

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    if (deletedIds.has(node.id)) return
    const r = Math.sqrt(node.size) * 0.35 + 4
    const opacity = node.isGhost ? 0.22 : node.deadness > 0 ? 0.62 : 1.0
    const isHovered = hovered?.id === node.id

    // Glow for ghost files
    if (node.isGhost) {
      ctx.save()
      ctx.globalAlpha = isHovered ? 0.45 : 0.2
      const grd = ctx.createRadialGradient(node.x, node.y, r * 0.5, node.x, node.y, r * 2.2)
      grd.addColorStop(0, '#a855f7')
      grd.addColorStop(1, 'transparent')
      ctx.fillStyle = grd
      ctx.beginPath()
      ctx.arc(node.x, node.y, r * 2.2, 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    }

    // Bubble
    ctx.save()
    ctx.globalAlpha = opacity
    if (node.isGhost) {
      ctx.filter = `blur(${isHovered ? 1 : 2.5}px)`
    }
    const color = node.isGhost
      ? '#a855f7'
      : node.deadness > 0
      ? '#f59e0b'
      : '#22c55e'

    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI)
    ctx.fillStyle = color + '33'
    ctx.fill()
    ctx.strokeStyle = color + (isHovered ? 'ff' : '88')
    ctx.lineWidth = isHovered ? 2 / globalScale : 1 / globalScale
    ctx.stroke()
    ctx.filter = 'none'
    ctx.restore()

    // Label
    if (globalScale > 1.2 || isHovered) {
      const label = node.id.split('/').pop()
      ctx.save()
      ctx.globalAlpha = opacity
      ctx.font = `${Math.max(8, 10 / globalScale)}px Inter, sans-serif`
      ctx.fillStyle = '#e2e8f0'
      ctx.textAlign = 'center'
      ctx.fillText(label, node.x, node.y + r + 10 / globalScale)
      ctx.restore()
    }
  }, [hovered, deletedIds])

  const stats = {
    total: allNodes.filter(n => !deletedIds.has(n.id)).length,
    ghost: allNodes.filter(n => !deletedIds.has(n.id) && n.isGhost).length,
    haunted: allNodes.filter(n => !deletedIds.has(n.id) && !n.isGhost && n.deadness > 0).length,
    exorcised: deletedIds.size,
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(135deg, #060614 0%, #0d0a2e 50%, #0a0619 100%)', position: 'relative', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ position: 'absolute', top: 20, left: 24, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>👻</span>
          <div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>Ghost Graph</div>
            <div style={{ color: '#475569', fontSize: 11, fontFamily: 'monospace' }}>Star Map — hover to inspect, exorcise to delete</div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <StatsBar stats={stats} filter={filter} setFilter={setFilter} />

      {/* Force Graph */}
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeCanvasObject={nodeCanvasObject}
        nodePointerAreaPaint={(node, color, ctx) => {
          const r = Math.sqrt(node.size) * 0.35 + 4
          ctx.beginPath()
          ctx.arc(node.x, node.y, r + 4, 0, 2 * Math.PI)
          ctx.fillStyle = color
          ctx.fill()
        }}
        onNodeHover={(node, prevNode, event) => {
          setHovered(node || null)
          if (node && event) setTooltipPos({ x: event.clientX, y: event.clientY })
        }}
        onNodeClick={(node) => setSelected(node)}
        onBackgroundClick={() => setSelected(null)}
        backgroundColor="transparent"
        width={window.innerWidth}
        height={window.innerHeight}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
        cooldownTicks={200}
        nodeRelSize={1}
      />

      {/* Tooltip */}
      <AnimatePresence>
        {hovered && !selected && (
          <Tooltip node={hovered} pos={tooltipPos} />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <AnimatePresence>
        {selected && (
          <Sidebar node={selected} onClose={() => setSelected(null)} onExorcise={handleExorcise} />
        )}
      </AnimatePresence>

      {/* Particle poofs */}
      {poofs.map(p => (
        <ParticlePoofCanvas key={p.id} x={p.x} y={p.y} onDone={() => setPoofs(ps => ps.filter(pp => pp.id !== p.id))} />
      ))}
    </div>
  )
}

function generateDemoData() {
  const files = [
    { id: 'src/App.jsx', path: 'src/App.jsx', size: 4200, deadness: 0, isGhost: false, unusedExports: [] },
    { id: 'src/utils/format.js', path: 'src/utils/format.js', size: 1800, deadness: 0.4, isGhost: false, unusedExports: ['formatDate', 'formatCurrency'] },
    { id: 'src/utils/legacy.js', path: 'src/utils/legacy.js', size: 3100, deadness: 1.0, isGhost: true, unusedExports: [] },
    { id: 'src/components/OldModal.jsx', path: 'src/components/OldModal.jsx', size: 2500, deadness: 1.0, isGhost: true, unusedExports: [] },
    { id: 'src/components/Button.jsx', path: 'src/components/Button.jsx', size: 900, deadness: 0, isGhost: false, unusedExports: [] },
    { id: 'src/hooks/useDebounce.js', path: 'src/hooks/useDebounce.js', size: 600, deadness: 1.0, isGhost: true, unusedExports: [] },
    { id: 'src/hooks/useAuth.js', path: 'src/hooks/useAuth.js', size: 1200, deadness: 0, isGhost: false, unusedExports: [] },
    { id: 'src/lib/api.js', path: 'src/lib/api.js', size: 3800, deadness: 0, isGhost: false, unusedExports: [] },
    { id: 'src/lib/helpers.js', path: 'src/lib/helpers.js', size: 2200, deadness: 0.4, isGhost: false, unusedExports: ['slugify'] },
    { id: 'src/styles/old-theme.css', path: 'src/styles/old-theme.css', size: 4500, deadness: 1.0, isGhost: true, unusedExports: [] },
    { id: 'src/types/legacy.ts', path: 'src/types/legacy.ts', size: 1100, deadness: 1.0, isGhost: true, unusedExports: [] },
    { id: 'src/index.js', path: 'src/index.js', size: 500, deadness: 0, isGhost: false, unusedExports: [] },
  ]
  return files
}
