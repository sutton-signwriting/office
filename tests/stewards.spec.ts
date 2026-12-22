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
    [
      '01 · The writing system', 'Valerie Sutton',
      'Valerie Sutton created Sutton SignWriting. Her work gives people a way to write handshapes, movement, facial expressions and other features of signed languages.',
      'Explore Valerie’s lessons', 'https://www.signwriting.org/lessons/'
    ],
    [
      '02 · Writing and teaching', 'Adam Frost',
      'Adam Frost writes and teaches with SignWriting. His experience with American Sign Language and his work refining the digital symbols connect the writing system with everyday practice.',
      'Ask about writing and teaching', 'mailto:education@signwriting.org?subject=Teaching%20and%20learning'
    ],
    [
      '03 · Technology and continuity', 'Steve Slevinski',
      'Steve Slevinski developed Formal SignWriting and created SignPuddle. He maintains software and infrastructure and works with institutions to preserve SignWriting resources for future generations.',
      'Explore Steve’s work', 'https://steveslevinski.me/'
    ]
  ];
  for (const [index, [role, name, contribution, action, href]] of expected.entries()) {
    const profile = profiles.nth(index);
    await expect(profile.getByText(role, { exact: true })).toBeVisible();
    await expect(profile.getByRole('heading', { level: 3 })).toHaveText(name);
    await expect(profile.getByText(contribution, { exact: true })).toBeVisible();
    const link = profile.getByRole('link');
    await expect(link).toHaveAccessibleName(action);
    await expect(link).toHaveAttribute('href', href);
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
  }
});
