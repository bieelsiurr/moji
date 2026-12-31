'use client'

import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { IconType } from 'react-icons'
import { FiAward, FiBox, FiCoffee, FiFeather, FiFlag, FiHash, FiMapPin, FiSearch, FiSmile, FiUser } from 'react-icons/fi'
import { useBurst } from './burst'
import { loadEmoji, search, sprite, type Emoji } from '@/lib/emoji'

const groups: [string, string, IconType][] = [
  ['Smileys & Emotion', 'Caras', FiSmile],
  ['People & Body', 'Personas', FiUser],
  ['Animals & Nature', 'Naturaleza', FiFeather],
  ['Food & Drink', 'Comida', FiCoffee],
  ['Activities', 'Actividades', FiAward],
  ['Travel & Places', 'Viajes', FiMapPin],
  ['Objects', 'Objetos', FiBox],
  ['Symbols', 'Símbolos', FiHash],
  ['Flags', 'Banderas', FiFlag],
]
const help = 'Pulsa un emoji para copiarlo'

export function Picker() {
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [all, setAll] = useState<Emoji[]>([])
  const [failed, setFailed] = useState(false)
  const [group, setGroup] = useState(groups[0][0])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [status, setStatus] = useState(help)
  const [burst, fire] = useBurst()

  // Los mosaicos solo se descargan cuando el panel está a punto de verse.
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        loadEmoji().then(setAll, () => setFailed(true))
      },
      { rootMargin: '300px' },
    )
    watch.observe(root.current!)
    return () => {
      watch.disconnect()
      clearTimeout(timer.current)
    }
  }, [])

  const q = query.trim()
  const items = useMemo(
    () => (q ? search(all, q, 160) : all.filter(x => x.category === group)),
    [all, q, group],
  )

  function show(next: () => void) {
    next()
    setActive(0)
    grid.current!.scrollTop = 0
  }

  async function copy(item: Emoji, from: Element) {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(item.emoji)
      setStatus('Copiado · ' + item.label)
      fire(from, [item.i])
    } catch {
      setStatus('El navegador no ha dejado copiar el emoji')
    }
    timer.current = setTimeout(() => setStatus(help), 1800)
  }

  function keydown(e: KeyboardEvent) {
    const columns = getComputedStyle(grid.current!).gridTemplateColumns.split(' ').length
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key]
    if (!step) return
    e.preventDefault()
    const next = active + step
    if (next < 0 || next >= items.length) return
    setActive(next)
    ;(grid.current!.children[next] as HTMLElement).focus()
  }

  return (
    <div className="picker" ref={root} data-moji-off="">
      {burst}
      <label className="field">
        <FiSearch aria-hidden />
        <input
          type="search"
          value={query}
          placeholder="Buscar emoji"
          aria-label="Buscar emoji"
          autoComplete="off"
          spellCheck={false}
          onChange={e => show(() => setQuery(e.target.value))}
        />
      </label>
      <div className="tabs" role="group" aria-label="Categorías">
        {groups.map(([key, title, Icon]) => {
          const on = !q && key === group
          return (
            <button
              key={key}
              aria-pressed={on}
              aria-label={title}
              title={title}
              onClick={() =>
                show(() => {
                  setGroup(key)
                  setQuery('')
                })
              }
            >
              {on && <motion.span className="pill" layoutId="tab" transition={{ type: 'spring', stiffness: 480, damping: 34 }} />}
              <Icon aria-hidden />
              {on && (
                <motion.span className="name" initial={{ width: 0, opacity: 0 }} animate={{ width: 'auto', opacity: 1 }} transition={{ duration: 0.2 }}>
                  {title}
                </motion.span>
              )}
            </button>
          )
        })}
      </div>
      <div className="grid" ref={grid} onKeyDown={keydown}>
        {items.map((item, n) => (
          <button
            key={item.emoji}
            tabIndex={n === active ? 0 : -1}
            title={`${item.label} · :${item.name}:`}
            aria-label={item.label}
            onFocus={() => setActive(n)}
            onClick={e => copy(item, e.currentTarget)}
          >
            <i className="sprite" style={sprite(item.i)} />
          </button>
        ))}
        {failed && <p>No se pudieron cargar los emojis. Recarga la página.</p>}
        {all.length > 0 && !items.length && <p>Sin resultados. Prueba con otra palabra.</p>}
      </div>
      <span className="hint" role="status">
        {status}
      </span>
    </div>
  )
}
