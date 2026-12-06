/* The Deleted Wing: one reversible 3D encounter. Canonical campaign state is never touched. */
"use strict";
const DeletedWingSpace=typeof module!=="undefined"&&module.exports?require("./spatial.js"):PreviewSpatial;

class DeletedWing {
  static cover = Object.freeze({ minX:-2.53,maxX:-1.23,minZ:-2.49,maxZ:-2.22 });
  // The approach is on the south side, not through or in front of the rail.
  static pocket = Object.freeze({x:-1.84,z:-3.25,y:1.03,r:1.32});
  static probe = Object.freeze({x:-1.86,z:-1.61});
  static mark = Object.freeze({x:-1.42,z:-2.92,y:.123});
  static screenBlocks(x,z) {
    const w=DeletedWing.cover, margin=.13;
    return x>w.minX-margin&&x<w.maxX+margin&&z>w.minZ-margin&&z<w.maxZ+margin;
  }

  constructor({cue, paint, campaign=false}) {
    this.cue=cue;
    this.paint=paint;
    this.campaign=campaign;
    this.passedStair=false;
    this.p={x:0,y:1.54,z:-3.15,yaw:0,pitch:0};
    this.enemy={x:6.5,z:.2,y:1.2,mode:"dormant"};
    this.clock=0;
    this.shifted=false;
    this.deleted="";
    this.restoreAt=0;
    this.suspended="";
    this.parts=new Set();
    this.hidden=false;
    this.screenSearch=null;
    this.tagLoose=false;
    this.searchTag=false;
    this.lure=null;
    this.seen=null;
    this.guessAt=0;
    this.caught=0;
    this.fitted=false;
    this.solution=false;
    this.calibrated=false;
    this.won=false;
    this.focus="";
    this.waypoint=0;
    this.layout=DeletedWing.topology("", "hub", this.parts);
  }

  static topology(deleted, playerRoom, parts) {
    const graph=new HouseDirector({
      rooms:["hub","west","east","exit"], start:"hub", exit:"exit",
      edges:[{id:"green",from:"hub",to:"west"},{id:"blue",from:"hub",to:"east"},{id:"exit",from:"hub",to:"exit"}],
      critical:[{id:"frame",room:"west"},{id:"print",room:"hub"}],
    });
    if(deleted && !graph.tryShift({deleteRooms:[deleted],trigger:"chime"},{playerRoom,collected:[...parts]}).ok)return null;
    return graph;
  }

  room(x,z) {
    if(z>4.12)return "exit";
    if(x < -3.15)return "west";
    if(x > 3.15)return "east";
    return "hub";
  }

  passageWalkable(x,z,enemy=false) {
    if(DeletedWing.screenBlocks(x,z))return false;
    if(enemy&&x< -1.1&&z< -2.54)return false;
    const radius=enemy?DeletedWingSpace.watcherRadius:DeletedWingSpace.actorRadius;
    return DeletedWingSpace.dreamPassage(x,z,radius,this.layout.rooms.has("west"),this.layout.rooms.has("east"),!enemy&&this.calibrated);
  }

  floorWalkable(x,z,enemy=false) {
    if(!this.passageWalkable(x,z,enemy))return false;
    const radius=enemy?DeletedWingSpace.watcherRadius:DeletedWingSpace.actorRadius;
    return !DeletedWingSpace.hubBoxes.some(b=>DeletedWingSpace.overlaps(b,x,z,radius))
      && (x>-5.60 || !this.layout.rooms.has("west") ||
          !DeletedWingSpace.westBoxes.some(b=>DeletedWingSpace.overlaps(b,x,z,radius)));
  }

  walkable(x,z,enemy=false) {
    if(!this.floorWalkable(x,z,enemy))return false;
    // A deleted figure has no collider. A visible, inactive one still does.
    if(this.suspended)return true;
    const actor=enemy?this.enemy:this.p,other=enemy?this.p:this.enemy;
    const gap=Math.hypot(x-other.x,z-other.z);
    return gap>=DeletedWingSpace.actorRadius+DeletedWingSpace.watcherRadius
      ||gap>Math.hypot(actor.x-other.x,actor.z-other.z)+1e-7;
  }

