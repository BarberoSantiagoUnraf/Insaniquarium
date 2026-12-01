# Project Development Rules
## Before working
- Read CURRENT_STATE.md.
- Consult ARCHITECTURE.md when changing systems.
- Consult PROJECT.md when necessary.
## During development
- Understand existing code before modifying it.
- Avoid unnecessary dependencies.
- Keep systems modular.
- Do not duplicate existing functionality.
## After completing a task
- Update CURRENT_STATE.md.
- Update TASKS.md.
- Record important changes in CHANGELOG.md.
- Verify that the implementation works.
## Context management
- Never assume previous conversation history
  is available.
- Treat project documentation as the source
  of truth.
- [x] Corregir la formula de velocidad de Boost para que sea inversamente proporcional a la escala.
- [x] Incorporar los cuatro estadios de crecimiento definidos, incluyendo Viejo, sin implementar todavia el crecimiento.
- [x] Revisar que las configuraciones de peso base contemplen los cuatro estadios, aunque sus valores permanezcan provisionales.
# Instruccion 02 - Movimiento habitual de los peces
## Objetivo
Implementar el movimiento habitual de los peces dentro de la pileta. Los peces deben desplazarse continuamente con un comportamiento natural, evitando movimientos excesivamente mecanicos.
Esta instruccion contempla exclusivamente el movimiento habitual. No implementar todavia alimentacion, hambre, persecucion, evasion ni otros comportamientos de IA.
## 1. Inspeccion previa
Antes de modificar el codigo:
- Inspeccionar la estructura actual del proyecto.
- Revisar los datos y configuraciones de peces implementados en la Instruccion 01.
- Reutilizar las estructuras existentes siempre que sea posible.
- Mantener Phaser y la arquitectura actual.
- Evitar reestructuraciones innecesarias.
## 2. Movimiento habitual
Todos los peces deben desplazarse continuamente mientras estan en movimiento habitual.
El comportamiento debe seguir estas reglas:
- Cada pez mantiene un rumbo durante un intervalo de tiempo fijo.
- Al finalizar ese intervalo, selecciona un nuevo rumbo completamente aleatorio.
- El cambio de rumbo debe tener pequeñas variaciones progresivas para evitar movimientos artificiales.
- No implementar sistemas complejos de rotacion gradual del sprite.
- El movimiento debe continuar hasta que otro comportamiento tenga prioridad.
El intervalo de cambio de rumbo debe ser configurable individualmente por especie.
## 3. Velocidad
Cada especie tendra una velocidad habitual base configurable.
- La velocidad debe fluctuar ligeramente durante el desplazamiento.
- Las fluctuaciones deben ser aleatorias y moderadas.
- La velocidad no debe cambiar bruscamente.
- La escala individual del pez debe afectar su velocidad segun las reglas de parametros derivados ya establecidas.
- Las fluctuaciones no deben modificar permanentemente la velocidad base ni los datos persistentes del pez.
No establecer valores definitivos arbitrarios sin necesidad. Si se necesitan valores iniciales para probar el sistema, identificarlos como provisionales y centralizarlos en la configuracion correspondiente.
## 4. Limites de la pileta
Cuando un pez alcanza un borde de la zona de juego:
- Debe cambiar inmediatamente su rumbo hacia el centro de la pileta.
- No debe continuar desplazandose fuera del area jugable.
- El nuevo rumbo debe evitar que el pez permanezca atrapado contra los bordes.
El comportamiento debe considerar el tamaño efectivo del pez para evitar que parte de su representacion atraviese los limites.
## 5. Obstaculos fijos
El movimiento habitual debe contemplar obstaculos fijos dentro de la pileta.
Cuando un pez detecta que su trayectoria lo llevaria contra un obstaculo:
- Cambia inmediatamente de rumbo.
- Selecciona aleatoriamente una direccion que permita evitarlo.
- No intenta rodear el obstaculo.
- No intenta recuperar su rumbo anterior.
Evitar implementar navegacion compleja, busqueda de caminos o sistemas de evacion innecesariamente sofisticados.
La deteccion debe ser suficientemente anticipada para evitar que el pez atraviese el obstaculo antes de cambiar de direccion.
## 6. Separacion de responsabilidades
Mantener separadas las responsabilidades:
- Fish AI Controller: determina que comportamiento debe ejecutar el pez.
- Movement Controller: ejecuta el desplazamiento y administra el rumbo y la velocidad.
- Configuracion de especie: proporciona los parametros de movimiento correspondientes.
No introducir dependencias innecesarias entre el movimiento y otros sistemas.
El movimiento habitual debe poder interrumpirse posteriormente cuando la IA necesite ejecutar otro comportamiento.
## 7. Restricciones
No implementar:
- Busqueda de alimento.
- Hambre o supervivencia.
- Persecucion de presas.
- Embestidas o Boost.
- Evasion de depredadores.
- Cardumen o cohesion entre peces.
- Crecimiento o cambios de etapa.
- Nuevos sistemas de persistencia.
- Object Pooling.
- Navegacion avanzada o pathfinding.
No modificar innecesariamente el HUD, la economia ni los sistemas existentes.
## 8. Criterios de aceptacion
La implementacion se considera terminada cuando:
1. Los peces pueden desplazarse continuamente.
2. Mantienen su rumbo durante intervalos fijos configurables por especie.
3. Seleccionan nuevos rumbos aleatorios.
4. El movimiento presenta pequeiñas variaciones progresivas.
5. La velocidad fluctua ligeramente sin cambios bruscos.
6. La escala individual afecta correctamente los parimetros correspondientes.
7. Los peces cambian de rumbo hacia el centro al alcanzar los bordes.
8. Los peces detectan obsticulos fijos y cambian de rumbo para evitarlos.
9. No atraviesan los limites ni los obsticulos.
10. Los tres tipos de peces pueden utilizar el mismo sistema con configuraciones diferentes.
11. Los sistemas existentes siguen funcionando correctamente.
## 9. Informe final
Al terminar, informar:
- Archivos creados y modificados.
- Responsabilidad de cada componente.
- Decisiones ticnicas tomadas.
- Parimetros configurables y valores provisionales.
- Pruebas realizadas y resultados.
- Problemas encontrados y decisiones pendientes.
No comenzar automiticamente la siguiente instruccion. Esperar la revision y aprobacion del usuario.
# Instruccion 03 - Sistema de vision de los peces
Objetivo
Implementar el sistema de percepcion visual de los peces. Debe permitir detectar entidades cercanas dentro del campo visual y conservar informacion sobre su ultima posicion conocida.
Esta instruccion implementa exclusivamente la percepcion. No debe implementar todavia evasion, alimentacion, persecucion ni decisiones de comportamiento.
1. Campo visual
Cada pez tiene un unico rango de vision, definido por especie.
El campo visual es un cono de aproximadamente 270,i%, con un punto ciego posterior de aproximadamente 90,i%.
La vision sigue la orientacion de la cabeza del pez, no su direccion de desplazamiento.
Retroceder no modifica la orientacion visual.
El alcance efectivo se calcula aplicando la escala individual del pez al rango base de su especie.
No utilizar distancias diferentes para detectar alimento, presas, amenazas o compai%eros.
2. Entidades detectables
El sistema debe poder identificar y clasificar las entidades detectadas como:
Alimento.
Presa.
Amenaza o depredador.
Compai%ero de especie.
La clasificacion debe proporcionar informacion a los sistemas de comportamiento, pero no decidir qui debe hacer el pez.
La reaccion ante cada categoria dependeri posteriormente de la IA, el hambre, el instinto y las reglas de comportamiento.
3. Pirdida de contacto visual
Cuando una entidad detectada sale del campo visual o supera el alcance:
Conservar su ultima posicion conocida.
Permitir que los sistemas de comportamiento consulten esa posicion.
Iniciar un temporizador de recuperacion visual.
Mientras el temporizador siga activo, el pez puede intentar recuperar el contacto visual cuando se implementen los comportamientos correspondientes.
Al vencer el temporizador, dejar de considerar vilida la ultima posicion conocida.
La recuperacion visual y la duracion mixima de persecucion deben utilizar temporizadores independientes. Recuperar contacto visual no debe reiniciar el temporizador miximo de persecucion.
4. Configuracion y arquitectura
Reutilizar FISH_CONFIG y el sistema de parimetros derivados existente.
Incorporar el rango base de vision por especie sin inventar valores definitivos.
Aplicar la escala individual mediante las formulas centralizadas.
Mantener separadas las responsabilidades del sistema de vision y del controlador de IA.
Evitar duplicar cilculos o almacenar parimetros derivados innecesariamente.
Reutilizar los datos y referencias de entidades existentes.
5. Limites de esta instruccion
NO implementar:
Evasion.
Alimentacion ni consumo de alimento.
Persecucion de presas.
Embestidas o Boost.
Cambios de estado por deteccion.
Movimiento adicional.
Cardumen.
Crecimiento.
Persistencia o guardado nuevo.
HUD o economia.
No inventar duraciones ni valores de alcance que todavia no estin definidos. Mantener los valores pendientes como configurables o provisionales.
6. Criterios de aceptacion
Todos los peces utilizan el mismo sistema de vision.
Cada especie puede tener su propio rango base.
La escala individual modifica correctamente el alcance.
El campo visual respeta el cono de 270,i% y el punto ciego posterior.
La orientacion visual depende de la cabeza y no del desplazamiento.
Se detectan y clasifican correctamente las cuatro categorias de entidades.
Se conserva la ultima posicion conocida cuando se pierde contacto.
La recuperacion visual tiene un temporizador independiente.
El sistema no ejecuta comportamientos ni modifica el movimiento habitual.
Los peces siguen funcionando correctamente y no se introducen regresiones.
7. Informe de implementacion
Al finalizar, informar:
Archivos creados y modificados.
Responsabilidades de cada componente.
Como se calcula el campo visual y el alcance efectivo.
Como se clasifican las entidades.
Como funciona la pirdida y recuperacion de contacto.
Valores provisionales utilizados y parimetros pendientes.
Pruebas realizadas y resultados.
Problemas encontrados o decisiones que requieran confirmacion.
No comenzar la siguiente instruccion automiticamente.
- [x] Instruccion 03 - Sistema de vision: percepcion con cono 270,i%, clasificacion, ultima posicion conocida y recuperacion visual independiente.
Tareas de correccion ��� Instruccion 03: Sistema de vision
Objetivo
Corregir los problemas detectados durante la revision de la implementacion del sistema de vision, sin rehacer los componentes que ya funcionan ni adelantar comportamientos que corresponden a instrucciones posteriores.
1. Corregir la clasificacion de peces segun su dieta
Eliminar la comparacion de effectiveWeight como criterio para determinar relaciones de depredacion.
La clasificacion debe basarse exclusivamente en la dieta de cada especie y su etapa de desarrollo.
Dieta de la mojarrita
Todas las etapas consumen unicamente alimento base.
La mojarrita se considera presa durante toda su vida.
Dieta del dientudo
Larva: alimento base y mojarrita larva.
Joven: alimento base y mojarrita hasta joven.
Adulto: alimento base, mojarrita hasta vieja y surubi larva.
Viejo: alimento base, mojarrita hasta vieja y surubi hasta joven.
Dieta del surubi
Larva: alimento base.
Joven: mojarrita larva y dientudo larva.
Adulto: mojarrita hasta joven y dientudo larva.
Viejo: mojarrita hasta vieja y dientudo hasta joven.
Regla: cuando se indica ,ihasta,%W% una etapa, se incluyen todas las etapas anteriores.
Criterios de clasificacion visual
PREY: el pez observado puede ser consumido por el pez que observa, segun su dieta y etapa.
THREAT: el pez observado puede consumir al pez que observa, segun su dieta y etapa.
COMPANION: pez de la misma especie.
FOOD: alimento base.
La clasificacion debe consultar una unica fuente de configuracion de dietas, evitando duplicar reglas en VisionSystem.
No utilizar el peso efectivo ni la escala individual para decidir relaciones depredador-presa.
No implementar todavia el ataque, la persecucion ni el consumo de presas.
2. Corregir la orientacion del campo visual
Actualmente, getHeadAngle() solamente contempla orientacion horizontal (izquierda o derecha).
Revisar como se representa la orientacion real de la cabeza del pez y determinar si el sistema puede obtener una direccion visual coherente con la representacion actual.
El campo visual debe seguir la orientacion de la cabeza.
No debe depender de la direccion de desplazamiento.
Retroceder no debe modificar la orientacion visual.
Mantener el cono de 270,i% y el punto ciego posterior de 90,i%.
Si la representacion actual del pez solamente permite orientacion horizontal, documentar esa limitacion y no inventar una rotacion visual que el sprite no representa.
3. Corregir la documentacion
Revisar especificamente:
Documentation/ARCHITECTURE.md
Documentation/CHANGELOG.md
Corregir los caracteres de escape y secuencias de control que hayan alterado el texto, especialmente en las secciones relacionadas con la implementacion de vision.
Comprobar que nombres de propiedades, rutas, fragmentos de codigo y tirminos ticnicos se lean correctamente.
No reemplazar documentacion existente ni eliminar informacion vilida.
4. Revisar dependencias innecesarias
Comprobar la dependencia de VisionSystem declarada en FishAIController.
Actualmente, la vision se actualiza desde GameScene, por lo que hay que verificar si esa dependencia realmente se utiliza.
Si no tiene una funcion efectiva, eliminarla y limpiar las referencias correspondientes. No modificar la arquitectura general por este motivo.
Restricciones
No rehacer el sistema de vision completo.
No implementar evasion, alimentacion, persecucion, embestidas ni decisiones de comportamiento.
No implementar movimiento adicional.
No modificar el sistema de crecimiento.
No agregar persistencia ni HUD.
No introducir comparaciones de peso para determinar depredacion.
Reutilizar la configuracion y las estructuras existentes siempre que sea posible.
Verificacion y entrega
Al finalizar:
Comprobar que las relaciones de presa y amenaza respeten las dietas y etapas.
Verificar que ninguna presa sea clasificada incorrectamente por su peso.
Comprobar la orientacion del campo visual.
Revisar que la documentacion no contenga caracteres corruptos.
Ejecutar las pruebas y compilacion disponibles.
Informar los archivos modificados, las correcciones realizadas y cualquier limitacion pendiente.
No comenzar una nueva instruccion de desarrollo al terminar.
- [x] Correcciones Instruccion 03: dietas por especie/etapa en fuente unica, sin peso para depredacion; dependencia no usada de vision removida de FishAIController; documentacion de orientacion visual/limitacion.
- [x] Corrección final Instrucción 03: orientación visual desacoplada del movimiento (sin actualización automática desde heading); clasificación de alimento mantiene canConsumeBaseFood() y consumable; documentación restaurada tras reorganización accidental.

# Instrucción 04 — Sistema de evasión de peces

## Objetivo

Implementar el sistema de evasión de amenazas para los peces, utilizando el sistema de visión existente y la arquitectura actual de IA.

La evasión debe permitir que un pez reaccione ante un depredador detectado, interrumpa su actividad actual y se aleje de la amenaza durante un período determinado.

Implementar exclusivamente evasión. No avanzar con alimentación, caza ni otros comportamientos.

## 1. Activación de la evasión

- Un pez puede iniciar evasión cuando detecta una amenaza o depredador mediante `VisionSystem`.
- La activación debe incluir una comprobación del atributo `instinct` individual del pez.
- Instinct es un valor entero aleatorio entre 2 y 8, asignado al crear el pez y persistente durante toda su vida.
- Utilizar el valor existente. No modificar su generación ni persistencia.

La relación entre Instinct y la probabilidad de evasión todavía no está definida numéricamente.

**No inventar probabilidades, umbrales ni fórmulas de conversión.** Revisar las convenciones existentes y, si no hay una regla establecida, informar qué definición falta sin introducir una fórmula arbitraria.

## 2. Prioridad de comportamiento

La evasión debe tener la máxima prioridad entre los comportamientos de IA definidos hasta ahora.

Orden de prioridad:

1. Evasión.
2. Alimentación / caza.
3. Rendición.
4. Cardumen.
5. Confort.

En esta instrucción solo se implementa evasión y su prioridad sobre los comportamientos existentes o futuros.

- Al comenzar la evasión, interrumpir el comportamiento actual.
- Ningún comportamiento de menor prioridad puede reemplazar la evasión mientras esté activa.
- La evasión no debe reiniciarse constantemente por detectar nuevamente al mismo depredador.
- Si el depredador desaparece de la visión, el pez debe continuar huyendo hasta finalizar su duración.

## 3. Duración de la evasión

La duración depende de la escala individual del pez.

Fórmula acordada:

`EvasionDuration = EvasionDurationBase × Scale`

- `EvasionDurationBase` debe ser configurable.
- `Scale` utiliza el valor individual persistente del pez, entre 0.7 y 1.3.
- Los peces más grandes permanecen más tiempo evadiendo.
- Los peces más pequeños finalizan antes.

No establecer un valor base arbitrario si no existe previamente. Si falta, dejarlo configurable e informar el valor provisional elegido, sin ocultarlo ni convertirlo en definitivo.

El temporizador debe ser independiente de la recuperación visual y de cualquier futura duración máxima de persecución.

## 4. Movimiento evasivo

La evasión debe utilizar el `MovementController` existente. No crear un sistema de movimiento paralelo.

- El pez debe alejarse activamente del depredador.
- Comparar la posición del depredador con la dirección de desplazamiento del pez.
- Si la amenaza está delante del pez o sobre su trayectoria, reaccionar cambiando inmediatamente el rumbo hacia una dirección de escape válida.
- Si pierde visión del depredador, continuar el desplazamiento evasivo.
- No regresar al rumbo anterior al finalizar.
- Utilizar Boost si está disponible para ese pez.
- No introducir aceleración compleja, navegación avanzada ni pathfinding.

La evasión debe ser reactiva y simple. No hace falta simular un comportamiento sofisticado de supervivencia.

## 5. Orientación visual

Respetar la separación ya implementada:

- `heading` controla el desplazamiento.
- `orientation` controla la orientación visual de la cabeza.

Cambiar de dirección para escapar no debe modificar automáticamente `orientation`.

No modificar el sistema de orientación visual aprobado en la Instrucción 03.

## 6. Arquitectura y responsabilidades

Revisar la arquitectura existente antes de implementar.

- `VisionSystem`: proporciona información sobre amenazas detectadas y sus posiciones.
- `FishAIController`: coordina prioridades y activación de evasión.
- `MovementController`: ejecuta los cambios de dirección y movimiento evasivo.
- Configuración por especie: aloja los parámetros de evasión que correspondan.

Evitar duplicar información que ya esté disponible en los contactos de visión o en los parámetros derivados del pez.

Si es necesario incorporar un estado de evasión, integrarlo al sistema de estados existente, sin reemplazar ni reorganizar toda la arquitectura.

## 7. Restricciones

No implementar:

- Alimentación ni consumo de alimento.
- Búsqueda de alimento.
- Caza, persecución ni embestidas.
- Comportamiento de cardumen.
- Rendición.
- Confort.
- Nuevas mecánicas de hambre o supervivencia.
- Cambios en el sistema de visión.
- Cambios en la orientación visual.
- Crecimiento, persistencia o economía.
- Nuevos sistemas de movimiento.
- Refactors generales.

No modificar comportamientos ajenos a la evasión salvo que sea imprescindible para integrarla correctamente. Si fuera necesario, explicar el motivo en el informe.

## 8. Verificación

Comprobar:

1. Un pez detecta una amenaza y puede activar evasión.
2. La activación utiliza Instinct sin alterar el atributo individual.
3. La evasión interrumpe el comportamiento de menor prioridad.
4. El pez se aleja del depredador.
5. La evasión continúa aunque el depredador deje de ser visible.
6. El temporizador no se reinicia por detecciones repetidas.
7. La duración respeta `EvasionDurationBase × Scale`.
8. Se utiliza Boost cuando corresponde y está disponible.
9. Al finalizar, el pez continúa con un rumbo válido y no recupera el anterior.
10. El movimiento evasivo no altera la orientación visual.
11. Los peces siguen respetando los límites de la arena.
12. No se producen errores ni regresiones en el movimiento habitual o en la visión.

Si faltan valores o reglas previamente acordadas, identificarlos claramente. No disfrazar decisiones de diseño nuevas como si ya estuvieran establecidas.

## 9. Informe final

Al terminar, informar:

- Archivos modificados.
- Cómo se activa la evasión.
- Cómo se utiliza Instinct.
- Cómo se calcula la duración.
- Cómo decide el rumbo de escape.
- Integración de Boost.
- Prioridad respecto a otros comportamientos.
- Pruebas realizadas y resultado del build.
- Decisiones provisionales pendientes de aprobación.
- Problemas encontrados.

No comenzar alimentación, caza, cardumen ni la siguiente instrucción. Esperar mi revisión y aprobación.


- [x] Instrucción 04 - Sistema de evasión: activación por amenaza/instinct, prioridad máxima, duración EvasionDurationBase*Scale, huida con última posición conocida, boost si disponible, sin alterar orientación visual. Valores provisionales y regla Instinct->probabilidad pendientes.

# Corrección puntual — Instrucción 04: Boost durante la evasión

## Objetivo

Corregir el funcionamiento del Boost dentro del sistema de evasión implementado en la Instrucción 04.

El Boost actual se activa al comenzar la evasión, pero no tiene una duración efectiva configurada. Esto provoca que permanezca activo durante toda la evasión, comportándose como un aumento de velocidad permanente.

