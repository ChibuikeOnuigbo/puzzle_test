"use strict";
const PaintedStreetArt=(D=>{
 const positions=[351,557,763],width=188,top=192,bottom=429;
 const doors={entry:[980,171,166,362],back:[136,171,166,362]};
 const p=(d,f="none",s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const r=(x,y,w,h,f,s="none",sw=1,rr=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rr+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const e=(x,y,rx,ry,f,s="none",w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const g=(id,body)=>'<g id="v_ps-'+id+'">'+body+'</g>',shift=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
 function door(id,target,preview){
  const [x,y,w,h]=doors[id],cut="ps-hole-"+id,ap={x:x+11,y:y+12,width:w-22,height:h-16};
  return g(id,'<g data-wall-frame="'+doors[id]+'"><defs><clipPath id="'+cut+'">'+r(ap.x,ap.y,ap.width,ap.height,"white")+'</clipPath></defs>'+
   r(x,y,w,h,"#554b42","#282321",5)+r(ap.x,ap.y,ap.width,ap.height,"#24292a","#907c63",1.5)+
   (preview?"":DoorwayView.slot(target,ap,{cut}))+p("M"+(x+11)+" "+(y+12)+"l25 29v"+(h-75)+"l-25 30Z","#423a34","#282421",2)+
   p("M"+(x+12)+" "+(y+205)+"h16","none","#a78757",3)+p("M"+(x-3)+" "+(y+h)+"h"+(w+6),"none","#8d7b69",2)+'</g>');
 }
 function base(q){
  const grad=(id,a,b)=>'<linearGradient id="ps-'+id+'" x2="12%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  return '<defs>'+grad("wall","#393c37","#383432")+grad("sky","#222e3a","#57616a")+grad("wood","#735342","#2f2825")+grad("brass","#bda078","#5b4b3a")+
   '<radialGradient id="ps-light"><stop stop-color="#dca76c" stop-opacity=".24"/><stop offset="1" stop-color="#c9945f" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="ps-shadow"><stop stop-color="#211b18" stop-opacity=".85"/><stop offset="1" stop-color="#211b18" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="ps-floor"><path d="M102 533h1076l102 187H0Z"/></clipPath></defs>'+
   r(0,0,1280,720,"#222826")+r(102,55,1076,478,"url(#ps-wall)")+
   (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="102" y="55" width="1076" height="478" preserveAspectRatio="none" opacity=".22"/>')+
   p("M102 55 0 0v720l102-187Zm1076 0 102-55v720l-102-187Z","#272928")+
   p("M102 533h1076l102 187H0Z","#39332e")+
   (q==="low"?"":'<image href="art/north-clock/plank-'+q+'.webp" x="0" y="533" width="1280" height="187" preserveAspectRatio="none" clip-path="url(#ps-floor)" opacity=".26"/>')+
   p("M102 533h1076m-1123 70h1169m-1197 52h1226m-843-122-114 187m355-187v187m254-187 103 187","none","#272724",3)+
   p("M103 107h1073m-1073 9h1073m-1073 397h1073","none","#5e5645",2)+e(658,338,515,344,"url(#ps-light)")+
   p("M655 55v56m-17 2h34l23 23h-80Z","url(#ps-brass)","#332923",3)+e(655,137,35,6,"#d5b387","#645343",1);
 }
 function landscape(x,i,q){
  const far='#24323b',stone='#63636a',dim='#383e47';
  const lit=q==="low"?"":p("M-16 167h75m6 0h39m-109 21h182m-145-89h49m56 24h27m-51 10h43","none","#777577",1.5)+
   p("M-28 168v-46l20-15h22l14 16v43m11 0v-28l12-16h16v22m85 26v-45l23-13h25l19 19v37","none","#4b5058",2)+
   p("M-22 129h12v15h-12Zm17 1h13v14H-5Zm180 2h12v12h-12Zm18 0h11v11h-11Z","#404950","#2b3940",1)+
   p("M-17 132v10m193-9v8m24-7v7m-144-9h6","none","#9a8364",1)+
   p("M-17 225q36-4 62 0m-34 4 30-1m107-3 46 2m-60 4h62","none","#78818a",.9)+
   pathRain();
  function pathRain(){
   const rain=Array.from({length:q==="high"?20:11},(_,j)=>{
    const x=(j*47)%223-23,y=27+(j*31)%166;
    return "M"+x+" "+y+"l-2 5";
   }).join("");
   return p(rain,"none","#717b82",.6);
  }
  return shift(x,0,p("M-80 109l43-31 60 20 45-30 48 20 31-29 58 24 67-10v152H-80Z",far)+
   p("M-62 174v-59l54-13 48 22 26-22 76 3 25 23 57-11 36 18v40Z",dim)+
   p("M-80 172h347v66H-80Z",stone)+p("M15 172v-29H55v29m73 0v-28h29v28m13 0v-30h31v30","none","#313941",3)+
   p("M66 211v-66q27-45 54 0v66Z","#6a6865","#2d3135",3)+p("M73 209v-62q20-35 40 0v62Z","#28353c")+
   p("M84 209v-41h18v41Z","#646e6c")+p("M93 170v38","none","#394342",1.4)+e(101,191,1.8,2,"#aa9b72")+
   p("M-41 204h310m-299 14H256m-258 9h231","none","#363c42",2)+lit);
 }
 function bars(x){
  return shift(x,0,p("M-55 219h293v-19H-55Z","#30352f","#202622",2)+
   p("M-55 201h293","none","#60675c",2)+[-17,18,54,93,131,167,204].map((v,i)=>
    p("M"+v+" 232V"+(i===3?51:152)+"l5-9 5 9v"+(i===3?181:80)+"Z","#343933","#202723",1.6)+
    p("M"+(v+1)+" "+(i===3?63:165)+"v"+(i===3?130:31),"none","#777c68",i===3?2:1)+
    (i===3?p("M"+(v-6)+" 146h22v7h-22Z","#a28353","#322c22",1.4):"")).join(""));
 }
 function display(q,s,d,hs,preview){
  const proof=s.kept&&d.index;
  const views=positions.map((x,i)=>{
   const clip="ps-glass-"+i,pose=D.project(d,i,s.stop),keep=s.kept&&i===proof;
   const alt=D.locations[i]+" opening: the wide iron picket stands "+D.alignment(d,i,s.stop)+".";
   return '<g transform="translate('+x+' '+top+')"><defs><clipPath id="'+clip+'">'+r(0,0,width,bottom-top,"white","none",1,4)+'</clipPath></defs>'+
    r(-7,-8,width+14,bottom-top+18,"#594c3d","#281f1c",4,4)+
    '<g clip-path="url(#'+clip+')" '+(preview?"":'tabindex="0" role="img" aria-label="'+alt+'"')+' data-ps-window="'+i+'">'+
    r(0,0,width,bottom-top,"url(#ps-sky)")+'<g data-ps-far="">'+landscape(pose.entry,i,q)+'</g><g data-ps-near="">'+bars(pose.bar)+'</g>'+
    p("M7 4h174v226","none",keep?"#dfb37b":"#a6a89b",keep?2.4:1.2)+
    '</g><path d="M-4 234H192v7H-4Z" fill="#645948" stroke="#302822" stroke-width="2"/></g>';
  }).join("");
  const bench=p("M337 493h626l33 29H305Z","url(#ps-wood)","#322923",4)+
   p("M307 523h685v16H307Zm27 16h29v39h-29Zm602 0h31v39h-31Z","url(#ps-wood)","#292424",3)+p("M329 525h645","none","#8c7054",2);
  const stem=x=>p("M"+x+" 489v-30l16-5","none","#98734e",4)+e(x+16,454,7,5,"#ba9661","#493724",1.6);
  const lever=positions.map((x,i)=>g("test-"+i,e(x+94,480,24,8,"#322d29","#625140",1.8)+stem(x+90)+
   (s.kept&&i===proof?r(x+98,467,19,14,"#d9c197","#6b513a",1.2):""))).join("");
  const handles=[455,655,855],rail=p("M419 571H891l-29 15H443Z","url(#ps-wood)","#292421",3)+
   p("M439 575h434","none","#8f7856",2)+handles.map((x,i)=>g("drift-"+i,e(x,574,11,4,"#252220","#6f624d",1))).join("");
  const moving=g("handle",shift(handles[s.stop+1],0,p("M-25 577h50l9-17H-28Z","url(#ps-brass)","#3b3024",2)+
   p("M-12 560v-17q0-8 6-8h13q6 0 6 8v17","none","#b2966f",5)));
  const caption='<text x="650" y="632" fill="#bbad8b" font-size="15" letter-spacing=".3" font-family="Georgia, serif" text-anchor="middle">A print moves as one.</text>';
  const hotspots=preview?"":D.detents.map((_,i)=>hs("ps-drift-"+i,handles[i]-36,528,72,63,
   "Slide the viewer to the "+["left stop","centre","right stop"][i]+(s.stop===i-1?", current position":""),"v_ps-drift-"+i)).join("")+
   (!s.kept?positions.map((x,i)=>hs("ps-test-"+i,x+63,438,65,54,"Lift the "+D.locations[i]+" scenery latch","v_ps-test-"+i)).join(""):"");
  return {art:views+bench+lever+rail+moving+caption,hotspots};
 }
 function draw(q,s,d,hs,preview=false){
  const props=display(q,s,d,hs,preview);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-painted-street="" data-door-wall="102,55,1178,533"><g id="layer-back">'+base(q)+'</g>'+
   '<g id="layer-mid">'+door("back",D.parent,preview)+RainLaneRoom.entry(preview)+e(656,576,344,27,"url(#ps-shadow)")+
   '<g id="ps-live">'+props.art+'</g></g><g id="layer-front"></g><g id="hotspots">'+
   (preview?"":hs("ps-back",...doors.back,"Return to the hoist room","v_ps-back"))+RainLaneRoom.anchor(hs,preview)+props.hotspots+'</g></svg>';
 }
 return Object.freeze({doors,door,draw});
})(PaintedStreet);
