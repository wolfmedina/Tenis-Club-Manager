# Tennis Club Manager — Completa / Plus

## Prompt de ampliación para Google AI Studio (Build)

Trabaja exclusivamente sobre el proyecto Manager de esta edición ya duplicado en Google AI Studio. No crees otra app de jugadores ni una landing page. Inspecciona el menú, rutas, datos, pantallas y componentes actuales; preserva identidad, navegación, funciones, registros y despliegue. Reutiliza funciones equivalentes, sin duplicar fichas ni agendas. Implementa las ampliaciones, no respondas solo con un plan.

Conserva las operaciones existentes: organizaciones, instalaciones, canchas, horarios, tarifas, reservas manuales, bloqueos, usuarios, instructores, clases, comunidad, comprobantes, pagos, reportes, configuración y los permisos actuales. La especificación ampliada prevé además check-in, clima, disputas y otras funciones de base: si alguna no existe en el Manager Completo original, implementa la función de demostración según el alcance de esta edición o registra la brecha si no es viable. Conserva los flujos de pagos, comprobantes, cobros presenciales, devoluciones, comisiones y conciliación simulada existentes; no los reduzcas al flujo manual de Essential. No elimines una función ya existente por la distribución comercial propuesta.

En escritorio usa barra lateral agrupada y dashboard con filtros; en móvil permite realizar las mismas acciones autorizadas, no solo consultar. Usa español, USD, zona America/Panama y estilo actual. Incluye búsqueda, filtros, paginación, estados vacío/error/carga/éxito, confirmaciones y mensajes claros. Cada tarjeta de indicador debe abrir su detalle filtrado cuando exista un listado asociado.

Roles: superadministrador nacional, administrador de organización/sede, recepción, finanzas, mantenimiento e instructor según autorización. El instructor solo ve sus clases y alumnos autorizados; finanzas no accede a notas deportivas privadas. El jugador controla metas, equipo, notas, agenda personal y preferencias privadas. Menores con tutor y restricciones de visibilidad y comunicación. Audita cambios sensibles y permite reportar incidencias.

Los proyectos de jugador y Manager están separados. Usa los mismos identificadores, estados y reglas de la aplicación correspondiente. Si ya existe conexión compartida, reutilízala; si no, documenta el contrato de intercambio y demuestra con datos ficticios coherentes, etiquetando la sincronización como pendiente. No simules que datos de dos proyectos aislados se sincronizan realmente. No dupliques la fuente de verdad de reservas, resultados, ranking ni pagos.

Prioriza Cloudflare Free, sin habilitar servicios de pago, claves reales, pagos reales, envíos reales o cambios de facturación. En prototipo usa datos ficticios y acciones simuladas identificadas. Verifica cuotas antes de un despliegue. No publiques ni reinicies registros reales sin autorización. Mantén las mejoras modulares y registra qué quedó implementado, probado y pendiente.

Implementa todas las ampliaciones Essential y las exclusivas Plus. Mantén módulos activables y los servicios externos sin conectar hasta autorización.

## Regla prioritaria: correspondencia con Mi Club y navegación administrativa

Mi Club es el nombre visible del dashboard deportivo PERSONAL del jugador en ambas apps V2; Mi Tennis Club es únicamente su nombre conceptual. No es una ficha institucional ni exige membresía. No construir una segunda app de jugadores ni un segundo dashboard personal en el Manager. Crear o conservar el acceso administrativo visible y permanente **Deportivo / Jugadores** (o el nombre equivalente que ya tenga el prototipo) con acceso directo a expediente deportivo, partidos, resultados/ranking, comunidad y logros. Desde el dashboard operativo, incluir accesos funcionales a las colas de resultados, partidos, clases y espera. En móvil deben estar accesibles desde la navegación principal administrativa o el menú principal desplegable, no ocultos en ajustes ni dependientes de una URL manual. Conservar todas las rutas y destinos existentes; no sacrificar una función por agrupar el menú.