Resolver este problema sin inventar valores de duración, cooldown ni nuevas reglas de comportamiento.

## 1. Corregir la activación del Boost

Revisar la lógica de:

- `canUseBoost()`
- `startEvasion()`
- `updateEvasionState()`
- `getEvadeSpeed()`
- Configuración del Boost en `fishConfig.js`

El Boost no debe activarse automáticamente solo porque exista un `boostSpeed` derivado.

Si su configuración todavía no dispone de duración y cooldown válidos, debe considerarse no disponible para su activación.

La evasión debe seguir funcionando normalmente aunque el Boost no esté disponible.

## 2. Evitar Boost indefinido

Actualmente `boostDuration` es `null`, por lo que no existe un tiempo efectivo para finalizar el impulso.

Corregir este comportamiento de forma que:

- Un Boost sin duración definida no pueda activarse.
- No se mantenga un Boost activo indefinidamente.
- No se invente una duración provisional.
- No se invente un cooldown.
- No se altere la duración de la evasión para compensar la ausencia de Boost.

Si el sistema aún no dispone de valores válidos, el pez evade utilizando su velocidad habitual.

## 3. Mantener la estructura existente

Conservar:

- El sistema de evasión actual.
- La detección de amenazas.
- La última posición conocida de la amenaza.
- La duración de evasión proporcional a la escala.
- El movimiento de escape.
- La prioridad de evasión.
- La arquitectura actual de `FishAIController` y `MovementController`.

No crear un nuevo sistema de Boost ni introducir abstracciones innecesarias.

## 4. Restricciones

No modificar:

- Probabilidad de evasión por Instinct.
- Rangos ni campo visual.
- Dietas o clasificación de peces.
- Movimiento habitual.
- Duración de evasión.
- Persecución, alimentación, confort o rendición.
- Crecimiento ni persistencia.
- Economía, HUD o interfaz.
- Valores de duración o cooldown que todavía no hayan sido definidos.

No realizar refactors generales ni cambios de documentación ajenos a esta corrección.

## 5. Verificación

Comprobar que:

1. Un pez puede evadir correctamente sin Boost.
2. El Boost no se activa si su configuración carece de duración válida.
3. No existe un aumento de velocidad permanente durante toda la evasión.
4. La evasión termina según su propio temporizador, independientemente del Boost.
5. No se producen errores cuando `boostSpeed`, `boostDuration` o cooldown son `null`.
6. `npm run build` finaliza correctamente.
7. Los cambios del commit están limitados a la corrección solicitada.

## 6. Informe final

Informar los archivos modificados, el funcionamiento final del Boost, las verificaciones realizadas y cualquier pendiente.

No implementar duración, cooldown ni balance del Boost. No avanzar a otras conductas de IA hasta mi revisión y aprobación.
- [x] Corrección puntual Instrucción 04: Boost no se activa sin duración/cooldown válidos; evasión funciona con velocidad habitual si boost no disponible.

# Instrucción 05 — Sistema de hambre y alimentación básica

Implementar el sistema inicial de hambre y el comportamiento de búsqueda y consumo de alimento base para los peces de **Insanuquarium Deluxe Plus**.

Esta tarea debe respetar la arquitectura y las decisiones ya aprobadas. No inventar valores de balance ni avanzar hacia comportamientos que todavía no están dentro del alcance.

## 1. Antes de implementar

- Revisar la implementación actual de `FishAIController`, `VisionSystem`, `fishData`, `fishConfig`, `behaviorStates` y `systemRoles`.
- Revisar cómo `GameScene` crea, actualiza y elimina los alimentos.
- Reutilizar las estructuras y responsabilidades existentes.
- No duplicar información que ya proporciona `VisionSystem`.
- No modificar sistemas ajenos a esta tarea.

## 2. Sistema de hambre

Implementar la responsabilidad del sistema de hambre, separada del controlador de IA.

Debe contemplar:

- Estado de hambre individual por pez.
- Actualización del hambre mediante `delta`.
- Uso de los parámetros de configuración existentes para determinar los valores y tiempos.
- Temporizador de hambre independiente del temporizador de supervivencia.
- Compatibilidad con la estructura de datos individual del pez.

**Configuración sin valores definidos:**

Los parámetros de hambre que actualmente están en `null` deben permanecer así. No asignar valores predeterminados, aproximados ni provisionales.

Si los parámetros necesarios no tienen valores numéricos finitos y válidos, el sistema debe permanecer inactivo para ese pez. No debe producir `NaN`, divisiones por cero, valores negativos inesperados ni comportamientos automáticos.

No interpretar `null` como cero.

## 3. Búsqueda de alimento base

Implementar la integración entre la IA y la percepción para permitir que un pez busque alimento base cuando corresponda.

Condiciones:

- Utilizar los contactos proporcionados por `VisionSystem`.
- Considerar únicamente alimentos que el pez pueda consumir según `canConsumeBaseFood`.
- No implementar una clasificación de dieta paralela.
- No buscar alimento si el sistema de hambre está inactivo o no tiene parámetros válidos.
- Utilizar la última posición conocida del alimento cuando se pierda el contacto visual, respetando el mecanismo de recuperación existente.
- No inventar umbrales de hambre para iniciar la búsqueda. Si el umbral necesario todavía no está configurado, la búsqueda debe permanecer desactivada.

La búsqueda debe representarse mediante el estado `SEEK_FOOD`, respetando el sistema de prioridades existente.

## 4. Consumo de alimento base

Implementar el mecanismo básico de consumo:

- El pez debe poder consumir un alimento base válido al alcanzar una distancia de interacción adecuada.
- El alimento consumido debe dejar de estar disponible para otros peces.
- La eliminación debe integrarse con el ciclo de vida de alimentos existente en `GameScene`.
- Evitar que dos peces consuman el mismo alimento.
- El consumo debe actualizar el estado de hambre solamente cuando exista una configuración válida para determinar esa actualización.
- Si la cantidad de recuperación de hambre todavía no está configurada, no inventarla ni consumir el alimento de manera que se pierda sin producir un efecto válido.

Mantener separadas las responsabilidades de percepción, decisión de comportamiento, hambre y consumo.

## 5. Supervivencia

Respetar la regla ya acordada:

- El hambre avanza según su configuración.
- El temporizador de supervivencia solo avanza cuando el pez tiene hambre y está buscando alimento.
- No avanzar el temporizador de supervivencia durante otros estados.
- No inventar una duración de supervivencia ni una condición de muerte.
- Si los parámetros necesarios no están configurados, la supervivencia permanece inactiva.

No implementar muerte del pez en esta tarea si todavía no existe una configuración válida y una regla aprobada para ello.

## 6. Prioridades y compatibilidad

Respetar las prioridades existentes:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

En particular:

- La evasión debe interrumpir la búsqueda de alimento.
- La rendición debe impedir que la búsqueda se imponga sobre ella.
- El confort debe impedir la búsqueda de alimento.
- La búsqueda no debe reemplazar estados de mayor prioridad.
- Al finalizar o abandonar la búsqueda, el pez debe poder volver a su comportamiento habitual.

No modificar ni reinterpretar las prioridades existentes.

## 7. Separación de responsabilidades

Mantener la separación entre:

- `VisionSystem`: detectar y mantener contactos.
- Sistema de hambre: actualizar el hambre y sus temporizadores.
- Sistema de alimentación: validar y ejecutar el consumo.
- `FishAIController`: decidir el comportamiento según prioridades y datos disponibles.
- `MovementController`: ejecutar el movimiento solicitado por la IA.
- `GameScene`: gestionar el ciclo de vida de los alimentos y su representación.

Si la arquitectura actual requiere adaptar nombres o ubicaciones, hacerlo respetando las responsabilidades existentes y evitando crear abstracciones innecesarias.

## 8. Fuera de alcance

No implementar:

- Caza o depredación entre peces.
- Persecución de presas.
- Crecimiento o cambios de etapa.
- Reproducción.
- Muerte por hambre.
- Nuevos valores de balance.
- Cambios en visión, evasión o movimiento habitual que no sean estrictamente necesarios para integrar esta tarea.
- Guardado y carga de hambre.
- Nuevos tipos de alimento.

## 9. Validación

Comprobar:

1. Los peces con parámetros de hambre en `null` no activan búsqueda ni consumo.
2. Los valores no configurados no generan errores ni resultados inválidos.
3. La percepción sigue identificando correctamente los alimentos consumibles y no consumibles.
4. La IA respeta las prioridades existentes al decidir buscar alimento.
5. Un alimento no puede ser consumido por más de un pez.
6. El alimento consumido se elimina correctamente de la gestión de `GameScene`.
7. El temporizador de supervivencia no avanza fuera de las condiciones acordadas.
8. El movimiento habitual y la evasión siguen funcionando sin regresiones.

Ejecutar el build disponible y corregir los errores introducidos por esta implementación. Si existen pruebas automatizadas, ejecutarlas; no afirmar que se verificó algo que no se ejecutó.

## 10. Entrega

Al terminar:

- Resumir los archivos modificados.
- Explicar brevemente las responsabilidades implementadas.
- Indicar qué partes permanecen inactivas por falta de parámetros configurados.
- Informar los comandos de validación ejecutados y sus resultados.
- No realizar commit ni push sin autorización.
- No comenzar la siguiente tarea.

**Criterio principal:** dejar implementada la infraestructura de hambre y alimentación básica, preparada para activarse cuando definamos los parámetros pendientes, sin introducir decisiones de diseño o balance por cuenta propia.
- [x] Instrucción 05 - Hambre y alimentación básica: HungerSystem/FeedingSystem/SEEK_FOOD integrados; inactivos sin parámetros válidos; consumo único; supervivencia solo hambriento+SEEK_FOOD; sin muerte/balance.
# Corrección puntual — Instrucción 05: Hambre y alimentación básica

Corregir los problemas detectados durante la revisión del commit `78a7e9022868a57bb877a2818088bec01a2750ea`.

No rehacer los sistemas ni ampliar el alcance. Mantener las decisiones y la arquitectura ya aprobadas.

## 1. Preservar las prioridades de comportamiento

Archivo: `src/ai/FishAIController.js`

Corregir `updateBehaviorState()` para que la búsqueda de alimento no sobrescriba estados de mayor prioridad.

Debe respetar el orden acordado:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

Requisitos:

- No modificar `EVADE`, `SURRENDER` ni `COMFORT`.
- No sobrescribir `CHARGE`, `CHASE` ni `APPROACH_PREY`, aunque sus comportamientos todavía no estén implementados.
- Activar `SEEK_FOOD` únicamente cuando corresponda por hambre y configuración válida, y ningún estado de mayor prioridad esté activo.
- Volver a `ROAM` solamente cuando el estado actual sea `SEEK_FOOD` y ya no corresponda mantenerlo.
- No alterar las prioridades ni introducir estados nuevos.

Revisar también el flujo de actualización posterior a `updateBehaviorState()`: ningún bloque debe reemplazar accidentalmente un estado protegido.

## 2. Corregir el temporizador de hambre

Archivo: `src/systems/HungerSystem.js`

Actualmente, cuando el hambre llega a cero, `hungerTimer` puede conservar tiempo acumulado. Al recuperar hambre, ese tiempo puede provocar descuentos inmediatos incorrectos.

Corregir el comportamiento para que:

- El temporizador no acumule tiempo de descuento mientras el hambre permanece en cero.
- Al llegar a cero, no conserve intervalos pendientes que puedan aplicarse después de una recuperación.
- Al recuperar hambre, el siguiente descuento respete un intervalo nuevo y completo.
- El comportamiento siga utilizando `delta` y `hungerDecayInterval`.
- No se alteren los valores de configuración ni la velocidad de disminución del hambre.

Mantener independiente el temporizador de supervivencia.

## 3. Centralizar la recuperación de hambre

Archivos:
- `src/systems/FeedingSystem.js`
- `src/systems/HungerSystem.js`
- `src/ai/FishAIController.js`

Actualmente, `FeedingSystem` modifica directamente `fish.transient.hunger`, duplicando una responsabilidad que pertenece a `HungerSystem`.

Corregir la integración:

- `HungerSystem` debe ser responsable de modificar el nivel de hambre.
- Utilizar `HungerSystem.recover()` o adaptar su interfaz si es estrictamente necesario.
- `FeedingSystem` debe validar el alimento, la compatibilidad y la distancia de consumo.
- No retirar el alimento de `foods` ni destruir su representación hasta confirmar que la recuperación de hambre puede realizarse correctamente.
- Si la recuperación falla, el alimento debe permanecer disponible.
- Si tiene éxito, retirar el alimento una sola vez y limpiar el objetivo de alimentación.
- Evitar duplicar la fórmula de recuperación en distintos sistemas.

No modificar la cantidad de recuperación ni inventar valores.

## 4. Compatibilidad y alcance

Mantener:

- Los parámetros de hambre y supervivencia sin valores configurados en `null`.
- La búsqueda inactiva cuando falten parámetros válidos.
- La dieta definida mediante `canConsumeBaseFood`.
- La percepción y recuperación visual existentes.
- La evasión y el movimiento habitual.
- El consumo exclusivo de alimento base.

No implementar caza, crecimiento, muerte por hambre, nuevos estados ni valores de balance.

## 5. Validación obligatoria

Comprobar específicamente:

1. `SURRENDER` y `COMFORT` no son reemplazados por `ROAM` ni `SEEK_FOOD`.
2. `CHARGE`, `CHASE` y `APPROACH_PREY` tampoco son sobrescritos.
3. `SEEK_FOOD` se activa cuando corresponde y vuelve a `ROAM` cuando deja de corresponder.
4. El temporizador de hambre no acumula tiempo mientras el hambre está en cero.
5. Después de recuperar hambre, no se aplican descuentos inmediatos por intervalos anteriores.
6. `FeedingSystem` no modifica directamente el nivel de hambre.
7. Si `HungerSystem.recover()` falla, el alimento no se elimina.
8. Un alimento consumido correctamente se elimina una sola vez.
9. Los parámetros `null` siguen dejando inactivo el sistema.
10. Evasión y movimiento habitual siguen funcionando sin regresiones.

Ejecutar `npm run build` y las comprobaciones disponibles. Si no existen pruebas automatizadas, crear comprobaciones puntuales con scripts Node sin incorporar dependencias innecesarias.

## 6. Entrega

Informar:
- Archivos modificados.
- Correcciones realizadas.
- Resultados de las comprobaciones.
- Resultado del build.

No realizar commit ni push sin autorización. No comenzar otra tarea.

**Objetivo:** corregir exclusivamente los tres defectos identificados y dejar la Instrucción 05 lista para una nueva revisión.
- [x] Corrección puntual Instrucción 05: prioridades protegidas, hungerTimer reseteado en 0, recuperación centralizada en HungerSystem y consumo seguro.
# Corrección puntual — Instrucción 05: temporizador de hambre y estado de búsqueda

Realizar únicamente las dos correcciones pendientes detectadas durante la revisión del commit `ed3f909`.

## 1. Reinicio del temporizador al recuperar hambre

**Archivo:** `src/systems/HungerSystem.js`

Modificar `recover(fish)` para que, cuando la recuperación sea válida y se aplique correctamente:

- Actualice el hambre utilizando la fórmula existente.
- Reinicie `fish.transient.hungerTimer` a `0`.
- Garantice que el siguiente descenso de hambre ocurra después de completar un intervalo entero (`hungerDecayInterval`).
- No reinicie ni modifique `survivalTimer` como consecuencia directa de la recuperación.

Mantener las validaciones actuales de `canRecover()` y los límites de hambre.

## 2. Limpieza del estado al abandonar la búsqueda

**Archivo:** `src/ai/FishAIController.js`

En la transición de `SEEK_FOOD` a `ROAM`:

- Establecer `fish.transient.isSeekingFood = false`.
- Limpiar el objetivo de alimentación mediante `clearFeedingTarget(fish)`.
- Evitar modificar estados de mayor prioridad.
- Mantener el comportamiento actual cuando el pez continúa buscando alimento.

Revisar todas las rutas de salida de `SEEK_FOOD` para asegurar que no quede el indicador activo después de abandonar ese estado.

## 3. Pruebas de verificación

Comprobar como mínimo:

1. Si un pez acumula parte de un intervalo de hambre y luego come, el temporizador vuelve a cero.
2. Después de comer, el hambre no disminuye hasta completar un nuevo intervalo.
3. Si el hambre llega a cero, el temporizador permanece en cero.
4. La recuperación no modifica directamente el temporizador de supervivencia.
5. Al pasar de `SEEK_FOOD` a `ROAM`, `isSeekingFood` queda en `false`.
6. Al abandonar `SEEK_FOOD`, el objetivo de alimentación queda limpio.
7. Los estados `EVADE`, `SURRENDER`, `COMFORT`, `CHARGE`, `CHASE` y `APPROACH_PREY` siguen protegidos.

## 4. Restricciones

- No modificar valores de configuración ni introducir parámetros nuevos.
- No cambiar las fórmulas de hambre, recuperación o supervivencia.
- No modificar `VisionSystem`, `MovementController`, evasión ni prioridades.
- No implementar caza, crecimiento, muerte, cardumen ni otros comportamientos.
- No reorganizar archivos ni refactorizar sistemas que no estén involucrados.
- Mantener la arquitectura y responsabilidades actuales.

## 5. Entrega

- Ejecutar las pruebas disponibles y realizar una compilación si el proyecto lo permite.
- Informar los archivos modificados y los resultados de las verificaciones.
- No realizar commit ni push hasta recibir autorización.
- [x] Corrección puntual Instrucción 05 (timer/estado): recover reinicia hungerTimer; salida de SEEK_FOOD limpia isSeekingFood y target.
# Instrucción 06 — Detección y aproximación a presas

## Objetivo

Implementar la primera etapa del comportamiento de caza: permitir que los peces detecten presas compatibles con su dieta y se aproximen a ellas cuando corresponda.

Respetar la arquitectura y las reglas existentes. No implementar todavía el ataque ni el consumo de otros peces.

## 1. Antes de implementar

Revisar:

- `FishAIController`
- `VisionSystem`
- `MovementController`
- `FeedingSystem`
- `HungerSystem`
- `fishConfig`
- `behaviorStates`
- `fishData`

Reutilizar las reglas de dieta y percepción existentes. No duplicar sistemas ni crear una segunda clasificación de presas.

## 2. Detección y selección de presas

- Utilizar los contactos de `VisionSystem` clasificados como `PREY`.
- Validar la compatibilidad mediante `canConsumeFish(observer, target)`.
- No utilizar el peso efectivo para determinar si un pez puede consumir a otro.
- Seleccionar la presa compatible más cercana entre los contactos visibles.
- Ignorar peces incompatibles, al propio pez y contactos que ya no sean válidos.
- No modificar las reglas de dieta existentes.

La búsqueda de presas debe permanecer inactiva si el sistema de hambre no está configurado o el pez no tiene hambre.

## 3. Aproximación

Implementar el estado existente `APPROACH_PREY`.

- Cuando corresponda buscar una presa, el pez debe aproximarse a la posición de la presa compatible seleccionada.
- Utilizar el movimiento existente mediante `MovementController`.
- Mantener la velocidad habitual durante esta etapa.
- No introducir aceleraciones, velocidades nuevas ni valores de balance.
- Si pierde contacto visual, utilizar la última posición conocida mediante el mecanismo de recuperación de `VisionSystem`.
- Si la presa deja de ser válida o vence su recuperación visual, abandonar la aproximación y volver al comportamiento correspondiente.

No modificar la orientación visual de manera que vuelva a quedar acoplada al rumbo de movimiento.

## 4. Prioridades

Respetar exactamente las prioridades existentes:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

- La evasión debe interrumpir la aproximación.
- La aproximación no debe sobrescribir estados de mayor prioridad.
- No implementar todavía `CHASE` ni `CHARGE`.
- No alterar las prioridades ni sus valores.

## 5. Separación de responsabilidades

Mantener:

- `VisionSystem`: detección y seguimiento de contactos.
- `fishConfig`: reglas de dieta y compatibilidad.
- `FishAIController`: selección de presa y decisión de aproximarse.
- `MovementController`: ejecución del movimiento.
- `HungerSystem`: estado de hambre y temporizadores.
- `FeedingSystem`: consumo de alimento base ya implementado.

Evitar introducir dependencias circulares o trasladar reglas de dieta al controlador de IA.

## 6. Fuera de alcance

No implementar:

- Ataque o embestida.
- Persecución acelerada.
- Consumo o eliminación de peces.
- Muerte de presas.
- Cambios de etapa o crecimiento.
- Cardumen.
- Confort o rendición.
- Nuevos valores de balance.
- Nuevas reglas de Instinct.
- Cambios en evasión o visión que no sean estrictamente necesarios.

Los parámetros de persecución que continúan en `null` deben permanecer sin configurar.

## 7. Validación

Comprobar como mínimo:

1. Un pez detecta únicamente presas compatibles con su dieta.
2. La selección prioriza la presa compatible más cercana.
3. Los peces sin hambre no inician la aproximación.
4. Los parámetros de hambre sin configurar mantienen inactiva la búsqueda.
5. El pez se aproxima utilizando su velocidad habitual.
6. La pérdida temporal de visión utiliza la última posición conocida.
7. La aproximación termina cuando la presa deja de ser válida o vence la recuperación visual.
8. La evasión interrumpe la aproximación.
9. Ningún estado de mayor prioridad es sobrescrito.
10. La alimentación base y el movimiento habitual siguen funcionando.

