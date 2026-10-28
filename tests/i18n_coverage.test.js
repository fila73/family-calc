import { dictionaries } from '../js/i18n/index.js';

let passed = 0;
let failed = 0;

function assertTrue(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log('=== TEST SUITE: POKRYTÍ PŘEKLADŮ PŘÍBUZENSKÝCH VZTAHŮ ===\n');

const cs = dictionaries.cs.relations;
const csKeys = Object.keys(cs);

for (const lang of ['sk', 'en']) {
  console.log(`${lang}:`);
  const rel = dictionaries[lang].relations;
  const missing = csKeys.filter(k => !rel[k]);
  assertTrue(missing.length === 0, `Všech ${csKeys.length} klíčů z cs existuje (chybí: ${missing.length}${missing.length ? ' – ' + missing.slice(0, 5).join(' ') : ''})`);
  const noName = csKeys.filter(k => rel[k] && !(typeof rel[k].name === 'string' && rel[k].name.trim()));
  assertTrue(noName.length === 0, `Každý záznam má neprázdný name (chyby: ${noName.slice(0, 5).join(' ')})`);
  const noDesc = csKeys.filter(k => rel[k] && !(typeof rel[k].description === 'string' && rel[k].description.trim()));
  assertTrue(noDesc.length === 0, `Každý záznam má neprázdný description (chyby: ${noDesc.slice(0, 5).join(' ')})`);
  const badLine = csKeys.filter(k => rel[k] && rel[k].lineType !== cs[k].lineType);
  assertTrue(badLine.length === 0, `lineType odpovídá cs (chyby: ${badLine.slice(0, 5).join(' ')})`);
}

// === UI (chrome) translations ===
console.log('\n=== UI PŘEKLADY (js/i18n/ui) ===\n');
const { uiDictionaries, t, tp } = await import('../js/i18n/ui/index.js');
const { readFileSync } = await import('node:fs');
const uiCs = uiDictionaries.cs;
const uiKeys = Object.keys(uiCs);
const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');

for (const lang of ['sk', 'en']) {
  console.log(`ui ${lang}:`);
  const d = uiDictionaries[lang];
  const missing = uiKeys.filter(k => !(typeof d[k] === 'string' && d[k].trim()));
  assertTrue(missing.length === 0, `Všech ${uiKeys.length} UI klíčů z cs existuje a je neprázdných (chybí: ${missing.slice(0, 5).join(' ')})`);
  const badPh = uiKeys.filter(k => typeof d[k] === 'string' && placeholders(d[k]) !== placeholders(uiCs[k]));
  assertTrue(badPh.length === 0, `Stejné {placeholdery} jako cs (chyby: ${badPh.slice(0, 5).join(' ')})`);
  const extra = Object.keys(d).filter(k => !(k in uiCs));
  assertTrue(extra.length === 0, `Žádné klíče navíc oproti cs (${extra.slice(0, 5).join(' ')})`);
}

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const used = new Set();
for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
  for (const pair of m[1].split(';')) used.add(pair.slice(pair.indexOf(':') + 1).trim());
}
const unknown = [...used].filter(k => !(k in uiCs));
assertTrue(used.size > 100, `index.html odkazuje na UI klíče (${used.size})`);
assertTrue(unknown.length === 0, `Každý klíč z index.html existuje v ui/cs.js (chybí: ${unknown.slice(0, 5).join(' ')})`);

assertTrue(t('en', 'menu.settings.title') === 'App settings', 't() vrací anglický překlad');
assertTrue(t('xx', 'menu.settings.title') === uiCs['menu.settings.title'], 't() padá na cs pro neznámý jazyk');
assertTrue(t('en', 'no.such.key') === 'no.such.key', 't() vrací klíč, když chybí všude');
assertTrue(t('cs', 'steps.one', { n: 1 }) === '1 krok' || t('cs', 'steps.one') === '{n} krok', 't() ponechá nenahrazený {n}');
assertTrue(tp('cs', 'steps', 1) === '1 krok' && tp('cs', 'steps', 3) === '3 kroky' && tp('cs', 'steps', 5) === '5 kroků' && tp('cs', 'steps', 0) === '0 kroků', 'tp() cs: 1/2-4/0,5+');
assertTrue(tp('sk', 'steps', 1) === '1 krok' && tp('sk', 'steps', 2) === '2 kroky' && tp('sk', 'steps', 7) === '7 krokov', 'tp() sk: 1/2-4/5+');
assertTrue(tp('en', 'steps', 1) === '1 step' && tp('en', 'steps', 2) === '2 steps' && tp('en', 'steps', 0) === '0 steps', 'tp() en: one/many');

// Klíče použité v js/app.js (this.tr('key') / this.trp('key')) existují v ui/cs.js
const appSrc = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const appKeys = [...appSrc.matchAll(/\.tr\(\s*'([^']+)'/g)].map(m => m[1]);
const appPluralKeys = [...appSrc.matchAll(/\.trp\(\s*'([^']+)'/g)].map(m => m[1]);
const missingApp = [
  ...appKeys.filter(k => !(k in uiCs)),
  ...appPluralKeys.filter(k => !(`${k}.one` in uiCs && `${k}.few` in uiCs && `${k}.many` in uiCs))
];
assertTrue(appKeys.length > 50, `js/app.js používá ${appKeys.length} klíčů přes this.tr()`);
assertTrue(missingApp.length === 0, `Každý klíč z js/app.js existuje v ui/cs.js (chybí: ${missingApp.slice(0, 5).join(' ')})`);

console.log(`\n=== VÝSLEDEK: ${passed} úspěšných, ${failed} neúspěšných ===`);
if (failed > 0) process.exit(1);
