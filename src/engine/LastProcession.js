"use strict";
const LastProcession=(HouseDirector)=>{
const edge=(id,from,to,requires=[])=>({id,from,to,requires});
const sides=["port","starboard"];
const track=["gallery","anchor","brake","port","starboard","loading"];
const baseline=[edge("anchor-stair","gallery","anchor"),edge("brake-stair","gallery","brake"),
  edge("port-rail","gallery","port"),edge("starboard-rail","gallery","starboard"),
  edge("port-loading","port","loading",["counterweight"]),edge("starboard-loading","starboard","loading",["counterweight"])];
const fresh=()=>({room:"gallery",cord:false,hook:false,anchorSeen:false,brakeSeen:false,spliced:false,view:"room",
  shifted:false,jammed:false,crossed:false,proof:false,loadedSide:null,weight:"bunk",tension:0});
function edition(seed){
  const n=Math.abs(Math.trunc(Number(seed)))||0;
  const sight=n%2, reflection=Math.floor(n/2)%2;
  const anchorPeg=Math.floor(n/4)%3, oppositePeg=Math.floor(n/12)%3;
  return {sight,reflection,real:sides[sight^reflection],anchorPeg,oppositePeg,depth:(anchorPeg-oppositePeg+3)%3};
}
function director(s){
  const h=new HouseDirector({rooms:track,edges:baseline,start:"gallery",exit:"loading",
    critical:[{id:"witnessLine",room:"anchor"},{id:"plate",room:"loading"}]});
  if(!s.shifted||!sides.includes(s.loadedSide))return h;
  const dry=s.loadedSide==="port"?"starboard":"port";
  if(s.room===dry)return null;
  const shifted=h.tryShift({deleteRooms:[dry]},
    {playerRoom:s.room,collected:s.spliced?["witnessLine"]:[],itemLocations:s.weight==="bunk"?{}:{witnessLine:s.weight},
    preservedRooms:["anchor","brake"],solved:["counterweight"]});
  return shifted.ok?h:null;
}
function linked(s,to){
  if(!track.includes(to))return false;
  const a=director(s);
  return !!a&&a.rooms.has(to)&&[...a.edges.values()].some(e=>
    (e.from===s.room&&e.to===to||e.to===s.room&&e.from===to)&&(!e.requires.length||s.shifted));
}
function apply(s,id,v,seed){
  if(id==="travel"){
    if(!linked(s,v))return "closed";
    s.room=v;s.view="room";
    if(v==="loading"&&s.shifted)s.crossed=true;
    return "arrived";
  }
  if(id==="cord"&&s.room==="anchor"){s.cord=true;return "taken";}
  if(id==="hook"&&s.room==="brake"){s.hook=true;return "taken";}
  if(id==="anchor"&&s.room==="anchor"){s.anchorSeen=true;return "read";}
  if(id==="brake"&&s.room==="brake"){s.brakeSeen=true;return "read";}
  if(id==="splice"&&s.room==="anchor"){
    if(!s.cord||!s.hook)return "parts";
    s.spliced=true;s.weight="bunk";return "spliced";
  }
  if(id==="reset"&&s.room==="brake"){
    s.jammed=false;s.view="room";s.shifted=false;s.loadedSide=null;
    return "reset";
  }
  if(id==="tension"&&s.room==="gallery"&&s.spliced&&!s.shifted&&!s.jammed&&Number.isInteger(v)&&v>=0&&v<3){s.tension=v;return "drawn";}
  if(id==="look"&&s.room==="gallery"){s.view=v==="down"?"down":"room";return "looked";}
  if(id==="pull"&&s.room==="gallery"){
    if(s.shifted)return "tied";
    if(s.jammed)return "jammed";
    if(!s.anchorSeen||!s.brakeSeen||!s.spliced)return "unready";
    if(s.view!=="down")return "observed";
    if(!sides.includes(v))return "ignored";
    const layout=edition(seed);
    if(layout.real!==v||layout.depth!==s.tension){
      s.room="brake";s.jammed=true;s.view="room";
      return "caught-by-brake";
    }
    const candidate={...s,shifted:true,loadedSide:v};
    if(!director(candidate))return "route-protected";
    Object.assign(s,candidate,{view:"room"});
    return "crossing";
  }
  if(id==="proof"&&s.room==="loading"&&s.crossed){s.proof=true;return "filed";}
  return "ignored";
}
return {fresh,edition,director,linked,apply};
};
if(typeof module!=="undefined"&&module.exports)module.exports=LastProcession(require("./HouseDirector"));
