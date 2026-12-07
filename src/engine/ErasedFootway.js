/* Finite rays through the near slits to independent far panels. */
"use strict";
const ErasedFootway=(()=>{
  const room="erasedfootway",yard="underprintstep",home="surveyunderprint",chalk="chalkyard",key="erased-footway";
  const eye=Object.freeze([-0.77,0.77]),eyeZ=-2.45,farZ=1.8,slit=.38;
  // Half-widths and positions at the far panel, in metres, relative to each aperture.
  function edition(seed){
    const q=(Number(seed)>>>0)%12,kind=q%3,side=(q&1)?1:-1;
    const order=[0,1,2].map(i=>i===kind?"live":i===(kind+1+(q>=6?1:0))%3?"blocked":"well");
    return {panels:order.map(k=>k==="live"?{center:.05*side,half:.84,ring:2}:k==="well"?
      {center:-.05*side,half:.83,ring:1}:{center:.77*side,half:.47,ring:0}),kind};
  }
  const offset=(view,z=farZ)=>eye[view]*z/Math.abs(eyeZ);
  function interval(panel,view){
    const stretch=1+farZ/Math.abs(eyeZ),dx=offset(view);
    return [(panel.center-panel.half+dx)/stretch,(panel.center+panel.half+dx)/stretch];
  }
  const clear=(panel,view)=>{const [lo,hi]=interval(panel,view);return lo<slit*.54&&hi>-slit*.54;};
  function session(seed,raw){
    const e=edition(seed),views=(Number.isInteger(raw?.views)?raw.views:1)&3,side=raw?.side===1?1:0;
    const observed=Array.from({length:3},(_,i)=>Number.isInteger(raw?.sounds?.[i])?raw.sounds[i]&views&3:0);
    const s={side,views:views|(1<<side),sounds:observed,open:false,filed:false};
    s.open=raw?.open===true&&eligible(e,s,e.kind);
    s.filed=s.open&&raw?.filed===true;
    return {e,s,pulse:null};
  }
  function eligible(e,s,i){
    const p=e.panels[i];
    return s.views===3&&s.sounds[i]!==0&&p.ring===2&&clear(p,0)&&clear(p,1);
  }
  function act(t,id){
    const s=t.s;
    if(id==="left"||id==="right"){
      s.side=id==="right"?1:0;s.views|=1<<s.side;t.pulse=null;return "moved";
    }
    if(id==="file"&&s.open&&!s.filed){s.filed=true;return "filed";}
    if(s.open)return "";
    const match=/^(knock|pull)([012])$/.exec(id);
    if(!match)return "";
    const i=+match[2],p=t.e.panels[i];
    if(match[1]==="pull"){
      if(eligible(t.e,s,i)){s.open=true;t.pulse=null;return "open";}
      return "stuck";
    }
    const rings=clear(p,s.side)?p.ring:0;
    s.sounds[i]|=1<<s.side;
    t.pulse={i,rings,time:0};
    return "knock";
  }
  function tick(t,dt){
    if(!t.pulse||!(dt>0)||!Number.isFinite(dt))return;
    t.pulse.time+=Math.min(.12,dt);
    if(t.pulse.time>1.55)t.pulse=null;
  }
  function linked(a,b,unlock,opened){
    if(a===yard&&b===chalk)return opened===true;
    if(a===chalk&&b===yard)return opened===true&&unlock===true;
    if(a===yard&&b===room||a===room&&b===home)return true;
    if(a===home&&b===room)return unlock===true;
    return a===room&&b===yard&&opened===true;
  }
  return {room,yard,home,chalk,key,eye,eyeZ,farZ,slit,edition,offset,interval,clear,session,act,tick,linked,eligible};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ErasedFootway;