El núcleo Mi Club (E01–E12) pertenece a ambas ediciones y no puede quedar desactivado por una configuración comercial. Respetar el icono y la ruta de Mi Club en la app del jugador como contrato funcional; este prompt solo modifica el Manager, no la otra app. El Manager no controla ni publica datos privados personales por defecto.

### Correspondencia obligatoria con el prompt V2 de la app

| App del jugador | Manager y reglas de datos |
|---|---|
| E01 Dashboard y evolución | Expediente y reportes autorizados; partidos confirmados, victorias, derrotas, efectividad, horas registradas y ranking; mismos criterios y filtros de período. No inferir duración ni contar cancelaciones. |
| E02 Historial | Partidos, resultados y disputas; distinguir personal externo, amistoso y competitivo; evitar duplicados al vincular reserva; no dar acceso automático a notas privadas. |
| E03 Rivales y dobles | Resultados autorizados y confirmados por participantes; una sola fuente para estadísticas y ranking; no exponer partidos externos privados. |
| E04 Compañeros | Directorio, filtros, convocatorias, planificación y moderación; respetar disponibilidad compartida y restricciones de menores. |
| E05 Agenda | Reservas, clases, partidos y eventos operativos; citas privadas no generan ocupación ni se muestran al administrador. |
| E06 Objetivos | Solo el jugador administra sus metas; instructor consulta objetivos compartidos expresamente y relacionados con sus alumnos. |
| E07 Equipamiento | Inventario personal y avisos privados; no crear un inventario administrativo del jugador ni editar sus registros. |
| E08 Logros | Configurar criterios, recalcular con datos válidos y atender incidencias; separar ranking y premios. |
| E09 Marcador | Gestionar únicamente resultados enviados y autorizados; un borrador no es resultado confirmado ni genera puntos. |
| E10 Compartir | La tarjeta y el envío son acciones del jugador; aplicar visibilidad y protección junior; gestionar reportes de contenido cuando proceda. |
| E11 Avisos y privacidad | Avisos operativos y permisos por rol/sede, sin acceso general a recordatorios personales. |
| E12 Navegación | Verificar accesibilidad del área Deportivo en Manager; Mi Club es acceso principal obligatorio en la app y no un módulo comercial opcional. |

### Correspondencia adicional Plus

- P01–P06: módulos administrativos 14, 15, 16, 17 y 24; conservar herramientas personales Essential, utilizar criterios de compatibilidad configurables, resultados y reglas de publicación autorizadas. La gamificación avanzada no modifica el ranking y el equipo personal permanece privado.
- P07–P10: módulos 18–23; inscripciones, cuadros, ligas, Ladder, interclubes, academia, evaluaciones y Coach. Los resultados deben avanzar cuadro/tabla y ranking elegible una sola vez. No desactivar Mi Club al deshabilitar Coach o torneos.
- P11–P17: módulos 25–30; actualidad editorial, comunidad, membresías, bonos, créditos, fidelización, tienda, marketplace, servicios y campañas, con estados coherentes entre Manager y jugador; todas las operaciones monetarias demo.
- P18–P22: módulos 13 y 31 y todos los paneles autorizados; configuración por organización, identidad, reportes, integraciones pendientes, instructores y navegación. Permitir activar módulos Plus autorizados, aplicar dependencias y preservar los datos y el núcleo Essential, incluido Mi Club.

## Navegación propuesta

Inicio | Operación | Deportivo | Competencias (retos, torneos, ligas, interclubes, marcador) | Academia y Coach | Comunidad y contenidos | Socios y fidelización | Comercio y servicios | Finanzas y reportes | Superadministración.

## Módulos y funcionamiento esperado

### 01. Dashboard operativo

- **Objetivo:** Entender en minutos qué necesita atención en cada sede.
- **Flujo administrativo:** Seleccionar sede y período; consultar ocupación, reservas confirmadas y pendientes, pagos pendientes y clases; revisar partidos finalizados, jugadores activos y resultados por validar; abrir cada indicador para llegar a su listado filtrado.
- **Reglas y excepciones:** Calcular desde registros existentes. Distinguir reservas de partidos efectivamente jugados; mostrar sin datos cuando corresponda. No sumar actividad privada externa a la operación del club.
- **Conexiones con el jugador y otros módulos:** Agenda, pagos, resultados, clases, comunidad y reportes.

