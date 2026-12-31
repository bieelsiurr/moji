const $=s=>document.querySelector(s), grid=$('#grid'),query=$('#query'),hint=$('#hint');let help=hint.textContent
function save(k,v){
 prefs[k]=v;chrome.storage.local.set({[k]:v})
}
function message(text){
 clearTimeout(timeout);hint.textContent=tr(text)
 timeout=setTimeout(()=>hint.textContent=help,1800)
}
function button(container,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;container.append(b);return b
}
let timeout
const emojiGroups=[
 ['recent','Recientes','M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v5l3 2'],
 ['fav','Favoritos','M12 21 3.5 12C-2 5 7 0 12 7 17 0 26 5 20.5 12Z'],
 ['Smileys & Emotion','Caras y emociones','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 6 8 0M9 8v1M15 8v1'],
 ['People & Body','Personas y gestos','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7Z'],
 ['Animals & Nature','Animales y naturaleza','M12 12c-4 0-10 10-4 9l4-1 4 1c6 1 0-9-4-9ZM4 8a1.6 2 0 1 0 .1 0M9 3a1.6 2.5 0 1 0 .1 0M15 3a1.6 2.5 0 1 0 .1 0M20 8a1.6 2 0 1 0 .1 0'],
 ['Food & Drink','Comida y bebida','M12 8C1 2 2 15 7 21c1 1 3-1 5-1s4 2 5 1C22 15 23 2 12 8ZM12 6q0-4 5-4-1 4-5 4Z'],
 ['Activities','Actividades','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2v20M5 5q6 7 0 14M19 5q-6 7 0 14'],
 ['Travel & Places','Viajes y lugares','M2 11l8-2 6-6q5-3 4 2l-5 6 1 8-2 2-4-7-5 3-1 3-2-2 1-4 4-2Z'],
 ['Objects','Objetos','M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4'],
 ['Symbols','Símbolos','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'],
 ['Flags','Banderas','M5 22V4c6-5 9 4 16 0v11c-7 4-10-5-16 0']
]
const own=emojiGroups.slice(0,2)
const kinds={emoji:'Emojis',kaomoji:'Kaomojis',symbol:'Símbolos'}
const allGroups={emoji:emojiGroups,
 kaomoji:[...own,['happy','Felices','^‿^'],['love','Amor','♥'],['sad','Tristes','T_T'],['angry','Enfadados','>_<'],['surprise','Sorpresa','O_O'],['gesture','Gestos','ツ'],['animals','Animales','ʕ•ᴥ•ʔ']],
 symbol:[...own,['arrows','Flechas','→'],['math','Matemáticas','±'],['numbers','Números','½'],['money','Monedas y marcas','€'],['punctuation','Puntuación','«»'],['shapes','Formas','★'],['letters','Letras','Ω']]}
