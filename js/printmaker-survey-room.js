"use strict";
const PrintmakerRoom=(()=>{
 const M=PrintmakerSurvey(HouseDirector),A=PrintmakerArt,key="printmaker-survey",home="absump";
 const ids={stair:"pmstair",atelier:"pmatelier",ledger:"pmledger",gantry:"pmgantry",plate:"pmplate",hold:"pmhold",dry:"pmdry",wet:"pmwet",archive:"pmarchive"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const here=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),edition=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&CallerRoom.done();
 const done=()=>State.flag(key)?.sealed===true;
 const state=(r=here())=>({...M.fresh(),...State.flag(key),room:r||"stair"});
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>M.graph(state()).d.reachable(state().room,state().opened?["bond"]:[]).has(r)).map(([,id])=>id):[];
 const linked=(from,to)=>{
   if(!enabled())return false;
   if(from===home)return to===ids.stair;
   if(to===home)return from===ids.stair;
   return owns(from)&&owns(to)&&M.travel(state(lookup[from]),lookup[to]);
 };
 const note="Mara put a fixed landing below both reliefs. The office copied the movable staircase and left her landing off both plans.";
 const receipt=()=>done()?"<p>"+note+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Printmaker’s Survey</h3>'+receipt()+"</section>":"";
 const objective=()=>here()&&!done()?"Take both relief impressions":"";
 const hints=[
   "Keep the roller from the Atelier and the pressed linen from the lower table.",
   "The pin sets the starting shape and which way it turns. The drainage cuts tell how many shapes to move.",
   "Print the upper bank first. Downstairs, the punched dots tell how much farther the lower bank moves clockwise. Keep the landing behind the print."
 ];
 const homeArt=()=>enabled()?A.homeArt():"";
 const homeSpot=hs=>enabled()?hs("pm-enter",864,359,311,137,"Walk through the printmaker’s low opening","v-pm-enter"):"";
 const save=s=>State.setFlag(key,s);
 const draw=()=>{Rooms.render();Game.refreshHUD();};
 function go(r){
   const to=r==="home"?home:ids[r];
   if(Popups.count()||Rooms.transitioning()||!to||!linked(State.get().room,to))return;
   Rooms.goto(to);
 }
 function modal(title,b){
   return Popups.open({title,bodyEl:b,className:"work-panel",...Game.puzzleGuide({title:"The Printmaker’s Survey",hints})});
 }
 function read(n){
   if(Popups.count()||Rooms.transitioning()||!here())return;
   const s=state();if(!M.look(s,n))return;save(s);
   const d=M.design(edition()),b=document.createElement("div");
   b.className="printmaker-panel";b.dataset.pmClue=n;
   const words=n==="pin"?("The pin touches the "+A.shapes[d.row]+". "+(d.inward?"Trace toward the folded edge. Reverse direction.":"Trace away from the folded edge. Follow the clockwise marks.")):
    (d.notches+(d.notches===1?" drain cut":" drain cuts")+" for the upper press. "+d.lowerTurns+(d.lowerTurns===1?" round punch":" round punches")+" to move clockwise again on the lower press.");
   b.innerHTML=A.sheet(d,n)+'<details><summary>Read the paper</summary><p>'+words+'</p></details>';
   modal(n==="pin"?"The pin’s impression":"The drainage cuts",b);
 }
 function act(id){
   if(Popups.count()||Rooms.transitioning()||!here())return;
   const s=state(),out=id==="join"?M.join(s):id==="unjam"?M.unjam(s):id==="imprint"?M.imprint(s,edition()):id==="seal"?M.seal(s):M.take(s,id);
   if(!out)return;
   save(s);draw();
   if(id==="seal"){AudioM.discover();State.setCheckpoint(note);RoomFeedback.show(note);}
   else AudioM.woodCatch();
 }
 function bench(){
   if(!here()||Popups.count()||Rooms.transitioning())return;
   const s=state();if(!s.joined)return;
   const b=document.createElement("div");b.className="printmaker-panel";b.dataset.pmBench="";
   const title=s.opened?"Reprint a known arch":s.records.length?"The lower press":"The upper press";
   let lamp=false;
   b.innerHTML='<svg viewBox="0 0 300 115" aria-label="The press lamp and three relief marks" role="img"><rect width="300" height="115" fill="#2c2527"/>'+
     '<path d="M44 30h212v65H44Z" fill="#776049"/><path data-pm-beam d="M154 22L32 95h242Z" fill="#e9c987" opacity=".05"/>'+
     A.stops.map((_,i)=>A.ink(i,78+72*i,69,1)).join("")+'</svg>'+
     (s.opened?"":'<button type="button" class="btn small" data-pm-lamp aria-pressed="false">Tilt the lamp</button>')+
     '<div class="work-options">'+A.stops.map((r,i)=>'<button type="button" class="btn small" data-pm-bank="'+r+'"'+(s.opened&&!s.records.includes(r)?" hidden":"")+'>'+
     '<svg viewBox="0 0 38 38" aria-hidden="true">'+A.ink(i,19,19,.86)+'</svg><span class="sr-only">'+A.shapes[i]+'</span></button>').join("")+'</div><p role="status"></p>';
   b.addEventListener("click",e=>{
    const btn=e.target.closest("button");if(!btn)return;
    if(btn.hasAttribute("data-pm-lamp")){
      lamp=!lamp;btn.setAttribute("aria-pressed",String(lamp));b.querySelector("[data-pm-beam]").setAttribute("opacity",lamp?".69":".05");
      return;
    }
    const mark=btn.dataset.pmBank;if(!mark)return;
    const out=s.opened?M.reprint(s,mark):M.align(s,mark,edition(),lamp);
    if(out==="aligned"||out==="restored"){
      save(s);Popups.close(handle);draw();AudioM.creakDoor();RoomFeedback.show("The new arch takes the light.");return;
    }
    if(["miss","clamped"].includes(out))save(s);
    const finding={unready:"Check both impressions and tilt the lamp.",miss:"The pressure runs off the relief.",clamped:"The press catches. Release it in the Atelier.","wrong-bank":"The other table seats this plate.","protect-record":"The original still needs that route."};
    b.querySelector("[role=status]").textContent=finding[out]||"That route won’t hold.";
   });
   const handle=modal(title,b);
 }
 function scene(hs){
   return A.scene(here(),state(),hs,{enabled:enabled(),link:r=>linked(State.get().room,r==="home"?home:ids[r]),entry:here()==="archive"?FixedLandingRoom.entry(hs):null});
 }
 const actions={"pm-enter":()=>go("stair"),"pm-pin":()=>read("pin"),"pm-drain":()=>read("drain"),"pm-bench":bench,
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["pm-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["roller","linen","join","imprint","record","seal","unjam"].map(n=>["pm-"+n,()=>act(n)]))};
 const archivePreview=()=>A.scene("archive",state("archive"),()=>"",{enabled:false,link:r=>r==="plate"});
 return {enabled,owns,linked,listed,done,archivePreview,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene};
})();
