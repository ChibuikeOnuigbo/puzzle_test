"use strict";
const UnheardFloorArt=(H=>{
 const dark=[.21,.22,.27],stone=[.36,.31,.33],iron=[.33,.37,.40],wood=[.39,.31,.27],metal=[.66,.53,.32],
   wax=[.86,.78,.58],red=[.75,.26,.20],moss=[.37,.47,.40],colors={stone,iron,wood};
 const marker=[metal,[.68,.42,.30],[.42,.65,.65]];
 const practicals=Object.freeze([
   DreamPracticalLight.config({x:1.50,y:2.50,z:1.135,zone:[-1.41,3.59,-3.02,3.02],level:.61,phase:.8}),
   DreamPracticalLight.config({x:7.70,y:2.50,z:1.135,zone:[3.52,11.07,.98,2.80],level:.57,phase:2.0}),
   DreamPracticalLight.config({x:13.80,y:2.50,z:1.135,zone:[11.01,15.76,-3.02,3.02],level:.65,phase:3.2})
 ]);
 // Raised only enough to clear the floor's depth buffer. This is residue and
 // light ceramic litter, not collision geometry or a new route marker.
 const debris=[
   {x:2.67,z:.57,rx:.68,rz:.28,turn:.35},
   {x:6.61,z:-2.54,rx:.62,rz:.17,turn:.02},
   {x:10.00,z:2.51,rx:.55,rz:.15,turn:-.09},
   {x:12.23,z:1.02,rx:.57,rz:.23,turn:-.46}
 ];
 function surfaceWear(s,quad,quality){
   const circles=[.62,.96,.76,1,.67,.82,.95,.58,.92,.72,.87,.59];
   const outer=[[.18,.118,.126],[.23,.127,.129],[.27,.132,.14]];
   const inner=[[.27,.090,.095],[.30,.11,.115],[.24,.103,.108]];
   const dot=(d,u,v,y)=>[d.x+u*Math.cos(d.turn)-v*Math.sin(d.turn),y,d.z+u*Math.sin(d.turn)+v*Math.cos(d.turn)];
   function triangle(c,a,b,e){quad(c,a,b,e,e);}
   for(const [j,d] of debris.entries()){
     if(quality==="low"&&j%2)continue;
     const room=H.roomAt(s,d.x,d.z);
     // Rotate the blemish, but keep the rendered polygons inside their own
     // room just as the main floor flat does.
     const emit=(c,a,b,e)=>{
       if([a,b,e].every(p=>H.roomAt(s,p[0],p[2])===room))triangle(c,a,b,e);
     };
     const point=(i,f,y)=>{
       const a=Math.PI*(i%12)/6,r=circles[(i+j)%12]*f;
       return dot(d,r*d.rx*Math.cos(a),r*d.rz*Math.sin(a),y);
     };
     for(let i=0;i<12;i++){
       emit(outer[i%3],dot(d,0,0,.009),point(i,1,.009),point(i+1,1,.009));
       if(quality!=="low")emit(inner[(i+j)%3],dot(d,-.04,.012,.012),point(i,.66,.012),point(i+1,.66,.012));
     }
     if(quality==="low")continue;
     const flakes=quality==="high"?22:8;
     for(let i=0;i<flakes;i++){
       const u=((i*71+j*31)%99-49)*d.rx*.027,v=((i*47+j*23)%91-45)*d.rz*.025;
       const k=.012+(i%6)*.007, tint=i%6===0?[.36,.39,.40]:i%2?[.20,.10,.105]:[.41,.197,.161];
       emit(tint,dot(d,u,v,.016),dot(d,u+k,v+k*.4,.016),dot(d,u+k*.2,v+k,.016));
     }
     if(j===0||j===3){
       for(const [u,v,k] of [[.47,.14,.071],[.36,.21,.038],[.67,.05,.044]]){
         emit([.19,.176,.172],dot(d,u-.025,v,.013),dot(d,u+k+.04,v+.022,.013),dot(d,u+k*.8,v+k,.013));
         emit([.55,.52,.46],dot(d,u,v,.022),dot(d,u+k,v-.013,.022),dot(d,u+k*.67,v+k*.8,.025));
         emit([.36,.41,.415],dot(d,u,v,.024),dot(d,u+k*.6,v+.001,.024),dot(d,u+k*.59,v+k*.4,.025));
       }
     }
   }
 }
 function decorate(s,quad){
   const floor=(c,x,z,X,Z,y=.013)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const face=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   function box(b,c){
     const v=(x,y,z)=>[x?b.x1:b.x0,y?b.y1:b.y0,z?b.z1:b.z0];
     for(const [tone,q] of [
       [1,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[.83,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],
       [.75,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[.72,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
       [.88,[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]],[.65,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]
     ])quad(c.map(k=>k*tone),...q.map(a=>v(...a)));
   }
   const solid=(x,y,z,X,Y,Z,c)=>box({x0:x,y0:y,z0:z,x1:X,y1:Y,z1:Z},c);
   function stroke(c,a,b,k,z){
     const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,v=-(b[1]-a[1])*k/d,w=(b[0]-a[0])*k/d;
     quad(c,[a[0]+v,a[1]+w,z],[b[0]+v,b[1]+w,z],[b[0]-v,b[1]-w,z],[a[0]-v,a[1]-w,z]);
   }
   function glyphParts(id,r){
     if(id===0)return Array.from({length:12},(_,i)=>{
       const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
       return [[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(b)*r,Math.sin(b)*r]];
     });
     if(id===1)return [[[-r,r],[0,-r]],[[0,-r],[r,r]]];
     return [[[-r,r],[0,.13*r]],[[r,r],[0,.13*r]],[[0,.13*r],[0,-r]]];
   }
   function glyph(c,id,x,y,z,r=.071){
     for(const [a,b] of glyphParts(id,r))stroke(c,[x+a[0],y+a[1]],[x+b[0],y+b[1]],r*.16,z);
   }
   function sideGlyph(c,id,x,y,z,r){
     for(const [[az,ay],[bz,by]] of glyphParts(id,r)){
       const k=r*.15,t=Math.hypot(bz-az,by-ay)||1,w=(bz-az)*k/t,v=-(by-ay)*k/t;
       quad(c,[x,y+ay+w,z+az+v],[x,y+by+w,z+bz+v],[x,y+by-w,z+bz-v],[x,y+ay-w,z+az-v]);
     }
   }
   surfaceWear(s,quad,Settings.get("quality"));
   for(const b of H.visibleVolumes(s))box(b,colors[b.material]);
   if(s.filed){
     const E=H.serviceExit;
     for(let i=0;i<5;i++)floor(wood,-1.18+i*.25,E.z+.07,-1.105+i*.25,E.Z-.07,.018);
     solid(-1.28,0,E.z+.14,-1.17,.13,E.Z-.15,iron);
     solid(-1.21,1.78,E.z+.17,-1.14,1.97,E.z+.39,metal);
     solid(-1.13,1.81,E.z+.20,-1.10,1.94,E.z+.36,wax);
   }
   for(const side of ["north","south"])for(const g of H.gates[side]){
     if(side===s.closed)for(let y=.20;y<2.87;y+=.28){
       const c=Math.round(y*100)%2?metal:iron;
       for(const X of [g.x0-.006,g.x1+.006])quad(c,[X,y,g.z0+.045],[X,y,g.z1-.045],[X,y+.032,g.z1-.045],[X,y+.032,g.z0+.045]);
     }else solid(g.x0,2.34,g.z0,g.x1,2.90,g.z1,iron);
   }
   for(let i=0;i<21;i++){
     const x=3.94+i*.322;
     floor(i%4===0?metal:moss,x,-2.54,x+.065,-1.20,.016);
     floor(i%4===0?metal:iron,x,1.20,x+.065,2.53,.016);
   }
   for(let i=0;i<35;i++){
     const z=-2.42+i*.138;floor(iron,14.40,z,14.57,z+.043,.014);
   }
   for(const {x,y,z} of practicals){
     solid(x-.025,y+.14,z-.022,x+.025,2.90,z+.022,iron);
     solid(x-.15,y+.05,z-.135,x+.15,y+.17,z+.135,metal);
     solid(x-.12,y+.02,z-.115,x+.12,y+.05,z+.115,wax);
   }
   // Separately mounted dispatch plaque. The cue is in the notches,
   // before any travel, regardless of vision zoom or the sound setting.
   face(metal,.76,1.24,2.34,2.22,2.532);
   face(dark,.81,1.30,2.29,2.16,2.527);
   for(const id of [0,1,2]){
     const q=H.fittings["file"+id];
     face(s.samples===7?metal:iron,q.x-.095,q.y-.116,q.x+.095,q.y+.116,2.515);
     glyph(marker[id],id,q.x,q.y,2.508);
   }
   for(let j=0;j<s.edition.wanted;j++)face(wax,1.37+j*.14,1.91,1.440+j*.14,2.062,2.515);
   solid(1.11,1.36,2.48,1.94,1.45,2.52,s.filed?moss:wood);
   if(s.filed)face(wax,1.24,1.331,1.92,1.48,2.471);
   for(const q of [H.fittings.north,H.fittings.south]){
     const t=q.z<0?1:-1;
     face(iron,q.x-.12,.88,q.x+.12,1.86,q.z-t*.04);
     for(let k=0;k<6;k++)face(k%2?metal:dark,q.x-.035,1.24+k*.08,q.x+.035,1.29+k*.08,q.z);
     solid(q.x-.103,1.10,q.z-.09,q.x+.103,1.21,q.z+.09,s.closed===q.name?red:metal);
   }
   for(const p of H.pads){
     floor(iron,p.x-.34,p.z-.33,p.x+.34,p.z+.33,.017);
     floor(marker[p.id],p.x-.25,p.z-.24,p.x+.25,p.z+.24,.023);
     floor(dark,p.x-.21,p.z-.19,p.x+.21,p.z+.19,.029);
     if(s.samples&(1<<p.id))for(let i=0;i<s.edition.rhythm[p.id];i++)floor(wax,p.x-.14+i*.115,p.z-.12,p.x-.083+i*.115,p.z+.13,.035);
     const wallZ=p.z;
     const u=14.524,m=marker[p.id];

     if(s.samples&(1<<p.id))for(let i=0;i<s.edition.rhythm[p.id];i++){
       const z=wallZ-.19+i*.141;
       quad(wax,[u-.01,1.59,z],[u-.01,1.59,z+.061],[u-.01,1.74,z+.061],[u-.01,1.74,z]);
     }
     // Shape and direction match the plaque; hue and audio are redundant.
     sideGlyph(m,p.id,u-.014,1.409,wallZ,.118);
   }
   for(let i=0;i<5;i++)floor(metal,-.97+i*.20,H.passage.z+.12,-.91+i*.20,H.passage.Z-.12,.019);
   solid(-.39,2.31,H.passage.center-.17,-.21,2.43,H.passage.center+.17,metal);
   solid(-.37,2.286,H.passage.center-.13,-.23,2.311,H.passage.center+.13,wax);
 }
 function sprite(id){
   const c=document.createElement("canvas");c.width=52;c.height=98;
   const p=c.getContext("2d"),edge=(id>>2)%8,phase=id%4,angle=edge*Math.PI/4;
   const high=Settings.get("quality")==="high",medium=Settings.get("quality")!=="low";
   const side=Math.round(Math.sin(angle)*6),head=1+Math.round(Math.cos(angle)*2),front=Math.cos(angle)>.32;
   const profile=Math.abs(Math.cos(angle))<=.32,back=Math.cos(angle)<-.32,turn=side<0?-1:1;
   const stride=[0,3,0,-3][phase],swing=[0,-2,0,2][phase];
   const shape=(color,coords)=>{
     p.fillStyle=color;p.beginPath();coords.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill();
   };
   const px=(color,x,y,w=1,h=1)=>{p.fillStyle=color;p.fillRect(x,y,w,h);};
   // Behind limbs first. Both contacts cover the same old 52 x 98 canvas.
   shape("#27262d",[[13,62],[37,61],[36+stride,92],[40+stride,95],[28+stride,96],[25,80],[21-stride,93],[13-stride,96],[5-stride,95],[9-stride,90]]);
   shape("#4b3d3a",[[24,72],[33,70],[31+stride,91],[27+stride,93],[25,85],[18-stride,94],[14-stride,94],[16,78]]);
   shape("#26252c",[[9,44],[18,31],[39,30],[44,42],[48+swing,67],[44+swing,73],[37,60],[37,79],[32,82],[28,76],[22,83],[17,79],[11,81],[13,61],[8-swing,72],[2-swing,67]]);
   shape("#4e4748",[[16,34],[21,27],[36,31],[43,48],[43+swing,66],[37+swing,68],[32,53],[35,73],[31,80],[27,76],[22,81],[16,76],[11,79],[16,54],[9-swing,66],[5-swing,65],[8,47]]);
   const seam=back?29:(profile?26+turn*3:27);
   shape("#7c6760",[[18,34],[22,31],[33,33],[36,46],[seam,57],[30,72],[23,72],[23,56],[18,68],[15,62],[17,49]]);
   shape("#564845",[[37,43],[41,52],[42+swing,66],[37+swing,68],[34,56]]);
   shape("#907068",[[10-swing,54],[13-swing,57],[9-swing,68],[5-swing,69],[5-swing,64]]);
   shape("#54433e",[[41+swing,66],[45+swing,66],[44+swing,72],[39+swing,74],[37+swing,70]]);
   shape("#1b2027",[[20,76],[23,80],[21,84],[16,84],[16,80]]);
   // The hood turns as separate front, profile and back planes.
   shape("#302c31",[[13+side,13],[18+side,6],[28+side,4],[38+side,11],[41+side,19],[35+side,31],[25+side,35],[14+side,30],[11+side,21]]);
   shape("#655456",[[14+side,15],[20+side,7],[30+side,6],[38+side,14],[37+side,23],[33+side,29],[22+side,32],[15+side,28]]);
   if(front){
     shape("#d0bb98",[[18+side,17+head],[22+side,12+head],[31+side,12],[35+side,17],[34+side,25],[29+side,29],[21+side,26]]);
     shape("#a38573",[[19+side,21],[22+side,25],[28+side,28],[33+side,24],[32+side,27],[28+side,31],[21+side,28]]);
     px("#343039",21+side,19,4,2);px("#343039",29+side,19,3,2);
     px("#655454",25+side,25,5,1);
     if(medium){
       shape("#7f605b",[[30+side,13],[27+side,16],[29+side,18],[26+side,22],[28+side,20],[30+side,18],[29+side,16],[32+side,13]]);
       px("#58373c",29+side,25,2,2);px("#61403e",28+side,27,2,2);
     }
     if(high){
       const drop=[2,3,5,3][phase];
       px("#4d2f36",29+side,27,1,drop);px("#8c5551",29+side,27,1,1);
       px("#dfc8a4",22+side,14,3,1);px("#d5b99a",33+side,21,1,2);
     }
   }else if(profile){
     const x=turn>0?35+side:17+side;
     shape("#ae987e",[[x-turn*3,14],[x+turn*2,17],[x+turn*5,22],[x+turn*2,25],[x+turn,29],[x-turn*3,28]]);
     px("#473a3f",turn>0?x:x-2,19,2,2);
     if(high)px("#613c40",x,25,1,4);
   }else{
     shape("#59474e",[[20+side,11],[27+side,8],[32+side,11],[35+side,20],[29+side,30],[22+side,30],[17+side,22]]);
     if(medium)for(let i=0;i<6;i++)px("#a08880",25+side+(i%2),12+i*2,2,1);
   }
   shape("#ad8a73",[[14,49],[36,47],[38,49],[36,51],[16,53],[14,52]]);
   px("#473933",24,49,7,6);px("#c49975",24,49,7,1);px("#876850",30,50,1,4);
   if(medium){
     for(let i=0;i<7;i++){px(i%2?"#ae9181":"#393234",19+(i*9)%15,38+i*5,2,1);}
     px("#695553",37+swing,68,3,2);px("#ad8a71",8-swing,66,2,1);
   }
   if(high){
     for(let i=0;i<42;i++){
       const x=17+(i*31%18),y=37+(i*11%36);
       px(i%4?"#5e49485a":"#d7b69f69",x,y,1,1);
     }
     px("#322e35",14-stride,93,5,1);px("#302b30",29+stride,94,6,1);
   }
   return c;
 }
 const mesh=Object.freeze({layout:H.layout,floor:H.roomAt,practicals,noBellFixtures:true,panels:{},decorate,sprite,contactShadow:true,spriteSize:[.48,2.05],
   angle:(v,e)=>((Math.round((Math.atan2(v.x-e.position.x,v.z-e.position.z)-(e.facing||0))/(Math.PI/4))+8)%8)*4+
       (e.frozen?0:Math.floor((e.stride||0)*5)%4),
   palette:{ground:[.33,.31,.28],wall:[.42,.37,.39],ash:[.27,.25,.30],trim:[.26,.25,.29],copper:[.57,.45,.30]},
   sky:[.025,.021,.029],signature:s=>[s.closed,s.samples,s.filed,s.edition.wanted,s.edition.rhythm,Settings.get("quality")].join("/")});
 const ink=["#c8aa73","#c78967","#83afaf"],svgGlyph=(id,x,y,r)=>{
   const d=id===0?"M"+(x-r)+" "+y+"a"+r+" "+r+" 0 1 0 "+(2*r)+" 0a"+r+" "+r+" 0 1 0 "+(-2*r)+" 0":
     id===1?"M"+(x-r)+" "+(y-r)+"l"+r+" "+(r*2)+" "+r+" "+(-2*r):
       "M"+(x-r)+" "+(y-r)+"l"+r+" "+r+" "+r+" "+(-r)+"m"+(-r)+" "+r+"v"+r;
   return '<path d="'+d+'" fill="none" stroke="'+ink[id]+'" stroke-width="3"/>';
 };
 const lamps=(count,x,y)=>Array.from({length:count},(_,i)=>'<rect x="'+(x+i*14)+'" y="'+y+'" width="8" height="16" rx="2" fill="#d9bc86"/>').join("");
 const nativeButton='<rect x="1143" y="597" width="94" height="65" rx="4" fill="#392e2c" stroke="#a28463" stroke-width="3"/><path d="M1167 622l19-10 19 10v15l-19 12-19-12zm0 0 19 11 19-11m-19 11v16" fill="none" stroke="#d6b482" stroke-width="2"/>';
 function map(s,at,hs){
   let out="",hits="";
   const q=(x,z)=>[117+x*65,353+z*49],pos=id=>q(...H.nodes[id]);
   const moveNames={entry:"Return to the landing",northDoor:"Walk to the north shutter",northCover:"Walk under the low stone",northEnd:"Follow the north track",fork:"Turn into the witness bay",pad0:"Step on Ring",pad1:"Step on Notch",pad2:"Step on Fork",turn:"Turn toward the south track",southEnd:"Enter the south track",southDoor:"Cross the south shutter",press:"Approach the dispatch plaque"};
   const add=(id,x,y,w,h,label,draw)=>{
     out+='<g id="v_unheard_'+id+'">'+draw+'</g>';
     hits+=hs("unheard-"+id,x,y,w,h,label,"v_unheard_"+id);
   };
   for(const b of H.layout){
     if(!H.roomAt(s,(b.x0+b.x1)*.5,(b.z0+b.z1)*.5))continue;
     const [x,y]=q(b.x0,b.z0),[X,Y]=q(b.x1,b.z1);
     out+='<rect x="'+x+'" y="'+y+'" width="'+(X-x)+'" height="'+(Y-y)+'" fill="'+(b.room==="north"?"#5b514a":"#676052")+'" stroke="#857363" stroke-width="4"/>';
   }
   for(const b of H.visibleVolumes(s)){
     const [x,y]=q(b.x0,b.z0),[X,Y]=q(b.x1,b.z1);
     out+='<rect x="'+x+'" y="'+y+'" width="'+(X-x)+'" height="'+(Y-y)+'" fill="'+(b.y0>1.72?"#514a42":"#393137")+'" stroke="#9a8064" stroke-width="2" opacity="'+(b.y0>1.72?.57:.98)+'"/>';
   }
   for(const p of H.pads){
     const [x,y]=q(p.x,p.z);
     out+='<circle cx="'+x+'" cy="'+y+'" r="20" fill="#32282b" stroke="#a08e75" stroke-width="2"/>'+svgGlyph(p.id,x,y,8);
     if(s.samples&(1<<p.id))out+=lamps(s.edition.rhythm[p.id],x-15,y+25);
   }
   const [x,y]=pos(at);
   out+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#e8cd9b" stroke="#2e2427" stroke-width="4"/>';
   if(s.actor){
     const [x,y]=q(s.actor.x,s.actor.z);
     out+='<path d="M'+x+' '+(y-9)+'l9 9-9 9-9-9Z" fill="#ae7865" stroke="#342831" stroke-width="2" aria-hidden="true"/>';
   }
   for(const id of H.links[at]){
     if(!H.clear(s,H.point(at),H.point(id)))continue;
     const [X,Y]=pos(id);
     const onPad=id.startsWith("pad");
     add("walk-"+id,X-22,Y-20,44,40,moveNames[id],'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="#e2ba8c" stroke-width="2" stroke-dasharray="4 6"/>'+
        (onPad?svgGlyph(Number(id.at(-1)),X,Y,8):'<circle cx="'+X+'" cy="'+Y+'" r="12" fill="#939780" stroke="#372c2d" stroke-width="3"/>'));
   }
   if(at==="entry")add("out",63,519,89,120,"Return to the Tide Cabinet",'<path d="M73 634V556Q77 521 111 526q33 2 35 30v78Z" fill="#292122" stroke="#94775f" stroke-width="5"/>');
   const panel='<rect x="216" y="538" width="258" height="100" rx="3" fill="#352c2d" stroke="#93765f" stroke-width="4"/>'+lamps(s.edition.wanted,321,552);
   out+=panel;
   for(let i=0;i<3;i++){
     const cx=267+i*78,sim=svgGlyph(i,cx,603,12);
     if(at==="press"&&s.samples===7&&!s.filed)add("file"+i,cx-27,578,54,53,"File the "+H.names[i].toLowerCase()+" tread",sim);
     else out+=sim;
   }
   if(s.filed)out+='<rect x="508" y="553" width="144" height="62" fill="#bda27b" stroke="#776049" stroke-width="4"/><path d="M526 573h107m-96 15h69" stroke="#554438" stroke-width="4"/>';
   const lever=(x,on)=>'<rect x="'+x+'" y="555" width="86" height="50" fill="#373034" stroke="#94735b" stroke-width="4"/><path d="M'+(x+38)+' 579l19-14m-19 14h-17" stroke="'+(on?"#c27d67":"#c8aa73")+'" stroke-width="5"/>';
   if(at==="northDoor")add("north",710,552,86,58,"Pull the north shutter chain",lever(710,s.closed==="north"));
   if(at==="press")add("south",710,552,86,58,"Pull the south shutter chain",lever(710,s.closed==="south"));
   if(s.filed&&at==="entry"&&DressersDoubleRoom.available()){
     // This is the upstream map, so the opening is plotted at the real
     // west end of the short passage rather than drawn over the rail.
     const [bx,by]=q(-.47,H.serviceExit.center);
     out+=`<g id="v_dd-entry"><path d="M${bx-15} ${by-21}h31v42h-31Z" fill="#514234" stroke="#bb986a" stroke-width="2.5"/>
         <path d="M${bx-9} ${by-14}h20v28h-20Z" fill="#211e1b"/>
         <path d="M${bx+10} ${by}h14" stroke="#967b55" stroke-width="2"/></g>`;
     hits+=hs("dd-entry",bx-18,by-26,52,52,"Follow the open side passage to the dresser","v_dd-entry");
   }
   add("world",1140,594,101,70,"Walk the Unheard Floor in first person",nativeButton);
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-unheard-map="'+at+'"><defs><radialGradient id="unheardWall"><stop stop-color="#4c3e3b"/><stop offset="1" stop-color="#272226"/></radialGradient></defs>'+
     '<g id="layer-back"><rect width="1280" height="720" fill="url(#unheardWall)"/><path d="M65 159h1146v354H65Z" fill="#241f22" stroke="#675a50" stroke-width="4"/></g><g id="layer-mid">'+out+'</g><g id="layer-front"></g><g id="hotspots">'+hits+'</g></svg>';
 }
 function arrival(){
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#3b3036"/><path d="M0 720l435-265h439l406 265" fill="#302927"/><path d="M307 720l229-265m481 265L750 455" stroke="#6d5545" stroke-width="7"/></g><g id="layer-mid">'+
      '<path d="M444 478V154l35-44h147l35 44v324h-24V166l-25-28H490l-24 28v312Z" fill="#615453" stroke="#88715c" stroke-width="5"/><path d="M674 478V154l35-44h147l35 44v324h-24V166l-25-28H720l-24 28v312Z" fill="#615453" stroke="#88715c" stroke-width="5"/><path d="M502 476V202h103v274M729 476V202h107v274" fill="#261d22"/></g><g id="layer-front"></g></svg>';
 }
 return {surfaceWear,mesh,map,arrival};
})(UnheardFloor);
