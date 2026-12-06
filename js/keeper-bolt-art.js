"use strict";
const KeeperBoltArt=(()=>{
 const K=KeeperBolt;
 const p=(d,f,t="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${t}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const rect=(x,y,w,h,c,stroke="none",width=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`;
 const el=(x,y,a,b,c,t="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${t}" stroke-width="${w}"/>`;
 const defs=`<defs>
   <linearGradient id="kbWall" x2=".04" y2="1"><stop stop-color="#504846"/><stop offset=".69" stop-color="#393736"/><stop offset="1" stop-color="#272c30"/></linearGradient>
   <linearGradient id="kbOak" x2=".37" y2=".86"><stop stop-color="#342a26"/><stop offset=".35" stop-color="#926441"/><stop offset=".67" stop-color="#5e422e"/><stop offset="1" stop-color="#362925"/></linearGradient>
   <linearGradient id="kbIron" x2=".24" y2="1"><stop stop-color="#869092"/><stop offset=".33" stop-color="#535b5d"/><stop offset=".61" stop-color="#313839"/><stop offset="1" stop-color="#242629"/></linearGradient>
   <linearGradient id="kbBrass" x2=".22" y2="1"><stop stop-color="#c39e69"/><stop offset=".45" stop-color="#8a6b49"/><stop offset="1" stop-color="#4c4036"/></linearGradient>
   <radialGradient id="kbLamp"><stop stop-color="#e9a668" stop-opacity=".45"/><stop offset="1" stop-color="#986946" stop-opacity="0"/></radialGradient>
   <pattern id="kbWood" width="92" height="21" patternUnits="userSpaceOnUse"><path d="M1 7h28l14-2 27 1h20m-79 10h33l13-2 17 1h13" stroke="#bc946a" opacity=".36" fill="none" stroke-width=".75"/></pattern>
 </defs>`;
 const ys=[275,329,383];
 const word=i=>i?"right":"left";
 function portal(dest,x,y,w,h,id){
   const m="kb-door-"+id,fx=x+8,fw=w-16;
   return `<g data-wall-frame="${[x,y,w,h].join(",")}"><defs><clipPath id="${m}">`+rect(fx,y+8,fw,h-8,"white")+
     '</clipPath></defs>'+rect(x,y,w,h,"url(#kbOak)","#322826",5)+rect(fx,y+8,fw,h-8,"#211f24")+
     DoorwayView.slot(dest,{x:fx,y:y+8,width:fw,height:h-8},{cut:m})+
     p(`M${x+3} ${y+h}h${w-6}`,"none","#9c7b59",5)+"</g>";
 }
 function wall(rev,q){
   const seed=rev?53:9,lamp=rev?888:735;
   const floor="M90 526h1100l90 190v4H0v-4Z";
   return '<g id="layer-back">'+rect(0,0,1280,720,"#29282a")+
     p("M0 0l90 73v453L0 716Zm1280 0-90 73v453l90 190Z","#26272a","#393338",4)+
     rect(90,73,1100,453,"url(#kbWall)")+
     (q==="low"?"":'<image x="90" y="73" width="1100" height="453" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".34"/>')+
     Array.from({length:19},(_,i)=>`<path d="M${100+i*53} ${96+(i*27+seed)%381}h${21+(i*13)%29}" stroke="#998273" opacity=".17"/>`).join("")+
     p(floor,"#3f3633","#2b2428",4)+
     p("M77 555h1126M52 604h1174M24 663h1232M225 526l-85 194m260-194-41 194m237-194-10 194m227-194 36 194m181-194 76 194","none","#252427",3)+
     p("M90 109h1100m-1100 377h1100","none","#82715f",3)+
     el(lamp,335,490,352,"url(#kbLamp)")+"</g>";
 }
 const chain=(q)=>p("M735 38v90m-15 0h30l24 25-12 6h-54l-12-6Z","url(#kbIron)","#241f23",4)+
   el(735,156,23,4,"#d2ae7a")+(q==="high"?p("M709 148l16-15h19","none","#a99573",1.1):"");
 function tube(x,y,len,lip,active=false){
   const pointed=lip?`M${x+len-19} ${y-12}l19 12-19 12Z`:`M${x+19} ${y-12}l-19 12 19 12Z`;
   return p(`M${x+13} ${y-11}h${len-26}v22H${x+13}Z`,"url(#kbIron)","#252527",2.5)+
     p(pointed,"url(#kbBrass)","#4c4137",2)+
     p(`M${x+25} ${y-6}h${len-50}`,"none",active?"#b49b7d":"#7d7a70",1.25)+
     el(x+len*.50,y,9,13,"url(#kbIron)","#242528",3);
 }
 function face(e,q){
   let s=rect(421,212,473,225,"url(#kbOak)","#312724",5)+rect(431,223,453,205,"url(#kbWood)")+
     rect(449,230,419,181,"#45433d","#8b765d",2)+rect(460,237,396,169,"url(#kbIron)","#332b2a",2);
   for(const [i,y] of ys.entries()){
     const c=i===e.rail?"#be9a67":"#5d5851";
     s+=`<g role="img" aria-label="${K.names[i]} rail: ${i===e.rail?"long bright wear":"short dark scratches"}">`+
       p(`M485 ${y}h342`,"none","#262729",10)+
       p(`M504 ${y}h${i===e.rail?302:46+i*8}`,"none",c,i===e.rail?3.4:2.4)+
       p(`M513 ${y+2}h${i===e.rail?268:20}`,"none",c,i===e.rail?1.5:.55)+"</g>";
   }
   if(q==="high")s+=p("M467 241h34m334 7v19m-360 127h37m309 0h22","none","#998875",1.35);
   return s;
 }
 function back(e,q){
   const x=e.rearLip?826:494;
   let a=rect(412,197,510,275,"url(#kbOak)","#2d2725",6)+
      rect(429,209,475,248,"url(#kbWood)")+
      rect(455,251,409,125,"#53463c","#ad8865",3)+
      rect(475,266,369,91,"url(#kbIron)","#302927",4)+
      p("M500 313h321","none","#272729",25)+
      p("M516 304h294","none","#677071",2);
   a+=`<g role="img" aria-label="Rear face: a crescent stop on the ${word(e.rearLip)}">`+
      p(`M${x-13} 285q26 17 0 53 40-17 30-38-4-12-30-15Z`,"url(#kbBrass)","#2f2927",3)+
      p(`M${x-10} 288q15 8 13 23-2 16-13 24`,"none","#ecd2a0",2.25)+"</g>";
   a+=p("M526 407h37l15 4 39-3m38 1h84l27 3", "none","#886e51",2);
   if(q!=="low")a+=p("M474 267h336m-333 90h341","none","#8b8881",1.2);
   return a;
 }
 function scene(room,s,e,hs,q,passive=false){
   const rev=room===K.rear;
   let art="",hot="";
   const mount=(id,x,y,w,h,name,object)=>{
     const v="v_kb_"+id;art+='<g id="'+v+'">'+object+'</g>';
     if(!passive)hot+=hs("kb-"+id,x,y,w,h,name,v);
   };
   const wooden="M370 475h623l35 41H341ZM352 519h661v26H352Z";
   mount("back",125,184,181,344,rev?"Return to the working face":"Return to the Service Court",
      portal(rev?K.bench:"servicecourt",133,191,165,335,"back"));
   art+=chain(q);
   if(rev){
     art+=passive?rect(412,197,510,275,"url(#kbOak)","#2d2725",6):back(e,q);
     if(!passive&&UnderShelfRoom.available())mount("shelf",1004,183,164,345,"Walk through to the low shelf",
       portal(UnderShelf.room,1010,191,153,335,"shelf"));
   }
   else{
     mount("rear",987,182,175,348,"Walk around to the back of the jig",portal(K.rear,995,191,159,335,"rear"));
     art+=passive?rect(421,212,473,225,"url(#kbOak)","#312724",5):face(e,q);
   }
   if(!passive)art+=rect(448,150,227,42,"#ae9271","#5c4636",2)+
     (rev?'<text x="561" y="176" text-anchor="middle" fill="#3d2f25" font-size="15">The taper meets the crescent.</text>':
       '<text x="561" y="176" text-anchor="middle" fill="#3d2f25" font-size="15">Wear tells which rail carried it.</text>');
   art+=p("M469 414h25l-4 68h-21Zm366 0h25l4 68h-22Z","url(#kbIron)","#2c2927",3);
   art+=p(wooden,"url(#kbOak)","#2a2323",4)+
      p("M364 514h644m-646 23h638","none","#aa8055",2)+
      p("M365 545h23l-13 98h-22Zm614 0h23l18 98h-26Z","url(#kbOak)","#2f2525",3)+
      el(673,627,324,15,"#2b2627");
   if(q!=="low")art+=p(wooden,"url(#kbWood)");
   if(!rev&&!passive){
     if(!s.released){
       ys.forEach((y,i)=>{
         const chosen=s.rail===i;
         mount("rail"+i,444,y-19,427,38,"Seat the bar in the "+K.names[i].toLowerCase()+" rail",
          chosen?tube(525,y,254,s.lip,true):el(843,y,7,7,"#866c54","#343030",2));
       });
       mount("reverse",406,455,178,84,"Turn the tapered bar end for end",
          rect(420,479,151,45,"#5f4937","#3e2c28",3)+tube(441,502,107,s.lip));
       mount("draw",803,455,167,84,"Draw the bar across the jig",
          rect(818,479,133,45,"url(#kbIron)","#492f28",3)+p("M841 501h78m-10-7 13 7-13 7","none","#b89c72",3));
     }else{
       art+=tube(e.lip?563:500,ys[e.rail],254,e.lip,true);
       if(!s.filed) mount("take",590,450,185,89,"Take the witness slip from beneath the bolt",
          p("M609 477l134-18 19 54-145 15Z","#c0a27e","#654b38",3)+
          p("M622 487l104-13m-96 24 86-11m-79 23 109-14","none","#785a49",2));
       else art+=rect(592,465,178,54,"#aa8c6b","#684e3d",2)+
          '<text x="681" y="487" text-anchor="middle" fill="#352822" font-size="14">The glass saw the bar.</text><text x="681" y="507" text-anchor="middle" fill="#3a2b25" font-size="14">It did not see me.</text>';
     }
   }
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-keeper-bolt="${rev?"rear":"front"}" data-door-wall="90,73,1190,526">${defs+wall(rev,q)}<g id="layer-mid">${art}</g><g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
 }
 return {scene};
})();
