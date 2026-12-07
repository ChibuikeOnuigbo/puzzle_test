"use strict";
const ReturnTicketArt=(M=>{
 const p=(d,f="none",s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const r=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const e=(x,y,a,b,f,s="none",w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const g=(id,s)=>'<g id="v_ot-'+id+'">'+s+'</g>';
 const G=(x,y,a)=>'<g transform="translate('+x+' '+y+')">'+a+'</g>';
 const door=[138,166,164,367];
 const address=["upper left","upper middle","upper right","lower left","lower middle","lower right"];
 const names=["ochre","moss","slate"],paper=["#b38b58","#889175","#8d9fa1"];
 const marks=(mask,palette,attribute,offset=0)=>{
  return mask.map((hole,i)=>{
   const x=22+i%3*23,y=33+Math.floor(i/3)*23;
   return '<g '+attribute+'="'+i+'">'+
    (hole||!offset?e(x,y,7,7,palette[hole?0:1],palette[hole?1:0],1.3):e(x,y,7,7,palette[1],palette[1],1.3))+'</g>';
  }).join("");
 };
 const card=(i,mask,lit,attr)=>p("M0 0h84l20 20v59H0Z",paper[i],"#504234",2)+
   p("M7 7h71l18 18v46H7Z","none","#5f5d4e",1)+p("M82 1v20h21M14 16h31M14 67h75","none","#605845",1.2)+
   marks(mask,lit?["#ffdc84","#5d5040"]:["#51483c","#51483c"],attr,lit?0:1)+
   p("M10 4h16M97 61v12h-16","none","#d2b98f",1.4);
 function render(q,s,edition,hs,preview=false){
  const returnCut={x:149,y:181,width:142,height:349};
  const text=(y,t)=>'<text x="0" y="'+y+'" text-anchor="middle" fill="#d8b992" font-family="serif" font-size="12" letter-spacing="2">'+t+'</text>';
  const back='<defs><linearGradient id="ot-wall" x2=".0" y2="1"><stop stop-color="#2b373b"/><stop offset=".54" stop-color="#404749"/><stop offset="1" stop-color="#252c31"/></linearGradient>'+
   '<linearGradient id="ot-front" x2=".18" y2="1"><stop stop-color="#765f49"/><stop offset=".12" stop-color="#8d7353"/><stop offset=".61" stop-color="#3d342b"/><stop offset="1" stop-color="#211e1d"/></linearGradient>'+
   '<radialGradient id="ot-hush"><stop stop-color="#d19c62" stop-opacity=".32"/><stop offset="1" stop-color="#c99669" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="ot-door-cut">'+r(returnCut.x,returnCut.y,returnCut.width,returnCut.height,"white")+'</clipPath>'+
   '<clipPath id="ot-ground">'+p("M102 533h1076l102 187H0Z","white")+'</clipPath></defs>'+
   r(0,0,1280,720,"#1c2329")+r(102,50,1076,483,"url(#ot-wall)")+
   (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="102" y="50" width="1076" height="483" preserveAspectRatio="none" opacity=".23"/>')+
   p("M102 50 0 0v720l102-187Zm1076 0 102-50v720l-102-187Z","#22262b")+
   p("M102 533h1076l102 187H0Z","#3b3531")+
   (q==="low"?"":'<image href="art/north-clock/plank-'+q+'.webp" x="0" y="533" width="1280" height="187" preserveAspectRatio="none" clip-path="url(#ot-ground)" opacity=".26"/>')+
   p("M102 533h1076M55 621h1170M363 533 289 720m339-187v187m347-187 82 187","none","#242221",3)+
   e(658,317,422,245,"url(#ot-hush)")+
   p("M108 99h969q60 0 60 42v304m-1030-316h984","none","#1a2329",13)+
   p("M108 95h969q57 0 57 46v304","none","#62645c",3)+
   p("M666 51v84m-19 2h38l21 21h-81Z","url(#ot-front)","#4f4035",3)+e(665,158,29,4,"#d6b276");
  const frame=g("back",'<g data-wall-frame="'+door+'">'+
   r(...door,"#594c3f","#211c1b",5)+r(returnCut.x,returnCut.y,returnCut.width,returnCut.height,"#22232a","#705d48",2)+
   (preview?"":DoorwayView.slot(M.parent,returnCut,{cut:"ot-door-cut"}))+
   p("M149 181l38 14v298l-38 28Z","#574c3e","#29211b",2)+
   p("M156 200l22 9v274l-22 20Z","none","#7e694d",1.6)+r(171,355,9,15,"#4c4132","#ae8760",1)+
   p("M173 361h7M136 532h168","none","#b09975",2)+'</g>');
  const bench=e(723,656,353,30,"#242020")+
   p("M445 467h553l76 63H362Z","url(#ot-front)","#282220",4)+
   p("M363 529h712v42H363Z","url(#ot-front)","#2a231c",3)+
   p("M387 567h47l-2 85h-38Zm614 0h44l-9 85h-37Z","url(#ot-front)","#2a231c",4)+
   p("M409 608h603v13H409Z","url(#ot-front)","#322923",2)+
   p("M378 540h681m-667 11h658m-620 20v70m583-70v73","none","#977759",1.5)+
   (q==="low"?"":p("M469 480c93 9 124-4 189 3m-273 81h153m156-4h93m73-6h149m-517-50h83m318-12h71","none","#a7805b",1.8));
  const glass='<defs><linearGradient id="ot-glass" x2=".72" y2="1"><stop stop-color="'+(s.lit?"#ffeea6":"#516263")+'"/><stop offset="1" stop-color="'+(s.lit?"#ad7147":"#29393e")+'"/></linearGradient></defs>';
  const box=glass+r(504,235,422,269,"#42352a","#211d1c",5)+r(516,245,400,243,"url(#ot-front)","#8a6c4e",2)+
   r(545,270,225,168,"#2c3130","#ac8761",3)+r(560,281,195,146,"url(#ot-glass)","#51473b",4)+
   p("M568 292h174m-174 125h174","none",s.lit?"#ffe4a4":"#657373",1)+
   r(526,456,375,25,"#645442","#30251f",3)+
   p("M546 463h131m27 0h173","none","#a48058",1.3)+
   e(531,261,4,4,"#d2ab78","#4d3a2d")+e(898,261,4,4,"#d2ab78","#4d3a2d");
  const die=G(798,279,p("M0 0h84l20 20v80H0Z","#a58659","#3e3329",2)+
   p("M7 7h75l15 15v71H7Z","none","#d3b17c",1.5)+
   marks(edition.die,[s.lit?"#ffdc84":"#3b3229","#c4a16c"],"data-real-die")+
   '<g transform="translate(51 0)">'+text(88,"DIE")+'</g>');
  const light=g("lamp",r(853,393,42,55,"#594732","#ae8d63",2)+
   e(874,407,7,7,s.lit?"#f3c778":"#5d5244","#352d25",2)+
   p("M875 425v"+(s.lit?-15:12),"none","#dbbc87",6)+e(875,s.lit?408:438,5,5,"#524131","#cda877",1.4));
  const labels=(mask)=>mask.flatMap((on,i)=>on?[address[i]]:[]).join(", ");
  const scaled=(x,y,i,m,l,a)=>G(x,y,'<g transform="scale(1.08)">'+card(i,m,l,a)+'</g>');
  const seat=s.card===null?"":g("seated",scaled(602,307,s.card,edition.cards[s.card],s.lit,"data-ticket-cut"));
  const recovered=g("recover",r(530,442,76,34,"#473d31","#ab875b",2)+p("M548 455h40v7h-40Z","#1e2325","#372c23",2)+
   p("M542 450h7m36 0h9M545 468h46", "none","#b99769",1.5)+
   (s.card===null?"":p("M550 460h34l-4 8h-24Z",paper[s.card],"#524438",1.2)));
  const cards=names.map((name,i)=>g("seat-"+i,r(457+i*157,490,133,78,"#2c2520","#786246",2)+
   (s.card===i?r(466+i*157,497,114,61,"#272421","#a27e58",1.1):
    G(476+i*157,498,'<g transform="scale(.88 .75)">'+card(i,edition.cards[i],false,"data-printed-dot")+'</g>')))).join("");
  const filed=s.filed?p("M593 334l113-21 21 62-116 20Z","#b49165","#3d3329",2)+
   p("M611 346l79-14m-73 24 54-10m-51 22 77-15","none","#655340",2)+e(688,364,5,5,"#974736"):"";
  const k=(id,b,name)=>hs("ot-"+id,...b,name,"v_ot-"+id);
  const current=s.card===null?"No ticket in the lightbox.":!s.lit?"The lamp is off.":
   names[s.card]+" ticket. Light through "+labels(edition.cards[s.card])+".";
  const dieRead=preview?"":'<g class="ot-die-focus" tabindex="0" role="img" aria-label="Die openings: '+labels(edition.die)+'. '+current+'">'+
    '<rect x="798" y="279" width="104" height="102" fill="transparent" pointer-events="none"/></g>';
  const hits=preview?"":k("back",door,"Return to the maintenance passage")+WaxWitnessRoom.point(hs,preview)+
   (!s.filed?k("lamp",[844,385,61,68],s.lit?"Switch off the lightbox":"Switch on the lightbox")+
    dieRead+
    k("recover",[526,439,85,45],"Pull the original from the checking slot")+
    names.map((name,i)=>k("seat-"+i,[457+i*157,490,133,78],(s.card===i?"Lift ":"Seat ")+name+" ticket")).join(""):"");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-return-ticket="" data-door-wall="102,50,1178,533"><g id="layer-back">'+back+
   '</g><g id="layer-mid">'+frame+WaxWitnessRoom.door(preview)+'<g transform="translate(48 0) scale(.86 1)">'+bench+'</g>'+'<g id="ot-live">'+box+die+(s.filed?filed:light+seat+recovered+cards)+'</g></g><g id="layer-front"></g>'+
   '<g id="hotspots">'+hits+'</g></svg>';
 }
 return Object.freeze({render});
})(ReturnTicket);
