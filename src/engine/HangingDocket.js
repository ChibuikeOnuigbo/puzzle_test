/* A loaded upper causeway and a creature that can climb between floors. */
"use strict";
const HangingDocket=(Director,Watcher)=>{
 const heights={entry:0,under:0,recess:0,landing:2.5,press:2.5,proof:2.5};
 const coords={entry:[0,0],under:[-2,.8],recess:[0,2],landing:[-2,2],press:[0,4],proof:[2,4]};
 const levels=Object.keys(heights),keyed=["entry","recess"],starts={jaw:"under",cord:"landing"};
 const fixed=[["entry","under"],["entry","recess"],["entry","landing"],["landing","press"],["recess","press"]];
 const ledge=["press","proof"];
 const edges=[...fixed,ledge].map(([from,to])=>({id:from+":"+to,from,to,requires:to==="proof"?["load-tested"]:[]}));
 const point=id=>({x:coords[id][0],y:heights[id],z:coords[id][1]});
 const fresh=()=>({room:"entry",seen:{under:false,landing:false},items:{...starts},joined:false,held:false,safe:false,filed:false,
   attempts:0,atCover:false,actor:{id:"beam-climber",room:"under",position:point("under"),time:0,aim:null},caught:0});
 const mod=(n,m)=>((n%m)+m)%m;
 function edition(token,version=1){
  if(version===2){
   const base=Math.abs(Math.trunc(Number(token)||0));
   let seed=(base^0x5281723)>>>0;
   const draw=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>9)%n;};
   const map=[0,1,2,3,4];
   for(let i=map.length-1;i>0;i--){const j=draw(i+1);[map[i],map[j]]=[map[j],map[i]];}
   const a=draw(5),other=draw(4),b=other+(other>=a?1:0);
   const low=[a,b];
   return {low,map,load:low.map(i=>map[i]),ordered:true,treadles:5};
  }
  const n=Math.abs(Math.trunc(Number(token)||0))%36;
  const low=[n%3,(n+1)%3].sort();
  const turn=Math.floor(n/3)%3,reverse=Math.floor(n/9)%2===1;
  const map=Array.from({length:3},(_,i)=>mod((reverse?2-i:i)+turn,3));
  return {low,map,load:low.map(i=>map[i]).sort()};
 }
 function mapOf(s){return new Director({rooms:levels,edges,start:"entry",exit:"entry",
  critical:Object.entries(starts).map(([id,room])=>({id,room}))});}
 const permitted=s=>s.safe?["load-tested"]:[];
 function travel(s,dest){
  if(!Object.hasOwn(heights,dest))return false;
  const ids=permitted(s);
  if(![...mapOf(s).edges.values()].some(e=>{
   const {from,to}=e;return ((s.room===from&&dest===to)||(s.room===to&&dest===from))&&e.requires.every(x=>ids.includes(x));
  }))return false;
  s.room=dest;s.atCover=false;return true;
 }
 function read(s,r){if(!Object.hasOwn(s.seen,r)||s.room!==r)return false;s.seen[r]=true;return true;}
 function take(s,item){if(!Object.hasOwn(starts,item)||s.items[item]!==s.room)return false;s.items[item]="carried";return true;}
 function join(s){if(s.room!=="press"||s.joined||!Object.keys(starts).every(i=>s.items[i]==="carried"))return false;
  s.joined=true;s.items={jaw:"mounted",cord:"mounted"};return true;}
 function press(s,load,token,version=1){
  const rule=edition(token,version);
  if(s.room!=="press"||s.safe||s.held||!s.joined||!s.seen.under||!s.seen.landing||
    !Array.isArray(load)||load.length!==2||new Set(load).size!==2||!load.every(x=>Number.isInteger(x)&&x>=0&&x<(rule.treadles||3)))return "unready";
  const wanted=rule.load;
  if(!load.every((x,i)=>rule.ordered?x===wanted[i]:wanted.includes(x))){s.held=++s.attempts>=3;s.actor.aim="press";return s.held?"jammed":"rattle";}
  s.safe=true;s.actor.aim="under";return "crossing";
 }
 function cover(s){if(s.room!=="recess")return false;s.atCover=true;s.held=false;s.attempts=0;s.actor.aim="under";return true;}
 function collect(s){if(s.room!=="proof"||!s.safe)return false;return s.filed=true;}
 const actorEdges=[...fixed,["under","landing"]]; // the creature's hand-over-hand climb is not a player ladder
 const near=room=>actorEdges.flatMap(([a,b])=>a===room?[b]:b===room?[a]:[]).filter(r=>!keyed.includes(r));
 function tick(s,seconds,{active=true,light=false,facing=true}={}){
  if(!active||!Number.isFinite(seconds)||seconds<=0)return "still";
  const old=s.actor;
  const hunting=!!old.aim, st=s.room;
  if(!hunting)return "still";
  const ai=new Watcher({position:old.position,room:old.room,speed:2.3,hearingRadius:24,memorySeconds:10});
  ai.time=old.time;
  ai.hear({room:old.aim,position:point(old.aim),loudness:3,kind:"beam-strain"});
  const correctFloor=heights[st]===heights[old.room],present=st===old.room;
  const camera={position:{...point(st),y:point(st).y+1.25,z:point(st).z-2},forward:{x:0,y:0,z:1},fovY:1.35,aspect:1.55};
  const result=ai.update(seconds,{
    camera:facing&&present&&correctFloor?camera:null,flashlight:{enabled:light,range:5,halfAngle:.65},
    hasLineOfSight:()=>present&&correctFloor&&facing&&light,
    neighbors:near,positionForRoom:dest=>point(dest),
    nextPosition(pos,prior,room){
      const snap=near(room).find(id=>Math.hypot(pos.x-point(id).x,pos.y-point(id).y,pos.z-point(id).z)<.038);
      return {position:snap?point(snap):pos,room:snap||room};
    },
  });
  old.position=result.position;old.room=result.room;old.time=ai.time;old.frozen=result.frozen;
  if(!light&&old.aim!=="under"&&st===old.room&&!keyed.includes(st)&&!s.safe&&
      Math.hypot(old.position.x-point(st).x,old.position.y-point(st).y,old.position.z-point(st).z)<.82){
      s.room="recess";s.atCover=true;s.caught++;old.aim="under";return "retreat";
  }
  if(old.aim==="under"&&old.room===old.aim&&Math.hypot(old.position.x-point(old.aim).x,old.position.y-point(old.aim).y,old.position.z-point(old.aim).z)<.036)old.aim=null;
  return result.frozen?"freeze":"move";
 }
 return {fresh,edition,mapOf,travel,read,take,join,press,cover,collect,tick,point,near};
};
if(typeof module!=="undefined"&&module.exports)module.exports=HangingDocket(require("./HouseDirector"),require("./EntityAI"));
