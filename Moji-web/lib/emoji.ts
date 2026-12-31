import type { CSSProperties } from 'react'
import { shortcuts } from './shortcuts'

export type Emoji = {
  emoji: string
  label: string
  name: string
  category: string
  i: number
  words: string
}

type Row = [emoji: string, label: string, name: string, tags: string, category: string, i: number]

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[-_ ]+/g, ' ').trim()
const clean = (s: string) => s.replaceAll('\ufe0f', '')

const aliases: Record<string, Record<string, number>> = {}
for (const [word, list] of Object.entries(shortcuts)) {
  list.split(' ').forEach((e, rank) => ((aliases[clean(e)] ??= {})[word] = rank))
}

function aliasScore(item: Emoji, query: string) {
  const own = aliases[clean(item.emoji)]
  if (!own || !query) return 0
  if (Object.hasOwn(own, query)) return 120 - own[query]
  const partial = Object.keys(own)
    .filter(w => w.length > 1 && w.startsWith(query))
    .map(w => 94 - own[w] - w.length / 100)
  return Math.max(0, ...partial)
}

let loading: Promise<Emoji[]> | undefined

/** El catálogo pesa, así que se descarga aparte y una sola vez. */
export function loadEmoji() {
  return (loading ??= import('./catalog.json')
    .then(m =>
      (m.default as Row[]).map(([emoji, label, name, tags, category, i]) => {
        const flag = category === 'Flags' && label.includes(':')
        const words = norm(`${label} ${name} ${tags} ${flag ? 'bandera flag ' + label.split(':').pop() : ''}`)
        return { emoji, label, name, category, i, words }
      }),
    )
    .catch(error => {
      loading = undefined
      throw error
    }))
}

export function search(all: Emoji[], raw: string, limit = 60) {
  const query = norm(raw)
  if (!query) return []
  const parts = query.split(' ')
  const ranked: [number, Emoji][] = []
  for (const item of all) {
    const { words, label, name, emoji } = item
    if ((raw === '+1' && emoji !== '👍') || (raw === '-1' && emoji !== '👎')) continue
    const alias = aliasScore(item, query)
    if (emoji !== raw && !alias && !parts.every(p => words.includes(p))) continue
    const score =
      emoji === raw || norm(name) === query || norm(label) === query ? 100
      : words.startsWith(query + ' ') ? 95
      : words.startsWith(query) ? 90
      : words.includes(' ' + query + ' ') ? 80
      : words.includes(' ' + query) ? 60
      : 30
    ranked.push([Math.max(score, alias), item])
  }
  return ranked.sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1])
}

/** Recorta el emoji de su mosaico de 16 × 16. */
export function sprite(i: number): CSSProperties {
  return {
    backgroundImage: `url(/art/google${i >> 8}.webp)`,
    backgroundPosition: `${((i % 16) * 100) / 15}% ${(((i >> 4) % 16) * 100) / 15}%`,
  }
}
