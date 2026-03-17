import { useState, useCallback } from 'react'
import { searchPlayers, getPlayerInfo, getSeasonAverages, getGameLog } from '../utils/api'

export function usePlayerSearch() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const search = useCallback(async (query) => {
    setLoading(true)
    setError(null)
    try {
      const players = await searchPlayers(query)
      setResults(players)
    } catch (e) {
      setResults([])
      setError(e.message || 'Unable to search players')
    } finally {
      setLoading(false)
    }
  }, [])

  return { results, loading, error, search }
}

export function usePlayerData() {
  const [player, setPlayer] = useState(null)
  const [info, setInfo] = useState(null)
  const [averages, setAverages] = useState(null)
  const [recentGames, setRecentGames] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async (playerObj) => {
    setLoading(true)
    setError(null)
    setPlayer(playerObj)
    setInfo(null)
    setAverages(null)
    setRecentGames([])
    try {
      const [playerInfo, avg, games] = await Promise.all([
        getPlayerInfo(playerObj.id),
        getSeasonAverages(playerObj.id),
        getGameLog(playerObj.id),
      ])
      setInfo(playerInfo)
      setAverages(avg)
      setRecentGames(games)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return { player, info, averages, recentGames, loading, error, load }
}
