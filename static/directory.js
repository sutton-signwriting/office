// Complete queries take precedence over substrings (USA must not match Hausa).
// Country codes let a shared abbreviation point to multiple directory entries.
/** @type {Record<string, string[]>} */
const alternatives = {
  AT: ['ÖGS', 'Österreich'],
  AU: ['Auslan'],
  BE: ['VGT', 'België', 'Belgique'],
  BR: ['Libras', 'Brasil'],
  CA: ['ASL'],
  CH: ['DSGS', 'Schweiz', 'Suisse', 'Svizzera'],
  CN: ['CSL', '中国'],
  DE: ['DGS', 'Deutschland'],
  DK: ['Danmark'],
  ES: ['LSE', 'España'],
  FI: ['FinSL', 'Suomi'],
  FR: ['LSF'],
  GB: ['BSL', 'UK'],
  IE: ['ISL', 'Éire'],
  IL: ['ISL', 'ישראל'],
  IN: ['ISL', 'भारत'],
  IT: ['LIS', 'Italia'],
  JP: ['JSL', '日本', 'Nihon'],
  KR: ['KSL', 'Korean', '한국', '대한민국'],
  MX: ['LSM', 'México'],
  NL: ['NGT', 'Nederland'],
  NO: ['NTS', 'Norge', 'Noreg'],
  NZ: ['NZSL', 'Aotearoa'],
  PL: ['PJM', 'Polska'],
  RU: ['RSL', 'Россия'],
  SE: ['SSL', 'STS', 'Sverige'],
  TR: ['Turkey'],
  TW: ['TSL', '臺灣', '台灣'],
  US: ['ASL', 'USA'],
  ZA: ['SASL']
};

/** @param {string} name */
function normalize(name) {
  return name.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

const messages = {
  none: 'No matches. Try a different spelling.',
  one: '1 country',
  many: (/** @type {number} */ count) => count + ' countries',
  share: (/** @type {string | null} */ country) => 'Link to ' + country
};

const filters = document.querySelector('#filters');
const selector = filters?.querySelector('select');
const search = filters?.querySelector('input');
const clear = filters?.querySelector('button');
const status = filters?.querySelector('[role=status]');
const link = filters?.querySelector('a');
const directory = filters?.closest('details');

if (filters instanceof HTMLElement && selector && search && clear && status && link && directory) {
  const entries = Array.from(directory.querySelectorAll('[data-code]'), entry => {
    const code = entry.getAttribute('data-code') ?? '';
    return {
      entry,
      code,
      aliases: (alternatives[code] ?? []).map(normalize),
      names: Array.from(entry.querySelectorAll('h3, li'), field => normalize(field.textContent ?? ''))
    };
  });

  let announcement = 0;
  const update = () => {
    const code = selector.value;
    const term = normalize(search.value);
    const alternative = entries.some(record => record.aliases.includes(term));
    let count = 0;
    for (const record of entries) {
      const matches = code ? record.code === code
        : alternative ? record.aliases.includes(term)
        : record.names.some(name => name.includes(term));
      record.entry.toggleAttribute('hidden', !matches);
      if (matches) count++;
    }
    const message = count === 0 ? messages.none
      : count === 1 ? messages.one : messages.many(count);
    // Let screen readers process the list changes before announcing the count.
    window.clearTimeout(announcement);
    announcement = window.setTimeout(() => {
      if (status.textContent !== message) status.textContent = message;
    }, 200);
    link.hidden = !code;
    if (code) {
      link.href = '/?country=' + code + '#places';
      link.textContent = messages.share(selector.selectedOptions[0].textContent);
    }
    if (code || new URL(location.href).searchParams.has('country')) {
      history.replaceState(null, '', code ? link.href : '/#places');
    }
  };

  selector.addEventListener('change', () => {
    search.value = '';
    update();
  });
  search.addEventListener('input', () => {
    selector.value = '';
    update();
  });
  clear.addEventListener('click', () => {
    selector.value = '';
    search.value = '';
    search.focus();
    update();
  });

  const restoreSelection = () => {
    const country = new URL(location.href).searchParams.get('country');
    selector.value = country?.toUpperCase() ?? '';
    if (selector.selectedIndex === -1) selector.value = '';
    search.value = '';
    if (country !== null) directory.open = true;
    update();
  };

  const revealSelection = () => requestAnimationFrame(() => {
    if (selector.value) {
      directory.querySelector('.countries')?.scrollIntoView({ block: 'nearest' });
    }
  });

  restoreSelection();
  filters.hidden = false;
  window.addEventListener('pageshow', revealSelection, { once: true });
  window.addEventListener('popstate', () => {
    // Leave local searches alone when navigating between section anchors.
    const country = new URL(location.href).searchParams.get('country') ?? '';
    if (country === selector.value) return;
    restoreSelection();
    revealSelection();
  });
}

export {};