Ejecutar `npm run build` y las comprobaciones disponibles. No afirmar que se realizaron pruebas que no se ejecutaron.

## 8. Entrega

Informar:

- Archivos modificados.
- Funcionamiento de la selección de presas.
- Transiciones de comportamiento implementadas.
- Resultados de las verificaciones.
- Resultado del build.
- Decisiones pendientes que hayan impedido implementar alguna parte.

No realizar commit ni push sin autorización. No comenzar la siguiente instrucción.
- [x] Instrucción 06 - Detección y aproximación a presas: APPROACH_PREY usa PREY visible más cercana validada por canConsumeFish, requiere hambre/config válida, velocidad habitual, última posición conocida por recovery; sin CHASE/CHARGE/ataque.
# Instrucción 07 — Persecución acelerada (CHASE)

## Objetivo

Implementar el estado `CHASE` como una continuación de la aproximación a presas (`APPROACH_PREY`).

El pez debe poder perseguir una presa compatible mediante un movimiento más rápido que el habitual, respetando la arquitectura y las prioridades existentes.

Esta instrucción no implementa la embestida, el ataque ni el consumo de otros peces.

## 1. Revisión previa

Antes de modificar código, revisar:

- `FishAIController`
- `VisionSystem`
- `MovementController`
- `HungerSystem`
- `fishConfig`
- `behaviorStates`
- `fishData`

Reutilizar los sistemas y datos existentes. No duplicar la detección de presas ni las reglas de dieta.

## 2. Activación de CHASE

- `CHASE` debe depender de una presa compatible detectada mediante `VisionSystem`.
- La presa debe seguir siendo válida según `canConsumeFish()`.
- El pez debe estar hambriento y tener habilitado el sistema de hambre.
- La transición desde `APPROACH_PREY` debe depender de parámetros de configuración explícitos.
- Los parámetros de activación y duración deben permanecer inactivos si están en `null` o no contienen valores válidos.
- No inventar umbrales, duraciones ni fórmulas basadas en `Instinct`.

## 3. Movimiento de persecución

- Utilizar `MovementController` para ejecutar el movimiento.
- La persecución debe permitir una velocidad superior a la habitual, únicamente cuando su configuración sea válida.
- No modificar la velocidad habitual ni los parámetros del movimiento de otros estados.
- No introducir aceleraciones progresivas, animaciones ni efectos visuales nuevos.
- Mantener las restricciones de límites y obstáculos existentes.

## 4. Seguimiento de la presa

- Mantener la presa seleccionada mientras siga siendo válida.
- Actualizar su posición objetivo cuando continúe visible.
- Si se pierde visión, reutilizar la última posición conocida mediante el mecanismo de recuperación existente.
- Abandonar la persecución cuando la presa deje de ser válida o expire la recuperación visual.
- No reiniciar el temporizador máximo de persecución al recuperar contacto visual.

## 5. Prioridades

Respetar el orden existente:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

- La evasión debe interrumpir inmediatamente `CHASE`.
- Los estados de mayor prioridad no pueden ser sobrescritos por la persecución.
- No implementar todavía `CHARGE`.
- No permitir transiciones incorrectas hacia `ROAM` al abandonar la persecución.

## 6. Responsabilidades

- `VisionSystem`: detección y recuperación de contacto visual.
- `fishConfig`: parámetros de persecución.
- `FishAIController`: selección de presa y decisiones de transición.
- `MovementController`: desplazamiento durante la persecución.
- `HungerSystem`: estado de hambre.
- `FeedingSystem`: permanece limitado a la alimentación básica existente.

No trasladar decisiones de IA al sistema de movimiento.

## 7. Fuera de alcance

No implementar:

- Embestida o ataque (`CHARGE`).
- Consumo, daño o eliminación de peces.
- Cambios en las reglas de dieta.
- Nuevas fórmulas de `Instinct`.
- Cardumen o comportamiento de confort.
- Crecimiento.
- Cambios en evasión o visión que no sean estrictamente necesarios.

## 8. Validación

Comprobar:

1. Una presa incompatible nunca inicia una persecución.
2. Un pez que no tiene hambre no inicia `CHASE`.
3. Los parámetros `null` mantienen la persecución inactiva.
4. Una configuración válida permite activar la transición desde `APPROACH_PREY`.
5. La velocidad de persecución se aplica únicamente durante `CHASE`.
6. La presa se sigue correctamente mientras permanece visible.
7. La recuperación visual utiliza la última posición conocida.
8. La persecución termina ante una presa inválida o recuperación expirada.
9. Recuperar contacto visual no reinicia el temporizador máximo.
10. La evasión interrumpe la persecución.
11. Los estados de mayor prioridad permanecen protegidos.
12. La aproximación, alimentación básica y movimiento habitual no presentan regresiones.

## 9. Entrega

- Ejecutar `npm run build`.
- Ejecutar las comprobaciones disponibles.
- Informar los archivos modificados, transiciones implementadas y resultados de validación.
- Identificar expresamente los parámetros que permanecen pendientes.
- No afirmar que una prueba fue ejecutada si no se ejecutó.
- No realizar commit ni push sin autorización.
- No avanzar a la siguiente instrucción.
- [x] Instrucción 07 - Persecución acelerada (CHASE): transición desde APPROACH_PREY con config chase válida, hambre activa y presa compatible; chaseSpeed solo en CHASE; última posición conocida; no reinicia max timer al recuperar visión; evasión/prioridades respetadas. Parámetros chase en null por defecto.

# Corrección puntual — Instrucción 07: Persecución acelerada (CHASE)

Corregir los dos problemas detectados en la revisión del commit `b40767f`, sin modificar el alcance de la Instrucción 07.

## 1. Contabilizar CHASE como búsqueda de alimento

En `FishAIController.update()`, incluir `BEHAVIOR_STATES.CHASE` en la condición que determina `isSeekingFood` al actualizar `HungerSystem`.

El temporizador de supervivencia debe continuar avanzando mientras el pez esté hambriento y buscando alimento mediante `SEEK_FOOD`, `APPROACH_PREY` o `CHASE`.

No modificar el funcionamiento de los temporizadores ni sus parámetros.

## 2. Mantener correctamente la presa seleccionada

En `FishAIController.getPreyTargetInfo()`:

- Cuando se proporciona un `preferredId`, buscar específicamente ese pez entre los contactos visibles.
- Comprobar que el contacto sigue siendo de categoría `PREY`.
- Validar que el pez continúa existiendo y que `canConsumeFish()` sigue permitiendo consumirlo.
- Actualizar su última posición conocida cuando continúe visible.
- Si no está visible, conservar el mecanismo actual de recuperación visual.
- No sustituir automáticamente el objetivo seleccionado por otra presa visible.

La selección de una nueva presa debe seguir correspondiendo a la lógica existente de adquisición de objetivos, no al seguimiento de una persecución activa.

## 3. Restricciones

- No modificar los parámetros de persecución.
- No introducir valores de balance.
- No implementar CHARGE, ataque ni consumo de peces.
- No modificar las reglas de dieta, visión o evasión.
- No refactorizar sistemas ajenos a estos dos problemas.

## 4. Validación

Comprobar:

1. El temporizador de supervivencia avanza durante CHASE cuando corresponde.
2. Una persecución mantiene su objetivo aunque aparezca otra presa más cercana.
3. La última posición conocida sigue funcionando cuando se pierde visión.
4. La persecución termina si el objetivo deja de ser válido o expira la recuperación visual.
5. La aproximación, alimentación básica y evasión no presentan regresiones.

Ejecutar `npm run build` y las comprobaciones disponibles. Informar los resultados reales.

No realizar commit ni push sin autorización. No comenzar la siguiente instrucción.
- [x] Corrección puntual Instrucción 07: CHASE cuenta para supervivencia; persecución mantiene preferredId y no cambia a presa más cercana.
- [x] Instrucci�n 08 (CHARGE): embestida desde CHASE con config por especie, cooldown, consumo seguro de presa, interrupci�n por EVADE y retorno a APPROACH_PREY/SEEK_FOOD/ROAM.


# Instrucción 08 — Implementación de embestida (CHARGE)

## Objetivo

Implementar el comportamiento `CHARGE` como etapa final de la secuencia de caza:

`APPROACH_PREY → CHASE → CHARGE → CONSUMPTION`

La embestida debe permitir que cualquier pez capaz de consumir otros peces realice un ataque rápido contra una presa compatible.

Implementar el comportamiento completo, utilizando los sistemas existentes y respetando la arquitectura actual.

## 1. Configuración por especie

Agregar una configuración `charge` en `FISH_CONFIG`, siguiendo el formato de los parámetros existentes.

Valores iniciales:

| Especie | Speed Multiplier | Max Duration | Cooldown |
|---|---:|---:|---:|
| Mojarrita | null | null | null |
| Dientudo | 1.8 | 1300 ms | 3000 ms |
| Surubí | 2.0 | 1500 ms | 3500 ms |

La mojarrita no puede consumir peces según la dieta actual, por lo que no debe tener una configuración activa de embestida.

Reglas de derivación:

- `chargeSpeed`: utilizar la misma fórmula de velocidad derivada que CHASE, aplicando el multiplicador sobre la velocidad habitual y respetando `Scale`.
- `chargeMaxDuration`: duración base multiplicada por `Scale`, siguiendo el criterio de escalado de duraciones existentes.
- `chargeCooldown`: mantenerlo independiente de `Scale`.
- No modificar los parámetros actuales de CHASE, EVADE ni otros comportamientos.

Los valores son provisionales y deben quedar centralizados en la configuración.

## 2. Activación de CHARGE

La embestida únicamente puede comenzar desde `CHASE`.

Condiciones obligatorias:

- El pez está en estado `CHASE`.
- Tiene hambre y el sistema de hambre está configurado.
- Tiene una presa identificada y válida.
- La presa continúa siendo compatible según `canConsumeFish`.
- El cooldown de CHARGE ha terminado.
- La presa está a una distancia menor o igual a un tercio del rango de visión del depredador.

Fórmula:

`chargeActivationDistance = visionRange / 3`

Utilizar el rango de visión derivado existente. No crear otro rango ni agregar un parámetro de distancia por especie.

Al comenzar:

- Cambiar el estado a `CHARGE`.
- Conservar el ID de la presa seleccionada.
- Inicializar el temporizador de embestida.
- Activar el seguimiento de esa presa.
- No seleccionar otra presa mientras la embestida esté activa.

## 3. Movimiento de embestida

Implementar `updateCharge` en `MovementController`.

Características:

- Utilizar `chargeSpeed`.
- Mantener el movimiento dirigido hacia la presa.
- Seguir su posición actual mientras sea visible.
- Si pierde contacto, dirigirse hacia `lastKnownPosition` mediante el sistema de recuperación visual existente.
- Si recupera contacto, continuar siguiendo a la misma presa.
- No reiniciar el temporizador máximo al recuperar contacto.
- Mantener las restricciones de límites y obstáculos existentes.

No modificar la velocidad habitual ni los parámetros de otros estados.

## 4. Captura y consumo

Considerar que el depredador alcanzó a la presa cuando:

`distance <= predatorRadius + preyRadius`

Utilizar los radios efectivos de los cuerpos de ambos peces, respetando sus dimensiones actuales y evitando crear hitboxes duplicadas.

Al alcanzar la presa:

1. Volver a validar que el objetivo existe y es compatible mediante `canConsumeFish`.
2. Consumir la presa inmediatamente.
3. Retirar la entidad mediante el mecanismo de eliminación existente en `EntityManager`.
4. Evitar que la presa pueda consumirse dos veces.
5. Finalizar `CHARGE`.
6. Aplicar la recuperación de hambre mediante `HungerSystem` si la configuración permite hacerlo.

No permitir que el consumo de una presa dependa del éxito de la recuperación de hambre. La captura válida debe completarse una sola vez.

No reutilizar `FeedingSystem` para consumir peces si ese sistema está limitado a alimento básico. Mantener separadas ambas responsabilidades.

## 5. Finalización y cancelación

CHARGE debe finalizar cuando ocurra cualquiera de estas condiciones:

- El depredador alcanza y consume a la presa.
- Se alcanza `chargeMaxDuration`.
- Se pierde definitivamente el contacto y vence el tiempo de recuperación visual.
- La presa deja de existir.
- La presa deja de ser compatible según `canConsumeFish`.
- Se activa `EVADE`.

Al finalizar o cancelar:

- Desactivar el estado de embestida.
- Limpiar el temporizador y la referencia al objetivo.
- Iniciar el `chargeCooldown`.

El cooldown también debe aplicarse cuando EVADE interrumpe una embestida.

## 6. Estado posterior

Si la embestida termina sin consumir una presa:

1. Buscar otra presa compatible y localizable.
2. Si existe, pasar a `APPROACH_PREY`.
3. Si no existe y el pez tiene hambre, pasar a `SEEK_FOOD`.
4. Si no corresponde buscar alimento, pasar a `ROAM`.

Si la presa fue consumida, aplicar la misma evaluación de hambre para decidir el siguiente estado.

No permitir que CHARGE vuelva directamente a CHASE ni que se reinicie una embestida sin pasar por el cooldown.

## 7. Prioridades

Conservar la jerarquía establecida:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

EVADE debe interrumpir inmediatamente CHARGE.

Los estados de mayor prioridad deben seguir protegidos frente a transiciones de menor prioridad.

El temporizador de supervivencia debe continuar avanzando durante CHARGE, al igual que durante SEEK_FOOD, APPROACH_PREY y CHASE.

## 8. Responsabilidades

Mantener separadas las responsabilidades:

- `FishAIController`: activación, transiciones, temporizadores y condiciones de cancelación.
- `MovementController`: movimiento acelerado y seguimiento de la presa.
- `VisionSystem`: visibilidad, última posición conocida y recuperación visual.
- `HungerSystem`: temporizadores y recuperación de hambre.
- `EntityManager`: eliminación segura de la presa consumida.
- `fishConfig.js`: parámetros por especie y valores derivados.

Evitar duplicar lógica que ya exista en estos sistemas.

## 9. Fuera de alcance

No implementar:

- Nuevas reglas de Instinct.
- Nuevos comportamientos de evasión.
- Cambios en la dieta.
- Nuevas etapas de crecimiento.
- Daño o puntos de vida.
- Animaciones, efectos visuales o sonidos de embestida.
- Cambios de balance en CHASE.
- Cambios en la alimentación básica.
- Nuevos sistemas de colisiones generales.
- Cambios no relacionados con CHARGE.

## 10. Validaciones obligatorias

Comprobar:

1. Una especie sin capacidad de consumir peces nunca activa CHARGE.
2. Una especie compatible puede pasar de CHASE a CHARGE al alcanzar el umbral de un tercio del rango de visión.
3. No puede iniciar CHARGE desde APPROACH_PREY.
4. El movimiento utiliza el multiplicador configurado y respeta Scale.
5. La presa seleccionada se conserva durante toda la embestida.
6. La recuperación visual utiliza la última posición conocida.
7. Recuperar contacto no reinicia el tiempo máximo.
8. La captura utiliza la suma de los radios efectivos.
9. Una presa compatible se consume exactamente una vez.
10. Una presa incompatible nunca se consume.
11. El tiempo máximo cancela correctamente la embestida.
12. EVADE interrumpe inmediatamente CHARGE.
13. El cooldown impide una nueva embestida antes de tiempo.
14. La cancelación permite retomar APPROACH_PREY, SEEK_FOOD o ROAM según corresponda.
15. El temporizador de supervivencia avanza durante CHARGE.
16. No se producen regresiones en CHASE, APPROACH_PREY, SEEK_FOOD, EVADE ni ROAM.

## 11. Entrega

- Implementar únicamente el alcance indicado.
- Actualizar `Documentation/TASKS.md` y `Documentation/CHANGELOG.md` siguiendo el formato existente.
- Ejecutar `npm run build`.
- Ejecutar las comprobaciones disponibles y documentar sus resultados.
- Informar los archivos modificados, decisiones técnicas y limitaciones detectadas.
- No afirmar que una prueba fue ejecutada si no se ejecutó realmente.
- No crear commits ni realizar push sin autorización expresa.

Al terminar, detenerse y esperar la revisión antes de avanzar a otra instrucción.
# Corrección puntual — Instrucción 08: Detección de captura durante CHARGE

## Objetivo
Corregir la detección de captura para impedir que un pez consuma a una presa utilizando su última posición conocida cuando esta ya se encuentra lejos.

## Problema detectado
En `FishAIController.js`, `tryConsumePrey()` utiliza `targetInfo.position` para calcular la distancia de captura.

Durante CHARGE, `targetInfo.position` puede corresponder a `lastKnownPosition` de VisionSystem cuando la presa perdió contacto visual. Esto permite una captura incorrecta basada en una posición desactualizada.

## Corrección requerida
1. La captura debe comprobar exclusivamente la posición física actual del depredador y de la presa.
2. Obtener ambas posiciones desde sus entidades actuales, no desde `targetInfo.position` ni desde posiciones recordadas.
3. Mantener la fórmula de captura existente:

   `distance <= predatorRadius + preyRadius`

4. Si la presa no existe, fue removida, no tiene una posición válida o sus referencias físicas no están disponibles, la captura debe fallar de forma segura.
5. La recuperación visual debe continuar funcionando exclusivamente para el seguimiento y movimiento de CHARGE. No debe habilitar capturas mediante posiciones recordadas.
6. No modificar la duración de CHARGE, cooldown, velocidad, distancia de activación, prioridades, evasión, dieta ni otros comportamientos.

## Alcance
- Modificar únicamente la lógica necesaria para validar la distancia real de captura.
- No refactorizar sistemas.
- No introducir nuevas hitboxes, radios ni fórmulas.
- Mantener el uso de EntityManager para eliminar la presa y la recuperación de hambre existente.

## Validación
- [x] Una presa cercana se consume correctamente.
- [x] Una presa distante no se consume aunque CHARGE siga su última posición conocida.
- [x] La pérdida de contacto visual no produce capturas falsas.
- [x] Los peces mantienen su seguimiento por posición recordada.
- [x] La captura sigue utilizando los radios efectivos existentes.
- [x] No se generan consumos duplicados ni referencias inválidas.
- [x] No se producen regresiones en CHASE, APPROACH_PREY, evasión ni alimentación básica.

## Entrega
Actualizar la documentación de tareas y changelog siguiendo el formato existente. Ejecutar `npm run build` y reportar el resultado real.

No realizar commit ni push sin autorización explícita. Al finalizar, informar archivos modificados, validaciones realizadas y posibles limitaciones. Detenerse y esperar revisión.

- [x] Corrección puntual Instrucción 08: la captura usa posiciones físicas actuales de depredador y presa; la recuperación visual queda limitada al seguimiento de CHARGE.

# Instrucción incremental 09 — Comportamiento de cardumen de las mojarritas

## Objetivo

Implementar el comportamiento colectivo de las mojarritas para que busquen mantenerse cerca de otras mojarritas, evitando superponerse y reaccionando ante la presencia de depredadores.

La implementación debe integrarse con la arquitectura actual de IA, reutilizando los sistemas y mecanismos existentes.

## 1. Búsqueda de compañeros

- Las mojarritas deben identificar a otras mojarritas mediante la información disponible en `VisionSystem`.
- La búsqueda debe considerar únicamente individuos de la misma especie.
- Si detectan otras mojarritas, deben intentar mantenerse cerca de ellas.
- El movimiento debe ser gradual y natural, sin teletransportes ni cambios bruscos de dirección.
- No deben superponerse físicamente con otros integrantes del cardumen.

## 2. Mantenimiento del cardumen

- Cada mojarrita debe ajustar su movimiento según la posición de las otras mojarritas visibles.
- Debe procurar mantener una distancia de agrupamiento, evitando tanto alejarse excesivamente como ocupar la misma posición que otro individuo.
- El comportamiento debe permitir que el cardumen se desplace naturalmente por el acuario.
- No debe exigir una formación geométrica fija ni una posición central obligatoria.

## 3. Reacción ante depredadores

- Si una mojarrita detecta un depredador, debe prevalecer el comportamiento `EVADE`.
- La dirección inicial de escape debe orientarse en sentido contrario a la posición del depredador.
- La evasión debe utilizar el sistema existente, respetando sus prioridades, duración y configuración.
- Una vez finalizada la evasión, la mojarrita podrá recuperar el comportamiento de cardumen si todavía detecta compañeros.

## 4. Ausencia de compañeros

Si una mojarrita no detecta otras mojarritas:

- No debe permanecer inmóvil esperando encontrar compañeros.
- Debe continuar utilizando su movimiento habitual (`ROAM`) hasta detectar otra mojarrita.
- Al detectar compañeros, debe incorporarse gradualmente al comportamiento de cardumen.

No implementar todavía `COMFORT` ni `SURRENDER`. Esos estados requieren definiciones independientes.

## 5. Integración con la arquitectura

- Mantener la responsabilidad de cada sistema existente.
- Reutilizar `VisionSystem` para obtener información de compañeros y amenazas.
- Reutilizar `MovementController` para ejecutar los desplazamientos.
- Respetar las prioridades actuales de los estados.
- Evitar introducir un controlador monolítico o duplicar lógica de movimiento.
- El comportamiento debe aplicarse exclusivamente a las mojarritas.
- No modificar `APPROACH_PREY`, `CHASE`, `CHARGE`, `SEEK_FOOD`, `HungerSystem` ni `FeedingSystem`.

