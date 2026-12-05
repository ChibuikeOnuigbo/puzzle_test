/* Original articulated silhouette studies for the Street Below. All positions
 * are scene units. The existing room logic decides when each pose is visible. */
const SluiceFauna=(()=>{
  function scorpion(x,y,s,pose){
    const danger=pose==="strike", away=pose==="away";
    const legs=Array.from({length:4},(_,i)=>[-1,1].map(sign=>{
      const rootX=sign*(38-i*3), rootY=130-i*10;
      const tipX=sign*(99-i*6), tipY=180-i*11;
      return `<path d="M${rootX} ${rootY} Q${sign*(57+i*1.5)} ${113-i*11} ${sign*(70+i)} ${123-i*11} L${tipX} ${tipY-8} l${sign*7} 8" stroke="#181a19" stroke-width="12"/>
        <path d="M${rootX} ${rootY-1} Q${sign*(57+i*1.5)} ${111-i*11} ${sign*(70+i)} ${122-i*11} L${tipX} ${tipY-8}" stroke="#776149" stroke-width="${4-i*.5}" opacity=".73"/>`;
    }).join("")).join("");
    const joint=danger?[[-1,122],[-25,96],[-32,65],[-13,39],[16,33],[39,45],[45,62]]
      :[[2,121],[22,96],[48,78],[57,50],[46,28],[23,19],[6,29]];
    const segments=joint.slice(1).map((part,i)=>{
      const [u,v]=joint[i], [mx,my]=part;
      const r=12-i*.95;
      return `<path d="M${u} ${v} ${mx} ${my}" stroke="#1c1918" stroke-width="${r*2.15}"/>
       <path d="M${u} ${v} ${mx} ${my}" stroke="url(#sluice-carapace)" stroke-width="${r*1.6}"/>
       <ellipse cx="${mx}" cy="${my}" rx="${r*.81}" ry="${r*.59}" fill="#4c392e" stroke="#8a6a4d" stroke-width="1.4"/>`;
    }).join("");
    const scuffs=Array.from({length:37},(_,i)=>{
      const rx=-38+(i*37)%75,ry=105+(i*19)%55;
      if(Math.hypot(rx*.78,(ry-134)*.94)>30)return "";
      return `<path d="M${rx} ${ry}l${2+i%5} ${i%3-1}" stroke="${i%3===0?"#d0a575":"#201d1b"}" stroke-width="${.4+i%3*.21}" opacity="${i%3===0?".52":".6"}"/>`;
    }).join("");
    const pincers=[-1,1].map(dir=>{
      const arm=dir*(danger?81:59), up=danger?112:137;
      return `<g transform="translate(${arm} ${up}) scale(${dir} 1)">
        <path d="M-44 13q23-9 39-3" stroke="#241d19" stroke-width="19" fill="none" stroke-linecap="round"/>
        <path d="M-45 10q25-13 42-1" stroke="#6c5140" stroke-width="7" fill="none"/>
        <path d="M-15 6q8-25 24-22 22-2 29 24l-12-5-8-7-2 9 5 11 16 1q-9 19-29 16-19-2-23-16Z" fill="url(#sluice-carapace)" stroke="#1e1d1b" stroke-width="4"/>
        <path d="M-9 15Q-2-3 14-7M4 25l12 3m6-29 4 3" stroke="#a27b56" stroke-width="2" fill="none"/>
      </g>`;
    }).join("");
    return `<g transform="translate(${x} ${y}) scale(${away?-s:s} ${s})" data-sluice-beast="scorpion" data-sluice-pose="${pose}">
      <ellipse cx="2" cy="177" rx="106" ry="15" fill="#121510" opacity=".62"/>
      <g stroke-linejoin="round" stroke-linecap="round" fill="none">${segments}</g>
      <path d="M${joint.at(-1).join(" ")}q3 9-8 19l-1-14Z" stroke="#1d1a19" stroke-width="2" fill="#9c7050"/>
      <g stroke-linecap="round" stroke-linejoin="round" fill="none">${legs}</g>
      <g ${away?'transform="translate(-3 0) scale(.87 1)"':""}>
        <path d="M-48 141q-1-26 21-45 31-19 60 4 18 13 18 35l-12 31q-38 25-71 2Z" fill="url(#sluice-carapace)" stroke="#1f1b19" stroke-width="4"/>
        <path d="M-40 123q33-24 74 0m-79 9q40-21 86 2m-88 11q40-16 85 0" stroke="#191e1b" stroke-width="4" fill="none"/>
        <path d="M-27 107q22-6 45-2m-39 16q19-6 39 1m-45 10 19-4m25 0 20 5m-54 21 12-1m14 5 17-3" stroke="#b18960" opacity=".6" stroke-width="2" fill="none"/>
        ${scuffs}<path d="M-20 157q20-12 41 0l-9 14h-25z" fill="#3a2723" stroke="#31241e" stroke-width="3"/>
        ${away?"":'<circle cx="-12" cy="156" r="2.6" fill="#f8c884"/><circle cx="11" cy="156" r="2.2" fill="#f8c884"/>'}
      </g>${pincers}
    </g>`;
  }
  const rat=(x,y,s,ghost=false)=>`<g transform="translate(${x} ${y}) scale(${s})" data-sluice-fauna="rat" opacity="${ghost?".45":".94"}">
    <ellipse cx="-4" cy="3" rx="40" ry="6" fill="#161713" opacity=".66"/>
    <path d="M-20-8q-16 6-19 8-20 9-30-6t-19-6" fill="none" stroke="#a1806a" stroke-linecap="round" stroke-width="3"/>
    <path d="M-27-2q-6-11 4-22 10-13 29-8 12 4 18 11 12 2 19 15l-13 5H8l-12 4Z" fill="url(#sluice-rat)" stroke="#23231d" stroke-width="2.3"/>
    <circle cx="22" cy="-18" r="6" fill="#6d5949" stroke="#30251e" stroke-width="2"/>
    <path d="M-2-4l3 6h13m12-8 4 5h11M28-7l17-4m-15 7 15 1" stroke="#726d5b" stroke-width="1.4" fill="none"/>
    <circle cx="32" cy="-10" r="2" fill="#dad1a0"/>
  </g>`;
  const material=`<linearGradient id="sluice-carapace" x2="18%" y2="100%"><stop stop-color="#896949"/><stop offset=".38" stop-color="#473a30"/><stop offset=".67" stop-color="#5b4436"/><stop offset="1" stop-color="#272522"/></linearGradient>
  <linearGradient id="sluice-rat" x2="3%" y2="100%"><stop stop-color="#827665"/><stop offset=".52" stop-color="#5b5144"/><stop offset="1" stop-color="#312d26"/></linearGradient>`;
  return {scorpion,rat,material};
})();
