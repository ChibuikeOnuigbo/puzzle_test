/* Tooth pitch, sliding bearing and output indicator share one physical rig. */
"use strict";
const DutyGearArt=(D=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const R=(x,y,w,h,f,s="none",g=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+g+'"/>';
 const C=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const G=(name,art)=>'<g id="v_dg-'+name+'">'+art+'</g>';
 const axle=[445,318],tray=[389,551,714],origin=650,pitch=5.85,returnFrame=[137,194,154,317];
 const radii=n=>(n||10)*4.35;
 const ink=["url(#dg-stained)","url(#dg-bronze)","url(#dg-patina)"];
 const color=n=>ink[D.teeth.indexOf(n)]||"url(#dg-bronze)";
 function gear(n,x,y,m=1,q="high"){
   const r=radii(n),point=(a,k)=>[Math.cos(a)*k,Math.sin(a)*k].map(v=>v.toFixed(2)).join(" ");
   const path=[];
   for(let i=0;i<n;i++)for(const [u,h]of [[-.48,-3],[-.23,-3],[-.19,3],[.20,3],[.24,-3],[.49,-3]])
     path.push(point((i+u)/n*Math.PI*2,r+h));
   return '<g transform="translate('+x+' '+y+') scale('+m+')">'+P("M"+path.join("L")+"Z",color(n),"#392d2b",2.2)+
     C(0,0,r-11,"none","#998260",1.2)+C(0,0,r-15,"none","#513e35",1.5)+
     [0,1,2,3].map(i=>'<g transform="rotate('+(i*90)+')">'+P("M-4 -8l-4 "+(-r+25)+"h16l-4 "+(r-25)+"Z","#51483c","none")+
       C(0,-r+13,2.4,"#463932","#9e825a",.7)+'</g>').join("")+
     (q==="low"?"":Array.from({length:q==="high"?17:7},(_,i)=>{
       const angle=i*137.5,u=angle*Math.PI/180,dist=r*(.47+(i*53%27)*.012),a=Math.cos(u)*dist,b=Math.sin(u)*dist;
       return P("M"+a.toFixed(1)+" "+b.toFixed(1)+"l"+(2+(i%5)).toFixed(1)+" "+((i%3)-1),
        "none",i%4?"#735837":"#c4a471",.8+i%3*.27);
     }).join(""))+
     C(0,0,9.2,"#312e2a","#ad9470",2)+C(0,0,4.4,"#51483b","#241f22",1)+
     P("M"+(r-13)+" 0h8","none","#d5b180",2.1)+'</g>';
 }
 function baseDoor(passive){
   const [x,y,w,h]=returnFrame,cut="dg-door-cut";
   return '<g id="v_dg-out" data-wall-frame="'+returnFrame.join(",")+'"><defs><clipPath id="'+cut+'">'+R(x+9,y+9,w-18,h-9,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,"url(#dg-iron)","#292328",5)+R(x+9,y+9,w-18,h-9,"#2d2525","#8e785e",2)+
     (passive?"":DoorwayView.slot(D.home,{x:x+9,y:y+9,width:w-18,height:h-9},{cut}))+
     P("M"+x+" "+(y+h-2)+"h"+w,"none","#8d7759",3.5)+'</g>';
 }
 const nav=hs=>({art:G("in",R(1043,110,84,33,"#3f3c33","#28262a",3)+P("M1058 127h43m-9-6 9 6-9 6","none","#ad976f",2)),
   hot:hs("dg-in",1030,100,112,55,"Turn into the clock workshop","v_dg-in")});
 function scene(t,hs,q,passive=false){
   const {s,e}=t,[x,y]=axle,b=x+radii(s.driver)+radii(s.output)+(s.idler?radii(10)*2:0);
   const i=x+radii(s.driver)+radii(10);
   const defs=`<defs>
   <linearGradient id="dg-wall" x2="0" y2="100%"><stop stop-color="#46494c"/><stop offset="1" stop-color="#28292d"/></linearGradient>
   <linearGradient id="dg-floor" x2="0" y2="100%"><stop stop-color="#46413d"/><stop offset="1" stop-color="#282629"/></linearGradient>
   <linearGradient id="dg-iron" x2="82%" y2="91%"><stop stop-color="#93816b"/><stop offset=".56" stop-color="#62564a"/><stop offset="1" stop-color="#403637"/></linearGradient>
   <linearGradient id="dg-bronze" x2="28%" y2="98%"><stop stop-color="#bd9865"/><stop offset=".50" stop-color="#92714d"/><stop offset="1" stop-color="#6a4934"/></linearGradient>
   <linearGradient id="dg-stained" x2="91%" y2="86%"><stop stop-color="#959484"/><stop offset=".56" stop-color="#686a62"/><stop offset="1" stop-color="#474d47"/></linearGradient>
   <linearGradient id="dg-patina" x2="70%" y2="95%"><stop stop-color="#a79464"/><stop offset=".55" stop-color="#827751"/><stop offset="1" stop-color="#544736"/></linearGradient>
   <radialGradient id="dg-shadow"><stop stop-color="#252225" stop-opacity=".78"/><stop offset="1" stop-color="#282426" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="dg-wood" width="265" height="230" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="265" height="230"/></pattern>`}
   </defs>`;
   let walls=R(0,0,1280,720,"#26282b")+R(106,81,1068,430,"url(#dg-wall)")+
      P("M106 511h1068l106 209H0Z","url(#dg-floor)","#29282c",4)+
      P("M106 501h1068M71 598h1138M35 665h1210M362 513l-105 207m290-207-32 207m221-207 41 207m156-207 105 207","none","#353035",3)+
      baseDoor(passive)+FixtureLight.hang("dg-work",692,167,{wide:.92,roof:80,enamel:"#66574b",spill:[692,404,274]});
   if(q!=="low")walls+=R(312,197,754,315,"url(#dg-wood)").replace("/>",' style="mix-blend-mode:soft-light" opacity=".16"/>');
   let rig=E(668,654,396,37,"url(#dg-shadow)")+
     P("M335 223h676l31 31v238H314V248Z","#51493d","#322b2a",5)+
     P("M322 255h709v228H322Z","none","#87745a",3)+
     P("M331 303h455v32H331Z","url(#dg-iron)","#34302f",3)+
     P("M335 315h445","none","#a18d69",2)+
     G("crank",C(345,318,21,"#655645","#38312d",3)+
       '<g data-dg-spin="crank">'+P("M345 318l-12 33-16-7","none","#2d2526",9)+P("M345 318l-12 33-16-7","none","#997356",4)+C(316,344,8,"#ab8963","#5b4236",2)+'</g>')+
     G("driver",C(x,y,17,"#312c27","#9b8261",3)+(s.driver?'<g data-dg-spin="input">'+gear(s.driver,x,y,1,q)+'</g>':C(x,y,5,"#ae8864")))+
     (s.idler?'<g data-dg-spin="idler">'+gear(10,i,y,1,q)+'</g>':"")+
     G("output",C(b,y,17,"#312c27","#9b8261",3)+(s.output?'<g data-dg-spin="output">'+gear(s.output,b,y,1,q)+'</g>':C(b,y,5,"#ae8864")))+
     P("M"+(b+13)+" 338v47h195","none","#36322d",10)+P("M"+(b+13)+" 341v45h194","none","#8e7858",3)+
     G("idler",R(859,274,113,81,"url(#dg-iron)","#3a2f2e",3)+
       P(s.idler?"M882 326h44l17-20":"M882 306h44l17 20","none","#483a34",7)+
       C(890,s.idler?326:306,9,"#be956b","#514037",2));
   rig+=R(355,422,589,48,"#3b352c","#796852",4);
   for(let j=-48;j<=48;j+=2){
     const q=origin+j*pitch;
     rig+=P("M"+q+" 449v-"+(j%12===0?15:j%6===0?10:6),"none",j===0?"#e0c18f":"#9e8c73",j%12===0?1.6:1);
   }
   rig+=P("M"+(origin+e.target*pitch)+" 427v37","none","#d5af74",3.1)+
     '<path data-dg-pointer="" d="M-7 464h14l-7-12Z" fill="#ddcf9d" stroke="#4c422c" stroke-width="1.2"/>'+
     P("M367 458h19m-19 0 5-4m-5 4 5 4m519-4h20m0 0-5-4m5 4-5 4","none","#9c8463",2)+
     G("take",R(967,411,73,56,"url(#dg-iron)","#342b28",3)+R(972,427,62,22,"#302b27","#8e7557",1.6)+
       (s.latch&&!s.filed?P("M976 434h53l8 27-62 4Z","#d1b58b","#74513b",2)+P("M985 446h34","none","#987652",1.5):""))+
     P("M322 525h472l41 58H294Z","url(#dg-iron)","#3e322e",4)+
     P("M300 581h529v30H300Zm24 25h27v64h-27Zm458 0h23v64h-23Z","#4f4139","#352a29",4);
   for(const [j,n] of D.teeth.entries()){
     const xx=tray[j],isMounted=s.driver===n||s.output===n,isHeld=s.hand===n;
     const outline=E(xx,550,42,18,"#33292b")+P("M"+(xx-46)+" 574h89","none","#988165",1.4);
     rig+=G("gear-"+n,outline+(isMounted?"":gear(n,xx,isHeld?530:550,.43,q)));
     if(isHeld)rig+=P("M"+(xx-22)+" 573h44","none","#c4a57a",3);
   }
   let hot="";
   if(!passive){
     const h=(id,u,v,w,g,label)=>hs("dg-"+id,u,v,w,g,label,"v_dg-"+id);
     hot=h("out",...returnFrame,"Return to the Unplayed Note")+CountercopyRoom.entry(hs);
     if(!s.latch){
       for(const [j,n]of D.teeth.entries())if(s.driver!==n&&s.output!==n)hot+=h("gear-"+n,tray[j]-45,516,93,67,"Pick up the "+n+"-tooth wheel");
       const mount=(id,label)=>s.hand?"Fit the "+s.hand+"-tooth wheel on the "+label+" axle":
         s[id]?"Lift the "+s[id]+"-tooth wheel from the "+label+" axle":label+" axle, empty";
       hot+=h("driver",406,278,77,80,mount("driver","input"))+
         h("output",b-32,278,71,80,mount("output","output"))+
         h("idler",844,254,136,112,s.idler?"Lift the idler out of the train":"Lower the idler between the gears")+
         h("crank",301,293,85,79,"Give the handle one full turn");
     }else if(!s.filed)hot+=h("take",953,406,97,69,"Take the duty record from the open case");
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-duty-gear="'+(passive?"preview":"room")+'" data-door-wall="106,81,1174,511">'+defs+
     '<g id="layer-back">'+walls+'</g><g id="layer-mid"><g id="dg-rig" data-dg-out-x="'+b+'" data-dg-idler-x="'+i+'">'+rig+'</g></g>'+
     '<g id="layer-front"><rect x="359" y="425" width="575" height="44" fill="none" role="img" data-dg-gauge aria-label="The brass target is '+e.target+' notches"/></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {scene,nav,axle,origin,pitch};
})(DutyGear);