## 6. Configuración

Los parámetros necesarios para controlar el agrupamiento deben estar centralizados en la configuración de la especie, siguiendo el sistema de configuración existente.

No introducir valores dispersos en el código. Si se necesitan distancias o parámetros nuevos, utilizar valores iniciales razonables y documentarlos para su posterior ajuste.

No modificar los valores de velocidad habitual ni los parámetros de visión ya establecidos.

## 7. Validación

Verificar los siguientes escenarios:

1. Una mojarrita detecta otra y comienza a aproximarse gradualmente.
2. Varias mojarritas mantienen un agrupamiento sin superponerse.
3. El cardumen puede desplazarse por el acuario sin formar una agrupación rígida.
4. Una mojarrita aislada continúa con `ROAM`.
5. Una mojarrita aislada detecta otra y se incorpora al cardumen.
6. Una mojarrita detecta un depredador y prioriza `EVADE`.
7. Al terminar la evasión, puede recuperar el comportamiento de cardumen.
8. Las demás especies conservan sus comportamientos anteriores.

## 8. Restricciones

- No implementar comportamientos nuevos para dientudos o surubíes.
- No modificar las reglas de alimentación ni depredación.
- No introducir nuevas prioridades de IA.
- No implementar `COMFORT` ni `SURRENDER`.
- No alterar sistemas ajenos al alcance de esta tarea.

## 9. Entrega

Al finalizar:

- Informar los archivos modificados.
- Explicar brevemente cómo se integra el comportamiento con la arquitectura existente.
- Documentar los parámetros nuevos y sus valores iniciales.
- Ejecutar `npm run build`.
- Realizar pruebas de los escenarios indicados y comunicar sus resultados reales.
- Actualizar `CHANGELOG.md` y `TASKS.md` siguiendo el formato existente.

No realizar commit ni push. Esperar la revisión antes de continuar.

- [x] Instrucción incremental 09 (cardumen de mojarritas): integrado como rumbo deseado dentro de `ROAM`, usando contactos `COMPANION` de VisionSystem, separación por radios físicos, incorporación gradual y reintegro tras `EVADE`; sin nueva prioridad ni cambios en caza, alimentación u otras especies.
- Parámetros provisionales en `PROVISIONAL_FISH_VALUES.SCHOOL` (solo mojarrita): `cohesionDistance` 110, `separationMargin` 6, `cohesionWeight` 1, `separationWeight` 2.2, `inertiaWeight` 0.6 y `joinDuration` 900 ms. `cohesionDistance` escala con `scale`; los demás no. Pendientes de ajuste visual.

# Corrección puntual — Instrucción 09: Validación de separación del cardumen

## Objetivo

Completar la validación del comportamiento de cardumen implementado en la Instrucción 09, asegurando que la separación entre mojarritas funcione durante el movimiento real y no solamente en el cálculo del rumbo deseado.

## 1. Validación de separación física

Revisar `FishAIController.getSchoolHeading()`.

Actualmente, la separación funciona como una fuerza de dirección. Esto no garantiza por sí solo que dos peces no lleguen a superponerse durante su desplazamiento.

Comprobar mediante una simulación de varios pasos de actualización:

- Dos mojarritas que se aproximan.
- Dos mojarritas que comienzan superpuestas.
- Varias mojarritas agrupándose y desplazándose simultáneamente.
- Mojarritas con escalas diferentes.

La distancia entre centros debe respetar la suma de los radios efectivos de los peces.

Si se detectan superposiciones, corregir únicamente el cálculo de separación del cardumen, conservando el movimiento gradual y sin introducir un sistema general de colisiones.

No modificar la velocidad habitual ni los parámetros de otras especies.

## 2. Documentación

Actualizar `Documentation/CURRENT_STATE.md` para reflejar:

- Implementación del comportamiento de cardumen exclusivo de las mojarritas.
- Cohesión, separación e incorporación gradual.
- Reutilización de los contactos COMPANION de VisionSystem.
- Prioridad de EVADE y recuperación del cardumen.
- Parámetros provisionales pendientes de ajuste visual.

Mantener el formato y el contenido existente.

## 3. Restricciones

- No modificar la arquitectura general de IA.
- No introducir nuevas prioridades.
- No modificar CHASE, CHARGE, APPROACH_PREY, SEEK_FOOD, EVADE, hambre ni alimentación.
- No modificar el comportamiento de dientudos ni surubíes.
- No cambiar los valores provisionales sin una justificación técnica.
- No realizar refactorizaciones ajenas a esta corrección.

## 4. Validación y entrega

- Ejecutar `npm run build`.
- Ejecutar una prueba de movimiento real con varios pasos de actualización y varias mojarritas.
- Registrar las distancias mínimas observadas entre centros y los radios efectivos correspondientes.
- Verificar que EVADE siga teniendo prioridad.
- Actualizar `CURRENT_STATE.md`.
- Informar los archivos modificados y los resultados reales.

No afirmar que no existen superposiciones si la prueba no lo demuestra.

No realizar commit ni push. Detenerse y esperar revisión.

- [x] Corrección puntual Instrucción 09: separación del cardumen desde posiciones físicas reales; resultados conservados como antecedente, pero superados por la corrección final (no resolvía la superposición en el primer paso).
- Antecedente: con `separationCorrection` 0.5 la distancia mínima menos suma de radios tras estabilizar era 4.02 / 5.79 / 4.23 / 5.52 px, con solapamiento inicial en el primer paso; parámetro retirado en la corrección final.
- `EVADE` verificado: estado `evade` y cardumen inactivo ante amenaza; al finalizar puede reanudarse si hay compañeros visibles (verificación instrucción 09).

# Corrección final — Instrucción 09: Evitar superposiciones durante el movimiento

## Objetivo

Garantizar que las mojarritas no permanezcan ni atraviesen posiciones físicamente superpuestas durante el movimiento del cardumen.

## 1. Corregir la separación

Revisar `FishAIController.applySchoolSeparation()` y su integración con `getSchoolHeading()`.

Actualmente `separationCorrection = 0.5` permite que persista una superposición después de la primera actualización.

Corregir este comportamiento para que:

- La separación efectiva considere la suma de los radios de ambos peces.
- Una superposición inicial se resuelva dentro de la misma actualización.
- El desplazamiento posterior no vuelva a introducir una superposición.
- Se conserve el margen configurado cuando las condiciones del escenario lo permitan.
- La corrección respete los límites del acuario.

No resolver el problema simplemente aumentando la velocidad de separación.

## 2. Movimiento natural

Evitar que la corrección produzca saltos visibles en situaciones normales.

Priorizar la prevención de superposiciones durante el desplazamiento y utilizar la corrección posicional únicamente cuando sea necesaria.

No introducir un sistema general de colisiones ni modificar el movimiento de otras especies.

## 3. Pruebas obligatorias

Repetir la simulación con varios pasos de actualización:

1. Dos mojarritas inicialmente separadas que se aproximan.
2. Dos mojarritas inicialmente superpuestas.
3. Cinco mojarritas agrupándose.
4. Mojarritas con escalas diferentes.
5. Mojarritas cerca de los límites del acuario.
6. Cardumen desplazándose mientras mantiene la separación.

Registrar la distancia mínima entre centros y compararla con la suma de los radios efectivos en cada actualización, no solamente después de estabilizarse.

La prueba debe demostrar que no hay superposición durante el movimiento normal ni después de resolver una superposición inicial.

## 4. Restricciones

- No modificar los parámetros de cohesión ni la configuración de otras especies.
- No modificar EVADE, CHASE, CHARGE, hambre ni alimentación.
- No introducir nuevas prioridades de IA.
- No realizar refactorizaciones ajenas al problema.

## 5. Entrega

- Ejecutar `npm run build`.
- Informar resultados de las pruebas y distancias mínimas observadas.
- Actualizar CHANGELOG.md y CURRENT_STATE.md si corresponde.
- No realizar commit ni push. Esperar revisión.

- [x] Corrección final Instrucción 09: `applySchoolSeparation(fishes)` sustituye al ajuste fraccional por una pasada simultánea e iterativa al cierre de `FishAIController.update()`. Considera radios efectivos, margen, respiración determinista por par (`0-1.5 px` según ids) y límites del acuario; solo interviene si hay penetración y excluye peces en estados distintos de `ROAM`. `getSchoolHeading()` ya no corrige posiciones; cohesión y parámetros de otras especies sin cambios.
- Verificación final (distancia mínima menos suma de radios en cada actualización, 180-220 pasos): aproximación 8.44 px, superpuestas 91.00 px, grupo 6.00 px, escalas 0.7/1.3 6.01 px y límites 6.06 px. Cero superposiciones y cero salidas del acuario en todos los pasos, incluido el primero; el grupo se desplaza 56.50 px sin perder separación.
- Movimiento natural: desplazamiento máximo por paso sin superposición previa 0.99-2.10 px; la corrección de penetraciones iniciales se concentra en el primer paso. `EVADE` sigue prioritario; regresiones instrucción 09 23/23, instrucción 08 16/16; `cmd /c npm run build` OK.

# Instrucción 10 – Implementación del estado COMFORT

Implementar el comportamiento `COMFORT` para los peces, respetando la arquitectura actual del sistema de IA.

## Objetivo

Evitar que los peces estén en movimiento constante. Cada pez debe alternar naturalmente entre períodos de actividad y reposo, generando momentos de calma en el acuario.

## Comportamiento requerido

### 1. Alternancia entre actividad y reposo
- Cada pez debe tener su propio ciclo, independiente del resto.
- Alternar períodos variables de movimiento y reposo.
- Evitar que todos los peces entren en reposo o lo abandonen simultáneamente.
- Utilizar el mecanismo de aleatoriedad y configuración que ya emplea el proyecto.
- No introducir valores arbitrarios sin revisar primero las convenciones existentes.

### 2. Búsqueda de una zona de confort
- Las preferencias de cada especie deben orientar dónde prefiere descansar.
- No establecer una posición exacta ni un destino obligatorio.
- El pez no debe recorrer continuamente el acuario intentando alcanzar una ubicación ideal.
- Si se encuentra en una posición razonablemente cómoda, puede comenzar a descansar allí.

Preferencias previstas:
- Mojarrita: proximidad a otras mojarritas y escondites.
- Surubí: zonas de sombra.
- Dientudo: zonas profundas.

Si alguna preferencia depende de elementos del acuario que todavía no están implementados, no inventar sistemas ni dependencias nuevas. Mantener esa preferencia preparada para su integración futura.

### 3. Reposo
- Durante `COMFORT`, el pez debe permanecer prácticamente en el mismo lugar.
- Permitir pequeñas oscilaciones de posición y orientación para simular que sigue flotando.
- Estas oscilaciones no deben producir desplazamientos significativos ni acumular deriva.
- No utilizar el movimiento habitual de `ROAM` durante el reposo.

### 4. Interrupciones
El reposo debe interrumpirse cuando aparezca una necesidad prioritaria:

- Si el pez alcanza el umbral de hambre, debe abandonar `COMFORT` y continuar con el comportamiento de búsqueda de alimento.
- Si corresponde iniciar una conducta de caza, debe poder hacerlo.
- Si detecta una amenaza, `EVADE` debe prevalecer inmediatamente.
- Al finalizar la interrupción, el pez debe poder retomar su ciclo normal sin perder su funcionamiento.

**Importante:** si el pez no tiene hambre, debe ignorar el alimento detectado durante el reposo. No debe abandonar `COMFORT` simplemente porque haya comida disponible.

## Integración técnica

- Implementar `COMFORT` dentro de `FishAIController`, siguiendo el diseño actual de estados.
- Reutilizar `MovementController`, `VisionSystem` y los sistemas existentes cuando corresponda.
- Mantener separados el comportamiento de reposo y el movimiento habitual.
- Respetar las prioridades existentes, ajustando únicamente lo estrictamente necesario para que hambre y amenazas puedan interrumpir el reposo.
- No duplicar lógica de hambre, alimentación, visión o evasión.
- No modificar el comportamiento de cardumen de las mojarritas fuera de lo necesario para integrarlo con `COMFORT`.

## Restricciones

No implementar en esta instrucción:
- `SURRENDER`.
- Nuevas mecánicas de crecimiento.
- Nuevos sistemas de obstáculos, sombras o escondites.
- Cambios en las dietas o parámetros de caza.
- Modificaciones generales al comportamiento de `ROAM`.
- Cambios en otras especies que no sean necesarios para integrar el nuevo estado.

## Verificación

Comprobar mediante pruebas que:

1. Los peces alternan entre movimiento y reposo.
2. Los ciclos son independientes y no están sincronizados.
3. Durante el reposo, las oscilaciones no producen desplazamiento significativo.
4. Las preferencias de especie orientan el descanso sin exigir posiciones exactas.
5. Un pez sin hambre ignora el alimento durante el reposo.
6. Al alcanzar el umbral de hambre, abandona el reposo.
7. `EVADE` interrumpe inmediatamente `COMFORT`.
8. Las conductas de caza siguen funcionando correctamente.
9. Las mojarritas conservan el comportamiento de cardumen.
10. No aparecen regresiones en los estados de IA existentes.

Antes de implementar, revisar `CURRENT_STATE.md`, las configuraciones actuales y el funcionamiento real de las transiciones.

Si falta alguna decisión o configuración indispensable, informar el problema antes de inventar valores o ampliar el alcance.

Actualizar `CURRENT_STATE.md` y `CHANGELOG.md` con los cambios realizados.

Entregar un resumen de archivos modificados, decisiones técnicas, pruebas ejecutadas y resultados. No realizar commit ni push.

## Compleción

- Implementado `COMFORT` con ciclos independientes, reposo anclado y preferencias por especie.
- Parámetros agregados bajo `PROVISIONAL_FISH_VALUES.COMFORT` con aprobación previa.
- Verificación: 10/10 comprobaciones, regresiones 23/23 y 16/16, separación sin superposiciones ni salidas del acuario y build correcto.
- Documentación actualizada en `CURRENT_STATE.md` y `CHANGELOG.md`.
- Sin commit ni push.

# Corrección de Instrucción 10 – Estado COMFORT

Corregir los siguientes problemas detectados en el commit `79b7c47c76ccd628a11b911ac6707ffc0189f4ea`.

No reestructurar el sistema de IA ni modificar comportamientos que ya funcionan correctamente.

## 1. Preferencias de descanso no obligatorias

Revisar `FishAIController.isComfortPlaceAcceptable()` y `shouldStartComfort()`.

Las preferencias de cada especie deben influir en la elección de una ubicación cómoda, pero nunca impedir indefinidamente que un pez descanse.

Corregir estos casos:

- **Mojarrita:** la proximidad a otras mojarritas debe favorecer el descanso, pero no debe exigir la presencia de compañeras visibles. Una mojarrita sola también debe poder descansar.
- **Surubí:** mantener la preferencia por zonas de sombra preparada para una futura integración. No inventar zonas de sombra ni exigirlas mientras no existan.
- **Dientudo:** mantener la preferencia por zonas profundas como orientación, pero evitar que el límite de profundidad sea un requisito absoluto para descansar.

Si las preferencias no están disponibles o no pueden evaluarse, permitir el descanso en la ubicación actual.

No implementar movimiento adicional para alcanzar posiciones ideales. No introducir nuevos sistemas de sombras, escondites o navegación.

## 2. Oscilación de orientación durante el reposo

En `MovementController.updateComfort()` agregar pequeñas oscilaciones de orientación además de las oscilaciones de posición existentes.

Requisitos:
- Utilizar un movimiento suave, periódico y acotado.
- Evitar giros bruscos o rotaciones excesivas.
- No modificar la dirección de movimiento habitual ni producir desplazamiento adicional.
- Mantener el comportamiento independiente para cada pez.
- Utilizar parámetros configurables y coherentes con la configuración actual de COMFORT.
- Evitar que la orientación acumule deriva al finalizar el reposo.

Revisar cómo se representa actualmente la orientación de los peces y modificar la propiedad correcta. No asumir que rotar el objeto visual es equivalente a modificar el rumbo interno del `MovementController`.

## 3. Restricciones

No modificar:
- Duraciones ni probabilidades de los ciclos ya implementados.
- Prioridades de los estados.
- Sistemas de hambre, alimentación, visión o caza.
- Comportamiento de evasión.
- Comportamiento de cardumen, salvo que sea indispensable para corregir una regresión causada por estos cambios.
- Configuraciones de otras conductas.

No implementar `SURRENDER`.

## 4. Verificación

Agregar o ajustar pruebas para comprobar:

1. Una mojarrita sola puede entrar en reposo.
2. Una mojarrita acompañada puede descansar sin exigir una distancia exacta.
3. El surubí puede descansar aunque no existan zonas de sombra.
4. El dientudo puede descansar fuera de su zona preferida.
5. Las preferencias siguen influyendo cuando hay información disponible.
6. Las oscilaciones de posición continúan siendo pequeñas y acotadas.
7. La orientación oscila suavemente durante el reposo.
8. Al abandonar COMFORT, no queda una rotación acumulada ni un rumbo alterado indebidamente.
9. El hambre y EVADE siguen interrumpiendo COMFORT correctamente.
10. No hay regresiones en ROAM, cardumen, persecución ni CHARGE.

Actualizar `CURRENT_STATE.md` y `CHANGELOG.md`.

Entregar un resumen de los archivos modificados, las pruebas ejecutadas y sus resultados.

No realizar commit ni push. No ampliar el alcance.

## Compleción

- Preferencias de descanso convertidas en influencia acotada por `preferencePatience`, sin requisitos absolutos ni movimiento adicional.
- Oscilación de orientación visual agregada bajo `ORIENTATION_OSCILLATION`, sin alterar facing ni rumbos internos, con reset al salir de `COMFORT`.
- Verificación: 10/10 comprobaciones, regresiones 23/23 y 16/16, separación sin superposiciones ni salidas del acuario y build correcto.
- Documentación actualizada en `CURRENT_STATE.md` y `CHANGELOG.md`.
- Sin commit ni push.

# Instrucción incremental 11 — Implementar SURRENDER

## Objetivo

Implementar el estado `SURRENDER` para los peces que sean presas potenciales de otros peces, integrándolo con la evasión y el movimiento existentes.

Antes de modificar código, leer `Documentation/CURRENT_STATE.md` y consultar `Documentation/ARCHITECTURE.md`, además de inspeccionar la implementación actual de `EVADE`, `COMFORT`, `VisionSystem` y `MovementController`.

## Comportamiento aprobado

1. Un pez comienza intentando escapar mediante `EVADE`.
2. Si permanece en `EVADE` durante su tiempo de resistencia y el depredador continúa visible en su campo de visión, entra en `SURRENDER`.
3. No se debe exigir una medición adicional de distancia recorrida ni una fórmula de probabilidad: el disparador aprobado es el tiempo transcurrido y la presencia visible de la amenaza.
4. Durante `SURRENDER`, el pez deja de intentar escapar y permanece prácticamente inmóvil, con pequeñas oscilaciones de posición y orientación similares a `COMFORT`.
5. La rendición tiene duración fija, configurable por especie. No termina anticipadamente porque el depredador se aleje.
6. Al finalizar:
   - Si hay un depredador visible que continúa siendo una amenaza, vuelve a `EVADE`.
   - Si no hay una amenaza visible, vuelve a `ROAM`.
7. La rendición no consume automáticamente al pez. Un depredador puede capturarlo mediante las reglas habituales de dieta y contacto físico.

## Configuración provisional

Centralizar los parámetros en `PROVISIONAL_FISH_VALUES.SURRENDER`, siguiendo el patrón de `COMFORT`.

| Especie | Resistencia en EVADE | Duración SURRENDER |
|---|---:|---:|
| Mojarrita | 1600 ms | 3000 ms |
| Dientudo | 1900 ms | 3500 ms |
| Surubí | 2200 ms | 4000 ms |

Oscilación provisional durante la rendición:
- Posición: amplitud de 1.5 px y período de 2200 ms.
- Orientación visual: amplitud de 0.05 rad y período de 2800 ms.

Los tiempos son independientes de la escala individual. La amplitud de posición puede derivarse con la escala siguiendo el criterio de `COMFORT`.

Todos estos valores deben quedar identificados como provisionales y ser fáciles de ajustar.

## Integración técnica

### 1. Configuración y datos

- Reemplazar el `surrenderDuration: null` existente por una configuración estructurada para SURRENDER.
- Exponer los parámetros necesarios mediante `deriveFishStats()`.
- Agregar el estado temporal `transient.surrender` en `fishData.js`, con los campos que necesite la implementación: actividad, temporizador, duración, amenaza asociada y ancla de oscilación.
- Mantener separados los datos temporales de los persistentes.

### 2. FishAIController

- Integrar la transición desde `updateEvasionState()` sin duplicar el sistema de evasión.
- Utilizar los contactos `THREAT` visibles de `VisionSystem`.
- No iniciar la rendición si el tiempo de resistencia no está configurado con un valor positivo o si no existe una amenaza visible.
- Al comenzar SURRENDER, finalizar correctamente la evasión activa y limpiar sus temporizadores y boost, sin ejecutar una transición intermedia a `ROAM`.
- Evitar que la detección continua del mismo depredador reactive `EVADE` inmediatamente mientras el pez está rendido.
- Actualizar el temporizador de SURRENDER independientemente de la visibilidad de la amenaza, para respetar su duración fija.
- Al terminar, consultar nuevamente las amenazas visibles y realizar la transición correspondiente.
- Evitar que `COMFORT`, alimentación, caza o cardumen sobrescriban indebidamente el estado de rendición.
- Mantener `EVADE` como estado de mayor prioridad.

