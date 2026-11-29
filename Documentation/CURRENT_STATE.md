# Estado actual

## Implementado

- Proyecto base con Phaser 3.90.0 y Vite 8.3.8.
- Pantalla inicial con Jugar y Salir.
- Pantalla de juego con fondo provisional y un surubí centrado debajo del HUD.
- HUD superior del 20 % de la altura con herramientas, contador y pausa.
- Menú de pausa con Continuar, Guardar y Volver al menú; la simulación se detiene al pausar.
- Selección persistente y exclusiva de alimento, mojarritas y surubí; volver a pulsar la misma herramienta la desactiva.
- Colocación de alimento con clic dentro del área de juego y ciclo de caída, espera de 4 segundos y desaparición.
- Generación de mojarritas y surubíes por clic.
- Selección de peces por clic solo cuando no hay una herramienta activa; con herramienta, el clic vuelve a colocar alimento o peces como antes.
- Inspector inferior derecho con el pez seleccionado como título (`Especie #id`), estado actual destacado e historial de las últimas cinco transiciones de `behaviorState`.
- El inspector muestra la fase de vida alineada a la derecha en la fila del título con el formato `Larva: X/Y g`; las etiquetas se definen en `FISH_STAGE_LABELS`, los valores salen de `persistent.growthProgress` y `stats.growthThreshold`, se actualizan aunque no haya transiciones de estado y en `OLD` se lee `Viejo` sin progreso.
- El texto `Estado actual` del inspector muestra `Hambriento` cuando `transient.isHungry` es `true`, aunque el pez esté buscando presas; si no tiene hambre, usa la etiqueta de `behaviorState`.
- Si el pez seleccionado es consumido, el inspector mantiene su título y muestra `Estado actual: Devorado`; deja de refrescar fase, estado e historial hasta seleccionar otro pez o hacer clic en agua.
- Notificación de cambios de estado centralizada en `FishAIController.setBehaviorState()`; el inspector usa etiquetas legibles en español y no registra hambre ni subestados internos en el historial.
- La selección se limpia al hacer clic en agua vacía, al morir o eliminar el pez y al limpiar la escena; el panel vuelve a ocultarse.
- Movimiento habitual de peces: desplazamiento continuo, rumbo aleatorio por intervalos configurables por especie, variación progresiva de rumbo, fluctuación moderada de velocidad, cambio inmediato hacia el centro al tocar bordes y evitación simple de obstáculos fijos.
- Cadena de caza: `APPROACH_PREY -> CHASE -> CHARGE`; CHARGE activo desde CHASE con distancia `visionRange/3`, conserva presa, usa recuperación visual, consume presa válida una vez vía `EntityManager`, aplica cooldown e integra recuperación de hambre.
- Consumo de presa en el mismo frame: `FishAIController.update()` omite peces sin `references.shape`, de modo que una presa eliminada por CHARGE no continúa hacia `EVADE` ni otros comportamientos.
- Sistema de visión por pez: cono 270° (90° ciego posterior) orientado a la cabeza, alcance efectivo isionRange * scale, clasificación de alimento/presa/amenaza/compañero, última posición conocida y temporizador independiente de recuperación visual.
- Limpieza de referencias de comida: `VisionSystem.forgetFood()` elimina contactos de alimento en todos los peces y `GameScene.removeFood()` lo aplica antes de retirar y destruir la representación visual; eliminar una comida ya removida no produce efectos.
- Estructura común de datos de peces con identificador, especie, etapa, escala e instinto individuales, separando datos persistentes, temporales y referencias.
- Registro de todos los peces en EntityManager, incluido el surubí inicial.
- Configuración independiente para mojarrita, surubí y dientudo, con parámetros no definidos en 
ull y valores provisionales identificados.
- Cuatro estadios de crecimiento representados: larva, juvenil, adulto y viejo; `baseWeightByStage` contempla los cuatro con valores configurados: mojarrita `10/30/90/160`, surubí `15/180/460/1200` y dientudo `12/85/220/660`. `BASE_FOOD_WEIGHT` vale `5`.
- Cálculo centralizado de parámetros derivados desde la configuración y la escala individual.
- Representación de los ocho estados de comportamiento con prioridad máxima para la evasión.
- Mapa de responsabilidades y dependencias de los sistemas de IA; FishAIController, MovementController y VisionSystem implementados para ROAM/percepción.
- Cardumen exclusivo de mojarritas dentro de `ROAM`: reutiliza contactos COMPANION de VisionSystem, cohesión hacia el centro de compañeros visibles y separación suave como rumbo deseado. La distancia preferida es el 50 % de la suma de radios más `separationMargin` y una respiración determinista por par; no hay corrección posicional rígida, por lo que se permite superposición temporal. `EVADE` conserva su prioridad y el cardumen puede reanudarse al finalizar.
- Parámetros provisionales del cardumen centralizados en `PROVISIONAL_FISH_VALUES.SCHOOL`: `cohesionDistance` 110, `separationMargin` 6, `preferredDistanceFactor` 0.5, `cohesionWeight` 1, `separationWeight` 2.2, `inertiaWeight` 0.6 y `joinDuration` 900 ms; pendientes de ajuste visual.
- Estado `COMFORT` implementado: ciclos individuales alternan actividad y reposo con duraciones aleatorias independientes; el reposo usa `MovementController.updateComfort()` con oscilación acotada alrededor de un ancla, sin `ROAM` y sin deriva acumulada. Hambre, presas y `EVADE` pueden interrumpirlo; el alimento se ignora mientras no haya hambre.
- Preferencias de confort sin destinos fijos ni requisitos absolutos: la cercanía de compañeras favorece el descanso de la mojarrita, pero una mojarrita sola también descansa; el surubí no depende de sombras implementadas y el dientudo usa profundidad ratios solo como orientación. Si una preferencia no puede evaluarse, se permite descansar en la ubicación actual. Escondites y sombras quedan en `null` preparados para integración futura.
- Durante el reposo, `MovementController.updateComfort()` oscila solo la posición alrededor de un ancla, sin modificar la rotación visual, `transient.orientation`, `heading` ni `targetHeading`. Al salir de `COMFORT`, la rotación se reinicia a cero.
- Parámetros provisionales de confort centralizados en `PROVISIONAL_FISH_VALUES.COMFORT`: activity/rest 6000/3500 ms (mojarrita), 8000/4500 ms (surubí), 7000/4000 ms (dientudo); variación 0.7-1.3, oscilación posicional 2.5 px / 1800 ms, paciencia de preferencia 0.4 y profundidad 0.6. Derivados en `stats.comfort` con escala individual aplicada a la amplitud posicional.
- Estado `SURRENDER` implementado: un pez que permanece en `EVADE` durante su resistencia y mantiene visible un contacto `THREAT` entra en rendición sin medir distancia recorrida ni aplicar probabilidades. Se limpia la evasión activa sin transición intermedia a `ROAM`, se ignora al mismo depredador mientras dure la rendición y una amenaza distinta puede interrumpir con `EVADE`.
- La rendición usa `transient.surrender` con actividad, temporizador, duración, amenaza asociada y ancla; su temporizador avanza aunque la amenaza deje de verse. Al finalizar vuelve a `EVADE` si hay una amenaza visible y a `ROAM` si no la hay, sin consumir al pez automáticamente.
- `MovementController.updateSurrender()` mantiene al pez prácticamente inmóvil con oscilaciones acotadas de posición, sin rotación oscilante ni deriva acumulada, sin modificar `heading`, `targetHeading` ni `transient.orientation`, y respetando los límites del acuario. Al salir se reinician rotación y ancla.
- Parámetros provisionales de `PROVISIONAL_FISH_VALUES.SURRENDER`: resistencia en `EVADE` 1600 ms (mojarrita), 1900 ms (dientudo) y 2200 ms (surubí); duración 3000/3500/4000 ms; oscilación posicional 1.5 px / 2200 ms. Los tiempos son independientes de la escala y la amplitud posicional se deriva con la escala individual.
- Boost de evasión corregido: duración fija 600 ms y cooldown fijo 3000 ms, sin aplicación de escala individual. El cooldown comienza al activarse el Boost, continúa descontándose durante la evasión con o sin Boost y se conserva al finalizar `EVADE` o al entrar en `SURRENDER`. El Boost se activa al iniciar `EVADE` solo si el cooldown terminó, puede reactivarse si la evasión continúa después del cooldown y al vencer la duración se retira el impulso adicional sin alterar el movimiento normal de evasión.
- Escala individual aplicada al tamaño visual de los peces. La escala de peces y alimento base se genera una sola vez con dos decimales en `0.70-1.30` y permanece constante durante la evolución.
- Crecimiento implementado con `GrowthSystem`: `persistent.growthProgress` acumula el peso efectivo ingerido, no el peso corporal. El alimento base aporta el 100 % y las presas el 50 % de su peso efectivo; una ingesta puede provocar una sola evolución, sin conservar excedentes. Con los valores configurados, el alimento base aporta `5 * scale` y los requisitos larvales son `10/15/12 * scale` según especie.
- Peso corporal derivado del peso base de la etapa y la escala individual (`stats.effectiveWeight`). `stats.growthThreshold` expone `persistent.growthRequirement`, inicializado desde la etapa larva y la escala individual, sin volver a sortearse al consultar estadísticas. Al evolucionar se aplica de inmediato la dieta de la nueva etapa; `OLD` es definitivo y deja de acumular progreso.
- Al evolucionar se sortea una sola vez un multiplicador entre `1.05` y `1.30`, se multiplica el requisito anterior del pez y se persiste con `Math.ceil()`. El nuevo requisito no se recalcula desde el peso base de la nueva etapa.
- `createFoodData()` genera los datos del alimento base con su escala individual y expone su peso efectivo. `FeedingSystem` y `FishAIController` registran el aporte solo después de consumir o eliminar la entidad correctamente.
- Billetera inicial de 100 monedas con costos fijos: alimento 2, mojarrita 5 y surubí 20.
- Contador de monedas actualizado en el HUD después de cada compra.
- Saldo nunca negativo: una compra sin fondos no se ejecuta.
- Servicio de guardado preparado con handler configurable.

