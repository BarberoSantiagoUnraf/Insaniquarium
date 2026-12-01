# Changelog

## 2026-12-01 - Etapa 29: vista completa de la cámara con la rueda del mouse
- `CameraController` alterna entre vista normal (zoom uniforme de la ventana, 1 con 1920x1080) y `full view` (zoom que cubre la ventana con el mundo `3840x2160`; `0.5` con 1920x1080). Rueda hacia abajo entra a `full view` y hacia arriba vuelve a vista normal, con transición de `CAMERA_CONTROL.FULL_VIEW_DURATION` (`500 ms`), `easeInOutSine` y zoom exponencial; la rueda se ignora durante la transición y con el popup de desbloqueo abierto.
- El zoom se ancla en el cursor tanto al entrar como al salir; el centro se limita con los mismos límites que usa Phaser, por lo que en `full view` la cámara queda en el centro del mundo.
- En `full view` el arrastre de cámara no actúa y el seguimiento del pez seleccionado se suspende; se retoma al completar la vuelta a vista normal. Colocar alimento y peces, seleccionar peces y recoger monedas funcionan igual.
- `GameScene` agrega una cámara de UI para HUD, inspector y popup (la principal los ignora; la de UI ignora los objetos del mundo, incluidos los creados dinámicamente mediante `addedtoscene`). Su zoom es la escala de la ventana y su origen la esquina superior izquierda, por lo que el HUD mantiene funciones y proporciones (siempre el `20 %` superior) en vista normal, transición y `full view`; `GameHud`, `UiButton`, `UnlockOverlay` y `UnlockPopup` no se modificaron.
- La zona interactiva de la arena se compensa por zoom en `syncArenaZone()` para cubrir siempre el área visible.
- `gameConfig` usa `Phaser.Scale.RESIZE` (antes `FIT 1920x1080`): el canvas ocupa toda la ventana sin barras. Todo se escala de forma uniforme respecto de `1920x1080`: zoom de la vista normal `getNormalViewZoom()`, cámara de UI con zoom = escala, y `MenuScene` y `PauseScene` con cámara de origen `0,0` y zoom = escala (`getUiViewport()`). Los objetos del mundo dejan de reescalarse a mano (`displayScale = 1`). El fondo pasa de `TileSprite` a una imagen única `3840x2160` sin repetición. `CameraController` aplica su propio clamp (sin `setBounds` de Phaser) que centra el mundo si el área visible lo superara. El zoom de `full view` cubre la ventana: con ventanas que no son 16:9 se recorta el sobrante en lugar de dejar espacios vacíos.
- Verificación en Chromium headless sobre el build: rueda 36/36 (HUD idéntico en vista normal, a mitad de transición y en `full view`; clics, alimento, peces y monedas en `full view`; pausa a mitad de transición; ciclos menú-jugar sin cámaras ni listeners acumulados; consola limpia); escalado uniforme en 7 tamaños de ventana de 700x1200 a 2560x1080 (HUD en el `20 %`, botones y zoom proporcionales, `full view` sin espacios vacíos) y clics en el HUD escalado, alimento, monedas y pausa en 1280x720 y 1600x700; lógica de cámara por script Node 51/51 y `npm run build` OK. Sin commit ni push.

## 2026-12-01 - Anexo de la etapa 28: correcciones de cierre (peces trabados en EVADE/SURRENDER y overlay de desbloqueo)
- `FishAIController.forgetFish()` ya no deja a un pez en `EVADE` o `SURRENDER` con su bandera de actividad apagada cuando desaparece su depredador: si la amenaza era el pez eliminado, reutiliza `endEvasion()` (que resuelve el estado siguiente: caza, `SEEK_FOOD` o `ROAM`) o `clearSurrender()` seguido de `ROAM`. Antes el pez seguía en `updateEvade()` indefinidamente o quedaba congelado en `updateSurrender()`, porque ambos estados están protegidos y el temporizador de rendición ya no avanzaba.
- `UnlockOverlay`: el rectángulo interactivo usa `setScrollFactor(0)`. Phaser aplica el scroll factor del propio hijo al hacer hit-test, por lo que con la cámara desplazada (posición inicial `960,540`) los clics sobre los candados no llegaban y no se podía pagar el desbloqueo.
- Documentación: `ARCHITECTURE.md`, `CURRENT_STATE.md` y `TASKS.md` registran ambos cambios; el anexo completa y cierra la etapa 28.
- Verificación en Chromium headless sobre el build: reproducción en el juego antes del cambio con 8/8 peces trabados (4 evasiones naturales y 4 rendiciones forzadas con `startSurrender()`) y 0/8 después; flujo de UI 20/20 (desbloqueos, compra de alimento y peces, pausa, volver al menú); prueba de 75 s sin errores de consola ni estados inconsistentes; `npm run build` OK. Sin commit ni push.