### 02. Expediente de jugador

- **Objetivo:** Centralizar la atención deportiva y administrativa sin invadir la vida privada.
- **Flujo administrativo:** Buscar por nombre, categoría, nivel, sede y estado; abrir ficha con reservas, asistencia, clases, resultados autorizados y posición; consultar indicadores de actividad y reportes asociados; gestionar estado y contactar mediante los canales permitidos.
- **Reglas y excepciones:** Mostrar únicamente datos autorizados por rol y ámbito. No exponer objetivos, equipamiento, notas privadas o disponibilidad no compartida. Menores con tutor y visibilidad restringida.
- **Conexiones con el jugador y otros módulos:** Perfil del jugador, Mi Club, clases, ranking y moderación.

### 03. Partidos e historial deportivo

- **Objetivo:** Supervisar partidos vinculados al club y facilitar el registro correcto.
- **Flujo administrativo:** Filtrar por sede, fecha, modalidad y tipo; abrir participantes, reserva, marcador y estado; registrar resultado autorizado o solicitar confirmación; detectar posibles duplicados y consultar historial de cambios.
- **Reglas y excepciones:** Separar amistoso, competitivo y externo. Un registro personal externo no confirmado no cambia clasificación ni ocupación. No convertir reservas finalizadas en partidos jugados automáticamente.
- **Conexiones con el jugador y otros módulos:** Reservas, convocatorias, marcador personal, historial y ranking.

### 04. Resultados, disputas y ranking

- **Objetivo:** Mantener una clasificación confiable y resolver discrepancias.
- **Flujo administrativo:** Abrir cola de pendientes y disputados; revisar sets, participantes y evidencia autorizada; pedir aclaración o resolver con motivo; confirmar resultado y verificar actualización de historial, rivales, dobles y ranking.
- **Reglas y excepciones:** Aplicar reglas de categoría y modalidad; un competitivo confirmado puntúa una sola vez. Amistosos no puntúan. Corrección auditada con recálculo consistente. No presentar ranking interno como federativo.
- **Conexiones con el jugador y otros módulos:** E01–E03 y E09, partidos, ranking, notificaciones, auditoría.

### 05. Comunidad y búsqueda de compañeros

- **Objetivo:** Facilitar encuentros seguros y supervisar la participación.
- **Flujo administrativo:** Consultar convocatorias con reserva y grupos en planificación por separado; ver cupos, votaciones y quórum; revisar invitaciones y reportes; gestionar reportes, bloqueos y cierres justificados.
- **Reglas y excepciones:** No bloquear cancha ni cobrar en planificación sin reserva. Cancelar convocatoria no cancela automáticamente reserva. No exponer contactos ni chats privados sin un reporte y permiso apropiado. Proteger menores.
- **Conexiones con el jugador y otros módulos:** Buscador de compañeros, comunidad, agenda, reservas y moderación.

### 06. Lista de espera de canchas

- **Objetivo:** Recuperar turnos liberados sin generar dobles reservas.
- **Flujo administrativo:** Ver solicitudes por sede, fecha y horario; revisar orden y preferencias; al liberar turno comprobar disponibilidad y enviar aviso interno; mostrar plazo de reclamación; registrar aceptación, vencimiento o paso al siguiente.
- **Reglas y excepciones:** Sin cobro ni reserva automática. El jugador confirma y cumple la política de pago; evitar asignaciones simultáneas. Separar lista de espera de cancha de cupos en partidos y clases.
- **Conexiones con el jugador y otros módulos:** Reservas, cancelaciones, bloqueos, notificaciones y ocupación.

### 07. Agenda y operación de cancha

