# TP integrador de Automation: SauceDemo

Ampliación de la suite existente de Playwright y TypeScript. La entrega obligatoria valida enlaces sociales, ejecuta dos compras desde JSON y configura GitHub Actions para correr únicamente SauceDemo.

## Preparación y ejecución

Usar Node.js 24 (la versión configurada en CI), npm y acceso a SauceDemo.

```sh
npm ci
npx playwright install chromium
npm run test:saucedemo
npm run test:report
```

En PowerShell, si la política de ejecución bloquea `npm.ps1`, usar `npm.cmd` y `npx.cmd` en lugar de cambiar la política del equipo.

El comando exacto de CI también se puede ejecutar localmente:

```sh
npx playwright test tests/saucedemo --project=chromium
```

Para ejecutar solo una parte:

```sh
npx playwright test tests/saucedemo/SauceDemoSocialTest.spec.ts
npx playwright test tests/saucedemo/SauceDemoCheckoutTest.spec.ts
```

## Cobertura obligatoria

| Requisito | Implementación | Validaciones |
| --- | --- | --- |
| Redes sociales | `SauceFooter.ts` y `SauceDemoSocialTest.spec.ts` | X, Facebook y LinkedIn: `href`, `target`, popup real, URL, cierre y regreso a SauceDemo. |
| Dos escenarios JSON | `data/saucedemo-checkout-scenarios.json` y provider existente | Diferentes productos y clientes; mismo esquema y sin duplicar datos de compra en el spec. |
| Compra y resumen | `SauceDemoCheckoutTest.spec.ts` y Pages existentes | Cantidad y nombres del carrito y resumen, subtotal, impuesto, total, URL y mensaje final. |
| CI | `.github/workflows/playwright.yml` | PR hacia `develop` o `main`, Node 24, Chromium, solo SauceDemo y reporte con `if: always()`. |

### Escenarios

| Escenario | Productos | Cliente de prueba | Subtotal | Impuesto | Total |
| --- | --- | --- | ---: | ---: | ---: |
| Dos productos | Backpack + Bike Light | Test User, CP 12345 | $39.98 | $3.20 | $43.18 |
| Remera y body | Bolt T-Shirt + Onesie | Ana Prueba, CP 4400 | $23.98 | $1.92 | $25.90 |

Los importes del segundo escenario se verificaron en la aplicación antes de guardarlos. Cada registro genera cuatro tests: agregar, quitar, alternar desde detalle y completar checkout.

## Estructura y repetibilidad

- `tests/saucedemo/`: orquestación de los pasos y asserts.
- `tests/fixtures/saucedemo.fixture.ts`: preparación del login y del inventario autenticado.
- `pages/saucedemo/`: locators y acciones de la interfaz.
- `data/`: productos, clientes y resultados esperados.
- `utils/saucedemo/`: carga y validación de los JSON.

El provider lee los registros en un orden definido. Los datos son fijos y cada test dispone de su propio contexto de navegador. Playwright puede ejecutar los tests en paralelo: el orden de finalización puede variar, pero los escenarios y sus resultados esperados no cambian. No se usa aleatoriedad ni se comparte un carrito entre tests.

Las pruebas sociales hacen clic en los enlaces reales. Solo se sustituye la respuesta HTTP del dominio externo mediante `context.route`, también para la primera navegación del popup. Se valida su URL, no el contenido de las redes ni su disponibilidad. El evento `popup` se empieza a esperar antes del clic; la pestaña se cierra en `finally`.

## CI y reporte

Al abrir o actualizar un PR hacia `develop` o `main`, el job `test` instala dependencias con `npm ci`, instala Chromium y ejecuta solo `tests/saucedemo`. También corre con pushes a esas dos ramas. No se ejecutan los ejercicios de Booking ni Practice en este workflow.

El reporte HTML se guarda como artefacto `playwright-report` durante 30 días. `if: always()` intenta publicarlo incluso si fallan las pruebas; si el job falla antes de generar el reporte, no habrá archivos para publicar. Para un fallo de test, el reporte contiene escenario y paso fallido. La configuración existente de CI permite dos reintentos y guarda trace en el primero.

Para consultar la evidencia:

1. Abrir el PR y su check **Playwright Tests / test**, o ir a **Actions**.
2. Entrar en la ejecución correspondiente al último commit del PR.
3. Verificar que el resultado sea exitoso y revisar el log de **Run SauceDemo tests**.
4. Descargar el artefacto `playwright-report` y descomprimirlo.
5. Desde el repositorio ejecutar `npx playwright show-report "ruta/al/reporte"`.

## Validación registrada el 15/12/2026

- Base `develop` en `42580a6`: 12 pruebas aprobadas.
- Resultado final local: **19 aprobadas, 0 fallidas, 0 omitidas y sin reintentos**, con Chromium. Son 3 de login, 5 de inventario, 8 de carrito/checkout y 3 sociales.
- Prueba de comprobación: un total esperado de `$0.00` produjo el fallo esperado frente a `$25.90`. El JSON correcto se restauró inmediatamente; no se agregó un caso negativo a la suite.
- TypeScript de SauceDemo: sin errores. La revisión global encuentra dos imports previos incorrectos de `../bookingModal` en `BookingBasePage.ts` y `BookingResultsPage.ts`, fuera del alcance.
- La primera ejecución restringida falló con `ERR_NETWORK_ACCESS_DENIED`; al habilitar el acceso de red, pasó sin modificar los tests.
- **CI aprobado en el [PR #2](https://github.com/hernandanielzamora/qc-pw-zamora/pull/2)**: [ejecución verificada](https://github.com/hernandanielzamora/qc-pw-zamora/actions/runs/49676376648) del commit `662cf9e`, con 19 pruebas aprobadas y artefacto `playwright-report` publicado y descargado. Al actualizar el PR, comprobar también el check del último commit antes de entregar.

Las evidencias locales están en `output/tp-final/`, ignoradas por Git. Se conservan el baseline, el reporte final y el fallo intencional. No se versionan reportes generados ni credenciales nuevas.

## Qué entregar

1. Repositorio o PR hacia `develop` con código, JSON y workflow, y commits separados por cambio significativo.
2. Este README con instalación, comandos, reporte y nota de repetibilidad.
3. Enlace a una ejecución **exitosa de CI del último commit del PR** y su reporte descargable.
4. Demo de hasta cinco minutos: alcance, Pages/fixture/JSON, dos compras, redes y reporte.

La guía de estudio está en [Word](docs/tp-integrador-guia-estudio.docx) y en [PDF de consulta](docs/tp-integrador-guia-estudio.pdf). Incluye decisiones, explicación de las comprobaciones y un guion para presentar. El PDF se generó con una vista previa del DOCX; la paginación puede variar al abrirlo en Word. La guía complementa la entrega; no reemplaza el reporte de CI ni la demo.

Los opcionales (semilla aleatoria, checkout negativo u otro navegador) quedan para una etapa posterior, después de cerrar la aceptación obligatoria.
