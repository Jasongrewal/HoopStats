import { describe, expect, it } from 'vitest'
import { parseSeasonAveragesResponse, parseGameLogResponse } from './api'

describe('parseSeasonAveragesResponse', () => {
  it('selects the latest season and maps key labels', () => {
    const input = {
      categories: [
        {
          name: 'averages',
          labels: ['GP', 'MIN', 'FG%', '3P%', 'FT%', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PTS'],
          statistics: [
            {
              season: { year: 2025, displayName: '2024-25' },
              stats: ['74', '34.8', '47.5', '36.7', '82.1', '7.8', '8.0', '1.2', '0.6', '3.4', '29.9'],
            },
            {
              season: { year: 2026, displayName: '2025-26' },
              stats: ['20', '33.1', '51.2', '39.4', '78.2', '8.1', '8.7', '1.5', '0.7', '2.9', '30.4'],
            },
          ],
        },
      ],
    }

    const parsed = parseSeasonAveragesResponse(input)
    expect(parsed).toMatchObject({
      GP: '20',
      MIN: '33.1',
      'FG%': '51.2',
      '3P%': '39.4',
      REB: '8.1',
      AST: '8.7',
      PTS: '30.4',
      seasonDisplay: '2025-26',
    })
  })
})

describe('parseGameLogResponse', () => {
  it('maps rows, home/away metadata, and sorts newest-first', () => {
    const input = {
      labels: ['MIN', 'FG%', '3P%', 'REB', 'AST', 'STL', 'BLK', 'PTS'],
      seasonTypes: [
        {
          categories: [
            {
              events: [
                { eventId: '1', stats: ['32', '50.0', '33.3', '10', '8', '1', '0', '28'] },
                { eventId: '2', stats: ['35', '55.0', '40.0', '7', '11', '2', '1', '31'] },
              ],
            },
          ],
        },
      ],
      events: {
        '1': {
          gameDate: '2026-02-20T00:00:00.000+00:00',
          atVs: '@',
          gameResult: 'L',
          opponent: { abbreviation: 'BOS' },
        },
        '2': {
          gameDate: '2026-02-24T00:00:00.000+00:00',
          atVs: 'vs',
          gameResult: 'W',
          opponent: { abbreviation: 'NYK' },
        },
      },
    }

    const parsed = parseGameLogResponse(input)

    expect(parsed).toHaveLength(2)
    expect(parsed[0]).toMatchObject({
      matchup: 'vs NYK',
      opponent: 'NYK',
      homeAway: 'home',
      wl: 'W',
      pts: 31,
      fg_pct: 0.55,
    })
    expect(parsed[1]).toMatchObject({
      matchup: '@ BOS',
      homeAway: 'away',
      wl: 'L',
      ast: 8,
    })
    expect(parsed[1].fg3_pct).toBeCloseTo(0.333, 3)
  })
})
