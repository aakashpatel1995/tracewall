# Preguntas frecuentes

## ¿Tracewall es gratis? ¿Dónde está la trampa?

Es gratis y de código abierto (GPL-3.0). No hay anuncios, ni versión de pago, ni programa de «anuncios aceptables», ni cuenta, ni recopilación de datos. Puedes leer cada línea del código en este repositorio.

## ¿Tracewall recopila o envía mis datos?

No. Todo lo que registra (qué se bloqueó, en qué sitio, cuándo) se queda en tu navegador y se conserva 90 días. No hay servidores, analíticas ni cuentas. La única función que se conecta a internet es **Saltar patrocinios en vídeos de YouTube**, que está desactivada hasta que la activas; envía solo los 5 primeros caracteres de un hash del ID del vídeo, nunca el ID en sí. Más detalles en [PRIVACY.md](PRIVACY.md).

## ¿Por qué Chrome avisa de que puede «leer y cambiar todos tus datos en todos los sitios web»?

Todos los bloqueadores de anuncios reciben ese aviso. Necesitan acceso a todos los sitios para filtrar solicitudes y ocultar los espacios publicitarios en las páginas que visitas. Tracewall lo usa solo para eso, en tu dispositivo.

## Un sitio no funciona o no carga. ¿Qué hago?

Haz clic en el icono de Tracewall y elige **Excluir este sitio** (o **Excluir esta página** solo para esa dirección). El sitio se recarga sin bloqueos. Puedes gestionar la lista en **Ajustes**. Si falla un sitio popular, [avísanos](https://github.com/aakashpatel1995/tracewall/issues/new/choose) para que se puedan corregir las reglas.

## Todavía veo un anuncio. ¿Por qué?

Tracewall usa las listas de filtros comunitarias EasyList y EasyPrivacy, actualizadas con cada versión. Algunos anuncios se sirven desde los propios servidores del sitio y no se pueden distinguir del contenido. Usa **Ocultar un elemento…** en la ventana emergente para quitar todo lo que no quieras ver, y avísanos del sitio.

## ¿Bloquea los anuncios de vídeo de YouTube o Twitch?

YouTube: sí. Se eliminan los anuncios antes y durante los vídeos, y se ocultan los recuadros de anuncios junto al reproductor. Cuando YouTube tenía previsto un anuncio, a veces retiene el vídeo más o menos lo que habría durado, así que puedes ver una breve espera en negro en lugar del anuncio. YouTube cambia a menudo: si vuelven los anuncios, usa **¿Sigues viendo anuncios en este sitio?** en la ventana emergente. Twitch: sus anuncios van dentro de la emisión y no se pueden quitar, pero Tracewall los silencia y tapa el reproductor hasta que vuelve la emisión. Tracewall también puede saltar los **segmentos patrocinados** (menciones pagadas que hace el creador) en los vídeos de YouTube si lo activas.

## ¿En qué se diferencia Tracewall de uBlock Origin Lite?

uBlock Origin Lite es un bloqueador excelente y muy eficiente, centrado solo en bloquear. Tracewall bloquea con listas comunitarias parecidas y añade lo que los bloqueadores suelen esconder: qué empresas te rastreaban, desde dónde, en qué sitios, con un historial, un informe «Quién te sigue», resúmenes mensuales y anuales, avisos de huellas digitales y avisos de cookies rechazados por ti. Si solo quieres bloquear, uBlock Origin Lite es una gran opción.

## ¿Funciona en otros navegadores o en el móvil?

- **Edge, Brave, Opera y Vivaldi:** instálalo desde la Chrome Web Store. En Edge, abre la página de la tienda y permite las extensiones de otras tiendas.
- **Firefox, en ordenadores y Android:** [consíguelo en Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 o posterior; Firefox para Android 142 o posterior.
- **Safari, iPhone y iPad:** todavía no. Safari necesita una app aparte, y sus extensiones no pueden ver qué solicitudes se bloquearon, así que el historial no funcionaría allí.
- **Android:** usa Firefox para Android (arriba). Chrome para Android no admite extensiones.

## ¿Cómo paso mi historial a otro ordenador?

En la página del historial, usa **Guardar copia** y luego **Restaurar copia** en el otro ordenador. Los ajustes no se incluyen.

## ¿Dónde hago una pregunta o propongo una función?

En [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Los errores van en [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
