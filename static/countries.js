const directory = document.querySelector('#directory');
const rows = [...directory.querySelectorAll('[data-code]')];
const query = document.querySelector('#query');
const count = document.querySelector('#match');
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function filter() {
  const term = normalize(query.value.trim());
  let matches = 0;
  for (const row of rows) {
    row.hidden = !normalize(row.textContent).includes(term);
    if (!row.hidden) matches++;
  }
  count.textContent = matches ? matches + (matches === 1 ? ' country' : ' countries') : 'No matches. Try a different spelling.';
}

document.querySelector('#search').hidden = false;
query.addEventListener('input', filter);
const code = new URLSearchParams(location.search).get('country')?.toUpperCase();
const selected = rows.find(row => row.dataset.code === code);
if (selected) {
  directory.open = true;
  query.value = selected.querySelector('dt').textContent;
}
filter();
