const { test, expect } = require('@playwright/test');

test.describe('ModernMart checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'ModernMart' })).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('₹0.00');
  });

  test('successful checkout produces a single confirmation with reference and total', async ({ page }) => {
    await page.getByTestId('add-tote-bag').click();
    await expect(page.getByTestId('cart-item-tote-bag')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('₹799.00');

    await page.getByLabel(/Full Name/i).fill('Aarav Sharma');
    await page.getByRole('button', { name: 'Place Order' }).click();

    const confirmation = page.getByTestId('order-confirmation');
    await expect(confirmation).toHaveCount(1);
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Order Confirmed');
    await expect(confirmation).toContainText('Aarav Sharma');
    await expect(page.getByTestId('order-reference')).toHaveText(/^MM-[A-Z0-9]{8}$/);
    await expect(page.getByTestId('confirmed-total')).toHaveText('₹799.00');
    await expect(page.getByRole('alert')).toBeHidden();
    await expect(page.getByTestId('place-order-btn')).toBeDisabled();
  });

  test('missing required name field blocks checkout and preserves cart', async ({ page }) => {
    await page.getByTestId('add-coffee-mug').click();
    await expect(page.getByTestId('cart-item-coffee-mug')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('₹349.50');

    await page.getByRole('button', { name: 'Place Order' }).click();

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Full Name is required');
    await expect(page.getByTestId('order-confirmation')).toBeHidden();
    await expect(page.getByTestId('cart-item-coffee-mug')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('₹349.50');
  });

  test('quantity change updates line totals and exact order total', async ({ page }) => {
    await page.getByTestId('add-tote-bag').click();
    await page.getByTestId('add-coffee-mug').click();
    await expect(page.getByTestId('order-total')).toHaveText('₹1,148.50');

    await page.getByRole('button', { name: 'Increase quantity of Tote Bag' }).click();
    await expect(page.getByTestId('line-total-tote-bag')).toHaveText('₹1,598.00');
    await expect(page.getByTestId('order-total')).toHaveText('₹1,947.50');

    await page.getByRole('spinbutton', { name: 'Quantity of Coffee Mug' }).fill('3');
    await page.getByRole('spinbutton', { name: 'Quantity of Coffee Mug' }).press('Tab');
    await expect(page.getByTestId('line-total-coffee-mug')).toHaveText('₹1,048.50');
    await expect(page.getByTestId('order-total')).toHaveText('₹2,646.50');

    await page.getByRole('button', { name: 'Decrease quantity of Tote Bag' }).click();
    await expect(page.getByTestId('line-total-tote-bag')).toHaveText('₹799.00');
    await expect(page.getByTestId('order-total')).toHaveText('₹1,847.50');

    await page.getByTestId('remove-coffee-mug').click();
    await expect(page.getByTestId('cart-item-coffee-mug')).toBeHidden();
    await expect(page.getByTestId('order-total')).toHaveText('₹799.00');
  });
});