### 3. MovementController

- Incorporar un método específico para el movimiento de rendición.
- Mantener al pez prácticamente inmóvil mediante oscilaciones pequeñas, acotadas y sin deriva acumulada.
- Incorporar oscilación visual de orientación sin modificar el rumbo interno (`heading`, `targetHeading` u `orientation`).
- Respetar los límites del acuario.
- Reiniciar correctamente la rotación visual y el ancla al salir de SURRENDER.
- No reutilizar el estado `COMFORT`: son comportamientos distintos.

### 4. Captura y dietas

- No modificar `FISH_DIETS`, `canConsumeFish()` ni las reglas de CHASE/CHARGE.
- Un pez en SURRENDER debe continuar siendo detectable y capturable por un depredador compatible.
- La captura debe seguir requiriendo compatibilidad de dieta y contacto físico real.
- No permitir que la rendición elimine peces ni otorgue consumo automáticamente.

### 5. Prioridades

Conservar el orden ya definido:

`EVADE > SURRENDER > COMFORT > CHARGE > CHASE > APPROACH_PREY > SEEK_FOOD > ROAM`

No modificar las prioridades de los demás estados.

## Pruebas requeridas

Verificar, como mínimo:

1. Cada especie utiliza sus propios tiempos configurados.
2. No se activa SURRENDER antes de completar la resistencia.
3. Se activa cuando vence la resistencia y la amenaza sigue visible.
4. No se activa si la amenaza deja de ser visible antes del disparador.
5. SURRENDER mantiene su duración fija aunque la amenaza desaparezca.
6. Al terminar, vuelve a EVADE si la amenaza continúa visible.
7. Al terminar, vuelve a ROAM si no hay amenaza visible.
8. Las oscilaciones son pequeñas, acotadas y no producen deriva.
9. La rotación visual se reinicia correctamente.
10. EVADE puede interrumpir cualquier comportamiento de menor prioridad.
11. Un depredador compatible puede consumir físicamente un pez rendido.
12. Un depredador incompatible no puede consumirlo.
13. No se producen regresiones en COMFORT, cardumen, CHASE ni CHARGE.

Ejecutar las pruebas automatizadas existentes y `npm run build`. Informar cuáles se ejecutaron realmente y sus resultados.

## Documentación y cierre

Actualizar:
- `Documentation/CURRENT_STATE.md`
- `Documentation/CHANGELOG.md`
- `Documentation/TASKS.md`

Informar archivos modificados, parámetros provisionales, pruebas ejecutadas y limitaciones detectadas.

**No realizar commit ni push.**

## Cierre de la Instrucción 11

- Implementado `PROVISIONAL_FISH_VALUES.SURRENDER`, config `surrender` y `stats.surrender`; `surrenderDuration: null` reemplazado.
- Agregado `transient.surrender` en `fishData.js`.
- `FishAIController` integra transición desde evasión, ignora la misma amenaza durante rendición, permite interrupción por amenaza distinta, mantiene temporizador independiente y vuelve a `EVADE`/`ROAM` según amenaza visible.
- `MovementController` agrega movimiento de rendición con oscilaciones acotadas, sin deriva y sin modificar rumbos; reinicia rotación y ancla al salir.
- Pruebas ejecutadas: script Node ad-hoc de SURRENDER 16/16; COMFORT 10/10; cardumen 23/23; separación sin superposiciones ni salidas del acuario; captura/CHARGE 16/16; `cmd /c npm run build` correcto con advertencia de chunk >500 kB.
- Documentación actualizada en `CURRENT_STATE.md` y `CHANGELOG.md`.
- Sin commit ni push.

# Instrucción incremental 12 — Implementar sistema de crecimiento

## Objetivo

Implementar el crecimiento individual de los peces mediante la acumulación del peso efectivo de las entidades consumidas.

Antes de modificar código, leer:
- `Documentation/CURRENT_STATE.md`
- `Documentation/ARCHITECTURE.md`
- `src/config/constants.js`
- `src/config/fishConfig.js`
- `src/entities/fishData.js`
- `src/entities/EntityManager.js`
- `src/systems/FeedingSystem.js`
- `src/systems/HungerSystem.js`
- `src/ai/FishAIController.js`
- `src/scenes/GameScene.js`

Inspeccionar también el flujo actual de creación, consumo y eliminación de alimento y peces.

## 1. Reglas funcionales obligatorias

### Etapas

Mantener el orden existente:

`LARV → JUVENILE → ADULT → OLD`

No cambiar los identificadores internos actuales ni las reglas de dieta.

### Escala individual

- Cada pez recibe una escala aleatoria entre `0.70` y `1.30`.
- Cada alimento base también recibe una escala aleatoria dentro del mismo rango.
- La generación debe tener dos decimales.
- La escala se determina al crear la entidad y permanece constante durante toda su existencia.
- No volver a generar ni modificar la escala durante una evolución.

Modificar la generación actual de escala de los peces, que hoy utiliza precisión continua.

### Peso efectivo

Para peces y alimento base:

`pesoEfectivo = pesoBase × escalaIndividual`

- Cada especie debe tener pesos base configurables para cada etapa.
- El alimento base debe tener un peso base configurable.
- El peso efectivo de un pez representa su peso corporal durante la etapa actual.
- El peso corporal permanece constante durante toda la etapa.
- Solo cambia cuando el pez evoluciona, aplicando el peso base de la nueva etapa y su escala original.

### Progreso de crecimiento

Utilizar `persistent.growthProgress`, que ya existe en `fishData.js`.

Esta variable almacena exclusivamente el peso efectivo de alimento ingerido, no el peso corporal del pez.

Aportes:
- Alimento base: suma el `100%` de su peso efectivo.
- Presa consumida: suma el `50%` de su peso efectivo.

Ejemplo de presa:
- Peso base: 100 g.
- Escala de la presa: 0.85.
- Peso efectivo: 85 g.
- Aporte al crecimiento del depredador: 42.5 g.

La presa desaparece completamente al ser consumida, como ocurre actualmente.

No sumar el peso de la presa al peso corporal del depredador.

### Requisito para evolucionar

El umbral de crecimiento corresponde al peso base configurado para la etapa actual, multiplicado por la escala individual del pez.

Ejemplo:
- Umbral base de la etapa: 100 g.
- Escala del pez: 0.85.
- Requisito efectivo: 85 g de alimento ingerido.

Al alcanzar o superar el umbral:
1. Cambiar inmediatamente a la etapa siguiente.
2. Actualizar el peso corporal efectivo según el peso base de la nueva etapa y la misma escala.
3. Reiniciar `persistent.growthProgress` a cero.
4. Descartar cualquier excedente de alimento acumulado.
5. Aplicar inmediatamente las reglas de dieta correspondientes a la nueva etapa.

No conservar excedentes ni permitir que una misma ingesta provoque varias evoluciones consecutivas.

La etapa `OLD` es definitiva: el pez permanece en ella y deja de acumular progreso de crecimiento.

## 2. Integración con el consumo existente

Implementar una responsabilidad centralizada para registrar el alimento ingerido y evaluar la evolución. Preferir un `GrowthSystem` independiente, integrado con los sistemas existentes.

### Alimento base

Integrar el registro en el flujo exitoso de `FeedingSystem.tryConsume()`.

Solo registrar crecimiento cuando el alimento haya sido validado y consumido realmente. No registrar alimento si falla la recuperación de hambre o no se puede completar el consumo.

### Depredación

Integrar el registro en `FishAIController.tryConsumePrey()`.

Utilizar el objeto de presa real recuperado desde `EntityManager`, antes de eliminarlo, para obtener su peso efectivo.

Solo registrar el aporte después de confirmar que la presa fue eliminada correctamente.

El aporte será el 50% de su peso efectivo.

No alterar:
- Selección de presas.
- Compatibilidad de dietas.
- Percepción y recuperación visual.
- Secuencia `APPROACH_PREY → CHASE → CHARGE`.
- Requisitos de contacto físico para consumir.
- Recuperación de hambre actual.
- Comportamientos de EVADE, SURRENDER, COMFORT y cardumen.

### Hambre

Mantener hambre y crecimiento como estadísticas independientes.

No derivar la recuperación de hambre del peso ingerido ni modificar las fórmulas actuales de `HungerSystem`.

## 3. Configuración

Centralizar los pesos base en `fishConfig.js`:

- Peso base por especie y etapa.
- Peso base del alimento base.
- Fórmulas de peso efectivo y umbral de crecimiento.

No compartir una única tabla de pesos entre especies: cada especie debe poder tener valores propios para las cuatro etapas.

**Importante:** los valores definitivos de peso todavía no están definidos. No inventar valores ni umbrales.

Conservar los valores existentes únicamente cuando estén identificados como provisionales y sean compatibles con la nueva estructura. Para valores sin definición, utilizar `null` y manejar la ausencia de configuración de forma segura:
- No producir `NaN` ni valores inválidos.
- No evolucionar si el umbral no está configurado.
- No registrar aportes nutricionales si el peso efectivo de la entidad consumida no puede calcularse válidamente.
- Mantener funcionando el resto del juego.

La configuración debe permitir incorporar los valores definitivos posteriormente sin reescribir los sistemas.

## 4. Datos y arquitectura

- Mantener la escala y el progreso en datos persistentes del pez.
- Evitar duplicar peso efectivo o umbrales como datos mutables si pueden obtenerse mediante `fish.stats`.
- Extender `deriveFishStats()` para exponer los valores efectivos necesarios.
- El sistema de crecimiento debe recibir el peso ingerido como dato calculado por la entidad consumida, no volver a calcularlo mediante fórmulas duplicadas.
- Mantener responsabilidades separadas: `FeedingSystem` valida y consume alimento; `FishAIController` coordina la depredación; `GrowthSystem` registra progreso y gestiona evolución.
- El alimento base debe almacenar su escala individual y permitir calcular su peso efectivo.
- No introducir persistencia de partida ni modificar el guardado actual.

No inventar una fórmula para modificar el tamaño visual del sprite al evolucionar. Mantener el comportamiento visual existente hasta que se definan las dimensiones por etapa.

## 5. Pruebas requeridas

Realizar verificaciones específicas para:

1. Generación de escalas de peces con dos decimales y dentro de los límites.
2. Generación de escalas de alimento base con dos decimales y dentro de los límites.
3. Escala constante después de evolucionar.
4. Cálculo correcto del peso efectivo de peces.
5. Cálculo correcto del peso efectivo del alimento base.
6. Alimento base aporta el 100% de su peso efectivo.
7. Presa aporta el 50% de su peso efectivo.
8. El peso corporal no cambia durante una misma etapa.
9. El umbral de crecimiento considera la escala del consumidor.
10. Evolución inmediata al alcanzar el umbral.
11. Reinicio del progreso a cero y descarte del excedente.
12. Aplicación inmediata de la dieta de la nueva etapa.
13. La etapa OLD no acumula progreso ni vuelve a evolucionar.
14. Consumos fallidos no generan progreso.
15. Una presa no genera progreso duplicado ni puede consumirse dos veces.
16. Configuración `null` no genera errores ni evoluciones incorrectas.

Ejecutar regresiones de alimentación, caza, captura, visión, cardumen, COMFORT, EVADE y SURRENDER.

Ejecutar `npm run build`.

Si no existen pruebas automatizadas formales para estos sistemas, utilizar verificaciones reproducibles mediante scripts Node sin incorporar dependencias de testing innecesarias.

## 6. Documentación

Actualizar:
- `Documentation/CURRENT_STATE.md`
- `Documentation/ARCHITECTURE.md`
- `Documentation/CHANGELOG.md`
- `Documentation/TASKS.md`

Documentar las reglas implementadas, las configuraciones todavía pendientes y las pruebas realmente ejecutadas.

## Restricciones

- No modificar reglas de dieta ni compatibilidad de depredación.
- No modificar comportamientos ya aprobados.
- No inventar valores nutricionales ni pesos base.
- No implementar nuevas mecánicas de hambre.
- No implementar guardado de progreso.
- No cambiar la economía ni el HUD.
- No realizar commit ni push.

## Entrega

Al finalizar, informar:
1. Archivos modificados.
2. Arquitectura y flujo de crecimiento implementados.
3. Valores configurados y valores pendientes.
4. Pruebas ejecutadas y resultados.
5. Resultado de `npm run build`.
6. Problemas encontrados o limitaciones pendientes.

Detenerse al terminar la implementación y esperar revisión.

## Estado final

- Implementación completada sin commit ni push.
- Archivos modificados: `src/config/fishConfig.js`, `src/entities/fishData.js`, `src/systems/FeedingSystem.js`, `src/ai/FishAIController.js`, `src/ai/systemRoles.js`, `src/scenes/GameScene.js`, `Documentation/CURRENT_STATE.md`, `Documentation/ARCHITECTURE.md`, `Documentation/CHANGELOG.md` y `Documentation/TASKS.md`.
- Archivos creados: `src/entities/foodData.js` y `src/systems/GrowthSystem.js`.
- Arquitectura: `GrowthSystem` centraliza `growthProgress` y la evolución; `FeedingSystem` y `FishAIController` solo registran aportes después de consumir/eliminar la entidad; `GameScene` conecta el sistema con alimentación, IA y dependencias.
- Flujo: alimento base y presas exponen peso efectivo; el pez acumula el 100 % o el 50 % según origen; al alcanzar `growthThreshold` cambia de etapa, actualiza peso corporal por configuración y escala, reinicia progreso, descarta excedente y aplica la dieta de la nueva etapa.
- Valores configurados: escala `0.70-1.30` con dos decimales, ratios `FOOD: 1` y `PREY: 0.5`, pesos base de larva `1` por especie como valor provisional heredado.
- Valores pendientes: `BASE_FOOD_WEIGHT`, pesos base de `JUVENILE`, `ADULT` y `OLD`, y balance de crecimiento; permanecen en `null` para no inventar valores.
- Pruebas: script Node de crecimiento 18/18; datos/etapas OK; SURRENDER 16/16; COMFORT 10/10; cardumen 23/23; separación sin solapamientos ni salidas del acuario; captura/CHARGE 16/16.
- Build: `cmd /c npm run build` correcto, con advertencia de chunk >500 kB por Phaser; `dist/` restaurado después de la verificación.
- Limitación pendiente: sin pesos base definitivos, el crecimiento se detiene tras la primera evolución; no se modifica hambre, economía, HUD ni guardado.

# Instrucción — Etapa 13: Hambre y supervivencia (muerte de peces)

## Objetivo

Completar el sistema de supervivencia para que un pez muera cuando se agote su temporizador, ejecute una animación de ascenso y sea eliminado definitivamente.

Trabajar sobre la arquitectura y el código existentes. No reescribir los sistemas de hambre, alimentación, IA o movimiento.

## 1. Temporizador de supervivencia

Modificar `HungerSystem`:

- El temporizador comienza cuando el hambre alcanza `hungerSeekThreshold`.
- Una vez iniciado, avanza continuamente, independientemente del estado de comportamiento del pez.
- No debe depender de `isSeekingFood`.
- Al consumir alimento correctamente, el temporizador se reinicia.
- Si después de recuperarse el pez continúa por debajo del umbral de búsqueda, el temporizador vuelve a avanzar.
- Si recupera suficiente hambre para superar el umbral, permanece inactivo hasta que vuelva a alcanzarlo.
- Cuando alcanza `survivalMaxDuration`, informa que el pez debe morir.

Mantener la validación actual de parámetros. Si la configuración de hambre o supervivencia es `null` o inválida, el sistema correspondiente permanece inactivo.

## 2. Estado de muerte

Representar la muerte mediante un estado de ciclo de vida independiente de `behaviorState`.

- Un pez vivo puede pasar a muerto una sola vez.
- La transición es irreversible desde el agotamiento del temporizador.
- El estado de muerte debe prevalecer sobre todos los comportamientos de IA.
- Un pez muerto no puede alimentarse, cazar, evadir amenazas, participar del cardumen ni cambiar de comportamiento.
- No debe poder ser consumido como presa durante la animación.
- No agregar `DEAD` a `behaviorStates.js`: la muerte no es un comportamiento, sino un estado terminal de la entidad.

## 3. Animación de muerte

Implementar la animación utilizando el sprite existente.

Al comenzar la muerte:

- Interrumpir inmediatamente el movimiento y la IA habituales.
- Detener cualquier temporizador o comportamiento que ya no corresponda.
- Iniciar simultáneamente el giro y el ascenso.

Parámetros provisionales centralizados:

- Rotación total: 180 grados.
- Duración del giro: 700 ms.
- Velocidad de ascenso: 35 píxeles por segundo.

El pez debe girar gradualmente mientras asciende, hasta quedar panza arriba. El giro no debe repetirse ni acumular rotación indefinidamente.

El ascenso debe ser vertical y continuar hasta alcanzar la superficie del acuario. No debe quedar limitado por la restricción habitual de movimiento que impide salir del área de juego.

## 4. Eliminación definitiva

Cuando el pez alcance la superficie:

- Eliminar su sprite.
- Retirarlo de `EntityManager`.
- Retirarlo de `MovementController`.
- Evitar que queden referencias activas en los sistemas de IA o visión.

La eliminación debe ocurrir una sola vez y no debe dejar referencias inválidas.

No implementar un sistema general de ciclo de vida de entidades ni modificar la gestión de alimentos.

## 5. Integración

Revisar especialmente:

- `HungerSystem.js`
- `FishAIController.js`
- `MovementController.js`
- `GameScene.js`
- `EntityManager.js`
- `fishData.js`
- `fishConfig.js`

Mantener las responsabilidades existentes. La animación debe utilizar el controlador de movimiento o una responsabilidad específica bien delimitada, sin mezclarla con los comportamientos habituales.

No modificar las reglas de crecimiento, dietas, caza, evasión, COMFORT, SURRENDER ni cardumen, salvo los controles necesarios para impedir interacciones con peces muertos.

Mantener los valores de hambre y supervivencia actualmente en `null`. No inventar valores de balance ni activar artificialmente el sistema.

## 6. Pruebas y validación

Comprobar al menos:

1. El temporizador comienza al alcanzar el umbral de hambre.
2. Avanza durante ROAM, SEEK_FOOD, EVADE, COMFORT y SURRENDER.
3. No se reinicia por cambiar de comportamiento.
4. Se reinicia únicamente al consumir alimento correctamente.
5. Si el pez continúa hambriento después de comer, vuelve a acumular supervivencia.
6. Si recupera suficiente hambre, el temporizador queda inactivo.
7. Al agotarse, la muerte comienza inmediatamente y no puede revertirse.
8. El pez deja de participar en IA, visión, alimentación y caza.
9. El giro alcanza exactamente 180 grados.
10. El ascenso continúa hasta la superficie, incluso si el giro ya terminó.
11. El pez se elimina correctamente al alcanzar la superficie.
12. No quedan referencias ni entradas residuales.
13. Los parámetros `null` mantienen el sistema inactivo.
14. No se producen regresiones en los sistemas existentes.

Ejecutar las pruebas disponibles y `npm run build`. Informar cuáles se ejecutaron realmente y sus resultados.

## Restricciones

- No realizar commits.
- No modificar documentación ajena a esta implementación.
- No avanzar a la etapa 14.
- No implementar mecánicas de consumo de cadáveres.
- No introducir valores de balance adicionales.

Al finalizar, presentar archivos modificados, responsabilidades implementadas, pruebas ejecutadas y posibles problemas pendientes. Esperar revisión antes de realizar cualquier otra tarea.

# Instrucción 14 — Operación centralizada de consumo

## Objetivo

Implementar una operación única y compartida para consumir alimento base y presas. El objetivo es evitar duplicaciones, mantener consistentes los efectos del consumo y centralizar las validaciones.

## 1. Nuevo ConsumptionSystem

Crear `ConsumptionSystem` dentro de `src/systems/`.

Será responsable de coordinar la operación de consumo para ambos tipos de objetivos:

- Alimento base.
- Peces compatibles como presas.

`FeedingSystem` y `FishAIController` deben delegar en este sistema la operación final de consumo. Pueden conservar sus responsabilidades actuales de búsqueda, selección de objetivos, compatibilidad y detección de contacto.

No duplicar la lógica de consumo entre ambos sistemas.

## 2. Validaciones

Antes de ejecutar un consumo, validar:

1. Que el consumidor exista y permanezca en estado `ALIVE`.
2. Que el objetivo exista y siga activo en su repositorio correspondiente.
3. Que el objetivo sea compatible con la dieta del consumidor.
4. Que el objetivo no haya sido consumido previamente.

Una operación exitosa debe impedir que otra invocación vuelva a consumir el mismo objetivo.

La operación debe ser síncrona. No introducir procesos asíncronos ni mecanismos de concurrencia innecesarios.

## 3. Operación de consumo

Cuando todas las validaciones sean correctas:

1. Registrar el objetivo como consumido para impedir duplicaciones.
2. Retirar el objetivo de su repositorio.
3. Destruir su representación visual.
4. Obtener el peso efectivo del objetivo.
5. Registrar el progreso de crecimiento.
6. Reiniciar el temporizador de hambre del consumidor a su valor base.
7. Reiniciar el temporizador de supervivencia.
8. Activar `COMFORT` en el consumidor, comenzando directamente en la fase `rest`.

