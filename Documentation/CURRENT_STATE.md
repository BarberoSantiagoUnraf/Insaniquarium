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
- Estructura común de datos de peces con identificador, especie, etapa, escala e instinto individuales, separando datos persistentes, temporales y referencias.
- Registro de todos los peces en EntityManager, incluido el surubí inicial.
- Configuración independiente para mojarrita, surubí y dientudo, con parámetros no definidos en 
ull y valores provisionales identificados.
- Cuatro estadios de crecimiento representados: larva, juvenil, adulto y viejo; los pesos base de los tres últimos permanecen provisionales y no hay lógica de crecimiento.
- Cálculo centralizado de parámetros derivados desde la configuración y la escala individual.
- Representación de los ocho estados de comportamiento con prioridad máxima para la evasión.
- Mapa de responsabilidades y dependencias de los sistemas de IA; FishAIController, MovementController y VisionSystem implementados para ROAM/percepción.
- Cardumen exclusivo de mojarritas dentro de `ROAM`: reutiliza contactos COMPANION de VisionSystem, cohesión hacia el centro de compañeros visibles, separación por radios efectivos con resolución inmediata de penetración al cierre de la actualización, respiración determinista por par e incorporación gradual. La corrección se limita a los límites del acuario; `EVADE` conserva su prioridad y el cardumen puede reanudarse al finalizar.
- Parámetros provisionales del cardumen centralizados en `PROVISIONAL_FISH_VALUES.SCHOOL`: `cohesionDistance` 110, `separationMargin` 6, `cohesionWeight` 1, `separationWeight` 2.2, `inertiaWeight` 0.6 y `joinDuration` 900 ms; pendientes de ajuste visual.
- Escala individual aplicada al tamaño visual de los peces.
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
- Verificación por simulación de movimiento real con varios pasos (180-220): separación de mojarritas iguales, superpuestas, agrupadas, con escalas 0.7/1.3 y cerca de los límites. Distancia mínima menos suma de radios en cada actualización: 8.44 px (aproximación), 91.00 px (superpuestas), 6.00 px (grupo de cinco), 6.01 px (escalas) y 6.06 px (límites); cero superposiciones y cero salidas del acuario en todos los pasos. Desplazamiento máximo por paso sin superposición previa: 0.99-2.10 px; el grupo se desplaza 56.50 px manteniendo la separación. EVADE prevalece y el cardumen se reanuda al finalizar.

## Pendiente

- Sustituir texturas provisionales por arte definitivo.
- Implementar guardado real cuando exista el formato de partida.
- Definir los valores definitivos de los parámetros de peces que hoy son provisionales o 
ull.
- Implementar confort, rendición, crecimiento y balance usando la percepción; ajustar parámetros provisionales de hambre/chase/charge/evasión.
- Incorporar obstáculos/decoraciones reales con hitboxes en el área de juego.
- Ajustar valores provisionales de movimiento/visión tras pruebas visuales.
- Ajustar visualmente los parámetros provisionales del cardumen.





