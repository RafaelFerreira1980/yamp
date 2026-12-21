function initGallery(signal) {
const labels = siteLabels[document.documentElement.lang];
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
small.addEventListener('change',()=>setNav(false),{signal});
hamburger.onclick=()=>setNav(hamburger.getAttribute('aria-expanded')!=='true');
navigation.onclick=()=>setNav(false);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&hamburger.getAttribute('aria-expanded')==='true'){
    setNav(false);
    hamburger.focus();
  }
},{signal});
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  if(!navigation.contains(e.target)&&!hamburger.contains(e.target))setNav(false);
},{signal});
const copyLink=document.querySelector('#copyLink');
copyLink.hidden=!navigator.clipboard;
let resetCopy;
copyLink.onclick=async()=>{
  try{
    await navigator.clipboard.writeText('https://rafaelferreira1980.github.io/yamp/' + (document.documentElement.lang === 'en' ? '' : document.documentElement.lang + '/'));
    copyLink.textContent=labels[8];
  }catch{copyLink.textContent=labels[9]}
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>{copyLink.textContent=labels[10]},3000);
};

}
