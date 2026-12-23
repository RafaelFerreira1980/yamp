function initGuide(signal){
  const root=document.querySelector('#features')||document.querySelector('#preview');
  if(root.id==='preview'){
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
    root.querySelector('.scene').hidden=false;
    return;
  }
  const labels=siteLabels[document.documentElement.lang];
  const search=root.querySelector('input[type=search]');
  const expand=root.querySelector('.finder button');
  const topics=[...root.querySelectorAll('details')];
  const chapters=[...root.querySelectorAll('.chapters section')];
  const links=[...root.querySelectorAll('aside a')];
  const key='yamp.openTopics';
  let saved=new Set();
  try{saved=new Set(JSON.parse(sessionStorage.getItem(key)||'[]'))}catch{}
  const words=()=>search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const index=topics.map(t=>(t.parentNode.querySelector('h3').textContent+' '+[...t.querySelectorAll('summary,p')].map(p=>p.textContent).join(' ')).toLocaleLowerCase());
  function sync(){
    const shown=topics.filter(t=>!t.hidden);
    const open=shown.every(t=>t.open);
    expand.hidden=!shown.length;
    expand.setAttribute('aria-expanded',String(open));
    expand.textContent=open?labels[2]:labels[3];
    if(!words().length){
      saved=new Set(shown.filter(t=>t.open).map(t=>t.id));
      try{sessionStorage.setItem(key,JSON.stringify([...saved]))}catch{}
    }
  }
  function find(){
    const query=words();
    let count=0;
    topics.forEach((t,i)=>{
      t.hidden=!query.every(w=>index[i].includes(w));
      t.open=query.length?!t.hidden:saved.has(t.id);
      if(!t.hidden)count++;
    });
    chapters.forEach((c,i)=>links[i].hidden=c.hidden=!c.querySelector('details:not([hidden])'));
    root.querySelector('.manual').hidden=!count;
    root.querySelector('.matches').textContent=!query.length?'':count?labels[4]+' '+count:labels[5];
    sync();
    schedule();
  }
  let frame=0;
  function highlight(){
    frame=0;
    let active=-1;
    const line=document.querySelector('header').offsetHeight+innerHeight*.22;
    const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    chapters.forEach((c,i)=>{
      if(!c.hidden&&(active<0||c.getBoundingClientRect().top<=line||bottom))active=i;
    });
    links.forEach((a,i)=>{
      if(i===active){
        if(a.ariaCurrent!=='location')a.setAttribute('aria-current','location');
        const aside=a.parentElement;
        if(getComputedStyle(aside).position==='sticky'){
          const r=a.getBoundingClientRect(),box=aside.getBoundingClientRect();
          if(r.bottom>box.bottom)aside.scrollTop+=r.bottom-box.bottom;
          if(r.top<box.top)aside.scrollTop-=box.top-r.top;
        }
      }else a.removeAttribute('aria-current');
    });
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(highlight)}
  window.addEventListener('scroll',schedule,{passive:true,signal});
  const observer=new ResizeObserver(schedule);
  chapters.forEach(c=>observer.observe(c));
  signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame)},{once:true});
  expand.onclick=()=>{
    const open=expand.ariaExpanded!=='true';
    topics.forEach(t=>{if(!t.hidden)t.open=open});
    sync();
  };
  search.oninput=find;
  for(const topic of topics){
    topic.ontoggle=sync;
    const copy=topic.querySelector('.copyTopic');
    const label=copy.querySelector('span'),original=label.textContent;
    let timer;
    copy.onclick=async()=>{
      const url=new URL(location.href);
      url.hash=topic.id;
      url.search=document.documentElement.lang==='en'?'?lang=en':'';
      try{await navigator.clipboard.writeText(url.href)}
      catch{window.prompt(original,url.href);return}
      label.textContent=copy.dataset.done;
      clearTimeout(timer);
      timer=setTimeout(()=>label.textContent=original,1800);
    };
  }
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!root.contains(target))return;
    if(target.matches('details')){
      if(search.value){search.value='';find()}
      target.open=true;
      sync();
    }
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  root.querySelector('.finder').hidden=false;
  find();
  reveal();
  window.addEventListener('hashchange',reveal,{signal});
}
