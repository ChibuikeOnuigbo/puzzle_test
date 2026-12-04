/* Original 1280×720 artwork. The plaques are fixed bridge fixtures, not door leaves. */
const LanternCutArt = (() => {
  const bounds = {
    porch:[21,398,170,284], wait:[210,252,168,282], hood:[400,449,148,127],
    marks:[587,322,125,131], cover:[41,171,158,218],
    street:[27,283,218,321], slide:[376,455,217,131], lamp:[794,269,270,275],
    back:[25,204,255,391], tracks:[691,396,405,253],
  };
  const arches = [{x:717,w:153,y:274}, {x:885,w:156,y:282}, {x:1052,w:190,y:252}];

  const frame = (view, back, mid, front, spots) => `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-lantern-cut="${view}">
    <defs>
      <linearGradient id="cut-night" x2="0%" y2="100%"><stop stop-color="#101a21"/><stop offset=".64" stop-color="#465552"/><stop offset="1" stop-color="#182021"/></linearGradient>
      <radialGradient id="cut-amber"><stop stop-color="#f4c484" stop-opacity=".62"/><stop offset=".56" stop-color="#c38240" stop-opacity=".19"/><stop offset="1" stop-color="#bc825b" stop-opacity="0"/></radialGradient>
      <linearGradient id="cut-ground" x2="100%" y2="100%"><stop stop-color="#7b7760"/><stop offset="1" stop-color="#2e3432"/></linearGradient>
      <linearGradient id="cut-room" x2="100%" y2="100%"><stop stop-color="#35372f"/><stop offset=".48" stop-color="#695039"/><stop offset="1" stop-color="#292f2b"/></linearGradient>
      <linearGradient id="cut-metal" x2="0%" y2="100%"><stop stop-color="#a69272"/><stop offset=".36" stop-color="#6f6450"/><stop offset="1" stop-color="#36342c"/></linearGradient>
    </defs>
    <g id="layer-back">${back}</g><g id="layer-mid">${mid}</g><g id="layer-front" pointer-events="none">${front}</g>
    <g id="hotspots">${spots}</g></svg>`;
  function spot(hs,id,label) { return hs("cut-"+id, ...bounds[id], label, "v_cut-"+id); }
  const lampGlow = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><circle r="205" fill="url(#cut-amber)"/>
    <path d="M-5 12h10v29H-5Zm-32-16 14-21h46l14 21Z" fill="#756851" stroke="#332923" stroke-width="4"/>
    <path d="M-29-3h58v13h-58Z" fill="#e7c081"/><path d="M-22 5h44" stroke="#ffe3ad" stroke-width="4"/></g>`;
  const brickLines = (x,y,w,h) => Array.from({length:Math.floor(h/28)},(_,i)=>
    `<path d="M${x} ${y+i*28}h${w}${Array.from({length:Math.floor((w-27)/84)},(_,j)=>`M${x+j*84+28+i%2*36} ${y+i*28}v28`).join("")}"/>`).join("");
  const texture = (count, yMin, spread, color) => Settings.get("quality") === "low" ? "" :
    `<g stroke="${color}" fill="none" opacity=".31">${Array.from({length:count},(_,i)=>{
      const x=(i*173+79)%1230, y=yMin+(i*47)%spread;
      return `<path d="M${x} ${y}l${12+(i*11)%42} ${i%5-2}"/>`;
    }).join("")}</g>`;
  const hood = held => `<g id="v_cut-hood" transform="translate(439 488)"><path d="M-29 53 52 13h59l-34 50H-29Z" fill="#222825" opacity=".68"/>
    <path d="M-20 51 13 20h104L87 56Z" fill="#70634e" stroke="#3a382d" stroke-width="5"/>
    <path d="M7 49v50m73-45v39" stroke="#39382c" stroke-width="10"/>
    ${held ? "" : '<path d="M14 34 48 4l39 4-14 36-49 1Z" fill="url(#cut-metal)" stroke="#42392d" stroke-width="4"/><path d="M22 30 68 32m-31-9 40-1" stroke="#d1b484" stroke-width="3"/>'}</g>`;
  const signal = (intensity, quiet) => {
    const x = quiet ? 1230 : [1143,1042,933,836][intensity], y = quiet ? 154 : [148,185,223,258][intensity];
    return `<g data-cut-watch="${quiet?"away":intensity}" transform="translate(${x} ${y})">
      <path d="M-3 13q-20 36-12 77l-11 22h53L14 91q6-42-11-78Z" fill="#151a1a" stroke="#292822" stroke-width="3"/>
      <path d="M-12 22q-6-27 13-30 18 3 12 27-3 11-13 15Z" fill="#1d211d"/>
      <path d="M-1 53q13 5 24 21" stroke="#382d24" stroke-width="7"/>
      <path d="M${quiet?17:23} 69h15l-4 19H${quiet?20:26}Z" fill="#ffe0a1" stroke="#63563c" stroke-width="3"/>
      <ellipse cx="29" cy="79" rx="${29+intensity*10}" ry="${20+intensity*6}" fill="url(#cut-amber)"/></g>`;
  };
  function street(hs) {
    const done = LanternCut.complete(), quiet = done || LanternCut.has("covered");
    const entries = LanternCut.layout().entries;
    const back = `<rect width="1280" height="720" fill="url(#cut-night)"/>
      <path d="M0 245 94 188l48 33 111-96 72 71 80-44 104 66 95-82 74 42 81-18 97 78 109-64 78 23 117-19 70 55v239H0Z" fill="#263734"/>
      <path d="M0 407 103 347l159 11 81-74 108 23 106-51 98 47 129-68 85 29 116-43 119 57 66-36 116 42v208H0Z" fill="#28322e"/>
      <path d="M0 527 183 439l372-37 725 52v266H0Z" fill="url(#cut-ground)"/>
      <path d="M211 626q504-231 1069-137v231H363Z" fill="#343b38"/>
      <path d="M185 691q405-208 1095-173M269 720q421-212 1011-174" fill="none" stroke="#6b6d5e" stroke-width="5"/>
      <path d="M241 656l72 10m62-57 52 13m67-55 56 13m102-50 72 13m66-43 68 13m112-32 74 9" stroke="#514b3e" stroke-width="12" opacity=".8"/>
      <path d="M640 620h203m174-94h203m-923 155h353m-50-84h-107m-164 39h31" stroke="#9c9f84" stroke-width="3" opacity=".45"/>
      ${texture(80,468,230,"#b1a284")}
      <path d="M565 234v226m-10-44h20" stroke="#514a3b" stroke-width="10"/>${lampGlow(565,253,1.05)}
      ${signal(LanternCut.pressure(),quiet)}`;
    const gateArt = arches.map(({x,w,y},i)=>`<g id="v_cut-cross-${i}" transform="translate(${x} ${y})">
       <path d="M0 233V69Q0 16 ${w/2} 4Q${w} 16 ${w} 69v164Z" fill="#756657" stroke="#37342c" stroke-width="9"/>
       <path d="M17 230V79q0-46 ${w/2-17}-57 ${w/2-17} 10 ${w/2-17} 57v151Z" fill="#222b29"/>
       <path d="M26 223 58 138h${w-115}l31 85Z" fill="#4e5950"/>
       ${i===0?'<path d="M33 204h91m-86-15h80m-72-14h62" stroke="#a59879" stroke-width="4"/>':i===1?
          '<path d="M22 215 51 139m80 76-24-76" stroke="#8b8b72" stroke-width="5"/>':
          '<path d="M17 193 51 122m116 71-34-72m-116 70h149" stroke="#8b8b72" stroke-width="6"/>'}
       <path d="M7 118h10m-8 25h8m-9 30h8m${w-25} -53h11m-10 25h10m-10 30h10" stroke="#aa9270" stroke-width="3"/>
       <g transform="translate(${w/2+11} 69) scale(.73)">${LanternCut.mark(entries[i].profile,entries[i].face)}</g></g>`).join("");
    const mid = `<g id="v_cut-cover"><path d="M0 141 52 119l147 43-18 216L0 459Z" fill="#514a40" stroke="#2e2d27" stroke-width="7"/>
      <path d="M0 205 63 166l128 31 31 48-150-32L0 272Z" fill="#8b795d" stroke="#3d392e" stroke-width="5"/>
      <path d="M3 244l70-33 144 35-32 18-111-22-72 49Z" fill="#38372b"/>
      <path d="M15 408v-91q0-40 76-63 74 10 75 51l-14 73Z" fill="#282b24"/>
      <path d="M11 427 157 368l17 21-158 60Z" fill="#7d7156"/></g>
      <g id="v_cut-porch"><path d="M0 566h215l-56 22 12 18-28 17-143-2Z" fill="#777060" stroke="#3f3e34" stroke-width="5"/>
      <path d="M5 643h139l-31 51H0Z" fill="#60594b"/><path d="M9 657h124m-122 19h115" stroke="#9d8c70" opacity=".54" stroke-width="3"/></g>
      <g id="v_cut-wait"><path d="M197 239 277 179l96 42 25 326-215 12Z" fill="#514a3d" stroke="#332a23" stroke-width="6"/>
        <path d="M212 232l63-44 111 35 17 23-128-35-81 58Z" fill="#857155" stroke="#493e2c" stroke-width="5"/>
        <path d="M220 520V333q0-65 65-74 64 9 64 75v186Z" fill="#232821" stroke="#7e694d" stroke-width="11"/>
        <path d="M230 507V351l103-18v174Z" fill="#605342"/><path d="M230 506l34-38 69-11v48Z" fill="#77654a"/>
        <path d="M216 540h147m-130-14h115" stroke="#9a8666" stroke-width="6"/></g>
      ${hood(LanternCut.has("hood"))}
      <g id="v_cut-marks"><path d="M625 345v123" stroke="#544c3d" stroke-width="14"/><path d="M587 333h92v50h-92Z" fill="#9a8564" stroke="#504638" stroke-width="4"/>
       <path d="M601 347h57m-36 15 13-8 12 7" fill="none" stroke="#483b2b" stroke-width="4"/></g>${gateArt}`;
    const spots = spot(hs,"porch","Return to House 17")
      + spot(hs,"wait","Enter the open waiting room")
      + (!LanternCut.has("hood") && LanternCut.pressure() < 3 ? spot(hs,"hood","Take the folding hood") : "")
      + spot(hs,"cover","Duck under the stone awning") + spot(hs,"marks","Compare the three crossing marks")
      + arches.map(({x,w,y},i)=>hs("cut-cross-"+i,x+7,y+3,w-12,232,
        "Cross via the "+["brick stair","middle footway","iron bridge"][i],"v_cut-cross-"+i)).join("");
    return frame("street",back,mid,`<path d="M0 720v-71l97 22 96 49Z" fill="#252e2c"/>`,spots);
  }
  function waitingRoom(hs) {
    const hasSlide = LanternCut.has("slide"), built = LanternCut.has("built");
    const back = `<rect width="1280" height="720" fill="url(#cut-room)"/>
      <path d="M0 0l135 106h1032l113-106ZM0 720l165-236h1019l96 236Z" fill="#373b34"/>
      <path d="M139 110h1037v368H139Z" fill="none" stroke="#302f26" stroke-width="14"/>
      <g fill="none" stroke="#9a7957" opacity=".27" stroke-width="3">${brickLines(154,140,995,224)}</g>
      <g fill="none" stroke="#8a7c62" opacity=".48" stroke-width="4">
        <path d="M151 506h1038M110 561h1112M75 617h1173M32 670h1234M390 483l-94 237m316-237-8 237m273-237 91 237"/>
      </g>
      ${texture(98,154,490,"#ac946e")}
      <path d="M812 0v134" stroke="#2e2823" stroke-width="7"/>${lampGlow(812,151,1.38)}
      <path d="M563 116q90 46 175 8m-142 3q31 60 85 67m21-72 17 73" stroke="#463e31" fill="none" stroke-width="3"/>`;
    const mid = `<g id="v_cut-street"><path d="M42 579V400q0-97 108-111 93 14 93 106v167Z" fill="#192826" stroke="#8f7652" stroke-width="16"/>
      <path d="M46 584l198-26 37 31-247 33Z" fill="#665b47"/><path d="M59 572l37-143 98-11 34 137Z" fill="#42514c"/>
      <path d="M50 578l178-23m-151-35 128-11m-114-39 110-11" fill="none" stroke="#798476" stroke-width="5"/></g>
      <g id="v_cut-slide"><path d="M322 560q122-31 322-18l52 22q-166 27-406 20Z" fill="#272921" opacity=".65"/>
      <path d="M333 450q149-13 298-1v26q-158-5-298 15Z" fill="#79583f" stroke="#3f3026" stroke-width="5"/>
      <path d="M352 473l13 63m225-68-11 65" stroke="#49392c" stroke-width="13"/>
      <path d="M325 515l42-25h274l-36 31Z" fill="#a67d54" stroke="#594334" stroke-width="6"/>
      <path d="M350 512q140-14 263-8m-238 19h220" fill="none" stroke="#c49964" stroke-width="3"/>
      ${hasSlide ? "" : '<path d="M416 499l22-9 73 1-16 9Z" fill="#6c7c6d" stroke="#303932" stroke-width="2"/><path d="M440 492h56" stroke="#d2c18d" stroke-width="2"/>'}</g>
      <g id="v_cut-lamp">
        <path d="M740 548q161-37 336-8l52 19-212 37-183-19Z" fill="#292920" opacity=".73"/>
        <path d="M767 473l55-38 273-4 30 52-307 20Z" fill="#8b6645" stroke="#483729" stroke-width="7"/>
        <path d="m826 503 4 78m267-96-4 75" fill="none" stroke="#513b2e" stroke-width="16"/>
        <path d="M879 465h134l-12-17h-108Z" fill="#806b4d" stroke="#4a3a29" stroke-width="5"/>
        <path d="M925 445v-74h-28v-18h105v18h-27v75Z" fill="url(#cut-metal)" stroke="#493c30" stroke-width="6"/>
        <path d="M932 434v-48q16-20 35 0v46Z" fill="#e9ac64" fill-opacity="${built ? .83 : .33}"/>
        <path d="M901 353l16-36h63l18 36Z" fill="#96774f" stroke="#594531" stroke-width="5"/>
        ${built?'<path d="M905 376h83l33 18-30 37-50-18-17-36Z" fill="#594730" stroke="#382f25" stroke-width="5"/><path d="M988 378l32 16-30 35-11-14Z" fill="#9f9974"/><path d="M999 398l-12 13" stroke="#efe1a0" stroke-width="4"/>':''}
      </g>`;
    const spots = spot(hs,"street","Step back into the Lantern Cut") + (hasSlide ? "" : spot(hs,"slide","Take the smoked glass slide"))
      + spot(hs,"lamp","Inspect Mara’s waiting room lantern");
    return frame("waiting-room",back,mid,"",spots);
  }
  function tramSteps(hs) {
    const back = `<rect width="1280" height="720" fill="url(#cut-night)"/>
      <path d="M0 327 148 231l93 58 66-111 76 55 94-48 128 64 95-89 97 65 61-16 94 47 75-51 153 93v283H0Z" fill="#2c4140"/>
      <path d="M0 354 279 345l185-65 262 106 192-53 362 30v357H0Z" fill="#283636"/>
      <path d="M0 458 460 369l427 17 393 99v235H0Z" fill="url(#cut-ground)"/>
      <path d="M0 509q419-120 1280 14m-1280 19q419-120 1280 14" fill="none" stroke="#393f3a" stroke-width="9"/>
      ${texture(85,405,287,"#bdb092")}
      <path d="M429 451V223m-13 214h25m-8-205 33-20" fill="none" stroke="#8b7658" stroke-width="9"/>
      <path d="M455 220h29l-8 39h-11Z" fill="#a57d50" stroke="#423d30" stroke-width="4"/>
      <path d="M473 224v26" stroke="#edbb80" stroke-width="3"/><circle cx="471" cy="238" r="156" fill="url(#cut-amber)"/>`;
    const mid = `<g id="v_cut-back"><path d="M0 584q155-66 242-239l21 81q-94 162-263 206Z" fill="#6f6d57" stroke="#4b4b3d" stroke-width="6"/>
        <path d="M24 559v-171q1-118 109-152 86 55 86 136v122Z" fill="#485248" stroke="#a18767" stroke-width="15"/>
        <path d="M50 534V386q0-75 84-123 56 52 56 109v123Z" fill="#283734"/>
        <path d="M61 505q56-85 108-84l14 65-120 49Z" fill="#51645b"/>
        <path d="M77 509l104-40m-83 13 71-26" stroke="#8d8e73" stroke-width="5"/></g>
      <g id="v_cut-tracks"><path d="M590 720 647 493l288-118 102 40 112 305Z" fill="#252e2b" opacity=".45"/>
        <path d="M573 683 674 472l252-111 104 44 76 235Z" fill="#817761" stroke="#4d493e" stroke-width="9"/>
        <path d="M586 666l511-43m-490-3 469-39m-449-1 435-36m-413 5 402-46m-378 2 359-45m-325 4 310-41m-250-1 234-28"
          fill="none" stroke="#a29371" stroke-width="10"/>
        <path d="M1048 626V444m-23 84v-135m28 80-29-66m-258-9v-72m282 99-123-66-162 27" fill="none" stroke="#4f5549" stroke-width="10"/>
        <g fill="#594f3e" stroke="#a99974" stroke-width="2">
          <path d="M820 544q-14-11-24 2l-7 27q10 6 17 2 18-16 14-31Zm49-34q-9-10-17-3l-13 26q7 13 19 7 13-15 11-30Z"/>
          <path d="M955 437q1-16-8-9l-10 11-1-27q-2-5-5-1l-5 17-6-21q-5-1-5 5l3 19-9-10q-5 0-4 6l10 22 23 3Z"/>
        </g>
        <path d="M809 599q28-10 96-8" fill="none" stroke="#a59b75" stroke-width="3" opacity=".7"/>
      </g>`;
    return frame("steps",back,mid,"",spot(hs,"back","Return under the Lantern Cut arch") + spot(hs,"tracks","Inspect the handprint and footprints"));
  }
  return {street,waitingRoom,tramSteps};
})();
