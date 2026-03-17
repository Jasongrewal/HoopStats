// Uses ESPN's public APIs — no key required.

const COMMON_BASE = 'https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba'
const SITE_BASE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba'

const CACHE_TTL = {
  teams: 1000 * 60 * 60 * 6,
  rosters: 1000 * 60 * 60 * 6,
  playerInfo: 1000 * 60 * 5,
  seasonAverages: 1000 * 60 * 5,
  gameLog: 1000 * 60 * 2,
}

const responseCache = new Map()
const inflightRequests = new Map()

let playerIndexCache = null
let playerIndexPromise = null

async function get(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`ESPN ${res.status}`)
  return res.json()
}

async function getCached(url, ttlMs) {
  const cached = responseCache.get(url)
  const now = Date.now()
  if (cached && now - cached.timestamp < ttlMs) return cached.data

  const inflight = inflightRequests.get(url)
  if (inflight) return inflight

  const requestPromise = get(url)
    .then((data) => {
      responseCache.set(url, { data, timestamp: Date.now() })
      return data
    })
    .finally(() => {
      inflightRequests.delete(url)
    })

  inflightRequests.set(url, requestPromise)
  return requestPromise
}

async function buildPlayerIndex() {
  if (playerIndexCache) return playerIndexCache
  if (playerIndexPromise) return playerIndexPromise

  playerIndexPromise = (async () => {
    const teamsData = await getCached(`${SITE_BASE}/teams`, CACHE_TTL.teams)
    const teams = teamsData?.sports?.[0]?.leagues?.[0]?.teams || []

    const rosterPromises = teams.map(async (teamEntry) => {
      const team = teamEntry.team || {}
      if (!team.id) return []

      try {
        const rosterData = await getCached(`${SITE_BASE}/teams/${team.id}/roster`, CACHE_TTL.rosters)
        return (rosterData.athletes || []).map((athlete) => ({
          id: String(athlete.id),
          name: athlete.displayName || athlete.fullName,
          team: team.displayName || athlete.team?.displayName || '',
          pos: athlete.position?.abbreviation || athlete.position?.displayName || '',
          imageUrl: athlete.headshot?.href || null,
        }))
      } catch {
        return []
      }
    })

    const rosters = await Promise.all(rosterPromises)
    const uniquePlayers = new Map()

    rosters.flat().forEach((player) => {
      if (player.id && player.name) uniquePlayers.set(player.id, player)
    })

    playerIndexCache = Array.from(uniquePlayers.values()).sort((a, b) => a.name.localeCompare(b.name))
    return playerIndexCache
  })().finally(() => {
    playerIndexPromise = null
  })

  return playerIndexPromise
}

export async function searchPlayers(query) {
  const q = query.toLowerCase().trim()
  if (!q) return []

  const players = await buildPlayerIndex()
  return players.filter((player) =>
    player.name.toLowerCase().includes(q) ||
    player.team.toLowerCase().includes(q) ||
    player.pos.toLowerCase().includes(q)
  ).slice(0, 10)
}

function toNumber(value) {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

export function parseSeasonAveragesResponse(data) {
  const averagesCategory = data?.categories?.find((c) => c.name === 'averages')
  const seasonRows = averagesCategory?.statistics || []
  if (!seasonRows.length) return null

  const latestRow = seasonRows.reduce((latest, row) => {
    const currentYear = row?.season?.year ?? 0
    const latestYear = latest?.season?.year ?? 0
    return currentYear > latestYear ? row : latest
  }, seasonRows[0])

  const labels = averagesCategory.labels || []
  const valuesByLabel = {}
  labels.forEach((label, i) => {
    valuesByLabel[label] = latestRow.stats?.[i] ?? null
  })

  return {
    PTS: valuesByLabel.PTS,
    REB: valuesByLabel.REB,
    AST: valuesByLabel.AST,
    STL: valuesByLabel.STL,
    BLK: valuesByLabel.BLK,
    TO: valuesByLabel.TO,
    TOV: valuesByLabel.TO,
    'FG%': valuesByLabel['FG%'],
    '3P%': valuesByLabel['3P%'],
    'FT%': valuesByLabel['FT%'],
    MIN: valuesByLabel.MIN,
    GP: valuesByLabel.GP,
    seasonDisplay: latestRow?.season?.displayName || null,
  }
}

export function parseGameLogResponse(data) {
  const season = data?.seasonTypes?.[0]
  if (!season) return []

  const labels = data.labels || []
  const eventMetaById = data.events || {}
  const rows = []

  ;(season.categories || []).forEach((category) => {
    ;(category.events || []).forEach((eventRow) => {
      const eventId = eventRow?.eventId
      if (!eventId) return

      const valuesByLabel = {}
      labels.forEach((label, i) => {
        valuesByLabel[label] = eventRow.stats?.[i] ?? null
      })

      const meta = eventMetaById[eventId] || {}
      const opponentAbbr = meta.opponent?.abbreviation || ''
      const atVs = meta.atVs || 'vs'
      const fgPct = toNumber(valuesByLabel['FG%'])
      const fg3Pct = toNumber(valuesByLabel['3P%'])

      rows.push({
        date: meta.gameDate || '',
        matchup: opponentAbbr ? `${atVs} ${opponentAbbr}` : (meta.opponent?.displayName || '—'),
        opponent: opponentAbbr || meta.opponent?.displayName || '',
        homeAway: atVs === '@' ? 'away' : 'home',
        wl: meta.gameResult || '—',
        min: valuesByLabel.MIN ?? '—',
        pts: toNumber(valuesByLabel.PTS) ?? 0,
        reb: toNumber(valuesByLabel.REB) ?? 0,
        ast: toNumber(valuesByLabel.AST) ?? 0,
        stl: toNumber(valuesByLabel.STL) ?? 0,
        blk: toNumber(valuesByLabel.BLK) ?? 0,
        fg_pct: fgPct != null ? fgPct / 100 : null,
        fg3_pct: fg3Pct != null ? fg3Pct / 100 : null,
        plus_minus: toNumber(valuesByLabel['+/-']),
      })
    })
  })

  return rows
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 15)
}

export async function getPlayerInfo(playerId) {
  const data = await getCached(`${COMMON_BASE}/athletes/${playerId}`, CACHE_TTL.playerInfo)
  const a = data.athlete || {}
  return {
    info: {
      POSITION: a.position?.displayName,
      JERSEY: a.jersey,
      HEIGHT: a.displayHeight,
      WEIGHT: a.displayWeight,
      SCHOOL: a.college?.name,
      TEAM: a.team?.displayName,
      imageUrl: a.headshot?.href,
    },
  }
}

export async function getSeasonAverages(playerId) {
  try {
    const data = await getCached(`${COMMON_BASE}/athletes/${playerId}/stats`, CACHE_TTL.seasonAverages)
    return parseSeasonAveragesResponse(data)
  } catch {
    return null
  }
}

export async function getGameLog(playerId) {
  try {
    const data = await getCached(`${COMMON_BASE}/athletes/${playerId}/gamelog`, CACHE_TTL.gameLog)
    return parseGameLogResponse(data)
  } catch {
    return []
  }
}