let mode='emoji',groups=emojiGroups
const nav=$('nav'), noMotion=matchMedia('(prefers-reduced-motion: reduce)')
let panels=[],dirty=false
function track(){
 const current=panels.filter(p=>p.offsetTop<=grid.scrollTop+16).at(-1)||panels[0]
 for(const b of nav.children)b.classList.toggle('on',b.dataset.key===current?.dataset.key)
}
grid.onscroll=track
function setupModes(){
 for(const [id,title] of Object.entries(kinds)){
  const b=button($('#modes'),tr(title),()=>{
   if(id===mode)return
   mode=id;groups=allGroups[id]
   for(const node of $('#modes').children)node.setAttribute('aria-pressed',String(node===b))
   setupNav();draw()
   motion(grid,{opacity:[.4,1],transform:['translateY(5px)','translateY(0px)']},.2)
  })
  b.setAttribute('aria-pressed',String(id===mode))
 }
}
function setupNav(){
 nav.replaceChildren()
 for(const [key,title,path] of groups){
  const b=button(nav,'',()=>{
   if(query.value||dirty){query.value='';draw()}
   const target=panels.find(x=>x.dataset.key===key)
   if(!target)return message(key==='fav'?favHelp():mode==='emoji'?'Aún no has usado ningún emoji':'Todavía no hay nada aquí')
   const y=target.offsetTop
   if(Math.abs(y-grid.scrollTop)>grid.clientHeight){
    grid.scrollTo({top:y,behavior:'instant'})
    if(!noMotion.matches)grid.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:160,easing:'ease-out'})
   }else grid.scrollTo({top:y,behavior:noMotion.matches?'instant':'smooth'})
  })
  b.dataset.key=key;b.title=tr(title);b.setAttribute('aria-label',tr(title))
  if(!/^M/.test(path)){b.textContent=path;b.classList.add('glyph');b.classList.toggle('one',path.length===1);continue}
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
 }
}
// Flechas para moverse por la cuadrícula, conservando la columna entre secciones.
function moveFocus(e){
 const now=e.target.closest('button'),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key],vertical=/Up|Down/.test(e.key)
 if(!now||!delta)return
 e.preventDefault()
 const chunks=[...grid.querySelectorAll('.chunk')],at=chunks.indexOf(now.parentElement),cells=now.parentElement.children,cols=+now.parentElement.dataset.cols
 const i=Array.prototype.indexOf.call(cells,now),column=i%cols,lastRow=Math.floor((cells.length-1)/cols)
 let target=cells[i+(vertical?delta*cols:delta)]
 if(!target&&vertical&&delta>0&&Math.floor(i/cols)<lastRow)target=cells[cells.length-1]
 if(!target){
  const next=chunks[at+delta]
  if(!next){if(delta<0)query.focus();return}
  if(next.render){lazy.unobserve(next);next.render();next.render=null}
  const n=next.children.length,size=+next.dataset.cols,there=Math.min(column,size-1)
  target=next.children[!vertical?delta>0?0:n-1:delta>0?Math.min(there,n-1):Math.min(Math.floor((n-1)/size)*size+there,n-1)]
 }
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
}
// Qué hace cada gesto sobre un emoji. Se elige en Ajustes.
const gestures={click:'Clic',menu:'Clic derecho',shift:'Mayús + clic'}
const actions={insert:['Insertar','inserta'],copy:['Copiar','copia'],fav:['Favorito','guarda']}
function updateHelp(){
 help=Object.entries(gestures).map(([k,name])=>tr(name)+': '+tr(actions[prefs[k]][1])).join(' · ')
 clearTimeout(timeout);hint.textContent=help
}
function favHelp(){
 const k=Object.keys(gestures).find(k=>prefs[k]==='fav')
 return k?tr(gestures[k])+tr(' en un emoji para guardarlo'):'Elige en Ajustes un gesto para guardar favoritos'
}
let tab
const wait=ms=>new Promise(done=>setTimeout(done,ms))
// Pregunta a los marcos de la página cuál tiene el campo usado más recientemente.
async function findField(){
 if(!tab)return
 let best
 const listen=(m,sender)=>{if(m.moji==='field'&&sender.tab?.id===tab.id&&(!best||m.at>best.at))best={at:m.at,ok:m.ok,inside:m.inside,frame:sender.frameId}}
 chrome.runtime.onMessage.addListener(listen)
 try{await chrome.tabs.sendMessage(tab.id,{moji:'find'})}catch{}
 // Si el foco está dentro de un marco, espera a que ese marco responda.
 for(let i=0;i<(best?.inside?12:4)&&(!best||best.inside);i++)await wait(25)
 if(best)await wait(25)
 chrome.runtime.onMessage.removeListener(listen)
 return best
}
async function insertInPage(emoji){
 const best=await findField()
 if(!best?.ok)return false
 try{return await chrome.tabs.sendMessage(tab.id,{moji:'insert',emoji},{frameId:best.frame})===true}catch{return false}
}
let queue=Promise.resolve()
function act(action,item,key){
 if(action==='fav')return toggleFavorite(item,key)
 // En cola, para que varios clics seguidos entren en orden.
 queue=queue.then(async()=>{
  if(action==='insert'&&await insertInPage(item.emoji)){remember(item);dirty=true;message(tr('Insertado · ')+displayLabel(item));return}
  try{
   await navigator.clipboard.writeText(item.emoji);remember(item);dirty=true
   message(action==='insert'?'No hay dónde escribir: lo he copiado':tr('Copiado · ')+displayLabel(item))
  }catch{message('No se pudo copiar. Vuelve a abrir Moji.')}
 })
}
function toggleFavorite(item,key){
 const remove=prefs.fav.includes(item.emoji)
 save('fav',remove?prefs.fav.filter(x=>x!==item.emoji):[item.emoji,...prefs.fav])
 message(remove?'Quitado de favoritos':'Guardado en favoritos')
 dirty=true
 for(const node of grid.querySelectorAll('button'))if(node.dataset.emoji===item.emoji)node.classList.toggle('saved',!remove)
 if(key==='fav'&&remove){const y=grid.scrollTop;draw();grid.scrollTop=y}
}
function setupGestures(){
 for(const select of document.querySelectorAll('#gestures select')){
  const k=select.dataset.key
  for(const [value,[label]] of Object.entries(actions))select.add(new Option(tr(label),value,false,value===prefs[k]))
  select.onchange=()=>{save(k,select.value);updateHelp()}
 }
 updateHelp()
}
function draw(){
 lazy.disconnect();dirty=false;grid.replaceChildren();panels=[]
 const q=query.value.trim(),items=q||mode==='emoji'?search(q,Infinity):[]
 const listOf=key=>['recent','fav'].includes(key)?prefs[key].map(resolveItem).filter(x=>x&&(x.kind||'emoji')===mode):
  mode==='emoji'?items.filter(x=>x.category===key||key==='People & Body'&&x.category==='Component'):texts.filter(x=>x.kind===mode&&x.category===key)
 // Al buscar, primero la pestaña abierta y debajo lo que haya en las otras.
 const sections=q?[mode,...Object.keys(kinds).filter(k=>k!==mode)].map(k=>[k,k===mode?'Resultados':kinds[k],k==='emoji'?items:searchText(q,k)]):groups.map(([key,title])=>[key,title,listOf(key)])
 for(const [key,title,list] of sections){
  if(!list.length)continue
  const panel=document.createElement('article'),heading=document.createElement('h2')
  panel.dataset.key=key;heading.textContent=tr(title)
  panel.append(heading);grid.append(panel);panels.push(panel)
  const kind=list[0].kind||'emoji',cols=kind==='kaomoji'?3:8,step=cols*8
  for(let n=0;n<list.length;n+=step){
   const chunk=document.createElement('div'),part=list.slice(n,n+step)
   chunk.className='chunk';chunk.dataset.kind=kind;chunk.dataset.cols=cols;chunk.style.height=Math.ceil(part.length/cols)*44+'px'
   panel.append(chunk)
   const render=()=>{
    for(const item of part){
     const b=button(chunk,'',e=>act(prefs[e.shiftKey?'shift':'click'],item,key))
     const glyph=document.createElement('span');paint(glyph,item);b.append(glyph)
     b.title=displayLabel(item)+(item.kind?'':' · :'+item.name+':')
     b.setAttribute('aria-label',b.title)
     b.dataset.emoji=item.emoji
     b.classList.toggle('saved',prefs.fav.includes(item.emoji))
     b.oncontextmenu=e=>{e.preventDefault();act(prefs.menu,item,key)}
    }
   }
   if(panels.length===1&&n===0)render()
   else {chunk.render=render;lazy.observe(chunk)}
  }
 }
 if(!panels.length)grid.innerHTML='<p>'+tr('Sin resultados. Prueba con otra palabra.')+'</p>'
 grid.scrollTop=0;track()
}
const lazy=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected&&target.render){
  lazy.unobserve(target);target.render();target.render=null
 }
},{root:grid,rootMargin:'250px'})
const layer=$('#layer'), card=$('#card'), styleBtn=$('#style'), configBtn=$('#config')
let opened='',epoch=0
function motion(el,frames,duration=.24,delay=0){
 return MojiMotion.animate(el,frames,{duration:noMotion.matches?0:duration,delay:noMotion.matches?0:delay,ease:[.2,.82,.22,1]})
}
function refreshGrid(){
 const y=grid.scrollTop
 draw();grid.scrollTop=y;track()
}
function styleButtons(){
 styleBtn.querySelector('span').textContent=tr(styles[prefs.style])
 paint(styleBtn.querySelector('b'),resolveEmoji('😍'),prefs.style)
 $('#styles').replaceChildren()
 for(const [id,title] of Object.entries(styles)){
  const b=button($('#styles'),tr(title),()=>{
   if(id!==prefs.style){
    save('style',id);refreshGrid()
    styleBtn.querySelector('span').textContent=tr(title)
    paint(styleBtn.querySelector('b'),resolveEmoji('😍'),id)
    for(const node of $('#styles').children)node.setAttribute('aria-pressed',String(node===b))
    motion(styleBtn.querySelector('b'),{transform:['scale(.72)','scale(1.18)','scale(1)']},.3)
    message(tr('Estilo · ')+tr(title))
   }
   hidePanel()
  })
  const samples=document.createElement('div')
  for(const s of ['😂','🥰','🔥','👍']){
   const icon=document.createElement('span');paint(icon,resolveEmoji(s),id);samples.append(icon)
  }
  b.append(samples,document.createElement('i'))
  b.setAttribute('aria-label',tr(title))
  b.setAttribute('aria-pressed',String(prefs.style===id))
 }
}
function hidePanel(){
 if(!opened)return
 const token=++epoch, trigger=$('#'+opened)
 opened=''
 trigger.setAttribute('aria-expanded','false')
 $('main').inert=false;trigger.focus({preventScroll:true})
 layer.inert=true
 const exit=(node,frames)=>MojiMotion.animate(node,frames,{duration:noMotion.matches?0:.205,ease:[.32,0,.52,1]})
 exit(card,{transform:'translateY(-12px) scale(.94)',opacity:0})
 return exit(layer,{opacity:0}).then(()=>{if(token===epoch)layer.hidden=true})
}
function showPanel(kind){
 if(opened===kind)return hidePanel()
 const swap=!!opened
 epoch++;opened=kind
 const style=kind==='style'
 styleBtn.setAttribute('aria-expanded',String(style))
 configBtn.setAttribute('aria-expanded',String(kind==='config'))
 layer.hidden=false;layer.inert=false;$('main').inert=true
 $('#styles').hidden=!style;$('#settings').hidden=kind!=='config'
 paletteButton.setAttribute('aria-expanded',String(kind==='palette'))
 $('#colors').hidden=kind!=='palette'
 if(kind==='palette'){updateColors();paint($('#demo strong'),resolveEmoji('😂'))}
 $('#heading').textContent=tr(style?'Estilo de emoji':kind==='palette'?'Aspecto':'Ajustes')
 card.classList.toggle('compact',style)
 if(style)styleButtons()
 motion(layer,{opacity:[swap?1:0,1]},.18)
 motion(card,{transform:[swap?'translateY(-4px) scale(.98)':'translateY(-12px) scale(.91)','translateY(0px) scale(1)'],opacity:[.3,1]},.26)
 if(style)Array.from($('#styles').children).forEach((el,i)=>motion(el,{opacity:[0,1],transform:['translateY(6px)','translateY(0px)']},.19,i*.018))
 $('#dismiss').focus({preventScroll:true})
}
function options(selector,key,entries){
 const target=$(selector)
 entries.forEach(([value,label],i)=>{
  const b=button(target,key==='tone'?'':tr(label),()=>{
   save(key,value)
   for(const node of target.children)node.setAttribute('aria-pressed',String(node===b))
   if(key==='tone')refreshGrid()
   else updateColors()
   motion(b,{transform:['scale(.93)','scale(1)']},.2)
  })
  b.setAttribute('aria-pressed',String(value===prefs[key]))
  b.title=tr(label);b.setAttribute('aria-label',tr(label))
  if(key==='tone')b.style.setProperty('--swatch',['#ffca28','#f8dfc7','#ebbe91','#c88e59','#986341','#603b2c'][i])
 })
}
function bindPanels(){
 styleBtn.onclick=()=>showPanel('style')
 configBtn.onclick=()=>showPanel('config')
 $('#dismiss').onclick=hidePanel
 layer.onclick=e=>{if(e.target===layer)hidePanel()}
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();hidePanel()}
 },true)
 options('#theme','theme',[['auto','Sistema'],['light','Claro'],['dark','Oscuro']])
 options('#tone','tone',['Por defecto','Claro','Medio claro','Medio','Medio oscuro','Oscuro'].map((l,i)=>[i,l]))
}


