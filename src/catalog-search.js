export const normalize = (text) => text.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/(^|\s)[rр]\s*(?=\d)/g, '$1r');
// Common inflections and alternate spellings used in customer requests.
const searchForms = [
  [/^(?:акб|аккумулятор(?:а|ы|ов|ом|у|е)?)$/, 'акб'],
  [/^(?:электро)?проводк[аиуе]$/, 'проводка'],
  [/^стартер(?:а|ы|ов|ом|у|е)?$/, 'стартер'],
  [/^генератор(?:а|ы|ов|ом|у|е)?$/, 'генератор'],
  [/^фар(?:а|ы|у|ах|ой|е)?$/, 'фара'],
  [/^ламп(?:а|ы|у|очка|очки|очку)?$/, 'лампа'],
  [/^(?:дворник|стеклоочистител)(?:а|я|ь|и|ей|ов)?$/, 'стеклоочиститель'],
  [/^колод(?:ка|ки|ок|ку|ками|ках|кам)$/, 'колодки'],
  [/^масл(?:о|а|у|ом|е)$/, 'масло'],
  [/^фильтр(?:а|ы|ов|ом|у|е)?$/, 'фильтр'],
  [/^диск(?:а|и|ов|ом|у|е)?$/, 'диск'],
  [/^гофр(?:а|ы|у|ой|е)$/, 'гофра'],
  [/^(?:замен(?:а|ы|у|ить|ой|е)|поменять|менять|сменить)$/, 'замена'],
  [/^задн(?:ий|яя|ее|ие|их|его|ей|юю|ем|ими)$/, 'задний'],
  [/^передн(?:ий|яя|ее|ие|их|его|ей|юю|ем|ими)$/, 'передний'],
  [/^тормозн(?:ой|ая|ое|ые|ых|ого|ую|ом|ыми)$/, 'тормозной'],
  [/^глушител(?:ь|я|ю|е|ем)$/, 'глушитель'],
  [/^порог(?:а|и|ов|е|ам|ами)?$/, 'порог'],
  [/^(?:днищ[еау]|днищем|дно|дна)$/, 'днище'],
  [/^поддомкратник(?:а|и|ов|е|ам|ами)?$/, 'поддомкратник'],
  [/^арк(?:а|у|и|е|ой|ах|ами)$|^арок$/, 'арка'],
  [/^бампер(?:а|ов|ы|е)?$/, 'бампер'],
  [/^двер(?:ь|и|ей|цу|ка|ку)$/, 'дверь'],
  [/^крыл(?:а|о|ьев|у|е)$/, 'крыло'],
  [/^(?:по|о)?крас(?:ка|ить|ки|ку)$/, 'покраска'],
  [/^(?:сварк[аиу]|сварочн(?:ые|ая|ых|ую)|(?:пере|за)вар(?:ить|ка|ки|ку))$/, 'сварка'],
  [/^авто(?:мобил(?:ь|я|е|ей))?$/, 'авто'],
];
const searchTerms = text => (normalize(text).match(/[a-zа-я0-9]+/g) || []).map(word =>
  searchForms.find(([pattern]) => pattern.test(word))?.[1] || word
);
// Everyday descriptions of corrosion usually name the panel as well.
export function queryTerms(text) {
  const terms = searchTerms(text).filter(term => !/^(?:сколько|стоит|стоимость|цена|цены|в|на|у|с|из|за|и|мне|нужно|нужна|надо|хочу|можно|ли)$/.test(term));
  if (!terms.some(term => ['порог', 'днище', 'арка', 'поддомкратник'].includes(term))) return terms;
  const hole = /^(?:дыр(?:к[ауи]|[ауы])|отверстие)$/;
  const job = terms.filter(term => !hole.test(term) && !/^(?:(?:с|про)?гнил[а-я]*|ржав[а-я]*|коррози[ияю]|ремонт|авто)$/.test(term));
  if (job.length === 1 && terms.some(term => hole.test(term)) && ['порог', 'арка', 'днище'].includes(job[0])) job.push('сварка');
  return job;
}

export function matchesTerms(text, terms) {
  if (!terms.length) return true;
  const words = searchTerms(text);
  // A substring search for «арка» used to match «сварка» and return exhaust repairs.
  return terms.every(term => words.some(word =>
    term === 'то' || term === 'масло' || /^r\d+$/.test(term) ? word === term : word.startsWith(term)
  ));
}
export const workId = (groupIndex, rowIndex) => `work-${groupIndex + 1}-${rowIndex + 1}`;

export function matchingService(direction, terms) {
  if (!terms.length) return { direction };
  const label = `${direction.catalogTitle} ${direction.h1} ${direction.name} ${direction.catalogDescription} ${direction.searchAliases || ''}`;
  const broadPanelQuery = terms.includes('порог') && terms.every(term => ['порог', 'сварка'].includes(term));
  const panelQuery = broadPanelQuery || terms.includes('арка') || terms.includes('днище');
  if (terms.includes('порог') && terms.includes('арка') && matchesTerms(label, terms)) return { direction };
  if (!panelQuery && matchesTerms(label, terms)) {
    const hasExactRows = direction.groups.some(group => group.rows.some(row => matchesTerms(row.name, terms)));
    if (!hasExactRows) return { direction };
  }
  const byName = [];
  const exact = [];
  const contextual = [];
  direction.groups.forEach((group, groupIndex) => {
    group.rows.forEach((row, rowIndex) => {
      const rowLabel = `${group.name} ${row.name}`;
      const result = { ...row, group: group.name.replace(/:\s*$/, ''), anchor: workId(groupIndex, rowIndex) };
      if (matchesTerms(row.name, terms) || (broadPanelQuery && matchesTerms(row.name, ['порог']))) byName.push(result);
      else if (matchesTerms(rowLabel, terms)) exact.push(result);
      else if (matchesTerms(`${label} ${rowLabel}`, terms)) contextual.push(result);
    });
  });
  if (terms.includes('порог')) {
    // Present the outer sill itself before the optional reinforcement.
    byName.sort((a, b) => Number(/усилител/.test(a.name)) - Number(/усилител/.test(b.name)));
  }
  // «Течи масла» in a category description shouldn't match every replacement in that category.
  if (terms.includes('масло') && terms.includes('замена') && !byName.length && !exact.length) return null;
  const matches = byName.length ? byName : exact.length ? exact : contextual;
  return matches.length ? { direction, matches } : null;
}
