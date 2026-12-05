/* Original period-inspired furniture. Draw furniture before the objects it supports. */
"use strict";
const FurnitureArt=(()=>{
  const detail=()=>Settings.get("quality")!=="low";
  const rich=()=>Settings.get("quality")==="high";
  const n=v=>Math.round(v*100)/100;
  const palettes={
    pine:["#302319","#6b4e32","#a78354","#c3a372"],
    oak:["#211714","#533723","#876341","#b59666"],
    walnut:["#261a17","#52362a","#825b44","#b18e66"],
    painted:["#202622","#414841","#687063","#a0997a"],
    iron:["#161a18","#2b3832","#566557","#8b9580"]
  };
  const colors=name=>palettes[name]||palettes.oak;
  function gradient(id,stops,x2="100%",y2="0%"){
    return '<linearGradient id="'+id+'" x2="'+x2+'" y2="'+y2+'">'+stops.map(([offset,c])=>'<stop offset="'+offset+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';
  }
  function joint(x,y,r=1.9){
    return '<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="#513a29" stroke="#ae936a" stroke-width=".8"/>';
  }
  function turned(x,y0,y1,w,url,lean=0){
    const h=y1-y0;
    return '<g transform="translate('+n(x)+' '+n(y0)+') skewX('+n(-Math.atan2(lean,h)*180/Math.PI)+')">'+
      '<path d="M'+(-w*.52)+' 0h'+w+'V'+n(h*.12)+'Q'+n(w*.17)+' '+n(h*.25)+' '+n(w*.34)+' '+n(h*.36)+
      'T'+n(w*.24)+' '+n(h*.67)+'Q'+n(w*.14)+' '+n(h*.83)+' '+n(w*.25)+' '+n(h*.93)+'l-1 '+n(h*.07)+
      'h'+n(-w*.44)+'l-1 '+n(-h*.06)+'Q'+n(-w*.13)+' '+n(h*.8)+' '+n(-w*.25)+' '+n(h*.65)+
      'T'+n(-w*.43)+' '+n(h*.38)+'Q'+n(-w*.27)+' '+n(h*.24)+' '+n(-w*.52)+' '+n(h*.12)+'Z" fill="'+url+'" stroke="#251b16" stroke-width="1.4"/>'+
      (detail()?'<path d="M'+n(-w*.36)+' '+n(h*.23)+'h'+n(w*.69)+'m'+n(-w*.55)+' '+n(h*.19)+'h'+n(w*.59)+'m'+n(-w*.49)+' '+n(h*.45)+'h'+n(w*.45)+'" stroke="#a58a62" stroke-width="1.45" opacity=".51"/>':"")+'</g>';
  }
  function grain(id,x,y,w,h,depth=0){
    if(!detail())return "";
    const count=rich()?30:12;
    const local=(i,j)=>((i*73+j*109+id.length*37)%131)/130;
    return '<g pointer-events="none" opacity=".62">'+Array.from({length:count},(_,i)=>{
      const by=y+local(i,0)*h,bx=x+local(i,1)*w,len=w*(.12+local(i,2)*.35);
      const swing=(local(i,3)-.5)*(depth||5);
      return '<path d="M'+n(bx)+' '+n(by)+'q'+n(len*.3)+' '+n(swing)+' '+n(len*.55)+' '+n(swing*.59)+'t'+n(len*.45)+' '+n(-swing*.23)+'" fill="none" stroke="'+(i%3===0?"#d6bc85":"#32251b")+'" stroke-width="'+(i%5===0?1.25:.65)+'" opacity="'+(i%3===0?.38:.34)+'"/>';
    }).join("")+'</g>';
  }
  function seat(id,x,y,{style="windsor",wood="oak",fabric="#85594b",sx=1,sy=1,angle=0}={}){
    const gd="furn-"+id,p=colors(wood),leg="url(#"+gd+"-leg)",cap="url(#"+gd+"-cap)",soft="url(#"+gd+"-cloth)";
    let back="";
    if(style==="windsor"){
      back='<path d="M-42-99C-47-132-48-158-37-171Q0-194 38-168C45-151 44-126 43-99" fill="none" stroke="'+p[0]+'" stroke-width="10"/><path d="M-42-102C-47-132-46-157-35-170Q0-191 37-168C43-150 43-123 42-102" fill="none" stroke="'+cap+'" stroke-width="6"/>'+
        [-26,-13,0,13,26].map((v,i)=>{
          const a=172-i%4*2,tip=v*.88;
          return '<path d="M'+v+' -100Q'+n(v*1.13)+' -137 '+n(tip)+' -'+a+'" stroke="'+p[0]+'" stroke-width="5" fill="none"/><path d="M'+(v-.8)+' -104Q'+n(v*1.13-.8)+' -138 '+n(tip-.8)+' -'+(a-3)+'" stroke="'+p[2]+'" stroke-width="2" fill="none"/>';
        }).join("")+'<path d="M-42-137Q0-150 42-135" fill="none" stroke="'+cap+'" stroke-width="4"/>';
    }else if(style==="carved"){
      back='<path d="M-40-101l-7-59q0-19 19-22l28-5 29 4q21 5 19 24l-7 61-10-1 5-53q2-13-12-15l-25-4-24 3q-13 2-11 17l5 50Z" fill="'+cap+'" stroke="'+p[0]+'" stroke-width="2.7"/>'+
        '<path d="M-30-176Q0-193 31-176L24-160Q4-161 11-146L19-120 9-103H-9l-10-16 7-24q7-15-12-17Z" fill="'+cap+'" stroke="'+p[0]+'" stroke-width="2.4"/>'+
        (detail()?'<path d="M-27-176Q0-185 29-176m-34 12Q3-149-4-131m-7 5q10 11 25-1" fill="none" stroke="'+p[3]+'" stroke-width="1.65" opacity=".8"/>':"");
    }else{
      back='<path d="M-38-105l-7-69 10-8 8 76m63 2 6-69-8-9-10 76" fill="'+cap+'" stroke="'+p[0]+'" stroke-width="2.8"/>'+
        (style==="servant"?[0,1,2,3]:[0,1,2]).map((i)=>'<path d="M-36 '+(-170+i*(style==="servant"?17:23))+'q36 '+(i===0?-15:-9)+' 72 0v9q-36 '+(i===0?-8:-4)+'-72 0Z" fill="'+cap+'" stroke="'+p[0]+'" stroke-width="1.9"/>'+joint(-32,-168+i*(style==="servant"?17:23))+joint(32,-168+i*(style==="servant"?17:23))).join("")+
        '<path d="M-36-175v-10q4-6 10 0m65 10v-10q-4-6-10 0" fill="'+p[2]+'" stroke="'+p[0]+'" stroke-width="2"/>';
    }
    const cushion=style==="servant"||style==="carved";
    const rush=style==="rush";
    return '<g id="v_'+id+'" data-furniture="chair" data-seat-style="'+style+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+sx+' '+sy+')">'+
      '<defs>'+gradient(gd+"-leg",[[0,p[0]],[.34,p[2]],[.57,p[1]],[1,p[0]]])+gradient(gd+"-cap",[[0,p[3]],[.43,p[2]],[1,p[0]]],"85%","100%")+
      gradient(gd+"-cloth",[[0,"#b38b65"],[.29,fabric],[1,"#3a2d27"]],"75%","100%")+
      '<clipPath id="'+gd+'-seat"><path d="M-47-107Q-38-113 41-109L52-97Q48-90 34-90H-38Q-53-93-48-102Z"/></clipPath></defs>'+
      '<ellipse cx="4" cy="-1" rx="56" ry="8" fill="#110f0d" opacity=".44"/><ellipse cx="-36" cy="-1" rx="13" ry="3.6" fill="#100d0a" opacity=".8"/><ellipse cx="38" cy="2" rx="12" ry="3.3" fill="#100d0a" opacity=".8"/>'+
      turned(-37,-107,-18,9,leg,-10)+turned(38,-105,-16,9,leg,10)+
      '<path d="M-44-53L42-54" stroke="#302720" stroke-width="6"/><path d="M-44-55L42-56" stroke="'+p[2]+'" stroke-width="1.8"/>'+back+
      turned(-36,-91,0,13,leg,-4)+turned(39,-89,3,13,leg,5)+
      '<path d="M-40-51L42-49" stroke="'+leg+'" stroke-width="7"/>'+
      '<path d="M-49-101q2 11 14 14h70q15-2 17-10l-10-11-82-1Z" fill="'+leg+'" stroke="#2a1e17" stroke-width="2.5"/>'+
      '<path d="M-47-107Q-38-113 41-109L52-97Q48-90 34-90H-38Q-53-93-48-102Z" fill="'+((cushion||rush)?soft:cap)+'" stroke="#2a2118" stroke-width="2"/>'+
      (rush&&detail()?'<g clip-path="url(#'+gd+'-seat)" fill="none" stroke-width="1.2">'+Array.from({length:22},(_,i)=>{
        const xx=-58+i*5.5;return '<path d="M'+xx+' -114l16 32m-12-32-16 32" stroke="'+(i%2?"#4b3b28":"#c6a16b")+'" opacity=".7"/>';
      }).join("")+'</g>':"")+
      (!rush&&detail()?'<path d="M-44-101Q0-92 46-101" fill="none" stroke="'+p[3]+'" stroke-width="1.2" '+(cushion?'stroke-dasharray="2 2"':"")+' opacity=".82"/>':"")+
      (style==="servant"?'<path d="M16-98q10-5 18-3l-2 7-14 2Z" fill="#694637" opacity=".85"/><path d="M17-97l15-4m-13 9 13-3" stroke="#c08d6a" stroke-width=".85" stroke-dasharray="1 2" fill="none"/><path d="M-40-95q-3 8-4 14m7-14q0 9 3 13m75-15q2 8 4 12" stroke="#a18058" stroke-width="1.35" opacity=".8"/>':"")+
      (detail()?joint(-33,-86)+joint(35,-85):"")+"</g>";
  }
  // A shallow frontal room view, not a wide-angle lens. Keep tables and
  // objects placed on their surfaces in the same projected coordinate space.
  function tabletop({x,y,w,depth=38,splay=20}){
    const spread=Math.min(Math.max(0,splay),w*.14);
    const point=(u,v)=>[n(x+w*u+(2*u-1)*spread*v),n(y+depth*v)];
    return {point,spread};
  }
  function table(id,{x,y,w,depth=38,splay=20,apron=13,floor,material="pine",style="farm",wrap=true,extra=""}){
    const p=colors(material),g="furn-"+id, top="url(#"+g+"-top)",leg="url(#"+g+"-leg)",rail="url(#"+g+"-rail)";
    const {point,spread}=tabletop({x,y,w,depth,splay});
    const l=x-spread,r=x+w+spread,base=y+depth,m=(l+r)/2,rear=floor-Math.min(17,depth*.28);
    const path=(u,v,uu,vv)=>"M"+point(u,v).join(" ")+"L"+point(uu,vv).join(" ");
    const slab=x+","+y+" "+(x+w)+","+y+" "+r+","+base+" "+l+","+base;
    const dx=Math.min(33,w*.085),workshop=style==="workshop";
    const support=(x0,y0,y1,ww,lean)=>{
      if(!workshop)return turned(x0,y0,y1,ww,leg,lean);
      const shoulder=x0+lean,other=x0-lean;
      return '<path d="M'+n(x0-ww*.52)+' '+n(y0)+'H'+n(x0+ww*.52)+'L'+n(shoulder+ww*.42)+' '+n(y1)+'h-'+n(ww*.86)+'Z" fill="'+leg+'" stroke="#29221c" stroke-width="2"/>'+
        '<path d="M'+n(x0+ww*.34)+' '+n(y0+5)+'L'+n(other+ww*.38)+' '+n(y1-5)+'" stroke="'+rail+'" stroke-width="'+n(ww*.53)+'"/>'+
        '<path d="M'+n(x0-ww*.18)+' '+n(y0+5)+'L'+n(shoulder-ww*.2)+' '+n(y1-5)+'" stroke="'+p[3]+'" stroke-width="1.4" opacity=".54"/>';
    };
    const baseArt='<defs>'+gradient(g+"-top",[[0,p[1]],[.25,p[2]],[.55,p[3]],[.78,p[2]],[1,p[1]]],"45%","100%")+
      gradient(g+"-rail",[[0,p[2]],[.28,p[1]],[1,p[0]]],"0%","100%")+gradient(g+"-leg",[[0,p[0]],[.27,p[2]],[.55,p[1]],[1,p[0]]])+
      '<clipPath id="'+g+'-top-clip"><polygon points="'+slab+'"/></clipPath></defs>'+
      '<ellipse cx="'+n(m)+'" cy="'+n(floor+2)+'" rx="'+n((r-l)*.51)+'" ry="'+n(Math.max(4,Math.min(12,depth/5)))+'" fill="#15120e" opacity=".48"/>'+
      support(x+dx,y+4,rear,Math.max(7,dx*.45),-8)+support(x+w-dx,y+4,rear,Math.max(7,dx*.45),8)+
      '<path d="M'+n(l+dx+4)+' '+n(base+apron+Math.max(7,(floor-base-apron)*.61))+'H'+n(r-dx-4)+'" stroke="'+rail+'" stroke-width="'+n(Math.min(8,Math.max(4,w*.02)))+'" opacity=".77"/>'+
      '<ellipse cx="'+n(l+dx-3)+'" cy="'+(floor+1)+'" rx="'+n(Math.max(6,dx*.55))+'" ry="3.5" fill="#181410" opacity=".7"/><ellipse cx="'+n(r-dx+3)+'" cy="'+(floor+1)+'" rx="'+n(Math.max(6,dx*.55))+'" ry="3.5" fill="#181410" opacity=".7"/>'+
      support(l+dx,base+apron-3,floor,Math.max(9,dx*(workshop?.76:.63)),-(workshop?12:3))+support(r-dx,base+apron-3,floor,Math.max(9,dx*(workshop?.76:.63)),workshop?12:3)+
      '<polygon data-furniture-top points="'+slab+'" fill="'+top+'" stroke="'+p[0]+'" stroke-width="2.2"/>'+
      '<g clip-path="url(#'+g+'-top-clip)">'+grain(id,l,y,r-l,depth,Math.min(depth*.25,11))+
      [.21,.41,.64,.83].map((v,i)=>'<path d="'+path(.005,v,.995,v)+'" stroke="'+p[0]+'" stroke-width="'+(i%2?1.35:.9)+'" opacity=".48"/><path d="'+path(.005,v+.022,.995,v+.022)+'" stroke="'+p[3]+'" stroke-width=".92" opacity=".35"/>').join("")+
      '</g><path d="M'+l+' '+base+'H'+r+'l-2 '+apron+'H'+(l+2)+'Z" fill="'+rail+'" stroke="'+p[0]+'" stroke-width="1.8"/>'+
      '<path d="M'+(l+1)+' '+(base+.8)+'H'+(r-1)+'m-'+(r-l-8)+' '+n(Math.max(3,apron-2))+'h'+(r-l-9)+'" stroke="'+p[3]+'" stroke-width="1.15" opacity=".63"/>'+
      (style==="refectory"?'<path d="M'+(l+15)+' '+(base+apron*.66)+'h'+(r-l-30)+'" stroke="#d0a66b" opacity=".45" stroke-width="1.4"/>':"")+
      (workshop?'<path d="M'+(l+dx-10)+' '+(base+2)+'h20v'+(apron-3)+'h-20Zm'+(r-l-dx*2)+' 0h20v'+(apron-3)+'h-20Z" fill="#403d34" stroke="#2b2721" stroke-width="1.4"/>'+"":"")+
      (detail()?joint(l+dx,base+apron*.68)+joint(r-dx,base+apron*.68):"");
    return (wrap?'<g id="v_'+id+'" data-furniture="table" data-table-style="'+style+'">':"")+baseArt+extra+(wrap?"</g>":"");
  }
  function sideboard(id,x,y,w,h,{material="oak",kneehole=false,wrap=true,drawer=null}={}){
    const gd="furn-"+id,p=colors(material),rail="url(#"+gd+"-sides)",pedestal=kneehole?.24:.45;
    const pane=(px,py,pw,ph,upper,mounted=false)=>{
      const pull=px+pw*.5,cy=py+ph*.49;
      return '<rect x="'+n(px)+'" y="'+n(py)+'" width="'+n(pw)+'" height="'+n(ph)+'" rx="3" fill="'+p[0]+'" stroke="'+p[0]+'" stroke-width="2"/>'+
        '<rect x="'+n(px+4)+'" y="'+n(py+3)+'" width="'+n(pw-8)+'" height="'+n(ph-6)+'" rx="2" fill="'+rail+'" stroke="'+p[2]+'" stroke-width="1.2"/>'+
        (upper?'<path'+(mounted?' data-drawer-pull=""':'')+' d="M'+n(pull-8)+' '+n(cy-1)+'q8 12 16 0" stroke="#af8c57" stroke-width="3" fill="none"/><circle cx="'+n(pull-8)+'" cy="'+n(cy-1)+'" r="2.5" fill="#caa572"/><circle cx="'+n(pull+8)+'" cy="'+n(cy-1)+'" r="2.5" fill="#caa572"/>':
        '<rect x="'+n(px+11)+'" y="'+n(py+8)+'" width="'+n(pw-22)+'" height="'+n(ph-16)+'" rx="3" fill="none" stroke="'+p[1]+'" stroke-width="2"/><circle cx="'+n(px+pw*.78)+'" cy="'+n(cy)+'" r="3.6" fill="#a68756"/>');
    };
    // The pull and its plates share the face transform; the tray projects from the fixed housing.
    const sliding = (px,py,pw,ph) => {
      const { id, open, moving } = drawer;
      const depth = Math.min(24, Math.round(ph * .83));
      const face = open ? depth : 0;
      const depthScale = open ? 1 : .001; // A non-singular matrix while shut.
      const animate = (type, from, to) => moving
        ? '<animateTransform attributeName="transform" type="'+type+'" values="'+from+';'+to+
          '" keyTimes="0;1" calcMode="spline" keySplines=".22 .66 .3 1" dur=".32s" fill="freeze"/>'
        : "";
      return '<g id="v_'+id+'" data-prop-drawer="" data-open="'+open+'">'+
        '<g transform="translate('+n(px)+' '+n(py)+')">'+
        '<g opacity="'+(moving||open?1:0)+'">'+
        '<g transform="scale(1 '+depthScale+')" data-drawer-depth="">'+
        animate("scale","1 "+(open ? .001 : 1),"1 "+depthScale)+
        '<path d="M0 0h'+n(pw)+'v'+depth+'H0Z" fill="#1f1711"/>'+
        '<path d="M2 0v'+depth+'H0V0Zm'+n(pw-2)+' 0h2v'+depth+'h-4V0Z" fill="'+p[2]+'"/>'+
        '<path d="M5 '+n(depth*.74)+'h'+n(pw-10)+'" stroke="'+p[1]+'" stroke-width="1.4"/>'+
        '</g></g>'+
        '<g data-drawer-front="" transform="translate(0 '+face+')">'+
        animate("translate","0 "+(open?0:depth),"0 "+face)+
        '<g data-drawer-mounted="panel">'+pane(0,0,pw,ph,true,true)+'</g>'+
        '</g></g></g>';
    };
    let out='<defs>'+gradient(gd+"-sides",[[0,p[0]],[.34,p[2]],[.65,p[1]],[1,p[0]]],"24%","100%")+'</defs>'+
      '<ellipse cx="'+n(x+w/2)+'" cy="'+n(y+h+1)+'" rx="'+n(w*.55)+'" ry="8" fill="#13120e" opacity=".47"/>'+
      '<path d="M'+x+' '+y+'q-6 1-7 7l-9 8h'+(w+32)+'l-6-9-9-6Z" fill="'+p[2]+'" stroke="'+p[0]+'" stroke-width="3"/>'+
      '<path d="M'+(x-13)+' '+(y+16)+'h'+(w+26)+'v6H'+(x-13)+'Z" fill="'+p[0]+'"/>';
    let movingDrawer = "";
    for(const u of [.02,1-pedestal-.02]){
      const xx=x+w*u,bw=w*pedestal, hasDrawer=drawer&&u===.02;
      out+='<rect x="'+n(xx)+'" y="'+(y+20)+'" width="'+n(bw)+'" height="'+(h-27)+'" fill="'+rail+'" stroke="'+p[0]+'" stroke-width="3"/>'+
        (hasDrawer?"":pane(xx+7,y+26,bw-14,h*.21,true))+pane(xx+7,y+30+h*.21,bw-14,h*.73-35,false)+
        '<path d="M'+n(xx-2)+' '+(y+h-12)+'h'+n(bw+4)+'v8h'+n(-bw-4)+'Z" fill="'+p[1]+'" stroke="'+p[0]+'" stroke-width="1.6"/>';
      if(hasDrawer)movingDrawer=sliding(xx+7,y+26,bw-14,h*.21);
    }
    out+=movingDrawer;
    if(kneehole)out+='<path d="M'+n(x+w*.25)+' '+(y+21)+'h'+n(w*.5)+'v19q-'+n(w*.25)+' 42-'+n(w*.5)+' 0Z" fill="'+rail+'" stroke="'+p[0]+'" stroke-width="2"/><path d="M'+n(x+w*.265)+' '+(y+41)+'q'+n(w*.235)+' 27 '+n(w*.47)+' 0" fill="none" stroke="'+p[3]+'" stroke-width="1.4" opacity=".6"/>';
    return (wrap?'<g id="v_'+id+'" data-furniture="'+(kneehole?"desk":"sideboard")+'">':"")+out+(wrap?"</g>":"");
  }
  function gardenBench(id,x,y,w){
    const g="furn-"+id,iron="url(#"+g+"-iron)",slat="url(#"+g+"-slat)",left=x-w/2,right=x+w/2;
    const scroll=(xx,k)=>'<g transform="translate('+xx+' '+y+') scale('+k+' 1)"><path d="M0-91q25-4 27 10-1 12-14 11-11-3-6-12m11 12-3 27-18 35m20-37L35-9m-30-3h31m-21-30q-16 12-3 20l13 8m-4-24q19-15 22-1-1 8-10 8" stroke="#17201b" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M0-92q25-4 27 10-1 12-14 11-11-3-6-12m11 12-3 27-18 35m20-37L35-9m-30-3h31m-21-30q-16 12-3 20l13 8m-4-24q19-15 22-1-1 8-10 8" stroke="'+iron+'" stroke-width="5.5" stroke-linecap="round" fill="none"/></g>';
    return '<g id="v_'+id+'" data-furniture="bench" data-seat-style="cast-iron-rollback"><defs>'+gradient(g+"-iron",[[0,"#17221e"],[.41,"#729088"],[.7,"#526557"],[1,"#2d3e36"]],"100%","38%")+
      gradient(g+"-slat",[[0,"#9b8762"],[.32,"#776747"],[.76,"#514737"],[1,"#342d24"]],"10%","100%")+'</defs>'+
      '<ellipse cx="'+x+'" cy="'+(y-1)+'" rx="'+n(w*.53)+'" ry="10" fill="#101914" opacity=".64"/>'+
      '<path d="M'+(left+20)+' '+(y-37)+'H'+(right-20)+'" stroke="'+iron+'" stroke-width="9"/>'+
      [0,1,2].map(i=>'<path d="M'+(left+9+i*2)+' '+(y-105+i*15)+'Q'+x+' '+(y-122+i*15)+' '+(right-9-i*2)+' '+(y-105+i*15)+'l-1 9q-'+n(w*.47)+' -17 -'+(w-20-i*4)+' 0Z" fill="'+slat+'" stroke="#302a22" stroke-width="2"/>').join("")+
      [0,1,2].map(i=>'<path d="M'+(left+10-i*4)+' '+(y-61+i*5)+'h'+(w-20+i*8)+'l2 5h-'+(w-16+i*8)+'Z" fill="'+slat+'" stroke="#302a22" stroke-width="1.6"/>').join("")+
      scroll(left+2,1)+scroll(right-2,-1)+
      (detail()?Array.from({length:7},(_,i)=>'<circle cx="'+n(left+42+i*(w-84)/6)+'" cy="'+(y-89+i%2)+'" r="1.6" fill="#bbe0d2" opacity=".52"/>').join(""):"")+"</g>";
  }
  function shelfFrame(id,x,y,w,h,ledges){
    const g="furn-"+id,p=colors("walnut"),panel="url(#"+g+"-case)";
    return '<g data-furniture="bookcase"><defs>'+gradient(g+"-case",[[0,p[0]],[.38,p[2]],[.7,p[1]],[1,p[0]]],"75%","100%")+'</defs>'+
      '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+panel+'" stroke="#241a15" stroke-width="5"/>'+
      '<rect x="'+(x+11)+'" y="'+(y+13)+'" width="'+(w-22)+'" height="'+(h-25)+'" fill="#302720" stroke="#2b231b" stroke-width="3"/>'+
      '<path d="M'+(x-6)+' '+(y-4)+'h'+(w+12)+'l-5 10H'+(x-1)+'Z" fill="'+p[2]+'" stroke="#2e2119" stroke-width="2"/>'+
      ledges.map(yy=>'<path d="M'+(x+10)+' '+yy+'h'+(w-20)+'v11H'+(x+10)+'Z" fill="'+panel+'" stroke="#272019" stroke-width="2"/><path d="M'+(x+13)+' '+(yy+1.5)+'h'+(w-26)+'" stroke="#a17b55" stroke-width="1.3" opacity=".53"/>').join("")+
      '<path d="M'+(x-5)+' '+(y+h-10)+'h'+(w+10)+'v12H'+(x-5)+'Z" fill="'+panel+'" stroke="#261c16" stroke-width="2"/></g>';
  }
  function chest(id,x,y,w,h,{material="walnut",strapped=false,lid=true,depth=12}={}){
    const g="furn-"+id,p=colors(material),panel="url(#"+g+"-case)",shine="url(#"+g+"-lid)";
    const foot= Math.max(3,Math.min(10,h*.14));
    const haveGrain=detail(),tier=rich()?"high":"medium";
    const seam=g+"-timber-cut";
    const weather=haveGrain?'<g pointer-events="none" data-chest-texture="'+tier+'"><defs><clipPath id="'+seam+'"><rect x="'+(x+2)+'" y="'+(y+4)+'" width="'+(w-4)+'" height="'+(h-foot-8)+'" rx="2"/></clipPath></defs><image clip-path="url(#'+seam+')" x="'+(x+2)+'" y="'+(y+4)+'" width="'+(w-4)+'" height="'+(h-foot-8)+'" href="art/window-materials/grain-'+tier+'.webp" preserveAspectRatio="none" opacity=".46"/></g>':"";

    return '<g id="v_'+id+'" data-furniture="chest" data-chest-style="'+(strapped?"travelling":"linen")+'">'+
      '<defs>'+gradient(g+"-case",[[0,p[2]],[.28,p[1]],[.62,p[0]],[.86,p[1]],[1,p[0]]],"40%","100%")+
      gradient(g+"-lid",[[0,p[1]],[.25,p[3]],[.72,p[2]],[1,p[1]]],"28%","100%")+'</defs>'+
      '<ellipse cx="'+n(x+w*.52)+'" cy="'+(y+h-2)+'" rx="'+n(w*.57)+'" ry="'+n(Math.max(5,depth*.5))+'" fill="#161310" opacity=".58"/>'+
      '<path d="M'+(x+w)+' '+(y+3)+'l'+depth+' -'+n(depth*.64)+'v'+(h-foot-2)+'l-'+depth+' '+n(depth*.64)+'Z" fill="'+p[0]+'" stroke="#241c18" stroke-width="2.5"/>'+
      '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(h-foot)+'" rx="4" fill="'+panel+'" stroke="#2b211a" stroke-width="3"/>'+
      weather+
      '<path d="M'+(x+8)+' '+(y+10)+'h'+(w-16)+'m-'+(w-16)+' '+(h-foot-20)+'h'+(w-16)+'" fill="none" stroke="'+p[2]+'" opacity=".55" stroke-width="2"/>'+
      (lid?'<path d="M'+x+' '+(y+2)+'q'+n(depth*.4)+' -'+depth+' '+depth+' -'+depth+'h'+w+'l-'+depth+' '+depth+'Z" fill="'+shine+'" stroke="#31261c" stroke-width="2.4"/><path d="M'+(x+3)+' '+(y+2)+'h'+(w-5)+'" stroke="'+p[3]+'" stroke-width="1.45" opacity=".75"/>':"")+
      [.07,.83].map(t=>'<path d="M'+n(x+w*t)+' '+(y+h-foot-2)+'h'+n(w*.10)+'l-2 '+foot+'h-'+n(w*.10-3)+'Z" fill="'+panel+'" stroke="#251d19" stroke-width="1.5"/>').join("")+
      (strapped?[.12,.82].map(t=>{const xx=x+w*t;return '<path d="M'+n(xx)+' '+(y+2)+'h9v'+(h-foot-3)+'h-9Z" fill="#554b37" stroke="#29241d" stroke-width="1.2"/>'+[y+8,y+h-foot-9].map(yy=>joint(xx+4.5,yy,1.8)).join("");}).join(""):"")+
      '<path d="M'+n(x+w/2-12)+' '+(y+9)+'h24v12q-12 5-24 0Z" fill="#6d583d" stroke="#362b22" stroke-width="1.6"/>'+
      '<circle cx="'+n(x+w/2)+'" cy="'+(y+13)+'" r="2.4" fill="#241d17"/><path d="M'+n(x+w/2)+' '+(y+13)+'v5" stroke="#241d17" stroke-width="1.3"/></g>';
  }
  function wallShelf(id,x,y,w){
    const g="furn-"+id,p=colors("oak"),rail="url(#"+g+"-wall)";
    return '<g data-furniture="shelf"><defs>'+gradient(g+"-wall",[[0,p[2]],[.25,p[3]],[1,p[0]]],"40%","100%")+'</defs>'+
      '<path d="M'+x+' '+y+'h'+w+'l-9 10H'+(x+4)+'Z" fill="'+rail+'" stroke="#34291f" stroke-width="2"/>'+
      '<path d="M'+(x+3)+' '+(y+8)+'h'+(w-11)+'v8H'+(x+3)+'Z" fill="#51402e" stroke="#2c2119" stroke-width="1.8"/>'+
      [.18,.82].map(k=>{const xx=x+w*k;return '<path d="M'+n(xx-5)+' '+(y+15)+'h15q-5 16-12 19Z" fill="'+rail+'" stroke="#2d251d" stroke-width="2"/>'+joint(xx+2,y+20,1.4);}).join("")+'</g>';
  }
  function raisedPanel(id,side,h){
    const g="furn-"+id,p=colors("painted"),x=side===1?0:-58;
    return '<defs>'+gradient(g+"-door",[[0,p[0]],[.28,p[2]],[.58,p[1]],[1,p[0]]],"100%","20%")+'</defs>'+
      '<rect x="'+x+'" width="58" height="'+h+'" fill="url(#'+g+'-door)" stroke="#282722" stroke-width="2.8"/>'+
      [[19,132],[166,121]].map(([y,height])=>'<rect x="'+(x+7)+'" y="'+y+'" width="44" height="'+height+'" rx="2.6" fill="#354039" stroke="#252a24" stroke-width="3"/>'+
      '<path d="M'+(x+11)+' '+(y+height-4)+'V'+(y+5)+'h36" fill="none" stroke="#8a8d74" opacity=".59" stroke-width="1.3"/>'+
      '<path d="M'+(x+14)+' '+(y+11)+'h29v'+(height-22)+'h-29Z" fill="#4e594e" stroke="#757a66" stroke-width=".95"/>').join("")+
      (detail()?'<path d="M'+(x+9)+' 28l2 26m30 78-2 18m-26 67 1 17" stroke="#b0a586" stroke-width=".85" opacity=".44"/>':"");
  }
  return {seat,table,tabletop,sideboard,gardenBench,shelfFrame,chest,wallShelf,raisedPanel};
})();
