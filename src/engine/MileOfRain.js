"use strict";
const MileOfRain=(HouseDirector)=>{
const rooms=["gallery","workshop","gutter","west","east","basin","archive"];
const edge=(id,from,to,requires=[])=>({id,from,to,requires});
const edges=[edge("drain","gallery","workshop"),edge("canopy","gallery","gutter"),
 edge("west-tread","gallery","west"),edge("east-tread","gallery","east"),
 edge("west-bridge","west","basin",["west"]),edge("east-bridge","east","basin",["east"]),
 edge("intake-link","workshop","basin",["dewater"]),edge("storage-stair","basin","archive",["crossed"])];
const fresh=()=>({room:"gallery",scoop:false,float:false,fitted:false,crest:false,drop:false,gate:"stilled",branch:null,
  rebound:false,covered:false,crossed:false,proof:false,watermark:false,tether:"inventory",height:0,view:"court"});
function edition(seed){
 const n=Math.abs(Math.trunc(Number(seed)))||0;
 const cross=!!(n&1), high=!!(n&2), mound=Math.floor(n/4)%3;
 return {cross,high,mound,correct:cross^high?"west":"east",height:mound+1};
}
function director(s){
 const world=new HouseDirector({rooms,edges,start:"gallery",exit:"archive",critical:[{id:"ledger",room:"archive"},{id:"float-tool",room:"workshop"}]});
 const wrong=!s.branch?null:s.branch==="west"?"east":"west";
 if(wrong&&s.gate==="held"){
   const out=world.tryShift({remove:[wrong+"-bridge"],trigger:"chime"},{playerRoom:s.room,preservedRooms:["workshop","gutter"],itemLocations:{"float-tool":s.tether}});
   if(!out.ok)return null;
 }
 return world;
}
function solved(s){return [s.gate==="held"?s.branch:"",s.gate==="drained"?"dewater":"",s.crossed?"crossed":""].filter(Boolean);}
function linked(s,to){
 const h=director(s);
 return !!h&&[...h.edges.values()].some(e=>(e.from===s.room&&e.to===to||e.to===s.room&&e.from===to)&&e.requires.every(k=>solved(s).includes(k)));
}
function action(s,id,value,n){
 const ed=edition(n);
 if(id==="move"){
  if(!linked(s,value))return "closed";
  s.covered=false;s.view="court";
  if(value==="basin"&&s.gate==="held"&&s.room===s.branch)s.crossed=true;
  s.room=value;return "arrived";
 }
 if(id==="scoop"&&s.room==="workshop"){s.scoop=true;return "taken";}
 if(id==="float"&&s.room==="gutter"){s.float=true;return "taken";}
 if(id==="fit"&&s.room==="workshop"&&s.scoop&&s.float){s.fitted=true;return "fit";}
 if(id==="crest"&&s.room==="gutter"){s.crest=true;return "marked";}
 if(id==="drop"&&(s.room==="west"||s.room==="east")){s.drop=true;return "marked";}
 if(id==="cover"&&s.room==="workshop"){s.covered=true;return "covered";}
 if(id==="drain"&&s.room==="workshop"){
  if(s.rebound&&!s.covered)return "cover-first";
  s.gate=s.crossed?"drained":"stilled";s.branch=null;s.rebound=false;return "drained";
 }
 if(id==="look"&&s.room==="gallery"){s.view=value==="bench"?"bench":"court";return "looked";}
 if(id==="height"&&s.room==="gallery"&&s.fitted&&Number.isInteger(value)&&value>=1&&value<=3){s.height=value;return "set";}
 if(id==="watermark"&&s.room==="gutter"&&s.crossed){s.watermark=true;return "saved";}
 if(id==="route"&&s.room==="gallery"){
  if(s.gate!=="stilled")return "drain-first";
  if(!s.fitted||!s.crest||!s.drop)return "unready";
  if(!["west","east"].includes(value?.side)||!Number.isInteger(value?.height))return "ignored";
  if(value.side!==ed.correct||value.height!==ed.height){
   s.gate="surged";s.rebound=true;return "splashed";
  }
  const candidate={...s,gate:"held",branch:value.side};
  if(!director(candidate))return "protected-room";
  Object.assign(s,candidate);return "crossing";
 }
 if(id==="proof"&&s.room==="archive"&&s.crossed){s.proof=true;return "filed";}
 return "ignored";
}
return {fresh,action,director,linked,edition};
};
if(typeof module!=="undefined"&&module.exports)module.exports=MileOfRain(require("./HouseDirector"));
