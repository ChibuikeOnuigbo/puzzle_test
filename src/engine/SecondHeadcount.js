"use strict";
const SecondHeadcount=(()=>{
 const key="second-headcount",outer="norththreshold",inner="northclock",parent="copywash";
 const profiles=Object.freeze(["crescent","notch","split","double"]);
 const names=Object.freeze(["Adeyemi","Hale","Aluko","Okeke"]);
 const ids=[0,1,2,3];
 function edition(seed){
  let r=Math.imul((Number(seed)>>>0)^0x4efe392b,0x846ca68b)>>>0;
  function shuffle(xs){
   const a=[...xs];
   for(let j=a.length-1;j>0;j--){
    r=(Math.imul(r,1664525)+1013904223)>>>0;
    const k=(r>>>11)%(j+1);
    [a[j],a[k]]=[a[k],a[j]];
   }
   return a;
  }
  const shape=shuffle(profiles),order=shuffle(ids);
  const trails=order.map((house,i)=>({house,profile:shape[house],inward:i!==2,wet:i!==3}));
  return {shape,trails:shuffle(trails)};
 }
 const count=n=>ids.reduce((sum,i)=>sum+((n>>i)&1),0);
 const mask=e=>e.trails.reduce((m,t)=>t.inward&&t.wet?m|1<<t.house:m,0);
 function restore(raw,e){
  const toggled=Number.isInteger(raw?.selected)&&raw.selected>=0&&raw.selected<16?raw.selected:0;
  const valid=toggled===mask(e);
  return {selected:toggled,stamped:valid&&raw?.stamped===true,filed:valid&&raw?.stamped===true&&raw?.filed===true};
 }
 function act(s,e,id){
  if(id==="paper"){
   if(!s.stamped||s.filed)return "";
   s.filed=true;return "filed";
  }
  if(s.stamped)return "";
  if(ids.includes(id)){s.selected^=1<<id;return "select";}
  if(id!=="stamp")return "";
  if(count(s.selected)!==2)return "incomplete";
  if(s.selected!==mask(e))return "wrong";
  s.stamped=true;return "stamped";
 }
 const owns=room=>room===outer||room===inner;
 function linked(a,b,show){
  return a===parent&&b===outer?!!show:a===outer&&[parent,inner].includes(b)||a===inner&&b===outer;
 }
 return Object.freeze({key,outer,inner,parent,names,profiles,edition,act,restore,mask,owns,linked});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SecondHeadcount;
