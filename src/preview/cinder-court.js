/* A working light bench and the shutter it releases. All distances are world units. */
"use strict";
const CinderCourt=((S,A)=>{
  const {solid,actorRadius:r,watcherRadius:w}=S;
  const bounds=Object.freeze({left:.12,right:14.12,near:-3.78,far:3.78,ceiling:3.12});
  const {left,right,near,far,ceiling}=bounds;
  const wall=(x,z,X,Z)=>solid("wall",x,0,z,X,ceiling,Z);
  const track=-.78;
  const y=1.41;
  const partition=Object.freeze([
    wall(4.21,near,4.45,-2.71),wall(4.21,-1.32,4.45,1.31),wall(4.21,2.70,4.45,far),
    wall(9.60,near,9.84,-2.69),wall(9.60,-1.32,9.84,1.30),wall(9.60,2.69,9.84,far),
    wall(5.02,.80,6.87,1.36),wall(7.24,-2.93,8.87,-2.36),
    wall(11.23,-.60,12.11,.74),
    // The west side of the dispatch slot stays safe to retreat into.
    wall(13.18,near,13.40,-1.12),wall(13.18,.67,13.40,far),
  ]);
  const props=Object.freeze({
    stamp:solid("wood",3.07,0,-2.58,3.42,1.69,-1.94),
    stampFace:solid("metal",3.023,1.01,-2.55,3.08,1.61,-1.97),
    bench:solid("wood",5.67,0,-1.12,6.34,1.04,-.42),
    lantern:solid("metal",5.83,1.04,-.99,6.44,1.64,-.56),
    bafflePlinth:solid("metal",7.46,0,-1.31,7.69,.79,-.24),
    receiver:solid("metal",8.83,0,-1.80,9.39,.93,.25),
    record:solid("wood",13.76,0,-.92,14.03,1.15,.11),
    recordBack:solid("wood",13.73,1.10,-.84,13.84,1.54,-.30),
  });
  const permanent=Object.freeze([...partition,...Object.values(props)]);
  // A shop runner leads around the cabinet rather than across its footprint.
  const entranceRun=Object.freeze([[.68,-1.61],[2.41,-1.61],[3.61,-1.65],[4.54,-1.84]].map(Object.freeze));
  const grate=wall(13.18,-1.12,13.40,.67);
  const faces=Object.freeze([-1.59,track,.03]);
  const lamp=Object.freeze({x:6.47,y,z:track});
  const rayEnds=faces.map(z=>Object.freeze({x:8.849,y,z}));
  const maskX=7.5075;
  const gap=Object.freeze(faces.map(z=>track+(z-track)*(maskX-lamp.x)/(rayEnds[0].x-lamp.x)));
  // Zinc screen is built from two solid leaves with one physical slit.
  const masks=Object.freeze(gap.map(z=>Object.freeze([
    solid("metal",7.405,.77,-1.33,7.61,1.78,z-.085),
    solid("metal",7.405,.77,z+.085,7.61,1.78,-.23),
  ])));
  const volumes=(mask,open)=>[...permanent,...masks[mask],...(open?[]:[grate])];
  const targets=Object.freeze({
    home:{id:"back",x:.26,y:1.44,z:-.15,r:.47,label:"Return to the Far Face"},
    stamp:{id:"stamp",x:3.006,y:1.34,z:-2.245,r:.43,label:"Lift the blackened brass stencil"},
    lamp:{id:"lantern",x:5.79,y:1.40,z:-.78,r:.34,label:"Turn the lantern’s aim"},
    mask:{id:"mask",x:7.37,y:1.20,z:-.77,r:.34,label:"Slide the zinc screen"},
    receiver:{id:"transfer",x:8.66,y:1.10,z:-1.03,r:.43,label:"Press the stencil against the lit plate"},
    record:{id:"record",x:13.72,y:1.30,z:-.57,r:.39,label:"Take the last porter’s tracing"},
  });
  const spawn=Object.freeze({x:.94,y:1.54,z:-1.85,yaw:Math.PI/2,pitch:0});
  const guardStart=Object.freeze({x:10.97,y:1.24,z:2.26,mode:"still"});
  const ellipse=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const inLane=p=>p.x>9.88&&p.x<12.88&&p.z>1.06&&p.z<3.59;
  function edition(seed){
    const n=Math.abs(Math.trunc(Number(seed)))||0;
    const set=[[0,1,2],[1,0,2],[2,1,0],[2,0,1],[1,2,0],[0,2,1]][n%6];
    const glyph=Math.floor(n/6)%3;
    return {glyph,set,needle:set.indexOf(glyph)};
  }
  // The only clear ray is the one that crosses the real screen slit.
  function beam(aim,mask){
    const end=rayEnds[aim],hit=masks[mask].find(b=>S.rayHits(b,lamp,end));
    if(!hit)return {clear:true,end};
    const x=hit.x0,t=(x-lamp.x)/(end.x-lamp.x);
    return {clear:false,end:{x,y,z:track+(end.z-track)*t}};
  }
  function place(x,z,mask,open,rad=r){
    return [x,z].every(Number.isFinite)&&x>left+rad&&x<right-rad&&z>near+rad&&z<far-rad
      &&!volumes(mask,open).some(q=>S.overlaps(q,x,z,rad));
  }
  class Court{
    constructor({seed=0,cue,revisit=false}={}){
      this.p={...spawn};this.enemy={...guardStart};this.e=edition(seed);this.cue=cue||(()=>{});
      this.aim=1;this.mask=1;this.stamp=false;this.open=false;this.note=false;this.won=false;
      if(revisit){this.stamp=true;this.open=true;this.note=true;this.aim=this.e.needle;this.mask=this.e.needle;}
      this.clock=0;this.catchAt=0;this.caught=0;this.frozen=false;this.unseen=0;
      this.hidden=false;this.suspended=false;this.panel=false;this.parts=new Set();
      this.layout={rooms:new Set(["cinder"])};this._volumes=volumes(this.mask,this.open);
    }
    sync(){this._volumes=volumes(this.mask,this.open);}
    room(){return "cinder";}
    walkable(x,z){
      return [x,z].every(Number.isFinite)&&x>left+r&&x<right-r&&z>near+r&&z<far-r
        &&!this._volumes.some(q=>S.overlaps(q,x,z,r))&&Math.hypot(x-this.enemy.x,z-this.enemy.z)>=r+w;
    }
    visible(a,b){return !this._volumes.some(q=>S.rayHits(q,a,b));}
    get lit(){return beam(this.aim,this.mask);}
    targets(){
      if(this.won)return [];
      return [targets.home,...(!this.stamp?[targets.stamp]:[]),
        ...(!this.open?[targets.lamp,targets.mask,...(this.stamp?[targets.receiver]:[])]:[]),
        ...(this.open&&!this.note?[targets.record]:[])];
    }
    canAct(t){return ellipse(t,this.p)<1.28&&this.visible(this.p,t);}
    act(id){
      const t=this.targets().find(x=>x.id===id);
      if(!t||!this.canAct(t))return false;
      if(id==="back"){this.won=true;return true;}
      if(id==="stamp"){this.stamp=true;return true;}
      if(id==="lantern"){this.aim=(this.aim+1)%3;return true;}
      if(id==="mask"){
        const next=(this.mask+1)%3;
        // A screen may look narrow at its edge, but may not sweep through shoulders.
        if(masks[next].some(b=>[this.p,this.enemy].some((p,i)=>S.overlaps(b,p.x,p.z,i?w:r))))return false;
        this.mask=next;this.sync();return true;
      }
      if(id==="transfer"){
        if(!this.lit.clear||this.aim!==this.e.needle){this.cue("Only a complete impression lifts the far counterweight.");return false;}
        this.open=true;this.sync();this.cue("The counterweight drops at the end of the aisle.");return true;
      }
      if(id==="record"){
        this.note=true;this.cue("Nell’s name was there before the ink dried.");return true;
      }
      return false;
    }
    step(dt,view){
      if(!Number.isFinite(dt)||dt<=0||this.won)return;
      dt=Math.min(.05,dt);this.clock+=dt;
      const p=this.p,e=this.enemy,see=(a,b)=>this.visible(a,b);
      this.frozen=A.observed(p,e,view,see);
      if(this.frozen){this.unseen=0;e.mode="frozen";return;}
      const track=inLane(p)&&see(e,p)&&this.clock>=this.catchAt;
      this.unseen=track?this.unseen+dt:0;
      const goal=track?p:guardStart,d=ellipse(goal,e);
      if(track&&d<.46){
        this.caught++;this.catchAt=this.clock+1.5;Object.assign(p,spawn);Object.assign(e,guardStart);
        this.cue("Back at the stair. The stencil is still yours.");return;
      }
      e.mode=track?(this.unseen>2?"pursuing":"creeping"):"still";
      if(d>.032){
        const v=track?.48+Math.min(.95,Math.max(0,this.unseen-2)):.32,k=Math.min(d,dt*v)/d;
        S.slide(e,(goal.x-e.x)*k,(goal.z-e.z)*k,(x,z)=>
          inLane({x,z})&&place(x,z,this.mask,this.open,w)&&Math.hypot(x-p.x,z-p.z)>=w+r);
      }
    }
  }
  return {Court,bounds,props,partition,grate,masks,faces,lamp,rayEnds,targets,volumes,place,beam,edition,entranceRun};
})(typeof module!=="undefined"&&module.exports?require("./spatial.js"):PreviewSpatial,
   typeof module!=="undefined"&&module.exports?require("./ash-return.js"):AshReturn);
if(typeof module!=="undefined"&&module.exports)module.exports=CinderCourt;
