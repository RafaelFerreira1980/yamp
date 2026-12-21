(() => {
const labels = {"ru": ["\u042f\u0437\u044b\u043a", "\u0420\u0430\u0437\u0434\u0435\u043b\u044b \u0441\u043f\u0440\u0430\u0432\u043e\u0447\u043d\u0438\u043a\u0430", "\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u0432\u0441\u0451", "\u0420\u0430\u0441\u043a\u0440\u044b\u0442\u044c \u0432\u0441\u0451", "\u041d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0422\u0435\u043c\u044b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u044b", "\u0417\u0430\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e", "\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e", "\u0421\u0441\u044b\u043b\u043a\u0430 \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0430", "\u0421\u043a\u043e\u043f\u0438\u0440\u0443\u0439 \u0430\u0434\u0440\u0435\u0441 \u0438\u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0439 \u0441\u0442\u0440\u043e\u043a\u0438", "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0441\u0441\u044b\u043b\u043a\u0443"], "uk": ["\u041c\u043e\u0432\u0430", "\u0420\u043e\u0437\u0434\u0456\u043b\u0438 \u0434\u043e\u0432\u0456\u0434\u043d\u0438\u043a\u0430", "\u0417\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435", "\u0420\u043e\u0437\u0433\u043e\u0440\u043d\u0443\u0442\u0438 \u0432\u0441\u0435", "\u0417\u043d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0422\u0435\u043c \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e", "\u0417\u0430\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e", "\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u043c\u0435\u043d\u044e", "\u041f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f \u0441\u043a\u043e\u043f\u0456\u0439\u043e\u0432\u0430\u043d\u043e", "\u0421\u043a\u043e\u043f\u0456\u044e\u0439 \u0430\u0434\u0440\u0435\u0441\u0443 \u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0433\u043e \u0440\u044f\u0434\u043a\u0430", "\u041a\u043e\u043f\u0456\u044e\u0432\u0430\u0442\u0438 \u043f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f"], "en": ["Language", "Guide chapters", "Collapse all", "Expand all", "Found", "No matching topics", "Close menu", "Open menu", "Link copied", "Copy the URL from your address bar", "Copy site link"]}[document.documentElement.lang];
const choices = [...document.querySelectorAll('.switch button')];
const panels = [...document.querySelectorAll('.display a')];
const viewer = document.querySelector('dialog');
const image = viewer.querySelector('img');
const tools = viewer.querySelectorAll('.tools button');
const zoom = viewer.querySelector('.scroll button');
let current = 0;

function magnify(enabled) {
  zoom.setAttribute('aria-pressed', String(enabled));
  if (!enabled) zoom.parentElement.scrollTo(0, 0);
}

function select(index) {
  current = (index + choices.length) % choices.length;
  choices.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === current));
    panels[i].hidden = i !== current;
  });
  const preview = panels[current].querySelector('img');
  viewer.querySelector('strong').textContent = choices[current].textContent;
  image.src = preview.src;
  image.alt = preview.alt;
  magnify(false);
}

choices.forEach((button, i) => button.addEventListener('click', () => select(i)));
function openViewer() {
  select(current);
  viewer.showModal();
}
panels.forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
  event.preventDefault();
  openViewer();
}));
document.querySelector('.enlarge').addEventListener('click', openViewer);
tools[0].onclick = () => select(current - 1);
tools[1].onclick = () => select(current + 1);
tools[2].onclick = () => viewer.close();
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
function navigate(event) {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || zoom.getAttribute('aria-pressed') === 'true') return;
  event.preventDefault();
  select(current + (event.key === 'ArrowRight' ? 1 : -1));
  if (!viewer.open) choices[current].focus();
}
document.querySelector('.switch').addEventListener('keydown', navigate);
viewer.addEventListener('keydown', navigate);
viewer.addEventListener('close', () => magnify(false));
zoom.onclick = event => {
  const bounds = image.getBoundingClientRect();
  const x = event.detail ? (event.clientX - bounds.x) / bounds.width : 0.5;
  const y = event.detail ? (event.clientY - bounds.y) / bounds.height : 0.5;
  const enlarge = zoom.getAttribute('aria-pressed') !== 'true';
  magnify(enlarge);
  if (enlarge) {
    const area = zoom.parentElement;
    area.scrollTo(x * image.width - area.clientWidth / 2, y * image.height - area.clientHeight / 2);
  }
};

const hamburger=document.querySelector('.hamburger');
const navigation=document.querySelector('#mainNav');
const small=matchMedia('(max-width:1120px)');
function setNav(open){
  hamburger.hidden=!small.matches;
  hamburger.setAttribute('aria-expanded',String(open));
  hamburger.setAttribute('aria-label',open?labels[6]:labels[7]);
}
setNav(false);
small.addEventListener('change',()=>setNav(false));
hamburger.onclick=()=>setNav(hamburger.getAttribute('aria-expanded')!=='true');
navigation.onclick=()=>setNav(false);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&hamburger.getAttribute('aria-expanded')==='true'){
    setNav(false);
    hamburger.focus();
  }
});
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  if(!navigation.contains(e.target)&&!hamburger.contains(e.target))setNav(false);
});
const copyLink=document.querySelector('#copyLink');
copyLink.hidden=!navigator.clipboard;
let resetCopy;
copyLink.onclick=async()=>{
  try{
    await navigator.clipboard.writeText('https://rafaelferreira1980.github.io/yamp/' + ({uk:'uk/', ru:'ru/'}[document.documentElement.lang] || ''));
    copyLink.textContent=labels[8];
  }catch{copyLink.textContent=labels[9]}
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>{copyLink.textContent=labels[10]},3000);
};

})();
