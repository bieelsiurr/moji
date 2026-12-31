'use client'

import { motion } from 'motion/react'
import { useState } from 'react'
import { FaGoogle, FaTwitter } from 'react-icons/fa6'
import { FiSlash } from 'react-icons/fi'

const options = [
  ['none', 'Sin Moji', FiSlash],
  ['google', 'Google', FaGoogle],
  ['twitter', 'Twemoji', FaTwitter],
] as const
type Style = (typeof options)[number][0]

export function StylesDemo() {
  const [style, setStyle] = useState<Style>('google')

  function glyph(emoji: string, file: string, letters?: string) {
    if (style === 'none') return letters ? <span className="letters">{letters}</span> : <span>{emoji}</span>
    return <img key={style + file} src={`/art/${style}-${file}.webp`} alt={emoji} width={48} height={48} />
  }

  return (
    <div className="chat" data-moji-off="">
      <div className="bubbles">
        <p>Ya tengo los billetes {glyph('🇲🇽', 'mexico', 'MX')}</p>
        <p className="mine">¡No me lo creo! {glyph('😂', 'risa')}{glyph('🔥', 'fuego')}</p>
        <p>Vente, que salimos de España {glyph('🇪🇸', 'espana', 'ES')}</p>
        <p className="mine">Voy haciendo la maleta {glyph('🥳', 'fiesta')}{glyph('💜', 'amor')}</p>
      </div>
      <div className="segments" role="group" aria-label="Estilo de emoji">
        {options.map(([id, title, Icon]) => (
          <button key={id} aria-pressed={id === style} onClick={() => setStyle(id)}>
            {id === style && <motion.span className="pill" layoutId="style" transition={{ type: 'spring', stiffness: 480, damping: 34 }} />}
            <Icon aria-hidden />
            {title}
          </button>
        ))}
      </div>
    </div>
  )
}
