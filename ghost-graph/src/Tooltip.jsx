import { motion } from 'framer-motion'

export default function Tooltip({ node, pos }) {
  const deadLabel = node.isGhost ? 'Ghost (fully unused)' : node.deadness > 0 ? 'Haunted (partial)' : 'Clean'
  const deadColor = node.isGhost ? '#a855f7' : node.deadness > 0 ? '#f59e0b' : '#22c55e'
  const kb = (node.size / 1024).toFixed(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      style={{
        position: 'fixed',
        left: pos.x + 14,
        top: pos.y - 10,
        zIndex: 100,
        pointerEvents: 'none',
        background: 'rgba(13,10,46,0.92)',
        border: '1px solid rgba(148,163,184,0.15)',
        borderRadius: 10,
        padding: '10px 14px',
        minWidth: 180,
        backdropFilter: 'blur(16px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ color: '#e2e8f0', fontSize: 12, fontWeight: 600, marginBottom: 6, wordBreak: 'break-all' }}>
        {node.id}
      </div>
      <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#94a3b8' }}>
        <span>{kb} KB</span>
        <span style={{ color: deadColor, fontWeight: 600 }}>{deadLabel}</span>
      </div>
      {node.unusedExports?.length > 0 && (
        <div style={{ marginTop: 6, fontSize: 10, color: '#64748b' }}>
          Unused: {node.unusedExports.slice(0, 3).join(', ')}{node.unusedExports.length > 3 ? ` +${node.unusedExports.length - 3}` : ''}
        </div>
      )}
      <div style={{ marginTop: 8, fontSize: 10, color: '#475569' }}>Click to inspect</div>
    </motion.div>
  )
}
