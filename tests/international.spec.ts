import { expect, test } from '@playwright/test';

const browse = 'Browse sign languages by country';
const invitation = 'Suggest a correction or help translate this site';

test('keyboard users can reach International, open the directory and suggest a correction', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation');
  await expect(nav.getByRole('link')).toHaveText(['Stewards', 'Work with us', 'Contact', 'International']);
  await nav.getByRole('link', { name: 'International' }).press('Enter');
  await expect(page).toHaveURL('/#places');
  const region = page.getByRole('region', { name: 'International' });
  await expect(region.getByRole('heading', { level: 2 })).toBeFocused();
  await expect(region.getByText(
    'Find sign languages recorded in the Sutton SignWriting project by country. This directory is incomplete, and we welcome additions and corrections.',
    { exact: true }
  )).toBeVisible();
  await expect(region).toContainText('Sutton SignWriting project, world data');
  await expect(region.getByText('September 4, 2026')).toBeVisible();
  const correction = region.getByRole('link', { name: invitation });
  await page.keyboard.press('Tab');
  await expect(correction).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(region.getByText(browse)).toBeFocused();
  const international = region.getByRole('heading', { name: 'International Sign', exact: true });
  await expect(international).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(international).toBeVisible();
  await expect(region.getByRole('combobox')).toHaveCount(0);
  await expect(region.getByRole('searchbox')).toHaveCount(0);
  await page.keyboard.press('Shift+Tab');
  await expect(correction).toBeFocused();
  await expect(correction).toHaveAttribute(
    'href', 'mailto:translations@signwriting.org?subject=Translations%20and%20corrections'
  );
});

test('readers can browse the full alphabetical country list in the page without scripts', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#places');
  const region = page.getByRole('region', { name: 'International' });
  await region.getByText(browse).press('Space');
  const countries = region.getByRole('list', { name: 'Countries' });
  const headings = countries.getByRole('heading', { level: 3 });
  await expect(headings).toHaveCount(102);
  const names = await headings.allTextContents();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  expect(names).not.toContain('World');
  await expect(countries.getByText('International Sign', { exact: true })).toHaveCount(0);
  for (const [name, languages] of [
    ['Brazil', ['Brazilian Sign Language', 'Urubú-Kaapor Sign Language']],
    ['Canada', ['American Sign Language', 'Maritime Sign Language', 'Quebec Sign Language']],
    ['Italy', ['Italian Sign Language']],
    ['United States', ['American Sign Language', 'Plains Indian Sign Language']],
    ['Zimbabwe', ['Zimbabwe Sign Language']]
  ] as const) {
    const entry = countries.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
    await entry.scrollIntoViewIfNeeded();
    await expect(entry).toBeInViewport();
    await expect(entry.getByRole('listitem')).toHaveText([...languages]);
  }
  await expect(region.getByText(browse)).not.toBeInViewport();
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
});

test('country resources are separate from language records without scripts', async ({ page }) => {
  await page.goto('/#places');
  await page.getByText(browse).click();
  const countries = page.getByRole('list', { name: 'Countries' });
  await expect(countries.getByRole('link')).toHaveCount(26);
  for (const [country, path] of [
    ['Brazil', 'brazil/index.html'], ['South Korea', 'korea/'], ['Switzerland', 'swiss/index.html'],
    ['Germany', 'germany/'], ['United Kingdom', 'uk/']
  ]) {
    const entry = countries.getByRole('listitem').filter({
      has: page.getByRole('heading', { name: country, exact: true })
    });
    const resource = entry.getByRole('link', { name: 'SignWriting resources for ' + country });
    await expect(resource).toBeVisible();
    await expect(resource).toHaveAttribute('href', 'https://www.signwriting.org/' + path);
    await expect(entry.getByRole('list').getByRole('link')).toHaveCount(0);
  }
});
