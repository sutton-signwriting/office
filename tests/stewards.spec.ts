import { expect, test } from '@playwright/test';

test('readers can navigate the three steward profiles and reach each next step in order', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Stewards' }).press('Enter');
  await expect(page).toHaveURL('/#stewards');
  const section = page.getByRole('region', { name: 'Three Stewards' });
  await expect(section.getByRole('heading', { level: 2, name: 'Three Stewards' })).toBeFocused();
  const profiles = section.getByRole('article');
  await expect(profiles).toHaveCount(3);
  const expected = [
    {
      role: '01 · The writing system',
      name: 'Valerie Sutton',
      contribution: 'Valerie Sutton created Sutton SignWriting. Her work gives people a way to write handshapes, movement, facial expressions and other features of signed languages.',
      action: 'Explore Valerie’s lessons',
      href: 'https://www.signwriting.org/lessons/'
    },
    {
      role: '02 · Writing and teaching',
      name: 'Adam Frost',
      contribution: 'Adam Frost writes and teaches with SignWriting. His experience with American Sign Language and his work refining the digital symbols connect the writing system with everyday practice.',
      action: 'Watch Adam’s lessons',
      href: 'https://www.signwriting.org/video/lessons/movement/index.html'
    },
    {
      role: '03 · Technology and continuity',
      name: 'Steve Slevinski',
      contribution: 'Steve Slevinski developed Formal SignWriting and created SignPuddle. He maintains software and infrastructure and works with institutions to preserve SignWriting resources for future generations.',
      action: 'Explore Steve’s work',
      href: 'https://steveslevinski.me/'
    }
  ];
  for (const [index, { role, name, contribution, action, href }] of expected.entries()) {
    const profile = profiles.nth(index);
    await expect(profile.getByText(role, { exact: true })).toBeVisible();
    await expect(profile.getByRole('heading', { level: 3 })).toHaveText(name);
    await expect(profile.getByText(contribution, { exact: true })).toBeVisible();
    const link = profile.getByRole('link');
    await expect(link).toHaveAccessibleName(action);
    await expect(link.locator('[aria-hidden]')).toHaveText('↗');
    await expect(link).toHaveAttribute('href', href);
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
  }
});
