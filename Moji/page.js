(()=>{
let active=false,host,root,session,chosen=0,results=[],pending=new Set(),timer
const ignore='script,style,noscript,svg,math,code,pre,textarea,select,option,title,[contenteditable]:not([contenteditable=false]),[role=textbox],[data-moji-glyph], [translate=no] code'
const quick=/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u
const segmenter=new Intl.Segmenter('es',{granularity:'grapheme'})
function decorate(node){
 const parent=node.parentElement
 if(!parent||!node.isConnected||!quick.test(node.data)||parent.closest(ignore)||parent.isContentEditable)return
 const text=node.data,frag=document.createDocumentFragment()
 let pos=0
 for(const {segment,index} of segmenter.segment(text)){
  if(!quick.test(segment)||segment.length===1&&!/\p{Emoji_Presentation}/u.test(segment))continue
  const item=resolveEmoji(segment)
  if(!item||!(item.flag?prefs.flags:prefs.replace&&prefs.style!=='native'))continue
  if(index>pos)frag.append(text.slice(pos,index))
  const span=document.createElement('span')
  span.dataset.mojiGlyph=''
  paint(span,{...item,emoji:segment})
  // Keep the Unicode selectable, but isolate its selection paint from the sprite.
  if(span.style.backgroundImage){
   const textLayer=document.createElement('span')
   textLayer.style.cssText='all:unset!important;opacity:0!important;display:inline-block!important;width:100%!important;height:100%!important;'
   textLayer.append(span.firstChild)
   span.append(textLayer)
  }
  span.style.setProperty('vertical-align','-0.18em','important')
  frag.append(span);pos=index+segment.length
 }
 if(pos){if(pos<text.length)frag.append(text.slice(pos));node.replaceWith(frag)}
}
function scan(n){
 if(!n.isConnected||!chrome.runtime.id)return
 if(n.nodeType===3)return decorate(n)
 if(n.nodeType!==1||n.closest(ignore))return
 const walk=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode(x){return x.nodeType===3?NodeFilter.FILTER_ACCEPT:x.matches(ignore)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP}}),list=[]
 while(walk.nextNode())if(quick.test(walk.currentNode.data))list.push(walk.currentNode)
 list.forEach(decorate)
}
const observer=new MutationObserver(records=>{
 if(!chrome.runtime.id){observer.disconnect();close();return}
 for(const r of records){
  if(r.target.parentElement?.closest('[data-moji-glyph]'))continue
  if(r.type==='characterData')pending.add(r.target)
  else for(const n of r.addedNodes)if(n.nodeType===1&&!n.hasAttribute('data-moji-glyph')||n.nodeType===3&&quick.test(n.data))pending.add(n)
 }
 if(pending.size&&!timer)timer=requestAnimationFrame(()=>{
  timer=0;if(!chrome.runtime.id)return;const work=pending;pending=new Set()
  for(const n of work)if(!work.has(n.parentElement))scan(n)
 })
})
function refresh(){
 close();observer.disconnect();pending.clear()
 active=![location.hostname,...Array.from(location.ancestorOrigins||[],o=>{try{return new URL(o).hostname}catch{return ''}})].some(d=>prefs.blocked.includes(d))
 for(const s of document.querySelectorAll('[data-moji-glyph]'))s.replaceWith(s.textContent)
 if(!active||!document.body||!prefs.flags&&!prefs.replace||!prefs.flags&&prefs.style==='native')return
 scan(document.body)
 observer.observe(document.body,{subtree:true,characterData:true,childList:true})
}
function sensitive(el){
 if(!(el instanceof HTMLElement)||el.matches(':disabled,[readonly],[aria-readonly=true]')||el.closest('[aria-autocomplete=list][aria-expanded=true],[aria-disabled=true],[data-moji-off],.monaco-editor,.cm-editor,.ace_editor'))return true
 if(/password|one-time-code|cc-|webauthn|username|transaction-/i.test(el.getAttribute('autocomplete')||''))return true
 return /password|passcode|passwd|contrase[ñn]a|c[oó]digo de (seguridad|verificaci[oó]n)|security.code|card.number|credit.card|(?:^|[\s_:-])(?:otp|pin|cvc|cvv|totp|2fa|ssn)(?:$|[\s_:-])/i.test([el.id,el.getAttribute('name'),el.getAttribute('aria-label'),el.getAttribute('placeholder')].join(' '))
}
function selectionFor(el){
 return el.getRootNode().getSelection?.()||document.getSelection()
}
// Read up to 70 UTF-16 units. Stop at block, explicit line or widget boundaries.
function suffix(el){
 const sel=selectionFor(el)
 if(!sel?.isCollapsed||!el.contains(sel.anchorNode))return
 let n=sel.anchorNode,offset=sel.anchorOffset,remaining=70,before='',pieces=[]
 const end=offset,node=n
 while(n&&remaining>0){
  if(n.nodeType===3){
   const part=n.data.slice(Math.max(0,offset-remaining),offset)
   if(part){pieces.unshift({n,offset,len:part.length});before=part+before;remaining-=part.length}
  }else if(offset>0){
   const child=n.childNodes[offset-1]
   if(child.nodeType===1&&(child.matches('br,img,hr,[contenteditable=false]')||!['inline','contents'].includes(getComputedStyle(child).display)))break
   n=child;offset=n.nodeType===3?n.length:n.childNodes.length;continue
  }
  if(n===el||!n.parentNode||n.nodeType===1&&!['inline','contents'].includes(getComputedStyle(n).display))break
  offset=Array.prototype.indexOf.call(n.parentNode.childNodes,n);n=n.parentNode
 }
 return {node,end,before,pieces}
}
function context(el){
 if(sensitive(el))return
 const plain=el instanceof HTMLTextAreaElement||el instanceof HTMLInputElement&&['text','search'].includes(el.type)
 let node,end,before,pieces
 if(plain){
  if(el.selectionStart!==el.selectionEnd)return
  end=el.selectionStart;before=el.value.slice(Math.max(0,end-70),end)
 }else if(el.isContentEditable){
  const tail=suffix(el);if(!tail)return
  ;({node,end,before,pieces}=tail)
 }else return
 const m=before.match(/(?:^|[\s([{¿¡"'“\u200B])(:([\p{L}\d_+-]{1,60}):?)$/u)
 if(!m||/^\d+$/.test(m[2]))return
 let start=end-m[1].length,first=node
 if(node){
  let index=before.length-m[1].length
  for(const p of pieces){
   if(index<p.len){first=p.n;start=p.offset-p.len+index;break}
   index-=p.len
  }
 }
 return {el,node,end,first,start,q:m[2],token:m[1]}
}
function caret({el,node,end}){
 const box=el.getBoundingClientRect()
 if(node){
  const r=document.createRange();r.setStart(node,end);r.collapse(true)
  const rect=r.getBoundingClientRect();return rect.height?rect:box
 }
 const shell=document.createElement('div'),mirror=document.createElement('div'),css=getComputedStyle(el)
 shell.style.cssText='all:initial!important;position:fixed!important;visibility:hidden!important;pointer-events:none!important;'
 shell.attachShadow({mode:'closed'}).append(mirror)
 for(const prop of ['font','letterSpacing','lineHeight','padding','border','boxSizing','textAlign','direction','wordSpacing','tabSize','textIndent','textTransform'])mirror.style[prop]=css[prop]
 Object.assign(mirror.style,{position:'fixed',left:box.left-el.scrollLeft+'px',top:box.top-el.scrollTop+'px',width:css.width,whiteSpace:el.tagName==='INPUT'?'pre':'pre-wrap',overflowWrap:'break-word'})
 const mark=document.createElement('span');mark.textContent='\u200b'
 mirror.append(el.value.slice(0,end),mark);document.documentElement.append(shell)
 const rect=mark.getBoundingClientRect();shell.remove()
 return {left:Math.max(box.left,Math.min(box.right,rect.left)),top:Math.max(box.top,rect.top),bottom:Math.min(box.bottom,rect.bottom)}
}
let closing
function close(){
 session=null
 if(!host?.isConnected||closing)return
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){host.remove();return}
 host.inert=true
 const animation=closing=root.querySelector("section").animate([{opacity:1,transform:"translateY(0) scale(1)"},{opacity:0,transform:"translateY(5px) scale(.97)"}],{duration:155,easing:"cubic-bezier(.32,0,.52,1)"})
 animation.onfinish=()=>{if(closing===animation){host.remove();closing=null}}
}
function current(){
 if(!session||!session.el.isConnected||!chrome.runtime.id)return
 const now=context(session.el)
 if(now&&['node','end','first','start','token'].every(k=>now[k]===session[k]))return now
}
function insert(index){
 const now=current(),item=results[index]
 close()
 if(item&&now&&put(now,item.emoji))remember(item)
}
// Sustituye el tramo indicado por el emoji. Devuelve si el campo lo ha aceptado.
function put({el,node,start,end,first},emoji){
 // Espacio opcional detrás, salvo que ya haya uno o no quepa.
 if(prefs.space){
  const next=node?node.nodeType===3?node.data[end]:'':el.value[end]
  if(!/\s/.test(next||'')&&(node||el.maxLength<0||el.value.length-(end-start)+emoji.length<el.maxLength))emoji+=' '
 }
 if(node){
  const r=document.createRange();r.setStart(first,start);r.setEnd(node,end)
  const s=selectionFor(el);s.removeAllRanges();s.addRange(r)
  // Slate (Discord) y CKEditor guardan su propio modelo: sin este evento solo cambiaría lo que se ve.
  if(el.matches('.ck-editor__editable,[data-slate-editor]')){
   const range=new StaticRange({startContainer:first,startOffset:start,endContainer:node,endOffset:end})
   const ev=new InputEvent('beforeinput',{bubbles:true,composed:true,cancelable:true,inputType:'insertText',data:emoji,targetRanges:[range]})
   if(!el.dispatchEvent(ev))return true
  }
 }else{
  if(el.maxLength>=0&&el.value.length-(end-start)+emoji.length>el.maxLength)return false
  el.setSelectionRange(start,end)
 }
 const prev=node?null:el.value
 if(!document.execCommand('insertText',false,emoji)){
  if(node)return false
  if(el.value===prev){
   if(!el.dispatchEvent(new InputEvent('beforeinput',{bubbles:true,composed:true,cancelable:true,data:emoji,inputType:'insertText'})))return true
   el.setRangeText(emoji,start,end,'end')
   el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,data:emoji,inputType:'insertText'}))
  }
 }
 return true
}
// Último campo usado en este marco, para insertar en él desde el panel de Moji.
let field,usedAt=0,spot
function editable(el){
 if(!(el instanceof HTMLElement))return
 if(el instanceof HTMLTextAreaElement||el instanceof HTMLInputElement)return ['textarea','text','search'].includes(el.type)?el:undefined
 if(!el.isContentEditable)return
 while(el.parentElement?.isContentEditable)el=el.parentElement
 return el
}
function noteField(e){
 const target=e.composedPath()[0],el=editable(target)
 if(el){if(el!==field)spot=null;field=el;usedAt=Date.now()}
 // En una contraseña, un correo o similar no se inserta, y tampoco en el campo anterior.
 else if(target instanceof HTMLInputElement&&!/^(button|submit|reset|checkbox|radio|range|color|file|image)$/.test(target.type)){field=spot=null;usedAt=Date.now()}
}
for(const type of ['focusin','input','pointerup'])window.addEventListener(type,noteField,true)
document.addEventListener('selectionchange',()=>{
 if(!field?.isContentEditable)return
 const s=selectionFor(field)
 if(s?.rangeCount&&field.contains(s.anchorNode)&&field.contains(s.focusNode))spot=s.getRangeAt(0).cloneRange()
})
function usable(){
 if(!field){const el=editable(document.activeElement);if(el){field=el;usedAt=1}}
 return !!field?.isConnected&&!sensitive(field)&&field.getClientRects().length>0
}
function insertFromPanel(emoji){
 if(!usable())return false
 const el=field,kept=spot
 close();el.focus({preventScroll:true})
 if(!el.isContentEditable)return put({el,start:el.selectionStart,end:el.selectionEnd},emoji)
 let r=kept
 if(!r||!el.contains(r.startContainer)||!el.contains(r.endContainer)){r=document.createRange();r.selectNodeContents(el);r.collapse(false)}
 return put({el,node:r.endContainer,end:r.endOffset,first:r.startContainer,start:r.startOffset},emoji)
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(sender.id!==chrome.runtime.id)return
 // Cada marco responde con cuándo se usó su campo; el panel elige el más reciente.
 if(m.moji==='find'){const ok=usable();if(usedAt)chrome.runtime.sendMessage({moji:'field',at:usedAt,ok,inside:document.activeElement?.tagName==='IFRAME'}).catch(()=>{})}
 else if(m.moji==='insert')reply(insertFromPanel(m.emoji))
})

function highlight(){
 root.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===chosen))
}
function open(ctx){
 results=suggestions(ctx.q,5)
 if(!ctx.node&&ctx.el.maxLength>=0)results=results.filter(x=>ctx.el.value.length-ctx.token.length+x.emoji.length<=ctx.el.maxLength)
 if(!results.length)return close()
 if(!host){
  const font=new FontFace('MojiInter','url('+chrome.runtime.getURL('Inter.woff2')+')',{weight:'100 900'});document.fonts.add(font);font.load().catch(()=>{});host=document.createElement('div');root=host.attachShadow({mode:'closed'})
  host.style.cssText='all:initial!important;position:fixed!important;z-index:2147483647!important;display:block!important;'
  const css=document.createElement('style');css.textContent="section{--z:1;zoom:var(--z);position:relative;box-sizing:content-box;width:min(286px,calc((100vw - 24px)/var(--z) - 14px));background:#fff;color:#262437;border:1px solid #8884;border-radius:24px;padding:6px;box-shadow:0 12px 44px #18142e30;font:13px MojiInter,system-ui;animation:show .13s ease-out;}main{max-height:calc(70vh/var(--z) - 42px);overflow:auto;scrollbar-width:thin;border-radius:17px}section,section.dark{background:var(--paper);color:var(--ink)}button{display:flex;align-items:center;width:100%;border:0;border-radius:17px;background:none;color:inherit;text-align:left;gap:10px;padding:8px 11px;cursor:pointer;font:inherit}button.on{background:var(--tint)}button:active{background:color-mix(in srgb,var(--accent) 26%,var(--paper))}b{font-size:21px;flex:none;max-width:60%;overflow:hidden}span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}small{display:block;opacity:.62}footer{padding:7px 10px 4px;opacity:.68;font-size:11px}i{font-style:normal;visibility:hidden}.on i{visibility:visible}#grip{position:absolute;right:-3px;bottom:-3px;width:32px;height:32px;cursor:nwse-resize;touch-action:none;opacity:.4;transition:opacity .15s}#grip:before{content:'';position:absolute;right:12px;bottom:12px;width:9px;height:9px;border:solid;border-width:0 2px 2px 0;border-radius:0 0 9px}#grip:hover,.sizing #grip{opacity:1;color:var(--accent)}.up #grip{bottom:auto;top:-3px;cursor:nesw-resize}.up #grip:before{bottom:auto;top:12px;border-width:2px 2px 0 0;border-radius:0 9px 0 0}@media(prefers-reduced-motion:no-preference){button{transition:scale .22s cubic-bezier(.3,1.6,.5,1),background .12s}button b{transition:scale .22s cubic-bezier(.3,1.6,.5,1)}button:active{scale:.965;transition-duration:.07s}button:active b{scale:.86;transition-duration:.07s}@keyframes show{from{opacity:0;transform:translateY(4px)}}}"
  const panel=document.createElement('section'),footer=document.createElement('footer');footer.textContent='↑ ↓ Elegir　 ↵ Insertar　 Esc Cerrar';const grip=document.createElement('div');grip.id='grip';panel.append(document.createElement('main'),footer,grip);root.append(css,panel);resizable(panel,grip)
 }
 if(closing){closing.cancel();closing=null}
 host.inert=false
 root.querySelector("footer").textContent=prefs.lang==="en"?"↑ ↓ Choose　 ↵ Insert　 Esc Close":"↑ ↓ Elegir　 ↵ Insertar　 Esc Cerrar"
 session=ctx;chosen=0
 root.querySelector('section').style.setProperty('--z',fitSize(prefs.size))
 root.querySelector('#grip').title=prefs.lang==='en'?'Drag to resize · Double-click to reset':'Arrastra para cambiar el tamaño · Doble clic para restablecer'
 const main=root.querySelector('main');main.replaceChildren()
 applyPalette(root.querySelector('section'))
 results.forEach((item,i)=>{
  const btn=document.createElement('button')
  const arrow=document.createElement('i');arrow.textContent='↵';btn.append(document.createElement('b'),document.createElement('span'),arrow)
  paint(btn.firstChild,item)
  const small=document.createElement('small');small.textContent=':'+(item.kind&&prefs.lang==='en'?item.phrases[1].replaceAll(' ','_'):item.name)+':'
  btn.children[1].append(displayLabel(item),small)
  btn.onpointermove=e=>{if(e.movementX||e.movementY){chosen=i;highlight()}}
  // Se inserta al soltar, para que se vea la pulsación y se pueda cancelar saliendo del botón.
  btn.onpointerdown=e=>e.stopPropagation()
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();insert(i)}
  main.append(btn)
 })
 highlight()
 place(ctx)
}
// Arrastrar la esquina libre escala el cuadro; la esquina junto al texto no se mueve.
function resizable(panel,grip){
 let drag
 // Sin esto, el campo perdería el foco y las sugerencias se cerrarían.
 panel.onmousedown=e=>{
  e.preventDefault();e.stopPropagation()
  if(e.target===grip&&e.detail===2&&chrome.runtime.id){drag=null;panel.classList.remove('sizing');save(1)}
 }
 grip.onpointerdown=e=>{
  if(e.button!==0||!session)return
  e.stopPropagation();grip.setPointerCapture(e.pointerId)
  const box=host.getBoundingClientRect()
  drag={x:e.clientX,y:e.clientY,box,up:panel.classList.contains('up'),from:fitSize(prefs.size),to:fitSize(prefs.size)}
  panel.classList.add('sizing')
 }
 grip.onpointermove=e=>{
  if(!drag)return
  const {box,up,from}=drag,dx=e.clientX-drag.x,dy=(e.clientY-drag.y)*(up?-1:1)
  drag.to=fitSize(from*(1+(dx*box.width+dy*box.height)/(box.width**2+box.height**2)))
  panel.style.setProperty('--z',drag.to)
  host.style.setProperty('left',Math.max(3,Math.min(box.left,innerWidth-host.offsetWidth-5))+'px','important')
  host.style.setProperty('top',Math.max(3,up?box.bottom-host.offsetHeight:Math.min(box.top,innerHeight-host.offsetHeight-4))+'px','important')
 }
 const save=size=>{prefs.size=size;chrome.storage.local.set({size});panel.style.setProperty('--z',size);if(session)place(session)}
 grip.onlostpointercapture=()=>{
  if(!drag)return
  const {from,to}=drag;drag=null;panel.classList.remove('sizing')
  if(to!==from&&chrome.runtime.id)save(to)
 }
}
function place(ctx){
 const rect=caret(ctx)
 const owner=ctx.el.closest('dialog[open],[popover]:popover-open')||document.fullscreenElement||document.documentElement
 if(host.parentNode!==owner)owner.append(host)
 const h=host.offsetHeight,below=innerHeight-rect.bottom,above=rect.top,down=below>=h+9||below>=above
 root.querySelector('section').classList.toggle('up',!down)
 host.style.setProperty('left',Math.max(3,Math.min(rect.left,innerWidth-host.offsetWidth-5))+'px','important')
 host.style.setProperty('top',Math.max(3,Math.min(innerHeight-h-4,down?rect.bottom+7:rect.top-h-7))+'px','important')
}
function suggest(el){
 const ctx=context(el)
 if(!ctx)return close()
 open(ctx)
 requestAnimationFrame(()=>{if(session===ctx){const updated=context(ctx.el);if(updated?.token===ctx.token)session=updated;else close()}})
}
window.addEventListener('input',e=>{
 if(!active||!prefs.complete||!e.isTrusted||e.isComposing||!chrome.runtime.id)return close()
 if(!['insertText','deleteContentBackward','deleteContentForward','insertReplacementText','insertCompositionText'].includes(e.inputType))return close()
 suggest(e.composedPath()[0])
},true)
// Editors that apply their own model transaction may cancel the native input event.
window.addEventListener('beforeinput',e=>{
 const el=e.composedPath()[0]
 if(!active||!prefs.complete||!e.isTrusted||e.isComposing||!el.isContentEditable||!['insertText','deleteContentBackward','deleteContentForward'].includes(e.inputType))return
 queueMicrotask(()=>{if(e.defaultPrevented&&chrome.runtime.id&&el.isConnected&&el.matches(':focus-within'))suggest(el)})
},true)
window.addEventListener('keyup',e=>{
 const el=e.composedPath()[0]
 if(!active||!prefs.complete||!chrome.runtime.id||!e.isTrusted||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||!el.isContentEditable)return
 if((e.key.length===1||e.key==='Backspace')&&!current())suggest(el)
},true)
window.addEventListener('keydown',e=>{
 if(!session)return
 if(!e.isTrusted||e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!current())return close()
 if(e.composedPath()[0]!==session.el)return close()
 if(!['ArrowDown','ArrowUp','Escape','Tab','Enter'].includes(e.key)){
  if(['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key)||e.ctrlKey||e.metaKey)close()
  return
 }
 e.preventDefault();e.stopImmediatePropagation()
 if(e.key==='Escape')close()
 else if(['Tab','Enter'].includes(e.key))insert(chosen)
 else {chosen=(chosen+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;highlight();root.querySelector('.on').scrollIntoView({block:'nearest'})}
},true)
window.addEventListener('compositionstart',close,true)
window.addEventListener('focusout',e=>{if(e.composedPath()[0]===session?.el)close()},true)
window.addEventListener('pointerdown',e=>{if(e.target!==host)close()},true)
window.addEventListener('blur',close)
for(const type of ['resize','scroll'])window.addEventListener(type,()=>{
 if(!session)return
 const ctx=current()
 if(!ctx)return close()
 const box=ctx.el.getBoundingClientRect()
 if(box.bottom<0||box.top>innerHeight)return close()
 place(ctx)
},true)
chrome.storage.local.get(defaults).then(p=>{Object.assign(prefs,p);refresh()})
chrome.storage.onChanged.addListener(changes=>{
 for(const k in changes)prefs[k]=changes[k].newValue??defaults[k]
 if(session){const panel=root.querySelector('section');applyPalette(panel);if('size'in changes){panel.style.setProperty('--z',fitSize(prefs.size));place(session)}}
 if(['style','flags','blocked','replace'].some(k=>k in changes))refresh()
 else if('complete'in changes)close()
})
})()

