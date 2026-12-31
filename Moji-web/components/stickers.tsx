'use client'

import { motion } from 'motion/react'

const files = ['1f525', '1f49c', '1f440', '2728']

export function Stickers() {
  return (
    <div className="stickers" aria-hidden="true">
      {files.map(file => (
        <motion.img
          key={file}
          src={`/art/${file}.svg`}
          alt=""
          draggable={false}
          drag
          dragSnapToOrigin
          dragElastic={0.6}
          whileHover={{ scale: 1.16, rotate: [0, -12, 10, 0] }}
          whileTap={{ scale: 0.86 }}
          transition={{ type: 'spring', stiffness: 380, damping: 14, rotate: { duration: 0.45 } }}
        />
      ))}
      <svg className="rays" viewBox="0 0 55 56"><path d="M6 22l18 11M29 5l6 19M49 8l-1 13" /></svg>
      <svg className="loop" viewBox="0 0 105 53"><path d="M3 42C12 18 42 13 44 31S9 44 32 19 72 52 102 4" /></svg>
    </div>
  )
}