## 2026-12-01 - Progresión por desbloqueos de tienda
- Los cuatro botones de tienda (`Alimento`, `Mojarrita`, `Surubí`, `Dientudo`) inician bloqueados por overlays sólidos con placeholder `?` y texto `-----`; solo el overlay activo en secuencia acepta pagos con la billetera.
- Cada botón tiene 3 pagos configurados en `SHOP_UNLOCKS` (Alimento 0.05/0.10/0.10, Mojarrita 0.10/0.10/0.25, Surubí 1/2.5/4, Dientudo 2.5/5/8); el progreso verde al 50% avanza por tercios desde abajo y el precio se actualiza tras cada pago.
- Al tercer pago se destruye el overlay, se habilita el botón subyacente sin auto-seleccionarlo, se activa el siguiente bloqueo y aparece un popup no pausante con felicitación, descripción y `Continuar`.
- Se agregó Dientudo como herramienta de compra (`$15`) y se expone el estado serializable de desbloqueos en el payload de guardado, aunque la persistencia real sigue pendiente.
- Verificación: script Node ad-hoc y `npm.cmd run build` OK. Sin commit ni push.

## 2026-12-01 - HUD cuadrado y tipografía escalada
- Los botones de compra del HUD son fijos de `120x120 px`, están justificados a la izquierda con separación `10 px` y muestran el icono sobre el costo mediante `contentLayout: 'stacked'` de `UiButton`.
- `formatCost()` centraliza costos con prefijo `$` y decimales solo cuando son necesarios (`$0.02`, `$2`, `$10`); el botón de pausa conserva su forma y disposición horizontal.
- `UI_FONT_SCALE = 1.2` y `scaleFont()` aumentan 20 % la tipografía de HUD, menú, pausa e inspector.
- Documentación: `ARCHITECTURE.md` y `CURRENT_STATE.md` registran el nuevo layout, el formato de costos y la escala tipográfica.
- Verificación: script Node ad-hoc y `npm.cmd run build` OK. Sin commit ni push.

## 2026-12-01 - Zona nadable restringida
- `WORLD.TOP_RESTRICTED_RATIO` deriva los `486 px` superiores desde una altura de fondo de `2160 px` (`22.5%`) y `getFishArenaBounds()` expone la zona nadable restante (`y = 486`, `height = 1674`).
- `GameScene.getArenaBounds()` usa ese helper como única fuente para IA, movement y muerte; la cámara mantiene los límites completos del world.
- Todo pez inicial, comprado o reubicado pasa por `syncFishToArena()`, por lo que aparece dentro de la zona válida incluso si el clic cae en la franja restringida; el ascenso de muerte finaliza en `y = 486`.
- `ARCHITECTURE.md` y `CURRENT_STATE.md` documentan la proporción, el clamp de spawn y la superficie de muerte.
- Verificación: script Node ad-hoc 8/8 comprobaciones (bounds, spawn, cinco estados con tres especies y tres escalas, y superficie de muerte) y `npm.cmd run build` OK. Sin commit ni push.

## 2026-12-01 - Fondo del menú y opacidad del HUD
- `assets/PantallaPrincipal.png` se incorpora al manifiesto de assets como `MENU_BACKGROUND` y se precarga desde `BootScene`.
- `MenuScene` muestra el fondo real en capa inferior y lo reescala con `cover` desde `layoutBackground()` al crear la escena y al redimensionar.
- `HUD_BACKGROUND_ALPHA = 0.70` reemplaza el alpha fijo del rectángulo de fondo del HUD; botones, iconos y texto no cambian.
- Documentación: `ARCHITECTURE.md` y `CURRENT_STATE.md` registran el asset, el escalado del fondo del menú y la opacidad del HUD.
- Verificación: `npm run build` OK y comprobación de la imagen emitida en `dist/assets`. Sin commit ni push.

## 0.3.0

- Incorporación de la estructura común de datos de peces y del `EntityManager`.
- Incorporación de configuraciones por especie, parámetros provisionales y cálculo centralizado de parámetros derivados.
- Incorporación de los estados de comportamiento y del mapa de responsabilidades de los sistemas de IA.
- Aplicación de la escala individual al tamaño visual de los peces.
- Corrección de la velocidad de Boost: ahora es inversamente proporcional a la escala individual.
- Incorporación del estadio Viejo y revisión de los pesos base para los cuatro estadios, sin implementar crecimiento.
- Verificación del build, de los datos de peces y de la carga del juego en Chrome headless.

## 0.2.0

- Implementación de selección persistente y exclusiva de herramientas.
- Implementación de colocación de alimento con caída, espera de 4 segundos y desaparición.
- Implementación de generación de mojarritas y surubíes por clic.
- Incorporación de Billetera, costos fijos y contador en el HUD.
- Prevención de saldo negativo en compras sin fondos.
- Verificación en navegador de las instrucciones 03 y 04.