La eliminación de una presa debe conservar la limpieza de referencias existente en `GameScene.removeFish()`: `EntityManager`, `MovementController`, `VisionSystem` y referencias de IA. No duplicar ni omitir esa limpieza.

El consumo no debe fallar porque el crecimiento no pueda avanzar por falta de configuración, umbral inválido o porque el pez ya sea `OLD`. El crecimiento es un efecto posterior opcional, no una condición para consumir.

## 4. Peso ingerido

Mantener las reglas existentes:

- Alimento base: 100% de su peso efectivo.
- Presa: 50% de su peso efectivo.

Utilizar `GROWTH_INTAKE_RATIO` y `GrowthSystem.registerIntake()` existentes. No modificar las reglas de crecimiento.

El peso ingerido no debe modificar la cantidad de hambre recuperada.

## 5. Recuperación del hambre

Simplificar la recuperación para que, después de cualquier consumo exitoso, el hambre vuelva a su valor base (`hungerMax`).

- Reiniciar `hungerTimer`.
- Reiniciar `survivalTimer`.
- No utilizar `hungerRecoveryAmount` para calcular la recuperación.
- No aplicar recuperación proporcional al peso ingerido.

Mantener las reglas de muerte y supervivencia aprobadas en la etapa 13.

## 6. Integración con COMFORT

Tras consumir correctamente, el consumidor debe entrar inmediatamente en `COMFORT`, comenzando directamente en la fase `rest`.

Respetar los estados prioritarios existentes. La activación de COMFORT no debe sobrescribir `EVADE` ni `SURRENDER` si alguno permanece activo.

Revisar especialmente el flujo posterior a la captura de presas: `resolvePostHuntState()` no debe reemplazar el estado `COMFORT` después de un consumo exitoso.

No modificar la duración, las preferencias ni las oscilaciones ya implementadas para COMFORT.

## 7. Integración de sistemas

- `FeedingSystem`: conserva la detección y selección de alimento base, pero delega el consumo.
- `FishAIController`: conserva la detección de presas y validación de contacto físico, pero delega el consumo.
- `GameScene`: instancia e inyecta `ConsumptionSystem` y proporciona los mecanismos necesarios para retirar alimento o peces, reutilizando la limpieza existente.
- `GrowthSystem`: no requiere cambios funcionales.
- `HungerSystem`: adaptar la recuperación para reiniciar el hambre a su valor base.

Evitar dependencias circulares y no trasladar responsabilidades de IA, visión o movimiento al nuevo sistema.

## 8. Restricciones

- No modificar las reglas de dieta.
- No modificar distancias ni condiciones de contacto.
- No modificar el sistema de crecimiento.
- No modificar las prioridades de estados.
- No modificar las reglas de muerte.
- No agregar inventarios, historial persistente ni telemetría.
- No introducir nuevas mecánicas ni parámetros de balance.
- Mantener los sistemas existentes y limitar los cambios a la centralización del consumo y sus integraciones.

## 9. Verificación

Comprobar al menos estos casos:

1. Consumo exitoso de alimento base.
2. Consumo exitoso de una presa.
3. Un objetivo no puede consumirse dos veces.
4. Un objetivo inexistente o inactivo no produce efectos.
5. Un consumidor muerto no puede consumir.
6. Una dieta incompatible impide el consumo.
7. El alimento base aporta el 100% del peso efectivo al crecimiento.
8. Una presa aporta el 50% del peso efectivo al crecimiento.
9. El hambre vuelve a `hungerMax` tras ambos tipos de consumo.
10. El temporizador de supervivencia se reinicia tras ambos tipos de consumo.
11. Un consumo exitoso activa COMFORT directamente en `rest`.
12. El flujo posterior a una captura no sobrescribe COMFORT.
13. Los estados prioritarios conservan su comportamiento.
14. La eliminación de presas limpia todas las referencias correspondientes.
15. Si el crecimiento no está configurado o el pez es OLD, el consumo sigue siendo válido.

Ejecutar las pruebas disponibles y `npm run build`. Informar qué verificaciones se ejecutaron realmente, sus resultados y cualquier limitación encontrada.

No realizar commit ni push. Esperar revisión.

# Instrucción 15 — Requisitos aleatorios de crecimiento

## Objetivo

Modificar el sistema de crecimiento existente para que cada pez genere un requisito de crecimiento individual y persistente, que aumente aleatoriamente al evolucionar.

No reimplementar el sistema de crecimiento ni modificar sus reglas de consumo.

## 1. Requisito persistente

Incorporar un dato persistente en cada pez para almacenar su requisito actual de crecimiento.

- Inicializarlo al crear el pez utilizando el requisito base de su etapa inicial y su escala individual.
- El valor debe permanecer asociado al pez durante toda su vida.
- No volver a sortearlo al consultar estadísticas, actualizar la IA, guardar o cargar datos.
- No duplicar valores derivados innecesariamente.

## 2. Incremento al evolucionar

Cuando `GrowthSystem.registerIntake()` confirme una evolución:

1. Obtener el requisito de crecimiento actual del pez.
2. Generar un multiplicador aleatorio entre `1.05` y `1.30`.
3. Multiplicar el requisito actual por ese multiplicador.
4. Redondear el resultado hacia arriba con `Math.ceil()`.
5. Persistir el nuevo requisito.
6. Actualizar la etapa y reiniciar `growthProgress` como ya sucede actualmente.

El cálculo debe utilizar siempre el requisito anterior del mismo pez, no un peso base fijo ni un valor recalculado desde la etapa.

Cada evolución debe producir un único sorteo. No debe existir la posibilidad de volver a sortear por una misma transición.

## 3. Integración con estadísticas

Adaptar `deriveFishStats()` o la estructura correspondiente para que `stats.growthThreshold` exponga el requisito persistente actual.

Mantener `stats.effectiveWeight` derivado de la configuración de especie, etapa y escala individual.

No confundir el peso corporal efectivo con el requisito acumulativo de crecimiento: son valores independientes.

## 4. Restricciones

- No modificar las proporciones de ingesta: alimento base 100%, presa 50%.
- No modificar la recuperación de hambre ni supervivencia.
- No modificar dietas ni reglas de consumo.
- No modificar la escala individual.
- No modificar las etapas ni su orden.
- `OLD` sigue siendo definitivo y no genera nuevos requisitos.
- Mantener las validaciones existentes ante valores nulos o inválidos.
- No introducir valores base nuevos ni alterar los valores provisionales actuales.
- No implementar guardado/carga de partidas; únicamente asegurar que el dato forme parte de la estructura persistente del pez.
- No modificar otros comportamientos de IA.

## 5. Verificación

Comprobar:

1. El requisito inicial se inicializa correctamente según etapa y escala.
2. Cada pez conserva su propio requisito.
3. Una evolución genera un único multiplicador entre 1.05 y 1.30.
4. El nuevo requisito se calcula sobre el anterior.
5. El resultado siempre se redondea hacia arriba.
6. El requisito nunca disminuye.
7. Consultar estadísticas repetidamente no vuelve a sortear el requisito.
8. Una misma ingesta no provoca múltiples incrementos.
9. `effectiveWeight` permanece independiente de `growthThreshold`.
10. `OLD` no genera requisitos nuevos ni acumula crecimiento.
11. Los casos con configuración nula o inválida mantienen el comportamiento seguro existente.
12. No hay regresiones en consumo ni crecimiento.

Ejecutar las pruebas disponibles y `npm run build`. Informar qué pruebas se ejecutaron realmente y sus resultados.

## 6. Entrega

Actualizar la documentación técnica correspondiente.

No realizar commit ni push. Presentar archivos modificados, implementación, pruebas y posibles limitaciones. Esperar revisión antes de continuar.

# Instrucción 16.1 — Ciclo de vida de entidades

## Objetivo
Completar el ciclo de vida de peces y comida, garantizando que su creación y eliminación mantengan el estado del juego consistente.

## 1. Creación
- Mantener los mecanismos actuales de creación de peces y comida.
- Asegurar que las entidades creadas queden correctamente registradas en sus respectivos sistemas.
- Evitar entidades duplicadas durante su creación.

## 2. Eliminación de peces
Al eliminar un pez:
- Eliminarlo de `EntityManager`.
- Destruir su representación visual.
- Desregistrarlo de `MovementController`.
- Limpiar las referencias que otros sistemas mantengan sobre él, cuando corresponda.
- Evitar que siga participando en la IA, visión, consumo o actualización.

## 3. Eliminación de comida
Al eliminar comida:
- Eliminarla de `GameScene.foods`.
- Destruir su representación visual.
- Evitar que siga siendo detectada, consumida o actualizada.

## 4. Limpieza general
- Corregir `EntityManager.clear()` para que no deje peces ni sprites activos o referencias residuales.
- Garantizar que la limpieza de la escena no deje entidades activas.
- Evitar errores por intentar eliminar una entidad que ya fue eliminada.

## 5. Restricciones
- No modificar comportamientos de IA, alimentación, crecimiento, hambre ni movimiento.
- No implementar optimizaciones de rendimiento.
- No realizar refactorizaciones generales.
- Reutilizar la arquitectura actual y modificar únicamente lo necesario para completar este ciclo de vida.

## 6. Verificación
Comprobar:
- Crear y eliminar peces repetidamente.
- Crear y eliminar comida repetidamente.
- Eliminar peces mediante consumo y muerte.
- Ejecutar limpieza general sin dejar entidades activas.
- Evitar errores al eliminar entidades previamente eliminadas.

Al finalizar, informar brevemente los archivos modificados, las funcionalidades completadas y las verificaciones realizadas.

# Instrucción 16.2 — Limpieza de referencias de comida

## Objetivo
Completar la limpieza de referencias cuando se elimina comida, evitando que los peces conserven contactos hacia entidades que ya no existen.

## Implementación

1. **VisionSystem**
   - Incorporar `forgetFood(foodId, fishes)`.
   - Eliminar de `vision.contacts` las referencias cuyo tipo sea `food` y cuyo identificador coincida con `foodId`.
   - Aplicar la limpieza a todos los peces que tengan datos de visión.

2. **GameScene**
   - Modificar `removeFood(food)` para que, antes o durante la eliminación, obtenga el identificador de la comida.
   - Invocar `VisionSystem.forgetFood()` para limpiar los contactos de todos los peces.
   - Mantener la eliminación actual del array `foods` y la destrucción de la representación visual.
   - Si la comida ya fue eliminada, devolver `false` sin producir efectos adicionales.

## Restricciones
- No modificar el funcionamiento general de VisionSystem.
- No modificar la selección ni el consumo de objetivos.
- No modificar comportamientos de IA, hambre, crecimiento o movimiento.
- No modificar la limpieza de referencias de peces.
- No realizar optimizaciones ni refactorizaciones generales.
- No realizar commit ni push.

## Verificación
Comprobar:
1. Al eliminar comida, desaparece de `GameScene.foods`.
2. Se destruye su representación visual.
3. Se eliminan sus contactos de visión en todos los peces.
4. Una comida eliminada no vuelve a aparecer como objetivo.
5. Eliminar una comida inexistente no produce errores.
6. El consumo normal de comida sigue funcionando.
7. La eliminación de peces y sus referencias sigue funcionando.

Ejecutar las verificaciones disponibles y `npm run build`. Informar qué se ejecutó realmente y sus resultados.

Actualizar `CURRENT_STATE.md`, `ARCHITECTURE.md`, `CHANGELOG.md` y `TASKS.md` únicamente en lo relacionado con este cambio.

Al finalizar, informar brevemente los archivos modificados, las verificaciones realizadas y los problemas pendientes. Esperar revisión antes de continuar.

## Estado final

- Implementación completada sin commit ni push.
- Archivos modificados: `src/ai/VisionSystem.js`, `src/scenes/GameScene.js`, `Documentation/CURRENT_STATE.md`, `Documentation/ARCHITECTURE.md`, `Documentation/CHANGELOG.md` y `Documentation/TASKS.md`.
- Funcionalidad: `forgetFood()` elimina contactos de comida por tipo e id en todos los peces con visión; `removeFood()` limpia esos contactos antes de retirar el alimento y destruir su sprite, conservando el retorno `false` si ya fue eliminada.
- Verificación específica: script Node ad-hoc 7/7 comprobaciones OK (contactos visibles y recordados, conservación de otros contactos, comida eliminada sin objetivo, id inexistente y flujo de `removeFood()`).
- Regresiones: ciclo de vida 9/9, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación sin solapamientos ni salidas del acuario y captura/CHARGE 16/16.
- Build: `cmd /c npm run build` correcto, con advertencia de chunk >500 kB por Phaser; `dist/` restaurado después de la verificación.
- Problema encontrado: la comprobación de retorno a `ROAM` del script de SURRENDER era intermitente porque el ciclo aleatorio de COMFORT podía iniciarse justo al finalizar la rendición; se estabilizó el script forzando la fase `activity` en ese caso, sin modificar comportamiento de juego.
- Limitación pendiente: no se ejecuta `GameScene` completa en Node por dependencias Phaser/DOM; la cobertura se realizó con scripts unitarios, comprobación estática y build.
# Instrucción 16.3 — Evaluación de rendimiento y detección

## Objetivo
Evaluar el rendimiento de los sistemas actuales e identificar posibles problemas al aumentar la cantidad de peces y comida.

No implementar optimizaciones todavía.

## 1. Sistemas a revisar
- `VisionSystem`: recorridos de peces y comida, detección y actualización de contactos.
- `FishAIController`: consultas de objetivos y actualización de comportamientos.
- `MovementController`: actualización y sincronización de movimiento.
- `EntityManager`: consultas y recorridos de entidades.
- `GameScene`: orden y frecuencia de actualización de sistemas.

## 2. Aspectos a evaluar
- Recorridos repetidos sobre las mismas entidades.
- Cálculos de distancia redundantes.
- Consultas que puedan repetirse innecesariamente durante un mismo ciclo.
- Operaciones que aumenten significativamente con la cantidad de peces.
- Creación innecesaria de objetos o estructuras temporales.
- Posibles problemas al aumentar simultáneamente peces y comida.

## 3. Criterios
- Priorizar problemas que puedan afectar el funcionamiento real.
- Diferenciar problemas comprobados de riesgos potenciales.
- No considerar una operación problemática únicamente por ser repetitiva.
- No proponer sistemas complejos sin justificar su necesidad.
- No modificar el comportamiento actual de los peces.

## 4. Restricciones
- No implementar optimizaciones.
- No modificar la arquitectura.
- No refactorizar sistemas.
- No cambiar algoritmos de visión, movimiento o IA.
- No agregar dependencias.
- No realizar commit ni push.

## 5. Entrega
Presentar un informe breve con:

1. Problemas reales identificados y evidencia.
2. Riesgos potenciales, separados de los problemas comprobados.
3. Sistemas que no necesitan cambios.
4. Optimizaciones que podrían justificarse posteriormente, ordenadas por prioridad.
5. Archivos que sería necesario modificar en una futura etapa.

No modificar archivos del proyecto ni documentación en esta evaluación.

Esperar revisión antes de continuar.

# Instrucción 04 — Corrección del Boost de evasión

## Objetivo
Completar la configuración y el funcionamiento temporal del Boost de evasión, sin modificar el comportamiento general de EVADE.

## Parámetros
- Duración del Boost: `0.6` segundos.
- Cooldown: `3.0` segundos.
- El cooldown comienza en el momento de activar el Boost.

## Implementación
1. Configurar los valores anteriores en el lugar correspondiente de la configuración del sistema.
2. Al activarse EVADE, permitir que el Boost se active únicamente si su cooldown terminó.
3. Mantener el impulso del Boost durante un máximo de 0.6 segundos.
4. Al finalizar la duración, retirar el impulso adicional del Boost y permitir que continúe el movimiento normal de evasión.
5. Impedir nuevas activaciones durante los 3 segundos posteriores a la activación anterior.
6. Mantener el comportamiento normal de EVADE aunque el Boost esté en cooldown.

## Restricciones
- No modificar las prioridades de estados de IA.
- No modificar la detección de amenazas.
- No modificar la dirección ni los criterios de evasión.
- No modificar otros comportamientos de movimiento.
- No introducir nuevos sistemas innecesarios.
- No realizar optimizaciones generales.
- No realizar commit ni push.

## Verificación
Comprobar:
1. El Boost se activa al comenzar una evasión cuando está disponible.
2. El impulso adicional dura como máximo 0.6 segundos.
3. El Boost no puede reactivarse durante los 3 segundos de cooldown.
4. Puede volver a activarse una vez finalizado el cooldown, si continúa una situación de evasión.
5. La evasión normal sigue funcionando durante el cooldown.
6. No quedan impulsos residuales al finalizar el Boost.

Ejecutar las verificaciones disponibles y `npm run build`.

Actualizar la documentación únicamente en lo relacionado con este cambio.

Al finalizar, informar los archivos modificados, las verificaciones realizadas y cualquier problema pendiente. Esperar revisión antes de continuar.

## Estado final

- Implementación completada sin commit ni push.
- Archivos modificados: `src/config/fishConfig.js`, `src/ai/FishAIController.js`, `Documentation/CURRENT_STATE.md`, `Documentation/ARCHITECTURE.md`, `Documentation/CHANGELOG.md` y `Documentation/TASKS.md`.
- Funcionalidad: duración del Boost 600 ms y cooldown 3000 ms sin escala; el cooldown comienza al activarse el Boost, se descuenta durante toda la evasión y se conserva al finalizar `EVADE` o entrar en `SURRENDER`. El Boost se activa solo con cooldown disponible, se retira al vencer la duración sin alterar la evasión y puede reactivarse si la evasión continúa después del cooldown.
- Verificación específica: script Node ad-hoc 12/12 comprobaciones OK (duración/cooldown sin escala, activación, velocidad de Boost, retiro del impulso, evasión normal durante cooldown, no reactivación anticipada y reactivación al finalizar cooldown).
- Regresiones: ciclo de vida 9/9, limpieza de comida 7/7, consumo 16/16, muerte 23/23, crecimiento 18/18, requisitos 13/13, COMFORT 10/10, SURRENDER 16/16, cardumen 23/23, separación sin solapamientos ni salidas del acuario y captura/CHARGE 16/16.
- Build: `cmd /c npm run build` correcto, con advertencia de chunk >500 kB por Phaser; `dist/` restaurado después de la verificación.
- Limitación pendiente: no se ejecuta `GameScene` completa en Node por dependencias Phaser/DOM; la cobertura se realizó con scripts unitarios, comprobación estática y build.

# Etapa 17 — Auditoría de parámetros pendientes de configuración

## Objetivo

Realizar un inventario técnico de los parámetros de configuración del proyecto, identificando cuáles están pendientes de definición, cuáles son provisionales y qué funcionalidades dependen de ellos.

Esta etapa es exclusivamente de análisis. No modificar código ni documentación.

## 1. Archivos y sistemas a revisar

Revisar, como mínimo:

- `src/config/fishConfig.js`
- `src/config/constants.js`
- `src/config/fishData.js`
- `src/ai/FishAIController.js`
- `src/systems/HungerSystem.js`
- `src/systems/GrowthSystem.js`
- `src/systems/FeedingSystem.js`
- `src/systems/MovementController.js` o su ubicación real.
- Sistemas de visión, evasión, caza, confort, rendición y cardumen.
- `Documentation/CURRENT_STATE.md`
- `Documentation/TASKS.md`

Seguir las referencias de configuración hasta sus usos reales. No asumir que un parámetro está activo simplemente porque tiene un valor asignado.

## 2. Clasificación obligatoria

Clasificar cada parámetro en una de estas categorías:

- **Pendiente (`null`):** todavía no tiene un valor definido.
- **Provisional:** tiene un valor asignado, pero todavía necesita ajuste o aprobación definitiva.
- **Definitivo:** su valor o comportamiento ya fue aprobado y no está pendiente de balance.
- **Preparado para integración futura:** depende de sistemas o elementos que todavía no existen.

## 3. Inventario por sistema

Organizar los resultados por sistema:

1. Hambre y supervivencia.
2. Alimentación básica.
3. Crecimiento y pesos.
4. Aproximación y persecución (`APPROACH_PREY` / `CHASE`).
5. Embestida (`CHARGE`).
6. Evasión (`EVADE` y Boost).
7. Confort (`COMFORT`).
8. Rendición (`SURRENDER`).
9. Cardumen.
10. Movimiento y visión.
11. Muerte y otros parámetros relacionados.

Para cada parámetro informar:

- Nombre exacto en el código.
- Valor actual.
- Especies o etapas afectadas.
- Unidad, si corresponde.
- Sistema que lo utiliza.
- Qué comportamiento habilita o modifica.
- Consecuencia concreta de mantenerlo en `null` o utilizar su valor provisional.
- Si bloquea una funcionalidad completa o solamente afecta su balance.

## 4. Dependencias funcionales

Identificar especialmente:

- Qué parámetros impiden que los peces tengan hambre y busquen alimento.
- Qué parámetros impiden activar CHASE.
- Qué parámetros impiden que el crecimiento tenga pesos corporales definidos.
- Qué parámetros impiden activar o modificar la evasión según `Instinct`.
- Qué parámetros ya permiten que los comportamientos funcionen, aunque sus valores sean provisionales.

Diferenciar claramente entre:
- Funcionalidad implementada pero inactiva.
- Funcionalidad activa con valores provisionales.
- Funcionalidad preparada para una integración futura.
- Funcionalidad que todavía requiere implementación.

No confundir parámetros pendientes de balance con funcionalidades incompletas.

