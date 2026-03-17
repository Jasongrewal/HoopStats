import React from 'react'

function fmt(val, digits = 0) {
  if (val == null) return '—'
  return typeof val === 'number' ? val.toFixed(digits) : val
}

function pct(val) {
  if (val == null) return '—'
  return `${(val * 100).toFixed(0)}%`
}

export default function GameLog({ games }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '0.82rem',
        fontFamily: 'var(--font-mono)',
      }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {['Date', 'Opponent', 'Result', 'MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'FG%', '3P%', '+/-'].map(h => (
              <th key={h} style={{
                padding: '0.5rem 0.75rem',
                textAlign: h === 'Date' || h === 'Opponent' || h === 'Result' ? 'left' : 'right',
                color: 'var(--muted)',
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {games.map((g, i) => {
            const game = g.game
            const isHome = g.team?.id === game.home_team_id
            const opponent = isHome
              ? `vs ${game.visitor_team?.abbreviation ?? '?'}`
              : `@ ${game.home_team?.abbreviation ?? '?'}`
            const playerScore = isHome ? game.home_team_score : game.visitor_team_score
            const oppScore = isHome ? game.visitor_team_score : game.home_team_score
            const won = playerScore > oppScore
            const pm = g.plus_minus

            return (
              <tr key={i} style={{
                borderBottom: '1px solid var(--border)',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '0.55rem 0.75rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                  {new Date(game.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </td>
                <td style={{ padding: '0.55rem 0.75rem', whiteSpace: 'nowrap' }}>{opponent}</td>
                <td style={{ padding: '0.55rem 0.75rem' }}>
                  {game.status === 'Final' ? (
                    <span style={{
                      color: won ? 'var(--green)' : 'var(--red)',
                      fontWeight: '500',
                    }}>
                      {won ? 'W' : 'L'} {playerScore}-{oppScore}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--muted)' }}>{game.status}</span>
                  )}
                </td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.min || '—'}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right', color: 'var(--text)', fontWeight: '500' }}>{fmt(g.pts)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{fmt(g.reb)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{fmt(g.ast)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{fmt(g.stl)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{fmt(g.blk)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{pct(g.fg_pct)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{pct(g.fg3_pct)}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right', color: pm > 0 ? 'var(--green)' : pm < 0 ? 'var(--red)' : 'var(--muted)' }}>
                  {pm != null ? (pm > 0 ? `+${pm}` : pm) : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
