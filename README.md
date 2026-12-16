# TP integrador completo: SauceDemo

Suite E2E de Playwright y TypeScript con los cuatro requisitos obligatorios y los tres opcionales: redes, compras JSON, validación, CI, checkout negativo, selección con semilla y segundo navegador.

## Preparación y ejecución

Usar Node.js 24 (la versión configurada en CI), npm y acceso a SauceDemo.

```sh
npm ci
npx playwright install chromium firefox
npm run test:saucedemo
npm run test:report
```

En PowerShell, si la política de ejecución bloquea `npm.ps1`, usar `npm.cmd` y `npx.cmd` en lugar de cambiar la política del equipo.

El comando exacto de CI también se puede ejecutar localmente:

```sh
npm run test:saucedemo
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
| CI | `.github/workflows/playwright.yml` | PR hacia `develop` o `main`, Node 24, Chromium y Firefox, solo SauceDemo y reporte con `if: always()`. |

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

El provider lee los dos registros obligatorios en un orden definido. Sus datos siguen siendo fijos y cada test dispone de su propio contexto. Playwright puede ejecutarlos en paralelo: el orden de finalización puede variar, pero los resultados esperados no cambian. La compra opcional usa una semilla en un test separado; no reemplaza los registros obligatorios ni comparte carrito con otro test.

Las pruebas sociales hacen clic en los enlaces reales. Solo se sustituye la respuesta HTTP del dominio externo mediante `context.route`, también para la primera navegación del popup. Se valida su URL, no el contenido de las redes ni su disponibilidad. El evento `popup` se empieza a esperar antes del clic; la pestaña se cierra en `finally`.

## CI y reporte

Al abrir o actualizar un PR hacia `develop` o `main`, el job `test` instala dependencias con `npm ci`, instala Chromium y Firefox con `npx playwright install --with-deps chromium firefox` y ejecuta solo `tests/saucedemo` mediante `npm run test:saucedemo`. Usa cuatro workers tanto localmente como en CI. También corre con pushes a esas dos ramas. Booking y Practice quedan fuera de este workflow; el proyecto Firefox se limita a SauceDemo.

El reporte HTML se guarda como artefacto `playwright-report` durante 30 días. `if: always()` intenta publicarlo incluso si fallan las pruebas; si el job falla antes de generar el reporte, no habrá archivos para publicar. Para un fallo de test, el reporte contiene escenario y paso fallido. La configuración existente de CI permite dos reintentos y guarda trace en el primero.

Para consultar la evidencia:

1. Abrir el PR y su check **Playwright Tests / test**, o ir a **Actions**.
2. Entrar en la ejecución correspondiente al último commit del PR.
3. Verificar que el resultado sea exitoso y revisar el log de **Run SauceDemo tests**.
4. Descargar el artefacto `playwright-report` y descomprimirlo.
5. Desde el repositorio ejecutar `npx playwright show-report "ruta/al/reporte"`.

## Validación y evidencia

- Base `develop` en `42580a6`: 12 pruebas aprobadas.
- Etapa obligatoria: **19 aprobadas** con Chromium. Son 3 de login, 5 de inventario, 8 de carrito/checkout y 3 sociales.
- Proyecto completo local: **46 aprobadas, 0 fallidas, omitidas o inestables, sin reintentos**. Son 23 casos por navegador: los 19 anteriores, 3 negativos y 1 con semilla. Límite: cuatro workers.
- El primer intento con diez workers produjo 6 timeouts de Firefox y 40 aprobadas. Con cuatro workers pasaron las 46 sin ampliar timeouts ni cambiar asserts; el intento anterior se conservó como evidencia.
- Semilla predeterminada repetida dos veces y semilla 42 verificadas. Se comprobaron límites, ausencia de duplicados, estabilidad al invertir el catálogo y que el helper no lo modifique.
- Prueba de comprobación: un total esperado de `$0.00` produjo el fallo esperado frente a `$25.90`. El JSON correcto se restauró inmediatamente; no se agregó un caso negativo a la suite.
- TypeScript de SauceDemo: sin errores. La revisión global encuentra dos imports previos incorrectos de `../bookingModal` en `BookingBasePage.ts` y `BookingResultsPage.ts`, fuera del alcance.
- La primera ejecución restringida falló con `ERR_NETWORK_ACCESS_DENIED`; al habilitar el acceso de red, pasó sin modificar los tests.
- Proyecto completo en CI: **46 aprobadas**, reporte publicado y descargado. [Ejecuci?n funcional verificada](https://github.com/hernandanielzamora/qc-pw-zamora/actions/runs/49679302866), commit `2199301`. La descripci?n del PR registra tambi?n el check de la ?ltima revisi?n de documentaci?n.
- CI obligatorio aprobado en el [PR #2](https://github.com/hernandanielzamora/qc-pw-zamora/pull/2): [ejecución histórica](https://github.com/hernandanielzamora/qc-pw-zamora/actions/runs/49677306411), con 19 aprobadas y reporte publicado. La evidencia del proyecto completo se consulta en el último check del PR, en su descripción y en el guion final; el [índice de ejecuciones de la rama](https://github.com/hernandanielzamora/qc-pw-zamora/actions/workflows/playwright.yml?query=branch%3Afeature%2Ftp-final-saucedemo) permite localizarla.

Las evidencias están en `output/tp-final/`, ignoradas por Git. La etapa completa se conserva en `opcionales/local` y `opcionales/ci`. Se conservan también baseline, fase obligatoria e intentos fallidos. No se versionan reportes generados ni credenciales nuevas.

## Qué entregar

1. Repositorio o PR hacia `develop` con código, JSON y workflow, y commits separados por cambio significativo.
2. Este README con instalación, comandos, reporte y nota de repetibilidad.
3. Enlace a una ejecución **exitosa de CI del último commit del PR** y su reporte descargable.
4. Demo de hasta cinco minutos: alcance, Pages/fixture/JSON, dos compras, redes y reporte.

El **guion final del proyecto completo** está en [Word](docs/tp-integrador-guion-presentacion.docx) y [PDF de consulta](docs/tp-integrador-guion-presentacion.pdf). Incluye preparación, recorrido de cinco minutos, qué decir por sección, comandos, resultados, preguntas y checklist. La [guía anterior](docs/tp-integrador-guia-estudio.docx) corresponde a la etapa obligatoria y conserva sus cifras históricas de 19 pruebas. El PDF se genera desde una vista previa del DOCX; Word puede paginar de otra forma. La demo debe realizarla el alumno.

## Tres opcionales implementados

### Checkout negativo

`SauceDemoCheckoutNegative.spec.ts` comprueba por separado nombre, apellido y código postal faltantes. Reutiliza los datos del primer escenario, vacía solo el campo evaluado, valida el error exacto y que siga en `checkout-step-one.html`. Después corrige los datos y verifica que avance a `checkout-step-two.html`.

### Selección con semilla

`SAUCE_SEED` admite enteros de 0 a 4294967295; el valor predeterminado es **20261215**. `seededProductSelection.ts` ordena el catálogo por nombre y mezcla una copia con Mulberry32 y Fisher-Yates para seleccionar dos productos sin reemplazo. La misma semilla y catálogo producen la misma selección, aunque cambie su orden. Dos semillas distintas pueden coincidir en una selección.

El catálogo esperado está en `data/saucedemo-product-catalog.json`, con precios enteros en centavos. El test compara los precios del inventario contra ese catálogo y calcula subtotal, impuesto del 8 % redondeado y total esperados; no copia el total del resumen como resultado esperado. La semilla, los productos y los importes se adjuntan al reporte como `seleccion-con-semilla`.

| Semilla | Productos, en orden | Subtotal | Impuesto | Total |
| --- | --- | ---: | ---: | ---: |
| 20261215 | Test.allTheThings() T-Shirt (Red), Bike Light | $25.98 | $2.08 | $28.06 |
| 42 | Bike Light, Backpack | $39.98 | $3.20 | $43.18 |

### Firefox y comandos de los opcionales

Los 23 casos se ejecutan en Chromium y Firefox: **46 ejecuciones**, sin matriz ni workflows duplicados. En PowerShell:

```powershell
npm.cmd run test:saucedemo:chromium
npm.cmd run test:saucedemo:firefox
npm.cmd run test:saucedemo:negative
npm.cmd run test:saucedemo:seed
npm.cmd run test:saucedemo:seed -- --repeat-each=2
```

Para cambiar la semilla y volver al valor predeterminado:

```powershell
$env:SAUCE_SEED = '42'
npm.cmd run test:saucedemo:seed
Remove-Item Env:SAUCE_SEED
```

Para mostrar un navegador visible, agregar `-- --headed` a un script npm. Para usar la interfaz de Playwright: `npm.cmd run test:saucedemo -- --ui`. El guion propone preparar el reporte completo antes de grabar y seleccionar solo las pruebas necesarias durante los cinco minutos.
