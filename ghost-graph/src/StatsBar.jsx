export default function StatsBar({ stats, filter, setFilter }) {
  const buttons = [
    { key: 'all', label: 'All', count: stats.total, color: '#94a3b8' },
    { key: 'ghost', label: '👻 Ghosts', count: stats.ghost, color: '#a855f7' },
    { key: 'haunted', label: '⚠️ Haunted', count: stats.haunted, color: '#f59e0b' },
    { key: 'clean', label: '✓ Clean', count: stats.total - stats.ghost - stats.haunted, color: '#22c55e' },
  ]

  return (
    <div style={{
      position: 'absolute',
      top: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 10,
      display: 'flex',
      gap: 6,
      background: 'rgba(6,6,20,0.85)',
      border: '1px solid rgba(148,163,184,0.1)',
      borderRadius: 12,
      padding: '6px 8px',
      backdropFilter: 'blur(16px)',
    }}>
      {buttons.map(({ key, label, count, color }) => (
        <button
          key={key}
          onClick={() => setFilter(key)}
          style={{
            background: filter === key ? `${color}18` : 'transparent',
            border: filter === key ? `1px solid ${color}44` : '1px solid transparent',
            borderRadius: 8,
            color: filter === key ? color : '#475569',
            fontSize: 12,
            fontWeight: filter === key ? 600 : 400,
            padding: '5px 12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {label}
          <span style={{
            background: filter === key ? `${color}22` : 'rgba(255,255,255,0.06)',
            color: filter === key ? color : '#334155',
            borderRadius: 4,
            padding: '1px 6px',
            fontSize: 11,
            fontWeight: 700,
          }}>
            {count}
          </span>
        </button>
      ))}

      {stats.exorcised > 0 && (
        <div style={{ borderLeft: '1px solid rgba(148,163,184,0.1)', marginLeft: 4, paddingLeft: 12, display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#7c3aed' }}>
          <span>💀</span>
          <span style={{ fontWeight: 600 }}>{stats.exorcised} exorcised</span>
        </div>
      )}
    </div>
  )
}
