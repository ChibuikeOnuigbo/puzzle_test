/* Prototype: a common rope alters the two hands asymmetrically.
   All settings are service notches on the original rig, not a combination lock. */
"use strict";
const ShiftDummy=(()=>{
  const home="coldrange",bay="shiftbay",marks="shiftclock",quiet="shiftlistener";
  const rooms=Object.freeze([bay,marks,quiet]),key="shift-dummy-v1";
  const linked=(from,to,available)=>{
    if(from===home&&to===bay)return available===true;
    return from===bay&&[home,marks,quiet].includes(to)||[marks,quiet].includes(from)&&to===bay;
  };
  const notches=Object.freeze([0,1,2,3]),clutches=Object.freeze(["bell","cam","tube"]);
  const windows=Object.freeze([[.20,.39],[.43,.60],[.65,.83]].map(Object.freeze));
  const chockAt=.53,margin=.018,sweepSeconds=1.07;
  const clamp=x=>Math.max(0,Math.min(1,x));
  // Offset is in quarter-hands. Paying out the left rope lowers the shoulder
  // and takes some slack from the right crossbar through the common bobbin.
  function pose(left,right){
    return {thumb:3*left+right,heel:left-2*right};
  }
  const rows=Object.freeze([
    [1,2,"tube"],[2,1,"cam"],[3,1,"bell"],[1,3,"cam"],
    [2,3,"tube"],[3,2,"cam"],[0,2,"bell"],[3,0,"tube"],
    [0,3,"cam"],[3,3,"bell"],[2,0,"tube"],[1,1,"bell"],
  ].map(Object.freeze));
  function edition(seed){
    const [left,right,clutch]=rows[(Number(seed)>>>0)%rows.length];
    const {thumb,heel}=pose(left,right);
    const offset=clutches.indexOf(clutch),shutters=Object.freeze(Object.fromEntries(clutches.map((c,i)=>[c,windows[(i-offset+4)%3]])));
    return {thumb,heel,shutters};
  }
  function conditions(e,s){
    const {thumb,heel}=pose(s.left,s.right);
    const w=e.shutters[s.clutch],reach=thumb===e.thumb,stance=heel===e.heel;
    const silent=!!w&&w[0]<=chockAt-margin&&w[1]>=chockAt+margin;
    return {reach,stance,silent,ready:reach&&stance&&silent};
  }
  function session(seed,raw={}){
    const e=edition(seed);
    const s={left:notches.includes(raw?.left)?raw.left:0,right:notches.includes(raw?.right)?raw.right:0,
      clutch:clutches.includes(raw?.clutch)?raw.clutch:"bell",seated:false,filed:false};
    s.seated=raw?.seated===true&&conditions(e,s).ready;
    s.filed=raw?.filed===true&&s.seated;
    return {e,s,motion:null};
  }
  function at(t,progress){
    const f=clamp(progress),{thumb,heel}=pose(t.s.left,t.s.right),w=t.e.shutters[t.s.clutch];
    const eased=f*f*(3-2*f);
    return {x:eased,thumb:thumb*(.4+.6*eased),heel:heel*(1-eased*.34),
      clear:w[0]<=f&&f<=w[1]};
  }
  function display(t) {
    const p=t.motion?.progress??0,c=conditions(t.e,t.s);
    if(c.silent||p<=chockAt-.019)return p;
    // The raised shoulder physically meets the lowered chock. It recoils
    // along the same path instead of clipping through the old frame.
    return Math.max(0,(chockAt-.019)*(1-(p-(chockAt-.019))/(1-(chockAt-.019))));
  }
  function tick(t,realSeconds) {
    if(!t.motion||!Number.isFinite(realSeconds)||realSeconds<=0)return null;
    const m=t.motion;
    m.progress=clamp(m.progress+Math.min(realSeconds,.14)/sweepSeconds);
    if(m.progress<1)return "moving";
    const mode=m.mode,c=conditions(t.e,t.s);t.motion=null;
    if(mode==="preview")return "preview";
    // Check the continuous chock window, not only whichever frame
    // happened to render when the figure arrived in the opening.
    if(!c.silent)return "rings";
    if(!c.stance)return "heel";
    if(!c.reach)return "hand";
    t.s.seated=true;return "punched";
  }
  function act(t,action,v){
    const {e,s}=t;
    if(s.filed||t.motion)return null;
    if(action==="keep"){
      if(!s.seated)return null;
      s.filed=true;return "filed";
    }
    if(s.seated) return null;
    if(action==="left"||action==="right"){
      if(!notches.includes(v)||s[action]===v)return null;
      s[action]=v;return "rope";
    }
    if(action==="clutch"){
      if(!clutches.includes(v)||s.clutch===v)return null;
      s.clutch=v;return "clutch";
    }
    if(action!=="pull"&&action!=="preview")return null;
    t.motion={mode:action,progress:0};
    return "start";

  }
  return Object.freeze({home,bay,marks,quiet,rooms,key,linked,notches,clutches,pose,rows,edition,conditions,session,at,display,tick,act});
})();
if(typeof module==="object"&&module.exports)module.exports=ShiftDummy;
