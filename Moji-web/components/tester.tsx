'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FiCheck, FiCopy, FiTrash2 } from 'react-icons/fi'
import { useBurst } from './burst'
import { loadEmoji, search, sprite, type Emoji } from '@/lib/emoji'

type Token = { start: number; end: number; word: string }
type Menu = { token: Token; items: Emoji[] }

const rest = 'Solo tú ves lo que escribes'
const examples = [':hola', ':fuego', ':espana', ':party']

function tokenAt(el: HTMLTextAreaElement): Token | null {
  const end = el.selectionStart
  if (el.selectionEnd !== end) return null
  const found = el.value.slice(0, end).match(/(?:^|[\s([{¿¡"'“])(:([\p{L}\d_+-]{1,60}):?)$/u)
  if (!found || /^\d+$/.test(found[2])) return null
  return { start: end - found[1].length, end, word: found[2] }
}

export function Tester() {
  const input = useRef<HTMLTextAreaElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [text, setText] = useState('')
  const [menu, setMenu] = useState<Menu | null>(null)
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState(rest)
  const [copied, setCopied] = useState(false)
  const [burst, fire] = useBurst()
  const copyButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    loadEmoji().catch(() => {})
    const outside = (e: PointerEvent) => {
      if (!list.current?.contains(e.target as Node)) setMenu(null)
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      clearTimeout(timer.current)
    }
  }, [])

  function say(message: string, back = 0) {
    clearTimeout(timer.current)
    setStatus(message)
    if (back) timer.current = setTimeout(() => setStatus(rest), back)
  }

  async function suggest() {
    const el = input.current!
    if (!tokenAt(el)) return setMenu(null)
    let all: Emoji[]
    try {
      all = await loadEmoji()
    } catch {
      return say('No se pudieron cargar los emojis. Vuelve a intentarlo.')
    }
    // Mientras cargaba se ha podido seguir escribiendo.
    const token = tokenAt(el)
    if (!token) return setMenu(null)
    const items = search(all, token.word, 5)
    setIndex(0)
    setMenu(items.length ? { token, items } : null)
    if (!items.length) say('Sin resultados. Prueba otra palabra.')
  }

  function changed() {
    setText(input.current!.value)
    setCopied(false)
    say(rest)
  }

  // insertText conserva el historial de deshacer del navegador.
  function replace(value: string, start: number, end: number) {
    const el = input.current!
    el.focus({ preventScroll: true })
    el.setSelectionRange(start, end)
    if (!document.execCommand('insertText', false, value)) el.setRangeText(value, start, end, 'end')
    changed()
  }

  function choose(n: number) {
    const now = tokenAt(input.current!)
    const item = menu?.items[n]
    if (!item || !now || now.start !== menu.token.start || now.word !== menu.token.word) return setMenu(null)
    replace(item.emoji, now.start, now.end)
    setMenu(null)
    say('Insertado · ' + item.label, 1700)
  }

  function keydown(e: KeyboardEvent) {
    if (!menu || e.nativeEvent.isComposing) return
    const plain = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (plain && move) setIndex((index + move + menu.items.length) % menu.items.length)
    else if (plain && e.key === 'Escape') setMenu(null)
    else if (plain && (e.key === 'Tab' || e.key === 'Enter')) choose(index)
    else {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Tab'].includes(e.key)) setMenu(null)
      return
    }
    e.preventDefault()
  }

  function example(word: string) {
    const value = input.current!.value
    const match = value.match(/(?:^|\s)(:[\p{L}\d_+-]+:?)$/u)
    const start = match ? value.length - match[1].length : value.length
    replace((!match && value && !/\s$/.test(value) ? ' ' : '') + word, start, value.length)
    suggest()
  }

  async function copy() {
    const el = input.current!
    try {
      await navigator.clipboard.writeText(el.value)
      setCopied(true)
      loadEmoji().then(all => {
        const icons = all.filter(x => el.value.includes(x.emoji)).slice(0, 7)
        if (copyButton.current) fire(copyButton.current, icons.map(x => x.i))
      }, () => {})
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      el.focus()
      el.select()
      say('Texto seleccionado. Usa la opción Copiar.')
    }
  }

  // Coloca la lista junto al cursor, midiendo con una copia invisible del texto.
  useLayoutEffect(() => {
    if (!menu) return
    function place() {
      const el = input.current!, panel = list.current!, frame = box.current!
      const css = getComputedStyle(el)
      const mirror = document.createElement('div'), mark = document.createElement('span')
      Object.assign(mirror.style, {
        position: 'fixed', visibility: 'hidden', left: '0', top: '0', whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word', font: css.font, letterSpacing: css.letterSpacing, width: el.clientWidth + 'px',
      })
      mark.textContent = '\u200b'
      mirror.append(el.value.slice(0, menu!.token.end), mark)
      document.body.append(mirror)
      const x = mark.offsetLeft + el.offsetLeft
      const y = mark.offsetTop + el.offsetTop - el.scrollTop
      mirror.remove()

      panel.style.maxHeight = ''
      const at = y + parseFloat(css.lineHeight) + 4
      const origin = frame.getBoundingClientRect().top
      const below = (window.visualViewport?.height ?? innerHeight) - origin - at - 8
      const above = origin + y - 10
      const up = below < panel.offsetHeight && above > below
      panel.style.maxHeight = Math.max(88, Math.min(330, up ? above : below)) + 'px'
      panel.style.left = Math.max(7, Math.min(x, frame.clientWidth - panel.offsetWidth - 8)) + 'px'
      panel.style.top = (up ? y - panel.offsetHeight - 5 : at) + 'px'
    }
    place()
    const el = input.current!, viewport = window.visualViewport
    el.addEventListener('scroll', place)
    window.addEventListener('resize', place)
    viewport?.addEventListener('resize', place)
    return () => {
      el.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
      viewport?.removeEventListener('resize', place)
    }
  }, [menu])

  useEffect(() => {
    const panel = list.current, row = panel?.children[index] as HTMLElement | undefined
    if (!panel || !row) return
    if (row.offsetTop < panel.scrollTop) panel.scrollTop = row.offsetTop
    else if (row.offsetTop + row.offsetHeight > panel.scrollTop + panel.clientHeight)
      panel.scrollTop = row.offsetTop + row.offsetHeight - panel.clientHeight
  }, [index, menu])

  return (
    <>
      {burst}
      <div className="tester" ref={box} data-moji-off="">
        <textarea
          ref={input}
          rows={3}
          value={text}
          placeholder="Prueba aquí con :risa"
          aria-label="Prueba los atajos de Moji"
          aria-autocomplete="list"
          aria-controls={menu ? 'menu' : undefined}
          aria-activedescendant={menu ? 'opt' + index : undefined}
          spellCheck={false}
          autoComplete="off"
          onChange={e => {
            changed()
            if (!(e.nativeEvent as InputEvent).isComposing) suggest()
          }}
          onCompositionEnd={suggest}
          onKeyDown={keydown}
        />
        <div className="bar">
          <span role="status">{status}</span>
          {text && (
            <button
              className="round key"
              title="Borrar texto"
              aria-label="Borrar texto"
              onClick={() => {
                replace('', 0, text.length)
                setMenu(null)
              }}
            >
              <FiTrash2 aria-hidden />
            </button>
          )}
          <button ref={copyButton} className={copied ? 'main key done' : 'main key'} disabled={!text.trim()} onClick={copy}>
            <span className="swap">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={String(copied)}
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                >
                  {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
                </motion.span>
              </AnimatePresence>
            </span>
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        {menu && (
          <div className="menu" id="menu" role="listbox" aria-label="Sugerencias" ref={list}>
            {menu.items.map((item, n) => (
              <button
                key={item.emoji}
                id={'opt' + n}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={n === index}
                onMouseDown={e => e.preventDefault()}
                onPointerMove={e => {
                  if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) setIndex(n)
                }}
                onClick={() => choose(n)}
              >
                <i className="sprite" style={sprite(item.i)} />
                <span>
                  {item.label}
                  <small>:{item.name}:</small>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="examples">
        <span>Prueba con</span>
        {examples.map(word => (
          <button className="key" key={word} onClick={() => example(word)}>
            {word}
          </button>
        ))}
      </div>
    </>
  )
}
