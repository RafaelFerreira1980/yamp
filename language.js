(() => {
  const root = new URL('.', document.currentScript.src);
  const current = document.documentElement.lang;
  const page = document.currentScript.dataset.page;
  const key = 'yamp.language';
  const supported = ['en','uk','ru','it','es','de','fr','ja','zh'];
  const preferred = () => (navigator.languages || [navigator.language])
    .map(l => l.toLowerCase().split('-')[0]).find(l => supported.includes(l)) || 'en';
  // Match equivalent blocks by structure, including collapsed and filtered topics.
  const blocks = () => [...document.querySelectorAll([
    '.hero', '#screens', '#guide-title', '.intro', '.scene', '.finder',
    '.manual aside', '.chapters h3', 'details summary', 'details p', '.back',
    '#install h2', '#install p', '.share', 'article h1', 'article h2', 'article p', 'footer'
  ].join(','))];
  const topics = () => [...document.querySelectorAll('.chapters details')];
  const readingLine = () => document.querySelector('header').getBoundingClientRect().bottom + 12;

  function capturePosition() {
    const line = readingLine();
    let distance = Infinity;
    const state = new URLSearchParams();
    state.set('ratio', scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    state.set('open', topics().map(topic => topic.open ? '1' : '0').join(''));
    state.set('slide', [...document.querySelectorAll('.switch button')].findIndex(b => b.ariaPressed === 'true'));
    if (scrollY <= 1) state.set('edge', 'top');
    else if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) state.set('edge', 'bottom');
    else blocks().forEach((block, index) => {
      if (getComputedStyle(block).position === 'sticky') return;
      const {top, bottom, height} = block.getBoundingClientRect();
      if (!height || bottom <= line || top >= innerHeight) return;
      const gap = Math.max(0, top - line);
      if (gap >= distance) return;
      distance = gap;
      state.set('block', index);
      state.set('gap', Math.round(gap));
      state.set('progress', Math.max(0, (line - top) / height).toFixed(4));
    });
    return state;
  }

  function restorePosition(state) {
    const open = state.get('open') || '';
    topics().forEach((topic, i) => { topic.open = open[i] === '1'; });
    const slide = Number(state.get('slide'));
    if (slide > 0) document.querySelectorAll('.switch button')[slide]?.click();
    const edge = state.get('edge');
    if (edge) {
      window.scrollTo(0, edge === 'bottom' ? document.documentElement.scrollHeight : 0);
      return;
    }
    const block = blocks()[Number(state.get('block'))];
    if (!state.has('block') || !block?.getClientRects().length) {
      window.scrollTo(0, (Number(state.get('ratio')) || 0) * (document.documentElement.scrollHeight - innerHeight));
      return;
    }
    const {top, height} = block.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, Number(state.get('progress')) || 0));
    const gap = Math.min(innerHeight, Math.max(0, Number(state.get('gap')) || 0));
    window.scrollBy(0, top + height * progress - readingLine() - gap);
  }

  // A one-use fragment works even with storage disabled. Remove it before
  // the browser can jump to an older chapter link during navigation.
  const returning = location.hash.startsWith('#reading=');
  const position = returning ? new URLSearchParams(location.hash.slice(9)) : null;
  if (returning) history.replaceState(history.state, '', location.href.split('#')[0]);

  function destination(lang) {
    const file = location.protocol === 'file:' ? 'index.html' : '';
    return new URL((lang === 'en' ? '' : lang + '/') + page + file, root);
  }

  function bindNavigation(signal) {
    const labels=siteLabels[document.documentElement.lang];
    const hamburger=document.querySelector('.hamburger');
    const navigation=document.querySelector('#mainNav');
    const small=matchMedia('(max-width:1120px)');
    function setNav(open){
      hamburger.hidden=!small.matches;
      hamburger.setAttribute('aria-expanded',String(open));
      hamburger.setAttribute('aria-label',open?labels[6]:labels[7]);
    }
    setNav(false);
    small.addEventListener('change',()=>setNav(false),{signal});
    hamburger.onclick=()=>setNav(hamburger.getAttribute('aria-expanded')!=='true');
    navigation.onclick=()=>setNav(false);
    if(!page){
      const links=[navigation.querySelector('a[href="#screens"]'),navigation.querySelector('a[href$="guide/"]'),document.querySelector('header .get')];
      const sections=['screens','preview','install'].map(id=>document.getElementById(id));
      const bar=navigation.closest('header');
      let frame=0,active=-1;
      function mark(){
        frame=0;
        const line=bar.getBoundingClientRect().bottom+innerHeight*.22;
        const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
        let next=-1;
        if(scrollY>1)sections.forEach((section,i)=>{
          if(section&&(bottom||section.getBoundingClientRect().top<=line))next=i;
        });
        if(next===active)return;
        links[active]?.removeAttribute('aria-current');
        links[next]?.setAttribute('aria-current','location');
        active=next;
      }
      const schedule=()=>{if(!frame)frame=requestAnimationFrame(mark)};
      for(const event of ['scroll','resize','pageshow','hashchange'])
        window.addEventListener(event,schedule,{passive:true,signal});
      const observer=new ResizeObserver(schedule);
      for(const section of document.querySelectorAll('main > section,header'))observer.observe(section);
      signal.addEventListener('abort',()=>{
        observer.disconnect();
        cancelAnimationFrame(frame);
      },{once:true});
      mark();
    }
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&hamburger.getAttribute('aria-expanded')==='true'){
        setNav(false);
        hamburger.focus();
      }
    },{signal});
    for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
      if(!navigation.contains(e.target)&&!hamburger.contains(e.target))setNav(false);
    },{signal});
  }
  function bindReading(signal){
    const button=document.querySelector('.up');
    const header=document.querySelector('header');
    let frame=0;
    function update(){
      frame=0;
      const max=document.documentElement.scrollHeight-innerHeight;
      header.style.setProperty('--read',max>0?Math.min(1,Math.max(0,scrollY/max)):0);
      button.hidden=scrollY<innerHeight*1.25;
    }
    button.onclick=()=>{
      const motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({top:0,behavior:motion?'instant':'smooth'});
      header.querySelector('.brand').focus({preventScroll:true});
    };
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    window.addEventListener('scroll',schedule,{signal,passive:true});
    window.addEventListener('resize',schedule,{signal});
    const watcher=new ResizeObserver(schedule);
    watcher.observe(document.body);
    signal.addEventListener('abort',()=>{watcher.disconnect();cancelAnimationFrame(frame)},{once:true});
    update();
  }
  let listeners;
  function bindPage() {
    listeners?.abort();
    listeners = new AbortController();
    bindNavigation(listeners.signal);
    if (!page) {
      initGallery(listeners.signal);
    }
    if(!page||page==='guide/')initGuide(listeners.signal);
    bindReading(listeners.signal);
    const select = document.querySelector('#language');
    select.value = document.documentElement.lang;
    select.onchange = () => changeLanguage(select);
  }

  async function changeLanguage(select) {
    const lang = select.value;
    if (lang === document.documentElement.lang || !supported.includes(lang)) return;
    const url = destination(lang);
    if (lang === 'en') url.search = '?lang=en';
    if(page==='landing'){
      try{localStorage.setItem(key,lang)}catch{}
      location.assign(new URL(lang==='en'?'./?lang=en':lang+'/',root));
      return;
    }
    select.disabled = true;
    try { localStorage.setItem(key, lang); } catch {}
    // Keep the current document and scroll container alive while loading.
    // Only accept the matching static page from this site.
    let next;
    if (location.protocol !== 'file:') {
      try {
        const response = await fetch(url, {cache:'no-cache', redirect:'error', signal:AbortSignal.timeout(10000)});
        if (response.ok) {
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
          if (doc.documentElement.lang === lang && doc.querySelector('script[data-page]')?.dataset.page === page &&
              doc.querySelector('#language') && doc.querySelector(!page ? '#preview' : page==='guide/' ? '#features' : 'article')) next = doc;
        }
      } catch { /* Fall back to normal navigation below. */ }
    }
    const state = capturePosition();
    if (!next) {
      if (location.hash) state.set('link', location.hash);
      url.hash = 'reading=' + state;
      location.replace(url);
      return;
    }
    url.hash = location.hash;
    history.replaceState(history.state, '', url);
    document.documentElement.lang = lang;
    document.title = next.title;
    for (const selector of ['meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]']) {
      const meta = next.querySelector(selector);
      if (meta) document.querySelector(selector)?.replaceWith(meta);
    }
    document.body.replaceWith(next.body);
    bindPage();
    restorePosition(state);
    document.querySelector('#language').focus({preventScroll:true});
  }

  if (page !== 'landing' && !returning && current === 'en' && new URLSearchParams(location.search).get('lang') !== 'en') {
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    const lang = supported.includes(saved) ? saved : preferred();
    if (lang !== current) {
      const url = destination(lang);
      url.hash = location.hash;
      location.replace(url);
      return;
    }
  }
  if(!page && /^#(features|start|library|playback|bookmarks|personal|playlists|trash|sync|faq|how-[a-z-]+)$/.test(location.hash)){
    const target=new URL('guide/'+(location.protocol==='file:'?'index.html':''),location.href);
    target.search=location.search;
    target.hash=location.hash;
    location.replace(target);
    return;
  }
  document.addEventListener('DOMContentLoaded', () => {
    bindPage();
    if (position) {
      restorePosition(position);
      const link = position.get('link');
      if (link?.startsWith('#')) window.addEventListener('pageshow', () => {
        history.replaceState(history.state, '', link);
      }, {once: true});
    }
  });
})();

