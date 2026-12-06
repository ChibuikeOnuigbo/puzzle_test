"use strict";
const TideCabinetArt=(()=>{
 const M=TideCabinet;
 const colors=["#6e9b95","#c0a364","#90a0c5","#ae7568","#879574"];
 const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
 const path=(d,fill,stroke="none",w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const rect=(x,y,w,h,fill,stroke="none",sw=1,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const circle=(x,y,r,fill,stroke="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const glyph=(j,x,y,r=8)=>'<g transform="translate('+x+' '+y+') scale('+r/8+')">'+[
   path("M-7 0H7M-5-5H5M-5 5H5","none",colors[0],2),
   path("M0-8L8 0 0 8-8 0Z","none",colors[1],2),
   circle(0,0,7,"none",colors[2],2),
   path("M-7 6L0-7 7 6Z","none",colors[3],2),
   path("M-6-6H6V6H-6Z","none",colors[4],2)
 ][j]+'</g>';
 const smallBead=(x,y)=>circle(x+4,y+5,15,"#171518")+circle(x,y,13,"url(#tidePearl)","#a19683",1)+circle(x+3,y-3,2,"#ebe0bf");
 function passage(x,y,w,h,lit,dest){
   const t=(dx,dy)=>[x+w*dx/158,y+h*dy/275].join(" ");
   const inside="M"+t(13,273)+"V"+(y+h*60/275)+"Q"+t(13,23)+" "+t(47,15)+"H"+(x+w*111/158)+
     "Q"+t(145,23)+" "+t(145,60)+"V"+(y+h*273/275)+"Z";
   const mask="tide-aperture-"+dest+"-"+x;
   return '<g data-wall-frame="'+[x,y,w,h].join(',')+'">'+
    '<g transform="translate('+x+' '+y+') scale('+w/158+' '+h/275+')">'+
    path("M0 275V58Q0 10 40 0H118Q158 10 158 58V275Z","#493a34","#745943",6)+
    path("M11 275V60Q11 20 44 12H114Q147 20 147 60V275Z",lit?"#222a2a":"#212123","#302721",6)+'</g>'+
    '<defs><clipPath id="'+mask+'">'+path(inside,"white")+'</clipPath></defs>'+
    DoorwayView.slot(dest,{x:x+w*.082,y:y+h*.054,width:w*.836,height:h*.94},{cut:mask})+
    '<g transform="translate('+x+' '+y+') scale('+w/158+' '+h/275+')">'+
    path("M12 274h134l7 5H5Z",lit?"#665845":"#483a32","#2b282a",1)+
    path("M5 267V59Q5 15 43 6H114Q150 13 152 58V266","none","#8e7357",2)+'</g></g>';
 }
 const open=()=>'<g id="v_tide-entry">'+passage(1110,321,98,168,true,"tidegallery")+'</g>';
 const defs='<defs>'+
   '<linearGradient id="tideRoom" x2="0" y2="1"><stop stop-color="#272628"/><stop offset=".7" stop-color="#17171b"/><stop offset="1" stop-color="#3a302c"/></linearGradient>'+
   '<linearGradient id="tideOak" x2="0" y2="1"><stop stop-color="#685443"/><stop offset=".35" stop-color="#423834"/><stop offset="1" stop-color="#241d20"/></linearGradient>'+
   '<linearGradient id="tideMetal" x2="1" y2="1"><stop stop-color="#8b7559"/><stop offset=".28" stop-color="#544638"/><stop offset=".65" stop-color="#312b2a"/><stop offset="1" stop-color="#67513e"/></linearGradient>'+
   '<linearGradient id="tideGlass" x2="1" y2="1"><stop stop-color="#313937"/><stop offset=".6" stop-color="#171e21"/><stop offset="1" stop-color="#474039"/></linearGradient>'+
   '<radialGradient id="tidePearl" cx=".28" cy=".24"><stop stop-color="#f3e3bb"/><stop offset=".35" stop-color="#c3ad8d"/><stop offset=".8" stop-color="#84726c"/><stop offset="1" stop-color="#453932"/></radialGradient>'+
   '<radialGradient id="tideLamp"><stop stop-color="#b5975b" stop-opacity=".55"/><stop offset="1" stop-color="#b5975b" stop-opacity="0"/></radialGradient>'+
   '<pattern id="tideGrain" width="74" height="17" patternUnits="userSpaceOnUse"><path d="M1 7H22l9-2 13 3h19M4 14h19m18 0h19M13 2h54" fill="none" stroke="#b9a087" stroke-opacity=".13"/></pattern>'+
   '</defs>';
 const base=id=>'<g id="layer-back">'+rect(0,0,1280,720,"url(#tideRoom)")+
   path("M0 562H1280V720H0Z","#312a28","#201d22",8)+
   path("M0 610H1280M0 666H1280M225 720L554 562M552 720L634 562M891 720L725 562M1219 720L819 562","none","#201b1c",5)+
   rect(0,107,1280,448,"url(#tideGrain)")+
   Array.from({length:22},(_,i)=>path("M"+(16+i*59)+" 100v461","none","#131216",3)).join("")+
   '<ellipse cx="'+(id==="tidegallery"?534:806)+'" cy="286" rx="406" ry="325" fill="url(#tideLamp)"/>'+
   path("M647 0v64m-16 0h32l12 23h-56Z","#564a3e","#96815d",2)+
   path("M620 86h53l-6 6h-39Z","#d1a777")+'</g>';
 function panel(x,y,bank,board,w=263,h=278){
   const dx=(w-48)/5,dy=(h-81)/6,mid=(i,j)=>[x+24+dx*(j+.5),y+54+dy*(i+.5)];
   let a=rect(x-11,y-8,w+22,h+17,"#282322","#171417",5,5)+rect(x,y,w,h,"url(#tideGlass)","#9a7850",3,2);
   for(let j=0;j<M.lanes;j++)a+=glyph(j,mid(0,j)[0],y+29);
   for(let i=0;i<M.rows;i++){
     a+=path("M"+(x+17)+" "+(y+54+dy*i)+"h"+(w-34),"none","#676459",1);
     for(let j=0;j<M.lanes;j++){
       const [u,v]=mid(i,j),known=i%2===bank;
       if(!known){a+=path("M"+(u-8)+" "+v+"h16","none","#766552",3);continue;}
       a+=circle(u,v,8,"#46524a","#817e66",1);
       if(board.holes[i].includes(j)){
         a+=circle(u,v,9,"#12141a","#ae6a57",2);
         a+=path("M"+(u-4)+" "+(v-4)+"l8 8m-8 0 8-8","none","#d18b73",2);
       }
     }
   }
   const names=["bars","diamond","circle","triangle","square"];
   const desc=board.holes.map((holes,i)=>i%2===bank?"row "+(i+1)+": "+(holes.map(j=>names[j]).join(", ")||"no drop"):"").filter(Boolean).join("; ");
   return '<g role="img" aria-label="Wear plate: '+desc+'">'+a+glyph(M.start,x+w/2,y+10,5)+glyph(M.end,x+w/2,y+h-18)+'</g>';
 }
 const grid={x:674,y:221,dx:59,dy:53};
 const peg=(i,j)=>[grid.x+j*grid.dx,grid.y+i*grid.dy];
 function boardArt(s,add){
   let a=rect(622,164,358,434,"#1d1b22","#43352e",13,11)+rect(634,175,334,401,"url(#tideGlass)","#85694c",3,5);
   for(let j=0;j<5;j++){
     const [x]=peg(0,j);a+=glyph(j,x,195)+path("M"+x+" 216v336","none","#3e4945",1);
   }
   for(let i=0;i<7;i++){
     for(let j=0;j<5;j++){
       const [x,y]=peg(i,j);if(Math.abs(j-M.start)%2!==i%2)continue;
       a+=circle(x,y,9,"#463c34","#715b49",2)+circle(x,y,4,"#211c20");
     }
   }
   const [sx,sy]=peg(0,M.start),[fx,fy]=peg(6,M.end);
   a+=circle(sx,sy,16,"#383231","#b0945e",3)+circle(fx,fy,20,"#2d2925","#b0945e",3)+glyph(M.end,fx,fy,8);
   for(let i=0;i<6;i++){
     const y=243+i*53,d=s.tilt[i],x=596;
     a+=path("M636 "+y+"h328","none","#786e50",1);
     for(let j=0;j<M.lanes;j++){
       if((j-M.start+i)%2!==0)continue;
       const [u,v]=peg(i,j),[q,w]=peg(i+1,j+d);
       if(j+d<0||j+d>=M.lanes)continue;
       a+=path("M"+u+" "+(v+12)+"l"+(q-u)+" "+(w-v-24),"none",s.seated?"#9b8659":"#594a41",4);
     }
     const lever=rect(x-37,y-16,61,32,"url(#tideMetal)","#342b28",3,5)+
       circle(x-7,y,9,"#312b2a","#a68c66",2)+
       path("M"+(x-7)+" "+y+"l"+(d*18)+" -9","none","#b4a17b",6)+circle(x-7+d*18,y-9,6,"#7d6551","#b9a385",1);
     if(s.seated&&!s.filed)add("flip-"+i,x-42,y-23,71,45,"Deflector "+(i+1)+": "+(d===1?"right":"left")+". Turn it.",lever);
     else a+=lever;
   }
   if(s.seated&&!s.filed){
     a+=smallBead(sx,sy);
     add(s.misses>=M.limit?"clear":"release",986,345,150,83,s.misses>=M.limit?"Empty the catch bowl":"Release the porcelain witness",
        rect(1006,374,115,36,"url(#tideMetal)","#422e27",4,5)+circle(1022,391,6,"#b8a57a")+
        path("M1045 353h48l10 18h-67Z","#877257","#372a23",3)+
        path(s.misses>=M.limit?"M1032 398q31 30 62 0Z":"M1053 362l12-8 13 8-13 8Z","#be9d70"));
   }
   if(s.filed)a+=path("M771 525q27 11 56-1l-16 33-25 16 4-25Z","#bba47b","#604c43",2)+path("M787 541l21-4","none","#754b46",3);
   for(let i=0;i<s.misses;i++)a+=circle(1045+17*i,420,4,"#a75b48");
   a+='<g data-tide-roll></g>';
   return a;
 }
 function scene(id,s,board,hs){
   let art="",spots="";
   const add=(name,x,y,w,h,label,shape)=>{
     const anchor="v_tide_"+name;
     art+='<g id="'+anchor+'">'+shape+'</g>';
     spots+=hs("tide-"+name,x,y,w,h,label,anchor);
   };
   if(id==="tidegallery"){
     art+=rect(290,162,606,411,"url(#tideOak)","#553d31",11,3)+rect(299,175,587,387,"url(#tideGrain)")+
       panel(354,218,0,board,310,292)+path("M714 460l24-37h123l17 37v47H711Z","url(#tideMetal)","#30251f",4)+
       path("M746 468q35 35 76 0Z","#2b2723","#8f7453",3);
     if(!s.bead)add("bead",756,425,104,72,"Lift the porcelain witness",smallBead(796,478));
     add("hem",69,280,160,285,"Return to the Hem Exchange",passage(72,284,151,280,false,"hemhall"));
     add("cabinet",1010,280,161,285,"Follow the iron runner to the cabinet",passage(1014,284,152,280,true,"tidecabinet"));
   }else{
     art+=rect(244,165,323,413,"url(#tideOak)","#574231",10,3)+panel(264,200,1,board,266,258)+
      path("M262 491h268l32 18-26 23H234Z","url(#tideMetal)","#463831",4)+
      path("M244 533h294v25H244Z","#302622","#5c463a",2);
     add("gallery",60,280,150,285,"Return along the iron runner",passage(63,284,142,280,false,"tidegallery"));
     if(!s.cup)add("cup",324,472,110,60,"Take the sprung cradle",path("M347 491q27 20 60 0l-13 24h-32Z","#a48b62","#4f3d2d",3));
     const cabinet=boardArt(s,add);art+=cabinet;
     if(s.filed&&UnheardFloorRoom.enabled())add("unheard",1075,261,164,306,"Follow the open doorway to the Unheard Floor",passage(1081,270,152,289,true,"unheardfloor"));
     if(s.cup&&s.bead&&!s.seated)add("seat",746,196,87,58,"Seat the cradle and the porcelain witness",path("M775 213h34l-11 24h-13Z","#a48b62","#4f3d2d",3));
   }
   add("world",1136,622,105,69,"Walk the tide rooms in first person",
      rect(1136,622,104,66,"#39332d","#867053",3,3)+path("M1159 647l19-10 18 10v18l-18 11-19-11Zm0 0 19 11 18-11m-18 11v18","none","#bea37a",2));
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-tide-room="'+esc(id)+'" data-door-wall="0,100,1280,562">'+defs+base(id)+
     '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 function hemArrival(){
   // The room menu uses an overhead floor plan. The threshold itself
   // looks across the entry shelf and its two floor tracks at eye level.
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">'+defs+
    '<g id="layer-back">'+rect(0,0,1280,720,"#303031")+
    path("M0 541H1280V720H0Z","#3a3130","#252427",5)+rect(0,71,1280,466,"url(#tideGrain)")+
    path("M253 720L451 546m603 174L826 546M0 644h1280M0 587h1280","none","#262425",7)+'</g>'+
    '<g id="layer-mid">'+path("M442 600l68-58h296l82 58-12 26H453Z","#5d4a35","#3f352b",6)+
    path("M485 565l29-22h283l32 22Z","#a47d4b","#593f31",3)+
    path("M536 539l10-185h232l28 186Z","url(#tideOak)","#4b3f39",7)+
    path("M566 376h204v117H566Z","#514339","#a68b64",5)+
    path("M595 466h142m-139-18h125","none","#8b765b",4)+
    path("M566 529h208M491 650h350","none","#97764d",4)+
    path("M828 541V171h140v370h-21V194H854v347Z","#51484a","#3d3438",4)+
    path("M853 541V194h94v347Z","#262729")+'</g><g id="layer-front"></g></svg>';
 }
 return {open,scene,peg,hemArrival};
})();
