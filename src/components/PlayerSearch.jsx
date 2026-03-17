import React, { useState, useEffect, useRef } from 'react'
import { usePlayerSearch } from '../hooks/usePlayerStats'

export default function PlayerSearch({ onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const { results, loading, search } = usePlayerSearch()
  const wrapRef = useRef(null)

  useEffect(() => {
    if (query.length < 2) {
      setOpen(false)
      return
    }

    search(query)
    setOpen(true)
  }, [query, search])

  useEffect(() => {
    function handler(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function handleSelect(player) {
    setQuery(player.name)
    setOpen(false)
    onSelect(player)
  }

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%', maxWidth: '520px' }}>
      <div style={{ position: 'relative' }}>
        <span style={{
          position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
          fontSize: '1.1rem', pointerEvents: 'none',
        }}>🔍</span>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search NBA player... (e.g. LeBron James)"
          style={{
            width: '100%',
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '0.8rem 1rem 0.8rem 2.8rem',
            color: 'var(--text)',
            fontSize: '0.95rem',
            transition: 'border-color 0.2s',
          }}
          onMouseEnter={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
          onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
        />
        {loading && (
          <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)' }}>
            <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="fade-in" style={{
          position: 'absolute',
          top: 'calc(100% + 6px)',
          left: 0, right: 0,
          background: 'var(--bg2)',
          border: '1px solid var(--border)',
          borderRadius: '10px',
          overflow: 'hidden',
          zIndex: 200,
          boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
        }}>
          {results.map((p, i) => (
            <button
              key={p.id}
              onClick={() => handleSelect(p)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '0.7rem 1rem',
                background: 'transparent',
                color: 'var(--text)',
                borderBottom: i < results.length - 1 ? '1px solid var(--border)' : 'none',
                textAlign: 'left',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: 'var(--bg3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', flexShrink: 0, fontFamily: 'var(--font-mono)',
              }}>
                {p.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div style={{ fontWeight: '500', fontSize: '0.9rem' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  {p.team || 'No team'}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && !loading && results.length === 0 && query.length >= 2 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '1rem', textAlign: 'center',
          color: 'var(--muted)', fontSize: '0.85rem', zIndex: 200,
        }}>
          No players found for "{query}"
        </div>
      )}
    </div>
  )
}
