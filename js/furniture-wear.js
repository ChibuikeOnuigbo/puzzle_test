/* A small, persistent house loop for noncritical room props. Time is the
   campaign’s active clock, not wall time. No inventory, keys or routes change. */
const FurnitureWear = (() => {
  const id="gchair", room="gallery", key="furniture-gallery-chair";
  const cadence=()=>MirrorReturn.cadence;
  const record=()=>State.flag(key);
  const damaged=data=>data?.pose==="cracked"||data?.pose==="fallen";
  const pose=()=>record()?.pose==="watched" ? "intact" : record()?.pose||"intact";
  const speech = {
    cracked: "The back rail just split. I haven’t even sat down.",
    fallen: "The seat drops. It is easier to hear the little brass tacks after the wood stops moving.",
    restored: "The chair is whole again. The brass tack is back in its hole.",
    crackedLook: "A seam in the rail is opening the wrong way, from the inside out.",
    fallenLook: "The cushion has slipped off the frame. One brass tack sits by itself on the floor.",
    restoredLook: "The wood grain crosses the old break without missing a line. There is no glue.",
  };

  const lineIdle = () => document.getElementById("dialogue").classList.contains("hidden");
  function say(state) {
    State.logEvent("house",state==="restored"?"The Back Landing chair returned whole.":`The Back Landing chair ${state==="fallen"?"collapsed":"cracked"}.`);
    Dialogue.say(speech[state]);
  }

  // Called before committing the new live room to the save. Camera recordings
  // do not come through this path; looking at a recording never runs the clock.
  function move(st,to) {
    const data=st.flags[key];
    if(!data||st.room===to)return;
    const now=st.playMs;
    if(st.room===room&&damaged(data)){
      data.awayUntil=now+cadence();
    }else if(to===room){
      if(damaged(data)&&data.awayUntil&&now>=data.awayUntil){
        st.flags[key]={pose:"restored",notice:"restored"};
        return;
      }
      delete data.awayUntil;
      if(data.pose==="watched"||data.pose==="cracked")data.at=now+cadence();
    }
  }

  function inspect() {
    if(State.get().room!==room) return false;
    const data=record();
    if(!data){
      State.logTime();
      State.setFlag(key,{pose:"watched",at:State.get().playMs+cadence()});
      return false; // retain the original first look and awareness effect
    }
    if(data.notice){
      const notice=data.notice;
      delete data.notice;
      State.save();
      say(notice);
      return true;
    }
    if(!speech[data.pose+"Look"])return false;
    Dialogue.say(Dialogue.pick("wear-"+id+"-"+data.pose,[speech[data.pose+"Look"],
      "The chair is not facing the way I left it.","The house has nowhere to sit, but it keeps trying."]));
    return true;
  }

  function tick() {
    const data=record();
    if(!data||Popups.count()||Rooms.transitioning()||document.hidden||CampaignWing.isOpen())return;
    State.logTime();
    const {room:here,playMs:now}=State.get();
    if(here!==room){
      if(damaged(data)&&data.awayUntil&&now>=data.awayUntil)State.setFlag(key,{pose:"restored",notice:"restored"});
      return;
    }
    if(!lineIdle())return;
    if(data.notice){
      const notice=data.notice;
      delete data.notice;
      State.save();
      say(notice);
      return;
    }
    if(!data.at||now<data.at)return;
    const next=data.pose==="watched"?"cracked":data.pose==="cracked"?"fallen":null;
    if(!next)return;
    State.setFlag(key,next==="cracked"?{pose:next,at:now+cadence()}:{pose:next});
    if(next==="fallen")RoomArt.trigger("chair-fall");
    Rooms.render();
    if(next==="cracked")AudioM.creakDoor();
    else {AudioM.woodCatch();AudioM.woodCatch(.14);}
    say(next);
  }

  return {move,inspect,tick,pose};
})();
