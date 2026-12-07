/* One wet deck, drawn from four projected corners. Feet, planks and their
 * depth all belong on the same plane. No moving art is a route clue. */
"use strict";
const SluiceBridgeArt=(()=>{
  // v=0 is the threshold at the far end. v=1 is the near fascia.
  const far=[[824,499],[1006,499]],near=[[721,628],[1180,628]];
  const mix=(a,b,t)=>a+(b-a)*t;
  const fmt=n=>n.toFixed(2);
  function point(u,v){
    // Shorter spacing near the threshold. Its pixel shape stays coherent
    // because the boards, rivets and clipped wet seams share this mapping.
    const t=v/(2.05-1.05*v);
    return [mix(mix(far[0][0],far[1][0],u),mix(near[0][0],near[1][0],u),t),mix(far[0][1],near[0][1],t)];
  }
  const at=(u,v)=>point(u,v).map(fmt).join(" ");
  const face=(a,b,c,d)=>"M"+at(a,c)+"L"+at(b,c)+" "+at(b,d)+" "+at(a,d)+"Z";
  const shadows=[.96,.64,.83,.81,.96,.89,.74,.81,.98,.85,.91];
  const grain=n=>(n*251+129)%997/997;
  const specs=Object.freeze({guard:Object.freeze([968,402,.97]),away:Object.freeze([876,419,.61])});
  function fits(x,y){
    const t=(y-far[0][1])/(near[0][1]-far[0][1]);
    return t>=0&&t<=1&&x>=mix(far[0][0],near[0][0],t)&&x<=mix(far[1][0],near[1][0],t);
  }
  function defs(){
    return `<linearGradient id="sluice-wet-deck" x2="10%" y2="100%">
      <stop stop-color="#282c25"/><stop offset=".5" stop-color="#4c4b3b"/><stop offset=".77" stop-color="#383a30"/><stop offset="1" stop-color="#1d221e"/>
    </linearGradient><linearGradient id="sluice-deck-edge" x2="0%" y2="100%">
      <stop stop-color="#797058"/><stop offset=".44" stop-color="#474435"/><stop offset="1" stop-color="#282b23"/>
    </linearGradient><radialGradient id="sluice-under-deck"><stop stop-color="#090c0a" stop-opacity=".78"/><stop offset="1" stop-color="#0c100d" stop-opacity="0"/></radialGradient>`;
  }
  function art(q){
    const detail=q!=="low",high=q==="high";
    const boards=Array.from({length:11},(_,i)=>{
      const top=i/11,bot=(i+.97)/11;
      const line=(u,v,b,w,clr,opacity)=>`<path d="M${at(u,v)}L${at(b,w)}" stroke="${clr}" opacity="${opacity}"/>`;
      const fibers=detail?Array.from({length:high?9:4},(_,j)=>{
        const n=i*42+j*4,u=.065+grain(n)*.66,v=mix(top,bot,.13+grain(n+1)*.74),
          end=Math.min(.95,u+.08+grain(n+2)*.29);
        return line(u,v,end,v+(bot-v)*.08,j%3===0?"#898273":"#222923",j%3===0?".34":".5");
      }).join(""):"";
      const nails=detail?[.046,.954].map(u=>{const [x,y]=point(u,(top+bot)/2),s=1+i*.048;
        return `<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(1.7*s)}" ry="${fmt(.89*s)}" fill="#131713"/>
         <path d="M${fmt(x-.8*s)} ${fmt(y-.32*s)}h${fmt(1.6*s)}" stroke="#9a8764" opacity=".48"/>`;}).join(""):"";
      return `<g data-sluice-deck-board="${i}">
       <path d="${face(0,1,top,bot)}" fill="url(#sluice-wet-deck)" stroke="#181d17" stroke-width="1.3" opacity="${shadows[i]}"/>
       ${line(.02,top,.98,top,"#9b967a",".42")}${fibers}${nails}
      </g>`;
    }).join("");
    return `<g data-sluice-wet-deck="${q}" aria-hidden="true">
      <ellipse cx="948" cy="626" rx="249" ry="32" fill="url(#sluice-under-deck)"/>
      <path d="M${at(0,1)}L${at(1,1)}l-4 12h-450Z" fill="url(#sluice-deck-edge)" stroke="#20241e" stroke-width="3"/>
      <path d="${face(0,1,0,1)}" fill="#4b4838"/>${boards}
      <path d="${face(0,.027,0,1)}${face(.974,1,0,1)}" fill="url(#sluice-deck-edge)" stroke="#302d25" stroke-width="1.65"/>
      ${high?'<path d="M829 501q-23 41-60 77l-42 48M1005 501l171 125" fill="none" stroke="#ab9e7b" stroke-width="2" opacity=".26"/>':""}
    </g>`;
  }
  return {point,fits,specs,defs,art};
})();