const paletteButton=$('#palette')
const choices=[['Naranja','#ff6a1a'],['Violeta','#6942ed'],['Azul','#007aff'],['Turquesa','#0d9488'],['Verde','#42b75c'],['Ámbar','#ffb020'],['Rosa','#ec4899'],['Grafito','#464654']]
function updateColors(){
 const colors=applyPalette(document.body)
 document.documentElement.style.setProperty('background',colors.rim)
 document.body.classList.toggle('dark',dark())
 for(const row of document.querySelectorAll('.colorRow')){
  const k=row.dataset.key==='accent'?'accent':dark()?'night':'day'
  row.querySelector('[type=color]').value=prefs[k]
  const input=row.querySelector('[type=text]')
  if(input!==document.activeElement)input.value=prefs[k].toUpperCase()
 }
 $('#modeLabel').textContent=tr(dark()?'Fondo oscuro':'Fondo claro')
 for(const b of $('#swatches').children)b.setAttribute('aria-pressed',String(b.dataset.value===prefs.accent))
}
function updateSize(){
 const z=fitSize(prefs.size),range=$('#size')
 range.value=Math.round(z*100);$('#sizeValue').textContent=Math.round(z*100)+'%'
 range.style.setProperty('--fill',(z-sizeLimits[0])/(sizeLimits[1]-sizeLimits[0])*100+'%')
 $('#demo>div').style.zoom=z
}
function setupColors(){
 for(const [name,value] of choices){
  const b=button($('#swatches'),'',()=>{save('accent',value);updateColors();motion(b,{transform:['scale(.8)','scale(1)']},.2)})
  b.title=tr(name);b.setAttribute('aria-label',tr(name));b.dataset.value=value;b.style.background=value
 }
 for(const row of document.querySelectorAll('.colorRow')){
  const picker=row.querySelector('[type=color]'),input=row.querySelector('[type=text]')
  const set=value=>{
   const key=row.dataset.key==='accent'?'accent':dark()?'night':'day'
   if(/^#?[0-9a-f]{6}$/i.test(value)){save(key,'#'+value.slice(-6).toLowerCase());updateColors()}
  }
  picker.oninput=()=>set(picker.value)
  input.oninput=()=>set(input.value.trim())
  input.onfocus=()=>input.select()
  input.onblur=()=>input.value=picker.value.toUpperCase()
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 }
 $('#resetColors').onclick=()=>{const look={...colorDefaults,size:1};Object.assign(prefs,look);chrome.storage.local.set(look);updateColors();updateSize()}
 $('#size').oninput=e=>{prefs.size=e.target.value/100;updateSize()}
 $('#size').onchange=()=>save('size',prefs.size)
 updateSize()
 paletteButton.onclick=()=>showPanel('palette')
 matchMedia('(prefers-color-scheme: dark)').onchange=updateColors
 updateColors()
}

async function startPicker(){
 locale()
 $('#lang').value=prefs.lang
 $('#lang').onchange=async e=>{await chrome.storage.local.set({lang:e.target.value});location.reload()}
 $('#binding').textContent=shortcut||tr('Sin asignar')
 $('#change').onclick=()=>chrome.tabs.create({url:'chrome://extensions/shortcuts'})
 $('#guide').onclick=async()=>{await hidePanel();startWizard(true)}
 const theme=()=>document.body.classList.toggle('dark',dark())
 theme();setupColors();styleButtons()
 setupModes();setupNav()
 query.oninput=draw
 query.onkeydown=e=>{
  if(e.key==='Enter'&&query.value.trim())$('#grid button')?.click()
  if(e.key==='ArrowDown'){e.preventDefault();$('#grid button')?.focus()}
 }
 grid.onkeydown=moveFocus
 draw()
 bindPanels();setupGestures()
 for(const id of ['complete','space','flags','replace']){
  const el=$('#'+id);el.checked=prefs[id];el.onchange=()=>save(id,el.checked)
 }
 $('#clear').onclick=e=>{save('recent',[]);refreshGrid();e.target.textContent=tr('Historial borrado');setTimeout(()=>e.target.textContent=tr('Borrar recientes'),1800)}
 const [current]=await chrome.tabs.query({active:true,currentWindow:true})
 tab=current
 if(/^https?:/.test(current?.url)){
  const domain=new URL(current.url).hostname
  $('#siteLabel').hidden=false;$('#site').textContent=tr('Activar en ')+domain
  $('#enabled').checked=!prefs.blocked.includes(domain)
  $('#enabled').onchange=e=>save('blocked',e.target.checked?prefs.blocked.filter(x=>x!==domain):[...prefs.blocked,domain])
 }
}

