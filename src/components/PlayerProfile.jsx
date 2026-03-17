import React, { useEffect, useState } from 'react'

export default function PlayerProfile({ player, info, averages }) {
  const playerInfo = info?.info
  const imageUrl = playerInfo?.imageUrl || player.imageUrl
  const [imageBroken, setImageBroken] = useState(false)

  useEffect(() => {
    setImageBroken(false)
  }, [player?.id, imageUrl])

  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--card-radius)',
      padding: '1.75rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1.5rem',
      flexWrap: 'wrap',
    }}>
      {imageUrl && !imageBroken ? (
        <img src={imageUrl} alt={player.name} onError={() => setImageBroken(true)} style={{
          width: '72px', height: '72px', borderRadius: '50%',
          objectFit: 'cover', flexShrink: 0,
          border: '2px solid var(--accent)',
        }} />
      ) : (
        <div style={{
          width: '72px', height: '72px', borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), #c2410c)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#fff',
          flexShrink: 0, letterSpacing: '0.05em',
        }}>
          {player.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
      )}

      <div style={{ flex: 1, minWidth: '180px' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: '2rem',
          letterSpacing: '0.05em', color: 'var(--text)', lineHeight: 1, marginBottom: '6px',
        }}>
          {player.name}
        </h2>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
          {[
            player.team && { label: player.team },
            playerInfo?.POSITION && { label: playerInfo.POSITION },
            playerInfo?.JERSEY && { label: `#${playerInfo.JERSEY}` },
            playerInfo?.HEIGHT && { label: playerInfo.HEIGHT },
            playerInfo?.SCHOOL && { label: playerInfo.SCHOOL },
          ].filter(Boolean).map((tag, i) => (
            <span key={i} style={{
              background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '2px 10px',
              fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)',
            }}>{tag.label}</span>
          ))}
        </div>
      </div>

      {averages && (
        <div style={{
          background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)',
          borderRadius: '8px', padding: '0.5rem 1rem', textAlign: 'center',
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {averages.season}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent)', lineHeight: 1 }}>
            {averages.pts?.toFixed(1)}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>PPG</div>
        </div>
      )}
    </div>
  )
}
