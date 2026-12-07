/* Optional historical evidence at physical shelves and filing stations. */
"use strict";
const HistoryArchive = (() => {
  const locations = [
    ["study","hallway"], ["attic","projection"], ["hallway","basement"],
    ["study","linenroom"], ["basement","projection"], ["gallery","study"],
    ["study","frontbedroom"], ["basement","attic"], ["kitchen","study"],
    ["diningroom","hallway"], ["attic","conservatory"], ["gallery","diningroom"],
    ["conservatory","study"], ["conservatory","gallery"], ["frontbedroom","gallery"],
    ["projection","basement"], ["linenroom","conservatory"], ["westbedroom","gallery"],
    ["conservatory","diningroom"], ["gallery","study"], ["westbedroom","linenroom"],
    ["attic","projection"], ["projection","attic"], ["hallway","frontbedroom"], ["diningroom","westbedroom"],
  ];
  const volumes = HISTORY_17.map((record,i) => ({...record, shelf:locations[i][0], station:locations[i][1]}));
  const ns = "http://www.w3.org/2000/svg";
  const seen = v => State.flag("history-found-"+v.id) === true;
  const done = (v,i) => State.flag("history-done-"+v.id+"-"+i) === true;
  const area = (room,place) => volumes.filter(v => v[place] === room);
  function mount(svg,room,hotspot) {
    if (Investigation.trapped() || !(area(room,"shelf").length || area(room,"station").length)) return;
    const layer = svg?.querySelector("#layer-mid"), targets = svg?.querySelector("#hotspots");
    if (!layer || !targets) return;
    const ext = svg.getAttribute("data-door-wall")?.split(",").map(Number);
    const [l,t,r,b] = ext?.length === 4 && ext.every(Number.isFinite) ? ext : [112,100,1180,505];
    const occupy = [...targets.querySelectorAll(".hotspot")].map(n=>{
      // The authored hit targets are rectangles; a stripped SVG runtime
      // (including the static DOM checker) may not implement getBBox.
      if (typeof n.getBBox === "function") return n.getBBox();
      return Object.fromEntries(["x","y","width","height"].map(k=>[k,Number(n.getAttribute(k))||0]));
    });
    const kinds = [["shelf","Read the archive shelf"],["station","Use the date-file stamp"]];
    for (const [kind,label] of kinds) {
      if (!area(room,kind).length) continue;
      const poses = [];
      for (const y of [220,155,286,350,408]) for (const x of [246,1010,373,894,503,767,630,135,1120])
        poses.push({x,y,w:76,h:45});
      const available = p=>p.x>=l+8&&p.x+p.w<=r-8&&p.y>=t+8&&p.y+p.h<=b-8&&
        !occupy.some(q=>p.x<q.x+q.width+7&&p.x+p.w+7>q.x&&p.y<q.y+q.height+7&&p.y+p.h+7>q.y);
      let pos = poses.find(available);
      for(let y=Math.max(125,t+10);!pos&&y<=b-50;y+=12) {
        for(let x=l+12;!pos&&x<=r-72;x+=12) {
          const small = {x,y,w:64,h:40};
          if (available(small)) pos=small;
        }
      }
      if (!pos) continue;
      occupy.push({x:pos.x,y:pos.y,width:pos.w,height:pos.h});
      const held = document.createElementNS(ns,"g");
      held.id = "v-history-"+kind;
      held.setAttribute("transform",`translate(${pos.x} ${pos.y}) scale(${pos.w/76} ${pos.h/45})`);
      held.setAttribute("pointer-events","none");
      held.innerHTML = kind==="shelf" ? '<path d="M2 5h72v39H2Z" fill="#221b17" stroke="#8a7356" stroke-width="2"/><path d="M6 37H70" stroke="#66503a" stroke-width="4"/><path d="M11 13h9v22h-9zm13-3h10v25H24zm15 6h12v19H39zm15-4h10v23H54z" fill="#aa8a5f"/><path d="M12 29h6m8-13h6m10 13h6m9-11h5" stroke="#4a3728" stroke-width="2"/>'
        : '<rect x="4" y="5" width="68" height="36" rx="2" fill="#454238" stroke="#9b7957" stroke-width="2"/><path d="M12 12h52v21H12Z" fill="#2c2b25" stroke="#7c6e4e"/><text x="38" y="28" text-anchor="middle" fill="#dac19b" font-size="16" font-family="Georgia">17</text>';
      layer.append(held);
      targets.insertAdjacentHTML("beforeend",hotspot("history-"+kind,pos.x,pos.y,pos.w,pos.h,label,held.id));
    }
  }
  function element(tag,text) {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function btn(text,run) {
    const b = element("button",text);
    b.type="button";b.className="btn small"; b.addEventListener("click",run); return b;
  }
  const calendarWords=["Wednesday","Thursday","Friday"];
  function calendarLeaves(){
    const page=element("figure");
    page.className="history-calendar-leaves";
    page.innerHTML=`<svg viewBox="0 0 420 174" role="img" aria-label="Two consecutive leaves in September 1752: Wednesday the second and Thursday the fourteenth.">
      <path d="M16 20h389v124l-19 11-17-6-29 8-29-5H16Z" fill="#8d7451" stroke="#413322" stroke-width="4"/>
      <path d="M27 28h174v114l-12-4-18 7-16-4-31 8-12-6H27Z" fill="#ceb78a" stroke="#776042" stroke-width="2"/>
      <path d="M212 28h184v114l-17 5-12-5-23 6-15-3H212Z" fill="#d8c59a" stroke="#776042" stroke-width="2"/>
      <path d="M204 27v116m7-116v116" stroke="#614e35" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M41 71h147m37 0h152m-335 51h146m39 0h153" stroke="#856c47" opacity=".67"/>
      <g fill="#483526" font-family="Georgia" text-anchor="middle">
        <text x="114" y="57" font-size="16">WEDNESDAY</text><text x="301" y="57" font-size="16">THURSDAY</text>
        <text x="114" y="110" font-size="36">2</text><text x="301" y="110" font-size="36">14</text>
        <text x="208" y="164" fill="#d9bf91" font-size="16">SEPTEMBER · 1752</text>
      </g>
    </svg>`;
    return page;
  }
  function read(v) {
    if (!seen(v)) State.setFlag("history-found-"+v.id);
    const card = element("div");
    card.className="history-clipping";
    const saved=v.id==="lost-days"?[...v.clue,"Wednesday 2 September 1752 is followed by Thursday 14 September 1752."]:v.clue;
    if(v.id==="lost-days")card.append(calendarLeaves());
    card.append(...v.clue.map(row=>element("p",row)));
    const where = element("p","Filed at: "+ROOM_CONFIG[v.station].name+".");
    where.className="history-destination";
    card.append(where,FieldNotebook.excerptButton("history:"+v.id,v.title,saved));
    Popups.open({title:v.title,bodyEl:card,buttons:[{label:"Done"},{label:"My notebook",close:false,onClick:()=>Game.openFieldNotebook()}]});
  }
  function issue(v,i,onFiled) {
    const question = v.puzzles[i];
    if (!seen(v)) {
      const here = ROOM_CONFIG[v.shelf].name;
      Popups.open({title:v.title,bodyEl:element("p","The source is on the shelf in "+here+"."),buttons:[{label:"Back"}]});
      return;
    }
    const body = element("div");
    body.className="history-question";
    const title=element("p",question.ask), options=element("div"), status=element("p"), rail=element("ol");
    status.setAttribute("role","status");rail.className="history-rail";
    options.className="history-options";
    body.append(title);
    if (done(v,i)) { body.append(element("p","Already filed.")); Popups.open({title:v.title,bodyEl:body}); return; }
    const pool = question.options;
    const ordered = HistoryChoiceOrder.order(State.get().counts?.code,v.id,i,pool.length);
    const calendar=v.id==="lost-days"&&i===1;
    if(calendar){
      rail.classList.add("history-calendar-rail");
      rail.setAttribute("aria-label","Consecutive weekday slots");
    }
    const output = [];
    function paint() {
      if(calendar)rail.replaceChildren(...calendarWords.map((weekday,k)=>{
        const slot=element("li"),label=element("b",weekday),entry=element("span",output[k]===undefined?"Empty":pool[output[k]]);
        slot.append(label,entry);return slot;
      }));
      else rail.replaceChildren(...output.map(n=>element("li",pool[n])));
      [...options.children].forEach((b,k)=>{
        const active=output.includes(ordered[k]);
        b.setAttribute("aria-pressed",String(active));
      });
      ok.disabled = output.length !== question.key.length;
    }
    for (const n of ordered) options.append(btn(pool[n],()=>{
      if(question.mode==="choice") output.splice(0,output.length,n);
      else if(output.includes(n)) output.splice(output.indexOf(n),1);
      else if(output.length<question.key.length) output.push(n);
      status.textContent="";
      paint();
    }));
    const ok=btn("File",()=>{
      if (output.length!==question.key.length || done(v,i)) return;
      const result = question.mode==="set" ? output.every(n=>question.key.includes(n)) : output.every((n,k)=>n===question.key[k]);
      if (!result) { status.textContent = "That doesn’t match the record."; return; }
      State.setFlag("history-done-"+v.id+"-"+i);
      status.textContent="Filed.";
      onFiled();
      for(const n of options.children)n.disabled=true;
      ok.disabled=true;
      if(undo)undo.disabled=true;
    });
    const undo=question.mode==="choice"?null:btn("Undo",()=>{output.pop();status.textContent="";paint();});
    const footer=element("div");footer.className="history-options";
    if (undo) footer.append(undo);
    footer.append(ok);
    if (question.mode!=="choice") body.append(rail);
    body.append(options,footer,status);
    paint();
    Popups.open({title:v.title,bodyEl:body,buttons:[{label:"Back"},{label:"My notebook",close:false,onClick:()=>Game.openFieldNotebook()}],
      guide:{title:v.title,hints:["Look for the source on the archive shelf in "+ROOM_CONFIG[v.shelf].name+"."]}});
  }
  function inspect(room,id) {
    if(Investigation.trapped() || room!==State.get().room)return;
    const kind = id === "history-shelf" ? "shelf" : "station";
    const records=area(room,kind);
    if(!records.length)return;
    const body = element("div");
    body.className="history-index";
    for(const v of records){
      const node=element("section");
      if(kind==="shelf") node.append(btn(v.title,()=>read(v)));
      else {
        node.append(element("h3",v.title));
        for(let i=0;i<v.puzzles.length;i++){
          const label=v.puzzles[i].label;
          const trigger=btn(label+(done(v,i)?" · Filed":""),()=>issue(v,i,()=>{trigger.textContent=label+" · Filed";}));
          node.append(trigger);
        }
      }
      body.append(node);
    }
    Popups.open({title:kind==="shelf"?"ARCHIVE SHELF":"THE DATE FILE",bodyEl:body});
  }
  return {mount,inspect};
})();
