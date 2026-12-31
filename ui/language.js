// Classic scripts allow translations to work even when opening index.html directly.
const locales = Object.create(null);
let language = 'en';
const languageKey = 'shattercrown-language';

function setLanguage(code, remember = false) {
  language = locales[code] ? code : 'en';
  if (remember) {
    try { localStorage.setItem(languageKey,language); } catch {}
  }
}

function tr(key, values = {}) {
  const template = locales[language]?.[key] ?? locales.en[key] ?? '['+key+']';
  return template.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
}

function counted(key, count) {
  const form = new Intl.PluralRules(language).select(count);
  const variant = key+'.'+form;
  return tr(locales[language][variant] ? variant : key+'.other',{count});
}

// Catalogs contain plain text. Escape once at the boundary with HTML.
function escapeText(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
}
const htmlText = (key,values) => escapeText(tr(key,values));
