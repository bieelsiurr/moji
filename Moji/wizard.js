const translations={'Privacidad':'Privacy',
 'Cambiar estilo':'Change style','Aspecto':'Appearance','Tamaño de las sugerencias':'Suggestion size','Ajustes':'Settings','Buscar':'Search','Tipo':'Type','Emojis':'Emoji','Kaomojis':'Kaomoji','Felices':'Happy','Amor':'Love','Tristes':'Sad','Enfadados':'Angry','Sorpresa':'Surprise','Gestos':'Gestures','Animales':'Animals','Flechas':'Arrows','Matemáticas':'Math','Números':'Numbers','Monedas y marcas':'Currency & marks','Puntuación':'Punctuation','Formas':'Shapes','Letras':'Letters','Todavía no hay nada aquí':'Nothing here yet','Categorías':'Categories','Cerrar':'Close','Añadir un espacio tras el emoji':'Add a space after the emoji','Al pulsar un emoji':'When you click an emoji','Clic':'Click','Clic derecho':'Right-click','Mayús + clic':'Shift + click','Insertar':'Insert','Copiar':'Copy','Favorito':'Favorite','inserta':'insert','copia':'copy','guarda':'save','Insertado · ':'Inserted · ','No hay dónde escribir: lo he copiado':'No text field here, so I copied it',
 'cara llorando de risa':'face with tears of joy','Color principal':'Accent color','Código del color principal':'Accent hex code','Elegir color principal':'Choose accent color','Fondo claro':'Light background','Fondo oscuro':'Dark background','Código del fondo':'Background hex code','Elegir fondo':'Choose background','Los cambios se guardan al instante. El texto se ajusta al contraste del fondo.':'Changes are saved instantly. Text adapts to the background for contrast.','Restablecer aspecto':'Reset appearance',
 'Autocompletar con :texto':'Autocomplete with :text','Cambiar el diseño en el texto':'Restyle emoji in text','Mostrar banderas de países':'Show country flags','Tono de piel':'Skin tone','Tema':'Theme','Borrar recientes':'Clear recent emoji','Historial borrado':'Recent emoji cleared','Activar en ':'Enable on ','Estilo de emoji':'Emoji style','Estilo · ':'Style · ','Nativo':'Native',
 'Sistema':'System','Claro':'Light','Oscuro':'Dark','Por defecto':'Default','Medio claro':'Medium light','Medio':'Medium','Medio oscuro':'Medium dark',
 'Naranja':'Orange','Violeta':'Violet','Azul':'Blue','Turquesa':'Teal','Verde':'Green','Ámbar':'Amber','Rosa':'Pink','Grafito':'Graphite',
 'Recientes':'Recent','Favoritos':'Favorites','Caras y emociones':'Smileys & emotion','Personas y gestos':'People & gestures','Animales y naturaleza':'Animals & nature','Comida y bebida':'Food & drink','Actividades':'Activities','Viajes y lugares':'Travel & places','Objetos':'Objects','Símbolos':'Symbols','Banderas':'Flags','Resultados':'Results',
 ' en un emoji para guardarlo':' an emoji to save it','Elige en Ajustes un gesto para guardar favoritos':'Pick a gesture for favorites in Settings','Aún no has usado ningún emoji':'No recent emoji yet','Copiado · ':'Copied · ','No se pudo copiar. Vuelve a abrir Moji.':'Could not copy. Reopen Moji.','Quitado de favoritos':'Removed from favorites','Guardado en favoritos':'Added to favorites','Sin resultados. Prueba con otra palabra.':'No results. Try a different word.',
 'Idioma':'Language','Atajo para abrir Moji':'Open Moji','Cambiar':'Change','Sin asignar':'Unassigned','Configuración inicial':'Setup guide','Saltar':'Skip','Continuar':'Continue','Abrir Moji':'Open Moji','Atrás':'Back','Cancelar':'Cancel',
 'Moji a tu manera':'Make Moji yours','Tres pasos y listo. Podrás cambiarlo todo después.':'Three quick steps. You can change everything later.',
 'Elige tus emojis':'Choose your emoji','El estilo solo cambia lo que ves tú.':'Your style only changes how emoji look to you.',
 'Pruébalo aquí':'Try it here','Escribe : y una palabra, en español o en inglés.':'Type : and a word, in English or Spanish.','Pulsa Intro para insertarlo':'Press Enter to insert it','¡Eso es! Así funciona en cualquier web.':'That’s it! It works like this on any site.','Prueba con :fuego o :hola':'Try :fire or :hello','Sin resultados para eso':'No results for that','Recarga las pestañas que ya tenías abiertas para usar Moji.':'Reload any tabs you already had open to use Moji.',
 'Escribe aquí':'Type here'
}
function tr(s){return prefs.lang==='en'?(translations[s]||s):s}
const welcome=$('#welcome'), stage=$('#stage'),back=$('#back'),next=$('#next'),skip=$('#skip')
let step=0,original,shortcut='',revisit=false
const setupKeys=['lang','accent','theme','style','flags','replace','complete','night','day','tone']
function locale(){
 document.documentElement.lang=prefs.lang
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
  const n=walk.currentNode
  if(n.parentElement.tagName!=='SCRIPT'&&translations[n.data])n.data=tr(n.data)
 }
 for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')){
  for(const attr of ['title','aria-label','placeholder'])if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)))
 }
 help=hint.textContent
}
function row(parent,cls=''){
 const e=document.createElement('div');e.className=cls;parent.append(e);return e
}
function pick(parent,key,values){
 for(const [v,label] of values){
  const b=button(parent,tr(label),()=>{
   prefs[key]=v
   if(key==='lang'){renderStep(false);stage.querySelector('[aria-pressed=true]')?.focus();return}
   for(const node of parent.children)node.setAttribute('aria-pressed',String(node===b))
   updateColors()
   motion(b,{transform:['scale(.94)','scale(1)']},.2)
  })
  b.setAttribute('aria-pressed',String(v===prefs[key]))
  b.dataset.choice=v
  if(key==='style'){
   const sample=row(b,'sample')
   for(const emoji of ['😍','😂','🔥']){
    const glyph=document.createElement('span');paint(glyph,resolveEmoji(emoji),v);sample.append(glyph)
   }
   b.prepend(sample)
  }
  if(key==='accent'){
   b.style.background=v;b.textContent='';b.title=tr(label);b.setAttribute('aria-label',tr(label))
  }
 }
}
function toggle(parent,key,title){
 const l=document.createElement('label'),i=document.createElement('input')
 i.type='checkbox';i.checked=prefs[key];i.onchange=()=>prefs[key]=i.checked;i.dataset.key=key
 l.append(tr(title),i);parent.append(l)
}
// Un campo de verdad: enseña el gesto de escribir :palabra antes de salir a las webs.
function tryout(){
 const input=document.createElement('input'),list=row(stage,'suggestions')
 input.id='try';input.type='text';input.autocomplete='off';input.spellcheck=false
 input.placeholder=tr('Escribe aquí');input.setAttribute('aria-label',tr('Escribe aquí'))
 list.before(input)
 let found=[],at=0,token='',done=false
 const mark=()=>[...list.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('on',i===at))
 const insert=i=>{
  const end=input.selectionStart
  input.setRangeText(found[i].emoji,end-token.length,end,'end');done=true;update();input.focus()
 }
 const update=()=>{
  token=input.value.slice(0,input.selectionStart).match(/(?:^|\s)(:[\p{L}\d_+-]{1,60}:?)$/u)?.[1]||''
  found=token?search(token.replaceAll(':',''),2):[];at=0;list.replaceChildren()
  found.forEach((item,i)=>{
   const glyph=document.createElement('b'),text=document.createElement('span'),name=document.createElement('small')
   const b=button(list,'',()=>insert(i));b.tabIndex=-1
   paint(glyph,item);name.textContent=':'+item.name+':';text.append(displayLabel(item),name);b.append(glyph,text)
   b.onpointermove=()=>{at=i;mark()}
  })
  mark()
  row(list,'tip').textContent=tr(found.length?'Pulsa Intro para insertarlo':token?'Sin resultados para eso':done?'¡Eso es! Así funciona en cualquier web.':'Prueba con :fuego o :hola')
 }
 input.oninput=update
 input.onkeydown=e=>{
  if(!found.length||e.isComposing)return
  if(e.key==='Enter'||e.key==='Tab'&&!e.shiftKey){e.preventDefault();insert(at)}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();at=(at+1)%found.length;mark()}
 }
 input.value=prefs.lang==='en'?':joy':':risa'
 update()
}
function renderStep(animate=true,dir=1){
 document.documentElement.lang=prefs.lang;stage.replaceChildren()
 updateColors()
 $('#progress').replaceChildren()
 for(let n=0;n<3;n++)row($('#progress'),n<=step?'done':'')
 back.textContent=step?'← '+tr('Atrás'):tr('Cancelar')
 back.style.visibility=step||revisit?'visible':'hidden'
 next.textContent=step===2?tr('Abrir Moji'):tr('Continuar')+'  →'
 skip.textContent=tr('Saltar')
 skip.hidden=step===2&&!revisit;$('#note').hidden=!skip.hidden
 skip.style.visibility=revisit?'hidden':'visible'
 if(!step){
  const hero=row(stage,'hero')
  for(const s of ['👋','🥳','✨']){
   const glyph=document.createElement('span');paint(glyph,resolveEmoji(s));hero.append(glyph)
  }
 }
 const h=document.createElement('h1'),p=document.createElement('p')
 h.textContent=tr(['Moji a tu manera','Elige tus emojis','Pruébalo aquí'][step])
 p.textContent=tr(['Tres pasos y listo. Podrás cambiarlo todo después.','El estilo solo cambia lo que ves tú.','Escribe : y una palabra, en español o en inglés.'][step])
 stage.append(h,p)
 if(!step){
  row(stage,'legend').textContent=tr('Idioma')
  pick(row(stage,'segments'),'lang',[['es','Español'],['en','English']])
  row(stage,'legend').textContent=tr('Tema')
  pick(row(stage,'segments'),'theme',[['auto','Sistema'],['light','Claro'],['dark','Oscuro']])
 }else if(step===1){
  pick(row(stage,'styleChoices'),'style',Object.entries(styles))
  const list=row(stage,'switches')
  toggle(list,'replace','Cambiar el diseño en el texto');toggle(list,'flags','Mostrar banderas de países')
 }else{
  tryout()
  row(stage,'legend').textContent=tr('Color principal')
  pick(row(stage,'paints'),'accent',choices.map(([label,value])=>[value,label]))
  const key=row(stage,'keyline'),k=document.createElement('kbd')
  k.textContent=shortcut||tr('Sin asignar');key.append(tr('Atajo para abrir Moji'),k)
  $('#note').textContent=tr('Recarga las pestañas que ya tenías abiertas para usar Moji.')
 }
 if(animate)motion(stage,{opacity:[.55,1],transform:['translateX('+dir*15+'px)','translateX(0px)']},.25)
}
function startWizard(manual=false){
 revisit=manual;step=0;original={...prefs}
 welcome.hidden=false;welcome.inert=false
 $('header').inert=true;$('main').inert=true
 renderStep(false);next.focus({preventScroll:true})
}
async function finish(mode){
 if(welcome.inert)return
 welcome.inert=true
 if(mode==='cancel'){Object.assign(prefs,original);document.documentElement.lang=prefs.lang}
 else{
  const data={configured:true}
  for(const k of setupKeys)data[k]=prefs[k]
  Object.assign(prefs,data);await chrome.storage.local.set(data)
 }
 await motion(welcome,{opacity:[1,0],transform:['scale(1)','scale(.965)']},.21)
 welcome.hidden=true;welcome.style.transform='';welcome.style.opacity=''
 $('header').inert=false;$('main').inert=false
 if(revisit&&mode!=='cancel'){location.reload();return}
 if(!revisit)await startPicker()
 else updateColors()
 query.focus()
}
async function boot(){
 Object.assign(prefs,await chrome.storage.local.get(defaults))
 if(!styles[prefs.style])prefs.style=defaults.style
 shortcut=(await chrome.commands.getAll()).find(c=>c.name==='_execute_action')?.shortcut||''
 back.onclick=()=>{if(step){step--;renderStep(true,-1)}else finish('cancel')}
 next.onclick=()=>{if(step===2)finish('save');else{step++;renderStep();$('#try')?.focus({preventScroll:true})}}
 skip.onclick=()=>finish('save')
 if(!prefs.configured){
  // Quien no tiene el navegador en una lengua de España o Latinoamérica empieza en inglés.
  if(!/^(es|ca|gl|eu|ast|an)\b/i.test(navigator.language))prefs.lang='en'
  startWizard()
 }
 else await startPicker()
}


boot()