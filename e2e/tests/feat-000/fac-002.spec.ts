import { expect, test } from '@playwright/test';
import { foundationSeed } from '../../support/foundation-seed';
import { activateWithKeyboard, expectOnlyCurrentPage, expectShellToFit, expectVisibleFocus } from '../../support/patient-shell';

const { environment, viewports } = foundationSeed('FAC-002');
const { booking, rescheduling } = environment.patientRoutes;

for (const { title, given, viewportId } of [
  {
    title: 'Navigate both patient pages on a narrow screen',
    given: 'Given I open Book a visit in a fresh browser session on a narrow screen',
    viewportId: 'narrow-screen',
  },
  {
    title: 'Navigate both patient pages on a wide screen',
    given: 'Given I open Book a visit in a fresh browser session on a wide screen',
    viewportId: 'wide-screen',
  },
]) {
  test(title, { tag: ['@FEAT-000', '@FAC-002'] }, async ({ page }) => {
    const navigation = page.getByRole('navigation', { name: 'Patient navigation' });
    const bookLink = navigation.getByRole('link', { name: booking.navigationLabel, exact: true });
    const rescheduleLink = navigation.getByRole('link', { name: rescheduling.navigationLabel, exact: true });
    const skipLink = page.getByRole('link', { name: 'Skip to main content', exact: true });
    const main = page.getByRole('main');
    const themeToggle = page.getByRole('button', { name: 'Dark mode', exact: true });
    const banner = page.getByRole('banner');
    let lightBackground: string;
    let darkBackground: string;

    await test.step(given, async () => {
      const viewport = viewports.find(({ id }) => id === viewportId);
      if (!viewport) throw new Error(`Missing foundation scenario viewport: ${viewportId}`);
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(booking.path);
      await expect(main.getByRole('heading', { name: booking.heading, level: 1, exact: true })).toBeVisible();
    });
    await test.step('Then the shared header, patient navigation, main content and footer fit without horizontal scrolling', async () => {
      await expectShellToFit(page);
    });
    await test.step('And only Book a visit is marked as the current page', async () => {
      await expectOnlyCurrentPage(navigation, bookLink);
    });
    await test.step('When I use the keyboard to activate the visible skip link', async () => {
      await activateWithKeyboard(page, skipLink, 'Tab');
    });
    await test.step('Then focus moves to the main content', async () => {
      await expect(main).toBeFocused();
    });
    await test.step('When I use the keyboard to open Reschedule from the patient navigation', async () => {
      await activateWithKeyboard(page, rescheduleLink, 'Shift+Tab');
    });
    await test.step('Then only Reschedule is marked as the current page', async () => {
      await expect(page).toHaveURL(rescheduling.path);
      await expectOnlyCurrentPage(navigation, rescheduleLink);
    });
    await test.step('And keyboard focus is visible on the Reschedule a visit heading', async () => {
      await expectVisibleFocus(main.getByRole('heading', { name: rescheduling.heading, level: 1, exact: true }));
    });
    await test.step('And the shared shell fits without horizontal scrolling', async () => {
      await expectShellToFit(page);
    });
    await test.step('When I switch from light to dark mode using the keyboard', async () => {
      await expect(banner).toHaveCSS('color-scheme', environment.initialTheme);
      lightBackground = await banner.evaluate((element) => getComputedStyle(element).backgroundColor);
      await activateWithKeyboard(page, themeToggle, 'Shift+Tab', 'Space');
    });
    await test.step('Then the shell changes to dark mode and focus stays visible on the theme control', async () => {
      await expect(banner).toHaveCSS('color-scheme', 'dark');
      await expect(banner).not.toHaveCSS('background-color', lightBackground);
      darkBackground = await banner.evaluate((element) => getComputedStyle(element).backgroundColor);
      await expectVisibleFocus(themeToggle);
    });
    await test.step('When I use the keyboard to return to Book a visit', async () => {
      await activateWithKeyboard(page, bookLink, 'Shift+Tab');
    });
    await test.step('Then only Book a visit is marked as the current page', async () => {
      await expect(page).toHaveURL(booking.path);
      await expectOnlyCurrentPage(navigation, bookLink);
    });
    await test.step('And keyboard focus is visible on the Book a visit heading', async () => {
      await expectVisibleFocus(main.getByRole('heading', { name: booking.heading, level: 1, exact: true }));
    });
    await test.step('And the shared shell remains in dark mode without horizontal scrolling', async () => {
      await expect(banner).toHaveCSS('color-scheme', 'dark');
      await expect(banner).toHaveCSS('background-color', darkBackground);
      await expectShellToFit(page);
    });
  });
}
