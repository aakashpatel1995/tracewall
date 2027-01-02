# Política de privacidad de Tracewall

Última actualización: 27 de diciembre de 2026

Tracewall no recopila, transmite, vende ni comparte ningún dato. No tiene servidores, ni analíticas, ni cuentas. Todo lo que guarda se queda en tu navegador, en tu dispositivo.

Esta política se aplica a Tracewall en todos los navegadores en los que funciona, incluidos Chrome y Firefox (en ordenadores y Android). Donde dice Chrome, Firefox funciona igual.

## Qué se guarda en tu dispositivo

- **Historial de bloqueos.** Para cada solicitud bloqueada: la hora, el sitio en el que estabas y el dominio bloqueado. No se guardan las URL completas. El historial se conserva 90 días y puedes borrarlo cuando quieras con **Borrar historial** en la página del historial. Solo borra lo que guarda Tracewall; nunca toca el historial de tu navegador.
- **Totales.** Cuántas veces se ha bloqueado cada dominio y una estimación de los datos ahorrados. También cuántos vídeos de YouTube quedaron sin anuncios, cuántas pausas publicitarias de Twitch se taparon y cuántos sitios fraudulentos se frenaron: solo cifras, nunca qué vídeos, directos o sitios.
- **Resúmenes mensuales.** Cuando termina un mes, se guarda un breve resumen para el resumen anual: cuántas solicitudes se bloquearon, a qué empresas de rastreo y categorías pertenecían, y en qué días de la semana y a qué horas. No contiene sitios, páginas ni URL. **Borrar historial** también los borra.
- **Insignias.** Los niveles de insignias que has alcanzado y cuándo. **Borrar historial** los conserva, junto con los contadores de YouTube, Twitch y sitios fraudulentos de arriba, salvo que marques **Restablecer también insignias y contadores**.
- **Copias, solo si haces una.** **Guardar copia** en la página del historial escribe tu historial, los resúmenes mensuales, los totales y las insignias en un archivo de tu ordenador. Tracewall no lo envía a ningún sitio; dónde acaba lo decides tú. Incluye los sitios de tu historial, así que guárdalo en privado. **Restaurar copia** vuelve a cargar un archivo así; nunca cambia tus ajustes.
- **Tus ajustes.** Los sitios y páginas que has excluido del bloqueo, los elementos que has decidido ocultar y qué protecciones están activadas.

Las pestañas de incógnito nunca se guardan en el historial. Puedes dejar de registrar el historial cuando quieras con el interruptor **Guardar historial** de la página del historial. Al quitar la extensión se borran todos estos datos.

## Qué sale de tu dispositivo

Nada, salvo que actives **Saltar patrocinios en vídeos de YouTube**. Si no, Tracewall no hace ninguna solicitud de red propia. Las reglas de filtrado y la lista de empresas de rastreo vienen incluidas en la extensión y solo se actualizan con las actualizaciones normales de la extensión.

La página de bienvenida que se abre al instalar Tracewall forma parte de la extensión y no carga nada de internet. Cuando quitas Tracewall, tu navegador abre una página de despedida en el sitio web de Tracewall (tracewall.azee.ca) que pregunta qué ha fallado. Su dirección solo contiene tu idioma, nada sobre ti ni sobre lo que navegas. El sitio web no tiene analíticas ni cookies; como cualquier sitio web, su alojamiento (GitHub Pages) ve tu dirección IP.