## 0.1.0

- Creación de la base del proyecto con Phaser 3.90.0 y Vite 8.3.8.
- Incorporación de pantallas Boot, Menú, Juego y Pausa.
- Implementación del HUD superior y su menú de pausa.
- Implementación del escenario inicial con fondo y un surubí.
- Incorporación del servicio de guardado preparado para futura integración.
- Corrección del `hitArea` de `UiButton` y del retorno de `resize()`.

## 2026-11-27 - Movimiento habitual

- Agregado `MovementController` para desplazamiento continuo, rumbo por intervalos, variación progresiva, fluctuación moderada de velocidad, rebote hacia el centro y evitación simple de obstáculos.
- Agregado `FishAIController` para ejecutar ROAM delegando en movimiento, manteniendo la separación de responsabilidades.
- `fishConfig.js` incorpora valores provisionales por especie para velocidad habitual e intervalo de cambio de rumbo; la velocidad habitual derivada es inversamente proporcional a la escala.
- `GameScene` registra peces en el movimiento, actualiza IA en `update` y expone bounds del área jugable con lista de obstáculos vacía por ahora.
- Verificación: `npm run build` y cálculo de velocidad por escala.

## 2026-11-27 - Sistema de visión

- Agregado `VisionSystem` con cono de 270° (90° ciego posterior), orientación por cabeza (`transient.orientation`), alcance efectivo `visionRange * scale`.
- Clasificación de contactos: alimento, presa, amenaza y compañero; sin decisiones de comportamiento ni cambios de movimiento.
- Pérdida de contacto conserva `lastKnownPosition` e inicia `recoveryTimer` independiente por contacto; al expirar se descarta.
- `fishData` incorpora `transient.vision.contacts`; `fishConfig` agrega `visionRange` y `visualRecoveryTime` provisionales por especie y expone `visualRecoveryTime` en stats.
- `GameScene` actualiza visión antes de la IA; alimentos reciben `id` estable para tracking.
- Verificación: `npm run build` y script Node para detección, pérdida y expiración de contacto.

## 2026-11-27 - Correcciones visión (Instrucción 03)

- Clasificación presa/amenaza basada en `FISH_DIETS` por especie y etapa (`canConsumeFish`), fuente única en `fishConfig.js`; eliminado uso de peso/escala para depredación.
- Dietas implementadas según etapa: mojarrita solo alimento base/presa siempre; dientudo y surubí con tablas por etapa e inclusión "hasta" etapa indicada.
- Orientación visual: se mantiene `transient.orientation` (horizontal izquierda/derecha) acorde a la representación actual; limitación documentada en arquitectura.
- `FishAIController` ya no recibe dependencia no usada de `VisionSystem`; `GameScene` actualiza visión directamente.
- Verificación: `npm run build` y scripts Node para dietas/etapas y no-regresión por peso.

## 2026-11-27 - Corrección final visión (Instrucción 03)

- Documentación: reparados caracteres de control/escapes en `ARCHITECTURE.md` y `CHANGELOG.md`; restaurados términos técnicos.
- Orientación desacoplada del movimiento: `MovementController.syncFish()` ya no calcula orientación desde `heading`; se agregó `setFacingOrientation()` y actualización explícita de facing desde heading objetivo al cambiar rumbo. Retroceder conserva orientación.
- Alimento: `VisionSystem` usa `canConsumeBaseFood()`; contactos de comida incluyen `consumable` según dieta/etapa, sin duplicar reglas ni implementar consumo.
- Verificación: `npm run build` y scripts Node para consumibilidad por especie/etapa y orientación independiente del movimiento.
## 2026-11-27 - Instrucción 04: Sistema de evasión

- FishAIController: activa evasión ante amenaza visible (VISION_CATEGORIES.THREAT) con comprobación de instinct (2-8, persistente). Regla Instinct->probabilidad pendiente (EVASION_INSTINCT_CHANCE = null); provisionalmente no se bloquea la activación y se reporta.
- Prioridad: EVADE mantiene máxima prioridad; interrumpe ROAM. No se reinicia por detectar el mismo depredador; si la amenaza se pierde, continúa hasta agotar temporizador.
- Duración: evadeDuration = EvasionDurationBase * Scale por especie (bases provisionales mojarrita 2500, surubí 3000, dientudo 2800 ms). Temporizador independiente de recuperación visual.
- MovementController: updateEvade calcula rumbo opuesto a la amenaza, reacciona si amenaza está adelante/trayectoria (~60°), mantiene huida con última posición conocida; usa boost si oostSpeed disponible. Al finalizar no recupera rumbo anterior.
- Orientación visual no cambia por evasión; respeta desacople heading/orientation.
- Verificación: 
pm run build; scripts Node para activación, duración por escala, continuidad sin visión, no-reinicio por redetección, boost activo y orientación preservada.

