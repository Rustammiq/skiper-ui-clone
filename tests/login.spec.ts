import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    // Ga naar de login pagina
    await page.goto('/login');
  });

  test('should load login page correctly', async ({ page }) => {
    // Controleer of de pagina correct geladen is
    await expect(page).toHaveTitle(/QuoteFast|Login/);

    // Controleer of de belangrijkste elementen aanwezig zijn
    await expect(page.locator('h1')).toContainText('Welcome back');
    await expect(page.locator('input[id="email"]')).toBeVisible();
    await expect(page.locator('input[id="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText('Sign in');
  });

  test('should show error for empty fields', async ({ page }) => {
    // Klik op de login knop zonder velden in te vullen
    await page.locator('button[type="submit"]').click();

    // Controleer of er foutmeldingen verschijnen
    await expect(page.locator('text=E-mailadres is verplicht')).toBeVisible();
    await expect(page.locator('text=Wachtwoord is verplicht')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    // Vul ongeldige inloggegevens in
    await page.locator('input[id="email"]').fill('invalid@email.com');
    await page.locator('input[id="password"]').fill('wrongpassword');

    // Klik op de login knop
    await page.locator('button[type="submit"]').click();

    // Controleer of er een foutmelding verschijnt
    await expect(page.locator('text=Ongeldige inloggegevens')).toBeVisible();
  });

  test('should successfully login with valid credentials', async ({ page }) => {
    // Vul geldige inloggegevens in (gebruik de mock gebruiker)
    await page.locator('input[id="email"]').fill('test@quotefast.nl');
    await page.locator('input[id="password"]').fill('password123'); // Mock wachtwoord

    // Klik op de login knop
    await page.locator('button[type="submit"]').click();

    // Wacht tot de redirect naar dashboard plaatsvindt
    await page.waitForURL('/dashboard');

    // Controleer of we op het dashboard zijn
    await expect(page.locator('h2')).toContainText('Dashboard');
    await expect(page.locator('text=Welkom terug')).toBeVisible();
  });

  test('should navigate to signup page', async ({ page }) => {
    // Klik op de "Sign up" link
    await page.locator('text=Sign up').click();

    // Controleer of we naar de signup pagina gaan
    await page.waitForURL('/signup');
    await expect(page.locator('h1')).toContainText('Create account');
  });

  test('should toggle remember me checkbox', async ({ page }) => {
    // Controleer of de checkbox aanvankelijk niet aangevinkt is
    const checkbox = page.locator('input[type="checkbox"]');
    await expect(checkbox).not.toBeChecked();

    // Klik op de checkbox
    await checkbox.check();

    // Controleer of de checkbox nu aangevinkt is
    await expect(checkbox).toBeChecked();
  });
});

test.describe('Login Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should validate email format', async ({ page }) => {
    // Vul een ongeldig email adres in
    await page.locator('input[id="email"]').fill('invalid-email');
    await page.locator('input[id="password"]').fill('password123');

    // Klik op submit (dit zou client-side validatie moeten triggeren)
    await page.locator('button[type="submit"]').click();

    // Controleer of de pagina nog steeds de login form toont (geen redirect)
    await expect(page.locator('h1')).toContainText('Welcome back');
  });

  test('should handle back to home navigation', async ({ page }) => {
    // Klik op de "Back to Home" link
    await page.locator('text=Back to Home').click();

    // Controleer of we naar de home pagina gaan
    await page.waitForURL('/');
    await expect(page.locator('h1')).toBeVisible(); // Home page heeft een hero section
  });
});
