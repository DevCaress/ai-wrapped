# AI Wrapped: experiencia y tarjetas

Este documento reúne ideas de producto para definir el Wrapped. Los ejemplos y las cifras son ilustrativos; ninguna tarjeta implica que una integración ya esté implementada.

## Dos niveles de experiencia

- **Actividad:** utiliza metadatos disponibles, como fechas, sesiones, herramientas y modelos. Puede ofrecer un Wrapped sin analizar el significado de las conversaciones.
- **Historias:** analiza contenido autorizado para proponer temas, un perfil y momentos destacados. Es opcional y requiere definir dónde y cómo se procesa el contenido, informar al usuario y obtener su autorización antes del análisis.

El prompt actual en [PROMPT_AI_WRAPPED.md](PROMPT_AI_WRAPPED.md) cubre únicamente el primer nivel. No extrae preguntas ni clasifica conversaciones. El JSON que produce es provisional y puede importarse en el prototipo web local.

## Tarjetas propuestas

| Tarjeta | Ejemplo | Datos y condiciones |
| --- | --- | --- |
| Tu año en una mirada | «187 días activos, 4 herramientas y 326 conversaciones» | Fechas y conteos verificables; mostrar solo métricas disponibles y fuentes cubiertas. |
| Top 5 de modelos | «Claude Sonnet, GPT, Gemini, Grok y MiniMax» | Identificadores explícitos y una unidad comparable. Combinar el mismo modelo entre aplicaciones solo cuando la equivalencia y la medida sean fiables; mantener separados modelos desconocidos. |
| Tu herramienta favorita | «Cursor fue tu aplicación más usada» | Actividad comparable por aplicación; distinguir herramientas, modelos y suscripciones. |
| La pregunta más random | Una pregunta inesperada elegida entre varias candidatas | Requiere análisis de contenido opcional. Mostrarla públicamente solo si el usuario la selecciona después de verla. |
| Tu perfil de IA | «El arquitecto digital» o «El mago del marketing» | Arquetipo creativo basado en patrones observados; no es una evaluación profesional. Requiere análisis de contenido. |
| Tus temas del año | Desarrollo, marketing, automatización o diseño | Clasificación de contenido autorizada; el usuario puede quitar temas privados. |
| Proyecto estrella | «Volviste a trabajar en él durante 48 días» | Actividad agrupada de manera fiable; clones y worktrees pueden duplicar proyectos. Ocultar el nombre por defecto. |
| Tus hábitos | Día más activo, racha, hora favorita y mes más activo | Fechas disponibles y zona horaria del usuario; explicar cobertura parcial. |
| Tu equipo de IA | Actividad por herramienta y sus usos observados | Las cifras requieren datos comparables; describir usos o estilos requiere evidencia y análisis de contenido. |
| Premios divertidos | Ave nocturna, multimodelo o detective de bugs | Cada premio debe tener una regla o evidencia clara. Los premios sobre temas requieren análisis de contenido. |
| Tarjeta final | Modelo favorito, perfil, proyectos y racha | Personalizable; incluir solo resultados disponibles y seleccionados para compartir. |

## Perfiles de ejemplo

- **El arquitecto digital:** trabaja en diseño de software, proyectos y sistemas.
- **El mago del marketing:** explora campañas, marcas, contenido y crecimiento.
- **El explorador curioso:** conversa sobre muchos temas.
- **El creador incansable:** trabaja en prototipos y productos nuevos.
- **El detective de bugs:** dedica actividad a depuración y errores.
- **El estratega:** explora investigación, planes y decisiones.
- **El búho nocturno:** concentra su actividad durante la noche, cuando hay datos horarios suficientes.

Son interpretaciones lúdicas, no pruebas de experiencia. Los porcentajes de perfiles se mostrarían solo si se define una metodología coherente.

## Comparación de modelos

El ranking debe indicar si cuenta turnos del usuario, solicitudes al modelo u otra unidad. Nunca sumar mensajes con solicitudes internas ni mezclar unidades. Una sesión puede usar varios modelos; no asignar uno sin evidencia. Mostrar fuentes y fechas incluidas, actividad con modelo desconocido y posibles duplicados. Si la cobertura es parcial, presentar el resultado como parcial y ofrecer rankings separados cuando no exista una comparación válida.

## Compartir

Al terminar el recorrido, el usuario puede elegir una tarjeta y un diseño, ocultar datos, revisar una vista previa y descargar una imagen cuadrada o vertical. Se puede ofrecer el menú de compartir del sistema cuando esté disponible y texto sugerido editable. No se publica nada automáticamente.

Las tarjetas públicas mostrarían datos agregados por defecto. Los nombres de proyectos y fragmentos de conversaciones requieren selección expresa y vista previa. Añadir una invitación discreta a crear otro Wrapped y una indicación breve de cobertura, como «Basado en 2 fuentes».

Para una primera versión, probar una tarjeta resumen y otra del modelo favorito. Una página pública mediante enlace quedaría para después y requeriría definir almacenamiento y eliminación.

## Prioridad inicial propuesta

Seis tarjetas para probar una historia completa: resumen del año, top de modelos, hábitos, temas, perfil y pregunta random. Las tres últimas dependen de diseñar y autorizar el análisis de contenido; si no se activa o faltan datos, el Wrapped debe funcionar con las tarjetas disponibles.
