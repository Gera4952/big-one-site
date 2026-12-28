import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { matchesTerms, matchingService, queryTerms } from '../src/catalog-search.js';

const catalog = JSON.parse(await readFile(new URL('../src/data/services.json', import.meta.url), 'utf8'));
const weld = catalog.services.find(item => item.sourceId === 'modal-412277');
const exhaust = catalog.categories.find(item => item.id === 'modal-412320');
const find = (direction, text) => matchingService(direction, queryTerms(text))?.matches || [];

test('sill replacement leads with one and two outer sills, not an insert or reinforcement', () => {
  const results = find(weld, 'Сколько стоит замена порогов?');
  assert.deepEqual(results.slice(0, 2).map(r => r.name), ['Замена одного наружного порога', 'Замена обоих наружных порогов']);
  for (const phrase of ['Сгнили пороги', 'переварить порог', 'гнилой порог', 'дырка в пороге']) {
    const matches = find(weld, phrase);
    assert.ok(matches.some(r => r.name === 'Сварка небольшого участка порога'));
    assert.ok(matches.some(r => r.name === 'Замена одного наружного порога'));
  }
});

test('body repair queries distinguish an arch from exhaust welding', () => {
  assert.equal(find(exhaust, 'ремонт арок').length, 0);
  assert.equal(find(exhaust, 'сварка глушителя')[0].name, 'Сварочные работы глушителя');
  assert.equal(find(weld, 'ремонт задних арок')[0].group, 'Ремонт и замена задних арок');
  assert.equal(find(weld, 'дырка в днище')[0].anchor, 'work-2-1');
  assert.equal(find(weld, 'переварить дно')[0].anchor, 'work-2-1');
  assert.equal(find(weld, 'ремонт поддомкратника')[0].name, 'Восстановление одного поддомкратника');
  assert.equal(matchesTerms('Обработка днища антикором', queryTerms('дырка в днище')), false);
});

test('common maintenance language and exact tire sizes', () => {
  assert.equal(matchesTerms('Колодки (передние) - замена', queryTerms('Поменять передние колодки')), true);
  assert.equal(matchesTerms('Маслосъемные колпачки - замена', queryTerms('замена масла')), false);
  const engine = { catalogDescription: 'Течи масла', groups: [{ name: 'Двигатель', rows: [{ name: 'Маслосъемные колпачки - замена' }] }] };
  assert.equal(matchingService(engine, queryTerms('замена масла')), null);
  assert.equal(matchesTerms('Масло в МКПП - замена', queryTerms('замена масла в МКПП')), true);
  assert.equal(matchesTerms('R 16', queryTerms('р16')), true);
  assert.equal(matchesTerms('R 16', queryTerms('R 1')), false);
});
