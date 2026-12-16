import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { SauceCheckoutInformationPage } from "../../pages/saucedemo/SauceCheckoutInformationPage";
import { SauceCheckoutOverviewPage } from "../../pages/saucedemo/SauceCheckoutOverviewPage";
import { SauceCheckoutCompletePage } from "../../pages/saucedemo/SauceCheckoutComplete";
import { loadSauceDemoCheckoutScenarios } from "../../utils/saucedemo/checkoutScenarioProvider";
import { loadProductCatalog, readCheckoutSeed, selectSeededProducts } from "../../utils/saucedemo/seededProductSelection";

const seed = readCheckoutSeed();
const catalog = loadProductCatalog();
const products = selectSeededProducts(catalog, 2, seed);
const [template] = loadSauceDemoCheckoutScenarios();
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

test.describe("SauceDemo - Compra con semilla", { tag: ["@saucedemo", "@seed"] }, () => {
  test(`completa una compra reproducible (semilla ${seed})`, async ({
    page,
    authenticatedInventoryPage: inventory,
  }, testInfo) => {
    const names = products.map((product) => product.name);
    const subtotal = products.reduce((sum, product) => sum + product.priceInCents, 0);
    const tax = Math.round(subtotal * 8 / 100);
    const cart = new SauceCartPage(page);
    const information = new SauceCheckoutInformationPage(page);
    const overview = new SauceCheckoutOverviewPage(page);
    const complete = new SauceCheckoutCompletePage(page);

    await testInfo.attach("seleccion-con-semilla", {
      body: JSON.stringify({ seed, products, subtotal, tax, total: subtotal + tax }, null, 2),
      contentType: "application/json",
    });

    await test.step("Verifica catálogo y precios, y agrega la selección reproducible", async () => {
      expect((await inventory.getProductNames()).sort()).toEqual(catalog.map((p) => p.name).sort());
      for (const product of products) {
        expect(await inventory.getProductPrice(product.name)).toBe(money(product.priceInCents));
        await inventory.addProductToCart(product.name);
      }
      expect(await inventory.getCartBadgeText()).toBe(String(products.length));
    });

    await test.step("Comprueba el carrito y completa los datos del cliente", async () => {
      await inventory.openCart();
      await cart.waitUntilLoaded();
      expect(await cart.getItemCount()).toBe(products.length);
      expect(await cart.getItemNames()).toEqual(names);
      await cart.checkout();
      await information.fillDataAndContinue(template.customer.firstName, template.customer.lastName, template.customer.postalCode);
    });

    await test.step("Valida el resumen contra el catálogo independiente en centavos", async () => {
      await overview.waitUntilLoaded();
      expect(await overview.getItemCount()).toBe(products.length);
      expect(await overview.getItemNames()).toEqual(names);
      expect(await overview.getSubtotal()).toBe(`Item total: ${money(subtotal)}`);
      expect(await overview.getTax()).toBe(`Tax: ${money(tax)}`);
      expect(await overview.getTotal()).toBe(`Total: ${money(subtotal + tax)}`);
    });

    await test.step("Finaliza y comprueba la confirmación", async () => {
      await overview.finish();
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect.poll(() => complete.getCompleteHeaderText()).toBe(template.expected.confirmation);
    });
  });
});
