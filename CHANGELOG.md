# Historial de cambios — KTBFX

## 2026-12-25 — Actualización visual moderna (Edición 3.0)

### Diseño e identidad
- Nueva paleta unificada en **negro obsidiana (`#090B09`) + verde volt (`#B6FF2E`)**, alineada con el logotipo oficial `assets/icon.png`.
- Nuevas imágenes fotográficas de estudio generadas para Inicio, Biblioteca y Música (`assets/hero-kettlebell.jpg`, `assets/kettlebell-rack.jpg`, `assets/music-pulse.jpg`).
- Código modularizado y legible en `src/theme.ts`, `src/data/exercises.ts` y `App.tsx`.
- Jerarquía tipográfica moderna, radios consistentes, contraste mejorado y estados de toque sutiles.

### Mejoras de experiencia
- **Reproductor persistente en Música**: visible únicamente en la pestaña Música para dejar el Inicio despejado, manteniendo la reproducción activa en segundo plano entre pestañas.
- **Biblioteca mejorada**: filtro adicional por nivel (`Principiante`, `Intermedio`, `Avanzado`), buscador con limpieza rápida, etiquetas de nivel en color e insignia `▶ VIDEO` en los movimientos con demostración.
- **Favoritos rápidos**: botón de estrella integrado directamente en cada tarjeta de ejercicio.
- **Temporizador inteligente renovado**: presets rápidos (`Tabata 20/10`, `30/30`, `40/20`, `45/15`), barra de progreso visual y colores distintos para Actividad (verde volt) y Descanso (azul celeste).
- **Detalles de ejercicio más claros**: pasos numerados, acciones lado a lado y recordatorio de seguridad estilizado.
- **Progreso y perfil renovados**: tarjetas de rango, resumen de sesiones/favoritos/rutina y botón de acceso rápido al APK.
- **PWA y página web**: caché del service worker actualizado a `ktbfx-web-v2`, botón flotante de APK reposicionado para no tapar la navegación inferior (y con botón de cierre), y `docs/index.html` rediseñado.

## 2026-11-15 — Actualización de funciones y documentación

### Entrenamiento
- Catálogo de 94 movimientos con filtros, categorías y niveles.
- Guías paso a paso, indicaciones de carga y notas de seguridad.
- Fotos de referencia por categoría con créditos de autor y licencia.
- Acceso a búsquedas educativas externas de YouTube para movimientos básicos e intermedios.
- Rutinas editables y guardado local de favoritos e historial.
- Cronómetro y temporizador de intervalos con actividad/descanso configurable.
- Pausa, reanudación, reinicio, salto de fase, conteo de rondas y alertas habladas.
- Navegación lateral vertical y soporte para el botón físico Atrás de Android.

### Música
- Nueva pestaña de música con Dogmazic Radio integrada mediante WebView.
- Reproducción en línea y enlace para abrir el servicio externo.

### Compilación y repositorio
- Workflow de GitHub Actions para validar Expo, generar Android y producir un APK debug como artefacto.
- Configuración EAS con perfil preview APK y perfil production AAB.
- Documentación principal actualizada para describir funciones, compilación y limitaciones reales.

### Aclaraciones
- Las fotos se reutilizan como referencias de familias de movimientos; no hay una imagen distinta por cada uno de los 94 ejercicios.
- Los videos son resultados externos de YouTube, no archivos alojados por KTBFX.
- El perfil, los favoritos, la rutina y el historial son locales; no hay autenticación real ni sincronización en la nube.
- El paquete de logros está disponible por separado y requiere integración explícita con la app principal.
- La compilación y publicación deben verificarse en GitHub Actions / Expo; la configuración por sí sola no confirma que el APK o AAB se haya generado.
