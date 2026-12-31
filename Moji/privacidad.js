// Sigue el tema elegido en Moji; en automático manda el del sistema.
globalThis.chrome?.storage?.local.get({theme:'auto'}).then(({theme})=>{
 if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme
})
