import { Locator, Page } from "@playwright/test";

export type SocialNetwork = "x" | "facebook" | "linkedin";

export class SauceFooter {
  constructor(private readonly page: Page) {}

  getSocialLink(network: SocialNetwork): Locator {
    return this.page.locator(`[data-test="social-${network}"]`);
  }

  async openSocialLink(network: SocialNetwork): Promise<Page> {
    const [popup] = await Promise.all([
      this.page.waitForEvent("popup"),
      this.getSocialLink(network).click(),
    ]);
    return popup;
  }
}
