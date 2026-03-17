import React, { useMemo, useState } from 'react'
import PlayerSearch from '../components/PlayerSearch'
import PlayerProfile from '../components/PlayerProfile'
import StatCard from '../components/StatCard'
import { PointsChart, RebAssChart, ShootingChart } from '../components/Charts'
import { usePlayerData } from '../hooks/usePlayerStats'

function SectionTitle({ children }) {
  return (
    <h3 style={{
      fontFamily: 'var(--font-display)',
      fontSize: '1.3rem',
      letterSpacing: '0.08em',
      color: 'var(--text)',
      marginBottom: '0.75rem',
    }}>{children}</h3>
  )
}

function Card({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--card-radius)',
      padding: '1.25rem',
      ...style,
    }}>
      {children}
    </div>
  )
}

function normalizeAverages(averages) {
  if (!averages || !Object.keys(averages).length) return null
  return {
    pts: parseFloat(averages.PTS) || null,
    reb: parseFloat(averages.REB) || null,
    ast: parseFloat(averages.AST) || null,
    stl: parseFloat(averages.STL) || null,
    blk: parseFloat(averages.BLK) || null,
    tov: parseFloat(averages.TO || averages.TOV) || null,
    fg_pct: averages['FG%'] ? parseFloat(averages['FG%']) / 100 : null,
    fg3_pct: averages['3P%'] ? parseFloat(averages['3P%']) / 100 : null,
    ft_pct: averages['FT%'] ? parseFloat(averages['FT%']) / 100 : null,
    min: averages.MIN || null,
    gp: averages.GP || null,
    season: averages.seasonDisplay || 'Current Season',
  }
}

function FilterBar({ dateRange, setDateRange, venue, setVenue, opponentQuery, setOpponentQuery }) {
  return (
    <Card style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
          Game Window
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} style={selectStyle}>
            <option value="5">Last 5 games</option>
            <option value="10">Last 10 games</option>
            <option value="15">Last 15 games</option>
            <option value="all">All loaded games</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
          Venue
          <select value={venue} onChange={(e) => setVenue(e.target.value)} style={selectStyle}>
            <option value="all">All games</option>
            <option value="home">Home only</option>
            <option value="away">Away only</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
          Opponent
          <input
            value={opponentQuery}
            onChange={(e) => setOpponentQuery(e.target.value)}
            placeholder="e.g. BOS or Celtics"
            style={selectStyle}
          />
        </label>
      </div>
    </Card>
  )
}

const selectStyle = {
  background: 'var(--bg3)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.45rem 0.6rem',
  color: 'var(--text)',
}