## 2026-11-27 - Corrección puntual Instrucción 04: Boost evasión
- FishAIController.canUseBoost: requiere oostSpeed, oostDuration y oostCooldown numéricos > 0. Sin valores válidos no se activa boost; la evasión usa velocidad habitual. No se inventan duraciones/cooldowns.

## 2026-11-27 - Instrucción 05: Hambre y alimentación básica
- HungerSystem: actualiza hambre con delta solo si hungerMax y hungerDecayInterval son válidos; seekThreshold habilita estado hambriento; sin parámetros válidos queda inactivo y limpia timers/estado. Supervivencia avanza solo si hambriento y en SEEK_FOOD, y si survivalMaxDuration es válido; no implementa muerte.
- FeedingSystem: consume alimento base consumible al alcance, evita doble consumo quitando el alimento de la lista de escena antes de recuperar hambre; si hungerRecoveryAmount/hungerMax no válidos, no consume.
- FishAIController/MovementController: integra SEEK_FOOD con prioridad existente (EVADE>SURRENDER>COMFORT>...>SEEK_FOOD>ROAM), usa última posición conocida por recuperación visual, y vuelve a ROAM al no poder buscar.
- GameScene: instancia Hunger/Feeding systems y pasa oods al AI controller. Validación: 
pm run build OK; checks Node para inactividad por null, consumo único, supervivencia solo en SEEK_FOOD, sin búsqueda con config inválida.

## 2026-11-27 - Corrección puntual Instrucción 05
- FishAIController.updateBehaviorState: no sobrescribe EVADE/SURRENDER/COMFORT/CHARGE/CHASE/APPROACH_PREY; SEEK_FOOD solo si corresponde y sin prioridad mayor; vuelve a ROAM solo desde SEEK_FOOD.
- HungerSystem: al llegar hambre a 0, reinicia hungerTimer para no acumular descuento pendiente; recuperación aplica intervalo completo.
- FeedingSystem: delega recuperación en HungerSystem.recover(); no elimina/destruye alimento si recover falla; sin mutación directa de hambre.

## 2026-11-27 - Corrección puntual Instrucción 05 (timer/estado)
- HungerSystem.recover: reinicia hungerTimer a 0 tras recuperación válida; no modifica survivalTimer.
- FishAIController: al salir de SEEK_FOOD por ruta de ejecución, limpia isSeekingFood y objetivo de alimentación; mantiene estados de mayor prioridad protegidos.

## 2026-11-27 - Instrucción 06: Detección y aproximación a presas
- FishAIController: integra APPROACH_PREY con prioridades existentes. Selecciona presa PREY visible más cercana validada por canConsumeFish; solo con hambre/config válida. Usa última posición conocida por recovery de visión; abandona si inválida/expirada. Evasión interrumpe; estados mayores protegidos.
- MovementController: agrega updateApproachPrey (velocidad habitual, sin boost/aceleración nueva) reutilizando aproximación por heading.
- ishData: agrega 	ransient.prey.targetId/targetLastPosition. GameScene pasa ishes al AI controller.
- Sin CHASE/CHARGE/ataque/consumo de peces. Validación: 
pm run build OK; checks Node para selección cercana, inactividad sin hambre, uso de última posición, expiración recovery, evasión interrumpiendo.

## 2026-11-27 - Instrucción 07: Persecución acelerada (CHASE)
- ishConfig: agrega chase config (speedMultiplier, ctivationDistance, maxDuration) en 
ull por defecto; deriveFishStats expone chaseSpeed/ActivationDistance/MaxDuration solo si válidos.
- ishData: agrega 	ransient.chase (active,timer,duration,targetId).
- MovementController: updateChase usa chaseSpeed solo en CHASE; sin aceleración progresiva; respeta límites/obstáculos.
- FishAIController: transición APPROACH_PREY->CHASE solo con hambre/config válida y distancia <= activationDistance; mantiene target, usa última posición conocida por recovery visual; no reinicia max chase timer al recuperar visión; termina por presa inválida/recovery expirada/maxDuration; evasión interrumpe; prioridades protegidas.
- Validación: 
pm run build OK; checks Node para inactividad con null, activación con config válida, velocidad solo CHASE, continuidad con last known, no reset timer al recuperar visión, expiración recovery/maxDuration, evasión interrumpe.

## 2026-11-27 - Corrección puntual Instrucción 07 (CHASE)
- FishAIController: CHASE cuenta como búsqueda para supervivencia (isSeekingFood incluye CHASE). getPreyTargetInfo con preferredId sigue el mismo target visible/prey válido, actualiza última posición; no cambia a presa más cercana durante seguimiento activo; usa recovery visual si pierde visión.

