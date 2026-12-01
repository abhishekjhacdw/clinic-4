import { expect, type Locator, type Page } from '@playwright/test';

export async function activateWithKeyboard(page: Page, target: Locator, key: 'Tab' | 'Shift+Tab', activation = 'Enter') {
  for (let presses = 0; presses < 12; presses += 1) {
    await page.keyboard.press(key);
    if (await target.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await page.keyboard.press(activation);
}

export async function expectVisibleFocus(target: Locator) {
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect.poll(() => target.evaluate((element) => {
    const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
    return element.matches(':focus-visible') &&
      outlineStyle !== 'none' && Number.parseFloat(outlineWidth) > 0 &&
      outlineColor !== 'transparent' && outlineColor !== 'rgba(0, 0, 0, 0)';
  })).toBe(true);
}

export async function expectShellToFit(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);

  for (const landmark of [
    page.getByRole('banner'),
    page.getByRole('navigation', { name: 'Patient navigation' }),
    page.getByRole('main'),
    page.getByRole('contentinfo'),
  ]) {
    await expect(landmark).toBeVisible();
    const box = await landmark.boundingBox();
    expect(box).not.toBeNull();
    if (!box) throw new Error('A visible shell landmark has no bounding box');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewportWidth);
  }

  const documentWidth = await page.evaluate(() => document.scrollingElement!.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(viewportWidth);
}

export async function expectOnlyCurrentPage(navigation: Locator, link: Locator) {
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
}
