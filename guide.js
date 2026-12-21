(() => {
const labels = {"ru": ["\u042f\u0437\u044b\u043a", "\u0420\u0430\u0437\u0434\u0435\u043b\u044b \u0441\u043f\u0440\u0430\u0432\u043e\u0447\u043d\u0438\u043a\u0430", "\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u0432\u0441\u0451", "\u0420\u0430\u0441\u043a\u0440\u044b\u0442\u044c \u0432\u0441\u0451", "\u041d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0422\u0435\u043c\u044b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u044b", "\u0417\u0430\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e", "\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e", "\u0421\u0441\u044b\u043b\u043a\u0430 \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0430", "\u0421\u043a\u043e\u043f\u0438\u0440\u0443\u0439 \u0430\u0434\u0440\u0435\u0441 \u0438\u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0439 \u0441\u0442\u0440\u043e\u043a\u0438", "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0441\u0441\u044b\u043b\u043a\u0443"], "uk": ["\u041c\u043e\u0432\u0430", "\u0420\u043e\u0437\u0434\u0456\u043b\u0438 \u0434\u043e\u0432\u0456\u0434\u043d\u0438\u043a\u0430", "\u0417\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435", "\u0420\u043e\u0437\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435", "\u0417\u043d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0422\u0435\u043c \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0417\u0430\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e", "\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e", "\u041f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f \u0441\u043a\u043e\u043f\u0456\u0439\u043e\u0432\u0430\u043d\u043e", "\u0421\u043a\u043e\u043f\u0456\u044e\u0439 \u0430\u0434\u0440\u0435\u0441\u0443 \u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0433\u043e \u0440\u044f\u0434\u043a\u0430", "\u041a\u043e\u043f\u0456\u044e\u0432\u0430\u0442\u0438 \u043f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f"], "en": ["Language", "Guide chapters", "Collapse all", "Expand all", "Found", "No matching topics", "Close menu", "Open menu", "Link copied", "Copy the URL from your address bar", "Copy site link"]}[document.documentElement.lang];
(() => {
  const root = document.querySelector('#features');
  const marker = root.querySelector('#marker');
  const time = root.querySelector('output');
  function preview() {
    const seconds = marker.valueAsNumber;
    const value = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    time.value = value;
    marker.setAttribute('aria-valuetext', value);
  }
  marker.oninput = preview;
  root.querySelector('.sample button').onclick = () => { marker.value = 135; preview(); };
  preview();
  const search = root.querySelector('input[type=search]');
  const expand = root.querySelector('.finder button');
  const topics = [...root.querySelectorAll('details')];
  const chapters = [...root.querySelectorAll('.chapters section')];
  const links = [...root.querySelectorAll('aside a')];
  function syncButton() {
    const shown = topics.filter(d => !d.hidden);
    const open = shown.every(d => d.open);
    expand.hidden = !shown.length;
    expand.setAttribute('aria-expanded', String(open));
    expand.textContent = open ? labels[2] : labels[3];
  }
  function find() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const topic of topics) {
      const text = (topic.parentElement.querySelector('h3').textContent + ' ' + [...topic.children].map(el => el.textContent).join(' ')).toLowerCase();
      topic.hidden = !words.every(word => text.includes(word));
      topic.open = !!words[0] && !topic.hidden;
      if (!topic.hidden) count++;
    }
    chapters.forEach((chapter, i) => {
      links[i].hidden = chapter.hidden = !chapter.querySelector('details:not([hidden])');
    });
    root.querySelector('.manual').hidden = !count;
    root.querySelector('.matches').textContent = !words[0] ? '' : count ? labels[4] + ' ' + count : labels[5];
    syncButton();
  }
  expand.onclick = () => {
    const open = expand.getAttribute('aria-expanded') !== 'true';
    topics.forEach(d => { if (!d.hidden) d.open = open; });
    syncButton();
  };
  search.oninput = find;
  topics.forEach(d => d.addEventListener('toggle', syncButton));
  for (const item of root.querySelectorAll('.finder,.scene')) item.hidden = false;
  find();
})();

})();
