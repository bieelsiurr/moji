'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

const pairs = [
  { word: ':risa', file: '1f602', label: 'carcajada' },
  { word: ':fuego', file: '1f525', label: 'fuego' },
  { word: ':ojos', file: '1f440', label: 'ojos' },
  { word: ':brillo', file: '2728', label: 'brillos' },
]

export function Headline() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (!document.hidden) setN(x => (x + 1) % pairs.length)
    }, 3200)
    return () => clearInterval(id)
  }, [])
  const { word, file } = pairs[n]
  return (
    <h1 aria-label="De :risa a 😂">
      <span aria-hidden="true">
        De{' '}
        <em>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.b
              key={word}
              initial={{ y: '.5em', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-.5em', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            >
              {word}
            </motion.b>
          </AnimatePresence>
          <svg viewBox="0 0 240 22" preserveAspectRatio="none">
            <path d="M4 17Q87 -3 235 9 Q150 4 52 19" />
          </svg>
        </em>{' '}
        a <img key={file} src={`/art/${file}.svg`} alt="" width={100} height={100} />
      </span>
    </h1>
  )
}
