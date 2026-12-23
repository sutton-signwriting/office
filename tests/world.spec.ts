import { expect, test } from '@playwright/test';
import { importWorld, readWorld } from '../src/lib/server/world';

function editCountries(edit: (countries: Record<string, { language_signed: string[] }>) => void) {
  const snapshot = readWorld();
  const countries = JSON.parse(snapshot.countries);
  edit(countries);
  snapshot.countries = JSON.stringify(countries, null, 2) + '\n';
  return snapshot;
}

test('the September snapshot counts signed associations outside World before review', () => {
  const { totals } = importWorld(readWorld());
  expect(totals).toEqual({ countries: 102, associations: 134, names: 131 });
});

test('duplicate source, country and language keys cannot silently overwrite a record', () => {
  for (const [file, code] of [['source', 'attribution'], ['countries', 'CA'], ['languages', 'ase']] as const) {
    const snapshot = readWorld();
    snapshot[file] = snapshot[file].replace('{', `{\n  "${code}": {},`);
    expect(() => importWorld(snapshot)).toThrow(/duplicate/i);
  }
});

test('each association must reference a distinct signed language within its country', () => {
  for (const [id, problem] of [
    ['ase', /duplicate association.*CA.*ase/i],
    ['zzz', /CA.*zzz/],
    ['en', /CA.*en/]
  ] as const) {
    const snapshot = editCountries(countries => { countries.CA.language_signed[1] = id; });
    expect(() => importWorld(snapshot)).toThrow(problem);
  }
});

test('an incomplete source credit blocks the import', () => {
  for (const field of ['attribution', 'date', 'revision'] as const) {
    const snapshot = readWorld();
    const source = JSON.parse(snapshot.source);
    delete source[field];
    snapshot.source = JSON.stringify(source, null, 2) + '\n';
    expect(() => importWorld(snapshot)).toThrow(/source credit/i);
  }
});

test('the reviewed revision guards both coverage and changes that preserve the totals', () => {
  const snapshot = readWorld();
  const incomplete = editCountries(countries => { delete countries.CA; });
  expect(() => importWorld(incomplete))
    .toThrow(/coverage/i);
  expect(() => importWorld({ ...snapshot, languages: snapshot.languages.replace('Quebec', 'Other') }))
    .toThrow(/unreviewed/i);
  expect(() => importWorld({ ...snapshot, countries: snapshot.countries.replace('"Italy"', '"Other"') }))
    .toThrow(/unreviewed/i);
  expect(() => importWorld({ ...snapshot, source: snapshot.source.replace('2026-09-04', '2026-10-01') }))
    .toThrow(/unreviewed/i);
});

test('the directory preserves identifiers and separates International Sign from the countries', () => {
  const { directory } = importWorld(readWorld());
  expect(directory.international).toEqual({ id: 'ils', name: 'International Sign' });
  const { countries } = directory;
  expect(countries).toHaveLength(102);
  expect(countries.some(country => country.code === 'WO')).toBe(false);
  expect(countries.find(country => country.code === 'IT')).toEqual({
    code: 'IT', name: 'Italy', languages: [{ id: 'ise', name: 'Italian Sign Language' }]
  });
  expect(countries.find(country => country.code === 'RU')?.name).toBe('Russia');
  expect(countries.filter(country => country.languages.some(language => language.id === 'ase'))
    .map(country => country.code)).toEqual(['CA', 'US']);
});
