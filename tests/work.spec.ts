import { expect, test } from '@playwright/test';

for (const entry of ['navigation', 'main'] as const) {
  test(`Work with us from ${entry} takes readers to the invitations`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole(entry).getByRole('link', { name: 'Work with us' }).press('Enter');
    await expect(page).toHaveURL('/#work');
    await expect(page.getByRole('heading', { name: 'Work with us', level: 2 })).toBeFocused();
  });
}

test('each invitation leads to its public contact and the section ends with Steve’s proposal', async ({ page }) => {
  await page.goto('/#work');
  const work = page.getByRole('region', { name: 'Work with us' });
  const directory = page.getByRole('region', { name: 'Contact the Office' });
  await expect(directory.getByText(
    'The Sutton SignWriting Office coordinates the work of the people who develop, teach and maintain Sutton SignWriting. We help individuals and institutions find resources, establish collaborations and support the long-term preservation of written signed languages.',
    { exact: true }
  )).toBeVisible();
  const expected = [
    {
      area: 'Education',
      invitation: 'Develop teaching materials, share classroom experience, and support literacy in written sign languages.',
      action: 'Discuss teaching materials',
      address: 'education@signwriting.org'
    },
    {
      area: 'Research',
      invitation: 'Study how people read and write sign languages, or develop a research proposal together.',
      action: 'Propose a study with signers',
      address: 'research@signwriting.org'
    },
    {
      area: 'Technology and preservation',
      invitation: 'Help maintain software, host services, and preserve dictionaries and written documents.',
      action: 'Discuss hosting and preservation',
      address: 'partnerships@signwriting.org'
    },
    {
      area: 'Funding and grants',
      invitation: 'Support continued development or propose a grant.',
      action: 'Discuss a grant or funding',
      address: 'funding@signwriting.org'
    }
  ];
  const articles = work.getByRole('article');
  await expect(articles).toHaveCount(4);
  for (const [index, { area, invitation, action, address }] of expected.entries()) {
    const article = articles.nth(index);
    await expect(article.getByRole('heading', { level: 3 })).toHaveText(area);
    await expect(article.getByText(invitation, { exact: true })).toBeVisible();
    const link = article.getByRole('link');
    await expect(link).toHaveAccessibleName(action);
    const destination = directory.getByRole('link', { name: address });
    await expect(link).toHaveAttribute('href', (await destination.getAttribute('href'))!);
  }
  const proposal = work.getByRole('link').last();
  await expect(proposal).toHaveAccessibleName('Read Steve’s proposal for institutional stewardship');
  await expect(proposal).toHaveAttribute('href', 'https://steveslevinski.me/support/institutional-stewardship/');
});
