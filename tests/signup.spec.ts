import { test, expect } from '@playwright/test';

test.describe('Signup Page', () => {
  test.beforeEach(async ({ page }) => {
    // Ga naar de signup pagina
    await page.goto('/signup');
  });

  test('should load signup page correctly', async ({ page }) => {
    // Controleer of de pagina correct geladen is
    await expect(page).toHaveTitle(/QuoteFast|Signup/);

    // Controleer of de belangrijkste elementen aanwezig zijn
    await expect(page.locator('h1')).toContainText('Create account');
    await expect(page.locator('input[id="name"]')).toBeVisible();
    await expect(page.locator('input[id="email"]')).toBeVisible();
    await expect(page.locator('input[id="password"]')).toBeVisible();
    await expect(page.locator('input[id="confirmPassword"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText('Create account');
  });

  test('should show errors for empty required fields', async ({ page }) => {
    // Klik op de signup knop zonder velden in te vullen
    await page.locator('button[type="submit"]').click();

    // Controleer of er foutmeldingen verschijnen
    await expect(page.locator('text=Naam is verplicht')).toBeVisible();
    await expect(page.locator('text=E-mailadres is verplicht')).toBeVisible();
    await expect(page.locator('text=Wachtwoord is verplicht')).toBeVisible();
  });

  test('should validate password length', async ({ page }) => {
    // Vul alle velden in met een te kort wachtwoord
    await page.locator('input[id="name"]').fill('Test User');
    await page.locator('input[id="email"]').fill('test@example.com');
    await page.locator('input[id="password"]').fill('123'); // Te kort
    await page.locator('input[id="confirmPassword"]').fill('123');

    // Klik op de signup knop
    await page.locator('button[type="submit"]').click();

    // Controleer of er een foutmelding verschijnt over wachtwoord lengte
    await expect(page.locator('text=minimaal 6 karakters')).toBeVisible();
  });

  test('should validate password confirmation', async ({ page }) => {
    // Vul alle velden in met niet-overeenkomende wachtwoorden
    await page.locator('input[id="name"]').fill('Test User');
    await page.locator('input[id="email"]').fill('test@example.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('input[id="confirmPassword"]').fill('differentpassword');

    // Klik op de signup knop
    await page.locator('button[type="submit"]').click();

    // Controleer of er een foutmelding verschijnt over niet-overeenkomende wachtwoorden
    await expect(page.locator('text=overeenkomen')).toBeVisible();
  });

  test('should require terms acceptance', async ({ page }) => {
    // Vul alle velden correct in maar vink terms niet aan
    await page.locator('input[id="name"]').fill('Test User');
    await page.locator('input[id="email"]').fill('test@example.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('input[id="confirmPassword"]').fill('password123');

    // Laat de terms checkbox uit
    const termsCheckbox = page.locator('input[id="terms"]');
    await expect(termsCheckbox).not.toBeChecked();

    // Klik op de signup knop
    await page.locator('button[type="submit"]').click();

    // Controleer of het formulier niet doorgaat (de checkbox is required)
    await expect(page.locator('h1')).toContainText('Create account');
  });

  test('should successfully signup with valid data', async ({ page }) => {
    // Genereer een uniek email adres voor deze test
    const uniqueEmail = `test${Date.now()}@example.com`;

    // Vul alle velden correct in
    await page.locator('input[id="name"]').fill('Test User');
    await page.locator('input[id="email"]').fill(uniqueEmail);
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('input[id="confirmPassword"]').fill('password123');

    // Vink de terms checkbox aan
    await page.locator('input[id="terms"]').check();

    // Klik op de signup knop
    await page.locator('button[type="submit"]').click();

    // Wacht tot de redirect naar dashboard plaatsvindt
    await page.waitForURL('/dashboard');

    // Controleer of we op het dashboard zijn
    await expect(page.locator('h2')).toContainText('Dashboard');
  });

  test('should navigate to login page', async ({ page }) => {
    // Klik op de "Sign in" link
    await page.locator('text=Sign in').click();

    // Controleer of we naar de login pagina gaan
    await page.waitForURL('/login');
    await expect(page.locator('h1')).toContainText('Welcome back');
  });

  test('should handle back to home navigation', async ({ page }) => {
    // Klik op de "Back to Home" link
    await page.locator('text=Back to Home').click();

    // Controleer of we naar de home pagina gaan
    await page.waitForURL('/');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should show error for existing email', async ({ page }) => {
    // Probeer te registreren met een email die al bestaat (de demo gebruiker)
    await page.locator('input[id="name"]').fill('Test User');
    await page.locator('input[id="email"]').fill('test@quotefast.nl'); // Deze bestaat al
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('input[id="confirmPassword"]').fill('password123');
    await page.locator('input[id="terms"]').check();

    // Klik op de signup knop
    await page.locator('button[type="submit"]').click();

    // Controleer of er een foutmelding verschijnt
    await expect(page.locator('text=al geregistreerd')).toBeVisible();
  });
});

test.describe('Signup Form UX', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signup');
  });

  test('should show password strength feedback', async ({ page }) => {
    // Dit is een optionele test - afhankelijk van of je frontend wachtwoord sterkte validatie heeft
    // Vul een zwak wachtwoord in
    await page.locator('input[id="password"]').fill('123');

    // Controleer of er feedback wordt gegeven (dit hangt af van je implementatie)
    // await expect(page.locator('text=password strength')).toBeVisible();
  });

  test('should toggle terms checkbox', async ({ page }) => {
    const termsCheckbox = page.locator('input[id="terms"]');

    // Controleer of de checkbox aanvankelijk niet aangevinkt is
    await expect(termsCheckbox).not.toBeChecked();

    // Klik op de checkbox
    await termsCheckbox.check();

    // Controleer of de checkbox nu aangevinkt is
    await expect(termsCheckbox).toBeChecked();

    // Klik nogmaals om uit te vinken
    await termsCheckbox.uncheck();

    // Controleer of de checkbox weer uit staat
    await expect(termsCheckbox).not.toBeChecked();
  });
});
