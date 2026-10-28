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

console.log(`\n=== VÝSLEDEK: ${passed} úspěšných, ${failed} neúspěšných ===`);
if (failed > 0) process.exit(1);
