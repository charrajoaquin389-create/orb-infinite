# Orb Arena: mapa del proyecto
Para pedirle cambios a la IA: pasale SOLO el archivo que corresponde (no todo el juego).

- index.html: estructura + CSS (2 KB). Carga los .js en este orden (el orden importa).
- js/*.js: código del juego, partido en bloques de ~70 KB (el 15 es el módulo de élites).
- assets/: imágenes, audio y video (la IA nunca necesita leerlos).

### js/01_datos_resources_en_godot.js  (70 KB)
- Datos (Resources en Godot) ----
- Maki: DESPERTAR. Tras la animación de su ulti recibe un buff p
- Estado ----
- Supervivencia +: cada 2 oleadas se ofrece 1 mejora aleatoria e
- Cartas de golpe: todo el daño del jugador a enemigos pasa por
- Anillo de espinas (RELIQUIA 'thorns', se compra en la tienda): los enemigos que te tocan reciben tu daño base, mínimo 10 (upBaseDmg/upThorns aquí; se llama desde hurtPlayer en 03). Definida en SHOP_ITEMS (js/10) con imagen assets/anillo_espinas.png.
- Tienda: la lista muestra 5 filas y se desplaza (shopTop/SHOP_VIS en js/10; dibujo en js/11; clic en js/08).
- Dado defectuoso (RELIQUIA 'dice'): cada 15 s sale un efecto al azar (daño/velocidad/defensa ±30% durante 8 s, curación +15%, herida -8%). Toda la lógica y la tabla de efectos están en js/10 (bloque «Dado defectuoso»: DICE, DICE_FX, diceTick, diceRoll, drawDiceHud). Se engancha en: js/09 mkHealth (daño que hacés), js/01 reset (daño que recibís), js/03 (velocidad y tick), js/07 (HUD). Imagen: assets/dado_defectuoso.png.
- Mapa por tiles (inspirado en una ruta de bosque): arboles, cor

### js/02_navegacion_campo_de_fluj.js  (72 KB)
- Navegacion: campo de flujo (BFS desde el jugador) + linea de v
- Zona de pruebas: arena pequena y despejada con algunos obstacu
- Retoques de dibujo de Costa Verde / Bahía Violeta (solo visual
- Botiquines: curan 25 de vida al tocarlos (32 si juegas con un
- Entrada ----
- Ajustes + controles tactiles (joystick de mover / joystick de

### js/03_botiqu_n_trampa_m_mico_d.js  (71 KB)
- BOTIQUÍN TRAMPA / MÍMICO (desde la oleada 9, solo Supervivenci
- MONEDAS (v82) ----
- MODO PRUEBAS (oculto): se activa desde Ajustes (ver más abajo
- Jefe: LA MATRIARCA. Casi no se mueve. INVOCA una tanda de cría
- Update ----
- Dibujo ----

### js/04_choso_convergencia_esfer.js  (81 KB)
- CHOSO: Convergencia (esfera de sangre, medidor de sangre) y ES
- Sangre Perforante (habilidad 2): mantén [2] para cargar (gasta
- ESTALLIDO ESCARLATA: animación de formación. El mundo va a cám
- ULTI de Emilia: CERO ABSOLUTO (zona de hielo fija; ralentiza h
- Espada de Vendetta: wind-up -> golpe rápido -> recovery ----
- ULTI: HOJA DE LA RETRIBUCION (la carga sube cada 1.2 s hasta 3

### js/05_tormenta_descarga_doble.js  (80 KB)
- TORMENTA: Descarga Doble (2 rayos con spread + bono si ambos i
- KILLUA: yoyo (ida y vuelta) y VELOCIDAD RELÁMPAGO (zona lenta
- ORION: succion de almas (cono, multiples objetivos) y AGUJERO
- AGUJERO NEGRO estilo Gargantua: todo se vuelve espacio; la luz
- MEGAMAZO: dos mazos de hierro (daño en área cercano) y SALTO T
- CABALLERITO: Aguijón (tajos cortos y rápidos), Alma (pasiva),

### js/06_ramattra_bast_n_de_minip.js  (68 KB)
- RAMATTRA: bastón de miniproyectiles (cadencia altísima) y PLAG
- RAM: combo de cortes perforantes, dash, escudo y evasión ----
- RAMATTRA: FORMA TITÁN (tecla 1): crece y pelea a puñetazos con
- STEVE: espada de diamante / arco (tecla 1 cambia de arma) y WA
- Warden: aliado propio (el juego no tenía aliados). Vive en pla
- Dibujo de Steve (todo en celeste, reciclando la estela y el ta

### js/07_itadori_pu_os_de_corto_a.js  (69 KB)
- ITADORI: puños de corto alcance, Puño Divergente (pasiva) y DE
- HUD de ultis: la MISMA barra y nombre para todos los personaje
- Dibujo ----

### js/08_ulti_marejada_gemela.js  (70 KB)
- ULTI: MAREJADA GEMELA ----
- Dibujo ----
- UNDYNE: LANZA ACUÁTICA (perfora y gana velocidad contra el mis
- Ataque básico ----
- Ulti ----
- Dibujo ----

### js/09_utilidades_visuales.js  (71 KB)
- Utilidades visuales ----
- Estadisticas de la partida ----
- Componentes de UI ----
- Pantalla de derrota ----
- Osario: dos calaveras flotantes atacan; una tercera va en su e
- Records guardados (localStorage) ----

### js/10_jefe_alternativo_el_mete.js  (68 KB)
- Jefe alternativo: EL METEORÓLOGO (tormenta eléctrica · tornado
- actualización de los desastres ----
- dibujo ----
- Oleadas: cada una es un grupo fijo de enemigos que llega en ta
- Pantalla de derrota ----
- Menu principal: partida simulada de fondo (se dibuja en baja r

### js/11_escudo_on_rico_en_juego.js  (83 KB)
- Escudo Onírico (en juego) ----
- Seleccion de mapa: se abre al confirmar modo + heroe (la zona
- Records ----
- Retratos del roster: foto en la selección de héroe (en combate
- Seleccion de personaje (estilo roster: arte grande, nombre ver
- Zona de pruebas: spawn de enemigos y herramientas ----

### js/12_sukuna.js
- SUKUNA: Desmantelar (cortes en el punto del mouse) y ULTI FUGA (flecha de fuego gigante). Datos en CHARS.sukuna (js/01).

### js/13_roadhog.js
- Jefe ROADHOG: gancho que te arrastra, chapa que absorbe daño + bola gorda, botella que lo cura. Números en RH (arriba del archivo) y ENEMIES.road (js/01). Se engancha en js/03 (IA), js/09 (init, dibujo, aparición), js/11 (zona de pruebas).

### js/14_bestiario.js
- BESTIARIO (menú principal, botón o tecla E): lista de enemigos y jefes con vida/velocidad/daño/tamaño (leídos de ENEMIES), descripción y habilidades. Para sumar un bicho nuevo añade una entrada a BES. Se engancha en js/10 (MN_ITEMS), js/08 (clic), js/02 (teclas), js/11 (dibujo).

### js/15_elites.js
- ENEMIGOS DE ÉLITE: Blindado (recibe -50% de daño), Frenético (+75% de velocidad, -15% de vida) y Vampírico (se cura el 80% del daño que te hace, +10% de vida). Todos los números están en ELITE (arriba del archivo). Dan x2.5 de puntos/XP. Solo salen en oleadas normales (desde la oleada 3, 7% + 3% por oleada, tope 32%, máx. 6 vivos a la vez); jefes, crías y enemigos especiales (Fantasma, Mímico, Parásito, Eco) no pueden ser élite, y la tabla eliteKinds() decide qué tipos admite cada enemigo. Se engancha en: js/02 spawnEnemy (sorteo y ajuste de stats), js/03 hurtPlayer (curación vampírica; la bala del Shooter lleva own:e), js/09 bumerán (own), js/07 bucle de dibujo (drawElite) y js/14 bestiario (se añaden solas las entradas eArmor/eFrenzy/eVamp).

### js/00_fuentes.js (se carga PRIMERO)
- FUENTES: Bungee (títulos, banners, cifras grandes) y Nunito (menús y textos). Intercepta `ctx.font`: cualquier 'bold 14px system-ui' del juego se traduce solo (reglas en map(): cursiva / peso 800+ / negrita ≥24px → Bungee a 0.86x de tamaño; el resto → Nunito). Constantes FONT_TITLE y FONT_BODY para usarlas directo. Fuentes: Google Fonts (link en index.html) o locales en assets/fonts/ (ver LEEME.txt, sirven para jugar sin internet); respaldo Impact / system-ui.

### js/16_feedback_y_cuenta.js
- NÚMEROS DE DAÑO: addDmg (crea y fusiona golpes casi simultáneos en una sola cifra), dmgNumTick (movimiento, llamado desde update en js/03) y drawDmgNum (dibujo, js/07). Tamaño según el daño, contorno oscuro, rebote al aparecer y brillo + núcleo blanco en golpes fuertes (DN.big). Ajustes en la tabla DN.
- CUENTA REGRESIVA 3-2-1: reset() (js/01) arma cdT=CD_TOTAL (3 s congelado + 0,6 s de ¡YA!; no se aplica en la zona de pruebas); el bucle (js/11) llama cdTick, salta update mientras cdFrozen() y dibuja drawCountdown. Pitidos con sfxTone. Se repite al reintentar (R / botón).

### js/17_derrota.js
- PANTALLA DE DERROTA (drawOver, que antes estaba en js/10). Panel izquierdo: Daño total, Daño recibido, Enemigo más eliminado, Tiempo sin recibir daño (mejor racha), Jefes derrotados y Nivel máximo. Panel derecho: SOLO los tipos de enemigo que mataste, de más a menos (hasta OVER_ROWS=11, el resto se resume en "+N tipos más"). Partículas rojas sutiles en drawOverEmbers. Nombres en plural en DNAMES.
- Datos nuevos en `stats` (newStats, js/09): dmgDealt (se suma en mkHealth, js/09, ignora inmortales), dmgTaken y noHitT (envoltorio de player.health.damage en reset, js/01), noHitBest (js/03 update), kinds y bossKills (statKill, js/17, llamado desde la baja en js/03; las crías de Mitosis cuentan como Mitosis y las crías de jefes no cuentan).

### js/19_reaper.js
- REAPER completo (antes vivía en js/07): escopetas que se alternan, [1] Forma Espectral, [2] Paso de Sombra y ulti FLOR DE LA MUERTE. Los números de juego siguen en CHARS.reaper (js/01); aquí hay lógica + dibujo.
- Estética «estilo Choso» (mismo lenguaje que js/04): capas halo oscuro -> rojo vivo -> núcleo rosado, anillos que se expanden, chispas bicolor + agujas (p.ln de Vendetta), guía punteada, viñeta roja en pantalla. Lo propio de Reaper es el HUMO NEGRO con borde carmesí.
- RPX (arriba del archivo) concentra los números de los efectos: recoilBack / recoilAng / recoilT (retroceso del arma), bodyKick (empujón al cuerpo, 0 = ninguno), bodyShift, shake, smCap / teCap / aura (cantidad de humo y zarcillos). RPC = paleta.
- Retroceso: rpGun() (posición/ángulo del arma según r.kick[i]) + reaperShoot() (empujón al cuerpo, fogonazo de picos, anillo, agujas y humo en la boca vía rpMuzzle).
- Aura de la ulti: r.sm (bocanadas de humo con sprite en un canvas aparte, rpSprites), r.te (zarcillos en cinta: rpTendril / rpDrawTendrils), r.vg (intensidad del aura y de la viñeta), r.sf (destello al activar). Todo se crea solo en player.rp (rpFx), así reset() lo borra. Con gráficos bajos/altos se escala con Q.p.
- Paso de Sombra: guía punteada + anillo que converge + gotas que se concentran en el destino; al teletransportarte deja una estela afilada (r.tr, rpDrawTrails).
- Se engancha en: js/03 (updateReaper, reaperOrb, rpGhost), js/07 (draw: drawReaper, drawRpUnder, drawPellet, drawRpHud y drawRpScreen —la viñeta— junto a drawChFormFx), js/01 (player.rp en reset) y js/11 (fillUlt de la zona de pruebas).

### js/18_tienda_fx.js
- TIENDA: límite de EQUIP_MAX=2 reliquias equipadas a la vez (los cosméticos no cuentan), pestaña INVENTARIO (INV_TAB=3) con 2 slots grandes + lista de reliquias compradas (las equipadas primero), y 2 slots pequeños "EQUIPADAS n/2" junto a la billetera en todas las pestañas (clic → abre el Inventario). Si intentas un 3er equipo: los slots tiemblan en rojo, suena un aviso y sale un cartel. Las reliquias guardadas con más de 2 se recortan a 2 al cargar (js/10). Los cofres solo autoequipan si hay sitio.
- ANIMACIONES (shopFx, dibujadas por drawShopFx al final de drawShop, js/11): compra = "-N" bajo la billetera, monedas que vuelan al ítem, destello + sello "¡COMPRADO!" + brillo en su fila, y el saldo baja con animación; equipar = el icono vuela del panel de detalle a su slot y el slot "late"; quitar = el icono sale del slot y se desvanece. Todos los tiempos están en shopFxBuy / shopFxEquip / shopFxUnequip.
- Enganches: shopAct, shopItems y chestApply (js/10), drawShop (js/11), clic (js/08: shopSlotClick), teclas (js/02).

### Roadhog (js/13_roadhog.js) — cambios recientes
- Vida base 1200 (ENEMIES.road en js/01; antes 1500; sube +40% por cada jefe posterior). Su proyectil gordo ahora es una BOLA DE CHATARRA (drawScrapBall, al final de js/13: chapas y pinchos, remaches, óxido, grieta al rojo vivo, gira y deja estela de calor; cada una con su forma por b.sd) y vuela más rápido: RH.fatSpd 300 → 400. Se dibuja desde el bucle de balas enemigas (js/07).

### Cofre de monedas y Camino de trofeos (recientes)
- COFRE DE MONEDAS (js/03, junto a MONEDAS v82): cada ronda (solo Supervivencia normal) hay un 10% de que aparezca además un cofre dorado que da 10 monedas. Config en COIN_CHEST {p probabilidad, v monedas, pick holgura de recogida}. Es una entrada de `coins` con chest:true: el sorteo está en coinsWave, el cobro en collectChest, el dibujo en drawCoins (reusa drawChestIcon de js/10) y el punto grande del minimapa en js/07. No cuenta para el «3/3 MONEDAS».
- TROFEOS (js/11, bloque «TROFEOS Y CAMINO DE TROFEOS», antes de drawMenu): al morir en Supervivencia normal (sin "+", sin equipo, ni modo pruebas) el HÉROE jugado suma o resta trofeos según la oleada en la que caíste, con la tabla fija TROPHY.table: oleadas 1-3 → −3, −2, −1 · 4-5 → +1 · 6-8 → +3 · 9 en adelante → TROPHY.more (+5, sin tope). Nunca bajan de 0. Se guardan por héroe en localStorage (TR_KEY, {idHéroe: trofeos}); el total es la suma de todos los héroes (trTotal) y es lo que mueve el CAMINO DE TROFEOS.
- POR AHORA SOLO ES VISUAL: los trofeos no dan premios ni cambian la dificultad; los hitos TROPHY.steps todavía no regalan nada. Se ven en: lobby (drawTrophyRoad, esquina superior izquierda), selección de héroe (insignia con la copa, arriba a la izquierda del arte, en drawSelect) y pantalla de derrota (línea «+N trofeos · héroe total», panel derecho, en js/17 drawOver; la lee de trRun).
- Enganches: js/09 finishRun llama a trEnd() (calcula, guarda y deja el resultado en trRun). drawTrophyCup(cx,cy,escala) dibuja la copa para los tres sitios.

### Devorador (jefe, js/09 al final) — efectos visuales
- Solo dibujo (la jugabilidad no cambió): drawDevBody (agujero negro con disco de acreción inclinado dibujado en dos mitades, detrás y delante del cuerpo; anillo de fotones que cambia de color por estado —dorado cuando está vulnerable, rosa al devolver ráfagas—; escombros en espiral; succión visible al absorber; satélites con brillo, estela orbital, vínculo de energía y runa que gira), drawDevTele (avisos con segundo anillo y partículas que convergen; campo de atracción con borde luminoso, brazos espirales y polvo que cae) y drawDevOrb (esfera con estela de cometa y halo). DVC(fase) da el color: violeta fases 1-2, rosa fase 3.
- Además: onda de choque doble al cambiar de fase (devTick) y destello en cada ráfaga devuelta (devAI). Las partículas extra se escalan con Q.p y se apagan con gráficos bajos (Q.fx=0).


### js/20_tragaperras.js
- Tragaperras (tienda → Cofres → Tragaperras): 3 carretes, 1 línea, RTP ≈ 86% (SL_PAY, SL_VOTES, SL_PART; slotSim(1e6) en consola). Los hooks están en js/02 (teclas), js/08 (clic), js/10 (ítem 'slots') y js/11 (dibujo).
- INFLATION (js/10): todos los precios de la tienda ×1.67.

### js/21_ruleta.js
- Ruleta (tienda → Cofres → Ruleta): americana de 38 números (0 y 00; el 00 es el id interno 37), sin trucos (RTP 94,7%; rouSim(1e6) en consola). Apuestas: número ×36, docena ×3, rojo/negro, par/impar, 1–18/19–36 ×2. Las monedas se descuentan al girar. El croupier es assets/croupier.png (retrato recortado en roDealer). Números ajustables arriba: RO_CHIPS (fichas), RO_SPIN_T (duración del giro), RO_K (vueltas de la bola).
- Hooks: js/02 (teclas), js/08 (clic), js/10 (ítem 'roulette', vista previa e icono) y js/11 (dibujo). Reusa slRand y slotPartsStep de js/20.

### js/22_libreta.js
- Libreta mortal (RELIQUIA ACTIVA 'notebook', se compra en la tienda o sale en cofres épicos): tecla G (o clic/toque en su icono del HUD, debajo del dado) congela el juego y muestra una pantalla con las especies de enemigos vivas (SIN jefes); al elegir una mueren todas las de esa especie (e.health.hp=0 → camino normal de muerte; e.noSplit evita que Mitosis se divida, ver js/03). Una vez cada LBK.waves = 3 oleadas (cancelar con Esc no la gasta; en modo pruebas, cada LBK.cd = 60 s). Icono dibujado por código (drawLibretaIcon), sin imagen.
- Hooks: js/01 reset (lbReset) · js/02 teclas/clic/toque · js/03 (lbTick, noSplit) · js/07 (drawLbHud) · js/10 (ítem en SHOP_ITEMS y pools de cofres, shopIcon) · js/11 (bucle: pausa mientras lb.open y drawLb; vista previa de la tienda).
- Táctil (js/02, bucle de tj): la distancia del punto de mira desde tu personaje es 22 + 318·(recorrido del stick de apuntar), antes mínimo 150 px; así con el stick apenas inclinado se apunta/ataca cerca del personaje (útil para habilidades que usan la posición del cursor).

### js/23_steve_orb.js
- Aspecto de Steve: esfera de cristal turquesa con cinturón de cuero y bloques celestes con tachuelas, tapas violetas, cubitos de hielo flotando y chispas verdes (steveSphere(x,y,r,t,big); steveOrb para el combate). Hooks: orb() en js/03 (combate), js/11 (ficha del roster y arte grande de la selección; en el arte grande lleva un pico de diamante dentro).
- COFRES QUITADOS: ya no hay cofres de hierro/dorado en la tienda (la pestaña ahora se llama «Casino», solo Tragaperras y Ruleta) ni cofres de monedas en el mapa (COIN_CHEST.p=0 en js/03; poné 0.10 para volver a verlos). El código de los cofres de la tienda (CHESTS, chestOp…) sigue en js/10 sin usarse.

### js/24_barras.js
- Barras mejoradas: fancyBar/fancyBossName (vida de jefes: drawBossBar en js/09, drawMatriBar en js/03, drawRoadBar en js/13; placa metálica, cristal, brillo en movimiento, trozo blanco de daño reciente, marcas de fase, rombos en los extremos y vida actual/máxima) y ultBarFrame/ultBarClipStart/ultBarClipEnd (marco, cristal, marcas cada 25 % y brillo al estar lista; las llama drawUltBar en js/07, así que valen para TODAS las ultis). Para otro jefe nuevo basta llamar a fancyBar({x,y,w,h,f,fs,c0,c1,edge,ticks,txt}).

### js/25_blackjack.js
- Blackjack (tienda → Casino → Blackjack): 6 mazos, el crupier se planta en todos los 17, blackjack paga 3:2 (BJ_PAY), ganar 1:1, empate devuelve. Solo Pedir / Plantarse / Doblar (sin dividir ni seguro). Todo por números: en la apuesta las teclas 1–5 suman fichas (BJ_CHIPS = 10, 25, 50, 100, 250) y en la mano 1 = Pedir, 2 = Plantarse, 3 = Doblar. Apuesta máxima BJ_MAX. bjSim(300000) en consola da el retorno de una estrategia simple.
- Las monedas se descuentan al repartir (y al doblar) y se cobran al terminar la mano; no se puede salir a mitad de una mano. Cartas con slRand (js/20). Reusa roDealer / roChip / roAmt (js/21).
- Hooks: js/02 (teclas), js/08 (clic), js/10 (ítem 'blackjack', vista previa e icono, shopOwn), js/11 (botón JUGAR y bucle de dibujo).

### js/26_gemelos.js
- Jefe LOS GEMELOS: dos ojos (twinC embiste 3 veces, twinR dispara un rayo gigante), 650 de vida cada uno (ENEMIES en js/01; sube +40% por cada jefe posterior). Números en TW (arriba del archivo). El rayo reusa drawBloodBeam y los sonidos de Sangre Perforante (js/04). Cuentan como un solo jefe al caer los dos (twinLeft). Se engancha en js/03 (IA y cartel), js/07 (drawTwinBeams), js/09 (aparición, dibujo, barras), js/11 (zona de pruebas y logros), js/14 (bestiario), js/17 (derrota).

### js/27_sanji.js
- SANJI: combo de 3 patadas (horizontal · ascendente que levanta enemigos chicos · giro 360°) [1] DIABLE JAMBE (6 s de patadas que queman; el 3er golpe explota) y ulti IFRIT JAMBE (concentra, dash al cursor, ráfaga y explosión azul). Todos los números en CHARS.sanji (js/01). Ganchos: js/01, 02, 03, 04, 07, 08 y 11.

### js/28_enemigos_fx.js
- Retoques solo visuales de Mitosis, Clérigo, Lanzador de bumeranes, Mímico, Fantasma, Grunt, Runner, Tank, Shooter y Explosivo (enFxUnder / enFxOver, enganchados en el bucle de enemigos de js/07).

### js/29_tactica.js
- TÁCTICA DE ENEMIGOS: rodear al jugador, turnos de ataque cuerpo a cuerpo (TAC.turns a la vez y TAC.gap s entre golpes), tiradores (Shooter, Bumerán, Eco) que buscan un ángulo de tiro, y huida de explosiones (obuses y Explosivo armándose; no esquivan los ataques del jugador). Jefes y Modo Defensa sin cambios. Números en TAC (arriba del archivo). Se engancha en js/03 (tacPlan y updateEnemy), js/09 (boxeador, bumerán) y js/02 (Fantasma, Eco).

### Monedas, inflación y meteoritos (recientes)
- MONEDAS (js/03): ya no aparecen en el mapa; las sueltan los enemigos al morir (dropCoins): COINS.drop=1 los normales, COINS.boss=3 los jefes. Crías invocadas y mitades de Mitosis no sueltan.
- INFLACIÓN (js/10): INFLATION=1.67*1.5*4 (el último ×4 es una inflación del 300% sobre los precios anteriores; ×10,02 en total). El cofre de fragmentos no se infla (cuesta fragmentos).
- LLUVIA DE METEORITOS (js/10, antes de startWave): 20% por oleada en Supervivencia normal. Números en METEOR. Se dibuja desde js/07.

### js/30_mapa_castillo.js
- MAPA CASTILLO (medieval, 5º del selector): genCastleMap (distribución en casillas), csGround (suelos PATCH 5-10), csDraw/csLive (construcciones cs_*), CSP (verdes cálidos).
- Enganches: js/01 drawBuilding/drawBuildingRaw · js/02 useMap, drawMap, MK_SPOTS · js/08 MAP_CHOICES · js/11 MAP_INFO y MAP_R.

### js/31_fragmentos.js
- FRAGMENTOS: 1 de cada 10 enemigos (FRAG.p = 0.10) suelta 1 fragmento; solo en Supervivencia y Defensa (achOn). Se guardan en localStorage (FRAG.key, variable fragBank) y salen como aviso «+1 fragmento» arriba al centro (FRAG.hudY). Se engancha envolviendo achKill (js/11), que se llama al morir cada enemigo.
- COFRE DE FRAGMENTOS (tienda → Casino, primera entrada): cuesta FRAG.cost = 20 fragmentos y da UN PERSONAJE al azar. Animación estilo «deseo» de Genshin (estrella fugaz → impacto → cofre con rayos → se abre → carta del personaje); línea de tiempo en FRAG.T; clic/Enter la saltan en 2 pasos. Contador de fragmentos en la barra lateral de la tienda (drawFragWallet). En modo pruebas (dev) no gasta ni guarda nada.
- PERSONAJES BLOQUEADOS: solo los de FRAG_STARTERS (Emilia) vienen desbloqueados; el resto sale del cofre. Lo conseguido se guarda en localStorage (HERO_KEY, variable heroBank). heroOwned(id) = se puede jugar (los starters, los del cofre, y TODOS en modo dev y en la zona de pruebas); heroHas(id) = lo conseguiste de verdad. En la selección los bloqueados se pueden mirar pero no jugar (candado, rareza y % en la carta; el botón dice BLOQUEADO; fragSelectLocks).
- PROBABILIDADES (todo en js/31): tabla FRAG_SC = puntajes 1-5 de cada héroe [Daño, Ulti, Mecánicas, Supervivencia] (con un comentario de por qué). Poder = media ponderada (FRAG_WT) → rareza por cortes (FRAG_CUT) → probabilidad = FRAG_RAR[].w repartido a partes iguales entre los héroes de esa rareza (más fuerte = más raro). Hoy: Común 40% (4 héroes, 10% c/u) · Rara 32% (8, 4%) · Épica 20% (8, 2,5%) · Legendaria 8% (3: Barbablanca, Undyne y Sukuna, 2,67%). Un héroe nuevo sin puntaje cuenta como [3,3,3,3]. Repetido: devuelve DUP_REFUND (50%, js/10) de los fragmentos. En la consola: fragOdds() (tabla) y fragSim(100000) (simula).
- Enganches: js/02 (tecla: fragKey; y en las teclas 1-9 / N durante la partida: heroOwned / heroNext), js/08 (clic: fragClick), js/10 (shopOwn, shopAct, rueda, vista previa e icono del ítem 'fragchest') y js/11 (precio y botón en drawShop, y drawFragOp/reinicio en el bucle; goNext y drawSelect se envuelven desde js/31). El ítem se agrega solo a SHOP_ITEMS desde este archivo.

### js/32_heraldo_empalador.js

- HERALDO y EMPALADOR (enemigos nuevos). Desde la oleada 5 los Grunt y los Runner dejan de salir y los reemplazan, uno por uno (misma cantidad): Grunt → Empalador, Runner → Heraldo. El cambio se configura en REPL (arriba del archivo; `from` = oleada de inicio, `map` = quién reemplaza a quién) y se aplica envolviendo waveKinds (js/10).
- Heraldo: se mantiene a distancia, toca el cuerno cada HER.cd s y potencia HER.dur s (5) a los enemigos cercanos con VELOCIDAD (x1.45) o DAÑO (x1.5), un tipo por grito y como máximo HER.max (5) a la vez. No potencia jefes ni otros Heraldos. Si se queda sin aliados se lanza al ataque. La potenciación vive en e.hb (hbApply / hbEnd / hbTick); el estado del Heraldo en e.hrd.
- Empalador: invoca púas del suelo cada IMP.cd s con aviso IMP.tele s. Patrones en impPts: línea, abanico, cruz/X, aro con púa central tardía y dispersión. Las púas están en impSpikes (updateImpSpikes / drawImpSpikes); estado del Empalador en e.ips. Hacen daño igual que los obuses (hurtPlayer con src null) y también a aliados y al Punto.
- Todos los números están en HER / IMP / REPL (arriba). Se engancha envolviendo: waveKinds (js/10), updateEnemy (js/03), tacPlan (js/29; ahí avanzan las púas), drawMortars (js/02; ahí se dibujan), enFxOver (js/28), eliteKinds (js/15; sin Vampírico) y reset (js/01). Retoques en otros archivos: js/29 (tacMelee los ignora), js/11 (entradas en TS_EN de la zona de pruebas) y el bestiario (js/32 mismo añade las fichas y cambia el «desde cuándo» de Grunt y Runner).

### js/33_coliseo.js

- COLISEO DE DESAFÍO: cada 5 oleadas (solo Supervivencia normal) se abre un portal por 15 s; adentro salen 5 enemigos al azar (sin Grunt, Runner ni Shooter) y 1 jefe al azar (sin Coloso ni Meteorólogo). Premio: 20 monedas. Morir adentro es derrota normal. Números en COL (arriba del archivo). La arena y el público se dibujan por código (sin imágenes). Zona de pruebas: botón «COLISEO». Se engancha envolviendo updateWaves, update, reset, useMap, drawMap, drawCoins, drawCoinHud y drawPanel (no hace falta tocar otros archivos).

### js/34_feedback.js

- PULIDO DE FEEDBACK: sonidos de golpe, baja, daño recibido, curación, nivel, ulti lista, oleadas, jefe, derrota y menús; bordes de color (daño, vida baja, curación, alarma de jefe), arco que señala de dónde vino el golpe, marca de acierto en la mira, COMBO siempre visible (bajas seguidas, barra que se vacía, XP extra; números FB.combo*), cámara lenta al caer un jefe, monedas que vuelan al contador y confeti al ganar el coliseo. Números en FB (arriba del archivo): FB.on apaga todo, FB.vol el volumen de estos sonidos. También reemplaza la separación rojo/cian de js/11 al recibir golpes fuertes (la anterior dejaba la pantalla casi blanca y recortaba en alta resolución); eso no depende de FB.on. En js/07 los carteles largos se achican solos.

### js/35_ext_hooks.js (se carga SEGUNDO, tras js/00)

- PUENTE de habilidades [1] nuevas (js/36-39). Cada módulo se registra con `XH.upd / und / ovr / hud / rst / inv .push(fn)`. Ayudantes comunes: `xhHit` (daño por mkHealth + número), `xhPush` (empuje del juego: e.kt/e.kvx/e.kvy), `xhStun` (e.stun, lo respeta freezeMul de js/04; los jefes no), `xhChip` (casilla «[1] 7s» junto a la barra de ulti), `xhMx/xhMy` (cursor en mundo).
- Se engancha en (una línea en cada sitio): js/03 update (`xhUpdate(dt)` tras updateUndyne) · js/03 hurtPlayer (`if(xhInvuln())return`) · js/01 reset (`xhReset()`) · js/07 draw (`xhUnder()` tras sjDrawUnder, `xhOver()` tras drawUndyne, `xhHud()` tras drawUnHud). Tiene que cargarse antes de js/11 porque reset() se llama al terminar de cargar.

### js/36_emilia_reflejo.js · js/37_itadori_agarre.js · js/38_barbablanca_terremoto.js · js/39_osario_sepulcro.js

- Emilia [1] REFLEJO GLACIAL (RFL arriba del archivo): espejo de hielo en el cursor que bloquea balas enemigas (ebullets) y al romperse suelta fragmentos (más cuanto más daño absorbió).
- Itadori [1] AGARRE Y LANZAMIENTO (GRB): agarra a un enemigo pequeño (radio ≤ smallR) y lo lanza con una 2.ª pulsación (atraviesa a otros); contra jefes son 5 rodillazos (invulnerable mientras duran).
- Barbablanca [1] TERREMOTO DE GURA (QKE): onda sísmica circular que empuja/aturde y destruye balas enemigas. Mantiene a Barbablanca en «recovery» (player.bb.st) mientras prepara el golpe para que no ataque a la vez.
- Osario [1] SEPULCRO ASCENDENTE (SPS): fila de huesos hacia el cursor; los enemigos tocados quedan atrapados y reciben varios impactos.

### js/44_cardon.js

- CARDÓN: granada que revienta en 6 púas (cada 60°) y ulti de zona de pinchos (daño cada 0,75 s + freno). Números en regChar, al final del archivo. Envuelve freezeMul (js/04) para el freno. Puntaje del cofre en FRAG_SC (js/31).

### js/50_tactil.js

- CONTROLES TÁCTILES (celular): mover con joystick estático (zona de agarre BS.grab), atacar y ulti «arrastrar y soltar», toque corto = enemigo más cercano. Héroes que atacan manteniendo en BS.hold, ráfagas en BS.burst. Editor de controles con modo de ataque y botón PROBAR. Se engancha en js/02 (bsStart / bsUlt / bsEnd en los eventos táctiles).

### js/53_mapa_grande.js

- MAPA GRANDE: tocar o hacer clic en el minimapa (o M en PC) lo abre a pantalla completa, con los enemigos simplificados y una lista por tipo. Pausa el juego. Enganches: js/11 loop (pausa y dibujo) y js/34 fbInPlay.

### js/54_deslizar.js

- Deslizar con el dedo las listas de la Tienda y del Bestiario. Los botones táctiles de Emilia, Itadori, Barbablanca y Osario salen de xhChip (js/35) y abCount (js/02).

### js/55_trofeos_premios.js

- Premios del Camino de trofeos (ya no es solo visual): se reclaman tocando el cartel del lobby. Tabla TR_PREMIOS. Estela exclusiva tr_champ.

### js/56_pactos.js

- Pactos de riesgo en Supervivencia: cada 3 oleadas, maldición por 3 oleadas a cambio de un premio. Tabla PACTS. Se carga antes de js/53.

### Venda vieja

- Reliquia común (js/52): los botiquines curan 50% más (mkHeal en js/02).

### js/58_cesped.js

- CÉSPED: manchas suaves, textura, matas, flores, pasto alto redondeado que se abre al pasar y bordes sobre caminos. Ajustes en GP y colores en GP_PAL. Lo llama drawMap (js/02). También tiene los arbustos (SP.treeV) y los muros de piedra (gpLedge); los ladrillos del castillo están en csBricks (js/30).

### Cambios: bolsa de jefes, pactos y cofre
- JEFES: salen de una bolsa (BOSS_POOL / nextBoss en js/09); no se repite ninguno hasta que salgan los 9. Para sumar un jefe, agregalo a BOSS_POOL (como js/45). El Coliseo sortea aparte.
- PACTOS (js/56): cada 7 oleadas. Nuevos: Cielo en llamas (meteoritos) y Pólvora (explotan al morir; el enganche está en js/03).
- COFRE DE FRAGMENTOS (js/31 y js/52): nunca sale un héroe repetido. Con todos desbloqueados, da solo los otros premios.

### js/59_reliquias.js
- Reliquias de comportamiento: Carrerilla (común), Sello de devolución (rara), Boleto capicúa (rara), Globo pinchado (común) y Campana adelantada (épica). Números en RQ. Envuelve update, hurtPlayer, updateWaves y relicArt; dibuja con XH.ovr. Se carga después de js/56.

### js/60_animaciones.js
- Animación de subida de nivel (lvFx, la llama giveXp). El efecto de eliminación "Congelar y romper" está en iceDraw (js/52).

### js/61_perks.js
- Perks por partida, solo en Supervivencia normal (menor tras la oleada 3, mayor tras la 6). Datos en PERKS: Emilia, Vendetta, Itadori, Mago eléctrico, Osario, Megaknight, Ramattra, Jotaro, Orion, Ram, Choso y Reaper (números de Reaper en QP). Los de Steve están en js/66.
- Habilidades [2] definidas ahí: Torbellino carmesí (Vendetta, números en VS) y Vórtice voraz (Ramattra, números en RMV; perks en RMP).

### js/63_choso_cosecha.js
- Choso [1] COSECHA DE SANGRE: absorbe sangre de hasta 8 enemigos cercanos, forma una bola, la lanza hacia el cursor y brotan picos en 4 patrones (corona, estrella, espiral, lanza final). Números en CSG (arriba del archivo). Se engancha vía XH (js/35) y envuelve info() para la ficha.

### Perks de Choso (js/61, al final)
- Menores: Circulación acelerada (carga del rayo) y Reserva de sangre (medidor). Mayores: Diluvio escarlata (más picos en la ulti, con anillos) y Sangre endurecida (picos más grandes, ulti y Cosecha). Números en CHP; chPerkSync() los aplica a CHARS.choso.

### js/66_steve_evolucion.js
- STEVE, habilidad [3] EVOLUCIÓN: cada baja da EXP (normal 1, jefe 10; las crías de jefes no dan) y la tecla 3 (o el botón 3 en el celu) mejora el arma EN LA MANO. Espada: madera → piedra → hierro → diamante. Arco: arco → arco rápido → ballesta (3 flechas, 1 por enemigo y por ráfaga) → ballesta perforante. Daños, cadencias y costos en CHARS.steve.evo (js/01). Dibujo y disparo en js/06. En la zona de pruebas mejorar es gratis y al llegar al máximo vuelve al principio.
- PERKS de Steve (al final de js/66, números en SVP): menores «Aprendiz veloz» (mejorar cuesta 35% menos) o «Chillido sónico» (el Warden lanza una onda que daña y empuja); mayores «Aspecto ígneo» (espada y flechas queman) o «Alquimista» (poción cada 9 s).

### js/67_silbador.js
- Silbador: héroe de flecha silbada (mantener = la flecha sigue la mira; el daño depende de su velocidad). Ulti BANDADA: 4 copias repiten el recorrido (números en SBU). Sin habilidades todavía. Nombre y colores en SB_LOOK; números en SB. En táctil está en BS.hold (js/50).

### js/68_entrada_modo.js (se carga AL FINAL)
- Animación de entrada a un modo: dos paneles en diagonal (héroe a la izquierda, modo y mapa a la derecha) antes del 3-2-1, con fondo y sonido propios. La partida queda congelada mientras dura; clic / toque / Enter / Espacio la saltean; reintentar (R) no la repite. Duración en EN (arriba del archivo). Nombre, color y descripción salen de PL_CARDS (js/11). Envuelve startGame, reset, cdTick y drawCountdown.

### js/69_detalles_vfx.js (se carga AL FINAL)
- Efectos chicos, solo visuales: impacto de balas (tuyas y enemigas) contra la pared, balas que se apagan al llegar al alcance, fogonazo de los enemigos que disparan, polvo al caminar, enemigos que aparecen cerca y botiquín que vuelve a estar listo. DTL.on=false apaga todo; usa el volumen FB.vol (js/34) y baja partículas con gráficos bajos. Envuelve update (compara antes y después) y dibuja con XH.und / XH.ovr.
