import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceFooter, SocialNetwork } from "../../pages/saucedemo/SauceFooter";

const socialLinks: { network: SocialNetwork; url: string }[] = [
  { network: "x", url: "https://x.com/saucelabs" },
  { network: "facebook", url: "https://www.facebook.com/saucelabs" },
  { network: "linkedin", url: "https://www.linkedin.com/company/sauce-labs/" },
];

test.describe("SauceDemo - Redes sociales", { tag: ["@saucedemo", "@social"] }, () => {
  for (const { network, url } of socialLinks) {
    test(`abre ${network} en otra pestaña y conserva SauceDemo`, async ({
      page,
      context,
      authenticatedInventoryPage,
    }) => {
      const footer = new SauceFooter(page);
      const inventoryUrl = page.url();

      await test.step("Verifica el destino y la apertura del enlace", async () => {
        const link = footer.getSocialLink(network);
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("href", url);
        await expect(link).toHaveAttribute("target", "_blank");
      });

      await test.step("Comprueba la pestaña nueva sin depender del sitio externo", async () => {
        // Solo sustituye la respuesta externa. El enlace y el clic son reales.
        // La ruta se registra en el contexto para interceptar también el popup.
        await context.route(`${new URL(url).origin}/**`, (route) =>
          route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Destino social</title>" }),
        );
        const popup = await footer.openSocialLink(network);
        try {
          await expect(popup).toHaveURL(url);
          expect(await popup.opener()).toBe(page);
        } finally {
          await popup.close();
        }
      });

      await test.step("Vuelve al inventario con una sola pestaña abierta", async () => {
        await page.bringToFront();
        await expect(page).toHaveURL(inventoryUrl);
        await authenticatedInventoryPage.waitUntilLoaded();
        expect(context.pages()).toEqual([page]);
      });
    });
  }
});
