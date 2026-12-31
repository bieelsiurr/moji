import Link from 'next/link'
import { FiDownload } from 'react-icons/fi'
import { Address } from '@/components/address'
import { Headline } from '@/components/headline'
import { Keys } from '@/components/keys'
import { Picker } from '@/components/picker'
import { Stickers } from '@/components/stickers'
import { StylesDemo } from '@/components/styles-demo'
import { Tester } from '@/components/tester'

const repo = 'https://github.com/bieelsiurr/moji'

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <Stickers />
          <Headline />
          <p className="intro">
            Escribe <strong>:</strong> y una palabra. Moji te sugiere el emoji.
          </p>
          <Tester />
        </div>
      </section>

      <section className="how" id="como">
        <h2>Sin soltar el teclado</h2>
        <ol>
          <li>
            <Keys keys={[':', 'r', 'i', 's', 'a']} />
            <h3>Escribe</h3>
            <p>Al empezar un mensaje o después de un espacio. En inglés también vale, con <b>:joy</b>.</p>
          </li>
          <li>
            <Keys keys={['↑', '↓']} />
            <h3>Elige</h3>
            <p>Muévete por la lista con las flechas, o usa el ratón o el dedo.</p>
          </li>
          <li>
            <Keys keys={['Intro', 'Tab']} />
            <h3>Inserta</h3>
            <p>Cualquiera de las dos pone el emoji en tu texto. Con <b>Esc</b> cierras la lista.</p>
          </li>
        </ol>
      </section>

      <section className="explore" id="panel">
        <div>
          <h2>¿No te sale la palabra?</h2>
          <p>Busca con la vista. El panel de la extensión reúne todos los emojis por categorías, con tus recientes y tus favoritos a mano.</p>
          <p>Este de aquí también funciona. Pulsa uno y pégalo donde quieras.</p>
        </div>
        <Picker />
      </section>

      <section className="looks">
        <StylesDemo />
        <div>
          <h2>Los emojis, como a ti te gustan</h2>
          <p>Cambia el dibujo de los emojis en las páginas que lees. Solo lo ves tú: el mensaje que envías no cambia.</p>
          <p>Y si usas Windows, verás las banderas de los países en vez de dos letras.</p>
        </div>
      </section>

      <section className="install" id="instalar">
        <div>
          <img src="/icon.svg" width={72} height={72} alt="" />
          <h2>Ponlo en tu navegador</h2>
          <p>Para Chrome y otros navegadores basados en Chromium, en ordenador. Es gratis.</p>
          <a className="key get" href={`${repo}/releases/latest/download/Moji.zip`}>
            <FiDownload aria-hidden />
            Descargar Moji
          </a>
          <p className="phone">Abre esta página en tu ordenador para descargarlo.</p>
          <p className="fine">Última versión, ZIP de 18 MB. <a href={repo}>Código en GitHub</a></p>
        </div>
        <ol>
          <li>
            <h3>Descomprime el ZIP</h3>
            <p>Guarda la carpeta donde no la vayas a borrar. Si desaparece, Moji deja de funcionar.</p>
          </li>
          <li>
            <h3>Abre las extensiones</h3>
            <p>Pega <Address /> en la barra de direcciones y activa el <b>modo de desarrollador</b>.</p>
          </li>
          <li>
            <h3>Carga la carpeta</h3>
            <p>Pulsa <b>Cargar descomprimida</b> y elige la carpeta Moji, la que tiene dentro <b>manifest.json</b>.</p>
          </li>
          <li>
            <h3>Recarga y escribe :risa</h3>
            <p>Recarga las pestañas que ya tenías abiertas. Para tenerlo a mano, fija Moji desde el icono del puzle.</p>
          </li>
        </ol>
        <p className="notes">
          Pide acceso a las páginas para poder sugerirte emojis donde escribes, y no envía tu texto a ningún sitio. Lo explicamos en la{' '}
          <Link prefetch={false} href="/privacidad">política de privacidad</Link>. Como no viene de Chrome Web Store, no se actualiza sola: para tener la última versión, vuelve a descargarla aquí.
        </p>
      </section>
    </main>
  )
}
