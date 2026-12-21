(() => {
  const root = new URL('.', document.currentScript.src);
  const current = document.documentElement.lang;
  const page = document.currentScript.dataset.page;
  const key = 'yamp.language';
  const supported = ['en','uk','ru'];
  const preferred = () => (navigator.languages || [navigator.language])
    .map(l => l.toLowerCase().split('-')[0]).find(l => supported.includes(l)) || 'en';
  function switchTo(lang, manual) {
    if (lang === current) return;
    const file = location.protocol === 'file:' ? 'index.html' : '';
    const url = new URL((lang === 'en' ? '' : lang + '/') + page + file, root);
    if (manual && lang === 'en') url.search = '?lang=en';
    url.hash = location.hash;
    location.replace(url);
  }
  if (current === 'en' && new URLSearchParams(location.search).get('lang') !== 'en') {
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    switchTo(supported.includes(saved) ? saved : preferred(), false);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const select = document.querySelector('#language');
    select.value = current;
    select.onchange = () => {
      try { localStorage.setItem(key, select.value); } catch {}
      switchTo(select.value, true);
    };
  });
})();
