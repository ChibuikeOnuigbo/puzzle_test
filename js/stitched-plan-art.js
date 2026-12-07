"use strict";
const StitchedPlanArt=(M=>{
 const path=(d,f="none",s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,f,s="none",k=1,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'" rx="'+r+'"/>';
 const ring=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const ellipse=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const G=(id,content)=>'<g id="v_'+id+'">'+content+'</g>';
 const left=[132,177,156,334],right=[989,177,156,334],board=[362,216,53];
 const color=["#bfa17a","#a5a78f","#a88167"],wire=["#534435","#3d4c46","#663c37"];
 const names=["notched linen","green oilcloth","leather-edged paper"];
 function doors(id,to,b,preview){
  const [x,y,w,h]=b,n="sp-glance-"+id,d={x:x+10,y:y+12,width:w-20,height:h-13};
  return G(id,'<g data-wall-frame="'+b+'"><defs><clipPath id="'+n+'">'+rect(d.x,d.y,d.width,d.height,"white")+'</clipPath></defs>'+
   rect(x,y,w,h,"url(#sp-wood)","#2f2722",5)+rect(d.x,d.y,d.width,d.height,"#292622","#8c7157",2)+
   (preview?"":DoorwayView.slot(to,d,{cut:n}))+path("M"+(x-1)+" 511h"+(w+2),"none","#a28a68",2)+'</g>');
 }
 function glyph(x,y,i,k,scale=1,inner=false){
   const s=9*scale;
   let shape="";
   if(i===0)shape=k?rect(x-s,y-s,2*s,2*s,inner?"#504439":"none",wire[i],2.3):ring(x,y,s,inner?"#504439":"none",wire[i],2.3);
   if(i===1)shape=k?path("M"+(x-s)+" "+(y+s)+"h"+2*s+"l"+(-s)+" "+(-2*s)+"Z",inner?"#405547":"none",wire[i],2.3):
    path("M"+x+" "+(y-s)+"l"+s+" "+s+"-"+s+" "+s+"-"+s+"-"+s+"Z",inner?"#405547":"none",wire[i],2.3);
   if(i===2)shape=k?path("M"+(x-s)+" "+y+"h"+2*s+"m"+(-s)+" "+(-s)+"v"+2*s,"none",wire[i],3.1):path("M"+(x-s)+" "+(y+s)+"l"+(2*s)+" "+(-2*s)+"m"+(-2*s)+" 0 "+2*s+" "+2*s,"none",wire[i],3.1);
   return shape;
 }
 function fragment(i,v,x,y,u,isSelected){
  const form=M.shapes[i][v],dash=isSelected?"#cba576":wire[i];
  const slabs=form.cells.map(([a,b])=>{
   const l=x+a*u,t=y+b*u;
   return rect(l+1,t+1,u-2,u-2,color[i],dash,1.5,2)+
     path("M"+(l+4)+" "+(t+u-6)+"l"+(u-8)+" -2","none",wire[i],.9);
  }).join("");
  return slabs+form.marks.map(([a,b],n)=>glyph(x+(a+.5)*u,y+(b+.5)*u,i,n,u/53,true)).join("");
 }
 function wall(q){
  return '<defs><linearGradient id="sp-wood" x2=".25" y2="1"><stop stop-color="#8a6646"/><stop offset=".43" stop-color="#5a473d"/><stop offset="1" stop-color="#332924"/></linearGradient>'+
   '<radialGradient id="sp-light"><stop stop-color="#b48955" stop-opacity=".38"/><stop offset="1" stop-color="#151a21" stop-opacity="0"/></radialGradient></defs>'+
   rect(0,0,1280,720,"#25282b")+rect(94,53,1092,458,"#4f514a")+(q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="94" y="53" width="1092" height="458" preserveAspectRatio="none" opacity=".34"/>')+
   path("M94 53 0 0v720l94-209Zm1092 0 94-53v720l-94-209Z","#26282a")+path("M94 511h1092l94 209H0Z","#3b362d")+
   path("M94 511h1092m-1140 102h1188M360 511l-103 209m379-209v209m303-209 108 209","none","#292621",3)+
   ellipse(645,281,524,311,"url(#sp-light)")+path("M643 0v80m-22 2h45l18 23h-79Z","url(#sp-wood)","#392e26",4)+ellipse(643,106,30,4,"#b99462");
 }
 function bed(e,s){
  const [x,y,u]=board,area=rect(x-18,y-17,u*M.W+36,u*M.H+40,"url(#sp-wood)","#312820",5,5),
   squares=Array.from({length:M.H},(_,j)=>Array.from({length:M.W},(_,i)=>rect(x+i*u,y+j*u,u,u,(i+j)%2?"#615245":"#5f5041","#42392f",1)).join("")).join("");
  const pegs=e.pegs.map((q,i)=>q.map(([a,b],k)=>{
   const X=x+(a+.5)*u,Y=y+(b+.5)*u;
   return '<g data-plan-peg="'+i+'-'+k+'" data-cell="'+a+','+b+'">'+ring(X,Y,13,color[i],"#342b24",2)+glyph(X,Y,i,k,1,true)+'</g>';
  }).join("")).join("");
  const fitted=s.poses.map((t,i)=>t?'<g data-plan-fit="'+i+'">'+fragment(i,t.r,x+t.x*u,y+t.y*u,u,false)+'</g>':"").join("");
  let printed="";
  if(s.ink&&!s.kept)printed='<g data-plan-ink="" transform="rotate(-1 545 347)">'+
   rect(x+13,y+13,u*M.W-26,u*M.H-26,"#332b22","none",1,2)+
   rect(x+16,y+10,u*M.W-28,u*M.H-27,"#bba37b","#594431",2,1)+
   path("M392 238h313v211H392Z","none","#765d44",2)+
   path("M410 259h63v44h81v-44h124v71h-39v89H497v-49h-87Z","none","#533c2c",4)+
   path("M430 274h27v118h84v30h79v-86h46","none","#803f34",3)+
   path("M482 320h29m-29 16h22m82 28h34m-34 15h24m-25 31h45","none","#705839",2)+'</g>';
  return area+squares+pegs+fitted+printed;
 }
 function draw(id,e,s,selected,q,hs=()=>"",preview=false){
  const table=id===M.room,hot=(id,x,y,w,h,d)=>hs("sp-"+id,x,y,w,h,d,"v_sp-"+id);
  let a=doors("sp-back",table?M.office:M.parent,left,preview),
    h=preview?"":hot("back",...left,"Use the ordinary return doorway");
  if(table){
   const original=a+BlindPassageRoom.stitch(preview);a="";
   if(!preview)h+=BlindPassageRoom.anchor(M.room,hs);
   a+=ellipse(643,581,333,38,"#251e19")+path("M339 522h625v33H339Zm19 31h22v57h-22Zm563 0h22v57h-22Z","url(#sp-wood)","#312720",3)+
    G("sp-bed",bed(e,s));
   for(let i=0;i<3;i++){
    const y=208+i*99;
    a+=G("sp-piece-"+i,rect(795,y-12,161,85,s.poses[i]?"#342e27":"#4a3e32",selected===i?"#d0ac78":"#715942",selected===i?2.4:1.5,3)+
     (s.poses[i]?fragment(i,s.rot[i],824,y+7,18,false):fragment(i,s.rot[i],820,y+1,22,selected===i)));
    if(!preview&&!s.ink)h+=hot("piece-"+i,791,y-13,166,86,"Choose "+names[i]);
   }
   a+=G("sp-turn",ring(822,530,23,"#77624b","#3a2e25",3)+path("M835 532c7-18-21-15-22-2m0 0 0-10m0 10 10 0","none","#d2b282",3))+
     G("sp-lift",ring(879,530,23,"#574839","#342920",3)+path("M871 534l8-10 8 10m-8-10v17","none","#c6ad85",3))+
     G("sp-press",rect(915,505,56,50,"#514036","#211d19",4,4)+path("M934 540v-20h22","none","#c8a777",6));
   if(!preview&&!s.ink){
    h+=hot("turn",794,502,56,58,"Turn the selected fragment a quarter-turn")+
       hot("lift",852,502,56,58,"Lift the selected fragment off the board")+hot("press",912,499,65,63,"Pull the printing lever");
    for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++)h+=hot("put-"+x+"-"+y,board[0]+x*board[2],board[1]+y*board[2],board[2],board[2],
     "Set the selected fragment's upper-left corner on row "+(y+1)+", column "+(x+1));
   }
   if(!preview&&s.ink&&!s.kept)h+=hot("take",...board.slice(0,2),371,265,"Lift the plan from the fitting bed");
   a=original+'<g id="sp-live">'+a+'</g>';
  }else{
   a+=doors("sp-forward",M.room,right,preview)+ellipse(642,593,278,27,"#26211a")+
     path("M424 492h429l29 42H386Zm-25 42h473v24H400Zm14 24h19v49h-19Zm425 0h19v49h-19Z","url(#sp-wood)","#32281e",4);
   a+=rect(555,202,170,184,"url(#sp-wood)","#352a20",5)+rect(567,215,146,158,"#a68c68","#6e5943",1.4)+
    path("M583 244h114m-114 48h114m-114 48h114","none","#75664b",2);
   for(let i=0;i<3;i++)a+=glyph(598,237+47*i,i,0,.92)+glyph(679,237+47*i,i,1,.92)+
     path("M615 "+(237+47*i)+"h45","none",wire[i],1.5);
   for(let i=0;i<3;i++)a+=fragment(i,e.initial[i],455+123*i,480,15,false);
   if(!preview)h+=hot("forward",...right,"Enter the fitting-table room");
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-stitched-plan="'+id+'" data-door-wall="94,53,1186,511"><g id="layer-back">'+wall(q)+
    '</g><g id="layer-mid">'+a+'</g><g id="layer-front"></g><g id="hotspots">'+h+'</g></svg>';
 }
 return Object.freeze({draw,bed,names});
})(StitchedPlan);
