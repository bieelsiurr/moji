'use client'

import { useEffect, useState } from 'react'
import { FiCheck, FiCopy } from 'react-icons/fi'

const address = 'chrome://extensions'

/** Las webs no pueden enlazar a chrome://, así que la dirección se copia. */
export function Address() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(id)
  }, [copied])
  return (
    <button
      className="address"
      aria-label={copied ? 'Dirección copiada' : `Copiar ${address}`}
      onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true), () => {})}
    >
      {address}
      {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
    </button>
  )
}
