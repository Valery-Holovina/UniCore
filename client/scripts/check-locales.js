import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.join(__dirname, '..', 'src', 'i18n', 'locales');

const languages = ['en', 'de', 'uk'];
const pluralSuffixes = ['_zero', '_one', '_two', '_few', '_many', '_other'];

function flatten(value, prefix = '') {
  const entries = [];

  for (const [key, child] of Object.entries(value)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;

    if (child !== null && typeof child === 'object') {
      entries.push(...flatten(child, fullKey));
    } else {
      entries.push([fullKey, child]);
    }
  }

  return entries;
}

function baseKey(key) {
  for (const suffix of pluralSuffixes) {
    if (key.endsWith(suffix)) {
      return key.slice(0, -suffix.length);
    }
  }

  return key;
}

function placeholders(value) {
  return [...String(value).matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)].map(
    (match) => match[1]
  ).sort();
}

function comparePlaceholders(enValue, otherValue) {
  const enSet = new Set(placeholders(enValue));
  const otherSet = new Set(placeholders(otherValue));

  return (
    enSet.size === otherSet.size &&
    [...enSet].every((name) => otherSet.has(name))
  );
}

const flat = {};

for (const lang of languages) {
  const raw = readFileSync(path.join(localesDir, `${lang}.json`), 'utf8');
  flat[lang] = new Map(flatten(JSON.parse(raw)));
}

const missing = [];
const placeholderIssues = [];

for (const [enKey, enValue] of flat.en) {
  for (const lang of languages.slice(1)) {
    if (!flat[lang].has(enKey)) {
      missing.push(`${lang}: ${enKey}`);
      continue;
    }

    if (!comparePlaceholders(enValue, flat[lang].get(enKey))) {
      placeholderIssues.push(
        `${lang}: ${enKey} (en: ${placeholders(enValue).join(', ')} / ${lang}: ${placeholders(flat[lang].get(enKey)).join(', ')})`
      );
    }
  }
}

const enPluralBases = new Set();

for (const key of flat.en.keys()) {
  const enBase = baseKey(key);

  if (enBase !== key) {
    enPluralBases.add(enBase);
  }
}

for (const lang of languages.slice(1)) {
  for (const key of flat[lang].keys()) {
    const enBase = baseKey(key);

    if (
      !flat.en.has(key) &&
      !flat.en.has(enBase) &&
      !enPluralBases.has(enBase)
    ) {
      missing.push(`${lang} (extra key): ${key}`);
    }
  }
}

const baseCounts = {};

for (const lang of languages) {
  baseCounts[lang] = new Map();

  for (const key of flat[lang].keys()) {
    const base = baseKey(key);
    baseCounts[lang].set(base, (baseCounts[lang].get(base) || 0) + 1);
  }
}

for (const base of enPluralBases) {
  for (const lang of languages.slice(1)) {
    const count = baseCounts[lang].get(base) || 0;

    if (count === 0) {
      placeholderIssues.push(`${lang}: missing plural forms for ${base}`);
    } else if (!flat[lang].has(`${base}_other`)) {
      placeholderIssues.push(
        `${lang}: ${base} is missing the "other" plural form`
      );
    }
  }
}

if (missing.length === 0 && placeholderIssues.length === 0) {
  console.log('All locales are in sync.');
  globalThis.process.exit(0);
}

if (missing.length > 0) {
  console.error('Missing or extra keys:');
  missing.forEach((entry) => console.error(`  - ${entry}`));
}

if (placeholderIssues.length > 0) {
  console.error('Placeholder or plural mismatches:');
  placeholderIssues.forEach((entry) => console.error(`  - ${entry}`));
}

globalThis.process.exit(1);