  clear(from,to,enemy=false) {
    const n=Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.19);
    for(let i=1;i<n;i++) {
      if(!this.floorWalkable(from.x+(to.x-from.x)*i/n,from.z+(to.z-from.z)*i/n,enemy))return false;
    }
    return true;
  }

  visible(from,to) {
    if(!DeletedWingSpace.dreamVisible(from,to,this.layout.rooms.has("west"),this.layout.rooms.has("east"),this.calibrated))return false;
    const n=Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.09);
    for(let i=1;i<n;i++){
      if(DeletedWing.screenBlocks(from.x+(to.x-from.x)*i/n,from.z+(to.z-from.z)*i/n))return false;
    }
    return !DeletedWingSpace.hubBoxes.some(b=>DeletedWingSpace.rayHits(b,from,to))
      && (!this.layout.rooms.has("west") || !DeletedWingSpace.westBoxes.some(b=>DeletedWingSpace.rayHits(b,from,to)));
  }

  get remaining(){return this.deleted?Math.max(0,this.restoreAt-this.clock):0;}
  get targetRoom(){return this.focus||"east";}

  shift(room) {
    if(!["east","west",""].includes(room)||room===this.deleted)return false;
    if(room && Math.abs(this.p.x)>2.58 && this.room(this.p.x,this.p.z)===room)return false;
    // Check the near side of the jamb too; its geometry is absent while the room is deleted.
    if(room && Math.abs(this.p.x)>2.58 && (this.p.x>0)===(room==="east"))return false;
    const next=DeletedWing.topology(room,this.room(this.p.x,this.p.z),this.parts);
    if(!next)return false;
    const former=this.deleted;
    this.layout=next;
    this.deleted=room;
    this.restoreAt=room?this.clock+24:0;
    if(this.suspended && this.suspended===former) {
      this.suspended="";
      this.enemy.mode="search";
      this.lure=null;
      this.seen=null;
      this.enemyGrace=this.clock+1.15;
      this.cue("The deleted room returns. So does the creature inside it.","slam");
    } else if(!room) this.cue("The missing room returns.","echo");
    if(room && this.room(this.enemy.x,this.enemy.z)===room) {
      this.suspended=room;
      this.screenSearch=null;
      this.enemy.mode="suspended";
      this.seen=null;
      this.calibrated ||= this.solution;
      this.cue("The creature is caught in the deleted room. Restore it and the creature will come back.","slam");
    }else if(room) this.cue((room==="east"?"The blue Archive":"The green Workshop")+" drops out of the House.","slam");
    return true;
  }

  resetAfterCapture() {
    this.caught++;
    this.hidden=false;
    this.screenSearch=null;
    this.lure=null;
    this.seen=null;
    this.focus="";
    this.enemyGrace=this.clock+2.2;
    if(this.deleted)this.shift("");
    this.panel=false;
    Object.assign(this.p,{x:0,y:1.54,z:-3.30,yaw:0,pitch:0});
    Object.assign(this.enemy,{x:6.25,z:.2,mode:"search"});
    this.cue("It caught you. Back at the entry; your clues and tool are still with you.","slam");
  }

  hide() {
    if(this.hidden) {
      this.hidden=false;
      this.p.y=1.54;
      this.cue(this.screenSearch && this.screenSearch.arrived!==null?"It is still beside the screen.":"You ease out of cover.","none");
      return true;
    }
    const cover=DeletedWing.pocket;
    if(this.room(this.p.x,this.p.z)!=="hub"||this.p.z>DeletedWing.cover.minZ-.15||Math.hypot(this.p.x-cover.x,this.p.z-cover.z)>cover.r) {
      this.cue("Reach the space behind the screen to hide.","none");return false;
    }
    if(!this.suspended&&this.enemy.mode!=="dormant"&&Math.hypot(this.enemy.x-this.p.x,this.enemy.z-this.p.z)<1.34&&this.clear(this.enemy,this.p,true)) {
      this.cue("It can see you entering cover. Break its sight first.","none");return false;
    }
    this.hidden=true;
    this.seen=null;
    Object.assign(this.p,{x:cover.x,z:cover.z,y:cover.y});
    // Only a live, unoccupied search follows the scrape by the rail. A bell
    // takes priority; a removed creature cannot search another room.
    if(!this.suspended&&!this.lure&&this.enemy.mode!=="dormant"&&!this.searchTag&&!this.tagLoose&&!this.screenSearch)
      this.screenSearch={arrived:null};
    this.cue("Hidden. Watch the gaps in the screen.","echo");
    return true;
  }

  act(id) {
    if(this.won) return;
    if(id==="hide")return this.hide();
    if(id==="sweep-tag") {
      if(!this.hidden||!this.tagLoose||this.searchTag)return false;
      this.searchTag=true;
      this.cue("A witness marked this hiding place from the inside.","reveal");
      return true;
    }
    if(this.hidden){this.cue("Leave the screened alcove before using a fixture.","none");return;}
    const inHub=this.room(this.p.x,this.p.z)==="hub";
    if(id==="restore") {
      if(!inHub||!this.deleted||Math.hypot(this.p.x-1.86,this.p.z+2.57)>1.75)return this.cue("Stand at the return winch in the hub while a room is gone.","none");
      this.shift("");return;
    }
    if(id==="east"||id==="west") {
      if(!inHub||!this.solution)return this.cue("Fit the picture and claim the exchange tool first.","none");
      this.focus=id;
      if(this.deleted===id)return this.cue("That wing is already missing. Restore it or choose the other wing.","none");
      if(!this.shift(id))this.cue("The House protects that room or its threshold while you are there.","none");
      return;
    }
    if(id.startsWith("ring-")) {
      const room=id.slice(5);
      if(!inHub||!this.solution||!this.layout.rooms.has(room)||this.suspended)return this.cue("Ring a present wing while the creature is free, with the exchange tool assembled.","none");
      this.screenSearch=null;
      this.lure={room,until:this.clock+11};
      this.seen=null;
      this.enemy.mode="checking bell";
      this.focus=room;
      this.cue("A bell answers deep in the "+(room==="east"?"Archive":"Workshop")+". The creature goes to check it.","echo");
      return;
    }
    if(id==="folio") {
      if(!this.campaign||!this.calibrated||this.p.z<=4.22)return;
      this.won=true;
      this.cue("You recover Mara’s pressure foil and follow the stair into the Study.","reveal");
      return;
    }
    if(id==="exit") {
      if(!this.calibrated)return this.cue("Catch the creature in a deleted room to release the exit latch.","none");
      this.cue("Walk through the open arch to the safe stair.","reveal");
      return;
    }
    if(id==="frame"||id==="print") {
      if(this.parts.has(id))return;
      this.parts.add(id);this.cue(id==="frame"?"You take the notched brass frame.":"You take the torn picture slide.","echo");
      return;
    }
    if(id==="picture") {
      if(this.solution)return this.cue("The exchange tool is ready. Ring a wing, wait for the creature to enter, then delete that wing.","none");
      if(this.parts.size<2)return this.cue("The viewer needs the picture at the entry and the brass frame in the Workshop.","none");
      this.panel=true;
      this.paint();
    }
  }

  fit(turned) {
    if(!this.panel||this.won||this.parts.size!==2||this.solution)return false;
    if(turned!==3)return false;
    this.solution=true;
    this.panel=false;
    this.cue("The keeper’s picture fits. The Room Exchange tool is yours. Lure the creature into a present room and delete it.","reveal");
    return true;
  }

  step(dt) {
    if(!dt||this.won)return;
    this.clock+=dt;
    if(!this.hidden)DeletedWingSpace.stair.settle(this.p,dt,this.calibrated);
    if(this.calibrated&&this.p.z>4.55&&!this.passedStair) {
      this.passedStair=true;this.panel=false;
      if(this.campaign) this.cue("The stair is safe. Take the pressure foil from the wall before leaving.","reveal");
      else {
        this.won=true;
        this.cue("You reached the safe stair. The House is waiting for a different visitor.","reveal");
        return;
      }
    }
    if(!this.shifted&&this.clock>=4&&this.room(this.p.x,this.p.z)!=="east"&&this.p.x<2.58) {
      if(this.shift("east")) this.shifted=true;
    } else if(this.shifted&&this.deleted&&this.remaining===0) this.shift("");
    if(!this.shifted&&this.clock>10&&!this.deleted) {
      // If the player stayed in the east, never remove it under them. West can
      // shift only after its critical frame is carried, so the first chime waits.
      this.enemy.mode=this.enemy.mode==="dormant"?"search":this.enemy.mode;
    }
    if(this.suspended||!this.shifted&&this.enemy.mode==="dormant")return;
    if(this.enemy.mode==="dormant")this.enemy.mode="search";
    const e=this.enemy,p=this.p;
    const near=Math.hypot(e.x-p.x,e.z-p.z), canSee=!this.hidden&&this.clock>=(this.enemyGrace||0)&&this.clear(e,p,true);
    if(near<.48&&canSee){this.resetAfterCapture();return;}
    let goal;
    const search=this.screenSearch;
    if(search&&search.arrived!==null&&this.clock-search.arrived>=1.5) {
      this.screenSearch=null;
      this.waypoint=0;
      if(this.hidden && !this.searchTag) {
        this.tagLoose=true;
        this.cue("The steps recede. Something brass slid under the rail.","echo");
      }
    }
    if(this.lure&&this.clock<this.lure.until&&this.layout.rooms.has(this.lure.room)){
      e.mode="checking bell";
      goal={x:this.lure.room==="east"?6.65:-6.65,z:1.45};
    } else if(this.screenSearch&&!(canSee&&near<4.5)) {
      e.mode="checking screen";
      goal=DeletedWing.probe;
      if(search.arrived===null&&Math.hypot(goal.x-e.x,goal.z-e.z)<.17) {
        search.arrived=this.clock;
        this.cue("It has stopped on the other side of the screen.","echo");
      }
    } else {
      if(canSee&&near<4.5)this.screenSearch=null;
      this.lure=null;
      if(canSee&&near<4.5){this.seen={x:p.x,z:p.z,until:this.clock+4};e.mode="pursuing";}
      if(this.seen&&this.seen.until>=this.clock){
        goal=this.seen;
        if(e.mode!=="pursuing"||!canSee)e.mode="search";
        if(Math.hypot(goal.x-e.x,goal.z-e.z)<.34)this.seen=null;
      } else {
        this.seen=null;
        e.mode="search";
        const route=[{x:0,z:1.9},{x:-2.15,z:0},{x:-6.65,z:.25,wing:"west"},
          {x:0,z:-.35},{x:6.55,z:.25,wing:"east"},{x:1.8,z:-2.45},{x:0,z:.65}];
        while(route[this.waypoint].wing&&!this.layout.rooms.has(route[this.waypoint].wing))this.waypoint=(this.waypoint+1)%route.length;
        goal=route[this.waypoint];
        if(Math.hypot(e.x-goal.x,e.z-goal.z)<.23)this.waypoint=(this.waypoint+1)%route.length;
      }
    }
    const from=this.room(e.x,e.z),to=this.room(goal.x,goal.z);
    if(!this.clear(e,goal,true)) {
      const side=(e.x<0?-1:1);
      if(Math.abs(e.x)>=3.12)goal={x:side*2.6,z:0};
      else if(to==="west"||to==="east") {
        const sign=to==="west"?-1:1;
        goal={x:Math.abs(e.z)>.45?sign*2.52:sign*3.62,z:0};
      } else if(from==="hub")goal={x:Math.sign(goal.x)*.65,z:goal.z};
    }
    const dx=goal.x-e.x,dz=goal.z-e.z,distance=Math.hypot(dx,dz);
    if(distance<.035)return;
    const speed=e.mode==="pursuing"?1.62:1.43;
    const nextX=e.x+dx/distance*Math.min(distance,dt*speed),nextZ=e.z+dz/distance*Math.min(distance,dt*speed);
    DeletedWingSpace.slide(e,nextX-e.x,nextZ-e.z,(x,z)=>this.walkable(x,z,true));
  }

  targets() {
    const points=[
      {id:"print",x:.05,z:-1.763,y:1.25,r:.34, label:"Take picture slide",enabled:!this.parts.has("print")},
      {id:"frame",x:-6.4,z:-1.351,y:1.38,r:.57,label:"Take brass frame",enabled:this.layout.rooms.has("west")&&!this.parts.has("frame")},
      {id:"picture",x:.03,z:2.015,y:1.34,r:.52,label:"Fit the picture"},
      {id:"hide",x:-1.85,z:-3.19,y:1.32,r:.52,label:"Hide in screen alcove",enabled:!this.hidden},
      {id:"sweep-tag",...DeletedWing.mark,r:.23,label:"Take the witness’s brass tag",enabled:this.hidden&&this.tagLoose&&!this.searchTag},
      {id:"restore",x:1.86,z:-2.394,y:1.28,r:.44,label:"Return winch"},
      {id:"ring-west",x:-2.53,z:1.24,y:1.39,r:.36,label:"Ring Workshop bell",enabled:this.solution},
      {id:"ring-east",x:2.53,z:1.24,y:1.39,r:.36,label:"Ring Archive bell",enabled:this.solution},
      {id:"exit",x:0,z:3.83,y:1.39,r:.69,label:"Safe stair",enabled:this.calibrated&&this.p.z<4},
      {id:"folio",...DeletedWingSpace.stair.target,label:"Take Mara’s pressure foil",enabled:this.campaign&&this.calibrated&&this.p.z>4.22},
    ];
    return points.filter(p=>p.enabled!==false);
  }
}
if(typeof module!=="undefined"&&module.exports)module.exports=DeletedWing;
