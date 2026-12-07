"use strict";
const SurveyUnderprintArt=(F=>{
  const R=(x,y,w,h,f,s="none",sw=1,more="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${more}/>`;
  const P=(d,f,s="none",sw=1,more="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const E=(x,y,rx,ry,f,more="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${more}/>`;
  const G=(id,art)=>`<g id="v_up-${id}">${art}</g>`;
  const door=[127,177,146,333],xs=[387,565,743,921],lane=[327,383,439],icons=["M0-10l8 16H-8Z","M-8-6h16V6h-16Z","M0-9l9 9-9 9-9-9Z"];
  const icon=(i,x,y,c)=>P(icons[i],"none",c,2,`transform="translate(${x} ${y})"`);
  const bolts=(x,y)=>E(x,y,4,3,"#181b1b")+P(`M${x-2} ${y+1}l4-2`,"none","#988c71",1);
  const groove=(i,a,b)=>`M${xs[i]} ${lane[a]}h16C${xs[i]+71} ${lane[a]} ${xs[i]+107} ${lane[b]} ${xs[i+1]-16} ${lane[b]}h16`;
  function display(t){
    if(!t.mark)return "";
    const {path,miss,progress}=t.mark;
    return [0,1,2].map(i=>{
      const step=Math.max(0,Math.min(1,progress-i));
      return step?P(groove(i,path[i],path[i+1]),"none",miss===i?"#db9b75":"#dce8bb",3.5,
        `pathLength="1" stroke-dasharray="${step} 1"`):"";
    }).join("")+(miss>=0&&progress>=miss+1?E(xs[miss+1],lane[path[miss+1]],7,7,"#d69b73"):"");
  }
  function routePanel(t){
    let art="";
    for(let i=0;i<3;i++){
      art+=R(xs[i]+2,297,174,174,"url(#up-lacquer)","#1d2b2b",3)+
        R(xs[i]+7,303,164,160,"none","#526259",1.3);
      for(let j=0;j<3;j++){
        const b=F.shift(i,j,t.s.positions[i]),d=groove(i,j,b);
        // Wider dark pocket + a narrower light rim: intersections are engraved overpasses.
        art+=P(d,"none","#172423",8)+P(d,"none","#91aa9e",2.3,`data-up-channel="${i},${j},${b}" stroke-dasharray="${["none","5 4","1 5"][j]}"`);
      }
      const cx=xs[i]+89;
      art+=G(String(i),E(cx,496,30,21,"#222420")+E(cx,493,25,17,"url(#up-bronze)")+
        E(cx,491,17,10,"#45463a")+P(`M${cx-12} 492h24M${cx} 483v18`,"none","#b9a078",1.6,
          `transform="rotate(${120*t.s.positions[i]} ${cx} 491)"`));
    }
    art+=icon(0,362,lane[0],"#8e9181")+icon(1,362,lane[1],"#8e9181")+icon(2,362,lane[2],"#8e9181")+
      P(`M372 ${lane[t.e.start]}h15`,"none","#d5c197",3.6)+E(359,lane[t.e.start],4,4,"#dacaa4")+
      '<g data-up-trace>'+display(t)+'</g>';
    for(let i=1;i<=3;i++)for(let j=0;j<3;j++){
      art+=E(xs[i],lane[j],6,6,"#2c3c3a")+icon(j,xs[i],lane[j],"#9d9e8c");
    }
    const signature=t.e.proof.map((j,i)=>icon(j,446+179*i,224,"#d8c1a0")).join("");
    return art+P("M388 194h541l-5 56-282 5-255-6Z","url(#up-paper)","#222b29",3)+
      P("M394 203l523-2m-521 41 366 3m11-2 143-4","none","#84705a",1)+
      P("M478 227h118m59 0h118","none","#604b3b",8)+
      P("M478 227h118m59 0h118","none","#ae997b",2,"stroke-dasharray=\"3 5\"")+
      [447,625,804].map(x=>E(x,224,17,16,"#4f4b44")).join("")+signature+
      P("M403 220h20m-9-6 9 6-9 6M829 224h28m-6-5 6 5-6 5","none","#4f4b44",2)+
      P("M870 219h26v15h-26Zm2-4h20v5m-3-3h4","none","#4f4b44",1.8)+
      `<g data-up-witness="${t.e.proof.join(",")}" role="img" aria-label="Pinned route: ${t.e.proof.map(i=>["triangle","square","diamond"][i]).join(", ")}"></g>`;
  }
  function scene(t,h,q,passive=false){
    const grain=q!=="low";
    const [x,y,w,height]=door;
    const cut="up-portal";
    const defs=`<defs>
      <linearGradient id="up-wall" x2="47%" y2="100%"><stop stop-color="#444444"/><stop offset="1" stop-color="#272d30"/></linearGradient>
      <linearGradient id="up-floor" x2="0" y2="100%"><stop stop-color="#42423a"/><stop offset="1" stop-color="#232323"/></linearGradient>
      <linearGradient id="up-bronze" x2="29%" y2="100%"><stop stop-color="#b8aa87"/><stop offset=".47" stop-color="#77745c"/><stop offset="1" stop-color="#45463b"/></linearGradient>
      <linearGradient id="up-paper" x2="44%" y2="100%"><stop stop-color="#beb094"/><stop offset="1" stop-color="#a18f73"/></linearGradient>
      <linearGradient id="up-lacquer" x2="10%" y2="100%"><stop stop-color="#3c5351"/><stop offset=".52" stop-color="#425653"/><stop offset="1" stop-color="#2a3b38"/></linearGradient>
      <linearGradient id="up-front" x2="20%" y2="100%"><stop stop-color="#766953"/><stop offset="1" stop-color="#383630"/></linearGradient>
      <radialGradient id="up-shadow"><stop stop-color="#11171a" stop-opacity=".8"/><stop offset="1" stop-color="#17191c" stop-opacity="0"/></radialGradient>
      <clipPath id="${cut}">${R(x+12,y+11,w-24,height-15,"#fff")}</clipPath>
      <clipPath id="up-press-cut"><path d="M373 174h565l42 117v251H332V291Z"/></clipPath>
      ${grain?`<pattern id="up-plaster" width="312" height="242" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="312" height="242"/></pattern>
      <pattern id="up-grain" width="396" height="191" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="396" height="191" preserveAspectRatio="none"/></pattern>`:""}
      </defs>`;
    const floor=P("M94 510h1092l94 210H0Z","url(#up-floor)","#272c2b",4)+
      P("M94 499h1092M69 566h1142m-1178 81h1212M273 510l-117 210m327-210-48 210m295-210 35 210m179-210 129 210","none","#2d2b2b",3);
    const arch=`<g id="v_up-out" data-wall-frame="${door.join(",")}">`+
      R(x,y,w,height,"url(#up-bronze)","#262a28",6)+R(x+11,y+10,w-22,height-12,"#353331","#615d50",2)+
      (passive?"":DoorwayView.slot(F.home,{x:x+12,y:y+11,width:w-24,height:height-15},{cut}))+
      P(`M${x-2} 508h${w+4}l6 6H${x-8}Z`,"#857a64","#39332d",1.5)+
      P(`M${x+7} 504V184h${w-15}v320`,"none","#ac9670",1.3)+'</g>';
    const wall=R(0,0,1280,720,"#252b31")+R(94,65,1092,445,"url(#up-wall)")+
      (grain?R(94,65,1092,444,"url(#up-plaster)","none",1,'opacity=".45" style="mix-blend-mode:soft-light"'):"");
    const pipes=P("M289 494V133q0-15 15-15h85m547 0h176q15 0 15 15v101","none","#262825",9)+
      P("M289 494V133q0-15 15-15h85m547 0h176q15 0 15 15v101","none","#727064",3.2);
    const furniture=E(648,646,386,39,"url(#up-shadow)")+
      P("M360 522h32l-15 111h-24Zm560 0h31l12 111h-27Z","url(#up-front)","#292522",4)+
      P("M380 593h560l1 13H378Z","url(#up-front)","#342e29",3)+
      P("M373 174h565l42 117v251H332V291Z","url(#up-front)","#252c29",5)+
      (grain?R(331,174,650,370,"url(#up-grain)","none",1,'opacity=".65" style="mix-blend-mode:soft-light" clip-path="url(#up-press-cut)"'):"")+
      P("M333 527h646m-636-231 35-113h554l37 113m-623 10v212h620V306","none","#a88c65",1.6)+
      [[343,310],[970,311],[343,520],[972,520]].map(([x,y])=>bolts(x,y)).join("");
    const rag=G("rag",E(1021,565,51,14,"url(#up-shadow)")+
      P("M972 550l12-13 17 3 14-9 24 12 16 3 13 18-28 1-31-8-30 7Z","#7a7461","#383a32",2)+
      P("M990 548l9-4 9 3 10-5 11 10-6 5-19-6-12 4Z","#69483d")+
      P("M980 553l26-3m8 4 24 7m-11-16 27 5m-69 10-12 5m19-4-5 6","none","#a29477",1.2));
    const lever=G("trace",R(995,294,89,111,"url(#up-front)","#2e2927",3)+
      P("M1040 312v63","none","#282f2a",12)+P("M1041 320v29","none","#ba9e79",12)+
      E(1041,t.flow?365:319,19,11,"url(#up-bronze)")+bolts(1005,305)+bolts(1074,392));
    const proof=G("take",R(990,424,96,98,"url(#up-bronze)","#302e2a",4)+
      R(998,456,79,35,"#2c3333","#44483e",2)+
      (t.s.opened&&!t.s.filed?P("M1002 447l72-9 3 48-69 5Z","#7a9d9c","#354f53",2)+
      P("M1009 458l31-3 2 18-31 2Zm5 8 25-3m9-10 16-3m-16 10 15-2","none","#d5e3ce",1.8):""));
    const footway=passive?{art:"",hot:""}:ErasedFootwayRoom.fromPress(h);
    let hot="";
    const hs=(id,x,y,w,z,label)=>h("up-"+id,x,y,w,z,label,"v_up-"+id);
    if(!passive){
      hot=hs("out",...door,"Return to the survey recess")+footway.hot;
      if(!t.s.opened){
        for(let i=0;i<3;i++)hot+=hs(String(i),xs[i]+53,466,72,57,`Turn cylinder ${i+1}, notch ${t.s.positions[i]+1}. Routes from top to bottom: ${[0,1,2].map(j=>["top","middle","bottom"][F.shift(i,j,t.s.positions[i])]).join(", ")}.`);
        hot+=hs("trace",989,287,103,121,`Pull the tracer. Ink enters at the ${["top","middle","bottom"][t.e.start]} groove. Pinned waypoints: ${t.e.proof.map(i=>["top","middle","bottom"][i]).join(", ")}.`);
      }
      if(t.s.opened&&!t.s.filed)hot+=hs("take",984,416,109,110,"Lift the recovered blue sheet");
      if(!t.s.noticed)hot+=hs("rag",969,529,106,47,"Look at the ink-stiff rag");
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-survey-underprint data-door-wall="94,65,1186,510">${defs}
      <g id="layer-back">${wall+floor+pipes+arch+FixtureLight.hang("up-lamp",662,143,{wide:1.13,roof:65,enamel:"#695e4e",spill:[660,383,291]})}</g>
      <g id="layer-mid"><g id="up-press">${furniture+routePanel(t)+lever+proof+rag+footway.art}</g></g>
      <g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
  }
  return {scene,display};
})(SurveyUnderprint);
