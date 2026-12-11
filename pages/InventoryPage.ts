import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly sortDropdown: Locator;
    readonly inventoryItems: Locator;
    readonly cartBadge: Locator;
    readonly cartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.sortDropdown = page.locator('[data-test="product-sort-container"]');
        this.inventoryItems = page.locator('.inventory_item');
        this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
        this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    }

    async sortPriceLowToHigh() {
        await this.sortDropdown.selectOption('lohi');
    }

    async addBackpack() {
        await this.page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    }

    async addBikeLight() {
        await this.page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    }

    async openCart() {
        await this.cartLink.click();
    }

    async getPrices(): Promise<number[]> {
        const prices = await this.page.locator('[data-test="inventory-item-price"]').allTextContents();
        return prices.map(price => Number(price.replace('$', '')));
    }
}