**Saltar patrocinios en vídeos de YouTube** está desactivado por defecto. Cuando lo activas, Tracewall consulta la base de datos comunitaria de [SponsorBlock](https://sponsor.ajay.app/) para obtener los segmentos patrocinados de cada vídeo de YouTube que abres. No envía el ID del vídeo: envía solo los 5 primeros caracteres de un hash SHA-256 de ese ID, que comparten muchos vídeos, y elige el vídeo correcto de la respuesta en tu dispositivo. La solicitud no lleva cookies ni referente. Como cualquier sitio web, el servidor de SponsorBlock (y Cloudflare, que lo utiliza) ve tu dirección IP; consulta la [política de privacidad de SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). La respuesta se guarda durante una hora, solo en memoria. El recuento de segmentos saltados se queda en tu dispositivo.

Con **Global Privacy Control** activado (por defecto), Chrome añade la señal `Sec-GPC: 1` a las solicitudes que ya hace, lo que pide a cada sitio que no venda ni comparta tus datos. La señal es la misma para todo el mundo y no contiene información sobre ti. Puedes desactivarla en la página de ajustes.

Con **Detectar huellas digitales** activado (por defecto), Tracewall vigila las páginas en busca de scripts que intentan reconocer tu dispositivo sin cookies. Anota el sitio y la dirección del script en el historial de tu dispositivo, que se conserva 90 días como el resto del historial, y nunca lo envía a ningún sitio. No cambia lo que ve la página. Con **Bloquear scripts de huella digital automáticamente** activado (por defecto), un script detectado de una empresa de rastreo conocida o de un proveedor de huellas digitales se bloquea a partir de entonces en todos los sitios; la lista de scripts bloqueados se queda en tu dispositivo.

Con **Rechazar avisos de cookies** activado (por defecto), Tracewall pulsa «Rechazar todo» por ti en el aviso de consentimiento de cookies de un sitio. Es la misma respuesta que podrías dar tú a mano: el sitio guarda tu rechazo como lo haría normalmente. Tracewall solo guarda una nota, mientras la pestaña esté abierta, de que se rechazó un aviso en esa página, y un recuento de avisos rechazados en tu dispositivo. Ninguna de las dos cosas sale de tu dispositivo.

Con **Avisarme de sitios fraudulentos** activado (por defecto), Tracewall detiene las páginas de sitios conocidos de estafa, phishing y malware antes de que carguen y muestra un aviso en su lugar. Las listas de esos sitios vienen con la extensión, así que la comprobación se hace en tu dispositivo y no se consulta nada en internet. Para que el aviso pueda nombrar el sitio, la dirección que abre cada pestaña se guarda en la memoria de sesión del navegador, una por pestaña, sustituida por la siguiente y borrada al cerrar la pestaña o el navegador. **Continuar de todos modos** deja pasar ese sitio hasta que reinicies el navegador. **¿Es seguro este sitio? Avísanos** abre una incidencia de GitHub ya rellenada que solo nombra el sitio; no se envía nada a menos que la envíes tú.

## Permisos

El permiso opcional **notifications** (notificaciones) solo se solicita si activas **Resumen semanal** en la página de ajustes. Tracewall muestra entonces una notificación a la semana con tus propias cifras de la semana anterior, generada en tu dispositivo, y devuelve el permiso cuando lo desactivas.

El permiso opcional **privacy** (privacidad) solo se solicita si activas uno de los ajustes de privacidad de Chrome en la página de ajustes (filtraciones de IP por WebRTC, cookies de terceros, pings al hacer clic en enlaces, precarga de páginas). Tracewall lo usa solo para cambiar esos ajustes, y devuelve el control a Chrome cuando los desactivas o apagas Tracewall.


Tracewall necesita acceso a los sitios que visitas para poder bloquear las solicitudes de anuncios y rastreadores, ocultar los espacios publicitarios y registrar lo que ha bloqueado. Ese acceso se usa solo para esos fines, en tu dispositivo.

## Limited Use

El uso que hace Tracewall de la información recibida de las API de Chrome cumple la [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), incluidos los requisitos de Limited Use. La actividad de navegación se usa solo para ofrecer las funciones de bloqueo e historial descritas arriba, nunca se transfiere a nadie (salvo el prefijo del hash del ID de un vídeo de YouTube descrito arriba, cuando activas el salto de patrocinios), nunca la lee ninguna persona aparte de ti, y nunca se vende ni se usa para publicidad.

## Código fuente

Tracewall es de código abierto con la licencia GPL-3.0. Puedes leer exactamente lo que hace en el repositorio del proyecto.

## Contacto

Preguntas o dudas: abre una incidencia (issue) en el repositorio del proyecto.