## Verificación

- 
pm run build ejecutado correctamente.
- Verificación por script Node: detección de presa/alimento en cono frontal, pérdida de contacto conserva última posición y 
ecoveryTimer, contacto expira al vencer temporizador.
- Verificación por cálculo: velocidad habitual derivada inversamente proporcional a la escala (mojarrita scale 1.3 -> 47.69, scale 0.7 -> 88.57).
- Verificación por simulación de movimiento real con varios pasos (180-220): cardumen de mojarritas iguales, superpuestas, agrupadas, con escalas 0.7/1.3 y cerca de los límites. Distancia mínima al estabilizar: 80.06 px (aproximación), 8.00 px (superpuestas), 23.79 px (grupo de cinco), 42.09 px (escalas) y 47.49 px (límites), con superposición permitida como preferencia suave. Desplazamiento máximo por paso: 0.99-1.63 px, sin saltos de corrección posicional; cero salidas del acuario en todos los pasos. El grupo se desplaza 128.39 px manteniendo el agrupamiento. EVADE prevalece y el cardumen puede reanudarse al finalizar.
- Verificación de distancia preferida del cardumen por script Node: 22/22 comprobaciones; sin saltos de corrección rígida, sin salidas del acuario, sin distancias colapsadas al estabilizar y con `EVADE/ROAM` conservados.
- Verificación COMFORT por script Node: 10/10 comprobaciones; mojarrita sola y acompañada descansan, surubí descansa sin sombras, dientudo descansa fuera de zona preferida, la preferencia acelera el reposo cuando hay información, posición acotada (paso máximo 0.15 px y desviación máxima 2.79 px), rotación sin oscilación, hambre y EVADE interrumpen, caza y cardumen se conservan.
- Regresiones ejecutadas tras la corrección de COMFORT: cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación SURRENDER por script Node: 16/16 comprobaciones; tiempos por especie, independencia de escala, activación tras resistencia con amenaza visible, no activación sin amenaza, duración fija aunque la amenaza desaparezca, retorno a `EVADE`/`ROAM`, misma amenaza ignorada durante rendición, amenaza distinta que interrumpe, oscilación posicional acotada sin deriva, rotación fija en cero y reiniciada al salir, captura compatible por contacto físico y rechazo de depredador incompatible.
- Regresiones ejecutadas tras SURRENDER: COMFORT 10/10, cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de crecimiento por script Node: 19/19 comprobaciones; escala de dos decimales en peces y alimento, escala constante al evolucionar, pesos efectivos por especie/etapa, aportes del 100 % y 50 %, progreso sin alterar el peso corporal, umbral por escala, evolución al alcanzar el umbral con reinicio y descarte de excedente, dieta aplicada por la nueva etapa, `OLD` sin progreso, consumo fallido sin registro, captura única de presa y configuración `null` sin errores.
- Regresiones ejecutadas tras crecimiento: datos de peces y etapas correctos, SURRENDER 16/16 con detección/evasión, COMFORT 10/10, cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de requisitos aleatorios por script Node: 13/13 comprobaciones; inicialización por etapa/escala, requisito por pez, un único sorteo en `1.05-1.30`, cálculo sobre el requisito anterior, redondeo hacia arriba, incremento monótono, evoluciones consecutivas sin incrementos duplicados, estadísticas sin reroll, independencia de `effectiveWeight`, `OLD` sin requisitos nuevos y configuración `null`/inválida segura.
- Regresiones ejecutadas tras requisitos aleatorios: crecimiento 19/19, consumo 16/16, muerte 23/23, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de limpieza de comida por script Node: 7/7 comprobaciones; `forgetFood()` elimina contactos visibles y recordados por tipo/id en todos los peces, conserva otros contactos, evita que una comida eliminada vuelva como objetivo y tolera ids inexistentes. `removeFood()` limpia visión, retira del array, destruye el sprite y devuelve `false` sin efectos si ya fue eliminada.
- Regresiones ejecutadas tras limpieza de comida: ciclo de vida 9/9, consumo 16/16, muerte 23/23, crecimiento 19/19, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de Boost de evasión por script Node: 12/12 comprobaciones; duración y cooldown sin escala, activación con cooldown disponible, velocidad de Boost, retiro del impulso a los 600 ms, evasión normal durante cooldown, no reactivación antes de 3 s y reactivación al terminar el cooldown si la evasión continúa.
- Regresiones ejecutadas tras la corrección de Boost: ciclo de vida 9/9, limpieza de comida 7/7, consumo 16/16, muerte 23/23, crecimiento 19/19, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, cardumen con distancia preferida suave, sin saltos posicionales ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación del inspector por script Node: 67/67 comprobaciones; etiquetas de los ocho estados, títulos `Especie #id`, fases de vida `Larva`/`Juvenil`/`Adulto`/`Viejo` con progreso de un decimal salvo en `Viejo`, texto `Hambriento` según `isHungry`, texto `Devorado`, motivos de remoción, emisión única por transición real, sin escrituras directas de `behaviorState`, panel acotado a cinco líneas y conexión de selección/herramientas/ciclo de vida en `GameScene`.
- Regresiones ejecutadas tras el inspector: inspector 67/67, cardumen 23/23, distancia preferida 22/22, COMFORT 10/10, SURRENDER 16/16, captura/CHARGE 16/16, CHASE 22/22, hambre/supervivencia 11/11, muerte 23/23, Boost 12/12, consumo 16/16, crecimiento 19/19, requisitos 13/13, ciclo de vida 9/9, limpieza de comida 7/7 y `npm run build` correcto.
- Verificación de pesos configurados por script Node: crecimiento 19/19 y requisitos 13/13; pesos por especie/etapa, alimento base, aportes del 100 % y 50 %, umbrales por escala, evolución con varias comidas y `OLD` como presa con peso válido.
- Regresiones ejecutadas tras pesos configurados: crecimiento 19/19, requisitos 13/13, consumo 16/16, muerte 23/23, captura/CHARGE 16/16, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, distancia preferida 22/22, Boost 12/12, rotación en reposo/rendición 14/14, hambre/supervivencia 11/11, limpieza de comida 7/7, ciclo de vida 9/9, inspector 67/67, datos de peces y etapas correctos y `npm run build` correcto.
- Regresiones ejecutadas tras fase de vida del inspector: inspector 67/67, crecimiento 19/19, requisitos 13/13, consumo 16/16, muerte 23/23, captura/CHARGE 16/16, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, distancia preferida 22/22, Boost 12/12, rotación 14/14, hambre/supervivencia 11/11, CHASE 22/22, etapas 18.1 11/11, etapas 19.2 22/22, etapas 19.5 7/7, limpieza de comida 7/7, ciclo de vida 9/9, datos de peces y etapas correctos y `npm run build` correcto.
- Regresiones ejecutadas tras hambre visible en el inspector: inspector 67/67, crecimiento 19/19, requisitos 13/13, consumo 16/16, muerte 23/23, captura/CHARGE 16/16, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, distancia preferida 22/22, Boost 12/12, rotación 14/14, hambre/supervivencia 11/11, CHASE 22/22, etapas 18.1 11/11, etapas 19.2 22/22, etapas 19.5 7/7, limpieza de comida 7/7, ciclo de vida 9/9, datos de peces y etapas correctos y `npm run build` correcto.
- Verificación de presa devorada por script Node: 7/7 comprobaciones; surubí juvenil consume mojarrita larva en `CHARGE` durante `FishAIController.update()` sin `TypeError`, presa removida y desregistrada, sin `updateEvade()` sobre la entrada obsoleta, inspector notificado, selección limpia sin modo de remoción normal y crecimiento registrado.
- Regresiones ejecutadas tras presa devorada: presa devorada 7/7, inspector 67/67, crecimiento 19/19, requisitos 13/13, consumo 16/16, muerte 23/23, captura/CHARGE 16/16, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, distancia preferida 22/22, Boost 12/12, rotación 14/14, hambre/supervivencia 11/11, CHASE 22/22, etapas 18.1 11/11, etapas 19.2 22/22, etapas 19.5 7/7, limpieza de comida 7/7, ciclo de vida 9/9, datos de peces y etapas correctos y `npm run build` correcto.

## Pendiente

- Sustituir texturas provisionales por arte definitivo.
- Implementar guardado real cuando exista el formato de partida.
- Definir los valores definitivos de los parámetros de peces que hoy son provisionales o 
ull.
- Definir la regla de instinto a evasión, conectar escondites/sombras reales y decidir la recuperación parcial de hambre; esos parámetros siguen en `null`. Los pesos de alimento y de todas las etapas ya están configurados y pendientes de ajuste visual/balance.
- Ajustar el balance del crecimiento y los parámetros provisionales de hambre/chase/charge/evasión tras pruebas de percepción.
- Ajustar visualmente los parámetros provisionales de SURRENDER.
- Definir valores definitivos de confort y conectar escondites/sombras reales cuando existan; la interrupción por hambre depende de configurar `HungerSystem`, hoy pendiente.
- Ajustar visualmente los parámetros provisionales de confort.
- Incorporar obstáculos/decoraciones reales con hitboxes en el área de juego.
- Ajustar valores provisionales de movimiento/visión tras pruebas visuales.
- Ajustar visualmente los parámetros provisionales del cardumen.





