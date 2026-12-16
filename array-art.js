/* Stylised optical layers for the microarray explainer. No device settings or experimental data. */
(function(root) {
  'use strict';
  const cells = [];
  for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)cells.push({
    x:326+53*c-39*r, y:161+19*c+22*r, r,c,
    a:Math.abs(c)+Math.abs(r)===2, b:c===r||c===-r,
    shape:(c+2*r+9)%3
  });
  cells.sort((a,b)=>a.y-b.y);
  const uses=(id,x,y)=>`<use xlink:href="#mx-${id}" x="${x}" y="${y}"/>`;
  const tile=(id,dy=0,which=cells)=>which.map(p=>uses(id,p.x,p.y+dy)).join('');
  const group=(key,s)=>`<g data-illum="${key}" opacity="0">${s}</g>`;
  const stripes=[...Array(4)].map((_,i)=>{
    const k=i-1.5;
    return `M${326+53*k+97.5} ${161+19*k-55}l-195 110M${326-132.5-39*k} ${161-47.5+22*k}l265 95`;
  }).join('');
  const plate=`M291 58.5 556 153.5 361 263.5 96 168.5Z`;
  const lines=`<path d="${stripes}" fill="none" stroke="#a6e4ff" stroke-opacity=".24" stroke-width=".9"/>`;
  const side=`M96 168.5 361 263.5 556 153.5v14l-195 110-265-95Z`;
  const areas=['a','b'].map(key=>cells.filter(p=>p[key]));
  const stack=(name,dy)=>areas.map((items,i)=>group(name+i,tile(name,dy,items))).join('');
  const pins=cells.map(p=>uses('pin'+p.shape,p.x,p.y+1)).join('');
  const defs=`<defs>
    <radialGradient id="mx-bg" cx="49%" cy="42%" r="75%"><stop stop-color="#174573"/><stop offset=".68" stop-color="#0b284d"/><stop offset="1" stop-color="#071c37"/></radialGradient>
    <linearGradient id="mx-base" x2=".9" y2=".6"><stop stop-color="#36587b"/><stop offset=".46" stop-color="#213d63"/><stop offset="1" stop-color="#112746"/></linearGradient>
    <linearGradient id="mx-rim"><stop stop-color="#87c8ff"/><stop offset=".04" stop-color="#37658f"/><stop offset=".5" stop-color="#0d253c"/><stop offset=".575" stop-color="#77c8f7"/><stop offset=".59" stop-color="#1a4871"/><stop offset=".95" stop-color="#153553"/><stop offset="1" stop-color="#589ed8"/></linearGradient>
    <linearGradient id="mx-glass" x1="0" y1=".12" x2="1" y2=".73"><stop stop-color="#b5ebff" stop-opacity=".4"/><stop offset=".43" stop-color="#3578b9" stop-opacity=".26"/><stop offset=".72" stop-color="#59a9f0" stop-opacity=".17"/><stop offset="1" stop-color="#b9f3ff" stop-opacity=".33"/></linearGradient>
    <linearGradient id="mx-ray" x2="0" y2="1"><stop stop-color="#b2edff" stop-opacity=".65"/><stop offset=".17" stop-color="#55cdff" stop-opacity=".24"/><stop offset=".78" stop-color="#41ccff" stop-opacity=".47"/><stop offset="1" stop-color="#d0fcff" stop-opacity=".88"/></linearGradient>
    <radialGradient id="mx-lume"><stop stop-color="#daffff"/><stop offset=".18" stop-color="#64eaff" stop-opacity=".87"/><stop offset="1" stop-color="#00baff" stop-opacity="0"/></radialGradient>
    <radialGradient id="mx-warm"><stop stop-color="#ffefac"/><stop offset=".28" stop-color="#ffbd61" stop-opacity=".87"/><stop offset="1" stop-color="#f49222" stop-opacity="0"/></radialGradient>
    <radialGradient id="mx-gold" cx=".3" cy=".15" r=".78"><stop stop-color="#fff9cd"/><stop offset=".62" stop-color="#ffc569"/><stop offset="1" stop-color="#d77930"/></radialGradient>
    <pattern id="mx-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#92cafa" opacity=".18"/></pattern>
    <g id="mx-seat"><path d="M-31 1  -5 -14 31 -1V2L5 17l-36-13Z" fill="#0a2041" stroke="#6292b8" stroke-width=".85"/><path d="M-31 1 -5-14 31-1 5 14Z" fill="#254d74" stroke="#6996bc" stroke-width="1"/><path d="M-20 1 -3-9 20-1 3 9Z" fill="#0b2446"/></g>
    <g id="mx-led"><ellipse rx="49" ry="26" fill="url(#mx-lume)"/><path d="M-28 1 -5 -12.5 28 -1 5 12.5Z" fill="#65d9ff" stroke="#adfaff"/><path d="M-19 .5 -3 -8 19 -.5 3 8Z" fill="#e8ffff"/></g>
    <g id="mx-beam"><path d="M-13 -163H13L18 0H-18Z" fill="url(#mx-ray)"/><path d="M-6 0 -4-163M7 0 5-163" fill="none" stroke="#c6f6ff" stroke-width="1.3" opacity=".64"/><ellipse rx="24" ry="10" fill="url(#mx-lume)"/></g>
    <g id="mx-wave"><ellipse rx="14" ry="5" fill="#cfffff" opacity=".66"/><ellipse rx="22" ry="10" fill="url(#mx-lume)"/></g>
    <g id="mx-site"><ellipse rx="13" ry="6.2" fill="#072345" fill-opacity=".71" stroke="#8bd4f8" stroke-width="1.1"/><ellipse rx="5.5" ry="2.5" fill="#95d0e4" opacity=".62"/></g>
    <g id="mx-hit"><ellipse rx="35" ry="21" fill="url(#mx-warm)"/><ellipse rx="14" ry="7" fill="#ffd080" stroke="#fff5c8" stroke-width="1.8"/><ellipse rx="8" ry="3.8" fill="#fffbcd"/></g>
    <g id="mx-pin0"><path d="M0 0Q-5-7 0-13T0-27" fill="none" stroke="#ffd298" stroke-width="2.7"/><circle cy="-29" r="5" fill="url(#mx-gold)" stroke="#fff4b9"/></g>
    <g id="mx-pin1"><path d="M0 0Q4-6 0-11T0-25" fill="none" stroke="#8fe8ff" stroke-width="2.7"/><path d="M0-33l6 6-6 6-6-6Z" fill="#7ce4ff" stroke="#e0ffff"/></g>
    <g id="mx-pin2"><path d="M0 0Q-4-5 0-11T0-23" fill="none" stroke="#c8baff" stroke-width="2.7"/><rect x="-4.5" y="-30" width="9" height="9" rx="2" fill="#c8baff" stroke="#fff"/></g>
  </defs>`;
  const labels=`<g font-family="Arial, sans-serif" font-weight="600" font-size="14" letter-spacing="1.2" fill="#dbeeff">
    <path d="M130 147 95 90H34M539 328h42l20 27h55" fill="none" stroke="#8caecb" stroke-width="1.2"/>
    <circle cx="130" cy="147" r="3" fill="#ffc371"/><circle cx="539" cy="328" r="3" fill="#8ce6ff"/>
    <text x="34" y="79">ARRAY</text><text x="658" y="379" text-anchor="end">microLED</text>
  </g>`;
  const scene=`${defs}<rect width="690" height="470" fill="url(#mx-bg)"/><rect width="690" height="470" fill="url(#mx-dots)"/>
  <path d="M86 182v159m478-176v158M365 281v161" stroke="#9cd2e9" stroke-dasharray="3 7" opacity=".4"/>
  <g transform="translate(0 163)">
    <path d="${plate}" transform="translate(0 25)" fill="#04152d" opacity=".67"/>
    <path d="${side}" fill="url(#mx-rim)" stroke="#718fae"/><path d="${plate}" fill="url(#mx-base)" stroke="#9bdcff" stroke-width="1.5"/>
    ${lines}${tile('seat')}${stack('led',0)}
  </g>
  ${stack('beam',163)}<g data-wave="light" transform="translate(0 0)">${stack('wave',163)}</g>
  <path d="${side}" fill="url(#mx-rim)" fill-opacity=".58" stroke="#a5dffb" stroke-width="1.2"/>
  <path d="M96 168.5 291 58.5 556 153.5" transform="translate(0 14)" stroke="#6495bd" stroke-width="1" fill="none" opacity=".4"/>
  <path d="${plate}" fill="url(#mx-glass)" stroke="#c7efff" stroke-width="2" stroke-linejoin="round"/>
  <path d="M96 168.5 361 263.5 556 153.5M361 263.5v14" fill="none" stroke="#ecfbff" stroke-width="2.5"/>
  ${lines}${tile('site')}${stack('hit',0)}${group('pins',pins)}${labels}`;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
  function values(stage,seconds,still=false) {
    const t=still?4:seconds;
    const pulse=still?1:.92+.08*Math.cos(3*t);
    const out={led0:0,led1:0,beam0:0,beam1:0,hit0:0,hit1:0,pins:0,wave0:0,wave1:0,dy:0};
    if(stage===0)out.led0=(.3+.7*ramp(t,0,1.3))*pulse;
    if(stage===1){out.led0=1;out.beam0=ramp(t,0,1.2)*pulse;out.hit0=ramp(t,.7,1.75);}
    if(stage===2){
      const s=1-ramp(t,.35,1.15);
      out.led0=out.beam0=out.hit0=s;
      out.led1=ramp(t,1,1.55);out.beam1=ramp(t,1.4,2.2)*pulse;out.hit1=ramp(t,1.9,2.75);
    }
    if(stage===3){out.led1=out.beam1=out.hit1=1-ramp(t,0,1);out.pins=ramp(t,.55,1.75);}
    if(!still && (stage===1 || stage===2)){
      const f=((t+(stage===1 ? 0 : 1.25))%1.25)/1.25;
      out.dy=-163*f;
      const opacity=Math.min(1,Math.sin(f*Math.PI)*1.9);
      out.wave0=opacity*out.beam0;
      out.wave1=opacity*out.beam1;
    }
    return out;
  }
  function render(stage,seconds,still=false){
    const v=values(stage,seconds,still);
    return scene.replace('translate(0 0)',`translate(0 ${v.dy.toFixed(2)})`).replace(/data-illum="(\w+)" opacity="0"/g,(_,key)=>`data-illum="${key}" opacity="${v[key].toFixed(3)}"`);
  }
  const art={scene,values,render};
  if(typeof module!=='undefined'&&module.exports)module.exports=art;
  else root.BXArrayArt=art;
})(typeof window==='undefined'?null:window);
