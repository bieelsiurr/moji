// Comprueba la extensión antes de publicar. Con --notes, imprime los cambios de la versión actual.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const { version, content_scripts, icons, action } = JSON.parse(read('Moji/manifest.json'))
const section = read('CHANGELOG.md').split(/^## /m).find(part => part.split(/\r?\n/)[0].trim() === version)
const notes = section?.split(/\r?\n/).slice(1).join('\n').trim()

if (process.argv.includes('--notes')) {
  console.log(notes)
} else {
  const errors = []
  if (!/^\d+\.\d+\.\d+$/.test(version)) errors.push(`Versión no válida: ${version}`)
  if (!notes) errors.push(`Falta la versión ${version} en CHANGELOG.md`)
  for (const file of ['Moji/LEEME.txt', 'Moji/privacidad.html', 'Moji-web/app/privacidad/page.tsx'])
    if (read(file).match(/\b\d+\.\d+\.\d+\b/)?.[0] !== version) errors.push(`${file} no indica la versión ${version}`)
  for (const file of [action.default_popup, ...Object.values(icons), ...content_scripts.flatMap(s => s.js)])
    if (!existsSync(new URL('../Moji/' + file, import.meta.url))) errors.push(`Falta Moji/${file}`)
  for (const file of readdirSync(new URL('../Moji', import.meta.url)).filter(f => f.endsWith('.js')))
    try { execFileSync(process.execPath, ['--check', 'Moji/' + file], { cwd: new URL('..', import.meta.url), stdio: 'pipe' }) }
    catch (e) { errors.push(`${file}: ${e.stderr}`) }
  if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
  console.log(`Moji ${version} lista`)
}
