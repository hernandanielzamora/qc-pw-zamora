# Pruebas básicas de Wikipedia

Autor: Hernán Daniel Zamora. Fecha: 13/12/2026.

## Resumen

Se agregaron cuatro pruebas independientes de navegación y contenido sobre Wikipedia con Playwright y TypeScript. Se identifican con `@wikipedia` y usan Chromium. Cada prueba conserva una captura final y una traza en el reporte HTML.

| Caso | Validaciones |
| --- | --- |
| Portal | Título Wikipedia, buscador visible y editable, botón de búsqueda visible. |
| Español | Navegación desde el portal, URL de la edición española, título e idioma del documento. |
| Búsqueda | Selección de español, búsqueda de Argentina, URL, título y encabezado del artículo. |
| Contenido | Encabezados Argentina, Historia y Geografía en el artículo. |

## Ejecución y resultado

```powershell
npm.cmd run test:wikipedia -- --workers=2
npm.cmd run test:report
```

Resultado local registrado: **4 aprobadas, 0 fallidas, 0 omitidas**, sin reintentos, en aproximadamente 5,6 segundos. La ejecución usa el sitio público real, sin mocks. La duración puede variar.

El archivo nuevo supera la verificación aislada de TypeScript. El chequeo general del repositorio detecta dos errores preexistentes TS2307 en `pages/booking/BookingBasePage.ts` y `pages/booking/BookingResultsPage.ts`, por imports de `../bookingModal`. Esos archivos no se modificaron.

## Evidencia

El paquete de entrega incluye informe PDF, reporte HTML completo, resultados JSON, capturas, trazas y una copia del código agregado. El resultado corresponde solamente a la selección `@wikipedia`; no representa la ejecución completa de las demás suites ni una validación de GitHub Actions.

Se necesita acceso a Internet y los navegadores de Playwright instalados. Las pruebas son de solo lectura y no requieren cuentas.
