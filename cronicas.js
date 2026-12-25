'use strict'
// Cuaderno de la memoria. Los testigos de las escenas son personajes del juego.
// Solo se escribe el desenlace de una viñeta al completarla, nunca al consultarla.
const CRONICAS = (() => {
  function estado() {
    const diario = s.cronicas ??= {}
    for (const k of ['visitas','logros','pasos','cuando','sitios']) diario[k] ??= {}
    return diario
  }
  const hecho = id => !!estado().logros[id]
  const paso = id => estado().pasos[id] || 0
  function avanzar(id, valor = paso(id) + 1) {
    estado().pasos[id] = valor
    save()
  }
  function premiar(id, cantidad) {
    if (hecho(id)) return
    estado().logros[id] = true
    estado().cuando[id] = s.clock
    COMERCIO.ganar(s, cantidad)
    sound('win')
    save()
  }
  // Seis horas de juego: lo justo para que en casa de un vecino haya pasado algo nuevo.
  const reposado = id => s.clock - (estado().cuando[id] ?? s.clock) >= 6
  const mira = (id, i) => !!(paso(id) & 1 << i)
  const mirar = (id, i) => avanzar(id, paso(id) | 1 << i)

  // ---- Habla. Cada zona tiene su trato (tú, usted o vos), su bienvenida, su reencuentro y su despedida.
  // {verlo|verla} se resuelve según quién lidera el grupo.
  const concuerda = t => t.replace(/\{([^|{}]*)\|([^{}]*)\}/g, (_, el, ella) => s.lider === 'ayari' ? ella : el)
  const TRATO = {caracas:'tu',porlamar:'tu',caripe:'tu',costa:'tu',centro:'tu',maracaibo:'vos',cabimas:'vos'}
  const HABLAS = {
    caracas: ['¡Épale! ¿Todo fino?', '{Chamo|Chama}, ¿qué cuentas?', 'Pon cuidado.', 'Si te enredas, te acompaño.'],
    andes: ['Siga, que aquí escampa.', '¡Ave María! ¿Y ese milagro?', 'Mire, le explico despacito.', '¿Quiere que le muestre por dónde?'],
    maracaibo: ['¡Ajá, vos! ¿Cómo está la cosa?', '¡Mirá quién llegó!', 'Vení, prestá atención.', 'Si queréis vamos juntos, ¿oíste?'],
    elorza: ['¡Buenas, pues! Arrímese.', '¡Volvió la gente buena!', 'Póngale el ojo a la vuelta.', 'Si se le enreda el camino, aquí tiene baquiano.'],
    porlamar: ['¡Buenas, mi amor! ¿Ya comiste?', '¡{Muchacho|Muchacha}, y tú por dónde te habías metido!', 'Mira, mi cielo, es cerquita.', 'Yo te llevo, ¿oíste?'],
    barquisimeto: ['¡Epa, pues! ¿Cómo me le va?', '¡Na’guará! ¡Mire quién anda por aquí!', 'Vea, agárrese por aquí.', '{Lo|La} acompaño un trecho.'],
    tucupita: ['Buenas, ¿cómo está el río?', '¡Qué bueno {verlo|verla} de nuevo por el caño!', 'Fíjese bien en el camino.', 'Voy con usted hasta allá.'],
    caripe: ['¡Ajá, mi gente! ¿Probaron el café?', '¡Mira, vale! ¡Cuánto tiempo!', 'Esto queda aquí mismito.', 'Arranca conmigo, yo te muestro.'],
    carora: ['¿Cómo me le va, pues?', '¡Mire nada más! Ya hacía falta usted.', 'Mire bien el cruce.', 'Véngase, que también voy para allá.'],
    quibor: ['Venga, pase y vea.', '¡Na’guará! ¿Cuándo fue que llegó?', 'Mire las señas que le voy a dar.', 'Me queda de paso, vamos.'],
    bocono: ['¡Dios me {lo|la} guarde! ¿Le sirvo un guayoyo?', '¡Qué gusto {verlo|verla} de nuevo por estas lomas!', 'Mire, le doy la dirección.', 'Venga, le indico la vuelta.'],
    cabimas: ['¡Qué fue, vos! ¿Cómo está la familia?', '¡Vení acá! Ya te andaba buscando.', 'Pará la oreja.', 'Vení conmigo, vamos de una vez.'],
    costa: ['¡Epa, vale! ¿Vienes de la playa?', '¡Epa, mi gente! ¿Qué fue?', 'Mira tú, es un brinquito.', 'Ven, yo te enseño.'],
    guayana: ['Buenas. ¿Cómo le fue de viaje?', '¡Tanto tiempo! Deje el morral ahí.', 'Mire por dónde se va.', '{Lo|La} acompaño, por aquí es fácil perderse.'],
    falcon: ['¡Buenas! Pase a la sombrita.', '¡Qué alegría volver a {verlo|verla}!', 'Vea, se lo voy a poner fácil.', 'Vamos, que el sol ya va bajando.'],
    centro: ['¡Buenas! ¿Cómo va la cosa?', '¡Por fin te dejas ver!', 'Te explico un momentico.', 'Si quieres, te llevo.']
  }
  const DESPEDIDAS = {
    caracas: ['Dale, pues, hablamos.','Cuídate, que esa cola está brava.','¡Qué nota verte por aquí!','Si ves un por puesto vacío, me avisas.'],
    andes: ['Vaya con Dios, pues.','Abríguese, que el frío no avisa.','Aquí {lo|la} espero con aguamiel.','Me saluda a los suyos.'],
    maracaibo: ['¡Que te vaya bonito, {primo|prima}!','¡Qué molleja de calor!','Vos sabéis que aquí tenéis tu casa.','¡Chao, pues, y no te perdáis!'],
    elorza: ['Vaya con cuidado, camarita.','Cuando guste, aquí hay café cerrero.','Y si llueve, se queda.','Me le da saludos a la sabana.'],
    porlamar: ['Chao, mi amor, me saludas a los tuyos.','¡Y come algo, que estás en los huesos!','Cuidado con el sol, que pica.','Dios te bendiga, mi cielo.'],
    barquisimeto: ['¡Ah mundo! Vuelva pronto.','Ahí nos vemos, pues.','Me saluda a la familia.','Si oye un cuatro, ese es mi compadre.'],
    tucupita: ['Que el caño le sea manso.','Si baja la marea, espérese.','Váyase por la orillita.','Aquí siempre hay puesto en la curiara.'],
    caripe: ['¡Chao, mi gente, y abríguense!','Llévate una naranja pa’l camino.','Ojo, que en la tardecita baja la neblina.','Te guardo café.'],
    carora: ['Váyase por la sombrita, que este sol no perdona.','¡Ah mundo! Ya se me va.','Me le da saludos a su gente.','Aquí queda su casa.'],
    quibor: ['Con cuidado, que el barro está fresco.','¡Ah mundo! Vuelva con tiempo.','Me saluda a los de Tintorero.','Que le rinda el día.'],
    bocono: ['Que Dios me {lo|la} lleve con bien.','Abríguese ese pecho.','Vuelva, que aquí se le aprecia.','Llévese un pancito.'],
    cabimas: ['¡Qué molleja, ya te vais!','Cuidate de ese sol, vos.','Volvé cuando queráis.','Saludame a la gente tuya.'],
    costa: ['¡Dale, pues, que se va la ola!','Échate agua, que el sol pica.','Cuando oigas el tambor, vente.','Nos pillamos, vale.'],
    guayana: ['Ande despacio, que el monte oye.','Lleve agua, por si acaso.','Cuando escampe se ve lejísimos.','Vuelva, que aquí se le espera.'],
    falcon: ['Póngase sombrero, que ese sol raja piedras.','Vuelva por su dulce de leche.','La puerta queda abierta.','Que la brisa {lo|la} lleve bien.'],
    centro: ['Dale, nos vemos.','Cuidado al cruzar.','Vuelve cuando quieras.','¡Saludos a los tuyos!']
  }
  const ZONA = {
    amazonas:'guayana', canaima:'guayana', gransabana:'guayana',
    coro:'falcon', saman:'elorza', barinas:'elorza', escuela:'guayana', delta:'tucupita'
  }
  const COSTUMBRES = {
    caracas:'¡Pendiente, que a la vuelta se armó tremenda cola!',
    cabimas:'¡Mirá cómo el viento trae el olor del lago hasta aquí!',
    maracaibo:'¿Vos ya te tomaste el cepillao? Con esta calor se derrite hasta el vaso.',
    porlamar:'El de las empanadas guardó unas de cazón. ¡Apúrate, mi amor!',
    andes:'Si vuelve a subir, llévese la ruana. De la neblina no se fíe.',
    coro:'Déjeme la puerta entornada, que por ahí entra el fresco.',
    elorza:'Lléguele al corredor al caer la tarde. Siempre aparece un cuento.',
    barinas:'Me cuida a Chelo. ¡Qué memoria tiene ese muchacho pa’ ponerle apodo a todo el mundo!',
    barquisimeto:'Si ve por ahí al cuatrista, dígale que el café se le enfrió.',
    costa:'En la esquina hay cacao secándose. ¡Qué olorcito quedó en toda la calle!',
    quibor:'Ayer salió la primera tanda del horno. Esas tinajas van pa’ Carora.',
    carora:'¿No le mandé un pedacito de queso? Espérese un momentico.',
    caripe:'Cuando subas a la cueva, llévate algo de abrigo, ¿oíste?',
    valencia:'¿No anda por aquí Beto? Siempre sale a hacer una carrerita y se pierde.',
    tucupita:'Esta mañana los pasajeros llegaron con el rocío todavía en los canaletes.',
    canaima:'¿Ya vio el salto desde la orilla de enfrente? Cambia con la luz.',
    gransabana:'Allá a lo lejos se dibujan los tepuyes, cuando las nubes se apartan.',
    amazonas:'Cuidado al bajar al muelle. Hoy el río llega bien arriba.',
    bocono:'Quédese un ratico más. Acabo de colar el café.'
  }
  // Lo mismo dicho de tú, de usted y de vos.
  const JOVEN = {
    tu:['¡Épale! ¿Juegas?','¡Volviste! ¿Me trajiste algo?'],
    usted:['¡Buenas! ¿Usted viene de lejos?','¡Es usted otra vez! ¿Vio un tigre?'],
    vos:['¡Ajá! ¿Vos jugáis?','¡Volviste, vos! ¿Me trajiste algo?']}
  const MAYOR = {
    tu:['Dios te bendiga, {mijo|mija}.','¡Ay, {mijo|mija}, ven acá que te vea!'],
    usted:['Dios {lo|la} bendiga. Siéntese un momentico.','¡Mire quién volvió! Venga, que {lo|la} vea bien.'],
    vos:['Dios te bendiga, {mijo|mija}. ¿Ya comiste?','¡Vení, {mijo|mija}, dejame verte bien!']}
  // Con la confianza asoma el carácter de cada quien.
  const CARACTERES = {
    broma:{tu:['Te iba a cobrar la entrada, pero ya eres de la casa.','¿Otra vez tú? Voy a tener que ponerte apodo.'],
      usted:['Le iba a cobrar la entrada, pero ya es de la casa.','¿Usted otra vez? Le voy a poner una silla con su nombre.'],
      vos:['Te iba a cobrar la entrada, pero ya sois de la casa.','¿Vos otra vez? Ya te voy a poner apodo.']},
    cuento:{tu:['A ti sí te lo digo: el cuento de ayer era mentira. El de hoy, no.','Siéntate, que contigo se conversa sabroso.'],
      usted:['A usted sí se lo digo: el cuento de ayer era mentira. El de hoy, no.','Siéntese, que con usted se conversa sabroso.'],
      vos:['A vos sí te lo digo: el cuento de ayer era embuste. El de hoy, no.','Sentate, que con vos se conversa sabroso.']},
    reserva:{tu:['No le hablo a todo el mundo. A ti, sí.','Me gusta que preguntes y después escuches.'],
      usted:['No le hablo a todo el mundo. A usted, sí.','Me gusta que pregunte y después escuche.'],
      vos:['No le hablo a todo el mundo. A vos, sí.','Me gusta que preguntéis y después escuchéis.']},
    apuro:{tu:['Voy tarde, pero para ti tengo dos minutos.','Camina conmigo, que así conversamos.'],
      usted:['Voy tarde, pero para usted tengo dos minutos.','Camine conmigo, que así conversamos.'],
      vos:['Voy tarde, pero pa’ vos tengo dos minutos.','Caminá conmigo, que así conversamos.']},
    cariño:{tu:['Te guardé un pedacito de torta. No le digas a nadie.','Cuando no pasas, se siente.'],
      usted:['Le guardé un pedacito de torta. No le diga a nadie.','Cuando usted no pasa, se siente.'],
      vos:['Te guardé un pedacito de torta. No le digáis a nadie.','Cuando no pasáis, se siente.']}
  }
  const GENIO = {ejecutiva:'apuro',motorizado:'apuro',enfermera:'apuro',chofer:'broma',tendero:'broma',musico:'broma',gaitero:'broma',abuelo:'cuento',locero:'cuento',
    llanero:'cuento',arpista:'cuento',tejedora:'reserva',wayuu:'reserva',pescador:'reserva',andino:'reserva',chivero:'reserva',abuela:'cariño',criandera:'cariño',cocinera:'cariño',margarita:'cariño'}
  const zona = () => { const c = aqui(); return HABLAS[ZONA[c] || c] ? ZONA[c] || c : 'centro' }
  const trato = () => TRATO[zona()] || 'usted'
  const segun = (tu, usted, vos) => concuerda({tu, usted, vos}[trato()])
  const habla = () => HABLAS[zona()].map(concuerda)
  const despedida = n => concuerda(DESPEDIDAS[zona()][n % 4])
  const esJoven = g => ['nino','nina','patineta'].includes(g.id)
  const esMayor = g => ['abuela','abuelo','criandera'].includes(g.id)
  const bienvenida = (g, volvio) => {
    const lista = esJoven(g) ? JOVEN : esMayor(g) ? MAYOR : null
    return lista ? concuerda(lista[trato()][volvio ? 1 : 0]) : habla()[volvio ? 1 : 0]
  }
  function confidencia(g, n) {
    const genios = Object.keys(CARACTERES), suma = [...g.nombre].reduce((a, l) => a + l.charCodeAt(0), 0)
    return concuerda(CARACTERES[GENIO[g.id] || genios[suma % genios.length]][trato()][n % 2])
  }
  function conocido(v) {
    const clave = [aqui(),s.lugar,s.vuelta?.x,s.vuelta?.y,v.g.nombre,v.g.id].join('/')
    return estado().visitas[clave] ??= {veces:0}
  }
  const vestidos = n => n === 1 ? 'una compra' : n + ' compras'
  function compra(v,gasto) {
    if (!v?.g || gasto <= 0) return
    const registro = conocido(v)
    registro.total = (registro.total || 0) + gasto
    registro.compras = (registro.compras || 0) + 1
    // En los pueblos todo se sabe: el próximo vecino lo comentará.
    estado().chisme = {lugar:aqui(), de:v.g.nombre}
    if (registro.compras === 2 || registro.compras % 5 === 0) avisarLuego(v.g.nombre+' · '+segun('¡Ya eres de la casa!','¡Ya usted es de la casa!','¡Ya vos sois de la casa!')+' Van '+vestidos(registro.compras)+', '+s.heroes[0].n+'.')
  }
  // Lo que dice quien vende antes de abrir el mostrador. Vacío si no hay nada nuevo: así no estorba.
  function pregon(v) {
    const g = v.g, r = conocido(v), n = s.heroes[0].n
    if (!g.dice || !g.id) return ''
    let texto = ''
    if (!r.veces) texto = '1:'+bienvenida(g,false)+'|'+g.dice
    else if (r.mes !== undefined && r.mes !== mes()) texto = '1:¡'+n+'! '+segun('Desde '+nombreMes(r.mes)+' no venías.','Desde '+nombreMes(r.mes)+' no me visitaba.','Desde '+nombreMes(r.mes)+' no venías, vos.')+
      (r.compras ? '|0:'+segun('Me acuerdo: ya llevas ','Me acuerdo: ya lleva ','Me acuerdo: ya lleváis ')+vestidos(r.compras)+' y '+r.total+' cacaos.' : '|0:'+segun('Hoy sí te llevas algo.','Hoy sí se lleva algo.','Hoy sí te lleváis algo.'))
    else if ((r.compras || 0) >= 3 && r.compras !== r.visto && r.compras % 3 === 0) texto = '1:'+segun('Lo tuyo ya te lo tengo aparte, ','Lo suyo ya se lo tengo aparte, ','Lo tuyo ya te lo tengo aparte, ')+n+'.'
    r.veces = (r.veces || 0) + 1; r.mes = mes(); r.visto = r.compras
    return texto
  }
  // Quien reta, cura o cuida huevos conserva su encargo, con el saludo y la despedida de su tierra.
  function acento(v, texto) {
    const g = v.g
    if (!g.id || g.id.startsWith('guia-') || g.hace === 'director' || !texto) return texto
    const r = conocido(v), antes = r.veces
    r.veces++; r.mes = mes()
    return antes ? texto + '|0:' + despedida(antes) : '1:' + bienvenida(g,false) + '|' + texto
  }
  function hablar(v) {
    const g = v.g
    if (g.familia) {
      say('1:'+habla()[0]+'|'+g.dice, g.id, g.nombre, v)
      dialogue.luego = () => familia(g.familia)
      return true
    }
    if (!g.dice || !g.id || g.guia || g.hace || g.vende || g.reto || g.av || g.deFiesta || g.id.startsWith('guia-')) return false
    const registro = conocido(v), nombre = s.heroes[0].n, chisme = estado().chisme
    const y = s.activos.map(i=>s.heroes[i].n)
    const falta = registro.grupo?.find(n=>!y.includes(n))
    const detalle = COSTUMBRES[aqui()], insiste = registro.hora !== undefined && s.clock - registro.hora < .25
    let saludo = bienvenida(g,false), luego = null, cierre = ''
    if (night() && !registro.veces && g.visita) saludo = '¡Buenas noches! '+segun('Disculpa','Disculpe','Disculpá')+', ya me había acostado.'
    if (registro.veces) {
      saludo = bienvenida(g,true) + ' ¡' + nombre + '!'
      if (registro.pedido) {
        saludo = segun('¿Qué tal te fue, ','¿Cómo le fue, ','¿Cómo te fue, ')+nombre+'? '+segun('Me preguntaste','Me preguntó','Me preguntaste')+' por '+registro.pedido+'.'
        delete registro.pedido
      }
      else if (falta) saludo += ' ¿Y '+falta+'? La otra vez vino '+segun('contigo','con usted','con vos')+'.'
      else if (registro.mes !== mes()) saludo += ' Desde '+nombreMes(registro.mes)+' que no nos veíamos.'
      else if (insiste && afuera()) {
        saludo = segun('¿Se te quedó algo? ¿O andas {perdido|perdida}?','¿Se le quedó algo? ¿O anda {perdido|perdida}?','¿Se te quedó algo? ¿O andáis {perdido|perdida}?')
        luego = () => direcciones(0,v,null)
      }
      else if (chisme && chisme.lugar === aqui() && chisme.de !== g.nombre) {
        saludo = '¡'+nombre+'! Me contó '+chisme.de+' que '+segun('le compraste. Aquí todo se sabe.','le compró. Aquí todo se sabe.','le compraste. Aquí todo se sabe, vos.')
        delete estado().chisme
      }
      else if (registro.veces > 3 && registro.veces % 2 === 0) saludo = confidencia(g,registro.veces >> 1)
      else if (registro.veces % 3 === 2 && detalle) saludo = detalle
    }
    if (!luego && registro.veces % 2 === 0) cierre = despedida(registro.veces >> 1)
    registro.veces++
    registro.grupo = y
    registro.mes = mes()
    registro.hora = s.clock
    const relato = PERSONAS.find(p=>p.lugar === aqui() && p.nombre === g.nombre)
    let extra = ''
    if (relato) {
      const novedad = hecho(relato.id) && !hecho(relato.id+'2') && reposado(relato.id)
      extra = !hecho(relato.id) ? relato.pregunta : novedad ? relato.luego.pregunta : hecho(relato.id+'2') ? relato.luego.vuelta : relato.vuelta
      if (!hecho(relato.id) || novedad) luego = () => tertulia(relato)
      cierre = ''
    } else if (s.lugar === 'int-baralt' && g.nombre === 'Josué' && !hecho('cine')) {
      extra = 'En la cabina hay una lata. ¿Y si la abrimos? '+segun('Busca','Busque','Buscá')+' «Cine en el Baralt» en la guía.'
    }
    say('1:'+saludo+(luego&&!relato?'':'|'+g.dice)+(extra?'|0:'+extra:'')+(cierre?'|0:'+cierre:''),g.id,g.nombre,v)
    if (luego) dialogue.luego = luego
    return true
  }

  // ---- Indicaciones. La ruta la calcula el mismo motor que sigue al tocar el suelo.
  function camino(meta) {
    const aPie = solidas()
    const destino = p => meta.parada ? dist(p,meta) === 1 : p.x === meta.x && p.y === meta.y
    const padres = new Map([[s.y*1000+s.x,null]])
    const final = buscar(destino,aPie,true,padres)
    if (!final) return []
    const trayecto = []
    for (let p = final; p; p = padres.get(p.y*1000+p.x)?.p) trayecto.unshift(p)
    return trayecto
  }
  // Como se nombra un sitio en la calle, no como dice el letrero.
  const SOBRENOMBRES = [[/limón|amarill/i,'la casa amarilla'],[/casa azul/i,'la casa azul'],[/casa fucsia/i,'la casa rosada'],[/casa verde/i,'la casa verde'],[/casa blanca/i,'la casa blanca'],
    [/abasto|bodega/i,'el abasto'],[/farmacia/i,'la farmacia vieja'],[/catedral|iglesia|bas[ií]lica|capill/i,'la iglesia'],[/arepera/i,'la arepera'],[/empanada/i,'donde fríen las empanadas'],
    [/dulcer/i,'donde huele a dulce'],[/hospital|ambulatorio/i,'el hospital'],[/banco/i,'el banco'],[/taller mec/i,'el taller de los carros'],[/metro/i,'la boca del metro'],[/liceo|escuela/i,'el liceo'],
    [/mercado/i,'el mercado'],[/teatro/i,'el teatro'],[/museo/i,'el museo'],[/estadio/i,'el estadio'],[/posada|hotel|hostal/i,'la posada'],[/talabarter/i,'donde huele a cuero'],[/quesera/i,'la quesera'],[/helader/i,'la heladería']]
  function apodo(p, lugar) {
    const buscar = q => SOBRENOMBRES.find(([r])=>r.test(q.rotulo))?.[1], a = buscar(p)
    return a && !lugar.puertas.some(q=>q.rotulo&&q.rotulo!==p.rotulo&&!q.camino&&buscar(q)===a) ? a : 'donde dice «'+p.rotulo+'»'
  }
  const rumbo = (a, b) => Math.abs(b.x-a.x) >= Math.abs(b.y-a.y) ? b.x<a.x?'la izquierda':'la derecha' : b.y<a.y?'arriba':'abajo'
  const hacia = r => r.startsWith('la ') ? 'a '+r : 'hacia '+r
  const trecho = n => n < 6 ? 'un tirito' : n < 14 ? 'una cuadra' : n < 26 ? 'un par de cuadras' : 'un buen trecho'
  function explicar(trayecto, meta) {
    if (!trayecto.length) return 'Se llenó la calle. Probemos otro camino en un rato.'
    if (trayecto.length < 3) return segun('¡Aquí mismito! Ya estás al lado.','¡Aquí mismito! Ya está al lado.','¡Aquí mismito! Ya estáis al lado.')
    const lugar = plano(), yo = trayecto[0], fin = trayecto.at(-1), partes = []
    const puertas = lugar.puertas.filter((p,i,l)=>p.rotulo&&!p.camino&&p.rotulo!==meta.rotulo&&l.findIndex(q=>q.rotulo===p.rotulo)===i)
    // Referencia a mitad de camino: la puerta con letrero más cercana al trazo, lejos de los dos extremos.
    let paso = null
    for (let i=4;i<trayecto.length-4;i++) for (const p of puertas) {
      const d = dist(p,trayecto[i])
      if (d < 4 && dist(p,yo) > 3 && dist(p,fin) > 3 && (!paso || d < paso.d)) paso = {p,i,d}
    }
    // Sin letrero a mitad de camino, vale la esquina: el punto del trazo que más se aparta de la línea recta.
    let vuelta = 0
    if (!paso) {
      const largo = Math.hypot(fin.x-yo.x,fin.y-yo.y)||1, aparta = p => Math.abs((fin.x-yo.x)*(yo.y-p.y)-(yo.x-p.x)*(fin.y-yo.y))/largo
      trayecto.forEach((p,i)=>{if(aparta(p)>2&&(!vuelta||aparta(p)>aparta(trayecto[vuelta])))vuelta=i})
      if (vuelta && rumbo(yo,trayecto[vuelta])===rumbo(trayecto[vuelta],fin)) vuelta = 0
    }
    const corte = paso ? trayecto[paso.i] : vuelta ? trayecto[vuelta] : fin
    partes.push(segun('Sal ','Salga ','Salí ')+hacia(rumbo(yo,corte))+', '+trecho(paso?paso.i:vuelta||trayecto.length)+'.')
    if (vuelta) partes.push('En la esquina, '+segun('cruza ','cruce ','cruzá ')+hacia(rumbo(corte,fin))+', '+trecho(trayecto.length-vuelta)+'.')
    if (paso) partes.push(segun('Cuando veas ','Cuando vea ','Cuando veáis ')+apodo(paso.p,lugar)+', '+segun('cruza ','cruce ','cruzá ')+hacia(rumbo(corte,fin))+', '+trecho(trayecto.length-paso.i)+'.')
    const fijo = lugar.gente.find(g=>!g.pasea&&g.nombre&&dist(g,meta)<=5)
    if (fijo) partes.push('Por ahí se para '+fijo.nombre+'.')
    const pasado = puertas.filter(p=>dist(p,meta)>=4&&dist(p,meta)<=16&&rumbo(meta,p)===rumbo(corte,fin)&&dist(p,corte)>dist(meta,corte)).sort((a,b)=>dist(a,meta)-dist(b,meta))[0]
    if (pasado) partes.push(segun('Si llegas a ','Si llega a ','Si llegáis a ')+apodo(pasado,lugar)+', '+segun('te pasaste.','se pasó.','te pasaste.'))
    return partes.join(' ')
  }
  // Paso a paso, para quien prefiera contar.
  function contar(trayecto) {
    const pasos = []
    for (let i=1;i<trayecto.length;i++) {
      const a = trayecto[i-1], b = trayecto[i]
      const direccion = [b.y<a.y?'hacia arriba':b.y>a.y?'hacia abajo':'', b.x<a.x?'a la izquierda':b.x>a.x?'a la derecha':''].filter(Boolean).join(' y ')
      if (pasos.at(-1)?.direccion === direccion) pasos.at(-1).cuenta++
      else pasos.push({direccion,cuenta:1})
    }
    return pasos.length ? 'Desde aquí: '+pasos.slice(0,4).map(q=>q.cuenta+(q.cuenta===1?' paso ':' pasos ')+q.direccion).join(', después ')+(pasos.length>4?'…':'.') : ''
  }
  function direcciones(pagina=0, vecino=[...vecinos].sort((a,b)=>dist(a,s)-dist(b,s))[0], volver=abrir) {
    const lugar = plano()
    const destinos = lugar.puertas.filter((p,i,l)=>p.rotulo && l.findIndex(t=>t.rotulo===p.rotulo)===i)
    if (lugar.parada) destinos.unshift({...lugar.parada,rotulo:'la parada del por puesto',parada:true})
    if (!destinos.length) return RONDA.mostrar({titulo:'Indicaciones',texto:'Aquí no hay puertas señalizadas. Pruebe en la calle principal.',volver})
    const regresar = () => direcciones(pagina,vecino,volver)
    // Primero, las señas de palabra: hay que reconocer el sitio entre tres. El trazo, solo si se pide.
    function rutaLocal(meta, modo='señas', aviso='') {
      const ruta = camino(meta)
      if (vecino) conocido(vecino).pedido = meta.rotulo
      const otros = destinos.filter(d=>d!==meta&&!d.camino&&dist(d,meta)>9&&dist(d,s)>4).sort((a,b)=>Math.abs(dist(a,meta)-16)-Math.abs(dist(b,meta)-16)).slice(0,2)
      const opciones = [meta,...otros].sort((a,b)=>a.x-b.x||a.y-b.y), clave = lugar.id+'/'+meta.rotulo
      const jugable = ruta.length > 2 && otros.length === 2
      const elegir = d => {
        if (d !== meta) return rutaLocal(meta,'señas',segun('Ahí no es, te desviaste. ','Ahí no es, se me desvió. ','Ahí no es, te desviaste. '))
        const nuevo = !estado().sitios[clave]
        if (nuevo) { estado().sitios[clave] = true; COMERCIO.ganar(s,2); save() }
        sound('win')
        rutaLocal(meta,'trazo','¡Eso es! '+(nuevo?segun('Ya conoces una dirección más. +2 cacaos. ','Ya conoce una dirección más. +2 cacaos. ','Ya conocéis una dirección más. +2 cacaos. '):''))
      }
      const acciones = []
      if (modo === 'señas' && jugable) opciones.forEach((d,i)=>acciones.push(['Es el '+(i+1),()=>elegir(d)]))
      if (ruta.length>1) acciones.push([segun('Acompáñame','Acompáñeme','Acompañame'),()=>{ RONDA.cerrar(); irA(meta.x,meta.y) }])
      if (modo === 'señas' && ruta.length>1) acciones.push([segun('Dibújame el camino','Dibújeme el camino','Dibujame el camino'),()=>rutaLocal(meta,'trazo')])
      if (ruta.length>2) acciones.push(modo==='pasos'?['Con señas, por favor',()=>rutaLocal(meta)]:['Explicar de otra forma',()=>rutaLocal(meta,'pasos')])
      const texto = modo==='pasos' ? contar(ruta) : explicar(ruta,meta)
      RONDA.mostrar({titulo:meta.rotulo[0].toUpperCase()+meta.rotulo.slice(1), subtitulo:vecino?.g.nombre || lugar.nombre,
        texto:[aviso+habla()[2],texto,modo==='señas'&&jugable?'¿Cuál de los tres es?':ruta.length>1?habla()[3]:''].join(' '),
        acciones, volver:regresar, pintar:c=>dibujarRuta(c,lugar,modo==='señas'&&jugable?[]:ruta,modo==='señas'&&jugable?null:meta,modo==='señas'&&jugable?opciones:[]),
        tocar:modo==='señas'&&jugable?(x,y)=>{
          const m = medidas(lugar), cerca = opciones.map(d=>[d,Math.hypot(m.x+(d.x+.5)*m.k-x,m.y+(d.y+.5)*m.k-y)]).sort((a,b)=>a[1]-b[1])[0]
          if (cerca[1] < 40) elegir(cerca[0])
        }:undefined})
    }
    const acciones = destinos.slice(pagina*6,pagina*6+6).map(d=>[d.rotulo,()=>rutaLocal(d)])
    if (destinos.length>6) acciones.push(['Más lugares →',()=>direcciones((pagina+1)%Math.ceil(destinos.length/6),vecino,volver)])
    if (vecinos.length>1) acciones.push(['Preguntar a otro vecino',()=>elegirVecino(0,pagina,volver)])
    RONDA.mostrar({titulo:'¿Cómo llego?',subtitulo:vecino?.g.nombre||lugar.nombre,
      texto:vecino?bienvenida(vecino.g,!!conocido(vecino).veces)+' '+segun('Dime qué buscas y te doy las señas.','Dígame qué busca y le doy las señas.','Decime qué buscáis y te doy las señas.'):'Consulta el croquis de la zona.',
      acciones,volver})
  }
  function elegirVecino(grupo,pagina,volver) {
    const lista=[...vecinos].sort((a,b)=>dist(a,s)-dist(b,s))
    const acciones=lista.slice(grupo*7,grupo*7+7).map(v=>[v.g.nombre,()=>direcciones(pagina,v,volver)])
    if(lista.length>7)acciones.push(['Más vecinos →',()=>elegirVecino((grupo+1)%Math.ceil(lista.length/7),pagina,volver)])
    RONDA.mostrar({titulo:'¿A quién le preguntamos?',subtitulo:plano().nombre,
      texto:'Los vecinos más cercanos están al principio de la lista.',acciones,volver:()=>direcciones(pagina,undefined,volver)})
  }
  const medidas = lugar => { const k = Math.min(596/lugar.w,364/lugar.h); return {k,x:(640-lugar.w*k)/2,y:(416-lugar.h*k)/2} }
  function dibujarRuta(c,lugar,ruta,meta,opciones=[]) {
    const {k,x,y} = medidas(lugar)
    c.fillStyle='#241b32'; c.fillRect(0,0,640,416)
    for (let fila=0; fila<lugar.h; fila++) {
      for (let col=0;col<lugar.w;col++) {
        const tipo = lugar.rejilla[fila][col]
        c.fillStyle = ({w:'#396581',r:'#6b9bbc',h:'#914e47',d:'#ffffb9',t:'#3b705e',b:'#62536c'})[tipo]||('#o'.includes(tipo)?'#423349':'#dfbb88')
        c.fillRect(x+col*k,y+fila*k,k+.5,k+.5)
      }
    }
    for (const p of ruta) {
      c.fillStyle='#452849'
      c.fillRect(x+p.x*k,y+p.y*k,k,k)
      c.fillStyle='#ffcb53'
      c.fillRect(x+(p.x+.2)*k,y+(p.y+.2)*k,.6*k,.6*k)
    }
    const seña = (p,color,texto) => {
      const u=x+(p.x+.5)*k, v=y+(p.y+.5)*k, r=texto?14:10
      c.fillStyle='#231f35';c.fillRect(u-r,v-r,2*r,2*r)
      c.fillStyle=color;c.fillRect(u-r+3,v-r+3,2*r-6,2*r-6)
      if (texto) { c.font='bold 18px monospace'; c.textAlign='center'; c.fillStyle='#231f35'; c.fillText(texto,u,v+7) }
    }
    seña(s,'#49ffd6')
    if (meta) seña(meta,'#ff4960')
    opciones.forEach((p,i)=>seña(p,'#ffd86a',String(i+1)))
  }

  // ---- Oficios y vidas de la gente que ya pasea por los mapas. Cada quien abre su casa, y un tiempo después le ha pasado algo más.
  const PERSONAS = [
    {id:'tere',lugar:'caracas',nombre:'Señora Tere',cara:'abuela',titulo:'La ventana del sexto',lamina:'tere',sitio:[300,178],
      pregunta:'Los del cuarto piso creen que yo soy una metiche. ¿Será que les cuento lo de la bomba de agua? Sube, que tengo café.',
      tema:'Vi al portero llenando tobitos para las señoras del bloque. Él llega cansado y yo aquí con este teléfono sin hacer nada.',
      cosas:[['El teléfono',343,135,'Tiene pegada una lista a mano: plomero, bomberos, la niña del quinto. Al final dice «Lucía, después de las siete».'],
        ['Los retratos',105,42,'Tere joven en la avenida, un señor con sombrero y una niña sin dos dientes. «Esa es mi nieta. Los dientes ya le salieron».'],
        ['La ventana',303,40,'Desde aquí se ven el tanque de agua, la cola del pan y quién saluda a quién. Metiche no: bien informada.']],
      planes:[['Organizar turnos de vecinos','Me anoté de primera. Yo hago las llamadas, el del cuarto carga los tobos y la niña del quinto revisa la lista.'],
        ['Pedir ayuda al plomero','¡Era una goma! El plomero puso la pieza y yo puse el café. Le quedó bueno el arreglo. A mí, el café.']],
      vuelta:'Ya nadie me dice metiche. Ahora soy la coordinadora del edificio.',
      luego:{pregunta:'¡Sube! El edificio quiere hacer algo en la azotea y nadie se pone de acuerdo.',
        tema:'Con la bomba andando sobra agua en el tanque los domingos. Unos quieren un huerto y otros una bombona y un dominó.',
        planes:[['Votar por el huerto','Sembramos cilantro, ají dulce y una mata de lechosa que no cabe en el ascensor. El del cuarto riega y yo superviso.'],
          ['Votar por el dominó','Pusimos cuatro mesas. El portero le ganó al presidente de la junta y desde entonces hay agua a la hora que es.']],
        vuelta:'{Mijo|Mija}, el edificio era de gente que se cruzaba en el ascensor. Ahora es de vecinos. Tócame el timbre cuando quieras.'}},
    {id:'aire',lugar:'cabimas',nombre:'Nolberto',cara:'petrolero',titulo:'El taller de Nolberto',lamina:'taller',sitio:[256,190],
      pregunta:'¿Vos oís ese golpeteo? Es el ventilador de la escuela. Le cambié hasta el color y sigue sonando. Vení al garaje.',
      tema:'En mi garaje hay tostadoras, planchas y un ventilador que se va caminando solo por la mesa. ¿Qué revisáis primero?',
      cosas:[['Las tostadoras',150,118,'Tres, y ninguna es suya. Cada una lleva un papelito con el nombre de la dueña y la fecha. La amarilla espera desde marzo.'],
        ['El tablero',250,28,'Cada herramienta tiene su silueta pintada. Falta el alicate. «Ese lo tiene mi hermano desde el noventa y ocho».'],
        ['El ventilador rojo',176,240,'Está de pie en el piso, amarrado con un mecate. «Pa’ que no se me vaya. Este camina, vos no me creéis».']],
      planes:[['La base coja','¡Una patica más corta que las otras! Le puse una gomita y ahora ni se mueve.'],
        ['Las aspas','Mirá este montón de polvo pegado de un solo lado. ¡Con razón se iba de parranda!']],
      vuelta:'La maestra me trajo un diploma de los muchachitos. Dice «Doctor de las cosas». Me lo van a enmarcar.',
      luego:{pregunta:'¡Vení, vení! Tengo una fila de muchachos en la puerta y ninguno trae nada dañado.',
        tema:'Quieren aprender a reparar. Yo nunca le he enseñado a nadie. ¿Cómo empiezo sin que me quemen el garaje?',
        planes:[['Desarmar una radio entre todos','La abrimos en la mesa y nos sobraron tres tornillos. ¡Y sonó! Los tornillos los guardamos en un frasco con la fecha.'],
          ['Que cada quien traiga algo de su casa','Llegaron con una licuadora, un reloj y una muñeca que decía «mamá» al revés. La muñeca la dejamos así, que daba risa.']],
        vuelta:'Los sábados esto parece un liceo. Yo pongo las herramientas, ellos ponen las preguntas. Hay preguntas que me las llevo pa’ la cama.'}},
    {id:'beto',lugar:'valencia',nombre:'Mototaxi Beto',cara:'motorizado',titulo:'Dos cascos y un mandado',lamina:'beto',sitio:[360,205],
      pregunta:'Un señor dejó este casco en la moto. Tiene un teléfono escrito adentro, pero le falta un número. ¿Me ayudas a pensar?',
      tema:'Me acuerdo del señor porque venía del mercado con las manos llenas de naranjas. En la hebilla dice «Tito».',
      cosas:[['Los cascos',421,28,'El rojo es de Beto. El azul es para quien suba. Adentro huele a naranja y tiene un teléfono con seis números y una mancha.'],
        ['La moto en la sala',306,205,'Duerme adentro, sobre una estera. «Afuera se me resfría». La mamá de Beto dice que la quiere más que a ella.'],
        ['El retrato',276,43,'Beto a los diez años, en una bicicleta prestada. Detrás, con letra de niño: «Un día voy a llevar gente».']],
      planes:[['Buscar al vigilante Tito','¡Él mismo! Mira, nos dejó una bolsa de naranjas. Me guardo una pa’l camino.'],
        ['Preguntarle a Yubi','¡Qué ojo! Yubi me dijo hasta dónde trabajaba el cliente. Se llama Tito y es vigilante.']],
      vuelta:'Ahora le pregunto a todo el que se baja si lleva sus corotos. A ti también, por si acaso.',
      luego:{pregunta:'¡Epa! Me estudié los atajos de Valencia completa. Me falta decidir por dónde meto la ruta nueva.',
        tema:'Hay gente del sur que pierde media mañana para llegar al hospital. Yo conozco dos callecitas. Una es más corta y la otra tiene más sombra.',
        planes:[['La más corta','¡Ocho minutos! Una señora llegó a la consulta antes que el doctor. Desde hoy, para ti también hay puesto.'],
          ['La de la sombra','Tarda un pelo más, pero la gente llega contenta y peinada. Desde hoy, para ti también hay puesto.']],
        vuelta:'Dime adónde vas y agárrate. En Valencia, a cualquier puerta, tres cacaos. Al hospital no se cobra.'}},
    {id:'ana',lugar:'barinas',nombre:'Profesora Ana',cara:'ejecutiva',titulo:'La última clase de Ana',lamina:'ana',sitio:[296,215],
      pregunta:'Me jubilé en julio. Ayer me encontré corrigiendo la ortografía del menú de la arepera. Pase, que le cuento.',
      tema:'No me hallo en la casa. Los muchachos preguntan si vuelvo. Tengo una caja de tizas y dos tardes libres.',
      cosas:[['El pizarrón',303,30,'La suma está bien y el sol tiene cara. Lo borra todas las noches y lo vuelve a escribir todas las mañanas.'],
        ['El globo',208,115,'Tiene una curita pegada sobre el Atlántico. «Se cayó en tercer grado. Ese año aprendieron dónde queda el piso».'],
        ['Los pupitres',240,190,'Son cuatro que la escuela iba a botar. En uno dice, tallado con mucha paciencia: «Aqui estubo Chelo». Le puso la nota al lado: 07.']],
      planes:[['Abrir un círculo de lectura','¡Se nos llenó el corredor! Ya leen ellos y yo escucho. Aprendí que hasta el más callado tiene un cuento.'],
        ['Hacer un periódico de aula','El primer titular lo puso Dieguito. «Se busca la pelota detrás del tinaco». La conseguimos al cierre de edición.']],
      vuelta:'¡Qué alegría! Mis alumnos ya me mandan los textos corregidos. Estoy perdiendo el oficio.',
      luego:{pregunta:'Mire quién vino a leer: la abuela de Dieguito. Tiene setenta y seis años y quiere firmar con su nombre.',
        tema:'Doña Petra trae la cédula en una bolsita. Donde va la firma hay una huella. Dice que no quiere morirse sin verse escrita.',
        planes:[['Empezar por la P','Llenó tres páginas de pes. La última parecía una flor. Al mes siguiente fue a sacarse la cédula nueva, y firmó.'],
          ['Empezar por el nombre del nieto','Escribió «Diego» antes que «Petra». El muchacho lo recortó y lo lleva en el morral. Después aprendió el suyo.']],
        vuelta:'Yo creía que me había jubilado de enseñar. Me jubilé fue de pasar lista.'}},
    {id:'ligas',lugar:'maracaibo',nombre:'Junior',cara:'beisbolista',titulo:'La prueba de Junior',lamina:'junior',sitio:[330,215],
      pregunta:'Me llamaron pa’ la prueba. ¡Imaginate, vos! Casi que le digo al teléfono «gracias, mi amor». Vení a la casa, que estoy que me como las uñas.',
      tema:'Me ven batear esta tarde. Quiero sacar todas del estadio, pero en el último juego me ponché tres veces.',
      cosas:[['Los trofeos',200,100,'Todos dicen «participación» menos uno, chiquitico: «Mejor compañero». Ese es el que le saca brillo la mamá.'],
        ['La pelota remendada',255,252,'La cosió su papá con hilo de pescar. «Con esa aprendí. Bota raro, por eso ahora le pego a cualquier cosa».'],
        ['La cartelera',448,30,'Hay un calendario con un círculo rojo y un papel que dice: «Dormir. Comer. No pensar». Las tres están tachadas y vueltas a escribir.']],
      planes:[['Practicar la paciencia','Dejé pasar la primera, esperé mi lanzamiento y me salió una línea. ¡Me llamaron pa’ otra prueba!'],
        ['Practicar el toque de bola','Hice avanzar al corredor. Me preguntaron quién me enseñó a pensar en el equipo. ¡Les hablé de vos!']],
      vuelta:'Todavía me falta pa’ las Grandes Ligas. Vos guardame esa pelota, que algún día te la firmo.',
      luego:{pregunta:'Ya fue la segunda prueba. Vení, que te lo cuento sentado.',
        tema:'No quedé. Me dijeron que volviera el año que viene. Y afuera estaban los muchachitos de la cuadra esperando que les contara.',
        planes:[['Contarles la verdad','Se quedaron callados. Después el más chiquito me prestó su guante. «Pa’ que practiquéis», me dijo. Imaginate.'],
          ['Invitarlos a practicar','Ahora somos once. Les enseño a esperar la bola buena. Yo también la estoy esperando.']],
        vuelta:'Entreno a las cinco con los muchachos y a las siete solo. El año que viene vuelvo. Y si no, ya tengo equipo.'}},
    {id:'silla',lugar:'coro',nombre:'Chofer Nando',cara:'chofer',titulo:'La silla de don Gumersindo',lamina:'barberia-cerrada',abierta:'barberia',sitio:[330,205],
      pregunta:'Mi papá dejó la barbería cerrada y la gente se sigue sentando afuera. Ahí se resuelve el país cada tarde. Venga, tengo la llave.',
      tema:'Voy a abrir al terminar la ruta. Aprendí a cortar viendo al viejo. ¿Por dónde empiezo?',
      cosas:[['Las sillas rojas',224,150,'Giran, suben y suenan a carreta. En el brazo de la izquierda hay marcas de uñas: ahí se cortó el pelo medio Coro.'],
        ['Los frascos',232,85,'Agua de colonia, alcohol y talco. En el último dice «no tocar» con la letra de don Gumersindo. Es caramelo.'],
        ['La radio',592,105,'Está sintonizada en la misma emisora desde que cerraron. Nando la prende bajito para que no se sienta sola la pared.']],
      planes:[['Pulir el espejo','¡El primer cliente fue mi papá! Me dejó hacerle la barba y me cobró las clases.'],
        ['Sacar dos sillas a la acera','El viejo se sentó a contar cuentos. Le trajeron hasta una radio. Resultó que el negocio era la conversa.']],
      vuelta:'Si va a pasar por la barbería llévese un tema, que del precio del queso ya se habló bastante.',
      luego:{pregunta:'Entre, que hoy la barbería está llena. Hay un cliente que no quiere cortarse el pelo.',
        tema:'Es Goyito. Le toca su primer corte y se agarra de la puerta con las dos manos. Mi papá tenía un truco, pero no me lo quiso decir.',
        planes:[['Sentarse uno primero','Me puse yo la bata. Goyito me dio dos tijeretazos y ahora ando así. Después se sentó él, muerto de la risa.'],
          ['Abrir el frasco de «no tocar»','¡Caramelo de coco! Ese era el truco. El viejo se rió desde la acera: «Tardaste cuarenta años en abrirlo».']],
        vuelta:'Manejo de día y corto de tarde. Mi papá ya no dice «la barbería mía». Dice «la barbería del muchacho».'}}
  ]
  const segunda = p => hecho(p.id) && !hecho(p.id+'2') && reposado(p.id)
  function tertulia(p,aviso='') {
    const otra = segunda(p), id = otra||hecho(p.id+'2') ? p.id+'2' : p.id, capitulo = id === p.id ? p : p.luego
    const guardado = hecho(id), eleccion = paso(id)
    const texto = aviso || (guardado ? capitulo.vuelta : eleccion ? capitulo.planes[eleccion-1][1] : capitulo.tema)
    const acciones = []
    if (!guardado && !eleccion) capitulo.planes.forEach(([nombre],i)=>acciones.push([nombre,()=>{avanzar(id,i+1);tertulia(p)}]))
    if (!guardado && eleccion) acciones.push([id===p.id?'Anotar el recuerdo · 18 cacaos':'Guardar la segunda visita · 24 cacaos',()=>{premiar(id,id===p.id?18:24);tertulia(p,capitulo.vuelta)}])
    if (p.id==='beto' && hecho('beto2') && s.lugar==='valencia') acciones.push(['Atajos de Beto',()=>atajos()])
    p.cosas.forEach(([n,,,t],i)=>acciones.push([(mira(p.id+'-casa',i)?'✓ ':'')+n,()=>{mirar(p.id+'-casa',i);tertulia(p,t)}]))
    if (guardado) acciones.push(['Ver el vecindario',vecindario])
    RONDA.mostrar({titulo:p.titulo,subtitulo:p.nombre+' · '+LUGARES[p.lugar].nombre+(id!==p.id?' · Segunda visita':guardado?' · Vuelva dentro de unas horas':''),
      texto:concuerda(texto),acciones,volver:vecindario,pintar:hogar(p.abierta&&hecho(p.id)?p.abierta:p.lamina,p.cara,p.nombre,p.sitio,p.cosas,p.id+'-casa'),
      tocar:(x,y)=>{const i=cercano(p.cosas.map(q=>[q[1],q[2]]),x,y,46);if(i>=0){mirar(p.id+'-casa',i);tertulia(p,p.cosas[i][3])}}})
  }
  const cercano = (puntos,x,y,radio) => {
    let mejor=-1, d=radio
    puntos.forEach(([a,b],i)=>{const k=Math.hypot(a-x,b-y);if(k<d){d=k;mejor=i}})
    return mejor
  }
  // Mototaxi: deja al grupo en la puerta que se elija.
  function atajos(pagina=0) {
    const l=plano(), puertas=l.puertas.filter((p,i,t)=>p.rotulo&&!p.camino&&t.findIndex(q=>q.rotulo===p.rotulo)===i)
    const acciones=puertas.slice(pagina*6,pagina*6+6).map(p=>{
      const gratis=/hospital/i.test(p.rotulo), precio=gratis?0:3
      return [p.rotulo+(gratis?' · gratis':' · 3 cacaos'),()=>{
        s.cacao-=precio
        RONDA.salir()
        colocar(l.id,fuera({lugar:l.id,x:p.x,y:p.y}))
        sound('win');save();sync()
        avisar('Beto: ¡Llegamos! Revisa que no se te quede nada.')
      },s.cacao<precio]
    })
    if(puertas.length>6)acciones.push(['Más puertas →',()=>atajos((pagina+1)%Math.ceil(puertas.length/6))])
    const p=PERSONAS.find(q=>q.id==='beto')
    RONDA.mostrar({titulo:'Atajos de Beto',subtitulo:l.nombre+' · '+s.cacao+' cacaos',texto:'«Agárrate duro y no me tapes el retrovisor. ¿Adónde te llevo?»',
      acciones,volver:()=>tertulia(p),pintar:hogar(p.lamina,p.cara,p.nombre,p.sitio,[],'')})
  }
  function vecindario() {
    const acciones = PERSONAS.map(p=>{
      const local = p.lugar===aqui() || hecho(p.id)
      return [(hecho(p.id+'2')?'✓✓ ':segunda(p)?'¡Novedad! ':hecho(p.id)?'✓ ':'')+p.titulo+' · '+LUGARES[p.lugar].nombre,()=>tertulia(p),!local]
    })
    const n=PERSONAS.reduce((a,p)=>a+hecho(p.id)+hecho(p.id+'2'),0)
    RONDA.mostrar({titulo:'La cuadra',subtitulo:n+' de 12 recuerdos',
      texto:'Busque a cada vecino en su ciudad y hable con él. La primera vez abre su casa. Unas horas después siempre ha pasado algo más.',
      acciones,volver:abrir})
  }

  // ---- Familias repartidas. Quien haga falta para el paso siguiente espera de verdad en el mapa, cerca de la entrada.
  const FAMILIAS = {
    regreso:{titulo:'El cuarto de Lucía',premio:120,mes:12,
      pasos:[
        {lugar:'caracas',nombre:'Señora Tere',cara:'abuela',lamina:'tere',sitio:[300,178],frase:'Mi nieta Lucía manda notas de voz desde Lima. Yo las pongo mientras riego las matas. Anda a Valencia y dile a su hermano que aquí sigue su cama.',boton:'Guardar el recado'},
        {lugar:'valencia',nombre:'Julián',cara:'estudiante',dice:'¿Vienes de parte de mi abuela? Ven, apártate un poquito, que esto es secreto.',frase:'No le digas nada a mi abuela todavía. Mi hermana logró cambiar el pasaje para diciembre. Pasa por Porlamar, que tía Mireya tiene lo único que nos falta.',boton:'Anotar el vuelo'},
        {lugar:'porlamar',nombre:'Tía Mireya',cara:'margarita',dice:'¡Te estaba esperando, mi cielo! Julián me avisó. Tengo la foto en la cartera.',frase:'Aquí está. Mírala, Lucía aprendiendo a nadar con un pote de mantequilla en cada mano. Vamos a ponerla en su cuarto.',boton:'Llevar la foto'},
        {lugar:'caracas',nombre:'Julián',cara:'estudiante',lamina:'lucia',sitio:[300,190],boton:'Reunir a la familia',
          frase:'Abuela está en el balcón y no sospecha nada. Ayúdame a dejar el cuarto como si Lucía hubiera salido ayer.',
          listo:'Ya oí la maleta dando tumbos en la escalera. ¿Le avisamos, o que Lucía le tape los ojos como cuando era chiquita?',
          espera:'El cuarto está listo. El vuelo de Lucía llega en diciembre: volvamos entonces. El calendario se puede adelantar descansando.',
          tareas:[['Tender la cama',138,165,'La colcha la tejió Tere el año en que Lucía se fue. Todavía tiene el precio de la lana prendido con un alfiler.'],
            ['Colgar la foto',208,42,'Queda junto al otro retrato: la niña de los potes de mantequilla y la muchacha de la toga. La misma cara de susto.'],
            ['Sentar la muñeca',219,160,'Se llama Pelusa y ha dormido sola cinco años. La sentamos mirando a la puerta.']]}],
      cierre:['Diciembre en Caracas','«¿Quién es?» Tere guarda silencio un rato. «La mano izquierda todavía te huele a mandarina, Lucía». Esta vez están todos en la foto.']},
    gallos:{titulo:'Un paquete para Rubén',premio:60,
      pasos:[
        {lugar:'andes',nombre:'Señora Benilde',cara:'andina',frase:'Mi hermano Rubén maneja un autobús en Madrid. Llama los domingos y yo siempre le digo que todo está bien. Quiero mandarle algo que huela a la casa. ¿Qué le pongo?',
          botones:['Café tostado en el patio','La ruana de papá']},
        {lugar:'barinas',nombre:'Primo Eleazar',cara:'llanero',dice:'¿Usted es quien anda con el paquete para Rubén? Lléguese, que yo le tengo una cosa que no pesa.',frase:'Mándele esto: los gallos de la casa, grabados a las cuatro de la mañana. Allá el despertador le suena a máquina. Que se despierte con Cristóbal, que era pollito cuando él se fue.',boton:'Grabar los gallos'},
        {lugar:'andes',nombre:'Señora Benilde',cara:'andina',boton:'Contestar la llamada',reposo:'gallos-envio',
          espera:'El paquete ya salió. Un encargo así tarda sus horas en llegar. Vuelva más tarde, que yo le guardo puesto junto al teléfono.',
          frase:'¡Está sonando! Y no es domingo. Conteste usted, que a mí me tiemblan las manos.'}],
      cierre:['Una llamada que no era domingo','Rubén abre la caja frente a la pantalla y no dice nada. Se oye a Cristóbal cantar dos veces. «Beni», dice al fin, «esto huele a la casa». Benilde le cuenta entonces que no todo está bien, y él también. Hablan hora y media.']}
  }
  function familia(id='regreso',aviso='') {
    const f=FAMILIAS[id], listo=hecho(id), i=Math.min(paso(id),f.pasos.length-1), p=f.pasos[i]
    const aquiMismo = p.lugar===aqui(), tareas=p.tareas||[], pendiente=tareas.some((_,k)=>!mira(id+'-tareas',k))
    const espera = !listo && i===f.pasos.length-1 && (f.mes&&mes()!==f.mes || p.reposo&&!reposado(p.reposo))
    const volver = () => abrir()
    if (listo) return RONDA.mostrar({titulo:f.titulo,subtitulo:f.cierre[0]+' · '+f.premio+' cacaos',texto:f.cierre[1],
      acciones:[['Otras familias',familias]],volver,pintar:id==='regreso'?retratoFamilia:llamada})
    const donde = (i+1)+' de '+f.pasos.length+' · '+p.nombre+' · '+LUGARES[p.lugar].nombre
    if (!aquiMismo) return RONDA.mostrar({titulo:f.titulo,subtitulo:donde,texto:p.nombre+' '+(vecinoFijo(p)?'vive':'espera')+' en '+LUGARES[p.lugar].nombre+(vecinoFijo(p)?'.':', cerca de la entrada.')+' Viaje hasta allí y converse en persona.',
      acciones:[['Otras familias',familias]],volver,pintar:postal(p.lugar,p.cara,p.nombre)})
    const acciones=[], seguir=()=>{
      if (i<f.pasos.length-1) { avanzar(id); if (id==='gallos') estado().cuando['gallos-envio']=s.clock } else premiar(id,f.premio)
      poblar();familia(id)
    }
    if (pendiente) tareas.forEach(([n,,,t],k)=>{if(!mira(id+'-tareas',k))acciones.push([n,()=>{mirar(id+'-tareas',k);familia(id,t)}])})
    else if (!espera) for (const b of p.botones||[p.boton]) acciones.push([b,()=>{if(p.botones)estado().regalo=b;seguir()}])
    if (id==='regreso' && i===0) acciones.push(['Ver el cuarto de Lucía',()=>cuarto()])
    RONDA.mostrar({titulo:f.titulo,subtitulo:donde,texto:aviso||(pendiente?p.frase:espera?p.espera:p.listo||p.frase),acciones,volver,
      pintar:p.lamina?hogar(p.lamina,p.cara,p.nombre,p.sitio,tareas,id+'-tareas'):postal(p.lugar,p.cara,p.nombre),
      tocar:pendiente?(x,y)=>{const k=cercano(tareas.map(q=>[q[1],q[2]]),x,y,50);if(k>=0&&!mira(id+'-tareas',k)){mirar(id+'-tareas',k);familia(id,tareas[k][3])}}:undefined})
  }
  const vecinoFijo = p => LUGARES[p.lugar].gente.some(g=>g.nombre===p.nombre) || p.lamina
  function cuarto(aviso='') {
    const cosas=[['La cartelera',90,42,'Una entrada de concierto, el horario de quinto año y un papel: «Lima: abrigo, papeles, número de Julián». Lo demás lo aprendió allá.'],
      ['El cuatro',545,45,'Le falta la segunda cuerda. Tere no la cambió: «Eso lo arregla ella, que es quien lo desafinó».'],
      ['El cofre',240,120,'Está cerrado, pero la llave cuelga al lado. Nadie lo ha abierto. En esta casa se pregunta primero.']]
    RONDA.mostrar({titulo:'El cuarto de Lucía',subtitulo:'Sexto piso · Caracas',
      texto:aviso||'La cama está hecha y las matas, regadas. Tere abre la ventana todas las mañanas «para que el cuarto no se olvide de la calle».',
      acciones:[...cosas.map(([n,,,t])=>[n,()=>cuarto(t)]),['Volver con Tere',()=>familia('regreso')]],volver:()=>familia('regreso'),
      pintar:hogar('lucia','abuela','Señora Tere',[420,190],cosas,''),
      tocar:(x,y)=>{const i=cercano(cosas.map(q=>[q[1],q[2]]),x,y,46);if(i>=0)cuarto(cosas[i][3])}})
  }
  function familias() {
    RONDA.mostrar({titulo:'Familias repartidas',subtitulo:Object.keys(FAMILIAS).filter(hecho).length+' de 2 reencuentros',
      texto:'Unos se fueron y otros se quedaron. En cada paso hay alguien esperándole en persona, en su ciudad.',
      acciones:Object.entries(FAMILIAS).map(([id,f])=>[(hecho(id)?'✓ ':'')+f.titulo+' · '+(hecho(id)?f.cierre[0]:LUGARES[f.pasos[Math.min(paso(id),f.pasos.length-1)].lugar].nombre),()=>familia(id)]),volver:abrir})
  }

  // ---- Gente que solo está a ratos: familiares de paso, patinadores del domingo y patinata de diciembre.
  const PASEO = {
    domingo:[['patineta','Patinadora Yuli','¡Domingo sin carros! Bueno, casi sin carros. ¡Permiso, permiso!'],['nino','Samuelito','Mi papá dice que si aprendo a frenar me compra un cepillado. Todavía no he aprendido.'],['tendero','Heladero Cheo','Los domingos vendo el doble y camino la mitad. ¡Hay de coco, de mantecado y de «el que quede»!']],
    navidad:[['nina','Patinadora Mari','¡Es la patinata! Nos dan las tres de la mañana y las mamás nos traen chocolate.'],['musico','Aguinaldero Efraín','Estamos ensayando el aguinaldo. Falta quien toque la charrasca y sobra quien opine.'],['cocinera','Hallaquera Mery','Una pone la masa, otra el guiso y otra amarra. Si se calla la cocina es que alguien se comió las aceitunas.']]
  }
  function sitioLibre(l, n) {
    const ocupado=(x,y)=>[...l.gente,...l.cofres,...l.carteles,l.parada,l.teleferico,...(l.puestos||[]).map(([a,b])=>({x:a,y:b}))].some(g=>g&&Math.abs(g.x-x)<2&&Math.abs(g.y-y)<2)
    const pisa=(x,y)=>l.rejilla[y]?.[x]==='.'
    const lista=[]
    for(let r=3;r<16&&lista.length<=n;r++)for(let y=l.entrada.y-r;y<=l.entrada.y+r;y++)for(let x=l.entrada.x-r;x<=l.entrada.x+r;x++) {
      if(Math.max(Math.abs(x-l.entrada.x),Math.abs(y-l.entrada.y))!==r||lista.length>n)continue
      // Con holgura alrededor, para no cerrarle el paso a nadie, y lejos de las puertas y del compañero anterior.
      if(![[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1]].every(([a,b])=>pisa(x+a,y+b))||ocupado(x,y))continue
      if(l.puertas.some(p=>Math.abs(p.x-x)<2&&Math.abs(p.y-y)<3)||lista.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<4))continue
      lista.push([x,y])
    }
    return lista[n]
  }
  function gente(l) {
    const r=[]
    if(!poblado(l))return r
    for(const [id,f] of Object.entries(FAMILIAS)){
      const p=f.pasos[paso(id)]
      if(!hecho(id)&&p?.dice&&p.lugar===l.id&&!vecinoFijo(p)){const c=sitioLibre(l,0);if(c)r.push({x:c[0],y:c[1],id:p.cara,nombre:p.nombre,dice:'1:'+p.dice,familia:id})}
    }
    const paseo=mes()===12?PASEO.navidad:RONDA.domingo()?PASEO.domingo:null
    if(paseo&&l.tipo!=='pueblo')paseo.forEach(([id,nombre,dice],i)=>{const c=sitioLibre(l,i+1);if(c)r.push({x:c[0],y:c[1],id,nombre,dice:'1:'+dice,pasea:id!=='tendero',deTemporada:true})})
    return r
  }

  // Los siete capítulos grandes se juegan en la zona de origen. Sus fichas quedan en el cuaderno.
  const BIBLIO='https://bibliofep.fundacionempresaspolar.org/'
  const CAPITULOS = [
    {id:'actas',lugar:'caracas',autor:'Candelaria, archivera',titulo:'Dos fechas en Caracas',fecha:'1810 y 1811',
      memoria:'El 19 de abril de 1810 se formó en Caracas una Junta que gobernaría en nombre de Fernando VII. El Congreso declaró la Independencia el 5 de julio de 1811.',
      fuente:'Fundación Empresas Polar · Revolución del 19 de abril de 1810 y 5 de julio de 1811',
      enlaces:[BIBLIO+'dhv/entradas/r/revolucion-del-19-de-abril-de-1810/',BIBLIO+'dhv/entradas/5/5-de-julio-de-1811/'],jugar:actas},
    {id:'sierra',lugar:'coro',autor:'Digna, investigadora',titulo:'Voces de la sierra',fecha:'1795',
      memoria:'José Leonardo Chirino encabezó en 1795 una insurrección en la sierra de Coro contra la esclavitud y las desigualdades coloniales. Fue perseguido, apresado y condenado. Su familia también fue castigada.',
      fuente:'Fundación Empresas Polar · José Leonardo Chirino',
      enlaces:[BIBLIO+'dhv/entradas/c/chirino-jose-leonardo/'],jugar:sierra},
    {id:'cine',lugar:'maracaibo',autor:'Josué y la restauradora Yraida',titulo:'Cine en el Baralt',fecha:'1897',
      memoria:'En enero de 1897 se proyectaron en el Teatro Baralt de Maracaibo cintas que mostraban escenas de la vida local. Una de ellas mostraba a muchachos bañándose en la laguna de Maracaibo.',
      fuente:'Fundación Empresas Polar · Cine',enlaces:[BIBLIO+'dhv/entradas/c/cine/'],jugar:cineBaralt},
    {id:'pozo',lugar:'cabimas',autor:'Yenifer y su álbum',titulo:'La orilla y el pozo',fecha:'1922',
      memoria:'El 14 de diciembre de 1922 reventó el pozo Los Barrosos n.º 2, cerca de Cabimas. La explotación petrolera transformó la costa oriental del lago. Los campamentos diferenciaban las viviendas según el puesto de sus trabajadores.',
      fuente:'Fundación Empresas Polar · Petróleo crudo y campamentos petroleros',
      enlaces:[BIBLIO+'dhv/entradas/p/petroleo-crudo/',BIBLIO+'media/1029/gv_t3_c28_p486_611_lres_single_preview.pdf#page=9'],jugar:pozo},
    {id:'voto',lugar:'barinas',autor:'Profesora Ana y su madre',titulo:'Mi madre en la fila',fecha:'1946',
      memoria:'En julio de 1944 se presentaron 12.346 firmas por el voto femenino. En 1946, al elegir la Asamblea Nacional Constituyente, hombres y mujeres de 18 años en adelante pudieron votar sin distinción de sexo ni de grado de instrucción. También fueron elegidas mujeres para la Asamblea.',
      fuente:'Fundación Empresas Polar · Historia del sufragio femenino',
      enlaces:[BIBLIO+'media/1280104/vsxx_l1_10_nosotros_9_t.pdf#page=16'],jugar:voto},
    {id:'callao',lugar:'gransabana',autor:'Madama Eloísa',titulo:'Carnaval de El Callao',fecha:'El Callao · Bolívar',
      memoria:'El carnaval de El Callao lleva en sus comparsas y su calipso la memoria afroantillana de la localidad. Las madamas transmiten la historia de la comunidad y sus valores.',
      fuente:'UNESCO · El Carnaval de El Callao',
      enlaces:['https://ich.unesco.org/es/RL/el-carnaval-de-el-callao-representacion-festiva-de-una-memoria-e-identidad-cultural-01198'],jugar:callao},
    {id:'hato',lugar:'elorza',autor:'Chelo',titulo:'El hato de Chelo',fecha:'Apure · Elorza',
      memoria:'Los cantos de trabajo del llano acompañan el arreo y el ordeño. Se cantan a capela y se transmiten al compartir las faenas del hato en los llanos de Colombia y Venezuela.',
      fuente:'UNESCO · Cantos de trabajo de Los Llanos de Colombia y Venezuela',
      enlaces:['https://ich.unesco.org/es/USL/cantos-de-trabajo-de-los-llanos-de-colombia-y-venezuela-01285'],jugar:hato}
  ]
  function local(c) {
    return aqui()===c.lugar || (c.id==='callao'&&aqui()==='canaima') || (c.id==='hato'&&aqui()==='barinas')
  }
  function abrirFicha(c) {
    if (hecho(c.id)) return ficha(c)
    if (local(c)) return c.jugar(c)
    RONDA.mostrar({titulo:c.titulo,subtitulo:c.fecha,
      texto:'Para iniciar este episodio, visite '+LUGARES[c.lugar].nombre+' y abra las Crónicas. '+c.autor+' le espera allí.',
      acciones:[['Volver al cuaderno',cuaderno]],volver:cuaderno})
  }
  function cuaderno() {
    const total = CAPITULOS.filter(c=>hecho(c.id)).length
    const acciones = CAPITULOS.map(c=>[(hecho(c.id)?'✓ ':local(c)?'Aquí · ':'')+c.titulo+' · '+(hecho(c.id)?c.fecha:LUGARES[c.lugar].nombre),()=>abrirFicha(c)])
    RONDA.mostrar({titulo:'Las hojas de Aurora',subtitulo:total+' de 7 hojas recuperadas',
      texto:'Encuentre cinco capítulos de historia y dos de cultura. Las fichas recogen hechos documentados. Los diálogos y las pruebas son ficción.',
      acciones,volver:abrir})
  }
  function ficha(c) {
    premiar(c.id,60)
    const acciones=[['Cuaderno',cuaderno]]
    c.enlaces.forEach((url,i)=>acciones.push(['Fuente'+(c.enlaces.length>1?' '+(i+1):'')+' ↗',()=>globalThis.open?.(url,'_blank','noopener,noreferrer')]))
    RONDA.mostrar({titulo:c.titulo,subtitulo:c.fecha+' · Hoja recuperada · 60 cacaos',texto:c.memoria+'\n\n'+c.fuente+'.',
      acciones,volver:cuaderno,pintar:escena(c.id,4)})
  }
  function pagina(c,texto,acciones,detalle=0,opciones={}) {
    RONDA.mostrar({titulo:c.titulo,subtitulo:c.fecha+' · '+c.autor,texto,acciones,volver:cuaderno,pintar:escena(c.id,detalle),...opciones})
  }
  // ---- Lugares de época. Se recorren con el farol de doña Aurora: nadie viaja al pasado, el farol solo alumbra lo que cuentan los papeles.
  let luz = {id:'',x:320,y:300,de:[320,300],at:-1e9}
  function alumbrar(id,x,y) {
    if (luz.id !== id) luz = {id,x,y,de:[320,390],at:now()}
    else if (luz.x !== x || luz.y !== y) luz = {id,x,y,de:[luz.x,luz.y],at:now()}
  }
  // Recorrido por una lámina: puntos [nombre,x,y]; tocar uno equivale a su botón.
  const tocarPunto = (puntos,fn,radio=70) => (x,y) => { const i=cercano(puntos.map(p=>[p[1],p[2]]),x,y,radio); if(i>=0)fn(i) }

  const PLAZA = [['El Cabildo',80,150],['La Catedral',304,150],['La imprenta',576,150],['El mercado',110,268]]
  const VOCES_PLAZA = [
    'Un escribano sopla la tinta y no levanta la vista. «Aquí se guarda lo que se decide. Lo que se grita, en la plaza».',
    'El campanero baja las escaleras de dos en dos. «Yo marco la hora y aviso los incendios. Papeles no guardo, que se mojan».',
    'El cajista arma las palabras al revés, letra por letra. «Hace nada que hay imprenta en Caracas. Ahora las noticias tienen olor».',
    'Una vendedora de arepas baja la voz. «Aquí llega todo primero: el maíz, la lluvia y los chismes».']
  function actas(c,aviso='') {
    const documentos = [
      ['Cabildo','El capitán general Vicente Emparan deja el mando. El Cabildo de Caracas se reúne y se forma una Junta.','19 de abril de 1810',0,'El primer papel lo firmaron los que se sentaban a gobernar la ciudad.'],
      ['Congreso','El Congreso debate y acuerda la declaración de Independencia. La plaza se llena de gente esperando noticias.','5 de julio de 1811',2,'El segundo se copió muchas veces, y todavía mancha los dedos.'],
      ['Junta','Se anuncia que la Junta gobernará en nombre de Fernando VII. No aparece aún la declaración de Independencia.','19 de abril de 1810',3,'El tercero no se leía: se escuchaba. Busque donde hay más oídos.']
    ]
    const i=paso(c.id)
    if(i===documentos.length) return ficha(c)
    const [seccion,historia,fecha,donde,pista] = documentos[i]
    if (!paso('plaza')) {
      const ir=n=>{
        alumbrar('actas',PLAZA[n][1],PLAZA[n][2])
        if(n===donde){avanzar('plaza',1);sound('win')}
        actas(c,VOCES_PLAZA[n]+(n===donde?' Y entre sus cosas, una hoja suelta.\n':'\n'))
      }
      return pagina(c,(aviso||'Candelaria enciende el farol sobre un plano viejo de la Plaza Mayor. ')+'Papel '+(i+1)+' de 3. «'+pista+'»',
        PLAZA.map(([n],k)=>[n,()=>ir(k)]),i,{tocar:tocarPunto(PLAZA,ir)})
    }
    function sellar(d) {
      if (d!==fecha) return actas(c,'Esa carpeta es de otro año. Primero fue la Junta, después la declaración.\n')
      avanzar('plaza',0)
      avanzar(c.id)
      actas(c,'Sello correcto. '+seccion+' · '+d+'. ')
    }
    const fechas = ['19 de abril de 1810','5 de julio de 1811']
    pagina(c,(aviso||'Se soltaron los sellos. ¿En qué carpeta guardamos el papel?\n')+historia,
      fechas.map(d=>[d,()=>sellar(d)]),i,{tocar:(x,y)=>{if(y>=320)sellar(fechas[x<320?0:1])}})
  }

  const SIERRA = [['Curimagua',122,236],['Camino de La Vela',566,170],['Archivo familiar',506,326]]
  function sierra(c,aviso='') {
    const archivo = [
      'En mayo de 1795 se inicia una insurrección en la sierra de Coro. Digna mide el conuco con pasos: «Aquí se sembraba, se rezaba y se conversaba bajito. Anote el sitio».',
      'En esta costa circulaban noticias de otros territorios del Caribe. «Un marinero traía sal y traía cuentos. Las ideas de libertad viajaban con las personas».',
      'Tras la captura de José Leonardo Chirino, sus familiares sufrieron también represalias. Digna cierra la carpeta despacio. «No podemos dejar su historia fuera».'
    ]
    const hallados = paso(c.id)
    const recoger = i=>{
      alumbrar('sierra',SIERRA[i][1],SIERRA[i][2])
      avanzar(c.id,hallados | 1<<i)
      sierra(c,archivo[i])
    }
    const acciones = SIERRA.map(([n],i)=>[(hallados & 1<<i?'✓ ':'')+n,()=>recoger(i)])
    if (hallados===7) acciones.unshift(['Redactar el pie del mapa',()=>{
      pagina(c,'Digna ha encontrado dos borradores. ¿Cuál cuenta lo ocurrido en la sierra sin confundirlo con la Declaración de Independencia?',[
        ['En 1795 se declaró la Independencia en Coro',()=>sierra(c,'La declaración llegó años después. Vuelva a mirar el mapa de la sierra.')],
        ['En 1795, Chirino encabezó una rebelión contra la esclavitud',()=>ficha(c)]
      ],7)
    }])
    pagina(c,aviso||'Digna camina delante con su libreta. «Para la exposición me faltan tres referencias. Vaya usted alumbrando, que yo le voy contando».',acciones,hallados,
      {tocar:tocarPunto(SIERRA,recoger,90)})
  }

  function cineBaralt(c,aviso='') {
    const detalle = paso(c.id)
    if (!detalle) return pagina(c,'Josué sacude una lata vacía. «¡Son las cotufas! La película está en la otra». Yraida espera que ensartemos la cinta por los rodillos.',[
      ['Montar la bobina',()=>{avanzar(c.id,1);cineBaralt(c)}]
    ])
    if (detalle===5) return pagina(c,'«¡Mirá, se mueve!» Josué reparte las cotufas. La función del barrio puede comenzar. La escena dibujada es un homenaje a aquellas proyecciones.',[
      ['Anotar la función en el cuaderno',()=>ficha(c)]
    ],5)
    function girar(cambio) {
      avanzar(c.id,((detalle-1+cambio+4)%4)+1)
      cineBaralt(c)
    }
    pagina(c,aviso||'Gire el objetivo hasta que la imagen deje de verse doble. La marca dorada debe coincidir con la muesca superior. Después encienda la lámpara.',[
      ['Girar a la izquierda',()=>girar(-1)],['Girar a la derecha',()=>girar(1)],
      ['Encender la lámpara',()=>{
        if (detalle!==3) return cineBaralt(c,'Se ven dos siluetas. '+(detalle===1?'Faltan dos giros.':detalle===2?'Falta un giro a la derecha.':'Falta un giro a la izquierda.'))
        avanzar(c.id,5);cineBaralt(c)
      }]
    ],detalle,{tecla:k=>{
      if(!['arrowleft','arrowright'].includes(k))return false
      girar(k==='arrowleft'?-1:1)
      return true
    }})
  }

  const CAMPAMENTO = [['Las viviendas',150,196],['La torre',460,130],['El muelle',90,92]]
  const RECORRIDO = [['La casa del obrero',60,334,'Una puerta, una ventana y techo de zinc. «Mi bisabuela sembraba detrás. De noche el calor del techo seguía hablando».'],
    ['La casa de la gerencia',512,334,'Corredor, jardín y una cerca blanca que parte la calle en dos. «Mi abuelo la pintó tres veces y nunca pasó del portón».'],
    ['La lancha en la orilla',80,92,'Era del hermano mayor. «Él siguió pescando. Decía que el sueldo era bueno, pero que el lago no pasaba lista».']]
  function pozo(c,aviso='') {
    const textos = [
      ['Mi abuelo me dijo que el lago parecía otro desde que levantaron las torres. Mire el agua en la foto.','El muelle'],
      ['El reventón del 14 de diciembre de 1922 se veía desde lejos. ¿Dónde estaba Los Barrosos n.º 2?','La torre'],
      ['Mis abuelos vivían en un campamento. Las casas eran distintas según el trabajo que cada quien hacía.','Las viviendas']
    ]
    const i=paso(c.id)
    if (i===4) return ficha(c)
    if (i===3) {
      const ir=n=>{alumbrar('pozo',RECORRIDO[n][1],RECORRIDO[n][2]);mirar('campamento',n);pozo(c,RECORRIDO[n][3])}
      const acciones=RECORRIDO.map(([n],k)=>[(mira('campamento',k)?'✓ ':'')+n,()=>ir(k)])
      if (paso('campamento')===7) acciones.unshift(['Cerrar el álbum',()=>{avanzar(c.id);ficha(c)}])
      return pagina(c,aviso||'Las tres fotos encajan y Yenifer camina por dentro del álbum. «Cada casa cuenta una familia. Entre usted también».',acciones,i,{tocar:tocarPunto(RECORRIDO,ir)})
    }
    const ubicar = etiqueta=>{
      const p=CAMPAMENTO.find(q=>q[0]===etiqueta)
      alumbrar('pozo',p[1],p[2])
      if (etiqueta!==textos[i][1]) return pozo(c,'Esa foto va en otro sobre. ')
      avanzar(c.id)
      pozo(c,'¡Esa sí! ')
    }
    pagina(c,aviso+'«'+textos[i][0]+'»\nToque el lugar o elija su nombre. Foto '+(i+1)+' de 3.',
      CAMPAMENTO.map(([n])=>[n,()=>ubicar(n)]),i,{tocar:tocarPunto(CAMPAMENTO,k=>ubicar(CAMPAMENTO[k][0]),100)})
  }

  // Cada recorte: nombre, centro, recuadro que se amplía y lo que dice.
  const RECORTES = [['Las firmas',311,120,[222,30,178,190],'Firmas y más firmas, de puño y letra. «Mi mamá firmó en la segunda columna. Se le corrió la tinta de los nervios».'],
    ['El periódico',522,100,[430,26,184,150],'La foto está gastada de tanto doblarla. «La guardó en la cartera hasta que se rompió. Después la pegó con almidón».'],
    ['La fotografía',155,290,[60,210,190,160],'Cinco mujeres en fila frente a una puerta. «La tercera es ella. Se puso el vestido de los domingos, y ese domingo no era para misa».'],
    ['La papeleta',375,320,[300,262,150,116],'Colores en lugar de letras, para que nadie se quedara fuera por no saber leer. «Mi abuela señaló con el dedo. Nadie le preguntó por qué».']]
  function voto(c,aviso='') {
    if (paso(c.id)===0 && paso('recortes')!==15) {
      const ver=n=>{mirar('recortes',n);const r=RECORTES[n]
        pagina(c,r[4],[[paso('recortes')===15?'Pasar a la mesa':'Volver a la caja',()=>voto(c)]],0,{subtitulo:c.fecha+' · '+r[0],pintar:recorte(r[3],r[0])})}
      return pagina(c,'Ana destapa una caja de cartón de su madre. «Son recortes. Antes de sentarse a la mesa, léalos conmigo».',
        RECORTES.map(([n],k)=>[(mira('recortes',k)?'✓ ':'')+n,()=>ver(k)]),0,{pintar:recorte(null,''),tocar:tocarPunto(RECORTES,ver,110)})
    }
    const nombres = [['Luz',19,'costurera, no sabe leer'],['Luis',17,'aprendiz de imprenta'],['Emilia',38,'maestra'],['Basilio',18,'ayudante de cocina']]
    const i=paso(c.id)
    if (i===nombres.length) return ficha(c)
    const [n,edad,oficio] = nombres[i]
    function anotar(si) {
      if(si!==(edad>=18))return voto(c,'Vuelva a leer la regla. La edad mínima es 18 años. Todas estas personas son venezolanas.')
      avanzar(c.id)
      voto(c,si?'«Anotamos a '+n+'. ¿Quién sigue?»':'«Luis, en las próximas elecciones ya tendrás la edad».')
    }
    pagina(c,(aviso||'Para la Constituyente de 1946, las mujeres y los hombres venezolanos desde los 18 podían votar aunque no supieran leer.')+
      '\n'+n+', '+edad+' años, '+oficio+'. ¿Podía votar?',[
      ['Sí, tenía derecho',()=>anotar(true)],['Todavía no',()=>anotar(false)]
    ],i)
  }

  // El Callao se camina entero: la plaza, la costurera, la calle de las comparsas y la casa de Eloísa.
  const CALLAO=[['Plaza de El Callao',320,150],['Taller de vestidos',145,150],['Calle de las comparsas',320,330],['Casa de Eloísa',496,150]]
  function callao(c,aviso='') {
    const fase = paso(c.id), lugar = paso('calle')
    const ir = i=>{avanzar('calle',i);alumbrar('callao',CALLAO[i][1],CALLAO[i][2]);callao(c)}
    const textos = [
      'Bajan los vecinos al son del calipso. Eloísa pregunta si podemos buscar a la costurera en el taller de vestidos.',
      'Hay dobladillos hasta encima del radio. «Mi amor, ¿me das una mano con la falda?»',
      'Los diablos rojos hacen sonar el látigo contra el suelo: no asustan, abren paso. Detrás de ellos una niña se empina. El vestido que espera su abuela sigue en el taller.',
      '«La fiesta también es una escuela. Mis mayores me enseñaron su historia y ahora me toca contarla a mí».'
    ]
    const acciones = []
    let texto = textos[lugar]
    if (lugar===2 && !paso('mediopinto')) {
      texto='Un mediopinto con las manos llenas de tizne le corta el paso. «¡O me da medio, o la pinto!»'.replace('la pinto',concuerda('{lo|la} pinto'))
      acciones.push(['Darle 1 cacao',()=>{s.cacao--;avanzar('mediopinto',1);callao(c,'«¡Qué gente tan fina!» El mediopinto hace una reverencia y se va a tiznar a otro.')},s.cacao<1])
      acciones.push(['Dejarse tiznar',()=>{avanzar('mediopinto',2);callao(c,'¡Zas! Media cara tiznada. La calle entera aplaude. «Ahora sí es del Callao».')}])
    } else if (lugar===1 && fase<3) {
      const bandas=['Azul','Naranja','Verde']
      const orden=[2,0,1]
      texto='«Para que la falda haga juego con el pañuelo, cose la franja verde, luego la azul y al final la naranja». Llevas '+fase+' de 3.'
      bandas.forEach((b,i)=>acciones.push(['Coser '+b.toLowerCase(),()=>{
        if (orden[fase]!==i) return callao(c,'La costurera levanta la ceja. «Píllate la de antes, que te estás comiendo un color».')
        avanzar(c.id)
        callao(c)
      }]))
    } else if (fase===3) {
      texto='El vestido está listo. Lleve la caja de la costurera a la casa de Eloísa.'
      if (lugar===3) acciones.push(['Entregar el vestido',()=>{avanzar(c.id);callao(c)}])
    } else if (fase>=4) {
      texto='Eloísa guarda una antigua foto de sus abuelas antillanas. «Las madamas llevamos en la falda lo que no cabe en los libros. Nos vemos donde salen las comparsas».'
      if (lugar===2) {
        texto='Siga a la madama. Ella marca dos pasos a la izquierda, uno a la derecha y una vuelta. Paso '+(fase-3)+' de 4.'
        const pasos=['Izquierda','Derecha','Vuelta']
        pasos.forEach((p,i)=>acciones.push([p,()=>{
          if (i!==[0,0,1,2][fase-4]) {
            avanzar(c.id,4)
            return callao(c,'«¡Con ese pie me pisaste el ruedo!» Reinicie el baile con la madama.')
          }
          if (fase===7) return ficha(c)
          avanzar(c.id);callao(c)
        }]))
      }
    }
    CALLAO.forEach(([n],i)=>{if (i!==lugar)acciones.push([n,()=>ir(i)])})
    pagina(c,(aviso?aviso+'\n':'')+texto,acciones,fase,{subtitulo:CALLAO[lugar][0]+' · Expedición desde '+LUGARES[aqui()].nombre,tocar:tocarPunto(CALLAO,i=>{if(i!==lugar)ir(i)})})
  }

  // Arreo: el canto decide si la punta espera, si la cola alcanza y si el rebaño entra tranquilo.
  const ARREO=[['El ganado huele el agua del caño y se pone nervioso. «Si gritamos, se nos riega. ¿Cómo le cantamos?»',0,'«Eeeh, noviiillo…». La nota larga se estira por la sabana y las orejas bajan una por una.'],
    ['La punta se adelantó y los becerros quedaron atrás. «¿Y ahora, qué oyen los de la cola?»',1,'Chelo canta un verso y usted lo responde desde atrás. Los becerros trotan hacia la voz.'],
    ['Ya se ve el corral. Una vaca vieja se planta en la puerta. «Esta no entra apurada».',2,'Casi un susurro. La vieja resopla, mira a Chelo y entra. Las demás la siguen como si nada.']]
  const CANTOS=['Un canto largo y parejo','Un verso que llame y otro que responda','Cantar bajito, casi hablando','Pegar un grito']
  function hato(c,aviso='') {
    const fase = paso(c.id), tramo = paso('arreo')
    if (fase===0 && tramo<3) {
      const [texto,buena,bien]=ARREO[tramo]
      return pagina(c,(aviso?aviso+'\n':'«Mi mamá me enseñó a cantar antes que a hablar. En el arreo la voz va adelante y el caballo atrás».\n')+texto,CANTOS.map((n,i)=>[n,()=>{
        if(i!==buena){avanzar('estampida',1);return hato(c,i===3?'¡Se regó el rebaño! Chelo da un rodeo y lo vuelve a juntar.':'Las vacas levantan la cabeza, pero ese canto era para otro momento.')}
        avanzar('estampida',0);avanzar('arreo');sound('win');hato(c,bien)
      }]),0,{subtitulo:'El arreo · Tramo '+(tramo+1)+' de 3',pintar:arreo})
    }
    if (fase===0) return pagina(c,(aviso?aviso+'\n':'')+'«Yo me crié aquí. Cuando ordeñamos, cada vaca conoce su nombre. La manchada es Pomarrosa, la colorada es Lucero». ¿A cuál llamamos al ver las manchas?',[
      ['Lucero',()=>hato(c,'La colorada asoma el hocico. «¡La otra, {compadre|comadre}!»')],
      ['Pomarrosa',()=>{avanzar(c.id);hato(c)}]
    ],0,{subtitulo:'Amanecer en el hato · Chelo'})
    if (fase<4) {
      function ordeñar(mano) {
        if (mano !== fase%2) return hato(c,'«Suavecito, {compadre|comadre}. Pruebe con la otra mano».')
        avanzar(c.id)
        hato(c)
      }
      return pagina(c,(aviso||'«Yo le canto a Pomarrosa y usted va alternando las manos. Empiece por la izquierda».')+'\nBalde '+(fase-1)+' de 3.',[
        ['Izquierda',()=>ordeñar(1)],['Derecha',()=>ordeñar(0)]],fase)
    }
    if (fase===4) return pagina(c,aviso||'«¿Y el becerro? ¡Se soltaron las tablas del medio! Antes de buscarlo, ayúdeme a cerrar el hueco».',[
      ['Reparar el tramo izquierdo',()=>hato(c,'Ahí sigue firme la madera.')],
      ['Ajustar el poste central',()=>{avanzar(c.id);hato(c)}],
      ['Cerrar el portón derecho',()=>hato(c,'El portón sigue cerrado. Revise las tablas de en medio.')]
    ],fase)
    if (fase===5) return pagina(c,aviso||'«Las huellitas están llenas de agua y pegadas al barro del caño. ¿Dónde buscamos primero?»',[
      ['En el galpón',()=>hato(c,'Pura paja seca. ¡Mire junto al agua!')],['En el caño',()=>{avanzar(c.id);hato(c)}]
    ],fase)
    if (fase===6) {
      // Un tablero pequeño y sin reloj. El becerro sigue la llamada pasando por los claros.
      const pos=paso('becerro')
      const mover = (dx,dy)=>{
        const x=pos%5+dx,y=Math.floor(pos/5)+dy,k=x+5*y
        if(x<0||x>=5||y<0||y>=3||[1,8,11].includes(k))return hato(c,'«Por ahí no cabe. Busque un claro entre los palos».')
        avanzar('becerro',k)
        if(k===14) avanzar(c.id)
        hato(c)
      }
      const controles=[['←',-1,0,'arrowleft'],['↑',0,-1,'arrowup'],['↓',0,1,'arrowdown'],['→',1,0,'arrowright']]
      return pagina(c,aviso||'Guíe al becerro hasta Pomarrosa, abajo a la derecha. Use las flechas o toque una casilla vecina del potrero.',controles.map(([t,x,y])=>[t,()=>mover(x,y)]),fase,{
        tecla:k=>{
          const control=controles.find(a=>a[3]===k)
          if(!control)return false
          mover(control[1],control[2]);return true
        },
        tocar:(x,y)=>{
          const dx=Math.floor((x/2-35)/50)-pos%5,dy=Math.floor((y/2-53)/42)-Math.floor(pos/5)
          if(Math.abs(dx)+Math.abs(dy)===1)mover(dx,dy)
        }
      })
    }
    pagina(c,'«¡Ese es mi llano!» Chelo le arrima un banquito a su madre, y por primera vez en todo el viaje se queda callado un rato.',[
      ['Guardar el día en el hato',()=>ficha(c)]
    ],7)
  }

  // Ilustraciones en píxel, coordenadas lógicas de 320 × 208.
  const tinta='#24192e',marfil='#fff0c9',miel='#ffca64'
  function taller(c,t) {
    c.scale(2,2)
    c.imageSmoothingEnabled=false
    const ms = motion.matches?0:t
    function caja(x,y,w,h,color) {
      c.fillStyle=color
      c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
    }
    function raya(x,y,a,b,g,color) {
      const n = Math.max(1,Math.ceil(Math.abs(x-a)),Math.ceil(Math.abs(y-b)))
      for(let i=0;i<=n;i++) caja(x+(a-x)*i/n,y+(b-y)*i/n,g,g,color)
    }
    function circulo(x,y,rx,ry,color) {
      for(let i=-ry;i<=ry;i++) {
        const d=Math.round(rx*Math.sqrt(1-(i/ry)**2))
        caja(x-d,y+i,d*2+1,1,color)
      }
    }
    function rotulo(texto,x,y,color=marfil,tam=10,ancho=295) {
      c.font='bold '+tam+'px monospace'
      c.textAlign='center'
      c.fillStyle=color
      c.fillText(texto,x,y,ancho)
    }
    function pie(texto) {
      caja(6,181,308,22,tinta)
      caja(8,183,304,1,'#815069')
      rotulo(texto,160,197,marfil,11)
    }
    function figura(id,x,y,escala=1,dir=0,anda=false) {
      const im=arte('anda-'+id)
      circulo(x,y-2,Math.round(10*escala),Math.ceil(3*escala),'#21153366')
      const paso=anda?Math.floor(ms/170)%4:0
      if(im)c.drawImage(im,paso*32,dir*40,32,40,Math.floor(x-16*escala),Math.floor(y-39*escala),32*escala,40*escala)
    }
    function cielo(claro=false) {
      const tonos=claro?['#528bb0','#76b9ca','#f0d7ab','#ffb46f']:['#514472','#ad5f81','#f18b72','#ffc477']
      tonos.forEach((v,i)=>caja(0,i*26,320,26,v))
      circulo(248,44,21,21,'#ffd891')
      circulo(248,44,15,15,'#fff6b8')
      for(let i=0;i<5;i++){
        const x=Math.floor((ms/300+i*89)%414)-72,y=15+(i*17)%42
        caja(x,y,56,4,'#ffeabd92')
        caja(x+11,y-5,27,6,'#ffeabd92')
        caja(x+51,y+5,18,1,marfil)
      }
      for(let i=0;i<320;i++) {
        const y=70+Math.floor(8*Math.cos(i/25)+4*Math.cos(i/11)+2*Math.cos(i/4))
        caja(i,y,1,110-y,claro?'#6c8c83':'#8c6579')
        const z=88+Math.floor(4*Math.sin(i/23)+3*Math.cos(i/5))
        caja(i,z,1,110-z,claro?'#38645a':'#5e5263')
      }
      caja(0,104,320,104,'#bc8358')
    }
    function casa(x,y,w,h,fondo='#df8e54',tejado='#a74339') {
      caja(x+3,y+1,w,h+2,'#43283d')
      caja(x,y,w,h,tinta)
      caja(x+2,y+2,w-4,h-4,fondo)
      caja(x+2,y+6,w-4,4,'#51254455')
      caja(x+1,y+h-10,w-2,7,'#65344c')
      caja(x-4,y-2,w+8,8,'#492639')
      caja(x-3,y-3,w+6,6,tejado)
      for(let i=0;i<w+4;i+=5) {
        caja(x-2+i,y-4,3,7,'#f5a061')
        caja(x-1+i,y+2,3,2,'#833039')
      }
      for(let i=x+7;i<=x+w-15;i+=18) {
        const puerta=i===x+7
        const alto=puerta?h-14:Math.min(18,h-20)
        caja(i,y+12,12,alto+2,marfil)
        caja(i+1,y+13,10,alto,tinta)
        caja(i+3,y+15,7,alto-4,puerta?'#347170':'#844453')
        if(!puerta)for(let k=0;k<3;k++) caja(i+2+k*3,y+13,1,alto,'#e1ae76')
        else caja(i+8,y+13+Math.floor(alto/2),1,2,miel)
      }
    }
    function arbol(x,y) {
      raya(x,y-40,x+2,y,4,'#653844')
      raya(x+2,y-20,x-8,y-32,3,'#653844')
      for(const [a,b,r] of [[-11,-32,10],[8,-35,12],[-3,-41,12]]){
        circulo(x+a,y+b,r,r,'#1c4547')
        circulo(x+a-1,y+b-3,r-1,r-3,'#418260')
        circulo(x+a-3,y+b-6,r-5,r-6,'#85a759')
      }
    }
    function mesas() {
      caja(0,0,320,208,'#412738')
      for(let i=0;i<11;i++) {
        caja(0,i*20,320,18,i%2?'#814449':'#703b46')
        caja(0,i*20,320,1,'#ae6053')
        for(let j=0;j<14;j++)caja((47*j+17*i)%320,i*20+(j*7)%17,10+j,1,'#501f3540')
      }
    }
    return {caja,raya,circulo,rotulo,pie,figura,cielo,casa,arbol,mesas,ms}
  }

  function postal(lugar,personaje,nombre) {
    return (c,t)=>{
      const {caja,rotulo,mesas}=taller(c,t)
      mesas()
      const fondo=arte('postal-'+lugar)
      const retrato=arte('cara-'+personaje)
      caja(9,8,303,191,tinta)
      caja(11,10,298,187,'#fae2ad')
      caja(15,14,290,162,'#512f45')
      if(fondo)c.drawImage(fondo,16,15,288,160)
      caja(17,85,91,90,tinta)
      caja(20,88,85,87,'#e59865')
      if(retrato)c.drawImage(retrato,96,0,96,96,15,80,96,96)
      rotulo(nombre+' · '+LUGARES[lugar].nombre,160,190,'#633548',11)
      for(let i=0;i<4;i++) caja(278+i*4,7,2,13,'#b86a4a')
    }
  }

  function retratoFamilia(c,t) {
    const {caja,rotulo,figura,circulo,pie,ms}=taller(c,t)
    caja(0,0,320,208,'#cf7966')
    caja(0,20,320,5,'#893a52')
    caja(0,120,320,88,'#78404a')
    for(let i=0;i<16;i++) caja(i*22,121,2,60,'#502f44')
    caja(78,28,158,88,'#673649')
    caja(82,34,150,76,'#232849')
    for(let i=0;i<30;i++) {
      const y=65+Math.round(Math.sin(i/4)*9)
      caja(82+i*5,y,5,110-y,'#534364')
      if(i%3)caja(83+i*5,y+5,2,3,miel)
    }
    for(let i=0;i<5;i++)caja(80+i*38,30,3,82,'#e9b579')
    for(let i=0;i<20;i++) {
      const y=9+Math.round(Math.abs(Math.sin(i/3))*8)
      caja(i*17,y,18,1,tinta)
      circulo(i*17,y+2,2,3,Math.floor(ms/700+i)%2?miel:'#ef6c67')
    }
    caja(26,41,37,44,'#704153');caja(30,45,29,36,marfil)
    rotulo('DIC',44,56,'#bc4544',9)
    rotulo('24',44,74,tinta,15)
    for(const [i,id] of ['margarita','abuela','estudiante','motorizado'].entries())figura(id,74+i*55,151,1.8)
    caja(21,145,278,34,'#863e47');caja(21,144,278,12,'#fff1c8')
    for(let i=0;i<5;i++){
      circulo(51+i*55,146,18,4,marfil)
      caja(40+i*55,140,21,6,'#567849')
      caja(49+i*55,140,2,6,'#ebc578')
    }
    pie('La foto que faltaba · Caracas')
  }

  function teatro(l,fase) {
    const {caja,circulo,rotulo,figura,raya,pie,ms}=l
    caja(0,0,320,208,'#261930')
    for(const x of [1,247])for(let i=0;i<9;i++){
      caja(x+i*8,0,8,148,i%2?'#771d3a':'#ab3344')
      caja(x+i*8,0,2,148,i%2?'#67213a':'#c64948')
    }
    for(let i=0;i<5;i++) {
      circulo(i*72+16,4,45,20,'#cc854c')
      circulo(i*72+16,0,45,20,'#8e2341')
    }
    caja(63,23,194,106,'#483246')
    caja(68,28,184,96,fase?'#f8e9ba':'#a88369')
    if(fase){
      for(let y=65;y<122;y+=4)caja(73,y,171,2,'#c2af8b')
      const x=120+(fase===5?Math.floor(ms/35)%85:0)
      function bote(u,color){
        caja(u,82,36,5,color)
        raya(u+13,64,u+13,82,1,color)
        for(let i=0;i<13;i++)caja(u+14,66+i,i,1,color)
      }
      if(fase!==3&&fase!==5)bote(x+Math.abs(fase-3)*10,'#b09878')
      bote(x,'#433844')
      for(let i=0;i<22;i++)caja(72+((i*37+Math.floor(ms/90))%169),76+(i*7)%41,6,1,marfil)
      caja(69+Math.floor(ms/500)%170,30,1,91,'#b2997155')
    }
    caja(0,137,320,7,'#8d4246')
    caja(0,144,320,6,'#51233d')
    for(let i=0;i<=10;i++)circulo(i*32,140,2,2,miel)
    figura('nino',249,180,1.5)
    figura('artesana',281,180,1.6)
    caja(39,148,65,21,'#80605a')
    caja(91,150,24,16,'#956051')
    for(const x of [53,84]){
      circulo(x,139,14,14,'#332535')
      circulo(x,139,11,11,'#aa8d71')
      for(let j=0;j<5;j++){
        const a=j*(Math.PI*2/5)+(fase===5?ms/350:0)
        circulo(x+Math.round(6*Math.cos(a)),139+Math.round(6*Math.sin(a)),2,2,'#35263b')
      }
    }
    circulo(163,153,23,23,'#925548')
    circulo(163,153,19,19,'#412636')
    const angulo = (fase-3)*Math.PI/2
    if(fase)raya(162,152,162+Math.sin(angulo)*15,152-Math.cos(angulo)*15,3,miel)
    rotulo('▼',163,132,miel)
    pie(fase===5?'Función de barrio':fase===0?'Teatro Baralt · Cabina de proyección':fase===3?'¡Nítida! Falta encender la lámpara':'La imagen sale doble')
  }
  function mesaVoto(l,i) {
    const {caja,rotulo,circulo,figura,pie}=l
    caja(0,0,320,208,'#c38365')
    caja(0,90,320,35,'#825349')
    caja(0,125,320,83,'#d7ad79')
    for(let j=0;j<20;j++){
      caja(j*17,126,1,80,'#b38d65')
      caja(0,125+j*17,320,1,'#b38d65')
    }
    caja(23,10,140,68,'#784438')
    caja(26,13,134,60,'#2c5353')
    rotulo('1946',93,32,marfil,16)
    rotulo('Constituyente',93,48,marfil,11)
    rotulo('Desde los 18 años',93,64,miel,10)
    caja(185,19,106,82,'#754035')
    for(let j=0;j<3;j++){
      const x=189+j*34
      caja(x,23,30,74,'#b4d2be');caja(x,63,30,34,'#60805a')
      circulo(x+11,59,11,13,'#83a25a')
      caja(x,50,30,4,'#653841')
    }
    const ids=['margarita','cestero','ejecutiva','tendero']
    const orden=ids.slice(Math.min(i,ids.length))
    orden.forEach((id,j)=>figura(id,151-j*40,151,j?1.12:1.75,2))
    figura('locero',269,140,1.5)
    caja(180,116,132,58,'#673440')
    caja(185,121,123,48,'#99584a')
    caja(178,113,135,6,'#efac74')
    caja(196,87,54,27,'#412739')
    caja(198,89,50,24,'#c79652')
    caja(205,94,34,2,tinta)
    for(let j=0;j<5;j++)caja(255+j*2,100+j*2,28,5,j%2?'#845041':marfil)
    pie(i===4?'El derecho a elegir':'Barinas · Mesa de inscripción')
  }

  function pintaVaca(l,x,y,k,manchas) {
    const {caja,circulo,raya,ms}=l
    const color = manchas?'#f8dca4':'#c47641'
    const b=(u,v,a,h,c)=>caja(x+Math.round(k*u),y+Math.round(k*v),k*a,k*h,c)
    circulo(x,y,Math.round(k*20),Math.round(k*3),'#27473680')
    for(const u of [-15,-10,5,10])b(u,-10,3,11,'#673342')
    b(-17,-20,31,14,tinta);b(-16,-19,30,12,color)
    b(-17,-18,2,10,color)
    if(manchas){b(-12,-19,6,9,'#663341');b(-7,-17,4,4,'#663341');b(2,-13,5,6,'#663341')}
    b(10,-22,13,11,'#603746')
    b(11,-21,11,10,color)
    b(9,-24,2,5,marfil);b(21,-24,2,5,marfil)
    b(8,-21,3,3,'#42263d');b(22,-21,3,3,'#42263d')
    b(12,-18,2,2,tinta);b(19,-18,2,2,tinta)
    b(13,-14,8,4,'#e99e86');b(14,-13,1,1,tinta);b(19,-13,1,1,tinta)
    raya(x-17*k,y-18*k,x-20*k,y-10*k+Math.round(3*Math.sin(ms/320)),2,'#633342')
  }
  function campo(l,fase) {
    const {caja,circulo,raya,rotulo,casa,figura,arbol,cielo,pie,ms}=l
    cielo()
    caja(0,91,320,118,'#8da556')
    for(let j=0;j<260;j++)caja((j*79)%320,91+(j*27)%110,3,1,j%2?'#c3ba64':'#637843')
    arbol(23,93)
    casa(40,56,60,37,'#f6d692')
    if(fase!==6) {
      for(let x=0;x<320;x++){
        caja(x,95+Math.round(Math.sin(x/46)*8),1,18,'#51828b')
        if(x%6<3)caja(x,99+Math.round(Math.sin(x/46)*8),1,1,'#b8caaa')
      }
      for(let j=0;j<11;j++) {
        const x=7+j*31
        if(fase===4&&j===5)continue
        caja(x,105,5,28,'#61393c')
        caja(x,105,2,27,'#b8714b')
        if(fase===4&&j===4)continue
        caja(x,110,31,3,'#945844')
        caja(x,119,31,3,'#945844')
      }
    }
    const vaca=(...a)=>pintaVaca(l,...a)
    if(fase===6) {
      for(let j=0;j<15;j++){
        const x=35+(j%5)*50,y=53+Math.floor(j/5)*42
        caja(x,y,50,42,'#514942');caja(x+1,y+1,48,40,j%2?'#a4b45c':'#afbd6b')
        if([1,8,11].includes(j)) {
          for(let u=0;u<3;u++)caja(x+8+u*15,y+8,5,28,'#673744')
          for(let u=0;u<2;u++)caja(x+4,y+12+u*11,42,5,'#bc7452')
        }
        if(j===14)vaca(x+24,y+31,1,true)
        if(j===paso('becerro'))vaca(x+22,y+29,.77,false)
      }
      pie('Lleve al becerro hasta su mamá')
      return
    }
    vaca(214,163,2,true)
    if(fase!==5)vaca(111,161,fase>5?.88:1.3,false)
    else for(let j=0;j<6;j++){
      const x=90+4*(j%2)-3*j, y=147-7*j
      caja(x,y,2,3,'#6d473d');caja(x+3,y,2,3,'#6d473d')
    }
    figura('chelo',46,176,1.4)
    // La madre de Chelo, que fue quien le enseñó los cantos.
    if(fase<4||fase===7)figura('criandera',282,178,1.4,1)
    if(fase>=1&&fase<=3){
      caja(145,139,23,30,'#314450');caja(147,142,19,25,'#718996')
      const alto=8*(fase-1)
      if(alto)caja(147,166-alto,19,alto,marfil)
    }
    if(fase===4)rotulo('↓',164,107,miel,21)
    pie(['Madrugada en el llano','El ordeño','El ordeño','El ordeño','La cerca rota','Las huellas en el caño','El potrero','Madre e hijo'][fase])
  }

  // ---- Láminas a tamaño real (640 × 416): casas de vecinos y lugares de época, pintados en arte/estampas-cronicas.mjs.
  function plancha(c,t) {
    c.imageSmoothingEnabled=false
    const ms=motion.matches?0:t
    const caja=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
    const rotulo=(texto,x,y,color=marfil,tam=18,ancho=600,donde='center')=>{c.font='bold '+tam+'px monospace';c.textAlign=donde;c.fillStyle=color;c.fillText(texto,x,y,ancho)}
    const lamina=(id,x=0,y=0)=>{const im=arte('estampa-cronica-'+id);caja(0,0,640,416,'#2b2036');if(im)c.drawImage(im,x,y);return im}
    const sombra=(x,y,r)=>{for(let i=-3;i<=3;i++){const d=Math.round(r*Math.sqrt(1-(i/3.6)**2));caja(x-d,y+i,2*d,1,'#24182e5e')}}
    function figura(id,x,y,k=1,dir=0,anda=false) {
      const im=arte('anda-'+id)
      sombra(x,y-1,9*k)
      if(im)c.drawImage(im,(anda?Math.floor(ms/170)%4:0)*32,dir*40,32,40,Math.round(x-16*k),Math.round(y-39*k),32*k,40*k)
    }
    function baila(clave,x,y,k=1,desfase=0) {
      const im=arte(clave)
      sombra(x,y-1,13*k)
      if(im)c.drawImage(im,(Math.floor(ms/150)+desfase)%8*48,0,48,56,Math.round(x-24*k),Math.round(y-54*k),48*k,56*k)
    }
    // Va y viene por una calle, mirando hacia donde camina.
    function pasea(id,a,b,y,ritmo,k=1) {
      const largo=b-a, u=(ms/ritmo)%(2*largo), ida=u<largo
      figura(id,a+(ida?u:2*largo-u),y,k,ida?3:1,ms>0)
    }
    function seña(x,y,vista) {
      const d=vista?0:Math.round(2*Math.sin(ms/260))
      for(let i=0;i<8;i++){caja(x-i,y-16+i+d,2*i+1,1,tinta);caja(x-i,y-i+d,2*i+1,1,tinta)}
      for(let i=0;i<6;i++){caja(x-i,y-14+i+d,2*i+1,1,vista?'#8fb8a0':miel);caja(x-i,y-2-i+d,2*i+1,1,vista?'#5f8f78':'#f0a040')}
    }
    function cursor() {
      const u=motion.matches?1:Math.min(1,Math.max(0,(t-luz.at)/650))
      return {x:luz.de[0]+(luz.x-luz.de[0])*u,y:luz.de[1]+(luz.y-luz.de[1])*u,anda:u<1,dir:Math.abs(luz.x-luz.de[0])>Math.abs(luz.y-luz.de[1])?(luz.x>luz.de[0]?3:1):luz.y>luz.de[1]?0:2}
    }
    // El farol de Aurora alumbra el sitio elegido; alrededor todo queda en penumbra.
    function farol(penumbra=.34) {
      const p=cursor(), r=92+Math.round(3*Math.sin(ms/210))
      for(let y=0;y<416;y+=4){
        const d=Math.abs(y+2-p.y), medio=d<r?Math.sqrt(r*r-d*d):0, x0=Math.round((p.x-medio)/4)*4, x1=Math.round((p.x+medio)/4)*4
        c.fillStyle='rgba(36,20,58,'+penumbra+')'
        c.fillRect(0,y,Math.max(0,x0),4);c.fillRect(x1,y,Math.max(0,640-x1),4)
        if(medio){c.fillStyle='rgba(255,196,92,.16)';c.fillRect(x0,y,x1-x0,4)}
      }
      const x=p.x,y=p.y+(p.anda?0:Math.round(2*Math.sin(ms/300)))
      caja(x-9,y-20,18,24,tinta);caja(x-7,y-16,14,17,'#ffcf6a');caja(x-3,y-13,6,11,'#fff6c8');caja(x-9,y-22,18,4,'#8a4a34');caja(x-9,y+2,18,4,'#8a4a34');caja(x-4,y-28,8,2,tinta);caja(x-5,y-28,2,7,tinta);caja(x+3,y-28,2,7,tinta)
    }
    function pie(texto) { caja(12,384,616,30,tinta);caja(16,387,608,2,'#815069');rotulo(texto,320,406,marfil,18) }
    return {c,caja,rotulo,lamina,figura,baila,pasea,seña,cursor,farol,pie,ms}
  }

  // Interior de una casa y, debajo, el retrato de quien recibe.
  function hogar(id,cara,nombre,sitio,cosas,clave) {
    return (c,t)=>{
      const {caja,rotulo,lamina,figura,seña,ms}=plancha(c,t)
      lamina(id)
      const u=(ms/2600)%4|0
      if(sitio)figura(cara,sitio[0],sitio[1],1,[0,0,1,3][u])
      cosas.forEach(([,x,y],i)=>seña(x,Math.max(26,y-14),!!clave&&mira(clave,i)))
      caja(0,320,640,96,tinta);caja(0,320,640,3,'#815069');caja(8,328,84,80,'#e59865')
      const im=arte('cara-'+cara)
      if(im)c.drawImage(im,0,8,96,80,2,328,96,80)
      caja(92,328,3,80,'#815069')
      rotulo(nombre,112,362,miel,22,500,'left')
      rotulo(cosas.length?'Toque lo que brilla':LUGARES[aqui()].nombre,112,390,marfil,16,500,'left')
    }
  }

  function plazaMayor(l,i) {
    const {lamina,pasea,figura,farol,caja,rotulo,pie}=l, buscando=!hecho('actas')&&!paso('plaza')
    lamina('plaza1810')
    pasea('criandera',210,420,186,34);pasea('llanero',430,600,318,28);pasea('abuela',30,250,342,46);pasea('cestero',250,420,356,30)
    figura('locero',470,262);figura('tendero',532,300);figura('nina',330,300,1,2)
    farol(buscando?.3:.55)
    if(buscando)return pie('Plaza Mayor de Caracas · Papel '+(i+1)+' de 3')
    // La hoja encontrada y las dos carpetas.
    caja(178,76,292,216,'#24142e88');caja(170,66,292,216,'#8a6a4a');caja(173,69,286,210,'#fbe8bc')
    rotulo(['CABILDO','CONGRESO','JUNTA'][i]||'ARCHIVO',316,104,'#6a343c',24)
    for(let j=0;j<9;j++)caja(196,124+j*13,[240,228,236,214,240,222,236,190,120][j],3,'#a8805a')
    caja(384,232,44,30,'#a83848');caja(390,238,32,18,'#d8606a');caja(398,242,16,10,'#fbe8bc')
    for(const [n,fecha] of ['19 ABR 1810','5 JUL 1811'].entries()){
      const x=16+n*314
      caja(x+4,326,298,82,tinta);caja(x,336,294,72,n?'#7a4650':'#1f5054');caja(x,322,120,16,n?'#925059':'#285d61');caja(x,334,294,70,n?'#a45a64':'#317075')
      caja(x+8,342,278,3,miel);rotulo(fecha,x+147,382,marfil,24)
    }
  }
  function serrania(l,visitados) {
    const {lamina,pasea,figura,farol,seña,pie,cursor}=l
    lamina('sierra1795')
    pasea('criandera',60,190,268,44);figura('cestero',250,262,1,3);figura('locero',404,350);pasea('abuela',470,610,372,60)
    farol(.3)
    const p=cursor()
    figura('artesana',Math.min(610,p.x+34),p.y+18,1,p.anda?p.dir:1,p.anda)
    SIERRA.forEach(([,x,y],i)=>{if(!(luz.id==='sierra'&&luz.x===x))seña(x,y-10,!!(visitados&1<<i))})
    pie('Sierra de Coro, 1795 · Digna, investigadora')
  }
  function petrolera(l,i) {
    const {lamina,pasea,figura,farol,seña,pie,caja,cursor,ms}=l
    lamina('campamento1922')
    // El reventón del Barroso n.º 2 dura mientras se habla de él.
    if(i===1||i===2)for(let k=0;k<230;k++){
      const n=k%2?-1:1,u=((ms/15+k*19)%120)/120,a=.35+(k*7%11)/11,x=460+n*(3+k%7+u*92*a),y=34-(70+52*a)*u+(190+70*a)*u*u+k%9,g=5+k%4
      if(y<222)caja(x-g/2,y-g/2,g,g,k%5?'#2c1f30':'#54384a')
    }
    pasea('locero',20,250,214,40);pasea('llanero',330,620,250,30);figura('criandera',112,362);figura('pescador',150,112);figura('nina',206,358)
    farol(.24)
    const puntos=i<3&&!hecho('pozo')?CAMPAMENTO:RECORRIDO, p=cursor()
    if(!hecho('pozo'))puntos.forEach(([,x,y],k)=>{if(!(luz.id==='pozo'&&luz.x===x&&luz.y===y))seña(x,y-10,puntos===RECORRIDO&&mira('campamento',k))})
    figura('estudiante',Math.min(610,p.x+30),p.y+16,1,1)
    pie(puntos===CAMPAMENTO?'La costa oriental del lago, 1922':'Dentro del álbum de Yenifer')
  }
  function recorte(zona,nombre) {
    return (c,t)=>{
      const l=plancha(c,t), im=l.lamina('recortes')
      if(!zona){RECORTES.forEach(([,x,y],i)=>l.seña(x,y,mira('recortes',i)));return}
      l.caja(0,0,640,416,'#24142eb0')
      const [x,y,w,h]=zona,k=Math.min(2,360/h,600/w),a=Math.round(320-w*k/2),b=Math.round(190-h*k/2)
      l.caja(a+8,b+10,w*k,h*k,'#150c1c')
      if(im)c.drawImage(im,x,y,w,h,a,b,Math.round(w*k),Math.round(h*k))
      l.rotulo(nombre,320,408,miel,18)
    }
  }
  function comparsas(l,fase) {
    const {lamina,figura,baila,pasea,seña,cursor,pie,ms,caja}=l, lugar=hecho('callao')?2:paso('calle')
    lamina('callao')
    baila('comparsa-tambor',304,152);baila('comparsa-cumaco',336,152,1,3)
    figura('artesana',178,182);figura('abuela',530,182);for(const [i,id] of ['nino','musico','margarita','llanero','cocinera','tendero'].entries())figura(id,30+i*28+(i>2?390:0),206,1,0)
    if(lugar===2){
      const paseo=Math.round(18*Math.sin(ms/620))
      baila('estampa-cronica-diablo',96+paseo,330,2);baila('estampa-cronica-diablo',548-paseo,330,2,4)
      pasea('morocho',200,440,262,24)
      baila('comparsa-sanjuanera2',320+paseo,356,2,2)
      if(fase>=4||hecho('callao'))figura('nina',236+paseo,356,2,0,ms>0)
    } else {
      baila('comparsa-sanjuanera2',lugar===3?462:380,lugar===3?192:300,lugar===3?1:2)
      pasea('nina',120,520,250,22);baila('estampa-cronica-diablo',90,330,1);baila('estampa-cronica-diablo',560,300,1,4)
    }
    const p=cursor(), anda=luz.id==='callao'
    figura(s.lider,lugar===2?414:anda?p.x-30:290,lugar===2?356:anda?p.y+44:290,lugar===2?2:1,anda&&p.anda?p.dir:lugar===2?1:2,anda&&p.anda||lugar===2&&fase>=4&&ms>0)
    if(!hecho('callao'))CALLAO.forEach(([,x,y],i)=>{if(i!==lugar)seña(x,y-(i===2?0:70),false)})
    for(let i=0;i<46;i++)caja((i*83+ms/40)%640,(i*61+ms/18)%360,4,5,['#ff5a6a','#ffd23e','#5ad0c0','#fff6e4','#c08aff'][i%5])
    pie(CALLAO[lugar][0]+(lugar?' · El Callao':''))
  }
  // La falda de la madama extendida en la mesa de la costurera.
  function costura(l,fase) {
    const {caja,mesas,rotulo,circulo,figura,raya,pie}=l, hilos=['#7bdde1','#e65d42','#a2d45a']
    mesas()
    caja(64,12,196,160,'#2a1830');caja(60,8,196,160,'#e8d0a0');caja(63,11,190,154,'#f4e4c0')
    for(let h=0;h<140;h++){
      const r=Math.round(24+h*.44), color=h>128?'#fff5b9':h>106&&fase>2?hilos[1]:h>84&&fase>1?hilos[0]:h>62&&fase>0?hilos[2]:'#cc355d'
      caja(158-r,16+h,2*r,1,color)
      for(let k=-3;k<=3;k++)caja(158+Math.round(k*.27*r),16+h,2,1,'#7c254455')
    }
    caja(132,12,52,8,'#7f1946');for(let k=0;k<7;k++)caja(135+7*k,14,3,3,miel)
    if(fase<3)for(let x=0;x<20;x++)caja(158-(24+(62+fase*22)*.44)+x*(24+(62+fase*22)*.44)/10,78+fase*22,4,1,marfil)
    hilos.forEach((color,i)=>{const y=30+i*44;caja(270,y,34,30,tinta);caja(272,y+2,30,4,'#c89060');caja(272,y+24,30,4,'#c89060');caja(275,y+6,24,18,color);for(let k=0;k<4;k++)caja(275,y+8+k*4,24,1,'#24192e44')})
    // tijera, alfiletero y radio
    raya(20,150,46,122,2,'#c8ccd8');raya(46,150,20,122,2,'#c8ccd8');circulo(18,154,5,5,'#b8485a');circulo(48,154,5,5,'#b8485a');circulo(33,96,11,9,'#d8505a');for(const [a,b] of [[-6,-9],[0,-12],[6,-8]]){raya(33+a,96,33+a,96+b,1,'#d8d4dc');caja(32+a,94+b,3,3,miel)}
    figura('artesana',30,78,1.5)
    pie('Taller de vestidos · Franja '+Math.min(3,fase+1)+' de 3')
  }
  function arreo(c,t) {
    const l=taller(c,t),{caja,figura,cielo,arbol,pie,ms}=l,tramo=paso('arreo'),regado=paso('estampida')
    cielo()
    caja(0,91,320,118,'#a8a552')
    for(let j=0;j<260;j++)caja((j*79)%320,91+(j*27)%110,3,1,j%2?'#d0c46c':'#7a8648')
    arbol(26,96);arbol(288,99)
    if(tramo===0)for(let x=0;x<320;x++){caja(x,99+Math.round(Math.sin(x/46)*4),1,12,'#51828b');if(x%7<3)caja(x,103+Math.round(Math.sin(x/46)*4),1,1,'#b8caaa')}
    if(tramo===2){for(let x=214;x<320;x+=14){caja(x,102,4,26,'#61393c');caja(x,102,2,25,'#b8714b')}caja(214,107,106,3,'#945844');caja(214,117,106,3,'#945844')}
    const vaiven=Math.round(4*Math.sin(ms/700))
    for(let i=0;i<7;i++){
      const atras=tramo===1&&i<3?-34:0, x=70+(i%4)*48+(i>3?24:0)+atras+vaiven+(regado?Math.round(26*Math.sin(i*2.4)):0), y=(i>3?168:138)+(regado?Math.round(14*Math.cos(i*3.1)):0)
      pintaVaca(l,x,y,i%3===1?.8:1.05,i%2===0)
    }
    figura('chelo',298,172,1.4,1);figura('criandera',18,176,1.3,3)
    pie(regado?'¡Se regó el ganado!':'Arreo · Tramo '+(tramo+1)+' de 3')
  }
  // La videollamada de Benilde: el paquete abierto a este lado, el autobús esperando al otro.
  function llamada(c,t) {
    const {caja,mesas,circulo,rotulo,pie,ms}=taller(c,t)
    mesas()
    caja(92,8,138,166,tinta);caja(96,12,130,158,'#7ab0d8')
    for(let i=0;i<9;i++)caja(96+i*15,60-(i*37)%22,13,60,'#6a7898');caja(96,96,130,40,'#c8443c');caja(96,100,130,16,'#d8ecf4');for(let i=0;i<5;i++)caja(96+i*27,100,3,16,tinta);caja(96,130,130,40,'#5a5464')
    const hijo=arte('cara-chofer'),madre=arte('cara-andina')
    if(hijo)c.drawImage(hijo,0,0,96,96,113,74,96,96)
    caja(182,16,40,40,tinta);caja(184,18,36,36,'#e59865');if(madre)c.drawImage(madre,0,0,96,96,184,18,36,36)
    caja(14,104,68,56,'#5a3a30');caja(12,100,68,54,'#c89060');caja(12,100,68,8,'#e0b080');caja(42,100,8,54,'#e8d8b0')
    if(estado().regalo?.startsWith('La ruana')){caja(18,82,56,20,'#a8383c');for(let i=0;i<4;i++)caja(18,85+i*5,56,2,i%2?miel:marfil)}
    else{caja(28,74,36,28,'#8a5a3a');caja(30,76,32,24,'#c8a070');circulo(46,88,8,6,'#4a2a24');rotulo('CAFÉ',46,84,'#4a2a24',8)}
    // Cristóbal, el gallo de la grabación
    const k=Math.floor(ms/400)%2
    circulo(272,132,16,13,'#c8643c');caja(280,108+k,11,20,'#e8a040');circulo(286,106+k,8,7,'#e8a040');caja(281,96+k,10,5,'#d8343c');caja(293,105+k,6,3,miel);caja(286,104+k,2,2,tinta);for(let i=0;i<5;i++)caja(250-i*2,112+i*4,12,5,i%2?'#2c5a4a':'#3a3a6a');caja(268,144,2,12,miel);caja(276,144,2,12,miel)
    for(let i=0;i<3;i++)if((ms/300|0)%4>i)caja(304+i*5,98-i*4,2,10+i*6,marfil)
    pie('Mérida y Madrid · la misma cocina')
  }

  const NATIVAS={actas:plazaMayor,sierra:serrania,pozo:petrolera,callao:comparsas}, TALLER={cine:teatro,voto:mesaVoto,hato:campo}
  const FINALES={actas:3,sierra:7,cine:5,pozo:4,voto:4,callao:8,hato:7}
  function escena(id,detalle) {
    return (c,t)=>{
      const fase=hecho(id)?FINALES[id]:detalle
      if(id==='callao'&&!hecho(id)&&paso('calle')===1&&fase<3)return costura(taller(c,t),fase)
      return NATIVAS[id]?NATIVAS[id](plancha(c,t),fase):TALLER[id](taller(c,t),fase)
    }
  }

  function acciones() {
    const lista = CAPITULOS.filter(c=>local(c)&&!hecho(c.id)).map(c=>[c.titulo,()=>abrirFicha(c)])
    const persona = PERSONAS.find(p=>p.lugar===aqui()&&(!hecho(p.id)||segunda(p)))
    if(persona) lista.push([persona.titulo,()=>tertulia(persona)])
    for(const [id,f] of Object.entries(FAMILIAS))if(!hecho(id)&&f.pasos[paso(id)].lugar===aqui())lista.push([f.titulo,()=>familia(id)])
    if(s.lugar==='valencia'&&hecho('beto2'))lista.push(['Atajos de Beto',()=>atajos()])
    if(afuera())lista.push(['Pedir indicaciones',()=>direcciones()])
    return lista
  }
  function abrir() {
    const entradas=acciones()
    entradas.push(['Familias repartidas',familias],['La cuadra · historias de vecinos',vecindario],['Cuaderno de historia y cultura',cuaderno])
    RONDA.mostrar({titulo:'Crónicas de Venezuela',subtitulo:plano().nombre,
      texto:'Conversar, pedir el camino o seguir los apuntes de doña Aurora. Las historias disponibles aquí aparecen primero.',
      acciones:entradas})
  }
  return {abrir,acciones,hablar,compra,pregon,acento,gente}
})()
