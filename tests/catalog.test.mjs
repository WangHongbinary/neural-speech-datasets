import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectRecords, paginate, resourceLabel, safeURL } from '../assets/catalog.mjs';

const data = JSON.parse(readFileSync(new URL('../data/paper-2026/datasets.json', import.meta.url), 'utf8')).records;

test('paper snapshot preserves access categories, including request pages', () => {
  assert.equal(data.length, 78);
  assert.equal(selectRecords(data, { access: 'direct' }).length, 52);
  const request = selectRecords(data, { access: 'request' });
  assert.equal(request.length, 26);
  assert.equal(request.filter(row => row.resource_url).length, 8);
  assert.equal(resourceLabel(request.find(row => row.resource_url)), 'Access page');
});
test('modality tokens are matched exactly: ECoG does not match μECoG', () => {
  const ecog = selectRecords(data, { modality: 'ECoG' });
  assert.ok(ecog.length > 0);
  assert.ok(!ecog.some(row => row.id === 'Qian2025'));
  assert.deepEqual(selectRecords(data, { modality: 'μECoG' }).map(row => row.id), ['Qian2025']);
});
test('combined filters and accent-insensitive paper search work', () => {
  assert.deepEqual(selectRecords(data, { query: 'Kymata', modality: 'MEG', language: 'RU', task: 'SP', access: 'direct' }).map(row => row.id), ['Yang2026']);
  assert.ok(selectRecords(data, { query: 'Perez' }).some(row => row.id === 'ValesCortina2026'));
  assert.equal(selectRecords(data, { query: 'no-such-dataset-abc' }).length, 0);
});
test('pagination clamps after filters reduce results and does not mutate paper order', () => {
  const original = data.map(row => row.id);
  assert.equal(paginate(data, 100).page, 4);
  assert.equal(paginate([], 8).pages, 1);
  assert.equal(paginate([], 8).records.length, 0);
  const sorted = selectRecords(data, { sort: 'participants' });
  assert.equal(sorted[0].participants, 345);
  assert.deepEqual(data.map(row => row.id), original);
});
test('outbound links preserve query parameters and reject unsafe schemes', () => {
  const thomas = data.find(row => row.id === 'Thomas2023');
  assert.match(safeURL(thomas.resource_url), /view_only=baf4070779e0443f8497b354a6d9d9a3/);
  assert.equal(safeURL('javascript:alert(1)'), null);
  assert.equal(safeURL('https://user:secret@example.org/'), null);
  assert.ok(data.every(row => safeURL(row.paper_url)));
  assert.ok(data.every(row => !row.resource_url || safeURL(row.resource_url)));
});
