import { Bricolage_Grotesque } from 'next/font/google'
import Link from 'next/link'
import { FiArrowUpRight } from 'react-icons/fi'

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap' })

export function Footer() {
  return (
    <footer className="bottom">
      <a className={`sign ${bricolage.className}`} href="https://bieeel.com/">
        bieeel.com
        <FiArrowUpRight aria-hidden />
      </a>
      <Link prefetch={false} href="/privacidad">Privacidad</Link>
    </footer>
  )
}