const siteLabels = {
  "ru": [
    "\u042f\u0437\u044b\u043a",
    "\u0420\u0430\u0437\u0434\u0435\u043b\u044b \u0441\u043f\u0440\u0430\u0432\u043e\u0447\u043d\u0438\u043a\u0430",
    "\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u0432\u0441\u0451",
    "\u0420\u0430\u0441\u043a\u0440\u044b\u0442\u044c \u0432\u0441\u0451",
    "\u041d\u0430\u0439\u0434\u0435\u043d\u043e",
    "\u0422\u0435\u043c\u044b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u044b",
    "\u0417\u0430\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e",
    "\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e",
    "\u0421\u0441\u044b\u043b\u043a\u0430 \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0430",
    "\u0421\u043a\u043e\u043f\u0438\u0440\u0443\u0439 \u0430\u0434\u0440\u0435\u0441 \u0438\u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0439 \u0441\u0442\u0440\u043e\u043a\u0438",
    "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0441\u0441\u044b\u043b\u043a\u0443"
  ],
  "uk": [
    "\u041c\u043e\u0432\u0430",
    "\u0420\u043e\u0437\u0434\u0456\u043b\u0438 \u0434\u043e\u0432\u0456\u0434\u043d\u0438\u043a\u0430",
    "\u0417\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435",
    "\u0420\u043e\u0437\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435",
    "\u0417\u043d\u0430\u0439\u0434\u0435\u043d\u043e",
    "\u0422\u0435\u043c \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e",
    "\u0417\u0430\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e",
    "\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e",
    "\u041f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f \u0441\u043a\u043e\u043f\u0456\u0439\u043e\u0432\u0430\u043d\u043e",
    "\u0421\u043a\u043e\u043f\u0456\u044e\u0439 \u0430\u0434\u0440\u0435\u0441\u0443 \u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0433\u043e \u0440\u044f\u0434\u043a\u0430",
    "\u041a\u043e\u043f\u0456\u044e\u0432\u0430\u0442\u0438 \u043f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f"
  ],
  "en": [
    "Language",
    "Guide chapters",
    "Collapse all",
    "Expand all",
    "Found",
    "No matching topics",
    "Close menu",
    "Open menu",
    "Link copied",
    "Copy the URL from your address bar",
    "Copy site link"
  ],
  "it": [
    "Lingua",
    "I capitoli di orientamento",
    "Comprimi tutto",
    "Espandi tutto",
    "Argomenti",
    "Nessun argomento trovato.",
    "Chiudi menu",
    "Apri menu",
    "Link copiato",
    "Copia l\u2019URL dalla barra degli indirizzi",
    "Copia link al sito"
  ],
  "es": [
    "Idioma",
    "Cap\u00edtulos de la gu\u00eda",
    "Contraer todo",
    "Expandir todo",
    "Temas",
    "No se encontraron temas.",
    "Cerrar men\u00fa",
    "Abrir men\u00fa",
    "Enlace copiado",
    "Copia la URL de la barra de direcciones",
    "Copiar enlace al sitio"
  ],
  "de": [
    "Sprache",
    "F\u00fchrungskapitel",
    "Alle einklappen",
    "Alle ausklappen",
    "Themen",
    "Keine passenden Themen.",
    "Men\u00fc schlie\u00dfen",
    "Men\u00fc \u00f6ffnen",
    "Link kopiert",
    "URL aus der Adressleiste kopieren",
    "Website-Link kopieren"
  ],
  "fr": [
    "Langue",
    "Chapitres guides",
    "Tout replier",
    "Tout d\u00e9plier",
    "Rubriques",
    "Aucun sujet trouv\u00e9.",
    "Fermer le menu",
    "Ouvrir le menu",
    "Lien copi\u00e9",
    "Copiez l\u2019URL dans la barre d\u2019adresse",
    "Copier le lien du site"
  ],
  "ja": [
    "\u8a00\u8a9e",
    "\u30ac\u30a4\u30c9\u306e\u7ae0",
    "\u3059\u3079\u3066\u9589\u3058\u308b",
    "\u3059\u3079\u3066\u958b\u304f",
    "\u9805\u76ee\u6570",
    "\u8a72\u5f53\u3059\u308b\u9805\u76ee\u306f\u3042\u308a\u307e\u305b\u3093\u3002",
    "\u30e1\u30cb\u30e5\u30fc\u3092\u9589\u3058\u308b",
    "\u30e1\u30cb\u30e5\u30fc\u3092\u958b\u304f",
    "\u30ea\u30f3\u30af\u3092\u30b3\u30d4\u30fc\u3057\u307e\u3057\u305f",
    "\u30a2\u30c9\u30ec\u30b9\u30d0\u30fc\u304b\u3089 URL \u3092\u30b3\u30d4\u30fc\u3057\u3066\u304f\u3060\u3055\u3044",
    "\u30b5\u30a4\u30c8\u306e\u30ea\u30f3\u30af\u3092\u30b3\u30d4\u30fc"
  ],
  "zh": [
    "\u8bed\u8a00",
    "\u6307\u5357\u7ae0\u8282",
    "\u5168\u90e8\u6536\u8d77",
    "\u5168\u90e8\u5c55\u5f00",
    "\u4e3b\u9898\u6570",
    "\u672a\u627e\u5230\u76f8\u5173\u4e3b\u9898\u3002",
    "\u5173\u95ed\u83dc\u5355",
    "\u6253\u5f00\u83dc\u5355",
    "\u94fe\u63a5\u5df2\u590d\u5236",
    "\u8bf7\u4ece\u5730\u5740\u680f\u590d\u5236\u7f51\u5740",
    "\u590d\u5236\u7f51\u7ad9\u94fe\u63a5"
  ]
};