export default function Dashboard() {
  const { player, info, averages, recentGames, loading, error, load } = usePlayerData()
  const compareData = usePlayerData()

  const [activeTab, setActiveTab] = useState('overview')
  const [compareEnabled, setCompareEnabled] = useState(false)
  const [dateRange, setDateRange] = useState('15')
  const [venue, setVenue] = useState('all')
  const [opponentQuery, setOpponentQuery] = useState('')

  const tabs = ['overview', 'charts', 'game log']
  const avg = normalizeAverages(averages)
  const compareAvg = normalizeAverages(compareData.averages)

  const filteredGames = useMemo(() => {
    const source = dateRange === 'all' ? recentGames : recentGames.slice(0, Number(dateRange))
    const oppNeedle = opponentQuery.trim().toLowerCase()

    return source.filter((game) => {
      const venueMatch = venue === 'all' ? true : game.homeAway === venue
      const oppMatch = !oppNeedle
        ? true
        : `${game.opponent || ''} ${game.matchup || ''}`.toLowerCase().includes(oppNeedle)
      return venueMatch && oppMatch
    })
  }, [recentGames, dateRange, venue, opponentQuery])

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <PlayerSearch onSelect={load} />
      </div>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '10px', padding: '1rem 1.25rem', color: '#fca5a5', fontSize: '0.875rem',
        }}>
          ⚠️ {error}. The NBA API may be temporarily unavailable — try again in a moment.
        </div>
      )}

      {!loading && !player && !error && (
        <div className="fade-in" style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🏀</div>
          <p style={{ fontSize: '1rem' }}>Search for any NBA player above to view their stats</p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#44445a' }}>
            Try: LeBron James, Stephen Curry, Nikola Jokic...
          </p>
        </div>
      )}

      {!loading && player && (
        <div className="fade-in">
          <div style={{ marginBottom: '1.5rem' }}>
            <PlayerProfile player={player} info={info} averages={avg} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              display: 'flex', gap: '4px',
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: '10px', padding: '4px', width: 'fit-content',
            }}>
              {tabs.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  padding: '0.45rem 1.1rem', borderRadius: '7px', fontSize: '0.85rem',
                  fontWeight: '500',
                  background: activeTab === tab ? 'var(--accent)' : 'transparent',
                  color: activeTab === tab ? '#fff' : 'var(--muted)',
                  textTransform: 'capitalize', transition: 'all 0.15s', letterSpacing: '0.02em',
                }}>
                  {tab}
                </button>
              ))}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={compareEnabled} onChange={(e) => setCompareEnabled(e.target.checked)} />
              Compare mode
            </label>
          </div>

          <FilterBar
            dateRange={dateRange}
            setDateRange={setDateRange}
            venue={venue}
            setVenue={setVenue}
            opponentQuery={opponentQuery}
            setOpponentQuery={setOpponentQuery}
          />

          {activeTab === 'overview' && (
            <div>
              {avg ? (
                <>
                  <SectionTitle>Season Averages — {avg.season}</SectionTitle>
                  <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                    gap: '0.75rem', marginBottom: '1.5rem',
                  }}>
                    <StatCard label="Points" value={avg.pts?.toFixed(1)} accent large />
                    <StatCard label="Rebounds" value={avg.reb?.toFixed(1)} />
                    <StatCard label="Assists" value={avg.ast?.toFixed(1)} />
                    <StatCard label="Steals" value={avg.stl?.toFixed(1)} />
                    <StatCard label="Blocks" value={avg.blk?.toFixed(1)} />
                    <StatCard label="Turnovers" value={avg.tov?.toFixed(1)} />
                    <StatCard label="FG%" value={avg.fg_pct != null ? `${(avg.fg_pct * 100).toFixed(1)}%` : null} />
                    <StatCard label="3P%" value={avg.fg3_pct != null ? `${(avg.fg3_pct * 100).toFixed(1)}%` : null} />
                    <StatCard label="FT%" value={avg.ft_pct != null ? `${(avg.ft_pct * 100).toFixed(1)}%` : null} />
                    <StatCard label="Minutes" value={avg.min} />
                    <StatCard label="Games" value={avg.gp} />
                  </div>
                </>
              ) : (
                <div style={{
                  background: 'var(--bg2)', border: '1px solid var(--border)',
                  borderRadius: '10px', padding: '1.5rem', textAlign: 'center',
                  color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '1.5rem',
                }}>
                  No season averages found.
                </div>
              )}

              {compareEnabled && (
                <Card style={{ marginBottom: '1.5rem' }}>
                  <SectionTitle>Compare Another Player</SectionTitle>
                  <div style={{ marginBottom: '1rem' }}>
                    <PlayerSearch onSelect={compareData.load} />
                  </div>
                  {compareData.loading && <div style={{ color: 'var(--muted)' }}>Loading comparison player...</div>}
                  {!compareData.loading && compareData.player && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <PlayerProfile player={compareData.player} info={compareData.info} averages={compareAvg} />
                      <div style={{
                        background: 'var(--bg3)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        padding: '0.9rem',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.82rem',
                        lineHeight: 1.8,
                      }}>
                        <div style={{ color: 'var(--muted)', marginBottom: '0.4rem' }}>Quick Compare vs {player.name}</div>
                        <div>PTS: {avg?.pts?.toFixed(1) || '—'} vs {compareAvg?.pts?.toFixed(1) || '—'}</div>
                        <div>REB: {avg?.reb?.toFixed(1) || '—'} vs {compareAvg?.reb?.toFixed(1) || '—'}</div>
                        <div>AST: {avg?.ast?.toFixed(1) || '—'} vs {compareAvg?.ast?.toFixed(1) || '—'}</div>
                        <div>FG%: {avg?.fg_pct != null ? `${(avg.fg_pct * 100).toFixed(1)}%` : '—'} vs {compareAvg?.fg_pct != null ? `${(compareAvg.fg_pct * 100).toFixed(1)}%` : '—'}</div>
                        <div>3P%: {avg?.fg3_pct != null ? `${(avg.fg3_pct * 100).toFixed(1)}%` : '—'} vs {compareAvg?.fg3_pct != null ? `${(compareAvg.fg3_pct * 100).toFixed(1)}%` : '—'}</div>
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {filteredGames.length > 0 && (
                <>
                  <SectionTitle>Last 5 Filtered Games</SectionTitle>
                  <Card><NBAGameLog games={filteredGames.slice(0, 5)} /></Card>
                </>
              )}
            </div>
          )}

          {activeTab === 'charts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {filteredGames.length > 0 ? (
                <>
                  <Card>
                    <SectionTitle>Points Per Game (Filtered: {filteredGames.length})</SectionTitle>
                    <div style={{ height: '220px' }}><PointsChart games={filteredGames} /></div>
                  </Card>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <Card>
                      <SectionTitle>Rebounds & Assists</SectionTitle>
                      <div style={{ height: '200px' }}><RebAssChart games={filteredGames} /></div>
                    </Card>
                    <Card>
                      <SectionTitle>Shooting %</SectionTitle>
                      <div style={{ height: '200px' }}><ShootingChart games={filteredGames} /></div>
                    </Card>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '3rem' }}>
                  No games match your filters.
                </div>
              )}
            </div>
          )}

          {activeTab === 'game log' && (
            <div>
              <SectionTitle>Recent Game Log (Filtered: {filteredGames.length})</SectionTitle>
              {filteredGames.length > 0 ? (
                <Card><NBAGameLog games={filteredGames} /></Card>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '3rem' }}>
                  No games match your filters.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function NBAGameLog({ games }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {['Date', 'Matchup', 'W/L', 'MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'FG%', '3P%', '+/-'].map(h => (
              <th key={h} style={{
                padding: '0.5rem 0.75rem',
                textAlign: ['Date', 'Matchup', 'W/L'].includes(h) ? 'left' : 'right',
                color: 'var(--muted)', fontSize: '0.7rem',
                textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {games.map((g, i) => {
            const pm = g.plus_minus
            return (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '0.55rem 0.75rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{g.date ? new Date(g.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}</td>
                <td style={{ padding: '0.55rem 0.75rem', whiteSpace: 'nowrap' }}>{g.matchup}</td>
                <td style={{ padding: '0.55rem 0.75rem', color: g.wl === 'W' ? 'var(--green)' : 'var(--red)', fontWeight: '500' }}>{g.wl}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.min}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right', color: 'var(--text)', fontWeight: '500' }}>{g.pts}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.reb}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.ast}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.stl}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.blk}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.fg_pct != null ? `${(g.fg_pct * 100).toFixed(0)}%` : '—'}</td>
                <td style={{ padding: '0.55rem 0.75rem', textAlign: 'right' }}>{g.fg3_pct != null ? `${(g.fg3_pct * 100).toFixed(0)}%` : '—'}</td>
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
