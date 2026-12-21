function initGuide() {
const labels = siteLabels[document.documentElement.lang];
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

}