## 2026-11-27 - Instrucción 08: Embestida (CHARGE)
- ishConfig: agrega config charge por especie (mojarrita null, dientudo 1.8/1300/3000, surubí 2.0/1500/3500); stats derivados chargeSpeed, chargeMaxDuration, chargeCooldown (cooldown no escala).
- ishData: agrega 	ransient.charge (active,timer,duration,targetId,cooldownTimer).
- MovementController: agrega updateCharge/getChargeSpeed con velocidad derivada de charge.
- FishAIController: transición CHASE->CHARGE con hambre/config/cooldown/presa válida y distancia <= isionRange/3; conserva presa, usa última posición conocida, no reinicia max timer al recuperar visión, captura por suma de radios, consume una vez vía EntityManager.removeFish, recupera hambre por HungerSystem.recover, cooldown también al interrumpir por EVADE; post-caza retorna a APPROACH_PREY/SEEK_FOOD/ROAM. Supervivencia cuenta CHARGE como búsqueda.
- EntityManager: agrega emoveFish; GameScene cablea entityManager al AI y poda referencias destruidas.
- Validación: cmd /c npm run build OK; checks Node para derivación de stats, activación CHARGE en umbral, consumo único + recuperación + cooldown.

## 2026-11-28 - Corrección puntual Instrucción 08: Detección de captura durante CHARGE
- FishAIController: tryConsumePrey resuelve la presa vigente en EntityManager y calcula la distancia de captura con las posiciones físicas actuales de depredador y presa (references.shape), sin usar targetInfo.position ni posiciones recordadas.
- FishAIController: getPhysicalPosition devuelve null ante referencias ausentes o coordenadas no finitas, por lo que la captura falla de forma segura; se conservan la fórmula de radios efectivos, el consumo único vía EntityManager.removeFish y la recuperación de hambre.
- CHARGE mantiene la recuperación visual únicamente para seguimiento y movimiento; no cambian duración, cooldown, velocidad, activación, prioridades, evasión ni dietas.
- Validación: cmd /c npm run build OK (solo advertencia de chunk >500 kB por Phaser); script Node ad-hoc 16/16 comprobaciones OK (captura cercana y distante, presa removida, posición inválida, ausencia de referencias, sin duplicados, seguimiento por posición recordada y regresiones de CHASE, APPROACH_PREY, SEEK_FOOD, ROAM y EVADE).

## 2026-11-28 - Instrucción incremental 09: Comportamiento de cardumen de las mojarritas
- fishConfig: agrega PROVISIONAL_FISH_VALUES.SCHOOL con valores provisionales (cohesionDistance 110, separationMargin 6, cohesionWeight 1, separationWeight 2.2, inertiaWeight 0.6, joinDuration 900 ms), config `school` exclusiva de mojarrita y `stats.school` con cohesionDistance escalada por scale.
- fishData: agrega `transient.school` (active, joinProgress, companionIds) solo para mojarritas.
- FishAIController: agrega canSchool, getVisibleCompanions y getSchoolHeading. Durante ROAM combina cohesión hacia el centro de compañeros visibles, separación usando radios físicos existentes más margen, inercia del rumbo actual e incorporación gradual por joinDuration. EVADE limpia el estado de cardumen y, al finalizar, ROAM puede reincorporarse. No se modifican APPROACH_PREY, CHASE, CHARGE, SEEK_FOOD, HungerSystem ni FeedingSystem.
- MovementController: updateRoam acepta un rumbo deseado opcional y conserva el giro suave existente; sin rumbo deseado mantiene el comportamiento anterior.
- VisionSystem: sin cambios; reutiliza sus contactos COMPANION ya clasificados por especie.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser); script Node ad-hoc 23/23 comprobaciones OK (aproximación gradual, agrupamiento sin superposición, desplazamiento no rígido, aislada en ROAM, incorporación de nueva compañera, prioridad de EVADE con escape opuesto al depredador, reintegro tras evasión y otras especies sin cardumen). Regresión instrucción 08: 16/16 OK.

## 2026-11-28 - Corrección puntual Instrucción 09: Validación de separación del cardumen
- FishAIController: agrega applySchoolSeparation dentro de getSchoolHeading. Antes del cálculo del rumbo, corrige la posición propia usando las posiciones físicas actuales de los compañeros visibles y la suma de radios efectivos más separationMargin; la corrección es parcial por paso para evitar saltos. El rumbo de cohesión/separación y la incorporación gradual se mantienen.
- fishConfig: agrega separationCorrection 0.5 a PROVISIONAL_FISH_VALUES.SCHOOL con justificación de gradualidad; el resto de parámetros no cambia.
- CURRENT_STATE: documenta cardumen, parámetros provisionales y verificación de separación.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Simulación de movimiento real con 180-220 pasos: distancia mínima menos suma de radios tras estabilizar 4.02 px (aproximación), 5.79 px (dos superpuestas), 4.23 px (grupo de cinco) y 5.52 px (escalas 0.7/1.3); los casos inicialmente superpuestos presentaron -15.00 px y -1.93 px en el primer paso y se resolvieron en el segundo. EVADE sigue prioritario y desactiva el cardumen. Regresiones: instrucción 09 23/23 e instrucción 08 16/16.

