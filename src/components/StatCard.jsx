import React from 'react'

export default function StatCard({ label, value, sub, accent = false, large = false }) {
  return (
    <div style={{
      background: 'var(--bg2)',
      border: `1px solid ${accent ? 'rgba(249,115,22,0.3)' : 'var(--border)'}`,
      borderRadius: 'var(--card-radius)',
      padding: '1.25rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      transition: 'border-color 0.2s, transform 0.2s',
      cursor: 'default',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = accent ? 'rgba(249,115,22,0.6)' : 'rgba(255,255,255,0.15)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = accent ? 'rgba(249,115,22,0.3)' : 'var(--border)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <span style={{
        fontSize: '0.72rem',
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        fontFamily: 'var(--font-mono)',
      }}>{label}</span>
      <span style={{
        fontFamily: 'var(--font-display)',
        fontSize: large ? '2.8rem' : '2.2rem',
        lineHeight: 1,
        color: accent ? 'var(--accent)' : 'var(--text)',
        letterSpacing: '0.02em',
      }}>{value ?? '—'}</span>
      {sub && (
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{sub}</span>
      )}
    </div>
  )
}
