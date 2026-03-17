import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
)

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1a1a24',
      borderColor: 'rgba(255,255,255,0.07)',
      borderWidth: 1,
      titleColor: '#f0f0f5',
      bodyColor: '#9ca3af',
      padding: 10,
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#6b6b80', font: { family: "'DM Mono', monospace", size: 10 } },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#6b6b80', font: { family: "'DM Mono', monospace", size: 10 } },
      beginAtZero: true,
    },
  },
}

function shortDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr.slice(0, 6)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function PointsChart({ games }) {
  const reversed = [...games].reverse()
  const labels = reversed.map(g => shortDate(g.date))
  const pts = reversed.map(g => g.pts)

  return (
    <Line
      data={{
        labels,
        datasets: [{
          data: pts,
          borderColor: '#f97316',
          backgroundColor: 'rgba(249,115,22,0.1)',
          borderWidth: 2,
          pointBackgroundColor: '#f97316',
          pointRadius: 4,
          fill: true,
          tension: 0.3,
        }],
      }}
      options={{
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          tooltip: {
            ...baseOptions.plugins.tooltip,
            callbacks: { label: ctx => `${ctx.parsed.y} pts` },
          },
        },
      }}
    />
  )
}

export function RebAssChart({ games }) {
  const reversed = [...games].reverse()
  const labels = reversed.map(g => shortDate(g.date))

  return (
    <Bar
      data={{
        labels,
        datasets: [
          {
            label: 'Rebounds',
            data: reversed.map(g => g.reb),
            backgroundColor: 'rgba(34,197,94,0.75)',
            borderRadius: 4,
          },
          {
            label: 'Assists',
            data: reversed.map(g => g.ast),
            backgroundColor: 'rgba(96,165,250,0.75)',
            borderRadius: 4,
          },
        ],
      }}
      options={{
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          legend: {
            display: true,
            labels: { color: '#9ca3af', font: { family: "'DM Sans', sans-serif", size: 11 }, boxWidth: 12 },
          },
        },
      }}
    />
  )
}

export function ShootingChart({ games }) {
  const reversed = [...games].reverse()
  const labels = reversed.map(g => shortDate(g.date))

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: 'FG%',
            data: reversed.map(g => g.fg_pct != null ? +(g.fg_pct * 100).toFixed(1) : null),
            borderColor: '#f97316',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.3,
            spanGaps: true,
          },
          {
            label: '3P%',
            data: reversed.map(g => g.fg3_pct != null ? +(g.fg3_pct * 100).toFixed(1) : null),
            borderColor: '#a78bfa',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.3,
            borderDash: [4, 3],
            spanGaps: true,
          },
        ],
      }}
      options={{
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          legend: {
            display: true,
            labels: { color: '#9ca3af', font: { family: "'DM Sans', sans-serif", size: 11 }, boxWidth: 12 },
          },
          tooltip: {
            ...baseOptions.plugins.tooltip,
            callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y}%` },
          },
        },
        scales: {
          ...baseOptions.scales,
          y: { ...baseOptions.scales.y, max: 100, ticks: { ...baseOptions.scales.y.ticks, callback: v => `${v}%` } },
        },
      }}
    />
  )
}