## 5. Prioridad sugerida

Sin modificar valores, proponer un orden de definición basado en dependencias funcionales.

Justificar qué convendría definir primero para poder probar correctamente el resto del juego.

No elegir valores ni fórmulas en nombre del usuario.

## 6. Restricciones

- No modificar ningún archivo.
- No asignar valores a parámetros `null`.
- No cambiar valores provisionales.
- No implementar funcionalidades.
- No optimizar código.
- No crear abstracciones ni refactorizar sistemas.
- No realizar commit ni push.

## 7. Entrega

Presentar un informe estructurado con:

1. Resumen general.
2. Inventario completo por sistema.
3. Funcionalidades bloqueadas y sus dependencias.
4. Parámetros provisionales que ya están activos.
5. Elementos preparados para integración futura.
6. Orden recomendado para definir los parámetros pendientes.
7. Archivos y secciones revisados.

Si un parámetro no puede rastrearse hasta su uso real, indicarlo expresamente en lugar de asumir su función.

**Criterio principal:** obtener una visión precisa de qué falta definir para completar y probar los sistemas existentes, sin introducir decisiones de diseño o balance.

# Etapa 18 — Definición del sistema de hambre y supervivencia

## Objetivo
Definir el funcionamiento del sistema de hambre y supervivencia para poder activar posteriormente la búsqueda de alimento, sin implementar cambios todavía.

## Alcance
Revisar exclusivamente:
- `HungerSystem.js`
- `FishAIController.js` (integración del hambre y búsqueda de alimento)
- `fishConfig.js`
- Configuración y estados relacionados con hambre y supervivencia.

## 1. Hambre
Analizar y definir el propósito de:

- `hunger.max`: cantidad máxima de hambre.
- `hunger.decayInterval`: tiempo entre decrementos de hambre.
- `hunger.seekThreshold`: nivel a partir del cual el pez busca alimento.

Determinar cómo se relacionan entre sí y cómo debería funcionar el ciclo normal del hambre.

## 2. Búsqueda de alimento
Verificar el funcionamiento existente y establecer las condiciones necesarias para que un pez pase a buscar alimento.

Definir:
- Cuándo comienza la búsqueda.
- Cuándo deja de buscar.
- Qué ocurre si encuentra y consume alimento.
- Qué ocurre si no encuentra alimento.
- Cómo se relaciona el hambre con los comportamientos existentes.

No modificar los comportamientos de movimiento ni la lógica de selección de objetivos.

## 3. Supervivencia
Analizar `survival.maxDuration` y determinar su funcionamiento esperado:

- Cuándo comienza el temporizador de supervivencia.
- Cómo avanza.
- Qué sucede si el pez consume alimento antes de agotarse.
- Qué sucede cuando el temporizador llega a su límite.
- Cómo se conecta con el sistema de muerte existente.

Mantener la muerte por hambre como un evento poco frecuente; el juego debe conservar su enfoque cozy.

## 4. recoveryAmount
Determinar si `hunger.recoveryAmount` tiene sentido en el sistema actual.

Actualmente el consumo reinicia el hambre a su valor máximo. Analizar si `recoveryAmount` debería:
- Eliminarse de la configuración.
- Mantenerse sin uso para una futura implementación.
- Utilizarse en el sistema actual.

No implementar ninguna de estas opciones todavía. Presentar la recomendación y sus consecuencias.

## 5. Entregable
Presentar una propuesta concreta que incluya:

- Funcionamiento final del ciclo de hambre.
- Relación entre hambre, búsqueda de alimento y supervivencia.
- Comportamiento al consumir alimento o presas.
- Comportamiento al no encontrar alimento.
- Definición funcional de cada parámetro.
- Recomendación sobre `recoveryAmount`.
- Identificación de cualquier contradicción o dependencia con el código actual.

Separar claramente las reglas de comportamiento de los valores numéricos.

## Restricciones
- No modificar código.
- No asignar valores numéricos definitivos.
- No modificar documentación.
- No implementar CHASE, CHARGE ni depredación.
- No modificar crecimiento, evasión, confort, cardumen ni movimiento.
- No realizar optimizaciones.
- No crear commits ni hacer push.

Realizar únicamente el análisis y presentar el informe. Esperar aprobación antes de continuar.

# Etapa 18.1 — Configuración de hambre y supervivencia

## Objetivo
Asignar los valores iniciales aprobados para hambre y supervivencia, habilitando su funcionamiento sin modificar otros sistemas.

## Valores

Aplicar los mismos valores a mojarrita, surubí y dientudo:

- `hunger.max`: 100
- `hunger.decayInterval`: 10 segundos
- `hunger.seekThreshold`: 30
- `survival.maxDuration`: 180 segundos
- `hunger.recoveryAmount`: `null` (reservado, sin uso)

## Comportamiento esperado

- El hambre comienza en su valor máximo.
- Pierde 1 punto cada 10 segundos.
- Al llegar a 30 o menos, el pez se considera hambriento.
- En ese momento se activa la búsqueda de alimento y comienza el temporizador de supervivencia.
- La supervivencia continúa independientemente del behaviorState actual.
- Al consumir alimento o presa válida, el hambre vuelve a 100 y ambos temporizadores se reinician.
- Si la supervivencia alcanza 180 segundos, se notifica la muerte al sistema existente.
- No modificar prioridades de IA, CHASE, CHARGE, EVADE, SURRENDER ni COMFORT.
- `recoveryAmount` no debe utilizarse.

## Restricciones

- Modificar únicamente la configuración necesaria para activar estos parámetros.
- No refactorizar sistemas.
- No modificar otros valores provisionales.
- No realizar optimizaciones.
- No modificar documentación ajena a esta etapa.

## Verificación

Comprobar:
1. Inicialización en 100.
2. Descenso correcto por intervalos de 10 segundos.
3. Activación de hambre en el umbral de 30.
4. Inicio y progreso del temporizador de supervivencia.
5. Reinicio de ambos temporizadores tras consumir.
6. Muerte al agotarse la supervivencia.
7. Compatibilidad con alimento y presas.
8. Que `recoveryAmount` siga sin utilizarse.

Ejecutar build y las comprobaciones pertinentes.

Entregar informe de archivos modificados, resultados y cualquier problema encontrado. No realizar commit ni push.
# Etapa 19 — Auditoría funcional de CHASE

Realizá una auditoría exclusivamente de lectura sobre el sistema de persecución (`CHASE`) del proyecto.

## Objetivo

Determinar cómo funciona actualmente CHASE, qué parámetros utiliza, cómo interactúa con los demás sistemas y qué aspectos necesitan definirse antes de configurar sus valores.

## Puntos a investigar

1. **Inicio de persecución**
   - Cómo se pasa de `APPROACH_PREY` a `CHASE`.
   - Qué condiciones y validaciones permiten iniciar la persecución.
   - Cómo se selecciona y conserva el objetivo.

2. **Mantenimiento e interrupción**
   - Qué condiciones mantienen activa la persecución.
   - Qué situaciones la interrumpen o finalizan.
   - Qué ocurre si el objetivo desaparece, muere, deja de ser válido o sale del rango de visión.

3. **Parámetros de CHASE**
   - Uso real de `chase.speedMultiplier`.
   - Uso real de `chase.activationDistance`.
   - Uso real de `chase.maxDuration`.
   - Diferencias entre `chase.maxDuration` y `maxChaseDuration`.
   - Determinar si alguno está duplicado, obsoleto o sin uso.

4. **Interacción con otros comportamientos**
   - Relación entre CHASE y CHARGE.
   - Prioridad e interrupción por EVADE y SURRENDER.
   - Efectos del sistema de hambre y supervivencia sobre la persecución.

5. **Compatibilidad con las dietas**
   - Comprobar si la selección de objetivos respeta `canConsumeFish()` y `canConsumeBaseFood()`.
   - Revisar especialmente el caso del surubí juvenil, adulto y viejo, que no puede consumir alimento básico.
   - Determinar si alguna especie o etapa puede perseguir objetivos que no puede consumir.

6. **Flujo completo**
   - Describir la cadena de llamadas desde la detección de una presa hasta el inicio, mantenimiento y finalización de CHASE.
   - Identificar los archivos, métodos y condiciones concretas involucrados.

## Restricciones

- No modificar código.
- No modificar documentación.
- No cambiar configuraciones ni valores.
- No realizar refactors ni optimizaciones.
- No implementar correcciones.
- No asumir comportamientos que no estén respaldados por el código.

## Informe esperado

Entregar:

1. Funcionamiento actual de CHASE.
2. Parámetros utilizados y sus referencias exactas.
3. Problemas, inconsistencias o condiciones faltantes detectadas.
4. Diferencias entre el comportamiento esperado y el implementado, si existen.
5. Archivos y métodos involucrados.
6. Conclusión: qué decisiones funcionales necesitamos definir antes de configurar CHASE.

Si ejecutás pruebas o verificaciones, informar cuáles y sus resultados. No presentar como probado aquello que solamente se dedujo mediante lectura del código.

# Etapa 19.1 — Definición funcional de CHASE

Analizá las reglas propuestas a continuación y comparalas con la implementación actual.

## Objetivo

Definir el comportamiento funcional esperado de CHASE antes de configurar sus parámetros numéricos.

## Reglas propuestas

1. **Adquisición de presa**
   - CHASE comienza únicamente cuando existe una presa visible y compatible con la dieta del pez.
   - La selección inicial prioriza la presa visible más cercana.
   - Una vez iniciado CHASE, se conserva el mismo objetivo.

2. **Seguimiento**
   - Si la presa deja de ser visible, el pez puede dirigirse hacia su última posición conocida mientras el contacto recordado siga vigente.
   - Recuperar la visión no reinicia el temporizador de CHASE.
   - Si el contacto recordado expira, la persecución termina.

3. **Interrupciones**
   - EVADE y SURRENDER interrumpen CHASE inmediatamente.
   - CHARGE reemplaza CHASE y conserva su propio sistema de recuperación.
   - No modificar las prioridades generales de comportamiento en esta etapa.

4. **Relación con COMFORT**
   - La búsqueda de una presa compatible puede interrumpir COMFORT.
   - Documentar esta precedencia como comportamiento esperado, independientemente de la tabla `BEHAVIOR_PRIORITY` existente.

5. **Finalización y reacquisición**
   - Si la persecución termina porque la presa deja de ser válida o expira su contacto recordado, el pez intenta adquirir otra presa visible compatible.
   - Si encuentra otra presa, inicia una nueva persecución.
   - Si no encuentra ninguna, pasa a su comportamiento de búsqueda de alimento correspondiente o a ROAM cuando no exista una alternativa válida.
   - No permitir que un pez carnívoro quede buscando alimento básico que no puede consumir.

6. **Compatibilidad por especie y etapa**
   - La mojarrita no inicia CHASE porque no tiene presas en su dieta.
   - Dientudo y surubí solo persiguen especies y etapas compatibles con `canConsumeFish()`.
   - El surubí juvenil, adulto y viejo no debe entrar en una búsqueda de alimento básico, ya que no puede consumirlo.

7. **Reingreso después de interrupciones**
   - No introducir cooldown de CHASE después de EVADE o SURRENDER en esta etapa.
   - Una vez finalizada la interrupción, podrá volver a perseguir si las condiciones de adquisición se cumplen.

## Restricciones

- No modificar código.
- No modificar configuraciones.
- No modificar documentación.
- No asignar valores numéricos.
- No implementar correcciones.

## Informe esperado

Indicar para cada regla:
- Si coincide con la implementación actual.
- Si requiere cambios.
- Qué métodos y archivos estarían involucrados.
- Si existe alguna contradicción o dependencia con otros sistemas.

Finalizar con una especificación funcional consolidada de CHASE y una lista de cambios necesarios para implementarla en una etapa posterior.

# Etapa 19.2 — Correcciones funcionales de CHASE

Implementá exclusivamente las siguientes correcciones en el sistema de IA.

## 1. Validación de dieta para SEEK_FOOD

Actualmente `canSeekFood()` no comprueba si la especie y etapa pueden consumir alimento básico.

Modificar esta validación para que:
- Consulte `canConsumeBaseFood(fish)`.
- Impida entrar en `SEEK_FOOD` cuando la dieta no permita alimento básico.
- Cuando no exista una presa válida ni alimento básico consumible, el pez debe pasar a `ROAM`.
- Mantener el comportamiento actual de las especies y etapas que sí consumen alimento básico.

Revisar todos los puntos que pueden asignar `SEEK_FOOD`, incluyendo:
- Finalización de CHASE.
- Interrupciones de comportamientos.
- Fallbacks generales.
- Resolución de comportamiento posterior a la caza.

Evitar soluciones parciales que corrijan solamente una rama.

## 2. Readquisición inmediata al finalizar CHASE

Cuando una persecución termina porque el objetivo deja de ser válido o expira su contacto recordado:

1. Limpiar el estado de persecución anterior.
2. Buscar inmediatamente otra presa visible compatible con la dieta.
3. Si existe otra presa válida, iniciar la cadena de persecución correspondiente sin esperar al siguiente frame.
4. Si no existe otra presa, elegir `SEEK_FOOD` únicamente si puede consumir alimento básico.
5. Si tampoco puede consumir alimento básico, pasar a `ROAM`.

La readquisición debe respetar:
- `canConsumeFish()`.
- La selección de la presa visible más cercana.
- Las condiciones de hambre y configuración de CHASE.
- El comportamiento existente de `APPROACH_PREY` y `CHASE`.

No conservar el objetivo anterior ni reiniciar artificialmente temporizadores que no correspondan.

## Restricciones

- No asignar valores a los parámetros de CHASE.
- No modificar `speedMultiplier`, `activationDistance` ni `maxDuration`.
- No modificar `maxChaseDuration`.
- No cambiar la tabla `BEHAVIOR_PRIORITY`.
- No modificar las prioridades de EVADE, SURRENDER, CHARGE o COMFORT.
- No introducir cooldown de CHASE.
- No modificar la recuperación visual.
- No realizar optimizaciones ni refactors ajenos a estas correcciones.
- No modificar documentación.
- No realizar commits.

## Verificaciones

Ejecutar las verificaciones disponibles y comprobar como mínimo:

1. Mojarrita: no entra en CHASE ni busca alimento básico como presa.
2. Dientudo: puede buscar alimento básico y perseguir presas compatibles.
3. Surubí larva: puede buscar alimento básico y perseguir presas compatibles.
4. Surubí juvenil, adulto y viejo: no entran en SEEK_FOOD.
5. Surubí carnívoro sin presas disponibles: permanece o pasa a ROAM.
6. Al terminar CHASE, otra presa visible compatible se adquiere inmediatamente.
7. Si no hay otra presa, se aplica el fallback correcto según la dieta.
8. Las interrupciones por EVADE, SURRENDER y CHARGE conservan su comportamiento anterior.
9. El objetivo anterior no queda asignado después de limpiar CHASE.

Ejecutar `npm run build`.

## Informe esperado

Indicar:
- Archivos y métodos modificados.
- Cómo se implementó cada corrección.
- Resultados de las verificaciones.
- Resultado del build.
- Confirmación de que no se modificaron parámetros, prioridades ni documentación.
- Cualquier limitación o caso que no haya podido verificarse.

# Etapa 19.3 — Revisión técnica de parámetros de CHASE

Realizá una auditoría exclusivamente de lectura sobre la configuración y derivación de los parámetros de CHASE.

## 1. Velocidad y escalado

Investigar en `fishConfig.js` y `MovementController.js`:

- Cómo se calcula `habitualSpeed`.
- Cómo se calcula `chaseSpeed`.
- Qué representa `scale` y de dónde proviene.
- Cuántas veces se aplica la división por `scale`.
- Cómo se utiliza `chaseSpeed` durante el movimiento.
- Qué relación existe entre velocidad configurada y velocidad efectiva en pantalla.

Evaluar si la fórmula actual:

`habitualSpeed * speedMultiplier / scale²`

es intencional o si existe una doble aplicación accidental del escalado.

Proponer una fórmula coherente que mantenga la velocidad relativa respecto de `habitualSpeed`, explicando sus consecuencias.

## 2. Interpretación de speedMultiplier

Analizar:
- Comportamiento con multiplicadores mayores que 1.
- Comportamiento con multiplicador igual a 1.
- Comportamiento con multiplicadores menores que 1.
- Efecto de `Math.max(base, chaseSpeed)` en `getChaseSpeed()`.

Proponer una regla funcional clara para el multiplicador, sin asignar un valor concreto.

## 3. Duración de CHASE

Investigar:
- Unidad utilizada por `chase.maxDuration`.
- Cómo se acumula `chase.timer`.
- En qué momento comienza y termina el temporizador.
- Si la duración se reinicia al recuperar visión o cambiar de posición objetivo.
- Si existe alguna interacción con CHARGE, EVADE, SURRENDER o el sistema de supervivencia.

Confirmar qué unidad debería utilizarse para configurar el valor.

## 4. Distancia de activación

Investigar:
- Cómo se deriva `chase.activationDistance`.
- Qué escala utiliza.
- Cómo se compara con la distancia real entre peces.
- Cómo se relaciona con `visionRange`.
- Cómo se relaciona con el umbral de activación de CHARGE (`visionRange / 3`).

Determinar si ambos parámetros cumplen funciones distintas y si pueden configurarse independientemente.

## 5. Parámetro obsoleto

Revisar todas las referencias de `maxChaseDuration`.

Confirmar:
- Si continúa sin consumidores.
- Si su eliminación requiere modificar algún sistema o solamente la configuración.
- Si existe alguna dependencia indirecta.

## Restricciones

- No modificar código.
- No modificar configuraciones.
- No modificar documentación.
- No asignar valores numéricos.
- No ejecutar refactors ni optimizaciones.
- No realizar commits.

## Informe esperado

Presentar:
1. Fórmulas actuales y fórmulas recomendadas.
2. Unidades de cada parámetro.
3. Comportamiento esperado de cada multiplicador.
4. Diferencias entre distancia de activación de CHASE y distancia de CHARGE.
5. Confirmación sobre `maxChaseDuration`.
6. Archivos y métodos involucrados.
7. Especificación técnica consolidada para la futura implementación.

Distinguir claramente lo comprobado mediante lectura del código de las recomendaciones de diseño.

# Etapa 19.4 — Definición funcional definitiva de CHASE

Realizá un análisis exclusivamente de lectura para consolidar las decisiones de diseño de CHASE.

## 1. Multiplicador de velocidad

Evaluar estas dos alternativas:

**Alternativa A — Factor relativo puro**
- `speedMultiplier > 1`: persecución más rápida.
- `speedMultiplier = 1`: misma velocidad habitual.
- `speedMultiplier < 1`: persecución más lenta.
- La velocidad habitual conserva su variación aleatoria actual de ±8 %.
- La velocidad efectiva de persecución se calcula multiplicando esa velocidad habitual efectiva por `speedMultiplier`.

**Alternativa B — Acelerador mínimo**
- `speedMultiplier >= 1`.
- La persecución nunca es más lenta que el movimiento habitual.
- Se conserva la lógica actual de `Math.max(base, chaseSpeed)`.
- Los valores menores que 1 no tienen utilidad funcional.

Comparar simplicidad, coherencia y consecuencias para el comportamiento. Recomendar una alternativa sin asignar valores concretos.

## 2. Escalado individual

Evaluar el comportamiento actual:
- Duración: `maxDuration * scale`.
- Distancia: `activationDistance * scale`.
- Velocidad: una única aplicación de `scale` en la velocidad habitual derivada.

Determinar si conviene mantener el escalado de duración y distancia o hacer que sean constantes para todos los peces.

Considerar que `scale` representa tanto tamaño visual como variación individual de tamaño.

## 3. Duración de persecución

Consolidar:
- Unidad de configuración: milisegundos.
- Inicio del temporizador en `startChase()`.
- Avance mediante `delta`.
- No se reinicia al recuperar visión ni al cambiar la posición conocida de la presa.
- Una nueva persecución inicia un temporizador nuevo.

Evaluar si esta regla debe mantenerse sin excepciones.

## 4. Distancia de activación

Consolidar:
- `activationDistance` como distancia máxima para iniciar CHASE.
- Unidad: píxeles del escenario antes del escalado individual.
- Escalado mediante `scale`.
- Relación recomendada: `CHARGE < CHASE <= visionRange`.

Determinar si esta relación debe ser una regla de diseño documentada o una validación obligatoria del código.

## 5. Parámetro obsoleto

Confirmar la eliminación de `maxChaseDuration` de la configuración, considerando que no tiene consumidores funcionales.

No eliminarlo todavía.

## 6. Informe esperado

Entregar:
1. Alternativa recomendada para `speedMultiplier`, con fórmula funcional.
2. Decisión recomendada sobre escalado individual.
3. Reglas definitivas de duración.
4. Reglas definitivas de distancia y relación con CHARGE.
5. Confirmación de eliminación de `maxChaseDuration`.
6. Especificación técnica consolidada, lista para una futura etapa de implementación.

## Restricciones

- No modificar código, configuración ni documentación.
- No asignar valores numéricos.
- No ejecutar build ni pruebas.
- No realizar refactors, optimizaciones ni commits.
- Diferenciar hechos comprobados de recomendaciones de diseño.

# Etapa 19.5 — Implementación de configuración y velocidad de CHASE

Implementá exclusivamente los cambios definidos en la especificación de la Etapa 19.4.

## 1. Multiplicador de velocidad

