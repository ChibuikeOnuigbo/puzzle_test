/* Hand-drawn SVG plumbing. Room-space roots keep the existing hit targets intact. */
"use strict";
const PlumbingFixtures = (() => {
  const detail = () => Settings.get("quality") || "high";
  const animate = () => !Settings.get("reducedMotion");
  const tapMotion = { opener: 0, flushUntil: 0, timer: null, owner: null };
  const shift = (open, motion) => motion ? `<animateTransform attributeName="transform" type="scale" values="${open ? "1 1;1 -1.45" : "1 -1.45;1 1"}" dur=".24s" fill="freeze"/>` : "";
  const clock = () => performance.now();
  const seatOpen = () => !!State.flag("bathToiletOpen");
  const flushingNow = () => tapMotion.owner === State.get() && clock() < tapMotion.flushUntil;
  function kitchenSink({ running, tapOn }) {
    const quality=detail(), high=quality==="high", depth=quality!=="low", moving=animate();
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

  function toilet() {
    const open=seatOpen(), quality=detail(), high=quality==="high", depth=quality!=="low", moving=animate();
    const flushing=flushingNow();
    const anim=tapMotion.opener>0&&clock()-tapMotion.opener<260&&moving;
    return `<g id="v_btoilet" transform="translate(962 510)" data-quality="${quality}" data-prop-state="${open?"open":"closed"}" data-flush-state="${flushing?"flushing":"idle"}">
      ${depth?`<defs><linearGradient id="bfixture-porcelain" x2=".92" y2=".83"><stop stop-color="#a8ada6"/><stop offset=".43" stop-color="#838c83"/><stop offset="1" stop-color="#4d5752"/></linearGradient>
      <linearGradient id="bfixture-inner" x2=".12" y2="1"><stop stop-color="#263935"/><stop offset=".57" stop-color="#607872"/><stop offset="1" stop-color="#3b5553"/></linearGradient></defs>`:""}
      <ellipse cx="57" cy="126" rx="72" ry="9" fill="#121717" opacity=".54"/>
      <path d="M8 18h49v65H8Z" fill="#222b28"/>
      <path d="M8 7h56q6 0 6 7v47q0 8-8 8H9q-7 0-7-7V18q0-9 6-11Z" fill="${depth?"url(#bfixture-porcelain)":"#848f85"}" stroke="#3a4740" stroke-width="2"/>
      <path d="M5 7l6-5h55l7 7v7H1v-4Z" fill="#aeb1a1" stroke="#63705f" stroke-width="1.1"/>
      <path d="M10 23v34q0 4 4 6m19-46h28" fill="none" stroke="#c2c5b4" stroke-width="1.2" opacity=".6"/>
      <g id="v_bflush" data-lever="${flushing?"down":"up"}" transform="rotate(${flushing?24:0} 62 28)">
        <circle cx="62" cy="28" r="4.5" fill="#6a6249" stroke="#b3a478" stroke-width=".8"/>
        <path d="M62 28h13" fill="none" stroke="#b9a578" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M31 77q13 18 14 37l-8 6q-17 12 2 13h65q15-.8 9-9l-18-13 7-34Z" fill="${depth?"url(#bfixture-porcelain)":"#77867a"}" stroke="#3b4841" stroke-width="2"/>
      <path d="M45 116q15 9 25 6" stroke="#c0c3ab" fill="none" opacity=".52"/>
      <path d="M27 74q2 24 24 29l34 1q19-4 30-25l1-8Z" fill="${depth?"url(#bfixture-porcelain)":"#88958a"}" stroke="#46554b" stroke-width="2"/>
      <ellipse cx="72" cy="71" rx="45" ry="16" fill="#a2a99a" stroke="#55675d" stroke-width="1.7"/>
      <ellipse cx="72" cy="72" rx="38" ry="11.5" fill="${depth?"url(#bfixture-inner)":"#425c58"}"/>
      ${open?`<ellipse cx="74" cy="75" rx="24" ry="5.5" fill="#426e6b" opacity=".85"/><path d="M65 78q15-3 29-1" fill="none" stroke="#719b8c" opacity=".62"/>
      ${flushing?`<g data-flush-water>
        <path d="M45 72c7-8 52-10 57-2 4 8-36 13-50 8-11-4 20-9 32-7 15 3-11 6-19 7" fill="none" stroke="#a1d0c2" stroke-width="1.65" stroke-dasharray="8 4">
          ${moving?`<animate attributeName="stroke-dashoffset" from="0" to="-36" dur=".80s" repeatCount="indefinite"/>`:""}
        </path>
        ${depth?`<ellipse cx="77" cy="75" rx="22" ry="5" fill="none" stroke="#8dbbb1" opacity=".66">
          ${moving?`<animate attributeName="rx" values="14;23;15;8" dur=".84s" repeatCount="indefinite"/>`:""}
        </ellipse>`:""}
        ${high?`<path d="M60 76l-1-2m20 4 2-2m-8 3 2-2m20-1 2-2" stroke="#d0e1d1" opacity=".75"/>`:""}
      </g>`:""}`:""}
      <g transform="translate(29 62)">
        <g transform="scale(1 ${open?"-1.45":"1"})" data-toilet-lid>${shift(open,anim)}
          <path d="M0 0q29-7 65-2 25 3 24 12-2 11-37 14-41 2-49-11Z" fill="#99a393" stroke="#596b5f" stroke-width="2"/>
          ${depth?`<path d="M3 2q43-9 73 1m-51 16 21 2" fill="none" stroke="#c7c7af" stroke-width="1.2" opacity=".7"/>`:""}
        </g>
      </g>
      ${high?`<path d="M18 64q5 3 12 4m66 19 9-5m-57 46 12 1m-35-98 8 1" fill="none" stroke="#cfc5a7" opacity=".48"/>`:""}
    </g>`;
  }

  function toggleSeat() {
    const open=!seatOpen();
    State.setFlag("bathToiletOpen",open);
    tapMotion.opener=clock();
    AudioM.woodCatch();
    Rooms.render();
    Dialogue.say(open ? "The porcelain lid lifts. There is water in the bowl, clear and cold." : "The lid settles against the rim with a hollow tap.");
  }
  function flush() {
    if (flushingNow()) return;
    tapMotion.owner=State.get();
    tapMotion.flushUntil=clock()+1930;
    clearTimeout(tapMotion.timer);
    AudioM.toiletFlush();
    Rooms.render();
    Dialogue.say(seatOpen() ? "Water circles the bowl and drops away. The pipe knocks once behind the tile." : "The handle pulls down. Behind the closed lid, water rushes and the pipe knocks once.");
    tapMotion.timer=setTimeout(()=>{
      tapMotion.flushUntil=0;
      tapMotion.timer=null;
      const owner=tapMotion.owner;
      tapMotion.owner=null;
      if(State.get()===owner && owner.room==="bathroom") Rooms.render();
    },1940);
  }
  return { kitchenSink,toilet,toggleSeat,flush,seatOpen };
})();
