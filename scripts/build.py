#!/usr/bin/env python3
"""Validate the frozen snapshot and build current JSON from the editable CSV.

Python 3.10+; standard library only. Run from any working directory.
"""
import argparse
import csv
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ['id', 'name', 'year', 'modality', 'participants', 'condition', 'language', 'task', 'stimuli', 'duration', 'duration_calculated', 'access', 'resource_url', 'paper_title', 'paper_authors', 'paper_year', 'paper_venue', 'paper_doi', 'paper_url', 'notes']
MODALITIES = {'EEG', 'MEG', 'ECoG', 'SEEG', 'MEA', 'μECoG', 'fMRI', 'fNIRS'}
TASKS = {'AS', 'IA', 'IS', 'MS', 'OS', 'SP'}
LANGUAGES = {'AR', 'DE', 'EN', 'ES', 'FR', 'NL', 'RU', 'ZH'}

def require(condition, message):
    if not condition:
        raise ValueError(message)

def valid_url(value):
    parsed = urlparse(value)
    return parsed.scheme in {'http', 'https'} and bool(parsed.hostname) and not parsed.username and not any(c.isspace() for c in value)

def render(version):
    folder = ROOT / 'data' / version
    info = json.loads((folder / 'info.json').read_text(encoding='utf-8'))
    require(info['version'] == version, f'{version}: wrong info.json version')
    require(bool(re.fullmatch(r'\d{4}-\d{2}-\d{2}', info['updated'])), f'{version}: use YYYY-MM-DD for updated')
    with (folder / 'datasets.csv').open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        require(reader.fieldnames == FIELDS, f'{version}: CSV columns must match {FIELDS}')
        records = list(reader)
    ids = set()
    for row in records:
        key = row['id']
        require(None not in row and None not in row.values(), f'{key}: malformed CSV row')
        require(bool(re.fullmatch(r'[A-Za-z0-9_-]+', key)) and key not in ids, f'{key}: duplicate or invalid id')
        ids.add(key)
        for field in ['name', 'modality', 'condition', 'language', 'task', 'stimuli', 'paper_title', 'paper_authors', 'paper_venue']:
            require(bool(row[field].strip()), f'{key}: {field} is required')
        for field in ['year', 'paper_year', 'participants']:
            require(row[field].isdigit() and int(row[field]) > 0, f'{key}: {field} must be a positive integer')
            row[field] = int(row[field])
        for field, allowed in [('modality', MODALITIES), ('task', TASKS), ('language', LANGUAGES)]:
            require(set(x.strip() for x in row[field].split(',')) <= allowed, f'{key}: unknown {field} code; update the validator and glossary together')
        require(row['access'] in {'direct', 'request'}, f'{key}: access must be direct or request')
        require(row['duration_calculated'] in {'true', 'false'}, f'{key}: duration_calculated must be true/false')
        row['duration_calculated'] = row['duration_calculated'] == 'true'
        require(not row['duration_calculated'] or bool(row['duration']), f'{key}: calculated duration needs a value')
        for field in ['resource_url', 'paper_url']:
            require(not row[field] or valid_url(row[field]), f'{key}: invalid {field}')
        require(row['access'] != 'direct' or bool(row['resource_url']), f'{key}: direct access requires a resource URL')
        require(bool(row['paper_url']), f'{key}: paper_url is required')
        if row['paper_doi']:
            require(bool(re.fullmatch(r'10\.\d{4,9}/[^\s]+', row['paper_doi'])), f'{key}: invalid DOI')
            require(row['paper_url'] == 'https://doi.org/' + row['paper_doi'], f'{key}: paper URL and DOI differ')
    return json.dumps({'schema_version': 1, **info, 'records': records}, ensure_ascii=False, indent=2) + '\n'

def verify_snapshot():
    folder = ROOT / 'data' / 'paper-2026'
    manifest = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
    require(set(manifest['sha256']) == {'datasets.csv', 'datasets.json', 'info.json'}, 'Incomplete snapshot manifest')
    for name, expected in manifest['sha256'].items():
        require(hashlib.sha256((folder / name).read_bytes()).hexdigest() == expected, f'Publication snapshot changed: {name}. Restore it instead of updating its hash.')
    expected_json = render('paper-2026')
    require((folder / 'datasets.json').read_text(encoding='utf-8') == expected_json, 'Snapshot CSV and JSON disagree')
    records = json.loads(expected_json)['records']
    require(len(records) == 78, 'Snapshot must contain 78 records')
    require(sum(r['access'] == 'direct' for r in records) == 52, 'Snapshot must contain 52 direct-access records')
    require(sum(r['access'] == 'request' for r in records) == 26, 'Snapshot must contain 26 upon-request records')
    require(sum(bool(r['resource_url']) for r in records) == 60, 'Snapshot must preserve all 60 resource URLs')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Validate only; fail if current JSON needs rebuilding')
    args = parser.parse_args()
    verify_snapshot()
    result = render('current')
    target = ROOT / 'data' / 'current' / 'datasets.json'
    if args.check:
        require(target.exists() and target.read_text(encoding='utf-8') == result, 'Current JSON is out of date. Run: python scripts/build.py')
    else:
        target.write_text(result, encoding='utf-8', newline='\n')
    print(f"OK: frozen snapshot verified; current catalog contains {len(json.loads(result)['records'])} records.")

if __name__ == '__main__':
    main()
