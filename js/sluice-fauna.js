/* Original articulated silhouette studies for the Street Below. All positions
 * are scene units. The existing room logic decides when each pose is visible. */
const SluiceFauna=(()=>{
  function scorpion(x,y,s,pose){
    const danger=pose==="strike", away=pose==="away", quality=Settings.get("quality");
    const detail=quality!=="low", high=quality==="high";
    // The material lives on each animated component: no global overlay,
    // no raster art on Low, and no filter on the full creature/scene.
    const skin=(shape,d,opacity,ink="carapace")=>detail?`<${shape} ${d} data-sluice-cuticle="${ink}" fill="url(#sluice-cuticle-${ink})" opacity="${opacity}" pointer-events="none"/>`:"";
    const body="M-48 141q-1-26 21-45 31-19 60 4 18 13 18 35l-12 31q-38 25-71 2Z";
    // Each toe and its contact patch are computed from the same endpoints.
    const limbs=Array.from({length:4},(_,i)=>[-1,1].map(sign=>({
      sign,i,rootX:sign*(38-i*3),rootY:130-i*10,
      kneeX:sign*(73+i*2+(sign<0&&i===0?5:0)),kneeY:110-i*8+(sign<0&&i%2===0?6:0),
      heelX:sign*(95-i*5),heelY:168-i*10,
      toeX:sign*(105-i*6),toeY:180-i*11
    }))).flat();
    const closeShadow=limbs.map(({i,sign,toeX,toeY})=>
      `<ellipse cx="${toeX}" cy="${toeY}" rx="${13-i}" ry="3.4" transform="rotate(${sign*-10} ${toeX} ${toeY})" fill="#090e0b" opacity=".55" data-sluice-foot-shadow="${sign}:${i}"/>`).join("");
    const legs=limbs.map(({i,sign,rootX,rootY,kneeX,kneeY,heelX,heelY,toeX,toeY})=>{
      const femur=`M${rootX} ${rootY}Q${sign*51} ${kneeY-14} ${kneeX} ${kneeY}`;
      const tibia=`M${kneeX} ${kneeY}Q${sign*(86-i)} ${kneeY+11} ${heelX} ${heelY}`;
      const ankle=`M${heelX} ${heelY}l${toeX-heelX} ${toeY-heelY}`;
      return `<g data-sluice-leg="${sign}:${i}" data-foot-x="${toeX}" data-foot-y="${toeY}">
        <path d="${femur}${tibia}${ankle}" stroke="#171817" stroke-width="${13-i*.8}"/>
        <path d="${femur}" stroke="url(#sluice-wet-plate)" stroke-width="${10-i*.6}"/>
        <path d="${tibia}" stroke="url(#sluice-wet-plate)" stroke-width="${7-i*.5}"/>
        <path d="${ankle}" stroke="#674f3d" stroke-width="3.2"/>
        ${detail?`<circle cx="${kneeX}" cy="${kneeY}" r="${5-i*.3}" fill="#3d3029" stroke="#9e7e59" stroke-width="1.1"/>
          <path d="M${kneeX-sign*9} ${kneeY-4}l${sign*6} 1m${sign*8} 12 ${sign*4} 8" stroke="#c0a483" stroke-width="1.2" opacity=".53"/>
          <path d="M${toeX} ${toeY}l${sign*3} -1" stroke="#977c61" stroke-width="1.1"/>`:""}
      </g>`;
    }).join("");
    const joint=danger?[[-1,122],[-25,96],[-32,65],[-13,39],[16,33],[39,45],[45,62]]
      :[[2,121],[22,96],[48,78],[57,50],[46,28],[23,19],[6,29]];
    const [tx,ty]=joint.at(-1);
    const stinger=detail&&!away?`<g data-sluice-stinger-seep transform="translate(${tx-7} ${ty+15})">
      <path d="M-.7 -6q4 8 1.1 15-.8 3-2.2 1.3-1.4-2.3 .5-6.6Z" fill="#682b28" stroke="#3a2220" stroke-width=".85"/>
      ${high?'<path d="M-.1 0q1.1 4-.6 8" stroke="#c37661" stroke-width=".7" fill="none"/>':""}
      <path d="M0 13q-3 5-2.4 7 2.7 2 4.2-1.5Z" fill="#722e2c" class="sluice-drip sluice-stinger-drop"/>
    </g>`:"";
    const segments=joint.slice(1).map((part,i)=>{
      const [u,v]=joint[i], [mx,my]=part;
      const r=12-i*.95;
      return `<path d="M${u} ${v} ${mx} ${my}" stroke="#1c1918" stroke-width="${r*2.15}"/>
       <path d="M${u} ${v} ${mx} ${my}" stroke="url(#sluice-carapace)" stroke-width="${r*1.6}"/>
       <ellipse cx="${mx}" cy="${my}" rx="${r*.81}" ry="${r*.59}" fill="#4c392e" stroke="#8a6a4d" stroke-width="1.4"/>
       ${skin("ellipse",`cx="${mx}" cy="${my}" rx="${r*.70}" ry="${r*.48}"`,.72,"joint")}`;
    }).join("");
    const scuffs=Array.from({length:37},(_,i)=>{
      const rx=-38+(i*37)%75,ry=105+(i*19)%55;
      if(Math.hypot(rx*.78,(ry-134)*.94)>30)return "";
      return `<path d="M${rx} ${ry}l${2+i%5} ${i%3-1}" stroke="${i%3===0?"#d0a575":"#201d1b"}" stroke-width="${.4+i%3*.21}" opacity="${i%3===0?".52":".6"}"/>`;
    }).join("");
    // Original chitin study: dark rough breaks below copper shell edges.
    // The small pools and streak cores are separate colors, not an overall red tint.
    const ragged=[[-35,126,11],[-25,143,14],[21,124,8],[30,146,9],[-9,151,7]];
    const lesions=detail?ragged.map(([px,py,len],i)=>`<g transform="translate(${px} ${py})" data-sluice-wet-ridge>
      <path d="M0-2l ${len*.26} -1 ${len*.19} 2 ${len*.29} -1 ${len*.26} 2 -3 3 -5-1 -3 2Z" fill="#351c1d"/>
      <path d="M1-1l ${len*.24} -.8 ${len*.24} 1.4" stroke="#9a4f3f" stroke-width=".9" opacity=".81" fill="none"/>
      ${high?`<path d="M${len*.43} 1l1.2 -.3 .8 .45" stroke="#d09979" stroke-width=".58" opacity="${i%2?.49:.68}" fill="none"/>`:""}
      </g>`).join(""):"";
    const moisture=detail&&!away?`<g data-sluice-drip-run pointer-events="none" transform="translate(-12 174)">
      <path d="M-2-8q2 1 2 4l1 7q-2 3-3 1-1-3 0-7Z" fill="#572525" stroke="#28201e" stroke-width=".7"/>
      <g transform="translate(0 2)">
        <g class="sluice-falling-bead" data-drop-distance="7">
          <path d="M.1-1.9Q-1.8.3-1.3 1.4.1 2.6 1.15 1.3.9-.15.1-1.9Z" fill="#8f4439"/>
          ${high?'<path d="M-.42.55l-.22.57" fill="none" stroke="#c8927a" stroke-width=".65" stroke-linecap="round"/>':""}
        </g>
      </g>
      <g transform="translate(0 11)">
        <path d="M-8 0q3-1.3 6 0t10 .38q-4 1.9-11 1.3Z" fill="#4d2425" opacity=".93"/>
        ${high?'<ellipse class="sluice-bead-impact" cy=".3" rx="3.3" ry=".67" stroke="#bc7668" stroke-width=".58" fill="none"/>':""}
      </g></g>`:"";
    const pincers=[-1,1].map(dir=>{
      const crusher=dir<0, arm=dir*(danger?81:59), up=(danger?112:137)+(crusher?0:-5);
      // A pincer closes around its own lateral joint. The wrist still
      // carries the whole assembly, but it never scales the teeth.
      const hinge=crusher?[11,11]:[14,9];
      const dbase=crusher?"M-16 9Q-13-14 2-18 20-17 24-3 21 14 22 25 14 31-7 31L-16 9Z"
        :"M-15 6Q-8-11 9-12 21-8 23 4L19 21 9 26Q-8 25-15 6Z";
      const fixed=crusher?"M8-8q17-12 27 0l4 11-10-3-7-6-8 6-7-2Z":
        "M12-6q18-2 27 4l2 7-14-3-9 3-8-2Z";
      const moving=crusher?"M5 9q8-5 13 1l10 8 13-4-4 12-10 5-18-3-7-8Z":
        "M9 8l8-3 7 7 12 2 7-3-4 10-13 6-12-3-7-7Z";
      const ink=quality==="low"?"#87664c":"url(#sluice-wet-plate)";
      return `<g transform="translate(${arm} ${up}) scale(${dir} 1)" data-sluice-pedipalp>
        <path d="M-44 13q23-9 39-3" stroke="#241d19" stroke-width="19" fill="none" stroke-linecap="round"/>
        <path d="M-45 10q25-13 42-1" stroke="#6c5140" stroke-width="7" fill="none"/>
        <g class="sluice-claw sluice-claw-${dir<0?"left":"right"}" data-sluice-claw="${crusher?"crusher":"cutter"}">
        <path data-sluice-claw-shell d="${dbase}" fill="url(#sluice-wet-plate)" stroke="#1e1d1b" stroke-width="3.4"/>
        ${skin("path",`d="${dbase}"`,high?.77:.61,crusher?"crusher":"cutter")}
        <path d="${fixed}" fill="${ink}" stroke="#1e1d1b" stroke-width="2.6" stroke-linejoin="round" data-sluice-jaw="fixed"/>
        ${skin("path",`d="${fixed}"`,.61,crusher?"cutter":"crusher")}
        <g class="sluice-jaw" data-sluice-jaw="moving" style="--jaw-x:${hinge[0]}px;--jaw-y:${hinge[1]}px">
          <path d="${moving}" fill="${ink}" stroke="#171916" stroke-width="2.7" stroke-linejoin="round"/>
          ${skin("path",`d="${moving}"`,high?.77:.60,crusher?"crusher":"cutter")}
          ${detail?`<path d="${crusher?"M22 21l6 4 7-3":"M22 18l7 4 7-4"}" stroke="#bca083" stroke-width="1.4" fill="none"/><path d="${crusher?"M27 16l-2 2m4-1 1 3m2-4 1 3":"M29 13l-2 2m4-1 1 2"}" stroke="#d3b18a" stroke-width="1" fill="none"/>`:""}
        </g>
        <circle class="sluice-jaw-pin" cx="${hinge[0]}" cy="${hinge[1]}" r="${crusher?5.5:4.2}" fill="#4d3829" stroke="#b29270" stroke-width="1.3"/>
        <path d="${crusher?"M-9 18Q-7-4 11-12M3 26l9 2m15-35 5 3":"M-9 11Q-3-5 12-5m12 2 7 3M3 21l8 3"}" stroke="#c0a281" stroke-width="1.55" fill="none"/>
        ${high&&!away?`<path data-sluice-lesion d="${crusher?"M15-13l-5 6 3 3-5 9m2 5-3 7":"M21 12l4 4-4 4 6 2"}" stroke="#421d1c" stroke-width="3.1" stroke-linejoin="round" fill="none"/><path d="${crusher?"M15-12l-4 5 2 2":"M22 13l4 3"}" stroke="#a95649" stroke-width="1.2" fill="none"/>`:""}
        ${quality!=="low"?'<path d="M-2 4l3 5m8-15-1 5m9-2-1 4m-2 21 6-2 3-4m-14 9 4 1" stroke="#382920" stroke-width="1.2" opacity=".75" fill="none"/>':""}
      </g></g>`;
    }).join("");
    return `<g transform="translate(${x} ${y}) scale(${away?-s:s} ${s})" data-sluice-beast="scorpion" data-sluice-pose="${pose}">
      <ellipse cx="1" cy="173" rx="122" ry="25" fill="url(#sluice-shadow)" opacity=".78" data-sluice-contact/>
      <ellipse cx="0" cy="175" rx="58" ry="13" fill="#0f1310" opacity=".7"/>${closeShadow}
      ${away?"":`<g data-sluice-resin><path d="M-23 178q18-9 24-2t32 5-19 6q-15-5-22-1t-15-8Z" fill="#29191a" opacity=".91"/><path d="M-4 179q8-2 14 2m6 1 9 1" stroke="#a96758" opacity=".53" fill="none"/></g>`}
      <g class="sluice-tail-beat">
      <g stroke-linejoin="round" stroke-linecap="round" fill="none">${segments}</g>
      <path d="M${joint.at(-1).join(" ")}q3 9-8 19l-1-14Z" stroke="#1d1a19" stroke-width="2" fill="#9c7050"/>
      ${stinger}</g>
      <g stroke-linecap="round" stroke-linejoin="round" fill="none">${legs}</g>
      <g ${away?'transform="translate(-3 0) scale(.87 1)"':""}>
        <path d="${body}" fill="url(#sluice-carapace)" stroke="#1f1b19" stroke-width="4"/>
        <path d="M-42 119Q0 95 39 116l-1 8Q1 111-42 128Zm-3 13q42-17 88 0l2 11q-47-17-91-1Zm0 15q45-14 89 0l-6 16q-35 10-76 1Z" fill="url(#sluice-wet-plate)" opacity=".82"/>
        ${detail?`<g data-sluice-grain>${skin("path",`d="${body}"`,high?.79:.65)}</g>`:""}
        ${detail?`<path data-sluice-ridge d="M-31 113L-7 103 1 104 6 114 28 119 5 116 0 109-9 108ZM-35 129l24-9 10-1 8 8 26 6-25-2-9-7-11 0Z" fill="#aba58f" opacity=".41"/>
          <path d="M-4 109l5 4 3 8-5-2m-4 8 2 5 7 4-3 5m-26-34 7 1 5-3" stroke="#b8b29c" stroke-width=".9" opacity=".73" fill="none"/>`:""}
        <path d="M-40 123q33-24 74 0m-79 9q40-21 86 2m-88 11q40-16 85 0" stroke="#171a18" stroke-width="3.2" fill="none"/>
        ${high?`<path d="M-23 116q16-5 34-3M-37 130q13-5 25-5m20-1 20 4m-60 12 9-2" stroke="#caa687" opacity=".68" stroke-width="1.1" fill="none"/><path d="M23 130l-4 5 4 4-2 7m-36-5 3 3-5 8" stroke="#382823" stroke-width="1.7" fill="none"/>`:""}
        <path d="M-27 107q22-6 45-2m-39 16q19-6 39 1m-45 10 19-4m25 0 20 5m-54 21 12-1m14 5 17-3" stroke="#b18960" opacity=".6" stroke-width="2" fill="none"/>
        ${scuffs}${lesions}<path d="M-20 157q20-12 41 0l-9 14h-25z" fill="#3a2723" stroke="#31241e" stroke-width="3"/>
        ${away?"":`<g class="sluice-mouthparts"><path d="M-12 162l5 2 5 5-2 6-6-4Zm23 0-5 2-4 5 2 6 5-4Z" fill="#241d1a" stroke="#9d6351" stroke-width="1.15"/>
          ${high?'<path d="M-6 168q3 8 1 12m11-12q-3 4 0 6" fill="none" stroke="#8f4338" stroke-width="1.3"/>':""}</g>
          <path d="M-17 161q7 10 5 18m21-16q1 7 4 10" fill="none" stroke="#6b3a38" stroke-width="2.1" stroke-linecap="round"/>
          <ellipse cx="-12" cy="155.5" rx="3" ry="2" fill="#e6bf7d"/><ellipse cx="11" cy="155.5" rx="2.1" ry="1.7" fill="#e6bf7d"/>`}
      </g>${pincers}${moisture}
    </g>`;
  }
  function rat(x,y,s,ghost=false){
    const q=Settings.get("quality");
    const coat="M-32-1q-7-18 7-31 12-11 29-5 12 4 21 16 10 1 18 13l-10 7-21-2q-21 5-44 2Z";
    const hairs=q==="low"?"":Array.from({length:q==="high"?52:23},(_,i)=>{
      const u=-27+i*31%49,v=-29+i*19%27;
      if(((u+5)/26)**2+((v+17)/18)**2>.78)return "";
      return `<path d="M${u} ${v}l${3+i%5} ${-1-i%3}" stroke="${i%3?"#211e1e":"#a28a74"}" stroke-width="${.5+i%2*.2}" opacity="${i%3?".59":".47"}"/>`;
    }).join("");
    return `<g transform="translate(${x} ${y}) scale(${s})" data-sluice-fauna="rat" data-rat-echo="${ghost}" opacity="${ghost?.54:.98}">
      <ellipse cx="-4" cy="4" rx="53" ry="10" fill="url(#sluice-shadow)" opacity="${ghost?.38:.85}"/>
      <ellipse cx="13" cy="4" rx="20" ry="3" fill="#110f0d" opacity=".68"/>
      <g class="sluice-rat-tail">
        <path d="M-26-8q-13 4-19 10-15 12-29-1-5-4-12-4" fill="none" stroke="#22201c" stroke-width="5" stroke-linecap="round"/>
        <path d="M-25-9q-15 5-21 10-15 11-28-1-5-5-12-4" fill="none" stroke="#8a6b5c" stroke-width="2.3" stroke-linecap="round"/>
      </g>
      <g class="sluice-rat-shoulder">
        <path d="M-16-8l2 9 9 2m23-7 7 6 13 1" stroke="#322924" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="${coat}" fill="url(#sluice-rat)" stroke="#23231d" stroke-width="2.3"/>
        ${q!=="low"?'<path d="M-28-9q11-13 26-15 5 1 10 4-12 9-35 10Z" fill="#9f8770" opacity=".21"/>'+hairs:""}
        <path d="M16-21q-5-8-1-12 6-6 12-1 4 4 0 13Z" fill="url(#sluice-rat-ear)" stroke="#30251e" stroke-width="1.7"/>
        <path d="M20-28q0-6 4-4" stroke="#c28c75" stroke-width="1.3" opacity=".68" fill="none"/>
        <path d="M31-7l14-4m-11 6 15-1m-15 2 12 4" stroke="#b3a086" stroke-width=".9" opacity=".68" fill="none"/>
        <circle cx="31" cy="-13" r="2.4" fill="#1d1717"/><circle cx="31.5" cy="-13.4" r=".94" fill="#e6bc8a"/>
        <path d="M40-8l4 1-2 3-3-2Z" fill="#8f5c56"/>
        ${!ghost&&q!=="low"?'<path d="M41 -3q5 3 2 7" stroke="#75423d" stroke-width="1.15" fill="none"/><circle cx="43" cy="5" r="1.1" fill="#93554c"/>':""}
      </g>
    </g>`;
  }
  // These profiles are diegetic stamps. The socket, the plan and the iron
  // culvert lip deliberately share their silhouettes, not a color code.
  const marks = [
    '<circle r="10"/>',
    '<rect x="-9" y="-9" width="18" height="18" rx="1.5"/>',
    '<path d="M0 11V0l-9-9M0 0l9-9"/>',
  ];
  function runner() {
    const feet=Array.from({length:5},(_,i)=>{
      const y=-23+i*6, k=i%2;
      return `<path class="sluice-feet sluice-step-${k}" d="M-3 ${y}l-5 -3-5 6m16-3 5-3 5 6"/>`;
    }).join("");
    const plates=Array.from({length:5},(_,i)=>{
      const y=-25+i*6, w=4+i*.65;
      return `<path d="M-${w} ${y+3} Q0 ${y-3} ${w} ${y+3}L${w-1} ${y+7}Q0 ${y+4} ${1-w} ${y+7}Z" fill="url(#sluice-runner-plate)" stroke="#2b211a" stroke-width=".9"/>`;
    }).join("");
    return `<g class="sluice-runner" data-sluice-runner>
      <ellipse cx="0" cy="-9" rx="12" ry="23" fill="#0d1615" opacity=".66"/>
      <g stroke="#9d7e51" stroke-width="1.6" stroke-linecap="round" fill="none">${feet}</g>
      ${plates}<path d="M-7 6Q0 2 7 6L5 14H-5Z" fill="#75583f" stroke="#2b211a"/>
      <path d="M-4 13q-3 6-8 7 M4 13q3 6 8 7" stroke="#b09a6c" stroke-width="1.2" fill="none"/>
    </g>`;
  }
  function culverts(open) {
    return `<g class="sluice-culverts" aria-hidden="true" pointer-events="none">
      <path d="M339 539h385l71 101H266Z" fill="#353a2e" stroke="#272c25" stroke-width="5"/>
      <path d="M271 640h520l-10 6H281Z" fill="#141b18"/>
      ${marks.map((mark,i)=>{
        const x=359+i*170;
        const outlet=i===open;
        const tracks=outlet ? `<path d="M-7 9Q-11 22-2 36T10 66" data-sluice-trace fill="none" stroke="#7c9c88" stroke-width="3" opacity=".64"/>
          <path d="M-13 18l5 1m10 4 5 2m-13 7 5 2m11 4 5 2m-12 7 4 2m11 5 5 3m-9 6 4 2" fill="none" stroke="#a8b7a0" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
          <path d="M7 66q9-4 20 0-12 5-20 0Z" fill="#719787" opacity=".47"/>` : "";
        return `<g transform="translate(${x} 570)" data-sluice-mouth="${i}">
          <path d="M-46 10v-22l13-13h66l13 13V10Z" fill="#141c18" stroke="#78694b" stroke-width="4"/>
          <path d="M-34 5L-22-18h44L34 5Z" fill="#232a23"/>
          <path d="M-44 7H45l13 25H-58Z" fill="#393e31" stroke="#555746" stroke-width="2"/>
          <path d="M${outlet?"-56 30h39m35 0h38":"-56 30H56"}" fill="none" stroke="#81765b" stroke-width="5"/>
          ${tracks}
          ${outlet?`<g clip-path="url(#sluice-runner-opening)">${runner()}</g>`:""}
          <path d="M-44 8H44M-42-10H42M-29-20V8m15-28V8m14-28V8m14-28V8m15-28V8"
            fill="none" stroke="#3c402f" stroke-width="4" data-sluice-culvert-bars/>
          ${outlet?`<path d="M-17 9h34v6h-34Z" fill="#53654f"/>`:""}
          <path d="M-62 20h29l-6 29h-30Z" fill="#524a36" stroke="#938263" stroke-width="1.5"/>
          <g transform="translate(-50 34) scale(.72)" stroke="#debc84" stroke-width="3" fill="none">${mark}</g>
        </g>`;
      }).join("")}
    </g>`;
  }
  const cuticle=quality=>quality==="low"?"":[["carapace",0,0,1,1],["crusher",-.18,-.23,1.64,1.58],["cutter",-.49,-.07,1.76,1.48],["joint",-.12,-.38,1.27,1.7]]
     .map(([part,x,y,w,h])=>`<pattern id="sluice-cuticle-${part}" width="1" height="1" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox"><image href="art/sluice-fauna/wet-cuticle-${quality}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/></pattern>`).join("");
  const material=quality=>`${cuticle(quality)}<radialGradient id="sluice-shadow"><stop stop-color="#060a07" stop-opacity=".94"/><stop offset=".68" stop-color="#0b100b" stop-opacity=".65"/><stop offset="1" stop-color="#101610" stop-opacity="0"/></radialGradient>
  <linearGradient id="sluice-carapace" x2="18%" y2="100%"><stop stop-color="#896949"/><stop offset=".38" stop-color="#473a30"/><stop offset=".67" stop-color="#5b4436"/><stop offset="1" stop-color="#272522"/></linearGradient>
  <linearGradient id="sluice-wet-plate" x1="12%" y1="0%" x2="70%" y2="100%"><stop stop-color="#c7a782"/><stop offset=".19" stop-color="#9a7351"/><stop offset=".38" stop-color="#564337"/><stop offset=".53" stop-color="#423533"/><stop offset=".72" stop-color="#5f4439"/><stop offset="1" stop-color="#231f1e"/></linearGradient>
  <linearGradient id="sluice-runner-plate" x2="88%" y2="80%"><stop stop-color="#402e27"/><stop offset=".48" stop-color="#9c7952"/><stop offset="1" stop-color="#45312a"/></linearGradient>
  <clipPath id="sluice-runner-opening"><path d="M-28-23H28V66H-28Z"/></clipPath>
  <radialGradient id="sluice-rat-ear"><stop stop-color="#a17663"/><stop offset="1" stop-color="#553d39"/></radialGradient>
  <linearGradient id="sluice-rat" x2="3%" y2="100%"><stop stop-color="#827665"/><stop offset=".52" stop-color="#5b5144"/><stop offset="1" stop-color="#312d26"/></linearGradient>`;
  return {scorpion,rat,material,culverts,marks};
})();