- **Objetivo:** Tener una vista única de recursos reservados y actividad real.
- **Flujo administrativo:** Consultar calendario diario/semanal por cancha e instructor; abrir reserva o clase; reprogramar, cancelar o bloquear según permisos; identificar partidos asociados y anotar asistencia cuando corresponda.
- **Reglas y excepciones:** No crear ocupación por metas, eventos privados o planificación sin reserva. Validar conflictos antes de confirmar. Conservar check-in y clima existentes; si faltan, identificarlos como brecha frente al alcance ampliado.
- **Conexiones con el jugador y otros módulos:** Reservas, clases, lista de espera, comunidad y reportes.

### 08. Instructores y seguimiento de alumnos

- **Objetivo:** Coordinar clases y reflejar el progreso autorizado del alumno.
- **Flujo administrativo:** Buscar instructor y disponibilidad; revisar clases, cupos y asistencia; consultar ficha de alumno vinculada a sus clases; permitir evaluación y comentarios autorizados; revisar cancelaciones y cobros.
- **Reglas y excepciones:** Instructor solo accede a alumnos y clases asignados. Verificar disponibilidad cruzada de cancha e instructor. No transformar notas privadas del jugador en evaluaciones del instructor.
- **Conexiones con el jugador y otros módulos:** Agenda, clases, pagos, historial deportivo y objetivos si el jugador los comparte.

### 09. Logros básicos y uso recurrente

- **Objetivo:** Reconocer participación con reglas simples y verificables.
- **Flujo administrativo:** Configurar hitos de primera victoria, partidos jugados y actividad mensual; previsualizar criterio; consultar conteos agregados y resolver incidencias de logros; activar o desactivar avisos permitidos.
- **Reglas y excepciones:** Sin premios monetarios, duplicados ni manipulación del ranking. Metas personales son del jugador; no obligarlas ni publicar su cumplimiento sin consentimiento.
- **Conexiones con el jugador y otros módulos:** Mi Club, resultados, objetivos y notificaciones.

### 10. Notificaciones y atención

- **Objetivo:** Administrar avisos relevantes y una cola de atención.
- **Flujo administrativo:** Filtrar alertas por sede, tipo y prioridad; abrir detalle de reserva, espera, pago, clase o disputa; asignar responsable, resolver o enviar aviso interno; consultar historial y estado de lectura disponible.
- **Reglas y excepciones:** Respetar preferencias de avisos no esenciales. Recordatorios de equipo y metas son privados. En demo no afirmar que salió un push, correo o WhatsApp real.
- **Conexiones con el jugador y otros módulos:** Todas las colas operativas, centro de avisos y auditoría.

### 11. Finanzas y reportes

- **Objetivo:** Relacionar actividad con operación e ingresos, conservando la gestión financiera ampliada de Plus.
- **Flujo administrativo:** Consultar comprobantes, pagos simulados, cobros presenciales, devoluciones, comisiones y conciliación; aprobar o rechazar comprobantes con motivo; filtrar reservas, ingresos, pendientes, ocupación y asistencia; sumar actividad deportiva por sede; exportar CSV según permisos.
- **Reglas y excepciones:** Mantener los flujos manuales y simulados existentes sin restringir Plus a comprobantes manuales. Diferenciar cobros confirmados y pendientes, devoluciones y comisiones cuando existan. Retención = jugadores que regresan en período definido; no contar usuarios de prueba como reales.
- **Conexiones con el jugador y otros módulos:** Reservas, clases, partidos, pagos y dashboard.

### 12. Configuración y administración general

- **Objetivo:** Controlar reglas de funcionamiento y accesos por organización.
- **Flujo administrativo:** Editar categorías, políticas de reserva, notificaciones, reglas de ranking y logros básicos; asignar administradores por sede; revisar registros de cambios y reportes; consultar indicadores generales autorizados.
- **Reglas y excepciones:** Conservar roles, organizaciones y sedes actuales. Habilitar los módulos Plus autorizados por organización y sede, respetando dependencias y permisos; el núcleo Essential, incluido Mi Club del jugador, permanece disponible. No mostrar notas ni información privada de jugadores. Cambios de reglas aplican hacia adelante salvo recálculo aprobado.
- **Conexiones con el jugador y otros módulos:** Superadministración, permisos, ranking, privacidad y auditoría.

