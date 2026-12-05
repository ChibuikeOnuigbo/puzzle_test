/* A press makes actual alternate corridors, never adds a lock to a normal key. */
"use strict";
const PrintmakerSurvey=(Director)=>{
 const rooms=["stair","atelier","ledger","gantry","plate","hold","dry","wet","archive"];
 const bays=["dry","wet","hold"],starts={roller:"atelier",linen:"plate",record:"archive"};
 const stable=[
  ["stair","atelier"],["stair","ledger"],["atelier","gantry"],["ledger","plate"],["gantry","plate"],
  ["gantry","hold"],["plate","archive"],["dry","hold"],["wet","hold"],
 ].map(([from,to])=>({id:from+":"+to,from,to,requires:to==="archive"?["bond"]:[],oneWay:from==="dry"||from==="wet"}));
 const critical=Object.entries(starts).map(([id,room])=>({id,room}));
 const mod=(n,m)=>((n%m)+m)%m;
 function design(edition){
  const n=Math.abs(Math.floor(Number(edition)||0));
  const row=Math.floor(n/2)%3,inward=n%2===1,notches=1+Math.floor(n/9)%2;
  const upper=mod(row+(inward?-notches:notches),3);
  const lower=mod(upper+(Math.floor(n/7)%2?2:1),3);
  return {row,inward,notches,lowerTurns:mod(lower-upper,3),upper:bays[upper],lower:bays[lower]};
 }
 const fresh=()=>({room:"stair",paper:false,first:false,second:false,joined:false,level:0,visible:null,records:[],sealed:false,
   strikes:0,held:false,opened:false,items:{...starts}});
 function proof(s){return s.records.length===2&&s.opened;}
 const keys=s=>proof(s)?["bond"]:[];
 function graph(s,bay=s.visible){
  const d=new Director({rooms,edges:stable,start:"stair",exit:"stair",critical});
  if(!bay)return {d,result:{ok:true}};
  const entry=s.level<=1?"gantry":"plate";
  if(!bays.includes(bay))return {d,result:{ok:false,reason:"bad-bay"}};
  const route={id:"live-plate",from:entry,to:bay};
  if(stable.some(e=>e.from===route.from&&e.to===route.to)){
   return {d,result:{ok:true}}; // the fixed platform already connects
  }
  const result=d.tryShift({trigger:"chime",add:[route]},
   {playerRoom:s.room,solved:keys(s),itemLocations:s.items,preservedRooms:["stair","atelier","gantry","ledger","plate"]});
  return {d,result};
 }
 function travel(s,r){
  const {d,result}=graph(s);
  if(!result.ok||![...d.edges.values()].some(e=>(!e.oneWay&&e.from===r&&e.to===s.room||e.to===r&&e.from===s.room)&&e.requires.every(k=>keys(s).includes(k))))return false;
  s.room=r;return true;
 }
 function take(s,id){
  if(!Object.hasOwn(starts,id)||s.items[id]!==s.room||id==="record"&&!proof(s))return false;
  s.items[id]="inventory";return true;
 }
 function drop(s,id){
  if(s.items[id]!=="inventory"||s.joined&&id!=="record"||s.sealed&&id==="record")return false;
  s.items[id]=s.room;return true;
 }
 function look(s,mode){
  if(mode==="pin"&&s.room==="ledger")return s.first=true;
  if(mode==="drain"&&s.room==="plate")return s.second=true;
  return false;
 }
 function join(s){
  if(s.room!=="atelier"||s.joined||s.items.roller!=="inventory"||s.items.linen!=="inventory")return false;
  s.joined=s.paper=true;s.items.roller=s.items.linen="atelier";return true;
 }
 function align(s,bay,edition,underLamp){
  if(!s.joined||!s.first||!s.second||!bays.includes(bay)||s.held||s.opened||!underLamp)return "unready";
  if(s.room!==(s.records.length===0?"gantry":"plate"))return "wrong-bank";
  const d=design(edition),target=s.records.length===0?d.upper:d.lower;
  if(bay!==target){
   s.strikes++;s.held=s.strikes>=3;return s.held?"clamped":"miss";
  }
  const proposed={...s,level:s.records.length?2:1,visible:bay};
  if(!graph(proposed,bay).result.ok)return "unsafe";
  s.level=proposed.level;s.visible=bay;s.strikes=0;return "aligned";
 }
 function imprint(s,edition){
  if(s.visible!==s.room||s.records.includes(s.room)||s.held)return false;
  const figure=design(edition);
  if(s.room!==(s.records.length===0?figure.upper:figure.lower))return false;
  s.records.push(s.room);s.visible=null;
  if(s.records.length===2)s.opened=true;
  return true;
 }
 function unjam(s){
  if(s.room!=="atelier"||!s.held)return false;
  s.strikes=0;s.held=false;return true;
 }
 function reprint(s,r){
  if(s.room!=="plate"||!proof(s)||!s.records.includes(r))return "unready";
  const draft={...s,visible:r,level:2};
  if(!graph(draft,r).result.ok)return "protect-record";
  s.visible=r;s.level=2;return "restored";
 }
 function seal(s){
  if(s.room!=="archive"||s.items.record!=="inventory"||!proof(s))return false;
  return (s.sealed=true);
 }
 return {rooms,bays,design,fresh,graph,travel,take,drop,look,join,align,imprint,unjam,reprint,seal};
};
if(typeof module!=="undefined"&&module.exports)module.exports=PrintmakerSurvey(require("./HouseDirector"));