## 2026-11-28 - Corrección final Instrucción 09: Sin superposiciones en el cardumen
- FishAIController: `applySchoolSeparation(fishes)` pasa a ejecutarse al cierre de `update()` y resuelve penetraciones en hasta cuatro pasadas simultáneas por paso; cada pez acumula desplazamientos de todos sus compañeros antes de mover su forma, respeta `getBounds()` y llama a `syncFish()`. Se retira `applySchoolSeparation()` por pez y la llamada desde `getSchoolHeading()`.
- fishConfig: se elimina `separationCorrection`; el margen y los parámetros de cohesión permanecen intactos. Se agrega respiración determinista por par (`0-1.5 px` según ids) para conservar formación no rígida sin solapamiento.
- CURRENT_STATE: documenta resolución inmediata, límites del acuario y nueva verificación con cinco escenarios.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Simulación de 180-220 pasos: distancia mínima menos suma de radios en cada actualización 8.44 px (aproximación), 91.00 px (superpuestas), 6.00 px (grupo), 6.01 px (escalas 0.7/1.3) y 6.06 px (límites); cero superposiciones y cero salidas del acuario. Desplazamiento máximo por paso sin superposición previa 0.99-2.10 px; el grupo se desplaza 56.50 px manteniendo separación. EVADE prevalece. Regresiones: instrucción 09 23/23 e instrucción 08 16/16.

## 2026-11-28 - Instrucción incremental 10: Estado de confort
- fishConfig: agrega `PROVISIONAL_FISH_VALUES.COMFORT` con duraciones activity/rest por especie (mojarrita 6000/3500 ms, surubí 8000/4500 ms, dientudo 7000/4000 ms), variación 0.7-1.3, oscilación 2.5 px / 1800 ms y preferencias por compañero, sombra/profundidad; `comfortDuration: null` se reemplaza por config `comfort` y `stats.comfort` derivado con escala individual aplicada a la amplitud.
- fishData: agrega `transient.comfort` con fase, elapsed/duration, ancla e interrupción; no se guarda como dato persistente.
- FishAIController: agrega ciclos independientes y aleatorios de actividad/reposo, suspende el ciclo durante `EVADE`, lo interrumpe por hambre o presa visible y retoma `ROAM` al finalizar. El reposo se conserva en `COMFORT` sin buscar alimento; el cardumen de mojarritas puede reanudarse tras el reposo. No cambian prioridades, dietas, caza ni movimiento general.
- MovementController: agrega `updateComfort()` con oscilación sinusoidal acotada desde un ancla, sin acumulación de desplazamiento y respetando los límites del acuario.
- CURRENT_STATE: documenta preferencias, parámetros provisionales y verificación de confort.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 10/10 comprobaciones OK (alternancia, ciclos independientes, reposo con paso máximo 0.15 px y desviación máxima 2.79 px, preferencias, alimento ignorado sin hambre, interrupción por hambre y EVADE, caza desde COMFORT y conservación del cardumen). Regresiones: instrucción 09 23/23, separación sin solapamientos ni salidas del acuario e instrucción 08 16/16.

## 2026-11-28 - Corrección Instrucción 10: Preferencias flexibles y oscilación de orientación
- FishAIController: `getComfortPreferenceScore()` evalúa compañeras, sombras/profundidad como información de preferencia, sin impedir el descanso cuando no hay información o cuando la preferencia no se cumple; `isComfortPlaceAcceptable()` usa `preferencePatience` para permitir el reposo en la ubicación actual tras una espera acotada. No se agrega movimiento hacia posiciones ideales.
- MovementController: `updateComfort()` agrega oscilación de rotación visual alrededor de `0` usando `orientationOscillation`; no modifica `transient.orientation`, `heading` ni `targetHeading`. `resetComfortOrientation()` vuelve la rotación a cero al iniciar, finalizar o suspender `COMFORT`.
- fishConfig: `PROVISIONAL_FISH_VALUES.COMFORT` incorpora `ORIENTATION_OSCILLATION` (0.08 rad / 2400 ms) y `PREFERENCE_PATIENCE` (0.4), expuestos en `stats.comfort` sin cambiar duraciones ni probabilidades de ciclo.
- CURRENT_STATE: documenta preferencias no obligatorias, oscilación de orientación y verificación corregida.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 10/10 comprobaciones OK (mojarrita sola y acompañada, surubí sin sombras, dientudo fuera de zona preferida, influencia de preferencias, posición acotada, orientación suave sin deriva, hambre y EVADE, caza y cardumen). Regresiones: instrucción 09 23/23, separación sin solapamientos ni salidas del acuario e instrucción 08 16/16.

