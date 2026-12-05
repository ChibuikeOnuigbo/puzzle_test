/* Hand-drawn SVG plumbing. Room-space roots keep the existing hit targets intact. */
"use strict";
const PlumbingFixtures = (() => {
  const detail = () => Settings.get("quality") || "high";
  const animate = () => !Settings.get("reducedMotion");
  const tapMotion = { opener: 0, flushUntil: 0, timer: null, owner: null };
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
    const lidElapsed=tapMotion.seatOwner===State.get() ? clock()-tapMotion.opener : 250;
    const lidTo=open?-1.45:1;
    const lidFrom=open?1:-1.45;
    const lidAnim=moving&&lidElapsed<240 ? `<animateTransform attributeName="transform" type="scale" from="1 ${lidFrom+(lidTo-lidFrom)*lidElapsed/240}" to="1 ${lidTo}" dur="${240-lidElapsed}ms" fill="freeze"/>` : "";
    const handleAngle=down ? (moving ? 24*(1-elapsed/LEVER_MS) : 24) : 0;
    const handleReturn=down&&moving ? `<animateTransform attributeName="transform" type="rotate" from="${handleAngle} 62 28" to="0 62 28" dur="${LEVER_MS-elapsed}ms" fill="freeze"/>` : "";
    return `<g id="v_btoilet" transform="translate(962 510)" data-quality="${quality}" data-prop-state="${open?"open":"closed"}" data-flush-state="${flushing?"flushing":"idle"}">
      <defs>
        <clipPath id="bfixture-water-clip"><ellipse cx="72" cy="72.5" rx="36.4" ry="11.6"/></clipPath>
        ${depth?`<linearGradient id="bfixture-porcelain" x2="1" y2=".73"><stop stop-color="#c4c5ac"/><stop offset=".36" stop-color="#a0a692"/><stop offset=".72" stop-color="#747e70"/><stop offset="1" stop-color="#4c5750"/></linearGradient>
        <linearGradient id="bfixture-lip" x2=".1" y2="1"><stop stop-color="#bdc1a9"/><stop offset=".66" stop-color="#a5ad98"/><stop offset="1" stop-color="#6f7b6e"/></linearGradient>
        <linearGradient id="bfixture-inner" x2=".12" y2="1"><stop stop-color="#35413d"/><stop offset=".5" stop-color="#687e71"/><stop offset="1" stop-color="#374f4d"/></linearGradient>
        <linearGradient id="bfixture-water" x2="0" y2="1"><stop stop-color="#597c7d"/><stop offset=".44" stop-color="#85a5a1"/><stop offset="1" stop-color="#416265"/></linearGradient>`:""}
      </defs>
      <ellipse cx="67" cy="129" rx="61" ry="8" fill="#111514" opacity=".46"/>
      <ellipse cx="71" cy="128" rx="44" ry="4" fill="#121614" opacity=".57"/>
      ${depth?'<path data-toilet-inlet d="M13 57v42h33m-24-13h16" fill="none" stroke="#3b4035" stroke-width="6" stroke-linejoin="round"/><path d="M13 66v33h25" fill="none" stroke="#78735a" stroke-width="1.5" opacity=".61"/>':""}
      <path d="M8 8h53q7 0 7 8l-1 42q0 10-9 11H12Q3 67 3 59V17q0-6 5-9Z" fill="${ceramic(depth,"porcelain","#91998a")}" stroke="#414d44" stroke-width="1.8"/>
      <path d="M7 7 12 2h49l8 4 3 6-3 4H3v-5Z" fill="${ceramic(depth,"lip","#b0b39f")}" stroke="#586357" stroke-width="1.1"/>
      ${depth?'<path d="M8 20v34q0 6 5 9m-5-51h53m-37 48q11 2 27 0" fill="none" stroke="#d0cead" stroke-width="1.05" opacity=".56"/>':""}
      <circle data-flush-mount cx="62" cy="28" r="5.2" fill="#535244" stroke="#a09570" stroke-width="1.1"/>
      <g id="v_bflush" data-lever="${down?"down":"up"}" transform="rotate(${handleAngle} 62 28)">${handleReturn}
        <path d="M61 26l12-.6q3 0 3 2.2t-3 2.4h-11q-1.6 0-1.6-1.7Z" fill="#a4976d" stroke="#4b4736" stroke-width=".8"/>
        ${depth?'<path d="M63 26.75l10-.45" stroke="#e4cf91" stroke-width=".7" stroke-linecap="round"/>':""}
      </g>
      <path d="M37 82q9 15 15 22l-1 10q-2 7-13 10-7 4-1 7h65q8-2 3-7l-11-7q-5-5-4-13l3-22Z" fill="${ceramic(depth,"porcelain","#7c8577")}" stroke="#414c44" stroke-width="1.8"/>
      ${depth?'<path data-toilet-trapway d="M59 100q11 11 8 20 9-4 11-12l-2-8M43 124q25 4 56 0" fill="none" stroke="#c0bc9e" stroke-width="1.25" opacity=".48"/>':""}
      <path d="M28 74q3 25 26 30 14 4 31 0 22-4 31-27l-2-5Z" fill="${ceramic(depth,"porcelain","#939c8b")}" stroke="#46544b" stroke-width="1.65"/>
      <ellipse cx="72" cy="72" rx="45" ry="16" fill="${ceramic(depth,"lip","#adb19c")}" stroke="#5e6d60" stroke-width="1.3"/>
      <ellipse cx="72" cy="72.5" rx="37" ry="12.1" fill="${ceramic(depth,"inner","#4d625b")}"/>
      ${open?toiletWater({moving,flushing,depth,high,progress}):""}
      <g transform="translate(29 62)">
        <g transform="scale(1 ${lidTo})" data-toilet-lid>${lidAnim}
          <path d="M1 1Q21-6 44-6q24 0 37 8 15 8 6 16-12 10-44 10Q11 28 2 16-4 8 1 1Z" fill="${ceramic(depth,"lip","#a4ab99")}" stroke="#5f6d60" stroke-width="1.65"/>
          ${depth?'<path d="M5 3q17-6 41-5t34 8m-65 14q18 6 43 4" fill="none" stroke="#d4d2b8" stroke-width="1.05" opacity=".62"/>':""}
          ${high?'<path data-porcelain-crazing d="m16 11 3 2-1 3 4 .4m45-12 3 2-.6 1.6 3 .9m-14 9 4-.7" fill="none" stroke="#6e705a" stroke-width=".7" opacity=".56"/>':""}
        </g>
      </g>
      <path d="M34 60h8v4h-8zm57 0h8v4h-8z" fill="#687063" stroke="#465346" stroke-width=".6"/>
      ${high?`<g data-toilet-weathering fill="none" stroke-linecap="round">
        <path d="M42 85q12 6 29 5m22-2 10-4m-55 43 13 1m-44-102 5-1m5 1 3-.4" stroke="#d5cab2" stroke-width=".8" opacity=".7"/>
        <path d="M52 92q11 9 26 8m-60-35 5 1m67 53 4 3m7-41 4-1.3" stroke="#847456" stroke-width="1.2" opacity=".62"/>
        <path data-ceramic-seam d="M36 129q6 3 25 3h31q7 0 13-2" stroke="#6d6d55" stroke-width="1"/>
        <path d="M54 126v-2m-3 1h6m38-1h4" stroke="#af9872" stroke-width="1.1"/>
      </g>`:""}
    </g>`;
  }

  function toggleSeat() {
    const open=!seatOpen();
    State.setFlag("bathToiletOpen",open);
    tapMotion.opener=clock();
    tapMotion.seatOwner=State.get();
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
  return { kitchenSink,toilet,toggleSeat,flush,seatOpen };
})();
