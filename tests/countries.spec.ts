import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ javaScriptEnabled: true });

function countryDirectory(page: Page) {
  return {
    selector: page.getByRole('combobox', { name: 'Country' }),
    entries: page.getByRole('list', { name: 'Countries' }).getByRole('heading')
  };
}

test('select and share exactly one country, including on reload', async ({ page }) => {
  await page.goto('/#places');
  await page.getByText('Browse sign languages by country').press('Enter');
  await page.keyboard.press('Tab');
  const { selector, entries } = countryDirectory(page);
  await expect(selector).toBeFocused();
  await selector.selectOption({ label: 'India' });
  await expect(page).toHaveURL('/?country=IN#places');
  await expect(page.getByRole('link', { name: 'Link to India' })).toHaveAttribute('href', '/?country=IN#places');
  await expect(entries).toHaveText(['India']);
  await page.reload();
  await expect(entries).toHaveText(['India']);
  await expect(entries).toBeInViewport();
  await page.goto('/?country=ru#places');
  await page.reload();
  await expect(entries).toHaveText(['Russia']);
  await expect(entries).toBeInViewport();
  await expect(selector).toHaveValue('RU');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goto('/?country=IND#places');
  await expect(entries).toHaveCount(102);
  await expect(selector.locator('option:checked')).toHaveText('All countries');
});

test('search replaces selection, matches separate names and reviewed alternatives, and stays local', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?country=IN#places');
  const search = page.getByRole('searchbox', { name: 'Find a country or sign language' });
  const { selector, entries } = countryDirectory(page);
  const status = page.getByRole('status');
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await selector.press('Tab');
  await expect(search).toBeFocused();
  for (const [term, countries] of [
    [' ASL ', ['Canada', 'United States']],
    ['american sign', ['Canada', 'United States']],
    ['BSL', ['United Kingdom']],
    ['Quebec', ['Canada']],
    ['Brazil', ['Brazil']],
    ['brasil', ['Brazil']],
    ['Libras', ['Brazil']],
    ['Urubu-Kaapor', ['Brazil']],
    ['Turkey', ['Türkiye']],
    ['USA', ['United States']]
  ] as const) {
    await search.fill(term);
    await expect(entries).toHaveText([...countries]);
    await expect(status).toHaveText(countries.length === 1 ? '1 country' : '2 countries');
  }
  await expect(selector).toHaveValue('');
  await expect(page).toHaveURL('/#places');
  await expect(page.getByRole('link', { name: 'Link to India' })).toHaveCount(0);
  await selector.selectOption('RU');
  await expect(search).toHaveValue('');
  for (const term of ['Canada American', 'xUSA', 'zzzzz']) {
    await search.fill(term);
    await expect(status).toHaveText('No matches. Try a different spelling.');
    await expect(entries).toHaveCount(0);
  }
  await search.press('Enter');
  await expect(search).toBeFocused();
  await expect(page.getByRole('link', { name: /Suggest a correction/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'International Sign', exact: true })).toBeVisible();
  await search.press('Tab');
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(status).toHaveText('102 countries');
  await expect(entries).toHaveCount(102);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
  expect(requests).toEqual([]);
});

test('open directory passes axe and clearing a shared entry restores local browsing', async ({ page }) => {
  await page.goto('/?country=IN#places');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(page).toHaveURL('/#places');
  await expect(page.getByRole('status')).toHaveText('102 countries');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const search = page.getByRole('searchbox');
  await search.fill('Quebec');
  await page.reload();
  await page.getByText('Browse sign languages by country').click();
  await expect(search).toHaveValue('');
  await expect(page.getByRole('status')).toHaveText('102 countries');
});

test('history restores a shared selection without saving the intervening search', async ({ page }) => {
  await page.goto('/?country=IN#places');
  const { entries } = countryDirectory(page);
  await page.getByRole('contentinfo').getByRole('link').first().click();
  await page.getByRole('searchbox').fill('Canada');
  await expect(entries).toHaveText(['Canada']);
  await page.goBack();
  await expect(page).toHaveURL('/?country=IN#places');
  await expect(entries).toHaveText(['India']);
  await expect(entries).toBeInViewport();
  await page.goForward();
  await expect(entries).toHaveCount(102);
  await expect(page.getByRole('searchbox')).toHaveValue('');
});

test('abbreviations and local names resolve to the reviewed countries', async ({ page }) => {
  await page.goto('/?country=DE#places');
  const search = page.getByRole('searchbox');
  const { entries } = countryDirectory(page);
  for (const [terms, country] of [
    ['LSF', 'France'], ['DGS Deutschland', 'Germany'], ['Auslan', 'Australia'],
    ['NZSL', 'New Zealand'], ['LSM', 'Mexico'], ['LSE España', 'Spain'],
    ['LIS', 'Italy'], ['JSL 日本', 'Japan'], ['KSL Korean 한국', 'South Korea'],
    ['NGT', 'Netherlands'], ['VGT', 'Belgium'], ['ÖGS OGS Österreich', 'Austria'],
    ['DSGS Suisse', 'Switzerland'], ['SSL STS', 'Sweden'], ['FinSL', 'Finland'],
    ['NTS', 'Norway'], ['PJM', 'Poland'], ['RSL', 'Russia'], ['CSL', 'China'],
    ['TSL', 'Taiwan'], ['SASL', 'South Africa']
  ]) {
    for (const term of terms.split(' ')) {
      await search.fill(term);
      await expect(entries, term).toHaveText([country]);
    }
  }
  await search.fill('ISL');
  await expect(entries).toHaveText(['India', 'Ireland', 'Israel']);
  await search.fill('HKSL');
  await expect(entries).toHaveCount(0);
});

test('country resources follow the active filter', async ({ page }) => {
  await page.goto('/?country=KR#places');
  const resources = page.getByRole('list', { name: 'Countries' }).getByRole('link');
  await expect(resources).toHaveAttribute('href', 'https://www.signwriting.org/korea/');
  await page.getByRole('searchbox').fill('Libras');
  await expect(resources).toHaveAttribute('href', 'https://www.signwriting.org/brazil/index.html');
  await page.getByRole('searchbox').fill('NGT');
  await expect(resources).toHaveCount(0);
});
