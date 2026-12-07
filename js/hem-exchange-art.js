"use strict";
const HemExchangeArt=(()=>{
 const H=HemExchange;
 const colors={wood:[.33,.27,.24],steel:[.29,.36,.36],stone:[.43,.38,.33],cloth:[.27,.33,.35],brass:[.62,.47,.29]};
 const ash=[.20,.23,.25], edge=[.43,.51,.48], brass=[.61,.48,.31],
   dry=[.69,.61,.43], wet=[.72,.57,.48], ink=[.27,.21,.19];
 const plinth=Object.freeze({x:10.90,lo:1.20,hi:1.70});
 const sightAngle=HemKeeperFrames.index;
 function sprite(id){
   const quality=Settings.get("quality");
   if(quality!=="low")return HemKeeperPixel.render(id,quality);
   // Original pixel interpretation of the supplied Forge's gaunt wraith;
   // no source HTML, generator code, or other uploaded assets are used.
   const c=document.createElement("canvas");c.width=48;c.height=96;
   const ctx=c.getContext("2d"),yaw=Math.floor(id/4)*Math.PI/4,skew=Math.round(Math.sin(yaw)*5),
     stride=[0,-3,0,3][id%4],front=Math.cos(yaw)>.02;
   function poly(color,p){ctx.fillStyle=color;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
   const fabric=ctx.createLinearGradient(8,0,43,0);
   fabric.addColorStop(0,"#40444e");fabric.addColorStop(.37,"#64666b");fabric.addColorStop(1,"#303440");
   poly("#333640",[[14,64],[31,64],[34+stride,92],[26+stride,94],[23,78],[18-stride,93],[9-stride,94]]);
   poly(fabric,[[17,25],[31,25],[37,37],[42,73],[34,78],[30,57],[29,78],[17,78],[16,58],[10,74],[5,69],[10,38]]);
   poly("#393e46",[[13+skew,11],[18+skew,4],[31+skew,7],[36+skew,21],[29+skew,34],[17+skew,31]]);
   poly(front?"#a39a89":"#535961",[[16+skew,14],[23+skew,9],[32+skew,13],[31+skew,22],[26+skew,31],[19+skew,27]]);
   if(front){ctx.fillStyle="#252430";ctx.fillRect(18+skew,18,5,3);ctx.fillRect(26+skew,17,5,3);ctx.fillRect(24+skew,24,3,5);
     ctx.fillStyle="#743932";ctx.fillRect(26+skew,27,2,5);ctx.fillRect(27+skew,33+[0,1,0,2][id%4],1,2);}
   ctx.fillStyle="#968b78";for(let i=0;i<8;i++)ctx.fillRect(15+(i%4)*4,43+i*4,2,1);
   ctx.globalAlpha=.19;for(let j=0;j<84;j++){ctx.fillStyle=j%2?"#15121a":"#aba292";ctx.fillRect(13+(j*37%23),37+(j*17%38),1,1);}
   ctx.globalAlpha=1;
   return c;
 }
 function shape(quad,color,kind,x,z0,side=1,lo=plinth.lo,hi=plinth.hi){
   const offsets=H.shapes[kind];
   for(let i=0;i<offsets.length-1;i++){
     const a=lo+i*(hi-lo)/(offsets.length-1),b=lo+(i+1)*(hi-lo)/(offsets.length-1);
     const u=z0+offsets[i]*.29,v=z0+offsets[i+1]*.29;
     quad(color,[x,a,u],[x,b,v],[x,b,z0+side*.21],[x,a,z0+side*.21]);
   }
 }
 function decorate(s,quad){
   const floor=(c,x,z,X,Z,y=.011)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   function box(b,c){
     const a=[b.x0,b.y0,b.z0],d=[b.x1,b.y1,b.z1],v=(x,y,z)=>[x?d[0]:a[0],y?d[1]:a[1],z?d[2]:a[2]];
     for(const [i,face] of [
       [0,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[1,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],
       [2,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[1,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
       [2,[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]]
     ])quad(c.map(k=>k*(1-i*.12)),...face.map(vs=>v(...vs)));
   }
   for(const b of H.volumes(s))box(b,colors[b.material]);
   // Raised screen remains visibly attached to its overhead bracket.
   if(!s.screen)box({...H.screen,y0:2.27,y1:2.56},colors.cloth);
   for(const z of [-.51,1.45])box({x0:8.24,x1:8.33,y0:2.45,y1:2.88,z0:z-.04,z1:z+.04},brass);
   for(let i=0;i<12;i++){
     const x=.23+i*.89;floor(ash,x,-2.22,x+.053,2.22);
   }
   for(let i=0;i<10;i++){
     const x=2.94+i*.69;floor(brass,x,-1.56,x+.33,-1.53,.013);
     if(i<8)floor(edge,x,1.64,x+.32,1.67,.014);
   }
   for(let i=0;i<5;i++)floor(edge,4.92,2.47+i*.17,5.99,2.53+i*.17,.018);
   function front(c,x,z,Z,y,h){quad(c,[x,y,z],[x,y,Z],[x,h,Z],[x,h,z]);}
   function along(c,x,X,z,y,h){quad(c,[x,y,z],[X,y,z],[X,h,z],[x,h,z]);}
   // The desk slot and cord are on their mounting faces, not floating UI.
   along(brass,1.52,2.29,-1.712,1.04,1.10);
   if(!s.guide)along(dry,1.57,2.17,-1.716,1.13,1.39);
   else along(s.filed?wet:ink,1.57,2.17,-1.716,.90,1.04);
   along(edge,6.88,7.06,1.933,1.14,1.64);
   along(brass,6.91,7.03,1.927,1.29,1.44);
   for(const z of [-1.47,-.92,-.37])front(ink,10.925,z-.23,z+.22,1.17,1.75);
   for(let i=0;i<3;i++){
     if(!s.strip||i!==s.seed)shape(quad,wet,i,plinth.x,-1.47+i*.55,1);
     // A small gauge beside each paper holds the reference silhouette
     // at eye height, without a separate Inspect window.
     if(s.guide&&!s.strip)shape(quad,dry,s.seed,plinth.x-.008,-1.47+i*.55-.031,-1);
   }
   front(brass,.077,-1.61,-.68,1.39,1.50);
   front(s.filed?wet:ink,10.922,-.07,1.17,.85,1.06);
 }
 const mesh=Object.freeze({...H,noBellFixtures:true,panels:{},palette:{
   ground:[.29,.27,.25],wall:[.39,.36,.32],ash:[.23,.23,.24],trim:[.34,.31,.25],copper:[.54,.45,.33]
 },sky:[.035,.041,.047],decorate,sprite,angle:sightAngle,contactShadow:true,spriteSize:[.51,2.06],
   signature:s=>[s.guide,s.strip,s.filed,s.screen,s.seed].join(":")});
 function door(x,y,w,h){
   return '<g transform="translate('+x+' '+y+') scale('+w/146+' '+h/220+')"><path d="M0 220V28L24 0h98l24 28v192Z" fill="#292c2d" stroke="#69635a" stroke-width="8"/><path d="M13 215l31-49h56l32 49" fill="#494942" stroke="#676157" stroke-width="4"/><path d="M31 200h82m-72-18h62" stroke="#635c51" stroke-width="3"/></g>';
 }
 const Q=([x,z])=>[126+x*79,340+z*49];
 function scene(s,at,e,hs){
   let art="",spots="";
   const add=(id,x,y,w,h,label,v)=>{
     const key="v_hem_"+id;
     if(v)art+='<g id="'+key+'">'+v+'</g>';
     spots+=hs("hem-"+id,x,y,w,h,label,v?key:"");
   };
   const rect=(b,c,stroke="none",sw=0)=>{
     const [x,y]=Q([b.x0,b.z0]),[X,Y]=Q([b.x1,b.z1]);
     return '<rect x="'+x+'" y="'+y+'" width="'+(X-x)+'" height="'+(Y-y)+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
   };
   for(const q of H.layout)art+=rect(q,q.room==="alcove"?"#4c624f":"#686057","#2b2a2b",4);
   for(const b of H.volumes(s)){
     const block=rect(b,b.material==="cloth"?"#526f72":b.material==="wood"?"#39322c":"#3b4242","#26282a",3);
     art+=b.y0>1.71?'<g opacity=".40">'+block+'</g>':block;
   }
   const [x,y]=Q(H.stops[at]),[a,b]=Q([e.x,e.z]);
   art+='<circle cx="'+a+'" cy="'+b+'" r="14" fill="#565064" stroke="#bfa887" stroke-width="3"/><path d="M'+(a-6)+' '+(b-3)+'h12" stroke="#dfc7a5" stroke-width="3"/>';
   if(s.strip)art+='<path d="M'+(x-8)+' '+(y-19)+'l13-3 4 9-14 4Z" fill="#cdb38a"/>';
   art+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#c0bd97" stroke="#25282a" stroke-width="4"/>';
   const names={entry:"Back to the dry vestibule",landing:"Approach the north opening",north:"Walk beside the long rack",bend:"Round the stone baffle",rack:"Approach the hanging strips",far:"Round the far end towards the cloth screen",screen:"Follow the south wall past the screen",refuge:"Step behind the low lintel",south:"Keep to the south aisle",arrival:"Take the south opening towards the vestibule"};
   for(const id of H.routes[at]){
     const [u,v]=Q(H.stops[id]);
     const line='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#a29c78" stroke-width="3" stroke-dasharray="6 5"/><circle cx="'+u+'" cy="'+v+'" r="12" fill="#8b8b6f" stroke="#322a26" stroke-width="4"/>';
     add("walk-"+id,u-28,v-26,56,52,names[id],line);
   }
   function strip(kind,x,y,side,fill,scale=1){
     const line=H.shapes[kind].map((t,i)=>[x+t*44*scale,y+i*9*scale]);
     const boundary=x+side*45*scale,last=line.at(-1)[1];
     return '<polygon points="'+[...line,[boundary,last],[boundary,y]].map(t=>t.join(",")).join(" ")+'" fill="'+fill+'" stroke="#5f5547" stroke-width="2"/>';
   }
   if(at==="rack"){
     for(let i=0;i<3;i++){
       const tx=462+i*180,y0=549;
       const d='<rect x="'+(tx-67)+'" y="534" width="134" height="91" rx="4" fill="#403a36" stroke="#716052" stroke-width="5"/>'+
          (s.guide&&!s.strip?strip(s.seed,tx-3,y0,-1,"#bca879",1):"")+
          (!s.strip||i!==s.seed?strip(i,tx+4,y0,1,"#b18f73",1):"");
       if(s.guide&&!s.strip)add("tag-"+i,tx-67,534,134,91,"Take this hanging strip",d);
       else art+=d;
     }
   }
   if(at==="entry"){
     art+=TideCabinetRoom.homeArt();spots+=TideCabinetRoom.homeSpot(hs);
     if(!s.guide)add("guide",247,544,132,76,"Take the torn hem strip",strip(s.seed,343,552,-1,"#bdab7b",1));
     if(s.strip&&!s.filed)add("join",391,540,145,79,"Lay the two torn edges together",strip(s.seed,465,552,-1,"#bdab7b")+strip(s.seed,468,552,1,"#bf9978"));
     if(s.filed)art+='<path d="M396 541h155v67H396Z" fill="#bda982" stroke="#5b5143" stroke-width="6"/><path d="M419 562h98m-91 16h89" stroke="#6b563e" stroke-width="4"/>';
     add("leave",83,514,101,103,"Return to the porter’s register",door(86,517,94,98));
   }
   if(at==="screen")add("screen",533,534,134,92,"Pull the acoustic screen",'<path d="M552 554h91v53h-91Z" fill="#526164" stroke="#a18c65" stroke-width="5"/><path d="M594 550v42m-9-1h18" stroke="#bc9b69" stroke-width="6"/>');
   add("world",1092,553,107,78,"Walk the Hem Exchange in first person",'<rect x="1093" y="553" width="106" height="73" rx="3" fill="#373635" stroke="#86745b" stroke-width="5"/><path d="M1126 587l19-12 20 12v15l-20 12-19-12Zm0 0 19 11 20-11m-20 11v16" fill="none" stroke="#c3af8a" stroke-width="4"/>');
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-hem-stop="'+at+'"><defs><radialGradient id="hem-plate"><stop stop-color="#575149"/><stop offset="1" stop-color="#272729"/></radialGradient></defs>'+
     '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="url(#hem-plate)"/><path d="M85 177h1104v340H85Z" fill="#222225" stroke="#393537" stroke-width="4"/></g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 return {mesh,door,scene};
})();
