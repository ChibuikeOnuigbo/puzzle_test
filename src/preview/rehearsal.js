/* One standalone, replayable trap rehearsal. The live campaign never loads it. */
"use strict";

class VaultRehearsal {
  constructor({ onCue, initialPardon = 100 } = {}) {
    this.initialPardon = initialPardon;
    this.onCue = onCue || (() => {});
    this.phase = "inactive";
    this.doll = null;
    this.flashlight = true;
  }

  begin(player) {
    this.director = new HouseDirector({
      rooms: ["rehearsal", "cover", "copy"], start: "rehearsal", exit: "cover",
      edges: [{ id: "staff", from: "rehearsal", to: "cover" }, { id: "test", from: "rehearsal", to: "copy" }],
    });
    const change = this.director.tryShift({ deleteRooms: ["copy"], trigger: "chime" });
    if (!change.ok) throw new Error("Rehearsal could not form its Deleted Void.");
    this.meter = new PardonMeter({ value: this.initialPardon });
    const reveal = this.meter.beginTrap().revealed;
    this.trap = this.director.startTrap({ room: "rehearsal", safeDoor: "staff", voidDoor: "test",
      act: 1, pardon: this.meter.value, minimumSeconds: 28 });
    this.trap ||= (()=>{throw new Error("Rehearsal doors failed validation");})();
    this.phase = this.trap.status;
    this.doll = new EntityAI({ position: { x: -1.32, y: 1.41, z: 1.25 }, room: "rehearsal", speed: 0.92 });
    this.lastDoll = this.doll.snapshot();
    this.flashlight = true;
    this.cues = { staff: {shadow:false, knock:false}, test: {shadow:false, knock:false} };
    this.ages = 0;
    // One short cue-reading window, measured in active time. It belongs to
    // the Act I rehearsal, not later chases, and cannot be refreshed by taps.
    this.braceUntil = this.initialPardon <= 0 ? 5.75 : 6.5;
    this.closed = false;
    this.lastWarning = "";
    Object.assign(player,{ x: -1.32, z:-2.15, yaw:0, pitch:0 });
    this.onCue(reveal.voiceLine, "reveal");
  }

  accept() {
    if (this.phase!=="invitation") return false;
    this.trap = this.director.acceptTrap(this.trap);
    this.phase = this.trap.status;
    this.onCue("The entrance slams. The brace will not hold long. Check the door’s shadow and echo.", "slam");
    return true;
  }

  flashlightToggle() {
    if (!["escape","retreat"].includes(this.phase)) return false;
    this.flashlight=!this.flashlight;
    this.onCue(this.flashlight ? "Flashlight on. The doll stops only if it can see the light and you keep it in view." : "Flashlight off. The doll is no longer held by the beam.", "switch");
    return true;
  }

  inspect(door, sense) {
    if(this.phase!=="escape" || !Object.hasOwn(this.cues,door) || !["shadow","knock"].includes(sense)) return false;
    if (sense==="shadow" && !this.flashlight) {
      this.onCue("Turn the flashlight on to check the floor beneath the jamb.", "none");
      return false;
    }
    this.cues[door][sense]=true;
    const isVoid=this.director.voidTells(door).length>=2;
    if(sense==="shadow") this.onCue(isVoid ? "Light reaches the jamb. It casts no floor shadow." : "The jamb casts a long shadow across the tiles.", "none");
    else this.onCue(isVoid ? "Your knock makes a dull tap. No answering echo returns." : "Your knock returns from a solid passage.", isVoid ? "dry" : "echo");
    return true;
  }

  use(door, player) {
    if(this.phase==="retreat" && door==="staff" && player.z>PreviewSpatial.rehearsalVault.wallZ && !this.closed) {
      if(!PreviewSpatial.rehearsalVault.canCloseStaff(player)){
        this.onCue("Step clear of the door before pulling it shut.", "none");
        return false;
      }
      this.closed=true;
      this.onCue("Staff door shut. Move farther down the passage until cover hides you.", "slam");
      return true;
    }
    if(this.phase!=="escape" || !Object.hasOwn(this.cues,door)) return false;
    const clue=this.cues[door];
    this.trap=this.director.chooseTrapDoor(this.trap,door,{clueFiled:clue.shadow&&clue.knock});
    this.phase=this.trap.status;
    if(this.phase==="retry") {
      this.meter.record("wrongGuess",{id:"deleted-void"});
      this.onCue("The doorway was a Deleted Void. Restart the rehearsal and use both tells.", "dry");
    } else if(this.phase==="retreat") this.onCue("The staff passage opens. Go through, face the door to shut it, then move into cover.", "open");
    else this.onCue("Check this door for a shadow and a return echo before unlatching it.", "none");
    return true;
  }

  advance(dt, { player, forward, up, aspect, hasLineOfSight, entityCanStand }) {
    if(!["escape","retreat"].includes(this.phase)) return;
    this.ages+=dt;
    const prior=this.trap.remaining;
    this.trap=this.director.tickTrap(this.trap,dt);
    this.phase=this.trap.status;
    if(this.phase==="retry") {
      this.onCue("Time ran out. The rehearsal can be retried immediately.", "slam");
      return;
    }
    if (prior>15 && this.trap.remaining<=15) this.onCue("Fifteen seconds remain.", "dry");
    const eye={x:player.x,y:player.y,z:player.z};
    const camera={position:eye,forward,up,fovY:2*Math.atan(1/1.55),aspect,near:.08,far:24};
    const stable=this.ages<this.braceUntil;
    if(this.phase==="escape"&&this.ages>=this.braceUntil&&this.ages-dt<this.braceUntil&&!this.cues.staff.shadow&&!this.cues.test.shadow) {
      this.onCue("The brace gives. Keep the doll in the flashlight.", "dry");
    }
    const audioPosition={x:player.x,y:1.41,z:player.z};
    if(!stable && !this.closed && this.ages%1.4<dt) this.doll.hear({ position:audioPosition, room:"rehearsal", loudness:1, kind:"footsteps" });
    this.lastDoll=this.doll.update(stable ? 0 : dt,{camera,
      flashlight:{enabled:this.flashlight,range:7,halfAngle:.55},
      player:{room:"rehearsal",position:audioPosition},hasLineOfSight,
      nextPosition:(next,current)=>this.closed ? false :
        (entityCanStand(next.x,next.z)?next:
          entityCanStand(next.x,current.z)?{...next,z:current.z}:
            entityCanStand(current.x,next.z)?{...next,x:current.x}:false) });
    const doll=this.lastDoll.position;
    if(!stable&&!this.closed&&Math.hypot(player.x-doll.x,player.z-doll.z)<.52) {
      this.phase="retry";
      this.onCue("The doll caught you outside the beam. Restart without reloading.", "dry");
      return;
    }
    if(this.phase==="retreat"&&player.z>5.55&&this.closed) {
      this.trap=this.director.finishTrap(this.trap,{doorClosed:true,reachedCover:true});
      this.phase=this.trap.status;
      this.meter.record("survivedChase",{id:"vault-rehearsal"});
      this.onCue("Safe in cover. Rehearsal complete.", "open");
    }
  }
}