Modificar `MovementController.getChaseSpeed()` para aplicar `speedMultiplier` como factor relativo puro sobre la velocidad habitual efectiva.

Fórmula requerida:

`velocidadCHASE = getCurrentSpeed() * speedMultiplier`

Comportamiento:
- Multiplicador mayor que 1: persecución más rápida.
- Multiplicador igual a 1: misma velocidad habitual efectiva.
- Multiplicador menor que 1: persecución más lenta.
- Conservar la variación aleatoria actual de ±8 %.
- No agregar un segundo mínimo de velocidad después de aplicar el multiplicador.
- Eliminar la comparación `Math.max(base, chaseSpeed)`.

Revisar `stats.chaseSpeed` y `FISH_DERIVATION.boostedSpeed()`:
- Evitar mantener cálculos redundantes o engañosos.
- No cambiar la fórmula de `habitualSpeed`.
- Mantener una sola aplicación de `scale`.
- Si `stats.chaseSpeed` deja de ser necesario, eliminarlo únicamente si se confirma que no tiene otros consumidores.

## 2. Escalado individual

Conservar las derivaciones actuales:
- `chase.maxDuration * scale`.
- `chase.activationDistance * scale`.
- Velocidad habitual con una sola división por `scale`.

No cambiar el rango ni la generación de `scale`.

## 3. Duración de CHASE

No modificar el funcionamiento actual:
- Configuración en milisegundos.
- Temporizador iniciado en `startChase()`.
- Avance mediante `delta`.
- No reiniciar al recuperar visión ni al actualizar la posición conocida de la presa.
- Una nueva persecución inicia un temporizador nuevo.

## 4. Distancia de activación

Mantener:
- `activationDistance` configurada en píxeles antes del escalado individual.
- Comparación actual `distance <= chaseActivationDistance`.
- Umbral de CHARGE independiente, derivado de `visionRange / 3`.

Documentar la regla de diseño:

`CHARGE < CHASE <= visionRange`

Esta relación es una recomendación de configuración, no una validación obligatoria del código.

## 5. Parámetro obsoleto

Eliminar `maxChaseDuration` de `fishConfig.js`.

Antes de eliminarlo, comprobar todas sus referencias en el código fuente. No modificar otros parámetros ni documentación no relacionada.

## 6. Restricciones estrictas

- No asignar valores numéricos a parámetros de CHASE.
- No modificar `chase.maxDuration`, `chase.activationDistance` ni `chase.speedMultiplier`.
- No cambiar la adquisición, readquisición o finalización de persecuciones.
- No introducir cooldown de CHASE.
- No modificar prioridades ni interrupciones de EVADE, SURRENDER, CHARGE o COMFORT.
- No modificar el sistema de hambre, supervivencia o consumo.
- No realizar optimizaciones ni refactors ajenos al alcance.
- No realizar commits ni push.
- No modificar archivos de documentación fuera de la documentación estrictamente necesaria para registrar la relación de diseño acordada.

## 7. Verificación

Ejecutar pruebas focalizadas para comprobar:
1. Multiplicador mayor que 1 aumenta la velocidad.
2. Multiplicador igual a 1 conserva la velocidad habitual efectiva.
3. Multiplicador menor que 1 reduce la velocidad.
4. La variación aleatoria habitual se conserva antes de aplicar el multiplicador.
5. `scale` no se aplica dos veces.
6. La duración y distancia mantienen su escalado actual.
7. La eliminación de `maxChaseDuration` no deja referencias funcionales rotas.

Ejecutar también `npm run build`.

## 8. Informe final

Informar:
- Archivos modificados.
- Cambios realizados por archivo.
- Fórmula final de velocidad.
- Referencias eliminadas.
- Pruebas ejecutadas y resultados.
- Resultado del build.
- Advertencias existentes, si las hubiera.
- Estado de `git status`.

No realizar commit.

# Etapa 23 — Ampliación de monetización: los peces sueltan monedas

Implementar la capacidad de los peces de soltar monedas aleatoriamente.

## 1. Cantidad de monedas y valores

1.1. Existirán 4 tipos de monedas: 0,05; 0,10; 0,25 y 0,50. La ampliación futura de la cantidad de tipos debe ser simple.

1.2. Las monedas aparecerán en la posición actual del pez, se hundirán lentamente hacia el fondo y desaparecerán luego de 4 segundos en el fondo.

1.3. Las monedas deben ser clickeables.

1.4. Al hacer clic, la moneda tendrá una animación visual de recolección: desde su posición irá en línea recta hasta el contador de dinero y desaparecerá al llegar.

1.5. Las monedas son objetos muy recurrentes: no deben crearse y destruirse constantemente. Cada instancia, al finalizar su recolección, se apagará y se almacenará en un sistema que reutilizará la instancia cuando se requiera una moneda de la misma cualidad.

1.6. Cada moneda recolectada sumará su valor al dinero total.

1.7. Cada moneda utilizará un sprite dedicado como tarea pendiente. Por el momento se crearán círculos de diferentes colores para cada valor.

## 2. Modificación del dinero total

2.1. El total de dinero debe poder contener y mostrar 2 decimales.

## 3. Lógica de soltado de monedas

3.1. Todos los peces podrán soltar monedas, excepto en su fase de larva.

3.2. Cada pez tendrá un temporizador que elegirá aleatoriamente un valor entre 20 y 60 segundos. El valor se volverá a elegir cada vez que el pez cambie de fase.

3.3. La mojarrita suelta monedas de 0,05 en fase juvenil, 0,10 en adulta y 0,25 en vieja.

3.4. El surubí suelta monedas de 0,10 en fase juvenil, 0,25 en adulta y 0,50 en vieja.

3.5. El dientudo suelta monedas de 0,10 en fase juvenil, 0,25 en adulta y 0,50 en vieja.

## 4. Registro

4.1. Agregar esta instrucción al final de `Documentation/TASKS.md`.

## 5. Verificación

5.1. Verificar los 4 valores, colores y texturas provisionales.

5.2. Verificar caída, descanso de 4 segundos y desaparición sin crédito.

5.3. Verificar clic, animación recta al contador, crédito al llegar y reutilización por tipo.

5.4. Verificar que las larvas no sueltan monedas y que las demás fases usen el valor configurado.

5.5. Verificar temporizador aleatorio entre 20 y 60 segundos, una moneda por vencimiento y nuevo sorteo al cambiar de fase.

5.6. Verificar saldo y HUD con 2 decimales.

5.7. Ejecutar regresiones y `npm run build`.

## 6. Informe final

Informar archivos creados y modificados, responsabilidad de cada archivo, decisiones técnicas, pruebas realizadas, problemas encontrados y decisiones que requieran confirmación.

No realizar commit.

# Etapa 24 — Integración de sprites de peces, fondo y orientación visual

Integrar los sprites definitivos de los peces y el fondo del escenario, reemplazando las texturas provisionales generadas en `BootScene`.

## 1. Assets

1.1. Los sprites se encuentran en `assets/` con el formato `S_especie_fase.png`:
- `S_Mojarrita_Larva.png`, `S_Mojarrita_Joven.png`, `S_Mojarrita_Adulto.png`, `S_Mojarrita_Viejo.png`.
- `S_Surubi_Larva.png`, `S_Surubi_Joven.png`, `S_Surubi_Adulto.png`, `S_Surubi_Viejo.png`.
- `background.png` corresponde al fondo del escenario.

1.2. Mapear las fases del arte a `GROWTH_STAGES`: `Larva -> larva`, `Joven -> juvenile`, `Adulto -> adult`, `Viejo -> old`.

1.3. El dientudo no tiene sprites en esta etapa: conserva una textura placeholder provisional generada en `BootScene`.

## 2. Carga

2.1. Precargar las imágenes en `BootScene.preload()` mediante imports de Vite, sin mover los archivos ni agregar dependencias.

2.2. Registrar las claves de textura en `constants.js` y un mapa `especie + etapa -> textura`.

2.3. `BootScene.create()` deja de generar el fondo y los peces procedurales; conserva alimento, monedas, pausa y placeholder de dientudo.

## 3. Uso de sprites por etapa

3.1. Cada pez usa el sprite correspondiente a su especie y etapa actual.

3.2. Al evolucionar, actualizar la textura del sprite mediante el hook `onGrowthStageChange` de `GrowthSystem`, conservando escala individual, selección y referencias.

3.3. Los iconos de las herramientas del HUD usan el sprite adulto de cada especie.

## 4. Tamaño

4.1. Cada pez se muestra con el tamaño natural de su imagen multiplicado por su escala individual (`0.70-1.30`).

4.2. La proporción de cada imagen se conserva; no se fuerza un ancho y alto fijos.

4.3. Al cambiar de etapa, el tamaño se actualiza automáticamente por el cambio de textura, manteniendo la escala individual.

## 5. Fondo

5.1. `background.png` reemplaza el fondo procedural del mundo.

5.2. El fondo sigue cubriendo el mundo de simulación y se mantiene por detrás de las entidades.

## 6. Espejado y orientación

6.1. El arte base de todos los sprites mira hacia la izquierda.

6.2. Cuando el pez nada hacia la izquierda:
- El sprite no se espeja.
- `transient.orientation = -1`.
- La visión apunta hacia la izquierda.

6.3. Cuando el pez nada hacia la derecha:
- El sprite se espeja horizontalmente con `setFlipX(true)`.
- `transient.orientation = 1`.
- La visión apunta hacia la derecha.

6.4. Cuando el movimiento horizontal es nulo (desplazamiento vertical), se conserva la última orientación y el último espejado.

6.5. `MovementController.syncFish()` deriva la orientación desde `entry.heading.x`; `setFacingOrientation()` mantiene el mismo mapeo.

6.6. `VisionSystem.getHeadAngle()` sigue usando `transient.orientation` para determinar el lado del cono de visión.

## 7. Restricciones

- No modificar la IA, prioridades, dietas, hambre, supervivencia ni economía.
- No modificar el formato de guardado.
- No agregar dependencias.
- No cambiar el layout del HUD ni el HUD de dinero.
- Mantener la arquitectura y las convenciones actuales.

## 8. Verificación

8.1. Ejecutar `npm run build` y confirmar la emisión de los PNG.

8.2. Verificar que mojarrita y surubí usan el sprite correcto en cada fase y que el sprite cambia al evolucionar.

8.3. Verificar el tamaño natural multiplicado por la escala individual y la conservación de proporciones.

8.4. Verificar que nadar a la izquierda no espeja y nadar a la derecha espeja el sprite.

8.5. Verificar que el movimiento vertical conserva la última orientación.

8.6. Verificar que la visión apunta al lado correspondiente según la orientación.

8.7. Comprobar fondo, HUD, selección, cámara, visión, evasión, caza y alimentación sin regresiones.

## 9. Informe final

Informar archivos creados y modificados, responsabilidad de cada archivo, decisiones técnicas, pruebas realizadas, problemas encontrados y decisiones que requieran confirmación.

No realizar commit.

# Etapa 24.1 — Escala visual según resolución de ventana

Ajustar el tamaño visual del fondo, peces, alimento y monedas a la resolución actual del navegador, tomando como referencia el arte nativo de 1920x1080.

## 1. Referencia de escala

1.1. Centralizar `REFERENCE_RESOLUTION = 1920x1080` y `getResolutionScale(width, height)`.
1.2. Calcular el factor con `min(ancho / 1920, alto / 1080)`, con guardas para valores inválidos o menores a 1.
1.3. Recalcular el factor en cada `layout()` para responder a redimensionados de ventana.

## 2. Peces

2.1. Aplicar `persistent.scale * displayScale` al tamaño visual de cada pez.
2.2. Reaplicar la escala al crear, al evolucionar y al redimensionar la ventana.
2.3. Limitar la escala visual para que ningún pez supere las dimensiones del mundo.
2.4. Mantener `persistent.scale` y los parámetros de la simulación sin cambios.

## 3. Fondo

3.1. Aplicar `tileScale = displayScale` al `TileSprite` del fondo al crear la escena.
3.2. Reaplicar `tileScale` en cada `layout()` para acompañar el redimensionado.

## 4. Alimento y monedas

4.1. Escalar el círculo del alimento y recalcular radio y posición inferior.
4.2. Escalar las monedas, su radio visual y su posición inferior, incluyendo las reutilizadas del pool.
4.3. Actualizar los elementos existentes al redimensionar sin alterar valores económicos ni recolección.

## 5. Restricciones

- No modificar HUD, inspector, cámara ni economía.
- No modificar velocidades, visión, dietas, hambre ni reglas de IA.
- No agregar dependencias.
- Mantener la compatibilidad con Phaser y las convenciones del proyecto.

## 6. Verificación

6.1. Script Node para `getResolutionScale` y escala de monedas del pool.
6.2. Ejecutar `npm run build`.
6.3. Comprobar visualmente fondo, peces, alimento, monedas, hitboxes y límites al redimensionar.

## 7. Informe final

Informar archivos creados y modificados, responsabilidad de cada archivo, decisiones técnicas, pruebas realizadas, problemas encontrados y decisiones que requieran confirmación.

No realizar commit.

## etapa 24 - solucionar problemas del fondo

si el world es de 384x2160 y la imagen background es de 3840x2160 porque ahora la imagen se repite y al hacer cada vez mas pequeño la venta se repite mas veces, el word y el background deben tener el mismo tamaño, si la camara base es de 1920x1080 significa que dentro del world cabrian 4 camara, esa es la relacion de tamaños y aspectos que debe de mantener el juego, al agrandar o achicar la venta siemrpe debe de verse 1/4 del world, quiero que revices porque hay una forma simple de hacer esto, sin necesidad de corroborar tamaños y ajustar los manualmente

## etapa 25 - fondo del menú y opacidad del HUD

- [x] Registrar `PantallaPrincipal.png` en el manifiesto de assets con la clave `MENU_BACKGROUND`.
- [x] Mostrar la imagen como fondo de `MenuScene`, cubriendo el viewport sin deformarse y recalculando su escala en cada `layout()`.
- [x] Ajustar únicamente la opacidad del rectángulo de fondo del HUD a `0.70` mediante `HUD_BACKGROUND_ALPHA`.
- [x] Actualizar `ARCHITECTURE.md`, `CURRENT_STATE.md` y `CHANGELOG.md`.

No realizar commit.

## etapa 26 - restricción de la franja superior del fondo

- [x] Derivar los `486 px` restringidos como el `22.5%` de la altura del world/fondo (`486 / 2160`) para conservar la proporción al reescalar o cambiar la ventana.
- [x] Centrar la zona nadable en `getFishArenaBounds()` (`y = 486`, `height = 1674`) y usarla como única fuente para IA, movement, layout y muerte.
- [x] Clampear peces iniciales, comprados y reubicados dentro de la zona nadable, considerando el sprite completo.
- [x] Finalizar la animación de muerte en la nueva superficie `y = 486`.
- [x] Verificar límites por script Node (8/8) y ejecutar `npm run build` correctamente.

No realizar commit.

## etapa 27 - botones de compra cuadrados y tipografía ampliada

- [x] Hacer cuadrados los tres botones de compra del HUD con tamaño fijo `120x120 px` y separación mínima fija de `10 px`, justificados a la izquierda.
- [x] Mostrar el icono del recurso sobre el costo en cada botón de compra, conservando el botón de pausa en layout horizontal.
- [x] Centralizar el formato de costos con prefijo `$` y decimales solo cuando sean necesarios (`$0.02`, `$2`, `$10`).
- [x] Aumentar 20 % la tipografía de HUD, menú, pausa e inspector mediante `scaleFont()`.
- [x] Verificar costos, tamaños, layout apilado y tipografías por script Node, y ejecutar `npm.cmd run build` correctamente.

No realizar commit.

## etapa 28 - progresión por desbloqueos de tienda

- [x] Agregar botón de compra `Dientudo` con costo `$15`, manteniendo el botón de pausa sin cambios.
- [x] Crear overlays de bloqueo superpuestos a los cuatro botones de tienda: fondo sólido HUD, placeholder procedural `?`, precio activo o `-----`, sin mostrar el icono real del botón subyacente.
- [x] Implementar secuencia de desbloqueo `FOOD -> MOJARRITA -> SURUBI -> DIENTUDO`; solo el overlay activo acepta pagos con Wallet, los demás permanecen visibles e inactivos.
- [x] Registrar 3 pagos por botón (Alimento 0.05/0.10/0.10, Mojarrita 0.10/0.10/0.25, Surubí 1/2.5/4, Dientudo 2.5/5/8) con relleno verde al 50% por tercios desde abajo.
- [x] Al completar el tercer pago: destruir overlay, habilitar botón subyacente sin auto-selección, activar el siguiente overlay y mostrar popup no pausante con felicitación, descripción y `Continuar`.
- [x] Exponer estado serializable de desbloqueos en el guardado preparado, sin implementar persistencia real.
- [x] Verificar secuencia, pagos, fill, textos y DIENTUDO por script Node, y ejecutar `npm.cmd run build` correctamente.

No realizar commit.

### Anexo de la etapa 28 - correcciones de cierre

Realización de las modificaciones surgidas de la revisión y las pruebas de la etapa 28. Con este anexo la etapa queda completada y cerrada.

- [x] Corregir `FishAIController.forgetFish()` para que, al eliminar un pez que es la amenaza de otro, el pez en `EVADE` finalice la evasión con `endEvasion()` y el pez en `SURRENDER` limpie la rendición con `clearSurrender()` y vuelva a `ROAM`, en lugar de quedar en el estado con su bandera apagada.
- [x] Agregar `setScrollFactor(0)` al rectángulo interactivo de `UnlockOverlay` para que los candados de la tienda, introducidos en esta etapa, reciban clics con la cámara desplazada y los desbloqueos puedan pagarse.
- [x] Reproducir ambos errores en el juego antes del cambio (8/8 peces trabados; candados sin respuesta con la cámara en `960,540`) y verificar el resultado después (0/8; desbloqueos y compras correctos).
- [x] Ejecutar `npm run build` correctamente y una prueba de 75 s sin errores de consola.
- [x] Actualizar `ARCHITECTURE.md`, `CURRENT_STATE.md` y `CHANGELOG.md`.
- [x] Dar por completada y cerrada la etapa 28.

No realizar commit.

## etapa 29 - nueva función de la cámara

- [x] Agregar la vista completa (`full view`) a `CameraController`: la cámara alterna entre vista normal (zoom 1) y vista completa (zoom que encuadra todo el mundo `3840x2160`, `0.5` con el viewport de referencia) con la rueda del mouse.
- [x] Rueda hacia abajo en vista normal inicia la transición a `full view`; rueda hacia arriba en `full view` vuelve a vista normal con la misma transición en sentido inverso. La rueda en el sentido contrario al disponible no hace nada.
- [x] Transición no instantánea de `500 ms` con `easeInOutSine` y zoom exponencial, configurable en `CAMERA_CONTROL.FULL_VIEW_DURATION`; la rueda se ignora mientras corre la transición o mientras el popup de desbloqueo está abierto.
- [x] Al entrar y al salir de `full view` el zoom se ancla en el cursor: el punto del mundo bajo el cursor se mantiene bajo el cursor (con el clamp de límites de mundo).
- [x] En `full view` todo funciona como en vista normal (colocar alimento y peces, seleccionar peces, recoger monedas); el arrastre de cámara no hace nada. El seguimiento del pez seleccionado queda suspendido en `full view` y se retoma al volver a vista normal.
- [x] Mantener el HUD intacto (funciones, tamaños y posiciones): se agrega una segunda cámara de UI (zoom = escala de la ventana, origen en la esquina superior izquierda) que dibuja HUD, inspector y popup; la cámara principal ignora los objetos de UI y la de UI ignora los del mundo. No se modificaron `GameHud`, `UiButton`, `UnlockOverlay` ni `UnlockPopup`.
- [x] Compensar por zoom la zona interactiva de la arena (`syncArenaZone()`) para que los clics sigan cubriendo toda el área visible.
- [x] Verificar en Chromium headless sobre el build 36/36 (HUD idéntico en vista normal, a mitad de transición y en `full view`; dirección de la rueda; curva de la transición; anclaje al cursor; alimento, peces y monedas en `full view`; pausa a mitad de transición; ciclos menú-jugar sin fugas; redimensionado; consola sin errores), lógica de cámara por script Node 49/49 y `npm run build` correcto.
- [x] Cambiar `Phaser.Scale.FIT 1920x1080` por `Phaser.Scale.RESIZE` y escalar todo de forma uniforme respecto de `1920x1080`: vista normal con `getNormalViewZoom()`, cámara de UI con zoom = escala (HUD siempre en el `20 %` superior y con botones proporcionales), `MenuScene` y `PauseScene` con `getUiViewport()`; los objetos del mundo dejan de reescalarse a mano.
- [x] Reemplazar el fondo `TileSprite` por una imagen única `3840x2160` sin repetición, hacer que `full view` cubra la ventana sin espacios vacíos y que `CameraController` aplique su propio clamp (centrando el mundo si el área visible lo superara).
- [x] Verificar en 7 tamaños de ventana (1920x1080, 1280x720, 960x540, 1600x700, 900x900, 2560x1080, 700x1200): HUD en el `20 %` de la altura, botones y zoom proporcionales, `full view` sin espacios vacíos, clics en el HUD escalado, alimento, monedas y pausa, y consola sin errores.
- [x] Actualizar `ARCHITECTURE.md`, `CURRENT_STATE.md` y `CHANGELOG.md`.

No realizar commit.
