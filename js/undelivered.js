/* Optional second-delivery aftermath, bolted beside (never onto) the front door. */
"use strict";
const Undelivered = (() => {
  const key = "undeliveredLetter";
  const blank = { turn: 0, tray: null, paper: "outside" };
  const papers = ["outside", "rejected", "caught", "read"];
  const describe = side => side ? "right" : "left";
  function normalize(raw) {
    return { turn: Number(raw?.turn === 1), tray: [0,1].includes(raw?.tray) ? raw.tray : null,
      paper: papers.includes(raw?.paper) ? raw.paper : blank.paper };
  }
  function plan(seed) {
    const edition = (Number(seed)|0) & 3;
    return { mouth: edition >> 1, cross: edition & 1 };
  }
  // The Hall view is facing the opposite side of the same wall.
  function outlet(seed, turn) { return (1 - plan(seed).mouth) ^ turn; }
  function step(raw, seed, room, verb) {
    const s = normalize(raw);
    if (room === "hallway" && s.paper === "outside" && ["turn", "tray"].includes(verb)) {
      s[verb] = s[verb] === 0 ? 1 : 0;
    } else if (room === "porch" && verb === "send" && s.paper === "outside") {
      s.paper = s.turn === plan(seed).cross && s.tray === outlet(seed, s.turn) ? "caught" : "rejected";
    } else if (room === "hallway" && verb === "receive") {
      if (s.paper === "caught") s.paper = "read";
      if (s.paper === "rejected") s.paper = "outside";
    }
    return s;
  }
  const available = () => Survey.enabled() && ReturnDelivery.active() && State.flag("returnFrameFiled") === true;
  const state = () => normalize(State.flag(key));
  const design = () => plan(State.get().counts.code);
  const bolt = (x,y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#26231c" stroke="#a4926e" stroke-width=".9"/><path d="M${x-1} ${y+1}l2-2" stroke="#b3a37c" stroke-width=".65"/>`;
  const letter = (x,y,returned=false) => `<g transform="translate(${x} ${y}) rotate(-6)">
    <path d="M0 1l29 1 2 17-30 2Z" fill="#262219" opacity=".68"/>
    <path d="M0 0l28 1 1 17-29 2Z" fill="${returned?"#bca18a":"#d1c09a"}" stroke="#64523e"/>
    <path d="M0 0l14 11L28 1" fill="none" stroke="#8f7754"/><circle cx="14" cy="10" r="3" fill="#823f34"/>
  </g>`;
  const slot = (x,y,w=24) => `<path d="M${x} ${y}h${w}v8h-${w}Z" fill="#151b18" stroke="#766e54" stroke-width="2"/>`;
  function porchArt() {
    if (!available()) return "";
    const {mouth,cross}=design(), {paper}=state(), x=mouth?57:20;
    return `<g id="v_post-send" data-night-post="porch" data-paper="${paper}" transform="translate(752 390)">
      <path d="M3 5h89v74H3Z" fill="#141712" opacity=".74"/>
      <path d="M0 0h88v74H0Z" fill="#494939" stroke="#1d1c15" stroke-width="3"/>
      <path d="M4 4h80v65H4Z" fill="#333729" stroke="#7e7356"/>
      ${bolt(7,7)}${bolt(81,7)}${bolt(7,66)}${bolt(81,66)}
      <path d="M15 52h58l-4 7H19Z" fill="#6c6044" stroke="#292519" stroke-width="2"/>
      ${slot(11,26)}${slot(50,26)}
      <path d="M${mouth?13:52} 28h20m-18 2h16" stroke="#776953" stroke-width="1.3"/>
      <path d="M${x-8} 24h${mouth?27:25}v-4h-${mouth?27:25}Z" fill="#b39a66"/>
      <path d="${cross?"M38 11Q53 12 61 17M51 11Q36 12 28 17":"M29 10v8m30-8v8"}" fill="none" stroke="#b39a66" stroke-width="2"/>
      ${paper==="outside"?letter(x-9,39):""}
      <path d="M1-5h87l5 5H-4Z" fill="#6a634c" stroke="#24241b" stroke-width="3"/>
    </g>`;
  }
  function hallArt() {
    if (!available()) return "";
    const {turn,tray,paper}=state(), x=tray===null?53:tray?85:21;
    const burnish = i => i===outlet(State.get().counts.code,turn) ? "#b49d70" : "#6c6751";
    return `<g data-night-post="hallway" data-paper="${paper}" transform="translate(507 380)">
      <path d="M0 2h138v112H0Z" fill="#161b16" opacity=".7" transform="translate(4 5)"/>
      <path d="M0 0h138v112H0Z" fill="#3b4135" stroke="#1d2019" stroke-width="3"/>
      <path d="M6 6h126v100H6Z" fill="#242d25" stroke="#7a7155"/>
      ${bolt(7,7)}${bolt(131,7)}${bolt(7,105)}${bolt(131,105)}
      ${slot(24,16)}${slot(90,16)}
      <g id="v_post-turn"><path d="${turn?"M36 27L102 59M102 27L36 59":"M36 27v32m66-32v32"}" fill="none" stroke="#151b15" stroke-width="8"/>
      <path d="${turn?"M36 27L102 59M102 27L36 59":"M36 27v32m66-32v32"}" fill="none" stroke="#a8976b" stroke-width="4"/>
      <circle cx="69" cy="42" r="7" stroke="#2b2a20" stroke-width="2" fill="#c4a978"/></g>
      ${[0,1].map(i=>`<path d="M${i?80:16} 66h42v6h-42Z" fill="${burnish(i)}" stroke="#151911"/>`).join("")}
      <g id="v_post-tray" transform="translate(${x} 75)"><path d="M-4 0h40l-5 16H1Z" fill="#5d6049" stroke="#171c14" stroke-width="2"/>
        <path d="M-4 0h40l-5 5H1Z" fill="#a6956d"/>
        ${paper==="caught"||paper==="read"?letter(2,-11):""}</g>
      <g id="v_post-receive">
      <path d="M41 103h56l-4 7H45Z" fill="#151c17" stroke="#776149" stroke-width="2"/>
      <path d="M49 104l2 4m7-4 2 4m7-4 2 4m7-4 2 4m7-4 2 4" stroke="#967d57" stroke-width="1.2"/>
      ${paper==="rejected"?letter(57,85,true):""}</g>
    </g>`;
  }
  function porchSpot(hs) {
    if (!available() || state().paper!=="outside") return "";
    const {mouth,cross}=design();
    return hs("post-send",745,383,103,89,`Feed the letter into the ${describe(mouth)} brass mouth. The crest shows ${cross?"crossed":"parallel"} runners.`,"v_post-send");
  }
  function hallSpots(hs) {
    if (!available()) return "";
    const s=state();
    if(s.paper==="caught"||s.paper==="read")return hs("post-receive",507,442,136,52,"Read the letter that reached the tray","v_post-tray");
    if(s.paper==="rejected")return hs("post-receive",507,453,136,55,"Recover the letter from the catch grate","v_post-receive");
    return hs("post-turn",507,380,136,61,`Turn the brass runners; now ${s.turn?"crossed":"parallel"}`,"v_post-turn")
      +hs("post-tray",507,441,136,52,`Slide the receiving tray; now ${s.tray===null?"parked between the chutes":describe(s.tray)}`,"v_post-tray");
  }
  const journal = () => state().paper==="read" ? `<section class="investigation-journal"><h3>The Undelivered</h3><p>A neighbour left a letter for Mara after the survey marked 17 empty. On its reverse she asked whoever found it to let the next letter reach the house.</p></section>` : "";
  function act(verb) {
    if (!available() || Rooms.transitioning() || Popups.count()) return;
    const before=state(), room=State.get().room, after=step(before,State.get().counts.code,room,verb);
    if (JSON.stringify(after)!==JSON.stringify(before)) {
      State.setFlag(key,after);
      AudioM.woodCatch();
      const focused=document.activeElement?.dataset?.hs;
      Rooms.render();
      const restore=id => document.querySelector(`#scene-holder [data-hs="${id}"]`);
      if (focused) (restore(focused)||restore(room==="porch"?"door":"post-turn"))?.focus({preventScroll:true});
      if (verb==="send") RoomFeedback.show("Paper slips through the wall.");
      if (verb==="receive"&&before.paper==="rejected") RoomFeedback.show("The grate kept the letter dry. Try a different runner or tray position.");
    }
    if (room==="hallway"&&verb==="receive"&&after.paper==="read") {
      Puzzles.paperPopup("THE UNDELIVERED", "<p>Mara,</p><p>Your milk was still warm when the office said nobody lived here. I wrote your name on both sides, in case they turn the envelope over again.</p><p>— E.</p><p><i>In Mara’s pencil: Leave the chute working for the next one.</i></p>");
    }
  }
  return { normalize, plan, outlet, step, porchArt, hallArt, porchSpot, hallSpots, journal, act };
})();
