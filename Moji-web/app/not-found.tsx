import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="doc">
      <h1>Aquí no hay nada</h1>
      <p>La página que buscas no existe o ha cambiado de sitio.</p>
      <Link prefetch={false} className="back key" href="/">Volver a la demo</Link>
    </main>
  )
}
