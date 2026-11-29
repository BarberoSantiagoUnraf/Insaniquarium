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
- Movimiento habitual de peces: desplazamiento continuo, rumbo aleatorio por intervalos configurables por especie, variación progresiva de rumbo, fluctuación moderada de velocidad, cambio inmediato hacia el centro al tocar bordes y evitación simple de obstáculos fijos.
- Cadena de caza: `APPROACH_PREY -> CHASE -> CHARGE`; CHARGE activo desde CHASE con distancia `visionRange/3`, conserva presa, usa recuperación visual, consume presa válida una vez vía `EntityManager`, aplica cooldown e integra recuperación de hambre.
- Sistema de visión por pez: cono 270° (90° ciego posterior) orientado a la cabeza, alcance efectivo isionRange * scale, clasificación de alimento/presa/amenaza/compañero, última posición conocida y temporizador independiente de recuperación visual.
- Limpieza de referencias de comida: `VisionSystem.forgetFood()` elimina contactos de alimento en todos los peces y `GameScene.removeFood()` lo aplica antes de retirar y destruir la representación visual; eliminar una comida ya removida no produce efectos.
- Estructura común de datos de peces con identificador, especie, etapa, escala e instinto individuales, separando datos persistentes, temporales y referencias.
- Registro de todos los peces en EntityManager, incluido el surubí inicial.
- Configuración independiente para mojarrita, surubí y dientudo, con parámetros no definidos en 
ull y valores provisionales identificados.
- Cuatro estadios de crecimiento representados: larva, juvenil, adulto y viejo; los pesos base de larva son provisionales y los de los otros tres estadios permanecen en `null` pendientes de definición.
- Cálculo centralizado de parámetros derivados desde la configuración y la escala individual.
- Representación de los ocho estados de comportamiento con prioridad máxima para la evasión.
- Mapa de responsabilidades y dependencias de los sistemas de IA; FishAIController, MovementController y VisionSystem implementados para ROAM/percepción.
- Cardumen exclusivo de mojarritas dentro de `ROAM`: reutiliza contactos COMPANION de VisionSystem, cohesión hacia el centro de compañeros visibles, separación por radios efectivos con resolución inmediata de penetración al cierre de la actualización, respiración determinista por par e incorporación gradual. La corrección se limita a los límites del acuario; `EVADE` conserva su prioridad y el cardumen puede reanudarse al finalizar.
- Parámetros provisionales del cardumen centralizados en `PROVISIONAL_FISH_VALUES.SCHOOL`: `cohesionDistance` 110, `separationMargin` 6, `cohesionWeight` 1, `separationWeight` 2.2, `inertiaWeight` 0.6 y `joinDuration` 900 ms; pendientes de ajuste visual.
- Estado `COMFORT` implementado: ciclos individuales alternan actividad y reposo con duraciones aleatorias independientes; el reposo usa `MovementController.updateComfort()` con oscilación acotada alrededor de un ancla, sin `ROAM` y sin deriva acumulada. Hambre, presas y `EVADE` pueden interrumpirlo; el alimento se ignora mientras no haya hambre.
- Preferencias de confort sin destinos fijos ni requisitos absolutos: la cercanía de compañeras favorece el descanso de la mojarrita, pero una mojarrita sola también descansa; el surubí no depende de sombras implementadas y el dientudo usa profundidad ratios solo como orientación. Si una preferencia no puede evaluarse, se permite descansar en la ubicación actual. Escondites y sombras quedan en `null` preparados para integración futura.
- Durante el reposo, `MovementController.updateComfort()` oscila la posición alrededor de un ancla y la rotación visual de la forma con un movimiento sinusoidal acotado, sin modificar `transient.orientation`, `heading` ni `targetHeading`. Al salir de `COMFORT`, la rotación vuelve a cero.
- Parámetros provisionales de confort centralizados en `PROVISIONAL_FISH_VALUES.COMFORT`: activity/rest 6000/3500 ms (mojarrita), 8000/4500 ms (surubí), 7000/4000 ms (dientudo); variación 0.7-1.3, oscilación posicional 2.5 px / 1800 ms, oscilación de orientación 0.08 rad / 2400 ms, paciencia de preferencia 0.4 y profundidad 0.6. Derivados en `stats.comfort` con escala individual aplicada a la amplitud posicional.
- Estado `SURRENDER` implementado: un pez que permanece en `EVADE` durante su resistencia y mantiene visible un contacto `THREAT` entra en rendición sin medir distancia recorrida ni aplicar probabilidades. Se limpia la evasión activa sin transición intermedia a `ROAM`, se ignora al mismo depredador mientras dure la rendición y una amenaza distinta puede interrumpir con `EVADE`.
- La rendición usa `transient.surrender` con actividad, temporizador, duración, amenaza asociada y ancla; su temporizador avanza aunque la amenaza deje de verse. Al finalizar vuelve a `EVADE` si hay una amenaza visible y a `ROAM` si no la hay, sin consumir al pez automáticamente.
- `MovementController.updateSurrender()` mantiene al pez prácticamente inmóvil con oscilaciones acotadas de posición y rotación visual, sin deriva acumulada, sin modificar `heading`, `targetHeading` ni `transient.orientation`, y respetando los límites del acuario. Al salir se reinician rotación y ancla.
- Parámetros provisionales de `PROVISIONAL_FISH_VALUES.SURRENDER`: resistencia en `EVADE` 1600 ms (mojarrita), 1900 ms (dientudo) y 2200 ms (surubí); duración 3000/3500/4000 ms; oscilación posicional 1.5 px / 2200 ms y oscilación visual 0.05 rad / 2800 ms. Los tiempos son independientes de la escala y la amplitud posicional se deriva con la escala individual.
- Boost de evasión corregido: duración fija 600 ms y cooldown fijo 3000 ms, sin aplicación de escala individual. El cooldown comienza al activarse el Boost, continúa descontándose durante la evasión con o sin Boost y se conserva al finalizar `EVADE` o al entrar en `SURRENDER`. El Boost se activa al iniciar `EVADE` solo si el cooldown terminó, puede reactivarse si la evasión continúa después del cooldown y al vencer la duración se retira el impulso adicional sin alterar el movimiento normal de evasión.
- Escala individual aplicada al tamaño visual de los peces. La escala de peces y alimento base se genera una sola vez con dos decimales en `0.70-1.30` y permanece constante durante la evolución.
- Crecimiento implementado con `GrowthSystem`: `persistent.growthProgress` acumula el peso efectivo ingerido, no el peso corporal. El alimento base aporta el 100 % y las presas el 50 % de su peso efectivo; una ingesta puede provocar una sola evolución, sin conservar excedentes.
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
- Verificación por simulación de movimiento real con varios pasos (180-220): separación de mojarritas iguales, superpuestas, agrupadas, con escalas 0.7/1.3 y cerca de los límites. Distancia mínima menos suma de radios en cada actualización: 8.44 px (aproximación), 91.00 px (superpuestas), 6.00 px (grupo de cinco), 6.01 px (escalas) y 6.07 px (límites); cero superposiciones y cero salidas del acuario en todos los pasos. Desplazamiento máximo por paso sin superposición previa: 0.99-2.10 px; el grupo se desplaza 56.21 px manteniendo la separación. EVADE prevalece y el cardumen se reanuda al finalizar.
- Verificación COMFORT por script Node: 10/10 comprobaciones; mojarrita sola y acompañada descansan, surubí descansa sin sombras, dientudo descansa fuera de zona preferida, la preferencia acelera el reposo cuando hay información, posición acotada (paso máximo 0.15 px y desviación máxima 2.79 px), orientación oscila sin deriva, hambre y EVADE interrumpen, caza y cardumen se conservan.
- Regresiones ejecutadas tras la corrección de COMFORT: cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación SURRENDER por script Node: 16/16 comprobaciones; tiempos por especie, independencia de escala, activación tras resistencia con amenaza visible, no activación sin amenaza, duración fija aunque la amenaza desaparezca, retorno a `EVADE`/`ROAM`, misma amenaza ignorada durante rendición, amenaza distinta que interrumpe, oscilaciones acotadas sin deriva, rotación reiniciada, captura compatible por contacto físico y rechazo de depredador incompatible.
- Regresiones ejecutadas tras SURRENDER: COMFORT 10/10, cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de crecimiento por script Node: 18/18 comprobaciones; escala de dos decimales en peces y alimento, escala constante al evolucionar, pesos efectivos por especie/etapa, aportes del 100 % y 50 %, progreso sin alterar el peso corporal, umbral por escala, evolución inmediata con reinicio y descarte de excedente, dieta aplicada por la nueva etapa, `OLD` sin progreso, consumo fallido sin registro, captura única de presa y configuración `null` sin errores.
- Regresiones ejecutadas tras crecimiento: datos de peces y etapas correctos, SURRENDER 16/16 con detección/evasión, COMFORT 10/10, cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de requisitos aleatorios por script Node: 13/13 comprobaciones; inicialización por etapa/escala, requisito por pez, un único sorteo en `1.05-1.30`, cálculo sobre el requisito anterior, redondeo hacia arriba, incremento monótono, evoluciones consecutivas sin incrementos duplicados, estadísticas sin reroll, independencia de `effectiveWeight`, `OLD` sin requisitos nuevos y configuración `null`/inválida segura.
- Regresiones ejecutadas tras requisitos aleatorios: crecimiento 18/18, consumo 16/16, muerte 23/23, SURRENDER 16/16, COMFORT 10/10, cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de limpieza de comida por script Node: 7/7 comprobaciones; `forgetFood()` elimina contactos visibles y recordados por tipo/id en todos los peces, conserva otros contactos, evita que una comida eliminada vuelva como objetivo y tolera ids inexistentes. `removeFood()` limpia visión, retira del array, destruye el sprite y devuelve `false` sin efectos si ya fue eliminada.
- Regresiones ejecutadas tras limpieza de comida: ciclo de vida 9/9, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.
- Verificación de Boost de evasión por script Node: 12/12 comprobaciones; duración y cooldown sin escala, activación con cooldown disponible, velocidad de Boost, retiro del impulso a los 600 ms, evasión normal durante cooldown, no reactivación antes de 3 s y reactivación al terminar el cooldown si la evasión continúa.
- Regresiones ejecutadas tras la corrección de Boost: ciclo de vida 9/9, limpieza de comida 7/7, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación del cardumen sin superposiciones ni salidas del acuario, captura/CHARGE 16/16 y `npm run build` correcto.

## Pendiente

- Sustituir texturas provisionales por arte definitivo.
- Implementar guardado real cuando exista el formato de partida.
- Definir los valores definitivos de los parámetros de peces que hoy son provisionales o 
ull.
- Definir los pesos base definitivos por especie y etapa y el peso base del alimento; hoy solo larva usa el valor provisional `1` y el resto permanece en `null`. El requisito persistente permite seguir evolucionando, pero el peso corporal de esas etapas sigue sin definirse.
- Ajustar el balance del crecimiento y los parámetros provisionales de hambre/chase/charge/evasión tras pruebas de percepción.
- Ajustar visualmente los parámetros provisionales de SURRENDER.
- Definir valores definitivos de confort y conectar escondites/sombras reales cuando existan; la interrupción por hambre depende de configurar `HungerSystem`, hoy pendiente.
- Ajustar visualmente los parámetros provisionales de confort.
- Incorporar obstáculos/decoraciones reales con hitboxes en el área de juego.
- Ajustar valores provisionales de movimiento/visión tras pruebas visuales.
- Ajustar visualmente los parámetros provisionales del cardumen.





