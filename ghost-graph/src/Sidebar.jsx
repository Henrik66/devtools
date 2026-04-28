import { motion } from 'framer-motion'

export default function Sidebar({ node, onClose, onExorcise }) {
  const deadLabel = node.isGhost ? 'Ghost' : node.deadness > 0 ? 'Haunted' : 'Clean'
  const deadColor = node.isGhost ? '#a855f7' : node.deadness > 0 ? '#f59e0b' : '#22c55e'
  const kb = (node.size / 1024).toFixed(2)
  const wastedBytes = node.isGhost ? node.size : 0

  return (
    <motion.div
      initial={{ x: 360, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 360, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      style={{
        position: 'fixed',
        right: 0,
        top: 0,
        bottom: 0,
        width: 340,
        zIndex: 50,
        background: 'rgba(6,6,20,0.96)',
        borderLeft: '1px solid rgba(148,163,184,0.1)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        flexDirection: 'column',
        padding: 24,
        gap: 20,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: deadColor, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
            {deadLabel}
          </div>
          <div style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, wordBreak: 'break-all', lineHeight: 1.4 }}>
            {node.id}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 4, marginLeft: 8, flexShrink: 0 }}
        >
          ×
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[
          { label: 'File Size', value: `${kb} KB` },
          { label: 'Deadness', value: `${Math.round(node.deadness * 100)}%` },
          { label: 'Unused Exports', value: node.unusedExports?.length || 0 },
          { label: 'Wasted', value: wastedBytes ? `${(wastedBytes / 1024).toFixed(1)} KB` : '—' },
        ].map(({ label, value }) => (
          <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(148,163,184,0.08)', borderRadius: 8, padding: '10px 12px' }}>
            <div style={{ color: '#475569', fontSize: 10, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
            <div style={{ color: '#e2e8f0', fontSize: 16, fontWeight: 600 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Unused exports list */}
      {node.unusedExports?.length > 0 && (
        <div>
          <div style={{ color: '#64748b', fontSize: 11, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Unused Exports</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {node.unusedExports.map(exp => (
              <div key={exp} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 6, padding: '6px 10px' }}>
                <span style={{ color: '#f59e0b', fontSize: 12, fontFamily: 'monospace' }}>{exp}</span>
                <button
                  onClick={() => navigator.clipboard?.writeText(exp)}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 10, padding: '2px 4px', borderRadius: 4 }}
                  title="Copy export name"
                >
                  copy
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {node.isGhost && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onExorcise(node)}
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              border: 'none',
              borderRadius: 10,
              color: '#fff',
              fontWeight: 700,
              fontSize: 14,
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span>💀</span> Exorcise File
          </motion.button>
        )}
        <button
          onClick={onClose}
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: 10, color: '#94a3b8', fontWeight: 500, fontSize: 13, padding: '10px 16px', cursor: 'pointer' }}
        >
          Dismiss
        </button>
      </div>
    </motion.div>
  )
}
