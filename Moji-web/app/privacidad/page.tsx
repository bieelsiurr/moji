import type { Metadata } from 'next'
import Link from 'next/link'
import { FiArrowLeft } from 'react-icons/fi'

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Qué información usa la extensión Moji, qué guarda y durante cuánto tiempo.',
}

export default function Privacy() {
  return (
    <main className="doc policy">
      <Link prefetch={false} className="back key" href="/"><FiArrowLeft aria-hidden />Volver a la demo</Link>
      <h1>Política de privacidad</h1>
      <small>Extensión de escritorio · Versión 1.8.1 · 31 de diciembre de 2026</small>
      <aside>Moji procesa el texto en tu navegador. No lo envía a nuestros servidores ni a terceros. No requiere cuenta y no incorpora publicidad, analítica ni seguimiento.</aside>
      <h2>Qué información utiliza</h2>
      <p>En las páginas compatibles en las que esté activa, Moji analiza el texto visible y los cambios del documento para detectar emojis y banderas. Para poder mostrarlos, también puede recorrer texto del documento que no esté en pantalla. El cambio de diseño es local.</p>
      <p>Al escribir en un campo compatible, Moji consulta el texto anterior al cursor para encontrar atajos como <code>:risa</code>. Busca en los últimos 70 caracteres UTF-16 y puede medir el texto anterior al cursor para colocar las sugerencias. El texto y las consultas de búsqueda no se guardan en el historial de Moji. Se excluyen los campos de contraseña y otros campos identificados como sensibles. Un editor personalizado puede no identificarlos correctamente.</p>
      <p>Si eliges una sugerencia, Moji inserta el emoji en el editor de la página. Si pulsas un emoji en el panel, lo inserta en el último campo de texto que hayas usado en la página, lo copia al portapapeles del sistema o lo guarda como favorito, según el gesto que tengas configurado. Si no hay un campo disponible, lo copia. Moji no lee el portapapeles. La página puede procesar lo que escribas en ella y el sistema puede conservar el historial del portapapeles según tu configuración.</p>
      <h2>Permisos del navegador</h2>
      <ul>
        <li><b>Acceso a páginas HTTP y HTTPS y sus marcos compatibles.</b> Permite aplicar estilos y mostrar sugerencias donde escribes. Moji compara el dominio de la página y, cuando están disponibles, los dominios de sus marcos superiores con tu lista de exclusiones.</li>
        <li><b>Pestaña activa (activeTab).</b> Al abrir el panel, Moji consulta la dirección de la pestaña para mostrar su dominio y permitirte desactivarlo. No conserva la dirección completa ni un historial de navegación.</li>
        <li><b>Atajo de teclado.</b> Moji consulta la combinación asignada a la extensión y abre la configuración de atajos del navegador si se lo pides. El navegador gestiona ese atajo.</li>
        <li><b>Almacenamiento (storage).</b> Moji utiliza <code>chrome.storage.local</code> en el perfil del navegador. La extensión no sincroniza estos datos con un servidor.</li>
      </ul>
      <h2>Qué se guarda y durante cuánto tiempo</h2>
      <ul>
        <li>Idioma, estado de la guía inicial, estilo, colores, tamaño de las sugerencias, tema, tono de piel, gestos del panel y funciones activadas, hasta que los cambies o desinstales Moji.</li>
        <li>Dominios que desactivas, hasta que vuelvas a activarlos o desinstales Moji.</li>
        <li>Emojis favoritos, hasta que los quites o desinstales Moji.</li>
        <li>Hasta 32 emojis recientes, sin el mensaje que los rodeaba. Los nuevos sustituyen a los más antiguos. Puedes borrarlos en Ajustes → Borrar recientes.</li>
      </ul>
      <p>Para borrar todos los datos locales de la extensión, desinstálala desde el administrador de extensiones. Recarga las páginas abiertas para retirar los cambios visuales. La desinstalación no borra el contenido que hayas enviado a otras personas o copiado al portapapeles.</p>
      <h2>Uso limitado y contacto</h2>
      <p>Moji utiliza la información recibida de las API del navegador solo para las funciones descritas. No vende, transfiere ni utiliza esos datos para crear perfiles. El uso de información recibida de las API de Google se ajusta a la <a href="https://developer.chrome.com/docs/webstore/program-policies/policies">política de datos de usuario de Chrome Web Store</a>, incluidas las restricciones de uso limitado.</p>
      <p>Para consultas de privacidad, escribe a <a href="mailto:hola@bieeel.com">hola@bieeel.com</a>. Si cambia el tratamiento de los datos, actualizaremos esta página y su fecha.</p>
      <a className="small" href="/licencias.txt">Licencias de terceros</a>
    </main>
  )
}
