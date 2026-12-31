'use client'

import { motion } from 'motion/react'

/** Teclas que se pulsan una vez, en orden, al aparecer en pantalla. */
export function Keys({ keys }: { keys: string[] }) {
  return (
    <div>
      {keys.map((key, n) => (
        <motion.kbd
          key={key}
          initial={{ y: 0 }}
          whileInView={{ y: [0, 5, 0] }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 0.28, delay: 0.35 + n * 0.15 }}
          whileHover={{ y: 5, transition: { duration: 0.08 } }}
        >
          {key}
        </motion.kbd>
      ))}
    </div>
  )
}
