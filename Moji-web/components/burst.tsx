'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { sprite } from '@/lib/emoji'

type Bit = { id: number; i: number; x: number; y: number; dx: number; dy: number; turn: number }

/** Emojis que saltan desde un elemento al copiar. */
export function useBurst() {
  const next = useRef(0)
  const still = useReducedMotion()
  const [bits, setBits] = useState<Bit[]>([])

  const fire = useCallback((from: Element, icons: number[]) => {
    if (still || !icons.length) return
    const r = from.getBoundingClientRect()
    const count = 7
    setBits(old => [
      ...old,
      ...Array.from({ length: count }, (_, n) => ({
        id: next.current++,
        i: icons[n % icons.length],
        x: r.left + r.width / 2 - 14,
        y: r.top + r.height / 2 - 14,
        dx: (n - (count - 1) / 2) * 24 + (Math.random() - 0.5) * 16,
        dy: -60 - Math.random() * 60,
        turn: (Math.random() - 0.5) * 120,
      })),
    ])
  }, [still])

  const layer = bits.length > 0 && createPortal(
    <AnimatePresence>
      {bits.map(b => (
        <motion.i
          key={b.id}
          className="sprite bit"
          style={{ ...sprite(b.i), left: b.x, top: b.y }}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
          animate={{ x: b.dx, y: [0, b.dy, b.dy + 70], rotate: b.turn, scale: 1, opacity: [1, 1, 0] }}
          transition={{ duration: 0.85, ease: 'easeOut', y: { duration: 0.85, times: [0, 0.45, 1], ease: ['easeOut', 'easeIn'] } }}
          onAnimationComplete={() => setBits(old => old.filter(x => x.id !== b.id))}
        />
      ))}
    </AnimatePresence>,
    document.body,
  )
  return [layer, fire] as const
}
