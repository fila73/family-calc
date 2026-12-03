import { dictionaries } from '../js/i18n/index.js';
import { calculateConsanguinity, calculateInheritanceClass, calculateMarriageImpediment } from '../js/engine/kinship-engine.js';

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

// Dynamicky skládané rodiny klíčů (this.tr(`legal.inh.${num}.title`) apod.) – literální regex je nevidí
console.log('\ndynamické rodiny klíčů:');
const dynamicFamilies = [
  { name: 'legal.inh.{1..6}.{title,who,share}', keys: [1, 2, 3, 4, 5, 6].flatMap(n => ['title', 'who', 'share'].map(f => `legal.inh.${n}.${f}`)) }
];
for (const fam of dynamicFamilies) {
  for (const lang of ['cs', 'sk', 'en']) {
    const miss = fam.keys.filter(k => !(typeof uiDictionaries[lang][k] === 'string' && uiDictionaries[lang][k].trim()));
    assertTrue(miss.length === 0, `${lang}: rodina ${fam.name} je kompletní (chybí: ${miss.slice(0, 5).join(' ')})`);
  }
}
assertTrue(/tr\(`legal\.inh\.\$\{\w+\}\.title`\)/.test(appSrc), 'app.js skládá legal.inh.${num}.* dynamicky (rodina je v kódu používána)');

// Mrtvé klíče: každý UI klíč je použit (data-i18n v index.html, string literál v app.js, plurál přes trp,
// engine.* z enginu) nebo patří do známé dynamické rodiny
const dynamicKeySet = new Set(dynamicFamilies.flatMap(f => f.keys));
const appLiterals = new Set([...appSrc.matchAll(/['"`]([A-Za-z][\w.]*\.[\w.]+)['"`]/g)].map(m => m[1]));
const isUsed = (k) => {
  if (used.has(k) || appLiterals.has(k) || dynamicKeySet.has(k)) return true;
  if (k.startsWith('engine.')) return true; // pokrývá test engine code/params níže
  const m = k.match(/^(.*)\.(one|few|many)$/);
  return !!m && (appPluralKeys.includes(m[1]) || appLiterals.has(m[1]) || used.has(m[1]));
};
const deadKeys = uiKeys.filter(k => !isUsed(k));
assertTrue(deadKeys.length === 0, `Žádné mrtvé UI klíče (nepoužité: ${deadKeys.length}: ${deadKeys.slice(0, 12).join(' ')})`);

// Engine: strojově čitelné code/params a shoda cs překladu s původními českými texty (ochrana proti driftu)
console.log('\nengine code/params:');
const eng = (chain) => ({ c: calculateConsanguinity(chain), i: calculateInheritanceClass(chain), m: calculateMarriageImpediment(chain) });
assertTrue(eng(['f', 'b']).c.code === 'dna.uncle' && eng(['f', 'b']).c.params.degree === 3, 'f,b (strýc) -> dna.uncle, degree 3');
assertTrue(eng(['f', 'f', 'b', 's', 's']).c.code === 'dna.general' && eng(['f', 'f', 'b', 's', 's']).c.params.degree === 6, 'f,f,b,s,s (druhý bratranec) -> dna.general, degree 6');
assertTrue(eng(['s', 'w', 'f']).c.code === 'dna.affinity', 's,w,f (svat) -> dna.affinity');
assertTrue(eng(['f', 'b']).i.code === 'inh.c6uncle' && eng(['f', 'b']).m.code === 'imp.allowed', 'f,b -> inh.c6uncle, imp.allowed');
const engTokens = ['f', 'm', 'b', 'z', 's', 'd', 'h', 'w'];
const engChains = [[]];
for (let len = 1; len <= 4; len++) {
  for (const c of engChains.filter(x => x.length === len - 1)) for (const tk of engTokens) engChains.push([...c, tk]);
}
engChains.push(['step_f', 'b'], ['god_f'], ['f', 'step_m', 's']);
let engDrift = 0, engEmpty = 0, engNoCode = 0;
for (const ch of engChains) {
  const { c, i, m } = eng(ch);
  for (const [obj, fields] of [[c, [['badge', 'badge']]], [i, [['badge', 'badge'], ['title', 'title'], ['desc', 'description']]], [m, [['badge', 'badge'], ['reason', 'reason']]]]) {
    if (!obj.code) { engNoCode++; continue; }
    for (const [uiField, legacyField] of fields) {
      const key = `engine.${obj.code}.${uiField}`;
      if (uiCs[key] === undefined || t('cs', key, obj.params) !== obj[legacyField]) engDrift++;
      if (!(key in uiDictionaries.sk) || !(key in uiDictionaries.en) || !t('sk', key, obj.params).trim() || !t('en', key, obj.params).trim()) engEmpty++;
    }
  }
}
assertTrue(engNoCode === 0, `Každý výsledek enginu má code (${engChains.length} řetězců)`);
assertTrue(engDrift === 0, `t('cs') reprodukuje původní české texty enginu přesně (odchylky: ${engDrift})`);
assertTrue(engEmpty === 0, `sk/en překlady engine.* jsou neprázdné (chyby: ${engEmpty})`);

console.log(`\n=== VÝSLEDEK: ${passed} úspěšných, ${failed} neúspěšných ===`);
if (failed > 0) process.exit(1);
