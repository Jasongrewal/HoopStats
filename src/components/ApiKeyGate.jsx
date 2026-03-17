import React, { useState } from 'react'

export default function ApiKeyGate({ onSubmit }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!key.trim()) { setError('Please enter your API key.'); return }
    onSubmit(key.trim())
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    }}>
      <div className="fade-in" style={{
        maxWidth: '480px',
        width: '100%',
        background: 'var(--bg2)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '2.5rem',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏀</div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2.8rem',
          color: 'var(--accent)',
          letterSpacing: '0.05em',
          marginBottom: '0.5rem',
        }}>HOOPSTATS</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
          Search any NBA player and explore their season averages, recent game logs, and shooting breakdowns — all in one place.
        </p>

        <div style={{
          background: 'var(--bg3)',
          border: '1px solid var(--border)',
          borderRadius: '10px',
          padding: '1.25rem',
          marginBottom: '1.5rem',
          textAlign: 'left',
          fontSize: '0.82rem',
          color: 'var(--muted)',
          lineHeight: '1.8',
        }}>
          <strong style={{ color: 'var(--text)', display: 'block', marginBottom: '0.4rem' }}>
            🔑 Get your free API key:
          </strong>
          1. Go to <a href="https://app.balldontlie.io" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>app.balldontlie.io</a> and create a free account<br />
          2. Navigate to Account Settings → API<br />
          3. Copy your key and paste it below
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            type="text"
            value={key}
            onChange={e => { setKey(e.target.value); setError('') }}
            placeholder="Paste your API key here..."
            style={{
              background: 'var(--bg)',
              border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              color: 'var(--text)',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-mono)',
              width: '100%',
              transition: 'border-color 0.2s',
            }}
          />
          {error && <p style={{ color: 'var(--red)', fontSize: '0.8rem', textAlign: 'left' }}>{error}</p>}
          <button
            type="submit"
            style={{
              background: 'var(--accent)',
              color: '#fff',
              fontWeight: '600',
              fontSize: '0.95rem',
              padding: '0.75rem',
              borderRadius: '8px',
              transition: 'opacity 0.2s',
              letterSpacing: '0.02em',
            }}
            onMouseEnter={e => e.target.style.opacity = '0.85'}
            onMouseLeave={e => e.target.style.opacity = '1'}
          >
            Enter Dashboard →
          </button>
        </form>
      </div>
    </div>
  )
}
