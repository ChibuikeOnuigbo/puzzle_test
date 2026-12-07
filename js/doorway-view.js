/* A fitted aperture samples the receiving room from an off-axis view.
   The illustrated room keeps its layer order; this is not a second playable room. */
"use strict";
const DoorwayView=(()=>{
 const SVG="http://www.w3.org/2000/svg";
 let serial=0;
 const designs={
   outlineward:{eye:[644,379],span:567,dark:.23,mist:.08,props:[]},
   outlinemount:{eye:[644,384],span:519,dark:.21,mist:.06,props:[]},
   hdproof:{eye:[632,382],span:510,dark:.23,mist:.07,props:[]},
   sightloft:{eye:[640,367],span:553,dark:.22,mist:.07,props:[]},
   lowshelf:{eye:[640,418],span:569,dark:.22,mist:.07,props:["v_ls-reach","v_ls-crouch"]},
   warmreturn:{eye:[642,395],span:544,dark:.20,mist:.075,props:["v_warm-collar-0","v_warm-collar-1","v_warm-collar-2","v_warm-test"]},
   warmahandoff:{eye:[628,398],span:538,dark:.22,mist:.08,props:["v_warm-collar-0","v_warm-collar-1","v_warm-collar-2","v_warm-flap-0","v_warm-flap-1","v_warm-draw"]},
   cotward:{eye:[658,400],span:561,dark:.21,mist:.068,props:[]},
   cotwash:{eye:[619,432],span:535,dark:.23,mist:.09,props:[]},
   rainbasin:{eye:[621,415],span:549,dark:.17,mist:.23,props:["v-rain-workshop"]},
   buttonhooks:{eye:[600,361],span:562,dark:.23,mist:.10,props:[]},
   transomcross:{eye:[688,375],span:549,dark:.26,mist:.13,props:["v-transom-to-annex"]},
   stockpantry:{eye:[505,383],span:561,dark:.20,mist:.09,props:[]},
   stockwash:{eye:[636,376],span:550,dark:.19,mist:.08,props:[]},
   underpaintstudio:{eye:[634,355],span:542,dark:.21,mist:.12,props:[]},
   underpaintglass:{eye:[631,367],span:552,dark:.20,mist:.12,props:[]},
   turnedplace:{eye:[650,375],span:555,dark:.22,mist:.12,props:[]},
   lastreply:{eye:[663,379],span:550,dark:.22,mist:.10,props:[]},
   servicecourt:{eye:[655,415],span:567,dark:.29,mist:.12,props:[]},
   keeperbolt:{eye:[677,390],span:554,dark:.22,mist:.07,props:[]},
   keeperback:{eye:[671,381],span:554,dark:.24,mist:.11,props:[]},
   undershelf:{eye:[650,381],span:554,dark:.25,mist:.09,props:[]},
   porch:{eye:[565,408],span:610,dark:.14,mist:.07,props:[]},
   unheardfloor:{eye:[656,365],span:555,dark:.21,mist:.12,props:[]},
   hemhall:{eye:[635,420],span:575,dark:.29,mist:.10,props:[]},
   tidegallery:{eye:[532,375],span:568,dark:.26,mist:.08,props:["v_tide_bead"]},
   dressingloft:{eye:[630,416],span:720,dark:.44,mist:.08,props:[]},
   scenerydock:{eye:[650,424],span:735,dark:.42,mist:.071,props:[]},
   glasssiding:{eye:[642,380],span:545,dark:.30,mist:.06,props:[]},
   emptyshift:{eye:[641,354],span:585,dark:.22,mist:.08,props:[]},
   borrowedminute:{eye:[641,336],span:585,dark:.20,mist:.085,props:[]},
   dresserbench:{eye:[651,369],span:684,dark:.18,mist:.07,props:["v_dd-table","v_dd-rig"]},
   dressershoe:{eye:[684,385],span:605,dark:.22,mist:.05,props:["v_dd-trace"]},
   dressersorting:{eye:[686,386],span:605,dark:.22,mist:.05,props:["v_dd-trace"]},
   tidecabinet:{eye:[776,398],span:552,dark:.21,mist:.08,props:[]},
   warmvestibule:{eye:[740,365],span:554,dark:.20,mist:.15,props:["v_warm-to-room","v_warm-to-yard"]},
   warmrecess:{eye:[708,369],span:528,dark:.16,mist:.06,props:["v_warm-witness","v_warm-cloths"]},
   kitchen:{eye:[592,376],span:536,dark:.15,mist:.14,props:["v_stove","v_cup","v_lockbox","v_tap","v_fridge","v_milk","v_bread","v_bowl","v_table","v_counter","v_chair1","v_chair2"]},
   landing:{eye:[737,350],span:543,dark:.31,mist:.11,props:["v_lwin"]},
   gallery:{eye:[660,360],span:606,dark:.22,mist:.18,props:["v_gphoto","v_gchair","v_gbath","v_gcons","v_linenentry","v_gowest"]},
   conservatory:{eye:[640,366],span:570,dark:.26,mist:.35,props:null},
   basement:{eye:[654,366],span:598,dark:.30,mist:.18,props:["v_mon1","v_mon2","v_mon3","v_mon4","v_mon5","v_breaker","v_boiler","v_receiver"]},
   claimroom:{eye:[638,386],span:605,dark:.23,mist:.15,props:["v_claim-direct","v_claim-rack","v_claim-filter"]},
   tetherdispatch:{eye:[635,398],span:561,dark:.22,mist:.16,props:["v_claim-plate"]},
   stillworkshop:{eye:[645,395],span:580,dark:.22,mist:.13,props:["v_still-table"]},
   impressionarchive:{eye:[606,389],span:591,dark:.23,mist:.16,props:["v_pressure-press","v_pressure-index","v_pressure-shoe","v_pressure-foil"]},
   officegallery:{eye:[803,358],span:604,dark:.27,mist:.18,props:["v_gallery-roller","v_gallery-visor","v_gallery-cover"]},
   sillalcove:{eye:[651,349],span:549,dark:.26,mist:.14,props:["v_sill-basin"]},
   signalstreet:{eye:[658,353],span:520,dark:.20,mist:.12,props:["v_signal-meet"]},
   offsetprint:{eye:[642,371],span:515,dark:.23,mist:.14,props:["v_offset-rule","v_offset-print","v_offset-pin-0","v_offset-pin-1","v_offset-pin-2"]},
   offsetwindow:{eye:[647,341],span:543,dark:.22,mist:.11,props:["v_offset-window"]},
   hoistledger:{eye:[642,358],span:670,dark:.27,mist:.05,props:null},
   attic:{eye:[825,404],span:625,dark:.46,mist:.04,props:["v_boxes","v_trunk","v_awin"]},
   stonecutaway:{eye:[640,351],span:605,dark:.22,mist:.045,props:null},
   stonebond:{eye:[636,347],span:611,dark:.22,mist:.04,props:null},
   dryrefuge:{eye:[638,349],span:612,dark:.28,mist:.035,props:null},
   starplates:{eye:[639,356],span:612,dark:.21,mist:.06,props:null},
   secondsky:{eye:[652,365],span:603,dark:.23,mist:.05,props:null},
   roofwitness:{eye:[634,372],span:585,dark:.25,mist:.04,props:null},
   engineplates:{eye:[644,383],span:590,dark:.24,mist:.07,props:null},
   enginecold:{eye:[635,372],span:620,dark:.21,mist:.08,props:null},
   enginebay:{eye:[635,381],span:590,dark:.23,mist:.04,props:null},
   footstepfloor:{eye:[719,388],span:620,dark:.29,mist:.06,props:null},
   footstepwindow:{eye:[670,360],span:628,dark:.22,mist:.05,props:null},
   footstepstore:{eye:[689,379],span:618,dark:.24,mist:.04,props:null},
   softlanding:{eye:[697,375],span:605,dark:.28,mist:.04,props:[]},
   stoolbay:{eye:[647,415],span:566,dark:.28,mist:.04,props:[]},
   refugeloft:{eye:[550,395],span:570,dark:.25,mist:.12,props:["v_refuge-small-hammock","v_refuge-tall-hammock"]},
   neighbourrefuge:{eye:[640,369],span:550,dark:.24,mist:.07,props:[]},
   windapron:{eye:[649,376],span:550,dark:.23,mist:.08,props:[]},
   windintake:{eye:[648,337],span:552,dark:.15,mist:.11,props:[]},
   windreturn:{eye:[668,371],span:542,dark:.28,mist:.08,props:[]},
   neighbourlanding:{eye:[650,355],span:580,dark:.25,mist:.12,props:["v_neighbour-pull"]},
   dryingservice:{eye:[720,360],span:570,dark:.26,mist:.11,props:["v_drying-felt"]},
   lowercistern:{eye:[656,369],span:574,dark:.25,mist:.06,props:[]},
   reelbay:{eye:[620,382],span:711,dark:.28,mist:.048,props:[]},
   tensionshelf:{eye:[650,365],span:650,dark:.27,mist:.045,props:[]},
   backlitalibi:{eye:[640,368],span:665,dark:.25,mist:.045,props:[]},
   siltnursery:{eye:[655,366],span:620,dark:.19,mist:.04,props:[]},
   pmarchive:{eye:[713,357],span:633,dark:.24,mist:.047,props:[]},
   fixedlanding:{eye:[614,362],span:681,dark:.22,mist:.051,props:[]},
   blindinterval:{eye:[683,395],span:736,dark:.16,mist:.035,props:["bi-props"]},
   nightroster:{eye:[634,394],span:708,dark:.23,mist:.055,props:["v_roster-clock","v_roster-back"]},
   namegallery:{eye:[641,395],span:724,dark:.18,mist:.03,props:["names-props"]},
   namedepot:{eye:[641,390],span:720,dark:.20,mist:.05,props:["names-props"]},
   nameoffice:{eye:[642,391],span:732,dark:.19,mist:.05,props:["names-props"]},
   rookeryglass:{eye:[696,377],span:724,dark:.16,mist:.04,props:["rk-props"]},
   rookerygarden:{eye:[640,383],span:742,dark:.20,mist:.07,props:["rk-props"]},
   rookeryrecess:{eye:[665,366],span:724,dark:.22,mist:.045,props:["rk-props"]},
   quietthroat:{eye:[681,369],span:771,dark:.18,mist:.035,props:["qc-props"]},
   quietbend:{eye:[644,360],span:772,dark:.24,mist:.025,props:["qc-props"]},
   quietpress:{eye:[615,352],span:716,dark:.18,mist:.055,props:["qc-props"]},
   thirdfootfall:{eye:[610,390],span:715,dark:.19,mist:.04,props:["tf-props"]},
   footfallward:{eye:[840,386],span:708,dark:.23,mist:.025,props:["tf-props"]},
   intervalshelter:{eye:[686,377],span:717,dark:.2,mist:.025,props:["bi-props"]},
   landingwitness:{eye:[676,400],span:715,dark:.22,mist:.055,props:[]},
   erasedfootway:{eye:[617,351],span:688,dark:.26,mist:.026,props:[]},
   underprintstep:{eye:[615,389],span:721,dark:.21,mist:.06,props:[]},
   surveyunderprint:{eye:[639,367],span:720,dark:.21,mist:.041,props:[]},
   falsemeridian:{eye:[640,366],span:669,dark:.23,mist:.052,props:[]},
   countercopy:{eye:[641,371],span:624,dark:.24,mist:.06,props:[]},
   cargobay:{eye:[640,382],span:625,dark:.21,mist:.06,props:[]},
   rainlane:{eye:[646,342],span:674,dark:.27,mist:.09,props:[]},
   paintedstreet:{eye:[653,335],span:675,dark:.26,mist:.055,props:[]},
   releasecage:{eye:[703,356],span:652,dark:.24,mist:.065,props:[]},
   cylinderroom:{eye:[679,335],span:650,dark:.25,mist:.055,props:[]},
   returnbench:{eye:[705,338],span:630,dark:.24,mist:.048,props:[]},
   behindreturns:{eye:[641,302],span:655,dark:.27,mist:.06,props:[]},
   plancloset:{eye:[641,303],span:645,dark:.22,mist:.05,props:[]},
   stitchtable:{eye:[590,350],span:633,dark:.25,mist:.05,props:[]},
   thirdlanding:{eye:[630,305],span:640,dark:.22,mist:.06,props:[]},
   casefreight:{eye:[640,357],span:660,dark:.31,mist:.06,props:[]},
   tubeloft:{eye:[650,295],span:650,dark:.23,mist:.05,props:[]},
   tubeend:{eye:[650,320],span:645,dark:.28,mist:.04,props:[]},
   cargoalcove:{eye:[640,355],span:610,dark:.22,mist:.05,props:[]},
   norththreshold:{eye:[640,371],span:618,dark:.23,mist:.06,props:[]},
   northclock:{eye:[633,350],span:614,dark:.21,mist:.04,props:[]},
   copywash:{eye:[635,344],span:615,dark:.24,mist:.07,props:[]},
   dutygear:{eye:[646,360],span:645,dark:.24,mist:.04,props:[]},
   unplayednote:{eye:[649,352],span:600,dark:.24,mist:.07,props:[]},
   dryingdrop:{eye:[830,338],span:538,dark:.18,mist:.13,props:["v_drying-chute","v_drying-bin"]},
   sillwitness:{eye:[640,345],span:546,dark:.13,mist:.1,props:["v_sill-greenlight","v_sill-names","v_sill-slate"]},
   chalkyard:{eye:[643,479],span:591,dark:.12,mist:.11,props:null},
   chalkstore:{eye:[824,387],span:550,dark:.24,mist:.12,props:["v_chalk-locker","v_chalk-bunk"]},
   pinvest:{eye:[600,366],span:645,dark:.25,mist:.057,props:[]},
   pinwall:{eye:[636,362],span:643,dark:.23,mist:.044,props:[]},
   pindesk:{eye:[630,386],span:655,dark:.20,mist:.055,props:[]},
   coatrack:{eye:[590,366],span:640,dark:.24,mist:.048,props:[]},
   handoff:{eye:[582,374],span:698,dark:.23,mist:.048,props:["v_handoff-press","v_handoff-rubbing","v_handoff-tape"]},
   sootbay:{eye:[603,366],span:630,dark:.23,mist:.05,props:[]},ceramicrack:{eye:[594,354],span:650,dark:.23,mist:.05,props:[]},coldrange:{eye:[629,373],span:647,dark:.24,mist:.05,props:[]},
   shiftbay:{eye:[643,362],span:605,dark:.26,mist:.04,props:[]},
   shiftclock:{eye:[583,349],span:590,dark:.24,mist:.02,props:[]},
   tapevestibule:{eye:[664,392],span:690,dark:.23,mist:.02,props:[]},
   tapesurvey:{eye:[630,383],span:696,dark:.25,mist:.018,props:[]},
   receivinggallery:{eye:[759,378],span:698,dark:.26,mist:.020,props:[]},
   receivingalcove:{eye:[676,382],span:650,dark:.24,mist:.016,props:[]},
   creasedpress:{eye:[646,387],span:662,dark:.23,mist:.022,props:["ca-work"]},
   creasedstock:{eye:[636,387],span:650,dark:.25,mist:.019,props:["ca-work"]},
   countervoice:{eye:[632,383],span:686,dark:.24,mist:.041,props:["counter-work"]},
   tinesbay:{eye:[653,408],span:690,dark:.23,mist:.025,props:["tines-work"]},
   tinesledger:{eye:[642,375],span:622,dark:.25,mist:.022,props:["tines-work"]},
   coldglassbay:{eye:[622,380],span:635,dark:.23,mist:.025,props:[]},
   coldglassprep:{eye:[635,366],span:635,dark:.25,mist:.022,props:[]},
   returnservingfront:{eye:[630,364],span:630,dark:.23,mist:.016,props:[]},
   returnservingrail:{eye:[629,374],span:649,dark:.23,mist:.024,props:[]},
   returnservingback:{eye:[633,372],span:623,dark:.26,mist:.021,props:[]},
   drystairjunction:{eye:[624,387],span:649,dark:.26,mist:.022,props:[]},
   drystairrail:{eye:[639,380],span:631,dark:.24,mist:.025,props:[]},drystairshutter:{eye:[631,368],span:613,dark:.22,mist:.025,props:[]},
   lininghoop:{eye:[622,382],span:653,dark:.24,mist:.032,props:[]},
   liningsample:{eye:[631,384],span:660,dark:.25,mist:.02,props:[]},
   cornerstudio:{eye:[625,388],span:648,dark:.23,mist:.055,props:[]},
   cornerproof:{eye:[655,369],span:590,dark:.21,mist:.045,props:[]},
   cornerstock:{eye:[641,403],span:620,dark:.22,mist:.04,props:[]},
   shiftlistener:{eye:[654,355],span:584,dark:.28,mist:.03,props:[]},
   coatglass:{eye:[598,359],span:620,dark:.19,mist:.05,props:[]},
   coatrail:{eye:[585,382],span:657,dark:.23,mist:.059,props:[]},
   levelvest:{eye:[595,379],span:634,dark:.24,mist:.057,props:[]},
   levelmarks:{eye:[658,362],span:653,dark:.28,mist:.05,props:[]},
   levelbench:{eye:[648,381],span:676,dark:.22,mist:.052,props:[]},
   shadowlanding:{eye:[624,349],span:659,dark:.24,mist:.076,props:[]},
   shadowoblique:{eye:[657,347],span:635,dark:.26,mist:.064,props:[]},
   shadowbench:{eye:[631,353],span:681,dark:.21,mist:.039,props:[]},
   longrecord:{eye:[654,371],span:648,dark:.24,mist:.075,props:[]},
   shuntworks:{eye:[631,379],span:651,dark:.19,mist:.08,props:[]},
   shunteast:{eye:[746,358],span:681,dark:.25,mist:.085,props:[]},
   shuntwest:{eye:[715,358],span:681,dark:.25,mist:.085,props:[]},
   shuntcover:{eye:[663,365],span:678,dark:.23,mist:.072,props:[]},
   linenroom:{eye:[671,322],span:638,dark:.30,mist:.043,props:[]},
   servicepassage:{eye:[489,365],span:586,dark:.23,mist:.19,props:null},
 };
 function project(box,view,stageX){
   const [{x,y,width,height},{eye:[ex,ey],span}]=[box,view];
   if(![x,y,width,height,ex,ey,span,stageX].every(Number.isFinite)||width<=0||height<=0||span<=0)throw TypeError("Bad doorway lens");
   // atan2 from the fixed stage eye to the opening's center; use the cosine
   // for oblique view width. Keep the horizon level and retain object scale.
   const yaw=Math.atan2(stageX-640,960);
   const scale=height/span, xScale=scale*Math.cos(yaw);
   const aimX=ex+Math.tan(yaw)*124, aimY=ey;
   const xMid=x+width/2, yMid=y+height/2;
   return {xScale,scale,yaw,aimX,aimY,xMid,yMid,
     transform:"matrix("+[xScale,0,0,scale,xMid-xScale*aimX,yMid-scale*aimY].map(v=>+v.toFixed(5)).join(" ")+")"};
 }
 function slot(target,{x,y,width,height},{stageX=x+width/2,kind="open",cut="",draught=false}={}){
   if(!Object.hasOwn(designs,target)||(cut&&!/^[a-zA-Z0-9_-]+$/.test(cut))||![x,y,width,height,stageX].every(Number.isFinite)||width<=0||height<=0)throw TypeError("Bad doorway");
   return '<g data-receiving-room="'+target+'" data-opening="'+[x,y,width,height].join(",")+
      '" data-lens-x="'+stageX+'" data-view-kind="'+kind+'"'+(cut?' clip-path="url(#'+cut+')"':"")+
      (draught?' data-draught="outward"':"")+' aria-hidden="true" pointer-events="none"></g>';
 }
 function el(name,attributes={}){
   const n=document.createElementNS(SVG,name);
   for(const [k,v] of Object.entries(attributes))n.setAttribute(k,v);
   return n;
 }
 function reveal(box,seed,p,kind){
   const {x,y,width:w,height:h}=box;
   const {yaw}=p,shift=Math.min(w*.17,Math.abs(Math.tan(yaw))*w*.18);
   const near=w*.098+shift,far=w*.034, L=yaw<0?near:far,R=yaw>0?near:far,f=Math.min(h*.06,w*.075);
   const g=el("g",{"data-doorway-reveal":"source-jamb","pointer-events":"none"});
   if(kind==="glass")return g;
   const defs=el("defs"),shade=el("linearGradient",{id:seed+"-sill-contact",x1:"0",y1:"0",x2:"0",y2:"100%"});
   shade.append(el("stop",{"stop-color":"#302322","stop-opacity":0}),el("stop",{offset:"100%","stop-color":"#1d1518","stop-opacity":.85}));defs.append(shade);
   g.append(defs,
     el("path",{d:"M"+x+" "+y+"l"+L+" "+f+"v"+(h-f*2)+"l-"+L+" "+f+"Z",fill:"#322a27",opacity:.88}),
     el("path",{d:"M"+(x+w)+" "+y+"l-"+R+" "+f+"v"+(h-f*2)+"l"+R+" "+f+"Z",fill:"#322821",opacity:.86}),
     el("path",{d:"M"+x+" "+y+"h"+w+"l-"+R+" "+f+"H"+(x+L)+"Z",fill:"#272220",opacity:.84}),
     el("path",{d:"M"+(x+L)+" "+(y+h-f)+"H"+(x+w-R)+"l"+R+" "+f+"H"+x+"Z",fill:"#514639",opacity:.78}),
     el("rect",{x,y:y+h-f*1.35,width:w,height:f*1.35,fill:"url(#"+seed+"-sill-contact)"}));
   return g;
 }
 function fog(box,seed,amount,q,motion){
   const {x,y,width:w,height:h}=box;
   const layer=el("g",{"data-doorway-fog":"clipped",opacity:amount,"pointer-events":"none"});
   layer.style.mixBlendMode="screen";
   if(q==="high"){
     const defs=el("defs"), filter=el("filter",{id:seed+"-mist",x:"0%",y:"0%",width:"100%",height:"100%","color-interpolation-filters":"sRGB"});
     filter.append(el("feTurbulence",{type:"fractalNoise",baseFrequency:".018 .047",numOctaves:2,seed:7,result:"fractal"}),
       el("feColorMatrix",{in:"fractal",type:"matrix",values:"0 0 0 0 .56 0 0 0 0 .62 0 0 0 0 .62 .22 .22 .18 0 -.15",result:"colored"}),
       el("feGaussianBlur",{in:"colored",stdDeviation:2}));
     defs.append(filter);layer.append(defs);
   }
   const drift=el("g");
   for(let i=0;i<(q==="high"?3:2);i++){
     const f=el("ellipse",{cx:x+w*(.24+i*.33),cy:y+h*(.53+i*.11),rx:w*.57,ry:h*(.19+i*.018),
       fill:"#7a8585",opacity:.21+i*.13, ...(q==="high"?{filter:"url(#"+seed+"-mist)"}:{})});
     drift.append(f);
   }
   if(motion)drift.append(el("animateTransform",{attributeName:"transform",type:"translate",
     values:"0 0;"+w*.10+" "+(-h*.04)+";0 0",dur:"8s",repeatCount:"indefinite"}));
   layer.append(drift);return layer;
 }
 // An attributed current only crosses at the foot of the opening. Clipping
 // the emitted sheet above the sill would wrongly overpaint the near leaf.
 function outward(sourceBox,seed,toward,motion){
   const {x,y,width:w,height:h}=sourceBox,y0=y+h+5,start=x+w*.52;
   const vx=Math.max(-136,Math.min(136,(toward-start)*.24)),vy=Math.min(112,720-y0);
   const g=el("g",{"data-doorway-outbound":"heat-draught","pointer-events":"none","aria-hidden":"true"});
   const d=el("defs"), clip=el("clipPath",{id:seed+"-near"}), tint=el("linearGradient",{id:seed+"-near-tint",x1:"0",y1:"0",x2:"0",y2:"100%"});
   clip.append(el("path",{d:"M"+(start-w*.45)+" "+y0+"h"+(w*.90)+"l"+(vx+66)+" "+vy+"h-"+(w*.90+132)+"Z"}));
   tint.append(el("stop",{"stop-color":"#cfbca2","stop-opacity":.16}),el("stop",{offset:"100%","stop-color":"#cbb39a","stop-opacity":0}));
   d.append(clip,tint);g.append(d);
   const f=el("g",{"clip-path":"url(#"+seed+"-near)"});
   const drift=el("g",{fill:"url(#"+seed+"-near-tint)"});
   for(let i=0;i<3;i++)drift.append(el("ellipse",{cx:start+vx*(.23+i*.25),cy:y0+17+i*24,rx:32+i*29,ry:13+i*10,opacity:1-i*.2}));
   if(motion)drift.append(el("animateTransform",{attributeName:"transform",type:"translate",values:"0 -20;"+(vx*.41)+" 24",dur:"2.9s",repeatCount:"indefinite"}));
   f.append(drift);g.append(f);return g;
 }
 function mount(svg,room,render){
   if(!svg||typeof render!=="function")return;
   const q=Settings.get("quality"), motion=!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
   const fogOn=Settings.get("fog"),cache=new Map();
   for(const target of svg.querySelectorAll("[data-receiving-room]")){
     const name=target.dataset.receivingRoom,model=designs[name];
     if(!model||!HOUSE_GRAPH[room]?.includes(name)||target.childElementCount)continue;
     const [x,y,width,height]=target.dataset.opening.split(",").map(Number),stageX=+target.dataset.lensX;
     const box={x,y,width,height},projection=project(box,model,stageX);
     let raw=cache.get(name);
     if(!raw){raw=render(name);if(!raw)continue;cache.set(name,raw);}
     const serialId="doorway-"+ ++serial;
     const own=raw.cloneNode(true);
     own.querySelectorAll("#hotspots,[data-roomlabel],[data-receiving-room],animate,animateTransform,animateMotion,set").forEach(n=>n.remove());
     if(model.props){
       const mid=own.querySelector("#layer-mid");
       if(mid){
         const keep=new Set(model.props);
         for(const child of Array.from(mid.children))if(child.id&&!keep.has(child.id))child.remove();
       }
     }
     if(q==="low"){
       own.querySelectorAll("[data-mirror-grain],[data-room-grain],[data-threshold-grain]").forEach(e=>e.remove());
       own.querySelectorAll("[filter]").forEach(e=>e.removeAttribute("filter"));
     }
     const defs=el("defs"), clip=el("clipPath",{id:serialId+"-opening"}), grad=el("linearGradient",{id:serialId+"-depth",x1:0,y1:0,x2:1,y2:1});
     clip.append(el("rect",{x,y,width,height}));
     grad.append(el("stop",{"stop-color":"#13131a","stop-opacity":model.dark*.45}),el("stop",{offset:1,"stop-color":"#13131a","stop-opacity":model.dark}));
     defs.append(clip,grad);
     const clipped=el("g",{"clip-path":"url(#"+serialId+"-opening)","data-doorway-clipped":name});
     const view=el("g",{transform:projection.transform,"data-doorway-projection":name,"data-yaw":projection.yaw.toFixed(4)});
     // Rename references without touching game IDs or interaction state.
     const ids=new Map();
     for(const n of own.querySelectorAll("[id]")){
       const prev=n.id;n.id=serialId+"-"+prev;ids.set(prev,n.id);
     }
     for(const n of own.querySelectorAll("*")){
       for(const attr of Array.from(n.attributes)){
         const v=attr.value;
         if(v.includes("url(#"))attr.value=v.replace(/url\(#([^)]+)\)/g,(ref,id)=>ids.has(id)?"url(#"+ids.get(id)+")":ref);
         else if(attr.localName==="href"&&v.startsWith("#")&&ids.has(v.slice(1)))attr.value="#"+ids.get(v.slice(1));
       }
     }
     view.append(el("rect",{x:-32,y:-25,width:1344,height:789,fill:"#29252a"}),...own.children);
     clipped.append(el("rect",{x,y,width,height,fill:"#24232a"}),view,
       el("rect",{x,y,width,height,fill:"url(#"+serialId+"-depth)","data-doorway-contact-shade":""}));
     if(fogOn&&q!=="low")clipped.append(fog(box,serialId,model.mist,q,motion));
     clipped.append(reveal(box,serialId,projection,target.dataset.viewKind));
     target.append(defs,clipped);
     if(fogOn&&q!=="low"&&target.dataset.draught==="outward"&&target.parentElement)
       target.parentElement.after(outward(box,serialId,640,motion));
   }
 }
 function wall(box,id,q){
    if(q==="low")return "";
    const {x,y,width,height}=box;
    if(!/^[a-z0-9-]+$/.test(id)||![x,y,width,height].every(Number.isFinite))throw TypeError("Bad wall");
    // CC0 Poly Haven damaged plaster already in the game; material stays on
    // the wall plane and is omitted entirely on Low.
    const size=q==="high"?288:373,variant=q==="high"?".54":".33";
    return '<g data-room-plaster="'+id+'" pointer-events="none"><defs><pattern id="plaster-'+id+'" patternUnits="userSpaceOnUse" width="'+size+'" height="'+size+'">'+
      '<image href="art/blind-landing/plaster.webp" width="'+size+'" height="'+size+'"/></pattern></defs>'+
      '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="url(#plaster-'+id+')" opacity="'+variant+'" style="mix-blend-mode:soft-light"/></g>';
 }
 return {project,slot,mount,wall};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DoorwayView;
