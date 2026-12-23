function initGallery(signal) {
const labels = siteLabels[document.documentElement.lang];
const choices = [...document.querySelectorAll('.switch button')];
const panels = [...document.querySelectorAll('.display a')];
const viewer = document.querySelector('dialog');
const image = viewer.querySelector('img');
const tools = viewer.querySelectorAll('.tools button');
const zoom = viewer.querySelector('.scroll button');
let current = 0;
const layer=document.querySelector('.pins');
const pins=[...layer.querySelectorAll('.pin')];
const tip=layer.querySelector('.pinText');
let pinned=null;
function closeTip(){
  pinned=null;
  tip.hidden=true;
  pins.forEach(pin=>pin.setAttribute('aria-expanded','false'));
}
function showTip(pin){
  tip.hidden=false;
  tip.textContent=pin.getAttribute('aria-label');
  pins.forEach(p=>p.setAttribute('aria-expanded',String(p===pin)));
  const half=tip.offsetWidth/2+5;
  tip.style.left=Math.max(half,Math.min(layer.clientWidth-half,pin.offsetLeft))+'px';
  tip.classList.toggle('below',pin.offsetTop<tip.offsetHeight+24);
  tip.style.top=pin.style.top;
}
for(const pin of pins){
  pin.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)showTip(pin)};
  pin.onpointerleave=()=>{if(!pinned)closeTip()};
  pin.onfocus=()=>{if(pin.matches(':focus-visible'))showTip(pin)};
  pin.onblur=closeTip;
  pin.onclick=()=>{if(pinned===pin)closeTip();else{pinned=pin;showTip(pin)}};
}
window.addEventListener('resize',closeTip,{signal});
document.addEventListener('pointerdown',e=>{if(!layer.contains(e.target))closeTip()},{signal});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTip()},{signal});
pins.forEach(pin=>pin.hidden=Number(pin.dataset.slide)!==0);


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
  closeTip();
  pins.forEach(pin=>pin.hidden=Number(pin.dataset.slide)!==current);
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
