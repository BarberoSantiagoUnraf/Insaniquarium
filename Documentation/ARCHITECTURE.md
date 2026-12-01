# Arquitectura

## Stack

- Phaser 3.90.0 fijado.
- Vite 8.3.8 fijado.
- JavaScript modular (`type: module`).

## Estructura

- `src/scenes/BootScene.js`: precarga los sprites reales, el fondo del juego y el fondo del menú, genera las texturas provisionales restantes y arranca `MenuScene`.
- `src/scenes/MenuScene.js`: pantalla inicial con fondo real, botones Jugar y Salir y layout adaptable al viewport.
- `src/scenes/GameScene.js`: escenario, herramientas, entidades, desbloqueos de tienda y ciclo de alimento.
- `src/scenes/PauseScene.js`: menú de pausa superpuesto.
- `src/ui/GameHud.js`: HUD superior, selección de herramientas, contador y overlays de desbloqueo.
- `src/ui/UiButton.js`: botón reutilizable con estados normal, hover, activo, seleccionado y deshabilitado, con layout horizontal o apilado.
- `src/ui/UnlockOverlay.js`: overlay de bloqueo por botón de tienda con progreso por tercios y estado activo/inactivo.
- `src/ui/UnlockPopup.js`: popup no pausante de felicitación por desbloqueo que bloquea clicks al mundo.
- `src/ui/FishInspectorPanel.js`: panel inferior derecho con pez seleccionado, estado actual, fase de vida con progreso e historial de cambios.
- `src/ui/fishInspectorText.js`: formato del título, etiquetas legibles de estados y fases de vida sin depender de Phaser.
- `src/systems/Wallet.js`: saldo con dos decimales, validación de costo, depósitos y notificaciones.
- `src/systems/UnlockSystem.js`: secuencia de desbloqueos, pagos por etapas, activación del siguiente botón y serialización del estado.
- `src/systems/CoinSystem.js`: ciclo de monedas, caída, descanso, recolección y acreditación al llegar al contador.
- `src/systems/CoinPool.js`: reutilización de instancias de moneda por tipo.
- `src/systems/CoinDropSystem.js`: temporizadores individuales de soltado y emisión según especie/etapa.
- `src/systems/MovementController.js`: movimiento habitual, rumbo, velocidad, bordes y evitación simple de obstáculos.
- `src/systems/CameraController.js`: límites, drag, seguimiento gradual, clamping, vista completa (`full view`) y su transición animada con zoom anclado al cursor.
- `src/systems/GrowthSystem.js`: registro centralizado del peso ingerido, evolución por etapas y actualización del requisito persistente de crecimiento.
- `src/services/saveService.js`: punto de extensión para guardado.
- `src/config/gameConfig.js`: resolución de la ventana y modo de escalado de Phaser.
- `src/config/assetUrls.js`: manifiesto de imports de Vite con las imágenes reales (fondo del juego, fondo del menú y sprites por especie/etapa).
- `src/config/constants.js`: constantes de escenas, texturas por especie/etapa, resolución de referencia, herramientas, economía, mundo, cámara, HUD y reglas de peces; también centraliza `scaleFont()`, `formatCost()` y `HUD_STYLE`.
- `src/config/fishConfig.js`: configuración por especie, escala individual, pesos base, rango de multiplicador del requisito de crecimiento y fórmulas centralizadas de parámetros derivados.
- `src/entities/fishData.js`: datos persistentes, temporales y referencias de cada pez.
- `src/entities/foodData.js`: datos del alimento base con escala individual y peso efectivo derivado.
- `src/entities/coinData.js`: datos temporales de cada moneda, estado de caída/descanso/recolección y valor derivado del tipo.
- `src/entities/EntityManager.js`: registro, ids únicos, consulta y eliminación segura de peces activos.
- `src/ai/FishAIController.js`: coordina comportamiento individual, centraliza transiciones de estado y notifica cambios al inspector.
- `src/ai/VisionSystem.js`: percepción visual, clasificación de contactos y recuperación visual.
- `src/ai/visionTypes.js`: categorías de visión y constantes del campo visual.
- `src/ai/behaviorStates.js`: estados de comportamiento, prioridades y etiquetas legibles para el inspector.
- `src/ai/systemRoles.js`: responsabilidades y dependencias de los sistemas de IA.

