import { expect, test } from '@playwright/test';

test('the Office wordmark returns to the top and uses local typefaces', async ({ page }) => {
  const fonts: URL[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'font') fonts.push(new URL(request.url()));
  });
  await page.goto('/#contact');
  await page.evaluate(() => document.fonts.ready);
  const home = page.getByRole('banner').getByRole('link', {
    name: 'Sutton SignWriting Office', exact: true
  });
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
  await home.click();
  await expect(page).toHaveURL('/#top');
  await expect(home).toBeInViewport();
  expect(fonts.length).toBeGreaterThan(0);
  for (const font of fonts) expect(font.origin).toBe(new URL(page.url()).origin);
  expect(await page.evaluate(() => [...document.fonts]
    .filter(font => font.status === 'loaded').map(font => font.family.replaceAll('"', ''))
  )).toEqual(expect.arrayContaining(['Source Serif 4', 'Public Sans']));
});

test('the two ASL signs load in reading order with one spoken caption', async ({ page }) => {
  await page.goto('/');
  const caption = 'SIGN and WRITING in American Sign Language';
  const pair = page.getByRole('img', { name: caption, exact: true });
  await expect(pair).toBeVisible();
  await expect(pair.getByText(caption, { exact: true })).toBeVisible();
  await expect(page.getByRole('img')).toHaveCount(1);
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  expect(nodes.filter(node => !node.ignored && node.name?.value === caption)).toHaveLength(1);
  const images = await page.locator('header img').evaluateAll(elements =>
    elements.map(image => image instanceof HTMLImageElement && image.naturalWidth > 0 ? image.currentSrc : 'broken')
  );
  expect(images).toEqual(['/favicon.svg', '/sign.svg', '/writing.svg']
    .map(path => new URL(path, page.url()).href));
  await expect(page.getByRole('link', { name: 'Contact the Office' })).toBeInViewport();
  await expect(page.getByRole('main').getByRole('link', { name: 'Work with us' })).toBeInViewport();
});

test('the opening reflows with enlarged text on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
});
