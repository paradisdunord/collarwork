const { test, expect } = require('@playwright/test');

test.describe('Contact Page (Simplified)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    await page.route('https://fonts.gstatic.com/**', route => route.abort());
    await page.goto('http://127.0.0.1:3000/contact.html');
  });

  test('displays direct email contact without a form', async ({ page }) => {
    await expect(page.locator('#project-form')).toHaveCount(0);

    const emailLink = page.locator('#contact-email-link');
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveText('hello@collarworkdesign.com');
    await expect(emailLink).toHaveAttribute('href', 'mailto:hello@collarworkdesign.com');
  });

  test('switches contact page copy between English and French', async ({ page }) => {
    await expect(page.locator('[data-i18n="contact_email_cta"]')).toHaveText('Send an Email');
    await expect(page.locator('[data-i18n="contact_copy_btn"]')).toHaveText('Copy Email');

    await page.locator('#lang-toggle').click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
    await expect(page.locator('[data-i18n="contact_email_cta"]')).toHaveText('Envoyer un courriel');
    await expect(page.locator('[data-i18n="contact_copy_btn"]')).toHaveText('Copier le courriel');
  });
});
