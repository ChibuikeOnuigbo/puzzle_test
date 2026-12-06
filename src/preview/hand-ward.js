/* The Hand Signal Ward. A sign describes what the physical shutter does. */
"use strict";
const HandWard=((S,A)=>{
  const {solid,actorRadius:r,watcherRadius:w}=S;
  const bounds=Object.freeze({left:.13,right:13.31,near:-3.37,far:3.37,ceiling:3.01});
  const wall=(x,z,X,Z)=>solid("wall",x,0,z,X,bounds.ceiling,Z);
  const fixtures=Object.freeze({
    nearBack:solid("wood",1.78,0,-3.28,2.72,1.96,-3.10),
    farBack:solid("wood",10.55,0,3.08,11.48,1.96,3.31),
    refugeBench:solid("wood",12.70,0,-1.39,13.15,.99,1.32),
    bracket:solid("metal",12.85,1.06,-1.15,13.07,1.80,1.11),
    cardHousing:solid("wood",12.65,.70,-1.36,13.05,1.32,-.88),
    returnFoot:solid("wood",.14,0,-.78,.41,.22,-.62),
  });
  const partitions=Object.freeze([
    wall(4.27,-3.37,4.56,-2.56),wall(4.27,-1.21,4.56,1.12),wall(4.27,2.55,4.56,3.37),
    wall(8.76,-3.37,9.05,-2.41),wall(8.76,-1.01,9.05,1.29),wall(8.76,2.65,9.05,3.37),
    wall(5.20,-.87,7.78,.81),
    wall(6.02,-3.37,6.42,-2.79),wall(7.27,2.71,7.58,3.37)
  ]);
  const shutters=Object.freeze([wall(4.27,-2.56,4.56,-1.21),wall(4.27,1.12,4.56,2.55)]);
  const staticSolids=Object.freeze([...partitions,...Object.values(fixtures)]);
  const make=(id,x,y,z,r,label)=>Object.freeze({id,x,y,z,r,label});
  const targets=Object.freeze({
    near:make("near-hand",2.23,1.43,-3.09,.37,"Lift the near hand casting"),
    far:make("far-hand",11.00,1.44,3.07,.37,"Lift the far hand casting"),
    frame:make("frame",12.70,1.20,.10,.31,"Seat the loose carrier"),
    left:make("left",12.81,1.48,-.67,.32,"Turn the near hand"),
    right:make("right",12.81,1.48,.67,.32,"Turn the far hand"),
    note:make("note",12.633,1.00,-1.12,.41,"Lift the ward hand-off card"),
    back:make("back",.31,1.40,.04,.50,"Return to the service vestibule")
  });
  const spawn=Object.freeze({x:1.12,y:1.54,z:0,yaw:Math.PI/2,pitch:0});
  const detents=Object.freeze([-28,0,28]);
  const examples=Object.freeze([[-1,0],[0,1],[1,-1],[1,0],[0,-1],[-1,1]].map(Object.freeze));
  const plan=seed=>examples[Math.abs(Math.trunc(Number(seed)||0))%examples.length]||examples[0];
  const detent=n=>detents[n+1];
  const opposite=n=>-n||0;
  const folds=(lane)=>lane<0?staticSolids:[...staticSolids,shutters[lane]];
  function mayFold(lane,actors,missingClue,lastExit){
    return (lane===0||lane===1)&&lane!==missingClue&&lane!==lastExit
      &&!actors.some(a=>S.overlaps(shutters[lane],a.x,a.z,a.r??r));
  }
  function available(x,z,fold=-1,rad=r){
    return [x,z].every(Number.isFinite)&&x>bounds.left+rad&&x<bounds.right-rad&&z>bounds.near+rad&&z<bounds.far-rad
      &&!folds(fold).some(q=>S.overlaps(q,x,z,rad));
  }
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const contactRange=.46;
  const returnClearance=contactRange+.04;
  const sideFor=(z)=>z<0?0:1;
  const inside=(p,side)=>p.x>4.75&&p.x<8.45&&(side===0?p.z< -1.10:p.z>1.10);
  const eyeAt=side=>({x:side?6.94:7.18,z:side?1.87:-1.82,y:1.23,mode:"still"});
  function onScreen(p,q,view){
    if(!view)return true;
    const d=[q.x-p.x,q.y-p.y,q.z-p.z],dot=axis=>axis.reduce((s,v,i)=>s+v*d[i],0);
    const depth=dot(view.forward);
    return depth>.05&&Math.abs(dot(view.right))*view.focal[0]<=depth&&Math.abs(dot(view.up))*view.focal[1]<=depth;
  }
  class Passage{
    constructor({seed=0,cue}={}){
      this.p={...spawn};this.pose=plan(seed);this.side=Math.abs(Math.trunc(Number(seed)||0))%2||0;
      this.enemy=eyeAt(this.side);this.cue=cue||(()=>{});
      this.left=0;this.right=0;this.nearHand=false;this.farHand=false;this.assembled=false;
      this.note=false;this.won=false;this.hidden=false;this.panel=false;this.frozen=false;
      this.fold=-1;this.clock=0;this.restoreAt=0;this.pending=false;this.unseen=0;this.caught=0;this.suspended=false;
      this.layout={rooms:new Set(["ward"])};this.parts=new Set();
    }
    room(){return "ward";}
    walkable(x,z){
      return available(x,z,this.fold)&&(this.suspended||Math.hypot(x-this.enemy.x,z-this.enemy.z)>=r+w);
    }
    visible(a,b){return !folds(this.fold).some(q=>S.rayHits(q,a,b));}
    get remaining(){return this.fold>=0?Math.max(0,this.restoreAt-this.clock):0;}
    get pressure(){
      const connected=this.assembled&&this.nearHand&&this.farHand;
      const near=connected?1-Math.abs(this.left-this.pose[0]):0;
      const far=connected?1-Math.abs(this.right-opposite(this.pose[1])):0;
      return {connected,near,far,clear:connected&&near===1&&far===1,backWash:connected&&(near!==1||far!==1)};
    }
    targets(){
      if(this.won)return [];
      return [
        targets.back,
        ...(!this.nearHand?[targets.near]:[]),
        ...(!this.farHand?[targets.far]:[]),
        ...(this.nearHand&&this.farHand?[targets.frame]:[]),
        ...(this.assembled?[targets.left,targets.right]:[]),
        ...(this.pressure.clear&&!this.note?[targets.note]:[])
      ];
    }
    act(id){
      const t=this.targets().find(x=>x.id===id);
      if(!t||dist(t,this.p)>1.24||!this.visible(this.p,t))return false;
      if(id==="back"){this.won=true;return true;}
      if(id==="near-hand")this.nearHand=true;
      if(id==="far-hand")this.farHand=true;
      if(id==="frame")this.assembled=!this.assembled;
      const before=this.pressure.clear;
      if(["left","right"].includes(id))this[id]=this[id]===1?-1:this[id]+1;
      if(this.pressure.clear&&!before)this.cue("The two ribbons lift in the same direction.");
      if(id==="note"){
        this.note=true;this.pending=true;
        this.cue("We learned to wave instead of knocking. The House still listened.");
      }
      return true;
    }
    step(dt,view){
      if(!Number.isFinite(dt)||dt<=0||this.won)return;
      dt=Math.min(.05,dt);this.clock+=dt;
      if(this.pending&&mayFold(this.side,[this.p,{...this.enemy,r:w}],-1,1-this.side)){
        const q=shutters[this.side],seen=[q.z0,q.z1,(q.z0+q.z1)/2].some(z=>{
          const at={x:4.54,y:1.37,z};
          return onScreen(this.p,at,view)&&this.visible(this.p,at);
        });
        const watcherSeen=inside(this.enemy,this.side)&&onScreen(this.p,this.enemy,view)&&this.visible(this.p,this.enemy);
        if(!seen&&!watcherSeen){
          this.fold=this.side;this.pending=false;this.restoreAt=this.clock+17;
          this.suspended=inside(this.enemy,this.side);
          this.cue("The near shutter has gone quiet. The other passage is still open.");
        }
      }
      if(this.fold>=0&&this.clock>=this.restoreAt&&(!this.suspended||dist(this.p,this.enemy)>=returnClearance)){
        this.fold=-1;this.suspended=false;this.cue("The wood settles back into its frame.");
      }
      if(this.suspended)return;
      const p=this.p,e=this.enemy;
      this.frozen=A.observed(p,e,view,(a,b)=>this.visible(a,b));
      if(this.frozen){this.unseen=0;e.mode="frozen";return;}
      const track=inside(p,this.side)&&this.visible(e,p)&&this.clock>=(this.grace||0);
      this.unseen=track?this.unseen+dt:0;
      if(track&&dist(p,e)<contactRange){
        ++this.caught;Object.assign(p,spawn);Object.assign(e,eyeAt(this.side));this.grace=this.clock+1.5;
        this.cue("Back below the first sign. Nothing you carried was lost.");return;
      }
      const home=eyeAt(this.side),goal=track?p:home,d=dist(e,goal);
      e.mode=this.unseen>2?"pursuing":track?"creeping":"still";
      if(d>.035){
        const speed=track?.55+Math.min(1,Math.max(0,this.unseen-2))*1.30:.36,k=Math.min(d,dt*speed)/d;
        S.slide(e,(goal.x-e.x)*k,(goal.z-e.z)*k,(x,z)=>inside({x,z},this.side)&&available(x,z,this.fold,w));
      }
    }
  }
  return {Passage,bounds,fixtures,partitions,shutters,targets,spawn,staticSolids,folds,available,mayFold,detent,plan,opposite};
})(typeof module!=="undefined"&&module.exports?require("./spatial.js"):PreviewSpatial,
   typeof module!=="undefined"&&module.exports?require("./ash-return.js"):AshReturn);
if(typeof module!=="undefined"&&module.exports)module.exports=HandWard;
