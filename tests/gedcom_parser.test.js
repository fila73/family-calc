import { parseGedcom, cleanGedcomName, getStepDirection } from '../js/engine/gedcom-parser.js';
import { resolveKinship } from '../js/engine/kinship-engine.js';
import { cs } from '../js/i18n/cs.js';

let passed = 0;
let failed = 0;

function assertEquals(actual, expected, message) {
  if (actual === expected) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message} (Očekáváno: "${expected}", Obdrženo: "${actual}")`);
  }
}

console.log('=== TEST SUITE: GEDCOM PARSER ===\n');

// Rodokmen: Josef + Marie -> Jan, Eva; Jan + Anna -> Petr; Karel (bez vazeb)
const SAMPLE = [
  '0 HEAD',
  '1 CHAR UTF-8',
  '0 @I1@ INDI',
  '1 NAME Josef /Novák/',
  '1 SEX M',
  '1 BIRT',
  '2 DATE 12 MAR 1920',
  '1 DEAT',
  '2 DATE 1990',
  '1 FAMS @F1@',
  '0 @I2@ INDI',
  '1 NAME Marie /Nováková/',
  '1 SEX F',
  '1 FAMS @F1@',
  '0 @I3@ INDI',
  '1 NAME Jan /Novák/',
  '1 SEX M',
  '1 FAMC @F1@',
  '1 FAMS @F2@',
  '0 @I4@ INDI',
  '1 NAME Eva /Nováková/',
  '1 SEX F',
  '1 FAMC @F1@',
  '0 @I5@ INDI',
  '1 NAME Anna /Dvořáková/',
  '1 SEX F',
  '1 FAMS @F2@',
  '0 @I6@ INDI',
  '1 NAME Petr /Novák/',
  '1 SEX M',
  '0 @I7@ INDI',
  '1 NAME Karel /Samotář/',
  '1 SEX M',
  '0 @F1@ FAM',
  '1 HUSB @I1@',
  '1 WIFE @I2@',
  '1 CHIL @I3@',
  '1 CHIL @I4@',
  '0 @F2@ FAM',
  '1 HUSB @I3@',
  '1 WIFE @I5@',
  '1 CHIL @I6@',
  '0 TRLR'
].join('\r\n');

const ged = parseGedcom(SAMPLE);

console.log('1. Načtení osob a rodin:');
assertEquals(ged.individuals.size, 7, 'Načteno 7 osob');
assertEquals(ged.families.size, 2, 'Načteny 2 rodiny');
assertEquals(ged.individuals.get('@I1@').name, 'Josef Novák', 'Lomítka příjmení jsou odstraněna');
assertEquals(ged.individuals.get('@I2@').sex, 'F', 'Pohlaví F');
assertEquals(ged.individuals.get('@I1@').birthYear, 1920, 'Rok narození z plného data');
assertEquals(ged.individuals.get('@I1@').deathYear, 1990, 'Rok úmrtí z holého roku');
assertEquals(ged.individuals.get('@I1@').birthDate, '12 MAR 1920', 'Původní text data zůstává');
assertEquals(cleanGedcomName('  Jan   /Novák/ '), 'Jan Novák', 'cleanGedcomName normalizuje mezery');

console.log('\n2. Obousměrná synchronizace vazeb:');
// Petr nemá FAMC, ale je uveden jako CHIL v F2
assertEquals(ged.individuals.get('@I6@').famc, '@F2@', 'Dítě bez FAMC dostane rodinu z CHIL');
assertEquals(ged.individuals.get('@I5@').fams.includes('@F2@'), true, 'Manželka má FAMS');

console.log('\n3. Seznam osob:');
const list = ged.getIndividualList();
assertEquals(list.length, 7, 'Seznam obsahuje všechny osoby');
assertEquals(list[0].name, 'Anna Dvořáková', 'Seznam je seřazen podle jména (cs)');

console.log('\n4. Hledání příbuzenské cesty:');
const path = (a, b) => {
  const r = ged.findKinshipChain(a, b);
  return r.chain ? r.chain.join(',') : `ERROR: ${r.error}`;
};
assertEquals(path('@I3@', '@I1@'), 'f', 'Jan -> Josef = otec');
assertEquals(path('@I3@', '@I4@'), 'z', 'Jan -> Eva = sestra (přímý sourozenecký krok)');
assertEquals(path('@I3@', '@I5@'), 'w', 'Jan -> Anna = manželka');
assertEquals(path('@I6@', '@I1@'), 'f,f', 'Petr -> Josef = otec otce');
assertEquals(path('@I6@', '@I4@'), 'f,z', 'Petr -> Eva = sestra otce');
assertEquals(path('@I5@', '@I2@'), 'h,m', 'Anna -> Marie = matka manžela');
assertEquals(path('@I1@', '@I1@'), '', 'Stejná osoba = prázdná cesta');
assertEquals(ged.findKinshipChain('@I1@', '@I7@').chain, null, 'Nepropojená osoba = bez cesty');
assertEquals(ged.findKinshipChain('@I1@', '@X9@').chain, null, 'Neexistující osoba = bez cesty');

console.log('\n5. Napojení na výpočet vztahu:');
assertEquals(resolveKinship(ged.findKinshipChain('@I6@', '@I4@').chain, 'm', cs, 'own').name, 'Teta', 'Petr -> Eva = Teta');
assertEquals(resolveKinship(ged.findKinshipChain('@I5@', '@I2@').chain, 'f', cs, 'own').name, 'Tchyně', 'Anna -> Marie = Tchyně');

console.log('\n6. Směr kroku v cestě:');
assertEquals(getStepDirection('f').genShift, 1, 'Rodič = o generaci výš');
assertEquals(getStepDirection('d').genShift, -1, 'Dítě = o generaci níž');
assertEquals(getStepDirection('w').genShift, 0, 'Manželka = stejná generace');

console.log('\n========================================');
console.log(`Výsledky testů: ${passed} / ${passed + failed} prošlo.`);
if (failed > 0) {
  console.error(`SELHALO ${failed} testů!`);
  process.exit(1);
} else {
  console.log('VŠECHNY TESTY PROŠLY NA VÝBORNOU!');
}
