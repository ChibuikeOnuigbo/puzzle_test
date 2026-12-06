/* Local story props: dirt and witnesses, never keys or prerequisites. */
"use strict";
const ServiceTraces=(()=>{
  const defs={
    wash:{room:"stockwash",key:"stock-rag",x:229,y:581,w:145,h:105,closed:"Lift the wash rag",open:"Lower the wash rag"},
    shed:{room:"rainarchive",key:"rain-backing",x:942,y:576,w:185,h:106,closed:"Lift the torn backing",open:"Lower the torn backing"},
  };
  const state=(kind,part)=>State.flag("service-trace-"+kind+"-"+part)===true;
  const id=kind=>"v-service-trace-"+kind;
  const lowered="translate(0px,5px)",lifted="translate(4px,0px) translate(54px,33px) scale(1,.42) translate(-54px,-33px)";
  function finish(kind){
    const spec=defs[kind];
    if(State.get().room!==spec.room||Rooms.transitioning()||Popups.count())return;
    const was=state(kind,"open"),seen=state(kind,"seen");
    const activatedByKey=document.activeElement?.dataset.hs===spec.key;
    State.setFlags({["service-trace-"+kind+"-open"]:!was,["service-trace-"+kind+"-seen"]:seen||!was});
    Rooms.render();Game.refreshHUD();
    if(activatedByKey)document.querySelector(`#scene-holder [data-hs="${spec.key}"]`)?.focus({preventScroll:true});
    if(Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const panel=document.querySelector(`#scene-holder #${id(kind)} [data-trace-fold]`);
      panel?.animate?.([{transform:was?lifted:lowered},{transform:was?lowered:lifted}],{duration:280,easing:"cubic-bezier(.25,.72,.2,1)"});
    }
    if(was||seen)return;
    if(kind==="wash"){
      RoomFeedback.show(state("shed","seen")?"Same four scratches. Who kept a count?":"Someone scrubbed the blood off. Not the scratches.");
    }else{
      RoomFeedback.show(state("wash","seen")?"Four marks again. It wasn't just the wash floor.":"It’s clean where there should be a fifth mark.");
    }
  }
  const spot=(kind,hs)=>{
    const {key,x,y,w,h,closed,open}=defs[kind];
    return hs(key,x,y,w,h,state(kind,"open")?open:closed,id(kind));
  };

  const silhouette={
    wash:"M13 57q14-8 18-25l16 3 15-13 19 9 17-5 14 8 11 2 9 16-13 15 3 16-17 12-19-6-13 5-16-9-24 3-12-18-11-1Z",
    shed:"M19 41l25-10 23 1 8-9 21 5 15 9 22-1 10 9 18 2 4 14-7 10-32 12-11-2-13 11-22-2-21-10-27-2-16-12 6-11Z",
  };
  function fibers(kind,q){
    if(q==="low")return "";
    const count=q==="high"?174:62;
    const colors=kind==="wash"?["#b3a381","#736a55","#3b352b","#4d4233"]:["#c4aa84","#8d7358","#433426","#671f17"];
    return Array.from({length:count},(_,i)=>{
      const x=13+(i*431)%156,y=24+(i*191)%73,len=2+i%9;
      return `<path d="M${x} ${y}q${len*.42} ${i%5-2} ${len} ${i%3-1}" stroke="${colors[i%4]}" stroke-width="${.45+i%3*.24}" fill="none" opacity="${.22+i%5*.089}"/>`;
    }).join("");
  }
  function art(kind,q){
    const d=defs[kind],wash=kind==="wash", raised=state(kind,"open");
    const uid="service-trace-"+kind, cut=uid+"-cut", blood=uid+"-blood";
    const surface=wash?"M5 72q51-14 84-7l48 11-6 17-108 5Z":"M9 76q55-19 143-10l28 11-19 19-121 1Z";
    const oldBlood=wash?"M14 82q17-8 36-6l4-6 17-2 18 4 10-3 18 6 9 12-18 5-27-5-23 5-13-5-18 4Z":"M30 83 46 78q18-2 20-8l9 5 15-2 19 6 11-2 16 4-8 9-24 2-14-5-7 4-28-3Z";
    const marks="M43 85l13-8m0 9 13-8m0 9 13-8m0 9 13-8";
    const roomDirt=q==="low"?"":Array.from({length:q==="high"?38:18},(_,i)=>{
      const x=7+(i*47)%(d.w-8),y=70+(i*11)%31,rad=.44+i%5*.28;
      return `<ellipse cx="${x}" cy="${y}" rx="${rad*1.56}" ry="${rad}" fill="${i%4?"#50261d":"#a35f44"}" opacity="${.22+i%3*.10}"/>`;
    }).join("");
    const folded=raised?lifted:lowered;
    const patina=wash?"M18 64q17-5 27 4t12-2l15-5 22 9-4 18-28 10-41-14Z":"M31 79 40 65l29-8 7-9 5 15 16 1 19 9-5 14-39 13Z";
    return `<g id="${id(kind)}" transform="translate(${d.x} ${d.y})" data-service-trace="${kind}" data-trace-open="${Number(raised)}" pointer-events="none">
      <defs><clipPath id="${cut}"><path d="${silhouette[kind]}"/></clipPath>
        <linearGradient id="${uid}-surface" x1=".05" y1="0" x2=".85" y2="1"><stop stop-color="${wash?"#6e6250":"#ad8b62"}"/><stop offset=".40" stop-color="${wash?"#52483d":"#967551"}"/><stop offset="1" stop-color="${wash?"#31302a":"#66483a"}"/></linearGradient>
        <radialGradient id="${blood}"><stop stop-color="#692b21"/><stop offset=".62" stop-color="#54231c"/><stop offset="1" stop-color="#321918"/></radialGradient>
      </defs>
      <path d="${surface}" fill="#25201c" opacity=".66"/>
      <path d="${oldBlood}" fill="url(#${blood})" opacity=".92"/>${roomDirt}
      ${q!=="low"?'<path d="M20 85q22-8 36-5m45 8 19-4" fill="none" stroke="#9b5442" stroke-width="1.2" opacity=".46"/>':""}
      ${raised?`<path d="M19 63q32-5 65-13l42 3 12 17-32 2-19-7-47 5Z" fill="#171b17" opacity=".52"/><g data-trace-scratches aria-hidden="true"><path d="${marks}" stroke="#211a16" stroke-width="2.9" stroke-linecap="round"/><path d="${marks}" transform="translate(1 1)" stroke="#bc976d" stroke-width=".95" opacity=".82"/></g>`:""}
      <g data-trace-fold style="transform:${folded}">
        <path d="${silhouette[kind]}" fill="#171918" transform="translate(1 4)" opacity=".78"/>
        <path d="${silhouette[kind]}" fill="url(#${uid}-surface)" stroke="#2f2720" stroke-width="1.7"/>
        <g clip-path="url(#${cut})">
          ${q==="low"?"":`<image data-trace-grain href="art/service-traces/${kind}-${q}.webp" x="9" y="21" width="162" height="83" preserveAspectRatio="none" opacity="${q==="high"?.72:.47}" style="mix-blend-mode:soft-light"/>`}
          <path d="${patina}" fill="url(#${blood})" opacity=".84"/>
          <path d="${wash?"M24 50q29 9 55-10t34 7m-67 30q8-6 38-14l16 12m-60-31 10-8 13 4m14-9-4 9 6 6-1 7 6 5":"M41 41l22 3 20-7 25 12 31 3m-85 20 23-8 23 13 24-8m13-16 15 7"}" fill="none" stroke="#dec292" stroke-width="1.4" opacity=".50"/>
          ${fibers(kind,q)}
        </g>
        ${wash?'<path d="m96 45 34-7 3 6-34 8-6-2Zm5 2 24-6" fill="#85674a" stroke="#b49a72" stroke-width="1.1"/>':'<path d="M119 67q-4-5 0-8l8-3 14 2 4 6-7 7-14-2Z" fill="#713224" stroke="#59352a" stroke-width="1.6"/><path d="m123 62 8-2 8 2" fill="none" stroke="#b27151" stroke-width="1.3"/>'}
      </g>
    </g>`;
  }
  return {finish,spot,art};
})();
