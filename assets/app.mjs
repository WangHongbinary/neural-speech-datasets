import { codes, paginate, resourceLabel, safeURL, selectRecords } from './catalog.mjs';

const $ = id => document.getElementById(id);
const labels = {
  EEG: 'Electroencephalography', MEG: 'Magnetoencephalography', ECoG: 'Electrocorticography',
  SEEG: 'Stereo-EEG', MEA: 'Microelectrode array', 'μECoG': 'Micro-ECoG',
  fMRI: 'Functional magnetic resonance imaging', fNIRS: 'Functional near-infrared spectroscopy',
  OS: 'Overt speech', AS: 'Attempted speech', MS: 'Mouthed speech', IA: 'Imagined articulation', IS: 'Inner speech', SP: 'Speech perception',
  AR: 'Arabic', DE: 'German', EN: 'English', ES: 'Spanish', FR: 'French', NL: 'Dutch', RU: 'Russian', ZH: 'Chinese',
  ALS: 'Amyotrophic lateral sclerosis'
};
let data = null;
let page = 1;
let loadId = 0;
let version = new URL(location.href).searchParams.get('version') === 'paper-2026' ? 'paper-2026' : 'current';

function el(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function link(url, text, title) {
  const anchor = el('a', text);
  const safe = safeURL(url);
  if (!safe) return el('span', 'Link unavailable');
  anchor.href = safe;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.title = title;
  anchor.setAttribute('aria-label', title);
  return anchor;
}
function state() {
  return Object.fromEntries(['query', 'modality', 'language', 'task', 'access'].map(name => [name, $('filters').elements[name].value]).concat([['sort', $('sort').value]]));
}
function saveURL() {
  const url = new URL(location.href);
  url.search = '';
  if (version !== 'current') url.searchParams.set('version', version);
  for (const [name, value] of Object.entries(state())) {
    if (value && !(name === 'sort' && value === 'paper')) url.searchParams.set(name, value);
  }
  history.replaceState(null, '', url);
}
function populateFilters() {
  for (const name of ['modality', 'language', 'task']) {
    const select = $(name);
    const previous = select.value;
    const values = [...new Set(data.records.flatMap(row => codes(row[name])))].sort();
    select.replaceChildren(el('option', `All ${name === 'modality' ? 'modalities' : name === 'language' ? 'languages' : 'tasks'}`));
    select.firstChild.value = '';
    for (const value of values) {
      const option = el('option', `${value} · ${labels[value] || value}`);
      option.value = value;
      select.append(option);
    }
    if (values.includes(previous)) select.value = previous;
  }
}
function chips(value) {
  const container = el('div', undefined, 'chips');
  for (const code of codes(value)) {
    const chip = el('span', code, 'chip');
    chip.title = labels[code] || code;
    container.append(chip);
  }
  return container;
}
function renderRow(row) {
  const tr = el('tr');
  tr.dataset.id = row.id;
  const name = el('td');
  name.append(el('span', row.name, 'dataset-name'));
  const details = el('details', undefined, 'dataset-details');
  details.append(el('summary', 'Stimuli & citation'));
  const stimuli = el('p');
  stimuli.append(el('strong', 'Stimuli: '), document.createTextNode(row.stimuli));
  details.append(stimuli);
  const citation = el('p', undefined, 'citation-text');
  citation.append(el('strong', `${row.paper_title}. `), document.createTextNode(`${row.paper_authors.replaceAll(' and ', '; ')}. ${row.paper_venue}, ${row.paper_year}.`));
  details.append(citation);
  if (row.paper_doi) details.append(el('p', `DOI: ${row.paper_doi}`));
  if (row.notes) details.append(el('p', row.notes));
  name.append(details);
  tr.append(name, el('td', row.year));
  const modality = el('td'); modality.append(chips(row.modality)); tr.append(modality);
  tr.append(el('td', row.participants));
  const condition = el('td', row.condition); condition.title = row.condition === 'ALS' ? labels.ALS : row.condition; tr.append(condition);
  const language = el('td'); language.append(chips(row.language)); tr.append(language);
  const task = el('td'); task.append(chips(row.task)); tr.append(task);
  const duration = el('td', undefined, 'duration');
  duration.append(el('span', row.duration || 'Not reported', row.duration ? '' : 'not-reported'));
  if (row.duration_calculated) {
    const marker = el('sup', '†'); marker.title = 'Calculated from reported information'; duration.append(marker);
  }
  tr.append(duration);
  const resources = el('td');
  const links = el('div', undefined, 'resource-links');
  if (row.resource_url) links.append(link(row.resource_url, resourceLabel(row), `${resourceLabel(row)}: ${row.name}`));
  links.append(link(row.paper_url, 'Paper', `Paper: ${row.paper_title}`));
  links.append(el('span', row.access === 'direct' ? 'Direct access' : 'Upon request', `access-label ${row.access}`));
  resources.append(links); tr.append(resources);
  return tr;
}
function render() {
  if (!data) return;
  const selected = selectRecords(data.records, state());
  const paged = paginate(selected, page);
  page = paged.page;
  $('rows').replaceChildren(...paged.records.map(renderRow));
  $('empty').hidden = selected.length > 0;
  $('results').textContent = `${selected.length} of ${data.records.length} datasets`;
  $('page-info').textContent = selected.length ? `Page ${page} of ${paged.pages} · ${Math.min(20, selected.length - (page - 1) * 20)} shown` : 'No results';
  $('prev').disabled = page === 1;
  $('next').disabled = page >= paged.pages;
  saveURL();
}
async function loadVersion(next, restore = false) {
  const requestId = ++loadId;
  version = next;
  data = null;
  page = 1;
  $('error').hidden = true;
  $('results').textContent = 'Loading datasets…';
  $('rows').replaceChildren();
  $('empty').hidden = true;
  $('page-info').textContent = '';
  $('prev').disabled = $('next').disabled = true;
  $('download').href = `data/${version}/datasets.csv`;
  for (const button of document.querySelectorAll('[data-version]')) button.setAttribute('aria-pressed', String(button.dataset.version === version));
  try {
    const response = await fetch(`data/${version}/datasets.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const nextData = await response.json();
    if (requestId !== loadId) return;
    if (nextData.schema_version !== 1 || !Array.isArray(nextData.records)) throw new Error('Unsupported data format');
    data = nextData;
    populateFilters();
    if (restore) {
      const params = new URL(location.href).searchParams;
      for (const name of ['query', 'modality', 'language', 'task', 'access']) {
        const field = $('filters').elements[name];
        if (params.has(name)) field.value = params.get(name);
      }
      if (['paper', 'year', 'name', 'participants'].includes(params.get('sort'))) $('sort').value = params.get('sort');
    }
    $('updated').textContent = version === 'paper-2026' ? `Frozen companion snapshot · prepared ${data.updated}` : `Catalog updated ${data.updated}`;
    $('version-note').textContent = version === 'paper-2026'
      ? 'Fixed Table V metadata and resource URLs from the review. Related-paper DOI links added for this companion; this snapshot will remain unchanged.'
      : 'A maintained companion to the review. New datasets and link corrections will be recorded in the update history.';
    $('count-total').textContent = data.records.length;
    $('count-direct').textContent = data.records.filter(row => row.access === 'direct').length;
    $('count-request').textContent = data.records.filter(row => row.access === 'request').length;
    $('count-modalities').textContent = new Set(data.records.flatMap(row => codes(row.modality))).size;
    render();
  } catch (error) {
    if (requestId !== loadId) return;
    $('updated').textContent = 'Catalog could not be loaded';
    $('results').textContent = 'Catalog unavailable';
    $('error').textContent = 'The interactive catalog could not be loaded. Please reload the page or use Download CSV. For local preview, serve this folder with a local web server instead of opening index.html directly.';
    $('error').hidden = false;
  }
}
$('filters').addEventListener('submit', event => event.preventDefault());
$('filters').addEventListener('input', () => { page = 1; render(); });
$('sort').addEventListener('change', () => { page = 1; render(); });
$('clear').addEventListener('click', () => { $('filters').reset(); $('sort').value = 'paper'; page = 1; render(); });
$('prev').addEventListener('click', () => { page -= 1; render(); });
$('next').addEventListener('click', () => { page += 1; render(); });
for (const button of document.querySelectorAll('[data-version]')) button.addEventListener('click', () => loadVersion(button.dataset.version));
const glossary = el('dl');
for (const [code, meaning] of Object.entries(labels)) glossary.append(el('dt', code), el('dd', meaning));
$('glossary').append(glossary);
await loadVersion(version, true);
