(() => {
  'use strict';
  const flow = document.getElementById('flow-demo');
  const zoom = document.getElementById('fl-zoom');
  const diagram = flow?.querySelector('.bx-fluid');
  if (flow && zoom && diagram) {
    const regions = ['10 44 335 278','277 47 396 280','560 48 336 281','784 47 336 282'];
    function focusStage(){
      const magnified = zoom.getAttribute('aria-pressed') === 'true';
      const region = regions[Number(flow.dataset.step)];
      diagram.setAttribute('viewBox',magnified && region ? region : '0 0 1120 378');
      flow.classList.toggle('fl-magnified',magnified);
      zoom.innerHTML = magnified ? '完整晶片<span lang="en">Full view</span>' : '局部放大<span lang="en">Zoom in</span>';
    }
    zoom.addEventListener('click',()=>{
      zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'));
      focusStage();
    });
    new MutationObserver(focusStage).observe(flow,{attributes:true,attributeFilter:['data-step']});
    zoom.hidden=false;
  }

  const root = document.querySelector('.mx-demo');
  const art = window.BXArrayArt;
  if (!root || !art) return;
  const q = s=>root.querySelector(s);
  const frame = q('#mx-optics');
  frame.innerHTML = art.scene;
  const nodes = [...frame.querySelectorAll('[data-illum]')];
  const wave = frame.querySelector('[data-wave]');
  const clock=q('#mx-clock'), range=q('#mx-time'), play=q('#mx-play'), reset=q('#mx-reset');
  const steps=[...root.querySelectorAll('[data-mx-step]')];
  const descriptions=[...root.querySelectorAll('#mx-text > div')];
  const map=q('#mx-map');
  const lights=[];
  for(let r=-2;r<=2;r++) for(let c=-2;c<=2;c++) {
    const light=document.createElement('span');
    light.className='mx-mark-'+((c+2*r+9)%3);
    map.appendChild(light);
    lights.push({el:light,a:Math.abs(c)+Math.abs(r)===2,b:Math.abs(c)===Math.abs(r)});
  }
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const blocked=()=>preference.matches || document.body.classList.contains('motion-paused');
  let time=0,active=-1,prevTick=null,request=0;
  let running=!blocked(), onScreen=!('IntersectionObserver' in window);
  let oldMap='', lastClock=-1;
  function show() {
    const i=Math.min(3,Math.floor(time/5));
    const v=art.values(i,time-5*i,preference.matches && time%5===0 && time!==20);
    nodes.forEach(el=>{
      const opacity=v[el.dataset.illum].toFixed(3);
      if(el.getAttribute('opacity')!==opacity) el.setAttribute('opacity',opacity);
    });
    wave.setAttribute('transform',`translate(0 ${v.dy.toFixed(2)})`);
    const pattern=v.pins>.45?'pins':v.led1>.25?'b':v.led0>.25?'a':'off';
    if(oldMap!==pattern){
      oldMap=pattern;
      for (const p of lights){
        p.el.classList.toggle('lit',!!p[pattern]);
        p.el.classList.toggle('pin',pattern==='pins');
      }
    }
    if(i!==active){
      active=i;
      steps.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
      descriptions.forEach((el,j)=>el.hidden=j!==i);
    }
    if(Math.floor(time)!==lastClock) {
      lastClock=Math.floor(time);
      clock.textContent='0:'+String(lastClock).padStart(2,'0');
    }
    range.value=String(Math.floor(time*10)/10);
    range.style.setProperty('--mx-pct',time*5+'%');
  }
  function buttons(){
    play.innerHTML=running?'Ⅱ 暫停<span lang="en">Pause</span>':time>=20?'↻ 再看一次<span lang="en">Play again</span>':'▶ 播放<span lang="en">Play</span>';
    reset.innerHTML=preference.matches?'回到開頭<span lang="en">Start</span>':'↺ 重播<span lang="en">Replay</span>';
    play.hidden=preference.matches;
    reset.hidden=time>=20 && !preference.matches;
    q('#mx-text').setAttribute('aria-live',running?'off':'polite');
  }
  function tick(now){
    request=0;
    if(!running||!onScreen||document.hidden)return;
    if(prevTick===null)prevTick=now;
    if(now-prevTick>=1000/30) {
      time=Math.min(20,time+(now-prevTick)/1000);
      prevTick=now;
      show();
    }
    if(time>=20){running=false;buttons();return;}
    request=requestAnimationFrame(tick);
  }
  function schedule(){
    if(request)cancelAnimationFrame(request);
    request=0;prevTick=null;
    if(running && onScreen && !document.hidden)request=requestAnimationFrame(tick);
  }
  function move(t,run){
    time=Math.min(20,Math.max(0,t));
    running=run && !preference.matches;
    buttons();show();schedule();
  }
  play.addEventListener('click',()=>move(time===20?0:time,!running));
  reset.addEventListener('click',()=>move(0,true));
  range.addEventListener('input',()=>move(Number(range.value),false));
  steps.forEach((button,index)=>button.addEventListener('click',()=>move(5*index+3.6,false)));
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',()=>move(time,false));
  preference.addEventListener('change',()=>move(preference.matches?Math.min(18.6,active*5+3.6):time,false));
  new MutationObserver(()=>{
    if(document.body.classList.contains('motion-paused') && running)move(time,false);
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      onScreen=entry.isIntersecting && entry.intersectionRatio>=.22;
      schedule();
    },{threshold:[0,.22]});
    observer.observe(q('.mx-stage'));
  }
  if(blocked())time=3.6;
  buttons();show();
  root.hidden=false;
  const original=root.parentElement.querySelector('.patent-concept');
  if(original){
    const details=document.createElement('details');
    details.className='mx-original';
    const label=document.createElement('summary');
    label.textContent='展開原始三步驟圖解 / Original three-part schematic';
    original.before(details);
    details.append(label,original);
  }
  schedule();
})();
