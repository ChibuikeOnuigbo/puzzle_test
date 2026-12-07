/* Theatre-floor projection: real pressure shoes, damp felt and a horned silhouette. */
"use strict";
const EmptyShiftArt=(G=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const R=(x,y,w,h,f,s="none",a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+a+'"/>';
 const C=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
 const E=(x,y,r,h,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'"/>';
 const X=(x,z)=>640+x*(151-z*12),Y=z=>631-z*92;
 const transform=(p,b=1)=>'translate('+X(p.x,p.z).toFixed(2)+' '+Y(p.z).toFixed(2)+') scale('+((1-p.z*.067)*b).toFixed(3)+')';
 const defs=`<defs>
  <linearGradient id="es-wall" x2="10%" y2="100%"><stop stop-color="#464448"/><stop offset="1" stop-color="#343338"/></linearGradient>
  <linearGradient id="es-floor" x2="14%" y2="100%"><stop stop-color="#473e43"/><stop offset="1" stop-color="#2c292c"/></linearGradient>
  <linearGradient id="es-metal" x2="15%" y2="100%"><stop stop-color="#a68d73"/><stop offset=".36" stop-color="#666763"/><stop offset="1" stop-color="#343437"/></linearGradient>
  <linearGradient id="es-timber" x2="44%" y2="100%"><stop stop-color="#88694f"/><stop offset=".32" stop-color="#645342"/><stop offset="1" stop-color="#392c2b"/></linearGradient>
  <linearGradient id="es-hide" x2="40%" y2="86%"><stop stop-color="#5d4c4f"/><stop offset=".51" stop-color="#4b373c"/><stop offset="1" stop-color="#2e272c"/></linearGradient>
  <radialGradient id="es-light"><stop stop-color="#e3b17b" stop-opacity=".39"/><stop offset=".55" stop-color="#cf924c" stop-opacity=".09"/><stop offset="1" stop-color="#90683f" stop-opacity="0"/></radialGradient>
  <radialGradient id="es-vign"><stop offset=".50" stop-color="#17151a" stop-opacity="0"/><stop offset="1" stop-color="#19161c" stop-opacity=".63"/></radialGradient>
  <pattern id="es-grain" width="167" height="103" patternUnits="userSpaceOnUse"><path d="M9 18l19-2m41 15 70 7m-91 11 17 2m28 35 38 3m-111 5 35-5" stroke="#886758" stroke-opacity=".26" fill="none"/></pattern>
 </defs>`;
 function doorway(to,id,x,y,w,h,passive=false){
   const mask="es-"+id+"-mask";
   return '<g id="es-'+id+'" data-wall-frame="'+[x,y,w,h]+'"><defs><clipPath id="'+mask+'">'+R(x+9,y+9,w-18,h-9,"white")+'</clipPath></defs>'+
   R(x,y,w,h,id==="relief"?"url(#bm-timber)":"url(#es-timber)","#221e24",5)+R(x+9,y+9,w-18,h-9,"#27242a")+
   (passive?"":DoorwayView.slot(to,{x:x+9,y:y+9,width:w-18,height:h-9},{cut:mask}))+P("M"+x+" "+(y+h)+"h"+w,"none","#997d60",4)+'</g>';
 }
 const entry=hs=>({art:doorway(G.room,"relief",994,89,122,188),
   hot:hs("es-enter",994,89,122,188,"Walk through the open side passage to the watch shoes","es-relief")});
 function base(q,passive){
   let a=R(0,0,1280,720,"#2a262d")+
     P("M0 0l132 82v272L0 720Zm1280 0-132 82v272l132 366Z","#332f35","#262429",4)+
     R(132,82,1016,272,"url(#es-wall)")+
     P("M132 354h1016l132 366H0Z","url(#es-floor)","#29242b",4);
   for(const x of [-4,-3,-2,-1,0,1,2,3,4])a+=P("M"+X(x,0)+" 716L"+X(x,3)+" 355","none","#342e34",2);
   for(const z of [.1,.6,1.2,1.8,2.4,3])a+=P("M"+(132-Math.round((3-z)*44))+" "+Y(z)+"H"+(1148+Math.round((3-z)*44)),"none","#302b31",3);
   if(q!=="low")a+=R(132,82,1016,272,"url(#es-grain)")+R(134,354,1012,358,"url(#es-grain)");
   for(const x of [478,803]){
     a+=P("M"+x+" 41v104m-26 1h52l14 19-6 7h-68l-5-7Z","url(#es-metal)","#2f292c",4)+
       E(x,168,28,5,"#d0ab77")+E(x,347,280,316,"url(#es-light)");
   }
   a+=P("M136 319h1012m-1011 35h1009","none","#826c5a",4);
   a+=doorway(G.home,"back",159,101,142,253,passive);
   return a;
 }
 function shoe(i){
   return '<g transform="'+transform(G.post(i))+'" data-es-shoe="'+i+'">'+
     P("M-90-17h180l13 28-14 15H-89l-17-15Z","#3b3537","#2a2529",4)+
     '<g data-es-deck>'+P("M-80-10h160l12 24H-92Z","url(#es-metal)","#957a61",2)+
     P("M-61 0h122m-116 6h110","none","#ba9a75",2)+E(-79,8,5,3,"#5a433e")+E(78,8,5,3,"#5a433e")+'</g></g>';
 }
 const wardrobe=(i,real,q)=>{
   const x=i<0?389:889,y=224;
   return '<g data-es-case="'+i+'">'+R(x-66,y,132,130,"url(#es-timber)","#30282c",5)+
    R(x-58,y+8,116,110,"#24242a","#9b8068",2)+
    '<g data-es-scrap>'+P("M"+(x-44)+" "+(y+27)+"l85-7 9 65-94 9Z",real?"#c59c76":"#6b5a52","#372c30",2)+
    P("M"+(x-29)+" "+(y+46)+"h53m-56 13 50-3m-47 14 38-4","none","#76604f",2)+'</g>'+
    '<g data-es-leaf>'+R(x-53,y+12,106,104,"url(#es-metal)","#30272a",3)+P("M"+(x-43)+" "+(y+21)+"h85v85h-85Z","none","#9f8369",2)+
    E(x+32,y+65,8,4,"#b18a64")+'</g>'+
    (real?P("M"+(x-41)+" "+(y-10)+"l22-11 14 8 20-7 22 14","none","#b69474",3):P("M"+(x-22)+" "+(y-12)+"h44","none","#665751",2))+
    (q==="high"&&real?P("M"+(x+47)+" "+(y+83)+"l-8 21-2 17m-5-55 6 15","none","#70423d",1.9):"")+'</g>';
 };
 function figure(kind){
   if(kind==="porter")return '<g data-es-actor="porter">'+E(0,3,58,18,"#19161b")+
     P("M-19-71l-9 61 15 5L4-48 10-2h22l-6-69Z","#3d2f34","#2c242b",3)+
     P("M-32-132q19-14 60 0l20 88-24 12-55-1-17-14Z","url(#es-hide)","#2d222a",4)+
     P("M-27-124l-20 18-9 43 9 12 16-12 8-46m51-16 24 17 9 41-12 13-15-10-8-48","url(#es-hide)","#32262c",4)+
     P("M-17-144q-26-13-22-40l9 9-2 14 19 3m24 12q24-14 28-39l-10 8 1 13-23 7","#897462","#3a2d2e",4)+
     P("M-16-146l6-12 17-2 10 12-4 23-15 7-14-10Z","#9a7965","#34262d",3)+
     P("M-12-137l9 2m5 0 9-4m-13 11 9-1 3 10-2 5m-25-5 2 26","none","#663232",3)+
     P("M-30-91l10 12 19-8 16 9m-33 4v21m39-59 12 18","none","#73534d",2)+'</g>';
   const ghost=kind==="echo";return '<g data-es-actor="'+kind+'" opacity="'+(ghost?0:1)+'">'+
     E(0,4,26,8,ghost?"#526864":"#282022")+P("M-9-29l-5 28h9L1-13 7 0h9L9-29Z",ghost?"#729a91":"#5f4b45","#30272b",2)+
     P("M-16-52l9-8 17 1 10 27-32 8-8-11Z",ghost?"#a0b5a3":"#896b5a","#423332",2)+E(0,-67,10,12,ghost?"#b0cab1":"#b4967b")+'</g>';
 }
 function scene(s,hs,q,passive=false){
   let a=base(q,passive),h="";
   function hot(id,x,y,w,h1,label){
     if(passive)return;
     h+=hs("es-"+id,x,y,w,h1,label,"v_es-"+id);
   }
   a+=P("M389 351l43 6-67 193-106 16 25-36Z",s.e<0?"#566355":"#6b5e4e","#3a3033",4)+
      P("M891 351l-43 6 67 193 106 16-25-36Z",s.e>0?"#566355":"#6b5e4e","#3a3033",4)+
      P("M605 366l11-42h64l22 189-39 23h-54l-29-16Z","url(#es-timber)","#32272f",4)+
      P("M617 347h51l9 167m-53-163-6 150","none","#877158",2)+wardrobe(-1,s.e===-1,q)+wardrobe(1,s.e===1,q)+shoe(-1)+shoe(1);
   if(!passive){
     a+=figure("echo")+figure("porter")+figure("player");
     a+=P("M489 660l36-29h228l42 28-15 45H501Z","url(#es-timber)","#33272d",4)+
        P("M522 649h230l21 34H508Z","url(#es-metal)","#835f4e",2)+
        '<g data-es-selector transform="translate(599 665)"><path d="M0 8l9-27 10 4-6 26z" fill="#3f2e31" stroke="#ad926e" stroke-width="2"/></g>'+
        E(707,672,20,11,"#4a2e30")+E(707,669,12,7,"#a76e55")+
        '<text data-es-status x="640" y="693" text-anchor="middle" font-size="14" fill="#e2bf9b">Footfall box</text>';
     for(const [i,id] of [[-1,"l"],[1,"r"]]){
       const p=G.shelf(i),x=X(p.x,p.z),y=Y(p.z);
       a+='<g id="v_es-walk-'+id+'">'+E(x,y+10,21,7,"#9b8061")+'</g>';
       hot("walk-"+id,x-53,y-1,106,47,i===s.e?"Walk the felt lane":"Walk the bare lane");
       if(i===s.e&&!s.filed){
         const v=i<0?389:889;
         a+='<g id="v_es-take">'+R(v-37,247,74,66,"transparent")+'</g>';
         hot("take",v-54,226,108,101,"Lift the real shift sheet");
       }
     }
     a+='<g id="v_es-walk-home">'+E(640,604,24,7,"#a08465")+'</g>';
     hot("walk-home",574,582,132,48,"Retreat behind the screen");
     hot("left",510,640,67,56,"Send the echo along the left rail");
     hot("right",585,640,75,56,"Send the echo along the right rail");
     hot("sound",674,641,89,56,"Send Etta’s recorded footfall");
     h+=hs("es-exit",159,101,142,253,"Return through the open doorway","es-back");
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-empty-shift="'+(passive?"preview":"room")+'" data-door-wall="132,82,1148,354">'+defs+
    '<g id="layer-back">'+a+'</g><g id="layer-mid">'+R(0,0,1280,720,"url(#es-vign)")+'</g><g id="layer-front"></g><g id="hotspots">'+h+'</g></svg>';
 }
 return {scene,transform,entry};
})(EmptyShift);
