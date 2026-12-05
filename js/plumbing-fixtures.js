/* Hand-drawn SVG plumbing. Room-space roots keep the existing hit targets intact. */
"use strict";
const PlumbingFixtures = (() => {
  const detail = () => Settings.get("quality") || "high";
  const animate = () => !Settings.get("reducedMotion");
  const tapMotion = { opener: 0, pitchFrom:0, pitchTo:0, flushUntil: 0, timer: null, owner: null };
  const clock = () => performance.now();
  const seatOpen = () => !!State.flag("bathToiletOpen");
  const flushingNow = () => tapMotion.owner === State.get() && clock() < tapMotion.flushUntil;
  function kitchenSink({ running, tapOn }) {
    const quality=detail(), high=quality==="high", depth=quality!=="low", moving=animate()&&!systemReducesMotion();
    return `<g data-plumbing="kitchen-sink" data-quality="${quality}" data-water="${running?"flowing":"off"}">
      ${depth ? `<defs>
        <linearGradient id="kfixture-steel" x2=".20" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aaa99a"/><stop offset=".30" stop-color="#7b817e"/><stop offset=".64" stop-color="#515a59"/><stop offset="1" stop-color="#6f7975"/></linearGradient>
        <linearGradient id="kfixture-basin" x2="0" y2="1"><stop stop-color="#242d2e"/><stop offset=".65" stop-color="#364343"/><stop offset="1" stop-color="#656d68"/></linearGradient>
        <linearGradient id="kfixture-enamel" x2=".9" y2="1"><stop stop-color="#676a5c"/><stop offset=".5" stop-color="#4d5047"/><stop offset="1" stop-color="#30332b"/></linearGradient>
      </defs>` : ""}
      <ellipse cx="644" cy="557" rx="106" ry="11" fill="#15140e" opacity=".52"/>
      <path d="M550 451h181l-6 91-8 10H553l-8-11Z" fill="${depth?"url(#kfixture-enamel)":"#484337"}" stroke="#282722" stroke-width="2"/>
      <path d="M550 447h181l-3 14H547Z" fill="#74756b" stroke="#373a34" stroke-width="2"/>
      <path d="M556 466h77v70h-77Zm84 0h77v70h-77Z" fill="#252823" stroke="#665d49" stroke-width="2"/>
      <path d="M560 470h69v62h-69Zm84 0h69v62h-69Z" fill="#55574d" stroke="#393b32" stroke-width="2"/>
      <path d="M620 483v16m31-16v16" stroke="#9e8754" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M553 542h173l-7 10H555Z" fill="#292820"/>
      <path d="M570 427h136l23 15-2 9H550l7-12Z" fill="${depth?"url(#kfixture-steel)":"#737975"}" stroke="#434c48" stroke-width="2"/>
      <path d="M582 433q20-1 49-1h64l17 10-7 6H566l3-6Z" fill="#313936" stroke="#a0a193" stroke-width="1.2"/>
      <path d="M585 435h107l11 7-10 6H575l5-6Z" fill="${depth?"url(#kfixture-basin)":"#3d4845"}"/>
      <ellipse cx="653" cy="446" rx="8" ry="2.1" fill="#182121" stroke="#6b7670" stroke-width=".8"/>
      <path d="M651 446h4m-2-1v2" stroke="#777f71" stroke-width=".6"/>
      ${WetFixtureArt.sinkPool(running)}
      <path d="M558 445q29 3 51 3m58 0q25 0 48-2" stroke="#a3a89c" stroke-width="1.3" opacity=".52" fill="none"/>
      <path d="M601 434v-6c0-18 10-29 24-29 12 0 20 7 20 19v5" fill="none" stroke="#38403e" stroke-width="9" stroke-linecap="round"/>
      <path d="M601 433v-5c0-18 10-29 24-29 12 0 20 7 20 19v5" fill="none" stroke="#858c83" stroke-width="5" stroke-linecap="round"/>
      ${depth ? `<path d="M599 426c0-20 12-29 26-29 9 0 14 5 17 10" fill="none" stroke="#c1c2ac" stroke-width="1.4" stroke-linecap="round" opacity=".72"/>
      <ellipse cx="601" cy="433" rx="9" ry="3" fill="#545d55" stroke="#a0a28d" stroke-width="1"/>` : ""}
      <rect x="641" y="420" width="8" height="5" rx="1.5" fill="#444e48" stroke="#a1a390" stroke-width=".7"/>
      <path d="M586 427v-6h15v6" fill="#555e54" stroke="#879086" stroke-width="1"/>
      <rect x="585" y="416" width="16" height="8" rx="3" fill="${tapOn ? "#c9a35f" : "#8f9691"}" ${tapOn?'transform="rotate(-28 593 420)"':""}/>
      ${high ? `<g opacity=".3" stroke="#d1c2a0" fill="none" stroke-width=".75"><path d="m563 472 9 3m101 24 8-2m32 22 4 3m-52-84 13-.9m12 1 10 .9M577 441l14-.9m-8 4 11-.7m-35 5 29 1m83 0 45-2"/><path d="M594 400c10-13 29-12 41-7" opacity=".5"/></g>` : ""}
      ${running?`<g data-plumbing-stream>
        <path d="M643.5 425h4l1.5 19-1.2 3-5-.2.9-4Z" fill="#9ecade" fill-opacity=".6">
          ${moving?`<animate attributeName="opacity" values=".95;.73;.98;.89;.95" dur=".47s" repeatCount="indefinite"/>`:""}
        </path>
        <path d="M645.5 425 q.75 10 -.2 20" stroke="#e0f2f2" stroke-width="1.45" stroke-dasharray="2 3" fill="none">
          ${moving?`<animate attributeName="stroke-dashoffset" from="0" to="-10" dur=".26s" repeatCount="indefinite"/>`:""}
        </path>
        <ellipse cx="645.5" cy="447" rx="8" ry="1.6" fill="none" stroke="#b1d3d6" stroke-width=".9" opacity=".65">
          ${moving&&depth?`<animate attributeName="rx" values="3;10;12" dur=".48s" repeatCount="indefinite"/>`:""}
        </ellipse>
        ${high?`<path d="m641 446-2-1m10 1 3-2m-9 1-.8-1.6" stroke="#d4e4df" opacity=".68"/>`:""}
      </g>`:""}
    </g>`;
  }

  // Transform the assembly about its floor anchor, not its center. Every
  // water/lever/lid coordinate stays in the same local fixture projection.
  const toiletPose=Object.freeze({x:961,floor:641,foot:131,width:1.2,height:1.52});
  const toiletY=toiletPose.floor-toiletPose.foot*toiletPose.height;
  function toiletSpots(hs){
    const spot=(id,x,y,w,h,label)=>hs(id,
      Math.round(toiletPose.x+x*toiletPose.width), Math.round(toiletY+y*toiletPose.height),
      Math.round(w*toiletPose.width),Math.round(h*toiletPose.height),label,"v_"+id);
    return spot("bflush",tankLever.x-11,tankLever.y-12,27,25,"Flush the toilet")+
      spot("btoilet",23,53,97,56,seatOpen()?"Close the toilet lid":"Lift the toilet lid");
  }

  const tankLever={x:22,y:28};
  const FLUSH_MS = 1930;
  const LEVER_MS = 265;
  const systemReducesMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ceramic = (depth, id, fallback) => depth ? `url(#bfixture-${id})` : fallback;
  const waterKeys = [0, .16, .49, .64, .84, 1];
  const bowlWater = {
    cx: [74, 73, 72, 71, 73, 74],
    cy: [75, 73.6, 76.1, 78, 76.6, 75],
    rx: [24, 30, 21, 7, 15, 24],
    ry: [5.1, 6.4, 4.6, 2.0, 4.3, 5.1]
  };
  // Resume from the elapsed flush time when a room re-render replaces the SVG.
  // Interpolate the first keyframe rather than replaying the flush from its start.
  function waterTrack(attribute, samples, progress) {
    const i=waterKeys.findIndex(key=>key>progress);
    if (i<1) return { initial: samples.at(-1), animation: "" };
    const t=(progress-waterKeys[i-1])/(waterKeys[i]-waterKeys[i-1]);
    const start=samples[i-1]+t*(samples[i]-samples[i-1]);
    const remaining=1-progress;
    const keys=[0, ...waterKeys.slice(i).map(key=>(key-progress)/remaining)];
    const values=[start, ...samples.slice(i)];
    return {initial:start,animation:`<animate attributeName="${attribute}" values="${values.join(";")}" keyTimes="${keys.join(";")}" dur="${remaining*FLUSH_MS}ms" fill="freeze"/>`};
  }

  function toiletWater({moving, flushing, depth, high, progress}) {
    const tracks=Object.entries(bowlWater).map(([key,values])=>[key,
      flushing&&moving?waterTrack(key,values,progress):{initial: values[flushing?1:0], animation:""}
    ]);
    // The back rim feeds water into the bowl first. After draining, a small
    // rear trickle restores the waterline; there is never spray outside the bowl.
    const surge=waterTrack("opacity",[.2,.95,.4,0,0,0],progress);
    const refill=waterTrack("opacity",[0,0,0,0,.72,0],progress);
    return `<g clip-path="url(#bfixture-water-clip)" data-bowl-interior>
      <ellipse data-bowl-water ${tracks.map(([key,track])=>`${key}="${track.initial}"`).join(" ")}
        fill="${ceramic(depth,"water","#617578")}" stroke="#889b91" stroke-width=".55">${tracks.map(([,track])=>track.animation).join("")}</ellipse>
      ${!flushing?'<path d="M57 75q11-2 22-1m4 0 5 1" fill="none" stroke="#c1c6ad" stroke-width=".85" opacity=".47"/>':`
        <g data-flush-water>
          ${!moving?'<path d="M47 73q11-5 30-4m9 1q18 3 13 5-8 4-26 4m-2-1q-9 0-12-2" stroke="#d4dec9" stroke-width="1.2" opacity=".7" fill="none"/>':`
            <g opacity="${surge.initial}" data-flush-surge>
              ${surge.animation}
              <path d="M41 68c3 7 8 11 19 13m31 0q16-5 17-11m-60-4q3 4 8 5m41-5-4 5" stroke="#bacfc1" stroke-width="1.25" stroke-linecap="round" fill="none" opacity=".67"/>
              <path d="M47 73C63 68 99 67 102 72s-26 11-44 7c-10-2 2-7 18-7 9 0 12 3 4 5-4 1-10 1-11 0"
                fill="none" stroke="#d4e1cf" stroke-width="1.4" stroke-dasharray="11 6">
                <animate attributeName="stroke-dashoffset" from="${-115*progress}" to="-115" dur="${(1-progress)*FLUSH_MS}ms" fill="freeze"/>
              </path>
              ${high?'<path d="M51 71l3 .4m5 8 3 .2m17-5 3 .1m12 3 5-1m-26-6 4-.2" stroke="#d9e2d6" stroke-width=".9" stroke-linecap="round" opacity=".81"/>':""}
            </g>
            <g opacity="${refill.initial}" data-flush-refill>
              ${refill.animation}
              <path d="M77 66q-3 4-3 10m-8 1q6 3 16 0" fill="none" stroke="#bdcdbf" stroke-width="1" stroke-linecap="round"/>
            </g>`}
        </g>`}
    </g>`;
  }

  function toilet() {
    const open=seatOpen(), quality=detail(), high=quality==="high", depth=quality!=="low";
    const moving=animate()&&!systemReducesMotion();
    const flushing=flushingNow();
    const elapsed=flushing ? FLUSH_MS-(tapMotion.flushUntil-clock()) : 0;
    const progress=Math.min(1,Math.max(0,elapsed/FLUSH_MS));
    const down=flushing&&elapsed<LEVER_MS;
    const hinge=ToiletHinge;
    const lidElapsed=tapMotion.seatOwner===State.get()?clock()-tapMotion.opener:hinge.MS;
    const lidTo=open?hinge.OPEN:0;
    const track=moving?hinge.track(tapMotion.pitchFrom,lidTo,lidElapsed):null;
    const lidScale=track?.initial??hinge.vertical(lidTo);
    const lidAnim=track?.remaining?`<animateTransform attributeName="transform" type="scale" values="${track.values.map(v=>"1 "+v).join(";")}" keyTimes="${track.keys.join(";")}" dur="${track.remaining}ms" fill="freeze"/>`:"";
    const handleAngle=down ? (moving ? -24*(1-elapsed/LEVER_MS) : -24) : 0;
    const handleReturn=down&&moving ? `<animateTransform attributeName="transform" type="rotate" from="${handleAngle} ${tankLever.x} ${tankLever.y}" to="0 ${tankLever.x} ${tankLever.y}" dur="${LEVER_MS-elapsed}ms" fill="freeze"/>` : "";
    return `<g id="v_btoilet" transform="translate(${toiletPose.x} ${toiletY}) scale(${toiletPose.width} ${toiletPose.height})" data-quality="${quality}" data-prop-state="${open?"open":"closed"}" data-flush-state="${flushing?"flushing":"idle"}">
      <defs>
        <clipPath id="bfixture-water-clip"><ellipse cx="72" cy="72.5" rx="36.4" ry="11.6"/></clipPath>
        ${depth?`<linearGradient id="bfixture-porcelain" x1="0%" y1="26%" x2="95%" y2="75%"><stop stop-color="#6f7771"/><stop offset=".24" stop-color="#b3b5a5"/><stop offset=".41" stop-color="#92998d"/><stop offset=".68" stop-color="#717e76"/><stop offset="1" stop-color="#3b4b48"/></linearGradient>
        <linearGradient id="bfixture-lip" x1="32%" y1="0%" x2="66%" y2="100%"><stop stop-color="#c3c4af"/><stop offset=".38" stop-color="#adb5a4"/><stop offset=".73" stop-color="#8c9a8b"/><stop offset="1" stop-color="#65776c"/></linearGradient>
        <linearGradient id="bfixture-inner" x2=".12" y2="1"><stop stop-color="#303f39"/><stop offset=".57" stop-color="#657e71"/><stop offset="1" stop-color="#3f5652"/></linearGradient>
        <linearGradient id="bfixture-water" x2="0" y2="1"><stop stop-color="#597c7d"/><stop offset=".44" stop-color="#85a5a1"/><stop offset="1" stop-color="#416265"/></linearGradient>
        <linearGradient id="bfixture-pipe" x1="0%" x2="100%" y2="0%"><stop stop-color="#3b382e"/><stop offset=".32" stop-color="#92846c"/><stop offset=".58" stop-color="#625743"/><stop offset="1" stop-color="#302e27"/></linearGradient>`:""}
        ${high?`<radialGradient id="bfixture-ground"><stop stop-color="#080d0e" stop-opacity=".8"/><stop offset=".7" stop-color="#0c1312" stop-opacity=".44"/><stop offset="1" stop-color="#101819" stop-opacity="0"/></radialGradient>
        <clipPath id="bfixture-tank-clip"><path d="M9 13h57l-2 38q0 8-9 11H17Q9 60 9 53Z"/></clipPath>`:""}
      </defs>
      <ellipse cx="68" cy="130" rx="56" ry="8" fill="${high?"url(#bfixture-ground)":"#131918"}" opacity="${high?1:.53}"/>
      <ellipse cx="72" cy="130" rx="35" ry="4.5" fill="#0b1110" opacity=".73"/>
      <g data-toilet-pipe="">
        <ellipse cx="12" cy="98" rx="5.5" ry="8" fill="#3d3b31" stroke="#5c5a48" stroke-width="1.1"/>
        <path d="M12 100h12q7 0 7-7V51" fill="none" stroke="#252923" stroke-width="6.7" stroke-linecap="round"/>
        <path d="M12 99h12q6 0 6-6V51" fill="none" stroke="${ceramic(depth,"pipe","#6c6047")}" stroke-width="4.5" stroke-linecap="round" ${depth?'data-toilet-inlet=""':""}/>
        <path d="M19 95v7m7-45h8m-8 5h8" stroke="#a09270" stroke-width="1.6"/>
        ${depth?'<path d="M14 98h10q4 0 4-5V60" fill="none" stroke="#9f9272" stroke-width=".65" opacity=".74"/>':""}
      </g>
      <path d="M14 13h59l-1 40q-1 5-6 8l-11 4-2-46Z" fill="#4e5d56" stroke="#313d36" stroke-width="1.5"/>
      <path d="M9 13h57l-2 38q0 8-9 11H17Q9 60 9 53Z" fill="${ceramic(depth,"porcelain","#89948a")}" stroke="#39453c" stroke-width="1.45"/>
      ${high?`<g clip-path="url(#bfixture-tank-clip)" fill="none" stroke-linecap="round">
        <path d="M11 50q10 7 25 7h28M16 19l1 24m3-31V32" stroke="#d1c8a7" stroke-width="1.1" opacity=".42"/>
        <path d="M19 54q9 4 32 4m6-7q-4 3-2 6M49 17l-2 10m-6-7-1 7" stroke="#847a5f" stroke-width="1.1" opacity=".72"/>
      </g>`:""}
      <path d="M6 10l8-6 50-1 11 5 2 6-6 4H8l-3-6Z" fill="${ceramic(depth,"lip","#a2aa98")}" stroke="#59685c" stroke-width="1.1"/>
      <path d="M8 14q34 2 66-1m-62-3 47-1" fill="none" stroke="#d1cbb4" stroke-width=".95" opacity=".52"/>
      <circle data-flush-mount cx="${tankLever.x}" cy="${tankLever.y}" r="5.2" fill="#535244" stroke="#a09570" stroke-width="1.1"/>
      <g id="v_bflush" data-lever="${down?"down":"up"}" transform="rotate(${handleAngle} ${tankLever.x} ${tankLever.y})">${handleReturn}
        <g transform="translate(${tankLever.x} ${tankLever.y})">
          <path d="M2-2-4-3q-3-.2-3 2.5T-4 2h6q1.6-.2 1.6-2Z" fill="#a4976d" stroke="#4b4736" stroke-width=".8"/>
          ${depth?'<path d="M-5-1.9-.5-1.4" stroke="#e4cf91" stroke-width=".7" stroke-linecap="round"/>':""}
        </g>
      </g>
      <path data-toilet-plinth="" d="M47 83h49l-5 23q-2 6 3 12l10 8q3 4-2 5H43q-6-1-4-5l11-8q5-6 4-12Z" fill="${ceramic(depth,"porcelain","#788477")}" stroke="#394741" stroke-width="1.5"/>
      <path data-toilet-base="" d="M40 125q16 4 32 4 15 0 31-4l1 2q1 3-3 4H43q-5-1-4-4Z" fill="#566259" stroke="#354039" stroke-width="1"/>
      ${depth?'<path data-toilet-trapway d="M56 96q15 5 17 15 2 7-7 11h12q10-4 8-13-3-9-9-13Z" fill="#475b53" opacity=".58"/><path d="M57 100q13 5 13 14-1 6-8 8m-16 3q25 3 47 0" fill="none" stroke="#adb29d" stroke-width="1.15" opacity=".72"/>':""}
      <path d="M28 74q3 21 25 29 15 4 34-1 23-7 29-26l-2-5Z" fill="${ceramic(depth,"porcelain","#939c8b")}" stroke="#3b4b43" stroke-width="1.6"/>
      <path d="M29 76q16 13 43 13 28 0 43-14" fill="none" stroke="#637365" stroke-width="1.5" opacity=".78"/>
      <ellipse data-toilet-rim cx="72" cy="72" rx="45" ry="16" fill="${ceramic(depth,"lip","#a5a996")}" stroke="#5e6d60" stroke-width="1.15"/>
      <path data-toilet-seat-ring="" d="M27 72a45 16 0 1 0 90 0 45 16 0 1 0-90 0Zm9 0a36 11.5 0 1 1 72 0 36 11.5 0 1 1-72 0Z" fill-rule="evenodd" fill="${ceramic(depth,"lip","#a6ad9b")}" stroke="#6c7869" stroke-width=".55"/>
      <ellipse cx="72" cy="72.5" rx="36.7" ry="11.7" fill="${ceramic(depth,"inner","#4d625b")}"/>
      ${open?toiletWater({moving,flushing,depth,high,progress}):""}
      <path d="M37 78q16 8 35 8 22 0 37-10" fill="none" stroke="#a0a88f" stroke-width=".95" opacity=".58"/>
      <path d="M48 56h9v8h-9zm25 0h9v8h-9z" fill="#606a5f" stroke="#435146" stroke-width=".85"/>
      <g transform="translate(29 58)" data-lid-hinge="">
        <g transform="scale(1 ${lidScale})" data-toilet-lid>${lidAnim}
          <path data-seat-slab="" d="M9 6q12-6 26-6h12q19-1 34 7 11 5 7 12-6 11-42 12-36 0-44-12-4-7 7-13Z" fill="${ceramic(depth,"porcelain","#778576")}" stroke="#46594e" stroke-width="1.15"/>
          <path d="M9 5q12-5 26-5h12q19-1 34 6 10 5 6 11-6 10-41 11-34 0-42-11Q0 11 9 5Z" fill="${ceramic(depth,"lip","#a1aa97")}" stroke="#687969" stroke-width="1.12"/>
          ${depth?'<path d="M13 8q21-7 47-3m-36 16q17 3 34 1m13-1 9-4" fill="none" stroke="#d6d1b6" stroke-width=".85" opacity=".63"/>':""}
          ${high?'<path data-porcelain-crazing d="m19 11 3 1.5-1.5 2.6 4 .4m46-4 3 2-.6 1.6 3 .9m-27 5 5-.7" fill="none" stroke="#777b64" stroke-width=".7" opacity=".51"/>':""}
        </g>
      </g>
      <path data-lid-hinge-pins="" d="M48 56.5h9v3h-9zm25 0h9v3h-9z" fill="#8a8b7a" stroke="#4c5245" stroke-width=".7"/>
      ${high?`<g data-toilet-weathering fill="none" stroke-linecap="round">
        <path d="M37 82q12 8 32 10m23-2 11-5m-52 40 14 1" stroke="#ddd2b5" stroke-width=".75" opacity=".62"/>
        <path d="M45 90q6 4 18 6m-24-7 3 3m44 30 5 1m13-43 3-1.1" stroke="#887451" stroke-width="1.15" opacity=".65"/>
        <path data-ceramic-seam d="M42 130q18 1 28 1h30" stroke="#525747" stroke-width=".75"/>
        <path d="M50 126v-2m-2 1h4m42-1h3" stroke="#a5926d" stroke-width="1.05"/>
      </g>`:""}
    </g>`;
  }

  function toggleSeat() {
    const before=seatOpen(),open=!before,now=clock(),hinge=ToiletHinge;
    const active=tapMotion.seatOwner===State.get()&&animate()&&!systemReducesMotion();
    tapMotion.pitchFrom=active?hinge.pitch(tapMotion.pitchFrom,tapMotion.pitchTo,(now-tapMotion.opener)/hinge.MS):before?hinge.OPEN:0;
    tapMotion.pitchTo=open?hinge.OPEN:0;
    tapMotion.opener=now;
    tapMotion.seatOwner=State.get();
    State.setFlag("bathToiletOpen",open);
    AudioM.woodCatch();
    Rooms.render();
  }
  function flush() {
    if (flushingNow()) return;
    tapMotion.owner=State.get();
    tapMotion.flushUntil=clock()+FLUSH_MS;
    clearTimeout(tapMotion.timer);
    AudioM.toiletFlush();
    Rooms.render();
    tapMotion.timer=setTimeout(()=>{
      tapMotion.flushUntil=0;
      tapMotion.timer=null;
      const owner=tapMotion.owner;
      tapMotion.owner=null;
      if(State.get()===owner && owner.room==="bathroom") Rooms.render();
    },FLUSH_MS+10);
  }
  return { kitchenSink,toilet,toiletSpots,toggleSeat,flush,seatOpen };
})();
