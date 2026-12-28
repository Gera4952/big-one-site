import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { repairGuide, electricalMatch } from '../src/data/repair-picker.js';
import { normalize } from '../src/catalog-search.js';

const catalog = JSON.parse(await readFile(new URL('../src/data/services.json', import.meta.url), 'utf8'));
const category = (id, slug) => ({ ...catalog.categories.find(d => d.id === id), slug });

test('electrical symptoms link to the same check and quote a current price', () => {
  const electrical = structuredClone(category('modal-413086', 'avtoelektrika'));
  const rows = electrical.groups.flatMap(group => group.rows);
  const symptoms = repairGuide(electrical).choices.flatMap(group => group.symptoms);
  assert.equal(symptoms.length, 12);
  assert.equal(new Set(symptoms.map(s => s.id)).size, symptoms.length);
  for (const { label, id, hint, example } of symptoms) {
    assert.ok(hint && example.caption);
    assert.equal(electricalMatch(normalize(label))?.anchor, `symptom-${id}`, label);
    assert.equal(example.price, rows.find(row => row.name === example.name).price);
  }
  assert.equal(electricalMatch('замена лампы'), undefined);
  const starter = rows.find(row => row.name === 'Стартер (ремонт)');
  starter.price = 'от 6 250 ₽';
  assert.equal(repairGuide(electrical).choices[0].symptoms[0].example.price, starter.price);
  starter.name = 'Нет в прайсе';
  assert.throws(() => repairGuide(electrical), /Стартер/);
});

test('welding choices follow price changes and a missing quote cannot silently point to another work', () => {
  const welding = { ...catalog.services.find(d => d.sourceId === 'modal-412277'), slug: 'svarochnye-raboty' };
  const rows = welding.groups.flatMap(group => group.rows);
  const choices = repairGuide(welding).choices;
  assert.deepEqual(choices.map(item => item.symbol), ['sill', 'arch', 'floor', 'jack']);
  for (const choice of choices) {
    assert.ok(choice.works.length && choice.hint);
    for (const item of choice.works) assert.equal(item.price, rows.find(row => row.name === item.name).price);
  }
  const changed = structuredClone(welding);
  const patch = changed.groups.flatMap(group => group.rows).find(row => row.name === 'Сварка небольшого участка порога');
  patch.price = 'от 2 890 ₽';
  assert.equal(repairGuide(changed).choices[0].works[0].price, patch.price);
  patch.name = 'Другая работа';
  assert.throws(() => repairGuide(changed), /Сварка небольшого участка порога/);
});

test('tire sizes stay within their own category and work, even when the row order changes', () => {
  const tires = structuredClone(category('modal-412249', 'shinomontazh'));
  const types = ['Легковые автомобили', 'Кроссоверы, Внедорожники, Микроавтобусы'];
  const prefixes = ['Шиномонтаж (комплекс', 'Замена готового комплекта', 'Комплекс 1 колеса', 'Балансировка 1 колеса'];
  for (const group of tires.groups) if (group.name.startsWith('Балансировка')) group.rows.reverse();
  const { choices } = repairGuide(tires);
  assert.equal(choices.length, 2);
  for (const [i, choice] of choices.entries()) {
    assert.equal(choice.sizes[0].label, i === 0 ? 'R13' : 'R14');
    assert.ok(choice.sizes.some(s => s.label === 'R16'));
    for (const size of choice.sizes) {
      assert.equal(size.works.length, prefixes.length);
      for (const [index, row] of size.works.entries()) {
        const group = tires.groups.find(g => g.name.startsWith(prefixes[index]) && g.name.includes(types[i]));
        const source = group.rows.find(r => r.name.replace(/\s/g, '') === size.label);
        assert.equal(row.price, source.price);
      }
    }
  }
});

test('upholstery keeps the selected part available across car classes with the price from each class', () => {
  const trim = category('modal-412311', 'peretyazhka-salona');
  const { choices } = repairGuide(trim);
  assert.equal(choices.length, trim.groups.length);
  for (const choice of choices) {
    const group = trim.groups.find(g => g.name === choice.label);
    assert.deepEqual(choice.works.map(row => row.part), choices[0].works.map(row => row.part));
    for (const item of choice.works) {
      assert.ok(item.part && item.caption);
      assert.equal(item.price, group.rows.find(row => row.name === item.name).price);
    }
  }
});

test('diagnostic symptoms quote the check only and never infer a repair', () => {
  const check = catalog.services.find(d => d.sourceId === 'modal-412250');
  const guide = repairGuide({ slug: 'diagnostika-avtomobilya', name: check.name, groups: [{ rows: [check] }] });
  assert.equal(guide.scope, 'Диагностика автомобиля');
  for (const choice of guide.choices) {
    assert.ok(choice.hint);
    assert.deepEqual(choice.works.map(row => row.price), [check.price]);
  }
  assert.equal(repairGuide({ slug: 'unknown' }), null);
});