### 13. Dashboard ejecutivo e inteligencia deportiva

- **Objetivo:** Consolidar la visión deportiva, operativa y comercial.
- **Flujo administrativo:** Elegir organización, sede y período; consultar actividad, ocupación, evolución de jugadores, torneos, ingresos por origen y alertas; abrir indicadores con filtros; comparar sedes y exportar.
- **Reglas y excepciones:** Distinguir ingresos confirmados, pendientes y simulados; no sumar saldo de monedero como venta. Mostrar tamaños de muestra y métricas sin datos. Limitar visibilidad por sede.
- **Conexiones con el jugador y otros módulos:** Todos los módulos Plus y Essential.

### 14. Compatibilidad entre jugadores

- **Objetivo:** Configurar criterios transparentes para recomendar compañeros.
- **Flujo administrativo:** Definir pesos iniciales: nivel 40%, horario 25%, ubicación 15%, preferencias 10%, participación 10%; revisar ejemplos y datos insuficientes; ajustar pesos; consultar invitaciones agregadas y reportes.
- **Reglas y excepciones:** Elegibilidad, privacidad y protección de menores prevalecen sobre puntuación. No inventar porcentajes ni revelar preferencias privadas. No alterar rating por compatibilidad.
- **Conexiones con el jugador y otros módulos:** Buscador, perfil, comunidad y Tennis Coach.

### 15. Analítica avanzada y rendimiento

- **Objetivo:** Identificar tendencias deportivas y oportunidades de servicio.
- **Flujo administrativo:** Filtrar por período, categoría, superficie, modalidad y sede; consultar rating, resultados, sets, tie-breaks, rachas y actividad; analizar comparativos autorizados de rivales y parejas; exportar agregados.
- **Reglas y excepciones:** Solo métricas derivadas de resultados registrados; distinguir muestra pequeña y datos faltantes. Sin diagnósticos ni estimaciones de duración no registrada.
- **Conexiones con el jugador y otros módulos:** Resultados, ranking, academia, dashboard y Coach.

### 16. Retos competitivos

- **Objetivo:** Administrar desafíos formales y resolver situaciones especiales.
- **Flujo administrativo:** Configurar elegibilidad, plazo y reglas; consultar enviados, aceptados, vencidos y disputados; vincular reserva una vez acordada; revisar resultado y resolver incidencias; verificar puntuación.
- **Reglas y excepciones:** Aceptación no reserva cancha por sí sola. Un reto no confirmado no puntúa. Evitar duplicados y preservar derecho de rechazo.
- **Conexiones con el jugador y otros módulos:** Comunidad, reservas, resultados y Ladder cuando corresponda.

### 17. Marcadores en vivo

- **Objetivo:** Supervisar anotación y publicación de encuentros autorizados.
- **Flujo administrativo:** Abrir partido activo; asignar anotador; consultar sets, games y puntos; pausar o corregir con motivo autorizado; revocar enlace público; cerrar y enviar resultado a confirmación.
- **Reglas y excepciones:** Enlace de lectura, publicación voluntaria y protección junior. Correcciones ordenadas y auditadas. Finalizar marcador no equivale a confirmar ranking. Demo sin afirmar transmisión externa real.
- **Conexiones con el jugador y otros módulos:** Marcador personal, torneos, resultados, comunidad.

### 18. Torneos: inscripción y reglas

- **Objetivo:** Organizar competencias individuales y dobles desde la publicación.
- **Flujo administrativo:** Crear torneo, categoría, sede, fechas, cupo, formato y tarifa demo; abrir inscripciones; validar elegibilidad y pareja; gestionar lista de espera, retiro, aprobación y pagos; cerrar inscripciones.
- **Reglas y excepciones:** Impedir inscripción duplicada; aplicar requisitos publicados y restricciones junior. Cancelaciones y devoluciones según política, sin premios ni cobros reales.
- **Conexiones con el jugador y otros módulos:** Jugadores, membresías, pagos, agenda y cuadros.

### 19. Torneos: cuadros, programación y resultados

