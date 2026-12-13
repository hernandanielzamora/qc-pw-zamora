import { expect, test } from '@playwright/test';

// Las capturas y trazas quedan adjuntas al reporte HTML como evidencia.
test.use({ screenshot: 'on', trace: 'on' });

test.describe('Wikipedia - pruebas básicas', { tag: ['@wikipedia'] }, () => {
  test('el portal muestra el título y el buscador', async ({ page }) => {
    await test.step('Abrir el portal de Wikipedia', async () => {
      await page.goto('https://www.wikipedia.org/');
    });
    await test.step('Validar título y controles de búsqueda', async () => {
      await expect(page).toHaveTitle('Wikipedia');
      await expect(page.locator('#searchInput')).toBeVisible();
      await expect(page.locator('#searchInput')).toBeEditable();
      await expect(page.getByRole('button', { name: /search|buscar/i })).toBeVisible();
    });
  });

  test('el enlace Español abre la portada en español', async ({ page }) => {
    await page.goto('https://www.wikipedia.org/');
    await test.step('Ingresar a la edición en español', async () => {
      await page.locator('#js-link-box-es').click();
    });
    await test.step('Validar destino e idioma', async () => {
      await expect(page).toHaveURL(/https:\/\/es\.wikipedia\.org\/wiki\//);
      await expect(page).toHaveTitle(/Wikipedia.*enciclopedia libre/i);
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    });
  });

  test('buscar Argentina abre el artículo correcto', async ({ page }) => {
    await page.goto('https://www.wikipedia.org/');
    await test.step('Buscar Argentina en español', async () => {
      await page.locator('#searchLanguage').selectOption('es');
      await page.locator('#searchInput').fill('Argentina');
      await page.locator('#searchInput').press('Enter');
    });
    await test.step('Validar URL, título y encabezado del resultado', async () => {
      await expect(page).toHaveURL('https://es.wikipedia.org/wiki/Argentina');
      await expect(page).toHaveTitle(/Argentina.*Wikipedia/);
      await expect(page.getByRole('heading', { name: 'Argentina', exact: true, level: 1 })).toBeVisible();
    });
  });

  test('el artículo de Argentina contiene secciones principales', async ({ page }) => {
    await page.goto('https://es.wikipedia.org/wiki/Argentina');
    await test.step('Validar el contenido visible del artículo', async () => {
      await expect(page.getByRole('heading', { name: 'Argentina', exact: true, level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Historia', exact: true, level: 2 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Geografía', exact: true, level: 2 })).toBeVisible();
    });
  });
});
