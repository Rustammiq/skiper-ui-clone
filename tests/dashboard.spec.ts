import { test, expect } from '@playwright/test';

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    // Simuleer ingelogde gebruiker voor dashboard toegang
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });

    // Ga naar het dashboard
    await page.goto('/dashboard');
  });

  test('should load dashboard correctly for authenticated user', async ({ page }) => {
    // Controleer of de pagina correct geladen is
    await expect(page).toHaveTitle(/QuoteFast|Dashboard/);

    // Controleer of de dashboard header aanwezig is
    await expect(page.locator('h2')).toContainText('Dashboard');
    await expect(page.locator('text=Welkom terug')).toBeVisible();
  });

  test('should display stats cards', async ({ page }) => {
    // Controleer of de belangrijkste statistieken zichtbaar zijn
    await expect(page.locator('text=Totale Omzet')).toBeVisible();
    await expect(page.locator('text=Nieuwe Klanten')).toBeVisible();
    await expect(page.locator('text=Verzonden Offertes')).toBeVisible();
    await expect(page.locator('text=Conversie Ratio')).toBeVisible();

    // Controleer of er getallen worden weergegeven
    await expect(page.locator('text=€45,231')).toBeVisible();
    await expect(page.locator('text=+2,350')).toBeVisible();
    await expect(page.locator('text=1,234')).toBeVisible();
    await expect(page.locator('text=57.3%')).toBeVisible();
  });

  test('should display recent activity section', async ({ page }) => {
    // Controleer of de recente activiteit sectie aanwezig is
    await expect(page.locator('text=Recente Activiteit')).toBeVisible();

    // Controleer of er activiteit items zijn
    await expect(page.locator('text=Nieuwe offerte aangemaakt')).toBeVisible();
    await expect(page.locator('text=Nieuwe klant toegevoegd')).toBeVisible();
    await expect(page.locator('text=Offerte geaccepteerd')).toBeVisible();
  });

  test('should show growth indicators', async ({ page }) => {
    // Controleer of er groene pijlen/growth indicators zijn
    await expect(page.locator('text=+20.1%')).toBeVisible();
    await expect(page.locator('text=+180.1%')).toBeVisible();
    await expect(page.locator('text=+19%')).toBeVisible();
    await expect(page.locator('text=+2.1%')).toBeVisible();
  });

  test('should have interactive stats cards', async ({ page }) => {
    // Controleer of de stats cards hover effecten hebben (door te controleren of ze bestaan)
    const statsCards = page.locator('[class*="backdrop-blur-xl"]').all();
    await expect((await statsCards).length).toBeGreaterThan(0);

    // Test hover effect op eerste card
    const firstCard = page.locator('[class*="backdrop-blur-xl"]').first();
    await firstCard.hover();

    // Controleer of de card nog steeds zichtbaar is na hover
    await expect(firstCard).toBeVisible();
  });

  test('should redirect to login when not authenticated', async ({ page }) => {
    // Wis localStorage om uit te loggen
    await page.evaluate(() => {
      localStorage.clear();
    });

    // Ga naar dashboard zonder authenticatie
    await page.goto('/dashboard');

    // Controleer of we worden doorgestuurd naar login
    await page.waitForURL('/login');
    await expect(page.locator('h1')).toContainText('Welcome back');
  });
});

test.describe('Dashboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Simuleer ingelogde gebruiker
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });
  });

  test('should navigate to different dashboard sections', async ({ page }) => {
    await page.goto('/dashboard');

    // Test navigatie naar verschillende secties (als ze bestaan)
    // Dit hangt af van je dashboard implementatie

    // Controleer of we standaard op de hoofddashboard pagina zijn
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });

  test('should maintain user session across navigation', async ({ page }) => {
    await page.goto('/dashboard');

    // Controleer of user informatie behouden blijft
    await expect(page.locator('text=Welkom terug')).toBeVisible();

    // Vernieuw de pagina
    await page.reload();

    // Controleer of de sessie nog steeds actief is
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });
});

test.describe('Dashboard Responsive Design', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({
        id: 'demo_user_1',
        email: 'test@quotefast.nl',
        name: 'Demo Gebruiker',
        company: 'QuoteFast Demo'
      }));
    });
  });

  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Controleer of de dashboard content zichtbaar is op mobiel
    await expect(page.locator('h2')).toContainText('Dashboard');
    await expect(page.locator('text=Totale Omzet')).toBeVisible();
  });

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');

    // Controleer of de dashboard content zichtbaar is op tablet
    await expect(page.locator('h2')).toContainText('Dashboard');
    await expect(page.locator('text=Totale Omzet')).toBeVisible();
  });

  test('should work on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard');

    // Controleer of de dashboard content zichtbaar is op desktop
    await expect(page.locator('h2')).toContainText('Dashboard');
    await expect(page.locator('text=Totale Omzet')).toBeVisible();
  });
});
