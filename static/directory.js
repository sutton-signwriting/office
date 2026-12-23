// Resolve alternatives only for a complete query, before matching substrings
// (for example, USA must not match Hausa).
const alternatives = new Map([
  ['asl', 'american sign language'],
  ['bsl', 'british sign language'],
  ['libras', 'brazilian sign language'],
  ['brasil', 'brazil'],
  ['usa', 'united states'],
  ['turkey', 'turkiye']
]);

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
  const entries = Array.from(directory.querySelectorAll('[data-code]'), entry => ({
    entry,
    code: entry.getAttribute('data-code'),
    names: Array.from(entry.querySelectorAll('h3, li'), field => normalize(field.textContent ?? ''))
  }));

  let announcement = 0;
  const update = () => {
    const code = selector.value;
    const term = normalize(search.value);
    const alternative = alternatives.get(term);
    let count = 0;
    for (const record of entries) {
      const matches = code ? record.code === code
        : alternative ? record.names.includes(alternative)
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
