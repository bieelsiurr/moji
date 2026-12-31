// Kaomojis y símbolos. Cada línea: texto, nombre, nombre en inglés y palabras para buscarlo, separados por tabulador.
const textData={
kaomoji:{
happy:`
(◕‿◕)	contento	happy	feliz sonrisa cute mono
(^▽^)	alegre	cheerful	feliz risa joy
ヽ(•‿•)ノ	yupi	yay	feliz celebrar bien
(≧▽≦)	emocionado	excited	feliz risa ilusion
(¬‿¬)	pícaro	smirk	picaro guino smirk
(•‿•)	sonrisa	smile	feliz contento
(⌐■_■)	chulo	cool	gafas deal
(づ｡◕‿‿◕｡)づ	dame un abrazo	hug me	abrazo hug
\\(^o^)/	hurra	hooray	feliz fiesta yay
(~‾▿‾)~	bailando	dancing	baile dance`,
love:`
(♥‿♥)	enamorado	in love	amor love corazon
(づ￣ ³￣)づ	beso	kiss	amor muac
(っ˘з(˘⌣˘)	beso en la mejilla	cheek kiss	amor beso
♡(˃͈ ˂͈ )	te quiero	love you	amor corazon love
(⁄ ⁄•⁄ω⁄•⁄ ⁄)	sonrojado	blushing	verguenza blush
<3	corazón de texto	text heart	corazon amor love
(っ◔◡◔)っ ♥	para ti	for you	amor corazon regalo`,
sad:`
(╥﹏╥)	llorando	crying	triste llorar cry sad
(ಥ﹏ಥ)	llorera	sobbing	triste llorar cry
(T_T)	lágrimas	tears	triste llorar lagrimas sad
(._.)	desanimado	down	triste sad
(っ˘̩╭╮˘̩)っ	pena	sorrow	triste sad
(︶︹︺)	disgusto	upset	triste sad
(；′⌒\`)	afligido	distressed	triste sad`,
angry:`
(╯°□°)╯︵ ┻━┻	volcar la mesa	table flip	mesa tableflip enfado flip
┬─┬ノ( º _ ºノ)	colocar la mesa	put table back	mesa unflip calma
(ಠ_ಠ)	desaprobación	disapproval	enfado juzgar disapproval
(ಠ益ಠ)	furioso	furious	enfado rabia angry
(>_<)	agobio	argh	enfado dolor
(¬_¬)	mosqueado	annoyed	enfado sospecha
ᕦ(ò_óˇ)ᕤ	a por ello	strong	fuerza musculo`,
surprise:`
(⊙_⊙)	pasmado	stunned	sorpresa wow
(°o°)	asombrado	amazed	sorpresa wow
(O_O)	impactado	shocked	sorpresa shock
Σ(°△°)	susto	startled	sorpresa miedo
(・_・;)	incómodo	awkward	sudor nervios
(゜-゜)	en blanco	blank	nada`,
gesture:`
¯\\_(ツ)_/¯	encogerse de hombros	shrug	shrug nose hombros
(•_•)	mirada fija	stare	mirar
( ͡° ͜ʖ ͡°)	lenny	lenny	lenny picaro
(☞ﾟヮﾟ)☞	tú sí que sabes	finger guns	senalar pistolas
(シ_ _)シ	reverencia	bow	gracias perdon sorry
m(_ _)m	perdón	sorry	gracias reverencia
(￣▽￣)ノ	saludo	hi	hola hello adios
(－_－) zzZ	dormido	asleep	sueno dormir sleep
(๑•̀ㅂ•́)و	ánimo	go for it	animo vamos fuerza
(⌒_⌒;)	apurado	embarrassed	verguenza sudor`,
animals:`
(=^･ω･^=)	gato	cat	gatito miau
ʕ•ᴥ•ʔ	oso	bear	osito
(ᵔᴥᵔ)	perro	dog	perrito
(\\(•ᴗ•)/)	conejo	bunny	conejito rabbit
(・⊝・)	pingüino	penguin	pinguino pajaro
<º))))><	pez	fish	pescado`
},
symbol:{
arrows:`
→	flecha derecha	right arrow	flecha arrow
←	flecha izquierda	left arrow	flecha arrow
↑	flecha arriba	up arrow	flecha arrow
↓	flecha abajo	down arrow	flecha arrow
↔	flecha doble	double arrow	flecha arrow
↕	flecha vertical	up down arrow	flecha arrow
↗	flecha arriba derecha	up right arrow	flecha arrow
↘	flecha abajo derecha	down right arrow	flecha arrow
↙	flecha abajo izquierda	down left arrow	flecha arrow
↖	flecha arriba izquierda	up left arrow	flecha arrow
⇒	implica	implies	flecha arrow
⇐	implicado por	implied by	flecha arrow
⇔	equivale	if and only if	flecha arrow
↵	intro	enter key	flecha return
↻	recargar	reload	flecha girar
↺	deshacer	undo	flecha girar
➜	flecha gruesa	bold arrow	flecha arrow
↳	flecha en rama	branch arrow	flecha arrow`,
math:`
±	más menos	plus minus	mas menos
×	por	times	multiplicar multiplicacion
÷	entre	divided by	dividir division
≠	distinto	not equal	diferente desigual
≈	aproximado	approximately	aprox casi
≤	menor o igual	less or equal	menor
≥	mayor o igual	greater or equal	mayor
∞	infinito	infinity	infinito
√	raíz	square root	raiz cuadrada
∑	sumatorio	sum	suma sigma
∏	productorio	product	producto
∫	integral	integral	calculo
∂	derivada parcial	partial	derivada
∆	incremento	increment	delta
∈	pertenece	element of	conjunto
∉	no pertenece	not element of	conjunto
∅	conjunto vacío	empty set	vacio
∩	intersección	intersection	conjunto
∪	unión	union	conjunto
∀	para todo	for all	logica
∃	existe	there exists	logica
¬	negación	not	logica
°	grados	degrees	grado temperatura
‰	por mil	per mille	porcentaje
∴	por lo tanto	therefore	logica
∥	paralelo	parallel	geometria
⊥	perpendicular	perpendicular	geometria
∠	ángulo	angle	angulo geometria`,
numbers:`
½	un medio	one half	medio fraccion mitad
⅓	un tercio	one third	tercio fraccion
⅔	dos tercios	two thirds	fraccion
¼	un cuarto	one quarter	cuarto fraccion
¾	tres cuartos	three quarters	fraccion
⅛	un octavo	one eighth	octavo fraccion
¹	elevado a uno	superscript one	superindice
²	al cuadrado	squared	cuadrado superindice
³	al cubo	cubed	cubo superindice
⁴	elevado a cuatro	superscript four	superindice
ⁿ	elevado a n	superscript n	superindice
₁	subíndice uno	subscript one	subindice
₂	subíndice dos	subscript two	subindice
₃	subíndice tres	subscript three	subindice
ª	ordinal femenino	feminine ordinal	ordinal
º	ordinal masculino	masculine ordinal	ordinal
№	número	numero sign	numero
①	uno en círculo	circled one	numero circulo
②	dos en círculo	circled two	numero circulo
③	tres en círculo	circled three	numero circulo
④	cuatro en círculo	circled four	numero circulo
⑤	cinco en círculo	circled five	numero circulo`,
money:`
€	euro	euro	moneda dinero
$	dólar	dollar	dolar moneda dinero peso
£	libra	pound	moneda dinero
¥	yen	yen	moneda dinero yuan
¢	centavo	cent	moneda dinero centimo
₿	bitcoin	bitcoin	moneda cripto
₽	rublo	ruble	moneda dinero
₹	rupia	rupee	moneda dinero
₩	won	won	moneda dinero
₺	lira	lira	moneda dinero
₡	colón	colon currency	colon moneda
₲	guaraní	guarani	guarani moneda
©	copyright	copyright	derechos legal
®	registrado	registered	marca legal
™	marca	trademark	marca comercial legal`,
punctuation:`
«	comillas de apertura	left guillemet	comillas
»	comillas de cierre	right guillemet	comillas
“	comillas altas de apertura	left quote	comillas
”	comillas altas de cierre	right quote	comillas
‘	comilla simple de apertura	left single quote	comillas
’	apóstrofo	apostrophe	apostrofo comillas
—	raya	em dash	guion dialogo
–	semirraya	en dash	guion
…	puntos suspensivos	ellipsis	puntos
•	viñeta	bullet	vineta punto lista
·	punto medio	middle dot	punto
¿	abrir interrogación	inverted question mark	interrogacion pregunta
¡	abrir exclamación	inverted exclamation mark	exclamacion
§	sección	section	seccion parrafo
¶	párrafo	pilcrow	parrafo
†	cruz	dagger	daga
‡	doble cruz	double dagger	daga
¦	barra partida	broken bar	barra`,
shapes:`
★	estrella	star	estrella
☆	estrella vacía	white star	estrella
✦	destello	sparkle	estrella brillo
✧	destello vacío	white sparkle	estrella brillo
♥	corazón	heart	corazon amor
♡	corazón vacío	white heart	corazon amor
✓	visto	check	tick correcto bien
✗	aspa	cross	mal incorrecto x
●	círculo	circle	circulo punto
○	círculo vacío	white circle	circulo
■	cuadrado	square	cuadrado
□	cuadrado vacío	white square	cuadrado
▲	triángulo	triangle	triangulo
△	triángulo vacío	white triangle	triangulo
▼	triángulo hacia abajo	down triangle	triangulo
▶	reproducir	play	triangulo
◆	rombo	diamond	rombo
◇	rombo vacío	white diamond	rombo
♪	nota musical	music note	nota musica
♫	notas musicales	music notes	nota musica
☑	casilla marcada	checked box	casilla tick
☐	casilla	checkbox	casilla
─	línea	line	linea
█	bloque	block	bloque
⌘	tecla comando	command key	comando mac cmd
⌥	tecla opción	option key	opcion mac alt
⇧	tecla mayúsculas	shift key	mayusculas shift`,
letters:`
α	alfa	alpha	griego greek
β	beta	beta	griego greek
γ	gamma	gamma	griego greek
δ	delta	delta	griego greek
ε	épsilon	epsilon	griego greek
θ	zeta griega	theta	griego greek theta
λ	lambda	lambda	griego greek
μ	mu	mu	griego greek micro
π	pi	pi	griego greek
ρ	ro	rho	griego greek rho
σ	sigma	sigma	griego greek
τ	tau	tau	griego greek
φ	fi	phi	griego greek phi
ψ	psi	psi	griego greek
ω	omega minúscula	small omega	griego greek
Ω	omega	omega	griego greek ohmio ohm
Δ	delta mayúscula	capital delta	griego greek
Σ	sigma mayúscula	capital sigma	griego greek
æ	ae	ae	letra ash
ø	o barrada	o slash	letra nordico
å	a con anillo	a ring	letra nordico
ß	eszett	eszett	letra aleman
ñ	eñe	n tilde	letra
ç	ce cedilla	c cedilla	letra cedilla`
}
}
