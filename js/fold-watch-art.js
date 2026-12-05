/* Original Fold Court theatrics in projected room coordinates.
   Neither the figure nor the one-shot effect owns input, travel, or save state. */
const FoldWatchArt = (() => {
  function gradients() {
    return `<linearGradient id="fold-watch-ivory" x1=".02" y1=".34" x2=".93" y2=".74">
      <stop stop-color="#eee0bf"/><stop offset=".31" stop-color="#c6b29c"/>
      <stop offset=".64" stop-color="#93786c"/><stop offset="1" stop-color="#594b53"/>
    </linearGradient>
    <linearGradient id="fold-watch-cloth" x1=".06" y1=".12" x2=".87" y2=".85">
      <stop stop-color="#977263"/><stop offset=".22" stop-color="#665052"/>
      <stop offset=".68" stop-color="#3c333c"/><stop offset="1" stop-color="#28242d"/>
    </linearGradient>
    <linearGradient id="fold-watch-shadow" gradientUnits="userSpaceOnUse" x1="11" x2="143" y1="3" y2="46">
      <stop stop-color="#1b151e" stop-opacity=".82"/><stop offset="1" stop-color="#29212a" stop-opacity=".25"/>
    </linearGradient>`;
  }

  function watcher({tier,motion=false}){
    const detail=tier!=="low", high=tier==="high";
    const glaze="url(#fold-watch-ivory)", cloth="url(#fold-watch-cloth)";
    return `<g data-fold-watcher aria-hidden="true" pointer-events="none" transform="translate(919 538)">
      <!-- Planted heel contacts and the cast shape share the figure's world anchor. -->
      <path data-fold-cast d="M-41 0 -11-6 43 6 135 31 151 44 131 56 91 43 27 19 -44 7Z"
        fill="url(#fold-watch-shadow)"/>
      <path data-fold-contact d="M-47-1-15-6-4 0-8 5-48 5Zm57 1 23-4 17 4 1 5-44 1Z" fill="#251d24" opacity=".86"/>
      <g data-fold-body stroke-linejoin="round">
        <!-- Coat tails, ankle joints, boots. -->
        <path d="m-42-119 48-19 47 17-15 78-26 21-16-53-22 48-34-30Z" fill="${cloth}" stroke="#312831" stroke-width="4"/>
        <path d="m-37-66 25 10-3 33-9 17-19-4 6-14Zm56 4 22-4-3 42 8 20-27-3-5-20Z" fill="#57474a" stroke="#342a31" stroke-width="4"/>
        <path d="M-32-35h16v18h-16Zm53-2 17-2 3 20-18 3Z" fill="#92766d"/>
        <path d="M-43-19-24-21l3 14 14 4v5l-39-1-9-5 5-7Zm60-3 20 1 2 12 14 5 2 5-44 1-3-6Z" fill="#31252a" stroke="#211d24" stroke-width="3"/>
        <path d="m-48-4 32 1m31-1 29-1" stroke="#b18e70" stroke-width="2" opacity=".44"/>
        <!-- Far sleeve first; exposed ball joints and pulled porcelain fingers. -->
        <path d="M42-213q23 0 32 24l18 53-11 22-22-9-13-48Z" fill="${cloth}" stroke="#362a33" stroke-width="4"/>
        <circle cx="84" cy="-133" r="12" fill="#77615f" stroke="#3e3139" stroke-width="4"/>
        <path d="m75-130 19 2 2 39-6 17-20-9 6-18Z" fill="${glaze}" stroke="#604955" stroke-width="4"/>
        <path d="m86-94 6 12 1 21-6 3-5-13-4 19-6-1 1-18-5 13-5-3 3-21 9-14Z" fill="${glaze}" stroke="#544454" stroke-width="3"/>
        <!-- Stained bodice; folds all taper toward a weighted hand-stitched hem. -->
        <path d="M-17-224-36-215-59-195-49-165-35-129-46-105-18-84 20-87 53-108 43-131l9-39 11-31-33-24Z"
          fill="${cloth}" stroke="#33272e" stroke-width="5"/>
        <path d="m-31-218 31 23 31-26-14 47-13-6-19 15Z" fill="#9d8580" stroke="#533945" stroke-width="3"/>
        <path d="m-10-218 11 18 15-21-8 29-12-1Z" fill="#3e323b"/>
        <path d="M-44-180q6 31 22 55l-11 18m67-72-10 49 15 24M-38-124q31 22 79 0" fill="none" stroke="#ac8372" stroke-width="3" opacity=".55"/>
        <path d="m-24-173 16 11 15-11 21 18-11 37-26 8-29-18Z" fill="#52414a" stroke="#362a33" stroke-width="3"/>
        <path d="M-25-110q22 8 45-1l-8 22-20 3Z" fill="#796064" opacity=".72"/>
        <path d="m-15-164 6 30m17-31 8 30m-23 15 3 21" stroke="#9a796c" stroke-width="2" opacity=".48"/>
        <path d="m-41-106 15 12 5 32m53-38 13-6-13 32M-9-84l4 23" fill="none" stroke="#231e29" stroke-width="3" opacity=".62"/>
        <g fill="#c0a07a" stroke="#67504d" stroke-width="2">
          <circle cx="3" cy="-178" r="4"/><circle cx="6" cy="-164" r="4"/>
          <circle cx="8" cy="-149" r="4"/><circle cx="9" cy="-135" r="4"/>
        </g>
        <!-- Near arm and fissured shoulder cap. -->
        <path d="M-46-207q-22 6-27 25l-9 51 12 26 18-9 5-47 10-26Z" fill="${cloth}" stroke="#342934" stroke-width="4"/>
        <path d="M-66-179q-6 46-1 66m10 16-5 33" fill="none" stroke="#ad8670" stroke-width="3" opacity=".64"/>
        <circle cx="-72" cy="-112" r="12" fill="${glaze}" stroke="#5f4856" stroke-width="4"/>
        <path d="m-80-112 17 7 2 27 11 20-9 17-21-9-8-32Z" fill="${glaze}" stroke="#6f555b" stroke-width="4"/>
        <path d="m-76-62 9 6 4 22 6 7 4-5-4-21 12 12 5-5-9-20-17-8Z" fill="${glaze}" stroke="#64515a" stroke-width="3"/>
        <path d="m-83-96 8 8-2 11 8 9m-5-9 8 1" fill="none" stroke="#71565a" stroke-width="2.3"/>
        <path d="m-15-241 30-2 5 21-11 14-22-7Z" fill="#4e3a47" stroke="#362a35" stroke-width="4"/>
        <!-- Head and glaze damage share one tilt transform; no floating details. -->
        <g data-fold-head transform="rotate(-5 5 -228)">
          ${motion?'<animateTransform attributeName="transform" type="rotate" values="11 5 -228;-9 5 -228;-5 5 -228" keyTimes="0;.69;1" dur=".39s" repeatCount="1" fill="freeze"/>':""}
          <path d="M-44-269q-3-35 24-47 34-14 60 13 16 17 11 43l-8 26-14 5h-60l-12-17Z" fill="#392d33" stroke="#28222a" stroke-width="5"/>
          <path d="M-34-273q-2-27 24-33 33-4 48 19l5 26-10 28-19 13-21-3-20-14-10-19Z" fill="${glaze}" stroke="#584754" stroke-width="4"/>
          <path d="M-36-283q12-28 34-26l-6 9-13 9-14 27Zm37-24q35 5 43 36l-8 7-5-16-17-11Z" fill="#5b4344"/>
          <path d="M-20-294q9-7 19-6m-26 9-7 13m55-16 12 12m-9-24 9 7" fill="none" stroke="#b0846e" stroke-width="2.8" opacity=".6"/>
          <path d="m-32-263 6-7 19 1 6 6-13 9-11-1Zm36-5 10-7 15 1 7 10-4 9-17 2Z" fill="#39313d" stroke="#76606a" stroke-width="2.4"/>
          <path d="M-26-264q9-7 21 1l-7 5-9-1Z" fill="#c8b99e"/>
          <circle cx="-14" cy="-262" r="4.6" fill="#282131"/>
          <path d="M17-268q8-6 13 2l-4 7-6-1Z" fill="#ae8978"/>
          <path d="M-14-264h3m32-3h4" stroke="#ead0aa" stroke-width="1.8" stroke-linecap="round"/>
          <path d="m-1-260-3 13 8-3 4 3" fill="none" stroke="#735763" stroke-width="2"/>
          <path d="M-7-239q7-4 17-2l7-2-4 7-7 4-11-3Z" fill="#795463"/>
          <path d="m-14-246-8 1-4 4m44-4 9 1" fill="none" stroke="#ac7f76" stroke-width="3" opacity=".6"/>
          <path data-fold-crack d="m39-280-12 9-6 15 4 12-7 11 3 9m0-32-8-4m12 16 8 6-1 8M-29-282l9 6 1 7"
            fill="none" stroke="#5a4458" stroke-width="2.5"/>
          <path d="m40-279-2 17-8 13 1 13 4-2 7-20Z" fill="#5d4653"/>
          <path d="m-32-250 7 10 11 9" fill="none" stroke="#edca9f" stroke-width="2" opacity=".58"/>
          ${detail?'<path data-fold-crazing d="m-10-283 7 6 2-4 5 2 4-6m-14 55 3-3 6 1 2 5m25-54 2 8 6 4m-58 23 4-3 4 4 3-1" fill="none" stroke="#8d6c70" stroke-width="1.2" opacity=".7"/>':""}
        </g>
        ${high?`<g data-fold-fine-stitches fill="none" stroke="#c3a488" opacity=".42" stroke-width="1.5">
          <path d="m-46-112 5 3-2 4m5 1 4 3-2 3m6 0 4 2-2 3m6-1 4 1v4m13-2h4v3m9-4h4v3m7-6 5-1 1 4m8-8 5-2 1 4"/>
          <path d="m-65-126 6-1m-7-11 6-1m-5-12 6-1m134 32 5-1m-4-8 5-1m-5-10 4-1"/>
        </g>`:""}
      </g>
    </g>`;
  }

  // Coordinates below are local to the fixed arch. Only the temporary paper
  // surface creases; jamb, render hitbox and the underlying route never move.
  function shift({kind,x,y,width,tier}){
    const w=width-22, c=w/2;
    const collapse=kind!=="rewind";
    const ash=kind==="collapse"?"#ba8b77":"#c5ac86";
    return `<g data-fold-effect="${kind}" transform="translate(${x+11} ${y+25})" pointer-events="none" aria-hidden="true" opacity="0">
      <animate attributeName="opacity" values="0;.94;.58;0" keyTimes="0;.17;.53;1" dur=".48s" repeatCount="1" fill="freeze"/>
      <g transform="translate(${c} 6)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="${collapse?"1 1;1 .45;.83 .02":".82 .03;1 .54;1 1"}" keyTimes="0;.56;1" dur=".48s" repeatCount="1" fill="freeze"/>
          <path d="M-${c} 263V81Q-${c*.93} 23 0 0Q${c*.93} 23 ${c} 81v182L0 249Z" fill="#aa8375" stroke="#7b5e56" stroke-width="4"/>
          <path d="M-${c} 79 0 67 ${c} 80 0 89ZM-${c} 145 0 128 ${c} 146 0 156ZM-${c} 219 0 191 ${c} 219 0 234Z" fill="#694d51" opacity=".84"/>
          <path d="M0 8v242m-${c-3}-165L0 91l${c-3}-6m-${c-3} 67L0 158l${c-3}-6" fill="none" stroke="#dec0a0" stroke-width="3"/>
        </g>
      </g>
      ${tier==="high"?`<g fill="${ash}" data-fold-dust>
        ${Array.from({length:9},(_,i)=>`<path d="M${17+i*(w-32)/8} ${40+(i*37)%190}l${6+i%3} 3-6 5Z">
          <animateTransform attributeName="transform" type="translate" from="0 0" to="${(i-4)*3} ${17+i%3*6}" dur=".48s" repeatCount="1" fill="freeze"/></path>`).join("")}
       </g>`:""}
    </g>`;
  }
  return { gradients,watcher,shift };
})();
