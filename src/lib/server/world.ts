import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

type Country = { name: string; language_signed: string[] };
type Language = { name: string; sign: boolean };
type Source = { attribution: string; date: string; revision: string };

export function readWorld() {
  return {
    source: JSON.parse(readFileSync('data/world/source.json', 'utf8')) as Source,
    countries: readFileSync('data/world/countries.json', 'utf8'),
    languages: readFileSync('data/world/languages.json', 'utf8')
  };
}

function parseRecords<T>(file: string, raw: string): Record<string, T> {
  const records = JSON.parse(raw);
  // The source uses two-space JSON. Duplicate keys cannot survive a round trip.
  if (JSON.stringify(records, null, 2) + '\n' !== raw) {
    throw new Error(`${file} contains duplicate keys or unexpected formatting`);
  }
  return records;
}

function sha256(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

export function importWorld(snapshot: ReturnType<typeof readWorld>) {
  const { attribution, date, revision } = snapshot.source;
  if (!attribution?.trim() || !date?.trim() || !revision?.trim()) {
    throw new Error('Missing source credit, date or revision');
  }
  const countries = parseRecords<Country>('countries', snapshot.countries);
  const languages = parseRecords<Language>('languages', snapshot.languages);
  for (const [code, country] of Object.entries(countries)) {
    const seen = new Set<string>();
    for (const id of country.language_signed) {
      if (seen.has(id)) throw new Error(`Duplicate association: ${code} / ${id}`);
      if (languages[id]?.sign !== true) throw new Error(`Invalid sign language: ${code} / ${id}`);
      seen.add(id);
    }
  }
  const records = Object.entries(countries).filter(([code]) => code !== 'WO');
  const associations = records.flatMap(([, country]) => country.language_signed);
  const totals = {
    countries: records.length,
    associations: associations.length,
    names: new Set(associations.map(id => languages[id].name)).size
  };
  if (totals.countries !== 102 || totals.associations !== 134 || totals.names !== 131) {
    throw new Error(`Unexpected world coverage: ${JSON.stringify(totals)}`);
  }
  if (
    sha256(snapshot.countries) !== '3dafd2987583610be3885352b5b87149786bd08ece52d34dae313e8c8b31d315' ||
    sha256(snapshot.languages) !== 'b9850ade68645eec71e46ca8cfa9894d2b05572d98d2c79a7e8a790b89038b56' ||
    sha256(JSON.stringify(snapshot.source, null, 2) + '\n') !== 'c6c6bba776700819642bba2ce4b37e45eec9da88bf726d28a4b6347f22add592'
  ) {
    throw new Error('Unreviewed world snapshot or credit change');
  }
  return { totals, directory: presentDirectory(records, languages, snapshot.source) };
}

// Frozen English display labels for long or historical region names in the source.
const regionNames: Record<string, string> = {
  BO: 'Bolivia', CZ: 'Czechia', IR: 'Iran', KR: 'South Korea', LA: 'Laos',
  LY: 'Libya', MD: 'Moldova', RU: 'Russia', TR: 'Türkiye', TW: 'Taiwan',
  TZ: 'Tanzania', VE: 'Venezuela', VN: 'Vietnam'
};

function byName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name, 'en');
}

function presentDirectory(records: [string, Country][], languages: Record<string, Language>, source: Source) {
  const language = (id: string) => ({ id, name: languages[id].name });
  const international = language('ils');
  const countries = records.map(([code, country]) => ({
    code,
    name: regionNames[code] ?? country.name,
    // IT / ils is unconfirmed. Keep International Sign independent of country records.
    languages: country.language_signed.filter(id => id !== international.id).map(language).sort(byName)
  })).sort(byName);

  return { attribution: source.attribution, date: source.date, international, countries };
}