- **Objetivo:** Ejecutar la competencia completa y publicar su clasificación.
- **Flujo administrativo:** Definir cabezas de serie y sorteo; generar eliminación, grupos o grupos más eliminación; asignar canchas y horas; reprogramar conflictos; confirmar marcadores y avanzar ganadores o tablas; cerrar evento.
- **Reglas y excepciones:** Desempates y walkover definidos antes de jugar; no modificar un cuadro con resultados sin revisión y auditoría. Validar solapes de recursos. Puntos del torneo separados de Elo.
- **Conexiones con el jugador y otros módulos:** Inscripciones, agenda, marcador en vivo, resultados y ranking.

### 20. Ligas internas y Ladder

- **Objetivo:** Gestionar competencias permanentes por temporada.
- **Flujo administrativo:** Crear temporada, división y reglas; inscribir jugadores; publicar fixtures o posiciones Ladder; administrar ventanas de retos y resultados; calcular tabla, ascensos y descensos; cerrar temporada.
- **Reglas y excepciones:** Diferenciar tabla de liga, Ladder y rating. Resultado confirmado se aplica una vez; reglas de inactividad y desempate visibles. No cambiar retrospectivamente sin auditoría.
- **Conexiones con el jugador y otros módulos:** Retos, partidos, reservas, torneos y ranking.

### 21. Interclubes

- **Objetivo:** Coordinar competencias entre organizaciones sin mezclar sus datos privados.
- **Flujo administrativo:** Crear evento, invitar clubes y aprobar participación; registrar equipos y elegibilidad; programar encuentros por sede; gestionar resultados y tabla; publicar clasificación autorizada.
- **Reglas y excepciones:** Cada club administra sus integrantes; operador autorizado coordina cruces. No mostrar datos financieros o privados de otras organizaciones.
- **Conexiones con el jugador y otros módulos:** Multiempresa, ligas, torneos, agenda y resultados.

### 22. Academia digital

- **Objetivo:** Gestionar formación y seguimiento por niveles.
- **Flujo administrativo:** Crear programas, ejercicios y objetivos; asignar instructores y alumnos; publicar calendario y materiales; revisar asistencia y progreso; instructor registra evaluación y retroalimentación; actualizar plan.
- **Reglas y excepciones:** Solo contenido propio o enlaces autorizados. No obligar a compartir objetivos personales. Proteger evaluaciones de menores y evitar diagnóstico médico.
- **Conexiones con el jugador y otros módulos:** Clases, agenda, bonos, perfil deportivo y Coach.

### 23. Tennis Coach

- **Objetivo:** Administrar recomendaciones deportivas basadas en reglas.
- **Flujo administrativo:** Editar biblioteca de ejercicios, preguntas y criterios; definir mínimo de datos para recomendar; previsualizar respuesta y explicación; activar contenido por nivel; revisar reportes de sugerencias.
- **Reglas y excepciones:** Primera versión sin IA generativa paga. Reconocer falta de datos; no inventar conclusiones ni sustituir orientación profesional. No exponer historial privado a otros.
- **Conexiones con el jugador y otros módulos:** Analítica, academia, compatibilidad y objetivos personales.

### 24. Agenda, equipamiento y gamificación Plus

- **Objetivo:** Coordinar actividad recurrente y retos de participación.
- **Flujo administrativo:** Configurar eventos, disponibilidad de servicios, recordatorios operativos y retos de actividad; publicar insignias y reglas; revisar participación agregada y corregir incidencias.
- **Reglas y excepciones:** Raquetas, calzado, mantenimiento y costos personales siguen privados. Separar logros de ranking y puntos comerciales. Eventos personales no ocupan recursos.
- **Conexiones con el jugador y otros módulos:** Agenda, logros, academia, reservas y notificaciones.

### 25. Comunidad avanzada y moderación

