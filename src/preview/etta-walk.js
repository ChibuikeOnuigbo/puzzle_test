/* Etta's service rail. Coordinates are shared by the scene, sight, and contact. */
"use strict";
const EttaWalk=(S=>{
  const {solid,actorRadius:radius}=S;
  const bounds=Object.freeze({left:.10,right:14.2,near:-3.3,far:3.3,ceiling:3.1});
  const wall=(x0,z0,x1,z1)=>solid("wall",x0,0,z0,x1,bounds.ceiling,z1);
  const stone=Object.freeze([
    wall(4.62,bounds.near,5.07,.63),
    wall(8.16,-.71,8.64,bounds.far),
    solid("floor",1.57,0,1.24,2.27,.96,2.31),
    solid("floor",5.43,0,-2.88,6.20,1.27,-2.18),
    solid("floor",9.32,0,1.19,10.02,1.10,2.41),
    solid("metal",13.39,0,-1.10,13.86,2.20,-.59),
    solid("metal",13.39,0,.77,13.86,2.20,1.28),
  ]);
  const points=Object.freeze([[1.82,-1.51],[3.39,1.72],[5.88,1.72],[7.14,-1.73],[9.43,-1.73],[11.63,.10],[12.91,.10]].map(([x,z])=>Object.freeze({x,z})));
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
  const finish=lengths.at(-1);
  const returnPoint=Object.freeze({id:"back",x:.27,z:0,y:1.44,r:.53,label:"Return to the warming recess"});
  const record=Object.freeze({id:"sill",x:13.90,z:.09,y:1.30,r:.45,label:"Lift the warm impression"});
  const seal=solid("wall",13.39,0,-.59,13.66,2.22,.77);
  const recess=solid("metal",13.92,0,-.59,14.08,2.22,.77);
  const tools=Object.freeze({cloth:{id:"cloth",x:1.28,z:1.60,y:1.10,r:.36,label:"Pick up Etta’s folded pressing cloth"}});
  const spawn=Object.freeze({x:1.14,y:1.54,z:0,yaw:Math.PI/2,pitch:0});
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const epsilon=.00001;
  function locate(at){
    at=clamp(at,0,finish);
    const i=Math.max(1,lengths.findIndex(x=>x>=at)),a=points[i-1],b=points[i],length=lengths[i]-lengths[i-1],q=(at-lengths[i-1])/length;
    return {x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q};
  }
  const orientation=at=>{
    // Average over a small bogie wheelbase, rather than snap at every curve.
    const a=locate(at-.27),b=locate(at+.27),d=dist(a,b)||1;
    return [(b.x-a.x)/d,(b.z-a.z)/d];
  };
  function cartAt(at){
    const {x,z}=locate(at);
    return [
      solid("metal",x-.32,.045,z-.31,x+.32,.48,z+.31),
      solid("brass",x-.359,.46,z-.347,x+.359,.61,z+.347),
      solid("metal",x-.083,.61,z-.31,x+.083,1.15,z-.16),
      solid("metal",x-.354,.60,z-.167,x-.320,.70,z-.137),
      solid("brass",x-.39,.67,z-.18,x-.31,.88,z-.12),
      solid("metal",x-.292,.60,z+.300,x-.251,.73,z+.335),
      solid("brass",x-.34,.70,z+.30,x-.20,.91,z+.37)
    ];
  }
  function frameWalk(x,z,r=radius){
    return Number.isFinite(x)&&Number.isFinite(z)&&x>bounds.left+r&&x<bounds.right-r&&z>bounds.near+r&&z<bounds.far-r
      &&!stone.some(o=>S.overlaps(o,x,z,r))&&!S.overlaps(recess,x,z,r);
  }
  function railFits(at){
    const {x,z}=locate(at),parts=cartAt(at);
    return frameWalk(x,z,.5)&&parts.every(p=>!stone.some(s=>p.x1>s.x0&&p.x0<s.x1&&p.z1>s.z0&&p.z0<s.z1));
  }
  class Passage{
    constructor({cue}={}){
      this.p={...spawn};this.cue=cue||(()=>{});this.rail=0;this.motor=0;this.loaded=false;this.cloth=false;
      this.impression=false;this.won=false;this.open=false;this.held=false;this.hidden=false;this.panel=false;
    }
    walkable(x,z,r=radius){
      return frameWalk(x,z,r)&&!S.overlaps(this.open?recess:seal,x,z,r)&&!cartAt(this.rail).some(w=>S.overlaps(w,x,z,r));
    }
    visible(a,b){
      return ![...stone,...cartAt(this.rail),this.open?recess:seal].some(w=>S.rayHits(w,a,b));
    }
    targets(){
      if(this.won)return [];
      const {x,z}=locate(this.rail);
      return [returnPoint,
        ...(!this.cloth&&!this.loaded?[tools.cloth]:[]),
        {id:"haul",x:x-.40,z:z-.12,y:.78,r:.26,label:this.motor?"Set the trolley brake":"Release the trolley brake"},
        {id:"reverse",x:x-.28,z:z+.40,y:.77,r:.23,label:"Reverse the trolley"},
        ...(this.cloth&&this.rail<.05&&!this.loaded?[{id:"load",x:x+.06,z:z+.10,y:.68,r:.23,label:"Set the pressing cloth on the trolley"}]:[]),
        ...(this.open&&!this.impression?[record]:[])
      ];
    }
    act(id){
      const t=this.targets().find(q=>q.id===id);
      if(!t||dist(t,this.p)>1.33||!this.visible(this.p,t))return false;
      if(id==="back"){this.won=true;return true;}
      if(id==="cloth"){this.cloth=true;this.cue("The pulled corner fits the empty clamp.");return true;}
      if(id==="load"){
        this.cloth=false;this.loaded=true;this.cue("Etta has stitched across the tear from the inside.");return true;
      }
      if(id==="sill"){
        this.impression=true;this.cue("Etta’s note: When the walls wander, follow what can carry weight.");return true;
      }
      if(id==="haul"){
        if(this.motor){this.motor=0;this.held=false;return true;}
        this.motor=this.rail>=finish-epsilon?-1:1;
        return true;
      }
      if(id==="reverse"){this.held=false;this.motor=this.rail>epsilon?-1:1;return true;}
      return false;
    }
    step(dt,view){
      if(!(dt>0)||!Number.isFinite(dt)||this.won)return;
      const p=this.p;
      if(this.loaded&&this.rail>finish-epsilon&&!this.open){
        const blockers=[...stone,...cartAt(this.rail)],dot=(a,b)=>a.reduce((acc,x,i)=>acc+x*b[i],0);
        const seen=!view||[-.56,.09,.74].some(z=>[.09,1.28,2.2].some(y=>{
          const door={x:13.39,y,z},d=[door.x-p.x,door.y-p.y,door.z-p.z],depth=dot(view.forward,d);
          return depth>.08&&Math.abs(dot(view.right,d))*view.focal[0]<=depth
            &&Math.abs(dot(view.up,d))*view.focal[1]<=depth
            &&!blockers.some(w=>S.rayHits(w,p,door));
        }));
        if(!seen){
          this.open=true;
          this.cue("A latch drops behind the wall.");
        }
      }
      if(!this.motor)return;
      const next=clamp(this.rail+this.motor*.94*Math.min(.05,dt),0,finish);
      if(!railFits(next)){this.motor=0;return;}
      if(cartAt(next).some(w=>S.overlaps(w,p.x,p.z,radius+.015))){
        this.held=true;return;
      }
      this.held=false;this.rail=next;
      if(this.rail<epsilon||this.rail>finish-epsilon){
        this.motor=0;this.cue(this.rail>epsilon?"The trolley strikes the far stone.":"The trolley settles at the loading clamp.");
      }
    }
  }
  return {Passage,points,finish,bounds,locate,orientation,cartAt,stone,seal,recess,railFits,frameWalk,returnPoint,record,tools,spawn};
})(typeof module!=="undefined"&&module.exports?require("./spatial.js"):PreviewSpatial);
if(typeof module!=="undefined"&&module.exports)module.exports=EttaWalk;
