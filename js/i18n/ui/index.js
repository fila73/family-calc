/**
 * UI (chrome) translations: menus, settings, modals, static labels.
 * Relation dictionaries live in ../cs.js, ../sk.js, ../en.js; this module covers everything else.
 */
import { ui as cs } from './cs.js';
import { ui as sk } from './sk.js';
import { ui as en } from './en.js';

export const uiDictionaries = { cs, sk, en };

function interpolate(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

/** Translate a key. Fallback order: lang -> cs -> key itself. */
export function t(lang, key, vars) {
  const str = uiDictionaries[lang]?.[key] ?? cs[key] ?? key;
  return interpolate(str, vars);
}

/**
 * Plural helper. cs/sk: key.one (1), key.few (2-4), key.many (0, 5+).
 * Other languages (en): key.one (1), key.many (otherwise). {n} is available as a placeholder.
 */
export function tp(lang, key, n, vars) {
  let form;
  if (lang === 'cs' || lang === 'sk') {
    form = n === 1 ? 'one' : (n >= 2 && n <= 4) ? 'few' : 'many';
  } else {
    form = n === 1 ? 'one' : 'many';
  }
  return t(lang, `${key}.${form}`, { n, ...vars });
}

/**
 * Apply translations to [data-i18n], [data-i18n-html] and [data-i18n-attr] elements.
 * data-i18n-attr format: "placeholder:key;title:key;aria-label:key".
 */
export function applyUiTranslations(lang, root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(lang, el.getAttribute('data-i18n'));
  });
  // innerHTML only with our own bundled strings (never user/GEDCOM data)
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(lang, el.getAttribute('data-i18n-html'));
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.getAttribute('data-i18n-attr').split(';')) {
      const idx = pair.indexOf(':');
      if (idx < 1) continue;
      el.setAttribute(pair.slice(0, idx).trim(), t(lang, pair.slice(idx + 1).trim()));
    }
  });
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang;
  }
}
