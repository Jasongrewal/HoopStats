import React from 'react'

export default function Header() {
  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      padding: '0 2rem',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(10,10,15,0.92)',
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '22px' }}>🏀</span>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.6rem',
          letterSpacing: '0.05em',
          color: 'var(--accent)',
        }}>HoopStats</span>
        <span style={{
          fontSize: '0.7rem',
          background: 'var(--bg3)',
          color: 'var(--muted)',
          padding: '2px 8px',
          borderRadius: '20px',
          fontFamily: 'var(--font-mono)',
          marginLeft: '4px',
        }}>NBA Dashboard</span>
      </div>
      <a
        href="https://www.nba.com"
        target="_blank"
        rel="noreferrer"
        style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}
      >
        Powered by NBA Stats API ↗
      </a>
    </header>
  )
}
