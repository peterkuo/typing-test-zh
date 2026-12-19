import {readFileSync, writeFileSync} from 'node:fs';

// Keep the page self-contained. Regenerate only when labels or the base manifest change.
const source = readFileSync('index.html', 'utf8');
const names = JSON.parse(source.match(/const homeNames = (\{[^;]*\});/)[1]);
const base = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
const languages = 'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ');
for (const lang of languages) {
  const name = names[lang];
  if (!name?.trim()) throw Error('Missing install name for ' + lang);
  const path = lang === 'en' ? 'manifest.webmanifest' : 'manifest-' + lang + '.webmanifest';
  const data = {...base, name, short_name:name, lang, dir:lang === 'ar' ? 'rtl' : 'ltr'};
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
}
