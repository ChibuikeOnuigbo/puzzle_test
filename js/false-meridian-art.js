/* Survey board: moving poles, real needle directions and physical witness marks. */
"use strict";
const FalseMeridianArt=(F=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const R=(x,y,w,h,f,s="none",v=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+v+'"/>';
 const C=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const G=(n,a)=>'<g id="v_fm-'+n+'">'+a+'</g>';
 const project=([x,y])=>[642+x*181,377+y*122],deg=a=>a*180/Math.PI;
 const exit=[133,199,150,306];
 function portal(passive){
   const [x,y,w,h]=exit,mask="fm-back-cut";
   return '<g id="v_fm-out" data-wall-frame="'+exit.join(",")+'"><defs><clipPath id="'+mask+'">'+R(x+9,y+10,w-18,h-10,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,"url(#fm-cast)","#27232b",5)+R(x+9,y+10,w-18,h-10,"#2b2a2b","#766b5a",2)+
     (passive?"":DoorwayView.slot(F.home,{x:x+9,y:y+10,width:w-18,height:h-10},{cut:mask}))+
     P("M"+x+" "+(y+h-2)+"h"+w,"none","#968264",3.6)+'</g>';
 }
 const entry=hs=>({art:G("in",R(1043,115,87,32,"#514b3d","#292629",4)+P("M1056 131h54m-8-6 8 6-8 6","none","#b39a6e",2.2)),
   hot:hs("fm-in",1034,106,106,45,"Turn into the old survey recess","v_fm-in")});
 function needle(i,x,y,mark){
   let a=C(x,y,51,"url(#fm-cast)","#322b27",3)+C(x,y,44,"#514b39","#a6926c",1.2)+
     C(x,y,39,"#494b40","#262626",1.5)+C(x,y,28,"none","#685f4e",.9);
   for(let j=0;j<16;j++){
     const n=j*Math.PI/8,r=j%4?34:29,e=j%4?37:38,dx=Math.sin(n),dy=-Math.cos(n);
     a+=P("M"+(x+dx*r).toFixed(1)+" "+(y+dy*r).toFixed(1)+"L"+(x+dx*e).toFixed(1)+" "+(y+dy*e).toFixed(1),
       "none",j%4?"#80755b":"#c4a77a",j%4?1:1.9);
   }
   a+='<g data-fm-mark="'+i+'" transform="rotate('+deg(mark).toFixed(2)+' '+x+' '+y+')">'+
     P("M"+x+" "+(y-42)+"l-5 9h10Z","#d4b671","#67512e",1.1)+'</g>'+
     '<g data-fm-needle="'+i+'" data-fm-x="'+x+'" data-fm-y="'+y+'">'+
     P("M"+x+" "+(y-29)+"l-5 29 5 4 5-4Z","#d1b178","#392d28",1.2)+
     P("M"+x+" "+(y+23)+"l-5-24 5-2 5 2Z","#83765d","#362b29",1)+
     P("M"+x+" "+(y-22)+"v15","none","#ead19b",1)+'</g>'+
     C(x,y,4,"#292a28","#a88a5e",1.8);
   return a;
 }
 function magnet(side){
   const tag=side===0?"left":"right";
   return '<g data-fm-carriage="'+tag+'"><g data-fm-pole="'+tag+'">'+
     R(-12,-25,24,50,"url(#fm-cast)","#282626",3)+R(-8,-22,16,19,"#885648","#68483c",1)+
     P("M0-20l-6 12h12Z","#d3aa79","#5c4032",.85)+R(-8,4,16,17,"#676f60","#3c473e",1)+
     P("M-5 10h10m-10 4h10","none","#b4ae8f",1.45)+'</g>'+
     C(0,0,4.5,"#624e3f","#37292b",1.5)+'</g>';
 }
 function scene(t,hs,q,passive=false){
   const {s,e}=t,wheels=F.sensors.map(project);
   const defs=`<defs>
    <linearGradient id="fm-wall" x2="14%" y2="100%"><stop stop-color="#454848"/><stop offset="1" stop-color="#2b2d2b"/></linearGradient>
    <linearGradient id="fm-floor" x2="0" y2="100%"><stop stop-color="#4c4740"/><stop offset="1" stop-color="#2b282a"/></linearGradient>
    <linearGradient id="fm-cast" x2="78%" y2="99%"><stop stop-color="#9c8b71"/><stop offset=".55" stop-color="#6b6251"/><stop offset="1" stop-color="#433831"/></linearGradient>
    <linearGradient id="fm-walnut" x2="45%" y2="100%"><stop stop-color="#71614a"/><stop offset="1" stop-color="#403c33"/></linearGradient>
    <radialGradient id="fm-contact"><stop stop-color="#292621" stop-opacity=".81"/><stop offset="1" stop-color="#262629" stop-opacity="0"/></radialGradient>
    <clipPath id="fm-table-face"><path d="M351 224h582l14 20v278H333V244Z"/></clipPath>
    ${q==="low"?"":`<pattern id="fm-plaster" width="277" height="211" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="277" height="211"/></pattern>
      <pattern id="fm-board-grain" width="409" height="177" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="409" height="177" preserveAspectRatio="none"/></pattern>`}
   </defs>`;
   let shell=R(0,0,1280,720,"#28282c")+R(105,77,1069,428,"url(#fm-wall)")+
     P("M105 505h1069l106 215H0Z","url(#fm-floor)","#29282d",4)+
     P("M105 499h1069M73 573h1134M36 648h1208M316 505l-99 215m334-215-30 215m213-215 44 215m186-215 105 215","none","#393332",3)+
     portal(passive)+FixtureLight.hang("fm-lamp",659,168,{wide:.88,roof:77,enamel:"#64583d",spill:[659,400,230]});
   if(q!=="low")shell+=R(308,110,823,387,"url(#fm-plaster)").replace("/>",' opacity=".44" style="mix-blend-mode:soft-light" pointer-events="none"/>');
   let board=E(653,651,393,29,"url(#fm-contact)")+
     E(355,638,32,9,"url(#fm-contact)")+E(925,638,35,9,"url(#fm-contact)")+
     P("M362 502h32l-20 139h-24Zm532 0h28l12 139h-25Z","url(#fm-walnut)","#362e28",3)+
     P("M370 528l-13 108m25-94-13 93m540-103 12 103m-3-83 9 78","none","#8e7057",1.8)+
     P("M373 579h533l1 12H372Z","url(#fm-walnut)","#382f28",3)+
     P("M354 221h584l17 25 1 280-13 12H333v-17l3-279Z","#37332a","#2c2827",4)+
     P("M351 224h582l14 20v278H333V244Z","url(#fm-walnut)","#322827",5)+
     (q==="low"?"":'<path data-fm-wood-grain d="M351 224h582l14 20v278H333V244Z" fill="url(#fm-board-grain)" clip-path="url(#fm-table-face)" opacity=".74" style="mix-blend-mode:soft-light"/>')+
     P("M348 245h584v261H348Z","none","#8b7c61",2)+
     P("M336 516h611m-598-3 14-2m540 4h25m-581 49 18-1m518 10h19","none","#a18965",1.3)+
     [[353,250],[928,250],[353,502],[928,502]].map(([x,y])=>C(x,y,4.15,"#383126","#a38b63",1)+P("M"+(x-2)+" "+(y+1)+"l4-2","none","#c1a67c",.84)).join("");
   for(const [i,[x,y]] of wheels.entries())board+=needle(i,x,y,e.target[i]);
   for(const [i,side]of ["left","right"].entries()){
     const [x,y]=project(F.pos(i,0));
     const track=R(x-13,y-124,26,250,"#423b32","#978368",3)+
       P("M"+x+" "+(y-114)+"v229","none","#82745a",3)+
       [-1,0,1].map(j=>C(x+10,y+j*107,3.4,"#a58a61")).join("");
     board+=G(side,track+magnet(i));
   }
   board+=G("pole",R(969,274,83,55,"url(#fm-cast)","#3a2f2c",3)+P(s.pole?"M991 301h41m-8-6 9 6-9 6":"M992 301h41m-33-6-9 6 9 6","none","#b28e66",3))+
     G("press",R(966,375,89,62,"url(#fm-cast)","#382c2b",4)+E(1009,402,19,12,s.latch?"#c7a479":"#877054"))+
     G("take",R(968,450,86,56,"url(#fm-cast)","#38312d",3)+R(976,465,68,23,"#302d28","#8c785a",1.6)+
       (s.latch&&!s.filed?P("M977 472l64-5 10 28-71 5Z","#cfb58c","#5f493a",2)+P("M989 482h39m-37 7h28","none","#8c7057",1.4):""));
   const h=(id,x,y,w,v,label)=>hs("fm-"+id,x,y,w,v,label,"v_fm-"+id);
   const underprint=passive?{art:"",hot:""}:SurveyUnderprintRoom.fromMeridian(hs);
   let hot="";
   if(!passive){
     hot=h("out",...exit,"Return to the Night Room")+underprint.hot;
     if(!s.latch)hot+=h("left",345,239,104,277,"Slide the left bar magnet, notch "+(s.left+2))+
       h("right",849,239,88,277,"Slide the right bar magnet, notch "+(s.right+2))+
       h("pole",961,266,100,72,"Reverse the right bar magnet")+
       h("press",954,363,110,81,"Press the needle witness case");
     else if(!s.filed)hot+=h("take",954,443,112,73,"Take the corrected survey bearing");
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-false-meridian="'+(passive?"preview":"room")+'" data-door-wall="105,77,1174,505">'+defs+
     '<g id="layer-back">'+shell+'</g><g id="layer-mid"><g id="fm-board">'+board+underprint.art+'</g></g><g id="layer-front"><rect x="445" y="321" width="382" height="151" fill="none" role="img" data-fm-reading aria-label="Three survey compass needles"/></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {entry,scene,project,deg};
})(FalseMeridian);