## Decisiones

- Las versiones están fijadas en `package.json` para evitar cambios de API entre instalaciones.
- El HUD es un componente independiente dentro de `GameScene`.
- La pausa usa una escena paralela: `GameScene` se detiene y `PauseScene` mantiene la interfaz activa.
- Los sprites de fondo, mojarrita y surubí son imágenes reales importadas con Vite desde `assets/`; el dientudo, el alimento, las monedas y la pausa siguen siendo texturas provisionales generadas en `BootScene`, reemplazables sin tocar las escenas.
- `PantallaPrincipal.png` se carga como `MENU_BACKGROUND` desde el manifiesto de assets y `MenuScene.layoutBackground()` la escala con `cover` en cada `layout()`, manteniendo su proporción y cubriendo el viewport.
- `HUD_BACKGROUND_ALPHA = 0.70` controla únicamente la opacidad del rectángulo de fondo del HUD; botones, iconos y texto conservan su opacidad original.
- `UI_FONT_SCALE = 1.2` y `scaleFont()` centralizan el aumento del 20 % de tipografía en HUD, menú, pausa e inspector.
- `formatCost()` muestra costos con prefijo `$` y decimales solo cuando son necesarios (`$0.02`, `$2`, `$10`).
- Los botones de compra del HUD usan `HUD_STYLE.TOOL_BUTTON_SIZE = 120` y `HUD_STYLE.TOOL_BUTTON_GAP = 10`, con icono y costo apilados; el botón de pausa conserva su layout horizontal.
- `SHOP_UNLOCKS` centraliza la progresión de tienda: secuencia `FOOD -> MOJARRITA -> SURUBI -> DIENTUDO`, 3 pagos por botón, textos de popup y estilo del overlay. Todos los botones inician bloqueados; solo el overlay activo acepta pagos con `Wallet`.
- `UnlockOverlay` se superpone al botón real, lo tapa con fondo HUD sólido, muestra placeholder procedural `?` y precio/`-----`; el progreso verde al 50% crece por tercios desde abajo. Al completar el 3er pago se destruye el overlay, se habilita el botón y se muestra `UnlockPopup`.
- `UnlockPopup` no pausa `GameScene`; bloquea clicks con un overlay interactivo y se cierra con `Continuar`.
- `UnlockSystem.serialize()` expone el estado de desbloqueos para futuro guardado; `saveService` sigue siendo stub pero recibe el payload.
- `UiButton` soporta `contentLayout: 'stacked'` y estado deshabilitado sin alterar el uso horizontal existente.
- `UiButton.resize()` devuelve `this` para permitir encadenar `.setPosition()`.
- El `hitArea` de `UiButton` usa `(0, 0, width, height)` porque Phaser ya suma el `displayOrigin` del Container.
- La selección de herramientas es exclusiva y se alterna al volver a pulsar el mismo botón.
- Los peces solo son seleccionables cuando no hay herramienta activa: al elegir una herramienta se desactiva su interactividad y el clic vuelve a colocar entidades.
- El título del inspector se deriva de `FISH_DISPLAY_NAME` y `persistent.id`, sin agregar datos persistentes ni nombres aleatorios.
- El inspector muestra la fase de vida alineada a la derecha en la fila del título con el formato `Larva: X/Y g`; las etiquetas se definen en `FISH_STAGE_LABELS`, los valores salen de `persistent.growthProgress` y `stats.growthThreshold`, y se actualizan desde `GameScene.syncSelectedFish()` aunque no haya transiciones de estado. `OLD` muestra `Viejo` sin progreso.
- El texto `Estado actual` del inspector usa la etiqueta de `SEEK_FOOD` cuando `transient.isHungry` es `true`, sin importar si el pez busca comida base o caza; si no tiene hambre, usa la etiqueta de `behaviorState`. El historial sigue registrando solo transiciones reales de `behaviorState`.
- Si el pez seleccionado es consumido por otro pez, `ConsumptionSystem` informa `FISH_REMOVAL_REASONS.DEVOUR` a `GameScene.removeFish()` y el inspector conserva el título con `Estado actual: Devorado`. Los refrescos de fase/estado/historial quedan inactivos mientras el panel esté en modo devorado, y el mensaje se limpia al seleccionar otro pez o al hacer clic en agua.
- Un `Zone` interactivo cubre solo el área debajo del HUD, por lo que los clics en el HUD no generan entidades.
- El alimento se administra como una lista de círculos: cae, se detiene en el fondo y se destruye luego de 4 segundos.
- La Billetera centraliza todas las operaciones económicas: redondea saldo, depósitos y costos a dos decimales, y el HUD se suscribe a sus cambios con formato `X.XX`.
- Al pausar `GameScene`, `update()` deja de ejecutarse y los temporizadores del alimento y de las monedas quedan detenidos.
- `COIN_TYPES` centraliza los cuatro valores (`0.05`, `0.10`, `0.25` y `0.50`), colores y texturas; agregar un tipo nuevo es una sola entrada del catálogo.
- Las monedas aparecen en la posición actual del pez, caen lentamente, descansan 4 segundos en el fondo y desaparecen sin acreditar si no se recolectan.
- Las monedas son interactivas y detienen la propagación del clic, por lo que no inician drag de cámara ni placing de herramientas.
- La recolección se interpola en coordenadas de pantalla hasta el contador del HUD, usando el zoom actual de la cámara principal (`getZoom()`), válido tanto en vista normal como en `full view`; el valor se acredita únicamente al llegar.
- `CoinPool` reutiliza instancias por tipo de moneda: al finalizar la recolección o expirar en el fondo la forma se apaga y vuelve al pool; las formas se destruyen solo en `cleanup()`.
- Los temporizadores de monedas viven en `transient.coinDrop`; las larvas no los usan y `GrowthSystem` notifica cada cambio de etapa mediante `onGrowthStageChange` para volver a sortear entre 20 y 60 segundos.
- Las texturas provisionales de monedas se generan en `BootScene` recorriendo `COIN_TYPES`; el sprite definitivo queda pendiente.
- El guardado no persiste datos todavía: `saveGame` devuelve un resultado sin guardar hasta configurar un handler.
- El escalado usa `Phaser.Scale.RESIZE` con `window.innerWidth` y `window.innerHeight`; el mundo de simulación sigue siendo `3840x2160`.
- La cámara usa el viewport real de la escena, límites de mundo y zoom variable (`getNormalViewZoom()` en vista normal, `getFullViewZoom()` en `full view`); el scroll se recalcula y se limita en cada resize.
- `GameScene`, `MenuScene` y `PauseScene` convierten el evento `resize` de Phaser en anchos y altos numéricos antes de llamar a `layout()`.
- `CameraController.resize()` actualiza viewport, límites y objetivo de seguimiento sin mover la cámara de forma brusca; los layouts usan el ancho y alto reales.
- La cámara arranca centrada en el pez inicial, que se crea en el centro del mundo; el HUD queda superpuesto y fijo, por lo que los peces pueden pasar detrás de él.
- `CameraController` sigue al pez seleccionado a velocidad constante (`600 px/s`), redirige el objetivo al cambiar de selección y detiene el seguimiento al deseleccionar, morir o devorar; los límites de cámara permiten que el pez quede descentrado en los bordes.
- El drag de cámara requiere ausencia de herramienta y de pez seleccionado, usa un umbral de `6 px` para distinguir clic de arrastre y finaliza al soltar o salir del canvas.
- HUD e inspector usan `scrollFactor(0)`; la zona interactiva del agua también es fija al viewport y los clics de herramientas se convierten a coordenadas de mundo con `camera.getWorldPoint()`.
- Todo objeto interactivo dentro de un contenedor con `scrollFactor(0)` debe fijar también su propio `setScrollFactor(0)`: Phaser usa el scroll factor del hijo al hacer hit-test, así que con la cámara desplazada el área clickeable quedaría desplazada respecto de lo que se ve. Los botones del HUD, el popup de desbloqueo y el fondo de `UnlockOverlay` lo aplican.
- La rueda del mouse alterna vista normal y `full view` desde `CameraController.handleWheel()`. La transición interpola zoom (exponencial, `easeInOutSine`) y centro con el punto del mundo bajo el cursor como ancla; el centro se limita con `getScrollBounds()`, equivalente al clamp de Phaser, lo que hace simétricas la entrada y la salida. Durante la transición la rueda se ignora y el seguimiento se aplaza (`followPending`) hasta completarla.
- El escalado es `Phaser.Scale.RESIZE`: el canvas ocupa toda la ventana y todo se escala de forma uniforme respecto de `1920x1080`. `getNormalViewZoom()` (`max(escala, ancho/3840, alto/2160)`) es el zoom de la vista normal y `getFullViewZoom()` (`max(ancho/3840, alto/2160)`, cubre la ventana) el de `full view`; ninguno deja ver fuera del mundo, por lo que no hay espacios vacíos ni repetición de fondo. `getUiViewport()` da la escala y el tamaño virtual (`ancho / escala`) en el que `MenuScene` y `PauseScene` (cámara principal con origen `0,0` y zoom = escala) y la cámara de UI de `GameScene` calculan su layout. Los objetos del mundo ya no se reescalan a mano (`displayScale` es 1): los escala el zoom. `CameraController` no usa `setBounds` de Phaser sino `getScrollBounds()`, que además centra el mundo si el área visible lo superara. El fondo de `GameScene` es una única imagen `3840x2160`.
- El zoom de la cámara principal afecta también a los objetos con `scrollFactor(0)`, por lo que `GameScene` usa una segunda cámara (`uiCamera`) para HUD, inspector y popup, con zoom igual a la escala de la ventana y origen `0,0`, de modo que el HUD ocupa siempre la misma proporción de la pantalla (el `20 %` superior). La cámara principal ignora los objetos de UI y la de UI ignora los del mundo; el enrutado se hace en el evento `addedtoscene` según el indicador `uiBuildDepth` que activa `createUi()`. Todo objeto de UI nuevo debe crearse dentro de `createUi()`; si no, se dibujaría en la cámara principal y se vería escalado. El destino de la animación de recolección de monedas (posición del contador en unidades virtuales) se multiplica por la escala de UI para convertirlo a pantalla.
- La zona interactiva de la arena se mantiene en la cámara principal (con `scrollFactor(0)` y profundidad 0, por debajo de los peces para no bloquear su selección) y `syncArenaZone()` compensa posición y tamaño por zoom para que siga cubriendo el área visible en pantalla.
- Elegir una herramienta limpia la selección de pez; seleccionar un pez detiene la propagación del clic para no iniciar un arrastre.
- El fondo es una única imagen del tamaño del mundo (`3840x2160`), sin repetición; la comida cae hasta el fondo del mundo.
- `WORLD.TOP_RESTRICTED_RATIO` deriva los `486 px` restringidos desde una altura de fondo de `2160 px` (`22.5%`). `getFishArenaBounds()` devuelve la zona nadable con `y = WORLD.HEIGHT * TOP_RESTRICTED_RATIO` y `height = WORLD.HEIGHT - y`, por lo que la franja conserva su proporción si cambia el world o el tamaño de la ventana.
- `GameScene.getArenaBounds()` es la única fuente de límites para IA, movement y muerte; la cámara conserva los límites completos del world para que la franja restringida siga siendo visible.
- Todo pez creado o reubicado pasa por `MovementController.syncFishToArena()`, que registra bounds y clampea el sprite completo dentro de la zona nadable; si el jugador coloca un pez en la franja superior, aparece justo debajo de `y = 486`.
- La animación de muerte usa `bounds.y` como superficie, por lo que el ascenso finaliza en `y = 486` y no cruza la franja restringida.
- Los peces se registran en `EntityManager`; el surubí inicial y los comprados comparten la misma estructura de datos.
- Los datos del pez se dividen en `persistent`, `transient` y `references`; las referencias a entidades no se consideran persistibles.
- Los parámetros derivados se calculan con `deriveFishStats()` y se exponen como getter, sin duplicarlos en el pez.
- La velocidad habitual y de Boost se derivan inversamente proporcionales a la escala individual.
- La duración y el cooldown del Boost son fijos (600 ms y 3000 ms), no se derivan de la escala individual; `FishAIController` inicia el cooldown al activar el Boost, lo descuenta durante toda la evasión y conserva el estado al finalizar `EVADE` o entrar en `SURRENDER`.
- El Boost de alimentación reutiliza `boostSpeed`, `boostDuration` y `boostCooldown`, pero usa temporizadores propios en `transient.feeding`, independientes del Boost de evasión. Se activa solo con comida base visible y consumible mientras el pez está en `SEEK_FOOD`; no agrega un estado de comportamiento ni cambia la dieta. `MovementController.updateSeekFood()` aplica `boostSpeed` mediante `getSeekFoodSpeed()` mientras el impulso está activo. Al salir de `SEEK_FOOD` o consumir comida se retira el impulso sin reiniciar el cooldown; `stopBehavior()` reinicia todos los temporizadores.
- Los parámetros no definidos quedan en `null` y los valores necesarios para inicializar están agrupados en `PROVISIONAL_FISH_VALUES`.
- Los cuatro estadios son larva, juvenil, adulto y viejo; `baseWeightByStage` contempla los cuatro con valores configurados: mojarrita `10/30/90/160`, surubí `15/180/460/1200` y dientudo `12/85/220/660`. `BASE_FOOD_WEIGHT` vale `5`.
- La evasión tiene la prioridad más alta entre los estados de comportamiento.
- Toda transición de `behaviorState` pasa por `FishAIController.setBehaviorState()`; el hook `onBehaviorStateChange` se emite solo cuando el estado cambia y el inspector usa las etiquetas de `behaviorStates.js`.
- `FishAIController.update()` omite entradas cuyo pez no tenga `references.shape`, de modo que un pez eliminado durante el mismo frame no continúa hacia `MovementController.updateEvade()` ni otros comportamientos.
- El inspector conserva un historial acotado a `FISH_INSPECTOR.MAX_HISTORY_LINES` y se oculta al morir, eliminar o deseleccionar el pez; no registra hambre ni subestados.
- La escala individual se genera con dos decimales en `0.70-1.30`, se crea una sola vez por entidad y no se regenera al evolucionar ni depende de la ventana; se usa para parámetros de simulación y peso. El tamaño visual aplica `persistent.scale * getResolutionScale(width, height)` sobre el sprite de tamaño natural, sin tocar HUD ni economía.
- `getResolutionScale(width, height)` toma `1920x1080` como referencia y devuelve `min(width / 1920, height / 1080)`, con mínimo `0.1` y fallback `1` para dimensiones inválidas. `GameScene` lo recalcula en cada `layout()`, lo reaplica a peces, alimento, monedas y al `tileScale` del fondo, y limita cada pez a las dimensiones del mundo.
- La escala por resolución es visual: no modifica `persistent.scale`, velocidades, rangos de visión ni parámetros de IA; las distancias internas siguen expresadas en píxeles del mundo.
- Cada pez usa `getFishTextureKey(species, growthStage)` para elegir el sprite de su etapa; al evolucionar, `onGrowthStageChange` actualiza la textura con `applyFishStageTexture()` y reaplica escala y espejado. `TEXTURES.MOJARRITA` y `TEXTURES.SURUBI` apuntan a los sprites adultos y se reutilizan como iconos del HUD.
- `GrowthSystem` acumula peso efectivo ingerido en `persistent.growthProgress`; el peso corporal se deriva de `baseWeightByStage[growthStage] * scale` y se expone como `stats.effectiveWeight`, mientras que `stats.growthThreshold` expone el requisito persistente `persistent.growthRequirement`, inicializado desde la etapa larva y la escala individual.
- El registro de crecimiento ocurre después del consumo confirmado: `FeedingSystem` usa el peso efectivo del alimento base y `FishAIController` toma el peso de la presa real antes de eliminarla mediante `EntityManager`. Los aportes son 100 % y 50 % respectivamente.
- Una ingesta puede provocar una sola evolución: se cambia la etapa, se reinicia el progreso a cero y se descarta el excedente. Al evolucionar se sortea una sola vez un multiplicador entre `1.05` y `1.30`, se multiplica el requisito anterior del pez y se guarda con `Math.ceil()`. `OLD` no acumula progreso ni genera nuevos requisitos. Las dietas se derivan de la etapa actual, por lo que se aplican de inmediato al evolucionar.
- `FISH_COIN_DROPS` centraliza el valor de moneda por especie/etapa: mojarrita `0.05/0.10/0.25`, surubí y dientudo `0.10/0.25/0.50`; larva devuelve `null`.
- No se duplican valores derivados innecesariamente en el pez: `effectiveWeight` se calcula desde configuración y escala; `growthThreshold` es persistente porque cambia de forma aleatoria por pez. Los pesos de alimento y de todas las etapas ya están configurados; siguen en `null` la regla de instinto a evasión, las zonas de escondite/sombra y la recuperación parcial de hambre.
- `MovementController` administra rumbo, velocidad, colisiones simples, evasión, `SEEK_FOOD`, `APPROACH_PREY`, `CHASE` y `CHARGE`; `FishAIController` prioriza `EVADE`, orquesta transiciones de caza, cooldown de charge y consumo seguro de presas vía `EntityManager`; `HungerSystem` recupera hambre.
- `VisionSystem` no cambia estado/movimiento: solo registra contactos visibles, última posición conocida y `recoveryTimer` independiente por contacto.
- `VisionSystem.forgetFood(foodId, fishes)` elimina contactos de comida por tipo e identificador en todos los peces con visión; `GameScene.removeFood()` lo invoca antes de retirar el alimento de `foods` y destruir su forma, sin alterar selección ni consumo.
- `FishAIController.forgetFish(fishId)` limpia en todos los peces registrados las referencias al pez eliminado; `GameScene.removeFish()` lo invoca después de desregistrarlo del `MovementController`. Para un pez cuya amenaza era el pez eliminado reutiliza `endEvasion()` (si está en `EVADE`) o `clearSurrender()` seguido de `ROAM` (si está en `SURRENDER`), porque ambos son estados protegidos que solo se abandonan mediante su propia bandera de actividad; `CHASE`, `CHARGE` y `APPROACH_PREY` se resuelven solos al validar su objetivo en cada actualización.
- La visión usa un cono de 270° orientado a la cabeza (`transient.orientation`: derecha/izquierda). La representación actual solo soporta orientación horizontal; no se infiere rotación vertical. Alcance `visionRange * scale`.
- Heading y orientación visual están acoplados: `MovementController.syncFish()` deriva `transient.orientation` y el espejado desde `heading.x`. El arte base mira a la izquierda, por lo que orientación `-1` no se espeja y orientación `1` usa `setFlipX(true)`. `setFacingOrientation()` aplica el mismo mapeo de forma explícita. Si el desplazamiento horizontal es nulo se conserva la última orientación; retroceder conserva orientación.
- La clasificación usa una única fuente de dietas en `fishConfig.js` (`FISH_DIETS`, `canConsumeFish`, `canConsumeBaseFood`): presa/amenaza por dieta y etapa, compañero por misma especie. El alimento base se detecta visualmente; `consumable` depende de la dieta/etapa. No usa peso/escala para depredación.
- El movimiento usa valores provisionales por especie para velocidad e intervalo de rumbo, centralizados en `fishConfig.js`.
- La relación de configuración recomendada entre umbrales de caza es `CHARGE < CHASE <= visionRange`, donde `CHARGE` se deriva de `visionRange / 3`. Es una pauta de balance documentada, no una validación obligatoria en código.

## Capas de renderizado

- Fondo: profundidad 0.
- Peces: profundidad 10.
- Alimento: profundidad 20.
- Monedas: profundidad 25.
- Inspector de peces: profundidad 90.
- HUD: profundidad 100.
- Menú de pausa: escena separada por encima de `GameScene`.




