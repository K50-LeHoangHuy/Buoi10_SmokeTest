import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
});

test('1. Đăng nhập thành công', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/inventory.html/);
});

test('2. Tài khoản bị khóa', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('locked_out_user', 'secret_sauce');

    await expect(loginPage.errorMessage).toContainText('locked out');
});

test('3. Đăng nhập sai mật khẩu', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
});

test('4. Sắp xếp giá từ thấp đến cao', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.sortPriceLowToHigh();

    const prices = await inventoryPage.getPrices();

    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test('5. Thêm hai sản phẩm vào giỏ hàng', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addBackpack();
    await inventoryPage.addBikeLight();

    await expect(inventoryPage.cartBadge).toHaveText('2');
});

test('6. Xóa sản phẩm khỏi giỏ hàng', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addBackpack();
    await inventoryPage.openCart();
    await cartPage.removeBackpack();

    await expect(cartPage.cartItems).toHaveCount(0);
});

test('7. Thanh toán khi thiếu mã bưu chính', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addBackpack();
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInformation('Huy', 'Le', '');
    await checkoutPage.continueCheckout();

    await expect(checkoutPage.errorMessage).toContainText('Postal Code');
});

test('8. Hoàn tất đơn hàng', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addBackpack();
    await inventoryPage.addBikeLight();
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInformation('Huy', 'Le', '700000');
    await checkoutPage.continueCheckout();

    await expect(page.locator('[data-test="subtotal-label"]')).toContainText('$39.98');
    await expect(page.locator('[data-test="tax-label"]')).toContainText('$3.20');
    await expect(page.locator('[data-test="total-label"]')).toContainText('$43.18');

    await checkoutPage.finishCheckout();

    await expect(page.locator('[data-test="complete-header"]'))
        .toHaveText('Thank you for your order!');
});