## 2026-11-28 - Instrucción incremental 11: Estado de rendición
- fishConfig: agrega `PROVISIONAL_FISH_VALUES.SURRENDER` con resistencia en `EVADE` 1600/1900/2200 ms, duración 3000/3500/4000 ms, oscilación posicional 1.5 px / 2200 ms y oscilación visual 0.05 rad / 2800 ms. Reemplaza `surrenderDuration: null` por config `surrender` y expone `stats.surrender` con tiempos independientes de escala y amplitud posicional derivada.
- fishData: agrega `transient.surrender` con actividad, temporizador, duración, amenaza asociada y ancla; permanece separado de los datos persistentes.
- FishAIController: integra la transición desde `updateEvasionState()` usando contactos `THREAT` visibles; limpia evasión/boost sin pasar por `ROAM`, ignora la misma amenaza durante la rendición, permite que una amenaza distinta interrumpa con `EVADE`, avanza el temporizador sin depender de visibilidad y al finalizar vuelve a `EVADE` o `ROAM`. `SURRENDER` queda protegido frente a confort, alimentación, caza y cardumen sin cambiar prioridades ni dietas.
- MovementController: agrega `beginSurrender()`, `updateSurrender()` y `endSurrender()` con oscilaciones acotadas sin deriva, sin modificar rumbos ni orientación, respetando límites y reiniciando rotación y ancla al salir.
- CURRENT_STATE: documenta rendición, parámetros provisionales y verificación.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 16/16 comprobaciones OK (tiempos por especie, escala, disparador por resistencia y amenaza visible, ausencia de amenaza, duración fija, retornos, oscilaciones, rotación, interrupciones y captura compatible/incompatible). Regresiones: COMFORT 10/10, cardumen 23/23, separación sin solapamientos ni salidas del acuario y captura/CHARGE 16/16. Sin commit ni push.

## 2026-11-28 - Instrucción incremental 12: Sistema de crecimiento
- fishConfig: reemplaza la escala continua por `generateIndividualScale()` con dos decimales en `0.70-1.30`; incorpora `BASE_FOOD_WEIGHT` en `null`, tablas de pesos base por especie y etapa, `GROWTH_INTAKE_RATIO` (alimento 1, presa 0.5), `deriveFoodStats()` y `stats.growthThreshold`. Los valores no definidos permanecen en `null`.
- fishData: usa la escala generada con dos decimales; mantiene `growthProgress` como dato persistente separado del peso corporal derivado.
- foodData: nuevo módulo que crea datos de alimento base con escala individual y `stats.effectiveWeight`.
- GrowthSystem: nuevo sistema centralizado que acumula peso ingerido, valida montos y configuración, evoluciona una sola vez por ingesta, reinicia el progreso y descarta excedentes; `OLD` no acumula ni evoluciona.
- FeedingSystem y FishAIController: registran el aporte solo después del consumo confirmado; el alimento base aporta el 100 % de su peso efectivo y la presa el 50 %, usando el objeto real recuperado antes de eliminarlo.
- GameScene: instancia `GrowthSystem`, lo conecta con alimentación, IA y dependencias, y usa `createFoodData()` al generar comida. `systemRoles` documenta la nueva responsabilidad.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 18/18 comprobaciones OK (escalas, pesos efectivos, aportes, umbral por escala, evolución inmediata, excedentes, dietas por nueva etapa, `OLD`, consumo fallido, captura única y configuración `null`). Regresiones: datos/etapas OK, SURRENDER 16/16, visión/evasión incluida, COMFORT 10/10, cardumen 23/23, separación sin solapamientos ni salidas del acuario y captura/CHARGE 16/16. Sin commit ni push.

## 2026-11-28 - Instrucción 16.2: Limpieza de referencias de comida
- VisionSystem: agregado `forgetFood(foodId, fishes)` para eliminar contactos de comida por tipo e identificador en todos los peces con visión, sin alterar detección, clasificación ni recuperación general.
- GameScene: `removeFood()` obtiene el identificador de la comida, invoca `forgetFood()` antes de retirarla de `foods` y destruir su sprite, y mantiene el retorno `false` sin efectos para entidades ya eliminadas.
- Documentación: `CURRENT_STATE.md` y `ARCHITECTURE.md` registran la limpieza de contactos de alimento; `TASKS.md` registra el estado final de la instrucción.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 7/7 comprobaciones OK (contactos visibles y recordados, conservación de otros contactos, objetivo eliminado, id inexistente y responsabilidades de `removeFood()`). Regresiones: ciclo de vida 9/9, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación sin solapamientos ni salidas y captura/CHARGE 16/16. Sin commit ni push.