- **Objetivo:** Administrar el espacio social con controles claros.
- **Flujo administrativo:** Consultar reportes de publicaciones, fotos, comentarios y perfiles; revisar contenido señalado; aplicar advertencia, ocultación o bloqueo con motivo; registrar resolución y aviso; gestionar grupos autorizados.
- **Reglas y excepciones:** No leer conversaciones privadas indiscriminadamente. Limitar acceso a evidencia reportada. Visibilidad por publicación y restricciones de menores; no publicar contactos privados.
- **Conexiones con el jugador y otros módulos:** Feed, grupos, marketplace, perfiles y auditoría.

### 26. Membresías, invitados y bonos

- **Objetivo:** Gestionar derechos y servicios contratados por socios.
- **Flujo administrativo:** Crear planes, vigencia, tarifa, beneficios, límites y dependientes; asignar o renovar membresía demo; registrar invitados y pases; vender bono simulado 5/10/20; descontar sesión, ajustar o devolver según política.
- **Reglas y excepciones:** Validar membresía y saldo antes de reservar; no cobrar dos veces ni consumir bono por cancelación no aplicable. Controlar tutor y privacidad. Distinguir afiliación comercial del club de membresía del jugador.
- **Conexiones con el jugador y otros módulos:** Reservas, clases, tarifas, finanzas y perfiles.

### 27. Monedero y fidelización

- **Objetivo:** Controlar créditos y puntos sin confundirlos con dinero real.
- **Flujo administrativo:** Consultar movimientos; registrar recarga demo, consumo, reverso o ajuste autorizado; configurar acumulación de puntos y beneficios; procesar canje; reconciliar saldo y exportar.
- **Reglas y excepciones:** Saldo deriva de movimientos auditados. No editar directamente ni permitir doble consumo. Puntos separados de créditos y ranking; sin transferencias reales ni recargas reales.
- **Conexiones con el jugador y otros módulos:** Pagos, membresías, tienda, convenios y reportes.

### 28. Marketplace y tienda deportiva

- **Objetivo:** Separar anuncios entre socios de ventas del club.
- **Flujo administrativo:** Revisar anuncios y reportes, aprobar u ocultar según política; administrar productos, variantes, precios y stock de tienda; consultar carrito convertido en pedido, pago demo y preparación; cancelar o devolver con trazabilidad.
- **Reglas y excepciones:** Anuncio no es inventario del club ni ingreso propio. Stock no negativo, contactos protegidos y sin cobros reales. No liberar pedido hasta verificar condición de pago.
- **Conexiones con el jugador y otros módulos:** Comunidad, pagos, inventarios, fidelización y reportes.

### 29. Restaurante, alquileres y convenios

- **Objetivo:** Gestionar servicios complementarios desde una cola de operación.
- **Flujo administrativo:** Editar menú, disponibilidad y precios; recibir pedido demo y marcar preparación/entrega; registrar equipos, franjas, alquiler y devolución; publicar convenios y validar vigencia y canje.
- **Reglas y excepciones:** No asignar equipo simultáneamente; distinguir reservado, entregado y devuelto. No sumar pedidos cancelados como venta. Convenios con reglas visibles y sin redenciones dobles.
- **Conexiones con el jugador y otros módulos:** Tienda, reservas, membresías, monedero y finanzas.

### 30. Patrocinadores y centro de actualidad

- **Objetivo:** Gestionar contenidos editoriales y espacios comerciales.
- **Flujo administrativo:** Crear campaña, creatividad, ubicación, vigencia y público permitido; aprobar publicación y consultar impresiones/clics agregados; editar noticias, calendario ATP/WTA, Grand Slams, torneos nacionales y reglas; publicar con fecha y fuente.
- **Reglas y excepciones:** Publicidad identificada, sin perfilado de menores. No entregar datos personales a patrocinadores. Datos de demostración etiquetados; sin scraping ni feeds pagos o resultados profesionales en vivo.
- **Conexiones con el jugador y otros módulos:** Comunidad, contenidos, dashboard comercial y configuración.

### 31. Superadministración y módulos

