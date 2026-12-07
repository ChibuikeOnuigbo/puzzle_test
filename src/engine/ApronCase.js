/* A physical travel case, not a door code. Its movable wedge only anchors
 * from an actual safe approach; the witness may be read only at its tray. */
"use strict";
const ApronCase=((T,F,R)=>{
const P=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const rack=Object.freeze(P(-2.94,0,-2.50)),tray=Object.freeze(P(1.91,0,-1.89));
const profiles=Object.freeze([
 Object.freeze({name:"split",width:.042,lugs:[-.013,.009]}),
 Object.freeze({name:"offset",width:.052,lugs:[-.015,.017,.021]}),
 Object.freeze({name:"pinned",width:.06,lugs:[-.020,.000,.020]})
]);
const zone=(p,q,w)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.y)&&dist(p,q)<w;
function edition(seed){
 const t=T.fresh(seed),index=(t.stamp>>>13)%3,base=t.cue;
 if(t.order[base]==="callroom"){const j=(base+1)%3;[t.order[j],t.order[base]]=[t.order[base],t.order[j]];}
 const order=Array.from({length:3},(_,i)=>profiles[(i+index)%3]);
 return {t,order,grain:order[base],braces:order.map(g=>g.name)};
}
function restore(seed,saved){
 const e=edition(seed),t=e.t,valid=saved?.stamp===t.stamp;
 if(valid&&Array.isArray(saved.order)&&new Set(saved.order).size===3&&
   saved.order.every(g=>t.order.includes(g)))t.order=[...saved.order];
 const held=valid&&saved.held===true,chosen=valid&&saved.pin===t.cue&&(t.order[saved.pin]==="callroom")&&
    saved.fixed===true;
 if(chosen)t.anchored=saved.pin;
 t.read=chosen&&saved.read===true;
 return {...e,held:held&&!chosen,chosen,noted:valid&&saved.noted===true};
}
function collect(s,body){
 if(s.held||s.chosen||!zone(body,rack,.47))return false;
 s.held=true;return true;
}
function choose(s,body,id){
 const t=s.t,p=t.pegs[id],spot=F.pad[id],profile=s.order[id];
 if(!s.held||s.chosen||!p||!profile||p.turn||!zone(body,spot,.82)||!F.walks(t,body,body))return "no reach";
 if(profile!==s.grain)return "wrong slot";
 const hinge=T.threshold["apron"+id],leaf=R.rig(hinge,p.phase);
 // A clearly wrong-looking adjacent room isn't a disguised lock. It stays
 // reachable and offers the alternate service stair; the wedge stays held.
 if(t.order[id]!=="callroom")return "not the original room";
 if(!T.anchor(t,id,leaf.latch,t.cue))return "unsettled";
 s.chosen=true;s.held=false;return "pinned";
}
function pull(s,body,id){
 const pin=s.t.anchored;
 if(!s.chosen||s.t.read||pin!==id||!zone(body,F.pad[id],.82))return false;
 s.t.anchored=null;s.chosen=false;s.held=true;return true;
}
function sign(s,room,body){
 if(room!=="callroom"||!s.chosen||!T.paper(s.t)||!zone(body,tray,.49))return false;
 s.noted=true;return T.keep(s.t);
}
const save=s=>({stamp:s.t.stamp,held:s.held,pin:s.t.anchored,fixed:s.chosen,order:[...s.t.order],read:s.t.read,noted:s.noted});
return Object.freeze({edition,restore,collect,choose,pull,sign,save,rack,tray});
})(...(typeof module==="object"&&module.exports?[require("./ApronTravel"),require("./ApronCollider"),require("./ApronPortal")]:[ApronTravel,ApronCollider,ApronPortal]));
if(typeof module==="object"&&module.exports)module.exports=ApronCase;
