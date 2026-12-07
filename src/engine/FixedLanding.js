/* Two pressure nodes fed from separate headers, with a shared bypass and open drains. */
"use strict";
const FixedLanding=(()=>{
  const room="fixedlanding",proof="landingwitness",home="pmarchive",key="fixed-landing";
  const taps=Object.freeze([0,1,2]),settings=Object.freeze(["left","right","bridge"]);
  const supply=Object.freeze([[.28,1.35,6],[.4,1.78,6.3]].map(Object.freeze));
  function levels(left,right,bridge){
    const a=supply[0][left],b=supply[1][right],c=bridge?1.75:0;
    const p=a+1+c,q=b+2.85+c,d=p*q-c*c;
    return [(.99*a*q+c*.58*b)/d,(.58*b*p+c*.99*a)/d];
  }
  const stops=Object.freeze([[1,1,true],[2,2,true],[1,2,false],[2,1,true],[2,2,false],[1,1,false],[2,1,false],[1,2,true]].map(Object.freeze));
  function edition(seed){const n=(Number(seed)>>>0)%stops.length;return {witness:levels(...stops[n])};}
  const reads=s=>levels(s.left,s.right,s.bridge);
  const matching=(s,e)=>reads(s).every((x,i)=>Math.abs(x-e.witness[i])<.011);
  function session(seed,raw){
    const e=edition(seed),s={left:taps.includes(raw?.left)?raw.left:0,right:taps.includes(raw?.right)?raw.right:0,
      bridge:raw?.bridge===true,open:false,filed:false,noticed:raw?.noticed===true};
    s.open=raw?.open===true&&matching(s,e);s.filed=s.open&&raw?.filed===true;
    return {e,s,flow:null};
  }
  function act(t,id){
    if(t.flow)return "";
    if(id==="scrape"&&!t.s.noticed){t.s.noticed=true;return "scrape";}
    if(id==="record"&&t.s.open&&!t.s.filed){t.s.filed=true;return "record";}
    if(t.s.open)return "";
    if(id==="release"){
      if(!matching(t.s,t.e))return "miss";
      t.s.open=true;return "open";
    }
    if(!settings.includes(id))return "";
    const a=t.s,patch=id==="bridge"?{bridge:!a.bridge}:{[id]:(a[id]+1)%3};
    t.flow={next:patch,from:reads(a),to:reads({...a,...patch}),time:0,id};
    return "flow";
  }
  function tick(t,dt){
    if(!t.flow||!Number.isFinite(dt)||dt<=0)return "";
    const f=t.flow;f.time=Math.min(.49,f.time+Math.min(.12,dt));
    if(f.time<.49)return "";
    Object.assign(t.s,f.next);t.flow=null;return "settled";
  }
  function drawn(t){
    if(!t.flow)return reads(t.s);
    const f=t.flow,u=f.time/.49,k=u*u*(3-2*u);
    return f.from.map((n,i)=>n+(f.to[i]-n)*k);
  }
  function linked(a,b,enabled,open){
    if(a===room&&b===home||a===proof&&b===room)return true;
    if(a===home&&b===room)return enabled===true;
    return a===room&&b===proof&&open===true;
  }
  return {room,proof,home,key,taps,settings,levels,edition,reads,matching,session,act,tick,drawn,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FixedLanding;
