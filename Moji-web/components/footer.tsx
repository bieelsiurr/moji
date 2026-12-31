import { Bricolage_Grotesque } from 'next/font/google'
import Link from 'next/link'
import { FiArrowUpRight, FiGithub } from 'react-icons/fi'

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap' })

export function Footer() {
  return (
    <footer className="bottom">
      <a className={`sign ${bricolage.className}`} href="https://bieeel.com/">
        bieeel.com
        <FiArrowUpRight aria-hidden />
      </a>
      <a className="source" href="https://github.com/bieelsiurr/moji">
        <FiGithub aria-hidden />
        <span>Moji es open source <small>AGPL-3.0</small></span>
      </a>
      <Link prefetch={false} href="/privacidad">Privacidad</Link>
    </footer>
  )
}
