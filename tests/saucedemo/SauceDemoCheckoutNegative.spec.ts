import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceCartPage } from "../../pages/saucedemo/SauceCartPage";
import { SauceCheckoutInformationPage } from "../../pages/saucedemo/SauceCheckoutInformationPage";
import { loadSauceDemoCheckoutScenarios } from "../../utils/saucedemo/checkoutScenarioProvider";

const [scenario] = loadSauceDemoCheckoutScenarios();
const missingFields = [
  { field: "firstName", label: "nombre", error: "Error: First Name is required" },
  { field: "lastName", label: "apellido", error: "Error: Last Name is required" },
  { field: "postalCode", label: "código postal", error: "Error: Postal Code is required" },
] as const;

test.describe("SauceDemo - Checkout incompleto", { tag: ["@saucedemo", "@checkout-negative"] }, () => {
  for (const { field, label, error } of missingFields) {
    test(`rechaza el checkout sin ${label} y permite corregirlo`, async ({
      page,
      authenticatedInventoryPage,
    }) => {
      const cart = new SauceCartPage(page);
      const information = new SauceCheckoutInformationPage(page);

      await test.step("Prepara un carrito válido y abre los datos del cliente", async () => {
        await authenticatedInventoryPage.addProductToCart(scenario.products[0]);
        await authenticatedInventoryPage.openCart();
        await cart.waitUntilLoaded();
        await cart.checkout();
        await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      });

      await test.step(`Envía el formulario sin ${label} y comprueba el error`, async () => {
        const customer = { ...scenario.customer, [field]: "" };
        await information.fillDataAndContinue(customer.firstName, customer.lastName, customer.postalCode);
        await expect.poll(() => information.getErrorMessage()).toBe(error);
        await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      });

      await test.step("Corrige los datos y comprueba que puede avanzar al resumen", async () => {
        await information.fillDataAndContinue(
          scenario.customer.firstName,
          scenario.customer.lastName,
          scenario.customer.postalCode,
        );
        await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
      });
    });
  }
});
