import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should load home page correctly', async ({ page }) => {
    // Ga naar de home pagina
    await page.goto('/');

    // Controleer of de pagina correct geladen is
    await expect(page).toHaveTitle(/QuoteFast|Home/);

    // Controleer of de belangrijkste elementen aanwezig zijn
    await expect(page.locator('h1')).toBeVisible(); // Hero title
    await expect(page.locator('text=Features')).toBeVisible();
    await expect(page.locator('text=Pricing')).toBeVisible();
    await expect(page.locator('text=Log In')).toBeVisible();
    await expect(page.locator('text=Sign Up')).toBeVisible();
  });

  test('should navigate to login page from header', async ({ page }) => {
    await page.goto('/');

    // Klik op "Log In" in de header
    await page.locator('text=Log In').first().click();

    // Controleer of we naar de login pagina gaan
    await page.waitForURL('/login');
    await expect(page.locator('h1')).toContainText('Welcome back');
  });

  test('should navigate to signup page from header', async ({ page }) => {
    await page.goto('/');

    // Klik op "Sign Up" in de header
    await page.locator('text=Sign Up').first().click();

    // Controleer of we naar de signup pagina gaan
    await page.waitForURL('/signup');
    await expect(page.locator('h1')).toContainText('Create account');
  });

  test('should navigate to features section', async ({ page }) => {
    await page.goto('/');

    // Klik op "Features" in de navigatie
    await page.locator('text=Features').first().click();

    // Controleer of we naar de features sectie scrollen
    await expect(page.locator('text=Smart Components')).toBeInViewport();
  });

  test('should navigate to pricing section', async ({ page }) => {
    await page.goto('/');

    // Klik op "Pricing" in de navigatie
    await page.locator('text=Pricing').first().click();

    // Controleer of we naar de pricing sectie scrollen
    await expect(page.locator('text=Choose your plan')).toBeInViewport();
  });

  test('should navigate to testimonials section', async ({ page }) => {
    await page.goto('/');

    // Klik op "Testimonials" in de navigatie
    await page.locator('text=Testimonials').first().click();

    // Controleer of we naar de testimonials sectie scrollen
    await expect(page.locator('text=What our users say')).toBeInViewport();
  });

  test('should navigate to FAQ section', async ({ page }) => {
    await page.goto('/');

    // Klik op "FAQ" in de navigatie (als deze bestaat)
    await page.locator('text=FAQ').first().click();

    // Controleer of we naar de FAQ sectie scrollen
    await expect(page.locator('text=FAQ')).toBeInViewport();
  });

  test('should have working mobile menu', async ({ page }) => {
    // Stel de viewport in op mobiele grootte
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Controleer of de mobiele menu knop zichtbaar is
    const mobileMenuButton = page.locator('button[aria-label="Toggle menu"]');
    await expect(mobileMenuButton).toBeVisible();

    // Klik op de mobiele menu knop
    await mobileMenuButton.click();

    // Controleer of het menu zichtbaar wordt
    await expect(page.locator('text=Features')).toBeVisible();
    await expect(page.locator('text=Pricing')).toBeVisible();
    await expect(page.locator('text=Log In')).toBeVisible();
    await expect(page.locator('text=Sign Up')).toBeVisible();
  });

  test('should show user banner when logged in', async ({ page }) => {
    // Simuleer ingelogde gebruiker door localStorage te zetten
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });

    await page.goto('/');

    // Controleer of de user banner zichtbaar is
    await expect(page.locator('text=Welkom terug')).toBeVisible();
    await expect(page.locator('text=Demo Gebruiker')).toBeVisible();
    await expect(page.locator('text=Ga naar Dashboard')).toBeVisible();
    await expect(page.locator('text=Uitloggen')).toBeVisible();
  });

  test('should logout from user banner', async ({ page }) => {
    // Simuleer ingelogde gebruiker
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });

    await page.goto('/');

    // Klik op uitloggen
    await page.locator('text=Uitloggen').click();

    // Controleer of de user banner verdwenen is
    await expect(page.locator('text=Welkom terug')).not.toBeVisible();
  });

  test('should navigate to dashboard from user banner', async ({ page }) => {
    // Simuleer ingelogde gebruiker
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });

    await page.goto('/');

    // Klik op "Ga naar Dashboard"
    await page.locator('text=Ga naar Dashboard').click();

    // Controleer of we naar het dashboard gaan
    await page.waitForURL('/dashboard');
    await expect(page.locator('h2')).toContainText('Dashboard');
  });
});

test.describe('Home Page Sections', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display hero section correctly', async ({ page }) => {
    // Controleer of de hero sectie belangrijke elementen bevat
    await expect(page.locator('h1')).toContainText('feature-tour-2');
    await expect(page.locator('text=Perfect for getting started')).toBeVisible();
  });

  test('should display features section', async ({ page }) => {
    // Controleer of de features sectie zichtbaar is
    await expect(page.locator('text=Smart Components')).toBeVisible();
    await expect(page.locator('text=Intelligent components')).toBeVisible();
  });

  test('should display pricing section', async ({ page }) => {
    // Controleer of de pricing sectie zichtbaar is
    await expect(page.locator('text=Choose your plan')).toBeVisible();
    await expect(page.locator('text=Starter')).toBeVisible();
    await expect(page.locator('text=Pro')).toBeVisible();
  });

  test('should display testimonials section', async ({ page }) => {
    // Controleer of de testimonials sectie zichtbaar is
    await expect(page.locator('text=What our users say')).toBeVisible();
    await expect(page.locator('text=v0 has completely changed')).toBeVisible();
  });

  test('should display FAQ section', async ({ page }) => {
    // Controleer of de FAQ sectie zichtbaar is
    // FAQ sectie lijkt niet aanwezig te zijn in de huidige pagina
    await expect(page.locator('text=FAQ')).toBeVisible();
  });
});
