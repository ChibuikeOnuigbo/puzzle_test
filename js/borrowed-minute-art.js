/* An authored room, drawn from the same coordinates used by the relay. */
"use strict";
const BorrowedMinuteArt=(B=>{
 const R=(x,y,w,h,ink,line="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+ink+'" stroke="'+line+'" stroke-width="'+sw+'"/>';
 const P=(d,fill,stroke="none",w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,rx,ry,ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+ink+'"/>';
 const px=(x,z)=>640+x*(145-z*11),py=z=>610-z*80;
 const put=(p)=>'translate('+px(p.x,p.z).toFixed(2)+' '+py(p.z).toFixed(2)+') scale('+(1-p.z*.07).toFixed(3)+')';
 const rail=points=>points.map(([x,z])=>px(x,z)+' '+py(z)).join('L');
 function doorway(room,receiver,x,y,w,h,passive=false){
   const clip="bm-"+receiver;
   return '<g id="'+clip+'-door" data-wall-frame="'+[x,y,w,h]+'"><defs><clipPath id="'+clip+'">'+R(x+10,y+10,w-20,h-10,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,receiver==="annex"?"url(#us-metal)":"url(#bm-timber)","#221e21",5)+
     R(x+10,y+10,w-20,h-10,"#242324","#6b5741",1)+
     (!passive?DoorwayView.slot(room,{x:x+10,y:y+10,width:w-20,height:h-10},{cut:clip}):"")+
     P('M'+(x+1)+' '+(y+h-3)+'h'+(w-2),"none","#a28359",4)+'</g>';
 }
 const entrance=(hs,visible)=>visible?{art:doorway(B.room,"annex",164,169,154,324),
   hot:hs("bm-enter",164,169,154,324,"Walk through the open relay-room doorway","bm-annex-door")}:{art:"",hot:""};
 const defs=`<defs>
    <linearGradient id="bm-wall" x2="12%" y2="100%"><stop stop-color="#57493e"/><stop offset=".55" stop-color="#423d37"/><stop offset="1" stop-color="#35332f"/></linearGradient>
    <linearGradient id="bm-floor" x1="0%" y1="0%" x2="21%" y2="100%"><stop stop-color="#625750"/><stop offset="1" stop-color="#2d282a"/></linearGradient>
    <linearGradient id="bm-timber" x2="30%" y2="100%"><stop stop-color="#9b7554"/><stop offset=".48" stop-color="#66503f"/><stop offset="1" stop-color="#352b28"/></linearGradient>
    <linearGradient id="bm-iron" x2="19%" y2="100%"><stop stop-color="#777463"/><stop offset=".55" stop-color="#504c43"/><stop offset="1" stop-color="#25272a"/></linearGradient>
    <linearGradient id="bm-paper" x2="72%" y2="100%"><stop stop-color="#cab08c"/><stop offset="1" stop-color="#9a7960"/></linearGradient>
    <radialGradient id="bm-lamp"><stop stop-color="#f4c083" stop-opacity=".49"/><stop offset=".54" stop-color="#d2985b" stop-opacity=".12"/><stop offset="1" stop-color="#805338" stop-opacity="0"/></radialGradient>
    <pattern id="bm-grain" width="130" height="106" patternUnits="userSpaceOnUse"><path d="M8 26l30-2 13 3 41-2M82 43h29m-73 35 42-4 19 3m-91 17 14-3" fill="none" stroke="#a08366" stroke-opacity=".22"/></pattern>
  </defs>`;
 function room(q,passive){
   let out=R(0,0,1280,720,"#30272a")+P("M0 0l132 75v166L0 675Zm1280 0-132 75v166l132 434Z","#322d2c","#292424",4)+
    R(132,75,1016,202,"url(#bm-wall)")+
    P("M132 277h1016L1280 678v42H0v-42Z","url(#bm-floor)","#332a27",4);
   for(const x of [-3.7,-2.5,-1.3,0,1.3,2.5,3.7])out+=P("M"+rail([[x,-1.1],[x,4.9]]),"none","#3b3432",2.2);
   for(const z of [-.65,.30,1.22,2.14,3.06,3.98,4.9])out+=P("M"+rail([[-4.9,z],[4.9,z]]),"none","#312b2c",3);
   out+=P("M134 271h1013m-1043 24h1075","none","#77604b",4);
   if(q!=="low")out+=R(132,76,1016,137,"url(#bm-grain)")+R(30,276,1220,439,"url(#bm-grain)");
   for(const x of [498,784]){
     out+=P("M"+x+" 32v106m-19 0h38l10 14-2 8h-51l-2-8Z","url(#bm-iron)","#2f2724",3)+
      E(x,156,24,4,"#d8ae77")+E(x,320,230,283,"url(#bm-lamp)");
   }
   if(q==="high")for(let i=0;i<48;i++){
     const x=29+(i*99)%1210,y=257+(i*73)%435;
     out+=P("M"+x+" "+y+"l"+(4+i%22)+" -2m-2 2 4 1","none",i%4?"#665246":"#2e2827",.8);
   }
   // Fixed drive ribs follow each physical edge; there is no direct crossing through the central housing.
   for(const id of Object.keys(B.links))for(const to of B.links[id]){
     if(to<id||id==="pocket"||to==="pocket")continue;
     const a=B.marks[id],b=B.marks[to];
     out+=P("M"+rail([a,b]),"none","#37352d",32)+P("M"+rail([a,b]),"none","#76624e",2);
   }
   out+=P("M608 414l12-7h35l17 104-17 10h-44Z","url(#bm-iron)","#332a2a",3)+
       P("M620 420h32l8 86h-42Z","url(#bm-timber)","#69533d",2)+P("M626 426l-1 68m22-61 5 64","none","#958369",1.2);
   const ret=doorway(B.home,"return",164,89,121,188,passive);
   return out+ret;
 }
 const plateGlyph=(kind,ink)=>kind==="echo"?
   P("M-20 0q10-18 20 0t20 0m-27 4 7 7 7-7","none",ink,2.8):
   P("M-18 0h36m-25-8v16m14-16v16","none",ink,2.8);
 function plate(name,kind){
   return '<g transform="'+put(B.node(name))+'" data-bm-plate="'+kind+'">'+
     E(2,8,65,21,"#2c2422")+P("M-58-18h116l13 25-10 13H-60l-12-13Z","url(#bm-iron)","#302525",4)+
     '<g data-bm-plate-deck>'+P("M-47-12h94L58 7H-58Z","#635e4d","#a38a67",2)+
     P("M-42-8h84m-2 11h-80","none","#aa9575",1)+plateGlyph(kind,"#ecc99b")+
     E(-52,6,2.7,2,"#c09c70")+E(52,6,2.7,2,"#c09c70")+'</g></g>';
 }
 function foot(kind){
   const echo=kind==="echo",c=echo?"#9cbcbc":"#746051",r=echo?"#c4d4be":"#ab8c6d";
   return '<g data-bm-figure="'+kind+'" transform="'+put(B.node("desk"))+'" opacity="'+(echo?0:1)+'">'+
     E(0,5,26,9,echo?"#567371":"#211c1d")+
     P("M-8-27l-5 24 7 4L0-13 4-1h9L8-24Z",c,"#342a2e",2)+
     P("M-9-47q6-12 17-1l7 20-17 7-14-10Z",c,"#463d39",2)+
     E(0,-55,9,11,r)+P("M-10-56q7-15 16-9l8 7q-13-3-24 2Z",echo?"#75a4a0":"#403136","#403136",2)+'</g>';
 }
 function bench(){
   return P("M460 657l27-25h266l34 25-10 38H475Z","url(#bm-timber)","#342521",4)+
    P("M500 650h233l26 27H484Z","url(#bm-iron)","#8b7159",2)+
    P("M562 638h90l10 38h-108Z","#28272c","#8a7058",2)+
    E(531,659,14,9,"#492d30")+E(531,659,7,4,"#ad6552")+E(687,656,15,9,"#6d5d44")+
    P("M683 651l10 5-10 5Z","#d5ad7a")+P("M739 653h12v10h-12Z","#b29779")+
    P("M526 658h-21m205 0h20","none","#a88f6c",2)+
    '<path data-bm-needle d="M571 661h0" fill="none" stroke="#d4a46e" stroke-width="4"/>'+
    '<text x="618" y="692" fill="#e0c2a4" text-anchor="middle" font-size="14" data-bm-status>Spool empty</text>';
 }
 function scene(s,hs,q,passive=false){
   const id=(name,x,y,w,h,desc)=>passive?"":hs("bm-"+name,x,y,w,h,desc,"v_bm-"+name);
   const at=(name,w,h,desc)=>{
     const [x,z]=B.marks[name];return id("walk-"+name,px(x,z)-w/2,py(z)-h/2,w,h,desc);
   };
   const nav={desk:"Walk back to the relay",leftbend:"Walk the left aisle",rightbend:"Walk the right aisle",
     foil:"Walk to the rack",left:s.e.echo==="left"?"Walk onto the fibre plate":"Walk onto the iron plate",
     right:s.e.echo==="right"?"Walk onto the fibre plate":"Walk onto the iron plate",head:"Walk below the shutters",pocket:"Walk up to the released drawer"};
   let prop=R(574,216,135,88,"#42362e","#9e7a58",5)+P("M586 227h111v65H586Z","url(#bm-iron)","#372b2d",3)+
     '<g data-bm-pocket id="v_bm-witness">'+P("M594 240h97v42h-97Z","url(#bm-paper)","#332a29",2)+P("M603 249l72 4m-71 7 62 2","none","#84644f",2)+'</g>'+
     '<g data-bm-shutter>'+P("M587 231h108v62H587Z","url(#bm-timber)","#292424",3)+P("M601 244h81m-81 32h81","none","#9f815e",2)+'</g>'+
     '<g id="v_bm-takefoil">'+R(207,434,67,49,"url(#bm-timber)","#2d2628",4)+
     '<g data-bm-foil>'+P("M216 449l46-9 6 27-50 3Z","url(#bm-paper)","#5b4640",2)+P("M224 455l34-6m-34 14 16-3","none","#947760",1)+'</g></g>'+
     '<g id="v_bm-seal">'+P("M894 102h38v68h-38Zm-537 0h38v68h-38Z","url(#bm-iron)","#362b2a",2)+
     P("M913 159l-12 195m-525-195 13 195","none","#a18c69",3)+E(901,355,8,11,"#b28e60")+E(389,355,8,11,"#b28e60")+'</g>';
   let hot=id("exit",164,89,121,188,"Return through the open doorway");
   if(!passive){
     for(const name of Object.keys(nav))if(name!=="pocket"||s.open){
       const [x,z]=B.marks[name];
       prop+='<g id="v_bm-walk-'+name+'">'+E(px(x,z),py(z)+4,18,5,"#ad8d66")+
         E(px(x,z),py(z)+3,12,2,"#5d5045")+'</g>';
       hot+=name==="pocket"?id("walk-pocket",591,294,98,40,nav[name]):at(name,name==="left"||name==="right"?127:83,name==="left"||name==="right"?51:49,nav[name]);
     }
     prop+='<g id="v_bm-world">'+P("M140 645h116l10 16-4 29H134l-4-29Z","url(#bm-timber)","#302724",3)+
       P("M174 661l19-8 19 8v13l-19 8-19-8Zm0 0 19 9 19-9m-19 9v12","none","#d5af82",2.6)+'</g>';
     hot+=id("world",130,644,133,46,"Walk inside the relay room in 3D");
     hot+=id("takefoil",200,431,78,54,"Take the relay foil from the rack");
     const sealSide=s.e.echo==="right"?877:366;
     hot+=id("seal",sealSide,327,47,53,"Pull the fibre-side brake to retain the recording")+
        id("record",495,631,66,63,"Press the recording stud")+
        id("play",659,631,58,63,"Play the recorded footsteps")+
        id("reset",723,631,62,63,"Stop the relay");
     if(s.open&&!s.saved.filed)hot+=id("witness",577,223,128,69,"Lift the witness scrap from the open drawer");
   }
   const door=passive?{art:"",hot:""}:EmptyShiftRoom.door(hs);
   hot+=door.hot;
   const sealParts=plate("left",s.e.echo==="left"?"echo":"live")+plate("right",s.e.echo==="right"?"echo":"live");
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-borrowed-minute="'+(passive?"preview":"room")+'" data-door-wall="132,75,1148,277">'+defs+
     '<g id="layer-back">'+room(q,passive)+door.art+'</g><g id="layer-mid">'+(passive?'':prop)+sealParts+(passive?"":foot("echo")+foot("live")+bench())+
     '</g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {scene,entrance,put};
})(BorrowedMinute);
