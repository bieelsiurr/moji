'use client'

import { useEffect } from 'react'
import { FiMoon, FiSun } from 'react-icons/fi'

const root = () => document.documentElement

function paintBar() {
  const color = root().dataset.theme === 'dark' ? '#121215' : '#f7f7f9'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', color)
}

export function ThemeButton() {
  useEffect(paintBar, [])
  return (
    <button
      className="theme key"
      aria-label="Cambiar tema"
      title="Cambiar tema"
      onClick={() => {
        const next = root().dataset.theme === 'dark' ? 'light' : 'dark'
        root().dataset.theme = next
        try {
          localStorage.setItem('moji-theme', next)
        } catch {}
        paintBar()
      }}
    >
      <FiSun className="sun" aria-hidden />
      <FiMoon className="moon" aria-hidden />
    </button>
  )
}