## 2026-11-28 - Instrucción 04: Corrección del Boost de evasión
- `fishConfig.js`: duración del Boost 600 ms y cooldown 3000 ms; ambos valores quedan fijos, sin derivación por escala individual. La velocidad de Boost conserva su derivación existente.
- `FishAIController.js`: el Boost se activa al iniciar `EVADE` solo si el cooldown terminó, inicia el cooldown en la activación, descuenta el cooldown durante toda la evasión, retira el impulso al superar la duración sin alterar la evasión normal y permite reactivarlo si el cooldown finaliza mientras la evasión continúa. `clearEvasion()` ya no reinicia el cooldown; `stopBehavior()` conserva su limpieza general.
- Documentación: `CURRENT_STATE.md` y `ARCHITECTURE.md` registran la temporización corregida; `TASKS.md` registra el estado final de la instrucción.
- Validación: cmd /c npm run build OK (advertencia de chunk >500 kB por Phaser). Script Node ad-hoc 12/12 comprobaciones OK (duración/cooldown sin escala, activación disponible, velocidad de Boost, retiro del impulso, evasión normal durante cooldown, no reactivación anticipada y reactivación al finalizar cooldown). Regresiones: ciclo de vida 9/9, limpieza de comida 7/7, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación sin solapamientos ni salidas y captura/CHARGE 16/16. Sin commit ni push.

## 2026-11-30 - Etapa 24: Sprites de peces, fondo y orientación visual
- `assetUrls.js`: nuevo manifiesto de imports de Vite para `background.png` y los ocho sprites de mojarrita y surubí en sus cuatro etapas.
- `constants.js`: claves de textura por especie/etapa, `FISH_TEXTURE_BY_STAGE` y `getFishTextureKey()`; se elimina `FISH_TEXTURE` y las constantes de tamaño por viewport. `TEXTURES.MOJARRITA` y `TEXTURES.SURUBI` quedan como claves adultas para el HUD.
- `BootScene`: precarga las imágenes reales; deja de generar fondo, mojarrita y surubí procedurales; conserva alimento, monedas y pausa, y agrega el placeholder de dientudo.
- `GameScene`: crea cada pez con la textura de su etapa a escala individual natural, actualiza textura/escala/espejado al evolucionar mediante `applyFishStageTexture()` y elimina el dimensionado por viewport.
- `MovementController`: `syncFish()` deriva `transient.orientation` desde `heading.x`; el arte base mira a la izquierda, por lo que orientación `1` usa `setFlipX(true)`. El movimiento vertical conserva la última orientación y `setFacingOrientation()` replica el mapeo.
- `fishData`: la orientación inicial pasa a `-1`.
- Documentación: `TASKS.md` incorpora la Etapa 24; `ARCHITECTURE.md` y `CURRENT_STATE.md` actualizan carga de assets, tamaño natural, sprites por etapa y orientación/espejado.
- Validación: `npm run build` OK con emisión de los PNG en `dist/assets` (larva de mojarrita embebida por tamaño). Script Node ad-hoc 23/23 comprobaciones OK (mapeo de texturas por especie/etapa, claves adultas, flip a izquierda/derecha, conservación vertical y `setFacingOrientation()`). Sin commit ni push.

## 2026-11-30 - Etapa 24.1: Escala visual según resolución de ventana
- `constants.js`: agrega `REFERENCE_RESOLUTION` (`1920x1080`) y `getResolutionScale(width, height)`, que devuelve `min(ancho / 1920, alto / 1080)` con mínimo `0.1` y fallback `1`.
- `GameScene`: calcula `displayScale` al crear y en cada `layout()`; aplica `persistent.scale * displayScale` al tamaño visual de los peces, limita cada pez a las dimensiones del mundo y reaplica la escala al evolucionar. Escala también el fondo (`tileScale`), el alimento y las monedas existentes al redimensionar.
- `CoinSystem`/`CoinPool`: reciben la escala de resolución, escalan cada moneda y recalculan radio visual y posición inferior; las instancias reutilizadas del pool conservan la escala vigente.
- La escala es exclusivamente visual: no modifica `persistent.scale`, velocidades, visión, dietas, hambre, IA, cámara, HUD ni economía.
- Documentación: `TASKS.md` incorpora la Etapa 24.1; `ARCHITECTURE.md` y `CURRENT_STATE.md` describen la referencia y el alcance visual.
- Validación: `npm run build` OK. Script Node ad-hoc 12/12 comprobaciones OK (`1920x1080`, `3840x2160`, ventana no 16:9, límites y fallback, escala/radio/fondo de monedas y reutilización del pool). Sin commit ni push.