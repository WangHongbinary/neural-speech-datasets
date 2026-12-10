// Pure catalog operations, shared by the browser and dependency-free tests.
export const codes = value => value.split(',').map(v => v.trim()).filter(Boolean);
export const normalize = value => String(value).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
export function selectRecords(records, { query = '', modality = '', language = '', task = '', access = '', sort = 'paper' } = {}) {
  const terms = normalize(query).trim().split(/\s+/u).filter(Boolean);
  const selected = records.filter(row =>
    (!modality || codes(row.modality).includes(modality)) &&
    (!language || codes(row.language).includes(language)) &&
    (!task || codes(row.task).includes(task)) &&
    (!access || row.access === access) &&
    terms.every(term => normalize(Object.values(row).join(' ')).includes(term)));
  if (sort === 'year') selected.sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  if (sort === 'name') selected.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'participants') selected.sort((a, b) => b.participants - a.participants || a.name.localeCompare(b.name));
  return selected;
}
export function safeURL(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export const resourceLabel = row => row.access === 'direct' ? 'Dataset' : 'Access page';
export function paginate(records, page, size = 20) {
  const pages = Math.max(1, Math.ceil(records.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { records: records.slice((current - 1) * size, current * size), page: current, pages };
}