- **Objetivo:** Configurar la edición, organizaciones y operación consolidada.
- **Flujo administrativo:** Administrar organizaciones y sedes; asignar responsables, identidad y planes; activar módulos con dependencias; revisar comparativos, incidencias y auditoría; consultar estado de integraciones y exportaciones.
- **Reglas y excepciones:** Desactivar un módulo opcional no borra datos; restringir acceso también fuera del menú. No permitir desactivar el núcleo Mi Club ni sus funcionalidades Essential mediante el configurador comercial. Mantener aislamiento por organización; las integraciones futuras figuran como no conectadas. No activar facturación.
- **Conexiones con el jugador y otros módulos:** Todos los módulos, permisos, planes, reportes y configuración.

## Pruebas de aceptación

- **Reserva y espera:** Cancelar una reserva demo, liberar el turno, notificar al primero elegible, reclamar dentro del plazo y comprobar que no hay doble asignación.

- **Partido y ranking:** Registrar un competitivo, disputar, resolver y verificar que ranking, historial y rivales se actualizan una sola vez; amistoso y externo no verificado no puntúan.

- **Clase y agenda:** Reservar una clase, verificar cancha/instructor, asistencia y el reflejo en los listados de ambos roles.

- **Comunidad:** Completar convocatoria y cerrar cupo; planificar sin reserva ni cobro; alcanzar quórum y comprobar disponibilidad antes de reservar.

- **Privacidad y permisos:** Cambiar de sede y rol; verificar que notas, objetivos y equipo privados no se exponen y que un instructor no consulta alumnos ajenos.

- **Pagos y móvil:** Aprobar/rechazar comprobante demo y abrir reporte; operar desde móvil; recargar y conservar datos; probar filtros y estados.

- **Torneo:** Inscribir y validar cupos, generar cuadro, programar sin solape, confirmar resultado y avanzar fase una sola vez.

- **Ladder e interclubes:** Aceptar reto, confirmar resultado y actualizar tabla; mantener separados ranking, liga y Ladder; comprobar aislamiento entre clubes.

- **Academia y Coach:** Asignar ejercicio y evaluación; mostrar recomendación explicable solo con muestra suficiente.

- **Membresía y créditos:** Activar plan familiar, reservar con bono, revertir consumo por cancelación autorizada y comprobar saldo sin duplicados.

- **Venta y servicio:** Procesar pedido demo, descontar stock una vez, entregar alquiler, impedir solape y validar canje de convenio.

- **Moderación y módulos:** Resolver reporte, retirar enlace de marcador y desactivar módulo con dependencias; conservar datos y bloquear acceso no autorizado.

- **Navegación y paridad Mi Club (obligatoria):** Abrir Manager en escritorio y móvil de 360 px con administrador de sede; acceder desde el menú principal a Deportivo/Jugadores, expediente, partidos, resultados/ranking y logros. Verificar que todos los accesos existentes siguen funcionando. Probar un resultado competitivo confirmado con datos ficticios y comprobar que historial, victorias, derrotas, efectividad, rivales/dobles y ranking autorizado se derivan del mismo resultado, una sola vez; no sumar duración sin registro. Verificar que metas, equipamiento, notas y agenda privada no aparecen en Manager. Si la app V2 está conectada realmente, comprobar que Mi Club del jugador refleja el cambio; si no, ejecutar solo pruebas locales con fixtures y declarar la sincronización entre proyectos pendiente, sin inventar una prueba cruzada.

- **Paridad Essential y activación Plus (obligatoria):** Verificar los 12 bloques comunes y los 19 adicionales; activar un módulo Plus autorizado y comprobar acceso, permisos y dependencias. Desactivar Coach o torneos de prueba y comprobar que el expediente, resultados y logros Essential permanecen disponibles; si existe conexión real, comprobar además que el icono y dashboard Mi Club permanecen accesibles para un jugador sin membresía. Si no existe conexión, documentar esta comprobación como pendiente en la app. No aceptar la desactivación del núcleo Mi Club como opción administrativa.

## Entrega

Genera vista previa funcional del Manager, implementa cambios, ejecuta compilación y pruebas disponibles. Entrega listado de módulos nuevos y reutilizados, flujos probados, faltantes, y correspondencia con la app del jugador. Usa datos demo; reporta resultados reales de las pruebas y no declares completada una integración que no fue ejecutada.
