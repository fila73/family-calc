// Načítají se jen jazyky povolené v aplikaci (viz enabledLanguageCodes v languages.js).
// Soubory ostatních jazyků zůstávají v repu, ale nejsou importovány.
import { cs } from './cs.js';
import { sk } from './sk.js';
import { en } from './en.js';

export const dictionaries = { cs, sk, en };

export { languagesRegistry, languageCategories, getLanguageMeta, enabledLanguageCodes, isLanguageEnabled } from './languages.js';

export function getDictionary(langCode = 'cs') {
  return dictionaries[langCode] || dictionaries.cs;
}
